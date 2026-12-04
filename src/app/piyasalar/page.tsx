import type { Metadata } from "next";
import Link from "next/link";
import { CRYPTO_MAJORS, HERO_IDS } from "@/lib/market/instruments";
import { getQuotes } from "@/lib/market/service";
import { Card, Container, PageHeader, SectionHeader } from "@/components/ui";
import { QuoteCards, QuoteTable } from "@/components/QuoteTable";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Piyasalar: Döviz, Altın ve Kripto",
  description: "Dolar, euro, gram altın, ons altın ve kripto paraların güncel fiyatları ve günlük değişimleri.",
  alternates: { canonical: "/piyasalar" },
};

export default async function PiyasalarPage() {
  const fxIds = ["USDTRY", "EURTRY", "GBPTRY", "CHFTRY", "SARTRY"];
  const parityIds = ["EURUSD", "GBPUSD", "USDJPY", "DXY"];
  const metalIds = ["GRAM", "XAUUSD", "XAGUSD"];
  const cryptoIds = CRYPTO_MAJORS.map((c) => c.id);
  const all = await getQuotes(Array.from(new Set([...HERO_IDS, ...fxIds, ...parityIds, ...metalIds, ...cryptoIds])));
  const pick = (ids: string[]) => ids.map((id) => all.find((q) => q.id === id)!).filter(Boolean);
  const blocks = [
    { title: "Döviz", href: "/piyasalar/doviz", quotes: pick(fxIds) },
    { title: "Pariteler", href: "/piyasalar/doviz", quotes: pick(parityIds) },
    { title: "Altın ve gümüş", href: "/piyasalar/altin", quotes: pick(metalIds) },
    { title: "Kripto", href: "/piyasalar/kripto", quotes: pick(cryptoIds) },
  ];
  return (
    <>
      <PageHeader title="Piyasalar" description="Döviz, değerli metaller ve kripto paraların güncel görünümü." crumbs={[{ label: "Piyasalar" }]} />
      <Container className="space-y-8 py-8">
        <QuoteCards initial={pick(HERO_IDS)} />
        <div className="grid gap-6 md:grid-cols-2">
          {blocks.map((b) => (
            <Card key={b.title}>
              <div className="px-4 pt-4">
                <SectionHeader title={b.title} href={b.href} />
              </div>
              <QuoteTable initial={b.quotes} columns={["name", "price", "changePct", "spark"]} dense />
            </Card>
          ))}
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <Link href="/resmi-oranlar" className="rounded-2xl bg-surface p-4 font-bold hover:shadow-md">Güncel resmi oranlar →</Link>
          <Link href="/araclar/doviz-cevirici" className="rounded-2xl bg-surface p-4 font-bold hover:shadow-md">Döviz çevirici →</Link>
          <Link href="/araclar/altin-cevirici" className="rounded-2xl bg-surface p-4 font-bold hover:shadow-md">Altın çevirici →</Link>
        </div>
      </Container>
    </>
  );
}
