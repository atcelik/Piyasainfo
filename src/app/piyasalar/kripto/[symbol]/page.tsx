import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CRYPTO_MAJORS, cryptoInstrument } from "@/lib/market/instruments";
import { getChart, getCrypto, getInstrumentQuotes } from "@/lib/market/service";
import type { Quote } from "@/lib/market/types";
import { formatCompact, formatNumber } from "@/lib/format";
import { AssetDetail } from "@/components/AssetDetail";
import { Card } from "@/components/ui";

export const revalidate = 120;

type Props = { params: Promise<{ symbol: string }> };

export function generateStaticParams() {
  return CRYPTO_MAJORS.map((c) => ({ symbol: c.id }));
}

function clean(symbol: string) {
  const s = decodeURIComponent(symbol).toUpperCase();
  return /^[A-Z0-9]{1,12}$/.test(s) ? s : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = clean((await params).symbol);
  if (!s) return { title: "Bulunamadı" };
  const asset = (await getCrypto(50)).find((a) => a.symbol === s);
  const name = asset?.name ?? cryptoInstrument(s).name;
  return {
    title: `${name} (${s}) Fiyatı, Grafiği ve Piyasa Değeri`,
    description: `${name} (${s}) güncel fiyatı ${formatNumber(asset?.priceUsd)} dolar. 24 saatlik değişim, grafik ve piyasa değeri.`,
    alternates: { canonical: `/piyasalar/kripto/${s}` },
  };
}

export default async function Page({ params }: Props) {
  const s = clean((await params).symbol);
  if (!s) notFound();

  const assets = await getCrypto(50);
  const asset = assets.find((a) => a.symbol === s);
  const major = CRYPTO_MAJORS.find((c) => c.id === s);
  if (!asset && !major) notFound();

  const inst = cryptoInstrument(s, asset?.name);
  const [chart, majorQuotes] = await Promise.all([getChart(inst, "1d"), getInstrumentQuotes(CRYPTO_MAJORS)]);
  const live = majorQuotes.find((q) => q.id === s);

  const quote: Quote =
    live ??
    ({
      id: s,
      name: asset?.name ?? s,
      label: `${s}/USD`,
      price: asset?.priceUsd ?? null,
      change: null,
      changePct: asset?.changePct24h ?? null,
      updatedAt: Date.now(),
      source: "CoinGecko",
      decimals: undefined,
    } satisfies Quote);

  const related = majorQuotes.filter((q) => q.id !== s);

  return (
    <AssetDetail
      title={`${asset?.name ?? inst.name} (${s})`}
      subtitle={`${s}/USD · 24 saatlik değişim`}
      crumbs={[{ label: "Kripto", href: "/piyasalar/kripto" }, { label: s }]}
      chartId={s}
      chartType="crypto"
      quote={quote}
      chart={chart}
      related={related}
      unit="USD"
      extraStats={[
        { label: "Fiyat (TL)", value: `${formatNumber(asset?.priceTry)} ₺` },
        { label: "Piyasa Değeri", value: asset?.marketCapUsd ? `$${formatCompact(asset.marketCapUsd)}` : "—" },
        { label: "Sıralama", value: asset?.rank ? `#${asset.rank}` : "—" },
      ]}
    >
      <Card className="p-5 text-sm leading-relaxed text-muted">
        <h2 className="mb-2 text-base font-bold text-fg">Risk uyarısı</h2>
        <p>
          Kripto varlıklar yüksek oynaklık gösterir ve değerlerinin tamamını kaybedebilir. Türkiye&apos;de kripto varlık
          hizmet sağlayıcıları Sermaye Piyasası Kurulu (SPK) düzenlemelerine tabidir. Bu sayfadaki veriler bilgilendirme
          amaçlıdır, yatırım tavsiyesi değildir.
        </p>
      </Card>
    </AssetDetail>
  );
}
