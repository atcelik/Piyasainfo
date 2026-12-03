import type { Metadata } from "next";
import { BIST_INDICES, WORLD_INDICES } from "@/lib/market/instruments";
import { getInstrumentQuotes } from "@/lib/market/service";
import { Card, Container, DataSourceNote, PageHeader, SectionHeader } from "@/components/ui";
import { QuoteCards, QuoteTable } from "@/components/QuoteTable";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Dünya Borsa Endeksleri",
  description: "S&P 500, Dow Jones, Nasdaq, DAX, FTSE 100, Nikkei 225 ve BIST endekslerinin güncel değerleri ve günlük değişimleri.",
  alternates: { canonical: "/piyasalar/endeksler" },
};

export default async function EndekslerPage() {
  const [world, bist] = await Promise.all([getInstrumentQuotes(WORLD_INDICES), getInstrumentQuotes(BIST_INDICES)]);
  const highlight = world.filter((q) => ["SPX", "NDX", "DAX", "FTSE", "N225"].includes(q.id));
  return (
    <>
      <PageHeader
        title="Endeksler"
        description="ABD, Avrupa ve Asya borsalarının ana endeksleri ile Borsa İstanbul endeksleri."
        crumbs={[{ label: "Piyasalar", href: "/piyasalar" }, { label: "Endeksler" }]}
      />
      <Container className="space-y-8 py-8">
        <QuoteCards initial={highlight} />
        <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
          <Card>
            <div className="px-4 pt-4">
              <SectionHeader title="Dünya Endeksleri" />
            </div>
            <QuoteTable initial={world} columns={["name", "price", "change", "changePct", "high", "low", "spark"]} caption="Dünya borsa endeksleri" />
          </Card>
          <Card>
            <div className="px-4 pt-4">
              <SectionHeader title="Borsa İstanbul" href="/piyasalar/borsa" />
            </div>
            <QuoteTable initial={bist} columns={["name", "price", "changePct", "spark"]} caption="BIST endeksleri" />
          </Card>
        </div>
        <DataSourceNote source={world[0]?.source} updatedAt={world.find((q) => q.updatedAt)?.updatedAt} />
      </Container>
    </>
  );
}
