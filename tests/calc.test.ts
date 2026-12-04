import { test } from "node:test";
import assert from "node:assert/strict";
import { convert, depositReturn, loanSchedule, maxPrincipal, realReturnPct } from "../src/lib/calc.ts";

test("kredi taksiti: vergisiz standart anüite", () => {
  const r = loanSchedule({ principal: 100000, monthlyRatePct: 2, months: 12 })!;
  assert.ok(Math.abs(r.installment - 9455.96) < 0.01);
  assert.equal(r.schedule.length, 12);
  assert.ok(Math.abs(r.schedule[11].balance) < 1e-6);
});

test("kredi taksiti: KKDF ve BSMV dahil", () => {
  const r = loanSchedule({ principal: 100000, monthlyRatePct: 3, months: 12, kkdfPct: 15, bsmvPct: 15 })!;
  assert.ok(Math.abs(r.installment - 10593.48) < 0.01);
  assert.ok(Math.abs(r.totalPayment - 127121.82) < 0.05);
  assert.ok(Math.abs(r.effectiveMonthlyPct - 3.9) < 1e-9);
  // Anapara toplamı krediye eşit olmalı
  const princ = r.schedule.reduce((s, x) => s + x.principal, 0);
  assert.ok(Math.abs(princ - 100000) < 0.01);
  // Vergiler faizin %30'u
  assert.ok(Math.abs(r.totalKkdf + r.totalBsmv - r.totalInterest * 0.3) < 0.01);
});

test("kredi: sıfır faiz ve geçersiz girişler", () => {
  assert.equal(loanSchedule({ principal: 1200, monthlyRatePct: 0, months: 12 })!.installment, 100);
  assert.equal(loanSchedule({ principal: 0, monthlyRatePct: 2, months: 12 }), null);
  assert.equal(loanSchedule({ principal: NaN, monthlyRatePct: 2, months: 12 }), null);
});

test("maxPrincipal, loanSchedule'ın tersidir", () => {
  const p = maxPrincipal(10593.48, 3, 12, 15, 15);
  assert.ok(Math.abs(p - 100000) < 1);
});

test("mevduat getirisi", () => {
  const r = depositReturn({ principal: 100000, annualRatePct: 36.5, days: 30, withholdingPct: 10 })!;
  assert.ok(Math.abs(r.grossInterest - 3000) < 1e-9);
  assert.ok(Math.abs(r.netInterest - 2700) < 1e-9);
  assert.ok(Math.abs(r.endBalance - 102700) < 1e-9);
});

test("reel getiri ve dönüşüm", () => {
  assert.ok(Math.abs(realReturnPct(40, 30) - 7.6923) < 1e-3);
  assert.equal(convert(100, 45, 1), 4500);
  assert.equal(convert(100, 0, 1), null);
});

import { asgariOdemeOrani, krediKartiHesapla, stopajOrani, yeniKira } from "../src/lib/calc.ts";
import rates from "../content/resmi-oranlar.json" with { type: "json" };

test("asgari ödeme kademeleri (BDDK 11605)", () => {
  const t = rates.kartAsgariOdeme.kademeler;
  assert.equal(asgariOdemeOrani(50000, t), 20);
  assert.equal(asgariOdemeOrani(100000, t), 20);
  assert.equal(asgariOdemeOrani(100001, t), 30);
  assert.equal(asgariOdemeOrani(200000, t), 30);
  assert.equal(asgariOdemeOrani(250000, t), 40);
  assert.equal(asgariOdemeOrani(0, t), null);
});

test("kredi kartı hesabı", () => {
  const r = krediKartiHesapla(150000, 40000, rates.kartAsgariOdeme.kademeler, rates.kartFaiz.kademeler)!;
  assert.equal(r.asgariOran, 30);
  assert.equal(r.asgariTutar, 12000);
  assert.equal(r.akdiOran, 3.58);
  assert.ok(Math.abs(r.kalanaFaiz - 1002.4) < 1e-9);
  assert.equal(krediKartiHesapla(50000, 29999, rates.kartAsgariOdeme.kademeler, rates.kartFaiz.kademeler)!.akdiOran, 3.08);
  assert.equal(krediKartiHesapla(50000, 30000, rates.kartAsgariOdeme.kademeler, rates.kartFaiz.kademeler)!.akdiOran, 3.58);
});

test("stopaj ve kira", () => {
  const t = rates.mevduatStopaji.kademeler;
  assert.equal(stopajOrani(32, t), 17.5);
  assert.equal(stopajOrani(182, t), 17.5);
  assert.equal(stopajOrani(183, t), 15);
  assert.equal(stopajOrani(400, t), 10);
  assert.deepEqual(yeniKira(20000, 31.23), { yeni: 26246, artis: 6246 });
});

test("emekli zammı: temmuz–kasım 2026 birikimli farkı %9,49", async () => {
  const { birikimliOran, zamliAylik } = await import("../src/lib/calc.ts");
  const R = (await import("../content/resmi-oranlar.json", { with: { type: "json" } })).default as any;
  const vals = R.enflasyon.aylar.filter((a: any) => a.oran != null).map((a: any) => a.oran);
  assert.equal(Math.round(birikimliOran(vals) * 100) / 100, 9.49);
  assert.deepEqual(zamliAylik(20000, 10), { yeni: 22000, artis: 2000 });
  assert.equal(R.kira.aylar.find((a: any) => a.ay === "2026-12").oran, 31.13);
});

test("KDV: hariçten dahile ve dahilden hariçe", async () => {
  const { kdvHesapla } = await import("../src/lib/calc.ts");
  assert.deepEqual(kdvHesapla(1000, 20, "haric"), { haric: 1000, kdv: 200, dahil: 1200 });
  assert.deepEqual(kdvHesapla(1200, 20, "dahil"), { haric: 1000, kdv: 200, dahil: 1200 });
  assert.deepEqual(kdvHesapla(110, 10, "dahil"), { haric: 100, kdv: 10, dahil: 110 });
  assert.equal(kdvHesapla(-1, 20, "haric"), null);
});

test("enflasyon: yıllık oranlar zincirlenir", async () => {
  const { enflasyonKarsiligi } = await import("../src/lib/calc.ts");
  const R = (await import("../content/resmi-oranlar.json", { with: { type: "json" } })).default as any;
  const y = R.enflasyonYillik;
  // 2025 başındaki 1.000 TL → 2025 sonu: 1.308,90
  const r1 = enflasyonKarsiligi(1000, 2025, y.yillar)!;
  assert.equal(r1.bugun, 1308.9);
  // 2024 ve 2025: 1,4438 × 1,3089
  const r2 = enflasyonKarsiligi(1000, 2024, y.yillar)!;
  assert.equal(r2.bugun, Math.round(1000 * 1.4438 * 1.3089 * 100) / 100);
  // yıl içi oran eklenir
  const r3 = enflasyonKarsiligi(1000, 2026, y.yillar, y.yilIci)!;
  assert.equal(r3.bugun, 1289.4);
});

test("yüzde hesaplama modları", async () => {
  const { yuzdeHesapla } = await import("../src/lib/calc.ts");
  assert.equal(yuzdeHesapla("yuzdesi", 250, 20), 50);
  assert.equal(yuzdeHesapla("kacYuzde", 50, 200), 25);
  assert.equal(yuzdeHesapla("degisim", 80, 100), 25);
  assert.ok(Math.abs(yuzdeHesapla("artir", 100, 15)! - 115) < 1e-9);
  assert.ok(Math.abs(yuzdeHesapla("azalt", 100, 15)! - 85) < 1e-9);
  assert.equal(yuzdeHesapla("kacYuzde", 1, 0), null);
});

test("gelir vergisi: ücret dışı tarife sabit tutarları", async () => {
  const { gelirVergisi } = await import("../src/lib/payroll.ts");
  const R = (await import("../content/resmi-oranlar.json", { with: { type: "json" } })).default as any;
  const d = R.gelirVergisiUcretDisi.dilimler;
  assert.ok(Math.abs(gelirVergisi(1000000, d) - 232500) < 0.01);
  assert.ok(Math.abs(gelirVergisi(5300000, d) - 1737500) < 0.01);
});
