import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { SITE } from "@/lib/site";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { TickerBar } from "@/components/TickerBar";
import { themeInitScript } from "@/components/ThemeToggle";
import { getQuotes, isDemo } from "@/lib/market/service";
import { TICKER_IDS } from "@/lib/market/instruments";

const inter = Inter({ subsets: ["latin", "latin-ext"], variable: "--font-inter", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin", "latin-ext"], variable: "--font-mono-face", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: `${SITE.name} | Canlı Piyasa Verileri ve Finans Haberleri`,
    template: `%s | ${SITE.name}`,
  },
  description: SITE.description,
  applicationName: SITE.name,
  keywords: ["borsa", "döviz", "altın fiyatları", "kripto para", "BIST 100", "dolar", "euro", "gram altın", "finans haberleri"],
  openGraph: {
    type: "website",
    locale: SITE.locale,
    siteName: SITE.name,
    url: SITE.url,
    title: `${SITE.name} | Canlı Piyasa Verileri ve Finans Haberleri`,
    description: SITE.description,
  },
  twitter: { card: "summary_large_image" },
  alternates: { canonical: "/" },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0b0f17" },
  ],
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const ticker = await getQuotes(TICKER_IDS);
  return (
    <html lang="tr" suppressHydrationWarning className={`${inter.variable} ${mono.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-screen font-sans antialiased">
        <a href="#icerik" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-accent focus:px-3 focus:py-2 focus:text-accent-fg">
          İçeriğe geç
        </a>
        <Header />
        <TickerBar initial={ticker} />
        {isDemo() && (
          <div className="bg-warn/15 px-4 py-1.5 text-center text-xs font-medium">
            Demo modu: gösterilen fiyatlar örnek veridir. Canlı veri için MARKET_DATA_MODE=live kullanın.
          </div>
        )}
        <main id="icerik">{children}</main>
        <Footer />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebSite",
              name: SITE.name,
              url: SITE.url,
              inLanguage: "tr-TR",
            }),
          }}
        />
      </body>
    </html>
  );
}
