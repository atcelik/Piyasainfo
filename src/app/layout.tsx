import type { Metadata, Viewport } from "next";
import { Manrope, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { SITE } from "@/lib/site";
import { BreakingBand, Header } from "@/components/Header";
import { getPosts } from "@/lib/content";
import { Footer } from "@/components/Footer";
import { TickerBar } from "@/components/TickerBar";
import { themeInitScript } from "@/components/ThemeToggle";
import { getQuotes, isDemo } from "@/lib/market/service";
import { TICKER_IDS } from "@/lib/market/instruments";
import { AdSenseScript } from "@/components/Ads";
import { ConsentBanner } from "@/components/ConsentBanner";
import { ADSENSE_CLIENT } from "@/lib/ads";

const manrope = Manrope({ subsets: ["latin", "latin-ext"], variable: "--font-manrope", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin", "latin-ext"], variable: "--font-mono-face", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: `${SITE.name} | Döviz, Altın, Resmi Oranlar ve Finans Haberleri`,
    template: `%s | ${SITE.name}`,
  },
  description: SITE.description,
  applicationName: SITE.name,
  keywords: ["döviz", "altın fiyatları", "kira artış oranı", "kredi hesaplama", "kredi kartı asgari ödeme", "dolar", "gram altın", "finans haberleri"],
  openGraph: {
    type: "website",
    locale: SITE.locale,
    siteName: SITE.name,
    url: SITE.url,
    title: `${SITE.name} | Döviz, Altın, Resmi Oranlar ve Finans Haberleri`,
    description: SITE.description,
    images: [{ url: "/og.png", width: 1200, height: 630, alt: `${SITE.name}: ${SITE.tagline}` }],
  },
  twitter: { card: "summary_large_image", images: ["/og.png"] },
  other: ADSENSE_CLIENT ? { "google-adsense-account": ADSENSE_CLIENT } : undefined,
  alternates: { canonical: "/", types: { "application/rss+xml": "/rss.xml" } },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#0a1f44" },
    { media: "(prefers-color-scheme: dark)", color: "#0a1430" },
  ],
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const ticker = await getQuotes(TICKER_IDS);
  const breaking = getPosts("haberler")[0];
  return (
    <html lang="tr" suppressHydrationWarning className={`${manrope.variable} ${mono.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-screen font-sans antialiased">
        <a href="#icerik" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-accent focus:px-3 focus:py-2 focus:text-accent-fg">
          İçeriğe geç
        </a>
        <Header />
        <TickerBar initial={ticker} />
        <BreakingBand title={breaking?.title} href={breaking?.url} />
        {isDemo() && (
          <div className="bg-warn/15 px-4 py-1.5 text-center text-xs font-medium">
            Demo modu: fiyatlar örnek veridir. Canlı veri için MARKET_DATA_MODE=live kullanın.
          </div>
        )}
        <main id="icerik">{children}</main>
        <Footer />
        <ConsentBanner />
        <AdSenseScript />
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
