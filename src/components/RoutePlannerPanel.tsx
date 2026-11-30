import { useEffect, useState } from 'react';
import {
  ArrowUpDown,
  LocateFixed,
  Navigation,
  RotateCcw,
  Footprints,
  Share2,
  Check,
  Copy,
} from 'lucide-react';
import type { CampusBuilding } from '../map/campusData';
import type { LngLat, RouteResult } from '../routing/dijkstra';
import { copyTextToClipboard } from '../utils/routeShare';

export const GPS_ORIGIN_ID = '__gps__';

interface RoutePlannerPanelProps {
  buildings: CampusBuilding[];
  fromId: string;
  toId: string;
  onFromChange: (id: string) => void;
  onToChange: (id: string) => void;
  onSwap: () => void;
  onClearRoute: () => void;
  onRequestGps: () => void;
  gpsLoading: boolean;
  gpsError: string | null;
  gpsCoord: LngLat | null;
  activeRoute: RouteResult | null;
  shareUrl: string | null;
  onMobileCollapse?: () => void;
}

export function RoutePlannerPanel({
  buildings,
  fromId,
  toId,
  onFromChange,
  onToChange,
  onSwap,
  onClearRoute,
  onRequestGps,
  gpsLoading,
  gpsError,
  gpsCoord,
  activeRoute,
  shareUrl,
  onMobileCollapse,
}: RoutePlannerPanelProps) {
  const fromBuilding = buildings.find((b) => b.id === fromId);
  const toBuilding = buildings.find((b) => b.id === toId);

  const [shareOpen, setShareOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setShareOpen(false);
    setCopied(false);
  }, [shareUrl]);

  const handleShareClick = async () => {
    if (!shareUrl) return;
    setShareOpen(true);
    const ok = await copyTextToClipboard(shareUrl);
    setCopied(ok);
  };

  const sameSelection = Boolean(fromId && toId && fromId === toId && fromId !== GPS_ORIGIN_ID);
  const farFromCampus =
    fromId === GPS_ORIGIN_ID && activeRoute && activeRoute.nearestStartDistanceMeters > 1000;

  return (
    <div className="flex h-full flex-col overflow-y-auto p-4 space-y-4">
      <div className="space-y-3">
        {/* Başlangıç (Nereden) */}
        <div>
          <div className="flex items-center justify-between">
            <label htmlFor="route-from" className="text-xs font-semibold text-slate-200">
              Nereden (Başlangıç)
            </label>
            <button
              type="button"
              onClick={onRequestGps}
              disabled={gpsLoading}
              className="inline-flex min-h-[32px] items-center gap-1 rounded-lg px-2 text-xs font-medium text-[#f5c518] hover:bg-[#132a4f] disabled:opacity-60"
            >
              <LocateFixed className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{gpsLoading ? 'Konum alınıyor...' : 'Konumumu Kullan'}</span>
            </button>
          </div>

          <select
            id="route-from"
            value={fromId}
            onChange={(e) => onFromChange(e.target.value)}
            className="mt-1.5 min-h-[44px] w-full rounded-xl border border-white/15 bg-[#08152b] px-3 text-sm text-slate-100 focus:border-[#f5c518] focus:outline-none"
          >
            <option value="">Başlangıç noktası seçin...</option>
            <option value={GPS_ORIGIN_ID}>
              Mevcut Konumum (GPS){gpsCoord ? ' — Hazır' : ''}
            </option>
            {buildings.map((b) => (
              <option key={b.id} value={b.id}>
                {b.ad}
              </option>
            ))}
          </select>
        </div>

        {/* Yer Değiştir Düğmesi */}
        <div className="flex items-center justify-between gap-2">
          <div className="h-px flex-1 bg-white/10" />
          <button
            type="button"
            onClick={onSwap}
            disabled={!fromId && !toId}
            aria-label="Başlangıç ve varış noktalarını değiştir"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-[#132a4f] px-3 text-xs font-medium text-[#faf6ec] hover:bg-[#1d3c6e] disabled:opacity-40"
          >
            <ArrowUpDown className="h-4 w-4 text-[#f5c518]" aria-hidden="true" />
            <span>Değiştir</span>
          </button>
          <div className="h-px flex-1 bg-white/10" />
        </div>

        {/* Varış (Nereye) */}
        <div>
          <label htmlFor="route-to" className="block text-xs font-semibold text-slate-200">
            Nereye (Varış)
          </label>
          <select
            id="route-to"
            value={toId}
            onChange={(e) => onToChange(e.target.value)}
            className="mt-1.5 min-h-[44px] w-full rounded-xl border border-white/15 bg-[#08152b] px-3 text-sm text-slate-100 focus:border-[#f5c518] focus:outline-none"
          >
            <option value="">Varış binası seçin...</option>
            {buildings.map((b) => (
              <option key={b.id} value={b.id}>
                {b.ad}
              </option>
            ))}
          </select>
        </div>
      </div>

      {gpsError && (
        <p role="alert" className="rounded-xl border border-amber-400/30 bg-amber-950/40 p-3 text-xs text-amber-200">
          {gpsError}
        </p>
      )}

      {sameSelection && (
        <p role="status" className="rounded-xl border border-white/15 bg-[#08152b] p-3 text-xs text-slate-300">
          Başlangıç ve varış için farklı iki bina seçin.
        </p>
      )}

      {farFromCampus && (
        <p role="status" className="rounded-xl border border-amber-400/30 bg-amber-950/40 p-3 text-xs text-amber-200">
          Konumunuz kampüs dışında görünüyor (~{(activeRoute.nearestStartDistanceMeters / 1000).toFixed(1)} km).
          Rota en yakın kampüs girişinden başlatıldı.
        </p>
      )}

      {/* Aktif Rota Sonucu */}
      {activeRoute && !sameSelection && (
        <div className="space-y-3 rounded-2xl border border-[#f5c518]/35 bg-[#08152b] p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-[#f5c518]">En Kısa Yürüyüş Rotası</p>
              <p className="mt-1 font-display text-xl font-bold text-[#faf6ec] font-mono-num">
                {activeRoute.distanceMeters} m · ~{activeRoute.estimatedWalkMinutes} dk
              </p>
              <p className="mt-0.5 text-xs text-slate-300">
                {fromId === GPS_ORIGIN_ID ? 'Konumunuz' : fromBuilding?.ad} → {toBuilding?.ad}
              </p>
            </div>
            <Footprints className="h-5 w-5 shrink-0 text-[#f5c518]" aria-hidden="true" />
          </div>

          {/* Adım Adım Yönlendirme */}
          <div className="border-t border-white/10 pt-3">
            <h3 className="text-xs font-semibold text-slate-300">Yürüyüş Adımları</h3>
            <ol className="mt-2 space-y-2">
              {activeRoute.steps.map((step, index) => (
                <li
                  key={`${step.pathName}-${index}`}
                  className="flex items-start justify-between gap-2 text-xs text-slate-200"
                >
                  <span className="flex items-start gap-2">
                    <span className="font-mono-num font-bold text-[#f5c518]">{index + 1}.</span>
                    <span>{step.pathName}</span>
                  </span>
                  <span className="font-mono-num shrink-0 text-slate-300">
                    {step.distanceMeters} m
                  </span>
                </li>
              ))}
            </ol>
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            {onMobileCollapse && (
              <button
                type="button"
                onClick={onMobileCollapse}
                className="flex min-h-[44px] flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-[#f5c518] px-3 py-2 text-xs font-bold text-[#0c1e3a] hover:bg-[#e0af08]"
              >
                <Navigation className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Haritada Gör</span>
              </button>
            )}
            {shareUrl && (
              <button
                type="button"
                onClick={handleShareClick}
                className={`flex min-h-[44px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
                  copied
                    ? 'border-emerald-400/50 bg-emerald-950/60 text-emerald-200'
                    : 'border-[#f5c518]/45 bg-[#132a4f] text-[#faf6ec] hover:bg-[#1d3c6e]'
                }`}
              >
                {copied ? (
                  <Check className="h-3.5 w-3.5 shrink-0 text-emerald-300" aria-hidden="true" />
                ) : (
                  <Share2 className="h-3.5 w-3.5 shrink-0 text-[#f5c518]" aria-hidden="true" />
                )}
                <span>{copied ? 'Bağlantı Kopyalandı' : 'Rotayı Paylaş'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClearRoute}
              className="flex min-h-[44px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-white/15 px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-[#132a4f]"
            >
              <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Temizle</span>
            </button>
          </div>

          {shareOpen && shareUrl && (
            <div
              role="status"
              className="space-y-2 border-t border-white/10 pt-3 text-xs text-slate-200"
            >
              <p className="font-medium text-[#f5c518]">
                {copied
                  ? 'Paylaşılabilir rota bağlantısı panoya kopyalandı:'
                  : 'Rota bağlantısını aşağıdan kopyalayabilirsiniz:'}
              </p>
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  readOnly
                  value={shareUrl}
                  aria-label="Paylaşılabilir rota bağlantısı"
                  onFocus={(e) => e.currentTarget.select()}
                  onClick={(e) => e.currentTarget.select()}
                  className="min-h-[40px] min-w-0 flex-1 rounded-lg border border-white/15 bg-[#0c1e3a] px-2.5 text-xs text-slate-100 focus:border-[#f5c518] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleShareClick}
                  aria-label="Rota bağlantısını tekrar kopyala"
                  className="flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center rounded-lg border border-white/15 bg-[#132a4f] text-[#f5c518] hover:bg-[#1d3c6e]"
                >
                  {copied ? (
                    <Check className="h-4 w-4 text-emerald-300" aria-hidden="true" />
                  ) : (
                    <Copy className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
              {fromId === GPS_ORIGIN_ID && (
                <p className="text-[11px] leading-relaxed text-slate-300">
                  Gizlilik nedeniyle GPS konumunuz paylaşılmaz; bağlantıda yalnızca varış binası yer alır.
                </p>
              )}
            </div>
          )}
        </div>
      )}

      {!activeRoute && !sameSelection && (
        <div className="rounded-xl border border-dashed border-white/15 bg-[#08152b]/60 p-4 text-xs leading-relaxed text-slate-300">
          Kampüs içindeki yürüyüş yollarını kullanarak en kısa rotayı çizmek için başlangıç ve
          varış noktalarını seçin. Tüm hesaplama cihazınızda yerel kampüs ağı üzerinde yapılır.
        </div>
      )}
    </div>
  );
}
