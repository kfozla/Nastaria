"use client";

import PageBanner from "@/components/common/PageBanner";
import { Pencil as BannerIcon, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import EmlakForm from "@/components/emlak/form/emlakForm";

export default function EmlakDuzenlePage() {
  const { id } = useParams();

  return (
    <div className="space-y-6">
      <nav className="flex items-center gap-2 text-sm text-slate-500">
        <Link href="/emlaklar" className="hover:text-blue-600">
          Emlaklar
        </Link>
        <ChevronRight size={15} />
        <span className="font-medium text-slate-800">Emlak Düzenle</span>
      </nav>

      <PageBanner
        icon={BannerIcon}
        title="Emlak Düzenle"
        eyebrow="Portföy yönetimi"
        scene="villa"
        description="Emlak bilgilerini ve özelliklerini güncelleyin."
      />

      <EmlakForm key={String(id)} emlakId={id} />
    </div>
  );
}
