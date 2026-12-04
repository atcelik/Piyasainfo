"use client";

import Link from "next/link";
import type { Quote } from "@/lib/market/types";
import { formatNumber, formatPercent } from "@/lib/format";
import { useFlash, useLiveQuotes } from "./useLiveQuotes";

function Cell({ q }: { q: Quote }) {
  const flash = useFlash(q.price);
  const up = (q.changePct ?? 0) >= 0;
  return (
    <Link href={q.href ?? "#"} className={`block min-w-[140px] flex-none whitespace-nowrap rounded-md px-3 py-2.5 hover:bg-white/5 lg:min-w-0 ${flash}`}>
      <span className="block text-[12px] font-semibold uppercase tracking-wide text-navy-muted">{q.label ?? q.name}</span>
      <span className="num text-base font-extrabold">{formatNumber(q.price, q.decimals != null ? Math.min(q.decimals, 2) : undefined)}</span>{" "}
      <span className={`num text-[13px] font-semibold ${q.changePct == null ? "text-navy-muted" : up ? "text-[#4ade80]" : "text-[#ff7b86]"}`}>
        {formatPercent(q.changePct)}
      </span>
    </Link>
  );
}

/** Başlığın altındaki canlı gösterge şeridi (lacivert zemin) */
export function TickerBar({ initial }: { initial: Quote[] }) {
  const quotes = useLiveQuotes(initial, 30_000);
  if (!quotes.length) return null;
  return (
    <div className="bg-navy text-navy-fg" aria-label="Canlı piyasa göstergeleri">
      <div className="no-scrollbar mx-auto flex w-full max-w-7xl gap-x-2 overflow-x-auto border-t border-white/10 px-2 sm:px-4 lg:grid lg:grid-cols-6">
        {quotes.map((q) => (
          <Cell key={q.id} q={q} />
        ))}
      </div>
    </div>
  );
}
