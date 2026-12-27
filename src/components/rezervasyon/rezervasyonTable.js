"use client";

import Pagination from "@/components/common/Pagination";
import VillaCover from "@/components/common/VillaCover";
import "@/components/common/VillaList.css";
import Link from "next/link";
import { CalendarDays, MapPin, Moon, Users, Phone } from "lucide-react";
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
      <div className="ns-villa-wrap">
        <div className="ns-villa-scroll">
          <table
            aria-label="Rezervasyon listesi"
            className="ns-villa-list ns-villa-booking"
          >
            <thead>
              <tr>
                <th scope="col">Emlak</th>
                <th scope="col">Müşteri</th>
                <th scope="col">Konaklama</th>
                <th scope="col" className="ns-villa-amount">
                  Tutar
                </th>
                <th scope="col">Durum</th>
                <th scope="col">İşlemler</th>
              </tr>
            </thead>
            <tbody>
              {reservations.map((item) => {
                const start = item.girisTarihi ?? item.baslangicTarihi;
                const end = item.cikisTarihi ?? item.bitisTarihi;
                const nights = calculateNights(start, end);
                const name = item.emlakAdi || "Emlak #" + (item.emlakId ?? "–");
                const guest =
                  item.musteriAdSoyad ||
                  [item.musteriAd, item.musteriSoyad]
                    .filter(Boolean)
                    .join(" ") ||
                  "–";
                const phone = String(item.telefon || "").trim();
                const dial = phone.replace(/[^+0-9]/g, "");
                return (
                  <tr key={item.id}>
                    <td>
                      <div className="ns-villa-title">
                        <VillaCover
                          id={item.emlakId}
                          name={name}
                          src={item.kapakFotografUrl}
                          preview={item.kapakOnizlemeUrl}
                        />
                        <div className="min-w-0">
                          {item.emlakId && item.emlakAdi ? (
                            <Link
                              prefetch={false}
                              href={"/emlaklar/" + item.emlakId}
                              className="ns-villa-name"
                              title={name}
                            >
                              {name}
                            </Link>
                          ) : (
                            <span className="ns-villa-name">{name}</span>
                          )}
                          <div className="ns-villa-sub">
                            <span title="Rezervasyon numarası">
                              Rez. #{item.id}
                            </span>
                            {item.bolgeAdi && (
                              <span className="inline-flex min-w-0 items-center gap-1">
                                <MapPin size={12} className="shrink-0" />
                                <span
                                  className="max-w-28 truncate"
                                  title={item.bolgeAdi}
                                >
                                  {item.bolgeAdi}
                                </span>
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="ns-villa-customer">
                      <button
                        type="button"
                        onClick={() => onDetail(item)}
                        className="ns-villa-name"
                        title={guest}
                      >
                        {guest}
                      </button>
                      {dial && (
                        <a
                          href={"tel:" + dial}
                          className="ns-villa-phone ns-villa-sub"
                        >
                          <Phone size={12} />
                          {phone}
                        </a>
                      )}
                    </td>
                    <td className="ns-villa-stay">
                      <div className="whitespace-nowrap text-[13px] font-medium tabular-nums">
                        <span className="sr-only">Giriş </span>
                        {formatDate(start)}{" "}
                        <span className="text-slate-400">–</span>{" "}
                        <span className="sr-only">Çıkış </span>
                        {formatDate(end)}
                      </div>
                      <div className="ns-villa-sub">
                        <Moon size={13} />
                        {nights ?? "–"} gece{" "}
                        <Users size={14} className="ml-2" />
                        {item.kisiSayisi ?? "–"} kişi
                      </div>
                    </td>
                    <td className="ns-villa-amount">
                      {formatMoney(item.toplamTutar ?? 0)}
                    </td>
                    <td>
                      <span
                        className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1.5 text-xs font-semibold ring-1 ring-inset ${getDurumClass(item.durum)}`}
                      >
                        <span className="size-1.5 rounded-full bg-current" />
                        {getRezervasyonDurumu(item.durum)}
                      </span>
                    </td>
                    <td>
                      <RezervasyonActions
                        item={item}
                        onDetail={onDetail}
                        onAction={onAction}
                        disabled={actionLoading}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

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
