"use client";

import { scheduleRequest } from "@/utils/scheduleRequest";
import { RaporFormu } from "@/components/raporlar/RaporFormu";
import { RaporGecmisi } from "@/components/raporlar/RaporGecmisi";
import { rangeFor, defaultYear } from "@/components/raporlar/raporAraligi";
import PageBanner, { RefreshAction } from "@/components/common/PageBanner";
import {
  ChartColumn as BannerIcon,
  Archive,
  FilePlus2,
  Loader2,
  RefreshCcw,
  ArrowLeft,
  AlertCircle,
} from "lucide-react";
import { SectionTabs } from "@/components/common/Controls";
import { useCallback, useEffect, useMemo, useState } from "react";
import RaporDetay from "@/components/raporlar/raporDetay";
import { secondaryButton } from "@/components/raporlar/reportUI";
import { getTRToday, addDays, months } from "@/components/raporlar/reportUtils";
import {
  createRapor,
  getGecmisRaporlar,
  getRapor,
  deleteRapor,
  downloadRaporExcel,
  raporError,
} from "@/app/services/rapor.service";

function Feedback({ message, type = "error" }) {
  return message ? (
    <div
      role="alert"
      className={`flex items-start gap-2 rounded-xl border p-3 text-sm ${type === "error" ? "border-rose-200 bg-rose-50 text-rose-700" : "border-emerald-200 bg-emerald-50 text-emerald-800"}`}
    >
      <AlertCircle size={17} className="mt-0.5 shrink-0" />
      <span>{message}</span>
    </div>
  ) : null;
}

export default function RaporlarPage() {
  const [screen, setScreen] = useState("new"); // new, history, detail
  const [preset, setPreset] = useState("year");
  const [year, setYear] = useState(defaultYear);
  const [month, setMonth] = useState(Number(getTRToday().slice(5, 7)));
  const [range, setRange] = useState(() => rangeFor("year", defaultYear()));
  const [title, setTitle] = useState(`${defaultYear()} Yıllık İşletme Raporu`);
  const [emlakId, setEmlakId] = useState("");
  const [bolgeId, setBolgeId] = useState("");
  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [creating, setCreating] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [excelLoading, setExcelLoading] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [currentId, setCurrentId] = useState(null);
  const [report, setReport] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [historyQuery, setHistoryQuery] = useState("");

  const refreshHistory = useCallback(async () => {
    setHistoryLoading(true);
    try {
      setHistory(await getGecmisRaporlar());
    } catch (e) {
      setError(raporError(e));
    } finally {
      setHistoryLoading(false);
    }
  }, []);

  useEffect(() => scheduleRequest(refreshHistory), [refreshHistory]);

  function choosePreset(next) {
    setPreset(next);
    if (next !== "custom") {
      setRange(rangeFor(next, year, month));
      setTitle(
        next === "year"
          ? `${year} Yıllık İşletme Raporu`
          : next === "season"
            ? `${year} Yaz Sezonu Raporu`
            : `${months[month - 1]} ${year} İşletme Raporu`,
      );
    }
  }
  function updateYear(next) {
    const y = Number(next);
    setYear(y);
    if (preset !== "custom") {
      setRange(rangeFor(preset, y, month));
      setTitle(
        preset === "year"
          ? `${y} Yıllık İşletme Raporu`
          : preset === "season"
            ? `${y} Yaz Sezonu Raporu`
            : `${months[month - 1]} ${y} İşletme Raporu`,
      );
    }
  }
  function updateMonth(next) {
    const m = Number(next);
    setMonth(m);
    if (preset === "month") {
      setRange(rangeFor(preset, year, m));
      setTitle(`${months[m - 1]} ${year} İşletme Raporu`);
    }
  }
  function validate() {
    if (!title.trim() || title.trim().length > 150)
      return "Rapor adı 1–150 karakter olmalı.";
    if (!range.start || !range.end || range.end < range.start)
      return "Bitiş tarihi başlangıçtan önce olamaz.";
    if (
      emlakId &&
      (!Number.isSafeInteger(Number(emlakId)) || Number(emlakId) <= 0)
    )
      return "Geçerli bir villa ID gir.";
    if (
      bolgeId &&
      (!Number.isSafeInteger(Number(bolgeId)) || Number(bolgeId) <= 0)
    )
      return "Geçerli bir bölge ID gir.";
    return "";
  }

  async function handleCreate(e) {
    e.preventDefault();
    setError("");
    setNotice("");
    const err = validate();
    if (err) return setError(err);
    setCreating(true);
    try {
      // Kullanıcı bitiş gününü dahil seçer; API bitişi hariç tutar.
      const result = await createRapor({
        raporAdi: title.trim(),
        baslangicTarihi: range.start,
        bitisTarihi: addDays(range.end, 1),
        emlakId: emlakId ? Number(emlakId) : null,
        bolgeId: bolgeId ? Number(bolgeId) : null,
      });
      setCurrentId(result.id);
      setReport(result.rapor);
      setScreen("detail");
      setNotice("Rapor oluşturuldu ve geçmiş raporlara kaydedildi.");
      await refreshHistory();
    } catch (err) {
      setError(raporError(err));
    } finally {
      setCreating(false);
    }
  }

  async function openReport(id) {
    setError("");
    setNotice("");
    setCurrentId(id);
    setReport(null);
    setScreen("detail");
    setDetailLoading(true);
    try {
      setReport(await getRapor(id));
    } catch (e) {
      setError(raporError(e));
    } finally {
      setDetailLoading(false);
    }
  }
  async function download(id, name) {
    setError("");
    setExcelLoading(true);
    try {
      await downloadRaporExcel(id, `${name || `Rapor_${id}`}.xlsx`);
    } catch (e) {
      setError(raporError(e));
    } finally {
      setExcelLoading(false);
    }
  }
  async function remove(id) {
    if (
      !window.confirm(
        "Bu raporun kayıtlı sürümü kalıcı olarak silinsin mi? Bu işlem geri alınamaz.",
      )
    )
      return;
    setDeleting(id);
    setError("");
    setNotice("");
    try {
      await deleteRapor(id);
      if (currentId === id) {
        setReport(null);
        setCurrentId(null);
        setScreen("history");
      }
      setHistory((old) => old.filter((r) => r.id !== id));
      setNotice("Rapor silindi.");
    } catch (e) {
      setError(raporError(e));
    } finally {
      setDeleting(null);
    }
  }

  const filteredHistory = useMemo(
    () =>
      history.filter((item) =>
        `${item.raporAdi} ${item.baslangicTarihi} ${item.bitisTarihi}`
          .toLocaleLowerCase("tr")
          .includes(historyQuery.toLocaleLowerCase("tr")),
      ),
    [history, historyQuery],
  );

  return (
    <main className="mx-auto w-full max-w-[1600px] space-y-5 p-4 sm:p-6">
      <PageBanner
        icon={BannerIcon}
        title="Finansal Raporlar"
        eyebrow="Finans"
        scene="finance"
        description="Finans, komisyon, gider ve villa performansını inceleyin."
      >
        <RefreshAction
          onClick={refreshHistory}
          loading={historyLoading}
          showLabel
          label="Raporları Yenile"
        />
      </PageBanner>
      <SectionTabs
        label="Rapor bölümleri"
        value={screen}
        onChange={(next) => {
          setScreen(next);
          setNotice("");
          setError("");
        }}
        items={[
          { id: "new", label: "Rapor Oluştur", Icon: FilePlus2 },
          {
            id: "history",
            label: "Geçmiş Raporlar",
            Icon: Archive,
            count: history.length,
          },
        ]}
      >
        {screen === "detail" && (
          <span className="rounded-xl bg-white px-4 py-2 text-sm font-semibold text-blue-700">
            Rapor Detayı
          </span>
        )}
      </SectionTabs>
      <Feedback message={error} />
      <Feedback message={notice} type="success" />
      {screen === "new" && (
        <RaporFormu
          handleCreate={handleCreate}
          choosePreset={choosePreset}
          preset={preset}
          year={year}
          updateYear={updateYear}
          month={month}
          updateMonth={updateMonth}
          range={range}
          setRange={setRange}
          setPreset={setPreset}
          title={title}
          setTitle={setTitle}
          emlakId={emlakId}
          setEmlakId={setEmlakId}
          bolgeId={bolgeId}
          setBolgeId={setBolgeId}
          setYear={setYear}
          creating={creating}
        />
      )}
      {screen === "history" && (
        <RaporGecmisi
          history={history}
          historyQuery={historyQuery}
          setHistoryQuery={setHistoryQuery}
          historyLoading={historyLoading}
          filteredHistory={filteredHistory}
          openReport={openReport}
          download={download}
          excelLoading={excelLoading}
          remove={remove}
          deleting={deleting}
        />
      )}
      {screen === "detail" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <button
              className={secondaryButton}
              onClick={() => {
                setScreen("history");
                setError("");
                setNotice("");
              }}
            >
              <ArrowLeft size={16} /> Geçmiş Raporlar
            </button>
            {currentId && (
              <button
                className={secondaryButton}
                onClick={() => openReport(currentId)}
                disabled={detailLoading}
              >
                <RefreshCcw
                  size={16}
                  className={detailLoading ? "animate-spin" : ""}
                />{" "}
                Kaydı Yeniden Aç
              </button>
            )}
          </div>
          {detailLoading ? (
            <div className="rounded-2xl border bg-white p-12 text-center text-slate-500">
              <Loader2 className="mx-auto mb-3 animate-spin" />
              Rapor yükleniyor...
            </div>
          ) : report ? (
            <RaporDetay
              rapor={report}
              id={currentId}
              excelLoading={excelLoading}
              onExcel={() => download(currentId, report.raporAdi)}
            />
          ) : (
            <div className="rounded-xl bg-slate-50 p-8 text-center text-sm text-slate-500">
              Rapor detayları görüntülenemiyor.
            </div>
          )}
        </div>
      )}
    </main>
  );
}
