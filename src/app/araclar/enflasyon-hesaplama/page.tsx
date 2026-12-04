import type { Metadata } from "next";
import { ToolShell } from "@/components/tools/ToolShell";
import { EnflasyonCalculator } from "@/components/tools/EnflasyonCalculator";
import { RATES, ayAdi } from "@/lib/rates";
import { formatDate, formatNumber } from "@/lib/format";

const e = RATES.enflasyonYillik;
const sonAy = ayAdi(e.yilIci.sonAy);

export const metadata: Metadata = {
  title: "Enflasyon Hesaplama: Param Bugün Ne Eder?",
  description: `Geçmiş yıllardaki bir tutarın, TÜİK enflasyon verileriyle bugünkü (${sonAy}) karşılığını ve paranın alım gücündeki değişimi hesaplayın.`,
  alternates: { canonical: "/araclar/enflasyon-hesaplama" },
};

export default function Page() {
  return (
    <ToolShell
      title="Enflasyon Hesaplama"
      description="Geçmişteki bir tutarın bugün kaç liraya denk geldiğini TÜİK'in tüketici fiyat endeksiyle görün."
      checked={formatDate(RATES.kontrol)}
      faqs={[
        { q: "Hesap nasıl yapılıyor?", a: "Seçtiğiniz yıldan itibaren her yılın aralık-aralık TÜFE değişimi birbiriyle çarpılır, içinde bulunduğumuz yıl için açıklanan son aya kadarki birikimli değişim eklenir. Tutar bu toplam çarpanla büyütülür." },
        { q: "Sonuç kendi harcamalarımı yansıtır mı?", a: "TÜFE, ortalama bir hanenin harcama sepetindeki fiyat değişimini ölçer. Kira, eğitim veya gıda gibi kalemlerin payı sizin bütçenizde farklıysa yaşadığınız enflasyon da farklı olabilir." },
        { q: "Yıllık enflasyon ile 12 aylık ortalama enflasyon arasındaki fark nedir?", a: "Yıllık enflasyon bir ayın fiyatlarını önceki yılın aynı ayıyla karşılaştırır. 12 aylık ortalama ise son on iki ayın ortalama fiyatını bir önceki on iki ayın ortalamasıyla karşılaştırır; kira artış sınırında bu oran kullanılır." },
      ]}
      about={
        <>
          <p>Ayrıntılı anlatım: <a href="/blog/enflasyon-paranin-alim-gucunu-nasil-etkiler">Enflasyon paranın alım gücünü nasıl etkiler?</a></p>
          <h2>Yıllık enflasyon (TÜFE, aralık/aralık)</h2>
          <table>
            <thead><tr><th>Yıl</th><th>Enflasyon</th></tr></thead>
            <tbody>
              <tr><td>{e.yilIci.yil} (Ocak–{ayAdi(e.yilIci.sonAy).split(" ")[0]})</td><td>%{formatNumber(e.yilIci.oran, 2)}</td></tr>
              {[...e.yillar].reverse().map((y) => <tr key={y.yil}><td>{y.yil}</td><td>%{formatNumber(y.oran, 2)}</td></tr>)}
            </tbody>
          </table>
          <p>Kaynak: <a href={e.kaynak.url}>{e.kaynak.ad}</a>.</p>
        </>
      }
    >
      <EnflasyonCalculator yillar={e.yillar} yilIci={e.yilIci} sonAyEtiket={sonAy} />
    </ToolShell>
  );
}
