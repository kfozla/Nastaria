"use client";

import { useTakvimVerisi } from "@/components/emlak/takvim/useTakvimVerisi";
import { useIlanKaynaklari } from "@/components/emlak/takvim/useIlanKaynaklari";
import { useFiyatIslemleri } from "@/components/emlak/takvim/useFiyatIslemleri";
import { useState } from "react";
import PageHeading from "@/components/emlak/asistan/PageHeading";
import PeriodAssistant from "@/components/emlak/asistan/PeriodAssistant";
import { useParams } from "next/navigation";
import {
  CalendarDays,
  Wallet,
  Loader2,
  AlertCircle,
  CheckCircle2,
  CalendarSync,
} from "lucide-react";
import {
  createTakvimBloke,
  deleteTakvimBloke,
  takvimApiError,
} from "@/app/services/emlakTakvim.service";
import { todayISO, isBlockSelectionAvailable } from "@/utils/emlakCalendar";
import EmlakCalendar from "@/components/emlak/takvim/emlakCalendar";
import EmlakIcalPanel from "@/components/emlak/takvim/emlakIcalPanel";
import CalendarSelectionChoice from "@/components/emlak/takvim/calendarSelectionChoice";
import DeleteDiscountModal from "@/components/emlak/takvim/deleteDiscountModal";
import CalendarDiscountList from "@/components/emlak/takvim/calendarDiscountList";
import {
  createEmlakIndirim,
  deleteEmlakIndirim,
} from "@/app/services/emlakIndirim.service";
import CalendarActionModal from "@/components/emlak/takvim/calendarActionModal";
import CalendarEventModal from "@/components/emlak/takvim/calendarEventModal";
import DeleteBlockModal from "@/components/emlak/takvim/deleteBlockModal";
import EmlakFiyatTable from "@/components/emlak/takvim/fiyat/emlakFiyatTable";
import EmlakFiyatFormModal from "@/components/emlak/takvim/fiyat/emlakFiyatFormModal";
import DeleteFiyatModal from "@/components/emlak/takvim/fiyat/deleteFiyatModal";

function getEmlakName(emlak) {
  return (
    emlak?.["emlakAdı"] ??
    emlak?.["EmlakAdı"] ??
    emlak?.emlakAdi ??
    "Emlak Takvimi"
  );
}

export default function EmlakTakvimPage() {
  const id = Number(useParams().id);
  if (!Number.isSafeInteger(id) || id <= 0) {
    return (
      <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
        Geçersiz emlak numarası.
      </p>
    );
  }
  return <CalendarManager key={id} id={id} />;
}

const tabs = [
  ["calendar", CalendarDays, "Takvim"],
  ["prices", Wallet, "Fiyat listesi"],
  ["ical", CalendarSync, "iCal"],
];

function CalendarManager({ id }) {
  const {
    lastUrl,
    setLastUrl,
    assistantBusy,
    setAssistantBusy,
    sourceWarning,
    sourceUrl,
    priceUrl,
  } = useIlanKaynaklari({ id });
  const [initialYear, initialMonth] = useState(() =>
    todayISO().split("-").map(Number),
  )[0];

  // SEKME VE TAKVİM
  const [activeTab, setActiveTab] = useState("calendar");
  const [year, setYear] = useState(initialYear);
  const [month, setMonth] = useState(initialMonth);
  const [selectionChoiceOpen, setSelectionChoiceOpen] = useState(false);
  const [discountError, setDiscountError] = useState("");
  const [discountToDelete, setDiscountToDelete] = useState(null);
  const [discountDeleteError, setDiscountDeleteError] = useState("");

  // GENEL İŞLEM DURUMLARI
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [notice, setNotice] = useState("");

  // BLOKE MODALLARI
  const [selection, setSelection] = useState(null);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [blockToDelete, setBlockToDelete] = useState(null);
  const [blockError, setBlockError] = useState("");
  const [eventError, setEventError] = useState("");

  const {
    emlak,
    prices,
    discounts,
    loading,
    loadError,
    refreshKey,
    refresh,
    events,
    priceRanges,
    priceConflicts,
  } = useTakvimVerisi({ id });
  const busy = loading || saving || deleting || assistantBusy;
  const {
    priceFormOpen,
    setPriceFormOpen,
    editingPrice,
    setEditingPrice,
    priceToDelete,
    setPriceToDelete,
    priceFormError,
    setPriceFormError,
    priceDeleteError,
    setPriceDeleteError,
    openCreatePrice,
    openEditPrice,
    handleSavePrice,
    handleDeletePrice,
  } = useFiyatIslemleri({
    id,
    loadError,
    setSaving,
    setDeleting,
    setNotice,
    refresh,
    busy,
  });
  const title = emlak ? getEmlakName(emlak) : "Emlak #" + id;
  const modalOpen = Boolean(
    selection ||
    selectedEvent ||
    blockToDelete ||
    priceFormOpen ||
    priceToDelete ||
    discountToDelete,
  );
  const assistantDisabled =
    loading || saving || deleting || Boolean(loadError) || modalOpen;
  function onSaved(message) {
    setNotice(message);
    refresh();
  }
  const canSelect = !busy && !loadError;

  const changeTab = (tab) => {
    if (assistantBusy) return;
    setActiveTab(tab);
    setNotice("");
    setSelection(null);
    setSelectionChoiceOpen(false);
    setSelectedEvent(null);
  };

  const handleMonthChange = (newYear, newMonth) => {
    setYear(newYear);
    setMonth(newMonth);
    setSelection(null);
    setSelectionChoiceOpen(false);
    setSelectedEvent(null);
  };

  // MANUEL BLOKE SEÇİMİ
  const handleRangeSelect = (range) => {
    if (!canSelect || !range) return;

    setNotice("");
    setBlockError("");

    if (!isBlockSelectionAvailable(range, events)) {
      setNotice(
        "Seçilen tarih aralığında bloke bulunuyor. " +
          "Yalnızca müsait geceleri seçebilirsiniz.",
      );
      return;
    }

    setSelection(range);
    setSelectionChoiceOpen(true);
    setDiscountError("");
  };

  // MANUEL BLOKE OLUŞTUR
  const handleCreateBlock = async (values) => {
    if (!selection || busy || loadError) return;

    setSaving(true);
    setBlockError("");

    try {
      await createTakvimBloke(id, {
        baslangicTarihi: selection.start,
        bitisTarihi: selection.end,
        aciklama: values.aciklama ?? "",
      });

      setSelection(null);
      setSelectionChoiceOpen(false);
      setNotice("Bloke kaydı başarıyla oluşturuldu.");
      refresh();
    } catch (error) {
      setBlockError(takvimApiError(error));
    } finally {
      setSaving(false);
    }
  };

  // TAKVİM İNDİRİMİ EKLE
  const handleCreateDiscount = async (percentage) => {
    if (!selection || busy || loadError) return;
    setSaving(true);
    setDiscountError("");
    try {
      await createEmlakIndirim(id, {
        baslangicTarihi: selection.start,
        bitisTarihi: selection.end,
        indirimYuzdesi: percentage,
      });
      setSelection(null);
      setSelectionChoiceOpen(false);
      setNotice(`%${percentage} takvim indirimi oluşturuldu.`);
      refresh();
    } catch (error) {
      setDiscountError(takvimApiError(error));
    } finally {
      setSaving(false);
    }
  };

  const openDiscountDelete = (item) => {
    if (busy) return;
    if (busy) return;
    setDiscountDeleteError("");
    setDiscountToDelete(item);
  };

  const handleDeleteDiscount = async () => {
    if (!discountToDelete || busy) return;
    setDeleting(true);
    setDiscountDeleteError("");
    try {
      await deleteEmlakIndirim(discountToDelete.id);
      setDiscountToDelete(null);
      setNotice("Takvim indirimi kaldırıldı.");
      refresh();
    } catch (error) {
      setDiscountDeleteError(takvimApiError(error));
    } finally {
      setDeleting(false);
    }
  };

  // MANUEL BLOKEYİ SİL
  const handleDeleteBlock = async () => {
    if (
      !blockToDelete ||
      blockToDelete.isReservationBlock ||
      blockToDelete.isIcalBlock ||
      busy ||
      loadError
    ) {
      return;
    }

    setDeleting(true);
    setBlockError("");

    try {
      await deleteTakvimBloke(blockToDelete.id);

      setBlockToDelete(null);
      setSelectedEvent(null);
      setNotice("Bloke kaydı başarıyla kaldırıldı.");
      refresh();
    } catch (error) {
      setBlockError(takvimApiError(error));
    } finally {
      setDeleting(false);
    }
  };

  // FİYAT MODALLARI

  const openBlockDelete = (block) => {
    if (busy || block.isReservationBlock || block.isIcalBlock) return;

    setSelectedEvent(null);
    setBlockError("");
    setBlockToDelete(block);
  };

  return (
    <div className="mx-auto w-full min-w-0 max-w-6xl space-y-5 pb-6">
      <PageHeading
        id={id}
        name={title}
        refresh={refresh}
        loading={loading}
        disabled={busy}
      />
      <nav
        aria-label="Takvim bölümleri"
        className="grid grid-cols-3 gap-1 rounded-2xl border border-slate-200 bg-slate-50 p-1.5"
      >
        {tabs.map(([key, Icon, label]) => (
          <button
            key={key}
            type="button"
            disabled={assistantBusy}
            aria-pressed={activeTab === key}
            onClick={() => changeTab(key)}
            className={
              "flex min-h-12 flex-col items-center justify-center gap-1 rounded-xl border px-1 py-2 text-xs font-semibold transition sm:flex-row sm:gap-2 sm:px-4 sm:text-sm " +
              (activeTab === key
                ? "border-blue-200 bg-white text-blue-700 shadow-sm"
                : "border-transparent text-slate-600 hover:bg-white hover:text-slate-900")
            }
          >
            <Icon size={18} />
            {label}
          </button>
        ))}
      </nav>

      {/* BİLGİ MESAJI */}
      {notice && !loading && (
        <div
          role="status"
          className="flex items-start justify-between gap-3 rounded-xl border border-blue-100 bg-blue-50 p-4 text-sm text-blue-800"
        >
          <div className="flex items-start gap-2">
            <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
            <span>{notice}</span>
          </div>

          <button
            type="button"
            onClick={() => setNotice("")}
            className="text-xs font-bold underline"
          >
            Kapat
          </button>
        </div>
      )}

      {loadError && !loading && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          <div className="flex items-start gap-2">
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
            <span>{loadError}</span>
          </div>

          <button
            type="button"
            onClick={refresh}
            className="font-semibold underline"
          >
            Tekrar Dene
          </button>
        </div>
      )}

      {priceConflicts && !loading && (
        <div
          role="alert"
          className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800"
        >
          Bu emlakta çakışan fiyat dönemleri var. İlgili günlerin fiyatı
          takvimde “Çakışma” olarak gösterilir. Fiyat listesi sekmesinden
          kayıtları düzeltebilirsiniz.
        </div>
      )}

      {sourceWarning && activeTab !== "ical" && !lastUrl && (
        <p role="status" className="text-sm text-amber-800">
          Kayıtlı ilan bağlantısı alınamadı. Bağlantıyı elle yapıştırabilirsin.
        </p>
      )}
      {["bloke", "fiyat"].map((type) => (
        <div
          key={type}
          hidden={activeTab !== (type === "fiyat" ? "prices" : "calendar")}
        >
          <PeriodAssistant
            id={id}
            type={type}
            name={title}
            defaultUrl={
              type === "fiyat"
                ? priceUrl || lastUrl || sourceUrl
                : sourceUrl || lastUrl || priceUrl
            }
            revision={refreshKey}
            disabled={assistantDisabled}
            onBusy={setAssistantBusy}
            onSource={setLastUrl}
            onSaved={onSaved}
          />
        </div>
      ))}

      {/* İÇERİK */}
      {loading ? (
        <div className="flex min-h-[400px] flex-col items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white">
          <Loader2 size={32} className="animate-spin text-blue-600" />

          <p className="text-sm text-slate-500">
            Takvim bilgileri yükleniyor...
          </p>
        </div>
      ) : activeTab === "calendar" ? (
        <div className="space-y-4">
          <EmlakCalendar
            year={year}
            month={month}
            events={events}
            priceRanges={priceRanges}
            canSelect={canSelect}
            deleting={deleting}
            onMonthChange={handleMonthChange}
            onRangeSelect={handleRangeSelect}
            onEventClick={(event) => {
              if (busy) return;
              setEventError("");
              setSelectedEvent(event);
            }}
            onBlockDelete={openBlockDelete}
            discounts={discounts}
            onDiscountDelete={openDiscountDelete}
          />

          <CalendarDiscountList
            discounts={discounts}
            deleting={deleting}
            onDelete={openDiscountDelete}
          />
          <div className="rounded-xl border border-blue-100 bg-blue-50/60 p-4">
            <p className="text-sm leading-6 text-slate-600">
              Yeşil günler müsait, kırmızı günler manuel/rezervasyon blokesi,
              mor günler dış iCal blokesidir. Rezervasyon onaylandığında backend
              otomatik bloke oluşturur. Yalnızca manuel blokeler takvimden
              kaldırılabilir. iCal blokeleri kaynak takvimden yönetilir. Gecelik
              fiyatları değiştirmek için{" "}
              <button
                type="button"
                onClick={() => changeTab("prices")}
                className="font-semibold text-blue-600 hover:underline"
              >
                Fiyat listesi
              </button>{" "}
              sekmesini kullanın.
            </p>
          </div>
        </div>
      ) : activeTab === "ical" ? (
        <EmlakIcalPanel emlakId={id} onCalendarChanged={refresh} />
      ) : (
        <EmlakFiyatTable
          prices={prices}
          disabled={busy || Boolean(loadError)}
          onAdd={openCreatePrice}
          onEdit={openEditPrice}
          onDelete={(item) => {
            setPriceDeleteError("");
            setPriceToDelete(item);
          }}
        />
      )}

      {/* TARİH SEÇİMİ: BLOKE / İNDİRİM */}
      <CalendarSelectionChoice
        selection={selectionChoiceOpen ? selection : null}
        saving={saving}
        error={discountError}
        onBlock={() => {
          setSelectionChoiceOpen(false);
          setDiscountError("");
        }}
        onDiscount={handleCreateDiscount}
        onClose={() => {
          if (!saving) {
            setSelectionChoiceOpen(false);
            setSelection(null);
          }
        }}
      />

      {/* MANUEL BLOKE OLUŞTUR */}
      <CalendarActionModal
        selection={selectionChoiceOpen ? null : selection}
        mode="block"
        saving={saving}
        error={blockError}
        onSave={handleCreateBlock}
        onClose={() => {
          if (!saving) {
            setSelection(null);
            setSelectionChoiceOpen(false);
            setBlockError("");
          }
        }}
      />

      {/* BLOKE DETAYI */}
      <CalendarEventModal
        event={selectedEvent}
        deleting={deleting}
        error={eventError}
        onClose={() => {
          if (!deleting) {
            setSelectedEvent(null);
            setEventError("");
          }
        }}
        onDelete={(event) => {
          if (
            event.type === "block" &&
            !event.isReservationBlock &&
            !event.isIcalBlock
          ) {
            openBlockDelete(event);
          }
        }}
      />

      {/* MANUEL BLOKE SİL */}
      <DeleteBlockModal
        block={blockToDelete}
        deleting={deleting}
        error={blockError}
        onConfirm={handleDeleteBlock}
        onClose={() => {
          if (!deleting) {
            setBlockToDelete(null);
            setBlockError("");
          }
        }}
      />

      {/* TAKVİM İNDİRİMİ SİL */}
      <DeleteDiscountModal
        discount={discountToDelete}
        deleting={deleting}
        error={discountDeleteError}
        onConfirm={handleDeleteDiscount}
        onClose={() => {
          if (!deleting) {
            setDiscountToDelete(null);
            setDiscountDeleteError("");
          }
        }}
      />

      {/* FİYAT EKLE / GÜNCELLE */}
      <EmlakFiyatFormModal
        open={priceFormOpen}
        initialData={editingPrice}
        prices={prices}
        saving={saving}
        error={priceFormError}
        onSave={handleSavePrice}
        onClose={() => {
          if (!saving) {
            setPriceFormOpen(false);
            setEditingPrice(null);
            setPriceFormError("");
          }
        }}
      />

      {/* FİYAT SİL */}
      <DeleteFiyatModal
        price={priceToDelete}
        deleting={deleting}
        error={priceDeleteError}
        onConfirm={handleDeletePrice}
        onClose={() => {
          if (!deleting) {
            setPriceToDelete(null);
            setPriceDeleteError("");
          }
        }}
      />
    </div>
  );
}
