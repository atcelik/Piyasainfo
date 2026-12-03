import type { Metadata } from "next";
import { COMMODITIES } from "@/lib/market/instruments";
import { getInstrumentQuotes } from "@/lib/market/service";
import { Card, Container, DataSourceNote, PageHeader, SectionHeader } from "@/components/ui";
import { QuoteCards, QuoteTable } from "@/components/QuoteTable";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Emtia Fiyatları: Petrol, Gümüş, Bakır, Buğday",
  description: "Brent ve WTI petrol, doğal gaz, gümüş, platin, bakır ve tarım ürünleri vadeli fiyatları ile günlük değişimleri.",
  alternates: { canonical: "/piyasalar/emtia" },
};

const GROUPS: { title: string; ids: string[] }[] = [
  { title: "Değerli Metaller", ids: ["XAUUSD", "XAGUSD", "PLATIN", "PALADYUM"] },
  { title: "Enerji", ids: ["BRENT", "WTI", "NATGAS"] },
  { title: "Endüstriyel ve Tarım", ids: ["BAKIR", "BUGDAY", "MISIR", "KAHVE", "SEKER", "PAMUK"] },
];

export default async function EmtiaPage() {
  const quotes = await getInstrumentQuotes(COMMODITIES);
  const byId = new Map(quotes.map((q) => [q.id, q]));
  const highlight = ["BRENT", "XAUUSD", "XAGUSD", "NATGAS", "BAKIR"].map((id) => byId.get(id)!).filter(Boolean);
  return (
    <>
      <PageHeader
        title="Emtia"
        description="Vadeli işlem piyasalarındaki emtia fiyatları (USD). Tarım ürünlerinde fiyatlar sent/bushel veya sent/libre cinsindendir."
        crumbs={[{ label: "Piyasalar", href: "/piyasalar" }, { label: "Emtia" }]}
      />
      <Container className="space-y-8 py-8">
        <QuoteCards initial={highlight} />
        <div className="grid gap-6 lg:grid-cols-3">
          {GROUPS.map((g) => (
            <Card key={g.title}>
              <div className="px-4 pt-4">
                <SectionHeader title={g.title} />
              </div>
              <QuoteTable initial={g.ids.map((id) => byId.get(id)!).filter(Boolean)} columns={["name", "price", "changePct"]} caption={g.title} />
            </Card>
          ))}
        </div>
        <DataSourceNote source={quotes[0]?.source} updatedAt={quotes.find((q) => q.updatedAt)?.updatedAt} />
      </Container>
    </>
  );
}
