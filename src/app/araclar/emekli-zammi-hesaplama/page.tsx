import type { Metadata } from "next";
import { ToolShell } from "@/components/tools/ToolShell";
import { EmekliCalculator } from "@/components/tools/EmekliCalculator";
import { RATES, ayAdi, emekliDurum } from "@/lib/rates";
import { formatDate, formatNumber } from "@/lib/format";

const d = emekliDurum();
const donem = ayAdi(d.donem);

export const metadata: Metadata = {
  title: `${donem} Emekli Zammı Hesaplama`,
  description: d.kesin != null
    ? `SSK ve Bağ-Kur emeklilerine ${donem} zammı %${formatNumber(d.kesin, 2)}. Zamlı aylığınızı hesaplayın.`
    : `SSK ve Bağ-Kur emeklileri için ${donem} zammında biriken enflasyon farkı (${d.bilinen} ay: %${formatNumber(d.birikimli, 2)}) ve zamlı aylık hesaplama.`,
  alternates: { canonical: "/araclar/emekli-zammi-hesaplama" },
};

export default function Page() {
  const ez = RATES.emekliZammi;
  return (
    <ToolShell
      title="Emekli Zammı Hesaplama"
      description={`${donem} zammında aylığınızın ne kadar olacağını, açıklanan enflasyon verileriyle görün.`}
      checked={formatDate(RATES.kontrol)}
      faqs={[
        { q: "Emekli zammı nasıl belirlenir?", a: "SSK ve Bağ-Kur aylıkları her yıl ocak ve temmuz aylarında, önceki altı ayın TÜFE değişimi oranında artırılır. Ocak zammı için temmuz–aralık dönemi esas alınır." },
        { q: "Birikimli enflasyon nasıl hesaplanır?", a: "Aylık oranlar toplanmaz, birbiriyle çarpılır. Örneğin iki ay üst üste %2 enflasyon birikimli olarak %4 değil %4,04 eder." },
        { q: "Kesin zam oranı ne zaman belli olur?", a: "Altı aylık dönemin son ayının enflasyonu TÜİK tarafından açıklandığında, yani ocak zammı için aralık enflasyonunun açıklandığı ocak ayının ilk günlerinde." },
        { q: "Memur emeklileri de aynı zammı mı alır?", a: "Hayır. Memur ve memur emeklilerinin artışı toplu sözleşmeyle belirlenen oran ve enflasyon farkından oluşur; bu araç yalnızca SSK ve Bağ-Kur aylıkları içindir." },
      ]}
      about={
        <>
          <p>Ayrıntılı anlatım ve örnek: <a href="/blog/emekli-zammi-nasil-hesaplanir">Emekli zammı nasıl hesaplanır?</a></p>
          <h2>{donem} zammında açıklanan aylar</h2>
          <table>
            <thead><tr><th>Ay</th><th>Aylık TÜFE değişimi</th></tr></thead>
            <tbody>
              {d.aylar.map((a) => <tr key={a.ay}><td>{a.label}</td><td>{a.oran != null ? `%${formatNumber(a.oran, 2)}` : "Açıklanmadı"}</td></tr>)}
            </tbody>
          </table>
          <p>
            Açıklanan {d.bilinen} ayın birikimli değişimi %{formatNumber(d.birikimli, 2)}. Kaynak: <a href={RATES.enflasyon.kaynak.url}>{RATES.enflasyon.kaynak.ad}</a>. Dayanak: {ez.dayanak}.
          </p>
        </>
      }
    >
      <EmekliCalculator durum={d} />
    </ToolShell>
  );
}
