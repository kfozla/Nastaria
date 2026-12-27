"use client";

import {
  createInitialFilters,
  normalizeEmlak,
  daysBetween,
  buildQuery,
  parseMaxPrice,
} from "@/components/emlak/arama/aramaVerisi";
import { AramaFiltreleri } from "@/components/emlak/arama/AramaFiltreleri";
import { AramaSonuclari } from "@/components/emlak/arama/AramaSonuclari";
import { TeklifPaylasimi } from "@/components/emlak/arama/TeklifPaylasimi";
import PageBanner, { RefreshAction } from "@/components/common/PageBanner";
import {
  Search as BannerIcon,
  CheckSquare2,
  Link2,
  Loader2,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { EMLAK_TIPLERI } from "@/constants/emlak";
import { getBolgeler } from "@/app/services/bolge.service";
import { getEmlakOzellikler } from "@/app/services/emlakOzellik.service";
import {
  advancedSearch,
  createEmlakPaylasim,
} from "@/app/services/emlak.service";

// Arama ekranında backend tek bir bolgeId kabul ediyor.
// Bu nedenle çoklu bölge yerine hiyerarşik, aramalı tek seçim kullanıyoruz.

export default function EmlakAraPage() {
  const [filters, setFilters] = useState(createInitialFilters);
  const [appliedFilters, setAppliedFilters] = useState(createInitialFilters);
  const [bolgeler, setBolgeler] = useState([]);
  const [features, setFeatures] = useState([]);
  const [optionsError, setOptionsError] = useState("");
  const [emlaklar, setEmlaklar] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [creatingLink, setCreatingLink] = useState(false);
  const [shareUrl, setShareUrl] = useState("");
  const [shareError, setShareError] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;

    Promise.allSettled([getBolgeler(), getEmlakOzellikler()]).then(
      (results) => {
        if (!active) return;
        const [regionResult, featureResult] = results;

        if (regionResult.status === "fulfilled") {
          setBolgeler(
            Array.isArray(regionResult.value) ? regionResult.value : [],
          );
        }

        if (featureResult.status === "fulfilled") {
          setFeatures(
            Array.isArray(featureResult.value) ? featureResult.value : [],
          );
        }

        if (results.some((r) => r.status === "rejected")) {
          setOptionsError("Bazı filtre seçenekleri yüklenemedi.");
        }
      },
    );

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;

    const load = async () => {
      setLoading(true);

      setError("");

      setEmlaklar([]);

      try {
        const result = await advancedSearch({
          ...buildQuery(appliedFilters),
          page,
          pageSize,
        });

        if (!active) return;

        if (!result || !Array.isArray(result.items)) {
          throw new Error("API geçerli bir PagedResponse döndürmedi.");
        }

        setEmlaklar(result.items.map(normalizeEmlak));

        setTotalCount(Number(result.totalCount ?? 0));
      } catch (err) {
        if (!active) return;

        console.error("Advanced Search hatası:", err);

        setError(
          err?.response?.data?.message ||
            err?.message ||
            "Emlaklar aranırken hata oluştu.",
        );

        setEmlaklar([]);

        setTotalCount(0);
      } finally {
        if (active) setLoading(false);
      }
    };

    load();

    return () => {
      active = false;
    };
  }, [appliedFilters, page, pageSize, reloadKey]);

  const regionMap = useMemo(
    () => new Map(bolgeler.map((b) => [Number(b.id), b.ad])),

    [bolgeler],
  );

  const typeOptions = useMemo(
    () =>
      Object.entries(EMLAK_TIPLERI).map(([value, label]) => ({ value, label })),

    [],
  );

  const gapSearchActive = appliedFilters.kisaKonaklamaGeceleri.length > 0;
  const totalGapsOnPage = emlaklar.reduce(
    (sum, emlak) => sum + emlak.bosluklar.length,
    0,
  );

  const visibleEmlaklar = emlaklar;

  const visibleIds = visibleEmlaklar.map((e) => e.id);

  const allVisibleSelected =
    visibleIds.length > 0 && visibleIds.every((id) => selectedIds.includes(id));

  const changeFilter = useCallback((key, value) => {
    setFilters((previous) => ({
      ...previous,

      [key]: value,
    }));
  }, []);

  const toggleShortStay = (nights) => {
    setFilters((previous) => {
      const selected = previous.kisaKonaklamaGeceleri;
      return {
        ...previous,
        kisaKonaklamaGeceleri: selected.includes(nights)
          ? selected.filter((night) => night !== nights)
          : [...selected, nights].sort((a, b) => a - b),
      };
    });
  };

  const clearShare = () => {
    setShareUrl("");

    setShareError("");

    setCopied(false);
  };

  const handleSearch = (event) => {
    event.preventDefault();

    const amount = parseMaxPrice(filters.maxFiyat);
    if (amount === false) {
      setError(
        "Geçerli bir üst sınır girin. Örneğin 10.000 veya 10.000,50 TL.",
      );
      return;
    }
    if (amount && (!filters.giris || !filters.cikis)) {
      setError("Fiyat filtresi için giriş ve çıkış tarihlerini seçin.");
      return;
    }

    if (Boolean(filters.giris) !== Boolean(filters.cikis)) {
      setError("Giriş ve çıkış tarihlerini birlikte seçmelisiniz.");

      return;
    }

    if (filters.giris && filters.cikis <= filters.giris) {
      setError("Çıkış tarihi giriş tarihinden sonra olmalı.");

      return;
    }

    if (
      filters.kisaKonaklamaGeceleri.length &&
      (!filters.giris || !filters.cikis)
    ) {
      setError(
        "Kısa konaklama boşluğu aramak için başlangıç ve bitiş tarihlerini seçin.",
      );
      return;
    }

    if (
      filters.kisaKonaklamaGeceleri.length &&
      daysBetween(filters.giris, filters.cikis) > 366
    ) {
      setError("Boşluk araması en fazla 366 günlük olabilir.");
      return;
    }

    setError("");

    setPage(1);

    setSelectedIds([]);

    clearShare();

    setAppliedFilters({
      ...filters,
      ozellikIds: [...filters.ozellikIds],
      kisaKonaklamaGeceleri: [...filters.kisaKonaklamaGeceleri],
    });

    setReloadKey((value) => value + 1);
  };

  const handleReset = () => {
    setFilters(createInitialFilters());

    setAppliedFilters(createInitialFilters());

    setSelectedIds([]);

    setPage(1);

    setError("");

    clearShare();

    setReloadKey((value) => value + 1);
  };

  const toggleSelected = (id) => {
    setSelectedIds((previous) =>
      previous.includes(id)
        ? previous.filter((x) => x !== id)
        : [...previous, id],
    );

    clearShare();
  };

  const toggleVisible = () => {
    setSelectedIds((previous) => {
      if (allVisibleSelected) {
        return previous.filter((id) => !visibleIds.includes(id));
      }

      return [...new Set([...previous, ...visibleIds])];
    });

    clearShare();
  };

  const handleClearSelection = () => {
    setSelectedIds([]);

    clearShare();
  };

  const handleCreateLink = async () => {
    if (selectedIds.length === 0 || selectedIds.length > 50 || creatingLink) {
      return;
    }

    setCreatingLink(true);

    setShareError("");

    setShareUrl("");

    setCopied(false);

    try {
      const response = await createEmlakPaylasim({
        baslik: "Size Özel Villa Önerileri",
        girisTarihi: gapSearchActive ? null : appliedFilters.giris || null,
        cikisTarihi: gapSearchActive ? null : appliedFilters.cikis || null,
        emlakIds: selectedIds,
      });

      if (!response?.token) {
        throw new Error("API token döndürmedi.");
      }

      const customerSite = (
        process.env.NEXT_PUBLIC_CUSTOMER_SITE_URL || window.location.origin
      ).replace(/\/$/, "");

      setShareUrl(
        `${customerSite}/teklif/${encodeURIComponent(response.token)}`,
      );
    } catch (err) {
      console.error("Link oluşturma hatası:", err);

      setShareError(
        err?.response?.data?.message ||
          err?.message ||
          "Link oluşturulurken hata oluştu.",
      );
    } finally {
      setCreatingLink(false);
    }
  };

  const handleCopyLink = async () => {
    if (!shareUrl) return;

    try {
      await navigator.clipboard.writeText(shareUrl);

      setCopied(true);

      setShareError("");
    } catch {
      setShareError("Link kopyalanamadı. Manuel olarak kopyalayabilirsiniz.");
    }
  };

  return (
    <div className="space-y-6">
      {/* PAGE HEADER */}

      <PageBanner
        icon={BannerIcon}
        title="Emlak Ara"
        eyebrow="Portföy yönetimi"
        scene="region"
        description="Uygun villaları seçip müşterinize teklif hazırlayın."
      >
        <RefreshAction
          onClick={() => setReloadKey((v) => v + 1)}
          loading={loading}
        />
      </PageBanner>

      {/* FILTER CARD */}

      <AramaFiltreleri
        handleSearch={handleSearch}
        filters={filters}
        changeFilter={changeFilter}
        bolgeler={bolgeler}
        typeOptions={typeOptions}
        features={features}
        toggleShortStay={toggleShortStay}
        optionsError={optionsError}
        handleReset={handleReset}
        loading={loading}
      />

      {/* RESULTS */}

      <AramaSonuclari
        loading={loading}
        applied={appliedFilters}
        gapSearchActive={gapSearchActive}
        totalCount={totalCount}
        totalGapsOnPage={totalGapsOnPage}
        pageSize={pageSize}
        setPageSize={setPageSize}
        setPage={setPage}
        error={error}
        allVisibleSelected={allVisibleSelected}
        toggleVisible={toggleVisible}
        visibleEmlaklar={visibleEmlaklar}
        selectedIds={selectedIds}
        toggleSelected={toggleSelected}
        regionMap={regionMap}
        page={page}
      />

      {/* SHARE LINK RESULT */}

      {(shareError || shareUrl) && (
        <TeklifPaylasimi
          shareError={shareError}
          shareUrl={shareUrl}
          handleCopyLink={handleCopyLink}
          copied={copied}
        />
      )}

      {/* SELECTION BAR */}

      {selectedIds.length > 0 && (
        <div className="sm:sticky sm:bottom-4 z-10 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white/95 px-3 py-4 shadow-lg backdrop-blur sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <CheckSquare2 size={20} />
            </div>

            <div>
              <p className="text-sm font-bold text-slate-900">
                {selectedIds.length} emlak seçildi
              </p>

              <p className="text-xs text-slate-500">
                {gapSearchActive
                  ? "Kısa konaklama teklifinde bağlantı tarihsiz oluşturulur."
                  : "Seçimler sayfalar arasında korunur."}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleClearSelection}
              disabled={!selectedIds.length || creatingLink}
              className="h-10 rounded-xl border border-slate-200 px-2 sm:px-4 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-40"
            >
              Seçimi Temizle
            </button>

            <button
              type="button"
              onClick={handleCreateLink}
              disabled={
                selectedIds.length === 0 ||
                selectedIds.length > 50 ||
                creatingLink ||
                loading
              }
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-blue-600 px-2 sm:px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {creatingLink ? (
                <Loader2 size={17} className="animate-spin" />
              ) : (
                <Link2 size={17} />
              )}

              {creatingLink ? "Oluşturuluyor..." : "Link Oluştur"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
