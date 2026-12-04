import type { Metadata } from "next";
import { Container, PageHeader } from "@/components/ui";
import Link from "next/link";
import { getAuthors } from "@/lib/authors";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Hakkımızda",
  description: "Piyasa Info'nun amacı, yayın ilkeleri ve veri kaynakları.",
  alternates: { canonical: "/hakkimizda" },
};

export default function Page() {
  const authors = getAuthors();
  return (
    <>
      <PageHeader title="Hakkımızda" crumbs={[{ label: "Hakkımızda" }]} />
      <Container className="py-8">
        <div className="prose-content mx-auto max-w-3xl">
          <p>
            {SITE.name}, Türkiye&apos;deki yatırımcılar için döviz, altın, borsa ve kripto para piyasalarından güncel verileri,
            haberleri ve analizleri tek bir yerde sunan bağımsız bir finans platformudur.
          </p>
          <h2>Amacımız</h2>
          <p>
            Finansal bilgiye erişimi kolaylaştırmak ve finansal okuryazarlığı artırmak. Ücretsiz hesaplama araçlarımız ve
            rehber içeriklerimizle, kullanıcılarımızın kendi kararlarını daha bilinçli verebilmesini hedefliyoruz.
          </p>
          <h2>Yayın ilkelerimiz</h2>
          <ul>
            <li>Haberleri doğrulanmış kaynaklara dayandırır, kaynakları belirtiriz.</li>
            <li>Analiz ve yorum içeriklerini haberlerden açıkça ayırırız.</li>
            <li>Hatalı bilgiyi fark ettiğimizde düzeltir ve güncelleme tarihini belirtiriz.</li>
            <li>İçeriklerimiz yatırım tavsiyesi niteliği taşımaz.</li>
          </ul>
          {authors.length > 0 && (
            <>
              <h2 id="ekibimiz">Ekibimiz</h2>
              <ul>
                {authors.map((a) => (
                  <li key={a.slug}>
                    <Link href={a.url}>{a.name}</Link>
                    {a.role ? `, ${a.role}` : ""}
                  </li>
                ))}
              </ul>
            </>
          )}
          <h2>Veri kaynakları</h2>
          <p>
            Piyasa verileri; Türkiye Cumhuriyet Merkez Bankası, Yahoo Finance, Binance ve CoinGecko gibi kaynaklardan otomatik
            olarak alınır. Veriler kaynağa bağlı olarak gecikmeli olabilir.
          </p>
        </div>
      </Container>
    </>
  );
}
