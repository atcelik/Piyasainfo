import { notFound } from "next/navigation";
import type { Metadata } from "next";
import type { Category, Instrument } from "@/lib/market/types";
import { ALL_INSTRUMENTS, getInstrument } from "@/lib/market/instruments";
import { getChart, getInstrumentQuotes, getQuote } from "@/lib/market/service";
import { formatNumber } from "@/lib/format";
import { AssetDetail } from "./AssetDetail";
import { Card } from "./ui";
import type { Crumb } from "./ui";

type Config = {
  categories: Category[];
  parent: Crumb;
  unitFor?: (i: Instrument) => string | undefined;
  describe?: (i: Instrument) => string;
};

export function findFor(id: string, categories: Category[]): Instrument | undefined {
  const inst = getInstrument(decodeURIComponent(id));
  return inst && categories.includes(inst.category) ? inst : undefined;
}

export function staticParamsFor(categories: Category[], key: string) {
  return ALL_INSTRUMENTS.filter((i) => categories.includes(i.category)).map((i) => ({ [key]: i.id }));
}

export async function detailMetadata(id: string, cfg: Config): Promise<Metadata> {
  const inst = findFor(id, cfg.categories);
  if (!inst) return { title: "Bulunamadı" };
  const q = await getQuote(inst.id);
  const name = inst.label ? `${inst.label} (${inst.name})` : `${inst.name}${inst.category === "bist-stock" ? ` (${inst.id})` : ""}`;
  return {
    title: `${name} Fiyatı ve Grafiği`,
    description: `${name} canlı fiyat ${formatNumber(q?.price, inst.decimals)}. Günlük değişim, grafik, en yüksek ve en düşük değerler Piyasa Info'da.`,
    alternates: { canonical: inst.href },
  };
}

export async function InstrumentDetailPage({ id, cfg }: { id: string; cfg: Config }) {
  const inst = findFor(id, cfg.categories);
  if (!inst) notFound();

  const peers = ALL_INSTRUMENTS.filter((i) => i.category === inst.category && i.id !== inst.id).slice(0, 8);
  const [quote, chart, related] = await Promise.all([getQuote(inst.id), getChart(inst, "1d"), getInstrumentQuotes(peers)]);

  const title = inst.category === "bist-stock" ? `${inst.id} · ${inst.name}` : inst.label ? `${inst.label}` : inst.name;
  const subtitle =
    cfg.describe?.(inst) ??
    (inst.category === "bist-stock" ? "Borsa İstanbul hisse senedi" : inst.label ? inst.name : undefined);

  return (
    <AssetDetail
      title={title}
      subtitle={subtitle}
      crumbs={[cfg.parent, { label: inst.label ?? inst.id }]}
      chartId={inst.id}
      quote={quote}
      chart={chart}
      related={related}
      unit={cfg.unitFor?.(inst) ?? inst.currency}
    >
      <Card className="p-5 text-sm leading-relaxed text-muted">
        <h2 className="mb-2 text-base font-bold text-fg">{title} hakkında</h2>
        <p>
          {title} için gösterilen fiyatlar gün içinde otomatik olarak güncellenir ve kaynağa bağlı olarak gecikmeli
          olabilir. Grafikte 1 gün ile 5 yıl arasındaki dönemleri seçerek fiyat geçmişini inceleyebilirsiniz. Bu sayfadaki
          bilgiler yatırım tavsiyesi değildir.
        </p>
      </Card>
    </AssetDetail>
  );
}
