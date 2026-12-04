// Ana sayfa (B · portal) yapı taşları
import Link from "next/link";
import type { ReactNode } from "react";
import type { Post } from "@/lib/content";
import { formatDate, formatNumber, formatPercent } from "@/lib/format";
import { postLabel } from "./content";
import { cn } from "./ui";

export const CAT_STYLE: Record<string, { col: string; tint: string }> = {
  ekonomi: { col: "#1D4ED8", tint: "#E6EEFF" },
  piyasalar: { col: "#0E7490", tint: "#E0F2F7" },
  borsa: { col: "#E11D2E", tint: "#FDE8EA" },
  kripto: { col: "#6D28D9", tint: "#EDE9FE" },
  altin: { col: "#B7791F", tint: "#FFF4DB" },
  rehber: { col: "#059669", tint: "#E3F5EC" },
  analiz: { col: "#0A1F44", tint: "#E4E9F2" },
};

export function styleFor(p: Post) {
  if (p.category && CAT_STYLE[p.category]) return CAT_STYLE[p.category];
  if (p.collection === "analizler") return CAT_STYLE.analiz;
  if (p.tags.some((t) => /altın|döviz/i.test(t))) return CAT_STYLE.altin;
  if (p.collection === "blog") return CAT_STYLE.rehber;
  return CAT_STYLE.piyasalar;
}

/** Görseli olmayan yazılar için kategori renginde yer tutucu */
export function Thumb({ post, className }: { post: Post; className?: string }) {
  const st = styleFor(post);
  if (post.image) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={post.image} alt="" loading="lazy" className={cn("h-full w-full object-cover", className)} />;
  }
  return (
    <span className={cn("relative block overflow-hidden", className)} style={{ background: st.tint }} aria-hidden>
      <svg viewBox="0 0 120 60" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
        <path d="M0 48 L20 40 L40 44 L60 28 L80 32 L100 16 L120 20 L120 60 L0 60Z" fill={st.col} fillOpacity="0.14" />
        <path d="M0 48 L20 40 L40 44 L60 28 L80 32 L100 16 L120 20" fill="none" stroke={st.col} strokeOpacity="0.5" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
      </svg>
    </span>
  );
}

export function SectionTitle({ title, href, linkLabel = "Tümü", light }: { title: string; href?: string; linkLabel?: string; light?: boolean }) {
  return (
    <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
      <h2 className={cn("text-[26px] font-extrabold tracking-[-0.5px] sm:text-[28px]", light && "text-navy-fg")}>{title}</h2>
      {href && (
        <Link href={href} className={cn("text-sm font-bold hover:underline", light ? "text-[#FF8A94]" : "text-accent")}>
          {linkLabel} →
        </Link>
      )}
    </div>
  );
}

export function Hero({ lead, side }: { lead: Post; side: Post[] }) {
  return (
    <div className="flex flex-wrap gap-5">
      <article className="relative min-h-[420px] min-w-0 flex-[999_1_620px] overflow-hidden rounded-2xl bg-navy text-white sm:min-h-[460px]">
        {lead.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={lead.image} alt="" className="absolute inset-0 h-full w-full object-cover" />
        ) : (
          <div className="absolute inset-0 bg-[linear-gradient(135deg,#1B3A6B,#0A1F44)]">
            <svg viewBox="0 0 800 460" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden>
              <path d="M0 330 C140 300 200 220 320 230 S500 140 580 160 S720 80 800 96" fill="none" stroke="#E11D2E" strokeWidth="5" />
              <path d="M0 330 C140 300 200 220 320 230 S500 140 580 160 S720 80 800 96 L800 460 L0 460Z" fill="#E11D2E" fillOpacity="0.16" />
            </svg>
          </div>
        )}
        <div className="absolute inset-x-0 bottom-0 bg-[linear-gradient(transparent,rgba(5,12,30,.94)_45%)] p-6 sm:p-7">
          <span className="rounded bg-accent px-2 py-1 text-xs font-extrabold uppercase">Manşet · {postLabel(lead)}</span>
          <h1 className="mt-3 text-[30px] font-extrabold leading-[1.08] tracking-[-0.5px] [text-wrap:balance] sm:text-[40px]">
            <Link href={lead.url} className="hover:underline">{lead.title}</Link>
          </h1>
          {lead.description && <p className="mt-2 max-w-[60ch] text-base text-white/85">{lead.description}</p>}
          {lead.sample && <span className="mt-3 inline-block rounded bg-white/15 px-2 py-0.5 text-xs font-semibold">Örnek içerik</span>}
        </div>
      </article>
      <div className="grid min-w-0 flex-[1_1_340px] gap-3" style={{ gridTemplateRows: `repeat(${Math.max(side.length, 1)}, minmax(0, 1fr))` }}>
        {side.map((p) => {
          const st = styleFor(p);
          return (
            <Link key={p.url} href={p.url} className="group grid grid-cols-[96px_1fr] items-center gap-3 rounded-xl bg-surface p-3">
              <Thumb post={p} className="h-[76px] rounded-lg" />
              <span>
                <span className="text-[11px] font-extrabold uppercase" style={{ color: st.col }}>{postLabel(p)}</span>
                <span className="block text-base font-extrabold leading-snug group-hover:underline">{p.title}</span>
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

export function CategoryBox({ name, color, lead, items, href }: { name: string; color: string; lead: Post; items: Post[]; href: string }) {
  return (
    <section className="rounded-2xl bg-surface p-5">
      <h2 className="mb-3 flex items-center gap-2 text-xl font-extrabold">
        <span className="h-2.5 w-2.5 rounded-[3px]" style={{ background: color }} />
        <Link href={href} className="hover:underline">{name}</Link>
      </h2>
      <Link href={lead.url} className="group block">
        <Thumb post={lead} className="mb-3 h-[130px] rounded-[10px]" />
        <span className="block text-lg font-extrabold leading-snug group-hover:underline">{lead.title}</span>
      </Link>
      {items.map((p) => (
        <Link key={p.url} href={p.url} className="mt-2.5 block border-t border-border pt-2.5 text-[15px] font-semibold hover:underline">
          {p.title}
        </Link>
      ))}
    </section>
  );
}

export type BoardRow = { name: string; value: number | null; change: number | null; decimals?: number; href?: string; prefix?: string };

export function MarketBoard({ title, rows, href }: { title: string; rows: BoardRow[]; href: string }) {
  return (
    <div className="rounded-[14px] bg-white/[.06] p-4">
      <h3 className="mb-2 flex items-center justify-between text-base font-extrabold">
        {title}
        <Link href={href} className="text-xs font-bold text-[#FF8A94] hover:underline">Tümü</Link>
      </h3>
      {rows.map((r) => (
        <Link key={r.name} href={r.href ?? href} className="num grid grid-cols-[1fr_auto_64px] gap-2 border-t border-white/10 py-2 text-sm hover:bg-white/5">
          <span className="font-bold">{r.name}</span>
          <span>{r.value == null ? "—" : `${r.prefix ?? ""}${formatNumber(r.value, r.decimals)}`}</span>
          <span className={cn("text-right", r.change == null ? "text-navy-muted" : r.change >= 0 ? "text-[#4ade80]" : "text-[#ff7b86]")}>{formatPercent(r.change)}</span>
        </Link>
      ))}
    </div>
  );
}

export function NavyBand({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <section className={cn("mt-10 bg-navy text-navy-fg", className)}>
      <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6">{children}</div>
    </section>
  );
}

export function GuideCard({ post }: { post: Post }) {
  return (
    <Link href={post.url} className="group block rounded-[14px] bg-surface p-4">
      <span className="text-[11px] font-extrabold uppercase text-accent">{postLabel(post)}</span>
      <b className="mt-1 block text-base leading-snug group-hover:underline">{post.title}</b>
      <span className="mt-1 block text-xs text-muted">{formatDate(post.date, { day: "numeric", month: "short" })} · {post.readingMinutes} dk</span>
    </Link>
  );
}
