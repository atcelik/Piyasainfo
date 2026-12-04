import Link from "next/link";
import { FOOTER_LINKS, SITE } from "@/lib/site";
import { Container } from "./ui";
import { ConsentLink } from "./ConsentBanner";

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="mt-12 bg-navy-deep text-[#AFC0DD]">
      <Container className="grid gap-8 py-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_repeat(4,1fr)]">
        <div>
          <span className="text-[26px] font-extrabold tracking-[-1px] text-white">
            Piyasa<span className="text-accent">info</span>
          </span>
          <p className="mt-3 max-w-xs text-sm leading-relaxed">{SITE.tagline}: güncel veriler, resmi oranlar, haberler, araçlar ve rehberler.</p>
        </div>
        {FOOTER_LINKS.map((col) => (
          <div key={col.title}>
            <h3 className="mb-3 text-sm font-bold text-white">{col.title}</h3>
            <ul className="space-y-1.5">
              {col.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-sm hover:text-white">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </Container>
      <div className="border-t border-white/10">
        <Container className="py-5 text-xs leading-relaxed">
          <p>
            Piyasa Info&apos;da yer alan bilgi, yorum ve tavsiyeler yatırım danışmanlığı kapsamında değildir. Yatırım
            danışmanlığı hizmeti; aracı kurumlar, portföy yönetim şirketleri, mevduat kabul etmeyen bankalar ile müşteri
            arasında imzalanacak yatırım danışmanlığı sözleşmesi çerçevesinde sunulmaktadır. Fiyatlar gecikmeli olabilir;
            hesaplama sonuçları bilgilendirme amaçlıdır.
          </p>
          <p className="mt-2">© {year} {SITE.name}. Tüm hakları saklıdır. · <ConsentLink className="underline-offset-2 hover:text-white hover:underline" /></p>
        </Container>
      </div>
    </footer>
  );
}
