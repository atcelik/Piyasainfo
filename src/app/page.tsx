import Link from "next/link";
import { BIST_STOCKS, HERO_IDS } from "@/lib/market/instruments";
import { getCrypto, getInstrumentQuotes, getQuotes } from "@/lib/market/service";
import { getLatest, getPosts } from "@/lib/content";
import { COUNTRIES, getCalendar, todayIstanbul } from "@/lib/calendar";
import { formatDate, formatNumber } from "@/lib/format";
import { Card, ChangeBadge, Container, SectionHeader } from "@/components/ui";
import { QuoteCards, QuoteTable } from "@/components/QuoteTable";
import { PostCard, PostListItem } from "@/components/content";
import { EconomicCalendar } from "@/components/EconomicCalendar";
import { InvestorProfile } from "@/components/InvestorProfile";

export const revalidate = 60;

const FEATURES = [
  { href: "/analiz?tur=bilanco", title: "Bilanço Analizleri", desc: "Şirket finansallarını dönemsel karşılaştırmalarla inceleyin." },
  { href: "/araclar", title: "Piyasa Info Lab", desc: "Kredi, mevduat, döviz ve altın hesaplama araçlarına ulaşın." },
  { href: "/blog", title: "Paranın İzinde", desc: "Finansal kavramları ve piyasa sinyallerini derinlemesine öğrenin." },
];

export default async function HomePage() {
  const fxIds = ["USDTRY", "EURTRY", "GBPTRY", "EURUSD", "XAUUSD", "BRENT"];
  const [hero, fx, stocks, crypto] = await Promise.all([
    getQuotes(HERO_IDS),
    getQuotes(fxIds),
    getInstrumentQuotes(BIST_STOCKS),
    getCrypto(50),
  ]);
  const movers = [...stocks].filter((s) => s.changePct != null).sort((a, b) => (b.changePct ?? 0) - (a.changePct ?? 0));
  const gainers = movers.slice(0, 5);
  const losers = movers.slice(-5).reverse();

  const news = getPosts("haberler").slice(0, 6);
  const bulletin = getPosts("bultenler")[0];
  const analyses = getPosts("analizler").slice(0, 3);
  const latest = getLatest(6, ["blog", "analizler"]);
  const today = todayIstanbul();
  const calendar = getCalendar().events.filter((e) => e.date >= today).slice(0, 6);

  return (
    <>
      <section className="border-b border-border bg-surface">
        <Container className="py-8">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Canlı Piyasa Verileri ve Finans Haberleri</h1>
              <p className="mt-1 text-muted">Döviz, altın, borsa ve kripto para piyasalarından güncel veriler, haberler ve analizler.</p>
            </div>
            <span className="text-xs text-muted">{formatDate(new Date(), { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</span>
          </div>
          <QuoteCards initial={hero} />
        </Container>
      </section>

      <Container className="grid gap-8 py-8 lg:grid-cols-[1fr_360px]">
        <div className="min-w-0 space-y-10">
          <section>
            <SectionHeader title="Öne Çıkanlar" />
            <div className="grid gap-3 sm:grid-cols-3">
              {FEATURES.map((f) => (
                <Link key={f.href} href={f.href} className="group rounded-xl border border-border bg-surface p-4 transition hover:border-accent/50">
                  <span className="block font-bold group-hover:text-accent">{f.title}</span>
                  <span className="mt-1 block text-sm text-muted">{f.desc}</span>
                </Link>
              ))}
            </div>
          </section>

          <section>
            <SectionHeader title="Son Haberler" href="/haberler" />
            <div className="grid gap-4 md:grid-cols-2">
              {news.slice(0, 2).map((p) => (
                <PostCard key={p.slug} post={p} />
              ))}
            </div>
            {news.length > 2 && (
              <Card className="mt-4 px-4">
                <ul>
                  {news.slice(2).map((p) => (
                    <PostListItem key={p.slug} post={p} />
                  ))}
                </ul>
              </Card>
            )}
          </section>

          {bulletin && (
            <section>
              <SectionHeader title="Günlük Finans Bülteni" href="/bulten" />
              <Link href={bulletin.url} className="group block rounded-xl border border-accent/30 bg-accent-soft p-5">
                <span className="text-xs font-semibold uppercase tracking-wide text-accent">
                  {formatDate(bulletin.date, { day: "numeric", month: "long", year: "numeric" })}
                </span>
                <span className="mt-1 block text-xl font-bold group-hover:underline">{bulletin.title}</span>
                <span className="mt-2 block text-sm text-muted">{bulletin.description}</span>
              </Link>
            </section>
          )}

          <section className="grid gap-6 md:grid-cols-2">
            <Card>
              <div className="px-4 pt-4">
                <SectionHeader title="En Çok Yükselenler" href="/piyasalar/borsa" />
              </div>
              <QuoteTable initial={gainers} columns={["name", "price", "changePct"]} showCode dense live={false} />
            </Card>
            <Card>
              <div className="px-4 pt-4">
                <SectionHeader title="En Çok Düşenler" href="/piyasalar/borsa" />
              </div>
              <QuoteTable initial={losers} columns={["name", "price", "changePct"]} showCode dense live={false} />
            </Card>
          </section>

          <section>
            <SectionHeader title="Analizler" href="/analiz" />
            <div className="grid gap-4 md:grid-cols-3">
              {analyses.map((p) => (
                <PostCard key={p.slug} post={p} compact />
              ))}
            </div>
          </section>

          <section>
            <SectionHeader title="Paranın İzinde" href="/blog" />
            <div className="grid gap-4 md:grid-cols-3">
              {latest.filter((p) => p.collection === "blog").slice(0, 3).map((p) => (
                <PostCard key={p.slug} post={p} compact />
              ))}
            </div>
          </section>
        </div>

        <aside className="space-y-6">
          <Card>
            <div className="px-4 pt-4">
              <SectionHeader title="Döviz ve Emtia" href="/piyasalar/doviz" />
            </div>
            <QuoteTable initial={fx} columns={["name", "price", "changePct"]} dense />
          </Card>

          <Card>
            <div className="px-4 pt-4">
              <SectionHeader title="Kripto" href="/piyasalar/kripto" />
            </div>
            <ul className="px-4 pb-2">
              {crypto.slice(0, 6).map((c) => (
                <li key={c.id} className="border-b border-border last:border-0">
                  <Link href={`/piyasalar/kripto/${c.symbol}`} className="flex items-center justify-between gap-2 py-2.5 text-sm hover:text-accent">
                    <span>
                      <span className="font-semibold">{c.symbol}</span>
                      <span className="ml-2 text-xs text-muted">{c.name}</span>
                    </span>
                    <span className="flex items-center gap-2">
                      <span className="num font-medium">${formatNumber(c.priceUsd)}</span>
                      <ChangeBadge value={c.changePct24h} />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </Card>

          <Card className="overflow-hidden">
            <div className="px-4 pt-4">
              <SectionHeader title="Ekonomik Takvim" href="/ekonomik-takvim" linkLabel="Takvimi aç" />
            </div>
            <EconomicCalendar events={calendar} countries={COUNTRIES} today={today} compact />
          </Card>

          <InvestorProfile />

          <Card className="p-4">
            <h2 className="mb-2 font-bold">Hızlı Araçlar</h2>
            <div className="grid grid-cols-2 gap-2 text-sm">
              {[
                ["/araclar/kredi-hesaplama", "Kredi Hesaplama"],
                ["/araclar/doviz-cevirici", "Döviz Çevirici"],
                ["/araclar/altin-cevirici", "Altın Çevirici"],
                ["/araclar/kripto-cevirici", "Kripto Çevirici"],
                ["/araclar/capraz-kur", "Çapraz Kur"],
                ["/araclar/mevduat-hesaplama", "Mevduat Getirisi"],
              ].map(([href, label]) => (
                <Link key={href} href={href} className="rounded-lg border border-border px-3 py-2 text-center font-medium text-muted hover:border-accent hover:text-fg">
                  {label}
                </Link>
              ))}
            </div>
          </Card>
        </aside>
      </Container>
    </>
  );
}
