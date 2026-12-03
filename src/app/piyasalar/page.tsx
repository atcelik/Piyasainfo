import type { Metadata } from "next";
import Link from "next/link";
import { BIST_STOCKS, COMMODITIES, FX, HERO_IDS, WORLD_INDICES } from "@/lib/market/instruments";
import { getQuotes } from "@/lib/market/service";
import { NAV } from "@/lib/site";
import { Card, Container, PageHeader, SectionHeader } from "@/components/ui";
import { QuoteCards, QuoteTable } from "@/components/QuoteTable";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Piyasalar",
  description: "Borsa, döviz, altın, kripto para, endeks ve emtia piyasalarının özet görünümü.",
  alternates: { canonical: "/piyasalar" },
};

export default async function PiyasalarPage() {
  const fxIds = ["USDTRY", "EURTRY", "GBPTRY", "EURUSD", "DXY"];
  const stockIds = ["THYAO", "ASELS", "GARAN", "BIMAS", "KCHOL", "TUPRS"];
  const worldIds = ["SPX", "NDX", "DAX", "N225"];
  const comIds = ["XAUUSD", "XAGUSD", "BRENT", "NATGAS"];
  const all = await getQuotes([...HERO_IDS, ...fxIds, ...stockIds, ...worldIds, ...comIds]);
  const pick = (ids: string[]) => ids.map((id) => all.find((q) => q.id === id)!).filter(Boolean);

  const blocks = [
    { title: "Döviz", href: "/piyasalar/doviz", quotes: pick(fxIds) },
    { title: "Öne Çıkan Hisseler", href: "/piyasalar/borsa", quotes: pick(stockIds) },
    { title: "Dünya Endeksleri", href: "/piyasalar/endeksler", quotes: pick(worldIds) },
    { title: "Emtia", href: "/piyasalar/emtia", quotes: pick(comIds) },
  ];

  return (
    <>
      <PageHeader title="Piyasalar" description="Tüm piyasaların özet görünümü." crumbs={[{ label: "Piyasalar" }]} />
      <Container className="space-y-8 py-8">
        <QuoteCards initial={pick(HERO_IDS)} />
        <div className="grid gap-6 md:grid-cols-2">
          {blocks.map((b) => (
            <Card key={b.title}>
              <div className="px-4 pt-4">
                <SectionHeader title={b.title} href={b.href} />
              </div>
              <QuoteTable initial={b.quotes} columns={["name", "price", "changePct", "spark"]} dense showCode={b.title === "Öne Çıkan Hisseler"} />
            </Card>
          ))}
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {NAV[0].items.map((i) => (
            <Link key={i.href} href={i.href} className="rounded-xl border border-border bg-surface p-4 transition hover:border-accent/50">
              <span className="block font-semibold">{i.label}</span>
              <span className="block text-sm text-muted">{i.description}</span>
            </Link>
          ))}
        </div>
        <p className="text-xs text-muted">
          Takip edilen: {BIST_STOCKS.length} hisse, {FX.length} döviz/parite, {WORLD_INDICES.length} dünya endeksi, {COMMODITIES.length} emtia.
        </p>
      </Container>
    </>
  );
}
