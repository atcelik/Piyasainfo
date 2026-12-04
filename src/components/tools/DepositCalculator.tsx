"use client";

import { useMemo, useState } from "react";
import { depositReturn, realReturnPct, stopajOrani, type TermTier } from "@/lib/calc";
import { formatNumber, parseTrNumber } from "@/lib/format";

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

export function DepositCalculator({ tiers }: { tiers: TermTier[] }) {
  const [amount, setAmount] = useState("100.000");
  const [rate, setRate] = useState("40");
  const [days, setDays] = useState("32");
  const [taxInput, setTax] = useState<string | null>(null);
  const autoTax = stopajOrani(parseTrNumber(days), tiers);
  const tax = taxInput ?? (autoTax != null ? String(autoTax).replace(".", ",") : "");
  const [inflation, setInflation] = useState("30");

  const r = useMemo(
    () =>
      depositReturn({
        principal: parseTrNumber(amount),
        annualRatePct: parseTrNumber(rate),
        days: parseTrNumber(days),
        withholdingPct: parseTrNumber(tax) || 0,
      }),
    [amount, rate, days, tax],
  );
  const infl = parseTrNumber(inflation);
  const real = r && Number.isFinite(infl) ? realReturnPct(r.netAnnualPct, infl) : null;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <Field id="dp-amount" label="Anapara" value={amount} onChange={setAmount} suffix="₺" />
        <Field id="dp-rate" label="Yıllık brüt faiz" value={rate} onChange={setRate} suffix="%" />
        <Field id="dp-days" label="Vade" value={days} onChange={setDays} suffix="gün" />
        <Field id="dp-tax" label={taxInput == null ? "Stopaj (vadeye göre)" : "Stopaj (elle)"} value={tax} onChange={setTax} suffix="%" />
        <Field id="dp-infl" label="Yıllık enflasyon" value={inflation} onChange={setInflation} suffix="%" />
      </div>
      {r ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4" aria-live="polite">
          <div className="rounded-xl border border-accent/40 bg-accent-soft p-4">
            <div className="text-xs text-muted">Net getiri</div>
            <div className="num mt-1 text-2xl font-bold">{formatNumber(r.netInterest, 2)} ₺</div>
          </div>
          <div className="rounded-xl border border-border p-4">
            <div className="text-xs text-muted">Vade sonu bakiye</div>
            <div className="num mt-1 text-lg font-bold">{formatNumber(r.endBalance, 2)} ₺</div>
          </div>
          <div className="rounded-xl border border-border p-4">
            <div className="text-xs text-muted">Brüt faiz / Stopaj</div>
            <div className="num mt-1 text-lg font-bold">
              {formatNumber(r.grossInterest, 2)} / {formatNumber(r.withholding, 2)}
            </div>
          </div>
          <div className="rounded-xl border border-border p-4">
            <div className="text-xs text-muted">Net yıllık / Reel getiri</div>
            <div className="num mt-1 text-lg font-bold">
              %{formatNumber(r.netAnnualPct, 2)} / <span className={real != null && real < 0 ? "text-down" : "text-up"}>%{formatNumber(real, 2)}</span>
            </div>
          </div>
        </div>
      ) : (
        <p className="text-sm text-down">Lütfen geçerli değerler girin.</p>
      )}
      <p className="text-xs text-muted">
        Basit faiz ile, yılı 365 gün kabul ederek hesaplanır. Stopaj, TL vadeli mevduat için vadeye göre güncel orandan
        otomatik seçilir (6 aya kadar, 1 yıla kadar, 1 yıldan uzun); farklıysa elle değiştirebilirsiniz. Reel getiri, net
        yıllık faizin yıllık enflasyona göre Fisher denklemiyle düzeltilmiş halidir.
      </p>
    </div>
  );
}
