import type { Metadata } from "next";
import Link from "next/link";
import { CRYPTO_MAJORS } from "@/lib/market/instruments";
import { getCrypto, getInstrumentQuotes } from "@/lib/market/service";
import { formatCompact, formatNumber } from "@/lib/format";
import { Card, ChangeBadge, Container, DataSourceNote, Notice, PageHeader, SectionHeader, Sparkline } from "@/components/ui";
import { QuoteCards } from "@/components/QuoteTable";

export const revalidate = 120;

export const metadata: Metadata = {
  title: "Kripto Para Fiyatları: Bitcoin, Ethereum ve Altcoinler",
  description: "Bitcoin, Ethereum ve piyasa değerine göre en büyük kripto paraların dolar ve TL fiyatları, 24 saatlik değişimleri ve piyasa değerleri.",
  alternates: { canonical: "/piyasalar/kripto" },
};

export default async function KriptoPage() {
  const [majors, assets] = await Promise.all([getInstrumentQuotes(CRYPTO_MAJORS), getCrypto(50)]);

  return (
    <>
      <PageHeader
        title="Kripto Paralar"
        description="Piyasa değerine göre en büyük kripto paralar. Fiyatlar dolar ve Türk lirası cinsindendir."
        crumbs={[{ label: "Piyasalar", href: "/piyasalar" }, { label: "Kripto" }]}
      >
        <Link href="/araclar/kripto-cevirici" className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-accent-fg hover:opacity-90">
          Kripto Çevirici
        </Link>
      </PageHeader>
      <Container className="space-y-8 py-8">
        <QuoteCards initial={majors} />
        <Card>
          <div className="px-4 pt-4">
            <SectionHeader title="Piyasa Değerine Göre Kripto Paralar" />
          </div>
          {assets.length ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-xs text-muted">
                    <th className="py-2.5 pl-4 pr-2 text-left font-medium">#</th>
                    <th className="px-3 text-left font-medium">Kripto Para</th>
                    <th className="px-3 text-right font-medium">Fiyat ($)</th>
                    <th className="hidden px-3 text-right font-medium sm:table-cell">Fiyat (₺)</th>
                    <th className="px-3 text-right font-medium">24s</th>
                    <th className="hidden px-3 text-right font-medium md:table-cell">Piyasa Değeri</th>
                    <th className="hidden px-3 text-right font-medium lg:table-cell">Hacim (24s)</th>
                    <th className="hidden pl-3 pr-4 text-right font-medium sm:table-cell">7 gün</th>
                  </tr>
                </thead>
                <tbody>
                  {assets.map((a) => (
                    <tr key={a.id} className="border-b border-border last:border-0 hover:bg-surface-2/60">
                      <td className="num py-3 pl-4 pr-2 text-muted">{a.rank ?? "—"}</td>
                      <td className="px-3">
                        <Link href={`/piyasalar/kripto/${a.symbol}`} className="group flex items-center gap-2.5">
                          {a.image ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={a.image} alt="" width={24} height={24} loading="lazy" className="h-6 w-6 rounded-full" />
                          ) : (
                            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-surface-2 text-[10px] font-bold">{a.symbol.slice(0, 3)}</span>
                          )}
                          <span>
                            <span className="block font-semibold group-hover:text-accent">{a.name}</span>
                            <span className="block text-xs text-muted">{a.symbol}</span>
                          </span>
                        </Link>
                      </td>
                      <td className="num px-3 text-right font-semibold">{formatNumber(a.priceUsd)}</td>
                      <td className="num hidden px-3 text-right text-muted sm:table-cell">{formatNumber(a.priceTry)}</td>
                      <td className="px-3 text-right">
                        <ChangeBadge value={a.changePct24h} />
                      </td>
                      <td className="num hidden px-3 text-right text-muted md:table-cell">${formatCompact(a.marketCapUsd)}</td>
                      <td className="num hidden px-3 text-right text-muted lg:table-cell">${formatCompact(a.volumeUsd)}</td>
                      <td className="hidden pl-3 pr-4 sm:table-cell">
                        <Sparkline data={a.spark} className="ml-auto" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-4">
              <Notice>Kripto para verileri şu anda alınamadı.</Notice>
            </div>
          )}
        </Card>
        <DataSourceNote source="CoinGecko, Binance" updatedAt={majors.find((m) => m.updatedAt)?.updatedAt} />
      </Container>
    </>
  );
}
