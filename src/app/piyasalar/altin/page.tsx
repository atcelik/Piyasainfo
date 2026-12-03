import type { Metadata } from "next";
import Link from "next/link";
import { getGoldBoard, getGramChart } from "@/lib/market/service";
import { formatNumber } from "@/lib/format";
import { Card, ChangeBadge, Container, DataSourceNote, Notice, PageHeader, SectionHeader } from "@/components/ui";
import { PriceChart } from "@/components/PriceChart";
import { QuoteCards } from "@/components/QuoteTable";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Altın Fiyatları: Gram, Çeyrek, Cumhuriyet Altını",
  description: "Gram altın, çeyrek altın, yarım, tam ve cumhuriyet altını fiyatları, ons altın ve gümüş fiyatları, gram altın grafiği.",
  alternates: { canonical: "/piyasalar/altin" },
};

export default async function AltinPage() {
  const [board, gramChart] = await Promise.all([getGoldBoard(), getGramChart("1d")]);
  const cards = [board.gram, board.ons, board.silverOns, board.usdtry].filter((q): q is NonNullable<typeof q> => !!q);

  return (
    <>
      <PageHeader
        title="Altın Fiyatları"
        description="Ons altın ve USD/TRY kuru üzerinden hesaplanan güncel altın fiyatları."
        crumbs={[{ label: "Piyasalar", href: "/piyasalar" }, { label: "Altın" }]}
      >
        <Link href="/araclar/altin-cevirici" className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-accent-fg hover:opacity-90">
          Altın Çevirici
        </Link>
      </PageHeader>
      <Container className="space-y-8 py-8">
        <QuoteCards initial={cards} />

        <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
          <Card>
            <div className="px-4 pt-4">
              <SectionHeader title="Altın Türleri (TL)" />
            </div>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-xs text-muted">
                  <th className="py-2.5 pl-4 pr-3 text-left font-medium">Tür</th>
                  <th className="px-3 text-right font-medium">Fiyat</th>
                  <th className="pl-3 pr-4 text-right font-medium">Değişim</th>
                </tr>
              </thead>
              <tbody>
                {board.items.map((g) => (
                  <tr key={g.id} className="border-b border-border last:border-0">
                    <td className="py-3 pl-4 pr-3">
                      <span className="block font-semibold">{g.name}</span>
                      {g.note && <span className="block text-xs text-muted">{g.note}</span>}
                    </td>
                    <td className="num px-3 text-right font-semibold">{formatNumber(g.price, 2)} ₺</td>
                    <td className="pl-3 pr-4 text-right">
                      <ChangeBadge value={g.changePct} />
                    </td>
                  </tr>
                ))}
                <tr className="border-b border-border">
                  <td className="py-3 pl-4 pr-3">
                    <span className="block font-semibold">Gümüş (gram)</span>
                  </td>
                  <td className="num px-3 text-right font-semibold">{formatNumber(board.silverGram.price, 2)} ₺</td>
                  <td className="pl-3 pr-4 text-right">
                    <ChangeBadge value={board.silverGram.changePct} />
                  </td>
                </tr>
                <tr>
                  <td className="py-3 pl-4 pr-3">
                    <span className="block font-semibold">Altın / Gümüş Rasyosu</span>
                  </td>
                  <td className="num px-3 text-right font-semibold">{formatNumber(board.goldSilverRatio, 2)}</td>
                  <td />
                </tr>
              </tbody>
            </table>
          </Card>
          <Card className="p-4 sm:p-5">
            <h2 className="mb-3 text-lg font-bold">Gram Altın Grafiği</h2>
            <PriceChart id="GRAM" initial={gramChart} decimals={2} />
          </Card>
        </div>

        <Notice>
          Fiyatlar, ons altının USD/TRY kuruyla çarpılıp 31,1035&apos;e bölünmesiyle hesaplanan <strong>teorik has altın
          değerleridir</strong>. Çeyrek, yarım, tam ve cumhuriyet altını için 22 ayar (0,916) saflık esas alınmıştır.
          Kuyumcu ve bankaların alış-satış fiyatları işçilik, makas ve vergiler nedeniyle farklılık gösterir.
        </Notice>
        <DataSourceNote source={`${board.ons?.source ?? "—"} (ons), ${board.usdtry?.source ?? "—"} (USD/TRY)`} updatedAt={board.ons?.updatedAt} />
      </Container>
    </>
  );
}
