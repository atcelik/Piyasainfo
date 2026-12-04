// Finansal hesaplama fonksiyonları (bağımlılıksız, tests/calc.test.ts ile test edilir)

export type LoanInput = {
  principal: number;
  /** Aylık faiz oranı, yüzde (ör. 3.25) */
  monthlyRatePct: number;
  months: number;
  /** KKDF oranı, yüzde (ör. 15) */
  kkdfPct?: number;
  /** BSMV oranı, yüzde (ör. 15) */
  bsmvPct?: number;
};

export type LoanRow = {
  month: number;
  installment: number;
  principal: number;
  interest: number;
  kkdf: number;
  bsmv: number;
  balance: number;
};

export type LoanResult = {
  installment: number;
  totalPayment: number;
  totalInterest: number;
  totalKkdf: number;
  totalBsmv: number;
  effectiveMonthlyPct: number;
  /** Vergiler dahil yıllık bileşik maliyet, yüzde */
  annualCostPct: number;
  schedule: LoanRow[];
};

export function loanSchedule({ principal, monthlyRatePct, months, kkdfPct = 0, bsmvPct = 0 }: LoanInput): LoanResult | null {
  if (!(principal > 0) || !(months >= 1) || !(monthlyRatePct >= 0)) return null;
  const n = Math.round(months);
  const i = monthlyRatePct / 100;
  const k = kkdfPct / 100;
  const b = bsmvPct / 100;
  const r = i * (1 + k + b);
  const installment = r === 0 ? principal / n : (principal * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);

  const schedule: LoanRow[] = [];
  let balance = principal;
  let totalInterest = 0;
  let totalKkdf = 0;
  let totalBsmv = 0;
  for (let m = 1; m <= n; m++) {
    const interest = balance * i;
    const kkdf = interest * k;
    const bsmv = interest * b;
    let princ = installment - interest - kkdf - bsmv;
    if (m === n) princ = balance; // yuvarlama farkını son taksitte kapat
    balance = Math.max(0, balance - princ);
    totalInterest += interest;
    totalKkdf += kkdf;
    totalBsmv += bsmv;
    schedule.push({ month: m, installment: m === n ? princ + interest + kkdf + bsmv : installment, principal: princ, interest, kkdf, bsmv, balance });
  }
  const totalPayment = schedule.reduce((s, r2) => s + r2.installment, 0);
  return {
    installment,
    totalPayment,
    totalInterest,
    totalKkdf,
    totalBsmv,
    effectiveMonthlyPct: r * 100,
    annualCostPct: (Math.pow(1 + r, 12) - 1) * 100,
    schedule,
  };
}

/** Bütçeye göre çekilebilecek en yüksek kredi tutarı (taksitten anaparaya) */
export function maxPrincipal(installment: number, monthlyRatePct: number, months: number, kkdfPct = 0, bsmvPct = 0): number {
  const r = (monthlyRatePct / 100) * (1 + (kkdfPct + bsmvPct) / 100);
  if (r === 0) return installment * months;
  return (installment * (Math.pow(1 + r, months) - 1)) / (r * Math.pow(1 + r, months));
}

export type DepositInput = {
  principal: number;
  /** Yıllık brüt faiz, yüzde */
  annualRatePct: number;
  days: number;
  /** Stopaj oranı, yüzde */
  withholdingPct?: number;
};

export type DepositResult = {
  grossInterest: number;
  withholding: number;
  netInterest: number;
  endBalance: number;
  netAnnualPct: number;
};

export function depositReturn({ principal, annualRatePct, days, withholdingPct = 0 }: DepositInput): DepositResult | null {
  if (!(principal > 0) || !(days > 0) || !(annualRatePct >= 0)) return null;
  const grossInterest = (principal * (annualRatePct / 100) * days) / 365;
  const withholding = grossInterest * (withholdingPct / 100);
  const netInterest = grossInterest - withholding;
  return {
    grossInterest,
    withholding,
    netInterest,
    endBalance: principal + netInterest,
    netAnnualPct: annualRatePct * (1 - withholdingPct / 100),
  };
}

/** Reel getiri (Fisher): (1+nominal)/(1+enflasyon)-1, yüzde */
export function realReturnPct(nominalPct: number, inflationPct: number): number {
  return ((1 + nominalPct / 100) / (1 + inflationPct / 100) - 1) * 100;
}

/** TL karşılıkları bilinen iki birim arasında dönüşüm */
export function convert(amount: number, fromTry: number, toTry: number): number | null {
  if (!Number.isFinite(amount) || !(fromTry > 0) || !(toTry > 0)) return null;
  return (amount * fromTry) / toTry;
}

// ---------------- Resmi oranlara bağlı hesaplar ----------------

export type LimitTier = { limitEnFazla: number | null; oran: number };
export type DebtTier = { borcEnFazla: number | null; akdi: number; gecikme: number; oncekiAkdi?: number };
export type TermTier = { vadeGunEnFazla: number | null; oran: number; etiket?: string };

/** Kart limitine göre asgari ödeme oranı (kademe üst sınırı dahildir: 100.000 TL limit → ilk kademe) */
export function asgariOdemeOrani(limit: number, tiers: LimitTier[]): number | null {
  if (!(limit > 0)) return null;
  const t = tiers.find((x) => x.limitEnFazla == null || limit <= x.limitEnFazla);
  return t ? t.oran : null;
}

export type KartSonuc = {
  asgariOran: number;
  asgariTutar: number;
  akdiOran: number;
  /** Yalnızca asgari ödenirse kalan borca bir ayda işleyecek akdi faiz (vergi ve fon hariç) */
  kalanaFaiz: number;
};

export function krediKartiHesapla(limit: number, donemBorcu: number, limitTiers: LimitTier[], debtTiers: DebtTier[]): KartSonuc | null {
  const asgariOran = asgariOdemeOrani(limit, limitTiers);
  if (asgariOran == null || !(donemBorcu >= 0)) return null;
  const k = debtTiers.find((x) => x.borcEnFazla == null || donemBorcu < x.borcEnFazla);
  if (!k) return null;
  const asgariTutar = (donemBorcu * asgariOran) / 100;
  return {
    asgariOran,
    asgariTutar,
    akdiOran: k.akdi,
    kalanaFaiz: ((donemBorcu - asgariTutar) * k.akdi) / 100,
  };
}

/** Vade gününe göre stopaj oranı */
export function stopajOrani(days: number, tiers: TermTier[]): number | null {
  if (!(days > 0)) return null;
  const t = tiers.find((x) => x.vadeGunEnFazla == null || days <= x.vadeGunEnFazla);
  return t ? t.oran : null;
}

/** Yasal üst sınırla yeni kira */
export function yeniKira(kira: number, oranPct: number): { yeni: number; artis: number } | null {
  if (!(kira > 0) || !(oranPct >= 0)) return null;
  const artis = (kira * oranPct) / 100;
  return { yeni: kira + artis, artis };
}

/** Aylık yüzde değişimlerden birikimli yüzde değişim */
export function birikimliOran(oranlar: number[]): number {
  return (oranlar.reduce((x, o) => x * (1 + o / 100), 1) - 1) * 100;
}

/** Emekli aylığına zam: yeni aylık ve artış tutarı */
export function zamliAylik(aylik: number, oranPct: number): { yeni: number; artis: number } | null {
  if (!Number.isFinite(aylik) || aylik <= 0 || !Number.isFinite(oranPct)) return null;
  const artis = Math.round(aylik * oranPct) / 100;
  return { yeni: Math.round((aylik + artis) * 100) / 100, artis };
}

// ---------------------------------------------------------------- KDV

export type KdvSonuc = { haric: number; kdv: number; dahil: number };

/** tutar KDV hariçse "haric", KDV dahilse "dahil" */
export function kdvHesapla(tutar: number, oranPct: number, mod: "haric" | "dahil"): KdvSonuc | null {
  if (!Number.isFinite(tutar) || tutar < 0 || !Number.isFinite(oranPct) || oranPct < 0) return null;
  const r = oranPct / 100;
  const r2 = (n: number) => Math.round(n * 100) / 100;
  if (mod === "haric") return { haric: r2(tutar), kdv: r2(tutar * r), dahil: r2(tutar * (1 + r)) };
  const haric = tutar / (1 + r);
  return { haric: r2(haric), kdv: r2(tutar - haric), dahil: r2(tutar) };
}

// ---------------------------------------------------------------- Enflasyon

export type YillikOran = { yil: number; oran: number };

/**
 * Başlangıç yılının başındaki (önceki yıl aralık fiyatlarıyla) tutarın bugünkü karşılığı.
 * Aralık/aralık yıllık oranlar ve varsa içinde bulunulan yılın birikimli oranı zincirlenir.
 */
export function enflasyonKarsiligi(tutar: number, baslangicYili: number, yillar: YillikOran[], yilIci?: { yil: number; oran: number }): { bugun: number; toplamPct: number; carpan: number } | null {
  if (!Number.isFinite(tutar) || tutar <= 0) return null;
  const secilen = yillar.filter((y) => y.yil >= baslangicYili).map((y) => y.oran);
  if (yilIci && yilIci.yil >= baslangicYili) secilen.push(yilIci.oran);
  if (!secilen.length) return null;
  const carpan = secilen.reduce((x, o) => x * (1 + o / 100), 1);
  return { bugun: Math.round(tutar * carpan * 100) / 100, toplamPct: (carpan - 1) * 100, carpan };
}

// ---------------------------------------------------------------- Yüzde

export type YuzdeMod = "yuzdesi" | "kacYuzde" | "degisim" | "artir" | "azalt";

export function yuzdeHesapla(mod: YuzdeMod, a: number, b: number): number | null {
  if (!Number.isFinite(a) || !Number.isFinite(b)) return null;
  switch (mod) {
    case "yuzdesi": // a'nın %b'si
      return (a * b) / 100;
    case "kacYuzde": // a, b'nin yüzde kaçı
      return b === 0 ? null : (a / b) * 100;
    case "degisim": // a'dan b'ye yüzde değişim
      return a === 0 ? null : ((b - a) / a) * 100;
    case "artir": // a'yı %b artır
      return a * (1 + b / 100);
    case "azalt": // a'yı %b azalt
      return a * (1 - b / 100);
  }
}
