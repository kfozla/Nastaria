import { UploadCloud, ImagePlus, X, Loader2 } from "lucide-react";

export function YerelYukleme({
  source,
  fileInputRef,
  busy,
  addFiles,
  pendingFiles,
  clearPending,
  uploading,
  removePending,
  progress,
  changedOrder,
  handleUpload,
}) {
  return (
    <div hidden={source !== "local"} className="p-5 sm:p-6">
      <input
        ref={fileInputRef}
        type="file"
        accept=".jpg,.jpeg,.png,.webp"
        multiple
        className="hidden"
        disabled={busy}
        onChange={(event) => {
          addFiles(event.target.files);
          event.target.value = "";
        }}
      />

      <div
        onDragOver={(event) => {
          event.preventDefault();
          event.dataTransfer.dropEffect = "copy";
        }}
        onDrop={(event) => {
          event.preventDefault();

          if (!busy) {
            addFiles(event.dataTransfer.files);
          }
        }}
        className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/70 px-5 py-12 text-center transition hover:border-blue-300 hover:bg-blue-50/40"
      >
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-100 text-blue-600">
          <UploadCloud size={29} />
        </div>

        <p className="text-base font-bold text-slate-900">
          Fotoğrafları buraya sürükle
        </p>

        <p className="mt-2 text-sm text-slate-500">
          JPEG, PNG veya WebP · Dosya başına 10 MiB · En fazla 99 fotoğraf
        </p>

        <button
          type="button"
          disabled={busy}
          onClick={() => fileInputRef.current?.click()}
          className="mt-5 inline-flex h-11 items-center gap-2 rounded-xl bg-blue-600 px-5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
        >
          <ImagePlus size={18} />
          Fotoğraf Seç
        </button>
      </div>

      {/* Upload Previews */}
      {pendingFiles.length > 0 && (
        <div className="mt-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-sm font-bold text-slate-800">
              Yüklenecek Fotoğraflar
              <span className="ml-2 text-xs font-medium text-slate-400">
                ({pendingFiles.length})
              </span>
            </h3>

            <button
              type="button"
              onClick={clearPending}
              disabled={uploading}
              className="text-xs font-semibold text-slate-500 hover:text-red-600 disabled:opacity-50"
            >
              Seçimi Temizle
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {pendingFiles.map((item) => (
              <div
                key={item.id}
                className="group relative aspect-[4/3] overflow-hidden rounded-xl border border-slate-200 bg-slate-100"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.previewUrl}
                  alt={item.file.name}
                  className="h-full w-full object-contain"
                />

                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => removePending(item.id)}
                  aria-label="Seçimden kaldır"
                  className="absolute right-2 top-2 rounded-lg bg-black/60 p-1.5 text-white transition hover:bg-red-600 disabled:opacity-50"
                >
                  <X size={15} />
                </button>

                <div className="absolute inset-x-0 bottom-0 truncate bg-black/60 px-2 py-1.5 text-[11px] text-white">
                  {item.file.name}
                </div>
              </div>
            ))}
          </div>

          {uploading && (
            <div className="mt-5">
              <div className="mb-2 flex justify-between text-xs font-medium text-slate-600">
                <span>
                  {progress === 100 ? "Fotoğraflar işleniyor…" : "Yükleniyor…"}
                </span>
                <span>{progress}%</span>
              </div>

              <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-blue-600 transition-all"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}

          <div className="mt-5 flex justify-end">
            <button
              type="button"
              disabled={busy || changedOrder}
              onClick={handleUpload}
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-blue-600 px-5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {uploading ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <UploadCloud size={18} />
              )}

              {uploading
                ? "Yükleniyor..."
                : `${pendingFiles.length} Fotoğrafı Yükle`}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
