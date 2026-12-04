// Resmi oranlar: content/resmi-oranlar.json dosyasından okunur.
// Oran değiştiğinde yalnızca bu JSON güncellenir; araçlar ve sayfalar kendiliğinden güncellenir.

import data from "../../content/resmi-oranlar.json";
import type { DebtTier, LimitTier, TermTier } from "./calc";
import type { IhbarKademe, KidemDonemi, PayrollParams, TaxBracket } from "./payroll";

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
  gelirVergisi: { baslik: string; dayanak: string; kaynak: Source; gecerlilik: string; aciklama: string; dilimler: TaxBracket[] };
  sgk: {
    baslik: string;
    dayanak: string;
    kaynak: Source;
    gecerlilik: string;
    pekAlt: number;
    pekUst: number;
    isciSgk: number;
    isciIssizlik: number;
    isverenIssizlik: number;
    isverenSgk: { tesviksiz: number; imalatDisi: number; imalat: number };
    not: string;
  };
  damgaVergisi: { baslik: string; dayanak: string; kaynak: Source; oranBinde: number };
  kidemTavani: { baslik: string; dayanak: string; kaynak: Source; donemler: KidemDonemi[] };
  ihbarSureleri: { baslik: string; dayanak: string; kaynak: Source; kademeler: IhbarKademe[] };
  enflasyon: { baslik: string; kaynak: Source; aylar: { ay: string; oran: number | null }[] };
  emekliZammi: { baslik: string; dayanak: string; kaynak: Source; donem: string; aylar: string[]; kesinOran: number | null };
  kdv: { baslik: string; dayanak: string; kaynak: Source; gecerlilik: string; oranlar: { oran: number; etiket: string; ornek: string }[] };
  gelirVergisiUcretDisi: { baslik: string; dayanak: string; kaynak: Source; gecerlilik: string; aciklama: string; dilimler: TaxBracket[] };
  enflasyonYillik: { baslik: string; kaynak: Source; yillar: { yil: number; oran: number }[]; yilIci: { yil: number; sonAy: string; oran: number; not: string } };
};

export type EmekliDurum = {
  donem: string;
  aylar: { ay: string; label: string; oran: number | null }[];
  bilinen: number; // açıklanan ay sayısı
  birikimli: number; // açıklanan aylarla birikimli oran
  kesin: number | null;
};

/** Emekli zammı için açıklanan aylar ve birikimli enflasyon farkı */
export function emekliDurum(): EmekliDurum {
  const ez = RATES.emekliZammi;
  const aylar = ez.aylar.map((ay) => ({ ay, label: ayAdi(ay), oran: RATES.enflasyon.aylar.find((a) => a.ay === ay)?.oran ?? null }));
  const bilinen = aylar.filter((a) => a.oran != null);
  const birikimli = (bilinen.reduce((x, a) => x * (1 + (a.oran as number) / 100), 1) - 1) * 100;
  return { donem: ez.donem, aylar, bilinen: bilinen.length, birikimli: Math.round(birikimli * 100) / 100, kesin: ez.kesinOran };
}

/** Maaş aracı için bordro parametreleri (işveren SGK oranı hariç) */
export function payrollBase(): Omit<PayrollParams, "isverenSgk"> {
  return {
    dilimler: RATES.gelirVergisi.dilimler,
    pekAlt: RATES.sgk.pekAlt,
    pekUst: RATES.sgk.pekUst,
    isciSgk: RATES.sgk.isciSgk,
    isciIssizlik: RATES.sgk.isciIssizlik,
    isverenIssizlik: RATES.sgk.isverenIssizlik,
    damgaBinde: RATES.damgaVergisi.oranBinde,
    asgariBrut: RATES.asgariUcret.brut,
  };
}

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
    {
      key: "kidem",
      title: "Kıdem tazminatı tavanı",
      value: `${tlKisa(RATES.kidemTavani.donemler[0].tutar)}`,
      source: RATES.kidemTavani.kaynak,
      date: RATES.kidemTavani.donemler[0].baslangic,
      href: "/araclar/kidem-tazminati-hesaplama",
    },
    {
      key: "asgari-ucret",
      title: "Net asgari ücret (2026)",
      value: `${tlKisa(RATES.asgariUcret.net)}`,
      source: RATES.asgariUcret.kaynak,
      date: RATES.asgariUcret.gecerlilik,
      href: "/araclar/maas-hesaplama",
    },
    {
      key: "sgk-tavan",
      title: "SGK prim tavanı (aylık)",
      value: `${tlKisa(RATES.sgk.pekUst)}`,
      source: RATES.sgk.kaynak,
      date: RATES.sgk.gecerlilik,
      href: "/araclar/maas-hesaplama",
    },
    {
      key: "gv-dilim",
      title: "Gelir vergisi ilk dilimi (%15)",
      value: `${tlKisa(RATES.gelirVergisi.dilimler[0].ustSinir ?? 0)}`,
      source: RATES.gelirVergisi.kaynak,
      date: RATES.gelirVergisi.gecerlilik,
      href: "/araclar/maas-hesaplama",
    },
  ];
}

function tlKisa(n: number): string {
  return `${n.toLocaleString("tr-TR", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })} ₺`;
}
