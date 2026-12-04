// Kullanım:
//   node --experimental-strip-types scripts/wp/aktar.ts <wordpress.xml> tasima/envanter.csv [--yazar "Ad Soyad"] [--indir]
//
// - karar = tasi olan yazıları content/<koleksiyon>/<slug>.md olarak yazar (draft: true; editör kontrolünden sonra silinir)
// - content/yonlendirmeler.json dosyasını üretir (taşı/birleştir → 301, sil → 410)
// - Görselleri /uploads altına yönlendirir; --indir verilirse public/uploads içine indirir, verilmezse listesini tasima/gorseller.txt'ye yazar
// Var olan bir .md dosyasının üzerine yazmaz (elle düzenlenmiş içerik korunur).

import fs from "node:fs";
import path from "node:path";
import { buildRedirects, cleanHtml, parseCsv, parseWxr, rewriteImages, slugifyTr, toMarkdown, type WpItem } from "./lib.ts";

const args = process.argv.slice(2);
const flag = (n: string) => {
  const i = args.indexOf(n);
  return i >= 0 ? args[i + 1] : undefined;
};
const [wxrPath, csvPath] = args.filter((a, i) => !a.startsWith("--") && !(i > 0 && args[i - 1] === "--yazar"));
if (!wxrPath || !csvPath) {
  console.error('Kullanım: aktar.ts <wordpress.xml> tasima/envanter.csv [--yazar "Ad Soyad"] [--indir]');
  process.exit(1);
}
const yazar = flag("--yazar") ?? "Piyasa Info Editör";
const indir = args.includes("--indir");

type Esleme = { koleksiyon: string; kategori?: string };
const map = JSON.parse(fs.readFileSync(path.join(import.meta.dirname, "kategori-esleme.json"), "utf8")) as { varsayilan: Esleme; eslemeler: Record<string, Esleme> };
const BASE: Record<string, string> = { haberler: "/haberler", bultenler: "/bulten", analizler: "/analiz", blog: "/blog" };

const all = parseWxr(fs.readFileSync(wxrPath, "utf8"));
const attachments = new Map(all.filter((i) => i.type === "attachment").map((i) => [i.id, i.attachmentUrl]));
const posts = new Map(all.filter((i) => i.type === "post").map((i) => [i.path.replace(/\/+$/, "") || "/", i]));

const rows = parseCsv(fs.readFileSync(csvPath, "utf8").replace(/^﻿/, ""));
const head = rows[0];
const iEski = head.indexOf("eski_adres");
const iKarar = head.indexOf("karar");

function esle(it: WpItem): Esleme {
  for (const c of it.categories) {
    const e = map.eslemeler[c.toLocaleLowerCase("tr")];
    if (e) return e;
  }
  return map.varsayilan;
}

const yeni = new Map<string, string>();
const gorseller = new Map<string, string>();
let yazilan = 0;
let atlanan = 0;

for (const r of rows.slice(1)) {
  const karar = (r[iKarar] ?? "").trim().toLocaleLowerCase("tr");
  if (karar !== "tasi" && karar !== "taşı") continue;
  const key = (r[iEski] ?? "").trim().replace(/\/+$/, "") || "/";
  const it = posts.get(key);
  if (!it) {
    console.warn(`Bulunamadı: ${key}`);
    continue;
  }
  const e = esle(it);
  const slug = slugifyTr(it.slug || it.title);
  const dir = path.join("content", e.koleksiyon);
  const file = path.join(dir, `${slug}.md`);
  yeni.set(key, `${BASE[e.koleksiyon]}/${slug}`);

  const { html, images } = rewriteImages(cleanHtml(it.html));
  for (const im of images) gorseller.set(im.url, im.local);
  let image: string | undefined;
  const thumb = it.thumbnailId ? attachments.get(it.thumbnailId) : undefined;
  if (thumb) {
    const t = rewriteImages(thumb);
    image = t.html;
    for (const im of t.images) gorseller.set(im.url, im.local);
  }

  if (fs.existsSync(file)) {
    atlanan++;
    continue;
  }
  fs.mkdirSync(dir, { recursive: true });
  const field = e.koleksiyon === "haberler" ? { category: e.kategori } : { type: e.kategori };
  fs.writeFileSync(file, toMarkdown(it, { author: yazar, image, html, ...field }));
  yazilan++;
}

const y = buildRedirects(rows, (eski) => yeni.get(eski));
const yPath = path.join("content", "yonlendirmeler.json");
const mevcut = fs.existsSync(yPath) ? JSON.parse(fs.readFileSync(yPath, "utf8")) : {};
fs.writeFileSync(yPath, JSON.stringify({ _aciklama: mevcut._aciklama, kalici: y.kalici, kaldirildi: y.kaldirildi }, null, 2) + "\n");

fs.mkdirSync("tasima", { recursive: true });
const list = [...gorseller].map(([url, local]) => `${url}\t${local}`).join("\n");
fs.writeFileSync(path.join("tasima", "gorseller.txt"), list + "\n");

console.log(`Yazılan: ${yazilan}, var olduğu için atlanan: ${atlanan}`);
console.log(`Yönlendirme: ${y.kalici.length} kalıcı (301), ${y.kaldirildi.length} kaldırıldı (410) → ${yPath}`);
console.log(`Görsel: ${gorseller.size} → tasima/gorseller.txt`);

if (indir) {
  let ok = 0;
  let hata = 0;
  for (const [url, local] of gorseller) {
    const dest = path.join("public", local);
    if (fs.existsSync(dest)) continue;
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(String(res.status));
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.writeFileSync(dest, Buffer.from(await res.arrayBuffer()));
      ok++;
    } catch (err) {
      hata++;
      console.warn(`İndirilemedi: ${url} (${(err as Error).message})`);
    }
  }
  console.log(`İndirilen görsel: ${ok}, hata: ${hata}`);
}
