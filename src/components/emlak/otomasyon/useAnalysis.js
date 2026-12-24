"use client";

import { useEffect, useRef, useState } from "react";
import {
  analyzeVilla,
  previewDrive,
} from "@/app/services/villaOtomasyon.service";
import { checkUrl, errorText, formPatch, period, MiB } from "./shared";

const initial = {
  url: "",
  info: true,
  price: true,
  mode: "ical",
  ical: "",
  drive: "",
};

export default function useAnalysis({ formRef, setTab, setError }) {
  const [source, setSource] = useState(initial);
  const [analyzedUrl, setAnalyzedUrl] = useState("");
  const [driveUrl, setDriveUrl] = useState("");
  const [files, setFiles] = useState([]);
  const [local, setLocal] = useState([]);
  const [prices, setPrices] = useState([]);
  const [blocks, setBlocks] = useState([]);
  const [notes, setNotes] = useState([]);
  const [unmatched, setUnmatched] = useState([]);
  const [busy, setBusy] = useState("");
  const [notice, setNotice] = useState("");
  const current = useRef(null);

  useEffect(() => () => current.current?.abort(), []);

  function update(key, value) {
    if (key === "drive" && value.trim() !== driveUrl) {
      setDriveUrl("");
      setFiles([]);
    }
    setError("");
    setNotice("");
    setSource((prev) => ({ ...prev, [key]: value }));
  }

  async function analyze(kind = "all") {
    if (current.current) return;

    const url = source.url.trim();
    const drive = source.drive.trim();
    const web = kind !== "drive";
    const scan =
      kind === "drive" || (kind === "all" && drive && drive !== driveUrl);
    const info = kind === "all" && source.info;
    const price = kind === "all" && source.price;
    const calendar = web && source.mode === "web";

    setError("");
    setNotice("");
    if (web && !checkUrl(url)) {
      document.getElementById("listing-url")?.focus();
      return setError("Geçerli bir HTTPS ilan bağlantısı gir.");
    }
    if (web && !info && !price && !calendar) {
      return setError("İlandan almak istediğin en az bir bölüm seç.");
    }
    if (scan && !checkUrl(drive, true)) {
      document.getElementById("drive-url")?.focus();
      return setError("Google Drive klasörünün paylaşım bağlantısını gir.");
    }

    const replace =
      (price && prices.length) ||
      (calendar && blocks.length) ||
      (scan && files.length);
    if (
      replace &&
      !window.confirm(
        "Yeniden getirilen listeler mevcut satırların ve seçimlerin yerine geçecek. Devam edilsin mi?",
      )
    )
      return;

    const controller = new AbortController();
    current.current = controller;
    const { signal } = controller;
    setBusy(web ? (scan ? "both" : "web") : "drive");
    const messages = [];
    const errors = [];

    async function readPage() {
      const result = await analyzeVilla(
        {
          url,
          bilgileriCek: info,
          fiyatlariCek: price,
          takvimiCek: calendar,
        },
        signal,
      );

      if (signal.aborted) return;
      if (
        !result?.bilgiler &&
        !Array.isArray(result?.fiyatlar) &&
        !Array.isArray(result?.blokeler)
      ) {
        throw new Error("İlan yanıtı okunamadı.");
      }
      const warnings = [...(result.uyarilar || [])];
      setAnalyzedUrl(result.kaynakUrl || url);

      if (info) {
        const patch = formPatch(result);
        const kept = formRef.current.fill(patch);
        const count = Object.keys(patch).length - kept.length;
        messages.push(count + " form alanı dolduruldu");
        if (kept.length)
          messages.push(kept.length + " elle düzenlenen alan korundu");
        setUnmatched(result.eslesmeyenOzellikler || []);
        if (
          result.bilgiler?.havuzlar?.some((p) => !p.en || !p.boy || !p.derinlik)
        ) {
          warnings.unshift(
            "Ölçüleri eksik havuzların bilgilerini tamamla veya bu havuzları formdan kaldır.",
          );
        }
      }
      function importList(items, setter, existing, label) {
        if (items?.length) {
          setter(items.map(period));
          messages.push(items.length + " " + label + " bulundu");
        } else {
          messages.push(
            label +
              " bulunamadı" +
              (existing.length ? ", mevcut satırlar korundu" : ""),
          );
        }
      }
      if (price) importList(result.fiyatlar, setPrices, prices, "fiyat dönemi");
      if (calendar) importList(result.blokeler, setBlocks, blocks, "bloke");
      setNotes((old) => [
        ...new Set([...(kind === "calendar" ? old : []), ...warnings]),
      ]);
      setTab(info ? "info" : price ? "price" : "web");
    }

    async function readFolder() {
      const data = await previewDrive(drive, signal);
      if (signal.aborted) return;
      if (!Array.isArray(data?.dosyalar))
        throw new Error("Klasör yanıtı okunamadı.");

      const unique = [
        ...new Map(data.dosyalar.map((file) => [file.id, file])).values(),
      ];
      let size = 0;
      let count = 0;
      const items = unique.map((file) => {
        const bytes = Number(file.boyut) || 0;
        const included = local.length + count < 99 && size + bytes <= 500 * MiB;
        if (included) {
          size += bytes;
          count++;
        }
        return { ...file, selected: included };
      });
      setDriveUrl(drive);
      setFiles(items);
      messages.push(
        items.length + " Drive fotoğrafından " + count + " seçildi",
      );
      if (!web) setTab("photos");
    }

    try {
      const jobs = [];
      if (web)
        jobs.push(
          readPage().catch((e) => errors.push("İlan — " + errorText(e))),
        );
      if (scan)
        jobs.push(
          readFolder().catch((e) => errors.push("Drive — " + errorText(e))),
        );
      await Promise.all(jobs);
      if (!signal.aborted) {
        setNotice(messages.join(" · "));
        setError(errors.join(" · "));
      }
    } finally {
      if (current.current === controller) {
        current.current = null;
        setBusy("");
      }
    }
  }

  function cancel() {
    current.current?.abort();
    setNotice("Bekleyen istekler durduruldu. Alınmış veriler korundu.");
  }

  return {
    source,
    update,
    analyze,
    cancel,
    busy,
    notice,
    setNotice,
    notes,
    unmatched,
    analyzedUrl,
    driveUrl,
    prices,
    setPrices,
    blocks,
    setBlocks,
    files,
    setFiles,
    local,
    setLocal,
  };
}
