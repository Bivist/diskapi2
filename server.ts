import path from 'node:path';
import express, { type NextFunction, type Request, type Response } from 'express';

const PORT = 3000;
const HOST = '0.0.0.0';
const IS_PROD = process.env.NODE_ENV === 'production';

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  // Güvenlik Başlıkları Katmanı
  app.use((_req, res, next) => {
    const scriptSrc = IS_PROD ? "'self'" : "'self' 'unsafe-inline'";
    const styleSrc = "'self' 'unsafe-inline' https://fonts.googleapis.com";

    const frameAncestors =
      process.env.STRICT_FRAME_ANCESTORS === 'true'
        ? "'none'"
        : "'self' https://aistudio.google.com https://*.google.com";

    const csp = [
      "default-src 'self'",
      `script-src ${scriptSrc}`,
      `style-src ${styleSrc}`,
      "font-src 'self' https://fonts.gstatic.com https://api.maptiler.com https://tiles.openfreemap.org data:",
      "img-src 'self' data: blob: https://api.maptiler.com https://tiles.openfreemap.org",
      "connect-src 'self' https://api.maptiler.com https://tiles.openfreemap.org",
      "worker-src 'self' blob:",
      `frame-ancestors ${frameAncestors}`,
      "object-src 'none'",
      "base-uri 'self'",
    ].join('; ');

    res.setHeader('Content-Security-Policy', csp);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'geolocation=(self), camera=(), microphone=()');
    if (IS_PROD) {
      res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    }
    next();
  });

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.get('/api/config', (_req, res) => {
    res.json({
      mapTilerKey: process.env.VITE_MAPTILER_KEY || '',
      contactEmail: process.env.VITE_CONTACT_EMAIL || 'kampus-iletisim@ornek.edu.tr',
    });
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir, { index: false }));
    app.get('{*path}', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    console.error('[Server Error]', err instanceof Error ? err.message : 'Unknown');
    if (!res.headersSent) {
      res.status(500).json({ error: 'Sunucu tarafında beklenmeyen bir hata oluştu.' });
    }
  });

  app.listen(PORT, HOST, () => {
    console.log(`Dışkapı Kampüs Haritası http://${HOST}:${PORT} adresinde çalışıyor.`);
  });
}

void startServer();
