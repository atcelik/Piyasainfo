"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { CHART_RANGES, type ChartData, type ChartRange } from "@/lib/market/types";
import { formatDate, formatNumber, formatPercent } from "@/lib/format";
import { cn } from "./ui";

type Props = {
  id: string;
  type?: "crypto";
  initial?: ChartData | null;
  decimals?: number;
  height?: number;
};

const PAD = { top: 16, right: 64, bottom: 28, left: 8 };

function niceTicks(min: number, max: number, count = 5): number[] {
  const span = max - min || Math.abs(max) || 1;
  const step0 = span / count;
  const mag = Math.pow(10, Math.floor(Math.log10(step0)));
  const norm = step0 / mag;
  const step = (norm >= 5 ? 10 : norm >= 2 ? 5 : norm >= 1 ? 2 : 1) * mag;
  const start = Math.ceil(min / step) * step;
  const out: number[] = [];
  for (let v = start; v <= max + 1e-9; v += step) out.push(Number(v.toFixed(10)));
  return out;
}

function timeLabel(t: number, range: ChartRange): string {
  if (range === "1d") return formatDate(t, { hour: "2-digit", minute: "2-digit" });
  if (range === "5d") return formatDate(t, { weekday: "short", hour: "2-digit", minute: "2-digit" });
  if (range === "5y") return formatDate(t, { month: "short", year: "numeric" });
  return formatDate(t, { day: "numeric", month: "short" });
}

export function PriceChart({ id, type, initial, decimals, height = 320 }: Props) {
  const [range, setRange] = useState<ChartRange>(initial?.range ?? "1d");
  const [data, setData] = useState<ChartData | null>(initial ?? null);
  const [loading, setLoading] = useState(!initial);
  const [width, setWidth] = useState(800);
  const [hover, setHover] = useState<number | null>(null);
  const wrap = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setWidth(Math.max(280, e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (initial && range === initial.range && data?.range === range) return;
    let cancelled = false;
    setLoading(true);
    fetch(`/api/chart?id=${encodeURIComponent(id)}&range=${range}${type ? `&type=${type}` : ""}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((json: ChartData | null) => {
        if (!cancelled) setData(json);
      })
      .catch(() => !cancelled && setData(null))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, range, type]);

  const points = data?.points ?? [];
  const geo = useMemo(() => {
    if (points.length < 2) return null;
    const vals = points.map((p) => p.v);
    const base = data?.prevClose ?? vals[0];
    let min = Math.min(...vals, range === "1d" ? base : Infinity);
    let max = Math.max(...vals, range === "1d" ? base : -Infinity);
    const padV = (max - min) * 0.08 || max * 0.01;
    min -= padV;
    max += padV;
    const w = width - PAD.left - PAD.right;
    const h = height - PAD.top - PAD.bottom;
    const t0 = points[0].t;
    const t1 = points[points.length - 1].t;
    // 1G ve 1H grafiklerinde boşlukları (gece, hafta sonu) sıkıştırmak için indeks tabanlı x ekseni
    const byIndex = range === "1d" || range === "5d";
    const x = (i: number) => PAD.left + (byIndex ? i / (points.length - 1) : (points[i].t - t0) / (t1 - t0 || 1)) * w;
    const y = (v: number) => PAD.top + (1 - (v - min) / (max - min)) * h;
    const line = points.map((p, i) => `${i === 0 ? "M" : "L"}${x(i).toFixed(1)},${y(p.v).toFixed(1)}`).join("");
    const area = `${line}L${x(points.length - 1).toFixed(1)},${PAD.top + h}L${x(0).toFixed(1)},${PAD.top + h}Z`;
    const up = vals[vals.length - 1] >= base;
    const yTicks = niceTicks(min, max, 5);
    const xTickIdx = Array.from({ length: 5 }, (_, k) => Math.round((k / 4) * (points.length - 1)));
    return { x, y, line, area, up, yTicks, xTickIdx, base, w, h, min, max };
  }, [points, width, height, range, data?.prevClose]);

  function onMove(e: React.PointerEvent<SVGSVGElement>) {
    if (!geo) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * width;
    let best = 0;
    let bestD = Infinity;
    for (let i = 0; i < points.length; i++) {
      const d = Math.abs(geo.x(i) - px);
      if (d < bestD) {
        bestD = d;
        best = i;
      }
    }
    setHover(best);
  }

  const last = points[points.length - 1];
  const shown = hover != null ? points[hover] : last;
  const first = geo?.base ?? points[0]?.v;
  const pct = shown && first ? ((shown.v - first) / first) * 100 : null;
  const color = geo?.up ? "var(--up)" : "var(--down)";

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div className="text-sm">
          {shown ? (
            <>
              <span className="num text-base font-semibold">{formatNumber(shown.v, decimals)}</span>
              <span className={cn("num ml-2 font-medium", pct != null && pct >= 0 ? "text-up" : "text-down")}>{formatPercent(pct)}</span>
              <span className="ml-2 text-muted">{formatDate(shown.t, range === "1d" || range === "5d" ? { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" } : { day: "numeric", month: "long", year: "numeric" })}</span>
            </>
          ) : (
            <span className="text-muted">&nbsp;</span>
          )}
        </div>
        <div role="tablist" aria-label="Grafik aralığı" className="flex rounded-lg border border-border bg-surface-2 p-0.5">
          {CHART_RANGES.map((r) => (
            <button
              key={r.value}
              role="tab"
              aria-selected={range === r.value}
              onClick={() => setRange(r.value)}
              className={cn(
                "rounded-md px-2.5 py-1 text-xs font-semibold transition",
                range === r.value ? "bg-surface text-fg shadow-sm" : "text-muted hover:text-fg",
              )}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>
      <div ref={wrap} className="relative w-full" style={{ height }}>
        {geo ? (
          <svg
            width="100%"
            height={height}
            viewBox={`0 0 ${width} ${height}`}
            preserveAspectRatio="none"
            onPointerMove={onMove}
            onPointerLeave={() => setHover(null)}
            className={cn("touch-none select-none transition-opacity", loading && "opacity-50")}
            role="img"
            aria-label="Fiyat grafiği"
          >
            <defs>
              <linearGradient id={`grad-${id}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={color} stopOpacity="0.22" />
                <stop offset="100%" stopColor={color} stopOpacity="0" />
              </linearGradient>
            </defs>
            {geo.yTicks.map((v) => (
              <g key={v}>
                <line x1={PAD.left} x2={PAD.left + geo.w} y1={geo.y(v)} y2={geo.y(v)} stroke="var(--chart-grid)" />
                <text x={PAD.left + geo.w + 8} y={geo.y(v) + 4} fontSize="11" fill="var(--muted)" className="num">
                  {formatNumber(v, decimals != null ? Math.min(decimals, 4) : undefined)}
                </text>
              </g>
            ))}
            {geo.xTickIdx.map((i, k) => (
              <text
                key={k}
                x={geo.x(i)}
                y={height - 8}
                fontSize="11"
                fill="var(--muted)"
                textAnchor={k === 0 ? "start" : k === 4 ? "end" : "middle"}
              >
                {timeLabel(points[i].t, range)}
              </text>
            ))}
            {range === "1d" && data?.prevClose != null && (
              <line x1={PAD.left} x2={PAD.left + geo.w} y1={geo.y(data.prevClose)} y2={geo.y(data.prevClose)} stroke="var(--muted)" strokeDasharray="3 4" strokeOpacity="0.6" />
            )}
            <path d={geo.area} fill={`url(#grad-${id})`} />
            <path d={geo.line} fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
            {hover != null && (
              <g>
                <line x1={geo.x(hover)} x2={geo.x(hover)} y1={PAD.top} y2={PAD.top + geo.h} stroke="var(--muted)" strokeOpacity="0.5" />
                <circle cx={geo.x(hover)} cy={geo.y(points[hover].v)} r="4" fill={color} stroke="var(--surface)" strokeWidth="2" />
              </g>
            )}
          </svg>
        ) : (
          <div className="flex h-full items-center justify-center rounded-lg border border-dashed border-border text-sm text-muted">
            {loading ? "Grafik yükleniyor…" : "Bu aralık için grafik verisi alınamadı."}
          </div>
        )}
      </div>
    </div>
  );
}
