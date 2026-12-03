import Link from "next/link";
import type { ReactNode } from "react";
import { changeBadge, changeColor, direction, formatNumber, formatPercent, formatSigned } from "@/lib/format";

export function cn(...cls: (string | false | null | undefined)[]): string {
  return cls.filter(Boolean).join(" ");
}

export function Container({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("mx-auto w-full max-w-7xl px-4 sm:px-6", className)}>{children}</div>;
}

export function Card({ children, className, as: As = "div" }: { children: ReactNode; className?: string; as?: "div" | "section" | "article" }) {
  return <As className={cn("rounded-xl border border-border bg-surface", className)}>{children}</As>;
}

export function SectionHeader({ title, href, linkLabel = "Tümü", children }: { title: string; href?: string; linkLabel?: string; children?: ReactNode }) {
  return (
    <div className="mb-3 flex items-center justify-between gap-3">
      <h2 className="text-lg font-bold tracking-tight">{title}</h2>
      <div className="flex items-center gap-3">
        {children}
        {href && (
          <Link href={href} className="text-sm font-medium text-accent hover:underline">
            {linkLabel} →
          </Link>
        )}
      </div>
    </div>
  );
}

export type Crumb = { label: string; href?: string };

export function PageHeader({ title, description, crumbs, children }: { title: string; description?: string; crumbs?: Crumb[]; children?: ReactNode }) {
  return (
    <div className="border-b border-border bg-surface">
      <Container className="py-6 sm:py-8">
        {crumbs && crumbs.length > 0 && <Breadcrumbs items={crumbs} />}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
            {description && <p className="mt-2 max-w-2xl text-muted">{description}</p>}
          </div>
          {children}
        </div>
      </Container>
    </div>
  );
}

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  const all = [{ label: "Ana Sayfa", href: "/" }, ...items];
  return (
    <nav aria-label="Konum" className="mb-3 text-sm text-muted">
      <ol className="flex flex-wrap items-center gap-1.5">
        {all.map((c, i) => (
          <li key={i} className="flex items-center gap-1.5">
            {i > 0 && <span aria-hidden>/</span>}
            {c.href && i < all.length - 1 ? (
              <Link href={c.href} className="hover:text-fg">
                {c.label}
              </Link>
            ) : (
              <span className="text-fg">{c.label}</span>
            )}
          </li>
        ))}
      </ol>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: all.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.label, item: c.href })),
          }),
        }}
      />
    </nav>
  );
}

export function ChangeBadge({ value, className }: { value: number | null | undefined; className?: string }) {
  const d = direction(value);
  return (
    <span className={cn("num inline-flex items-center gap-1 whitespace-nowrap rounded-md px-1.5 py-0.5 text-xs font-semibold", changeBadge(value), className)}>
      {d === "up" ? "▲" : d === "down" ? "▼" : "•"} {formatPercent(value)}
    </span>
  );
}

export function ChangeText({ value, pct, decimals }: { value?: number | null; pct?: number | null; decimals?: number }) {
  const ref = pct ?? value;
  return (
    <span className={cn("num font-medium", changeColor(ref))}>
      {value != null && formatSigned(value, decimals)}
      {value != null && pct != null && " "}
      {pct != null && `(${formatPercent(pct)})`}
    </span>
  );
}

export function Price({ value, decimals, className }: { value: number | null | undefined; decimals?: number; className?: string }) {
  return <span className={cn("num", className)}>{formatNumber(value, decimals)}</span>;
}

export function Sparkline({ data, width = 96, height = 28, positive, className }: { data?: number[]; width?: number; height?: number; positive?: boolean; className?: string }) {
  if (!data || data.length < 2) return <svg width={width} height={height} className={className} aria-hidden />;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const span = max - min || 1;
  const pts = data.map((v, i) => `${((i / (data.length - 1)) * width).toFixed(1)},${(height - 2 - ((v - min) / span) * (height - 4)).toFixed(1)}`);
  const up = positive ?? data[data.length - 1] >= data[0];
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className={className} aria-hidden>
      <polyline points={pts.join(" ")} fill="none" stroke={up ? "var(--up)" : "var(--down)"} strokeWidth={1.5} strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

export function Notice({ children, tone = "info" }: { children: ReactNode; tone?: "info" | "warn" }) {
  return (
    <div className={cn("rounded-lg border px-4 py-3 text-sm", tone === "warn" ? "border-warn/40 bg-warn/10 text-fg" : "border-border bg-surface-2 text-muted")}>
      {children}
    </div>
  );
}

export function DataSourceNote({ source, updatedAt }: { source?: string; updatedAt?: number | null }) {
  return (
    <p className="mt-3 text-xs text-muted">
      Kaynak: {source ?? "—"}
      {updatedAt ? ` · Son güncelleme: ${new Intl.DateTimeFormat("tr-TR", { timeZone: "Europe/Istanbul", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(updatedAt)}` : ""}
      {" · "}Veriler gecikmeli olabilir, yatırım tavsiyesi değildir.
    </p>
  );
}

export function Tag({ children, href }: { children: ReactNode; href?: string }) {
  const cls = "inline-flex items-center rounded-full bg-accent-soft px-2.5 py-0.5 text-xs font-semibold text-accent";
  return href ? (
    <Link href={href} className={cn(cls, "hover:opacity-80")}>
      {children}
    </Link>
  ) : (
    <span className={cls}>{children}</span>
  );
}
