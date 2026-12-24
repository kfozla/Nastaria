import { AlertCircle, Check, Copy, ExternalLink, Link2 } from "lucide-react";

export function TeklifPaylasimi({
  shareError,
  shareUrl,
  handleCopyLink,
  copied,
}) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      {shareError && (
        <div
          role="alert"
          className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600"
        >
          <AlertCircle size={19} />

          {shareError}
        </div>
      )}

      {shareUrl && (
        <div className="space-y-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <Link2 size={21} />
            </div>

            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Paylaşım Linki Hazır
              </h3>

              <p className="mt-1 text-xs text-slate-500">
                Seçtiğiniz emlaklar için özel bağlantı oluşturuldu.
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              type="text"
              value={shareUrl}
              readOnly
              onFocus={(e) => e.target.select()}
              aria-label="Paylaşım bağlantısı"
              className="h-11 min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-700 outline-none focus:border-blue-500"
            />

            <button
              type="button"
              onClick={handleCopyLink}
              className={`inline-flex h-11 items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold text-white transition ${
                copied
                  ? "bg-emerald-600 hover:bg-emerald-700"
                  : "bg-blue-600 hover:bg-blue-700"
              }`}
            >
              {copied ? <Check size={17} /> : <Copy size={17} />}

              {copied ? "Kopyalandı" : "Linki Kopyala"}
            </button>

            <a
              href={shareUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              <ExternalLink size={17} />
              Önizle
            </a>
          </div>

          <p className="text-xs text-slate-500">Bağlantı 30 gün geçerlidir.</p>
        </div>
      )}
    </section>
  );
}
