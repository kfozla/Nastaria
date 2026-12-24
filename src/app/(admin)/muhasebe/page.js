"use client";

import {
  initialFilters,
  buildMonthlyData,
} from "@/components/muhasebe/muhasebeUtils";
import { MuhasebeFiltreleri } from "@/components/muhasebe/MuhasebeFiltreleri";
import { FinansOzeti } from "@/components/muhasebe/FinansOzeti";
import { AylikGrafik } from "@/components/muhasebe/AylikGrafik";
import { RezervasyonGelirleri } from "@/components/muhasebe/RezervasyonGelirleri";
import PageBanner from "@/components/common/PageBanner";
import {
  Wallet as BannerIcon,
  ChartPie,
  ReceiptText,
  Repeat2,
  AlertCircle,
} from "lucide-react";
import { SectionTabs } from "@/components/common/Controls";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import {
  KarZararPanel,
  GiderlerPanel,
  SabitGiderlerPanel,
} from "@/components/muhasebe/muhasebeFinance";
import {
  getMuhasebeOzet,
  getMuhasebeRezervasyonlar,
  getMuhasebeAylikGrafik,
} from "@/app/services/muhasebe.service";

// API yalnızca rezervasyon bulunan ayları dönebilir.
// Seçili dönemdeki boş ayları sıfır olarak tamamlıyoruz.

export default function MuhasebePage() {
  const { register, control, handleSubmit, reset } = useForm({
    defaultValues: initialFilters(),
  });
  const [activeTab, setActiveTab] = useState("overview");
  const [financeRefresh, setFinanceRefresh] = useState(0);
  const [appliedFilters, setAppliedFilters] = useState(initialFilters);
  const [ozet, setOzet] = useState(null);
  const [monthlyItems, setMonthlyItems] = useState([]);
  const [chartLoading, setChartLoading] = useState(true);
  const [ozetLoading, setOzetLoading] = useState(true);
  const [ozetError, setOzetError] = useState("");
  const [chartError, setChartError] = useState("");
  const [rezervasyonlar, setRezervasyonlar] = useState([]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Finansal özet ve grafik bağımsız yüklenir. Birinin hatası diğerini silmez.
  useEffect(() => {
    let active = true;
    const params = {
      baslangicTarihi: appliedFilters.baslangicTarihi,
      bitisTarihi: appliedFilters.bitisTarihi,
      ...(appliedFilters.emlakId != null && {
        emlakId: appliedFilters.emlakId,
      }),
    };

    const loadOverview = async () => {
      setOzetLoading(true);
      setChartLoading(true);
      setOzetError("");
      setChartError("");
      setOzet(null);
      setMonthlyItems([]);

      // allSettled: grafik 404/500 döndürse de başarılı özet korunur.
      const [ozetResult, grafikResult] = await Promise.allSettled([
        getMuhasebeOzet(params),
        getMuhasebeAylikGrafik(params),
      ]);

      if (!active) return;

      if (ozetResult.status === "fulfilled") {
        const data = ozetResult.value;
        setOzet(data?.data ?? data);
      } else {
        console.error("Muhasebe özet isteği başarısız:", ozetResult.reason);
        setOzetError(
          ozetResult.reason?.response?.data?.message ||
            `Finansal özet yüklenemedi (HTTP ${ozetResult.reason?.response?.status ?? "bağlantı hatası"}).`,
        );
      }

      if (grafikResult.status === "fulfilled") {
        const data = grafikResult.value?.data ?? grafikResult.value;
        setMonthlyItems(
          Array.isArray(data) ? data : (data?.items ?? data?.Items ?? []),
        );
      } else {
        console.error("Muhasebe grafik isteği başarısız:", grafikResult.reason);
        setChartError(
          grafikResult.reason?.response?.data?.message ||
            `Aylık grafik yüklenemedi (HTTP ${grafikResult.reason?.response?.status ?? "bağlantı hatası"}).`,
        );
      }
      setOzetLoading(false);
      setChartLoading(false);
    };

    loadOverview();
    return () => {
      active = false;
    };
  }, [appliedFilters, financeRefresh]);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setError("");
      try {
        // Backend artık listeyi onay tarihine göre filtrelemeli.
        const listeParams = {
          page,
          pageSize,
          onayBaslangicTarihi: appliedFilters.baslangicTarihi,
          onayBitisTarihi: appliedFilters.bitisTarihi,
          ...(appliedFilters.emlakId != null && {
            emlakId: appliedFilters.emlakId,
          }),
        };
        const listeData = await getMuhasebeRezervasyonlar(listeParams);
        if (!active) return;
        setRezervasyonlar(listeData.items ?? listeData.Items ?? []);
        setTotalCount(listeData.totalCount ?? listeData.TotalCount ?? 0);
      } catch (err) {
        if (!active) return;
        setRezervasyonlar([]);
        setTotalCount(0);
        setError(
          err?.response?.data?.message || "Muhasebe verileri yüklenemedi.",
        );
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [appliedFilters, page, pageSize, financeRefresh]);

  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const chartData = buildMonthlyData(
    monthlyItems,
    appliedFilters.baslangicTarihi,
    appliedFilters.bitisTarihi,
  );
  const hasChartData = chartData.some(
    (item) =>
      item.rezervasyonHacmi ||
      item.onOdeme ||
      item.komisyon ||
      item.evSahibiHakedis,
  );

  const onFilter = (values) => {
    if (!values.baslangicTarihi || !values.bitisTarihi) {
      setError("Başlangıç ve bitiş tarihlerini girin.");
      return;
    }
    if (values.baslangicTarihi > values.bitisTarihi) {
      setError("Bitiş tarihi başlangıç tarihinden önce olamaz.");
      return;
    }
    const emlakId =
      values.emlakId == null || values.emlakId === ""
        ? null
        : Number(values.emlakId);
    if (emlakId != null && (!Number.isInteger(emlakId) || emlakId <= 0)) {
      setError("Geçersiz emlak seçimi.");
      return;
    }
    setError("");
    setPage(1);
    setAppliedFilters({
      baslangicTarihi: values.baslangicTarihi,
      bitisTarihi: values.bitisTarihi,
      emlakId,
    });
  };

  const onReset = () => {
    const values = initialFilters();
    reset(values);
    setPage(1);
    setAppliedFilters(values);
    setError("");
  };

  return (
    <div className="space-y-6 pb-10">
      <PageBanner
        icon={BannerIcon}
        title="Muhasebe"
        eyebrow="Finans"
        scene="finance"
        description="Rezervasyon gelirlerini, işletme giderlerini ve kâr durumunu takip edin."
      />

      <SectionTabs
        label="Muhasebe bölümleri"
        value={activeTab}
        onChange={setActiveTab}
        items={[
          { id: "overview", label: "Genel Bakış", Icon: ChartPie },
          { id: "expenses", label: "Giderler", Icon: ReceiptText },
          { id: "fixed", label: "Sabit Giderler", Icon: Repeat2 },
        ]}
      />

      {activeTab === "overview" && (
        <>
          <KarZararPanel key={financeRefresh} />

          <MuhasebeFiltreleri
            handleSubmit={handleSubmit}
            onFilter={onFilter}
            register={register}
            control={control}
            onReset={onReset}
          />

          {error && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600"
            >
              <AlertCircle size={18} /> {error}
            </div>
          )}

          <FinansOzeti
            appliedFilters={appliedFilters}
            ozetLoading={ozetLoading}
            ozetError={ozetError}
            ozet={ozet}
          />

          <AylikGrafik
            appliedFilters={appliedFilters}
            chartLoading={chartLoading}
            chartError={chartError}
            hasChartData={hasChartData}
            chartData={chartData}
          />

          <RezervasyonGelirleri
            totalCount={totalCount}
            pageSize={pageSize}
            setPageSize={setPageSize}
            setPage={setPage}
            loading={loading}
            rezervasyonlar={rezervasyonlar}
            page={page}
            totalPages={totalPages}
          />
        </>
      )}
      {activeTab === "expenses" && (
        <GiderlerPanel onDataChanged={() => setFinanceRefresh((n) => n + 1)} />
      )}
      {activeTab === "fixed" && (
        <SabitGiderlerPanel
          onDataChanged={() => setFinanceRefresh((n) => n + 1)}
        />
      )}
    </div>
  );
}
