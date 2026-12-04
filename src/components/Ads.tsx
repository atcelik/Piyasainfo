"use client";

import { useEffect, useRef } from "react";
import { AD_SLOTS, ADSENSE_CLIENT, CONSENT_KEY, parseConsent, type AdPlacement } from "@/lib/ads";

declare global {
  interface Window {
    adsbygoogle?: unknown[] & { requestNonPersonalizedAds?: number; pauseAdRequests?: number };
  }
}

function personalizedAllowed(): boolean {
  try {
    return parseConsent(localStorage.getItem(CONSENT_KEY))?.reklam === true;
  } catch {
    return false;
  }
}

/**
 * AdSense betiği. Reklam çerezlerine izin verilmediyse kişiselleştirilmemiş reklam istenir.
 * Yayıncı kimliği tanımlı değilse hiçbir şey yüklemez.
 */
export function AdSenseScript() {
  useEffect(() => {
    if (!ADSENSE_CLIENT || document.getElementById("adsbygoogle-js")) return;
    window.adsbygoogle = window.adsbygoogle || ([] as unknown as Window["adsbygoogle"]);
    window.adsbygoogle!.requestNonPersonalizedAds = personalizedAllowed() ? 0 : 1;
    const s = document.createElement("script");
    s.id = "adsbygoogle-js";
    s.async = true;
    s.crossOrigin = "anonymous";
    s.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`;
    document.head.appendChild(s);
  }, []);
  return null;
}

/** Sayfa içi reklam alanı. İlgili slot kimliği tanımlı değilse hiç yer kaplamaz. */
export function AdSlot({ placement, className = "" }: { placement: AdPlacement; className?: string }) {
  const slot = AD_SLOTS[placement];
  const ref = useRef<HTMLModElement>(null);
  useEffect(() => {
    if (!ADSENSE_CLIENT || !slot || !ref.current || ref.current.dataset.adsbygoogleStatus) return;
    try {
      (window.adsbygoogle = window.adsbygoogle || ([] as unknown as Window["adsbygoogle"]))!.push({});
    } catch {
      /* reklam engelleyici */
    }
  }, [slot]);
  if (!ADSENSE_CLIENT || !slot) return null;
  return (
    <div className={`my-6 ${className}`} aria-label="Reklam">
      <div className="mb-1 text-center text-[10px] uppercase tracking-widest text-muted">Reklam</div>
      <ins ref={ref} className="adsbygoogle block min-h-[100px]" data-ad-client={ADSENSE_CLIENT} data-ad-slot={slot} data-ad-format="auto" data-full-width-responsive="true" />
    </div>
  );
}
