export const DAYS = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];

export const STATUS = {
  0: { label: "Beklemede", color: "bg-amber-50 text-amber-700" },
  1: { label: "Onaylandı", color: "bg-emerald-50 text-emerald-700" },
  2: { label: "İptal Edildi", color: "bg-red-50 text-red-700" },
  3: { label: "Tamamlandı", color: "bg-slate-100 text-slate-600" },
};

export function getToday() {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Europe/Istanbul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const get = (type) => parts.find((p) => p.type === type)?.value;
  return `${get("year")}-${get("month")}-${get("day")}`;
}

export function dateOnly(value) {
  return typeof value === "string" ? value.slice(0, 10) : "";
}

export function formatDate(value) {
  if (!value) return "—";
  return new Date(`${dateOnly(value)}T12:00:00Z`).toLocaleDateString("tr-TR", {
    timeZone: "UTC",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function monthTitle(year, month) {
  return new Date(Date.UTC(year, month - 1, 1)).toLocaleDateString("tr-TR", {
    timeZone: "UTC",
    month: "long",
    year: "numeric",
  });
}

export function getMonthDays(year, month) {
  const first = new Date(Date.UTC(year, month - 1, 1));
  const offset = (first.getUTCDay() + 6) % 7;
  const count = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const cells = Array(offset).fill(null);
  for (let day = 1; day <= count; day++) {
    cells.push(
      `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`,
    );
  }
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}
