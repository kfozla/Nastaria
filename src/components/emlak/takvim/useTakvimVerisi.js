import { useCallback, useEffect, useMemo, useState } from "react";
import {
  getTakvimEmlak,
  getTakvimBlokeleri,
  getTakvimFiyatlari,
  takvimApiError,
} from "@/app/services/emlakTakvim.service";
import {
  normalizeCalendarEvents,
  normalizePriceRanges,
} from "@/utils/emlakCalendar";
import { getEmlakIndirimleri } from "@/app/services/emlakIndirim.service";
import { applyCalendarDiscounts } from "@/utils/emlakIndirim";

export function useTakvimVerisi({ id }) {
  // API VERİLERİ
  const [emlak, setEmlak] = useState(null);
  const [blocks, setBlocks] = useState([]);
  const [prices, setPrices] = useState([]);
  const [discounts, setDiscounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  const refresh = useCallback(() => {
    setRefreshKey((previous) => previous + 1);
  }, []);

  // TAKVİM VERİLERİNİ YÜKLE
  useEffect(() => {
    if (!id) return;

    let active = true;

    async function loadData() {
      setLoading(true);
      setLoadError("");

      const results = await Promise.allSettled([
        getTakvimEmlak(id),
        getTakvimBlokeleri(id),
        getTakvimFiyatlari(id),
        getEmlakIndirimleri(id),
      ]);

      if (!active) return;
      const [emlakResult, blockResult, priceResult, discountResult] = results;

      setEmlak(emlakResult.status === "fulfilled" ? emlakResult.value : null);

      setBlocks(blockResult.status === "fulfilled" ? blockResult.value : []);

      setPrices(priceResult.status === "fulfilled" ? priceResult.value : []);
      setDiscounts(
        discountResult.status === "fulfilled" &&
          Array.isArray(discountResult.value)
          ? discountResult.value
          : [],
      );

      const names = ["Emlak", "Bloke", "Fiyat", "İndirim"];

      const errors = results
        .map((result, index) => {
          if (result.status === "fulfilled") {
            return null;
          }

          return `${names[index]}: ` + takvimApiError(result.reason);
        })
        .filter(Boolean);

      if (errors.length > 0) {
        setLoadError(errors.join(" | "));
      }

      setLoading(false);
    }

    loadData();

    return () => {
      active = false;
    };
  }, [id, refreshKey]);

  // ARTIK SADECE BLOKE KAYITLARI
  const events = useMemo(() => {
    const normalized = normalizeCalendarEvents(blocks);
    const byId = new Map(blocks.map((block) => [String(block.id), block]));

    return normalized.map((event) => {
      const original = byId.get(String(event.id));
      return {
        ...event,
        isIcalBlock: Boolean(original?.icalEtkinlikId ?? event.icalEtkinlikId),
      };
    });
  }, [blocks]);

  const rawPriceRanges = useMemo(() => normalizePriceRanges(prices), [prices]);
  const priceRanges = useMemo(
    () => applyCalendarDiscounts(rawPriceRanges, discounts),
    [rawPriceRanges, discounts],
  );

  const priceConflicts = useMemo(() => {
    for (let i = 0; i < rawPriceRanges.length; i++) {
      for (let j = i + 1; j < rawPriceRanges.length; j++) {
        const a = rawPriceRanges[i];
        const b = rawPriceRanges[j];

        if (a.start < b.end && b.start < a.end) {
          return true;
        }
      }
    }

    return false;
  }, [rawPriceRanges]);

  return {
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
  };
}
