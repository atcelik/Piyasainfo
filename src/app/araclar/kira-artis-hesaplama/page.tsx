import type { Metadata } from "next";
import { ToolShell } from "@/components/tools/ToolShell";
import { KiraCalculator } from "@/components/tools/KiraCalculator";
import { RATES, ayAdi, sonKiraOrani } from "@/lib/rates";
import { formatDate, formatNumber } from "@/lib/format";

const son = sonKiraOrani();

export const metadata: Metadata = {
  title: "Kira Artış Oranı ve Hesaplama",
  description: `Güncel kira artış üst sınırı${son?.oran != null ? ` (${ayAdi(son.ay)}: %${formatNumber(son.oran, 2)})` : ""}, aylara göre oranlar ve yeni kira hesaplama aracı.`,
  alternates: { canonical: "/araclar/kira-artis-hesaplama" },
};

export default function Page() {
  const months = RATES.kira.aylar.map((m) => ({ ...m, label: ayAdi(m.ay) }));
  return (
    <ToolShell
      title="Kira Artış Hesaplama"
      description="Mevcut kiranızı ve sözleşmenin yenilendiği ayı seçin, yasal üst sınıra göre yeni kiranızı görün."
      checked={formatDate(RATES.kontrol)}
      faqs={[
        { q: "Kira artış oranı nasıl belirlenir?", a: "Konut ve çatılı işyeri kiralarında yenileme döneminde uygulanabilecek en yüksek artış, TÜİK'in açıkladığı tüketici fiyat endeksinin on iki aylık ortalamalara göre değişim oranıdır." },
        { q: "Hangi ayın oranını kullanmalıyım?", a: "Sözleşmenizin yenilendiği ay için, bir önceki ayın enflasyon verisiyle açıklanan oran geçerlidir. Örneğin aralıkta yenilenen sözleşmede kasım verisiyle açıklanan oran kullanılır." },
        { q: "Ev sahibi bu orandan fazla artış isteyebilir mi?", a: "Yenileme döneminde yasal üst sınırın üzerinde yapılan artış anlaşması geçersizdir. Beş yılı aşan kira ilişkilerinde bedel, hâkim tarafından yeniden belirlenebilir." },
      ]}
      about={
        <>
          <h2>Aylara göre kira artış üst sınırı</h2>
          <table>
            <thead>
              <tr>
                <th>Ay</th>
                <th>Üst sınır</th>
              </tr>
            </thead>
            <tbody>
              {months.map((m) => (
                <tr key={m.ay}>
                  <td>{m.label}</td>
                  <td>{m.oran != null ? `%${formatNumber(m.oran, 2)}` : "Henüz girilmedi"}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>
            Kaynak: <a href={RATES.kira.kaynak.url}>{RATES.kira.kaynak.ad}</a>. {RATES.kira.aciklama}
          </p>
        </>
      }
    >
      <KiraCalculator months={months} />
    </ToolShell>
  );
}
