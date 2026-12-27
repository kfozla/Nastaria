"use client";

import { useRef, useState } from "react";
import { Expand, House, Loader2, X } from "lucide-react";
import { getMediaUrl } from "@/utils/mediaUrl";
import { getEmlakFotograflar } from "@/app/services/emlakFotograf.service";

export default function VillaCover({ id, name, src, preview }) {
  const url = getMediaUrl(src);
  const dialog = useRef(null);
  const [failed, setFailed] = useState(null);
  const [large, setLarge] = useState("");
  const [status, setStatus] = useState("idle");
  const retry = useRef(false);
  const frame =
    "relative flex h-16 w-[88px] shrink-0 items-center justify-center overflow-hidden rounded-xl bg-slate-100";

  if (!url || failed === url) {
    return (
      <span
        className={frame}
        role="img"
        aria-label={name + " kapak fotoğrafı yok"}
      >
        <House size={22} className="text-slate-400" />
      </span>
    );
  }

  async function recover() {
    // A long-open page may hold an expired signed URL. Retry on explicit preview only.
    if (!id || retry.current) return setStatus("error");
    retry.current = true;
    const current = dialog.current;
    try {
      const photos = await getEmlakFotograflar(id);
      if (!current?.open) return;
      const fresh = getMediaUrl(photos.find((item) => item.kapakMi)?.dosyaYolu);
      if (!fresh || fresh === large) return setStatus("error");
      setLarge(fresh);
    } catch {
      if (current?.open) setStatus("error");
    }
  }

  return (
    <>
      <button
        type="button"
        className={
          frame +
          " group/cover cursor-zoom-in focus-visible:ring-2 focus-visible:ring-teal-600"
        }
        aria-label={name + " kapak fotoğrafını büyüt"}
        onClick={() => {
          retry.current = false;
          setLarge(getMediaUrl(preview) || url);
          setStatus("loading");
          dialog.current.showModal();
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={url}
          alt={name + " kapak fotoğrafı"}
          width={88}
          height={64}
          loading="lazy"
          decoding="async"
          onError={() => setFailed(url)}
          className="block size-full object-cover object-center motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover/cover:scale-105"
        />
        <span className="absolute inset-0 flex items-center justify-center bg-slate-950/30 text-white opacity-0 transition group-hover/cover:opacity-100 group-focus-visible/cover:opacity-100">
          <Expand size={18} />
        </span>
      </button>
      <dialog
        ref={dialog}
        aria-label={name + " kapak önizlemesi"}
        className="fixed inset-0 m-auto w-[94vw] max-w-5xl overflow-hidden rounded-2xl bg-slate-950 text-white shadow-2xl backdrop:bg-slate-950/80"
        onClose={() => setLarge("")}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current.close();
        }}
      >
        <div className="flex items-center justify-between gap-4 px-4 py-2">
          <span className="truncate text-sm font-semibold">{name}</span>
          <button
            type="button"
            aria-label="Önizlemeyi kapat"
            onClick={() => dialog.current.close()}
            className="rounded-lg p-2 hover:bg-white/15"
          >
            <X size={20} />
          </button>
        </div>
        <div className="relative grid h-[72dvh] place-items-center">
          {status === "loading" && (
            <Loader2
              className="absolute animate-spin"
              aria-label="Fotoğraf yükleniyor"
            />
          )}
          {status === "error" ? (
            <p role="alert" className="text-sm">
              Fotoğraf açılamadı. Listeyi yenileyip tekrar deneyin.
            </p>
          ) : (
            large && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={large}
                alt={name}
                className="absolute size-full object-contain"
                onLoad={() => setStatus("ready")}
                onError={recover}
              />
            )
          )}
        </div>
      </dialog>
    </>
  );
}
