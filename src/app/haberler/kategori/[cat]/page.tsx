import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CollectionPage } from "@/components/content";
import { COLLECTIONS, facetLabel } from "@/lib/content";

type Props = {
  params: Promise<{ cat: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export const dynamicParams = false;

export function generateStaticParams() {
  return COLLECTIONS.haberler.facet!.options.map((o) => ({ cat: o.value }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { cat } = await params;
  const label = facetLabel("haberler", cat);
  return {
    title: `${label ?? "Kategori"} Haberleri`,
    description: `${label} kategorisindeki son haberler ve gelişmeler.`,
    alternates: { canonical: `/haberler/kategori/${cat}` },
  };
}

export default async function Page({ params, searchParams }: Props) {
  const { cat } = await params;
  if (!facetLabel("haberler", cat)) notFound();
  const sp = await searchParams;
  const sayfa = Array.isArray(sp.sayfa) ? sp.sayfa[0] : sp.sayfa;
  return (
    <CollectionPage
      collection="haberler"
      facetValue={cat}
      page={Number(sayfa) || 1}
      facetHref={(v) => (v ? `/haberler/kategori/${v}` : "/haberler")}
    />
  );
}
