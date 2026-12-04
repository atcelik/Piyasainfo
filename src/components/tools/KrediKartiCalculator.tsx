"use client";

import { useMemo, useState } from "react";
import { krediKartiHesapla, type DebtTier, type LimitTier } from "@/lib/calc";
import { formatNumber, parseTrNumber } from "@/lib/format";

type Props = { limitTiers: LimitTier[]; debtTiers: DebtTier[] };

function Field({ id, label, value, onChange, hint }: { id: string; label: string; value: string; onChange: (v: string) => void; hint?: string }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-bold">{label}</label>
      <div className="relative">
        <input id={id} inputMode="decimal" value={value} onChange={(e) => onChange(e.target.value)} className="num h-14 w-full rounded-xl border border-border bg-surface-2 px-4 pr-10 text-xl font-extrabold outline-none focus:border-accent" />
        <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-muted">₺</span>
      </div>
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </div>
  );
}

export function KrediKartiCalculator({ limitTiers, debtTiers }: Props) {
  const [limit, setLimit] = useState("150.000");
  const [debt, setDebt] = useState("40.000");
  const r = useMemo(() => krediKartiHesapla(parseTrNumber(limit), parseTrNumber(debt), limitTiers, debtTiers), [limit, debt, limitTiers, debtTiers]);

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="space-y-4">
        <Field id="cc-limit" label="Kartın toplam limiti" value={limit} onChange={setLimit} hint="Asgari ödeme oranını harcamanız değil, kart limitiniz belirler." />
        <Field id="cc-debt" label="Dönem borcu (ekstre tutarı)" value={debt} onChange={setDebt} />
      </div>
      <div className="rounded-2xl bg-navy p-6 text-navy-fg" aria-live="polite">
        <div className="text-sm font-bold text-navy-muted">Asgari ödeme tutarı</div>
        <div className="num mt-1 text-5xl font-extrabold tracking-tight">{r ? `${formatNumber(r.asgariTutar, 2)} ₺` : "—"}</div>
        <div className="mt-2 text-sm text-navy-muted">{r ? `Limitinize göre oran: %${formatNumber(r.asgariOran, 0)}` : "Limit ve borç girin"}</div>
        <dl className="mt-5 grid gap-3 border-t border-white/15 pt-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-navy-muted">Uygulanabilecek azami akdi faiz</dt>
            <dd className="num text-xl font-extrabold">{r ? `%${formatNumber(r.akdiOran, 2)} / ay` : "—"}</dd>
          </div>
          <div>
            <dt className="text-navy-muted">Yalnızca asgari ödenirse 1 aylık faiz</dt>
            <dd className="num text-xl font-extrabold">{r ? `${formatNumber(r.kalanaFaiz, 2)} ₺` : "—"}</dd>
          </div>
        </dl>
        <p className="mt-4 text-xs text-navy-muted">
          Faiz tutarına ayrıca KKDF ve BSMV eklenir. Bankanız azami oranın altında faiz uygulayabilir; kesin tutar için
          ekstrenizi esas alın. Asgari tutarın altında ödeme yapılırsa gecikme faizi işler.
        </p>
      </div>
    </div>
  );
}
