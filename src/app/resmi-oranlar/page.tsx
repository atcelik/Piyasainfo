import type { Metadata } from "next";
import Link from "next/link";
import { Card, Container, PageHeader } from "@/components/ui";
import { RATES, ayAdi, rateCards } from "@/lib/rates";
import { formatDate, formatNumber } from "@/lib/format";

export const metadata: Metadata = {
  title: "Güncel Resmi Oranlar: Kira Artışı, Kart Faizi, Asgari Ödeme, Stopaj",
  description: "Kira artış üst sınırı, kredi kartı azami faiz ve asgari ödeme oranları, mevduat stopajı, KKDF/BSMV ve asgari ücret: kaynağı ve geçerlilik tarihiyle.",
  alternates: { canonical: "/resmi-oranlar" },
};

const pct = (n: number) => `%${formatNumber(n, n % 1 ? 2 : 0)}`;

export default function Page() {
  const cards = rateCards();
  const rows: { t: string; v: string; d: string; s: { ad: string; url: string }; href?: string }[] = [
    ...RATES.kira.aylar.filter((a) => a.oran != null).slice(0, 3).map((a) => ({ t: `Kira artış üst sınırı · ${ayAdi(a.ay)}`, v: pct(a.oran as number), d: ayAdi(a.ay), s: RATES.kira.kaynak, href: "/araclar/kira-artis-hesaplama" })),
    ...RATES.kartFaiz.kademeler.map((k, i) => ({ t: `Kart azami akdi faizi · ${i === 0 ? "30.000 TL altı borç" : k.borcEnFazla ? "30.000–180.000 TL borç" : "180.000 TL üzeri borç"}`, v: `${pct(k.akdi)} / ay`, d: formatDate(RATES.kartFaiz.gecerlilik), s: RATES.kartFaiz.kaynak, href: "/araclar/kredi-karti-hesaplama" })),
    ...RATES.kartAsgariOdeme.kademeler.map((k, i) => ({ t: `Kart asgari ödeme · ${i === 0 ? "100.000 TL'ye kadar limit" : k.limitEnFazla ? "100.000–200.000 TL limit" : "200.000 TL üzeri limit"}`, v: pct(k.oran), d: formatDate(RATES.kartAsgariOdeme.gecerlilik), s: RATES.kartAsgariOdeme.kaynak, href: "/araclar/kredi-karti-hesaplama" })),
    ...RATES.mevduatStopaji.kademeler.map((k) => ({ t: `TL mevduat stopajı · ${k.etiket}`, v: pct(k.oran), d: formatDate(RATES.mevduatStopaji.gecerlilik), s: RATES.mevduatStopaji.kaynak, href: "/araclar/mevduat-hesaplama" })),
    { t: "İhtiyaç ve taşıt kredisi KKDF / BSMV", v: `${pct(RATES.krediVergi.turler.ihtiyac.kkdf)} / ${pct(RATES.krediVergi.turler.ihtiyac.bsmv)}`, d: "—", s: RATES.krediVergi.kaynak, href: "/araclar/kredi-hesaplama" },
    { t: "Asgari ücret (net / brüt)", v: `${formatNumber(RATES.asgariUcret.net, 2)} / ${formatNumber(RATES.asgariUcret.brut, 2)} TL`, d: formatDate(RATES.asgariUcret.gecerlilik), s: RATES.asgariUcret.kaynak },
  ];
  return (
    <>
      <PageHeader
        title="Güncel resmi oranlar"
        description="Paranızı doğrudan etkileyen yasal oranlar, kaynağı ve geçerlilik tarihiyle. Yeni oran açıklandığında güncellenir."
        crumbs={[{ label: "Resmi oranlar" }]}
      />
      <Container className="space-y-8 py-8">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map((c) => (
            <Link key={c.key} href={c.href} className="block rounded-2xl border-t-4 border-accent bg-surface p-5 transition hover:shadow-md">
              <span className="text-xs font-bold text-muted">{c.source.ad}</span>
              <span className="num mt-1 block text-4xl font-extrabold tracking-tight">{c.value}</span>
              <span className="mt-1 block text-sm font-bold">{c.title}</span>
              {c.previous && <span className="mt-1 block text-xs text-muted">Önceki: {c.previous}</span>}
            </Link>
          ))}
        </div>
        <Card className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs text-muted">
                <th className="py-3 pl-5 pr-3 font-semibold">Oran</th>
                <th className="px-3 font-semibold">Değer</th>
                <th className="px-3 font-semibold">Geçerlilik</th>
                <th className="px-3 font-semibold">Kaynak</th>
                <th className="pl-3 pr-5" />
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.t} className="border-b border-border last:border-0">
                  <td className="py-3 pl-5 pr-3 font-semibold">{r.t}</td>
                  <td className="num whitespace-nowrap px-3 font-extrabold">{r.v}</td>
                  <td className="whitespace-nowrap px-3 text-muted">{r.d}</td>
                  <td className="px-3"><a href={r.s.url} className="text-muted underline-offset-2 hover:underline">{r.s.ad}</a></td>
                  <td className="whitespace-nowrap pl-3 pr-5 text-right">{r.href && <Link href={r.href} className="font-bold text-accent">Hesapla →</Link>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
        <p className="text-xs text-muted">Son kontrol: {formatDate(RATES.kontrol)}. Bir oran değiştiyse ve burada güncel değilse <Link href="/iletisim" className="underline">bize bildirin</Link>.</p>
      </Container>
    </>
  );
}
