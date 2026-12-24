import { getTRToday } from "@/components/raporlar/reportUtils";

export function rangeFor(preset, year, month) {
  if (preset === "year")
    return { start: `${year}-01-01`, end: `${year}-12-31` };
  if (preset === "season")
    return { start: `${year}-05-01`, end: `${year}-10-31` };
  if (preset === "month") {
    const last = new Date(Date.UTC(year, Number(month), 0)).getUTCDate();
    return {
      start: `${year}-${String(month).padStart(2, "0")}-01`,
      end: `${year}-${String(month).padStart(2, "0")}-${last}`,
    };
  }
  return { start: `${year}-01-01`, end: `${year}-12-31` };
}

export function defaultYear() {
  return Number(getTRToday().slice(0, 4));
}
