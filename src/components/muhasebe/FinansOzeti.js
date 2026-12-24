import {
  CalendarCheck,
  Wallet,
  TrendingUp,
  House,
  Loader2,
} from "lucide-react";
import { money, dateText } from "@/components/muhasebe/muhasebeUtils";

export function SummaryCard({ title, value, icon: Icon, description }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-slate-500">{title}</p>
          <p className="mt-3 break-words text-xl font-bold tracking-tight text-slate-900">
            {value}
          </p>
          <p className="mt-2 text-xs text-slate-400">{description}</p>
        </div>
        <div className="shrink-0 rounded-xl bg-blue-50 p-3 text-blue-600">
          <Icon size={20} />
        </div>
      </div>
    </div>
  );
}

export function FinansOzeti({ appliedFilters, ozetLoading, ozetError, ozet }) {
  return (
    <section>
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Finansal Genel Bakış (Onay Tarihine Göre)
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            {dateText(appliedFilters.baslangicTarihi)} –{" "}
            {dateText(appliedFilters.bitisTarihi)}
            {appliedFilters.emlakId == null
              ? " · Tüm emlaklar"
              : " · Seçili emlak"}
          </p>
        </div>
        {ozetLoading && (
          <Loader2 size={18} className="animate-spin text-blue-600" />
        )}
      </div>
      {ozetError && (
        <div
          role="alert"
          className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          {ozetError}
        </div>
      )}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          title="Toplam Rezervasyon Hacmi"
          value={
            ozetLoading ? "…" : ozet ? money(ozet.toplamRezervasyonHacmi) : "—"
          }
          icon={CalendarCheck}
          description="Konaklama bedelleri toplamı"
        />
        <SummaryCard
          title="Toplam Ön Ödeme"
          value={ozetLoading ? "…" : ozet ? money(ozet.toplamOnOdeme) : "—"}
          icon={Wallet}
          description="Planlanan, tahsilat onaysız"
        />
        <SummaryCard
          title="Toplam Acente Komisyonu"
          value={ozetLoading ? "…" : ozet ? money(ozet.toplamKomisyon) : "—"}
          icon={TrendingUp}
          description="Hesaplanan acente komisyonu"
        />
        <SummaryCard
          title="Ev Sahipleri Toplam Hakedişi"
          value={
            ozetLoading
              ? "…"
              : ozet
                ? money(ozet.toplamEmlakSahibiHakedis)
                : "—"
          }
          icon={House}
          description="Konaklama bedeli − komisyon"
        />
      </div>
    </section>
  );
}
