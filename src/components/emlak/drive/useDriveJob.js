"use client";

import { useEffect, useRef, useState } from "react";
import { applyDrive, getDriveJob } from "@/app/services/villaOtomasyon.service";

export function driveError(error, fallback) {
  const data = error?.response?.data;
  if (error?.code === "ECONNABORTED") return "Sunucu zamanında yanıt vermedi.";
  if (typeof data === "string" && !data.includes("<"))
    return data.slice(0, 300);
  return data?.message || data?.title || fallback;
}

function remember(key, id) {
  try {
    if (id) sessionStorage.setItem(key, String(id));
    else sessionStorage.removeItem(key);
  } catch {
    // Oturum depolaması kapalıysa bu sekmede bellekte izlemeye devam edilir.
  }
}

const terminal = new Set(["Tamamlandi", "KismiBasarili", "Basarisiz"]);

export default function useDriveJob({ emlakId, setBusy, setSource, refresh }) {
  const storageKey = "emlak-drive-is-" + emlakId;
  const [jobId, setJobId] = useState(null);
  const [job, setJob] = useState(null);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const locked = useRef(false);
  const mounted = useRef(false);

  useEffect(() => {
    mounted.current = true;
    let disposed = false;

    // Sadece iş kimliğini sakla. Klasör linki ve dosya adları kaydedilmez.
    queueMicrotask(() => {
      if (disposed || locked.current) return;
      let id;
      try {
        id = sessionStorage.getItem(storageKey);
      } catch {
        return;
      }
      if (!id || !/^[a-zA-Z0-9_-]+$/.test(id)) return;
      locked.current = true;
      setBusy(true);
      setSource("drive");
      setJobId(id);
    });

    return () => {
      disposed = true;
      mounted.current = false;
    };
  }, [storageKey, setBusy, setSource]);

  useEffect(() => {
    if (!jobId) return;
    const controller = new AbortController();
    const { signal } = controller;
    let timer;
    let failures = 0;

    async function finish() {
      remember(storageKey, null);
      await refresh();
      if (signal.aborted) return;
      locked.current = false;
      setBusy(false);
      setJobId(null);
    }

    async function poll() {
      try {
        const state = await getDriveJob(jobId, signal);
        if (signal.aborted) return;

        if (
          !state?.durum ||
          (state.emlakId != null && Number(state.emlakId) !== emlakId)
        ) {
          setError(
            "Aktarım kaydı bu villayla eşleştirilemedi. Galeriyi kontrol et.",
          );
          await finish();
          return;
        }
        failures = 0;
        setJob(state);
        if (terminal.has(state.durum)) {
          await finish();
          return;
        }
        if (!["Bekliyor", "Isleniyor"].includes(state.durum)) {
          setError(
            "İş durumu tanınamadı. Aktarım sunucuda devam ediyor olabilir.",
          );
          return;
        }
        timer = setTimeout(poll, 2500);
      } catch (err) {
        if (signal.aborted) return;
        if (err.response?.status === 404) {
          setError(
            "Aktarım kaydı bulunamadı. Tekrar göndermeden önce galeriyi kontrol et.",
          );
          await finish();
          return;
        }
        if (++failures <= 2) {
          timer = setTimeout(poll, 3000 * failures);
          return;
        }
        setError("Durum alınamadı. Aktarım sunucuda devam ediyor olabilir.");
      }
    }

    poll();
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [emlakId, jobId, storageKey, setBusy, refresh, retry]);

  async function start(driveUrl, dosyaIds) {
    if (locked.current || !dosyaIds.length) return false;
    locked.current = true;
    setBusy(true);
    setError("");
    setJob(null);

    try {
      const response = await applyDrive(emlakId, { driveUrl, dosyaIds });
      const id =
        typeof response === "string"
          ? response
          : (response?.id ?? response?.jobId ?? response?.isId);
      if (!id || !/^[a-zA-Z0-9_-]+$/.test(String(id))) throw new Error();
      remember(storageKey, id);
      if (mounted.current) {
        setJobId(id);
        if (response?.durum) setJob(response);
      }
      return true;
    } catch (err) {
      locked.current = false;
      if (mounted.current) {
        setBusy(false);
        const ambiguous = !err.response || err.response.status >= 500;
        setError(
          driveError(err, "Aktarım başlatılamadı.") +
            (ambiguous ? " Yeniden göndermeden önce galeriyi kontrol et." : ""),
        );
      }
      return false;
    }
  }

  function checkAgain() {
    setError("");
    setRetry((value) => value + 1);
  }

  function stopTracking() {
    if (
      !window.confirm(
        "Takibi bırakmak sunucudaki aktarımı durdurmaz. Devam edilsin mi?",
      )
    )
      return;
    remember(storageKey, null);
    locked.current = false;
    setJobId(null);
    setJob(null);
    setBusy(false);
    setError(
      "Takip bırakıldı. Yeni bir aktarım öncesinde galeriyi kontrol et.",
    );
    refresh();
  }

  function reset() {
    if (locked.current) return;
    setError("");
    setJob(null);
  }

  return {
    start,
    job,
    error,
    canRetry: Boolean(error && jobId),
    checkAgain,
    stopTracking,
    reset,
  };
}
