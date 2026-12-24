"use client";

import { scheduleRequest } from "@/utils/scheduleRequest";
import { todayParts, normalizePaged } from "@/components/firsatlar/firsatUtils";
import { FirsatFiltreleri } from "@/components/firsatlar/FirsatFiltreleri";
import { FirsatListesi } from "@/components/firsatlar/FirsatListesi";
import { IndirimSilmeOnayi } from "@/components/firsatlar/IndirimSilmeOnayi";
import PageBanner, { RefreshAction } from "@/components/common/PageBanner";
import {
  BadgePercent as BannerIcon,
  ChevronLeft,
  ChevronRight,
  CalendarRange,
  AlertCircle,
  Tags,
} from "lucide-react";
import { Notice } from "@/components/common/Controls";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  getFirsatIndirimleri,
  getKisaKonaklamaFirsatlari,
  removeFirsatIndirim,
  firsatApiError,
} from "@/app/services/firsatlar.service";

export default function FirsatlarPage() {
  const [tab, setTab] = useState("gaps");
  const [period, setPeriod] = useState({ mode: "all", ...todayParts() });
  const [page, setPage] = useState(1);
  const [pageSize] = useState(20);
  const [emlakIdInput, setEmlakIdInput] = useState("");
  const [emlakId, setEmlakId] = useState("");
  const [villaAdiInput, setVillaAdiInput] = useState("");
  const [villaAdi, setVillaAdi] = useState("");
  const [nights, setNights] = useState([2, 3, 4]);
  const [result, setResult] = useState({
    items: [],
    totalCount: 0,
    page: 1,
    pageSize: 20,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const filters = useMemo(() => {
    const obj = { page, pageSize };
    if (period.mode === "month") {
      obj.yil = period.year;
      obj.ay = period.month;
    }
    if (tab === "discounts") {
      if (emlakId) obj.emlakId = Number(emlakId);
    } else {
      if (villaAdi) obj.villaAdi = villaAdi;
      obj.geceSayilari = nights;
    }
    return obj;
  }, [page, pageSize, period, tab, emlakId, villaAdi, nights]);

  const load = useCallback(() => setRefreshKey((v) => v + 1), []);

  useEffect(
    () =>
      scheduleRequest(() => {
        let active = true;
        setLoading(true);
        setError("");
        const get =
          tab === "discounts"
            ? getFirsatIndirimleri
            : getKisaKonaklamaFirsatlari;
        get(filters)
          .then((data) => {
            if (active) setResult(normalizePaged(data));
          })
          .catch((err) => {
            if (!active) return;
            setResult({ items: [], totalCount: 0, page, pageSize });
            setError(firsatApiError(err));
          })
          .finally(() => {
            if (active) setLoading(false);
          });
        return () => {
          active = false;
        };
      }),
    [filters, refreshKey, tab, page, pageSize],
  );

  const totalPages = Math.max(1, Math.ceil(result.totalCount / pageSize));
  const gapCount = useMemo(
    () =>
      result.items.reduce(
        (count, villa) =>
          count + (villa.bosluklar ?? villa.Bosluklar ?? []).length,
        0,
      ),
    [result.items],
  );
  const headerCount =
    tab === "discounts"
      ? `${result.totalCount} indirim kaydı`
      : `${result.totalCount} villa, bu sayfada ${gapCount} boşluk`;
  const changeTab = (next) => {
    setTab(next);
    setPage(1);
    setError("");
    setNotice("");
  };
  const changePeriodMode = (mode) => {
    setPeriod((p) => ({ ...p, mode }));
    setPage(1);
  };
  const moveMonth = (difference) => {
    const d = new Date(period.year, period.month - 1 + difference, 1);
    setPeriod({
      mode: "month",
      year: d.getFullYear(),
      month: d.getMonth() + 1,
    });
    setPage(1);
  };
  const updateNight = (value) => {
    setNights((current) => {
      const updated = current.includes(value)
        ? current.filter((n) => n !== value)
        : [...current, value].sort();
      return updated.length ? updated : current;
    });
    setPage(1);
  };
  async function handleDelete() {
    if (!toDelete || deleting) return;
    setDeleting(true);
    setDeleteError("");
    try {
      await removeFirsatIndirim(toDelete.id);
      setToDelete(null);
      setNotice(
        "İndirim kaldırıldı. Takvimdeki gecelik fiyatlar normal fiyatına döndü.",
      );
      setPage((p) => (result.items.length === 1 && p > 1 ? p - 1 : p));
      load();
    } catch (err) {
      setDeleteError(firsatApiError(err));
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      <PageBanner
        icon={BannerIcon}
        title="Fırsat Yönetimi"
        eyebrow="Rezervasyon işlemleri"
        scene="calendar"
        description="Kısa konaklama boşluklarını ve indirimleri inceleyin."
      >
        <RefreshAction
          onClick={load}
          loading={loading}
          disabled={deleting}
          showLabel
          label="Yenile"
        />
      </PageBanner>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => changeTab("gaps")}
          className={`flex items-center justify-between rounded-2xl border p-5 text-left transition ${tab === "gaps" ? "border-blue-300 bg-blue-50 shadow-sm" : "border-slate-200 bg-white hover:border-blue-200"}`}
        >
          <span className="flex items-center gap-3">
            <span className="rounded-xl bg-white p-2.5 text-blue-600">
              <CalendarRange size={22} />
            </span>
            <span>
              <span className="block text-sm font-bold text-slate-900">
                Kısa Konaklama
              </span>
              <span className="mt-0.5 block text-xs text-slate-500">
                2–4 gecelik boşluklar
              </span>
            </span>
          </span>
          <ChevronRight size={18} className="text-slate-400" />
        </button>
        <button
          type="button"
          onClick={() => changeTab("discounts")}
          className={`flex items-center justify-between rounded-2xl border p-5 text-left transition ${tab === "discounts" ? "border-blue-300 bg-blue-50 shadow-sm" : "border-slate-200 bg-white hover:border-blue-200"}`}
        >
          <span className="flex items-center gap-3">
            <span className="rounded-xl bg-white p-2.5 text-emerald-600">
              <Tags size={22} />
            </span>
            <span>
              <span className="block text-sm font-bold text-slate-900">
                Aktif İndirimler
              </span>
              <span className="mt-0.5 block text-xs text-slate-500">
                Bugün ve gelecekteki kampanyalar
              </span>
            </span>
          </span>
          <ChevronRight size={18} className="text-slate-400" />
        </button>
      </div>

      <FirsatFiltreleri
        changePeriodMode={changePeriodMode}
        period={period}
        moveMonth={moveMonth}
        setPeriod={setPeriod}
        setPage={setPage}
        tab={tab}
        setEmlakId={setEmlakId}
        emlakIdInput={emlakIdInput}
        setEmlakIdInput={setEmlakIdInput}
        setVillaAdi={setVillaAdi}
        villaAdiInput={villaAdiInput}
        setVillaAdiInput={setVillaAdiInput}
        villaAdi={villaAdi}
        nights={nights}
        updateNight={updateNight}
      />

      <Notice message={notice} onClose={() => setNotice("")} />
      {error && (
        <div
          role="alert"
          className="flex items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          <span className="flex items-start gap-2">
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
            {error}
          </span>
          <button
            type="button"
            onClick={load}
            className="shrink-0 font-bold underline"
          >
            Tekrar dene
          </button>
        </div>
      )}

      <FirsatListesi
        tab={tab}
        loading={loading}
        headerCount={headerCount}
        error={error}
        result={result}
        setDeleteError={setDeleteError}
        setToDelete={setToDelete}
      />

      {!loading && !error && result.totalCount > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">
            Sayfa {page} / {totalPages} · Toplam {result.totalCount}{" "}
            {tab === "gaps" ? "villa" : "indirim"}
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((n) => n - 1)}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold disabled:opacity-40"
            >
              <ChevronLeft size={16} /> Önceki
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((n) => n + 1)}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold disabled:opacity-40"
            >
              Sonraki <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}

      {toDelete && (
        <IndirimSilmeOnayi
          deleting={deleting}
          setToDelete={setToDelete}
          toDelete={toDelete}
          deleteError={deleteError}
          handleDelete={handleDelete}
        />
      )}
    </div>
  );
}
