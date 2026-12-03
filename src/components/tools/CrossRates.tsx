"use client";

import { useState } from "react";
import { formatNumber } from "@/lib/format";
import { cn } from "../ui";
import type { Unit } from "./Converter";

export function CrossRates({ units, defaultSelected }: { units: Unit[]; defaultSelected: string[] }) {
  const [selected, setSelected] = useState<string[]>(defaultSelected);
  const available = units.filter((u) => u.tryValue != null);
  const shown = available.filter((u) => selected.includes(u.code));

  function toggle(code: string) {
    setSelected((s) => (s.includes(code) ? s.filter((c) => c !== code) : [...s, code]));
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2" aria-label="Para birimi seçimi">
        {available.map((u) => (
          <button
            key={u.code}
            type="button"
            aria-pressed={selected.includes(u.code)}
            onClick={() => toggle(u.code)}
            className={cn(
              "rounded-full border px-3 py-1 text-xs font-semibold transition",
              selected.includes(u.code) ? "border-accent bg-accent text-accent-fg" : "border-border text-muted hover:text-fg",
            )}
          >
            {u.code}
          </button>
        ))}
      </div>
      <div className="overflow-x-auto rounded-xl border border-border">
        <table className="w-full text-sm">
          <caption className="sr-only">Çapraz kur tablosu: satırdaki 1 birimin sütundaki karşılığı</caption>
          <thead>
            <tr className="border-b border-border bg-surface-2 text-xs text-muted">
              <th className="py-2.5 pl-4 pr-3 text-left font-medium">1 birim →</th>
              {shown.map((c) => (
                <th key={c.code} className="px-3 text-right font-semibold text-fg">
                  {c.code}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shown.map((r) => (
              <tr key={r.code} className="border-b border-border last:border-0">
                <th scope="row" className="py-2.5 pl-4 pr-3 text-left font-semibold">
                  {r.code}
                </th>
                {shown.map((c) => (
                  <td key={c.code} className={cn("num px-3 text-right", r.code === c.code && "text-muted")}>
                    {r.code === c.code ? "1" : formatNumber((r.tryValue as number) / (c.tryValue as number))}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-muted">Tabloda her satır, ilgili para biriminin 1 biriminin sütundaki para birimi cinsinden değerini gösterir.</p>
    </div>
  );
}
