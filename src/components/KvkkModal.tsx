import { useEffect } from 'react';
import { Shield, X } from 'lucide-react';

interface KvkkModalProps {
  contactEmail: string;
  onClose: () => void;
}

export function KvkkModal({ contactEmail, onClose }: KvkkModalProps) {
  useEffect(() => {
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="kvkk-modal-title"
    >
      <div className="max-h-[88vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-white/15 bg-[#0c1e3a] text-slate-100 shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-[#f5c518]" aria-hidden="true" />
            <h2 id="kvkk-modal-title" className="font-display text-base font-bold text-[#faf6ec]">
              Kampüs Haritası Bilgi ve Gizlilik Metni
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Bilgi penceresini kapat"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-slate-300 hover:bg-[#132a4f] hover:text-white"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-4 p-5 text-sm leading-relaxed text-slate-200">
          <section>
            <h3 className="font-semibold text-[#f5c518]">1. Veri Toplama ve Üyelik</h3>
            <p className="mt-1 text-slate-300">
              Dışkapı Kampüs Haritası tamamen açık erişimlidir; ad, soyad, e-posta, üyelik veya
              çerez tabanlı izleme kullanılmaz. Yalnızca harita karolarını yüklemek için harita
              sağlayıcısına (MapTiler veya açık kaynak OpenFreeMap) standart tarayıcı isteği
              iletilir.
            </p>
          </section>

          <section>
            <h3 className="font-semibold text-[#f5c518]">2. Bina Verileri ve İletişim</h3>
            <p className="mt-1 text-slate-300">
              Kampüs sınırları <span className="font-mono-num">meteo tarafı.kml</span>{' '}
              dosyasından, bina bilgileri ise statik JSON dosyasından sunulur. Düzeltme ve bilgi
              güncelleme talepleri için iletişim adresi:{' '}
              <span className="font-mono-num text-[#faf6ec]">{contactEmail}</span>.
            </p>
          </section>
        </div>

        <div className="flex justify-end border-t border-white/10 px-5 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] rounded-xl bg-[#f5c518] px-5 py-2 text-sm font-bold text-[#0c1e3a] hover:bg-[#e0af08]"
          >
            Kapat
          </button>
        </div>
      </div>
    </div>
  );
}
