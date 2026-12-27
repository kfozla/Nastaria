import Thumbnail from "@/components/common/Thumbnail";
import Pagination from "@/components/common/Pagination";
import Link from "next/link";
import {
  AlertCircle,
  Bath,
  BedDouble,
  House,
  Loader2,
  MapPin,
  UsersRound,
} from "lucide-react";
import { formatDateTr } from "@/components/emlak/arama/aramaVerisi";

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
  visibleIds,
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
        <div className="flex min-h-[300px] flex-col items-center justify-center gap-3">
          <Loader2 size={30} className="animate-spin text-blue-600" />

          <p className="text-sm text-slate-500">Emlaklar yükleniyor...</p>
        </div>
      ) : (
        <>
          <div className="w-full overflow-x-auto pb-3">
            <table className="w-full min-w-[900px] text-left">
              <thead className="bg-slate-50">
                <tr className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="w-14 px-5 py-4">
                    <input
                      type="checkbox"
                      aria-label="Bu sayfadaki tüm emlakları seç"
                      checked={allVisibleSelected}
                      onChange={toggleVisible}
                      disabled={!visibleIds.length}
                      className="h-4 w-4 accent-blue-600"
                    />
                  </th>

                  <th className="px-4 py-4">Emlak</th>

                  <th className="px-4 py-4">Bölge</th>

                  <th className="px-4 py-4">Tip</th>

                  <th className="px-4 py-4">Kapasite</th>

                  <th className="px-4 py-4">Yatak Odası</th>

                  <th className="px-4 py-4">Banyo</th>

                  {gapSearchActive && (
                    <th className="min-w-[260px] px-4 py-4">
                      Bulunan Boşluklar
                    </th>
                  )}

                  <th className="px-4 py-4 text-right">Detay</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {visibleEmlaklar.map((emlak) => {
                  const checked = selectedIds.includes(emlak.id);

                  return (
                    <tr
                      key={emlak.id}
                      className={`transition hover:bg-slate-50/70 ${
                        checked ? "bg-blue-50/40" : ""
                      }`}
                    >
                      <td className="px-5 py-4">
                        <input
                          type="checkbox"
                          aria-label={`${emlak.emlakAdi} seç`}
                          checked={checked}
                          onChange={() => toggleSelected(emlak.id)}
                          className="h-4 w-4 accent-blue-600"
                        />
                      </td>

                      {/* PHOTO + NAME */}

                      <td className="px-4 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-16 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-slate-100">
                            <Thumbnail
                              contain
                              src={emlak.kapakFotografUrl}
                              alt={emlak.emlakAdi}
                            >
                              <House size={23} className="text-slate-400" />
                            </Thumbnail>
                          </div>

                          <div className="min-w-0">
                            <p className="max-w-[200px] truncate text-sm font-bold text-slate-900">
                              {emlak.emlakAdi}
                            </p>

                            <p className="mt-1 text-xs text-slate-400">
                              #{emlak.id}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* REGION */}

                      <td className="px-4 py-4">
                        <span className="flex items-center gap-1.5 text-sm text-slate-600">
                          <MapPin size={15} className="text-slate-400" />

                          {regionMap.get(Number(emlak.bolgeId)) ||
                            emlak.bolgeAdi ||
                            "-"}
                        </span>
                      </td>

                      {/* TYPE */}

                      <td className="px-4 py-4">
                        <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">
                          {emlak.emlakTipiAdi}
                        </span>
                      </td>

                      {/* CAPACITY */}

                      <td className="px-4 py-4">
                        <span className="flex items-center gap-1.5 text-sm text-slate-600">
                          <UsersRound size={16} className="text-slate-400" />

                          {emlak.kapasite ?? "-"}
                        </span>
                      </td>

                      {/* BEDROOMS */}

                      <td className="px-4 py-4">
                        <span className="flex items-center gap-1.5 text-sm text-slate-600">
                          <BedDouble size={16} className="text-slate-400" />

                          {emlak.yatakOdasiSayisi}
                        </span>
                      </td>

                      {/* BATHROOMS */}

                      <td className="px-4 py-4">
                        <span className="flex items-center gap-1.5 text-sm text-slate-600">
                          <Bath size={16} className="text-slate-400" />

                          {emlak.banyoSayisi}
                        </span>
                      </td>

                      {gapSearchActive && (
                        <td className="px-4 py-4">
                          <div className="flex min-w-[240px] flex-col gap-2">
                            {emlak.bosluklar.map((gap, index) => (
                              <div
                                key={`${gap.giris}-${gap.cikis}-${index}`}
                                className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2"
                              >
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="text-xs font-bold text-amber-900">
                                    {formatDateTr(gap.giris)} –{" "}
                                    {formatDateTr(gap.cikis)}
                                  </span>
                                  <span className="rounded-full bg-amber-200/70 px-2 py-0.5 text-[11px] font-semibold text-amber-900">
                                    {gap.geceSayisi} gece
                                  </span>
                                </div>
                                <p className="mt-1 text-[11px] text-amber-800">
                                  Normal minimum: {gap.normalMinimumGece} gece
                                  {gap.minimumSureAltinda
                                    ? " · İstisna gerekli"
                                    : ""}
                                </p>
                              </div>
                            ))}
                          </div>
                        </td>
                      )}

                      {/* DETAILS */}

                      <td className="px-4 py-4 text-right">
                        <Link
                          href={`/emlaklar/${emlak.id}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs font-semibold text-blue-600 hover:text-blue-700"
                        >
                          Görüntüle
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {!visibleEmlaklar.length && (
              <div className="flex min-h-60 flex-col items-center justify-center px-6 text-center">
                <House size={28} className="mb-3 text-slate-400" />

                <p className="text-sm font-semibold text-slate-800">
                  Emlak bulunamadı
                </p>

                <p className="mt-2 text-xs text-slate-500">
                  {gapSearchActive
                    ? "Bu tarihlerde seçilen gece uzunluğunda rezervasyon arası boşluk bulunamadı."
                    : "Filtrelerinizi değiştirip tekrar arayabilirsiniz."}
                </p>
              </div>
            )}
          </div>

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
