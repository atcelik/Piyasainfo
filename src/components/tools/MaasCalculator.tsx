"use client";

import { useMemo, useState } from "react";
import { maasHesapla, type PayrollParams } from "@/lib/payroll";
import { formatNumber, parseTrNumber } from "@/lib/format";

type Isveren = { tesviksiz: number; imalatDisi: number; imalat: number };
type Props = { base: Omit<PayrollParams, "isverenSgk">; isveren: Isveren };

const AYLAR = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
const SEKTOR: { key: keyof Isveren; label: string }[] = [
  { key: "imalatDisi", label: "İmalat dışı (2 puan)" },
  { key: "imalat", label: "İmalat (5 puan)" },
  { key: "tesviksiz", label: "İndirimsiz" },
];

const tl = (n: number) => `${formatNumber(n, 2)} ₺`;

export function MaasCalculator({ base, isveren }: Props) {
  const [mod, setMod] = useState<"brut" | "net">("brut");
  const [tutar, setTutar] = useState("50.000");
  const [sektor, setSektor] = useState<keyof Isveren>("imalatDisi");
  const [ay, setAy] = useState(0);

  const r = useMemo(() => maasHesapla(parseTrNumber(tutar), mod, { ...base, isverenSgk: isveren[sektor] }), [tutar, mod, sektor, base, isveren]);
  const a = r?.aylar[ay];

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          <div role="radiogroup" aria-label="Hesaplama yönü" className="grid grid-cols-2 gap-1 rounded-xl bg-surface-2 p-1">
            {(["brut", "net"] as const).map((m) => (
              <button
                key={m}
                type="button"
                role="radio"
                aria-checked={mod === m}
                onClick={() => setMod(m)}
                className={`h-11 rounded-lg text-sm font-bold transition ${mod === m ? "bg-accent text-white shadow" : "text-muted hover:text-fg"}`}
              >
                {m === "brut" ? "Brütten nete" : "Netten brüte"}
              </button>
            ))}
          </div>
          <div>
            <label htmlFor="m-amount" className="mb-1.5 block text-sm font-bold">{mod === "brut" ? "Aylık brüt maaş" : "Aylık net maaş"}</label>
            <div className="relative">
              <input id="m-amount" inputMode="decimal" value={tutar} onChange={(e) => setTutar(e.target.value)} className="num h-14 w-full rounded-xl border border-border bg-surface-2 px-4 pr-10 text-xl font-extrabold outline-none focus:border-accent" />
              <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-muted">₺</span>
            </div>
            <p className="mt-1 text-xs text-muted">Tutar 12 ay boyunca sabit kabul edilir.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="m-month" className="mb-1.5 block text-sm font-bold">Gösterilecek ay</label>
              <select id="m-month" value={ay} onChange={(e) => setAy(Number(e.target.value))} className="h-12 w-full rounded-xl border border-border bg-surface-2 px-3 font-semibold outline-none focus:border-accent">
                {AYLAR.map((m, i) => <option key={m} value={i}>{m}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="m-sector" className="mb-1.5 block text-sm font-bold">İşveren prim indirimi</label>
              <select id="m-sector" value={sektor} onChange={(e) => setSektor(e.target.value as keyof Isveren)} className="h-12 w-full rounded-xl border border-border bg-surface-2 px-3 font-semibold outline-none focus:border-accent">
                {SEKTOR.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
              </select>
            </div>
          </div>
        </div>

        <div className="rounded-2xl bg-navy p-6 text-navy-fg" aria-live="polite">
          <div className="text-sm font-bold text-navy-muted">{AYLAR[ay]} · {mod === "brut" ? "Net maaş" : "Gereken brüt maaş"}</div>
          <div className="num mt-1 text-4xl font-extrabold tracking-tight sm:text-5xl">{a ? tl(mod === "brut" ? a.net : a.brut) : "—"}</div>
          <div className="mt-2 text-sm text-navy-muted">{a ? `Vergi dilimi: %${a.dilim}` : "Tutar girin"}</div>
          {a && (
            <dl className="mt-5 space-y-1.5 border-t border-white/15 pt-4 text-sm">
              {[
                ["SGK primi (%14)", a.sgk],
                ["İşsizlik primi (%1)", a.issizlik],
                ["Gelir vergisi", a.gelirVergisi],
                ["Damga vergisi", a.damga],
                ["Asgari ücret vergi istisnası", a.vergiIstisnasi],
                ["İşverene toplam maliyet", a.maliyet],
              ].map(([k, v]) => (
                <div key={k as string} className="flex justify-between gap-3">
                  <dt className="text-navy-muted">{k}</dt>
                  <dd className="num whitespace-nowrap font-bold">{tl(v as number)}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </div>

      {r && (
        <div>
          <h2 className="mb-2 text-lg font-bold">12 aylık bordro</h2>
          <div className="no-scrollbar overflow-x-auto rounded-xl border border-border">
            <table className="num w-full min-w-[760px] text-right text-sm">
              <thead className="bg-surface-2 text-xs text-muted">
                <tr>
                  <th className="px-3 py-2 text-left">Ay</th>
                  <th className="px-3 py-2">Brüt</th>
                  <th className="px-3 py-2">SGK + işsizlik</th>
                  <th className="px-3 py-2">Gelir vergisi</th>
                  <th className="px-3 py-2">Damga</th>
                  <th className="px-3 py-2">Net</th>
                  <th className="px-3 py-2">Dilim</th>
                  <th className="px-3 py-2">İşveren maliyeti</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {r.aylar.map((m, i) => (
                  <tr key={m.ay} className={i === ay ? "bg-accent-soft" : undefined}>
                    <td className="px-3 py-2 text-left font-semibold">{AYLAR[i]}</td>
                    <td className="px-3 py-2">{formatNumber(m.brut, 2)}</td>
                    <td className="px-3 py-2">{formatNumber(m.sgk + m.issizlik, 2)}</td>
                    <td className="px-3 py-2">{formatNumber(m.gelirVergisi, 2)}</td>
                    <td className="px-3 py-2">{formatNumber(m.damga, 2)}</td>
                    <td className="px-3 py-2 font-bold">{formatNumber(m.net, 2)}</td>
                    <td className="px-3 py-2">%{m.dilim}</td>
                    <td className="px-3 py-2">{formatNumber(m.maliyet, 2)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="bg-surface-2 font-bold">
                <tr>
                  <td className="px-3 py-2 text-left">Yıllık</td>
                  <td className="px-3 py-2">{formatNumber(r.toplam.brut, 2)}</td>
                  <td className="px-3 py-2">{formatNumber(r.toplam.sgk + r.toplam.issizlik, 2)}</td>
                  <td className="px-3 py-2">{formatNumber(r.toplam.gelirVergisi, 2)}</td>
                  <td className="px-3 py-2">{formatNumber(r.toplam.damga, 2)}</td>
                  <td className="px-3 py-2">{formatNumber(r.toplam.net, 2)}</td>
                  <td className="px-3 py-2" />
                  <td className="px-3 py-2">{formatNumber(r.toplam.maliyet, 2)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
          <p className="mt-2 text-xs text-muted">
            Engellilik indirimi, ek ödemeler, teşvikler ve yıl içindeki ücret değişiklikleri hesaba katılmamıştır. Kesin tutar için bordronuzu esas alın.
          </p>
        </div>
      )}
    </div>
  );
}
