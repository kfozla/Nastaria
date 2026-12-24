import { Wallet, ArrowDownToLine } from "lucide-react";
import { formatMoney } from "@/utils/rezervasyon";
import { SectionTitle } from "@/components/rezervasyon/detay/OrtakAlanlar";

export function OdemeOzeti({
  konaklamaFiyati,
  temizlikUcreti,
  toplamFiyat,
  onOdemeTutari,
  kalanOdeme,
  nights,
  hasarDepozitosu,
}) {
  return (
    <section>
      <SectionTitle icon={Wallet}>Fiyat Bilgileri</SectionTitle>

      <div className="rounded-2xl border border-blue-100 bg-blue-50/60 p-5">
        {/* KONAKLAMA FİYATI */}

        <div className="flex items-center justify-between gap-3">
          <span className="text-sm text-slate-600">Konaklama Fiyatı</span>

          <span className="text-sm font-semibold text-slate-800">
            {formatMoney(konaklamaFiyati)}
          </span>
        </div>

        {/* TEMİZLİK ÜCRETİ */}

        <div className="mt-4 flex items-center justify-between gap-3">
          <span className="text-sm text-slate-600">Temizlik Ücreti</span>

          <span className="text-sm font-semibold text-slate-800">
            {formatMoney(temizlikUcreti)}
          </span>
        </div>

        {/* TOPLAM FİYAT */}

        <div className="mt-5 border-t border-blue-200 pt-4">
          <div className="flex items-center justify-between gap-3">
            <span className="text-sm font-bold text-slate-900">
              Toplam Fiyat
            </span>

            <span className="text-2xl font-bold text-blue-600">
              {formatMoney(toplamFiyat)}
            </span>
          </div>
        </div>

        {/* ÖN ÖDEME VE KALAN ÖDEME */}
        <div className="mt-4 space-y-3 border-t border-blue-200 pt-4">
          <div className="flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 text-sm text-slate-700">
              <ArrowDownToLine size={16} className="text-blue-600" />
              Ön Ödeme Tutarı
            </span>
            <span className="text-base font-bold text-blue-700">
              {onOdemeTutari == null ? "-" : formatMoney(onOdemeTutari)}
            </span>
          </div>
          <div className="flex items-center justify-between gap-3">
            <span className="text-sm font-semibold text-slate-800">
              Kalan Ödeme Tutarı
            </span>
            <span className="text-base font-bold text-slate-900">
              {kalanOdeme == null ? "-" : formatMoney(kalanOdeme)}
            </span>
          </div>
          <p className="text-xs leading-5 text-blue-700/80">
            Ön ödeme konaklama bedeli üzerinden hesaplanır. Kalan tutar,
            temizlik ücreti dahil toplam fiyattan ön ödemenin çıkarılmasıdır. Bu
            değerler tahsilat durumunu göstermez.
          </p>
        </div>

        {/* GECELİK ORTALAMA */}

        {nights != null && nights > 0 && (
          <div className="mt-4 flex items-center justify-between border-t border-blue-100 pt-3">
            <span className="text-xs text-slate-500">Gecelik Ortalama</span>

            <span className="text-sm font-semibold text-slate-700">
              {formatMoney(konaklamaFiyati / nights)}
            </span>
          </div>
        )}
      </div>

      {/* HASAR DEPOZİTOSU */}

      {hasarDepozitosu > 0 && (
        <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
          <div className="flex items-center justify-between gap-3">
            <span className="text-sm font-semibold text-amber-900">
              Hasar Depozitosu
            </span>

            <span className="text-lg font-bold text-amber-900">
              {formatMoney(hasarDepozitosu)}
            </span>
          </div>

          <p className="mt-2 text-xs leading-5 text-amber-800">
            Bu tutar rezervasyon fiyatına dahil değildir. Misafirden giriş
            sırasında nakit olarak tahsil edilir. Çıkışta hasar kontrolünden
            sonra, herhangi bir hasar veya eksik bulunmaması durumunda iade
            edilir.
          </p>

          <div className="mt-3 flex flex-wrap gap-2">
            <span className="rounded-md bg-white px-2.5 py-1 text-[11px] font-medium text-amber-800">
              Girişte nakit alınacak
            </span>

            <span className="rounded-md bg-white px-2.5 py-1 text-[11px] font-medium text-amber-800">
              Rezervasyon toplamına dahil değil
            </span>
          </div>
        </div>
      )}
    </section>
  );
}
