import type { Metadata } from "next";
import { ToolShell } from "@/components/tools/ToolShell";
import { YuzdeCalculator } from "@/components/tools/YuzdeCalculator";

export const metadata: Metadata = {
  title: "Yüzde Hesaplama: Yüzde Kaç, Artış, İndirim",
  description: "Bir sayının yüzdesi, bir sayının diğerinin yüzde kaçı olduğu, yüzde değişim, yüzde artırma ve indirim hesaplama.",
  alternates: { canonical: "/araclar/yuzde-hesaplama" },
};

export default function Page() {
  return (
    <ToolShell
      title="Yüzde Hesaplama"
      description="En sık sorulan beş yüzde sorusu tek sayfada. Sayıları değiştirdikçe sonuç hemen güncellenir."
      faqs={[
        { q: "Yüzde değişim nasıl hesaplanır?", a: "Yeni değerden eski değer çıkarılır, sonuç eski değere bölünüp 100 ile çarpılır. 40'tan 52'ye çıkan bir fiyatın artışı (52 − 40) ÷ 40 × 100 = %30'dur." },
        { q: "%20 artıp sonra %20 düşen fiyat eski haline döner mi?", a: "Hayır. 100 TL %20 artınca 120 TL olur; 120 TL'nin %20'si 24 TL olduğu için indirimden sonra fiyat 96 TL'ye iner." },
        { q: "Yüzde ile yüzde puan farkı nedir?", a: "Faiz %40'tan %45'e çıktığında artış 5 yüzde puandır; oransal artış ise %12,5'tir. Haberlerde 'puan' ifadesi bu farkı belirtmek için kullanılır." },
      ]}
      about={
        <>
          <p>Ayrıntılı anlatım ve örnekler: <a href="/blog/yuzde-hesaplama-nasil-yapilir">Yüzde hesaplama nasıl yapılır?</a></p>
          <h2>Formüller</h2>
          <ul>
            <li>A sayısının %B&apos;si = A × B ÷ 100</li>
            <li>A, B&apos;nin yüzde kaçı = A ÷ B × 100</li>
            <li>Yüzde değişim = (yeni − eski) ÷ eski × 100</li>
            <li>%B artış = A × (1 + B ÷ 100), %B indirim = A × (1 − B ÷ 100)</li>
          </ul>
        </>
      }
    >
      <YuzdeCalculator />
    </ToolShell>
  );
}
