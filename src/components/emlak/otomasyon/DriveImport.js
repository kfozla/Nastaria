"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ImageIcon, UploadCloud, X } from "lucide-react";
import { MiB, panel, selected, photoError, driveSize } from "./shared";

function Preview({ file, id, name }) {
  const image = useRef(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!file || !image.current) return;
    const url = URL.createObjectURL(file);
    image.current.src = url;
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const src = file
    ? undefined
    : "https://drive.google.com/thumbnail?sz=w400&id=" + encodeURIComponent(id);
  return (
    <div className="flex aspect-[4/3] items-center justify-center overflow-hidden rounded-xl bg-slate-100">
      {failed ? (
        <div className="text-center text-xs text-slate-500">
          <ImageIcon className="mx-auto mb-2" size={26} />
          {failed && "Önizleme yok"}
        </div>
      ) : (
        // Drive'ın açık küçük resmi veya bellekteki yerel dosya.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          ref={image}
          src={src}
          alt={name}
          loading="lazy"
          referrerPolicy="no-referrer"
          className="size-full object-cover"
          onError={() => setFailed(true)}
        />
      )}
    </div>
  );
}

const grid =
  "mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5";
const controls =
  "rounded-lg p-2 text-slate-600 hover:bg-slate-100 disabled:opacity-25";

export default function DriveImport({
  files,
  setFiles,
  local,
  setLocal,
  loaded,
  onBrowse,
}) {
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);
  const chosen = selected(files);
  const limit = photoError(chosen, local);

  function addFiles(list) {
    const next = [...local];
    const skipped = [];
    for (const file of Array.from(list)) {
      const duplicate = next.some(
        (item) =>
          item.file.name === file.name &&
          item.file.size === file.size &&
          item.file.lastModified === file.lastModified,
      );

      if (
        duplicate ||
        !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
        !file.size ||
        file.size > 10 * MiB ||
        next.length + chosen.length >= 99
      ) {
        skipped.push(file.name);
        continue;
      }
      next.push({ id: crypto.randomUUID(), file });
    }
    setLocal(next);
    setError(
      skipped.length
        ? "Tür, boyut, tekrar veya adet sınırı nedeniyle eklenemeyenler — " +
            skipped.join(", ")
        : "",
    );
  }

  function move(index, offset) {
    const next = [...local];
    const [item] = next.splice(index, 1);
    next.splice(index + offset, 0, item);
    setLocal(next);
  }

  return (
    <section className={panel + " space-y-6 p-5 sm:p-6"}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-bold text-slate-900">Villa fotoğrafları</h2>
          <p className="mt-1 text-sm text-slate-500">
            Kayıttan sonra galeride kapak fotoğrafını ve son sıralamayı
            düzenleyebilirsin.
          </p>
        </div>
        <span className="rounded-lg bg-blue-50 px-3 py-2 text-sm font-semibold text-blue-700">
          {local.length + chosen.length} / 99 fotoğraf
        </span>
      </div>
      {limit && (
        <p role="alert" className="text-sm text-red-700">
          {limit}
        </p>
      )}
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-slate-700">
            Google Drive · {chosen.length} seçildi ·{" "}
            {(driveSize(chosen) / MiB).toFixed(1)} MiB
          </h3>
          {files.length > 0 && (
            <div className="flex gap-3 text-xs font-semibold text-blue-700">
              <button
                type="button"
                onClick={() =>
                  setFiles(files.map((item) => ({ ...item, selected: true })))
                }
              >
                Tümünü seç
              </button>
              <button
                type="button"
                onClick={() =>
                  setFiles(files.map((item) => ({ ...item, selected: false })))
                }
              >
                Seçimi kaldır
              </button>
            </div>
          )}
        </div>
        {!files.length ? (
          <button
            type="button"
            onClick={onBrowse}
            className="mt-3 w-full rounded-xl bg-slate-50 p-5 text-sm font-medium text-blue-700 hover:bg-blue-50"
          >
            {loaded
              ? "Klasörde uygun fotoğraf bulunamadı. Bağlantıyı değiştir"
              : "Drive klasör bağlantısı ekle"}
          </button>
        ) : (
          <div className={grid}>
            {files.map((item) => (
              <label
                key={item.id}
                className={
                  "relative min-w-0 cursor-pointer rounded-2xl border p-1.5 " +
                  (item.selected
                    ? "border-blue-500 bg-blue-50"
                    : "border-slate-200")
                }
              >
                <input
                  type="checkbox"
                  className="absolute left-3 top-3 size-5 accent-blue-600"
                  checked={item.selected}
                  onChange={() =>
                    setFiles(
                      files.map((file) =>
                        file.id === item.id
                          ? { ...file, selected: !item.selected }
                          : file,
                      ),
                    )
                  }
                />
                <Preview id={item.id} name={item.ad} />
                <span
                  title={item.ad}
                  className="mt-2 block truncate px-1 text-xs font-medium"
                >
                  {item.ad}
                </span>
                <span className="block truncate px-1 py-1 text-xs text-slate-500">
                  {item.klasorYolu || "Drive"} · {(item.boyut / MiB).toFixed(1)}{" "}
                  MiB
                </span>
              </label>
            ))}
          </div>
        )}
      </div>
      <div>
        <h3 className="mb-3 text-sm font-bold text-slate-700">
          Bilgisayardan yükle
        </h3>
        <label
          className={
            "block cursor-pointer rounded-2xl border-2 border-dashed p-7 text-center focus-within:ring-2 focus-within:ring-blue-500 " +
            (dragging
              ? "border-blue-500 bg-blue-50"
              : "border-slate-200 hover:bg-slate-50")
          }
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            addFiles(e.dataTransfer.files);
          }}
        >
          <input
            type="file"
            multiple
            className="sr-only"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => {
              addFiles(e.target.files);
              e.target.value = "";
            }}
          />
          <UploadCloud size={30} className="mx-auto mb-3 text-blue-500" />
          <span className="block text-sm font-semibold text-slate-800">
            Sürükleyip bırak veya dosya seç
          </span>
          <span className="mt-1 block text-xs text-slate-500">
            JPG, PNG, WebP · Dosya başına en fazla 10 MiB
          </span>
        </label>
        {error && (
          <p role="alert" className="mt-3 break-words text-sm text-amber-800">
            {error}
          </p>
        )}
        {local.length > 0 && (
          <div className={grid}>
            {local.map((item, i) => (
              <div
                key={item.id}
                className="min-w-0 rounded-2xl border border-slate-200 p-1.5"
              >
                <Preview file={item.file} name={item.file.name} />
                <p className="truncate p-1.5 text-xs font-medium">
                  {i + 1}. {item.file.name}
                </p>
                <div className="flex">
                  <button
                    type="button"
                    aria-label="Öne taşı"
                    disabled={!i}
                    onClick={() => move(i, -1)}
                    className={controls}
                  >
                    <ArrowLeft size={16} />
                  </button>
                  <button
                    type="button"
                    aria-label="Arkaya taşı"
                    disabled={i === local.length - 1}
                    onClick={() => move(i, 1)}
                    className={controls}
                  >
                    <ArrowRight size={16} />
                  </button>
                  <button
                    type="button"
                    aria-label="Kaldır"
                    className={controls + " ml-auto"}
                    onClick={() =>
                      setLocal(local.filter((entry) => entry.id !== item.id))
                    }
                  >
                    <X size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
