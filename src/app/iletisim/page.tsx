import type { Metadata } from "next";
import { Card, Container, PageHeader } from "@/components/ui";
import { ContactForm } from "@/components/ContactForm";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "İletişim",
  description: "Piyasa Info ile iletişime geçin: öneri, düzeltme talepleri ve iş birlikleri.",
  alternates: { canonical: "/iletisim" },
};

export default function Page() {
  return (
    <>
      <PageHeader title="İletişim" description="Öneri, düzeltme talebi veya iş birliği için bize yazın." crumbs={[{ label: "İletişim" }]} />
      <Container className="grid gap-6 py-8 lg:grid-cols-[1fr_320px]">
        <Card className="p-5 sm:p-6">
          <ContactForm />
        </Card>
        <Card className="h-fit p-5 text-sm">
          <h2 className="mb-2 font-bold">E-posta</h2>
          <a href={`mailto:${SITE.email}`} className="text-accent hover:underline">
            {SITE.email}
          </a>
          <p className="mt-4 text-muted">Mesajlarınızı genellikle iki iş günü içinde yanıtlıyoruz. Yatırım tavsiyesi talepleri yanıtlanmaz.</p>
        </Card>
      </Container>
    </>
  );
}
