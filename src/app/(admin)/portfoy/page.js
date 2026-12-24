"use client";

import { scheduleRequest } from "@/utils/scheduleRequest";
import PageBanner from "@/components/common/PageBanner";
import {
  FileSpreadsheet as BannerIcon,
  FileSpreadsheet,
  AlertCircle,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import PortfoySaglik from "@/components/portfoy/portfoySaglik";
import PortfoyVillaListesi from "@/components/portfoy/portfoyVillaListesi";
import PortfoyImport from "@/components/portfoy/portfoyImport";
import {
  getPortfoySaglik,
  getPortfoyEmlaklar,
  exportPortfoyExcel,
  getPortfoyError,
} from "@/app/services/portfoy.service";

export default function PortfoyPage() {
  const [health, setHealth] = useState(null);
  const [healthLoading, setHealthLoading] = useState(true);
  const [healthError, setHealthError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [query, setQuery] = useState("");
  const [search, setSearch] = useState("");
  const [listLoading, setListLoading] = useState(true);
  const [listError, setListError] = useState("");
  const [selectedIds, setSelectedIds] = useState([]);
  const [exportLoading, setExportLoading] = useState(false);
  const [actionError, setActionError] = useState("");

  // Debounce: typing does not send one HTTP request per keypress.
  useEffect(() => {
    const t = setTimeout(() => {
      setPage(1);
      setSearch(query.trim());
    }, 350);
    return () => clearTimeout(t);
  }, [query]);

  useEffect(
    () =>
      scheduleRequest(() => {
        const ctrl = new AbortController();
        let alive = true;
        setHealthLoading(true);
        setHealthError("");
        getPortfoySaglik(ctrl.signal)
          .then((data) => {
            if (alive) setHealth(data);
          })
          .catch(async (err) => {
            if (alive && !ctrl.signal.aborted)
              setHealthError(
                await getPortfoyError(err, "Sağlık bilgileri alınamadı."),
              );
          })
          .finally(() => {
            if (alive) setHealthLoading(false);
          });
        return () => {
          alive = false;
          ctrl.abort();
        };
      }),
    [reloadKey],
  );

  useEffect(
    () =>
      scheduleRequest(() => {
        const ctrl = new AbortController();
        let alive = true;
        setListLoading(true);
        setListError("");
        getPortfoyEmlaklar(
          { ara: search, sayfa: page, sayfaBoyutu: pageSize },
          ctrl.signal,
        )
          .then((data) => {
            if (!alive) return;
            const count = Number(data?.toplam ?? 0);
            const maxPage = Math.max(1, Math.ceil(count / pageSize));
            setTotal(count);
            if (page > maxPage) {
              setPage(maxPage);
              return;
            }
            setRows(Array.isArray(data?.kayitlar) ? data.kayitlar : []);
          })
          .catch(async (err) => {
            if (alive && !ctrl.signal.aborted) {
              setRows([]);
              setListError(
                await getPortfoyError(err, "Villa listesi yüklenemedi."),
              );
            }
          })
          .finally(() => {
            if (alive) setListLoading(false);
          });
        return () => {
          alive = false;
          ctrl.abort();
        };
      }),
    [search, page, pageSize, reloadKey],
  );

  const changePageSize = useCallback((n) => {
    setPageSize(n);
    setPage(1);
  }, []);
  const refresh = useCallback(() => {
    setReloadKey((x) => x + 1);
  }, []);
  const handleExport = async (ids) => {
    setExportLoading(true);
    setActionError("");
    try {
      await exportPortfoyExcel(ids);
    } catch (err) {
      setActionError(await getPortfoyError(err, "Excel dışa aktarılamadı."));
    } finally {
      setExportLoading(false);
    }
  };
  const imported = () => {
    setSelectedIds([]);
    setPage(1);
    refresh();
  };

  return (
    <div className="space-y-6">
      <PageBanner
        icon={BannerIcon}
        title="Portföy Yönetimi"
        eyebrow="Portföy yönetimi"
        scene="villa"
        description="Portföy sağlığını inceleyin, Excel ile içe ve dışa aktarın."
      />
      <PortfoySaglik
        data={health}
        loading={healthLoading}
        error={healthError}
        onRefresh={refresh}
      />
      {actionError && (
        <p
          role="alert"
          className="flex items-start gap-2 rounded-xl bg-red-50 p-4 text-sm text-red-700"
        >
          <AlertCircle size={17} />
          {actionError}
        </p>
      )}
      <PortfoyVillaListesi
        rows={rows}
        total={total}
        page={page}
        pageSize={pageSize}
        query={query}
        setQuery={setQuery}
        setPage={setPage}
        setPageSize={changePageSize}
        loading={listLoading}
        error={listError}
        selectedIds={selectedIds}
        setSelectedIds={setSelectedIds}
        exportLoading={exportLoading}
        onExportAll={() => handleExport(null)}
        onExportSelected={() => handleExport(selectedIds)}
      />
      <PortfoyImport onImported={imported} />
      <p className="flex items-center gap-2 text-xs text-slate-500">
        <FileSpreadsheet size={15} /> Excel export/import villa bilgilerini
        taşır; firma bazlı ID, yayın durumu, fotoğraf, fiyat ve takvim
        kayıtlarını taşımaz.
      </p>
    </div>
  );
}
