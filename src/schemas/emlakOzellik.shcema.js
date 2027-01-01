import { z } from "zod";
export const emlakOzellikSchema = z.object({
  ozellikAdi: z
    .string()
    .trim()
    .min(2, "Özellik adı en az 2 karakter olmalıdır.")
    .max(100, "Özellik adı en fazla 100 karakter olabilir."),

  kategori: z
    .number({ error: "Kategori seçiniz." })
    .int("Geçerli bir kategori seçiniz.")
    .min(0, "Grup seçiniz."),
});
