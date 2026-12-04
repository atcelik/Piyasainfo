import Link from "next/link";
import { NAV, SITE } from "@/lib/site";
import { formatDate } from "@/lib/format";
import { Container } from "./ui";
import { ThemeToggle } from "./ThemeToggle";
import { MobileNav } from "./MobileNav";

export function LogoMark({ size = 46 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden>
      <rect width="48" height="48" rx="13" fill="var(--accent)" />
      <rect x="12" y="22" width="5" height="16" rx="2" fill="#fff" />
      <rect x="21.5" y="16" width="5" height="22" rx="2" fill="#fff" />
      <path d="M31 10h3.5a6.5 6.5 0 010 13H31z" fill="#fff" />
      <rect x="31" y="10" width="5" height="28" rx="2" fill="#fff" />
    </svg>
  );
}

export function Logo({ tagline = true, size = 46 }: { tagline?: boolean; size?: number }) {
  return (
    <Link href="/" className="flex items-center gap-3" aria-label="Piyasa Info ana sayfa">
      <LogoMark size={size} />
      <span className="flex flex-col leading-none">
        <span className="text-[28px] font-extrabold tracking-[-1px] text-navy-fg">
          Piyasa<span className="text-accent">info</span>
        </span>
        {tagline && <span className="mt-1 text-[11px] font-bold uppercase tracking-[1.5px] text-navy-muted">{SITE.tagline}</span>}
      </span>
    </Link>
  );
}

export function Header() {
  return (
    <>
      <div className="bg-navy-deep text-[13px] text-navy-muted">
        <Container className="flex flex-wrap justify-between gap-2 py-2">
          <span>{formatDate(new Date(), { day: "numeric", month: "long", year: "numeric", weekday: "long" })}</span>
          <span className="flex gap-4">
            <Link href="/ekonomik-takvim" className="hover:text-navy-fg">Ekonomik takvim</Link>
            <Link href="/bulten" className="hover:text-navy-fg">Bülten</Link>
            <Link href="/iletisim" className="hover:text-navy-fg">İletişim</Link>
          </span>
        </Container>
      </div>
      <header className="sticky top-0 z-40 bg-navy text-navy-fg shadow-[0_1px_0_rgba(255,255,255,.08)]">
        <Container className="flex h-[76px] items-center justify-between gap-4">
          <Logo />
          <nav aria-label="Ana menü" className="hidden xl:block">
            <ul className="flex items-center gap-1">
              {NAV.map((group) => (
                <li key={group.href} className="group relative">
                  <Link href={group.href} className="flex items-center gap-1 rounded-lg px-3 py-2 text-[15px] font-bold transition hover:bg-white/10">
                    {group.label}
                    {group.items.length > 0 && (
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden>
                        <path d="M6 9l6 6 6-6" />
                      </svg>
                    )}
                  </Link>
                  {group.items.length > 0 && (
                    <div className="invisible absolute left-0 top-full z-50 w-72 pt-2 opacity-0 transition group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
                      <ul className="rounded-xl border border-border bg-surface p-2 text-fg shadow-xl">
                        {group.items.map((item) => (
                          <li key={item.href}>
                            <Link href={item.href} className="block rounded-lg px-3 py-2 hover:bg-surface-2">
                              <span className="block text-sm font-bold">{item.label}</span>
                              {item.description && <span className="block text-xs text-muted">{item.description}</span>}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </nav>
          <div className="flex items-center gap-2">
            <Link href="/araclar" className="hidden h-11 items-center rounded-[10px] bg-accent px-4 text-sm font-extrabold text-accent-fg hover:opacity-90 sm:flex">
              Hesaplama araçları
            </Link>
            <ThemeToggle />
            <MobileNav />
          </div>
        </Container>
      </header>
    </>
  );
}

export function BreakingBand({ title, href }: { title?: string; href?: string }) {
  if (!title || !href) return null;
  return (
    <div className="bg-accent text-accent-fg">
      <Container className="flex items-center gap-3 py-2.5 text-[15px]">
        <b className="flex-none rounded bg-white px-2 py-0.5 text-xs font-extrabold text-accent">SON DAKİKA</b>
        <Link href={href} className="truncate font-bold hover:underline">
          {title}
        </Link>
      </Container>
    </div>
  );
}
