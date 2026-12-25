export const stages = {
  Taslak: "Taslak",
  Onizlendi: "Önizlendi",
  HataliTaslak: "Hatalı taslak",
  Gonderiliyor: "Gönderiliyor",
  Isleniyor: "İşleniyor",
  SonucBelirsiz: "Sonuç belirsiz",
  NesKontrol: "Kontrol gerekli",
  Iletildi: "İletildi",
  Imzalandi: "İmzalandı",
  Raporlandi: "Raporlandı",
  Reddedildi: "Reddedildi",
  IptalBekliyor: "İptal bekliyor",
  IptalEdildi: "İptal edildi",
  Vazgecildi: "Vazgeçildi",
};
export const editable = (stage) =>
  ["Taslak", "Onizlendi", "HataliTaslak"].includes(stage);
export const delivered = (stage) =>
  ["Iletildi", "Imzalandi", "Raporlandi"].includes(stage);
export const pending = (stage) =>
  [
    "Gonderiliyor",
    "Isleniyor",
    "SonucBelirsiz",
    "IptalBekliyor",
    "Imzalandi",
  ].includes(stage);
export const docType = (value) => (value === "e-Arsiv" ? "e-Arşiv" : value);
export const date = (value) =>
  value ? value.slice(0, 10).split("-").reverse().join(".") : "—";
export const today = () =>
  new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Istanbul" }).format(
    new Date(),
  );
export const money = (n, currency = "TRY") =>
  n == null
    ? "—"
    : new Intl.NumberFormat("tr-TR", {
        style: "currency",
        currency: /^[A-Z]{3}$/.test(currency) ? currency : "TRY",
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(n);
export function breakdown(total, rate) {
  const gross = Math.round(Number(total) * 100);
  if (
    !Number.isSafeInteger(gross) ||
    gross <= 0 ||
    gross > 99999999999 ||
    ![10, 20].includes(rate)
  )
    return null;
  const net = Math.round((gross * 100) / (100 + rate));
  return { brut: gross / 100, matrah: net / 100, kdv: (gross - net) / 100 };
}
export const answer = (row) =>
  row?.documentAnswer ?? row?.outgoingAnswer?.documentAnswer;
export const supplier = (p) =>
  p?.partyName ||
  [p?.firstName, p?.familyName].filter(Boolean).join(" ") ||
  p?.partyIdentification ||
  "—";
export const answers = {
  None: "Yanıt yok",
  Waiting: "Yanıt bekliyor",
  Accepted: "Kabul edildi",
  Rejected: "Reddedildi",
};
export const envName = (cfg) => (cfg.ortam === "Test" ? "Test" : "Canlı");
