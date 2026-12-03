// İnternet erişimi olmadan sitenin çalışabilmesi için deterministik örnek veri üretir.
// MARKET_DATA_MODE=demo olduğunda kullanılır; arayüzde "Demo veri" uyarısı gösterilir.

import type { ChartPoint, ChartRange, TcmbTable } from "./types";

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function rng(seed: number) {
  let a = seed || 1;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const RANGE_CFG: Record<ChartRange, { n: number; stepMs: number; vol: number }> = {
  "1d": { n: 96, stepMs: 5 * 60_000, vol: 0.0012 },
  "5d": { n: 80, stepMs: 30 * 60_000, vol: 0.003 },
  "1mo": { n: 120, stepMs: 6 * 3600_000, vol: 0.006 },
  "3mo": { n: 90, stepMs: 24 * 3600_000, vol: 0.012 },
  "1y": { n: 250, stepMs: 24 * 3600_000, vol: 0.014 },
  "5y": { n: 260, stepMs: 7 * 24 * 3600_000, vol: 0.03 },
};

/** Son noktası bugünkü demo fiyata denk gelen rastgele yürüyüş serisi */
export function demoSeries(id: string, base: number, range: ChartRange, now = Date.now()): ChartPoint[] {
  const cfg = RANGE_CFG[range];
  const r = rng(hash(`${id}:${range}`));
  const raw: number[] = [1];
  for (let i = 1; i < cfg.n; i++) {
    const drift = range === "5y" || range === "1y" ? 0.002 : 0;
    raw.push(raw[i - 1] * (1 + drift + (r() - 0.5) * 2 * cfg.vol));
  }
  const last = demoQuote(id, base, now).price;
  const k = last / raw[raw.length - 1];
  const end = Math.floor(now / cfg.stepMs) * cfg.stepMs;
  return raw.map((v, i) => ({ t: end - (cfg.n - 1 - i) * cfg.stepMs, v: v * k }));
}

/** Dakikada bir hafifçe değişen demo fiyat */
export function demoQuote(id: string, base: number, now = Date.now()) {
  const day = Math.floor(now / 86_400_000);
  const minute = Math.floor(now / 60_000);
  const rd = rng(hash(`${id}:d${day}`));
  const changePct = (rd() - 0.45) * 4; // yaklaşık -%1.8 ile +%2.2 arası
  const prevClose = base;
  const rm = rng(hash(`${id}:m${minute}`));
  const price = prevClose * (1 + changePct / 100) * (1 + (rm() - 0.5) * 0.0008);
  return { price, prevClose, change: price - prevClose, changePct: ((price - prevClose) / prevClose) * 100 };
}

export function demoTcmb(rates: { code: string; name: string; base: number; unit?: number }[]): TcmbTable {
  const d = new Date();
  const date = `${String(d.getDate()).padStart(2, "0")}.${String(d.getMonth() + 1).padStart(2, "0")}.${d.getFullYear()}`;
  return {
    date,
    bulletin: "demo",
    rates: rates.map(({ code, name, base, unit = 1 }) => {
      const v = base * unit;
      return {
        code,
        name,
        unit,
        forexBuying: v * 0.9985,
        forexSelling: v * 1.0015,
        banknoteBuying: v * 0.9975,
        banknoteSelling: v * 1.0035,
      };
    }),
  };
}
