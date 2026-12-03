import { PostPage, postMetadata, staticSlugs } from "@/components/content";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return staticSlugs("bultenler");
}

export async function generateMetadata({ params }: Props) {
  return postMetadata("bultenler", (await params).slug);
}

export default async function Page({ params }: Props) {
  return <PostPage collection="bultenler" slug={(await params).slug} />;
}
