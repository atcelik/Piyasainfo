"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ADSENSE_CLIENT, CONSENT_KEY, parseConsent, type Consent } from "@/lib/ads";

export const OPEN_CONSENT_EVENT = "pi:cerez-tercihleri";

function save(c: Omit<Consent, "tarih">): boolean {
  const v: Consent = { ...c, tarih: new Date().toISOString() };
  try {
    localStorage.setItem(CONSENT_KEY, JSON.stringify(v));
  } catch {
    /* gizli sekme */
  }
  // Reklam betiği bir kez yüklendiği için tercih değişince sayfa yenilenir
  if (ADSENSE_CLIENT) {
    window.location.reload();
    return true;
  }
  return false;
}

export function ConsentBanner() {
  const [open, setOpen] = useState(false);
  const [detail, setDetail] = useState(false);
  const [analitik, setAnalitik] = useState(false);
  const [reklam, setReklam] = useState(false);

  useEffect(() => {
    let c: Consent | null = null;
    try {
      c = parseConsent(localStorage.getItem(CONSENT_KEY));
    } catch {
      /* erişilemiyor */
    }
    if (!c) setOpen(true);
    else {
      setAnalitik(c.analitik);
      setReklam(c.reklam);
    }
    const reopen = () => {
      setDetail(true);
      setOpen(true);
    };
    window.addEventListener(OPEN_CONSENT_EVENT, reopen);
    return () => window.removeEventListener(OPEN_CONSENT_EVENT, reopen);
  }, []);

  if (!open) return null;
  return (
    <div role="dialog" aria-modal="false" aria-labelledby="cerez-baslik" className="fixed inset-x-0 bottom-0 z-50 p-3 sm:p-4">
      <div className="mx-auto max-w-3xl rounded-2xl border border-border bg-surface p-4 shadow-2xl sm:p-5">
        <h2 id="cerez-baslik" className="text-base font-extrabold">Çerez tercihleriniz</h2>
        <p className="mt-1 text-sm text-muted">
          Sitenin çalışması için gerekli çerezleri kullanıyoruz. İzin verirseniz ziyaret istatistikleri ve size göre
          reklamlar için ek çerezler de kullanılır. Ayrıntılar: <Link href="/cerez-politikasi" className="font-semibold text-accent hover:underline">Çerez Politikası</Link>.
        </p>
        {detail && (
          <div className="mt-3 space-y-2 text-sm">
            <label className="flex items-start gap-3 rounded-xl bg-surface-2 p-3 opacity-80">
              <input type="checkbox" checked disabled className="mt-1 size-4" />
              <span><b>Zorunlu</b><span className="block text-muted">Tema ve çerez tercihinizin hatırlanması. Kapatılamaz.</span></span>
            </label>
            <label className="flex cursor-pointer items-start gap-3 rounded-xl bg-surface-2 p-3">
              <input type="checkbox" checked={analitik} onChange={(e) => setAnalitik(e.target.checked)} className="mt-1 size-4 accent-[var(--accent)]" />
              <span><b>İstatistik</b><span className="block text-muted">Hangi sayfaların okunduğunu anonim olarak ölçer.</span></span>
            </label>
            <label className="flex cursor-pointer items-start gap-3 rounded-xl bg-surface-2 p-3">
              <input type="checkbox" checked={reklam} onChange={(e) => setReklam(e.target.checked)} className="mt-1 size-4 accent-[var(--accent)]" />
              <span><b>Kişiselleştirilmiş reklam</b><span className="block text-muted">Google ilgi alanlarınıza göre reklam gösterir. Kapalıyken de reklam görünür, ancak kişiselleştirilmez.</span></span>
            </label>
          </div>
        )}
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" onClick={() => save({ analitik: true, reklam: true }) || setOpen(false)} className="h-10 rounded-xl bg-accent px-4 text-sm font-bold text-white">Tümünü kabul et</button>
          <button type="button" onClick={() => save({ analitik: false, reklam: false }) || setOpen(false)} className="h-10 rounded-xl border border-border px-4 text-sm font-bold">Yalnızca zorunlu</button>
          {detail ? (
            <button type="button" onClick={() => save({ analitik, reklam }) || setOpen(false)} className="h-10 rounded-xl border border-border px-4 text-sm font-bold">Seçimimi kaydet</button>
          ) : (
            <button type="button" onClick={() => setDetail(true)} className="h-10 px-2 text-sm font-semibold text-muted underline-offset-2 hover:underline">Tercihleri yönet</button>
          )}
        </div>
      </div>
    </div>
  );
}

export function ConsentLink({ className = "" }: { className?: string }) {
  return (
    <button type="button" onClick={() => window.dispatchEvent(new Event(OPEN_CONSENT_EVENT))} className={className}>
      Çerez tercihleri
    </button>
  );
}
