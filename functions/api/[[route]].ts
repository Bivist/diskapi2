/**
 * Cloudflare Pages Functions (Workers Runtime) — Kredi Kartsız Üretim API Adaptörü
 * Cloudflare Pages'e dağıtıldığında /api/* isteklerini doğrudan bu uç nokta karşılar.
 */

interface Env {
  SUPABASE_URL: string;
  SUPABASE_SERVICE_ROLE_KEY: string;
  SUPABASE_STORAGE_BUCKET?: string;
  TURNSTILE_SECRET_KEY: string;
  IP_HASH_SALT: string;
  ADMIN_SESSION_SECRET: string;
  ADMIN_PASSCODE: string;
  ADMIN_TOTP_SECRET: string;
  VITE_MAPTILER_KEY?: string;
  VITE_TURNSTILE_SITE_KEY?: string;
  VITE_CONTACT_EMAIL?: string;
  REQUIRE_TURNSTILE?: string;
}

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
const rateBuckets = new Map<string, number[]>();

function json(data: unknown, status = 200, extraHeaders: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'X-Content-Type-Options': 'nosniff',
      ...extraHeaders,
    },
  });
}

async function hmacSha256Hex(secret: string, input: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(input));
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function detectMagicBytes(bytes: Uint8Array): { ext: 'jpg' | 'png' | 'webp'; mime: string } | null {
  if (bytes.length < 12) return null;
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return { ext: 'jpg', mime: 'image/jpeg' };
  }
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return { ext: 'png', mime: 'image/png' };
  }
  if (
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return { ext: 'webp', mime: 'image/webp' };
  }
  return null;
}

/**
 * JPEG dosyalarındaki APP1 (EXIF/XMP) ve COM segmentleriniWorker içinde sıyırır.
 * (İstemci zaten Canvas ile temizler; bu ek sunucu katmanıdır.)
 */
function stripJpegMetadataSegments(bytes: Uint8Array): Uint8Array {
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8) return bytes;
  const out: number[] = [0xff, 0xd8];
  let i = 2;
  while (i < bytes.length - 1) {
    if (bytes[i] !== 0xff) break;
    const marker = bytes[i + 1];
    if (marker === 0xda || marker === 0xd9) {
      for (let k = i; k < bytes.length; k++) out.push(bytes[k]);
      return new Uint8Array(out);
    }
    const len = (bytes[i + 2] << 8) | bytes[i + 3];
    if (len < 2 || i + 2 + len > bytes.length) break;
    const isMetadata = marker === 0xe1 || marker === 0xed || marker === 0xfe;
    if (!isMetadata) {
      for (let k = i; k < i + 2 + len; k++) out.push(bytes[k]);
    }
    i += 2 + len;
  }
  return bytes;
}

async function verifyTurnstile(token: string, ip: string, env: Env): Promise<boolean> {
  if (!env.TURNSTILE_SECRET_KEY) {
    return env.REQUIRE_TURNSTILE !== 'true';
  }
  if (!token) return false;
  const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    body: new URLSearchParams({
      secret: env.TURNSTILE_SECRET_KEY,
      response: token,
      remoteip: ip,
    }),
  });
  if (!res.ok) return false;
  const data = (await res.json()) as { success?: boolean };
  return data.success === true;
}

export async function onRequest(context: {
  request: Request;
  env: Env;
}): Promise<Response> {
  const { request, env } = context;
  const url = new URL(request.url);
  const pathname = url.pathname;

  if (pathname === '/api/health') {
    return json({ ok: true, runtime: 'cloudflare-pages-worker' });
  }

  if (pathname === '/api/config') {
    return json({
      mapTilerKey: env.VITE_MAPTILER_KEY || '',
      turnstileSiteKey: env.VITE_TURNSTILE_SITE_KEY || '',
      contactEmail: env.VITE_CONTACT_EMAIL || 'kampus-iletisim@ornek.edu.tr',
    });
  }

  const supabaseBase = (env.SUPABASE_URL || '').replace(/\/+$/, '');
  const bucket = env.SUPABASE_STORAGE_BUCKET || 'campus-photos';

  if (pathname.startsWith('/api/buildings/') && pathname.endsWith('/photos') && request.method === 'GET') {
    const buildingId = decodeURIComponent(pathname.split('/')[3] || '');
    const res = await fetch(
      `${supabaseBase}/rest/v1/campus_photos?select=id,building_id,storage_path,caption,created_at&building_id=eq.${encodeURIComponent(buildingId)}&status=eq.approved&order=created_at.desc`,
      {
        headers: {
          apikey: env.SUPABASE_SERVICE_ROLE_KEY,
          Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
        },
      }
    );
    if (!res.ok) return json({ error: 'Fotoğraflar yüklenemedi.' }, 502);
    const rows = (await res.json()) as Array<{
      id: string;
      building_id: string;
      storage_path: string;
      caption: string;
      created_at: string;
    }>;
    return json({
      photos: rows.map((r) => ({
        id: r.id,
        buildingId: r.building_id,
        url: `${supabaseBase}/storage/v1/object/public/${encodeURIComponent(bucket)}/${encodeURIComponent(r.storage_path)}`,
        caption: r.caption,
        createdAt: r.created_at,
      })),
    });
  }

  if (pathname === '/api/photos' && request.method === 'POST') {
    const clientIp = request.headers.get('cf-connecting-ip') || 'unknown';
    const ipHash = await hmacSha256Hex(env.IP_HASH_SALT || 'default-salt', clientIp);

    const now = Date.now();
    const recent = (rateBuckets.get(ipHash) || []).filter((t) => now - t < 3_600_000);
    if (recent.length >= 5) {
      return json({ error: 'Saatlik yükleme sınırına ulaştınız.' }, 429);
    }
    recent.push(now);
    rateBuckets.set(ipHash, recent);

    const form = await request.formData();
    const buildingId = String(form.get('buildingId') || '');
    const caption = String(form.get('caption') || '').trim().slice(0, 180);
    const consent = String(form.get('consent') || '');
    const turnstileToken = String(form.get('turnstileToken') || '');
    const file = form.get('photo');

    if (consent !== 'true') return json({ error: 'Onay kutusu zorunludur.' }, 400);
    if (!(await verifyTurnstile(turnstileToken, clientIp, env))) {
      return json({ error: 'Bot doğrulaması başarısız.' }, 403);
    }
    if (!(file instanceof File)) return json({ error: 'Görsel dosyası eksik.' }, 400);
    if (file.size > MAX_UPLOAD_BYTES) return json({ error: 'Dosya 5 MB sınırını aşıyor.' }, 413);

    let bytes: Uint8Array = new Uint8Array(await file.arrayBuffer());
    const detected = detectMagicBytes(bytes);
    if (!detected) return json({ error: 'Yalnızca JPEG, PNG ve WebP kabul edilir.' }, 400);
    if (detected.ext === 'jpg') bytes = stripJpegMetadataSegments(bytes);

    const storagePath = `${crypto.randomUUID()}.${detected.ext}`;
    const uploadRes = await fetch(
      `${supabaseBase}/storage/v1/object/${encodeURIComponent(bucket)}/${encodeURIComponent(storagePath)}`,
      {
        method: 'POST',
        headers: {
          apikey: env.SUPABASE_SERVICE_ROLE_KEY,
          Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
          'Content-Type': detected.mime,
          'x-upsert': 'false',
        },
        body: bytes,
      }
    );
    if (!uploadRes.ok) return json({ error: 'Depolama hatası.' }, 502);

    const dbRes = await fetch(`${supabaseBase}/rest/v1/campus_photos`, {
      method: 'POST',
      headers: {
        apikey: env.SUPABASE_SERVICE_ROLE_KEY,
        Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal',
      },
      body: JSON.stringify({
        building_id: buildingId,
        storage_path: storagePath,
        mime_type: detected.mime,
        caption,
        status: 'pending',
        ip_hash: ipHash,
      }),
    });
    if (!dbRes.ok) return json({ error: 'Veritabanı kayıt hatası.' }, 502);
    return json({ status: 'pending', message: 'Fotoğrafınız onay kuyruğuna alındı.' }, 201);
  }

  return json({ error: 'Uç nokta bu adaptörde tanımlı değil.' }, 404);
}
