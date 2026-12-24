"use client";

import PageBanner from "@/components/common/PageBanner";
import { CalendarPlus as BannerIcon, ChevronRight } from "lucide-react";
import Link from "next/link";
import RezervasyonForm from "@/components/rezervasyon/rezervasyonForm";

export default function YeniRezervasyonPage() {
  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <nav className="flex flex-wrap items-center gap-2 text-sm text-slate-500">
        <Link href="/rezervasyonlar" className="transition hover:text-blue-600">
          Rezervasyonlar
        </Link>

        <ChevronRight size={15} />

        <span className="font-semibold text-slate-800">Yeni Rezervasyon</span>
      </nav>

      {/* Header */}
      <PageBanner
        icon={BannerIcon}
        title="Yeni Rezervasyon"
        eyebrow="Rezervasyon işlemleri"
        scene="calendar"
        description="Konaklama ve müşteri bilgilerini girerek rezervasyon oluşturun."
      />

      <RezervasyonForm />
    </div>
  );
}
