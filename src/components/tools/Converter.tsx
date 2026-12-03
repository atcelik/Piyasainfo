"use client";

import { useMemo, useState } from "react";
import { convert } from "@/lib/calc";
import { formatNumber, parseTrNumber } from "@/lib/format";

export type Unit = {
  code: string;
  name: string;
  /** 1 biriminin TL karşılığı */
  tryValue: number | null;
  group?: string;
};

type Props = {
  units: Unit[];
  defaultFrom: string;
  defaultTo: string;
  defaultAmount?: string;
  quickAmounts?: number[];
};

function UnitSelect({ id, value, onChange, units, label }: { id: string; value: string; onChange: (v: string) => void; units: Unit[]; label: string }) {
  const groups = Array.from(new Set(units.map((u) => u.group ?? "")));
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-xs font-medium text-muted">
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg border border-border bg-surface-2 px-3 py-2.5 text-sm font-medium outline-none focus:border-accent"
      >
        {groups.map((g) =>
          g ? (
            <optgroup key={g} label={g}>
              {units.filter((u) => u.group === g).map((u) => (
                <option key={u.code} value={u.code} disabled={u.tryValue == null}>
                  {u.code} · {u.name}
                </option>
              ))}
            </optgroup>
          ) : (
            units.filter((u) => !u.group).map((u) => (
              <option key={u.code} value={u.code} disabled={u.tryValue == null}>
                {u.code} · {u.name}
              </option>
            ))
          ),
        )}
      </select>
    </div>
  );
}

export function Converter({ units, defaultFrom, defaultTo, defaultAmount = "1", quickAmounts = [1, 10, 100, 1000] }: Props) {
  const [amount, setAmount] = useState(defaultAmount);
  const [from, setFrom] = useState(defaultFrom);
  const [to, setTo] = useState(defaultTo);
  const map = useMemo(() => new Map(units.map((u) => [u.code, u])), [units]);

  const a = parseTrNumber(amount);
  const f = map.get(from);
  const t = map.get(to);
  const result = f?.tryValue != null && t?.tryValue != null ? convert(a, f.tryValue, t.tryValue) : null;
  const unitRate = f?.tryValue != null && t?.tryValue != null ? convert(1, f.tryValue, t.tryValue) : null;
  const inverse = f?.tryValue != null && t?.tryValue != null ? convert(1, t.tryValue, f.tryValue) : null;

  return (
    <div className="space-y-5">
      <div className="grid items-end gap-3 sm:grid-cols-[1fr_1fr_auto_1fr]">
        <div>
          <label htmlFor="cv-amount" className="mb-1.5 block text-xs font-medium text-muted">
            Miktar
          </label>
          <input
            id="cv-amount"
            inputMode="decimal"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="num w-full rounded-lg border border-border bg-surface-2 px-3 py-2.5 text-base font-semibold outline-none focus:border-accent"
          />
        </div>
        <UnitSelect id="cv-from" label="Kaynak" value={from} onChange={setFrom} units={units} />
        <button
          type="button"
          onClick={() => {
            setFrom(to);
            setTo(from);
          }}
          aria-label="Birimleri değiştir"
          className="mx-auto flex h-10 w-10 items-center justify-center rounded-full border border-border text-muted hover:bg-surface-2 hover:text-fg"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
            <path d="M7 4L3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7" />
          </svg>
        </button>
        <UnitSelect id="cv-to" label="Hedef" value={to} onChange={setTo} units={units} />
      </div>

      <div className="flex flex-wrap gap-2">
        {quickAmounts.map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => setAmount(String(q))}
            className="num rounded-full border border-border px-3 py-1 text-xs font-medium text-muted hover:text-fg"
          >
            {formatNumber(q, 0)}
          </button>
        ))}
      </div>

      <div className="rounded-xl bg-accent-soft p-5" aria-live="polite">
        <div className="text-sm text-muted">
          <span className="num">{Number.isFinite(a) ? formatNumber(a) : "—"}</span> {f?.name}
        </div>
        <div className="num mt-1 text-3xl font-extrabold tracking-tight">
          {result != null ? formatNumber(result) : "—"} <span className="text-lg font-semibold text-muted">{t?.code}</span>
        </div>
        <div className="mt-2 flex flex-wrap gap-x-4 text-xs text-muted">
          <span className="num">
            1 {f?.code} = {formatNumber(unitRate)} {t?.code}
          </span>
          <span className="num">
            1 {t?.code} = {formatNumber(inverse)} {f?.code}
          </span>
        </div>
      </div>
    </div>
  );
}
