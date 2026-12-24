import { AlertCircle } from "lucide-react";

export const tl = (value) =>
  new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY" }).format(
    Number(value ?? 0),
  );

export const compact = (v) =>
  new Intl.NumberFormat("tr-TR", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(Number(v ?? 0));

export const fmtDate = (s) =>
  s ? String(s).slice(0, 10).split("-").reverse().join(".") : "—";

export const getTRToday = () => {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Istanbul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const lookup = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  return `${lookup.year}-${lookup.month}-${lookup.day}`;
};

export const currentMonth = () => getTRToday().slice(0, 7);

export const defaultExpense = () => ({
  ad: "",
  tutar: "",
  tarih: getTRToday(),
  kategori: "Reklam",
  aciklama: "",
  emlakId: "",
});

export const defaultFixed = () => ({
  ad: "",
  tutar: "",
  baslangicAyi: `${currentMonth()}-01`,
  kategori: "Kira",
  aciklama: "",
});

export const expenseCategories = [
  "Reklam",
  "Personel",
  "Kira",
  "Ofis",
  "Ulaşım",
  "Bakım",
  "Yazılım",
  "Vergi",
  "Diğer",
];

export const input =
  "h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

export const mutedButton =
  "inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50";

export const blueButton =
  "inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50";

export function ErrorBox({ message }) {
  return message ? (
    <div
      role="alert"
      className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
    >
      <AlertCircle size={17} className="mt-0.5 shrink-0" />
      {message}
    </div>
  ) : null;
}

export function apiError(e) {
  const data = e?.response?.data;
  const validation =
    data?.errors && Object.values(data.errors).flat().join(" ");
  return (
    validation ||
    data?.error ||
    data?.message ||
    data?.title ||
    `İşlem başarısız (HTTP ${e?.response?.status ?? "bağlantı"}).`
  );
}

export function Field({ label, children }) {
  return (
    <label className="block space-y-1.5">
      <span className="block text-xs font-semibold text-slate-600">
        {label}
      </span>
      {children}
    </label>
  );
}

export function Metric({ title, value, icon: Icon, danger }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-slate-500">{title}</p>
          <p
            className={`mt-3 break-words text-xl font-bold tracking-tight ${danger ? "text-rose-600" : "text-slate-900"}`}
          >
            {value}
          </p>
        </div>
        <div
          className={`rounded-xl p-3 ${danger ? "bg-rose-50 text-rose-600" : "bg-blue-50 text-blue-600"}`}
        >
          <Icon size={20} />
        </div>
      </div>
    </div>
  );
}
