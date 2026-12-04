// Sayfaların kullandığı piyasa verisi servisi. Sağlayıcıları birleştirir, türetilmiş
// değerleri (gram altın vb.) hesaplar ve demo moduna geçişi yönetir.

import { cache } from "react";
import type { ChartData, ChartPoint, ChartRange, CryptoAsset, GoldItem, Instrument, Quote, TcmbTable } from "./types";
import { ALL_INSTRUMENTS, COMMODITIES, CRYPTO_MAJORS, FX, GRAMS_PER_OUNCE, getInstrument } from "./instruments";
import { binanceTickers, coingeckoMarkets, tcmbToday, yahooChart, yahooMany } from "./providers";
import { combinePct, computeChange, downsample } from "./parsers";
import { demoQuote, demoSeries, demoTcmb } from "./demo";
import { MAX_AGE, fresh, quotesFromSnapshot, readSnapshot, writeSnapshot } from "./snapshot";

export function isDemo(): boolean {
  return process.env.MARKET_DATA_MODE === "demo";
}

function emptyQuote(inst: Instrument, source: string): Quote {
  return {
    id: inst.id,
    name: inst.name,
    label: inst.label,
    price: null,
    change: null,
    changePct: null,
    updatedAt: null,
    source,
    href: inst.href,
    decimals: inst.decimals,
    currency: inst.currency,
  };
}

function demoQuoteFor(inst: Instrument): Quote {
  const q = demoQuote(inst.id, inst.demoBase);
  const spark = demoSeries(inst.id, inst.demoBase, "1d").map((p) => p.v);
  return {
    ...emptyQuote(inst, "Demo"),
    price: q.price,
    prevClose: q.prevClose,
    change: q.change,
    changePct: q.changePct,
    high: Math.max(...spark, q.price),
    low: Math.min(...spark, q.price),
    open: spark[0],
    updatedAt: Date.now(),
    spark: downsample(spark, 40),
  };
}

async function liveQuotes(insts: Instrument[]): Promise<Quote[]> {
  const cryptoInsts = insts.filter((i) => i.category === "crypto");
  const binance = cryptoInsts.length ? await binanceTickers(cryptoInsts.map((i) => `${i.id}USDT`)) : [];
  const bMap = new Map(binance.map((t) => [t.symbol, t]));

  const yahooNeeded = insts.filter((i) => !(i.category === "crypto" && bMap.get(`${i.id}USDT`)?.price != null));
  const yMap = await yahooMany(yahooNeeded.map((i) => i.yahoo));

  const quotes = insts.map((inst): Quote => {
    const b = inst.category === "crypto" ? bMap.get(`${inst.id}USDT`) : undefined;
    const y = yMap.get(inst.yahoo);
    if (b?.price != null) {
      return {
        ...emptyQuote(inst, "Binance"),
        price: b.price,
        change: b.change,
        changePct: b.changePct,
        high: b.high,
        low: b.low,
        prevClose: b.price != null && b.change != null ? b.price - b.change : null,
        volume: b.volumeQuote,
        updatedAt: b.closeTime ?? Date.now(),
        spark: y?.points.length ? downsample(y.points.map((p) => p.v), 40) : undefined,
      };
    }
    if (y?.price != null) {
      const { change, changePct } = computeChange(y.price, y.prevClose);
      return {
        ...emptyQuote(inst, "Yahoo Finance"),
        price: y.price,
        prevClose: y.prevClose,
        change,
        changePct,
        open: y.open,
        high: y.high,
        low: y.low,
        volume: y.volume,
        currency: inst.currency ?? y.currency ?? undefined,
        updatedAt: y.time ?? Date.now(),
        spark: y.points.length ? downsample(y.points.map((p) => p.v), 40) : undefined,
      };
    }
    return emptyQuote(inst, "—");
  });

  // USD/TRY için Binance USDT/TRY yedeği
  const usd = quotes.find((q) => q.id === "USDTRY");
  if (usd && usd.price == null) {
    const [t] = await binanceTickers(["USDTTRY"]);
    if (t?.price != null) {
      Object.assign(usd, {
        price: t.price,
        change: t.change,
        changePct: t.changePct,
        high: t.high,
        low: t.low,
        updatedAt: t.closeTime ?? Date.now(),
        source: "Binance (USDT/TRY)",
      });
    }
  }

  // Ons altın için yedek: Binance PAXG/USDT (1 PAXG = 1 troy ons fiziki altın, spot fiyatı yakından izler)
  const ons = quotes.find((q) => q.id === "XAUUSD");
  if (ons && ons.price == null) {
    const [t] = await binanceTickers(["PAXGUSDT"]);
    if (t?.price != null) {
      Object.assign(ons, {
        price: t.price,
        change: t.change,
        changePct: t.changePct,
        high: t.high,
        low: t.low,
        prevClose: t.change != null ? t.price - t.change : null,
        updatedAt: t.closeTime ?? Date.now(),
        source: "Binance (PAXG/USDT, ons altın yaklaşığı)",
      });
    }
  }
  return quotes;
}

const quotesByKey = cache(async (key: string): Promise<Quote[]> => {
  const insts = key
    .split(",")
    .map((id) => getInstrument(id))
    .filter((x): x is Instrument => !!x);
  if (isDemo()) return insts.map(demoQuoteFor);
  const fromSnap = quotesFromSnapshot(readSnapshot(), insts.map((i) => i.id));
  return fromSnap ?? liveQuotes(insts);
});

/** Kimlik listesine göre fiyatlar. "GRAM" (gram altın) türetilmiş olarak eklenir. */
export async function getQuotes(ids: string[]): Promise<Quote[]> {
  const wantsGram = ids.includes("GRAM");
  const baseIds = Array.from(new Set(ids.filter((i) => i !== "GRAM").concat(wantsGram ? ["XAUUSD", "USDTRY"] : [])));
  const base = await quotesByKey(baseIds.sort().join(","));
  const map = new Map(base.map((q) => [q.id, q]));
  if (wantsGram) map.set("GRAM", gramQuote(map.get("XAUUSD"), map.get("USDTRY")));
  return ids.map((id) => map.get(id)).filter((q): q is Quote => !!q);
}

export async function getQuote(id: string): Promise<Quote | null> {
  const [q] = await getQuotes([id.toUpperCase()]);
  return q ?? null;
}

export async function getInstrumentQuotes(insts: Instrument[]): Promise<Quote[]> {
  return getQuotes(insts.map((i) => i.id));
}

function gramQuote(ons?: Quote, usd?: Quote): Quote {
  const price = ons?.price != null && usd?.price != null ? (ons.price * usd.price) / GRAMS_PER_OUNCE : null;
  const changePct = combinePct(ons?.changePct ?? null, usd?.changePct ?? null);
  const prevClose = price != null && changePct != null ? price / (1 + changePct / 100) : null;
  const sparkOns = ons?.spark;
  const spark = sparkOns && usd?.price != null ? sparkOns.map((v) => (v * (usd.price as number)) / GRAMS_PER_OUNCE) : undefined;
  return {
    id: "GRAM",
    name: "Gram Altın",
    label: "Gram Altın",
    price,
    change: price != null && prevClose != null ? price - prevClose : null,
    changePct,
    prevClose,
    currency: "TRY",
    decimals: 2,
    updatedAt: ons?.updatedAt ?? null,
    source: "Hesaplama (ons × USD/TRY)",
    href: "/piyasalar/altin",
    spark,
  };
}

// ---------------- Altın ----------------

const GOLD_TYPES: { id: string; name: string; pureGrams: number; note?: string }[] = [
  { id: "gram", name: "Gram Altın (24 ayar)", pureGrams: 1 },
  { id: "ceyrek", name: "Çeyrek Altın", pureGrams: 1.75 * 0.916, note: "1,75 g · 22 ayar" },
  { id: "yarim", name: "Yarım Altın", pureGrams: 3.5 * 0.916, note: "3,50 g · 22 ayar" },
  { id: "tam", name: "Tam Altın", pureGrams: 7.0 * 0.916, note: "7,00 g · 22 ayar" },
  { id: "cumhuriyet", name: "Cumhuriyet Altını", pureGrams: 7.2 * 0.916, note: "7,20 g · 22 ayar" },
  { id: "ata", name: "Ata Altın", pureGrams: 7.2 * 0.916, note: "7,20 g · 22 ayar" },
  { id: "22ayar", name: "22 Ayar Bilezik (gram)", pureGrams: 0.916 },
  { id: "18ayar", name: "18 Ayar Altın (gram)", pureGrams: 0.75 },
  { id: "14ayar", name: "14 Ayar Altın (gram)", pureGrams: 0.585 },
];

export type GoldBoard = {
  items: GoldItem[];
  ons: Quote | null;
  usdtry: Quote | null;
  gram: Quote | null;
  silverGram: { price: number | null; changePct: number | null };
  silverOns: Quote | null;
  goldSilverRatio: number | null;
};

export async function getGoldBoard(): Promise<GoldBoard> {
  const [ons, usd, gram, silver] = await getQuotes(["XAUUSD", "USDTRY", "GRAM", "XAGUSD"]);
  const gramPrice = gram?.price ?? null;
  const items: GoldItem[] = GOLD_TYPES.map((g) => ({
    id: g.id,
    name: g.name,
    note: g.note,
    pureGrams: g.pureGrams,
    price: gramPrice != null ? gramPrice * g.pureGrams : null,
    changePct: gram?.changePct ?? null,
    currency: "TRY",
  }));
  const silverGram =
    silver?.price != null && usd?.price != null ? (silver.price * usd.price) / GRAMS_PER_OUNCE : null;
  return {
    items,
    ons: ons ?? null,
    usdtry: usd ?? null,
    gram: gram ?? null,
    silverGram: { price: silverGram, changePct: combinePct(silver?.changePct ?? null, usd?.changePct ?? null) },
    silverOns: silver ?? null,
    goldSilverRatio: ons?.price != null && silver?.price ? ons.price / silver.price : null,
  };
}

// ---------------- TCMB ----------------

const TCMB_DEMO: { code: string; name: string; base: number; unit?: number }[] = [
  { code: "USD", name: "ABD DOLARI", base: 47.77 },
  { code: "EUR", name: "EURO", base: 55.18 },
  { code: "GBP", name: "İNGİLİZ STERLİNİ", base: 63.2 },
  { code: "CHF", name: "İSVİÇRE FRANGI", base: 59.4 },
  { code: "JPY", name: "JAPON YENİ", base: 0.3071, unit: 100 },
  { code: "SAR", name: "SUUDİ ARABİSTAN RİYALİ", base: 12.73 },
  { code: "CAD", name: "KANADA DOLARI", base: 34.1 },
  { code: "AUD", name: "AVUSTRALYA DOLARI", base: 31.2 },
  { code: "DKK", name: "DANİMARKA KRONU", base: 7.39 },
  { code: "SEK", name: "İSVEÇ KRONU", base: 5.05 },
  { code: "NOK", name: "NORVEÇ KRONU", base: 4.71 },
  { code: "KWD", name: "KUVEYT DİNARI", base: 155.6 },
  { code: "RUB", name: "RUS RUBLESİ", base: 0.5912 },
  { code: "CNY", name: "ÇİN YUANI", base: 6.62 },
  { code: "AZN", name: "AZERBAYCAN YENİ MANATI", base: 28.1 },
  { code: "QAR", name: "KATAR RİYALİ", base: 13.12 },
];

export const getTcmb = cache(async (): Promise<TcmbTable | null> => {
  if (isDemo()) return demoTcmb(TCMB_DEMO);
  const snap = readSnapshot();
  if (snap?.tcmb && fresh(snap.tcmbAt, MAX_AGE.tcmb)) return snap.tcmb;
  return tcmbToday();
});

// ---------------- Kripto ----------------

export const getCrypto = cache(async (limit = 50): Promise<CryptoAsset[]> => {
  const [usd] = await getQuotes(["USDTRY"]);
  const usdtry = usd?.price ?? null;

  if (isDemo()) {
    const extra: [string, string, number][] = [
      ["DOGE", "Dogecoin", 0.162],
      ["ADA", "Cardano", 0.47],
      ["TRX", "TRON", 0.285],
      ["AVAX", "Avalanche", 15.1],
      ["LINK", "Chainlink", 14.2],
      ["DOT", "Polkadot", 2.71],
      ["LTC", "Litecoin", 86.4],
      ["XLM", "Stellar", 0.26],
      ["TON", "Toncoin", 1.78],
      ["SHIB", "Shiba Inu", 0.0000091],
    ];
    const all = [
      ...CRYPTO_MAJORS.map((i) => [i.id, i.name, i.demoBase] as [string, string, number]),
      ...extra,
    ];
    return all.map(([sym, name, base], idx) => {
      const q = demoQuote(sym, base);
      const spark = demoSeries(sym, base, "5d").map((p) => p.v);
      return {
        id: sym.toLowerCase(),
        symbol: sym,
        name,
        priceUsd: q.price,
        priceTry: usdtry != null ? q.price * usdtry : null,
        changePct24h: q.changePct,
        marketCapUsd: null,
        volumeUsd: null,
        rank: idx + 1,
        spark: downsample(spark, 40),
      };
    });
  }

  const snap = readSnapshot();
  if (snap?.crypto?.length && fresh(snap.cryptoAt, MAX_AGE.crypto)) {
    return snap.crypto.slice(0, limit).map((c) => ({ ...c, priceTry: c.priceUsd != null && usdtry != null ? c.priceUsd * usdtry : null }));
  }
  const markets = await coingeckoMarkets(limit);
  if (markets?.length) {
    return markets.map((m) => ({
      id: m.id,
      symbol: m.symbol.toUpperCase(),
      name: m.name,
      image: m.image,
      priceUsd: m.current_price,
      priceTry: m.current_price != null && usdtry != null ? m.current_price * usdtry : null,
      changePct24h: m.price_change_percentage_24h,
      marketCapUsd: m.market_cap,
      volumeUsd: m.total_volume,
      rank: m.market_cap_rank,
      spark: m.sparkline_in_7d?.price ? downsample(m.sparkline_in_7d.price, 40) : undefined,
    }));
  }

  // Yedek: Binance
  const syms = ["BTC", "ETH", "BNB", "SOL", "XRP", "DOGE", "ADA", "TRX", "AVAX", "LINK", "DOT", "LTC", "XLM", "TON", "SHIB"];
  const tickers = await binanceTickers(syms.map((s) => `${s}USDT`));
  return tickers.map((t, idx) => {
    const sym = t.symbol.replace(/USDT$/, "");
    return {
      id: sym.toLowerCase(),
      symbol: sym,
      name: CRYPTO_MAJORS.find((c) => c.id === sym)?.name ?? sym,
      priceUsd: t.price,
      priceTry: t.price != null && usdtry != null ? t.price * usdtry : null,
      changePct24h: t.changePct,
      marketCapUsd: null,
      volumeUsd: t.volumeQuote,
      rank: idx + 1,
    };
  });
});

// ---------------- Grafikler ----------------

function alignMultiply(a: ChartPoint[], b: ChartPoint[], factor: number): ChartPoint[] {
  if (!a.length || !b.length) return [];
  const out: ChartPoint[] = [];
  let j = 0;
  for (const p of a) {
    while (j + 1 < b.length && b[j + 1].t <= p.t) j++;
    out.push({ t: p.t, v: p.v * b[j].v * factor });
  }
  return out;
}

export async function getChart(inst: Instrument, range: ChartRange): Promise<ChartData> {
  if (isDemo()) {
    const points = demoSeries(inst.id, inst.demoBase, range);
    return { id: inst.id, range, points, prevClose: range === "1d" ? demoQuote(inst.id, inst.demoBase).prevClose : points[0]?.v ?? null, currency: inst.currency, source: "Demo" };
  }
  const y = await yahooChart(inst.yahoo, range);
  return {
    id: inst.id,
    range,
    points: y?.points ?? [],
    prevClose: range === "1d" ? y?.prevClose ?? null : y?.points[0]?.v ?? null,
    currency: inst.currency ?? y?.currency ?? undefined,
    source: "Yahoo Finance",
  };
}

/** Gram altın grafiği: ons serisi × USD/TRY serisi / 31,1035 */
export async function getGramChart(range: ChartRange): Promise<ChartData> {
  const ons = getInstrument("XAUUSD")!;
  const usd = getInstrument("USDTRY")!;
  const [a, b] = await Promise.all([getChart(ons, range), getChart(usd, range)]);
  const points = alignMultiply(a.points, b.points, 1 / GRAMS_PER_OUNCE);
  return { id: "GRAM", range, points, prevClose: points[0]?.v ?? null, currency: "TRY", source: a.source };
}

// ---------------- Veri toplayıcı ----------------

/** Tüm enstrümanları, kripto listesini ve TCMB tablosunu toplayıp anlık görüntüye yazar */
export async function collectSnapshot(): Promise<{ quotes: number; priced: number; crypto: number; tcmb: boolean; ms: number }> {
  const t0 = Date.now();
  const prev = readSnapshot();
  const insts = ALL_INSTRUMENTS.filter((i) => i.yahoo || i.category === "crypto");
  const quotes = await liveQuotes(insts);
  const priced = quotes.filter((q) => q.price != null).length;
  // Kaynak hata verdiyse eski fiyatı koru (ama zamanını güncelleme)
  const prevMap = new Map((prev?.quotes ?? []).map((q) => [q.id, q]));
  const merged = quotes.map((q) => (q.price == null && prevMap.get(q.id)?.price != null ? prevMap.get(q.id)! : q));

  const needCrypto = !fresh(prev?.cryptoAt, 2 * 60_000);
  const markets = needCrypto ? await coingeckoMarkets(50) : null;
  const crypto = markets?.length
    ? markets.map((m) => ({
        id: m.id,
        symbol: m.symbol.toUpperCase(),
        name: m.name,
        image: m.image,
        priceUsd: m.current_price,
        priceTry: null,
        changePct24h: m.price_change_percentage_24h,
        marketCapUsd: m.market_cap,
        volumeUsd: m.total_volume,
        rank: m.market_cap_rank,
        spark: m.sparkline_in_7d?.price ? downsample(m.sparkline_in_7d.price, 40) : undefined,
      }))
    : null;

  const needTcmb = !fresh(prev?.tcmbAt, 30 * 60_000);
  const tcmb = needTcmb ? await tcmbToday() : null;

  const now = Date.now();
  writeSnapshot({
    at: now,
    quotes: merged,
    quotesAt: priced > 0 ? now : prev?.quotesAt ?? null,
    crypto: crypto ?? prev?.crypto ?? null,
    cryptoAt: crypto ? now : prev?.cryptoAt ?? null,
    tcmb: tcmb ?? prev?.tcmb ?? null,
    tcmbAt: tcmb ? now : prev?.tcmbAt ?? null,
  });
  return { quotes: quotes.length, priced, crypto: crypto?.length ?? 0, tcmb: !!tcmb, ms: Date.now() - t0 };
}

export function findInstrument(id: string): Instrument | undefined {
  return getInstrument(id);
}

export { ALL_INSTRUMENTS, FX, COMMODITIES };
