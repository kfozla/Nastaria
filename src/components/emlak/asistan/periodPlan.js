import { periodPayload, selected, validatePeriods } from "../otomasyon/shared";
import { previewPeriods } from "@/app/services/villaOtomasyon.service";

export const keyOf = (row) => row.baslangicTarihi + "/" + row.bitisTarihi;

function checkPlan(plan, id, price, payload) {
  const valid = price
    ? Array.isArray(plan?.yeni) &&
      Array.isArray(plan?.atlanan) &&
      Array.isArray(plan?.silinecekIds) &&
      Array.isArray(plan?.mevcut)
    : Array.isArray(plan?.donemler);
  if (!valid || Number(plan.emlakId) !== Number(id))
    throw new Error("Önizleme bu emlakla eşleştirilemedi.");
  if (price && !payload.mevcutFiyatlariDegistir && plan.silinecekIds.length)
    throw new Error("Mevcut fiyatlar değişeceği için aktarım durduruldu.");
  if (!price) {
    const requested = new Set(payload.blokeler.map(keyOf));
    if (
      plan.donemler.length !== requested.size ||
      plan.donemler.some(
        (row) =>
          !requested.delete(keyOf(row)) ||
          typeof row.cakisma !== "boolean" ||
          typeof row.zatenAktarilmis !== "boolean",
      )
    )
      throw new Error("Sunucudan dönen bloke dönemleri seçimle uyuşmuyor.");
  }
}

export async function preparePlan(id, type, rows, source, replace) {
  const price = type === "fiyat";
  const warning = validatePeriods(rows, price);
  if (warning || !selected(rows).length)
    throw new Error(warning || "En az bir dönem seç.");
  const payload = periodPayload(rows, price, source);
  if (price) payload.mevcutFiyatlariDegistir = replace;
  const { plan, onizlemeToken } = await previewPeriods(id, type, payload);
  if (!onizlemeToken) throw new Error("Önizleme anahtarı alınamadı.");
  checkPlan(plan, id, price, payload);
  // Çakışan blokeler sunucuda ayrıca kaydedilebildiği için bu plan doğrudan uygulanmaz.
  const conflicts = price
    ? []
    : plan.donemler.filter((row) => row.cakisma && !row.zatenAktarilmis);
  const skipped = price
    ? plan.atlanan
    : plan.donemler.filter((row) => row.zatenAktarilmis);
  const added = price
    ? plan.yeni
    : plan.donemler.filter((row) => !row.cakisma && !row.zatenAktarilmis);
  return {
    added,
    conflicts,
    skipped,
    removed: price ? plan.silinecekIds.length : 0,
    existing: price ? plan.mevcut : [],
    request: { ...payload, onizlemeToken },
  };
}
