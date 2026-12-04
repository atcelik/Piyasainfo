import type { Metadata } from "next";
import { ConsentLink } from "@/components/ConsentBanner";
import { Container, PageHeader } from "@/components/ui";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Çerez Politikası",
  description: `${SITE.name} sitesinde kullanılan çerezler, amaçları ve tercihlerinizi nasıl değiştireceğiniz.`,
  alternates: { canonical: "/cerez-politikasi" },
};

export default function Page() {
  return (
    <>
      <PageHeader title="Çerez Politikası" crumbs={[{ label: "Çerez Politikası" }]} />
      <Container className="py-8">
        <div className="prose-content mx-auto max-w-3xl">
          <p>
            Çerezler, ziyaret ettiğiniz sitelerin tarayıcınıza kaydettiği küçük metin dosyalarıdır. {SITE.name} olarak
            çerezleri ve benzeri tarayıcı depolama yöntemlerini 6698 sayılı Kişisel Verilerin Korunması Kanunu&apos;na uygun
            biçimde, aşağıdaki amaçlarla kullanıyoruz.
          </p>
          <h2>Kullandığımız çerezler</h2>
          <table>
            <thead><tr><th>Tür</th><th>Amaç</th><th>Sağlayıcı</th><th>İzin</th></tr></thead>
            <tbody>
              <tr><td>Zorunlu</td><td>Tema (açık/koyu) ve çerez tercihinizin hatırlanması</td><td>{SITE.name}</td><td>Gerekmez</td></tr>
              <tr><td>İstatistik</td><td>Hangi sayfaların ne kadar okunduğunun anonim ölçümü</td><td>{SITE.name}</td><td>İzninizle</td></tr>
              <tr><td>Reklam</td><td>Reklam gösterimi, sıklık sınırı ve kötüye kullanımın önlenmesi</td><td>Google AdSense</td><td>Kişiselleştirilmemiş reklamlar için gerekmez</td></tr>
              <tr><td>Kişiselleştirilmiş reklam</td><td>İlgi alanlarınıza göre reklam gösterimi</td><td>Google ve iş ortakları</td><td>İzninizle</td></tr>
            </tbody>
          </table>
          <h2>Tercihlerinizi değiştirme</h2>
          <p>
            İlk ziyaretinizde çıkan bildirimden tercihinizi seçebilirsiniz. Tercihinizi istediğiniz zaman sayfanın en altındaki
            &quot;Çerez tercihleri&quot; bağlantısından ya da buradan değiştirebilirsiniz:{" "}
            <ConsentLink className="font-semibold text-accent hover:underline" />.
          </p>
          <p>
            Tarayıcınızın ayarlarından çerezleri silebilir veya engelleyebilirsiniz; bu durumda bazı tercihleriniz hatırlanmaz.
            Kişiselleştirilmiş Google reklamlarını <a href="https://adssettings.google.com" rel="noopener">Google Reklam Ayarları</a>{" "}
            sayfasından da kapatabilirsiniz.
          </p>
          <h2>İletişim</h2>
          <p>
            Sorularınız ve KVKK kapsamındaki başvurularınız için <a href={`mailto:${SITE.email}`}>{SITE.email}</a> adresine
            yazabilirsiniz. Kişisel verilerin işlenmesine ilişkin ayrıntılar <a href="/gizlilik">Gizlilik Politikası</a>{" "}
            sayfasındadır.
          </p>
          <p><em>Son güncelleme: 4 Aralık 2026</em></p>
        </div>
      </Container>
    </>
  );
}
