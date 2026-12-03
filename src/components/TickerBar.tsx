"use client";

import Link from "next/link";
import type { Quote } from "@/lib/market/types";
import { changeColor, formatNumber, formatPercent } from "@/lib/format";
import { useLiveQuotes } from "./useLiveQuotes";

function Item({ q }: { q: Quote }) {
  const body = (
    <span className="flex items-center gap-2 whitespace-nowrap px-4 text-[13px]">
      <span className="font-semibold">{q.label ?? q.name}</span>
      <span className="num">{formatNumber(q.price, q.decimals)}</span>
      <span className={`num ${changeColor(q.changePct)}`}>{formatPercent(q.changePct)}</span>
    </span>
  );
  return q.href ? (
    <Link href={q.href} className="hover:bg-surface-2">
      {body}
    </Link>
  ) : (
    body
  );
}

export function TickerBar({ initial }: { initial: Quote[] }) {
  const quotes = useLiveQuotes(initial, 30_000);
  if (!quotes.length) return null;
  return (
    <div className="overflow-hidden border-b border-border bg-surface" aria-label="Canlı piyasa şeridi">
      <div className="ticker-track flex py-2">
        {[0, 1].map((k) => (
          <div key={k} className="flex divide-x divide-border" aria-hidden={k === 1}>
            {quotes.map((q) => (
              <Item key={`${k}-${q.id}`} q={q} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
