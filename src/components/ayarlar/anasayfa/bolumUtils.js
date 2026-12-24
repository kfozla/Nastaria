export { extractList } from "@/utils/apiResponse";

export const inputClass =
  "h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50";

export const initialForm = {
  baslik: "",
  aciklama: "",
  slug: "",
  gosterimTipi: 0,
  secimTipi: 0,
  maksimumVillaSayisi: 10,
  sira: 0,
  aktif: true,
};

export function getEmlakName(item) {
  return (
    item?.["emlakAdı"] ?? item?.emlakAdi ?? item?.ad ?? `Villa #${item?.id}`
  );
}

export function makeSlug(value) {
  return value
    .toLocaleLowerCase("tr-TR")
    .replace(/ı/g, "i")
    .replace(/ğ/g, "g")
    .replace(/ü/g, "u")
    .replace(/ş/g, "s")
    .replace(/ö/g, "o")
    .replace(/ç/g, "c")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}
