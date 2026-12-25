"use client";
import { useState, useRef, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  LoaderCircle,
  Download,
  FileCode2,
  AlertTriangle,
  X,
  Inbox,
} from "lucide-react";
import { read, download, explanation } from "@/app/services/fatura.service";
import { stages, delivered, envName, money } from "./model";

export const card =
  "min-w-0 rounded-2xl border border-slate-200 bg-white shadow-sm";
export const field =
  "w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-normal text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50";
export const label =
  "grid min-w-0 gap-1.5 text-xs font-semibold text-slate-600";
export const primary =
  "inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50";
export const secondary =
  "inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50";
export const danger =
  "inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-red-50 px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50";
export const title = "text-base font-bold tracking-tight text-slate-900";

export function useInvoice(path, params, options = {}) {
  return useQuery({
    queryKey: ["fatura", path, params],
    queryFn: ({ signal }) => read(path, params, signal),
    retry: false,
    staleTime: 0,
    ...options,
  });
}
export function Message({ children, tone = "error" }) {
  const style = {
    error: "bg-red-50 text-red-800 border-red-200",
    info: "bg-blue-50 text-blue-900 border-blue-100",
    warn: "bg-amber-50 text-amber-900 border-amber-200",
    ok: "bg-emerald-50 text-emerald-800 border-emerald-200",
  };
  return children ? (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={
        "rounded-xl border p-3 text-sm leading-6 [overflow-wrap:anywhere] " +
        style[tone]
      }
    >
      {children}
    </div>
  ) : null;
}
export function Loading({ query }) {
  if (query?.isError)
    return (
      <Message>
        {explanation(query.error)}{" "}
        <button
          type="button"
          className="ml-2 underline"
          onClick={() => query.refetch()}
        >
          Tekrar yükle
        </button>
      </Message>
    );
  return (
    <div
      className="flex items-center justify-center gap-2 p-10 text-sm text-slate-500"
      role="status"
    >
      <LoaderCircle className="animate-spin" size={18} /> Yükleniyor…
    </div>
  );
}
export function Empty({ children }) {
  return (
    <div className="grid justify-items-center gap-3 px-4 py-14 text-center text-sm text-slate-500">
      <Inbox size={34} strokeWidth={1.5} />
      {children}
    </div>
  );
}
export function Status({ stage }) {
  const color = delivered(stage)
    ? "bg-emerald-50 text-emerald-800"
    : ["HataliTaslak", "NesKontrol", "Reddedildi", "SonucBelirsiz"].includes(
          stage,
        )
      ? "bg-red-50 text-red-700"
      : ["Taslak", "Vazgecildi", "IptalEdildi"].includes(stage)
        ? "bg-slate-100 text-slate-600"
        : stage === "Onizlendi"
          ? "bg-blue-50 text-blue-700"
          : "bg-amber-50 text-amber-800";
  return (
    <span
      className={
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold " +
        color
      }
    >
      <span className="size-1.5 rounded-full bg-current" />
      {stages[stage] || stage}
    </span>
  );
}
export function Rows({ values }) {
  return (
    <dl className="divide-y divide-slate-100 text-sm">
      {values.map(([key, value]) => (
        <div
          key={key}
          className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 py-2.5"
        >
          <dt className="text-slate-500">{key}</dt>
          <dd className="min-w-0 text-right font-medium [overflow-wrap:anywhere]">
            {value ?? "—"}
          </dd>
        </div>
      ))}
    </dl>
  );
}
export function Totals({
  data,
  rate,
  currency = "TRY",
  caption = "KDV dahil",
}) {
  return (
    <>
      <Rows
        values={[
          ["Matrah", money(data?.matrah, currency)],
          [
            "KDV" + (rate ? " (%" + rate + ")" : ""),
            money(data?.kdv, currency),
          ],
        ]}
      />
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-teal-50 p-3 text-sm font-semibold text-teal-900">
        {caption}{" "}
        <strong className="text-xl tracking-tight">
          {money(data?.toplam ?? data?.brut, currency)}
        </strong>
      </div>
    </>
  );
}
export function Files({ path, name }) {
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  async function get(type) {
    setError("");
    setBusy(type);
    try {
      await download(path, type, name);
    } catch (e) {
      setError(explanation(e));
    } finally {
      setBusy("");
    }
  }
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        {["pdf", "xml"].map((type) => (
          <button
            type="button"
            className={secondary}
            disabled={!!busy}
            key={type}
            onClick={() => get(type)}
          >
            {busy === type ? (
              <LoaderCircle size={16} className="animate-spin" />
            ) : type === "pdf" ? (
              <Download size={16} />
            ) : (
              <FileCode2 size={16} />
            )}
            {type.toUpperCase()} indir
          </button>
        ))}
      </div>
      <Message>{error}</Message>
    </div>
  );
}
export function Dialog({ heading, onClose, busy, wide, children }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={heading}
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) onClose();
      }}
      className={
        "m-auto max-h-[94dvh] max-w-[96vw] rounded-2xl bg-white p-0 text-slate-900 shadow-2xl backdrop:bg-slate-950/55 " +
        (wide ? "w-[1120px]" : "w-[490px]")
      }
    >
      <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-5 py-3">
        <h2 className={title}>{heading}</h2>
        <button
          type="button"
          aria-label="Kapat"
          className="rounded-lg p-2 hover:bg-slate-100"
          onClick={onClose}
          disabled={busy}
        >
          <X size={18} />
        </button>
      </div>
      {children}
    </dialog>
  );
}
export function Confirm({
  cfg,
  heading,
  children,
  onClose,
  onAccept,
  busy,
  submit,
  local = false,
}) {
  const [code, setCode] = useState("");
  const live = !local && cfg.ortam === "Canli";
  return (
    <Dialog heading={heading} busy={busy} onClose={onClose}>
      <div className="space-y-4 p-5 text-sm leading-relaxed">
        <div
          className={
            "flex items-center gap-2 font-bold " +
            (live ? "text-red-700" : "text-slate-600")
          }
        >
          <AlertTriangle size={17} />
          {envName(cfg)} ortamı · {cfg.satici}
        </div>
        {children}
        {live && (
          <label className={label}>
            Gerçek işlem için CANLI yazın
            <input
              className={field}
              autoComplete="off"
              value={code}
              onChange={(e) => setCode(e.target.value)}
            />
          </label>
        )}
        <div className="flex flex-wrap justify-end gap-2">
          <button className={secondary} disabled={busy} onClick={onClose}>
            Geri dön
          </button>
          <button
            className={live ? danger : primary}
            disabled={busy || (live && code !== "CANLI")}
            onClick={onAccept}
          >
            {busy ? "İşleniyor…" : submit}
          </button>
        </div>
      </div>
    </Dialog>
  );
}
