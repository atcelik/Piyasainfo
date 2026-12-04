import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";
import { ALL_INSTRUMENTS } from "@/lib/market/instruments";
import { COLLECTIONS, getPosts, type CollectionKey } from "@/lib/content";
import { getAuthors } from "@/lib/authors";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const staticPaths = [
    ["", 1, "hourly"],
    ["/piyasalar", 0.9, "hourly"],
    ["/piyasalar/doviz", 0.9, "hourly"],
    ["/piyasalar/altin", 0.9, "hourly"],
    ["/piyasalar/kripto", 0.9, "hourly"],
    ["/haberler", 0.8, "hourly"],
    ["/bulten", 0.7, "daily"],
    ["/analiz", 0.7, "daily"],
    ["/blog", 0.7, "weekly"],
    ["/ekonomik-takvim", 0.7, "daily"],
    ["/araclar", 0.7, "monthly"],
    ["/araclar/kira-artis-hesaplama", 0.9, "weekly"],
    ["/araclar/kredi-karti-hesaplama", 0.8, "weekly"],
    ["/resmi-oranlar", 0.9, "weekly"],
    ["/yayin-ilkeleri", 0.3, "yearly"],
    ["/araclar/kredi-hesaplama", 0.7, "monthly"],
    ["/araclar/maas-hesaplama", 0.9, "monthly"],
    ["/araclar/kidem-tazminati-hesaplama", 0.8, "monthly"],
    ["/araclar/emekli-zammi-hesaplama", 0.9, "weekly"],
    ["/araclar/mevduat-hesaplama", 0.6, "monthly"],
    ["/araclar/gelir-vergisi-hesaplama", 0.8, "monthly"],
    ["/araclar/kdv-hesaplama", 0.8, "yearly"],
    ["/araclar/enflasyon-hesaplama", 0.8, "monthly"],
    ["/araclar/yuzde-hesaplama", 0.7, "yearly"],
    ["/araclar/doviz-cevirici", 0.7, "daily"],
    ["/araclar/altin-cevirici", 0.7, "daily"],
    ["/araclar/kripto-cevirici", 0.6, "daily"],
    ["/araclar/capraz-kur", 0.6, "daily"],
    ["/hakkimizda", 0.3, "yearly"],
    ["/iletisim", 0.3, "yearly"],
    ["/yasal-uyari", 0.2, "yearly"],
    ["/gizlilik", 0.2, "yearly"],
    ["/cerez-politikasi", 0.2, "yearly"],
  ] as const;

  const entries: MetadataRoute.Sitemap = staticPaths.map(([p, priority, changeFrequency]) => ({
    url: `${SITE.url}${p}`,
    lastModified: now,
    changeFrequency,
    priority,
  }));

  for (const i of ALL_INSTRUMENTS) {
    if (i.href) entries.push({ url: `${SITE.url}${i.href}`, lastModified: now, changeFrequency: "hourly", priority: 0.6 });
  }

  for (const key of Object.keys(COLLECTIONS) as CollectionKey[]) {
    for (const p of getPosts(key)) {
      entries.push({ url: `${SITE.url}${p.url}`, lastModified: new Date(p.updated ?? p.date), changeFrequency: "weekly", priority: 0.6 });
    }
  }
  for (const a of getAuthors()) {
    if (!a.draft) entries.push({ url: `${SITE.url}${a.url}`, lastModified: now, changeFrequency: "monthly", priority: 0.4 });
  }
  return entries;
}
