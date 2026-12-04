"use client";

import { useMemo, useState } from "react";
import { birikimliOran, zamliAylik } from "@/lib/calc";
import { formatNumber, parseTrNumber } from "@/lib/format";
import type { EmekliDurum } from "@/lib/rates";

const tl = (n: number) => `${formatNumber(n, 2)} ₺`;

export function EmekliCalculator({ durum }: { durum: EmekliDurum }) {
  const eksik = durum.aylar.filter((a) => a.oran == null);
  const [aylik, setAylik] = useState("25.000");
  const [tahmin, setTahmin] = useState(eksik.length ? "1,00" : "");

  const oran = useMemo(() => {
    if (durum.kesin != null) return durum.kesin;
    const t = parseTrNumber(tahmin);
    const vals = durum.aylar.map((a) => (a.oran != null ? a.oran : Number.isFinite(t) ? t : 0));
    return Math.round(birikimliOran(vals) * 100) / 100;
  }, [durum, tahmin]);
  const r = useMemo(() => zamliAylik(parseTrNumber(aylik), oran), [aylik, oran]);
  const kesin = durum.kesin != null;

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="space-y-4">
        <div>
          <label htmlFor="e-aylik" className="mb-1.5 block text-sm font-bold">Şu anki net emekli aylığı</label>
          <div className="relative">
            <input id="e-aylik" inputMode="decimal" value={aylik} onChange={(e) => setAylik(e.target.value)} className="num h-14 w-full rounded-xl border border-border bg-surface-2 px-4 pr-10 text-xl font-extrabold outline-none focus:border-accent" />
            <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-muted">₺</span>
          </div>
        </div>
        <div className="overflow-hidden rounded-xl border border-border">
          <table className="num w-full text-sm">
            <tbody className="divide-y divide-border">
              {durum.aylar.map((a) => (
                <tr key={a.ay}>
                  <td className="px-3 py-2 font-semibold">{a.label}</td>
                  <td className="px-3 py-2 text-right">
                    {a.oran != null ? (
                      `%${formatNumber(a.oran, 2)}`
                    ) : kesin ? (
                      "—"
                    ) : (
                      <span className="inline-flex items-center gap-1">
                        <span className="text-xs text-muted">tahmin %</span>
                        <input aria-label={`${a.label} için tahmini aylık enflasyon`} inputMode="decimal" value={tahmin} onChange={(e) => setTahmin(e.target.value)} className="h-8 w-20 rounded-lg border border-border bg-surface-2 px-2 text-right font-bold outline-none focus:border-accent" />
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!kesin && (
          <p className="text-xs text-muted">
            Açıklanan {durum.bilinen} ayın birikimli farkı %{formatNumber(durum.birikimli, 2)}. Eksik ay için kendi tahmininizi girin; kesin oran son veri açıklanınca bu sayfada güncellenir.
          </p>
        )}
      </div>
      <div className="rounded-2xl bg-navy p-6 text-navy-fg" aria-live="polite">
        <div className="text-sm font-bold text-navy-muted">{kesin ? "Zamlı aylık" : "Tahmini zamlı aylık"}</div>
        <div className="num mt-1 text-4xl font-extrabold tracking-tight sm:text-5xl">{r ? tl(r.yeni) : "—"}</div>
        <div className="mt-2 text-sm text-navy-muted">{kesin ? "Kesinleşen" : "Tahmini"} artış oranı: %{formatNumber(oran, 2)}</div>
        {r && (
          <dl className="mt-5 space-y-1.5 border-t border-white/15 pt-4 text-sm">
            <div className="flex justify-between gap-3"><dt className="text-navy-muted">Aylık artış</dt><dd className="num font-bold">{tl(r.artis)}</dd></div>
            <div className="flex justify-between gap-3"><dt className="text-navy-muted">Altı aylık ek gelir</dt><dd className="num font-bold">{tl(r.artis * 6)}</dd></div>
          </dl>
        )}
        <p className="mt-4 text-xs text-navy-muted">
          Hesap SSK ve Bağ-Kur aylıkları içindir. En düşük aylık tutarı ayrıca yasayla belirlenir; bu tutarın altında kalan aylıklar için sonuç farklı olabilir.
        </p>
      </div>
    </div>
  );
}
