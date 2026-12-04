import type { Metadata } from "next";
import { ToolShell } from "@/components/tools/ToolShell";
import { TazminatCalculator } from "@/components/tools/TazminatCalculator";
import { RATES } from "@/lib/rates";
import { todayIstanbul } from "@/lib/calendar";
import { formatDate, formatNumber } from "@/lib/format";

export const revalidate = 86400;

const guncel = RATES.kidemTavani.donemler[0];

export const metadata: Metadata = {
  title: "Kıdem ve İhbar Tazminatı Hesaplama 2026",
  description: `Kıdem tazminatı tavanı (${formatDate(guncel.baslangic)} itibarıyla ${formatNumber(guncel.tutar, 2)} TL), ihbar süreleri ve kesintilerle net kıdem ve ihbar tazminatı hesaplama.`,
  alternates: { canonical: "/araclar/kidem-tazminati-hesaplama" },
};

export default function Page() {
  const kt = RATES.kidemTavani;
  const ih = RATES.ihbarSureleri;
  return (
    <ToolShell
      title="Kıdem ve İhbar Tazminatı Hesaplama"
      description="Giriş ve çıkış tarihinizi, son brüt ücretinizi girin; güncel tavan ve kesintilerle net tazminatınızı görün."
      checked={formatDate(RATES.kontrol)}
      faqs={[
        { q: "Kıdem tazminatına kimler hak kazanır?", a: "Aynı işverende en az bir yıl çalışmış olmak ve sözleşmenin kanunda sayılan hallerden biriyle sona ermesi gerekir. İşverenin haklı neden olmadan feshi, işçinin haklı nedenle feshi, emeklilik, askerlik ve evlendikten sonra bir yıl içinde kadın işçinin ayrılması bunlardandır. İşçinin kendi isteğiyle istifası çoğu durumda bu kapsamda değildir." },
        { q: "Kıdem tazminatından hangi kesintiler yapılır?", a: "Tavanı aşmayan kıdem tazminatı gelir vergisinden ve SGK priminden muaftır; yalnızca damga vergisi kesilir." },
        { q: "İhbar tazminatı ne zaman ödenir?", a: "Belirsiz süreli sözleşmeyi bildirim süresine uymadan fesheden taraf, karşı tarafa bu süreye ait ücret tutarında ihbar tazminatı öder. İhbar tazminatından gelir vergisi ve damga vergisi kesilir, SGK primi kesilmez." },
        { q: "Giydirilmiş ücret nedir?", a: "Kıdem ve ihbar tazminatı, çıplak brüt ücrete düzenli olarak ödenen yemek, yol, prim gibi parasal ve paraya çevrilebilen menfaatler eklenerek bulunan ücret üzerinden hesaplanır." },
      ]}
      about={
        <>
          <p>Ayrıntılı anlatım ve örnek: <a href="/blog/kidem-tazminati-nasil-hesaplanir">Kıdem tazminatı kimlere ödenir, nasıl hesaplanır?</a></p>
          <h2>Kıdem tazminatı tavanı</h2>
          <table>
            <thead><tr><th>Dönem</th><th>Yıllık tavan (brüt)</th></tr></thead>
            <tbody>
              {kt.donemler.map((d) => (
                <tr key={d.baslangic}><td>{formatDate(d.baslangic)} – {formatDate(d.bitis)}</td><td>{formatNumber(d.tutar, 2)} TL</td></tr>
              ))}
            </tbody>
          </table>
          <p>Tavan, iş sözleşmesinin sona erdiği tarihteki döneme göre uygulanır. Dayanak: {kt.dayanak}.</p>
          <h2>İhbar süreleri</h2>
          <table>
            <thead><tr><th>Çalışma süresi</th><th>Bildirim süresi</th></tr></thead>
            <tbody>
              {ih.kademeler.map((k, i) => {
                const prev = i > 0 ? ih.kademeler[i - 1].ayEnFazla : null;
                const ay = (n: number) => (n % 12 === 0 ? `${n / 12} yıl` : n > 12 ? `${formatNumber(n / 12, 1)} yıl` : `${n} ay`);
                return (
                  <tr key={i}>
                    <td>{prev == null ? `${ay(k.ayEnFazla!)}dan az` : k.ayEnFazla == null ? `${ay(prev)}dan fazla` : `${ay(prev)} – ${ay(k.ayEnFazla)}`}</td>
                    <td>{k.hafta} hafta</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p>İhbar tazminatı için: <a href="/blog/ihbar-tazminati-nedir">İhbar tazminatı nedir, ne kadar ödenir?</a></p>
          <p>Dayanak: {ih.dayanak}. Hesaplama, her tam yıl için 30 günlük ücret ve artan süre için orantılı tutar esasına göre yapılır.</p>
        </>
      }
    >
      <TazminatCalculator donemler={kt.donemler} ihbar={ih.kademeler} dilimler={RATES.gelirVergisi.dilimler} damgaBinde={RATES.damgaVergisi.oranBinde} bugun={todayIstanbul()} />
    </ToolShell>
  );
}
