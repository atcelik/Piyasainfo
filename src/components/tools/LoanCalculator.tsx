"use client";

import { useMemo, useState } from "react";
import { loanSchedule } from "@/lib/calc";
import { formatNumber, parseTrNumber } from "@/lib/format";
import { cn } from "../ui";

export type LoanType = "ihtiyac" | "tasit" | "konut";

const PRESETS: Record<LoanType, { label: string; rate: string; months: string; kkdf: string; bsmv: string; amount: string }> = {
  ihtiyac: { label: "İhtiyaç", rate: "3,50", months: "24", kkdf: "15", bsmv: "15", amount: "100.000" },
  tasit: { label: "Taşıt", rate: "3,20", months: "24", kkdf: "15", bsmv: "15", amount: "500.000" },
  konut: { label: "Konut", rate: "2,80", months: "120", kkdf: "0", bsmv: "0", amount: "3.000.000" },
};

function Field({ id, label, value, onChange, suffix }: { id: string; label: string; value: string; onChange: (v: string) => void; suffix?: string }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-xs font-medium text-muted">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          inputMode="decimal"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="num w-full rounded-lg border border-border bg-surface-2 px-3 py-2.5 pr-12 text-base font-semibold outline-none focus:border-accent"
        />
        {suffix && <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted">{suffix}</span>}
      </div>
    </div>
  );
}

export function LoanCalculator({ taxes }: { taxes?: Record<LoanType, { kkdf: number; bsmv: number }> }) {
  const [type, setType] = useState<LoanType>("ihtiyac");
  const [amount, setAmount] = useState(PRESETS.ihtiyac.amount);
  const [rate, setRate] = useState(PRESETS.ihtiyac.rate);
  const [months, setMonths] = useState(PRESETS.ihtiyac.months);
  const [kkdf, setKkdf] = useState(PRESETS.ihtiyac.kkdf);
  const [bsmv, setBsmv] = useState(PRESETS.ihtiyac.bsmv);
  const [showAll, setShowAll] = useState(false);

  function choose(t: LoanType) {
    const p = { ...PRESETS[t], ...(taxes ? { kkdf: String(taxes[t].kkdf), bsmv: String(taxes[t].bsmv) } : {}) };
    setType(t);
    setAmount(p.amount);
    setRate(p.rate);
    setMonths(p.months);
    setKkdf(p.kkdf);
    setBsmv(p.bsmv);
  }

  const result = useMemo(
    () =>
      loanSchedule({
        principal: parseTrNumber(amount),
        monthlyRatePct: parseTrNumber(rate),
        months: parseTrNumber(months),
        kkdfPct: parseTrNumber(kkdf) || 0,
        bsmvPct: parseTrNumber(bsmv) || 0,
      }),
    [amount, rate, months, kkdf, bsmv],
  );

  const rows = result ? (showAll ? result.schedule : result.schedule.slice(0, 12)) : [];

  return (
    <div className="space-y-6">
      <div role="tablist" aria-label="Kredi türü" className="inline-flex rounded-lg border border-border bg-surface-2 p-1">
        {(Object.keys(PRESETS) as LoanType[]).map((t) => (
          <button
            key={t}
            role="tab"
            aria-selected={type === t}
            onClick={() => choose(t)}
            className={cn("rounded-md px-4 py-1.5 text-sm font-semibold", type === t ? "bg-surface shadow-sm" : "text-muted hover:text-fg")}
          >
            {PRESETS[t].label}
          </button>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <Field id="ln-amount" label="Kredi tutarı" value={amount} onChange={setAmount} suffix="₺" />
        <Field id="ln-rate" label="Aylık faiz" value={rate} onChange={setRate} suffix="%" />
        <Field id="ln-months" label="Vade" value={months} onChange={setMonths} suffix="ay" />
        <Field id="ln-kkdf" label="KKDF" value={kkdf} onChange={setKkdf} suffix="%" />
        <Field id="ln-bsmv" label="BSMV" value={bsmv} onChange={setBsmv} suffix="%" />
      </div>

      {result ? (
        <>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4" aria-live="polite">
            <Stat label="Aylık taksit" value={`${formatNumber(result.installment, 2)} ₺`} strong />
            <Stat label="Toplam geri ödeme" value={`${formatNumber(result.totalPayment, 2)} ₺`} />
            <Stat label="Toplam faiz" value={`${formatNumber(result.totalInterest, 2)} ₺`} />
            <Stat label="KKDF + BSMV" value={`${formatNumber(result.totalKkdf + result.totalBsmv, 2)} ₺`} />
          </div>
          <p className="text-xs text-muted">
            Vergiler dahil efektif aylık oran %{formatNumber(result.effectiveMonthlyPct, 3)} · yıllık bileşik maliyet yaklaşık %
            {formatNumber(result.annualCostPct, 2)}. Tahsis ücreti ve sigorta gibi masraflar dahil değildir.
          </p>

          <div className="overflow-x-auto rounded-xl border border-border">
            <table className="w-full text-sm">
              <caption className="sr-only">Ödeme planı</caption>
              <thead>
                <tr className="border-b border-border bg-surface-2 text-xs text-muted">
                  <th className="py-2.5 pl-4 pr-3 text-left font-medium">Ay</th>
                  <th className="px-3 text-right font-medium">Taksit</th>
                  <th className="px-3 text-right font-medium">Anapara</th>
                  <th className="px-3 text-right font-medium">Faiz</th>
                  <th className="hidden px-3 text-right font-medium sm:table-cell">KKDF</th>
                  <th className="hidden px-3 text-right font-medium sm:table-cell">BSMV</th>
                  <th className="pl-3 pr-4 text-right font-medium">Kalan</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.month} className="border-b border-border last:border-0">
                    <td className="num py-2 pl-4 pr-3">{r.month}</td>
                    <td className="num px-3 text-right font-medium">{formatNumber(r.installment, 2)}</td>
                    <td className="num px-3 text-right">{formatNumber(r.principal, 2)}</td>
                    <td className="num px-3 text-right">{formatNumber(r.interest, 2)}</td>
                    <td className="num hidden px-3 text-right text-muted sm:table-cell">{formatNumber(r.kkdf, 2)}</td>
                    <td className="num hidden px-3 text-right text-muted sm:table-cell">{formatNumber(r.bsmv, 2)}</td>
                    <td className="num pl-3 pr-4 text-right text-muted">{formatNumber(r.balance, 2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {result.schedule.length > 12 && (
            <button type="button" onClick={() => setShowAll((s) => !s)} className="text-sm font-semibold text-accent hover:underline">
              {showAll ? "Daha az göster" : `Tüm ödeme planını göster (${result.schedule.length} ay)`}
            </button>
          )}
        </>
      ) : (
        <p className="text-sm text-down">Lütfen geçerli bir tutar, faiz oranı ve vade girin.</p>
      )}
    </div>
  );
}

function Stat({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className={cn("rounded-xl border p-4", strong ? "border-accent/40 bg-accent-soft" : "border-border bg-surface")}>
      <div className="text-xs text-muted">{label}</div>
      <div className={cn("num mt-1 font-bold", strong ? "text-2xl" : "text-lg")}>{value}</div>
    </div>
  );
}
