import type { Metadata } from "next";
import { Container, PageHeader } from "@/components/ui";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Yasal Uyarı",
  description: "Piyasa Info içeriklerinin kullanım koşulları ve yatırım danışmanlığı uyarısı.",
  alternates: { canonical: "/yasal-uyari" },
};

export default function Page() {
  return (
    <>
      <PageHeader title="Yasal Uyarı" crumbs={[{ label: "Yasal Uyarı" }]} />
      <Container className="py-8">
        <div className="prose-content mx-auto max-w-3xl">
          <p>
            Burada yer alan yatırım bilgi, yorum ve tavsiyeleri yatırım danışmanlığı kapsamında değildir. Yatırım danışmanlığı
            hizmeti; aracı kurumlar, portföy yönetim şirketleri, mevduat kabul etmeyen bankalar ile müşteri arasında
            imzalanacak yatırım danışmanlığı sözleşmesi çerçevesinde sunulmaktadır.
          </p>
          <p>
            Burada yer alan yorum ve tavsiyeler, yorum ve tavsiyede bulunanların kişisel görüşlerine dayanmaktadır. Bu
            görüşler mali durumunuz ile risk ve getiri tercihlerinize uygun olmayabilir. Bu nedenle, sadece burada yer alan
            bilgilere dayanılarak yatırım kararı verilmesi beklentilerinize uygun sonuçlar doğurmayabilir.
          </p>
          <h2>Veri doğruluğu</h2>
          <p>
            {SITE.name} üzerinde yayımlanan fiyat ve veriler üçüncü taraf kaynaklardan alınmaktadır ve gecikmeli, eksik veya
            hatalı olabilir. Hesaplama araçlarının sonuçları bilgilendirme amaçlıdır; kesin tutarlar için ilgili kurumla
            iletişime geçiniz. {SITE.name}, bu bilgilerin kullanımından doğabilecek zararlardan sorumlu tutulamaz.
          </p>
          <h2>Fikri mülkiyet</h2>
          <p>Sitedeki özgün içerikler kaynak gösterilmeden kopyalanamaz ve çoğaltılamaz.</p>
        </div>
      </Container>
    </>
  );
}
