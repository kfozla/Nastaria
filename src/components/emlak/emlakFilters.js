"use client";

import {
  buildRegionTree,
  collectDescendantIds,
} from "@/components/emlak/filtre/bolgeSecimi";
import { BolgeFiltresi } from "@/components/emlak/filtre/BolgeFiltresi";
import { TipFiltresi } from "@/components/emlak/filtre/TipFiltresi";
import {
  Search,
  RotateCcw,
  SlidersHorizontal,
  ChevronDown,
  Check,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

// Flat bölge listesini ağaç yapısına dönüştürür.

// Bir bölge ve bütün alt bölgelerinin ID'leri

export default function EmlakFilters({
  search,
  onSearchChange,
  filters,
  onFiltersChange,
  regions = [],
  types = [],
  features = [],
  onReset,
}) {
  const [featuresOpen, setFeaturesOpen] = useState(false);
  const [regionsOpen, setRegionsOpen] = useState(false);
  const [regionSearch, setRegionSearch] = useState("");
  const [expandedIds, setExpandedIds] = useState(new Set());
  const [typesOpen, setTypesOpen] = useState(false);
  const typesRef = useRef(null);

  const featuresRef = useRef(null);
  const regionsRef = useRef(null);

  const selectedRegionIds = useMemo(
    () => new Set((filters.bolgeIds ?? []).map(Number)),
    [filters.bolgeIds],
  );

  const regionTree = useMemo(() => buildRegionTree(regions), [regions]);

  const allRegionIds = useMemo(
    () => regions.map((region) => Number(region.id)).filter(Number.isInteger),
    [regions],
  );

  // Dropdown dışına tıklandığında kapat
  useEffect(() => {
    if (!featuresOpen && !regionsOpen) return;

    const handleOutside = (event) => {
      if (featuresOpen && !featuresRef.current?.contains(event.target)) {
        setFeaturesOpen(false);
      }

      if (regionsOpen && !regionsRef.current?.contains(event.target)) {
        setRegionsOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setFeaturesOpen(false);
        setRegionsOpen(false);
      }
    };

    document.addEventListener("pointerdown", handleOutside);

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("pointerdown", handleOutside);

      document.removeEventListener("keydown", handleEscape);
    };
  }, [featuresOpen, regionsOpen]);

  useEffect(() => {
    if (!typesOpen) return;

    const handleOutside = (event) => {
      if (!typesRef.current?.contains(event.target)) {
        setTypesOpen(false);
      }
    };

    document.addEventListener("pointerdown", handleOutside);

    return () => {
      document.removeEventListener("pointerdown", handleOutside);
    };
  }, [typesOpen]);

  const updateFilter = (key, value) => {
    onFiltersChange((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const toggleFeature = (id) => {
    onFiltersChange((prev) => {
      const selected = prev.ozellikIds ?? [];

      return {
        ...prev,
        ozellikIds: selected.includes(id)
          ? selected.filter((value) => value !== id)
          : [...selected, id],
      };
    });
  };

  // Üst bölge seçilirse tüm alt bölge ID'leri seçilir.
  // Alt bölge tek tek kaldırılabilir.
  const toggleRegion = (node) => {
    const subtreeIds = collectDescendantIds(node);

    onFiltersChange((prev) => {
      const selected = new Set((prev.bolgeIds ?? []).map(Number));

      const allSelected = subtreeIds.every((id) => selected.has(id));

      for (const id of subtreeIds) {
        if (allSelected) {
          selected.delete(id);
        } else {
          selected.add(id);
        }
      }

      return {
        ...prev,
        bolgeIds: [...selected],
      };
    });
  };

  const toggleExpand = (id) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);

      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }

      return next;
    });
  };

  const selectAllRegions = () => {
    updateFilter("bolgeIds", allRegionIds);
  };

  const clearRegions = () => {
    updateFilter("bolgeIds", []);
  };

  // Bölge araması: eşleşen dalı ve üstlerini göster.
  const visibleTree = useMemo(() => {
    const term = regionSearch.trim().toLocaleLowerCase("tr-TR");

    if (!term) return regionTree;

    const filterTree = (nodes) => {
      const result = [];

      for (const node of nodes) {
        const children = filterTree(node.children);

        const matches = node.name.toLocaleLowerCase("tr-TR").includes(term);

        if (matches || children.length > 0) {
          result.push({
            ...node,
            sourceNode: node.sourceNode ?? node,
            children: matches ? node.children : children,
          });
        }
      }

      return result;
    };

    return filterTree(regionTree);
  }, [regionTree, regionSearch]);

  // Bölge ararken eşleşen alt dalları aç.
  const visibleExpandedIds = useMemo(() => {
    if (!regionSearch.trim()) return expandedIds;

    const next = new Set(expandedIds);

    const visit = (nodes) => {
      for (const node of nodes) {
        if (node.children.length > 0) {
          next.add(node.id);
          visit(node.children);
        }
      }
    };

    visit(visibleTree);
    return next;
  }, [expandedIds, regionSearch, visibleTree]);

  return (
    <div className="border-b border-slate-100 p-5 sm:p-6">
      <div className="mb-4 flex items-center gap-2">
        <SlidersHorizontal size={18} className="text-blue-600" />
        <h2 className="text-sm font-bold text-slate-800">
          Arama ve Filtreleme
        </h2>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-5">
        {/* Özellik filtresi */}
        <div ref={featuresRef} className="relative">
          <button
            type="button"
            onClick={() => {
              setFeaturesOpen((prev) => !prev);
              setRegionsOpen(false);
            }}
            aria-expanded={featuresOpen}
            className="flex h-11 w-full items-center justify-between rounded-xl border border-slate-200 bg-white px-3 text-left text-sm text-slate-700 hover:border-blue-400"
          >
            <span className="truncate">
              {filters.ozellikIds.length > 0
                ? `${filters.ozellikIds.length} özellik seçildi`
                : "Tüm Özellikler"}
            </span>

            <ChevronDown
              size={17}
              className={`shrink-0 text-slate-400 transition-transform ${
                featuresOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {featuresOpen && (
            <div className="absolute left-0 top-full z-40 mt-2 max-h-72 w-full min-w-60 overflow-y-auto rounded-xl border border-slate-200 bg-white p-2 shadow-xl">
              {features.map((feature) => {
                const selected = filters.ozellikIds.includes(feature.id);

                return (
                  <label
                    key={feature.id}
                    className="flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-700 hover:bg-slate-50"
                  >
                    <input
                      type="checkbox"
                      checked={selected}
                      onChange={() => toggleFeature(feature.id)}
                      className="h-4 w-4 accent-blue-600"
                    />

                    <span className="flex-1">{feature.ozellikAdi}</span>

                    {selected && <Check size={15} className="text-blue-600" />}
                  </label>
                );
              })}

              {features.length === 0 && (
                <p className="px-3 py-4 text-center text-xs text-slate-400">
                  Özellik bulunamadı.
                </p>
              )}
            </div>
          )}
        </div>

        {/* Emlak adına göre arama */}
        <div className="relative">
          <Search
            size={18}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Emlak adına göre ara..."
            aria-label="Emlak ara"
            className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
          />
        </div>

        {/* Hiyerarşik çoklu bölge seçimi */}
        <BolgeFiltresi
          regionsRef={regionsRef}
          setRegionsOpen={setRegionsOpen}
          setFeaturesOpen={setFeaturesOpen}
          regionsOpen={regionsOpen}
          selectedRegionIds={selectedRegionIds}
          regionSearch={regionSearch}
          setRegionSearch={setRegionSearch}
          selectAllRegions={selectAllRegions}
          clearRegions={clearRegions}
          visibleTree={visibleTree}
          visibleExpandedIds={visibleExpandedIds}
          toggleRegion={toggleRegion}
          toggleExpand={toggleExpand}
        />

        {/* Emlak Tipi Filtresi */}
        <TipFiltresi
          typesRef={typesRef}
          setTypesOpen={setTypesOpen}
          setRegionsOpen={setRegionsOpen}
          setFeaturesOpen={setFeaturesOpen}
          typesOpen={typesOpen}
          filters={filters}
          types={types}
          updateFilter={updateFilter}
        />

        {/* Minimum kapasite ve sıfırla */}
        <div className="flex gap-2">
          <input
            type="number"
            min="1"
            step="1"
            value={filters.minKapasite}
            onChange={(e) => updateFilter("minKapasite", e.target.value)}
            placeholder="Min. kişi"
            aria-label="Minimum kişi sayısı"
            className="h-11 min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
          />

          <button
            type="button"
            onClick={onReset}
            title="Filtreleri temizle"
            aria-label="Filtreleri temizle"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-500 transition hover:bg-slate-50 hover:text-blue-600"
          >
            <RotateCcw size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
