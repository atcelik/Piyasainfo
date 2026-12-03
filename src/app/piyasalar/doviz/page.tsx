import type { Metadata } from "next";
import Link from "next/link";
import { FX } from "@/lib/market/instruments";
import { getInstrumentQuotes, getTcmb } from "@/lib/market/service";
import { formatNumber } from "@/lib/format";
import { Card, Container, DataSourceNote, Notice, PageHeader, SectionHeader } from "@/components/ui";
import { QuoteCards, QuoteTable } from "@/components/QuoteTable";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Döviz Kurları: Canlı Dolar, Euro, Sterlin",
  description: "Dolar, euro, sterlin ve diğer döviz kurlarının canlı fiyatları, pariteler ve TCMB gösterge niteliğindeki döviz kurları tablosu.",
  alternates: { canonical: "/piyasalar/doviz" },
};

export default async function DovizPage() {
  const [quotes, tcmb] = await Promise.all([getInstrumentQuotes(FX), getTcmb()]);
  const tryPairs = quotes.filter((q) => q.id.endsWith("TRY"));
  const parities = quotes.filter((q) => !q.id.endsWith("TRY"));
  const highlight = quotes.filter((q) => ["USDTRY", "EURTRY", "GBPTRY", "EURUSD", "DXY"].includes(q.id));

  return (
    <>
      <PageHeader
        title="Döviz Kurları"
        description="Türk lirası karşısında başlıca döviz kurları, pariteler ve Türkiye Cumhuriyet Merkez Bankası gösterge kurları."
        crumbs={[{ label: "Piyasalar", href: "/piyasalar" }, { label: "Döviz" }]}
      >
        <Link href="/araclar/doviz-cevirici" className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-accent-fg hover:opacity-90">
          Döviz Çevirici
        </Link>
      </PageHeader>
      <Container className="space-y-8 py-8">
        <QuoteCards initial={highlight} />

        <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <Card>
            <div className="px-4 pt-4">
              <SectionHeader title="Serbest Piyasa Kurları" />
            </div>
            <QuoteTable initial={tryPairs} columns={["name", "price", "change", "changePct", "high", "low", "spark"]} caption="TL karşısında döviz kurları" />
          </Card>
          <Card>
            <div className="px-4 pt-4">
              <SectionHeader title="Pariteler" />
            </div>
            <QuoteTable initial={parities} columns={["name", "price", "changePct", "spark"]} caption="Döviz pariteleri" />
          </Card>
        </div>
        <DataSourceNote source={quotes[0]?.source} updatedAt={quotes.find((q) => q.updatedAt)?.updatedAt} />

        <Card as="section">
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 pt-4">
            <h2 className="text-lg font-bold">TCMB Gösterge Niteliğindeki Kurlar</h2>
            {tcmb && <span className="text-sm text-muted">{tcmb.date} tarihli bülten</span>}
          </div>
          {tcmb ? (
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-xs text-muted">
                    <th className="py-2.5 pl-4 pr-3 text-left font-medium">Döviz</th>
                    <th className="px-3 text-right font-medium">Birim</th>
                    <th className="px-3 text-right font-medium">Döviz Alış</th>
                    <th className="px-3 text-right font-medium">Döviz Satış</th>
                    <th className="hidden px-3 text-right font-medium sm:table-cell">Efektif Alış</th>
                    <th className="hidden pl-3 pr-4 text-right font-medium sm:table-cell">Efektif Satış</th>
                  </tr>
                </thead>
                <tbody>
                  {tcmb.rates.map((r) => (
                    <tr key={r.code} className="border-b border-border last:border-0">
                      <td className="py-2.5 pl-4 pr-3">
                        <span className="font-semibold">{r.code}</span>
                        <span className="ml-2 text-xs text-muted">{r.name}</span>
                      </td>
                      <td className="num px-3 text-right text-muted">{r.unit}</td>
                      <td className="num px-3 text-right">{formatNumber(r.forexBuying, 4)}</td>
                      <td className="num px-3 text-right font-semibold">{formatNumber(r.forexSelling, 4)}</td>
                      <td className="num hidden px-3 text-right text-muted sm:table-cell">{formatNumber(r.banknoteBuying, 4)}</td>
                      <td className="num hidden pl-3 pr-4 text-right text-muted sm:table-cell">{formatNumber(r.banknoteSelling, 4)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-4">
              <Notice>TCMB kur tablosu şu anda alınamadı. Lütfen daha sonra tekrar deneyin.</Notice>
            </div>
          )}
          <p className="px-4 pb-4 pt-3 text-xs text-muted">Kaynak: Türkiye Cumhuriyet Merkez Bankası. Kurlar her iş günü 15:30&apos;da yayımlanır.</p>
        </Card>
      </Container>
    </>
  );
}
