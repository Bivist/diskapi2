import { useEffect } from 'react';
import { CheckCircle2, MapPin, Navigation, X } from 'lucide-react';
import type { CampusBuilding } from '../map/campusData';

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
  useEffect(() => {
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <section
      aria-label={`${building.ad} bilgi kartı`}
      className="fixed inset-x-0 bottom-14 z-30 flex max-h-[65vh] flex-col rounded-t-3xl border-t border-white/15 bg-[#0c1e3a]/98 text-slate-100 shadow-2xl backdrop-blur-md md:inset-x-auto md:bottom-4 md:right-4 md:top-18 md:max-h-none md:w-[380px] md:rounded-2xl md:border"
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

      {/* Kaydırılabilir İçerik */}
      <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4">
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
