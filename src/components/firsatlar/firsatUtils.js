export const MONTHS = [
  "Ocak",
  "Şubat",
  "Mart",
  "Nisan",
  "Mayıs",
  "Haziran",
  "Temmuz",
  "Ağustos",
  "Eylül",
  "Ekim",
  "Kasım",
  "Aralık",
];

export const inputClass =
  "h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

export const money = new Intl.NumberFormat("tr-TR", {
  style: "currency",
  currency: "TRY",
  maximumFractionDigits: 2,
});

export function dateTR(date) {
  if (!date) return "—";
  const value = String(date).slice(0, 10);
  const [y, m, d] = value.split("-");
  return y && m && d ? `${d}.${m}.${y}` : value;
}

export function isoDate(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export function todayParts() {
  // Tarayıcının yerel tarihine göre; server API geçmiş tarihleri ayrıca filtreler.
  const now = new Date();
  return { year: now.getFullYear(), month: now.getMonth() + 1 };
}

export function normalizePaged(data) {
  const raw = data?.data ?? data;
  const items = Array.isArray(raw) ? raw : (raw?.items ?? raw?.Items ?? []);
  return {
    items: Array.isArray(items) ? items : [],
    totalCount: Number(raw?.totalCount ?? raw?.TotalCount ?? items.length ?? 0),
    page: Number(raw?.page ?? raw?.Page ?? 1),
    pageSize: Number(raw?.pageSize ?? raw?.PageSize ?? 20),
  };
}

export function getName(item) {
  return (
    item?.emlakAdi ??
    item?.["emlakAdı"] ??
    item?.EmlakAdı ??
    item?.EmlakAdi ??
    `Villa #${item?.emlakId ?? item?.id}`
  );
}

export function dateOnly(value) {
  return String(value ?? "").slice(0, 10);
}
