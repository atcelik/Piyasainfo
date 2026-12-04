"use client";

import { useMemo, useState } from "react";
import { yeniKira } from "@/lib/calc";
import { formatNumber, parseTrNumber } from "@/lib/format";
import type { KiraAy } from "@/lib/rates";

type Props = { months: (KiraAy & { label: string })[] };

export function KiraCalculator({ months }: Props) {
  const available = months.filter((m) => m.oran != null);
  const [rent, setRent] = useState("20.000");
  const [month, setMonth] = useState(available[0]?.ay ?? "");
  const [manual, setManual] = useState("");

  const selected = months.find((m) => m.ay === month);
  const rate = selected?.oran ?? parseTrNumber(manual);
  const result = useMemo(() => yeniKira(parseTrNumber(rent), rate), [rent, rate]);

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
      <div className="space-y-4">
        <div>
          <label htmlFor="k-rent" className="mb-1.5 block text-sm font-bold">Şu anki aylık kira</label>
          <div className="relative">
            <input id="k-rent" inputMode="decimal" value={rent} onChange={(e) => setRent(e.target.value)} className="num h-14 w-full rounded-xl border border-border bg-surface-2 px-4 pr-10 text-xl font-extrabold outline-none focus:border-accent" />
            <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-muted">₺</span>
          </div>
        </div>
        <div>
          <label htmlFor="k-month" className="mb-1.5 block text-sm font-bold">Sözleşmenin yenilendiği ay</label>
          <select id="k-month" value={month} onChange={(e) => setMonth(e.target.value)} className="h-12 w-full rounded-xl border border-border bg-surface-2 px-3 font-semibold outline-none focus:border-accent">
            {months.map((m) => (
              <option key={m.ay} value={m.ay}>
                {m.label} {m.oran != null ? `· %${formatNumber(m.oran, 2)}` : "· oran girilmedi"}
              </option>
            ))}
          </select>
        </div>
        {selected?.oran == null && (
          <div>
            <label htmlFor="k-manual" className="mb-1.5 block text-sm font-bold">Bu ayın oranı (%)</label>
            <input id="k-manual" inputMode="decimal" value={manual} onChange={(e) => setManual(e.target.value)} placeholder="TÜİK'in açıkladığı oranı yazın" className="num h-12 w-full rounded-xl border border-border bg-surface-2 px-3 font-semibold outline-none focus:border-accent" />
          </div>
        )}
      </div>
      <div className="rounded-2xl bg-accent p-6 text-accent-fg" aria-live="polite">
        <div className="text-sm font-bold opacity-90">Yasal üst sınırla yeni kira</div>
        <div className="num mt-1 text-5xl font-extrabold tracking-tight">{result ? `${formatNumber(result.yeni, 2)} ₺` : "—"}</div>
        <div className="num mt-2 text-sm opacity-90">
          {result ? `Aylık artış ${formatNumber(result.artis, 2)} ₺ · yıllık ek ödeme ${formatNumber(result.artis * 12, 2)} ₺` : "Kira ve oran girin"}
        </div>
        <div className="mt-4 text-sm opacity-90">Kullanılan oran: {Number.isFinite(rate) ? `%${formatNumber(rate, 2)}` : "—"} ({selected?.label})</div>
        <p className="mt-4 border-t border-white/25 pt-3 text-xs opacity-85">
          Bu oran yasal üst sınırdır; taraflar daha düşük bir artışta anlaşabilir. Beş yılı dolduran sözleşmelerde kira bedeli
          hâkim kararıyla yeniden belirlenebilir.
        </p>
      </div>
    </div>
  );
}
