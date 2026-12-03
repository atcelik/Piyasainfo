import { InstrumentDetailPage, detailMetadata, staticParamsFor } from "@/components/InstrumentDetailPage";
import type { Category } from "@/lib/market/types";

export const revalidate = 60;

const CATEGORIES: Category[] = ["fx"];
const cfg = { categories: CATEGORIES, parent: { label: "Döviz", href: "/piyasalar/doviz" } };

type Props = { params: Promise<{ pair: string }> };

export function generateStaticParams() {
  return staticParamsFor(CATEGORIES, "pair");
}

export async function generateMetadata({ params }: Props) {
  const { pair } = await params;
  return detailMetadata(pair, cfg);
}

export default async function Page({ params }: Props) {
  const { pair } = await params;
  return <InstrumentDetailPage id={pair} cfg={cfg} />;
}
