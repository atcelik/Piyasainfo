// WordPress dışa aktarma (WXR) dosyasını çözümleyen ve temizleyen saf fonksiyonlar.
// Bağımlılık yok; tests/wp.test.ts ile test edilir.

export type WpItem = {
  id: string;
  title: string;
  link: string;
  path: string; // eski adresin yolu, ör. /altin-fiyatlari-yukseldi/
  slug: string;
  date: string; // 2026-01-31T09:30
  modified?: string;
  status: string;
  type: string;
  author: string;
  categories: string[];
  tags: string[];
  excerpt: string;
  metaDescription?: string;
  thumbnailId?: string;
  attachmentUrl?: string;
  html: string;
};

const ENT: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

export function decodeEntities(s: string): string {
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e: string) => {
    if (e[0] === "#") {
      const n = e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      return Number.isFinite(n) ? String.fromCodePoint(n) : m;
    }
    return ENT[e.toLowerCase()] ?? m;
  });
}

function unwrap(s: string): string {
  const t = s.trim();
  const m = /^<!\[CDATA\[([\s\S]*?)\]\]>$/.exec(t);
  return m ? m[1] : decodeEntities(t);
}

function tag(block: string, name: string): string {
  const re = new RegExp(`<${name.replace(":", "\\:")}(?:\\s[^>]*)?>([\\s\\S]*?)</${name.replace(":", "\\:")}>`);
  const m = re.exec(block);
  return m ? unwrap(m[1]) : "";
}

function wpDate(s: string): string {
  // "2026-01-31 09:30:00" → "2026-01-31T09:30"
  const m = /^(\d{4}-\d{2}-\d{2})[ T](\d{2}:\d{2})/.exec(s.trim());
  return m ? `${m[1]}T${m[2]}` : "";
}

export function parseWxr(xml: string): WpItem[] {
  const items: WpItem[] = [];
  const re = /<item>([\s\S]*?)<\/item>/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(xml))) {
    const b = m[1];
    const cats: string[] = [];
    const tags: string[] = [];
    const cre = /<category\s+domain="(category|post_tag)"\s+nicename="([^"]*)"\s*>([\s\S]*?)<\/category>/g;
    let c: RegExpExecArray | null;
    while ((c = cre.exec(b))) (c[1] === "category" ? cats : tags).push(unwrap(c[3]));
    const meta: Record<string, string> = {};
    const mre = /<wp:postmeta>\s*<wp:meta_key>([\s\S]*?)<\/wp:meta_key>\s*<wp:meta_value>([\s\S]*?)<\/wp:meta_value>\s*<\/wp:postmeta>/g;
    let pm: RegExpExecArray | null;
    while ((pm = mre.exec(b))) meta[unwrap(pm[1])] = unwrap(pm[2]);
    const link = tag(b, "link");
    let p = "/";
    try {
      p = decodeURI(new URL(link).pathname);
    } catch {
      /* geçersiz link */
    }
    items.push({
      id: tag(b, "wp:post_id"),
      title: decodeEntities(tag(b, "title")),
      link,
      path: p,
      slug: decodeURIComponent(tag(b, "wp:post_name")),
      date: wpDate(tag(b, "wp:post_date")),
      modified: wpDate(tag(b, "wp:post_modified")) || undefined,
      status: tag(b, "wp:status"),
      type: tag(b, "wp:post_type"),
      author: tag(b, "dc:creator"),
      categories: cats,
      tags,
      excerpt: tag(b, "excerpt:encoded"),
      metaDescription: meta["_yoast_wpseo_metadesc"] || undefined,
      thumbnailId: meta["_thumbnail_id"] || undefined,
      attachmentUrl: tag(b, "wp:attachment_url") || undefined,
      html: tag(b, "content:encoded"),
    });
  }
  return items;
}

/** WordPress içeriğini temizler: blok yorumları, kısa kodlar, betikler, satır içi stiller */
export function cleanHtml(html: string): string {
  let s = html
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<(script|style|iframe|noscript|form)[\s\S]*?<\/\1>/gi, "")
    .replace(/<(ins|amp-ad)[\s\S]*?<\/\1>/gi, "") // eski reklam kodları
    .replace(/\[\/?[a-z_][\w-]*(?:\s[^\]]*)?\]/gi, "") // [shortcode]
    .replace(/\s(style|class|id|data-[\w-]+|width|height|srcset|sizes|loading|decoding|fetchpriority)="[^"]*"/gi, "")
    .replace(/<span>([\s\S]*?)<\/span>/gi, "$1")
    .replace(/<div>([\s\S]*?)<\/div>/gi, "$1")
    .replace(/<p>\s*(&nbsp;| )?\s*<\/p>/gi, "")
    .replace(/<b>/gi, "<strong>")
    .replace(/<\/b>/gi, "</strong>");
  // WordPress'te paragraflar çoğu zaman <p> olmadan, boş satırlarla ayrılır (wpautop)
  if (!/<p[\s>]/i.test(s)) {
    s = s
      .split(/\n\s*\n/)
      .map((para) => para.trim())
      .filter(Boolean)
      .map((para) => (/^<(h\d|ul|ol|table|blockquote|figure|img|pre)/i.test(para) ? para : `<p>${para.replace(/\n/g, "<br>")}</p>`))
      .join("\n\n");
  }
  return s.replace(/\n{3,}/g, "\n\n").trim();
}

export function stripTags(html: string): string {
  return decodeEntities(html.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
}

export function wordCount(html: string): number {
  const t = stripTags(html);
  return t ? t.split(" ").length : 0;
}

export function slugifyTr(s: string): string {
  const map: Record<string, string> = { ç: "c", ğ: "g", ı: "i", İ: "i", ö: "o", ş: "s", ü: "u", Ç: "c", Ğ: "g", Ö: "o", Ş: "s", Ü: "u" };
  return s
    .replace(/[çğıİöşüÇĞÖŞÜ]/g, (ch) => map[ch] ?? ch)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function yamlStr(s: string): string {
  return `"${s.replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\s+/g, " ").trim()}"`;
}

/** Bir yazıyı sitenin markdown biçimine çevirir. Gövde temizlenmiş HTML olarak kalır (marked HTML'i olduğu gibi geçirir). */
export function toMarkdown(it: WpItem, opts: { author: string; image?: string; category?: string; type?: string; html?: string }): string {
  const desc = it.metaDescription || stripTags(it.excerpt) || stripTags(it.html).slice(0, 155);
  const tags = [...new Set([...it.categories, ...it.tags].map((t) => t.toLocaleLowerCase("tr")))].slice(0, 8);
  const fm = [
    "---",
    `title: ${yamlStr(it.title)}`,
    `description: ${yamlStr(desc)}`,
    `date: ${it.date}`,
    it.modified && it.modified !== it.date ? `updated: ${it.modified}` : "",
    `author: ${yamlStr(opts.author)}`,
    opts.category ? `category: ${opts.category}` : "",
    opts.type ? `type: ${opts.type}` : "",
    `tags: [${tags.map(yamlStr).join(", ")}]`,
    opts.image ? `image: ${opts.image}` : "",
    `eski_adres: ${yamlStr(it.path)}`,
    "draft: true",
    "---",
  ].filter(Boolean);
  return `${fm.join("\n")}\n\n${opts.html ?? cleanHtml(it.html)}\n`;
}

export type Karar = "tasi" | "birlestir" | "sil" | "";
export type EnvanterSatiri = { eski: string; baslik: string; tarih: string; kategori: string; kelime: number; tiklama: string; gosterim: string; oneri: string; karar: Karar; hedef: string };

const CSV_HEAD = ["eski_adres", "baslik", "tarih", "kategori", "kelime", "tiklama_12ay", "gosterim_12ay", "oneri", "karar", "hedef"];

function csvCell(v: string | number): string {
  const s = String(v);
  return /[",;\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function toCsv(rows: EnvanterSatiri[]): string {
  return [CSV_HEAD.join(","), ...rows.map((r) => [r.eski, r.baslik, r.tarih, r.kategori, r.kelime, r.tiklama, r.gosterim, r.oneri, r.karar, r.hedef].map(csvCell).join(","))].join("\n") + "\n";
}

export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let q = false;
  const sep = text.split("\n", 1)[0].includes(";") && !text.split("\n", 1)[0].includes(",") ? ";" : ",";
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) {
      if (ch === '"' && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') q = false;
      else cell += ch;
    } else if (ch === '"') q = true;
    else if (ch === sep) {
      row.push(cell);
      cell = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(cell);
      if (row.some((c) => c !== "")) rows.push(row);
      row = [];
      cell = "";
    } else cell += ch;
  }
  row.push(cell);
  if (row.some((c) => c !== "")) rows.push(row);
  return rows;
}

export type Yonlendirmeler = { kalici: { kaynak: string; hedef: string }[]; kaldirildi: string[] };

const norm = (p: string) => {
  let x = p.trim();
  try {
    if (/^https?:/.test(x)) x = new URL(x).pathname;
  } catch {
    /* yol olarak kalsın */
  }
  if (!x.startsWith("/")) x = `/${x}`;
  return x.length > 1 ? x.replace(/\/+$/, "") : x;
};

/**
 * Karar listesinden yönlendirme kuralları üretir.
 * tasi: yeniAdres(eski) hedefine 301 (hedef boşsa) · birlestir: hedef sütununa 301 · sil: 410
 */
export function buildRedirects(rows: string[][], yeniAdres: (eski: string) => string | undefined): Yonlendirmeler {
  const [head, ...body] = rows;
  const ix = (k: string) => head.indexOf(k);
  const out: Yonlendirmeler = { kalici: [], kaldirildi: [] };
  for (const r of body) {
    const eski = norm(r[ix("eski_adres")] ?? "");
    const karar = (r[ix("karar")] ?? "").trim().toLocaleLowerCase("tr");
    const hedef = (r[ix("hedef")] ?? "").trim();
    if (!eski || eski === "/") continue;
    if (karar === "tasi" || karar === "taşı") {
      const h = hedef ? norm(hedef) : yeniAdres(eski);
      if (h && h !== eski) out.kalici.push({ kaynak: eski, hedef: h });
    } else if (karar === "birlestir" || karar === "birleştir") {
      if (hedef) out.kalici.push({ kaynak: eski, hedef: norm(hedef) });
    } else if (karar === "sil") out.kaldirildi.push(eski);
  }
  return out;
}

/**
 * Taşıma önerisi (yalnızca öneri; karar sütununu editör doldurur).
 * Trafik alan yazılar taşınır; trafiği olmayan kısa yazılar ve şablon bültenler silinir.
 */
export function oneriVer(r: { kelime: number; tiklama: number | null; baslik: string }): string {
  const sablon = /(günlük|haftalık)?\s*(piyasa|finans)?\s*bülten|piyasalarda bugün|açılış öncesi/i.test(r.baslik);
  if (r.tiklama != null && r.tiklama >= 20) return "tasi (trafik var)";
  if (sablon) return "sil (şablon bülten)";
  if (r.tiklama != null && r.tiklama > 0 && r.kelime >= 600) return "tasi (gözden geçir)";
  if (r.kelime < 400) return "sil (kısa içerik)";
  return "incele";
}

/** İçerikteki wp-content/uploads görsellerini yerel /uploads yoluna çevirir */
export function rewriteImages(html: string): { html: string; images: { url: string; local: string }[] } {
  const images: { url: string; local: string }[] = [];
  const out = html.replace(/(https?:)?\/\/[^"'\s)]*\/wp-content\/uploads\/([^"'\s)]+)/g, (m, _p, rest: string) => {
    const clean = rest.replace(/-\d+x\d+(?=\.\w+$)/, ""); // küçük boyut sürümleri yerine orijinal
    const local = `/uploads/${clean}`;
    const url = m.startsWith("//") ? `https:${m}` : m;
    images.push({ url: url.replace(rest, clean), local });
    return local;
  });
  return { html: out, images };
}
