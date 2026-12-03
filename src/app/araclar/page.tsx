import type { Metadata } from "next";
import Link from "next/link";
import { Container, PageHeader } from "@/components/ui";

export const metadata: Metadata = {
  title: "Ücretsiz Finans Araçları",
  description: "Kredi hesaplama, mevduat getirisi, döviz, altın ve kripto çeviriciler ile çapraz kur tablosu.",
  alternates: { canonical: "/araclar" },
};

const TOOLS = [
  { href: "/araclar/kredi-hesaplama", title: "Kredi Hesaplama", desc: "İhtiyaç, taşıt ve konut kredisi taksitleri, KKDF/BSMV dahil ödeme planı.", icon: "M3 10h18M5 6h14a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2z" },
  { href: "/araclar/mevduat-hesaplama", title: "Mevduat Getirisi", desc: "Vadeli mevduatın net getirisi, stopaj ve reel getiri hesabı.", icon: "M12 3v18M7 8h7a3 3 0 010 6H8a3 3 0 000 6h9" },
  { href: "/araclar/doviz-cevirici", title: "Döviz Çevirici", desc: "Canlı kurlarla TL, dolar, euro ve diğer para birimleri arasında dönüşüm.", icon: "M7 4L3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7" },
  { href: "/araclar/altin-cevirici", title: "Altın Çevirici", desc: "Gram, çeyrek, cumhuriyet altını ile TL, dolar ve euro arasında dönüşüm.", icon: "M6 9l6-5 6 5-6 11z" },
  { href: "/araclar/kripto-cevirici", title: "Kripto Çevirici", desc: "Bitcoin, Ethereum ve diğer kripto paraların TL ve dolar karşılığı.", icon: "M9 6h5a3 3 0 010 6H9zm0 6h6a3 3 0 010 6H9zM9 4v16" },
  { href: "/araclar/capraz-kur", title: "Çapraz Kur Tablosu", desc: "Seçtiğiniz para birimlerinin birbirine göre değerleri tek tabloda.", icon: "M4 4h16v16H4zM4 12h16M12 4v16" },
];

export default function AraclarPage() {
  return (
    <>
      <PageHeader title="Finans Araçları" description="Günlük finansal kararlarınız için ücretsiz hesaplama ve dönüşüm araçları." crumbs={[{ label: "Araçlar" }]} />
      <Container className="grid gap-4 py-8 sm:grid-cols-2 lg:grid-cols-3">
        {TOOLS.map((t) => (
          <Link key={t.href} href={t.href} className="group rounded-xl border border-border bg-surface p-5 transition hover:border-accent/50">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent-soft text-accent">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d={t.icon} />
              </svg>
            </span>
            <span className="mt-4 block font-bold group-hover:text-accent">{t.title}</span>
            <span className="mt-1 block text-sm text-muted">{t.desc}</span>
          </Link>
        ))}
      </Container>
    </>
  );
}
