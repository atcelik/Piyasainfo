"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { Quote } from "@/lib/market/types";
import { changeColor, formatCompact, formatNumber, formatPercent, formatSigned, formatTime } from "@/lib/format";
import { useFlash, useLiveQuotes } from "./useLiveQuotes";
import { ChangeBadge, Sparkline, cn } from "./ui";

type Col = "name" | "price" | "change" | "changePct" | "high" | "low" | "volume" | "time" | "spark";
type SortKey = Exclude<Col, "spark">;

type Props = {
  initial: Quote[];
  columns?: Col[];
  live?: boolean;
  searchable?: boolean;
  showCode?: boolean;
  dense?: boolean;
  caption?: string;
};

const LABELS: Record<Col, string> = {
  name: "Sembol",
  price: "Son",
  change: "Fark",
  changePct: "Değişim",
  high: "Yüksek",
  low: "Düşük",
  volume: "Hacim",
  time: "Saat",
  spark: "Gün içi",
};

function Row({ q, columns, showCode, dense }: { q: Quote; columns: Col[]; showCode?: boolean; dense?: boolean }) {
  const flash = useFlash(q.price);
  const pad = dense ? "py-2" : "py-3";
  return (
    <tr className="border-b border-border last:border-0 hover:bg-surface-2/60">
      {columns.map((c) => {
        switch (c) {
          case "name":
            return (
              <td key={c} className={cn(pad, "pl-4 pr-3")}>
                {q.href ? (
                  <Link href={q.href} className="group block">
                    <span className="block font-semibold group-hover:text-accent">{showCode ? q.id : q.label ?? q.name}</span>
                    <span className="block text-xs text-muted">{showCode ? q.name : q.label ? q.name : ""}</span>
                  </Link>
                ) : (
                  <span className="font-semibold">{q.label ?? q.name}</span>
                )}
              </td>
            );
          case "price":
            return (
              <td key={c} className={cn(pad, "num px-3 text-right font-semibold", flash)}>
                {formatNumber(q.price, q.decimals)}
              </td>
            );
          case "change":
            return (
              <td key={c} className={cn(pad, "num px-3 text-right", changeColor(q.change))}>
                {formatSigned(q.change, q.decimals)}
              </td>
            );
          case "changePct":
            return (
              <td key={c} className={cn(pad, "px-3 text-right")}>
                <ChangeBadge value={q.changePct} />
              </td>
            );
          case "high":
            return (
              <td key={c} className={cn(pad, "num hidden px-3 text-right text-muted md:table-cell")}>
                {formatNumber(q.high, q.decimals)}
              </td>
            );
          case "low":
            return (
              <td key={c} className={cn(pad, "num hidden px-3 text-right text-muted md:table-cell")}>
                {formatNumber(q.low, q.decimals)}
              </td>
            );
          case "volume":
            return (
              <td key={c} className={cn(pad, "num hidden px-3 text-right text-muted lg:table-cell")}>
                {formatCompact(q.volume)}
              </td>
            );
          case "time":
            return (
              <td key={c} className={cn(pad, "num hidden px-3 text-right text-xs text-muted sm:table-cell")}>
                {q.updatedAt ? formatTime(q.updatedAt) : "—"}
              </td>
            );
          case "spark":
            return (
              <td key={c} className={cn(pad, "hidden pl-3 pr-4 sm:table-cell")}>
                <Sparkline data={q.spark} positive={(q.changePct ?? 0) >= 0} className="ml-auto" />
              </td>
            );
        }
      })}
    </tr>
  );
}

export function QuoteTable({ initial, columns = ["name", "price", "change", "changePct", "high", "low", "spark"], live = true, searchable, showCode, dense, caption }: Props) {
  const liveQuotes = useLiveQuotes(initial, live ? 30_000 : 24 * 3600_000);
  const quotes = live ? liveQuotes : initial;
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 } | null>(null);
  const [q, setQ] = useState("");

  const rows = useMemo(() => {
    let r = quotes;
    if (q.trim()) {
      const s = q.trim().toLocaleLowerCase("tr-TR");
      r = r.filter((x) => `${x.id} ${x.name} ${x.label ?? ""}`.toLocaleLowerCase("tr-TR").includes(s));
    }
    if (sort) {
      const { key, dir } = sort;
      r = [...r].sort((a, b) => {
        if (key === "name") return dir * (a.label ?? a.id).localeCompare(b.label ?? b.id, "tr");
        const av = (key === "time" ? a.updatedAt : a[key]) ?? -Infinity;
        const bv = (key === "time" ? b.updatedAt : b[key]) ?? -Infinity;
        return dir * ((av as number) - (bv as number));
      });
    }
    return r;
  }, [quotes, sort, q]);

  function toggle(key: SortKey) {
    setSort((s) => (s?.key === key ? (s.dir === -1 ? { key, dir: 1 } : null) : { key, dir: -1 }));
  }

  const hideClass: Partial<Record<Col, string>> = {
    high: "hidden md:table-cell",
    low: "hidden md:table-cell",
    volume: "hidden lg:table-cell",
    time: "hidden sm:table-cell",
    spark: "hidden sm:table-cell",
  };

  return (
    <div>
      {searchable && (
        <div className="border-b border-border p-3">
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Sembol veya şirket ara…"
            aria-label="Tabloda ara"
            className="w-full rounded-lg border border-border bg-surface-2 px-3 py-2 text-sm outline-none focus:border-accent sm:max-w-xs"
          />
        </div>
      )}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          {caption && <caption className="sr-only">{caption}</caption>}
          <thead>
            <tr className="border-b border-border text-xs text-muted">
              {columns.map((c) => (
                <th
                  key={c}
                  scope="col"
                  className={cn(
                    "py-2.5 font-medium",
                    c === "name" ? "pl-4 pr-3 text-left" : c === "spark" ? "pl-3 pr-4 text-right" : "px-3 text-right",
                    hideClass[c],
                  )}
                  aria-sort={sort?.key === c ? (sort.dir === 1 ? "ascending" : "descending") : undefined}
                >
                  {c === "spark" ? (
                    LABELS[c]
                  ) : (
                    <button type="button" onClick={() => toggle(c)} className="inline-flex items-center gap-1 hover:text-fg">
                      {LABELS[c]}
                      <span aria-hidden className="text-[10px]">{sort?.key === c ? (sort.dir === 1 ? "▲" : "▼") : "↕"}</span>
                    </button>
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <Row key={r.id} q={r} columns={columns} showCode={showCode} dense={dense} />
            ))}
            {!rows.length && (
              <tr>
                <td colSpan={columns.length} className="px-4 py-8 text-center text-muted">
                  Sonuç bulunamadı.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function QuoteCards({ initial, live = true }: { initial: Quote[]; live?: boolean }) {
  const liveQuotes = useLiveQuotes(initial, live ? 30_000 : 24 * 3600_000);
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
      {liveQuotes.map((q) => (
        <QuoteCard key={q.id} q={q} />
      ))}
    </div>
  );
}

function QuoteCard({ q }: { q: Quote }) {
  const flash = useFlash(q.price);
  const inner = (
    <div className={cn("h-full rounded-xl border border-border bg-surface p-4 transition hover:border-accent/50", flash)}>
      <div className="flex items-start justify-between gap-2">
        <span className="text-sm font-semibold text-muted">{q.label ?? q.name}</span>
        <span className={cn("num text-xs font-semibold", changeColor(q.changePct))}>{formatPercent(q.changePct)}</span>
      </div>
      <div className="num mt-2 text-xl font-bold tracking-tight sm:text-2xl">{formatNumber(q.price, q.decimals)}</div>
      <Sparkline data={q.spark} width={160} height={32} positive={(q.changePct ?? 0) >= 0} className="mt-2 h-8 w-full" />
    </div>
  );
  return q.href ? (
    <Link href={q.href} className="block">
      {inner}
    </Link>
  ) : (
    inner
  );
}
