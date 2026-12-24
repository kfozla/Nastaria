import Thumbnail from "@/components/common/Thumbnail";
import Link from "next/link";
import {
  CalendarDays,
  Loader2,
  Trash2,
  ExternalLink,
  Clock3,
  House,
} from "lucide-react";
import { dateTR, getName } from "@/components/firsatlar/firsatUtils";

export function FirsatListesi({
  tab,
  loading,
  headerCount,
  error,
  result,
  setDeleteError,
  setToDelete,
}) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            {tab === "gaps"
              ? "Kısa Konaklama Fırsatları"
              : "Aktif Takvim İndirimleri"}
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            {loading ? "Yükleniyor..." : headerCount}
          </p>
        </div>
        {tab === "discounts" && (
          <Link
            href="/emlaklar"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:underline"
          >
            Villa takviminden indirim ekle <ExternalLink size={15} />
          </Link>
        )}
      </div>
      {loading ? (
        <div className="flex min-h-64 flex-col items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white text-slate-500">
          <Loader2 size={28} className="animate-spin text-blue-600" />
          <span className="text-sm">Fırsatlar yükleniyor...</span>
        </div>
      ) : error ? null : result.items.length === 0 ? (
        <div className="flex min-h-64 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center">
          <CalendarDays size={30} className="text-slate-400" />
          <h3 className="mt-3 font-semibold text-slate-800">
            Bu filtrelerde sonuç bulunamadı
          </h3>
          <p className="mt-1 max-w-md text-sm text-slate-500">
            {tab === "gaps"
              ? "İki dolu dönem arasında tam 2–4 gecelik ve fiyatı tanımlı boşluk bulunamadı."
              : "Bu tarih aralığında devam eden veya başlayacak takvim indirimi bulunamadı."}
          </p>
        </div>
      ) : tab === "discounts" ? (
        <div className="grid gap-3 lg:grid-cols-2">
          {result.items.map((item) => {
            const activeNow = Boolean(item.suAnAktif ?? item.SuAnAktif);
            const discount = item.indirimYuzdesi ?? item.IndirimYuzdesi;
            const villaId = item.emlakId ?? item.EmlakId;
            return (
              <article
                key={item.id ?? item.Id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate font-bold text-slate-900">
                      {getName(item)}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Villa #{villaId} · Bölge #
                      {item.bolgeId ?? item.BolgeId ?? "—"}
                    </p>
                  </div>
                  <div className="shrink-0 rounded-xl bg-emerald-50 px-3 py-2 text-lg font-extrabold text-emerald-700">
                    %{discount}
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
                  <span
                    className={`rounded-full px-2.5 py-1 font-semibold ${activeNow ? "bg-emerald-100 text-emerald-700" : "bg-blue-100 text-blue-700"}`}
                  >
                    {activeNow ? "Şu an aktif" : "Yaklaşan"}
                  </span>
                  <span className="text-slate-500">
                    {item.kalanGun ?? item.KalanGun ?? "—"} gece kaldı
                  </span>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3 text-sm">
                  <div>
                    <p className="text-xs text-slate-500">Başlangıç</p>
                    <p className="mt-1 font-semibold">
                      {dateTR(item.baslangicTarihi ?? item.BaslangicTarihi)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Bitiş (hariç)</p>
                    <p className="mt-1 font-semibold">
                      {dateTR(item.bitisTarihi ?? item.BitisTarihi)}
                    </p>
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
                  <Link
                    href={`/emlaklar/${villaId}/takvim`}
                    className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-3 text-sm font-semibold text-blue-700 hover:bg-blue-100"
                  >
                    <CalendarDays size={16} /> Takvimde Gör
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setDeleteError("");
                      setToDelete({
                        id: item.id ?? item.Id,
                        name: getName(item),
                        discount,
                      });
                    }}
                    className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-red-200 px-3 text-sm font-semibold text-red-600 hover:bg-red-50"
                  >
                    <Trash2 size={16} /> İndirimi Kaldır
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="grid gap-3 lg:grid-cols-2">
          {result.items.map((villa) => {
            const villaId = villa.id ?? villa.Id;
            const gaps = villa.bosluklar ?? villa.Bosluklar ?? [];
            return (
              <article
                key={villaId}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
              >
                <div className="flex items-center justify-between gap-3 border-b border-slate-100 p-4 sm:p-5">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-12 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-slate-100 text-slate-400 sm:h-16 sm:w-22">
                      <Thumbnail
                        src={villa.kapakFotografUrl ?? villa.KapakFotografUrl}
                        alt={getName(villa) + " kapak fotoğrafı"}
                        referrerPolicy="no-referrer"
                      >
                        <House size={23} aria-hidden="true" />
                      </Thumbnail>
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-bold text-slate-900">
                        {getName(villa)}
                      </p>
                      <p className="text-xs text-slate-500">
                        Villa #{villaId} · {gaps.length} boşluk
                      </p>
                    </div>
                  </div>
                  <Link
                    href={`/emlaklar/${villaId}/takvim`}
                    className="shrink-0 text-xs font-semibold text-blue-600 hover:underline"
                  >
                    Takvim <ExternalLink size={12} className="inline" />
                  </Link>
                </div>
                <div className="space-y-2 p-4 sm:p-5">
                  {gaps.map((gap, index) => {
                    const start = gap.giris ?? gap.Giris;
                    const end = gap.cikis ?? gap.Cikis;
                    const count = gap.geceSayisi ?? gap.GeceSayisi;
                    const belowMinimum = Boolean(
                      gap.minimumSureAltinda ?? gap.MinimumSureAltinda,
                    );
                    return (
                      <div
                        key={`${start}-${end}-${index}`}
                        className="rounded-xl border border-slate-100 bg-slate-50 p-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="flex items-center gap-1.5 text-sm font-semibold text-slate-800">
                            <Clock3 size={15} className="text-blue-600" />
                            {dateTR(start)} – {dateTR(end)}
                          </span>
                          <span className="rounded-lg bg-white px-2.5 py-1 text-xs font-bold text-blue-700">
                            {count} gece
                          </span>
                        </div>
                        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                          <p className="text-xs text-slate-500">
                            {belowMinimum
                              ? `Normal minimum ${gap.normalMinimumGece ?? gap.NormalMinimumGece} gece; istisna onayı gerekebilir.`
                              : "Minimum konaklama kuralına uygun."}
                          </p>
                          <Link
                            href={`/emlaklar/${villaId}/takvim`}
                            className="text-xs font-bold text-blue-600 hover:underline"
                          >
                            İndirim tanımla
                          </Link>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
