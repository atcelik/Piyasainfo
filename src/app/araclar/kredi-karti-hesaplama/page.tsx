import type { Metadata } from "next";
import { ToolShell } from "@/components/tools/ToolShell";
import { KrediKartiCalculator } from "@/components/tools/KrediKartiCalculator";
import { RATES } from "@/lib/rates";
import { formatDate, formatNumber } from "@/lib/format";

export const metadata: Metadata = {
  title: "Kredi Kartı Asgari Ödeme ve Faiz Hesaplama",
  description: "Kart limitinize göre asgari ödeme oranı ve tutarı, dönem borcuna göre TCMB azami akdi faiz oranları ve yalnızca asgari ödemede işleyecek faiz.",
  alternates: { canonical: "/araclar/kredi-karti-hesaplama" },
};

const tl = (n: number | null) => (n == null ? "üzeri" : `${formatNumber(n, 0)} TL`);

export default function Page() {
  const ao = RATES.kartAsgariOdeme;
  const kf = RATES.kartFaiz;
  return (
    <ToolShell
      title="Kredi Kartı Hesaplama"
      description="Limitinizi ve dönem borcunuzu girin; asgari ödemeyi ve uygulanabilecek en yüksek faizi görün."
      checked={formatDate(RATES.kontrol)}
      faqs={[
        { q: "Asgari ödeme oranını ne belirler?", a: "Oranı harcamanız değil, kartınızın toplam limiti belirler. Oranlar BDDK kararıyla limit kademelerine göre belirlenir." },
        { q: "Kredi kartı faizi ne kadar?", a: "TCMB her ay, dönem borcunun tutarına göre bankaların uygulayabileceği azami akdi ve gecikme faiz oranlarını ilan eder. Bankalar bu oranların altında faiz uygulayabilir." },
        { q: "Asgari ödemenin altında ödeme yaparsam ne olur?", a: "Ödenmeyen asgari tutar için gecikme faizi işler. Tekrarlayan eksik ödemeler kartın kullanımının kısıtlanmasına yol açabilir; ayrıntılar için bankanızın sözleşmesine bakın." },
      ]}
      about={
        <>
          <h2>Asgari ödeme oranları</h2>
          <table>
            <thead><tr><th>Kart limiti</th><th>Asgari ödeme oranı</th></tr></thead>
            <tbody>
              {ao.kademeler.map((k, i) => (
                <tr key={i}>
                  <td>{i === 0 ? `${tl(k.limitEnFazla)} ve altı` : k.limitEnFazla == null ? `${tl(ao.kademeler[i - 1].limitEnFazla)} üzeri` : `${tl(ao.kademeler[i - 1].limitEnFazla)} – ${tl(k.limitEnFazla)}`}</td>
                  <td>%{formatNumber(k.oran, 0)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>Dayanak: {ao.dayanak}.</p>
          <h2>Azami faiz oranları ({formatDate(kf.gecerlilik)} itibarıyla, aylık)</h2>
          <table>
            <thead><tr><th>Dönem borcu</th><th>Akdi faiz</th><th>Gecikme faizi</th></tr></thead>
            <tbody>
              {kf.kademeler.map((k, i) => (
                <tr key={i}>
                  <td>{i === 0 ? `${tl(k.borcEnFazla)} altı` : k.borcEnFazla == null ? `${tl(kf.kademeler[i - 1].borcEnFazla)} üzeri` : `${tl(kf.kademeler[i - 1].borcEnFazla)} – ${tl(k.borcEnFazla)}`}</td>
                  <td>%{formatNumber(k.akdi, 2)}</td>
                  <td>%{formatNumber(k.gecikme, 2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>
            Nakit çekimde azami akdi faiz %{formatNumber(kf.nakitAvansAkdi, 2)}. Kaynak: <a href={kf.kaynak.url}>{kf.kaynak.ad}</a> ({kf.dayanak}). Referans oran
            %{formatNumber(kf.oncekiReferans, 2)} seviyesinden %{formatNumber(kf.referans, 2)} seviyesine indi.
          </p>
        </>
      }
    >
      <KrediKartiCalculator limitTiers={ao.kademeler} debtTiers={kf.kademeler} />
    </ToolShell>
  );
}
