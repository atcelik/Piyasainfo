"use client";

import { useMemo, useState } from "react";
import { kdvHesapla } from "@/lib/calc";
import { formatNumber, parseTrNumber } from "@/lib/format";
import { MoneyField, ResultPanel, ResultRows, Segmented } from "./fields";

const tl = (n: number) => `${formatNumber(n, 2)} ₺`;

export function KdvCalculator({ oranlar }: { oranlar: { oran: number; etiket: string }[] }) {
  const [mod, setMod] = useState<"haric" | "dahil">("haric");
  const [tutar, setTutar] = useState("1.000");
  const [oran, setOran] = useState<number | "diger">(20);
  const [diger, setDiger] = useState("18");
  const o = oran === "diger" ? parseTrNumber(diger) : oran;
  const r = useMemo(() => kdvHesapla(parseTrNumber(tutar), o, mod), [tutar, o, mod]);

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="space-y-4">
        <Segmented label="Tutar türü" value={mod} onChange={setMod} options={[{ value: "haric", label: "KDV hariç tutar" }, { value: "dahil", label: "KDV dahil tutar" }]} />
        <MoneyField id="kdv-tutar" label={mod === "haric" ? "KDV hariç tutar" : "KDV dahil tutar"} value={tutar} onChange={setTutar} />
        <div>
          <div className="mb-1.5 text-sm font-bold">KDV oranı</div>
          <Segmented
            label="KDV oranı"
            value={oran}
            onChange={setOran}
            options={[...oranlar.map((x) => ({ value: x.oran as number | "diger", label: x.etiket })), { value: "diger", label: "Diğer" }]}
          />
        </div>
        {oran === "diger" && <MoneyField id="kdv-diger" label="Oran" value={diger} onChange={setDiger} suffix="%" />}
      </div>
      <ResultPanel title={mod === "haric" ? "KDV dahil tutar" : "KDV hariç tutar"} value={r ? tl(mod === "haric" ? r.dahil : r.haric) : "—"} sub={r ? `KDV oranı: %${formatNumber(o, 2)}` : "Tutar girin"}>
        {r && <ResultRows rows={[["KDV hariç", tl(r.haric)], [`KDV (%${formatNumber(o, 2)})`, tl(r.kdv)], ["KDV dahil", tl(r.dahil)]]} />}
      </ResultPanel>
    </div>
  );
}
