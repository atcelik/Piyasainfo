"use client";

import { useEffect, useRef, useState } from "react";
import type { Quote } from "@/lib/market/types";

/**
 * Sunucudan gelen ilk fiyatları alır ve belirli aralıklarla /api/quotes üzerinden yeniler.
 * Sekme arka plandayken istek atmaz.
 */
export function useLiveQuotes(initial: Quote[], intervalMs = 30_000): Quote[] {
  const [quotes, setQuotes] = useState(initial);
  const ids = useRef(initial.map((q) => q.id).join(","));

  useEffect(() => {
    ids.current = initial.map((q) => q.id).join(",");
    setQuotes(initial);
  }, [initial]);

  useEffect(() => {
    if (!ids.current) return;
    let stopped = false;
    async function tick() {
      if (document.visibilityState !== "visible") return;
      try {
        const res = await fetch(`/api/quotes?ids=${encodeURIComponent(ids.current)}`, { cache: "no-store" });
        if (!res.ok) return;
        const json = (await res.json()) as { quotes: Quote[] };
        if (!stopped && Array.isArray(json.quotes)) {
          setQuotes((prev) => {
            const next = new Map(json.quotes.map((q) => [q.id, q]));
            // Yeni veri gelmeyen (null) sembollerde eski değeri koru
            return prev.map((p) => {
              const n = next.get(p.id);
              return n && n.price != null ? { ...n, spark: n.spark ?? p.spark } : p;
            });
          });
        }
      } catch {
        /* ağ hatası: bir sonraki turda tekrar dene */
      }
    }
    const t = setInterval(tick, intervalMs);
    const onVis = () => document.visibilityState === "visible" && tick();
    document.addEventListener("visibilitychange", onVis);
    return () => {
      stopped = true;
      clearInterval(t);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [intervalMs]);

  return quotes;
}

/** Fiyat değiştiğinde kısa süreli renk vurgusu için sınıf döner */
export function useFlash(value: number | null | undefined): string {
  const prev = useRef(value);
  const [cls, setCls] = useState("");
  useEffect(() => {
    if (prev.current != null && value != null && value !== prev.current) {
      setCls(value > prev.current ? "flash-up" : "flash-down");
      const t = setTimeout(() => setCls(""), 1200);
      prev.current = value;
      return () => clearTimeout(t);
    }
    prev.current = value;
  }, [value]);
  return cls;
}
