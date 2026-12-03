import type { Metadata } from "next";
import { ToolShell } from "@/components/tools/ToolShell";
import { Converter } from "@/components/tools/Converter";
import { getFxUnits } from "@/lib/market/units";
import { DataSourceNote } from "@/components/ui";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Döviz Çevirici: Dolar, Euro, TL Hesaplama",
  description: "Canlı kurlarla Türk lirası, dolar, euro, sterlin ve diğer para birimleri arasında anında dönüşüm yapın.",
  alternates: { canonical: "/araclar/doviz-cevirici" },
};

export default async function Page() {
  const units = await getFxUnits();
  return (
    <ToolShell
      title="Döviz Çevirici"
      description="Canlı kurlarla Türk lirası, dolar, euro, sterlin ve diğer para birimleri arasında anında dönüşüm yapın."
      faqs={[
        { q: "Döviz çevirici hangi kurları kullanır?", a: "Başlıca para birimleri için serbest piyasa kurları, diğer para birimleri için TCMB döviz satış kurları kullanılır." },
        { q: "Bankadaki kur neden farklı?", a: "Bankalar serbest piyasa kuruna alış-satış makası ekler. Nakit işlemlerde efektif kur uygulanır ve makas daha geniş olabilir." },
      ]}
    >
      <Converter units={units} defaultFrom="USD" defaultTo="TRY" defaultAmount="100" />
      <DataSourceNote source="Piyasa Info canlı veri" updatedAt={Date.now()} />
    </ToolShell>
  );
}
