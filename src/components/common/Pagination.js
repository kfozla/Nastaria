"use client";

import { useState } from "react";
import {
  ChevronLeft,
  ChevronsLeft,
  ChevronRight,
  ChevronsRight,
} from "lucide-react";

function PageInput({ page, totalPages, onPageChange, disabled }) {
  const [value, setValue] = useState(String(page));
  function handleKeyDown(event) {
    if (event.key === "Escape") {
      event.preventDefault();
      event.currentTarget.blur();
      return;
    }
    if (event.key !== "Enter") return;
    event.preventDefault();
    const next = Number(value);
    event.currentTarget.blur();
    if (!/^\d+$/.test(value.trim()) || !Number.isSafeInteger(next)) return;
    const target = Math.min(totalPages, Math.max(1, next));
    if (page !== target) onPageChange(target);
  }
  return (
    <div className="flex items-center gap-2 px-1 text-sm text-slate-600">
      <input
        type="text"
        inputMode="numeric"
        value={value}
        disabled={disabled}
        onFocus={(event) => event.currentTarget.select()}
        onChange={(event) => setValue(event.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={() => setValue(String(page))}
        aria-label="Gitmek istediğiniz sayfa numarası"
        title="Sayfaya gitmek için Enter tuşuna basın"
        className="h-9 w-12 rounded-lg border border-slate-200 bg-white text-center text-sm font-semibold focus:border-blue-500"
      />
      <span>/ {totalPages}</span>
    </div>
  );
}
function PageButton({ label, icon: Icon, ...props }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      {...props}
      className="grid size-9 shrink-0 place-items-center rounded-lg border border-slate-200 bg-white text-slate-600 enabled:hover:border-blue-200 enabled:hover:bg-blue-50 enabled:hover:text-blue-700 disabled:opacity-40"
    >
      <Icon size={17} />
    </button>
  );
}
export default function Pagination({
  page,
  pageSize,
  totalItems,
  onPageChange,
  disabled = false,
}) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const first = totalItems ? (page - 1) * pageSize + 1 : 0;
  const last = Math.min(page * pageSize, totalItems);
  return (
    <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-3 py-4 sm:px-5">
      <p aria-live="polite" className="text-xs text-slate-500">
        Toplam <strong className="text-slate-700">{totalItems}</strong> kayıt ·{" "}
        {first}–{last} arası gösteriliyor
      </p>
      <nav className="flex flex-wrap items-center gap-1" aria-label="Sayfalama">
        <PageButton
          label="İlk sayfa"
          icon={ChevronsLeft}
          disabled={disabled || page <= 1}
          onClick={() => onPageChange(1)}
        />
        <PageButton
          label="Önceki sayfa"
          icon={ChevronLeft}
          disabled={disabled || page <= 1}
          onClick={() => onPageChange(page - 1)}
        />
        <PageInput
          key={page}
          page={page}
          totalPages={totalPages}
          onPageChange={onPageChange}
          disabled={disabled}
        />
        <PageButton
          label="Sonraki sayfa"
          icon={ChevronRight}
          disabled={disabled || page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        />
        <PageButton
          label="Son sayfa"
          icon={ChevronsRight}
          disabled={disabled || page >= totalPages}
          onClick={() => onPageChange(totalPages)}
        />
      </nav>
    </footer>
  );
}
