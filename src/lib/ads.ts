// AdSense ayarları ortam değişkenlerinden okunur. Yayıncı kimliği verilmezse hiçbir reklam kodu yüklenmez.
//   NEXT_PUBLIC_ADSENSE_CLIENT=ca-pub-5756955231887323
//   NEXT_PUBLIC_ADSENSE_SLOT_ICERIK / _ARAC / _ANASAYFA  (isteğe bağlı; boşsa yalnızca otomatik reklamlar çalışır)

export const ADSENSE_CLIENT = process.env.NEXT_PUBLIC_ADSENSE_CLIENT?.trim() || "";

export const AD_SLOTS = {
  icerik: process.env.NEXT_PUBLIC_ADSENSE_SLOT_ICERIK?.trim() || "",
  arac: process.env.NEXT_PUBLIC_ADSENSE_SLOT_ARAC?.trim() || "",
  anasayfa: process.env.NEXT_PUBLIC_ADSENSE_SLOT_ANASAYFA?.trim() || "",
} as const;

export type AdPlacement = keyof typeof AD_SLOTS;

// Çerez tercihi
export const CONSENT_KEY = "pi_cerez";
export type Consent = { analitik: boolean; reklam: boolean; tarih: string };

export function parseConsent(raw: string | null | undefined): Consent | null {
  if (!raw) return null;
  try {
    const c = JSON.parse(raw);
    if (typeof c?.reklam === "boolean" && typeof c?.analitik === "boolean") return c as Consent;
  } catch {
    /* bozuk kayıt */
  }
  return null;
}
