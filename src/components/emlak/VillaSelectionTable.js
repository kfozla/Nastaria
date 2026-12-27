"use client";

import Link from "next/link";
import {
  Bath,
  BedDouble,
  CalendarDays,
  Eye,
  House,
  Images,
  MapPin,
  UsersRound,
} from "lucide-react";
import VillaCover from "@/components/common/VillaCover";
import "@/components/common/VillaList.css";
import "./villaSelection.css";
import { formatDateTr } from "./arama/aramaVerisi";

const formatter = new Intl.NumberFormat("tr-TR", {
  style: "currency",
  currency: "TRY",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});
const money = (value) => formatter.format(value);

function Price({ quote, mode }) {
  if (!quote)
    return <span className="text-xs text-slate-500">Fiyat hesaplanamadı</span>;
  const { minGecelik, maxGecelik, toplam, temizlik, geceSayisi } = quote;
  const nightly =
    minGecelik === maxGecelik
      ? money(maxGecelik)
      : money(minGecelik) + " – " + money(maxGecelik);
  return (
    <div className="ns-price-pair tabular-nums">
      <div>
        <div
          className={
            mode === "gecelik"
              ? "font-bold text-teal-700"
              : "font-semibold text-slate-700"
          }
        >
          {nightly}
        </div>
        <p className="mt-1 text-xs text-slate-500">Gecelik</p>
      </div>
      <div>
        <div
          className={
            mode === "toplam"
              ? "font-bold text-teal-700"
              : "font-bold text-slate-900"
          }
        >
          {money(toplam)}
        </div>
        <p className="mt-1 text-xs text-slate-500">{geceSayisi} gece toplam</p>
        {temizlik > 0 && (
          <p className="mt-1 text-[11px] text-slate-500">
            {money(temizlik)} temizlik dahil
          </p>
        )}
      </div>
    </div>
  );
}

function Rates({ villa, gapSearch, mode }) {
  if (!gapSearch) return <Price quote={villa.fiyat} mode={mode} />;
  return (
    <div className="divide-y divide-slate-200">
      {villa.bosluklar.map((gap) => (
        <div
          key={gap.giris + gap.cikis}
          className="space-y-2 py-3 first:pt-0 last:pb-0"
        >
          <p className="text-xs font-bold text-slate-700">
            {formatDateTr(gap.giris)} – {formatDateTr(gap.cikis)} ·{" "}
            {gap.geceSayisi} gece
          </p>
          <Price quote={gap.fiyat} mode={mode} />
          <p
            className={
              gap.minimumSureAltinda
                ? "text-xs font-medium text-amber-800"
                : "text-xs text-slate-500"
            }
          >
            Normal minimum {gap.normalMinimumGece} gece
            {gap.minimumSureAltinda && " · İstisna gerekli"}
          </p>
        </div>
      ))}
    </div>
  );
}

export default function VillaSelectionTable({
  rows,
  selectedIds,
  toggle,
  allChecked,
  togglePage,
  disabled = false,
  bulk = false,
  regionMap,
  gapSearch = false,
  mode,
  dated,
}) {
  const showStatus = bulk || !dated;
  const checkLabel = bulk
    ? "Bu sayfadaki villaları seç"
    : "Bu sayfadaki tüm emlakları seç";
  const inputClass = "size-4 shrink-0 accent-teal-700 disabled:opacity-50";
  if (!rows.length)
    return (
      <div className="grid min-h-52 place-content-center justify-items-center gap-2 p-6 text-center">
        <House className="text-slate-400" />
        <p className="font-semibold">Emlak bulunamadı</p>
        <p className="text-sm text-slate-500">
          {gapSearch
            ? "Seçtiğiniz tarihlerde filtrelere uyan boşluk bulunamadı."
            : "Arama kriterlerini değiştirip tekrar deneyin."}
        </p>
      </div>
    );
  return (
    <div className="ns-villa-wrap">
      <table
        className="ns-villa-list ns-selection"
        aria-label={
          bulk ? "Toplu işlem için emlaklar" : "Emlak arama sonuçları"
        }
      >
        <thead>
          <tr>
            <th scope="col">
              <label className="inline-flex cursor-pointer items-center gap-3">
                <input
                  type="checkbox"
                  aria-label={checkLabel}
                  checked={allChecked}
                  onChange={togglePage}
                  disabled={disabled}
                  className={inputClass}
                />
                <span className="ns-column-label">Emlak</span>
                <span className="ns-select-page">Bu sayfadakileri seç</span>
              </label>
            </th>
            <th scope="col">Bölge</th>
            <th scope="col">Kapasite</th>
            <th scope="col">
              {showStatus
                ? "Yayın"
                : gapSearch
                  ? "Boşluklar ve fiyatlar"
                  : "Konaklama fiyatı"}
            </th>
            <th scope="col">İşlemler</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((villa) => {
            const selected = selectedIds.includes(villa.id);
            const name = villa.emlakAdi || villa.ad || "Emlak #" + villa.id;
            const href = "/emlaklar/" + villa.id;
            return (
              <tr key={villa.id} data-selected={selected}>
                <td>
                  <div className="ns-villa-title">
                    <input
                      type="checkbox"
                      disabled={disabled}
                      checked={selected}
                      onChange={() => toggle(villa.id)}
                      aria-label={bulk ? name : name + " seç"}
                      className={inputClass}
                    />
                    <VillaCover
                      name={name}
                      id={villa.id}
                      src={villa.kapakFotografUrl}
                      preview={villa.kapakOnizlemeUrl}
                    />
                    <div className="min-w-0">
                      <Link
                        className="ns-villa-name"
                        title={name}
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        prefetch={false}
                      >
                        {name}
                      </Link>
                      <div className="ns-villa-sub">
                        #{villa.id} · {villa.emlakTipiAdi ?? villa.tip ?? "—"}
                      </div>
                    </div>
                  </div>
                </td>
                <td>
                  <div className="ns-villa-region flex items-center gap-1.5">
                    <MapPin size={15} />
                    {regionMap?.get(Number(villa.bolgeId)) ||
                      villa.bolgeAdi ||
                      villa.bolge ||
                      "—"}
                  </div>
                </td>
                <td>
                  <div className="ns-villa-stats">
                    {[
                      [UsersRound, "Kişi", villa.kapasite],
                      [
                        BedDouble,
                        "Yatak odası",
                        villa.yatakOdasiSayisi ?? villa.yatakOdasi,
                      ],
                      [Bath, "Banyo", villa.banyoSayisi ?? villa.banyo],
                    ].map(([Icon, label, value]) => (
                      <span key={label} title={label}>
                        <Icon aria-hidden="true" size={16} />
                        <span className="sr-only">{label}</span>
                        {value ?? "–"}
                      </span>
                    ))}
                  </div>
                </td>
                <td className={showStatus ? "ns-bulk-status" : "ns-rates"}>
                  {showStatus ? (
                    <span
                      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ring-inset ${villa.yayinda ? "bg-emerald-50 text-emerald-700 ring-emerald-200" : "bg-slate-100 text-slate-600 ring-slate-200"}`}
                    >
                      <span className="size-1.5 rounded-full bg-current" />
                      {villa.yayinda ? "Yayında" : "Yayında değil"}
                    </span>
                  ) : (
                    <Rates villa={villa} gapSearch={gapSearch} mode={mode} />
                  )}
                </td>
                <td>
                  <div className="ns-villa-actions">
                    {bulk && (
                      <Link
                        href={href + "/fotograflar"}
                        title="Fotoğraflar"
                        aria-label={name + " fotoğraflarını yönet"}
                        prefetch={false}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ns-villa-quick"
                      >
                        <Images size={17} />
                      </Link>
                    )}
                    <Link
                      href={href + "/takvim"}
                      title="Takvim"
                      aria-label={name + " takvimini aç"}
                      prefetch={false}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ns-villa-quick"
                    >
                      <CalendarDays size={17} />
                    </Link>
                    <Link
                      href={href}
                      title="Emlakı görüntüle"
                      aria-label={name + " görüntüle"}
                      prefetch={false}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ns-villa-quick"
                    >
                      <Eye size={17} />
                    </Link>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
