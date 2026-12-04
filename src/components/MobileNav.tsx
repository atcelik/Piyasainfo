"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { NAV } from "@/lib/site";

export function MobileNav() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="xl:hidden">
      <button
        type="button"
        aria-label={open ? "Menüyü kapat" : "Menüyü aç"}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={`relative z-[60] inline-flex h-11 w-11 items-center justify-center rounded-[10px] border ${open ? "border-border bg-surface text-fg" : "border-white/30 text-white hover:bg-white/10"}`}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
          {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
        </svg>
      </button>
      {open && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-surface pt-20 text-fg">
          <nav aria-label="Mobil menü" className="space-y-6 p-5">
            <Link href="/araclar" className="block rounded-xl bg-accent px-4 py-3 text-center font-extrabold text-accent-fg">
              Hesaplama araçları
            </Link>
            {NAV.map((group) => (
              <div key={group.href}>
                <Link href={group.href} className="text-base font-bold">
                  {group.label}
                </Link>
                {group.items.length > 0 && (
                  <ul className="mt-2 grid grid-cols-2 gap-1">
                    {group.items.map((item) => (
                      <li key={item.href}>
                        <Link href={item.href} className="block rounded-lg px-2 py-2 text-sm text-muted hover:bg-surface-2 hover:text-fg">
                          {item.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </nav>
        </div>
      )}
    </div>
  );
}
