"use client";

import { useSearchResults } from "@/hooks/useSearchResults";
import { useState, useId, useEffect, useRef } from "react";
import { useController } from "react-hook-form";
import {
  Search,
  Check,
  ChevronDown,
  X,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { useDismiss } from "@/hooks/useDismiss";

export default function EntitySearch({
  control,
  name,
  error,
  disabled = false,
  label,
  placeholder,
  removeLabel,
  icon: Icon,
  getLabel,
  fetchOne,
  find,
}) {
  const { field } = useController({ control, name });
  const containerRef = useRef(null),
    inputRef = useRef(null);
  const listId = useId();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [record, setRecord] = useState(null);
  const selectedId = Number(field.value) || null;
  const {
    results,
    loading,
    error: searchError,
    clearResults,
  } = useSearchResults(search, open && !selectedId, find);
  const loadingSelected = selectedId && selectedId !== record?.id;
  const selectedRecord = record?.data;
  useDismiss(containerRef, open, setOpen);

  useEffect(() => {
    if (!loadingSelected) return;
    let active = true;
    fetchOne(selectedId)
      .then((data) => {
        if (active) setRecord({ id: selectedId, data });
      })
      .catch(() => {
        if (active) setRecord({ id: selectedId, data: null });
      });
    return () => {
      active = false;
    };
  }, [loadingSelected, selectedId, fetchOne]);

  // Kaydı seç.
  const handleSelect = (item) => {
    setRecord({ id: Number(item.id), data: item });
    field.onChange(Number(item.id));
    field.onBlur();

    setSearch("");
    clearResults();

    setOpen(false);
  };

  // Seçimi kaldır.
  const handleClear = () => {
    field.onChange(null);
    field.onBlur();

    setRecord(null);
    setSearch("");
    clearResults();

    setOpen(true);

    requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
  };

  return (
    <div ref={containerRef} className="relative">
      {/* Seçili kayıt */}
      {selectedId ? (
        <div
          className={`flex h-11 items-center gap-3 rounded-xl border bg-white px-3.5 ${
            error ? "border-red-300" : "border-slate-200"
          }`}
        >
          <Icon size={18} className="shrink-0 text-blue-600" />

          <span className="min-w-0 flex-1 truncate text-sm font-medium text-slate-800">
            {loadingSelected
              ? label + " yükleniyor..."
              : selectedRecord
                ? getLabel(selectedRecord)
                : label + " #" + selectedId}
          </span>

          <Check size={16} className="shrink-0 text-emerald-600" />

          {!disabled && (
            <button
              type="button"
              onClick={handleClear}
              aria-label={removeLabel}
              title={removeLabel}
              className="rounded-md p-1 text-slate-400 transition hover:bg-slate-100 hover:text-red-600"
            >
              <X size={16} />
            </button>
          )}
        </div>
      ) : (
        /* Arama Input */
        <div
          className={`flex h-11 items-center gap-2 rounded-xl border bg-white px-3.5 transition focus-within:ring-4 ${
            error
              ? "border-red-300 focus-within:ring-red-50"
              : "border-slate-200 focus-within:border-blue-500 focus-within:ring-blue-50"
          }`}
        >
          <Search size={18} className="shrink-0 text-slate-400" />

          <input
            ref={inputRef}
            type="text"
            value={search}
            disabled={disabled}
            autoComplete="off"
            placeholder={placeholder}
            aria-label={label + " ara"}
            role="combobox"
            aria-autocomplete="list"
            aria-controls={open ? listId : undefined}
            aria-expanded={open}
            onFocus={() => setOpen(true)}
            onChange={(event) => {
              setSearch(event.target.value);
              setOpen(true);
            }}
            onBlur={field.onBlur}
            className="h-full min-w-0 flex-1 bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400"
          />

          {loading && (
            <Loader2 size={16} className="animate-spin text-blue-600" />
          )}

          {search && (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                clearResults();
                inputRef.current?.focus();
              }}
              aria-label="Aramayı temizle"
              className="text-slate-400 hover:text-slate-600"
            >
              <X size={16} />
            </button>
          )}

          <ChevronDown size={16} className="shrink-0 text-slate-400" />
        </div>
      )}

      {/* Arama Sonuçları */}
      {open && !selectedId && (
        <div
          role="listbox"
          aria-label={label + " sonuçları"}
          id={listId}
          className="absolute left-0 top-full z-50 mt-2 w-full overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl"
        >
          <div className="border-b border-slate-100 px-3 py-2 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
            {label} Ara
          </div>

          {search.trim().length < 2 ? (
            <p className="px-4 py-5 text-center text-xs text-slate-500">
              Aramak için en az 2 karakter yaz.
            </p>
          ) : loading ? (
            <div className="flex items-center justify-center gap-2 px-4 py-6 text-sm text-slate-500">
              <Loader2 size={17} className="animate-spin text-blue-600" />
              Aranıyor...
            </div>
          ) : searchError ? (
            <div className="flex items-center gap-2 px-4 py-4 text-xs text-red-600">
              <AlertCircle size={16} />
              {searchError}
            </div>
          ) : results.length === 0 ? (
            <div className="px-4 py-6 text-center">
              <Icon size={26} className="mx-auto mb-2 text-slate-300" />

              <p className="text-sm font-medium text-slate-600">
                {label} bulunamadı
              </p>

              <p className="mt-1 text-xs text-slate-400">
                Farklı bir isim deneyebilirsin.
              </p>
            </div>
          ) : (
            <div className="max-h-64 overflow-y-auto p-1.5">
              {results.map((item) => (
                <button
                  key={item.id}
                  role="option"
                  aria-selected={false}
                  type="button"
                  onClick={() => handleSelect(item)}
                  className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition hover:bg-blue-50"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
                    <Icon size={17} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-slate-800">
                      {getLabel(item)}
                    </p>

                    <p className="mt-0.5 text-xs text-slate-400">
                      {label} #{item.id}
                    </p>
                  </div>

                  <Check size={16} className="text-transparent" />
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Form doğrulama hatası */}
      {error && (
        <p role="alert" className="mt-1.5 text-xs text-red-500">
          {error.message}
        </p>
      )}
    </div>
  );
}
