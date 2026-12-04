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
            <li><strong>E-posta bülteni:</strong> Abone olursanız e-posta adresiniz yalnızca bülten göndermek için kullanılır; her bültendeki bağlantıyla aboneliğinizi sonlandırabilirsiniz.</li>
            <li><strong>Teknik veriler:</strong> Sunucu kayıtlarında IP adresi, tarayıcı türü ve ziyaret zamanı güvenlik amacıyla sınırlı süre saklanabilir.</li>
          </ul>
          <h2>Çerezler ve reklamlar</h2>
          <p>
            Tema ve çerez tercihiniz tarayıcınızın yerel depolama alanında saklanır ve sunucumuza gönderilmez. Sitede Google
            AdSense reklamları gösterilir. Google ve iş ortakları, bu siteye ve diğer sitelere yaptığınız ziyaretlere dayalı
            reklam sunmak için çerez kullanabilir. Kişiselleştirilmiş reklamlar yalnızca izin vermeniz halinde gösterilir;
            izin vermezseniz kişiselleştirilmemiş reklamlar gösterilir.
          </p>
          <p>
            Ayrıntılar ve tercihlerinizi değiştirme yolu için <a href="/cerez-politikasi">Çerez Politikası</a> sayfasına bakın.
            Google&apos;ın reklam verilerini nasıl kullandığını{" "}
            <a href="https://policies.google.com/technologies/partner-sites" rel="noopener">Google İş Ortağı Siteleri</a> sayfasından,
            kişiselleştirilmiş reklam ayarlarınızı <a href="https://adssettings.google.com" rel="noopener">Google Reklam Ayarları</a>{" "}
            sayfasından yönetebilirsiniz.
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
