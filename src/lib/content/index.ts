// Markdown tabanlı içerik sistemi: content/<koleksiyon>/<slug>.md
// Yeni içerik eklemek için ilgili klasöre ön bilgili bir .md dosyası bırakmak yeterlidir.

import fs from "node:fs";
import path from "node:path";
import { cache } from "react";
import { marked } from "marked";
import { parseFrontmatter, readingTime } from "./frontmatter";

export type CollectionKey = "haberler" | "bultenler" | "analizler" | "blog";

export type Collection = {
  key: CollectionKey;
  title: string;
  basePath: string;
  description: string;
  /** Filtre alanı ve seçenekleri */
  facet?: { field: "category" | "type"; param: string; options: { value: string; label: string }[] };
};

export const COLLECTIONS: Record<CollectionKey, Collection> = {
  haberler: {
    key: "haberler",
    title: "Haberler",
    basePath: "/haberler",
    description: "Piyasalar, ekonomi, borsa ve kripto paralara dair güncel haberler.",
    facet: {
      field: "category",
      param: "kategori",
      options: [
        { value: "piyasalar", label: "Piyasalar" },
        { value: "ekonomi", label: "Ekonomi" },
        { value: "borsa", label: "Borsa" },
        { value: "kripto", label: "Kripto" },
      ],
    },
  },
  bultenler: {
    key: "bultenler",
    title: "Finans Bülteni",
    basePath: "/bulten",
    description: "Günlük finans bülteni ve forex bülteni: güne başlamadan önce bilmeniz gerekenler.",
    facet: {
      field: "type",
      param: "tur",
      options: [
        { value: "gunluk", label: "Günlük Bülten" },
        { value: "forex", label: "Forex Bülteni" },
      ],
    },
  },
  analizler: {
    key: "analizler",
    title: "Analizler",
    basePath: "/analiz",
    description: "Hisse teknik görünümleri, bilanço analizleri ve makroekonomik değerlendirmeler.",
    facet: {
      field: "type",
      param: "tur",
      options: [
        { value: "teknik", label: "Teknik Görünüm" },
        { value: "bilanco", label: "Bilanço Analizi" },
        { value: "makro", label: "Makro" },
      ],
    },
  },
  blog: {
    key: "blog",
    title: "Blog",
    basePath: "/blog",
    description: "Finansal okuryazarlık rehberleri ve piyasa terimleri.",
  },
};

export type Post = {
  collection: CollectionKey;
  slug: string;
  url: string;
  title: string;
  description: string;
  date: string;
  updated?: string;
  author: string;
  category?: string;
  type?: string;
  tags: string[];
  image?: string;
  featured: boolean;
  sample: boolean;
  draft: boolean;
  readingMinutes: number;
  body: string;
};

const CONTENT_DIR = path.join(process.cwd(), "content");

function str(v: unknown, fallback = ""): string {
  return typeof v === "string" ? v : v == null ? fallback : String(v);
}

const loadCollection = cache((key: CollectionKey): Post[] => {
  const dir = path.join(CONTENT_DIR, key);
  if (!fs.existsSync(dir)) return [];
  const showDrafts = process.env.NODE_ENV !== "production";
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".md"))
    .map((file): Post => {
      const raw = fs.readFileSync(path.join(dir, file), "utf8");
      const { data, body } = parseFrontmatter(raw);
      const slug = file.replace(/\.md$/, "");
      return {
        collection: key,
        slug,
        url: `${COLLECTIONS[key].basePath}/${slug}`,
        title: str(data.title, slug),
        description: str(data.description),
        date: str(data.date, "1970-01-01"),
        updated: data.updated ? str(data.updated) : undefined,
        author: str(data.author, "Piyasa Info Editör"),
        category: data.category ? str(data.category) : undefined,
        type: data.type ? str(data.type) : undefined,
        tags: Array.isArray(data.tags) ? data.tags : [],
        image: data.image ? str(data.image) : undefined,
        featured: data.featured === true,
        sample: data.sample === true,
        draft: data.draft === true,
        readingMinutes: readingTime(body),
        body,
      };
    })
    .filter((p) => showDrafts || !p.draft)
    .sort((a, b) => b.date.localeCompare(a.date));
});

export function getPosts(key: CollectionKey, filter?: { field?: "category" | "type"; value?: string; tag?: string }): Post[] {
  let posts = loadCollection(key);
  if (filter?.field && filter.value) posts = posts.filter((p) => p[filter.field!] === filter.value);
  if (filter?.tag) posts = posts.filter((p) => p.tags.includes(filter.tag!));
  return posts;
}

export function getPost(key: CollectionKey, slug: string): Post | undefined {
  return loadCollection(key).find((p) => p.slug === slug);
}

export function getLatest(limit = 6, keys: CollectionKey[] = ["haberler", "bultenler", "analizler", "blog"]): Post[] {
  return keys
    .flatMap((k) => loadCollection(k))
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, limit);
}

export function getRelated(post: Post, limit = 3): Post[] {
  return loadCollection(post.collection)
    .filter((p) => p.slug !== post.slug)
    .map((p) => ({
      p,
      score:
        p.tags.filter((t) => post.tags.includes(t)).length * 2 +
        (p.category && p.category === post.category ? 1 : 0) +
        (p.type && p.type === post.type ? 1 : 0),
    }))
    .sort((a, b) => b.score - a.score || b.p.date.localeCompare(a.p.date))
    .slice(0, limit)
    .map((x) => x.p);
}

export function facetLabel(key: CollectionKey, value?: string): string | undefined {
  return COLLECTIONS[key].facet?.options.find((o) => o.value === value)?.label;
}

marked.setOptions({ gfm: true, breaks: false });

export function renderMarkdown(md: string): string {
  // İçerik editörlerden geldiği için güvenilir kabul edilir; yine de ham <script> etiketleri temizlenir.
  const html = marked.parse(md, { async: false }) as string;
  return html.replace(/<script[\s\S]*?<\/script>/gi, "");
}

export function paginate<T>(items: T[], page: number, perPage = 12) {
  const totalPages = Math.max(1, Math.ceil(items.length / perPage));
  const current = Math.min(Math.max(1, page || 1), totalPages);
  return { items: items.slice((current - 1) * perPage, current * perPage), current, totalPages };
}
