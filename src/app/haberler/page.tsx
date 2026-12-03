import type { Metadata } from "next";
import { CollectionPage } from "@/components/content";
import { COLLECTIONS } from "@/lib/content";

const col = COLLECTIONS.haberler;

export const metadata: Metadata = {
  title: col.title,
  description: col.description,
  alternates: { canonical: col.basePath },
};

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function Page({ searchParams }: Props) {
  const sp = await searchParams;
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
  return (
    <CollectionPage
      collection="haberler"
      facetValue={col.facet ? one(sp[col.facet.param]) : undefined}
      tag={one(sp.etiket)}
      page={Number(one(sp.sayfa)) || 1}
      facetHref={(v) => (v ? `/haberler/kategori/${v}` : "/haberler")}
    />
  );
}
