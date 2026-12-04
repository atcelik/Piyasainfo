"use client";

import { useState } from "react";
import { yuzdeHesapla, type YuzdeMod } from "@/lib/calc";
import { formatNumber, parseTrNumber } from "@/lib/format";

const MODLAR: { mod: YuzdeMod; soru: (a: string, b: string) => string; a: string; b: string; birim: "sayi" | "yuzde" }[] = [
  { mod: "yuzdesi", soru: (a, b) => `${a} sayısının %${b}'i kaçtır?`, a: "Sayı", b: "Yüzde", birim: "sayi" },
  { mod: "kacYuzde", soru: (a, b) => `${a}, ${b} sayısının yüzde kaçıdır?`, a: "Parça", b: "Bütün", birim: "yuzde" },
  { mod: "degisim", soru: (a, b) => `${a}'dan ${b}'ye değişim yüzde kaç?`, a: "Eski değer", b: "Yeni değer", birim: "yuzde" },
  { mod: "artir", soru: (a, b) => `${a} sayısını %${b} artırınca kaç olur?`, a: "Sayı", b: "Artış yüzdesi", birim: "sayi" },
  { mod: "azalt", soru: (a, b) => `${a} sayısını %${b} azaltınca kaç olur?`, a: "Sayı", b: "İndirim yüzdesi", birim: "sayi" },
];

const START: Record<YuzdeMod, [string, string]> = { yuzdesi: ["2.500", "18"], kacYuzde: ["450", "1.800"], degisim: ["40", "52"], artir: ["20.000", "31,13"], azalt: ["1.500", "25"] };

function Row({ m }: { m: (typeof MODLAR)[number] }) {
  const [a, setA] = useState(START[m.mod][0]);
  const [b, setB] = useState(START[m.mod][1]);
  const r = yuzdeHesapla(m.mod, parseTrNumber(a), parseTrNumber(b));
  const out = r == null ? "—" : m.birim === "yuzde" ? `%${formatNumber(r, 2)}` : formatNumber(r, 2);
  const cls = "num h-11 w-full rounded-lg border border-border bg-surface px-3 font-bold outline-none focus:border-accent";
  return (
    <div className="rounded-xl border border-border bg-surface-2 p-4">
      <div className="mb-2 text-sm font-bold">{m.soru(a || "…", b || "…")}</div>
      <div className="grid grid-cols-[1fr_1fr] gap-2 sm:grid-cols-[1fr_1fr_1.2fr] sm:items-end">
        <label className="text-xs text-muted">{m.a}<input aria-label={m.a} inputMode="decimal" value={a} onChange={(e) => setA(e.target.value)} className={cls} /></label>
        <label className="text-xs text-muted">{m.b}<input aria-label={m.b} inputMode="decimal" value={b} onChange={(e) => setB(e.target.value)} className={cls} /></label>
        <div className="col-span-2 flex h-11 items-center justify-between rounded-lg bg-navy px-3 text-navy-fg sm:col-span-1" aria-live="polite">
          <span className="text-xs text-navy-muted">Sonuç</span>
          <span className="num text-lg font-extrabold">{out}</span>
        </div>
      </div>
    </div>
  );
}

export function YuzdeCalculator() {
  return <div className="space-y-3">{MODLAR.map((m) => <Row key={m.mod} m={m} />)}</div>;
}
