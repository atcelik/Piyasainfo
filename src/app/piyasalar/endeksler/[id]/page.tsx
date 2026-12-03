import { InstrumentDetailPage, detailMetadata, staticParamsFor } from "@/components/InstrumentDetailPage";
import type { Category } from "@/lib/market/types";

export const revalidate = 60;

const CATEGORIES: Category[] = ["world-index"];
const cfg = { categories: CATEGORIES, parent: { label: "Endeksler", href: "/piyasalar/endeksler" } };

type Props = { params: Promise<{ id: string }> };

export function generateStaticParams() {
  return staticParamsFor(CATEGORIES, "id");
}

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  return detailMetadata(id, cfg);
}

export default async function Page({ params }: Props) {
  const { id } = await params;
  return <InstrumentDetailPage id={id} cfg={cfg} />;
}
