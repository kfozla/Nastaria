"use client";

import { useEffect, useState } from "react";
import { extractList, getErrorMessage } from "@/utils/apiResponse";

function defaultError(err) {
  return getErrorMessage(err, "Arama sonuçları alınamadı.");
}

export function useSearchResults(
  query,
  enabled,
  search,
  formatError = defaultError,
) {
  const [result, setResult] = useState(null);
  const term = query.trim();
  const active = enabled && term.length >= 2;
  const current = active && result?.term === term ? result : null;

  useEffect(() => {
    if (!active) return;
    const controller = new AbortController();
    const { signal } = controller;
    const timer = setTimeout(async () => {
      try {
        const data = await search(term, signal);
        if (!signal.aborted) setResult({ term, items: extractList(data) });
      } catch (err) {
        if (!signal.aborted) setResult({ term, error: formatError(err) });
      }
    }, 300);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [term, active, search, formatError]);

  return {
    results: current?.items ?? [],
    loading: active && !current,
    error: current?.error ?? "",
    clearResults: () => setResult(null),
  };
}
