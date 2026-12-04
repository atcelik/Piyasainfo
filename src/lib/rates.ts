// Resmi oranlar: content/resmi-oranlar.json dosyasından okunur.
// Oran değiştiğinde yalnızca bu JSON güncellenir; araçlar ve sayfalar kendiliğinden güncellenir.

import data from "../../content/resmi-oranlar.json";
import type { DebtTier, LimitTier, TermTier } from "./calc";

export type Source = { ad: string; url: string };
export type KiraAy = { ay: string; oran: number | null; not?: string };

export const RATES = data as unknown as {
  kontrol: string;
  kira: { baslik: string; aciklama: string; kaynak: Source; aylar: KiraAy[] };
  kartAsgariOdeme: { baslik: string; dayanak: string; kaynak: Source; gecerlilik: string; kademeler: LimitTier[] };
  kartFaiz: {
    baslik: string;
    dayanak: string;
    kaynak: Source;
    gecerlilik: string;
    referans: number;
    oncekiReferans: number;
    kademeler: DebtTier[];
    nakitAvansAkdi: number;
  };
  mevduatStopaji: { baslik: string; dayanak: string; kaynak: Source; gecerlilik: string; kademeler: TermTier[] };
  krediVergi: { baslik: string; aciklama: string; kaynak: Source; turler: Record<"ihtiyac" | "tasit" | "konut", { kkdf: number; bsmv: number }> };
  asgariUcret: { baslik: string; kaynak: Source; gecerlilik: string; net: number; brut: number };
};

const AYLAR = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];

export function ayAdi(ay: string): string {
  const [y, m] = ay.split("-").map(Number);
  return `${AYLAR[m - 1]} ${y}`;
}

/** Açıklanmış en son kira artış oranı */
export function sonKiraOrani(): KiraAy | undefined {
  return RATES.kira.aylar.find((a) => a.oran != null);
}

export type RateCard = { key: string; title: string; value: string; previous?: string; source: Source; date: string; href: string };

/** Ana sayfa ve resmi oranlar sayfası için özet kartlar */
export function rateCards(): RateCard[] {
  const fmt = (n: number) => `%${n.toLocaleString("tr-TR", { maximumFractionDigits: 2 })}`;
  const kira = sonKiraOrani();
  const kiraPrev = RATES.kira.aylar.filter((a) => a.oran != null)[1];
  const kf = RATES.kartFaiz.kademeler[0];
  const ao = RATES.kartAsgariOdeme.kademeler;
  const st = RATES.mevduatStopaji.kademeler[0];
  return [
    {
      key: "kira",
      title: `Kira artış üst sınırı (${kira ? ayAdi(kira.ay) : "—"})`,
      value: kira?.oran != null ? fmt(kira.oran) : "Açıklanmadı",
      previous: kiraPrev?.oran != null ? `${fmt(kiraPrev.oran)} (${ayAdi(kiraPrev.ay)})` : undefined,
      source: RATES.kira.kaynak,
      date: kira?.ay ?? "",
      href: "/araclar/kira-artis-hesaplama",
    },
    {
      key: "kart-faiz",
      title: "Kredi kartı azami faizi (30 bin TL altı borç)",
      value: fmt(kf.akdi),
      previous: kf.oncekiAkdi != null ? fmt(kf.oncekiAkdi) : undefined,
      source: RATES.kartFaiz.kaynak,
      date: RATES.kartFaiz.gecerlilik,
      href: "/araclar/kredi-karti-hesaplama",
    },
    {
      key: "asgari",
      title: "Kredi kartı asgari ödeme (100 bin TL'ye kadar limit)",
      value: fmt(ao[0].oran),
      previous: `${fmt(ao[1].oran)} ve ${fmt(ao[2].oran)} üst kademeler`,
      source: RATES.kartAsgariOdeme.kaynak,
      date: RATES.kartAsgariOdeme.gecerlilik,
      href: "/araclar/kredi-karti-hesaplama",
    },
    {
      key: "stopaj",
      title: `Mevduat stopajı (${st.etiket ?? "kısa vade"})`,
      value: fmt(st.oran),
      source: RATES.mevduatStopaji.kaynak,
      date: RATES.mevduatStopaji.gecerlilik,
      href: "/araclar/mevduat-hesaplama",
    },
  ];
}
