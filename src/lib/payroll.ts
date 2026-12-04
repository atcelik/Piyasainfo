// Bordro ve tazminat hesapları. Oranlar parametre olarak gelir (content/resmi-oranlar.json).
// Saf fonksiyonlar: tests/payroll.test.ts ile doğrulanır.

export type TaxBracket = { ustSinir: number | null; oran: number };

export type PayrollParams = {
  dilimler: TaxBracket[];
  pekAlt: number; // brüt asgari ücret
  pekUst: number;
  isciSgk: number; // %
  isciIssizlik: number; // %
  isverenSgk: number; // % (seçilen teşvik durumuna göre)
  isverenIssizlik: number; // %
  damgaBinde: number;
  asgariBrut: number;
};

const r2 = (n: number) => Math.round(n * 100) / 100;

/** Kümülatif matraha göre toplam gelir vergisi */
export function gelirVergisi(matrah: number, dilimler: TaxBracket[]): number {
  if (!(matrah > 0)) return 0;
  let vergi = 0;
  let alt = 0;
  for (const d of dilimler) {
    const ust = d.ustSinir ?? Infinity;
    if (matrah <= alt) break;
    vergi += (Math.min(matrah, ust) - alt) * (d.oran / 100);
    alt = ust;
  }
  return vergi;
}

/** Önceki kümülatif matrah biliniyorken bu ayki matrahın vergisi */
export function aylikVergi(oncekiKumulatif: number, matrah: number, dilimler: TaxBracket[]): number {
  return gelirVergisi(oncekiKumulatif + matrah, dilimler) - gelirVergisi(oncekiKumulatif, dilimler);
}

/** Kümülatif matrahın girdiği dilim oranı (%) */
export function dilimOrani(kumulatif: number, dilimler: TaxBracket[]): number {
  for (const d of dilimler) if (d.ustSinir == null || kumulatif <= d.ustSinir) return d.oran;
  return dilimler[dilimler.length - 1].oran;
}

export type MaasAy = {
  ay: number; // 1-12
  brut: number;
  sgk: number;
  issizlik: number;
  matrah: number;
  kumulatif: number;
  hesaplananVergi: number;
  vergiIstisnasi: number;
  gelirVergisi: number;
  damga: number;
  net: number;
  dilim: number;
  isverenSgk: number;
  isverenIssizlik: number;
  maliyet: number;
};

function ayHesapla(ay: number, brut: number, oncekiKum: number, asgariOncekiKum: number, p: PayrollParams): MaasAy {
  const pek = Math.min(Math.max(brut, 0), p.pekUst);
  const sgk = r2(pek * (p.isciSgk / 100));
  const issizlik = r2(pek * (p.isciIssizlik / 100));
  const matrah = r2(brut - sgk - issizlik);
  const hesaplanan = r2(aylikVergi(oncekiKum, matrah, p.dilimler));
  // Asgari ücret istisnası: asgari ücretin kendi kümülatif matrahıyla hesaplanan vergisi
  const asgariMatrah = r2(p.asgariBrut * (1 - (p.isciSgk + p.isciIssizlik) / 100));
  const istisna = Math.min(hesaplanan, r2(aylikVergi(asgariOncekiKum, asgariMatrah, p.dilimler)));
  const gv = r2(hesaplanan - istisna);
  const damga = r2(Math.max(0, brut - p.asgariBrut) * (p.damgaBinde / 1000));
  const net = r2(brut - sgk - issizlik - gv - damga);
  const isvSgk = r2(pek * (p.isverenSgk / 100));
  const isvIss = r2(pek * (p.isverenIssizlik / 100));
  return {
    ay,
    brut: r2(brut),
    sgk,
    issizlik,
    matrah,
    kumulatif: r2(oncekiKum + matrah),
    hesaplananVergi: hesaplanan,
    vergiIstisnasi: istisna,
    gelirVergisi: gv,
    damga,
    net,
    dilim: dilimOrani(oncekiKum + matrah, p.dilimler),
    isverenSgk: isvSgk,
    isverenIssizlik: isvIss,
    maliyet: r2(brut + isvSgk + isvIss),
  };
}

/** Bilinen önceki kümülatif matraha göre, istenen net için gereken brüt (ikiye bölme) */
function brutBul(net: number, ay: number, oncekiKum: number, asgariOncekiKum: number, p: PayrollParams): number {
  let lo = net;
  let hi = net * 2.5 + 1000;
  for (let i = 0; i < 80; i++) {
    const mid = (lo + hi) / 2;
    if (ayHesapla(ay, mid, oncekiKum, asgariOncekiKum, p).net < net) lo = mid;
    else hi = mid;
  }
  return r2(hi);
}

export type MaasSonuc = { aylar: MaasAy[]; toplam: Omit<MaasAy, "ay" | "kumulatif" | "dilim"> };

/**
 * 12 aylık bordro. tutar sabit aylık brüt (mod "brut") ya da sabit aylık net (mod "net").
 * Yıl içinde vergi dilimi yükseldikçe net (veya gereken brüt) değişir.
 */
export function maasHesapla(tutar: number, mod: "brut" | "net", p: PayrollParams): MaasSonuc | null {
  if (!Number.isFinite(tutar) || tutar <= 0) return null;
  const aylar: MaasAy[] = [];
  let kum = 0;
  let asgariKum = 0;
  const asgariMatrah = r2(p.asgariBrut * (1 - (p.isciSgk + p.isciIssizlik) / 100));
  for (let ay = 1; ay <= 12; ay++) {
    const brut = mod === "brut" ? tutar : brutBul(tutar, ay, kum, asgariKum, p);
    const a = ayHesapla(ay, brut, kum, asgariKum, p);
    aylar.push(a);
    kum = a.kumulatif;
    asgariKum = r2(asgariKum + asgariMatrah);
  }
  const keys = ["brut", "sgk", "issizlik", "matrah", "hesaplananVergi", "vergiIstisnasi", "gelirVergisi", "damga", "net", "isverenSgk", "isverenIssizlik", "maliyet"] as const;
  const toplam = Object.fromEntries(keys.map((k) => [k, r2(aylar.reduce((s, a) => s + a[k], 0))])) as MaasSonuc["toplam"];
  return { aylar, toplam };
}

// ---------------------------------------------------------------- tazminat

export type KidemDonemi = { baslangic: string; bitis: string; tutar: number };
export type IhbarKademe = { ayEnFazla: number | null; hafta: number };

function parseDate(s: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (!m) return null;
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return Number.isNaN(d.getTime()) ? null : d;
}

/** Hizmet süresi (son gün dahil) yıl/ay/gün olarak */
export function hizmetSuresi(giris: string, cikis: string): { yil: number; ay: number; gun: number; toplamGun: number } | null {
  const s = parseDate(giris);
  const e0 = parseDate(cikis);
  if (!s || !e0 || e0 < s) return null;
  const e = new Date(e0.getTime() + 86400000); // son gün dahil
  let yil = e.getUTCFullYear() - s.getUTCFullYear();
  let ay = e.getUTCMonth() - s.getUTCMonth();
  let gun = e.getUTCDate() - s.getUTCDate();
  if (gun < 0) {
    ay -= 1;
    gun += new Date(Date.UTC(e.getUTCFullYear(), e.getUTCMonth(), 0)).getUTCDate();
  }
  if (ay < 0) {
    yil -= 1;
    ay += 12;
  }
  const toplamGun = Math.round((e.getTime() - s.getTime()) / 86400000);
  return { yil, ay, gun, toplamGun };
}

export function kidemTavani(cikis: string, donemler: KidemDonemi[]): number | null {
  return donemler.find((d) => cikis >= d.baslangic && cikis <= d.bitis)?.tutar ?? null;
}

export function ihbarHafta(toplamAy: number, kademeler: IhbarKademe[]): number {
  for (const k of kademeler) if (k.ayEnFazla == null || toplamAy < k.ayEnFazla) return k.hafta;
  return kademeler[kademeler.length - 1].hafta;
}

export type TazminatGirdi = {
  giris: string;
  cikis: string;
  brut: number; // son aylık brüt ücret
  ekOdemeler?: number; // düzenli aylık brüt ek ödemeler (yemek, yol, prim vb.)
  ihbar: boolean;
  yilIciMatrah?: number; // ihbar tazminatının vergisi için, yıl başından beri kümülatif matrah
};

export type TazminatSonuc = {
  sure: { yil: number; ay: number; gun: number; toplamGun: number };
  giydirilmis: number;
  tavan: number | null;
  kidemEsas: number;
  tavanUygulandi: boolean;
  kidemHakki: boolean;
  kidemBrut: number;
  kidemDamga: number;
  kidemNet: number;
  ihbarHafta: number;
  ihbarBrut: number;
  ihbarGv: number;
  ihbarDamga: number;
  ihbarNet: number;
  toplamNet: number;
};

export function tazminatHesapla(
  g: TazminatGirdi,
  o: { donemler: KidemDonemi[]; ihbar: IhbarKademe[]; dilimler: TaxBracket[]; damgaBinde: number },
): TazminatSonuc | null {
  const sure = hizmetSuresi(g.giris, g.cikis);
  if (!sure || !(g.brut > 0)) return null;
  const giydirilmis = r2(g.brut + Math.max(0, g.ekOdemeler ?? 0));
  const tavan = kidemTavani(g.cikis, o.donemler);
  const kidemEsas = tavan != null ? Math.min(giydirilmis, tavan) : giydirilmis;
  const kidemHakki = sure.yil >= 1;
  const kidemBrut = kidemHakki ? r2(kidemEsas * sure.yil + (kidemEsas / 12) * sure.ay + (kidemEsas / 365) * sure.gun) : 0;
  const kidemDamga = r2(kidemBrut * (o.damgaBinde / 1000));
  const kidemNet = r2(kidemBrut - kidemDamga);

  const toplamAy = sure.yil * 12 + sure.ay + sure.gun / 30;
  const hafta = ihbarHafta(toplamAy, o.ihbar);
  const ihbarBrut = g.ihbar ? r2((giydirilmis / 30) * hafta * 7) : 0;
  const ihbarGv = g.ihbar ? r2(aylikVergi(Math.max(0, g.yilIciMatrah ?? 0), ihbarBrut, o.dilimler)) : 0;
  const ihbarDamga = r2(ihbarBrut * (o.damgaBinde / 1000));
  const ihbarNet = r2(ihbarBrut - ihbarGv - ihbarDamga);

  return {
    sure,
    giydirilmis,
    tavan,
    kidemEsas: r2(kidemEsas),
    tavanUygulandi: tavan != null && giydirilmis > tavan,
    kidemHakki,
    kidemBrut,
    kidemDamga,
    kidemNet,
    ihbarHafta: g.ihbar ? hafta : 0,
    ihbarBrut,
    ihbarGv,
    ihbarDamga,
    ihbarNet,
    toplamNet: r2(kidemNet + ihbarNet),
  };
}
