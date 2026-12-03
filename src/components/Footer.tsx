import Link from "next/link";
import { FOOTER_LINKS, SITE } from "@/lib/site";
import { Container } from "./ui";
import { Logo } from "./Header";

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="mt-16 border-t border-border bg-surface">
      <Container className="py-12">
        <div className="grid gap-10 lg:grid-cols-[1.3fr_repeat(4,1fr)]">
          <div>
            <Logo />
            <p className="mt-4 max-w-xs text-sm text-muted">{SITE.description}</p>
          </div>
          {FOOTER_LINKS.map((col) => (
            <div key={col.title}>
              <h3 className="text-sm font-semibold">{col.title}</h3>
              <ul className="mt-3 space-y-2">
                {col.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="text-sm text-muted hover:text-fg">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-10 border-t border-border pt-6 text-xs leading-relaxed text-muted">
          <p>
            Piyasa Info&apos;da yer alan bilgi, yorum ve tavsiyeler yatırım danışmanlığı kapsamında değildir. Yatırım
            danışmanlığı hizmeti; aracı kurumlar, portföy yönetim şirketleri, mevduat kabul etmeyen bankalar ile müşteri
            arasında imzalanacak yatırım danışmanlığı sözleşmesi çerçevesinde sunulmaktadır. Veriler gecikmeli olabilir.
          </p>
          <p className="mt-3">© {year} {SITE.name}. Tüm hakları saklıdır.</p>
        </div>
      </Container>
    </footer>
  );
}
