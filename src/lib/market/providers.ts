// Harici veri sağlayıcıları. Hepsi sunucu tarafında çalışır ve Next.js fetch önbelleğini kullanır.
// Bir sağlayıcı hata verirse null döner; arayüz "veri alınamadı" durumunu gösterir.

import type { ChartRange, TcmbTable } from "./types";
import { parseBinanceTickers, parseTcmbXml, parseYahooChart, type BinanceTicker, type YahooParsed } from "./parsers";

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36";

type FetchOpts = { revalidate: number; headers?: Record<string, string>; timeoutMs?: number };

async function fetchText(url: string, opts: FetchOpts): Promise<string | null> {
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": UA, Accept: "*/*", ...opts.headers },
      next: { revalidate: opts.revalidate },
      signal: AbortSignal.timeout(opts.timeoutMs ?? 8000),
    });
    if (!res.ok) {
      console.warn(`[market] ${res.status} ${url}`);
      return null;
    }
    return await res.text();
  } catch (err) {
    console.warn(`[market] hata ${url}: ${(err as Error).message}`);
    return null;
  }
}

async function fetchJson<T = unknown>(url: string, opts: FetchOpts): Promise<T | null> {
  const text = await fetchText(url, { ...opts, headers: { Accept: "application/json", ...opts.headers } });
  if (text == null) return null;
  try {
    return JSON.parse(text) as T;
  } catch {
    return null;
  }
}

// ---------------- Yahoo Finance (resmi olmayan, gecikmeli) ----------------

const YAHOO_INTERVAL: Record<ChartRange, string> = {
  "1d": "5m",
  "5d": "30m",
  "1mo": "1h",
  "3mo": "1d",
  "1y": "1d",
  "5y": "1wk",
};

const YAHOO_REVALIDATE: Record<ChartRange, number> = {
  "1d": 60,
  "5d": 300,
  "1mo": 900,
  "3mo": 3600,
  "1y": 3600,
  "5y": 21600,
};

export async function yahooChart(symbol: string, range: ChartRange = "1d"): Promise<YahooParsed | null> {
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?range=${range}&interval=${YAHOO_INTERVAL[range]}&includePrePost=false`;
  const json = await fetchJson(url, { revalidate: YAHOO_REVALIDATE[range] });
  return json ? parseYahooChart(json) : null;
}

/** Birden fazla sembolü paralel ve sınırlı eşzamanlılıkla çeker. */
export async function yahooMany(symbols: string[], concurrency = 8): Promise<Map<string, YahooParsed | null>> {
  const out = new Map<string, YahooParsed | null>();
  let idx = 0;
  async function worker() {
    while (idx < symbols.length) {
      const s = symbols[idx++];
      out.set(s, await yahooChart(s, "1d"));
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, symbols.length) }, worker));
  return out;
}

// ---------------- Binance (kripto, yedek USD/TRY) ----------------

export async function binanceTickers(symbols: string[]): Promise<BinanceTicker[]> {
  if (!symbols.length) return [];
  const param = encodeURIComponent(JSON.stringify(symbols));
  const json = await fetchJson(`https://data-api.binance.vision/api/v3/ticker/24hr?symbols=${param}`, { revalidate: 30 });
  return json ? parseBinanceTickers(json) : [];
}

// ---------------- TCMB gösterge niteliğindeki kurlar ----------------

export async function tcmbToday(): Promise<TcmbTable | null> {
  const xml = await fetchText("https://www.tcmb.gov.tr/kurlar/today.xml", { revalidate: 1800 });
  return xml ? parseTcmbXml(xml) : null;
}

// ---------------- CoinGecko ----------------

export type CoinGeckoMarket = {
  id: string;
  symbol: string;
  name: string;
  image: string;
  current_price: number | null;
  market_cap: number | null;
  market_cap_rank: number | null;
  total_volume: number | null;
  price_change_percentage_24h: number | null;
  sparkline_in_7d?: { price: number[] };
};

export async function coingeckoMarkets(perPage = 50): Promise<CoinGeckoMarket[] | null> {
  const key = process.env.COINGECKO_API_KEY;
  const url = `https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=${perPage}&page=1&sparkline=true&price_change_percentage=24h`;
  const json = await fetchJson<CoinGeckoMarket[]>(url, {
    revalidate: 120,
    headers: key ? { "x-cg-demo-api-key": key } : undefined,
  });
  return Array.isArray(json) ? json : null;
}
