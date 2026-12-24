import { useState } from "react";
import { Loader2, X } from "lucide-react";
import { createGider, updateGider } from "@/app/services/muhasebe.service";
import {
  defaultExpense,
  expenseCategories,
  input,
  mutedButton,
  blueButton,
  ErrorBox,
  apiError,
  Field,
} from "@/components/muhasebe/financeShared";

export function ExpenseModal({ edit, onClose, onSaved }) {
  const [values, setValues] = useState(
    edit
      ? { ...edit, tutar: String(edit.tutar), emlakId: edit.emlakId ?? "" }
      : defaultExpense,
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const set = (k, v) => setValues((s) => ({ ...s, [k]: v }));
  async function submit(e) {
    e.preventDefault();
    setError("");
    if (
      !values.ad.trim() ||
      !values.kategori.trim() ||
      !values.tarih ||
      !(Number(values.tutar) > 0)
    ) {
      setError("Zorunlu alanları doldurun.");
      return;
    }
    const emlakId = values.emlakId === "" ? null : Number(values.emlakId);
    if (emlakId !== null && (!Number.isInteger(emlakId) || emlakId <= 0)) {
      setError("Emlak ID pozitif tam sayı olmalı.");
      return;
    }
    const payload = {
      ad: values.ad.trim(),
      tutar: Number(values.tutar),
      tarih: values.tarih,
      kategori: values.kategori.trim(),
      aciklama: values.aciklama?.trim() || null,
      emlakId,
    };
    setSaving(true);
    try {
      if (edit) await updateGider(edit.id, payload);
      else await createGider(payload);
      onSaved();
    } catch (e) {
      setError(apiError(e));
    } finally {
      setSaving(false);
    }
  }
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={edit ? "Gider düzenle" : "Gider ekle"}
        className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-5 shadow-xl sm:p-6"
      >
        <div className="mb-5 flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-900">
            {edit ? "Gideri Düzenle" : "Yeni Gider Ekle"}
          </h3>
          <button
            type="button"
            aria-label="Kapat"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
          >
            <X size={19} />
          </button>
        </div>
        <form onSubmit={submit} className="space-y-4">
          <Field label="Gider adı *">
            <input
              className={input}
              maxLength={200}
              required
              value={values.ad}
              onChange={(e) => set("ad", e.target.value)}
              placeholder="Örn. Instagram reklamı"
            />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Tutar (TL) *">
              <input
                className={input}
                type="number"
                min="0.01"
                step="0.01"
                required
                value={values.tutar}
                onChange={(e) => set("tutar", e.target.value)}
              />
            </Field>
            <Field label="Gider tarihi *">
              <input
                className={input}
                type="date"
                required
                value={String(values.tarih).slice(0, 10)}
                onChange={(e) => set("tarih", e.target.value)}
              />
            </Field>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Kategori *">
              <select
                className={input}
                value={values.kategori}
                onChange={(e) => set("kategori", e.target.value)}
              >
                {expenseCategories.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </Field>
            <Field label="Emlak ID (opsiyonel)">
              <input
                className={input}
                min="1"
                step="1"
                type="number"
                value={values.emlakId}
                onChange={(e) => set("emlakId", e.target.value)}
                placeholder="Genel gider için boş"
              />
            </Field>
          </div>
          <Field label="Açıklama">
            <textarea
              rows={3}
              maxLength={1000}
              className={`${input} h-auto py-3`}
              value={values.aciklama ?? ""}
              onChange={(e) => set("aciklama", e.target.value)}
            />
          </Field>
          <ErrorBox message={error} />
          <div className="flex justify-end gap-2">
            <button type="button" className={mutedButton} onClick={onClose}>
              Vazgeç
            </button>
            <button disabled={saving} className={blueButton}>
              {saving && <Loader2 size={15} className="animate-spin" />}
              {edit ? "Kaydet" : "Gider Ekle"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
