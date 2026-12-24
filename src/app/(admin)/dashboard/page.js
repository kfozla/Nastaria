"use client";

import PageBanner, { BannerAction } from "@/components/common/PageBanner";
import {
  LayoutDashboard as BannerIcon,
  House,
  CalendarCheck2,
  Clock3,
  Wallet,
  ArrowRight,
} from "lucide-react";
import Link from "next/link";
import StatCard from "@/components/dashboard/statCard";
import ReservationChart from "@/components/dashboard/reservationChart";
import RecentReservations from "@/components/dashboard/recentReservations";
import QuickActions from "@/components/dashboard/quickActions";
import { useState, useEffect } from "react";
import { getDashboardSummary } from "@/app/services/dashboard.service";

const currencyFormatter = new Intl.NumberFormat("tr-TR", {
  style: "currency",
  currency: "TRY",
  maximumFractionDigits: 0,
});

export default function DashboardPage() {
  const [loadError, setLoadError] = useState(false);
  const [stats, setStats] = useState({
    toplamEmlak: 0,
    aktifRezervasyon: 0,
    bekleyenRezervasyon: 0,
    buAyRezervasyonTutari: 0,
  });

  useEffect(() => {
    // API'den istatistikleri al
    async function fetchStats() {
      try {
        const data = await getDashboardSummary();
        setStats(data);
      } catch {
        setLoadError(true);
      }
    }

    fetchStats();
  }, []);
  return (
    <div className="space-y-7">
      {/* Page introduction */}
      <PageBanner
        icon={BannerIcon}
        title="Genel Bakış"
        eyebrow="Yönetim paneli"
        scene="villa"
        description="Villalar, rezervasyonlar ve bu ayın özeti."
      >
        <BannerAction href="/emlaklar/yeni">Yeni Emlak Ekle</BannerAction>
      </PageBanner>

      {loadError && (
        <p
          role="alert"
          className="rounded-xl bg-amber-50 p-4 text-sm text-amber-900"
        >
          Özet yüklenemedi. Lütfen sayfayı yenileyin.
        </p>
      )}
      {!loadError && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Toplam Villa"
            value={stats.toplamEmlak}
            description="Sistemde kayıtlı toplam emlak"
            icon={House}
            color="blue"
            href="/emlaklar"
          />

          <StatCard
            title="Aktif Rezervasyon"
            value={stats.aktifRezervasyon}
            description="Onaylanmış rezervasyonlar"
            icon={CalendarCheck2}
            color="green"
            href="/rezervasyonlar"
          />

          <StatCard
            title="Bekleyen Rezervasyon"
            value={stats.bekleyenRezervasyon}
            description="İncelenmesi gereken talepler"
            icon={Clock3}
            color="amber"
            href="/rezervasyonlar"
          />

          <StatCard
            title="Bu Ay Rezervasyon Tutarı"
            value={currencyFormatter.format(stats.buAyRezervasyonTutari)}
            description="Rezervasyon toplamı, tahsilat değil"
            icon={Wallet}
            color="violet"
          />
        </div>
      )}
      {/* Analytics and Actions */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="min-w-0 xl:col-span-2">
          <ReservationChart />
        </div>

        <div className="min-w-0">
          <QuickActions />
        </div>
      </div>

      {/* Recent Reservations */}
      <RecentReservations />

      {/* Bottom CTA */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-blue-100 bg-blue-50/60 px-5 py-5 sm:px-6">
        <div>
          <h3 className="text-sm font-bold text-slate-900">
            Rezervasyon takvimini kontrol edin
          </h3>

          <p className="mt-1 text-xs leading-5 text-slate-500">
            Dolu, müsait ve bloke tarihleri takvimden görüntüleyin.
          </p>
        </div>

        <Link
          href="/rezervasyonlar/takvim"
          className="inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-blue-600 shadow-sm ring-1 ring-blue-100 transition hover:bg-blue-50"
        >
          Takvime Git
          <ArrowRight size={16} />
        </Link>
      </div>
    </div>
  );
}
