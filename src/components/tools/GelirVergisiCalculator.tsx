"use client";

import { useMemo, useState } from "react";
import { dilimOrani, gelirVergisi, type TaxBracket } from "@/lib/payroll";
import { formatNumber, parseTrNumber } from "@/lib/format";
import { MoneyField, ResultPanel, ResultRows, Segmented } from "./fields";

const tl = (n: number) => `${formatNumber(n, 2)} ₺`;

export function GelirVergisiCalculator({ ucret, ucretDisi }: { ucret: TaxBracket[]; ucretDisi: TaxBracket[] }) {
  const [tur, setTur] = useState<"ucret" | "diger">("diger");
  const [matrah, setMatrah] = useState("600.000");
  const dilimler = tur === "ucret" ? ucret : ucretDisi;
  const m = parseTrNumber(matrah);

  const r = useMemo(() => {
    if (!Number.isFinite(m) || m <= 0) return null;
    const vergi = gelirVergisi(m, dilimler);
    let alt = 0;
    const dagilim = dilimler
      .map((d) => {
        const ust = d.ustSinir ?? Infinity;
        const kisim = Math.max(0, Math.min(m, ust) - alt);
        const row = { aralik: d.ustSinir == null ? `${formatNumber(alt, 0)} üzeri` : `${formatNumber(alt, 0)}–${formatNumber(d.ustSinir, 0)}`, oran: d.oran, kisim, vergi: kisim * (d.oran / 100) };
        alt = ust;
        return row;
      })
      .filter((x) => x.kisim > 0);
    return { vergi, efektif: (vergi / m) * 100, marjinal: dilimOrani(m, dilimler), net: m - vergi, dagilim };
  }, [m, dilimler]);

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          <Segmented label="Gelir türü" value={tur} onChange={setTur} options={[{ value: "diger", label: "Kira, serbest meslek" }, { value: "ucret", label: "Ücret" }]} />
          <MoneyField id="gv-matrah" label="Yıllık vergi matrahı" value={matrah} onChange={setMatrah} hint="İstisnalar ve indirimler düşüldükten sonra kalan tutar. Kira gelirinde önce konut istisnası ve gider düşülür." />
        </div>
        <ResultPanel title="Hesaplanan gelir vergisi" value={r ? tl(r.vergi) : "—"} sub={r ? `Ortalama oran %${formatNumber(r.efektif, 2)} · son dilim %${r.marjinal}` : "Matrah girin"}>
          {r && <ResultRows rows={[["Matrah", tl(m)], ["Vergi", tl(r.vergi)], ["Vergi sonrası kalan", tl(r.net)]]} />}
        </ResultPanel>
      </div>
      {r && (
        <div className="no-scrollbar overflow-x-auto rounded-xl border border-border">
          <table className="num w-full min-w-[420px] text-right text-sm">
            <thead className="bg-surface-2 text-xs text-muted">
              <tr><th className="px-3 py-2 text-left">Dilim (TL)</th><th className="px-3 py-2">Oran</th><th className="px-3 py-2">Dilimdeki tutar</th><th className="px-3 py-2">Vergi</th></tr>
            </thead>
            <tbody className="divide-y divide-border">
              {r.dagilim.map((d) => (
                <tr key={d.aralik}><td className="whitespace-nowrap px-3 py-2 text-left">{d.aralik}</td><td className="px-3 py-2">%{d.oran}</td><td className="px-3 py-2">{formatNumber(d.kisim, 2)}</td><td className="px-3 py-2 font-bold">{formatNumber(d.vergi, 2)}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
