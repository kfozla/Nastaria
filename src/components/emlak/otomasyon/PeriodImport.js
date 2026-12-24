"use client";

import { CalendarDays, Plus, Trash2, Wallet } from "lucide-react";
import { todayISO } from "@/utils/emlakCalendar";
import {
  input,
  panel,
  secondary,
  nights,
  period,
  selected,
  validatePeriods,
  tag,
} from "./shared";

export default function PeriodImport({
  rows,
  setRows,
  price = false,
  onLocate,
}) {
  const count = selected(rows).length;
  const warning = validatePeriods(rows, price);
  const Icon = price ? Wallet : CalendarDays;

  function change(id, values) {
    setRows((all) =>
      all.map((row) => (row.id === id ? { ...row, ...values } : row)),
    );
  }

  function edit(id, values) {
    change(id, { ...values, edited: true });
  }

  function addRow() {
    const previous = rows.at(-1)?.bitisTarihi;
    const row = period({ baslangicTarihi: previous || todayISO() });
    setRows((all) => [...all, row]);
    requestAnimationFrame(() => document.getElementById(row.id)?.focus());
  }

  return (
    <section className={panel + " overflow-hidden"}>
      <header className="flex flex-wrap items-center justify-between gap-3 p-5">
        <div>
          <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <Icon size={19} className="text-blue-600" />
            {price ? "Gecelik fiyatlar" : "Kapalı tarihler"}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Yalnızca seçili dönemler aktarılır. Çıkış günü aralığa dahil
            değildir.
          </p>
        </div>
        <button type="button" className={secondary} onClick={addRow}>
          <Plus size={16} /> {price ? "Fiyat ekle" : "Bloke ekle"}
        </button>
      </header>

      {rows.length === 0 ? (
        <div className="border-t border-slate-100 bg-slate-50/60 p-10 text-center text-sm text-slate-500">
          {price
            ? "İlanı analiz ederek fiyatları getir veya bir dönem ekle."
            : "Takvimden tarih seç veya ilandan doluluk getir."}
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between bg-slate-50 px-5 py-3 text-sm">
            <label className="flex items-center gap-2 font-medium text-slate-700">
              <input
                type="checkbox"
                checked={count === rows.length}
                ref={(el) => {
                  if (el) el.indeterminate = count > 0 && count < rows.length;
                }}
                onChange={(e) => {
                  const checked = e.target.checked;
                  setRows(rows.map((row) => ({ ...row, selected: checked })));
                }}
                className="size-4 accent-blue-600"
              />
              Tümünü seç
            </label>
            <span className="text-slate-500">
              {count} / {rows.length} seçildi
            </span>
          </div>

          {rows.map((row, index) => (
            <div key={row.id} className="border-t border-slate-100 px-5 py-4">
              <div className="flex flex-wrap items-end gap-3">
                <input
                  type="checkbox"
                  aria-label={index + 1 + ". dönemi aktar"}
                  checked={row.selected}
                  className="mb-3 size-4 accent-blue-600"
                  onChange={(e) =>
                    change(row.id, { selected: e.target.checked })
                  }
                />
                {["baslangicTarihi", "bitisTarihi"].map((key, i) => (
                  <label
                    key={key}
                    className="min-w-36 flex-1 space-y-1 text-xs font-medium text-slate-600"
                  >
                    <span className="block">
                      {i ? "Çıkış (hariç)" : "Başlangıç"}
                    </span>
                    <input
                      id={i ? undefined : row.id}
                      className={input}
                      type="date"
                      min={todayISO()}
                      value={row[key]}
                      onChange={(e) => edit(row.id, { [key]: e.target.value })}
                    />
                  </label>
                ))}
                {price && (
                  <label className="min-w-32 flex-1 space-y-1 text-xs font-medium text-slate-600">
                    <span className="block">Gecelik ücret (₺)</span>
                    <input
                      className={input}
                      type="number"
                      min="0.01"
                      step="0.01"
                      placeholder="0,00"
                      value={row.gecelikFiyat}
                      onChange={(e) =>
                        edit(row.id, { gecelikFiyat: e.target.value })
                      }
                    />
                  </label>
                )}
                <div className="flex h-11 items-center gap-2 text-xs text-slate-500">
                  <span>{nights(row) > 0 ? nights(row) + " gece" : "—"}</span>
                  {onLocate && row.baslangicTarihi && (
                    <button
                      type="button"
                      onClick={() => onLocate(row.baslangicTarihi)}
                      className="p-2 text-blue-600"
                      aria-label="Takvimde göster"
                    >
                      <CalendarDays size={17} />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      setRows(rows.filter((item) => item.id !== row.id))
                    }
                    aria-label={index + 1 + ". dönemi sil"}
                    className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              </div>
              <div className="mt-2 flex flex-wrap items-baseline gap-2 text-xs text-slate-500">
                {row.review && (
                  <span className="rounded-md bg-amber-50 px-2 py-1 font-semibold text-amber-800">
                    Kontrol gerekiyor
                  </span>
                )}
                {row.edited && <span>Düzenlendi</span>}
                {row.kanit && (
                  <details className="min-w-0 break-words">
                    <summary className="cursor-pointer text-blue-700">
                      Kaynak metni
                    </summary>
                    <p className="mt-2 leading-5">
                      {row.kanit.replace(tag, "")}
                    </p>
                  </details>
                )}
              </div>
            </div>
          ))}
        </>
      )}
      {warning && (
        <p role="alert" className="bg-amber-50 p-4 text-sm text-amber-900">
          {warning}
        </p>
      )}
    </section>
  );
}
