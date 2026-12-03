// Türkçe sayı ve tarih biçimlendirme yardımcıları (bağımlılıksız)

const cache = new Map<string, Intl.NumberFormat>();

function nf(min: number, max: number, extra: Intl.NumberFormatOptions = {}): Intl.NumberFormat {
  const key = `${min}-${max}-${JSON.stringify(extra)}`;
  let f = cache.get(key);
  if (!f) {
    f = new Intl.NumberFormat("tr-TR", { minimumFractionDigits: min, maximumFractionDigits: max, ...extra });
    cache.set(key, f);
  }
  return f;
}

/** Fiyatın büyüklüğüne göre uygun ondalık basamak sayısını seçer. */
export function autoDecimals(value: number): number {
  const a = Math.abs(value);
  if (a === 0) return 2;
  if (a >= 1000) return 2;
  if (a >= 1) return a >= 100 ? 2 : 4;
  if (a >= 0.01) return 4;
  return 6;
}

export function formatNumber(value: number | null | undefined, decimals?: number): string {
  if (value == null || !Number.isFinite(value)) return "—";
  const d = decimals ?? autoDecimals(value);
  return nf(d, d).format(value);
}

export function formatCurrency(value: number | null | undefined, currency: "TRY" | "USD" | "EUR" = "TRY", decimals = 2): string {
  if (value == null || !Number.isFinite(value)) return "—";
  const symbol = currency === "TRY" ? "₺" : currency === "USD" ? "$" : "€";
  const s = nf(decimals, decimals).format(value);
  return currency === "TRY" ? `${s} ${symbol}` : `${symbol}${s}`;
}

export function formatPercent(value: number | null | undefined, decimals = 2, withSign = true): string {
  if (value == null || !Number.isFinite(value)) return "—";
  const s = nf(decimals, decimals).format(Math.abs(value));
  const sign = value > 0 ? "+" : value < 0 ? "-" : "";
  return `${withSign ? sign : value < 0 ? "-" : ""}%${s}`;
}

export function formatSigned(value: number | null | undefined, decimals?: number): string {
  if (value == null || !Number.isFinite(value)) return "—";
  const d = decimals ?? autoDecimals(value);
  const s = nf(d, d).format(Math.abs(value));
  return value > 0 ? `+${s}` : value < 0 ? `-${s}` : s;
}

/** 1.234.567 -> "1,23 Mn" gibi kısaltmalar */
export function formatCompact(value: number | null | undefined, decimals = 2): string {
  if (value == null || !Number.isFinite(value)) return "—";
  const a = Math.abs(value);
  const units: [number, string][] = [
    [1e12, "Tn"],
    [1e9, "Mr"],
    [1e6, "Mn"],
    [1e3, "B"],
  ];
  for (const [n, u] of units) {
    if (a >= n) return `${nf(decimals, decimals).format(value / n)} ${u}`;
  }
  return nf(0, decimals).format(value);
}

export type Direction = "up" | "down" | "flat";

export function direction(change: number | null | undefined): Direction {
  if (change == null || !Number.isFinite(change) || change === 0) return "flat";
  return change > 0 ? "up" : "down";
}

export function changeColor(change: number | null | undefined): string {
  const d = direction(change);
  return d === "up" ? "text-up" : d === "down" ? "text-down" : "text-muted";
}

export function changeBadge(change: number | null | undefined): string {
  const d = direction(change);
  return d === "up" ? "bg-up-soft text-up" : d === "down" ? "bg-down-soft text-down" : "bg-surface-2 text-muted";
}

const TZ = "Europe/Istanbul";

export function formatDate(input: string | number | Date, opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "long", year: "numeric" }): string {
  const d = input instanceof Date ? input : new Date(input);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("tr-TR", { timeZone: TZ, ...opts }).format(d);
}

export function formatTime(input: string | number | Date): string {
  return formatDate(input, { hour: "2-digit", minute: "2-digit" });
}

export function formatDateTime(input: string | number | Date): string {
  return formatDate(input, { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

/** Türkçe karakterleri sadeleştirip URL'ye uygun slug üretir. */
export function slugify(text: string): string {
  const map: Record<string, string> = { ç: "c", ğ: "g", ı: "i", i: "i", ö: "o", ş: "s", ü: "u", Ç: "c", Ğ: "g", İ: "i", I: "i", Ö: "o", Ş: "s", Ü: "u" };
  return text
    .replace(/[çğıiöşüÇĞİIÖŞÜ]/g, (c) => map[c] ?? c)
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Türkçe "tr-TR" giriş metnini sayıya çevirir: "1.234,56" -> 1234.56 */
export function parseTrNumber(input: string): number {
  const s = input.trim().replace(/\s/g, "");
  if (!s) return NaN;
  if (s.includes(",")) return Number(s.replace(/\./g, "").replace(",", "."));
  // Sadece nokta varsa: birden fazla nokta veya 3 haneli grup -> binlik ayırıcı
  if (/^\d{1,3}(\.\d{3})+$/.test(s)) return Number(s.replace(/\./g, ""));
  return Number(s);
}
