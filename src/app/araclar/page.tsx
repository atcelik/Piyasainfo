import type { Metadata } from "next";
import Link from "next/link";
import { Container, PageHeader } from "@/components/ui";
import { TOOLS } from "@/lib/site";

export const metadata: Metadata = {
  title: "Ücretsiz Hesaplama Araçları",
  description: "Kira artışı, kredi, kredi kartı asgari ödeme, mevduat getirisi hesaplama; döviz, altın ve kripto çeviriciler. Güncel resmi oranlarla.",
  alternates: { canonical: "/araclar" },
};

const QUESTIONS: Record<string, string> = {
  "/araclar/kira-artis-hesaplama": "Kiram ne kadar artacak?",
  "/araclar/kredi-hesaplama": "Kredim ne kadar tutar?",
  "/araclar/kredi-karti-hesaplama": "Kart borcumda ne öderim?",
  "/araclar/maas-hesaplama": "Elime ne geçer?",
  "/araclar/kidem-tazminati-hesaplama": "Tazminatım ne kadar?",
  "/araclar/emekli-zammi-hesaplama": "Aylığım ne kadar olacak?",
  "/araclar/gelir-vergisi-hesaplama": "Ne kadar vergi öderim?",
  "/araclar/kdv-hesaplama": "KDV'si ne kadar?",
  "/araclar/enflasyon-hesaplama": "Param bugün ne eder?",
  "/araclar/yuzde-hesaplama": "Yüzde kaç eder?",
  "/araclar/mevduat-hesaplama": "Param mevduatta ne kazanır?",
  "/araclar/doviz-cevirici": "Dövizim kaç TL eder?",
  "/araclar/altin-cevirici": "Altınım ne kadar eder?",
  "/araclar/kripto-cevirici": "Kriptom kaç TL?",
  "/araclar/capraz-kur": "Euro kaç dolar?",
};

export default function AraclarPage() {
  return (
    <>
      <PageHeader title="Hesaplama araçları" description="Güncel resmi oranlarla çalışan ücretsiz araçlar. Sonuçlar bilgilendirme amaçlıdır." crumbs={[{ label: "Araçlar" }]} />
      <Container className="grid gap-4 py-8 sm:grid-cols-2 lg:grid-cols-4">
        {TOOLS.map((t) => (
          <Link key={t.href} href={t.href} className="group rounded-2xl bg-surface p-5 transition hover:shadow-md">
            <span className="block text-xs font-extrabold text-accent">{QUESTIONS[t.href]}</span>
            <span className="mt-2 block text-lg font-extrabold group-hover:underline">{t.label}</span>
            <span className="mt-1 block text-sm text-muted">{t.description}</span>
          </Link>
        ))}
      </Container>
    </>
  );
}
