import type { Instrument } from "./types";

// Sitede takip edilen enstrümanlar: döviz, değerli metaller ve kripto.
// Borsa İstanbul fiyatları lisans gerektirdiği için bilinçli olarak yer almaz.
// Listeyi genişletmek için buraya satır eklemek yeterlidir.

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

export const COMMODITIES: Instrument[] = [
  { id: "XAUUSD", name: "Altın (Ons)", label: "Altın/ons", yahoo: "GC=F", category: "commodity", decimals: 2, currency: "USD", demoBase: 4180 },
  { id: "XAGUSD", name: "Gümüş (Ons)", label: "Gümüş/ons", yahoo: "SI=F", category: "commodity", decimals: 3, currency: "USD", demoBase: 52.4 },
].map((i) => ({ ...i, href: "/piyasalar/altin" }) as Instrument);

export const CRYPTO_MAJORS: Instrument[] = [
  { id: "BTC", name: "Bitcoin", label: "BTC/USD", yahoo: "BTC-USD", category: "crypto", decimals: 2, currency: "USD", demoBase: 92400 },
  { id: "ETH", name: "Ethereum", label: "ETH/USD", yahoo: "ETH-USD", category: "crypto", decimals: 2, currency: "USD", demoBase: 3120 },
  { id: "BNB", name: "BNB", label: "BNB/USD", yahoo: "BNB-USD", category: "crypto", decimals: 2, currency: "USD", demoBase: 905 },
  { id: "SOL", name: "Solana", label: "SOL/USD", yahoo: "SOL-USD", category: "crypto", decimals: 2, currency: "USD", demoBase: 142 },
  { id: "XRP", name: "XRP", label: "XRP/USD", yahoo: "XRP-USD", category: "crypto", decimals: 4, currency: "USD", demoBase: 2.18 },
].map((i) => ({ ...i, href: `/piyasalar/kripto/${i.id}` }) as Instrument);

export const ALL_INSTRUMENTS: Instrument[] = [
  ...FX,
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
export const TICKER_IDS = ["USDTRY", "EURTRY", "GBPTRY", "GRAM", "XAUUSD", "BTC"];

export const HERO_IDS = ["USDTRY", "EURTRY", "GRAM", "XAUUSD", "BTC"];

export const GRAMS_PER_OUNCE = 31.1034768;
