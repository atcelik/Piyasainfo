import type { Metadata } from "next";
import { ToolShell } from "@/components/tools/ToolShell";
import { DepositCalculator } from "@/components/tools/DepositCalculator";
import { RATES } from "@/lib/rates";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = {
  title: "Mevduat Getirisi Hesaplama",
  description: "Vadeli mevduat hesabınızın brüt ve net faiz getirisini, stopaj kesintisini ve enflasyona göre reel getirisini hesaplayın.",
  alternates: { canonical: "/araclar/mevduat-hesaplama" },
};

export default function Page() {
  return (
    <ToolShell
      title="Mevduat Getirisi"
      description="Anapara, faiz oranı ve vadeyi girerek mevduatınızın net getirisini hesaplayın."
      checked={formatDate(RATES.kontrol)}
      faqs={[
        { q: "Mevduat faizi nasıl hesaplanır?", a: "Brüt faiz = anapara × yıllık faiz oranı × gün sayısı / 365 formülüyle hesaplanır. Net faiz, brüt faizden stopaj kesintisi düşülerek bulunur." },
        { q: "Stopaj oranı nedir?", a: `Stopaj, mevduat faiz gelirinden kaynakta kesilen vergidir. TL vadeli mevduatta güncel oranlar: ${RATES.mevduatStopaji.kademeler.map((k) => `${k.etiket} %${String(k.oran).replace(".", ",")}`).join(", ")}. Dayanak: ${RATES.mevduatStopaji.dayanak}.` },
        { q: "Reel getiri neden önemli?", a: "Reel getiri, enflasyondan arındırılmış getiridir ve paranızın satın alma gücünün gerçekte ne kadar arttığını gösterir." },
      ]}
    >
      <DepositCalculator tiers={RATES.mevduatStopaji.kademeler} />
    </ToolShell>
  );
}
