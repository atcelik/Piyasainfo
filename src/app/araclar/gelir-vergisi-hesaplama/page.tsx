import type { Metadata } from "next";
import { ToolShell } from "@/components/tools/ToolShell";
import { GelirVergisiCalculator } from "@/components/tools/GelirVergisiCalculator";
import { RATES } from "@/lib/rates";
import { formatDate, formatNumber } from "@/lib/format";
import type { TaxBracket } from "@/lib/payroll";

export const metadata: Metadata = {
  title: "Gelir Vergisi Hesaplama 2026: Dilimler ve Oranlar",
  description: "2026 gelir vergisi dilimleriyle yıllık matrahınızın vergisini, ortalama ve son dilim oranını hesaplayın. Kira, serbest meslek ve ücret tarifeleri.",
  alternates: { canonical: "/araclar/gelir-vergisi-hesaplama" },
};

function Tarife({ d }: { d: TaxBracket[] }) {
  return (
    <table>
      <thead><tr><th>Matrah</th><th>Oran</th></tr></thead>
      <tbody>
        {d.map((x, i) => {
          const prev = i > 0 ? d[i - 1].ustSinir : null;
          const f = (n: number) => `${formatNumber(n, 0)} TL`;
          return <tr key={i}><td>{prev == null ? `${f(x.ustSinir!)}'ye kadar` : x.ustSinir == null ? `${f(prev)} üzeri` : `${f(prev)} – ${f(x.ustSinir)}`}</td><td>%{x.oran}</td></tr>;
        })}
      </tbody>
    </table>
  );
}

export default function Page() {
  const u = RATES.gelirVergisi;
  const ud = RATES.gelirVergisiUcretDisi;
  return (
    <ToolShell
      title="Gelir Vergisi Hesaplama"
      description="Yıllık vergi matrahınızı girin; 2026 tarifesine göre vergiyi ve hangi dilimden ne kadar ödendiğini görün."
      checked={formatDate(RATES.kontrol)}
      faqs={[
        { q: "Gelirim üst dilime girerse tüm gelirim yüksek oranla mı vergilenir?", a: "Hayır. Yalnızca dilim sınırını aşan kısım üst dilimin oranıyla vergilenir. Bu nedenle ortalama vergi oranınız her zaman son dilim oranından düşüktür." },
        { q: "Ücret ve ücret dışı tarife neden farklı?", a: "Ücret gelirlerinde %27'lik dilimin üst sınırı ücret dışı gelirlere göre daha yüksek belirlenmiştir. 2026'da bu sınır ücretlerde 1.500.000 TL, diğer gelirlerde 1.000.000 TL'dir." },
        { q: "Kira gelirimin vergisini nasıl hesaplarım?", a: "Önce konut kira gelirine tanınan istisna tutarı düşülür, sonra götürü (%15) veya gerçek gider yöntemiyle gider indirilir. Kalan tutar matrahtır ve bu araçta 'Kira, serbest meslek' seçeneğiyle hesaplanır." },
        { q: "Maaşımın vergisini bu araçla mı hesaplamalıyım?", a: "Tek işverenden alınan ücrette vergi her ay bordroda kesilir; aylık hesap için maaş hesaplama aracını kullanın. Bu araç yıllık toplam matrah üzerinden genel bir hesap yapar ve asgari ücret istisnasını içermez." },
      ]}
      about={
        <>
          <p>Ayrıntılı anlatım ve örnek: <a href="/blog/gelir-vergisi-dilimleri-nasil-hesaplanir">Gelir vergisi dilimleri nasıl işler?</a> · Aylık maaş için: <a href="/araclar/maas-hesaplama">Maaş hesaplama</a></p>
          <h2>2026 tarifesi: kira, serbest meslek, ticari kazanç</h2>
          <Tarife d={ud.dilimler} />
          <h2>2026 tarifesi: ücret gelirleri</h2>
          <Tarife d={u.dilimler} />
          <p>Dayanak: {u.dayanak}.</p>
        </>
      }
    >
      <GelirVergisiCalculator ucret={u.dilimler} ucretDisi={ud.dilimler} />
    </ToolShell>
  );
}
