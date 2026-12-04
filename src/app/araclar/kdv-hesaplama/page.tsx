import type { Metadata } from "next";
import { ToolShell } from "@/components/tools/ToolShell";
import { KdvCalculator } from "@/components/tools/KdvCalculator";
import { RATES } from "@/lib/rates";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = {
  title: "KDV Hesaplama: KDV Dahil ve Hariç Tutar (%1, %10, %20)",
  description: "KDV hariç tutardan KDV dahil fiyatı, KDV dahil fiyattan KDV tutarını ve matrahı %1, %10, %20 oranlarıyla hesaplayın.",
  alternates: { canonical: "/araclar/kdv-hesaplama" },
};

export default function Page() {
  const k = RATES.kdv;
  return (
    <ToolShell
      title="KDV Hesaplama"
      description="KDV hariç veya dahil tutarı girin, oranı seçin; KDV tutarını ve diğer tutarı görün."
      checked={formatDate(RATES.kontrol)}
      faqs={[
        { q: "KDV dahil fiyattan KDV nasıl çıkarılır?", a: "KDV dahil tutar (1 + oran) ile bölünür. %20 KDV'de 1.200 TL ÷ 1,20 = 1.000 TL KDV hariç tutardır; aradaki 200 TL KDV'dir. Dahil tutarın yüzde 20'sini almak (240 TL) yanlış sonuç verir." },
        { q: "Hangi üründe hangi KDV oranı uygulanır?", a: "Oranlar KDV Kanunu'na ekli listelerle belirlenir: I sayılı listedeki mallar %1, II sayılı listedekiler %10, listelerde yer almayan mal ve hizmetler %20 oranındadır. Emin değilseniz faturayı kesen işletmeye veya mali müşavire danışın." },
        { q: "KDV oranları en son ne zaman değişti?", a: "10 Temmuz 2023'ten itibaren genel oran %18'den %20'ye, indirimli oran %8'den %10'a yükseldi; %1 oranı değişmedi." },
      ]}
      about={
        <>
          <p>Ayrıntılı anlatım ve örnek: <a href="/blog/kdv-nasil-hesaplanir">KDV nasıl hesaplanır?</a></p>
          <h2>Güncel KDV oranları</h2>
          <table>
            <thead><tr><th>Oran</th><th>Kapsam</th></tr></thead>
            <tbody>{k.oranlar.map((o) => <tr key={o.oran}><td>{o.etiket}</td><td>{o.ornek}</td></tr>)}</tbody>
          </table>
          <p>Dayanak: {k.dayanak}.</p>
          <h2>Formüller</h2>
          <ul>
            <li>KDV dahil = KDV hariç × (1 + oran)</li>
            <li>KDV hariç = KDV dahil ÷ (1 + oran)</li>
            <li>KDV = KDV dahil − KDV hariç</li>
          </ul>
        </>
      }
    >
      <KdvCalculator oranlar={k.oranlar} />
    </ToolShell>
  );
}
