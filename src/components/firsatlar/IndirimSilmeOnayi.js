import { Loader2, Trash2, X } from "lucide-react";

export function IndirimSilmeOnayi({
  deleting,
  setToDelete,
  toDelete,
  deleteError,
  handleDelete,
}) {
  return (
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-950/60 p-4"
      onMouseDown={(e) => {
        if (e.currentTarget === e.target && !deleting) setToDelete(null);
      }}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="delete-discount-title"
        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
      >
        <div className="flex items-start justify-between">
          <span className="rounded-xl bg-red-50 p-3 text-red-600">
            <Trash2 size={22} />
          </span>
          <button
            type="button"
            onClick={() => setToDelete(null)}
            disabled={deleting}
            aria-label="Kapat"
            className="text-slate-500"
          >
            <X size={19} />
          </button>
        </div>
        <h2
          id="delete-discount-title"
          className="mt-4 text-lg font-bold text-slate-900"
        >
          İndirimi kaldır
        </h2>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          <strong>{toDelete.name}</strong> için tanımlı{" "}
          <strong>%{toDelete.discount}</strong> indirimi silmek istiyor musun?
          Normal gecelik fiyat kayıtları değişmeyecek.
        </p>
        {deleteError && (
          <p
            role="alert"
            className="mt-3 rounded-xl bg-red-50 p-3 text-sm text-red-700"
          >
            {deleteError}
          </p>
        )}
        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={() => setToDelete(null)}
            disabled={deleting}
            className="h-10 rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-600"
          >
            Vazgeç
          </button>
          <button
            type="button"
            onClick={handleDelete}
            disabled={deleting}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-red-600 px-4 text-sm font-semibold text-white disabled:opacity-50"
          >
            {deleting && <Loader2 size={16} className="animate-spin" />}{" "}
            İndirimi Sil
          </button>
        </div>
      </div>
    </div>
  );
}
