import type { Metadata } from "next";
import { Container, PageHeader } from "@/components/ui";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Gizlilik Politikası",
  description: "Piyasa Info gizlilik politikası, çerez kullanımı ve kişisel verilerin korunması.",
  alternates: { canonical: "/gizlilik" },
};

export default function Page() {
  return (
    <>
      <PageHeader title="Gizlilik Politikası" crumbs={[{ label: "Gizlilik Politikası" }]} />
      <Container className="py-8">
        <div className="prose-content mx-auto max-w-3xl">
          <p>
            Bu politika, {SITE.name} web sitesini ziyaret ettiğinizde hangi verilerin işlendiğini açıklar. Kişisel verileriniz
            6698 sayılı Kişisel Verilerin Korunması Kanunu (KVKK) kapsamında işlenir.
          </p>
          <h2>Toplanan veriler</h2>
          <ul>
            <li><strong>İletişim formu:</strong> Adınız, e-posta adresiniz ve mesajınız, yalnızca talebinizi yanıtlamak için kullanılır.</li>
            <li><strong>Teknik veriler:</strong> Sunucu kayıtlarında IP adresi, tarayıcı türü ve ziyaret zamanı güvenlik amacıyla sınırlı süre saklanabilir.</li>
          </ul>
          <h2>Tarayıcı depolama alanı</h2>
          <p>
            Tema tercihiniz (açık/koyu) tarayıcınızın yerel depolama alanında saklanır. Bu bilgi sunucumuza gönderilmez.
            Siteye analiz veya reklam hizmeti eklenmesi halinde bu bölüm güncellenecek ve gerekli izinler alınacaktır.
          </p>
          <h2>Haklarınız</h2>
          <p>
            KVKK&apos;nın 11. maddesi kapsamındaki haklarınızı kullanmak için <a href={`mailto:${SITE.email}`}>{SITE.email}</a>{" "}
            adresine başvurabilirsiniz.
          </p>
        </div>
      </Container>
    </>
  );
}
