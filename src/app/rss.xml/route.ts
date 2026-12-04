// RSS akışı: son yazılar. Eski WordPress /feed adresi buraya yönlenir.
import { getLatest } from "@/lib/content";
import { SITE } from "@/lib/site";

export const revalidate = 900;

const x = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function toDate(d: string): Date {
  if (/^\d{4}-\d{2}-\d{2}$/.test(d)) return new Date(`${d}T00:00:00+03:00`);
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(d)) return new Date(`${d}:00+03:00`);
  return new Date(d);
}

export function GET() {
  const items = getLatest(30)
    .map(
      (p) => `    <item>
      <title>${x(p.title)}</title>
      <link>${SITE.url}${p.url}</link>
      <guid isPermaLink="true">${SITE.url}${p.url}</guid>
      <pubDate>${toDate(p.date).toUTCString()}</pubDate>
      <description>${x(p.description)}</description>
    </item>`,
    )
    .join("\n");
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${x(SITE.name)}</title>
    <link>${SITE.url}</link>
    <description>${x(SITE.description)}</description>
    <language>tr</language>
    <atom:link href="${SITE.url}/rss.xml" rel="self" type="application/rss+xml"/>
${items}
  </channel>
</rss>
`;
  return new Response(body, { headers: { "content-type": "application/rss+xml; charset=utf-8" } });
}
