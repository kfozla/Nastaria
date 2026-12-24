import { ChevronDown, Check } from "lucide-react";

export function TipFiltresi({
  typesRef,
  setTypesOpen,
  setRegionsOpen,
  setFeaturesOpen,
  typesOpen,
  filters,
  types,
  updateFilter,
}) {
  return (
    <div ref={typesRef} className="relative">
      <button
        type="button"
        onClick={() => {
          setTypesOpen((prev) => !prev);
          setRegionsOpen(false);
          setFeaturesOpen(false);
        }}
        aria-expanded={typesOpen}
        aria-label="Emlak tipi seç"
        className={`flex h-11 w-full items-center justify-between gap-2 rounded-xl border bg-white px-3 text-left text-sm transition ${
          filters.emlakTipi !== ""
            ? "border-blue-300 text-blue-700"
            : "border-slate-200 text-slate-700 hover:border-slate-300"
        }`}
      >
        <span className="min-w-0 truncate">
          {filters.emlakTipi !== ""
            ? (types.find(
                (type) => String(type.value) === String(filters.emlakTipi),
              )?.label ?? "Emlak Tipi")
            : "Tüm Emlak Tipleri"}
        </span>

        <ChevronDown
          size={17}
          className={`shrink-0 text-slate-400 transition-transform ${
            typesOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {typesOpen && (
        <div className="absolute left-0 top-full z-50 mt-2 w-full min-w-56 overflow-hidden rounded-2xl border border-slate-200 bg-white p-2 shadow-xl">
          {/* Tümü seçeneği */}
          <button
            type="button"
            onClick={() => {
              updateFilter("emlakTipi", "");
              setTypesOpen(false);
            }}
            className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition hover:bg-slate-50 ${
              filters.emlakTipi === ""
                ? "bg-blue-50 text-blue-700"
                : "text-slate-700"
            }`}
          >
            <span
              className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                filters.emlakTipi === ""
                  ? "border-blue-600 bg-blue-600 text-white"
                  : "border-slate-300"
              }`}
            >
              {filters.emlakTipi === "" && <Check size={12} strokeWidth={3} />}
            </span>

            <span className="flex-1 font-medium">Tüm Emlak Tipleri</span>
          </button>

          <div className="my-2 border-t border-slate-100" />

          {/* Tip seçenekleri */}
          <div className="max-h-64 overflow-y-auto">
            {types.map((type) => {
              const selected = String(filters.emlakTipi) === String(type.value);

              return (
                <button
                  key={type.value}
                  type="button"
                  onClick={() => {
                    updateFilter("emlakTipi", String(type.value));
                    setTypesOpen(false);
                  }}
                  className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition ${
                    selected
                      ? "bg-blue-50 font-semibold text-blue-700"
                      : "text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  <span
                    className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border transition ${
                      selected
                        ? "border-blue-600 bg-blue-600 text-white"
                        : "border-slate-300 bg-white"
                    }`}
                  >
                    {selected && <Check size={12} strokeWidth={3} />}
                  </span>

                  <span className="flex-1 truncate">{type.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
