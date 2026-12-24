"use client";

import PageBanner, { BannerAction } from "@/components/common/PageBanner";
import Link from "next/link";
import {
  ArrowLeft,
  Pencil,
  House,
  Users,
  BedDouble,
  Bath,
  MapPin,
  ChevronRight,
  CalendarDays,
} from "lucide-react";
import {
  getEmlakAdi,
  getEmlakTipiAdi,
  getYatakOdasi,
  getBanyoSayisi,
  formatValue,
} from "@/utils/emlakDetail";

export default function EmlakDetailHeader({ emlak, bolgeAdi }) {
  const stats = [
    {
      label: "Kapasite",
      value: formatValue(emlak.kapasite, " Kişi"),
      icon: Users,
    },
    {
      label: "Yatak Odası",
      value: formatValue(getYatakOdasi(emlak)),
      icon: BedDouble,
    },
    {
      label: "Banyo",
      value: formatValue(getBanyoSayisi(emlak)),
      icon: Bath,
    },
    {
      label: "Havuz",
      value: Array.isArray(emlak.havuzBilgileri)
        ? String(emlak.havuzBilgileri.length)
        : "Belirtilmemiş",
      icon: House,
    },
  ];

  return (
    <div className="space-y-6">
      <nav className="flex items-center gap-2 text-sm text-slate-500">
        <Link href="/emlaklar" className="transition hover:text-blue-600">
          Emlaklar
        </Link>

        <ChevronRight size={15} />

        <span className="truncate font-medium text-slate-800">
          {getEmlakAdi(emlak)}
        </span>
      </nav>

      <PageBanner
        icon={House}
        title={getEmlakAdi(emlak)}
        eyebrow={getEmlakTipiAdi(emlak.emlakTipi) + " · #" + emlak.id}
        description={
          <span className="inline-flex items-center gap-1">
            <MapPin size={16} />
            {bolgeAdi || "Bölge belirtilmemiş"}
          </span>
        }
      >
        <BannerAction href="/emlaklar" icon={ArrowLeft} secondary>
          Listeye Dön
        </BannerAction>
        <BannerAction href={`/emlaklar/${emlak.id}/duzenle`} icon={Pencil}>
          Düzenle
        </BannerAction>
        <BannerAction href={`/emlaklar/${emlak.id}/takvim`} icon={CalendarDays}>
          Takvim
        </BannerAction>
      </PageBanner>

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-50 text-blue-600">
                <Icon size={20} />
              </div>

              <div className="min-w-0">
                <p className="truncate text-xs text-slate-500">{stat.label}</p>

                <p className="mt-1 text-base font-bold text-slate-900">
                  {stat.value}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
