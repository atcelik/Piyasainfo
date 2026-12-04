import Link from "next/link";
import { getCrypto, getGoldBoard, getQuotes } from "@/lib/market/service";
import { getPosts, type Post } from "@/lib/content";
import { COUNTRIES, getCalendar, todayIstanbul } from "@/lib/calendar";
import { rateCards } from "@/lib/rates";
import { TOOLS } from "@/lib/site";
import { Container } from "@/components/ui";
import { EconomicCalendar } from "@/components/EconomicCalendar";
import { NewsletterForm } from "@/components/NewsletterForm";
import { AdSlot } from "@/components/Ads";
import { CAT_STYLE, CategoryBox, GuideCard, Hero, MarketBoard, NavyBand, SectionTitle, Thumb, type BoardRow } from "@/components/home";

export const revalidate = 60;

const QUICK = [
  ["/araclar/kira-artis-hesaplama", "Kira artışı"],
  ["/araclar/kredi-hesaplama", "Kredi taksiti"],
  ["/araclar/kredi-karti-hesaplama", "Kredi kartı asgari ödeme"],
  ["/araclar/mevduat-hesaplama", "Mevduat getirisi"],
  ["/araclar/doviz-cevirici", "Döviz çevirici"],
  ["/araclar/altin-cevirici", "Altın çevirici"],
];

const HIGHLIGHTS = [
  ["/araclar/kira-artis-hesaplama", "Bu ayın kira artış oranı ve hesaplama"],
  ["/araclar/kredi-karti-hesaplama", "Kredi kartı asgari ödeme oranları"],
  ["/piyasalar/altin", "Gram ve çeyrek altın bugün ne kadar?"],
  ["/araclar/mevduat-hesaplama", "Mevduat faizi net getiri hesabı"],
  ["/resmi-oranlar", "Tüm güncel resmi oranlar"],
  ["/ekonomik-takvim", "Bu haftanın ekonomik takvimi"],
];

function uniq(posts: Post[]): Post[] {
  const seen = new Set<string>();
  return posts.filter((p) => (seen.has(p.url) ? false : (seen.add(p.url), true)));
}

export default async function HomePage() {
  const fxIds = ["USDTRY", "EURTRY", "GBPTRY", "CHFTRY", "SARTRY"];
  const parityIds = ["EURUSD", "GBPUSD", "USDJPY", "DXY", "XAGUSD"];
  const [fx, parities, gold, crypto] = await Promise.all([getQuotes(fxIds), getQuotes(parityIds), getGoldBoard(), getCrypto(50)]);

  const news = getPosts("haberler");
  const analyses = getPosts("analizler");
  const guides = getPosts("blog");
  const all = uniq([...news, ...analyses, ...guides].sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || b.date.localeCompare(a.date)));
  const lead = all[0];
  const side = all.slice(1, 5);
  const used = new Set([lead, ...side].filter(Boolean).map((p) => p.url));
  const fresh = (list: Post[]) => list.filter((p) => !used.has(p.url));

  const boxes = [
    { name: "Ekonomi", href: "/haberler/kategori/ekonomi", color: CAT_STYLE.ekonomi.col, posts: fresh(news.filter((p) => p.category === "ekonomi" || p.category === "piyasalar")) },
    { name: "Borsa", href: "/haberler/kategori/borsa", color: CAT_STYLE.borsa.col, posts: fresh([...news.filter((p) => p.category === "borsa"), ...analyses, ...guides.filter((p) => p.tags.includes("borsa"))]) },
    { name: "Altın, döviz ve kripto", href: "/piyasalar/altin", color: CAT_STYLE.altin.col, posts: fresh([...news.filter((p) => p.category === "kripto"), ...guides.filter((p) => p.tags.some((t) => /altın|döviz|kripto/i.test(t)))]) },
  ].filter((b) => b.posts.length > 0);

  const fxRows: BoardRow[] = fx.map((q) => ({ name: q.name, value: q.price, change: q.changePct, decimals: 4, href: q.href }));
  const goldRows: BoardRow[] = [
    ...gold.items.filter((g) => ["gram", "ceyrek", "yarim", "cumhuriyet"].includes(g.id)).map((g) => ({ name: g.name.replace(" (24 ayar)", ""), value: g.price, change: g.changePct, decimals: 2 })),
    { name: "Ons ($)", value: gold.ons?.price ?? null, change: gold.ons?.changePct ?? null, decimals: 2 },
  ];
  const cryptoRows: BoardRow[] = crypto.slice(0, 5).map((c) => ({ name: c.name, value: c.priceUsd, change: c.changePct24h, prefix: "$", href: `/piyasalar/kripto/${c.symbol}` }));
  const parityRows: BoardRow[] = parities.map((q) => ({ name: q.label ?? q.name, value: q.price, change: q.changePct, decimals: q.decimals, href: q.href }));

  const cards = rateCards().slice(0, 4);
  const bilanco = analyses.filter((p) => p.type === "bilanco").slice(0, 4);
  const dosya = news.filter((p) => p.tags.includes("fon-krizi")).slice(0, 4);
  const cal = getCalendar();
  const today = todayIstanbul();
  const showCalendar = !(cal.sample && process.env.NODE_ENV === "production");
  const upcoming = cal.events.filter((e) => e.date >= today).slice(0, 6);
  const featuredGuide = guides[0];
  const moreGuides = guides.slice(1, 7);
  const cryptoNews = news.filter((p) => p.category === "kripto").slice(0, 4);

  return (
    <>
      <Container className="pt-6">
        {lead ? <Hero lead={lead} side={side} /> : null}

        <section aria-label="Hızlı hesapla" className="mt-5 flex flex-wrap items-center gap-2.5 rounded-2xl bg-surface px-5 py-4">
          <b className="mr-2 text-[15px]">Hızlı hesapla:</b>
          {QUICK.map(([href, label]) => (
            <Link key={href} href={href} className="rounded-full bg-surface-2 px-3.5 py-2.5 text-sm font-bold hover:bg-accent-soft hover:text-accent">
              {label}
            </Link>
          ))}
        </section>

        <div className="mt-5 flex flex-wrap items-start gap-5">
          <div className="grid min-w-0 flex-[999_1_620px] gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {boxes.map((b) => (
              <CategoryBox key={b.name} name={b.name} color={b.color} href={b.href} lead={b.posts[0]} items={b.posts.slice(1, 4)} />
            ))}
          </div>
          <aside className="min-w-0 flex-[1_1_320px] rounded-2xl bg-surface p-5">
            <h2 className="mb-1 text-xl font-extrabold">Öne çıkanlar</h2>
            <ol>
              {HIGHLIGHTS.map(([href, label], i) => (
                <li key={href} className="grid grid-cols-[38px_1fr] border-b border-border py-3 last:border-0">
                  <b className="text-2xl text-accent">{i + 1}</b>
                  <Link href={href} className="text-[15px] font-bold hover:underline">{label}</Link>
                </li>
              ))}
            </ol>
          </aside>
        </div>
      </Container>

      <NavyBand>
        <SectionTitle title="Piyasa ekranı" href="/piyasalar" linkLabel="Tüm piyasalar" light />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <MarketBoard title="Döviz" rows={fxRows} href="/piyasalar/doviz" />
          <MarketBoard title="Altın" rows={goldRows} href="/piyasalar/altin" />
          <MarketBoard title="Kripto" rows={cryptoRows} href="/piyasalar/kripto" />
          <MarketBoard title="Pariteler ve gümüş" rows={parityRows} href="/piyasalar/doviz" />
        </div>
        <p className="mt-3 text-xs text-navy-muted">Fiyatlar gecikmeli olabilir. Altın fiyatları işçilik hariç teorik değerdir.</p>
      </NavyBand>

      <Container>
        <AdSlot placement="anasayfa" />
      </Container>

      <Container className="pt-10">
        <section aria-label="Güncel resmi oranlar">
          <SectionTitle title="Güncel resmi oranlar" href="/resmi-oranlar" linkLabel="Tüm oranlar" />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {cards.map((c) => (
              <Link key={c.key} href={c.href} className="group block rounded-2xl border-t-4 border-accent bg-surface p-5">
                <span className="text-xs font-bold text-muted">{c.source.ad}</span>
                <span className="num my-1 block text-[40px] font-extrabold leading-tight tracking-[-1px]">{c.value}</span>
                <span className="block text-[15px] font-bold">{c.title}</span>
                <span className="mt-2.5 block text-sm font-bold text-accent group-hover:underline">Hesapla →</span>
              </Link>
            ))}
          </div>
        </section>

        {bilanco.length > 0 && (
          <section aria-label="Bilanço analizleri" className="mt-10">
            <SectionTitle title="Bilanço analizleri" href="/analiz?tur=bilanco" linkLabel="Tüm analizler" />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {bilanco.map((p) => (
                <Link key={p.url} href={p.url} className="group block rounded-2xl bg-surface p-5">
                  <span className="inline-block rounded-lg bg-navy px-2.5 py-1.5 text-sm font-extrabold text-navy-fg">{p.tags.find((t) => /^[A-ZÇĞİÖŞÜ]{4,6}$/.test(t)) ?? "BİLANÇO"}</span>
                  <span className="mt-3 block text-[17px] font-extrabold leading-snug group-hover:underline">{p.title}</span>
                  <span className="mt-1 block text-sm text-muted">{p.description}</span>
                </Link>
              ))}
            </div>
          </section>
        )}
      </Container>

      {dosya.length > 0 && (
        <section aria-label="Özel dosya" className="mt-10 bg-accent-soft">
          <Container className="flex flex-wrap items-start gap-7 py-8">
            <div className="flex-[1_1_320px]">
              <span className="text-xs font-extrabold text-accent">ÖZEL DOSYA</span>
              <h2 className="mt-1.5 text-[32px] font-extrabold leading-tight">Fon krizi: tasfiye, ödemeler ve yatırımcı hakları</h2>
              <Link href="/haberler?etiket=fon-krizi" className="mt-4 inline-block rounded-[10px] bg-accent px-4 py-3 text-sm font-extrabold text-accent-fg">Dosyayı aç</Link>
            </div>
            <ol className="flex-[999_1_560px]">
              {dosya.map((p) => (
                <li key={p.url} className="grid grid-cols-[90px_1fr] gap-3 border-b border-accent/20 py-3">
                  <b className="text-sm text-accent">{new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "short" }).format(new Date(p.date))}</b>
                  <Link href={p.url} className="font-bold hover:underline">{p.title}</Link>
                </li>
              ))}
            </ol>
          </Container>
        </section>
      )}

      <Container className="pt-10">
        <section aria-label="Hesaplama araçları">
          <SectionTitle title="Hesaplama araçları" href="/araclar" linkLabel="Tüm araçlar" />
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {TOOLS.map((t) => (
              <Link key={t.href} href={t.href} className="group block rounded-[14px] bg-surface p-4">
                <b className="block text-base group-hover:underline">{t.label}</b>
                <span className="text-[13px] text-muted">{t.description}</span>
              </Link>
            ))}
          </div>
        </section>

        <div className="mt-10 grid gap-5 lg:grid-cols-2">
          {showCalendar && upcoming.length > 0 && (
            <section aria-label="Ekonomik takvim" className="overflow-hidden rounded-2xl bg-surface">
              <div className="px-5 pt-5">
                <SectionTitle title="Bu haftanın takvimi" href="/ekonomik-takvim" linkLabel="Takvimi aç" />
              </div>
              <EconomicCalendar events={upcoming} countries={COUNTRIES} today={today} compact />
            </section>
          )}
          {cryptoNews.length > 0 && (
            <section aria-label="Kripto" className="rounded-2xl bg-surface p-5">
              <SectionTitle title="Kripto" href="/haberler/kategori/kripto" />
              {cryptoNews.map((p) => (
                <Link key={p.url} href={p.url} className="group grid grid-cols-[84px_1fr] items-center gap-3 border-t border-border py-2.5">
                  <Thumb post={p} className="h-14 rounded-lg" />
                  <b className="text-[15px] leading-snug group-hover:underline">{p.title}</b>
                </Link>
              ))}
            </section>
          )}
        </div>

        {featuredGuide && (
          <section aria-label="Rehberler" className="mt-10">
            <SectionTitle title="Rehberler" href="/blog" linkLabel="Tüm rehberler" />
            <div className="flex flex-wrap gap-5">
              <Link href={featuredGuide.url} className="group flex min-h-[300px] flex-[1_1_380px] flex-col justify-end rounded-2xl bg-navy p-7 text-navy-fg">
                <span className="text-xs font-extrabold text-[#FF8A94]">REHBER</span>
                <span className="mt-2 text-[28px] font-extrabold leading-tight group-hover:underline">{featuredGuide.title}</span>
                <span className="mt-2.5 text-[15px] text-navy-muted">{featuredGuide.description}</span>
              </Link>
              <div className="grid flex-[999_1_560px] gap-3 sm:grid-cols-2">
                {moreGuides.map((p) => (
                  <GuideCard key={p.url} post={p} />
                ))}
              </div>
            </div>
          </section>
        )}

        <section aria-label="Bülten" className="mt-10">
          <NewsletterForm />
        </section>
      </Container>
    </>
  );
}
