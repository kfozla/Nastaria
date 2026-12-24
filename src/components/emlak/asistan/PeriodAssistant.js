"use client";

import { useRef, useState } from "react";
import { ArrowRight, Loader2, Trash2 } from "lucide-react";
import { applyPeriods } from "@/app/services/villaOtomasyon.service";
import {
  period,
  primary,
  selected,
  validatePeriods,
} from "../otomasyon/shared";
import PeriodImport from "../otomasyon/PeriodImport";
import ListingAssistant, {
  Feedback,
  Warnings,
  messageFor,
} from "./ListingAssistant";
import PlanReview from "./PlanReview";
import { keyOf, preparePlan } from "./periodPlan";

export default function PeriodAssistant({
  id,
  type,
  name,
  defaultUrl,
  disabled,
  onBusy,
  onSaved,
  onSource,
  revision,
}) {
  const price = type === "fiyat";
  const [draft, setDraft] = useState(null);
  const [rows, setRows] = useState([]);
  const [replace, setReplace] = useState(false);
  const [preview, setPreview] = useState(null);
  const [error, setError] = useState("");
  const [phase, setPhase] = useState("");
  const anchor = useRef(null);
  const lock = useRef(false);
  const plan = preview?.revision === revision ? preview : null;
  const chosen = selected(rows);
  const warning = validatePeriods(rows, price);
  const reviewCount = chosen.filter((x) => x.review).length;
  const busy = Boolean(phase);

  function changePhase(next) {
    setPhase(next);
    onBusy(Boolean(next));
  }

  function reset() {
    setDraft(null);
    setRows([]);
    setReplace(false);
    setPreview(null);
    setError("");
  }

  function result(data, url) {
    const items = price ? data.fiyatlar : data.blokeler;
    if (!Array.isArray(items)) throw new Error("Dönem listesi alınamadı.");
    if (!items.length && rows.length) {
      throw new Error(
        "Yeni dönem bulunamadı. Önceki taslak ve kaynak bağlantısı korundu.",
      );
    }
    const next = items.map(period);
    const notes = [...data.uyarilar];
    const count = next.filter((x) => x.review).length;
    if (count)
      notes.unshift(
        count +
          " dönem doğrulanamadığı için seçilmedi. Kaynak metnine bakarak seçebilirsin.",
      );
    if (!price && !next.length)
      notes.unshift(
        "Kapalı tarih bulunamaması villanın müsait olduğunu göstermez.",
      );
    setRows(next);
    setReplace(false);
    setPreview(null);
    setError("");
    setDraft({ url, notes, name: data.bilgiler?.emlakAdi });
    onSource(url);
  }

  function showReview() {
    requestAnimationFrame(() =>
      anchor.current?.scrollIntoView({ block: "start" }),
    );
  }

  async function check(list) {
    if (lock.current || disabled || busy || !draft) return;
    lock.current = true;
    setError("");
    setPreview(null);
    changePhase("preview");
    try {
      const next = await preparePlan(id, type, list, draft.url, replace);
      setPreview({ ...next, revision });
    } catch (err) {
      setError(messageFor(err));
    } finally {
      lock.current = false;
      changePhase("");
      showReview();
    }
  }

  function skipConflicts() {
    const excluded = new Set(plan.conflicts.map(keyOf));
    const remaining = rows.map((row) =>
      excluded.has(keyOf(row)) ? { ...row, selected: false } : row,
    );
    setRows(remaining);
    check(remaining);
  }

  async function apply() {
    if (
      lock.current ||
      busy ||
      disabled ||
      !plan?.added.length ||
      plan.conflicts.length
    )
      return;
    lock.current = true;
    changePhase("apply");
    setError("");
    try {
      const response = await applyPeriods(id, type, plan.request);
      const number = price ? response?.eklenenKayit : response?.eklenen;
      const amount = number ?? plan.added.length;
      const skipped =
        plan.skipped.length + rows.filter((x) => !x.selected).length;
      reset();
      onSaved(
        amount +
          (price ? " fiyat dönemi kaydedildi." : " bloke eklendi.") +
          (skipped ? " " + skipped + " dönem aktarılmadı." : ""),
      );
    } catch (err) {
      setPreview(null);
      const ambiguous = !err.response || err.response.status >= 500;
      setError(
        messageFor(err) +
          (ambiguous
            ? " Tekrar denemeden önce kayıtları yenileyip kontrol et."
            : ""),
      );
      showReview();
    } finally {
      lock.current = false;
      changePhase("");
    }
  }

  return (
    <ListingAssistant
      mode={type}
      defaultUrl={defaultUrl}
      disabled={
        disabled || Boolean(plan) || phase === "preview" || phase === "apply"
      }
      onResult={result}
      hasDraft={rows.length > 0}
      onBusy={(value) => {
        changePhase(value ? "analyze" : "");
        if (value) setError("");
      }}
    >
      {draft && (
        <div ref={anchor} className="scroll-mt-24 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4">
            <div className="min-w-0 text-sm">
              <strong className="text-slate-900">
                {draft.name || name} · {rows.length} dönem
              </strong>
              <p className="mt-1 text-xs text-slate-500">
                Kaynak{" "}
                <a
                  href={draft.url}
                  className="break-all text-blue-700 underline"
                  target="_blank"
                  rel="noreferrer"
                >
                  {draft.url}
                </a>
              </p>
            </div>
            {!plan && (
              <button
                type="button"
                className="inline-flex items-center gap-1 rounded-lg p-2 text-xs font-semibold text-slate-500 hover:bg-red-50 hover:text-red-700"
                disabled={busy}
                onClick={() => {
                  if (
                    !rows.length ||
                    window.confirm(
                      "Bu taslak kaldırılsın mı? Kayıtlı dönemler korunur.",
                    )
                  )
                    reset();
                }}
              >
                <Trash2 size={14} /> Taslağı kaldır
              </button>
            )}
          </div>
          {error && <Feedback error>{error}</Feedback>}
          {!plan && preview && (
            <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
              Kayıtlar yenilendi. Seçimini yeniden kontrol et.
            </p>
          )}
          <Warnings items={draft.notes} />
          {!rows.length ? (
            <p className="text-sm text-slate-600">
              Aktarılacak dönem yok. Farklı bir bağlantı deneyebilirsin.
            </p>
          ) : plan ? (
            <PlanReview
              plan={plan}
              price={price}
              name={name}
              reviewCount={reviewCount}
              busy={busy}
              disabled={disabled}
              onBack={() => {
                setPreview(null);
                setError("");
              }}
              onSkip={skipConflicts}
              onConfirm={apply}
            />
          ) : (
            <fieldset disabled={busy || disabled} className="min-w-0 space-y-4">
              <PeriodImport price={price} rows={rows} setRows={setRows} />
              {price && (
                <label className="flex items-start gap-3 rounded-xl border border-slate-200 p-4 text-sm text-slate-700">
                  <input
                    type="checkbox"
                    className="mt-0.5 size-4 shrink-0 accent-blue-600"
                    checked={replace}
                    onChange={(e) => {
                      setReplace(e.target.checked);
                      setError("");
                    }}
                  />
                  <span>
                    <strong>Çakışan fiyatları değiştir</strong>
                    <span className="mt-1 block text-xs leading-5 text-slate-500">
                      {replace
                        ? "Seçtiğin aralıklarda eski fiyatların yerine yeni fiyatlar yazılır. Değişiklikleri sonraki adımda onaylayacaksın."
                        : "Kapalıyken mevcut fiyatlara dokunulmaz. Çakışan dönemler bütünüyle atlanır."}
                    </span>
                  </span>
                </label>
              )}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-sm text-slate-600">
                  {chosen.length} dönem seçildi · Henüz kaydedilmedi
                </span>
                <button
                  type="button"
                  className={primary}
                  disabled={
                    !chosen.length || Boolean(warning) || busy || disabled
                  }
                  onClick={() => check(rows)}
                >
                  {phase === "preview" ? (
                    <Loader2 className="animate-spin" size={16} />
                  ) : (
                    <ArrowRight size={16} />
                  )}{" "}
                  Çakışmaları kontrol et
                </button>
              </div>
            </fieldset>
          )}
        </div>
      )}
    </ListingAssistant>
  );
}
