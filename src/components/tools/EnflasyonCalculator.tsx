"use client";

import { useMemo, useState } from "react";
import { enflasyonKarsiligi, type YillikOran } from "@/lib/calc";
import { formatNumber, parseTrNumber } from "@/lib/format";
import { MoneyField, ResultPanel, ResultRows } from "./fields";

const tl = (n: number) => `${formatNumber(n, 2)} ₺`;

type Props = { yillar: YillikOran[]; yilIci: { yil: number; oran: number }; sonAyEtiket: string };

export function EnflasyonCalculator({ yillar, yilIci, sonAyEtiket }: Props) {
  const secenekler = [...yillar.map((y) => y.yil), yilIci.yil].sort((a, b) => b - a);
  const [tutar, setTutar] = useState("10.000");
  const [yil, setYil] = useState(2020);
  const t = parseTrNumber(tutar);
  const r = useMemo(() => enflasyonKarsiligi(t, yil, yillar, yilIci), [t, yil, yillar, yilIci]);

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="space-y-4">
        <MoneyField id="enf-tutar" label="Tutar" value={tutar} onChange={setTutar} />
        <div>
          <label htmlFor="enf-yil" className="mb-1.5 block text-sm font-bold">Hangi yılın başındaki para?</label>
          <select id="enf-yil" value={yil} onChange={(e) => setYil(Number(e.target.value))} className="h-12 w-full rounded-xl border border-border bg-surface-2 px-3 font-semibold outline-none focus:border-accent">
            {secenekler.map((y) => <option key={y} value={y}>{y} başı (Ocak {y})</option>)}
          </select>
          <p className="mt-1 text-xs text-muted">Hesap {sonAyEtiket} sonuna kadar açıklanan TÜFE verileriyle yapılır.</p>
        </div>
      </div>
      <ResultPanel title={`Bugünkü karşılığı (${sonAyEtiket})`} value={r ? tl(r.bugun) : "—"} sub={r ? `Toplam fiyat artışı: %${formatNumber(r.toplamPct, 1)}` : "Tutar girin"}>
        {r && (
          <ResultRows
            rows={[
              [`${yil} başındaki tutar`, tl(t)],
              ["Fiyatlar kaç kat arttı", `${formatNumber(r.carpan, 2)} kat`],
              [`Bugün ${tl(t)}, ${yil} başı fiyatlarıyla`, tl(t / r.carpan)],
            ]}
          />
        )}
        <p className="mt-4 text-xs text-navy-muted">Son satır tersini gösterir: bugün elinizdeki aynı tutar, {yil} başındaki fiyatlarla bu kadar alım gücüne denk gelir.</p>
      </ResultPanel>
    </div>
  );
}
