import { InstrumentDetailPage, detailMetadata, staticParamsFor } from "@/components/InstrumentDetailPage";
import type { Category } from "@/lib/market/types";

export const revalidate = 60;

const CATEGORIES: Category[] = ["bist-stock", "bist-index"];
const cfg = { categories: CATEGORIES, parent: { label: "Borsa", href: "/piyasalar/borsa" } };

type Props = { params: Promise<{ symbol: string }> };

export function generateStaticParams() {
  return staticParamsFor(CATEGORIES, "symbol");
}

export async function generateMetadata({ params }: Props) {
  const { symbol } = await params;
  return detailMetadata(symbol, cfg);
}

export default async function Page({ params }: Props) {
  const { symbol } = await params;
  return <InstrumentDetailPage id={symbol} cfg={cfg} />;
}
