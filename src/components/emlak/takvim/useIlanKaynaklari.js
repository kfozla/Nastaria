import { useEffect, useState } from "react";
import { getVillaSources } from "@/app/services/villaOtomasyon.service";
import { checkUrl } from "@/components/emlak/otomasyon/shared";

export function useIlanKaynaklari({ id }) {
  const [sources, setSources] = useState({});
  const [lastUrl, setLastUrl] = useState("");
  const [assistantBusy, setAssistantBusy] = useState(false);
  const [sourceWarning, setSourceWarning] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    getVillaSources(id, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setSources(data || {});
      })
      .catch((error) => {
        if (!controller.signal.aborted && error?.response?.status !== 404)
          setSourceWarning(true);
      });
    return () => controller.abort();
  }, [id]);

  const sourceUrl = checkUrl(sources.otomasyonKaynakUrl || "")
    ? sources.otomasyonKaynakUrl
    : "";
  const priceUrl = checkUrl(sources.otomasyonFiyatKaynakUrl || "")
    ? sources.otomasyonFiyatKaynakUrl
    : "";

  return {
    lastUrl,
    setLastUrl,
    assistantBusy,
    setAssistantBusy,
    sourceWarning,
    sourceUrl,
    priceUrl,
  };
}
