"use client";

import { useState } from "react";
import { ArrowLeft, Check, Loader2, ShieldAlert } from "lucide-react";
import { formatCalendarDate } from "@/utils/emlakCalendar";
import { primary, secondary } from "../otomasyon/shared";

const money = new Intl.NumberFormat("tr-TR", {
  style: "currency",
  currency: "TRY",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

function Dates({
  title,
  items,
  tone = "bg-slate-50 text-slate-700",
  open = true,
}) {
  if (!items.length) return null;
  return (
    <details open={open} className={"rounded-xl p-4 " + tone}>
      <summary className="cursor-pointer text-sm font-bold">
        {title} ({items.length})
      </summary>
      <ul className="mt-2 max-h-56 divide-y divide-current/10 overflow-auto text-sm tabular-nums">
        {items.map((row, index) => (
          <li key={index} className="flex flex-wrap justify-between gap-1 py-2">
            <span>
              {formatCalendarDate(row.baslangicTarihi)} →{" "}
              {formatCalendarDate(row.bitisTarihi)}
            </span>
            {row.gecelikFiyat != null && (
              <strong>{money.format(row.gecelikFiyat)} / gece</strong>
            )}
          </li>
        ))}
      </ul>
    </details>
  );
}

export default function PlanReview({
  plan,
  price,
  name,
  reviewCount,
  busy,
  disabled,
  onBack,
  onSkip,
  onConfirm,
}) {
  const [accepted, setAccepted] = useState(false);
  const { added, removed, conflicts, skipped, existing } = plan;
  const locked = busy || disabled;
  return (
    <div className="space-y-3 border-t border-slate-100 pt-4">
      <h3 className="font-bold text-slate-900">Aktarım önizlemesi · {name}</h3>
      <p className="text-sm text-slate-600">
        {price
          ? "Fiyat listesindeki değişiklikleri kontrol et."
          : "Çıkış günü açık kalır. Var olan kayıtlar korunur."}{" "}
        Henüz kaydedilmedi.
      </p>
      {reviewCount > 0 && (
        <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
          Kontrol gerektiren {reviewCount} dönem seçtin. Kaynak metnini doğrula.
        </p>
      )}
      {removed > 0 && (
        <div
          role="alert"
          className="flex gap-2 rounded-xl bg-orange-50 p-4 text-sm text-orange-900"
        >
          <ShieldAlert size={18} className="shrink-0" />
          <p>
            {removed} mevcut fiyat kaydı silinip yeniden düzenlenecek.
            Değişmeyen günler ayrı dönemlere bölünebilir.
          </p>
        </div>
      )}
      {price && (
        <Dates
          title="Bu tarih aralığındaki mevcut fiyatlar"
          items={existing}
          open={removed > 0}
        />
      )}
      <Dates
        title={
          price ? "Kaydedilecek fiyat dönemleri" : "Eklenebilecek blokeler"
        }
        items={added}
        tone="bg-teal-50 text-teal-900"
      />
      <Dates
        title={
          price
            ? "Mevcut fiyatla çakıştığı için atlanacak"
            : "Daha önce aktarılmış"
        }
        items={skipped}
        tone="bg-amber-50 text-amber-900"
      />
      <Dates
        title="Rezervasyon veya blokeyle çakışıyor"
        items={conflicts}
        tone="bg-red-50 text-red-900"
      />
      {conflicts.length > 0 && (
        <p role="alert" className="text-sm text-red-700">
          Çakışan dönemleri çıkarıp tekrar kontrol et veya seçimleri düzenle.
        </p>
      )}
      {!added.length && (
        <p role="status" className="text-sm text-slate-700">
          Bu seçimle aktarılabilecek yeni dönem yok.
        </p>
      )}
      {removed > 0 && (
        <label className="flex items-start gap-2 text-sm font-semibold text-slate-800">
          <input
            type="checkbox"
            checked={accepted}
            disabled={locked}
            onChange={(event) => setAccepted(event.target.checked)}
            className="mt-0.5 size-4 accent-blue-600"
          />{" "}
          Mevcut fiyatların değiştirilmesini onaylıyorum.
        </label>
      )}
      <div className="flex flex-wrap justify-between gap-2">
        <button
          type="button"
          className={secondary}
          disabled={busy}
          onClick={onBack}
        >
          <ArrowLeft size={16} /> Seçimi düzenle
        </button>
        {added.length > 0 &&
          (conflicts.length > 0 ? (
            <button
              type="button"
              className={primary}
              disabled={locked}
              onClick={onSkip}
            >
              {busy && <Loader2 size={16} className="animate-spin" />}
              Çakışanları çıkar ve tekrar kontrol et
            </button>
          ) : (
            <button
              type="button"
              className={primary}
              disabled={locked || (removed > 0 && !accepted)}
              onClick={onConfirm}
            >
              {busy ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <Check size={16} />
              )}
              {price ? "Fiyatları kaydet" : "Blokeleri kaydet"}
            </button>
          ))}
      </div>
    </div>
  );
}
