import { ChevronLeft, ChevronRight, Search, X, Filter } from "lucide-react";
import {
  MONTHS,
  inputClass,
  todayParts,
} from "@/components/firsatlar/firsatUtils";

export function FirsatFiltreleri({
  changePeriodMode,
  period,
  moveMonth,
  setPeriod,
  setPage,
  tab,
  setEmlakId,
  emlakIdInput,
  setEmlakIdInput,
  setVillaAdi,
  villaAdiInput,
  setVillaAdiInput,
  villaAdi,
  nights,
  updateNight,
}) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <div className="mb-4 flex items-center gap-2 text-sm font-bold text-slate-800">
        <Filter size={17} className="text-blue-600" /> Filtreler
      </div>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => changePeriodMode("all")}
          className={`rounded-xl px-4 py-2 text-sm font-semibold ${period.mode === "all" ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}
        >
          Gelecek 366 gün
        </button>
        <button
          type="button"
          onClick={() => changePeriodMode("month")}
          className={`rounded-xl px-4 py-2 text-sm font-semibold ${period.mode === "month" ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}
        >
          Ay seç
        </button>
      </div>
      {period.mode === "month" && (
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <div className="flex items-center rounded-xl border border-slate-200">
            <button
              type="button"
              onClick={() => moveMonth(-1)}
              aria-label="Önceki ay"
              className="p-2.5 hover:bg-slate-50"
            >
              <ChevronLeft size={18} />
            </button>
            <span className="min-w-36 text-center text-sm font-bold text-slate-800">
              {MONTHS[period.month - 1]} {period.year}
            </span>
            <button
              type="button"
              onClick={() => moveMonth(1)}
              aria-label="Sonraki ay"
              className="p-2.5 hover:bg-slate-50"
            >
              <ChevronRight size={18} />
            </button>
          </div>
          <button
            type="button"
            className="rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
            onClick={() => {
              setPeriod({ mode: "month", ...todayParts() });
              setPage(1);
            }}
          >
            Bu ay
          </button>
        </div>
      )}
      <div className="mt-4 flex flex-wrap items-end gap-4">
        {tab === "discounts" ? (
          <form
            className="min-w-48 flex-1 sm:max-w-xs"
            onSubmit={(e) => {
              e.preventDefault();
              setEmlakId(emlakIdInput.trim());
              setPage(1);
            }}
          >
            <label
              htmlFor="discount-villa"
              className="mb-1.5 block text-xs font-semibold text-slate-600"
            >
              Villa ID (isteğe bağlı)
            </label>
            <div className="flex gap-2">
              <input
                id="discount-villa"
                type="number"
                min="1"
                step="1"
                className={inputClass}
                value={emlakIdInput}
                placeholder="Örn. 12"
                onChange={(e) => setEmlakIdInput(e.target.value)}
              />
              <button
                type="submit"
                aria-label="Villa filtresini uygula"
                className="rounded-xl bg-blue-600 px-3 text-white hover:bg-blue-700"
              >
                <Search size={17} />
              </button>
            </div>
          </form>
        ) : (
          <>
            <form
              className="min-w-48 flex-1 sm:max-w-sm"
              onSubmit={(e) => {
                e.preventDefault();
                setVillaAdi(villaAdiInput.trim());
                setPage(1);
              }}
            >
              <label
                htmlFor="gap-villa-adi"
                className="mb-1.5 block text-xs font-semibold text-slate-600"
              >
                Villa adına göre ara
              </label>
              <div className="flex gap-2">
                <input
                  id="gap-villa-adi"
                  type="search"
                  className={inputClass}
                  value={villaAdiInput}
                  placeholder="Örn. Villa Romantik"
                  onChange={(e) => setVillaAdiInput(e.target.value)}
                />
                <button
                  type="submit"
                  aria-label="Villa adına göre ara"
                  className="rounded-xl bg-blue-600 px-3 text-white hover:bg-blue-700"
                >
                  <Search size={17} />
                </button>
                {villaAdi && (
                  <button
                    type="button"
                    title="Aramayı temizle"
                    aria-label="Aramayı temizle"
                    onClick={() => {
                      setVillaAdiInput("");
                      setVillaAdi("");
                      setPage(1);
                    }}
                    className="rounded-xl border border-slate-200 px-3 text-slate-600 hover:bg-slate-50"
                  >
                    <X size={17} />
                  </button>
                )}
              </div>
            </form>
            <div>
              <p className="mb-1.5 text-xs font-semibold text-slate-600">
                Gece sayısı
              </p>
              <div className="flex gap-2">
                {[2, 3, 4].map((n) => (
                  <label
                    key={n}
                    className={`cursor-pointer rounded-xl border px-3 py-2 text-sm font-semibold ${nights.includes(n) ? "border-blue-300 bg-blue-50 text-blue-700" : "border-slate-200 text-slate-500"}`}
                  >
                    <input
                      type="checkbox"
                      checked={nights.includes(n)}
                      onChange={() => updateNight(n)}
                      className="sr-only"
                    />
                    {n} gece
                  </label>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
