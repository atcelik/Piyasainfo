// Yazar profilleri: content/yazarlar/*.md
// "_" ile başlayan dosyalar şablondur, hiç yüklenmez. draft: true olanlar üretimde gizlenir.

import fs from "node:fs";
import path from "node:path";
import { cache } from "react";
import { parseFrontmatter } from "./content/frontmatter";
import { renderMarkdown } from "./content";

export type Author = {
  slug: string;
  url: string;
  name: string;
  role: string;
  expertise: string[];
  image?: string;
  email?: string;
  sameAs: string[];
  bioHtml: string;
  draft: boolean;
};

const DIR = path.join(process.cwd(), "content", "yazarlar");
const s = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : undefined);

export const getAuthors = cache((): Author[] => {
  if (!fs.existsSync(DIR)) return [];
  const showDrafts = process.env.NODE_ENV !== "production";
  return fs
    .readdirSync(DIR)
    .filter((f) => f.endsWith(".md") && !f.startsWith("_"))
    .map((file): Author => {
      const { data, body } = parseFrontmatter(fs.readFileSync(path.join(DIR, file), "utf8"));
      const slug = file.replace(/\.md$/, "");
      return {
        slug,
        url: `/yazar/${slug}`,
        name: s(data.name) ?? slug,
        role: s(data.role) ?? "",
        expertise: Array.isArray(data.expertise) ? data.expertise : [],
        image: s(data.image),
        email: s(data.email),
        sameAs: [s(data.linkedin), s(data.x), s(data.website)].filter((x): x is string => !!x),
        bioHtml: renderMarkdown(body),
        draft: data.draft === true,
      };
    })
    .filter((a) => showDrafts || !a.draft)
    .sort((a, b) => a.name.localeCompare(b.name, "tr"));
});

export function getAuthor(slug: string): Author | undefined {
  return getAuthors().find((a) => a.slug === slug);
}

/** Yazıdaki author alanına karşılık gelen profil (yoksa undefined) */
export function authorByName(name: string): Author | undefined {
  const n = name.trim().toLocaleLowerCase("tr");
  return getAuthors().find((a) => a.name.toLocaleLowerCase("tr") === n);
}
