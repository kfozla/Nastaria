import { emlakToFormValues } from "@/utils/emlakFormMapper";
import { todayISO } from "@/utils/emlakCalendar";

export const panel = "rounded-2xl border border-slate-200 bg-white shadow-sm";
export const input =
  "h-11 min-w-0 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:bg-slate-50";
export const action =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed";
export const primary = action + " bg-blue-600 text-white hover:bg-blue-700";
export const secondary =
  action + " border border-slate-200 bg-white text-slate-700 hover:bg-slate-50";
export const tag = "[KONTROL GEREKİYOR]";
export const MiB = 1024 * 1024;

export function errorText(error) {
  const body = error?.response?.data;
  if (body?.errors) return Object.values(body.errors).flat().join(" ");
  if (typeof body === "string" && !body.includes("<"))
    return body.slice(0, 400);
  if (error?.code === "ECONNABORTED") return "Sunucu zamanında yanıt vermedi.";
  return (
    body?.message || body?.title || error?.message || "İşlem tamamlanamadı."
  );
}

export function checkUrl(value, drive = false) {
  try {
    const url = new URL(value);
    return (
      value.length <= 2048 &&
      url.protocol === "https:" &&
      !url.username &&
      !url.password &&
      !url.port &&
      (!drive ||
        (url.hostname === "drive.google.com" &&
          /\/folders\/[\w-]+/.test(url.pathname)))
    );
  } catch {
    return false;
  }
}

function poolType(value) {
  const type = String(value || "").toLocaleLowerCase("tr-TR");
  if (/kapalı|kapali|indoor/.test(type)) return "Kapalı Havuz";
  if (/çocuk|cocuk|kid/.test(type)) return "Çocuk Havuzu";
  if (/ortak|shared/.test(type)) return "Ortak Havuz";
  return "Özel Havuz";
}

// Mapper'ın eksik alanlar için ürettiği varsayılanlar taslağın üzerine yazılmaz.
export function formPatch(data) {
  const info = data.bilgiler || {};
  const source = {
    ...info,
    bolgeId: data.bolgeId,
    ozellikIds: data.ozellikIds,
    havuzBilgileri: (info.havuzlar || []).map((pool) => ({
      ...pool,
      havuzTipi: poolType(pool.havuzTipi),
    })),
  };
  // Analizden gelen açıklamalar düz metin olarak düzenleyiciye taşınır.
  for (const key of ["aciklama", "genelBilgiler"]) {
    if (source[key]) {
      source[key] = String(source[key])
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replace(/\r?\n/g, "<br>");
    }
  }
  const mapped = emlakToFormValues(source);
  return Object.fromEntries(
    Object.entries(mapped).filter(([key]) => {
      const value = source[key];
      return (
        value !== null &&
        value !== undefined &&
        value !== "" &&
        (!Array.isArray(value) || value.length > 0)
      );
    }),
  );
}

export function period(item = {}) {
  const review = item.kanit?.startsWith(tag) || false;
  return {
    ...item,
    id: crypto.randomUUID(),
    baslangicTarihi: item.baslangicTarihi || "",
    bitisTarihi: item.bitisTarihi || "",
    gecelikFiyat: item.gecelikFiyat ?? "",
    review,
    selected: !review,
  };
}

export const selected = (rows) => rows.filter((row) => row.selected);

export function nights(row) {
  return (
    (Date.parse(row.bitisTarihi) - Date.parse(row.baslangicTarihi)) / 86400000
  );
}

export function validatePeriods(rows, price, today = todayISO()) {
  const list = selected(rows).sort((a, b) =>
    a.baslangicTarihi.localeCompare(b.baslangicTarihi),
  );
  if (list.length > 200) return "En fazla 200 dönem seçilebilir.";
  for (const [index, row] of list.entries()) {
    const count = nights(row);
    if (
      !Number.isInteger(count) ||
      count < 1 ||
      count > 1096 ||
      row.baslangicTarihi < today
    ) {
      return "Başlangıç bugün veya sonrası, çıkış daha ileri bir tarih olmalı. En fazla 1096 gece seçebilirsin.";
    }
    if (index && list[index - 1].bitisTarihi > row.baslangicTarihi) {
      return "Seçili tarih aralıkları çakışıyor. Tarihleri düzelt veya birini seçimden çıkar.";
    }
    if (
      price &&
      (!/^\d+(\.\d{1,2})?$/.test(String(row.gecelikFiyat)) ||
        Number(row.gecelikFiyat) <= 0 ||
        Number(row.gecelikFiyat) > 999999999 ||
        (row.paraBirimi && row.paraBirimi !== "TRY"))
    ) {
      return "Gecelik fiyat pozitif, TL cinsinden ve en fazla iki ondalıklı olmalı.";
    }
  }
  return "";
}

export function periodPayload(rows, price, url) {
  const values = selected(rows).map((row) => ({
    baslangicTarihi: row.baslangicTarihi,
    bitisTarihi: row.bitisTarihi,
    kanit: row.kanit || null,
    ...(price
      ? { gecelikFiyat: Number(row.gecelikFiyat), paraBirimi: "TRY" }
      : {}),
  }));
  return price
    ? {
        fiyatlar: values,
        kaynakUrl: url || null,
        mevcutFiyatlariDegistir: false,
      }
    : { blokeler: values, kaynakUrl: url };
}

export const driveSize = (items) =>
  items.reduce((sum, file) => sum + (Number(file.boyut) || 0), 0);

export function photoError(drive, local) {
  if (drive.length + local.length > 99)
    return "En fazla 99 fotoğraf seçebilirsin.";
  if (driveSize(drive) > 500 * MiB)
    return "Drive seçimi 500 MiB sınırını aşıyor.";
  return "";
}
