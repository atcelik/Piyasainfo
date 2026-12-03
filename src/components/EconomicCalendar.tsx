"use client";

import { useMemo, useState } from "react";
import type { CalendarEvent } from "@/lib/calendar";
import { formatDate } from "@/lib/format";
import { cn } from "./ui";

type Props = {
  events: CalendarEvent[];
  countries: Record<string, { name: string; flag: string }>;
  today: string;
  compact?: boolean;
};

function Stars({ n }: { n: number }) {
  return (
    <span className="inline-flex gap-0.5" aria-label={`Önem: ${n}/3`} title={["", "Düşük", "Orta", "Yüksek"][n]}>
      {[1, 2, 3].map((i) => (
        <span key={i} className={cn("h-2 w-2 rounded-full", i <= n ? (n === 3 ? "bg-down" : n === 2 ? "bg-warn" : "bg-muted") : "bg-surface-2")} />
      ))}
    </span>
  );
}

export function EconomicCalendar({ events, countries, today, compact }: Props) {
  const [country, setCountry] = useState<string>("all");
  const [minImp, setMinImp] = useState(1);
  const [scope, setScope] = useState<"upcoming" | "all">("upcoming");

  const filtered = useMemo(
    () =>
      events.filter(
        (e) => (country === "all" || e.country === country) && e.importance >= minImp && (scope === "all" || e.date >= today),
      ),
    [events, country, minImp, scope, today],
  );

  const days = useMemo(() => {
    const m = new Map<string, CalendarEvent[]>();
    for (const e of filtered) m.set(e.date, [...(m.get(e.date) ?? []), e]);
    return Array.from(m.entries());
  }, [filtered]);

  const usedCountries = Array.from(new Set(events.map((e) => e.country)));

  return (
    <div>
      {!compact && (
        <div className="flex flex-wrap items-center gap-3 border-b border-border p-4">
          <select
            aria-label="Ülke"
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            className="rounded-lg border border-border bg-surface-2 px-3 py-2 text-sm outline-none focus:border-accent"
          >
            <option value="all">Tüm ülkeler</option>
            {usedCountries.map((c) => (
              <option key={c} value={c}>
                {countries[c]?.flag} {countries[c]?.name ?? c}
              </option>
            ))}
          </select>
          <div className="inline-flex rounded-lg border border-border bg-surface-2 p-0.5" role="group" aria-label="Önem derecesi">
            {[1, 2, 3].map((n) => (
              <button
                key={n}
                type="button"
                aria-pressed={minImp === n}
                onClick={() => setMinImp(n)}
                className={cn("rounded-md px-3 py-1.5 text-xs font-semibold", minImp === n ? "bg-surface shadow-sm" : "text-muted")}
              >
                {n === 1 ? "Tümü" : n === 2 ? "Orta+" : "Yüksek"}
              </button>
            ))}
          </div>
          <div className="inline-flex rounded-lg border border-border bg-surface-2 p-0.5" role="group" aria-label="Kapsam">
            {(["upcoming", "all"] as const).map((s) => (
              <button
                key={s}
                type="button"
                aria-pressed={scope === s}
                onClick={() => setScope(s)}
                className={cn("rounded-md px-3 py-1.5 text-xs font-semibold", scope === s ? "bg-surface shadow-sm" : "text-muted")}
              >
                {s === "upcoming" ? "Yaklaşan" : "Tümü"}
              </button>
            ))}
          </div>
        </div>
      )}
      {days.length === 0 && <p className="p-6 text-center text-sm text-muted">Seçilen ölçütlere uygun veri bulunamadı.</p>}
      {days.map(([date, list]) => (
        <section key={date}>
          <h3 className={cn(!compact && "sticky top-16 z-10", "border-b border-border bg-surface-2 px-4 py-2 text-xs font-semibold uppercase tracking-wide", date === today ? "text-accent" : "text-muted")}>
            {formatDate(`${date}T12:00:00`, { weekday: "long", day: "numeric", month: "long" })}
            {date === today && " · Bugün"}
          </h3>
          <table className="w-full text-sm">
            <tbody>
              {list.map((e, i) => (
                <tr key={i} className="border-b border-border last:border-0">
                  <td className="num w-16 py-2.5 pl-4 pr-2 text-muted">{e.time}</td>
                  <td className="w-10 px-1 text-lg" title={countries[e.country]?.name}>
                    {countries[e.country]?.flag ?? e.country}
                  </td>
                  <td className="px-2">
                    <span className="font-medium">{e.title}</span>
                  </td>
                  <td className="hidden w-16 px-2 sm:table-cell">
                    <Stars n={e.importance} />
                  </td>
                  {!compact && (
                    <>
                      <td className="num hidden w-24 px-2 text-right md:table-cell">
                        <span className="block text-[10px] text-muted">Beklenti</span>
                        {e.forecast || "—"}
                      </td>
                      <td className="num hidden w-24 px-2 text-right md:table-cell">
                        <span className="block text-[10px] text-muted">Önceki</span>
                        {e.previous || "—"}
                      </td>
                      <td className="num w-24 py-2.5 pl-2 pr-4 text-right font-semibold">
                        <span className="block text-[10px] font-normal text-muted">Açıklanan</span>
                        {e.actual || "—"}
                      </td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ))}
    </div>
  );
}
