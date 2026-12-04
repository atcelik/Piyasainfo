import Link from "next/link";
import { authorByName } from "@/lib/authors";
import { AdSlot } from "./Ads";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { COLLECTIONS, facetLabel, getPost, getPosts, getRelated, paginate, renderMarkdown, type CollectionKey, type Post } from "@/lib/content";
import { formatDate } from "@/lib/format";
import { SITE } from "@/lib/site";
import { Card, Container, Notice, PageHeader, Tag, cn } from "./ui";

const COLLECTION_BADGE: Record<CollectionKey, string> = {
  haberler: "Haber",
  bultenler: "Bülten",
  analizler: "Analiz",
  blog: "Blog",
};

export function postLabel(p: Post): string {
  return facetLabel(p.collection, p.category ?? p.type) ?? COLLECTION_BADGE[p.collection];
}

export function PostCard({ post, compact }: { post: Post; compact?: boolean }) {
  return (
    <article className={cn("group relative flex h-full flex-col rounded-xl border border-border bg-surface transition hover:border-accent/50", compact ? "p-4" : "p-5")}>
      <div className="flex items-center gap-2 text-xs text-muted">
        <span className="font-semibold uppercase tracking-wide text-accent">{postLabel(post)}</span>
        <span aria-hidden>·</span>
        <time dateTime={post.date}>{formatDate(post.date, { day: "numeric", month: "short", year: "numeric" })}</time>
        {post.sample && <span className="rounded bg-warn/15 px-1.5 py-0.5 font-medium text-warn">Örnek</span>}
      </div>
      <h3 className={cn("mt-2 font-bold leading-snug group-hover:text-accent", compact ? "text-base" : "text-lg")}>
        <Link href={post.url} className="after:absolute after:inset-0">
          <span className="relative">{post.title}</span>
        </Link>
      </h3>
      {!compact && post.description && <p className="mt-2 line-clamp-3 text-sm text-muted">{post.description}</p>}
      <div className="mt-auto pt-3 text-xs text-muted">{post.readingMinutes} dk okuma</div>
    </article>
  );
}

export function PostListItem({ post }: { post: Post }) {
  return (
    <li className="border-b border-border last:border-0">
      <Link href={post.url} className="group flex gap-3 py-3">
        <time dateTime={post.date} className="num w-12 shrink-0 text-xs text-muted">
          {formatDate(post.date, { hour: "2-digit", minute: "2-digit" })}
        </time>
        <span>
          <span className="block text-sm font-semibold leading-snug group-hover:text-accent">{post.title}</span>
          <span className="mt-0.5 block text-xs text-muted">{postLabel(post)}</span>
        </span>
      </Link>
    </li>
  );
}

function Pagination({ current, totalPages, hrefFor }: { current: number; totalPages: number; hrefFor: (p: number) => string }) {
  if (totalPages <= 1) return null;
  return (
    <nav aria-label="Sayfalama" className="mt-8 flex items-center justify-center gap-1">
      {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
        <Link
          key={p}
          href={hrefFor(p)}
          aria-current={p === current ? "page" : undefined}
          className={cn("num rounded-lg px-3 py-1.5 text-sm font-medium", p === current ? "bg-accent text-accent-fg" : "text-muted hover:bg-surface-2")}
        >
          {p}
        </Link>
      ))}
    </nav>
  );
}

type ListProps = {
  collection: CollectionKey;
  facetValue?: string;
  tag?: string;
  page?: number;
  /** Filtre bağlantısı üreticisi; verilmezse ?param=değer kullanılır */
  facetHref?: (value?: string) => string;
};

export function CollectionPage({ collection, facetValue, tag, page = 1, facetHref }: ListProps) {
  const col = COLLECTIONS[collection];
  const facet = col.facet;
  const valid = facet && facetValue && facet.options.some((o) => o.value === facetValue) ? facetValue : undefined;
  const posts = getPosts(collection, { field: facet?.field, value: valid, tag });
  const { items, current, totalPages } = paginate(posts, page);
  const hrefFacet = facetHref ?? ((v?: string) => (v ? `${col.basePath}?${facet?.param}=${v}` : col.basePath));
  const label = valid ? facetLabel(collection, valid) : undefined;

  const base = valid ? hrefFacet(valid) : tag ? `${col.basePath}?etiket=${encodeURIComponent(tag)}` : col.basePath;
  const hrefFor = (p: number) => (p === 1 ? base : `${base}${base.includes("?") ? "&" : "?"}sayfa=${p}`);

  return (
    <>
      <PageHeader
        title={label ? `${label}` : tag ? `#${tag}` : col.title}
        description={col.description}
        crumbs={label || tag ? [{ label: col.title, href: col.basePath }, { label: label ?? `#${tag}` }] : [{ label: col.title }]}
      />
      <Container className="py-8">
        {facet && (
          <div className="no-scrollbar mb-6 flex gap-2 overflow-x-auto">
            {[{ value: undefined, label: "Tümü" }, ...facet.options].map((o) => (
              <Link
                key={o.label}
                href={hrefFacet(o.value)}
                className={cn(
                  "whitespace-nowrap rounded-full border px-3.5 py-1.5 text-sm font-medium transition",
                  valid === o.value ? "border-accent bg-accent text-accent-fg" : "border-border bg-surface text-muted hover:text-fg",
                )}
              >
                {o.label}
              </Link>
            ))}
          </div>
        )}
        {items.length ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((p) => (
              <PostCard key={p.slug} post={p} />
            ))}
          </div>
        ) : (
          <Notice>Bu bölümde henüz içerik bulunmuyor.</Notice>
        )}
        <Pagination current={current} totalPages={totalPages} hrefFor={hrefFor} />
      </Container>
    </>
  );
}

export function postMetadata(collection: CollectionKey, slug: string): Metadata {
  const post = getPost(collection, slug);
  if (!post) return { title: "İçerik bulunamadı" };
  return {
    title: post.title,
    description: post.description,
    alternates: { canonical: post.url },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.description,
      url: post.url,
      publishedTime: post.date,
      modifiedTime: post.updated ?? post.date,
      authors: [post.author],
      tags: post.tags,
    },
  };
}

export function PostPage({ collection, slug }: { collection: CollectionKey; slug: string }) {
  const post = getPost(collection, slug);
  if (!post) notFound();
  const col = COLLECTIONS[collection];
  const related = getRelated(post);
  const html = renderMarkdown(post.body);
  const facetValue = post.category ?? post.type;
  const facetLink = facetValue && col.facet ? (collection === "haberler" ? `/haberler/kategori/${facetValue}` : `${col.basePath}?${col.facet.param}=${facetValue}`) : undefined;

  const author = authorByName(post.author);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": collection === "haberler" ? "NewsArticle" : collection === "blog" ? "BlogPosting" : "Article",
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    dateModified: post.updated ?? post.date,
    author: author
      ? { "@type": "Person", name: author.name, url: `${SITE.url}${author.url}`, jobTitle: author.role || undefined, sameAs: author.sameAs.length ? author.sameAs : undefined }
      : { "@type": "Organization", name: SITE.name, url: SITE.url },
    publisher: { "@type": "Organization", name: SITE.name, url: SITE.url },
    mainEntityOfPage: `${SITE.url}${post.url}`,
    inLanguage: "tr-TR",
  };

  return (
    <>
      <Container className="py-8">
        <div className="mx-auto max-w-3xl">
          <nav aria-label="Konum" className="mb-4 text-sm text-muted">
            <Link href="/" className="hover:text-fg">Ana Sayfa</Link> / <Link href={col.basePath} className="hover:text-fg">{col.title}</Link>
          </nav>
          <header>
            <div className="flex flex-wrap items-center gap-2">
              {facetLink ? <Tag href={facetLink}>{postLabel(post)}</Tag> : <Tag>{postLabel(post)}</Tag>}
              {post.sample && <span className="rounded-full bg-warn/15 px-2.5 py-0.5 text-xs font-semibold text-warn">Örnek içerik</span>}
            </div>
            <h1 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">{post.title}</h1>
            {post.description && <p className="mt-3 text-lg text-muted">{post.description}</p>}
            <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-border pb-5 text-sm text-muted">
              {author ? (
                <Link href={author.url} className="font-medium text-fg hover:text-accent">{author.name}</Link>
              ) : (
                <span className="font-medium text-fg">{post.author}</span>
              )}
              <span aria-hidden>·</span>
              <time dateTime={post.date}>{formatDate(post.date, { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" })}</time>
              {post.updated && (
                <>
                  <span aria-hidden>·</span>
                  <span>Güncellendi: {formatDate(post.updated)}</span>
                </>
              )}
              <span aria-hidden>·</span>
              <span>{post.readingMinutes} dk okuma</span>
            </div>
          </header>
          <div className="prose-content mt-6" dangerouslySetInnerHTML={{ __html: html }} />
          <AdSlot placement="icerik" />
          {post.tags.length > 0 && (
            <div className="mt-8 flex flex-wrap gap-2">
              {post.tags.map((t) => (
                <Link key={t} href={`${col.basePath}?etiket=${encodeURIComponent(t)}`} className="rounded-full border border-border px-3 py-1 text-xs text-muted hover:text-fg">
                  #{t}
                </Link>
              ))}
            </div>
          )}
          <Card className="mt-8 p-4 text-xs leading-relaxed text-muted">
            Burada yer alan yatırım bilgi, yorum ve tavsiyeleri yatırım danışmanlığı kapsamında değildir. Bu görüşler mali
            durumunuz ile risk ve getiri tercihlerinize uygun olmayabilir.
          </Card>
        </div>
        {related.length > 0 && (
          <section className="mx-auto mt-12 max-w-5xl">
            <h2 className="mb-4 text-lg font-bold">İlgili İçerikler</h2>
            <div className="grid gap-4 md:grid-cols-3">
              {related.map((p) => (
                <PostCard key={p.slug} post={p} compact />
              ))}
            </div>
          </section>
        )}
      </Container>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}

export function staticSlugs(collection: CollectionKey) {
  return getPosts(collection).map((p) => ({ slug: p.slug }));
}
