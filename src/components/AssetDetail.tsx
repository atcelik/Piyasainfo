import type { ReactNode } from "react";
import type { ChartData, Quote } from "@/lib/market/types";
import { formatCompact, formatNumber } from "@/lib/format";
import { Card, ChangeText, Container, DataSourceNote, PageHeader, SectionHeader, type Crumb } from "./ui";
import { PriceChart } from "./PriceChart";
import { QuoteTable } from "./QuoteTable";

type Props = {
  title: string;
  subtitle?: string;
  crumbs: Crumb[];
  chartId: string;
  chartType?: "crypto";
  quote: Quote | null;
  chart: ChartData | null;
  related?: Quote[];
  relatedTitle?: string;
  unit?: string;
  extraStats?: { label: string; value: string }[];
  children?: ReactNode;
};

export function AssetDetail({ title, subtitle, crumbs, chartId, chartType, quote, chart, related, relatedTitle = "Benzer Enstrümanlar", unit, extraStats = [], children }: Props) {
  const d = quote?.decimals;
  const stats = [
    { label: "Önceki Kapanış", value: formatNumber(quote?.prevClose, d) },
    { label: "Açılış", value: formatNumber(quote?.open, d) },
    { label: "Gün Yüksek", value: formatNumber(quote?.high, d) },
    { label: "Gün Düşük", value: formatNumber(quote?.low, d) },
    ...(quote?.volume ? [{ label: "Hacim", value: formatCompact(quote.volume) }] : []),
    ...extraStats,
  ];

  return (
    <>
      <PageHeader title={title} description={subtitle} crumbs={crumbs}>
        <div className="text-right">
          <div className="num text-3xl font-bold tracking-tight sm:text-4xl">
            {formatNumber(quote?.price, d)}
            {unit && <span className="ml-1.5 text-lg font-semibold text-muted">{unit}</span>}
          </div>
          <div className="mt-1 text-sm">
            <ChangeText value={quote?.change} pct={quote?.changePct} decimals={d} />
            <span className="ml-1 text-muted">bugün</span>
          </div>
        </div>
      </PageHeader>
      <Container className="grid gap-6 py-8 lg:grid-cols-[1fr_320px]">
        <div className="space-y-6">
          <Card className="p-4 sm:p-5">
            <PriceChart id={chartId} type={chartType} initial={chart} decimals={d} />
            <DataSourceNote source={quote?.source} updatedAt={quote?.updatedAt} />
          </Card>
          {children}
        </div>
        <aside className="space-y-6">
          <Card className="p-5">
            <h2 className="mb-3 font-bold">Günlük Veriler</h2>
            <dl className="divide-y divide-border text-sm">
              {stats.map((s) => (
                <div key={s.label} className="flex justify-between gap-3 py-2.5">
                  <dt className="text-muted">{s.label}</dt>
                  <dd className="num font-medium">{s.value}</dd>
                </div>
              ))}
            </dl>
          </Card>
          {related && related.length > 0 && (
            <Card>
              <div className="px-4 pt-4">
                <SectionHeader title={relatedTitle} />
              </div>
              <QuoteTable initial={related} columns={["name", "price", "changePct"]} dense />
            </Card>
          )}
        </aside>
      </Container>
    </>
  );
}
