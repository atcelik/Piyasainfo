import Link from "next/link";
import { NAV } from "@/lib/site";
import { Container } from "./ui";
import { ThemeToggle } from "./ThemeToggle";
import { MobileNav } from "./MobileNav";

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2" aria-label="Piyasa Info ana sayfa">
      <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden>
        <rect width="32" height="32" rx="8" fill="var(--accent)" />
        <path d="M7 21l5-6 4 3 7-9" fill="none" stroke="var(--accent-fg)" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="23" cy="9" r="2.2" fill="var(--accent-fg)" />
      </svg>
      <span className="text-lg font-extrabold tracking-tight">
        Piyasa<span className="text-accent">Info</span>
      </span>
    </Link>
  );
}

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-surface/90 backdrop-blur supports-[backdrop-filter]:bg-surface/75">
      <Container className="flex h-16 items-center justify-between gap-4">
        <Logo />
        <nav aria-label="Ana menü" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {NAV.map((group) => (
              <li key={group.href} className="group relative">
                <Link
                  href={group.href}
                  className="flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium text-muted transition hover:bg-surface-2 hover:text-fg"
                >
                  {group.label}
                  {group.items.length > 0 && (
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden>
                      <path d="M6 9l6 6 6-6" />
                    </svg>
                  )}
                </Link>
                {group.items.length > 0 && (
                  <div className="invisible absolute left-0 top-full z-50 w-72 pt-2 opacity-0 transition group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
                    <ul className="rounded-xl border border-border bg-surface p-2 shadow-xl">
                      {group.items.map((item) => (
                        <li key={item.href}>
                          <Link href={item.href} className="block rounded-lg px-3 py-2 hover:bg-surface-2">
                            <span className="block text-sm font-medium">{item.label}</span>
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
          <ThemeToggle />
          <MobileNav />
        </div>
      </Container>
    </header>
  );
}
