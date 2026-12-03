import type { Metadata } from "next";
import { COUNTRIES, getCalendar, todayIstanbul } from "@/lib/calendar";
import { Card, Container, Notice, PageHeader } from "@/components/ui";
import { EconomicCalendar } from "@/components/EconomicCalendar";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Ekonomik Takvim",
  description: "Türkiye, ABD ve Avrupa'dan önemli makroekonomik veriler, merkez bankası kararları, beklenti ve açıklanan değerler.",
  alternates: { canonical: "/ekonomik-takvim" },
};

export default function Page() {
  const { events, sample } = getCalendar();
  return (
    <>
      <PageHeader
        title="Ekonomik Takvim"
        description="Günün ve haftanın önemli makroekonomik verileri. Saatler Türkiye saatine (TSİ) göredir."
        crumbs={[{ label: "Ekonomik Takvim" }]}
      />
      <Container className="space-y-4 py-8">
        {sample && (
          <Notice tone="warn">
            Takvimde şu anda örnek veriler yer alıyor. Gerçek veriler için <code>content/ekonomik-takvim.json</code> dosyasını
            güncelleyin.
          </Notice>
        )}
        <Card className="overflow-hidden">
          <EconomicCalendar events={events} countries={COUNTRIES} today={todayIstanbul()} />
        </Card>
      </Container>
    </>
  );
}
