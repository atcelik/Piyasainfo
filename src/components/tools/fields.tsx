"use client";

import type { ReactNode } from "react";

export const inputCls = "num h-14 w-full rounded-xl border border-border bg-surface-2 px-4 text-xl font-extrabold outline-none focus:border-accent";

export function MoneyField({ id, label, value, onChange, hint, suffix = "₺" }: { id: string; label: string; value: string; onChange: (v: string) => void; hint?: ReactNode; suffix?: string }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-bold">{label}</label>
      <div className="relative">
        <input id={id} inputMode="decimal" value={value} onChange={(e) => onChange(e.target.value)} className={`${inputCls} ${suffix ? "pr-10" : ""}`} />
        {suffix && <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-muted">{suffix}</span>}
      </div>
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </div>
  );
}

export function Segmented<T extends string | number>({ label, value, options, onChange }: { label: string; value: T; options: { value: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <div role="radiogroup" aria-label={label} className="grid gap-1 rounded-xl bg-surface-2 p-1" style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}>
      {options.map((o) => (
        <button
          key={String(o.value)}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          onClick={() => onChange(o.value)}
          className={`h-11 rounded-lg px-2 text-sm font-bold transition ${value === o.value ? "bg-accent text-white shadow" : "text-muted hover:text-fg"}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function ResultPanel({ title, value, sub, children }: { title: string; value: string; sub?: ReactNode; children?: ReactNode }) {
  return (
    <div className="rounded-2xl bg-navy p-6 text-navy-fg" aria-live="polite">
      <div className="text-sm font-bold text-navy-muted">{title}</div>
      <div className="num mt-1 break-words text-4xl font-extrabold tracking-tight sm:text-5xl">{value}</div>
      {sub && <div className="mt-2 text-sm text-navy-muted">{sub}</div>}
      {children}
    </div>
  );
}

export function ResultRows({ rows }: { rows: [string, string][] }) {
  return (
    <dl className="mt-5 space-y-1.5 border-t border-white/15 pt-4 text-sm">
      {rows.map(([k, v]) => (
        <div key={k} className="flex justify-between gap-3">
          <dt className="text-navy-muted">{k}</dt>
          <dd className="num whitespace-nowrap font-bold">{v}</dd>
        </div>
      ))}
    </dl>
  );
}
