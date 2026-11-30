import { CheckCircle2, Eye, EyeOff, MapPin, RotateCcw, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { CAMPUS_GOATS, type CampusGoat } from '../game/goatGame';

interface GoatCollectionPanelProps {
  collectedIds: string[];
  showGoatsOnMap: boolean;
  onToggleShowGoats: () => void;
  soundMuted: boolean;
  onToggleSound: () => void;
  onFocusGoatOnMap: (goat: CampusGoat) => void;
  onSelectGoat: (goat: CampusGoat) => void;
  onResetGame: () => void;
}

export function GoatCollectionPanel({
  collectedIds,
  showGoatsOnMap,
  onToggleShowGoats,
  soundMuted,
  onToggleSound,
  onFocusGoatOnMap,
  onSelectGoat,
  onResetGame,
}: GoatCollectionPanelProps) {
  const collectedSet = new Set(collectedIds);
  const total = CAMPUS_GOATS.length;
  const count = collectedIds.length;
  const allCollected = count === total;
  const progressPct = Math.round((count / total) * 100);

  return (
    <div className="flex h-full flex-col overflow-y-auto p-4 space-y-4">
      {/* İlerleme Özeti ve Oyun Ayarları */}
      <div className="rounded-2xl border border-white/15 bg-[#08152b] p-4 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-xs font-medium text-[#f5c518]">Ankara Keçisi Avı</p>
            <h2 className="mt-0.5 font-display text-lg font-bold text-[#faf6ec] font-mono-num">
              {count} / {total} Keçi Toplandı
            </h2>
          </div>

          <button
            type="button"
            onClick={onToggleSound}
            aria-pressed={!soundMuted}
            aria-label={soundMuted ? 'Oyun sesini aç' : 'Oyun sesini kapat'}
            className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border border-white/15 bg-[#132a4f] text-slate-200 hover:text-[#f5c518]"
          >
            {soundMuted ? (
              <VolumeX className="h-4 w-4 text-slate-400" aria-hidden="true" />
            ) : (
              <Volume2 className="h-4 w-4 text-[#f5c518]" aria-hidden="true" />
            )}
          </button>
        </div>

        <div
          className="h-2 w-full overflow-hidden rounded-full bg-white/10"
          role="progressbar"
          aria-valuenow={count}
          aria-valuemin={0}
          aria-valuemax={total}
          aria-label="Keçi koleksiyonu ilerlemesi"
        >
          <div
            className="h-full rounded-full bg-[#f5c518] transition-all duration-200"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <p className="text-xs leading-relaxed text-slate-300">
          5 yerleşke bölgesine gizlenmiş {total} Ankara keçisini bulmak için bölgeye geçtikten sonra
          haritayı iyice yakınlaştırın ve çevreye kamufle olmuş küçük simgeleri arayın.
        </p>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onToggleShowGoats}
            aria-pressed={showGoatsOnMap}
            className={`flex min-h-[40px] flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
              showGoatsOnMap
                ? 'border-[#f5c518]/45 bg-[#132a4f] text-[#faf6ec]'
                : 'border-white/15 bg-[#0c1e3a] text-slate-300'
            }`}
          >
            {showGoatsOnMap ? (
              <Eye className="h-3.5 w-3.5 shrink-0 text-[#f5c518]" aria-hidden="true" />
            ) : (
              <EyeOff className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
            )}
            <span>{showGoatsOnMap ? 'Haritada Görünür' : 'Haritada Gizli'}</span>
          </button>

          {count > 0 && (
            <button
              type="button"
              onClick={onResetGame}
              className="flex min-h-[40px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-white/15 px-3 py-1.5 text-xs font-medium text-slate-300 hover:bg-[#132a4f] hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Sıfırla</span>
            </button>
          )}
        </div>
      </div>

      {/* Tüm Keçiler Toplandı Zafer Kartı */}
      {allCollected && (
        <div
          role="status"
          className="space-y-2.5 rounded-2xl border border-emerald-400/45 bg-emerald-950/50 p-4 text-slate-100"
        >
          <div className="flex items-center gap-2 text-sm font-bold text-emerald-200">
            <Sparkles className="h-4 w-4 shrink-0 text-[#f5c518]" aria-hidden="true" />
            <span>Tebrikler! Tüm Kampüs Keçileri Toplandı</span>
          </div>
          <p className="text-xs leading-relaxed text-emerald-100/90">
            Dışkapı, TYS, GSF, Veteriner ve Köprüaltı yerleşkelerindeki tüm keçileri keşfettin.
          </p>
          <button
            type="button"
            onClick={onResetGame}
            className="flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-xl bg-[#f5c518] px-3 py-2 text-xs font-bold text-[#0c1e3a] hover:bg-[#e0af08]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Tekrar Oyna</span>
          </button>
        </div>
      )}

      {/* Keçi Listesi */}
      <ul className="space-y-2.5" aria-label="Kampüs keçileri listesi">
        {CAMPUS_GOATS.map((goat) => {
          const collected = collectedSet.has(goat.id);

          return (
            <li
              key={goat.id}
              className={`rounded-2xl border p-3 transition-colors ${
                collected
                  ? 'border-[#f5c518]/40 bg-[#08152b]'
                  : 'border-white/10 bg-[#08152b]/65'
              }`}
            >
              <div className="flex items-start gap-3">
                <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-white/15 bg-[#0c1e3a]">
                  <img
                    src={goat.image}
                    alt={collected ? goat.ad : `${goat.zoneName} gizli keçisi`}
                    referrerPolicy="no-referrer"
                    className={`h-full w-full object-cover ${
                      collected ? '' : 'brightness-0 invert-[0.18] contrast-125'
                    }`}
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="truncate text-sm font-bold text-[#faf6ec]">
                      {collected ? goat.ad : 'Bilinmeyen Keçi'}
                    </h3>
                    {collected && (
                      <CheckCircle2
                        className="h-4 w-4 shrink-0 text-emerald-400"
                        aria-label="Toplandı"
                      />
                    )}
                  </div>

                  <p className="mt-0.5 truncate text-xs font-medium text-[#f5c518]">
                    {goat.zoneName} · {collected ? goat.unvan : 'Keşfedilmedi'}
                    {!collected && goat.cokZor ? ' · Çok Zor' : ''}
                  </p>

                  <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                    {collected ? goat.hikaye : goat.ipucu}
                  </p>

                  <div className="mt-2.5 flex gap-2">
                    {collected ? (
                      <button
                        type="button"
                        onClick={() => onSelectGoat(goat)}
                        className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/15 bg-[#132a4f] px-3 py-1.5 text-xs font-semibold text-[#faf6ec] hover:bg-[#1d3c6e]"
                      >
                        <Sparkles className="h-3.5 w-3.5 text-[#f5c518]" aria-hidden="true" />
                        <span>Kartı Aç</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onFocusGoatOnMap(goat)}
                        className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#f5c518] px-3 py-1.5 text-xs font-bold text-[#0c1e3a] hover:bg-[#e0af08]"
                      >
                        <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Bölgede Ara</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
