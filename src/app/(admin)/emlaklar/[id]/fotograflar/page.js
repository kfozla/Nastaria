"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { ChevronRight, House, Images } from "lucide-react";
import EmlakFotografGalerisi from "@/components/emlak/emlakFotografGalerisi";
import { getEmlakById } from "@/app/services/emlak.service";

export default function EmlakFotograflarPage({ params }) {
  const { id } = use(params);
  const emlakId = Number(id);

  if (!Number.isSafeInteger(emlakId) || emlakId <= 0) {
    return (
      <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
        Geçersiz emlak ID.
      </p>
    );
  }

  return <FotografYonetimi key={emlakId} emlakId={emlakId} />;
}

function FotografYonetimi({ emlakId }) {
  const [name, setName] = useState(null);
  const path = "/emlaklar/" + emlakId;
  const title = name || "Emlak #" + emlakId;

  useEffect(() => {
    let active = true;
    getEmlakById(emlakId)
      .then((data) => {
        if (active) setName(data.emlakAdi || data.emlakAdı || "");
      })
      .catch(() => {
        if (active) setName("");
      });
    return () => {
      active = false;
    };
  }, [emlakId]);

  return (
    <div className="mx-auto w-full max-w-6xl space-y-5 pb-6">
      <nav
        aria-label="Sayfa yolu"
        className="flex items-center gap-2 text-xs text-slate-500 sm:text-sm"
      >
        <Link href="/emlaklar" className="hover:text-blue-700">
          Emlaklar
        </Link>
        <ChevronRight size={15} className="shrink-0" />
        <Link href={path} className="truncate hover:text-blue-700">
          {title}
        </Link>
        <ChevronRight size={15} className="shrink-0" />
        <span aria-current="page" className="font-medium text-slate-700">
          Fotoğraflar
        </span>
      </nav>

      <header className="relative isolate overflow-hidden rounded-2xl page-banner p-5 text-white sm:p-7">
        <svg
          aria-hidden="true"
          viewBox="0 0 300 150"
          fill="none"
          className="absolute inset-y-0 right-0 -z-10 hidden h-full text-teal-100/65 md:block"
        >
          <circle cx="205" cy="52" r="29" fill="#f4d89f" />
          <path
            d="M0 135 91 61l52 39 38-27 42 27 55-34 34 10v80H0Z"
            fill="#76d5cc"
            opacity=".2"
          />
          <g stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round">
            <path d="m23 136 68-52 73 52m-26-19 43-31 65 50M16 136h265M54 144h138m18 0h39" />
            <rect x="69" y="31" width="190" height="94" rx="8" />
            <path d="M107 50q8-1 12 6 4-7 12-6m4-8q6 0 8 4 3-4 9-4" />
          </g>
        </svg>
        <p className="flex items-center gap-2 text-sm font-medium text-teal-200 md:max-w-[60%]">
          <Images size={17} className="shrink-0" />
          <span className="truncate">
            {name === null ? "Emlak yükleniyor…" : title}
          </span>
        </p>
        <h1 className="my-2 text-2xl font-bold tracking-tight">
          Fotoğraf yönetimi
        </h1>
        <div className="flex flex-wrap gap-4 text-xs font-medium text-slate-100 sm:text-sm">
          <Link
            href={path}
            className="flex items-center gap-1.5 hover:underline"
          >
            <House size={14} /> Emlak detayı
          </Link>
          <a
            href="#villa-galeri"
            className="flex items-center gap-1 hover:underline"
          >
            Galeriye git <ChevronRight size={14} />
          </a>
        </div>
      </header>
      <EmlakFotografGalerisi emlakId={emlakId} driveEnabled />
    </div>
  );
}
