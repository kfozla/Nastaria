import { UserRound, Phone, Mail } from "lucide-react";
import { SectionTitle } from "@/components/rezervasyon/detay/OrtakAlanlar";

export function MusteriOzeti({ musteriAdSoyad, telefon, email }) {
  return (
    <section>
      <SectionTitle icon={UserRound}>Müşteri Bilgileri</SectionTitle>

      <div className="rounded-2xl border border-slate-200 p-5">
        {/* Müşteri profil alanı */}

        <div className="mb-5 flex items-center gap-3 border-b border-slate-100 pb-5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-600">
            <UserRound size={23} />
          </div>

          <div className="min-w-0">
            <p className="text-base font-bold text-slate-900">
              {musteriAdSoyad}
            </p>

            <p className="mt-1 text-xs text-slate-500">Rezervasyon Müşterisi</p>
          </div>
        </div>

        <div className="space-y-3">
          {/* Telefon */}

          <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white text-slate-500">
              <Phone size={18} />
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-xs text-slate-500">Telefon Numarası</p>

              {telefon ? (
                <a
                  href={`tel:${telefon}`}
                  className="mt-1 block break-all text-sm font-semibold text-blue-600 hover:underline"
                >
                  {telefon}
                </a>
              ) : (
                <p className="mt-1 text-sm font-semibold text-slate-700">
                  Belirtilmemiş
                </p>
              )}
            </div>
          </div>

          {/* E-posta */}

          <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white text-slate-500">
              <Mail size={18} />
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-xs text-slate-500">E-posta Adresi</p>

              {email ? (
                <a
                  href={`mailto:${email}`}
                  className="mt-1 block break-all text-sm font-semibold text-blue-600 hover:underline"
                >
                  {email}
                </a>
              ) : (
                <p className="mt-1 text-sm font-semibold text-slate-700">
                  Belirtilmemiş
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
