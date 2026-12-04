import type { Metadata } from "next";
import { ToolShell } from "@/components/tools/ToolShell";
import { MaasCalculator } from "@/components/tools/MaasCalculator";
import { RATES, payrollBase } from "@/lib/rates";
import { formatDate, formatNumber } from "@/lib/format";

export const metadata: Metadata = {
  title: "Maaş Hesaplama 2026: Brütten Nete, Netten Brüte",
  description: "2026 gelir vergisi dilimleri, SGK primleri, damga vergisi ve asgari ücret istisnasıyla aylık net veya brüt maaş, 12 aylık bordro ve işveren maliyeti.",
  alternates: { canonical: "/araclar/maas-hesaplama" },
};

const tl = (n: number) => `${formatNumber(n, 0)} TL`;

export default function Page() {
  const gv = RATES.gelirVergisi;
  const sgk = RATES.sgk;
  const au = RATES.asgariUcret;
  return (
    <ToolShell
      title="Maaş Hesaplama"
      description="Brüt maaşınızdan elinize geçecek neti ya da istediğiniz net için gereken brütü, 12 ay boyunca ay ay görün."
      checked={formatDate(RATES.kontrol)}
      faqs={[
        { q: "Net maaşım yıl içinde neden düşüyor?", a: "Gelir vergisi, yıl başından itibaren biriken (kümülatif) matraha uygulanır. Matrah bir dilimin sınırını aştığında aşan kısım daha yüksek oranla vergilenir, bu yüzden aynı brüt maaşın neti yılın ilerleyen aylarında azalabilir." },
        { q: "Asgari ücret istisnası nedir?", a: "Her çalışanın ücretinin asgari ücrete karşılık gelen kısmı gelir vergisi ve damga vergisinden muaftır. Bordroda hesaplanan vergiden, asgari ücretin vergisi kadar tutar düşülür." },
        { q: "SGK tavanı ne demek?", a: `Prim kesintisi, brüt ücretin en fazla prime esas kazanç üst sınırı kadar olan kısmından yapılır. 2026 için bu sınır aylık ${tl(sgk.pekUst)}; üzerindeki ücret için SGK primi kesilmez.` },
        { q: "İşveren maliyeti nasıl hesaplanır?", a: "Brüt ücrete işverenin SGK ve işsizlik primi eklenir. İşveren SGK payı, şartları sağlayan işverenler için imalatta 5, diğer sektörlerde 2 puan indirimlidir. Bölgesel veya istihdam teşvikleri ayrıca düşülebilir." },
      ]}
      about={
        <>
          <p>Ayrıntılı anlatım ve örnek: <a href="/blog/brutten-nete-maas-nasil-hesaplanir">Brütten nete maaş nasıl hesaplanır?</a></p>
          <h2>2026 ücret gelir vergisi dilimleri</h2>
          <table>
            <thead><tr><th>Yıllık kümülatif matrah</th><th>Oran</th></tr></thead>
            <tbody>
              {gv.dilimler.map((d, i) => {
                const prev = i > 0 ? gv.dilimler[i - 1].ustSinir : null;
                return (
                  <tr key={i}>
                    <td>{prev == null ? `${tl(d.ustSinir!)}'ye kadar` : d.ustSinir == null ? `${tl(prev)} üzeri` : `${tl(prev)} – ${tl(d.ustSinir)}`}</td>
                    <td>%{d.oran}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p>Dayanak: {gv.dayanak}.</p>
          <h2>Kesintiler</h2>
          <ul>
            <li>SGK işçi payı %{sgk.isciSgk}, işsizlik sigortası işçi payı %{sgk.isciIssizlik}. Prime esas kazanç: aylık en az {tl(sgk.pekAlt)}, en fazla {tl(sgk.pekUst)}.</li>
            <li>Gelir vergisi matrahı: brüt ücretten SGK ve işsizlik primleri düşülerek bulunur.</li>
            <li>Damga vergisi binde {formatNumber(RATES.damgaVergisi.oranBinde, 2)}; brüt asgari ücreti ({tl(au.brut)}) aşan kısma uygulanır.</li>
            <li>Asgari ücret istisnası: net asgari ücret {formatNumber(au.net, 2)} TL, brüt {tl(au.brut)}.</li>
          </ul>
          <p>{sgk.not} Kaynak: <a href={sgk.kaynak.url}>{sgk.kaynak.ad}</a> ({sgk.dayanak}).</p>
        </>
      }
    >
      <MaasCalculator base={payrollBase()} isveren={sgk.isverenSgk} />
    </ToolShell>
  );
}
