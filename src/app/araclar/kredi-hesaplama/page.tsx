import type { Metadata } from "next";
import Link from "next/link";
import { ToolShell } from "@/components/tools/ToolShell";
import { LoanCalculator } from "@/components/tools/LoanCalculator";
import { RATES } from "@/lib/rates";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = {
  title: "Kredi Hesaplama: Taksit ve Ödeme Planı",
  description: "İhtiyaç, taşıt ve konut kredisi için aylık taksit, toplam geri ödeme, KKDF ve BSMV dahil ödeme planı hesaplama aracı.",
  alternates: { canonical: "/araclar/kredi-hesaplama" },
};

export default function Page() {
  return (
    <ToolShell
      title="Kredi Hesaplama"
      description="Kredi tutarı, aylık faiz ve vadeyi girerek taksitinizi ve ödeme planınızı görün."
      checked={formatDate(RATES.kontrol)}
      faqs={[
        { q: "Kredi taksiti nasıl hesaplanır?", a: "Eşit taksitli kredilerde taksit, anapara × r × (1+r)^n / ((1+r)^n − 1) formülüyle bulunur. r, KKDF ve BSMV dahil efektif aylık orandır; n ise vadedir." },
        { q: "KKDF ve BSMV nedir?", a: "KKDF (Kaynak Kullanımını Destekleme Fonu) ve BSMV (Banka ve Sigorta Muameleleri Vergisi), bireysel kredilerde faiz tutarı üzerinden alınan yasal kesintilerdir. Konut kredilerinde uygulanmaz. Oranlar mevzuatla değişebileceği için bankanızın uyguladığı oranları kontrol edin." },
        { q: "Hesaplanan taksit bankanın teklifinden neden farklı olabilir?", a: "Bankalar tahsis ücreti, hayat sigortası, ekspertiz gibi masraflar ekleyebilir ve ilk taksit tarihine göre faiz hesabı değişebilir. Kesin tutar için bankanızın ödeme planını esas alın." },
      ]}
      about={
        <>
          <h2>Kredi hesaplama aracı hakkında</h2>
          <p>
            Hesaplayıcı, Türkiye&apos;de tüketici kredilerinde yaygın olan eşit taksitli (anüite) yöntemi kullanır. Kredi türünü
            seçtiğinizde örnek faiz ve vergi oranları otomatik dolar; tüm alanları kendi teklifinize göre değiştirebilirsiniz.
          </p>
          <p>
            Hesaplamanın ayrıntıları için <Link href="/blog/kredi-faizi-nasil-hesaplanir">Kredi taksiti nasıl hesaplanır?</Link>{" "}
            yazımıza göz atabilirsiniz.
          </p>
        </>
      }
    >
      <LoanCalculator taxes={RATES.krediVergi.turler} />
    </ToolShell>
  );
}
