import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PostCard } from "@/components/content";
import { Card, Container, PageHeader } from "@/components/ui";
import { getAuthor, getAuthors } from "@/lib/authors";
import { getLatest } from "@/lib/content";
import { SITE } from "@/lib/site";

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return getAuthors().map((a) => ({ slug: a.slug }));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const a = getAuthor((await params).slug);
  if (!a) return {};
  return {
    title: `${a.name}${a.role ? `, ${a.role}` : ""}`,
    description: `${a.name} tarafından ${SITE.name}'da yayımlanan yazılar ve yazar hakkında bilgi.`,
    alternates: { canonical: a.url },
    robots: a.draft ? { index: false } : undefined,
  };
}

export default async function Page({ params }: Params) {
  const a = getAuthor((await params).slug);
  if (!a) notFound();
  const posts = getLatest(500).filter((p) => p.author.trim().toLocaleLowerCase("tr") === a.name.toLocaleLowerCase("tr"));
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    mainEntity: {
      "@type": "Person",
      name: a.name,
      jobTitle: a.role || undefined,
      url: `${SITE.url}${a.url}`,
      image: a.image ? `${SITE.url}${a.image}` : undefined,
      sameAs: a.sameAs.length ? a.sameAs : undefined,
      worksFor: { "@type": "Organization", name: SITE.name, url: SITE.url },
      knowsAbout: a.expertise.length ? a.expertise : undefined,
    },
  };
  return (
    <>
      <PageHeader title={a.name} description={a.role} crumbs={[{ label: "Yazarlar", href: "/hakkimizda#ekibimiz" }, { label: a.name }]} />
      <Container className="grid gap-6 py-8 lg:grid-cols-[300px_1fr]">
        <Card className="h-fit p-5">
          {a.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={a.image} alt={a.name} width={120} height={120} className="mb-4 size-28 rounded-full object-cover" />
          ) : (
            <div aria-hidden className="mb-4 grid size-28 place-items-center rounded-full bg-navy text-3xl font-extrabold text-navy-fg">
              {a.name.split(" ").map((w) => w[0]).slice(0, 2).join("")}
            </div>
          )}
          <div className="text-lg font-extrabold">{a.name}</div>
          {a.role && <div className="text-sm text-muted">{a.role}</div>}
          {a.expertise.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {a.expertise.map((e) => <span key={e} className="rounded-full bg-surface-2 px-2.5 py-0.5 text-xs font-semibold">{e}</span>)}
            </div>
          )}
          <ul className="mt-4 space-y-1 text-sm">
            {a.email && <li><a className="text-accent hover:underline" href={`mailto:${a.email}`}>{a.email}</a></li>}
            {a.sameAs.map((u) => <li key={u}><a className="text-accent hover:underline" href={u} rel="me noopener" target="_blank">{new URL(u).hostname.replace("www.", "")}</a></li>)}
          </ul>
        </Card>
        <div className="space-y-6">
          <Card className="prose-content p-5 sm:p-6"><div dangerouslySetInnerHTML={{ __html: a.bioHtml }} /></Card>
          <section>
            <h2 className="mb-3 text-lg font-bold">Yazıları ({posts.length})</h2>
            {posts.length ? (
              <div className="grid gap-4 sm:grid-cols-2">{posts.map((p) => <PostCard key={p.url} post={p} />)}</div>
            ) : (
              <p className="text-sm text-muted">Henüz yayımlanmış yazı yok.</p>
            )}
          </section>
        </div>
      </Container>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}
