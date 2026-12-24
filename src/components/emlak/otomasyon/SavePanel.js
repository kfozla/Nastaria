"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  Clock3,
  Loader2,
  LockKeyhole,
} from "lucide-react";
import EmlakFotografGalerisi from "@/components/emlak/emlakFotografGalerisi";
import { saveDraft } from "@/app/services/villaOtomasyon.service";
import { buildTasks } from "./transfers";
import { primary, secondary, panel, errorText } from "./shared";

export function Confirmation({ draft, saving, cancel, confirm }) {
  const modal = useRef(null);
  useEffect(() => {
    const el = modal.current;
    el.showModal();
    return () => el.close();
  }, []);

  const review = [...draft.prices, ...draft.blocks].filter(
    (row) => row.review,
  ).length;
  const rows = [
    ["Fiyat dönemleri", draft.prices.length],
    ["Takvim", draft.ical ? "iCal eşitlemesi" : draft.blocks.length + " bloke"],
    [
      "Fotoğraflar",
      draft.drive.length + " Drive · " + draft.local.length + " yerel",
    ],
  ];

  return (
    <dialog
      ref={modal}
      aria-labelledby="confirmation-title"
      onCancel={(e) => {
        e.preventDefault();
        if (!saving) cancel();
      }}
      className="m-auto w-[calc(100%_-_2rem)] max-w-md rounded-2xl bg-white p-6 text-slate-800 shadow-xl backdrop:bg-slate-950/50"
    >
      <LockKeyhole className="mb-4 text-teal-700" />
      <h2 id="confirmation-title" className="break-words text-xl font-bold">
        {draft.emlak.emlakAdı}
      </h2>
      <p className="mt-2 text-sm text-slate-600">
        Villa yayına kapalı oluşturulacak. Ardından seçtiğin veriler
        aktarılacak.
      </p>
      <dl className="my-5 divide-y divide-slate-200 rounded-xl bg-slate-50 px-4">
        {rows.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-2 py-3 text-sm">
            <dt>{label}</dt>
            <dd className="font-semibold">{value}</dd>
          </div>
        ))}
      </dl>
      {review > 0 && (
        <p className="mb-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
          Kontrol gerektiren {review} seçili dönem de aktarılacak.
        </p>
      )}
      <div className="flex flex-wrap justify-end gap-2">
        <button
          type="button"
          className={secondary}
          disabled={saving}
          onClick={cancel}
        >
          Geri dön
        </button>
        <button
          type="button"
          className={primary}
          disabled={saving}
          onClick={confirm}
        >
          {saving && <Loader2 size={16} className="animate-spin" />}
          {saving ? "Kaydediliyor…" : "Villayı oluştur"}
        </button>
      </div>
    </dialog>
  );
}

export function useSave(onError) {
  const [draft, setDraft] = useState(null);
  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState(null);
  const locked = useRef(false);
  const tasks = useRef([]);

  useEffect(
    () => () => {
      for (const task of tasks.current) task.stopped = true;
    },
    [],
  );

  async function run(index) {
    const task = tasks.current[index];
    if (task.running || task.stopped) return;
    task.running = true;

    function report(status, message) {
      if (task.stopped) return;
      setResult((prev) => ({
        ...prev,
        steps: prev.steps.map((step, i) =>
          i === index
            ? {
                ...step,
                status,
                message,
                noRetry: task.noRetry,
                retryLabel: task.retryLabel,
              }
            : step,
        ),
      }));
    }

    report("busy", "Aktarılıyor…");
    try {
      const message = await task.execute((text) => report("busy", text));
      report("done", message);
    } catch (error) {
      report("error", errorText(error));
    } finally {
      task.running = false;
    }
  }

  async function confirm() {
    if (locked.current || !draft) return;
    locked.current = true;
    setSaving(true);
    let id;

    try {
      id = await saveDraft(draft.emlak, draft.url);
    } catch (error) {
      onError(
        errorText(error) +
          " Yanıt belirsizse tekrar denemeden önce emlak listesini kontrol et.",
      );
      locked.current = false;
      return;
    } finally {
      setSaving(false);
      setDraft(null);
    }

    tasks.current = buildTasks(id, draft);
    const steps = tasks.current.map(({ title }) => ({
      title,
      status: "waiting",
      message: "Sırada",
    }));
    setResult({ id, name: draft.emlak.emlakAdı, steps });
    window.scrollTo({ top: 0 });
    for (let i = 0; i < steps.length; i++) await run(i);
  }

  return { draft, setDraft, saving, result, confirm, run };
}

export function Result({ data, retry, reset }) {
  const { id, name, steps } = data;
  const pending = steps.some((step) =>
    ["busy", "waiting"].includes(step.status),
  );
  const failed = steps.some((step) => step.status === "error");
  const path = "/emlaklar/" + id;
  useEffect(() => {
    if (!pending) return;

    function preventExit(event) {
      event.preventDefault();
      event.returnValue = true;
    }

    window.addEventListener("beforeunload", preventExit);
    return () => window.removeEventListener("beforeunload", preventExit);
  }, [pending]);

  const icons = {
    done: CheckCircle2,
    error: AlertCircle,
    waiting: Clock3,
    busy: Loader2,
  };

  return (
    <div className="space-y-5">
      <section className={panel + " p-6"}>
        <div className="flex items-center gap-3 text-teal-700">
          <CheckCircle2 size={24} />
          <h1 className="text-xl font-bold">
            {name} oluşturuldu · #{id}
          </h1>
        </div>
        <p role="status" className="mt-2 text-sm text-slate-600">
          Villa yayına kapalı.{" "}
          {pending
            ? "Aktarım bitene kadar sayfayı açık tut."
            : failed
              ? "Bazı adımlar tamamlanamadı. Başarılı kayıtlar korundu."
              : "Kayıt işlemleri tamamlandı."}
        </p>
        <ul className="my-4 divide-y divide-slate-100">
          {steps.map((step, i) => {
            const Icon = icons[step.status];
            return (
              <li
                key={step.title}
                className="flex flex-wrap items-center gap-3 py-4"
              >
                <Icon
                  size={19}
                  className={
                    {
                      done: "text-teal-600",
                      busy: "animate-spin text-blue-600",
                      waiting: "text-slate-400",
                      error: "text-red-600",
                    }[step.status]
                  }
                />
                <div className="min-w-40 flex-1 text-sm">
                  <strong>{step.title}</strong>
                  <p className="mt-1 break-words text-slate-600">
                    {step.message}
                  </p>
                </div>
                {step.status === "error" && !step.noRetry && (
                  <button
                    type="button"
                    className={secondary}
                    disabled={pending}
                    onClick={() => retry(i)}
                  >
                    {step.retryLabel || "Tekrar dene"}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
        {!pending && (
          <div className="flex flex-wrap gap-2">
            <Link href={path} className={primary}>
              Villayı aç
            </Link>
            <Link href={path + "/takvim"} className={secondary}>
              Takvimi incele
            </Link>
            <button type="button" className={secondary} onClick={reset}>
              Yeni villa ekle
            </button>
          </div>
        )}
      </section>
      {!pending && <EmlakFotografGalerisi emlakId={id} />}
    </div>
  );
}
