import { useEffect, useState } from 'react';
import { CheckCircle2, Compass, Sparkles, X } from 'lucide-react';
import type { CampusGoat } from '../game/goatGame';

interface GoatEncounterModalProps {
  goat: CampusGoat;
  isCollected: boolean;
  justCollected: boolean;
  totalCollected: number;
  totalGoats: number;
  onCollect: (goat: CampusGoat) => void;
  onClose: () => void;
  onOpenCollection: () => void;
}

export function GoatEncounterModal({
  goat,
  isCollected,
  justCollected,
  totalCollected,
  totalGoats,
  onCollect,
  onClose,
  onOpenCollection,
}: GoatEncounterModalProps) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [goat.id]);

  useEffect(() => {
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={`${goat.ad} keçi karşılaşması`}
      onClick={(ev) => {
        if (ev.target === ev.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-sm overflow-hidden rounded-2xl border border-[#f5c518]/40 bg-[#0c1e3a] text-slate-100 shadow-2xl">
        {/* Üst Başlık */}
        <div className="flex items-start justify-between gap-3 border-b border-white/10 px-5 py-4">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium text-[#f5c518]">
              {goat.zoneName} · {goat.unvan}
            </p>
            <h2 className="mt-1 font-display text-xl font-bold text-[#faf6ec]">{goat.ad}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Keçi kartını kapat"
            className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl text-slate-300 hover:bg-[#132a4f] hover:text-white"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* İçerik */}
        <div className="space-y-4 px-5 py-5">
          <div className="mx-auto aspect-square w-40 overflow-hidden rounded-2xl border-2 border-[#f5c518]/60 bg-[#08152b] shadow-lg">
            {imgFailed ? (
              <div className="flex h-full w-full items-center justify-center bg-[#132a4f] text-sm font-semibold text-[#f5c518]">
                {goat.ad}
              </div>
            ) : (
              <img
                src={goat.image}
                alt={`${goat.ad} — ${goat.unvan}`}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className={`h-full w-full object-cover transition-transform duration-200 ${
                  justCollected ? 'scale-105' : 'scale-100'
                }`}
              />
            )}
          </div>

          {justCollected && (
            <div
              role="status"
              className="flex items-center justify-center gap-2 rounded-xl border border-emerald-400/40 bg-emerald-950/60 px-3 py-2 text-xs font-semibold text-emerald-200"
            >
              <Sparkles className="h-4 w-4 text-[#f5c518]" aria-hidden="true" />
              <span>
                Tebrikler! {goat.ad} koleksiyona eklendi ({totalCollected}/{totalGoats})
              </span>
            </div>
          )}

          {!justCollected && isCollected && (
            <div className="flex items-center justify-center gap-1.5 text-xs font-semibold text-emerald-300">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              <span>Koleksiyonunda Mevcut</span>
            </div>
          )}

          <p className="text-sm leading-relaxed text-slate-200">
            {isCollected ? goat.hikaye : goat.ipucu}
          </p>

          <div className="flex flex-col gap-2 pt-1">
            {!isCollected ? (
              <button
                type="button"
                onClick={() => onCollect(goat)}
                className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[#f5c518] px-4 py-2.5 text-sm font-bold text-[#0c1e3a] shadow-md transition-colors hover:bg-[#e0af08]"
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>Keçiyi Topla</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenCollection}
                className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[#f5c518] px-4 py-2.5 text-sm font-bold text-[#0c1e3a] shadow-md transition-colors hover:bg-[#e0af08]"
              >
                <Compass className="h-4 w-4" aria-hidden="true" />
                <span>Koleksiyonu Gör ({totalCollected}/{totalGoats})</span>
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="flex min-h-[44px] w-full items-center justify-center rounded-xl border border-white/15 px-4 py-2 text-xs font-semibold text-slate-200 hover:bg-[#132a4f]"
            >
              Haritaya Dön
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
