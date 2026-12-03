import type { Metadata } from "next";
import { BIST_INDICES, BIST_STOCKS } from "@/lib/market/instruments";
import { getInstrumentQuotes } from "@/lib/market/service";
import type { Quote } from "@/lib/market/types";
import { Card, Container, DataSourceNote, PageHeader, SectionHeader } from "@/components/ui";
import { QuoteCards, QuoteTable } from "@/components/QuoteTable";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Canlı Borsa: BIST 100 ve Hisse Fiyatları",
  description: "BIST 100, BIST 30 ve öne çıkan Borsa İstanbul hisselerinin anlık fiyatları, günlük değişimleri, en çok yükselen ve düşen hisseler.",
  alternates: { canonical: "/piyasalar/borsa" },
};

function Movers({ title, list }: { title: string; list: Quote[] }) {
  return (
    <Card>
      <div className="px-4 pt-4">
        <SectionHeader title={title} />
      </div>
      <QuoteTable initial={list} columns={["name", "price", "changePct"]} showCode dense live={false} />
    </Card>
  );
}

export default async function BorsaPage() {
  const [indices, stocks] = await Promise.all([getInstrumentQuotes(BIST_INDICES), getInstrumentQuotes(BIST_STOCKS)]);
  const withData = stocks.filter((s) => s.changePct != null);
  const sorted = [...withData].sort((a, b) => (b.changePct ?? 0) - (a.changePct ?? 0));
  const gainers = sorted.slice(0, 5);
  const losers = sorted.slice(-5).reverse();
  const up = withData.filter((s) => (s.changePct ?? 0) > 0).length;
  const down = withData.filter((s) => (s.changePct ?? 0) < 0).length;

  return (
    <>
      <PageHeader
        title="Canlı Borsa"
        description="Borsa İstanbul endeksleri ve öne çıkan hisselerin gün içi fiyatları. Veriler 15 dakikaya kadar gecikmeli olabilir."
        crumbs={[{ label: "Piyasalar", href: "/piyasalar" }, { label: "Borsa" }]}
      />
      <Container className="space-y-8 py-8">
        <QuoteCards initial={indices} />

        {withData.length > 0 && (
          <div className="flex flex-wrap items-center gap-4 text-sm">
            <span className="font-semibold">Piyasa genişliği:</span>
            <span className="text-up">▲ {up} yükselen</span>
            <span className="text-down">▼ {down} düşen</span>
            <span className="text-muted">• {withData.length - up - down} değişmeyen</span>
            <div className="flex h-2 min-w-40 flex-1 overflow-hidden rounded-full bg-surface-2" aria-hidden>
              <div className="bg-up" style={{ width: `${(up / withData.length) * 100}%` }} />
              <div className="bg-down" style={{ width: `${(down / withData.length) * 100}%` }} />
            </div>
          </div>
        )}

        <div className="grid gap-6 md:grid-cols-2">
          <Movers title="En Çok Yükselenler" list={gainers} />
          <Movers title="En Çok Düşenler" list={losers} />
        </div>

        <Card>
          <div className="px-4 pt-4">
            <SectionHeader title="Hisse Senetleri" />
          </div>
          <QuoteTable
            initial={stocks}
            columns={["name", "price", "change", "changePct", "high", "low", "volume", "time"]}
            showCode
            searchable
            caption="Borsa İstanbul hisse fiyatları"
          />
        </Card>
        <DataSourceNote source={stocks[0]?.source} updatedAt={stocks.find((s) => s.updatedAt)?.updatedAt} />
      </Container>
    </>
  );
}
