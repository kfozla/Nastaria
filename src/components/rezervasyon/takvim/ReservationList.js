import Link from "next/link";
import {
  CalendarDays,
  ArrowRight,
  Phone,
  Mail,
  Users,
  House,
} from "lucide-react";
import {
  STATUS,
  formatDate,
} from "@/components/rezervasyon/takvim/takvimUtils";

export function ReservationList({ title, items, Icon, color }) {
  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-100 p-5">
        <div className="flex items-center gap-3">
          <div
            className={`flex h-10 w-10 items-center justify-center rounded-xl ${color}`}
          >
            <Icon size={19} />
          </div>
          <div>
            <h3 className="font-bold text-slate-900">{title}</h3>
            <p className="mt-1 text-xs text-slate-500">
              {items.length} rezervasyon
            </p>
          </div>
        </div>
        <span className="rounded-xl bg-slate-100 px-3 py-1.5 text-sm font-bold text-slate-700">
          {items.length}
        </span>
      </div>

      {items.length === 0 ? (
        <div className="flex min-h-[140px] flex-col items-center justify-center gap-2 p-6 text-slate-400">
          <CalendarDays size={28} strokeWidth={1.5} />
          <p className="text-sm">Bu gün için kayıt bulunmuyor.</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[950px] text-left">
            <thead>
              <tr className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                <th className="px-5 py-4">Müşteri</th>
                <th className="px-5 py-4">İletişim</th>
                <th className="px-5 py-4">Villa</th>
                <th className="px-5 py-4">Tarihler</th>
                <th className="px-5 py-4">Kişi</th>
                <th className="px-5 py-4">Durum</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.map((r) => {
                const durum = STATUS[Number(r.durum)] ?? STATUS[0];
                return (
                  <tr key={r.id} className="transition hover:bg-slate-50/70">
                    <td className="px-5 py-4">
                      <p className="text-sm font-bold text-slate-900">
                        {r.musteriAd} {r.musteriSoyad}
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        Rezervasyon #{r.id}
                      </p>
                    </td>
                    <td className="px-5 py-4">
                      <div className="space-y-2">
                        {r.telefon ? (
                          <a
                            href={`tel:${r.telefon.replace(/[^+\d]/g, "")}`}
                            className="flex items-center gap-2 text-sm text-slate-700 hover:text-blue-600"
                          >
                            <Phone size={14} className="text-slate-400" />
                            {r.telefon}
                          </a>
                        ) : (
                          <span className="text-sm text-slate-400">
                            Telefon belirtilmemiş
                          </span>
                        )}
                        {r.email ? (
                          <a
                            href={`mailto:${r.email}`}
                            className="flex items-center gap-2 text-xs text-slate-500 hover:text-blue-600"
                          >
                            <Mail size={14} />
                            {r.email}
                          </a>
                        ) : (
                          <span className="block text-xs text-slate-400">
                            E-posta yok
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <Link
                        href={`/emlaklar/${r.emlakId}/takvim`}
                        className="group inline-flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-700"
                      >
                        <House size={16} />
                        <span className="max-w-[180px] truncate group-hover:underline">
                          {r.emlakAdi || `Villa #${r.emlakId}`}
                        </span>
                        <ArrowRight
                          size={14}
                          className="transition group-hover:translate-x-0.5"
                        />
                      </Link>
                    </td>
                    <td className="px-5 py-4">
                      <div className="space-y-1.5 text-xs">
                        <p className="text-slate-700">
                          <span className="font-semibold text-blue-600">
                            Giriş:{" "}
                          </span>
                          {formatDate(r.girisTarihi)}
                        </p>
                        <p className="text-slate-700">
                          <span className="font-semibold text-amber-600">
                            Çıkış:{" "}
                          </span>
                          {formatDate(r.cikisTarihi)}
                        </p>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <span className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-700">
                        <Users size={15} className="text-slate-400" />
                        {r.kisiSayisi}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-semibold ${durum.color}`}
                      >
                        {durum.label}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
