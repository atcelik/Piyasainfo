// Ham API yanıtlarını iç veri tiplerine dönüştüren saf fonksiyonlar.
// Ağ erişimi içermez; tests/ klasöründe birim testleri vardır.

import type { ChartPoint, TcmbRate, TcmbTable } from "./types";

export type YahooParsed = {
  price: number | null;
  prevClose: number | null;
  open: number | null;
  high: number | null;
  low: number | null;
  volume: number | null;
  currency: string | null;
  time: number | null;
  points: ChartPoint[];
};

function num(v: unknown): number | null {
  if (typeof v === "number" && Number.isFinite(v)) return v;
  if (typeof v === "string" && v.trim() !== "") {
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  }
  return null;
}

/** Yahoo Finance v8 chart yanıtını çözer. */
export function parseYahooChart(json: unknown): YahooParsed | null {
  const result = (json as { chart?: { result?: unknown[] } })?.chart?.result?.[0] as
    | {
        meta?: Record<string, unknown>;
        timestamp?: number[];
        indicators?: { quote?: { close?: (number | null)[]; open?: (number | null)[]; high?: (number | null)[]; low?: (number | null)[]; volume?: (number | null)[] }[] };
      }
    | undefined;
  if (!result?.meta) return null;
  const meta = result.meta;
  const ts = result.timestamp ?? [];
  const q = result.indicators?.quote?.[0] ?? {};
  const closes = q.close ?? [];

  const points: ChartPoint[] = [];
  for (let i = 0; i < ts.length; i++) {
    const v = closes[i];
    if (typeof v === "number" && Number.isFinite(v)) points.push({ t: ts[i] * 1000, v });
  }

  const price = num(meta.regularMarketPrice) ?? (points.length ? points[points.length - 1].v : null);
  const prevClose = num(meta.previousClose) ?? num(meta.chartPreviousClose);

  const highs = (q.high ?? []).filter((x): x is number => typeof x === "number");
  const lows = (q.low ?? []).filter((x): x is number => typeof x === "number");
  const opens = (q.open ?? []).filter((x): x is number => typeof x === "number");

  return {
    price,
    prevClose,
    open: num(meta.regularMarketOpen) ?? (opens.length ? opens[0] : null),
    high: num(meta.regularMarketDayHigh) ?? (highs.length ? Math.max(...highs) : null),
    low: num(meta.regularMarketDayLow) ?? (lows.length ? Math.min(...lows) : null),
    volume: num(meta.regularMarketVolume),
    currency: typeof meta.currency === "string" ? meta.currency : null,
    time: num(meta.regularMarketTime) != null ? (num(meta.regularMarketTime) as number) * 1000 : null,
    points,
  };
}

function tag(block: string, name: string): string | null {
  const m = block.match(new RegExp(`<${name}>([^<]*)</${name}>`));
  return m ? m[1].trim() : null;
}

/** TCMB today.xml (gösterge niteliğindeki kurlar) çözümleyicisi. */
export function parseTcmbXml(xml: string): TcmbTable | null {
  const head = xml.match(/<Tarih_Date[^>]*Tarih="([^"]+)"[^>]*>/);
  if (!head) return null;
  const bulletin = xml.match(/Bulten_No="([^"]+)"/)?.[1] ?? null;
  const rates: TcmbRate[] = [];
  const re = /<Currency\b[^>]*CurrencyCode="([A-Z]{3})"[^>]*>([\s\S]*?)<\/Currency>/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(xml))) {
    const [, code, body] = m;
    const p = (s: string | null) => (s ? num(s.replace(",", ".")) : null);
    rates.push({
      code,
      name: tag(body, "Isim") ?? code,
      unit: p(tag(body, "Unit")) ?? 1,
      forexBuying: p(tag(body, "ForexBuying")),
      forexSelling: p(tag(body, "ForexSelling")),
      banknoteBuying: p(tag(body, "BanknoteBuying")),
      banknoteSelling: p(tag(body, "BanknoteSelling")),
    });
  }
  return { date: head[1], bulletin, rates };
}

export type BinanceTicker = {
  symbol: string;
  price: number | null;
  change: number | null;
  changePct: number | null;
  high: number | null;
  low: number | null;
  volumeQuote: number | null;
  closeTime: number | null;
};

/** Binance /api/v3/ticker/24hr yanıtını çözer (tekil veya dizi). */
export function parseBinanceTickers(json: unknown): BinanceTicker[] {
  const arr = Array.isArray(json) ? json : json ? [json] : [];
  return arr
    .filter((x): x is Record<string, unknown> => !!x && typeof x === "object" && typeof (x as { symbol?: unknown }).symbol === "string")
    .map((x) => ({
      symbol: x.symbol as string,
      price: num(x.lastPrice),
      change: num(x.priceChange),
      changePct: num(x.priceChangePercent),
      high: num(x.highPrice),
      low: num(x.lowPrice),
      volumeQuote: num(x.quoteVolume),
      closeTime: num(x.closeTime),
    }));
}

/** Değişim ve yüzde değişimi hesaplar. */
export function computeChange(price: number | null, prevClose: number | null): { change: number | null; changePct: number | null } {
  if (price == null || prevClose == null || prevClose === 0) return { change: null, changePct: null };
  const change = price - prevClose;
  return { change, changePct: (change / prevClose) * 100 };
}

/** İki varlığın çarpımından türetilen fiyatın yüzde değişimi: (1+a)(1+b)-1 */
export function combinePct(a: number | null, b: number | null): number | null {
  if (a == null || b == null) return null;
  return ((1 + a / 100) * (1 + b / 100) - 1) * 100;
}

/** Diziyi en fazla n noktaya seyreltir (grafik ve sparkline için). */
export function downsample<T>(arr: T[], n: number): T[] {
  if (arr.length <= n) return arr;
  const step = (arr.length - 1) / (n - 1);
  const out: T[] = [];
  for (let i = 0; i < n; i++) out.push(arr[Math.round(i * step)]);
  return out;
}
