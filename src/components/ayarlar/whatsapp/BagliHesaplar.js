import { MessageCircle, Unlink, Loader2, CheckCircle2 } from "lucide-react";

export function normalizeUtc(value) {
  if (!value) return null;

  const normalized = /Z$|[+-]\d{2}:\d{2}$/.test(value) ? value : `${value}Z`;

  const date = new Date(normalized);

  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatDate(value) {
  const date = normalizeUtc(value);

  return date ? date.toLocaleString("tr-TR") : "Bilinmiyor";
}

export function BagliHesaplar({
  connectedAccounts,
  disconnect,
  isBusy,
  disconnectingId,
}) {
  return (
    <div className="space-y-3">
      {connectedAccounts.map((account) => (
        <div
          key={account.id}
          className="rounded-xl border border-slate-200 bg-slate-50/60 p-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-green-600">
                <MessageCircle size={23} />
              </div>

              <div className="min-w-0">
                <p className="break-all text-sm font-bold text-slate-900">
                  {account.displayPhoneNumber || account.phoneNumberId}
                </p>

                <p className="mt-1 text-xs text-slate-500">WhatsApp Business</p>

                <p className="mt-1 flex items-center gap-1 text-xs text-emerald-600">
                  <CheckCircle2 size={13} />
                  {account.isManual ? "Manuel token tanımlı" : "Hesap bağlı"}
                </p>
              </div>
            </div>

            {account.isManual ? (
              <span className="text-xs text-slate-600">
                Meta ayarlarından yönetilir
              </span>
            ) : (
              <button
                type="button"
                onClick={() => disconnect(account)}
                disabled={isBusy}
                className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
              >
                {disconnectingId === account.id ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <Unlink size={16} />
                )}
                Bağlantıyı Kes
              </button>
            )}
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 border-t border-slate-200 pt-4 sm:grid-cols-2">
            <div>
              <p className="text-xs text-slate-500">Telefon Numarası ID</p>

              <p className="mt-1 break-all text-xs font-medium text-slate-700">
                {account.phoneNumberId}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-500">WABA ID</p>

              <p className="mt-1 break-all text-xs font-medium text-slate-700">
                {account.wabaId || "—"}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-500">Son bağlantı</p>

              <p className="mt-1 text-xs font-medium text-slate-700">
                {account.isManual ? "—" : formatDate(account.tokenUpdatedAt)}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-500">Bağlantı türü</p>

              <p className="mt-1 text-xs font-medium text-slate-700">
                {account.isManual
                  ? "Manuel erişim tokenı"
                  : "Meta Embedded Signup"}
              </p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
