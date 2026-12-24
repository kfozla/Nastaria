import {
  Search,
  ChevronDown,
  ChevronRight,
  Check,
  Minus,
  MapPin,
  X,
} from "lucide-react";
import { useMemo } from "react";
import { collectDescendantIds } from "@/components/emlak/filtre/bolgeSecimi";

export function RegionNode({
  node,
  selectedIds,
  expandedIds,
  onToggle,
  onExpand,
  depth = 0,
}) {
  const ids = useMemo(
    () => collectDescendantIds(node.sourceNode ?? node),
    [node],
  );

  const selectedCount = ids.filter((id) => selectedIds.has(id)).length;

  const fullySelected = selectedCount === ids.length;
  const partiallySelected = selectedCount > 0 && !fullySelected;

  const hasChildren = node.children.length > 0;
  const expanded = expandedIds.has(node.id);

  return (
    <div>
      <div
        className={`flex items-center gap-1 rounded-lg transition-colors ${
          fullySelected ? "bg-blue-50/80" : "hover:bg-slate-50"
        }`}
        style={{
          paddingLeft: `${8 + depth * 18}px`,
        }}
      >
        {hasChildren ? (
          <button
            type="button"
            onClick={() => onExpand(node.id)}
            aria-label={`${node.name} alt bölgelerini ${
              expanded ? "kapat" : "aç"
            }`}
            aria-expanded={expanded}
            className="flex h-9 w-7 shrink-0 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            {expanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
          </button>
        ) : (
          <span className="block w-7 shrink-0" />
        )}

        <button
          type="button"
          role="checkbox"
          aria-checked={partiallySelected ? "mixed" : fullySelected}
          onClick={() => onToggle(node.sourceNode ?? node)}
          className="flex min-h-10 min-w-0 flex-1 items-center gap-2.5 py-1.5 pr-2 text-left"
        >
          <span
            className={`flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[5px] border transition-colors ${
              fullySelected
                ? "border-blue-600 bg-blue-600 text-white"
                : partiallySelected
                  ? "border-blue-600 bg-blue-100 text-blue-600"
                  : "border-slate-300 bg-white"
            }`}
          >
            {fullySelected && <Check size={13} strokeWidth={3} />}
            {partiallySelected && <Minus size={13} strokeWidth={3} />}
          </span>

          <span
            className={`min-w-0 flex-1 truncate text-sm ${
              fullySelected ? "font-semibold text-blue-700" : "text-slate-700"
            }`}
          >
            {node.name}
          </span>

          {hasChildren && (
            <span className="shrink-0 rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-500">
              {node.children.length} alt
            </span>
          )}
        </button>
      </div>

      {hasChildren && expanded && (
        <div>
          {node.children.map((child) => (
            <RegionNode
              key={child.id}
              node={child}
              depth={depth + 1}
              selectedIds={selectedIds}
              expandedIds={expandedIds}
              onToggle={onToggle}
              onExpand={onExpand}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function BolgeFiltresi({
  regionsRef,
  setRegionsOpen,
  setFeaturesOpen,
  regionsOpen,
  selectedRegionIds,
  regionSearch,
  setRegionSearch,
  selectAllRegions,
  clearRegions,
  visibleTree,
  visibleExpandedIds,
  toggleRegion,
  toggleExpand,
}) {
  return (
    <div ref={regionsRef} className="relative">
      <button
        type="button"
        onClick={() => {
          setRegionsOpen((prev) => !prev);
          setFeaturesOpen(false);
        }}
        aria-expanded={regionsOpen}
        aria-label="Bölgeleri seç"
        className={`flex h-11 w-full items-center justify-between gap-2 rounded-xl border bg-white px-3 text-left text-sm transition ${
          selectedRegionIds.size > 0
            ? "border-blue-300 text-blue-700"
            : "border-slate-200 text-slate-700 hover:border-slate-300"
        }`}
      >
        <div className="flex min-w-0 items-center gap-2">
          <MapPin size={17} className="shrink-0 text-slate-400" />

          <span className="truncate">
            {selectedRegionIds.size > 0
              ? `${selectedRegionIds.size} bölge seçildi`
              : "Tüm Bölgeler"}
          </span>
        </div>

        <ChevronDown
          size={17}
          className={`shrink-0 text-slate-400 transition-transform ${
            regionsOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {regionsOpen && (
        <div className="absolute left-0 top-full z-50 mt-2 w-[min(340px,calc(100vw-40px))] max-w-none overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
          {/* Dropdown başlık */}
          <div className="border-b border-slate-100 p-3">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm font-bold text-slate-800">
                Bölgeleri Seç
              </span>

              <button
                type="button"
                onClick={() => setRegionsOpen(false)}
                aria-label="Bölge seçimini kapat"
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X size={17} />
              </button>
            </div>

            <div className="relative">
              <Search
                size={15}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                value={regionSearch}
                onChange={(e) => setRegionSearch(e.target.value)}
                placeholder="Bölge ara..."
                aria-label="Bölge ara"
                className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm outline-none focus:border-blue-500 focus:bg-white"
              />
            </div>

            <div className="mt-3 flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">
                {selectedRegionIds.size} seçili
              </span>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={selectAllRegions}
                  className="text-xs font-semibold text-blue-600 hover:text-blue-700"
                >
                  Tümünü Seç
                </button>

                <button
                  type="button"
                  onClick={clearRegions}
                  className="text-xs font-semibold text-slate-500 hover:text-red-600"
                >
                  Temizle
                </button>
              </div>
            </div>
          </div>

          {/* Bölge ağacı */}
          <div className="max-h-80 overflow-y-auto p-2">
            {visibleTree.map((node) => (
              <RegionNode
                key={node.id}
                node={node}
                selectedIds={selectedRegionIds}
                expandedIds={visibleExpandedIds}
                onToggle={toggleRegion}
                onExpand={toggleExpand}
              />
            ))}

            {visibleTree.length === 0 && (
              <p className="px-3 py-8 text-center text-sm text-slate-400">
                Bölge bulunamadı.
              </p>
            )}
          </div>

          <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50 px-4 py-3">
            <p className="text-xs text-slate-500">
              Üst bölge tüm alt bölgeleri seçer.
            </p>

            <button
              type="button"
              onClick={() => setRegionsOpen(false)}
              className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
            >
              Tamam
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
