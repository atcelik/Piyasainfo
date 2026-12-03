import type { Metadata } from "next";
import { ToolShell } from "@/components/tools/ToolShell";
import { DepositCalculator } from "@/components/tools/DepositCalculator";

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
      faqs={[
        { q: "Mevduat faizi nasıl hesaplanır?", a: "Brüt faiz = anapara × yıllık faiz oranı × gün sayısı / 365 formülüyle hesaplanır. Net faiz, brüt faizden stopaj kesintisi düşülerek bulunur." },
        { q: "Stopaj oranı nedir?", a: "Stopaj, mevduat faiz gelirinden kaynakta kesilen vergidir. Oran vadeye ve para birimine göre farklılaşabilir ve zaman zaman değiştirilir; güncel oranı bankanızdan öğrenebilirsiniz." },
        { q: "Reel getiri neden önemli?", a: "Reel getiri, enflasyondan arındırılmış getiridir ve paranızın satın alma gücünün gerçekte ne kadar arttığını gösterir." },
      ]}
    >
      <DepositCalculator />
    </ToolShell>
  );
}
