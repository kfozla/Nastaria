import { useDismiss } from "@/hooks/useDismiss";
import { useMemo, useRef, useState } from "react";
import { Check, MapPin, ChevronDown, ChevronRight, Search } from "lucide-react";

export function createRegionRows(regions) {
  const all = new Map();
  for (const r of regions) {
    const id = Number(r.id);
    if (!Number.isInteger(id)) continue;
    all.set(id, {
      id,
      name: r.ad ?? r.name ?? `Bölge #${id}`,
      parentId: r.parentBolgeId == null ? null : Number(r.parentBolgeId),
      children: [],
    });
  }
  const roots = [];
  for (const node of all.values()) {
    const parent = all.get(node.parentId);
    if (parent && parent.id !== node.id) parent.children.push(node);
    else roots.push(node);
  }
  const sort = (nodes) => {
    nodes.sort((a, b) => a.name.localeCompare(b.name, "tr"));
    nodes.forEach((n) => sort(n.children));
  };
  // Bölge verisinde döngü olmaması bekleniyor.
  sort(roots);
  return roots;
}

export function RegionDropdown({ regions, value, onChange }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState(() => new Set());
  const ref = useRef(null);
  const tree = useMemo(() => createRegionRows(regions), [regions]);
  const selected = regions.find((r) => Number(r.id) === Number(value));
  useDismiss(ref, open, setOpen);
  const toggle = (id) =>
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  const term = query.trim().toLocaleLowerCase("tr-TR");
  // Arama eşleşen alt bölgeleri de gösterecek, üst bölge bağlamını korur.
  const renderNodes = (nodes, depth = 0) =>
    nodes.map((node) => {
      const containsMatch = (n) =>
        n.name.toLocaleLowerCase("tr-TR").includes(term) ||
        n.children.some(containsMatch);
      if (term && !containsMatch(node)) return null;
      const visibleChildren = term
        ? node.children
        : expanded.has(node.id)
          ? node.children
          : [];
      const isSelected = String(value) === String(node.id);
      return (
        <div key={node.id}>
          <div
            className={`flex items-center rounded-lg hover:bg-blue-50 ${isSelected ? "bg-blue-50" : ""}`}
            style={{ paddingLeft: `${6 + depth * 15}px` }}
          >
            {node.children.length > 0 ? (
              <button
                type="button"
                onClick={() => toggle(node.id)}
                aria-label={`${node.name} alt bölgeleri`}
                className="flex h-9 w-7 shrink-0 items-center justify-center text-slate-400"
              >
                {expanded.has(node.id) || term ? (
                  <ChevronDown size={15} />
                ) : (
                  <ChevronRight size={15} />
                )}
              </button>
            ) : (
              <span className="w-7 shrink-0" />
            )}
            <button
              type="button"
              onClick={() => {
                onChange(String(node.id));
                setOpen(false);
                setQuery("");
              }}
              className={`flex min-h-10 min-w-0 flex-1 items-center justify-between gap-2 py-2 pr-3 text-left text-sm ${isSelected ? "font-semibold text-blue-700" : "text-slate-700"}`}
            >
              <span className="truncate">{node.name}</span>
              {isSelected && (
                <Check size={16} className="shrink-0 text-blue-600" />
              )}
            </button>
          </div>
          {visibleChildren.length > 0 && (
            <div>{renderNodes(visibleChildren, depth + 1)}</div>
          )}
        </div>
      );
    });
  return (
    <div ref={ref} className="relative min-w-0">
      <p className="mb-2 text-xs font-semibold text-slate-600">Bölge</p>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className={`flex h-11 w-full items-center gap-2 rounded-xl border bg-white px-3 text-left text-sm transition hover:border-blue-400 ${value !== "" ? "border-blue-300 text-blue-700" : "border-slate-200 text-slate-700"}`}
      >
        <MapPin size={17} className="shrink-0 text-slate-400" />
        <span className="min-w-0 flex-1 truncate">
          {selected?.ad ?? selected?.name ?? "Tüm bölgeler"}
        </span>
        <ChevronDown
          size={16}
          className={`shrink-0 text-slate-400 transition ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open && (
        <div className="absolute left-0 top-full z-[60] mt-2 w-[min(350px,calc(100vw-48px))] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl">
          <div className="border-b border-slate-100 p-3">
            <div className="flex h-9 items-center gap-2 rounded-lg border border-slate-200 px-3">
              <Search size={15} className="text-slate-400" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Bölge ara..."
                className="min-w-0 flex-1 bg-transparent text-sm outline-none"
              />
            </div>
            <button
              type="button"
              onClick={() => {
                onChange("");
                setQuery("");
                setOpen(false);
              }}
              className="mt-2 w-full rounded-lg px-2 py-2 text-left text-xs font-semibold text-blue-600 hover:bg-blue-50"
            >
              Tüm bölgeler
            </button>
          </div>
          <div className="max-h-72 overflow-y-auto p-1.5">
            {renderNodes(tree)}
          </div>
          <p className="border-t border-slate-100 bg-slate-50 px-3 py-2 text-[11px] text-slate-500">
            Üst bölge seçilirse alt bölgeler de aranır.
          </p>
        </div>
      )}
    </div>
  );
}
