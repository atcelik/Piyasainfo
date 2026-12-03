import { PostPage, postMetadata, staticSlugs } from "@/components/content";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return staticSlugs("blog");
}

export async function generateMetadata({ params }: Props) {
  return postMetadata("blog", (await params).slug);
}

export default async function Page({ params }: Props) {
  return <PostPage collection="blog" slug={(await params).slug} />;
}
