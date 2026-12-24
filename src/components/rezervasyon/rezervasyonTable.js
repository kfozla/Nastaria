"use client";

import Pagination from "@/components/common/Pagination";
import { CalendarDays, House, Users } from "lucide-react";
import { getRezervasyonDurumu, getDurumClass } from "@/constants/rezervasyon";
import { calculateNights, formatDate, formatMoney } from "@/utils/rezervasyon";
import RezervasyonActions from "./rezervasyonActions";

export default function RezervasyonTable({
  reservations,
  page,
  pageSize,
  totalItems,
  onPageChange,
  onDetail,
  onAction,
  actionLoading = false,
}) {
  return (
    <>
      {/* TABLE */}
      <div className="w-full overflow-x-auto pb-3">
        <table className="w-full min-w-[1200px] text-left">
          <thead className="bg-slate-50">
            <tr className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <th className="px-5 py-4">Müşteri Adı</th>

              <th className="px-5 py-4">Emlak</th>

              <th className="px-5 py-4">Giriş Tarihi</th>

              <th className="px-5 py-4">Çıkış Tarihi</th>

              <th className="px-5 py-4 text-center">Gece</th>

              <th className="px-5 py-4 text-center">Kişi</th>

              <th className="px-5 py-4">Tutar</th>

              <th className="px-5 py-4">Durum</th>

              <th className="w-24 px-5 py-4 text-center">İşlemler</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {reservations.map((item) => {
              const girisTarihi = item.girisTarihi ?? item.baslangicTarihi;

              const cikisTarihi = item.cikisTarihi ?? item.bitisTarihi;

              const nights = calculateNights(girisTarihi, cikisTarihi);

              const emlakName =
                item.emlakAdi || `Emlak #${item.emlakId ?? "-"}`;

              const musteriAdi =
                item.musteriAdSoyad ||
                [item.musteriAd, item.musteriSoyad].filter(Boolean).join(" ") ||
                "-";

              return (
                <tr
                  key={item.id}
                  className="transition-colors hover:bg-slate-50/70"
                >
                  {/* Müşteri */}
                  <td className="px-5 py-4">
                    <div className="space-y-1">
                      <button
                        type="button"
                        onClick={() => onDetail(item)}
                        className="cursor-pointer text-left text-sm font-semibold text-slate-800 transition hover:text-blue-600"
                      >
                        {musteriAdi}
                      </button>

                      <p className="text-xs text-slate-400">
                        Rezervasyon #{item.id}
                      </p>
                    </div>
                  </td>

                  {/* Emlak */}
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                        <House size={18} />
                      </div>

                      <span className="max-w-[190px] truncate text-sm font-semibold text-slate-800">
                        {emlakName}
                      </span>
                    </div>
                  </td>

                  {/* Giriş Tarihi */}
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2 whitespace-nowrap text-sm text-slate-700">
                      <CalendarDays
                        size={16}
                        className="shrink-0 text-emerald-500"
                      />

                      {formatDate(girisTarihi)}
                    </div>
                  </td>

                  {/* Çıkış Tarihi */}
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2 whitespace-nowrap text-sm text-slate-700">
                      <CalendarDays
                        size={16}
                        className="shrink-0 text-orange-500"
                      />

                      {formatDate(cikisTarihi)}
                    </div>
                  </td>

                  {/* Gece Sayısı */}
                  <td className="px-5 py-4 text-center text-sm text-slate-700">
                    {nights ?? "-"}
                  </td>

                  {/* Kişi Sayısı */}
                  <td className="px-5 py-4">
                    <div className="flex items-center justify-center gap-1.5 text-sm text-slate-700">
                      <Users size={15} className="text-slate-400" />

                      {item.kisiSayisi ?? "-"}
                    </div>
                  </td>

                  {/* Tutar */}
                  <td className="px-5 py-4 text-sm font-semibold text-slate-800">
                    {formatMoney(item.toplamTutar ?? 0)}
                  </td>

                  {/* Durum */}
                  <td className="px-5 py-4">
                    <span
                      className={`inline-flex whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ring-inset ${getDurumClass(
                        item.durum,
                      )}`}
                    >
                      {getRezervasyonDurumu(item.durum)}
                    </span>
                  </td>

                  {/* İşlemler */}
                  <td className="w-24 px-5 py-4">
                    <div className="flex justify-center">
                      <RezervasyonActions
                        item={item}
                        onDetail={onDetail}
                        onAction={onAction}
                        disabled={actionLoading}
                      />
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {/* Boş Liste */}
        {reservations.length === 0 && (
          <div className="flex min-h-64 flex-col items-center justify-center px-6 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
              <CalendarDays size={30} />
            </div>

            <p className="mt-4 text-sm font-semibold text-slate-800">
              Rezervasyon bulunamadı
            </p>

            <p className="mt-2 text-xs text-slate-500">
              Arama veya filtre kriterlerini değiştirebilirsiniz.
            </p>
          </div>
        )}
      </div>

      <Pagination
        page={page}
        pageSize={pageSize}
        totalItems={totalItems}
        onPageChange={onPageChange}
      />
    </>
  );
}
