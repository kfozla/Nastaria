"use client";

import VillaCover from "@/components/common/VillaCover";
import "@/components/common/VillaList.css";
import Pagination from "@/components/common/Pagination";
import { useState } from "react";
import Link from "next/link";
import {
  House,
  MapPin,
  UsersRound,
  CalendarDays,
  Images,
  BedDouble,
  Bath,
  Loader2,
} from "lucide-react";
import EmlakActions from "./emlakActions";
import { updateEmlakYayinDurumu } from "@/app/services/emlak.service";

export default function EmlakTable({
  emlaklar,
  onDelete,
  page,
  pageSize,
  totalItems,
  onPageChange,
  onEdit,
  onDetail,
  onYayinDurumuChange,
}) {
  const [updatingId, setUpdatingId] = useState(null);
  const [yayinOverrides, setYayinOverrides] = useState({});
  const [yayinError, setYayinError] = useState("");

  async function handleYayinDurumu(emlak) {
    if (updatingId !== null) return;

    const mevcutDurum = yayinOverrides[emlak.id] ?? emlak.yayinda === true;
    const yeniDurum = !mevcutDurum;

    setUpdatingId(emlak.id);
    setYayinError("");

    try {
      await updateEmlakYayinDurumu(emlak.id, yeniDurum);
      setYayinOverrides((prev) => ({
        ...prev,
        [emlak.id]: yeniDurum,
      }));
      // Parent isterse listeyi API'den yenileyebilir.
      // Callback başarısız olsa bile API kaydı başarılıdır.
      if (onYayinDurumuChange) {
        try {
          await onYayinDurumuChange(emlak.id, yeniDurum);
        } catch (refreshError) {
          console.error(
            "Yayın durumu sonrası liste yenilenemedi:",
            refreshError,
          );
        }
      }
    } catch (error) {
      console.error("Yayın durumu güncelleme hatası:", error);
      setYayinError(
        error?.response?.data?.message ||
          error?.response?.data?.title ||
          "Yayın durumu değiştirilemedi. Tekrar deneyin.",
      );
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <div>
      {yayinError && (
        <div
          role="alert"
          className="mb-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {yayinError}
        </div>
      )}
      <div className="ns-villa-wrap">
        <div className="ns-villa-scroll">
          <table aria-label="Emlak listesi" className="ns-villa-list">
            <thead>
              <tr>
                <th scope="col">Emlak</th>
                <th scope="col">Bölge</th>
                <th scope="col">Kapasite</th>
                <th scope="col">Yayın</th>
                <th scope="col">İşlemler</th>
              </tr>
            </thead>
            <tbody>
              {emlaklar.map((emlak) => {
                const name = emlak.emlakAdi || "Emlak #" + emlak.id;
                const live = yayinOverrides[emlak.id] ?? emlak.yayinda === true;
                const action = live ? "Yayından kaldır" : "Yayına al";
                const href = "/emlaklar/" + emlak.id;
                return (
                  <tr key={emlak.id}>
                    <td>
                      <div className="ns-villa-title">
                        <VillaCover
                          id={emlak.id}
                          name={name}
                          src={emlak.kapakFotografUrl}
                          preview={emlak.kapakOnizlemeUrl}
                        />
                        <div className="min-w-0">
                          <Link
                            prefetch={false}
                            href={href}
                            className="ns-villa-name"
                            title={name}
                          >
                            {name}
                          </Link>
                          <div className="ns-villa-sub">
                            #{emlak.id} ·{" "}
                            {emlak.emlakTipiAdi ?? emlak.emlakTipi ?? "—"}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="ns-villa-region flex items-center gap-1.5">
                        <MapPin size={15} />
                        {emlak.bolgeAdi || "—"}
                      </div>
                    </td>
                    <td>
                      <div className="ns-villa-stats">
                        {[
                          [UsersRound, "Kişi", emlak.kapasite],
                          [BedDouble, "Yatak odası", emlak.yatakOdasiSayisi],
                          [Bath, "Banyo", emlak.banyoSayisi],
                        ].map(([Icon, label, value]) => (
                          <span key={label} title={label}>
                            <Icon size={16} aria-hidden="true" />
                            <span className="sr-only">{label}</span>
                            {value ?? "–"}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="ns-villa-publish">
                      <button
                        type="button"
                        aria-label={name + ": " + action}
                        title={action}
                        disabled={updatingId !== null}
                        onClick={() => handleYayinDurumu(emlak)}
                        className={`inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded-full px-3 text-xs font-semibold ring-1 ring-inset transition disabled:opacity-60 ${
                          live
                            ? "bg-emerald-50 text-emerald-700 ring-emerald-200 hover:bg-emerald-100"
                            : "bg-slate-100 text-slate-600 ring-slate-200 hover:bg-slate-200"
                        }`}
                      >
                        {updatingId === emlak.id ? (
                          <Loader2 size={13} className="animate-spin" />
                        ) : (
                          <span className="size-1.5 rounded-full bg-current" />
                        )}
                        {live ? "Yayında" : "Yayında değil"}
                      </button>
                    </td>
                    <td className="ns-villa-tools">
                      <div className="ns-villa-actions">
                        <Link
                          prefetch={false}
                          className="ns-villa-quick"
                          href={href + "/fotograflar"}
                          title="Fotoğraflar"
                          aria-label={name + " fotoğraflarını yönet"}
                        >
                          <Images size={17} />
                        </Link>
                        <Link
                          prefetch={false}
                          className="ns-villa-quick"
                          href={href + "/takvim"}
                          title="Takvim"
                          aria-label={name + " takvimini aç"}
                        >
                          <CalendarDays size={17} />
                        </Link>
                        <EmlakActions
                          emlak={emlak}
                          onDelete={onDelete}
                          onEdit={onEdit}
                          onDetail={onDetail}
                        />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Empty State */}

        {emlaklar.length === 0 && (
          <div className="flex min-h-64 flex-col items-center justify-center px-6 text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
              <House size={26} />
            </div>

            <p className="text-sm font-semibold text-slate-800">
              Emlak bulunamadı
            </p>

            <p className="mt-2 text-xs text-slate-500">
              Arama veya filtrelerinizi değiştirebilirsiniz.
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
    </div>
  );
}
