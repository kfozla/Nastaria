import { useRef, useState } from "react";
import {
  X,
  Images,
  Star,
  Trash2,
  GripVertical,
  ArrowLeft,
  ArrowRight,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { getPhotoUrl } from "@/components/emlak/galeri/fotografUtils";

export function FotografListesi({
  photos,
  renewLinks,
  loadPhotos,
  busy,
  changedOrder,
  loading,
  cancelOrder,
  saveOrder,
  savingOrder,
  coverPhoto,
  onDragStart,
  setDragOverId,
  onDrop,
  dragItemRef,
  dragOverId,
  handleCover,
  reorderLocal,
  setDeleteTarget,
}) {
  const dialog = useRef(null);
  const [activeId, setActiveId] = useState(null);
  const activeIndex = photos.findIndex((item) => item.id === activeId);
  const active = photos[activeIndex];
  const step = (offset) => {
    if (photos.length) {
      setActiveId(
        photos[(activeIndex + offset + photos.length) % photos.length].id,
      );
    }
  };

  return (
    <section
      id="villa-galeri"
      className="scroll-mt-24 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Fotoğraf Galerisi
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            Fotoğrafları sıralayabilir ve kapak seçebilirsin.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">
            {photos.length} fotoğraf
          </span>

          <button
            type="button"
            onClick={loadPhotos}
            disabled={busy || changedOrder}
            title="Galeriyi yenile"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
          >
            <RefreshCw size={17} />
          </button>
        </div>
      </div>

      <div className="p-5 sm:p-6">
        {loading ? (
          <div className="flex min-h-52 flex-col items-center justify-center gap-3">
            <Loader2 size={28} className="animate-spin text-blue-600" />
            <p className="text-sm text-slate-500">Fotoğraflar yükleniyor...</p>
          </div>
        ) : photos.length === 0 ? (
          <div className="flex min-h-60 flex-col items-center justify-center text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
              <Images size={30} />
            </div>

            <h3 className="text-sm font-bold text-slate-800">
              Henüz fotoğraf eklenmemiş
            </h3>

            <p className="mt-2 max-w-sm text-xs text-slate-500">
              Yukarıdaki yükleme alanından ilk fotoğrafları ekleyebilirsin.
            </p>
          </div>
        ) : (
          <>
            {changedOrder && (
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
                <p className="text-sm font-medium text-amber-800">
                  Fotoğraf sıralaması değiştirildi. Kaydetmeyi unutma.
                </p>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={cancelOrder}
                    className="rounded-lg border border-amber-200 bg-white px-3 py-2 text-xs font-semibold text-amber-800 hover:bg-amber-100"
                  >
                    Vazgeç
                  </button>

                  <button
                    type="button"
                    onClick={saveOrder}
                    disabled={busy}
                    className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                  >
                    {savingOrder && (
                      <Loader2 size={14} className="animate-spin" />
                    )}
                    Sıralamayı Kaydet
                  </button>
                </div>
              </div>
            )}

            {coverPhoto && (
              <div className="mb-5 flex items-center gap-2 text-xs text-slate-500">
                <Star size={15} className="fill-amber-400 text-amber-400" />
                Kapak:
                <span className="font-semibold text-slate-700">
                  #{coverPhoto.id}
                </span>
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {photos.map((photo, index) => (
                <div
                  key={photo.id}
                  draggable={!busy}
                  onDragStart={(event) => onDragStart(event, index)}
                  onDragOver={(event) => {
                    event.preventDefault();
                    setDragOverId(photo.id);
                  }}
                  onDragLeave={() => setDragOverId(null)}
                  onDrop={(event) => onDrop(event, index)}
                  onDragEnd={() => {
                    dragItemRef.current = null;
                    setDragOverId(null);
                  }}
                  className={`group overflow-hidden rounded-2xl border bg-white transition ${
                    dragOverId === photo.id
                      ? "border-blue-500 ring-2 ring-blue-100"
                      : photo.kapakMi
                        ? "border-amber-300"
                        : "border-slate-200"
                  }`}
                >
                  <div className="relative aspect-[4/3] bg-slate-100">
                    <button
                      type="button"
                      aria-label={`Fotoğraf ${index + 1} büyüt`}
                      className="block size-full cursor-zoom-in focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500"
                      onClick={() => {
                        setActiveId(photo.id);
                        dialog.current.showModal();
                      }}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={getPhotoUrl(photo.ortaUrl || photo.dosyaYolu)}
                        alt={`Emlak fotoğrafı ${index + 1}`}
                        draggable={false}
                        decoding="async"
                        loading={index < 2 ? "eager" : "lazy"}
                        onError={renewLinks}
                        className="size-full object-contain"
                      />
                    </button>

                    <div className="absolute left-2 top-2 flex items-center gap-2">
                      <span className="rounded-lg bg-black/60 px-2 py-1 text-xs font-semibold text-white">
                        #{index + 1}
                      </span>

                      {photo.kapakMi && (
                        <span className="inline-flex items-center gap-1 rounded-lg bg-amber-400 px-2 py-1 text-[11px] font-bold text-amber-950">
                          <Star size={12} fill="currentColor" />
                          Kapak
                        </span>
                      )}
                    </div>

                    <div className="absolute right-2 top-2 rounded-lg bg-black/50 p-1.5 text-white">
                      <GripVertical size={16} />
                    </div>
                  </div>

                  <div className="space-y-3 p-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-slate-500">
                        Fotoğraf #{photo.id}
                      </span>

                      <button
                        type="button"
                        onClick={() => handleCover(photo)}
                        disabled={busy || changedOrder || photo.kapakMi}
                        className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold transition disabled:opacity-50 ${
                          photo.kapakMi
                            ? "bg-amber-50 text-amber-700"
                            : "bg-slate-100 text-slate-600 hover:bg-amber-50 hover:text-amber-700"
                        }`}
                      >
                        <Star size={13} />
                        {photo.kapakMi ? "Kapak" : "Kapak Yap"}
                      </button>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <div className="flex gap-1">
                        <button
                          type="button"
                          disabled={busy || index === 0}
                          onClick={() => reorderLocal(index, index - 1)}
                          title="Sola taşı"
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-30"
                        >
                          <ArrowLeft size={15} />
                        </button>

                        <button
                          type="button"
                          disabled={busy || index === photos.length - 1}
                          onClick={() => reorderLocal(index, index + 1)}
                          title="Sağa taşı"
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-30"
                        >
                          <ArrowRight size={15} />
                        </button>
                      </div>

                      <button
                        type="button"
                        disabled={busy || changedOrder}
                        onClick={() => setDeleteTarget(photo)}
                        title="Fotoğrafı sil"
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-red-200 bg-red-50 text-red-600 hover:bg-red-100 disabled:opacity-40"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
      <dialog
        ref={dialog}
        aria-label="Fotoğraf önizleme"
        onClose={() => setActiveId(null)}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current.close();
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft") step(-1);
          if (event.key === "ArrowRight") step(1);
        }}
        className="fixed inset-0 m-auto w-[94vw] max-w-6xl overflow-hidden rounded-xl bg-slate-950 text-white backdrop:bg-black/80"
      >
        <div className="flex items-center gap-2 px-4 py-2">
          <span className="mr-auto text-sm" aria-live="polite">
            {activeIndex + 1} / {photos.length}
          </span>
          {photos.length > 1 && (
            <>
              <button
                type="button"
                className="rounded-lg p-2 hover:bg-white/15"
                aria-label="Önceki fotoğraf"
                onClick={() => step(-1)}
              >
                <ArrowLeft size={20} />
              </button>
              <button
                type="button"
                className="rounded-lg p-2 hover:bg-white/15"
                aria-label="Sonraki fotoğraf"
                onClick={() => step(1)}
              >
                <ArrowRight size={20} />
              </button>
            </>
          )}
          <button
            type="button"
            className="rounded-lg p-2 hover:bg-white/15"
            aria-label="Önizlemeyi kapat"
            onClick={() => dialog.current.close()}
          >
            <X size={20} />
          </button>
        </div>
        {active && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={active.id}
            src={getPhotoUrl(active.dosyaYolu)}
            onError={renewLinks}
            alt={`Emlak fotoğrafı ${activeIndex + 1}`}
            className="h-[76dvh] w-full object-scale-down"
          />
        )}
      </dialog>
    </section>
  );
}
