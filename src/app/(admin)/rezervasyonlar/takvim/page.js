"use client";

import {
  getToday,
  dateOnly,
  formatDate,
  getMonthDays,
} from "@/components/rezervasyon/takvim/takvimUtils";
import { ReservationList } from "@/components/rezervasyon/takvim/ReservationList";
import { AylikTakvim } from "@/components/rezervasyon/takvim/AylikTakvim";
import PageBanner, {
  RefreshAction,
  BannerAction,
} from "@/components/common/PageBanner";
import {
  CalendarDays as BannerIcon,
  Clock3,
  LogIn,
  LogOut,
  AlertCircle,
  ArrowRight,
  Loader2,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import VillaSearch from "@/components/rezervasyon/villaSearch";
import { getRezervasyonTakvim } from "@/app/services/rezervasyon.service";

function StatCard({ title, value, Icon, color }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <div
        className={`mb-3 flex h-11 w-11 items-center justify-center rounded-xl ${color}`}
      >
        <Icon size={21} />
      </div>
      <p className="text-xs font-medium text-slate-500">{title}</p>
      <p className="mt-2 text-3xl font-bold text-slate-900">{value}</p>
    </div>
  );
}

export default function RezervasyonTakvimPage() {
  const [today] = useState(getToday);
  const [initialYear, initialMonth] = today.split("-").map(Number);
  const [year, setYear] = useState(initialYear);
  const [month, setMonth] = useState(initialMonth);
  const [selectedDay, setSelectedDay] = useState(today);
  const [reservations, setReservations] = useState([]);
  const [villaFilter, setVillaFilter] = useState("");
  const [showPending, setShowPending] = useState(false);
  const [todayEntries, setTodayEntries] = useState(0);
  const [todayExits, setTodayExits] = useState(0);
  const [pendingCount, setPendingCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const refresh = useCallback(() => setReloadKey((key) => key + 1), []);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function loadMonth() {
      setLoading(true);
      setError("");
      try {
        const data = await getRezervasyonTakvim(
          {
            year,
            month,
            today,
            showPending,
            ...(villaFilter ? { emlakId: Number(villaFilter) } : {}),
          },
          controller.signal,
        );
        if (!active) return;
        setReservations(
          Array.isArray(data?.reservations) ? data.reservations : [],
        );
        setTodayEntries(Number(data?.todayEntries ?? 0));
        setTodayExits(Number(data?.todayExits ?? 0));
        setPendingCount(Number(data?.pendingCount ?? 0));
      } catch (err) {
        if (
          !active ||
          controller.signal.aborted ||
          err?.code === "ERR_CANCELED"
        )
          return;
        setReservations([]);
        setError(
          err?.response?.data?.message ||
            err?.message ||
            "Takvim bilgileri yüklenemedi.",
        );
      } finally {
        if (active) setLoading(false);
      }
    }

    loadMonth();
    return () => {
      active = false;
      controller.abort();
    };
  }, [year, month, today, villaFilter, showPending, reloadKey]);

  const calendarCounts = useMemo(() => {
    const counts = {};
    for (const r of reservations) {
      const giris = dateOnly(r.girisTarihi);
      const cikis = dateOnly(r.cikisTarihi);
      if (giris) {
        if (!counts[giris]) counts[giris] = { entries: 0, exits: 0 };
        counts[giris].entries += 1;
      }
      if (cikis) {
        if (!counts[cikis]) counts[cikis] = { entries: 0, exits: 0 };
        counts[cikis].exits += 1;
      }
    }
    return counts;
  }, [reservations]);

  const selectedEntries = useMemo(
    () => reservations.filter((r) => dateOnly(r.girisTarihi) === selectedDay),
    [reservations, selectedDay],
  );
  const selectedExits = useMemo(
    () => reservations.filter((r) => dateOnly(r.cikisTarihi) === selectedDay),
    [reservations, selectedDay],
  );
  const days = useMemo(() => getMonthDays(year, month), [year, month]);

  function changeMonth(offset) {
    const next = new Date(Date.UTC(year, month - 1 + offset, 1));
    const nextYear = next.getUTCFullYear();
    const nextMonth = next.getUTCMonth() + 1;
    setYear(nextYear);
    setMonth(nextMonth);
    setSelectedDay(`${nextYear}-${String(nextMonth).padStart(2, "0")}-01`);
  }

  function goToday() {
    setYear(initialYear);
    setMonth(initialMonth);
    setSelectedDay(today);
  }

  return (
    <div className="space-y-6 pb-10">
      <PageBanner
        icon={BannerIcon}
        title="Rezervasyon Takvimi"
        eyebrow="Rezervasyon işlemleri"
        scene="calendar"
        description="Misafir giriş ve çıkışlarını takip edin."
      >
        <BannerAction href="/rezervasyonlar" icon={ArrowRight} secondary>
          Rezervasyonlar
        </BannerAction>
        <RefreshAction
          onClick={refresh}
          loading={loading}
          showLabel
          label="Yenile"
        />
      </PageBanner>

      {error && (
        <div
          role="alert"
          className="flex gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          title="Bugünkü Girişler"
          value={loading ? "—" : todayEntries}
          Icon={LogIn}
          color="bg-blue-50 text-blue-600"
        />
        <StatCard
          title="Bugünkü Çıkışlar"
          value={loading ? "—" : todayExits}
          Icon={LogOut}
          color="bg-amber-50 text-amber-600"
        />
        <StatCard
          title="Bekleyen Talepler"
          value={loading ? "—" : pendingCount}
          Icon={Clock3}
          color="bg-purple-50 text-purple-600"
        />
      </div>

      <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4">
        <VillaSearch value={villaFilter} onChange={setVillaFilter} />
        <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-slate-600">
          <input
            type="checkbox"
            checked={showPending}
            onChange={(e) => setShowPending(e.target.checked)}
            className="h-4 w-4 accent-blue-600"
          />
          Bekleyen rezervasyonları da göster
        </label>
      </div>

      <AylikTakvim
        year={year}
        month={month}
        goToday={goToday}
        changeMonth={changeMonth}
        loading={loading}
        error={error}
        days={days}
        calendarCounts={calendarCounts}
        selectedDay={selectedDay}
        today={today}
        setSelectedDay={setSelectedDay}
      />

      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-blue-600">
              Günlük Rezervasyonlar
            </p>
            <h2 className="mt-1 text-xl font-bold text-slate-900">
              {formatDate(selectedDay)}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Seçilen tarihte giriş ve çıkış yapacak müşteriler.
            </p>
          </div>
          {!loading && !error && (
            <div className="flex items-center gap-2">
              <span className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-bold text-blue-700">
                {selectedEntries.length} Giriş
              </span>
              <span className="rounded-lg bg-amber-50 px-3 py-2 text-xs font-bold text-amber-700">
                {selectedExits.length} Çıkış
              </span>
            </div>
          )}
        </div>
        {loading ? (
          <div className="flex min-h-40 items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white text-sm text-slate-500">
            <Loader2 size={18} className="animate-spin text-blue-600" />
            Günlük rezervasyonlar yükleniyor...
          </div>
        ) : !error ? (
          <>
            <ReservationList
              title="Giriş Yapacaklar"
              items={selectedEntries}
              Icon={LogIn}
              color="bg-blue-50 text-blue-600"
            />
            <ReservationList
              title="Çıkış Yapacaklar"
              items={selectedExits}
              Icon={LogOut}
              color="bg-amber-50 text-amber-600"
            />
          </>
        ) : null}
      </div>
    </div>
  );
}
