import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { buildRedirects, cleanHtml, parseCsv, parseWxr, rewriteImages, slugifyTr, toCsv, toMarkdown } from "../scripts/wp/lib.ts";
import { parseFrontmatter } from "../src/lib/content/frontmatter.ts";

const xml = fs.readFileSync(new URL("./fixtures/wordpress-ornek.xml", import.meta.url), "utf8");
const items = parseWxr(xml);

test("WXR: yazılar, meta ve kategoriler okunur", () => {
  assert.equal(items.length, 4);
  const a = items[0];
  assert.equal(a.title, "Altın fiyatları & dolar: haftanın özeti");
  assert.equal(a.path, "/altin-fiyatlari-dolar-haftanin-ozeti/");
  assert.equal(a.date, "2026-03-12T09:30");
  assert.deepEqual(a.categories, ["Piyasalar"]);
  assert.deepEqual(a.tags, ["Altın"]);
  assert.equal(a.metaDescription, "Gram altın ve onsun haftalık seyri.");
  assert.equal(a.thumbnailId, "900");
  assert.equal(items[3].attachmentUrl, "https://piyasainfo.com/wp-content/uploads/2026/03/altin.jpg");
});

test("HTML temizliği: betik, kısa kod, yorum, stil ve boş paragraf gider", () => {
  const h = cleanHtml(items[0].html);
  assert.ok(!/script|\[ads|wp:paragraph|style=|class=|&nbsp;/.test(h), h);
  assert.ok(h.includes("<p>Gram altın bu hafta <strong>yükseldi</strong>.</p>"));
  assert.ok(h.includes("<p>Ons dalgalı seyretti.</p>"));
  // <p> içermeyen eski yazılarda paragraflar oluşturulur
  assert.equal(cleanHtml(items[1].html), "<p>Kısa bülten metni.</p>\n\n<p>İkinci paragraf.</p>");
});

test("görseller yerel yola çevrilir, küçük boyut yerine orijinal alınır", () => {
  const r = rewriteImages(cleanHtml(items[0].html));
  assert.ok(r.html.includes('src="/uploads/2026/03/altin.jpg"'));
  assert.deepEqual(r.images, [{ url: "https://piyasainfo.com/wp-content/uploads/2026/03/altin.jpg", local: "/uploads/2026/03/altin.jpg" }]);
});

test("markdown çıktısı sitenin ön bilgi çözümleyicisiyle okunur", () => {
  const md = toMarkdown(items[0], { author: "Piyasa Info Editör", category: "piyasalar", image: "/uploads/2026/03/altin.jpg" });
  const { data } = parseFrontmatter(md);
  assert.equal(data.title, "Altın fiyatları & dolar: haftanın özeti");
  assert.equal(data.description, "Gram altın ve onsun haftalık seyri.");
  assert.equal(data.category, "piyasalar");
  assert.equal(data.draft, true);
  assert.equal(data.updated, "2026-03-13T10:00");
  assert.deepEqual(data.tags, ["piyasalar", "altın"]);
});

test("slug Türkçe karakterleri dönüştürür", () => {
  assert.equal(slugifyTr("Gümüş ve Çeyrek Altın İçin Öneriler"), "gumus-ve-ceyrek-altin-icin-oneriler");
});

test("karar listesinden 301 ve 410 kuralları", () => {
  const csv = toCsv([
    { eski: "/altin-fiyatlari-dolar-haftanin-ozeti/", baslik: "A, b", tarih: "", kategori: "", kelime: 900, tiklama: "50", gosterim: "", oneri: "", karar: "tasi", hedef: "" },
    { eski: "/gunluk-finans-bulteni-12-mart/", baslik: "B", tarih: "", kategori: "", kelime: 50, tiklama: "0", gosterim: "", oneri: "", karar: "sil", hedef: "" },
    { eski: "/eski-kredi-yazisi/", baslik: "C", tarih: "", kategori: "", kelime: 300, tiklama: "3", gosterim: "", oneri: "", karar: "birlestir", hedef: "https://piyasainfo.com/blog/kredi-faizi-nasil-hesaplanir" },
    { eski: "/bos/", baslik: "D", tarih: "", kategori: "", kelime: 1, tiklama: "", gosterim: "", oneri: "", karar: "", hedef: "" },
  ]);
  const rows = parseCsv(csv);
  assert.equal(rows[1][1], "A, b");
  const y = buildRedirects(rows, (e) => (e === "/altin-fiyatlari-dolar-haftanin-ozeti" ? "/haberler/altin-fiyatlari-dolar-haftanin-ozeti" : undefined));
  assert.deepEqual(y.kalici, [
    { kaynak: "/altin-fiyatlari-dolar-haftanin-ozeti", hedef: "/haberler/altin-fiyatlari-dolar-haftanin-ozeti" },
    { kaynak: "/eski-kredi-yazisi", hedef: "/blog/kredi-faizi-nasil-hesaplanir" },
  ]);
  assert.deepEqual(y.kaldirildi, ["/gunluk-finans-bulteni-12-mart"]);
});
