import Link from "next/link";
import {
  CalendarDays,
  ChevronRight,
  HousePlus,
  House,
  RefreshCw,
  List,
  Sparkles,
} from "lucide-react";
import Landscape from "@/components/common/Landscape";

export default function PageHeading({ id, name, refresh, loading, disabled }) {
  const calendar = Boolean(id);
  const detail = "/emlaklar/" + id;
  const title = calendar ? "Takvim ve fiyat yönetimi" : "Yeni emlak ekle";
  const Icon = calendar ? CalendarDays : HousePlus;
  const action =
    "inline-flex items-center gap-1.5 text-sm font-medium text-slate-100 hover:underline";
  return (
    <>
      <nav
        aria-label="Sayfa yolu"
        className="flex items-center gap-2 text-xs text-slate-500 sm:text-sm"
      >
        <Link href="/emlaklar" className="hover:text-blue-700">
          Emlaklar
        </Link>
        <ChevronRight size={14} className="shrink-0" />
        {calendar && (
          <>
            <Link href={detail} className="truncate hover:text-blue-700">
              {name}
            </Link>
            <ChevronRight size={14} className="shrink-0" />
          </>
        )}
        <span
          aria-current="page"
          className="shrink-0 font-semibold text-slate-700"
        >
          {calendar ? "Takvim ve fiyatlar" : "Yeni emlak"}
        </span>
      </nav>
      <header className="relative isolate overflow-hidden rounded-2xl page-banner p-5 text-white sm:p-7">
        <Landscape scene={calendar ? "calendar" : "villa"} />
        <div className="relative md:max-w-[60%]">
          <p className="flex items-center gap-2 text-sm font-medium text-teal-200">
            <Icon size={17} className="shrink-0" />
            <span className="truncate">
              {calendar ? name : "Portföy yönetimi"}
            </span>
          </p>
          <h1 className="my-2 text-2xl font-bold tracking-tight">{title}</h1>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            {calendar ? (
              <>
                <Link href={detail} className={action}>
                  <House size={15} /> Emlak detayı
                </Link>
                <Link href="/emlaklar" className={action}>
                  <List size={15} /> Emlak listesi
                </Link>
                <button
                  type="button"
                  className={action + " disabled:opacity-60"}
                  onClick={refresh}
                  disabled={disabled}
                  aria-label="Verileri yenile"
                >
                  <RefreshCw
                    size={15}
                    className={loading ? "animate-spin" : ""}
                  />{" "}
                  Yenile
                </button>
              </>
            ) : (
              <Link href="/emlaklar/otomasyon" className={action}>
                <Sparkles size={15} /> Fiyat, takvim ve fotoğraflarla birlikte
                ekle <ChevronRight size={14} />
              </Link>
            )}
          </div>
        </div>
      </header>
    </>
  );
}
