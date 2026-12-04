import Link from "next/link";
import type { ReactNode } from "react";
import { TOOLS } from "@/lib/site";
import { Card, Container, PageHeader } from "../ui";
import { AdSlot } from "../Ads";

export type Faq = { q: string; a: string };

export function ToolShell({ title, description, children, faqs = [], about, checked }: { title: string; description: string; children: ReactNode; faqs?: Faq[]; about?: ReactNode; checked?: string }) {
  const tools = TOOLS;
  return (
    <>
      <PageHeader title={title} description={description} crumbs={[{ label: "Araçlar", href: "/araclar" }, { label: title }]} />
      <Container className="grid gap-6 py-8 lg:grid-cols-[1fr_260px]">
        <div className="min-w-0 space-y-6">
          <Card className="p-5 sm:p-6">{children}</Card>
          {checked && (
            <p className="-mt-3 text-xs text-muted">
              Oranlar son kontrol: {checked}. Sonuçlar bilgilendirme amaçlıdır; bankanızın sözleşmesi, kira sözleşmesi veya resmi bordro bağlayıcıdır.
            </p>
          )}
          <AdSlot placement="arac" />
          {about && <Card className="prose-content p-5 text-[0.95rem] sm:p-6">{about}</Card>}
          {faqs.length > 0 && (
            <Card className="p-5 sm:p-6">
              <h2 className="mb-3 text-lg font-bold">Sık Sorulan Sorular</h2>
              <div className="divide-y divide-border">
                {faqs.map((f) => (
                  <details key={f.q} className="group py-3">
                    <summary className="cursor-pointer list-none font-medium marker:hidden">
                      <span className="flex items-center justify-between gap-3">
                        {f.q}
                        <span className="text-muted transition group-open:rotate-45" aria-hidden>+</span>
                      </span>
                    </summary>
                    <p className="mt-2 text-sm leading-relaxed text-muted">{f.a}</p>
                  </details>
                ))}
              </div>
              <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                  __html: JSON.stringify({
                    "@context": "https://schema.org",
                    "@type": "FAQPage",
                    mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
                  }),
                }}
              />
            </Card>
          )}
        </div>
        <aside>
          <Card className="p-4">
            <h2 className="mb-2 px-1 text-sm font-semibold">Diğer Araçlar</h2>
            <ul>
              {tools.map((t) => (
                <li key={t.href}>
                  <Link href={t.href} className="block rounded-lg px-2 py-2 text-sm text-muted hover:bg-surface-2 hover:text-fg">
                    {t.label}
                  </Link>
                </li>
              ))}
            </ul>
          </Card>
        </aside>
      </Container>
    </>
  );
}
