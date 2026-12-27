import { EMLAK_TIPLERI } from "@/constants/emlak";

export const createInitialFilters = () => ({
  giris: "",
  maxFiyat: "",
  fiyatTuru: "toplam",
  cikis: "",
  bolgeId: "",
  emlakTipi: "",
  minKapasite: "",
  minYatakOdasi: "",
  minBanyo: "",
  ozellikIds: [],
  havuzKorunakTipi: "",
  kisaKonaklamaGeceleri: [],
});

export const HAVUZ_KORUNAK_TIPLERI = [
  { value: "2", label: "Korunaklı" },
  { value: "1", label: "Yarı Korunaklı" },
  { value: "0", label: "Korunaksız" },
];

export const inputClass =
  "h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10";

export function normalizeEmlak(item) {
  return {
    ...item,
    id: Number(item.id),
    emlakAdi: item.emlakAdi ?? item.emlakAdı ?? "İsimsiz emlak",
    bolgeId: item.bolgeId ?? null,
    bolgeAdi: item.bolgeAdi ?? item.bolge?.ad ?? "",
    emlakTipiAdi:
      EMLAK_TIPLERI[item.emlakTipi] ?? String(item.emlakTipi ?? "-"),
    yatakOdasiSayisi: item.yatakOdasiSayisi ?? item.yatakOdasıSayısı ?? 0,
    banyoSayisi: item.banyoSayisi ?? item.banyoSayısı ?? 0,
    kapakFotografUrl: item.kapakFotografUrl ?? null,
    bosluklar: Array.isArray(item.bosluklar)
      ? item.bosluklar.map((bosluk) => ({
          fiyat: bosluk.fiyat ?? null,
          giris: bosluk.giris,
          cikis: bosluk.cikis,
          geceSayisi: Number(bosluk.geceSayisi ?? 0),
          normalMinimumGece: Number(bosluk.normalMinimumGece ?? 0),
          minimumSureAltinda: Boolean(bosluk.minimumSureAltinda),
        }))
      : [],
  };
}

export function formatDateTr(value) {
  if (!value || typeof value !== "string") return "-";
  const parts = value.slice(0, 10).split("-");
  if (parts.length !== 3) return value;
  const [year, month, day] = parts;
  return `${day}.${month}.${year}`;
}

export function daysBetween(start, end) {
  const startMs = Date.parse(`${start}T00:00:00Z`);
  const endMs = Date.parse(`${end}T00:00:00Z`);
  return Math.round((endMs - startMs) / 86400000);
}

// Kabul edilen örnekler: 10000, 10.000, 10.000,50 ve 10000.50.
export function parseMaxPrice(value) {
  const raw = String(value ?? "").trim();
  if (!raw) return null;
  const amount = /^[1-9]\d{0,2}(?:\.\d{3})+(?:,\d{1,2})?$/.test(raw)
    ? raw.replaceAll(".", "").replace(",", ".")
    : raw.replace(",", ".");
  if (!/^\d{1,14}(?:\.\d{1,2})?$/.test(amount) || Number(amount) <= 0)
    return false;
  return amount;
}

export function buildQuery(filters) {
  const result = {};

  for (const key of [
    "giris",

    "cikis",

    "bolgeId",

    "emlakTipi",

    "minKapasite",

    "minYatakOdasi",

    "minBanyo",

    "havuzKorunakTipi",
  ]) {
    if (filters[key] !== "" && filters[key] != null) {
      result[key] = filters[key];
    }
  }

  const amount = parseMaxPrice(filters.maxFiyat);
  if (amount) {
    result.maxFiyat = amount;
    result.fiyatTuru = filters.fiyatTuru;
  }

  if (filters.ozellikIds.length) {
    result.ozellikIds = filters.ozellikIds;
  }

  if (filters.kisaKonaklamaGeceleri.length) {
    result.kisaKonaklamaGeceleri = filters.kisaKonaklamaGeceleri;
  }

  return result;
}
