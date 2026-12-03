import { test } from "node:test";
import assert from "node:assert/strict";
import { formatCompact, formatNumber, formatPercent, formatSigned, parseTrNumber, slugify } from "../src/lib/format.ts";
import { parseFrontmatter, readingTime } from "../src/lib/content/frontmatter.ts";

test("Türkçe sayı biçimi", () => {
  assert.equal(formatNumber(1234.5, 2), "1.234,50");
  assert.equal(formatNumber(null), "—");
  assert.equal(formatNumber(47.7871), "47,7871");
  assert.equal(formatPercent(1.234), "+%1,23");
  assert.equal(formatPercent(-0.5), "-%0,50");
  assert.equal(formatSigned(-2.5, 1), "-2,5");
  assert.equal(formatCompact(1_500_000_000), "1,50 Mr");
});

test("Türkçe sayı girişi", () => {
  assert.equal(parseTrNumber("1.234,56"), 1234.56);
  assert.equal(parseTrNumber("100.000"), 100000);
  assert.equal(parseTrNumber("3,5"), 3.5);
  assert.equal(parseTrNumber("3.5"), 3.5);
  assert.ok(Number.isNaN(parseTrNumber("")));
});

test("slug", () => {
  assert.equal(slugify("Gram Altın Nasıl Hesaplanır?"), "gram-altin-nasil-hesaplanir");
  assert.equal(slugify("İŞ Bankası Çeyrek Öğün"), "is-bankasi-ceyrek-ogun");
});

test("frontmatter", () => {
  const src = `---\ntitle: "Başlık: alt başlık"\ndate: 2026-12-01T08:00\nsample: true\ntags: [altın, "rehber, temel"]\nlist:\n  - a\n  - b\n---\n\n# Gövde\nmetin`;
  const { data, body } = parseFrontmatter(src);
  assert.equal(data.title, "Başlık: alt başlık");
  assert.equal(data.date, "2026-12-01T08:00");
  assert.equal(data.sample, true);
  assert.deepEqual(data.tags, ["altın", "rehber, temel"]);
  assert.deepEqual(data.list, ["a", "b"]);
  assert.ok(body.startsWith("\n# Gövde") || body.startsWith("# Gövde"));
  assert.equal(readingTime("kelime ".repeat(400)), 2);
});
