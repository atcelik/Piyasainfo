export type Quote = {
  /** Sitedeki kimlik, ör. "USDTRY", "XU100", "THYAO" */
  id: string;
  name: string;
  /** Kısa gösterim, ör. "USD/TRY" */
  label?: string;
  price: number | null;
  change: number | null;
  changePct: number | null;
  prevClose?: number | null;
  open?: number | null;
  high?: number | null;
  low?: number | null;
  volume?: number | null;
  currency?: string;
  /** Unix ms */
  updatedAt: number | null;
  source: string;
  href?: string;
  decimals?: number;
  /** Küçük grafik için son değerler */
  spark?: number[];
};

export type ChartPoint = { t: number; v: number };

export type ChartRange = "1d" | "5d" | "1mo" | "3mo" | "1y" | "5y";

export const CHART_RANGES: { value: ChartRange; label: string }[] = [
  { value: "1d", label: "1G" },
  { value: "5d", label: "1H" },
  { value: "1mo", label: "1A" },
  { value: "3mo", label: "3A" },
  { value: "1y", label: "1Y" },
  { value: "5y", label: "5Y" },
];

export type ChartData = {
  id: string;
  range: ChartRange;
  points: ChartPoint[];
  prevClose: number | null;
  currency?: string;
  source: string;
};

export type Category = "bist-index" | "bist-stock" | "fx" | "commodity" | "world-index" | "crypto" | "gold";

export type Instrument = {
  id: string;
  name: string;
  label?: string;
  yahoo: string;
  category: Category;
  decimals?: number;
  currency?: string;
  /** Detay sayfası adresi */
  href?: string;
  /** Demo modu için yaklaşık referans fiyat */
  demoBase: number;
};

export type TcmbRate = {
  code: string;
  name: string;
  unit: number;
  forexBuying: number | null;
  forexSelling: number | null;
  banknoteBuying: number | null;
  banknoteSelling: number | null;
};

export type TcmbTable = {
  date: string;
  bulletin: string | null;
  rates: TcmbRate[];
};

export type GoldItem = {
  id: string;
  name: string;
  /** Has altın karşılığı (gram) */
  pureGrams: number;
  note?: string;
  price: number | null;
  changePct: number | null;
  currency: "TRY" | "USD";
};

export type CryptoAsset = {
  id: string;
  symbol: string;
  name: string;
  image?: string;
  priceUsd: number | null;
  priceTry: number | null;
  changePct24h: number | null;
  marketCapUsd: number | null;
  volumeUsd: number | null;
  rank: number | null;
  spark?: number[];
};

export type DataResult<T> = {
  data: T;
  ok: boolean;
  demo: boolean;
  fetchedAt: number;
};
