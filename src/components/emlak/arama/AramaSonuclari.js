import VillaSelectionTable from "@/components/emlak/VillaSelectionTable";
import VillaListSkeleton from "@/components/common/VillaListSkeleton";
import Pagination from "@/components/common/Pagination";
import { AlertCircle, House } from "lucide-react";
import { formatDateTr } from "./aramaVerisi";

export function AramaSonuclari({
  loading,
  gapSearchActive,
  totalCount,
  totalGapsOnPage,
  pageSize,
  setPageSize,
  setPage,
  error,
  allVisibleSelected,
  toggleVisible,
  applied,
  visibleEmlaklar,
  selectedIds,
  toggleSelected,
  regionMap,
  page,
}) {
  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-5 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <House size={20} />
          </div>

          <div>
            <h2 className="text-sm font-bold text-slate-900">
              Arama Sonuçları
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              {loading
                ? "Yükleniyor..."
                : gapSearchActive
                  ? `${totalCount} uygun emlak · bu sayfada ${totalGapsOnPage} boşluk`
                  : `${totalCount} emlak bulundu`}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {applied.giris
                ? formatDateTr(applied.giris) +
                  " – " +
                  formatDateTr(applied.cikis)
                : "Fiyatları görmek için giriş ve çıkış tarihlerini seçin."}
              {applied.maxFiyat.trim() &&
                " · " +
                  (applied.fiyatTuru === "gecelik" ? "Gecelik" : "Toplam") +
                  " en fazla " +
                  applied.maxFiyat.trim() +
                  " TL"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <label
            htmlFor="pageSize"
            className="text-xs font-medium text-slate-500"
          >
            Sayfa başına
          </label>

          <select
            id="pageSize"
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value));

              setPage(1);
            }}
            className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700"
          >
            {[10, 20, 50, 100].map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="mx-5 mt-5 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600"
        >
          <AlertCircle size={19} />

          {error}
        </div>
      )}

      {loading ? (
        <VillaListSkeleton label="Emlaklar yükleniyor..." />
      ) : (
        <>
          <VillaSelectionTable
            rows={visibleEmlaklar}
            selectedIds={selectedIds}
            toggle={toggleSelected}
            allChecked={allVisibleSelected}
            togglePage={toggleVisible}
            regionMap={regionMap}
            dated={Boolean(applied.giris)}
            gapSearch={gapSearchActive}
            mode={applied.fiyatTuru}
          />
          <Pagination
            page={page}
            pageSize={pageSize}
            totalItems={totalCount}
            onPageChange={setPage}
            disabled={loading}
          />
        </>
      )}
    </section>
  );
}
