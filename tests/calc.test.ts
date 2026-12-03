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
