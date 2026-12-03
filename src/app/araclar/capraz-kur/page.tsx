import type { Metadata } from "next";
import { ToolShell } from "@/components/tools/ToolShell";
import { CrossRates } from "@/components/tools/CrossRates";
import { getFxUnits } from "@/lib/market/units";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Çapraz Kur Tablosu",
  description: "Dolar, euro, sterlin, TL ve diğer para birimlerinin birbirine göre güncel çapraz kurları.",
  alternates: { canonical: "/araclar/capraz-kur" },
};

export default async function Page() {
  const units = await getFxUnits();
  return (
    <ToolShell
      title="Çapraz Kur"
      description="Seçtiğiniz para birimlerinin birbirine göre değerlerini tek tabloda görün."
      faqs={[
        { q: "Çapraz kur nedir?", a: "İki yabancı para biriminin birbirine göre değerinin, ortak bir üçüncü para birimi (burada Türk lirası) üzerinden hesaplanmasıdır. Örneğin EUR/USD = EUR/TRY ÷ USD/TRY." },
      ]}
    >
      <CrossRates units={units} defaultSelected={["TRY", "USD", "EUR", "GBP", "CHF", "JPY"]} />
    </ToolShell>
  );
}
