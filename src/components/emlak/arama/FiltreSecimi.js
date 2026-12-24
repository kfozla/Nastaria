import { useDismiss } from "@/hooks/useDismiss";
import { useRef, useState } from "react";
import { Check, House, ChevronDown, ListChecks, Search } from "lucide-react";

export function FilterField({ label, id, children }) {
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-2 block text-xs font-semibold text-slate-600"
      >
        {label}
      </label>

      {children}
    </div>
  );
}

export function FilterDropdown({
  title,
  value,
  placeholder,
  options,
  onChange,
  icon: Icon = House,
  searchable = false,
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const ref = useRef(null);
  useDismiss(ref, open, setOpen);
  const selected = options.find((o) => String(o.value) === String(value));
  const filtered = options.filter(
    (o) =>
      !query ||
      o.label
        .toLocaleLowerCase("tr-TR")
        .includes(query.toLocaleLowerCase("tr-TR")),
  );
  return (
    <div ref={ref} className="relative min-w-0">
      <p className="mb-2 text-xs font-semibold text-slate-600">{title}</p>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className={`flex h-11 w-full items-center gap-2 rounded-xl border bg-white px-3 text-left text-sm transition hover:border-blue-400 ${value !== "" ? "border-blue-300 text-blue-700" : "border-slate-200 text-slate-700"}`}
      >
        <Icon size={16} className="shrink-0 text-slate-400" />
        <span className="min-w-0 flex-1 truncate">
          {selected?.label ?? placeholder}
        </span>
        <ChevronDown
          size={16}
          className={`shrink-0 text-slate-400 transition ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open && (
        <div className="absolute left-0 top-full z-50 mt-2 w-full min-w-[220px] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
          {searchable && (
            <div className="border-b border-slate-100 p-2">
              <div className="flex h-9 items-center gap-2 rounded-lg border border-slate-200 px-2">
                <Search size={15} className="text-slate-400" />
                <input
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Ara..."
                  className="min-w-0 flex-1 bg-transparent text-sm outline-none"
                />
              </div>
            </div>
          )}
          <div className="max-h-64 overflow-y-auto p-1.5">
            <button
              type="button"
              onClick={() => {
                onChange("");
                setOpen(false);
                setQuery("");
              }}
              className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm hover:bg-blue-50"
            >
              {placeholder}
              {value === "" && <Check size={16} className="text-blue-600" />}
            </button>
            {filtered.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => {
                  onChange(String(option.value));
                  setOpen(false);
                  setQuery("");
                }}
                className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-left text-sm hover:bg-blue-50 ${String(option.value) === String(value) ? "bg-blue-50 font-semibold text-blue-700" : "text-slate-700"}`}
              >
                <span className="truncate">{option.label}</span>
                {String(option.value) === String(value) && (
                  <Check size={16} className="shrink-0 text-blue-600" />
                )}
              </button>
            ))}
            {filtered.length === 0 && (
              <p className="px-3 py-4 text-center text-xs text-slate-500">
                Sonuç bulunamadı.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export function FeaturesDropdown({ features, selectedIds, onChange }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const ref = useRef(null);
  useDismiss(ref, open, setOpen);
  const visible = features.filter((f) =>
    (f.ozellikAdi ?? f.ad ?? "")
      .toLocaleLowerCase("tr-TR")
      .includes(query.toLocaleLowerCase("tr-TR")),
  );
  const toggle = (id) =>
    onChange(
      selectedIds.includes(id)
        ? selectedIds.filter((v) => v !== id)
        : [...selectedIds, id],
    );
  return (
    <div ref={ref} className="relative min-w-0">
      <p className="mb-2 text-xs font-semibold text-slate-600">
        Emlak özellikleri
      </p>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className={`flex h-11 w-full items-center gap-2 rounded-xl border bg-white px-3 text-left text-sm hover:border-blue-400 ${selectedIds.length ? "border-blue-300 text-blue-700" : "border-slate-200 text-slate-700"}`}
      >
        <ListChecks size={17} className="shrink-0 text-slate-400" />
        <span className="min-w-0 flex-1 truncate">
          {selectedIds.length
            ? `${selectedIds.length} özellik seçildi`
            : "Tüm özellikler"}
        </span>
        <ChevronDown
          size={16}
          className={`text-slate-400 ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open && (
        <div className="absolute right-0 top-full z-50 mt-2 w-full min-w-[260px] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
          <div className="border-b border-slate-100 p-3">
            <div className="flex h-9 items-center gap-2 rounded-lg border border-slate-200 px-2">
              <Search size={15} className="text-slate-400" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Özellik ara..."
                className="min-w-0 flex-1 bg-transparent text-sm outline-none"
              />
            </div>
            <div className="mt-2 flex justify-between text-xs">
              <span className="text-slate-500">
                {selectedIds.length} seçili
              </span>
              <button
                type="button"
                onClick={() => onChange([])}
                className="font-semibold text-blue-600"
              >
                Temizle
              </button>
            </div>
          </div>
          <div className="max-h-64 overflow-y-auto p-1.5">
            {visible.map((f) => {
              const id = Number(f.id);
              const checked = selectedIds.includes(id);
              return (
                <button
                  type="button"
                  key={id}
                  onClick={() => toggle(id)}
                  className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm hover:bg-blue-50"
                >
                  <span
                    className={`flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded border ${checked ? "border-blue-600 bg-blue-600 text-white" : "border-slate-300 bg-white"}`}
                  >
                    {checked && <Check size={13} strokeWidth={3} />}
                  </span>
                  <span className="flex-1 text-slate-700">
                    {f.ozellikAdi ?? f.ad ?? `Özellik #${id}`}
                  </span>
                </button>
              );
            })}
            {!visible.length && (
              <p className="px-3 py-4 text-center text-xs text-slate-500">
                Özellik bulunamadı.
              </p>
            )}
          </div>
          <div className="border-t border-slate-100 p-2 text-right">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white"
            >
              Tamam
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
