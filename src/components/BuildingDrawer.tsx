import { useEffect, useMemo, useRef, useState, type TouchEvent } from 'react';
import {
  Building2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Layers,
  MapPin,
  Navigation,
  X,
} from 'lucide-react';
import type { CampusBuilding } from '../map/campusData';
import { getBuildingPhotos } from '../map/buildingPhotos';
import { BuildingFloorPlanView } from './BuildingFloorPlanView';

interface BuildingDrawerProps {
  building: CampusBuilding;
  onClose: () => void;
  onStartRouteToHere: (building: CampusBuilding) => void;
}

export function BuildingDrawer({
  building,
  onClose,
  onStartRouteToHere,
}: BuildingDrawerProps) {
  const photos = useMemo(() => getBuildingPhotos(building), [building]);
  const [drawerTab, setDrawerTab] = useState<'info' | 'floorplan'>('info');
  const [activeIndex, setActiveIndex] = useState(0);
  const [failedIndices, setFailedIndices] = useState<Record<number, boolean>>({});
  const touchStartXRef = useRef<number | null>(null);

  useEffect(() => {
    setDrawerTab('info');
    setActiveIndex(0);
    setFailedIndices({});
  }, [building.id]);

  useEffect(() => {
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const total = photos.length;
  const currentIndex = total > 0 ? Math.min(activeIndex, total - 1) : 0;
  const currentPhoto = photos[currentIndex];

  const handlePrev = () => {
    if (total <= 1) return;
    setActiveIndex((prev) => (prev - 1 + total) % total);
  };

  const handleNext = () => {
    if (total <= 1) return;
    setActiveIndex((prev) => (prev + 1) % total);
  };

  const handleTouchStart = (ev: TouchEvent<HTMLDivElement>) => {
    touchStartXRef.current = ev.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (ev: TouchEvent<HTMLDivElement>) => {
    if (touchStartXRef.current === null || total <= 1) return;
    const endX = ev.changedTouches[0]?.clientX;
    if (typeof endX !== 'number') return;
    const deltaX = endX - touchStartXRef.current;
    touchStartXRef.current = null;
    if (Math.abs(deltaX) < 40) return;
    if (deltaX > 0) {
      handlePrev();
    } else {
      handleNext();
    }
  };

  return (
    <section
      aria-label={`${building.ad} bilgi kartı`}
      className="fixed inset-x-0 bottom-14 z-30 flex max-h-[76vh] flex-col rounded-t-3xl border-t border-white/15 bg-[#0c1e3a]/98 text-slate-100 shadow-2xl backdrop-blur-md md:inset-x-auto md:bottom-4 md:right-4 md:top-18 md:max-h-none md:w-[400px] md:rounded-2xl md:border"
    >
      {/* Üst Başlık */}
      <div className="flex items-start justify-between gap-3 border-b border-white/10 px-5 py-4">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium text-[#f5c518]">
            {building.tur} · {building.katSayisi} Kat · ~{building.yukseklik} m
          </p>
          <h2 className="mt-1 font-display text-lg font-bold leading-snug text-[#faf6ec]">
            {building.ad}
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Bina kartını kapat"
          className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl text-slate-300 transition-colors hover:bg-[#132a4f] hover:text-white"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      {/* Sekme Seçici: Genel Bilgi / Kat Planları */}
      <div
        role="tablist"
        aria-label="Bina detay sekmeleri"
        className="grid grid-cols-2 gap-1.5 border-b border-white/10 bg-[#08152b] px-4 py-2"
      >
        <button
          type="button"
          role="tab"
          aria-selected={drawerTab === 'info'}
          onClick={() => setDrawerTab('info')}
          className={`flex min-h-[40px] items-center justify-center gap-1.5 whitespace-nowrap rounded-lg text-xs font-bold transition-colors ${
            drawerTab === 'info'
              ? 'bg-[#f5c518] text-[#0c1e3a]'
              : 'text-slate-200 hover:bg-[#132a4f]'
          }`}
        >
          <Building2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Genel Bilgi</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={drawerTab === 'floorplan'}
          onClick={() => setDrawerTab('floorplan')}
          className={`flex min-h-[40px] items-center justify-center gap-1.5 whitespace-nowrap rounded-lg text-xs font-bold transition-colors ${
            drawerTab === 'floorplan'
              ? 'bg-[#f5c518] text-[#0c1e3a]'
              : 'text-slate-200 hover:bg-[#132a4f]'
          }`}
        >
          <Layers className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Kat Planları ({building.katSayisi})</span>
        </button>
      </div>

      {/* Kaydırılabilir İçerik */}
      <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
        {drawerTab === 'floorplan' ? (
          <BuildingFloorPlanView building={building} />
        ) : (
          <>
        {/* Fotoğraf Galerisi / Karusel */}
        {currentPhoto && (
          <div
            role="region"
            aria-roledescription="carousel"
            aria-label={`${building.ad} fotoğrafları`}
            tabIndex={0}
            onKeyDown={(ev) => {
              if (ev.key === 'ArrowLeft') {
                ev.preventDefault();
                handlePrev();
              } else if (ev.key === 'ArrowRight') {
                ev.preventDefault();
                handleNext();
              }
            }}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            className="space-y-2 focus-visible:outline-2 focus-visible:outline-[#f5c518]"
          >
            <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-white/10 bg-[#08152b]">
              {failedIndices[currentIndex] ? (
                <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#0E2148] to-[#132a4f] px-4 text-center">
                  <Building2 className="h-7 w-7 text-[#f5c518]" aria-hidden="true" />
                  <p className="text-xs font-medium text-slate-200">{currentPhoto.baslik}</p>
                </div>
              ) : (
                <img
                  key={`${building.id}-${currentIndex}`}
                  src={currentPhoto.url}
                  alt={`${building.ad} — ${currentPhoto.baslik}`}
                  referrerPolicy="no-referrer"
                  onError={() =>
                    setFailedIndices((prev) => ({ ...prev, [currentIndex]: true }))
                  }
                  className="h-full w-full object-cover transition-opacity duration-200"
                />
              )}

              {/* Okunabilir alt şerit (contrast scrim) */}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 bg-gradient-to-t from-[#08152b]/90 via-[#08152b]/45 to-transparent px-3 pb-2.5 pt-8">
                <p className="truncate text-xs font-medium text-[#faf6ec]">
                  {currentPhoto.baslik}
                </p>
                {total > 1 && (
                  <span className="font-mono-num shrink-0 text-[11px] font-semibold text-[#f5c518]">
                    {currentIndex + 1} / {total}
                  </span>
                )}
              </div>

              {/* Önceki / Sonraki Düğmeleri */}
              {total > 1 && (
                <>
                  <button
                    type="button"
                    onClick={handlePrev}
                    aria-label="Önceki fotoğraf"
                    className="absolute left-2 top-1/2 flex min-h-[44px] min-w-[44px] -translate-y-1/2 items-center justify-center rounded-xl border border-white/15 bg-[#08152b]/80 text-[#faf6ec] backdrop-blur-xs transition-colors hover:bg-[#132a4f] hover:text-[#f5c518]"
                  >
                    <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    aria-label="Sonraki fotoğraf"
                    className="absolute right-2 top-1/2 flex min-h-[44px] min-w-[44px] -translate-y-1/2 items-center justify-center rounded-xl border border-white/15 bg-[#08152b]/80 text-[#faf6ec] backdrop-blur-xs transition-colors hover:bg-[#132a4f] hover:text-[#f5c518]"
                  >
                    <ChevronRight className="h-5 w-5" aria-hidden="true" />
                  </button>
                </>
              )}
            </div>

            {/* Küçük Önizleme Seçicileri */}
            {total > 1 && (
              <div
                className="flex gap-2 overflow-x-auto pb-0.5 no-scrollbar"
                aria-label="Fotoğraf seçimi"
              >
                {photos.map((photo, idx) => {
                  const isActive = idx === currentIndex;
                  return (
                    <button
                      key={`${building.id}-thumb-${idx}`}
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      aria-label={`${idx + 1}. fotoğraf: ${photo.baslik}`}
                      aria-current={isActive ? 'true' : undefined}
                      className={`group relative aspect-video w-[calc((100%-16px)/3)] min-w-[88px] shrink-0 overflow-hidden rounded-lg border transition-all ${
                        isActive
                          ? 'border-[#f5c518] ring-1 ring-[#f5c518]'
                          : 'border-white/15 opacity-70 hover:opacity-100'
                      }`}
                    >
                      {failedIndices[idx] ? (
                        <span className="flex h-full w-full items-center justify-center bg-[#08152b] text-[10px] text-slate-300">
                          {idx + 1}
                        </span>
                      ) : (
                        <img
                          src={photo.url}
                          alt=""
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setFailedIndices((prev) => ({ ...prev, [idx]: true }))
                          }
                          className="h-full w-full object-cover"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        <p className="text-sm leading-relaxed text-slate-200">{building.aciklama}</p>

        {/* Bölümler / Birimler */}
        <div>
          <h3 className="text-xs font-semibold text-slate-300">İçerdiği Birimler ve Alanlar</h3>
          <ul className="mt-2 space-y-1.5 text-sm text-[#faf6ec]">
            {building.bolumler.map((dept) => (
              <li key={dept} className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#f5c518]" aria-hidden="true" />
                <span>{dept}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Giriş Koordinatı */}
        <div className="rounded-xl border border-white/10 bg-[#08152b] p-3.5">
          <div className="flex items-center justify-between gap-2 text-xs text-slate-300">
            <span className="flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-[#f5c518]" aria-hidden="true" />
              Giriş Koordinatı
            </span>
            <span className="font-mono-num text-slate-200">
              {building.girisKoordinat[1].toFixed(5)}, {building.girisKoordinat[0].toFixed(5)}
            </span>
          </div>
        </div>
          </>
        )}
      </div>

      {/* Alt Birincil İşlem: Yol Tarifi */}
      <div className="border-t border-white/10 bg-[#08152b]/90 px-5 py-3.5">
        <button
          type="button"
          onClick={() => onStartRouteToHere(building)}
          className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[#f5c518] px-4 py-2.5 text-sm font-bold text-[#0c1e3a] shadow-md transition-colors hover:bg-[#e0af08]"
        >
          <Navigation className="h-4 w-4" aria-hidden="true" />
          <span>Buraya Yol Tarifi Al</span>
        </button>
      </div>
    </section>
  );
}
