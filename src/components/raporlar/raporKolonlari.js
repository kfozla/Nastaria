import { dateTR } from "@/components/raporlar/reportUtils";

export const colsVilla = [
  { key: "emlakAdi", label: "Villa" },
  { key: "bolgeAdi", label: "Bölge" },
  { key: "rezervasyonSayisi", label: "Rez.", type: "number", align: "right" },
  { key: "satilanGece", label: "Gece", type: "number", align: "right" },
  {
    key: "kiralamaHacmi",
    label: "Kiralama Hacmi",
    type: "money",
    align: "right",
  },
  { key: "komisyon", label: "Komisyon", type: "money", align: "right" },
  {
    key: "dogrudanGider",
    label: "Doğrudan Gider",
    type: "money",
    align: "right",
  },
  {
    key: "dogrudanKatki",
    label: "Doğrudan Katkı",
    type: "money",
    align: "right",
  },
  { key: "adr", label: "ADR", type: "money", align: "right" },
];

export const colsGider = [
  { key: "tarih", label: "Tarih", type: "date" },
  { key: "tur", label: "Tür" },
  { key: "kategori", label: "Kategori" },
  { key: "ad", label: "Açıklama" },
  { key: "emlakId", label: "Villa ID" },
  { key: "tutar", label: "Tutar", type: "money", align: "right" },
];

export const colsRez = [
  { key: "rezervasyonId", label: "Rez. ID" },
  { key: "emlakAdi", label: "Villa" },
  { key: "durum", label: "Durum" },
  { key: "girisTarihi", label: "Giriş", type: "date" },
  { key: "cikisTarihi", label: "Çıkış", type: "date" },
  { key: "olusturulmaTarihiUtc", label: "Oluşturma", type: "date" },
  { key: "donemIciGece", label: "Gece", type: "number", align: "right" },
  {
    key: "donemIciKonaklama",
    label: "Kiralama",
    type: "money",
    align: "right",
  },
  { key: "donemIciKomisyon", label: "Komisyon", type: "money", align: "right" },
  { key: "donemIciIndirim", label: "İndirim", type: "money", align: "right" },
];

export function dateTRExclusive(date) {
  if (!date) return "—";
  const [y, m, d] = date.split("-").map(Number);
  return dateTR(new Date(Date.UTC(y, m - 1, d - 1)).toISOString().slice(0, 10));
}
