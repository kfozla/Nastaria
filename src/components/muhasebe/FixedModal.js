import { useState } from "react";
import { Loader2, X } from "lucide-react";
import {
  createSabitGider,
  updateSabitGider,
} from "@/app/services/muhasebe.service";
import {
  defaultFixed,
  expenseCategories,
  input,
  mutedButton,
  blueButton,
  ErrorBox,
  apiError,
  Field,
} from "@/components/muhasebe/financeShared";

export function FixedModal({ edit, onClose, onSaved }) {
  const [values, setValues] = useState(
    edit
      ? { ad: edit.ad, kategori: edit.kategori, aciklama: edit.aciklama ?? "" }
      : defaultFixed,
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
      (!edit && (!(Number(values.tutar) > 0) || !values.baslangicAyi))
    ) {
      setError("Zorunlu alanları doldurun.");
      return;
    }
    const payload = {
      ad: values.ad.trim(),
      kategori: values.kategori.trim(),
      aciklama: values.aciklama?.trim() || null,
    };
    if (!edit) {
      payload.tutar = Number(values.tutar);
      payload.baslangicAyi = `${values.baslangicAyi.slice(0, 7)}-01`;
    }
    setSaving(true);
    try {
      if (edit) await updateSabitGider(edit.id, payload);
      else await createSabitGider(payload);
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
        aria-label="Sabit gider"
        className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-5 shadow-xl sm:p-6"
      >
        <div className="mb-5 flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-900">
            {edit ? "Sabit Gideri Düzenle" : "Sabit Gider Ekle"}
          </h3>
          <button
            type="button"
            aria-label="Kapat"
            onClick={onClose}
            className="p-2 text-slate-500"
          >
            <X size={19} />
          </button>
        </div>
        <form onSubmit={submit} className="space-y-4">
          <Field label="Gider adı *">
            <input
              required
              maxLength={200}
              className={input}
              value={values.ad}
              onChange={(e) => set("ad", e.target.value)}
              placeholder="Örn. Ofis kirası"
            />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            {!edit && (
              <Field label="Aylık tutar (TL) *">
                <input
                  required
                  type="number"
                  min="0.01"
                  step="0.01"
                  className={input}
                  value={values.tutar}
                  onChange={(e) => set("tutar", e.target.value)}
                />
              </Field>
            )}
            {!edit && (
              <Field label="Başlangıç ayı *">
                <input
                  required
                  type="month"
                  className={input}
                  value={String(values.baslangicAyi).slice(0, 7)}
                  onChange={(e) => set("baslangicAyi", `${e.target.value}-01`)}
                />
              </Field>
            )}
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
          </div>
          <Field label="Açıklama">
            <textarea
              maxLength={1000}
              rows={3}
              className={`${input} h-auto py-3`}
              value={values.aciklama}
              onChange={(e) => set("aciklama", e.target.value)}
            />
          </Field>
          <ErrorBox message={error} />
          <div className="flex justify-end gap-2">
            <button type="button" className={mutedButton} onClick={onClose}>
              Vazgeç
            </button>
            <button className={blueButton} disabled={saving}>
              {saving && <Loader2 size={16} className="animate-spin" />}Kaydet
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
