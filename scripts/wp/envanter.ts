// Kullanım:
//   node --experimental-strip-types scripts/wp/envanter.ts <wordpress.xml> [search-console-sayfalar.csv]
// Çıktı: tasima/envanter.csv — her yazı için eski adres, kelime sayısı, Search Console tıklama/gösterim ve öneri.
// "karar" sütununu doldurun: tasi | birlestir | sil. birlestir için "hedef" sütununa yeni adresi yazın.

import fs from "node:fs";
import path from "node:path";
import { oneriVer, parseCsv, parseWxr, toCsv, wordCount, type EnvanterSatiri } from "./lib.ts";

const [, , wxrPath, gscPath] = process.argv;
if (!wxrPath) {
  console.error("Kullanım: envanter.ts <wordpress.xml> [search-console-sayfalar.csv]");
  process.exit(1);
}

const items = parseWxr(fs.readFileSync(wxrPath, "utf8")).filter((i) => i.type === "post" && i.status === "publish");

// Search Console > Performans > Sayfalar dışa aktarımı (Türkçe veya İngilizce başlıklar)
const gsc = new Map<string, { tik: number; gos: number }>();
if (gscPath) {
  const [head, ...rows] = parseCsv(fs.readFileSync(gscPath, "utf8").replace(/^﻿/, ""));
  const h = head.map((x) => x.toLocaleLowerCase("tr"));
  const iUrl = h.findIndex((x) => /sayfa|page|url/.test(x));
  const iTik = h.findIndex((x) => /tıklama|click/.test(x));
  const iGos = h.findIndex((x) => /gösterim|impression/.test(x));
  for (const r of rows) {
    try {
      const p = decodeURI(new URL(r[iUrl]).pathname).replace(/\/+$/, "") || "/";
      const num = (v: string) => Number(String(v ?? "0").replace(/\./g, "").replace(",", ".")) || 0;
      gsc.set(p, { tik: num(r[iTik]), gos: num(r[iGos]) });
    } catch {
      /* başlık dışı satır */
    }
  }
}

const rows: EnvanterSatiri[] = items
  .map((it) => {
    const key = it.path.replace(/\/+$/, "") || "/";
    const g = gsc.get(key);
    const kelime = wordCount(it.html);
    return {
      eski: it.path,
      baslik: it.title,
      tarih: it.date.slice(0, 10),
      kategori: it.categories.join(" / "),
      kelime,
      tiklama: g ? String(g.tik) : gscPath ? "0" : "",
      gosterim: g ? String(g.gos) : gscPath ? "0" : "",
      oneri: oneriVer({ kelime, tiklama: gscPath ? (g?.tik ?? 0) : null, baslik: it.title }),
      karar: "" as const,
      hedef: "",
    };
  })
  .sort((a, b) => Number(b.tiklama || 0) - Number(a.tiklama || 0) || b.kelime - a.kelime);

fs.mkdirSync("tasima", { recursive: true });
const out = path.join("tasima", "envanter.csv");
fs.writeFileSync(out, "﻿" + toCsv(rows));
const say = (k: string) => rows.filter((r) => r.oneri.startsWith(k)).length;
console.log(`${rows.length} yazı → ${out}`);
console.log(`Öneri: taşı ${say("tasi")}, sil ${say("sil")}, incele ${say("incele")}`);
