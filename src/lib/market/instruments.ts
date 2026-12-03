import type { Instrument } from "./types";

// Sitede takip edilen enstrümanlar. Yahoo sembolleri gecikmeli/yaklaşık veri sağlar.
// Listeyi genişletmek için buraya satır eklemek yeterlidir.

export const BIST_INDICES: Instrument[] = (
  [
  { id: "XU100", name: "BIST 100", yahoo: "XU100.IS", category: "bist-index", decimals: 2, currency: "TRY", demoBase: 14110 },
  { id: "XU030", name: "BIST 30", yahoo: "XU030.IS", category: "bist-index", decimals: 2, currency: "TRY", demoBase: 15420 },
  { id: "XBANK", name: "BIST Banka", yahoo: "XBANK.IS", category: "bist-index", decimals: 2, currency: "TRY", demoBase: 16850 },
  { id: "XUSIN", name: "BIST Sınai", yahoo: "XUSIN.IS", category: "bist-index", decimals: 2, currency: "TRY", demoBase: 15980 },
  ] as Instrument[]
).map((i) => ({ ...i, href: `/piyasalar/borsa/${i.id}` }));

const STOCKS: [string, string, number][] = [
  ["AKBNK", "Akbank", 72.4],
  ["ALARK", "Alarko Holding", 108.6],
  ["ASELS", "Aselsan", 178.2],
  ["ASTOR", "Astor Enerji", 112.3],
  ["BIMAS", "BİM Mağazalar", 612.5],
  ["CCOLA", "Coca-Cola İçecek", 64.1],
  ["EKGYO", "Emlak Konut GYO", 21.8],
  ["ENKAI", "Enka İnşaat", 74.9],
  ["EREGL", "Ereğli Demir Çelik", 31.2],
  ["FROTO", "Ford Otosan", 1050],
  ["GARAN", "Garanti BBVA", 148.7],
  ["HALKB", "Halkbank", 29.6],
  ["ISCTR", "İş Bankası (C)", 15.9],
  ["KCHOL", "Koç Holding", 196.4],
  ["KRDMD", "Kardemir (D)", 30.4],
  ["MGROS", "Migros", 560],
  ["OYAKC", "Oyak Çimento", 26.7],
  ["PETKM", "Petkim", 22.1],
  ["PGSUS", "Pegasus", 262.5],
  ["SAHOL", "Sabancı Holding", 104.8],
  ["SASA", "Sasa Polyester", 4.6],
  ["SISE", "Şişecam", 44.3],
  ["TAVHL", "TAV Havalimanları", 298.4],
  ["TCELL", "Turkcell", 112.6],
  ["THYAO", "Türk Hava Yolları", 341.75],
  ["TOASO", "Tofaş", 268.9],
  ["TTKOM", "Türk Telekom", 58.3],
  ["TUPRS", "Tüpraş", 192.1],
  ["VAKBN", "Vakıfbank", 31.5],
  ["YKBNK", "Yapı Kredi", 36.2],
];

export const BIST_STOCKS: Instrument[] = STOCKS.map(([id, name, base]) => ({
  id,
  name,
  yahoo: `${id}.IS`,
  category: "bist-stock",
  decimals: 2,
  currency: "TRY",
  href: `/piyasalar/borsa/${id}`,
  demoBase: base,
}));

export const FX: Instrument[] = [
  { id: "USDTRY", name: "Amerikan Doları", label: "USD/TRY", yahoo: "USDTRY=X", category: "fx", decimals: 4, demoBase: 47.77 },
  { id: "EURTRY", name: "Euro", label: "EUR/TRY", yahoo: "EURTRY=X", category: "fx", decimals: 4, demoBase: 55.18 },
  { id: "GBPTRY", name: "İngiliz Sterlini", label: "GBP/TRY", yahoo: "GBPTRY=X", category: "fx", decimals: 4, demoBase: 63.2 },
  { id: "CHFTRY", name: "İsviçre Frangı", label: "CHF/TRY", yahoo: "CHFTRY=X", category: "fx", decimals: 4, demoBase: 59.4 },
  { id: "JPYTRY", name: "Japon Yeni", label: "JPY/TRY", yahoo: "JPYTRY=X", category: "fx", decimals: 4, demoBase: 0.3071 },
  { id: "SARTRY", name: "Suudi Arabistan Riyali", label: "SAR/TRY", yahoo: "SARTRY=X", category: "fx", decimals: 4, demoBase: 12.73 },
  { id: "CADTRY", name: "Kanada Doları", label: "CAD/TRY", yahoo: "CADTRY=X", category: "fx", decimals: 4, demoBase: 34.1 },
  { id: "AUDTRY", name: "Avustralya Doları", label: "AUD/TRY", yahoo: "AUDTRY=X", category: "fx", decimals: 4, demoBase: 31.2 },
  { id: "RUBTRY", name: "Rus Rublesi", label: "RUB/TRY", yahoo: "RUBTRY=X", category: "fx", decimals: 4, demoBase: 0.5912 },
  { id: "CNYTRY", name: "Çin Yuanı", label: "CNY/TRY", yahoo: "CNYTRY=X", category: "fx", decimals: 4, demoBase: 6.62 },
  { id: "EURUSD", name: "Euro / Dolar paritesi", label: "EUR/USD", yahoo: "EURUSD=X", category: "fx", decimals: 4, demoBase: 1.1551 },
  { id: "GBPUSD", name: "Sterlin / Dolar paritesi", label: "GBP/USD", yahoo: "GBPUSD=X", category: "fx", decimals: 4, demoBase: 1.3231 },
  { id: "USDJPY", name: "Dolar / Yen paritesi", label: "USD/JPY", yahoo: "USDJPY=X", category: "fx", decimals: 3, demoBase: 155.6 },
  { id: "DXY", name: "Dolar Endeksi", label: "DXY", yahoo: "DX-Y.NYB", category: "fx", decimals: 2, demoBase: 99.4 },
].map((i) => ({ ...i, href: `/piyasalar/doviz/${i.id}` }) as Instrument);

export const WORLD_INDICES: Instrument[] = [
  { id: "SPX", name: "S&P 500", yahoo: "^GSPC", category: "world-index", decimals: 2, currency: "USD", demoBase: 6650 },
  { id: "DJI", name: "Dow Jones", yahoo: "^DJI", category: "world-index", decimals: 2, currency: "USD", demoBase: 46800 },
  { id: "NDX", name: "Nasdaq Composite", yahoo: "^IXIC", category: "world-index", decimals: 2, currency: "USD", demoBase: 22600 },
  { id: "DAX", name: "DAX 40", yahoo: "^GDAXI", category: "world-index", decimals: 2, currency: "EUR", demoBase: 24100 },
  { id: "FTSE", name: "FTSE 100", yahoo: "^FTSE", category: "world-index", decimals: 2, currency: "GBP", demoBase: 9600 },
  { id: "CAC", name: "CAC 40", yahoo: "^FCHI", category: "world-index", decimals: 2, currency: "EUR", demoBase: 8050 },
  { id: "STOXX50", name: "Euro Stoxx 50", yahoo: "^STOXX50E", category: "world-index", decimals: 2, currency: "EUR", demoBase: 5600 },
  { id: "N225", name: "Nikkei 225", yahoo: "^N225", category: "world-index", decimals: 2, currency: "JPY", demoBase: 49000 },
  { id: "HSI", name: "Hang Seng", yahoo: "^HSI", category: "world-index", decimals: 2, currency: "HKD", demoBase: 25800 },
  { id: "SSEC", name: "Şanghay Bileşik", yahoo: "000001.SS", category: "world-index", decimals: 2, currency: "CNY", demoBase: 3900 },
  { id: "VIX", name: "VIX Korku Endeksi", yahoo: "^VIX", category: "world-index", decimals: 2, currency: "USD", demoBase: 16.4 },
].map((i) => ({ ...i, href: `/piyasalar/endeksler/${i.id}` }) as Instrument);

export const COMMODITIES: Instrument[] = [
  { id: "XAUUSD", name: "Altın (Ons)", label: "Altın/ons", yahoo: "GC=F", category: "commodity", decimals: 2, currency: "USD", demoBase: 4180 },
  { id: "XAGUSD", name: "Gümüş (Ons)", label: "Gümüş/ons", yahoo: "SI=F", category: "commodity", decimals: 3, currency: "USD", demoBase: 52.4 },
  { id: "BRENT", name: "Brent Petrol", yahoo: "BZ=F", category: "commodity", decimals: 2, currency: "USD", demoBase: 64.3 },
  { id: "WTI", name: "WTI Ham Petrol", yahoo: "CL=F", category: "commodity", decimals: 2, currency: "USD", demoBase: 60.8 },
  { id: "NATGAS", name: "Doğal Gaz", yahoo: "NG=F", category: "commodity", decimals: 3, currency: "USD", demoBase: 4.21 },
  { id: "PLATIN", name: "Platin", yahoo: "PL=F", category: "commodity", decimals: 2, currency: "USD", demoBase: 1560 },
  { id: "PALADYUM", name: "Paladyum", yahoo: "PA=F", category: "commodity", decimals: 2, currency: "USD", demoBase: 1390 },
  { id: "BAKIR", name: "Bakır", yahoo: "HG=F", category: "commodity", decimals: 4, currency: "USD", demoBase: 5.12 },
  { id: "BUGDAY", name: "Buğday", yahoo: "ZW=F", category: "commodity", decimals: 2, currency: "USD", demoBase: 538 },
  { id: "MISIR", name: "Mısır", yahoo: "ZC=F", category: "commodity", decimals: 2, currency: "USD", demoBase: 436 },
  { id: "KAHVE", name: "Kahve", yahoo: "KC=F", category: "commodity", decimals: 2, currency: "USD", demoBase: 382 },
  { id: "SEKER", name: "Şeker", yahoo: "SB=F", category: "commodity", decimals: 2, currency: "USD", demoBase: 14.9 },
  { id: "PAMUK", name: "Pamuk", yahoo: "CT=F", category: "commodity", decimals: 2, currency: "USD", demoBase: 64.2 },
].map((i) => ({ ...i, href: `/piyasalar/emtia/${i.id}` }) as Instrument);

export const CRYPTO_MAJORS: Instrument[] = [
  { id: "BTC", name: "Bitcoin", label: "BTC/USD", yahoo: "BTC-USD", category: "crypto", decimals: 2, currency: "USD", demoBase: 92400 },
  { id: "ETH", name: "Ethereum", label: "ETH/USD", yahoo: "ETH-USD", category: "crypto", decimals: 2, currency: "USD", demoBase: 3120 },
  { id: "BNB", name: "BNB", label: "BNB/USD", yahoo: "BNB-USD", category: "crypto", decimals: 2, currency: "USD", demoBase: 905 },
  { id: "SOL", name: "Solana", label: "SOL/USD", yahoo: "SOL-USD", category: "crypto", decimals: 2, currency: "USD", demoBase: 142 },
  { id: "XRP", name: "XRP", label: "XRP/USD", yahoo: "XRP-USD", category: "crypto", decimals: 4, currency: "USD", demoBase: 2.18 },
].map((i) => ({ ...i, href: `/piyasalar/kripto/${i.id}` }) as Instrument);

export const ALL_INSTRUMENTS: Instrument[] = [
  ...BIST_INDICES,
  ...BIST_STOCKS,
  ...FX,
  ...WORLD_INDICES,
  ...COMMODITIES,
  ...CRYPTO_MAJORS,
];

const byId = new Map(ALL_INSTRUMENTS.map((i) => [i.id, i]));

export function getInstrument(id: string): Instrument | undefined {
  return byId.get(id.toUpperCase());
}

/** Listede olmayan kripto paralar için dinamik enstrüman (Yahoo "SYM-USD") */
export function cryptoInstrument(symbol: string, name?: string): Instrument {
  const s = symbol.toUpperCase().replace(/[^A-Z0-9]/g, "");
  return (
    byId.get(s) ?? {
      id: s,
      name: name ?? s,
      label: `${s}/USD`,
      yahoo: `${s}-USD`,
      category: "crypto",
      currency: "USD",
      href: `/piyasalar/kripto/${s}`,
      demoBase: 1,
    }
  );
}

/** Üst şeritte ve ana sayfada gösterilen göstergeler */
export const TICKER_IDS = ["XU100", "USDTRY", "EURTRY", "GRAM", "XAUUSD", "BTC", "BRENT", "EURUSD", "XAGUSD", "ETH", "SPX", "XU030"];

export const HERO_IDS = ["XU100", "USDTRY", "EURTRY", "GRAM", "BTC"];

export const GRAMS_PER_OUNCE = 31.1034768;
