import type { Metadata } from "next";
import { ToolShell } from "@/components/tools/ToolShell";
import { Converter } from "@/components/tools/Converter";
import { getCryptoUnits } from "@/lib/market/units";
import { DataSourceNote } from "@/components/ui";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Kripto Çevirici: Bitcoin TL Hesaplama",
  description: "Bitcoin, Ethereum ve diğer kripto paraların Türk lirası, dolar ve euro karşılığını hesaplayın.",
  alternates: { canonical: "/araclar/kripto-cevirici" },
};

export default async function Page() {
  const units = await getCryptoUnits();
  return (
    <ToolShell
      title="Kripto Çevirici"
      description="Bitcoin, Ethereum ve diğer kripto paraların Türk lirası, dolar ve euro karşılığını hesaplayın."
      faqs={[
        { q: "Kripto çevirici hangi fiyatları kullanır?", a: "Kripto paraların dolar fiyatları CoinGecko veya Binance verilerinden alınır ve USD/TRY kuruyla Türk lirasına çevrilir." },
        { q: "Borsadaki TL fiyatı neden farklı olabilir?", a: "Kripto para borsalarındaki TL pariteleri kendi arz-talep dengesine göre oluşur ve küresel fiyattan bir miktar sapabilir." },
      ]}
    >
      <Converter units={units} defaultFrom="BTC" defaultTo="TRY" defaultAmount="1" />
      <DataSourceNote source="Piyasa Info canlı veri" updatedAt={Date.now()} />
    </ToolShell>
  );
}
