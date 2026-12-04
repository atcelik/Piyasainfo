import type { Metadata } from "next";
import { Container, PageHeader } from "@/components/ui";

export const metadata: Metadata = {
  title: "Yayın İlkeleri",
  description: "Piyasa Info'nun kaynak kullanımı, düzeltme politikası, yapay zekâ kullanımı ve reklam ilkeleri.",
  alternates: { canonical: "/yayin-ilkeleri" },
};

export default function Page() {
  return (
    <>
      <PageHeader title="Yayın ilkeleri" crumbs={[{ label: "Yayın ilkeleri" }]} />
      <Container className="py-8">
        <div className="prose-content mx-auto max-w-3xl">
          <h2>Kaynak</h2>
          <p>Rakam ve oranlar birincil kaynaktan (TÜİK, TCMB, BDDK, KAP, Resmî Gazete) alınır ve metnin içinde bağlantı olarak gösterilir. Başka bir yayın kuruluşunun haberinden yararlanıldığında kaynak açıkça belirtilir.</p>
          <h2>İmza ve sorumluluk</h2>
          <p>Her içerik, adı ve biyografisi sitede yer alan bir editörün imzasıyla yayımlanır. Yayım ve son güncelleme tarihleri yazının başında yer alır.</p>
          <h2>Düzeltme</h2>
          <p>Hatalı bir bilgi fark edildiğinde içerik düzeltilir ve yazının sonuna düzeltme notu eklenir. Düzeltme taleplerini iletişim sayfasından iletebilirsiniz.</p>
          <h2>Otomasyon ve yapay zekâ</h2>
          <p>Resmi verilerin sayfalara aktarılmasında otomasyon kullanılır. Yapay zekâ destekli taslaklar yayımlanmadan önce bir editör tarafından kontrol edilir. Başka yayınların içerikleri yeniden yazılarak yayımlanmaz.</p>
          <h2>Yatırım tavsiyesi</h2>
          <p>Piyasa Info içerikleri bilgilendirme amaçlıdır; al-sat tavsiyesi verilmez. Hesaplama araçlarının sonuçları bağlayıcı değildir.</p>
          <h2>Reklam</h2>
          <p>Reklamlar içerikten açıkça ayrılır. Sponsorlu içerik yayımlanırsa “Sponsorlu” olarak işaretlenir.</p>
        </div>
      </Container>
    </>
  );
}
