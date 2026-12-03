import { PostPage, postMetadata, staticSlugs } from "@/components/content";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return staticSlugs("analizler");
}

export async function generateMetadata({ params }: Props) {
  return postMetadata("analizler", (await params).slug);
}

export default async function Page({ params }: Props) {
  return <PostPage collection="analizler" slug={(await params).slug} />;
}
