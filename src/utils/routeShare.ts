import type { CampusBuilding } from '../map/campusData';

/**
 * Başlangıç ve varış bina kimliklerinden paylaşılabilir rota URL'si üretir.
 * GPS gibi cihaza özel konumlar gizlilik nedeniyle URL'ye eklenmez.
 */
export function buildRouteShareUrl(
  fromId: string,
  toId: string,
  gpsOriginId: string
): string | null {
  if (!toId) return null;

  const params = new URLSearchParams();
  if (fromId && fromId !== gpsOriginId && fromId !== toId) {
    params.set('from', fromId);
  }
  params.set('to', toId);

  const query = params.toString();
  if (!query) return null;

  return `${window.location.origin}${window.location.pathname}?${query}`;
}

/**
 * URL sorgu parametrelerinden (`?from=...&to=...`) yalnızca geçerli bina kimliklerini okur.
 */
export function parseRouteQueryParams(
  search: string,
  buildings: CampusBuilding[]
): { fromId: string; toId: string } {
  const params = new URLSearchParams(search);
  const rawFrom = params.get('from')?.trim() ?? '';
  const rawTo = params.get('to')?.trim() ?? '';

  const validIds = new Set(buildings.map((b) => b.id));
  const toId = validIds.has(rawTo) ? rawTo : '';
  const rawValidFrom = validIds.has(rawFrom) ? rawFrom : '';
  const fromId = rawValidFrom && rawValidFrom !== toId ? rawValidFrom : '';

  return { fromId, toId };
}

/**
 * Metni panoya kopyalamayı dener; iframe kısıtlamalarında güvenli geri dönüş uygular.
 */
export async function copyTextToClipboard(text: string): Promise<boolean> {
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // İzin veya iframe kısıtı varsa execCommand yedeğine geç
    }
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '-9999px';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.select();
    textarea.setSelectionRange(0, text.length);
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}
