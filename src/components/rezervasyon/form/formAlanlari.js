export const inputClass =
  "h-11 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-50 disabled:bg-slate-50 disabled:text-slate-400";

export const labelClass = "mb-2 block text-sm font-semibold text-slate-700";

export function getVillaName(villa) {
  return (
    villa?.["emlakAdı"] ?? villa?.emlakAdi ?? villa?.ad ?? `Emlak #${villa.id}`
  );
}

export const initialDiscount = {
  indirimModu: "genel",
  genelIndirimTipi: 0,
  genelIndirimDegeri: "0",
  evSahibiIndirimTipi: 0,
  evSahibiIndirimDegeri: "0",
  acenteIndirimTipi: 0,
  acenteIndirimDegeri: "0",
  temizlikUcretiAlinsin: true,
};
