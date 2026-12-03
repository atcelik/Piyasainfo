import type { Metadata } from "next";
import { ToolShell } from "@/components/tools/ToolShell";
import { Converter } from "@/components/tools/Converter";
import { getGoldUnits } from "@/lib/market/units";
import { DataSourceNote } from "@/components/ui";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Altın Çevirici: Gram ve Çeyrek Altın Hesaplama",
  description: "Gram, çeyrek, yarım, tam ve cumhuriyet altını ile TL, dolar ve euro arasında güncel fiyatlarla dönüşüm yapın.",
  alternates: { canonical: "/araclar/altin-cevirici" },
};

export default async function Page() {
  const units = await getGoldUnits();
  return (
    <ToolShell
      title="Altın Çevirici"
      description="Gram, çeyrek, yarım, tam ve cumhuriyet altını ile TL, dolar ve euro arasında güncel fiyatlarla dönüşüm yapın."
      faqs={[
        { q: "Altın fiyatları nasıl hesaplanıyor?", a: "Ons altın fiyatı USD/TRY kuruyla çarpılıp 31,1035 grama bölünerek gram has altın fiyatı bulunur. Ziynet altınları 22 ayar saflık ve standart ağırlıklar üzerinden hesaplanır." },
        { q: "Kuyumcu fiyatı ile neden farklı?", a: "Hesaplanan değerler işçilik ve makas içermeyen teorik fiyatlardır. Kuyumcu fiyatlarına işçilik ve alış-satış makası eklenir." },
      ]}
    >
      <Converter units={units} defaultFrom="GRAM" defaultTo="TRY" defaultAmount="10" />
      <DataSourceNote source="Piyasa Info canlı veri" updatedAt={Date.now()} />
    </ToolShell>
  );
}
