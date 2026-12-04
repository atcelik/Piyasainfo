import type { NextConfig } from "next";
import yonlendirmeler from "./content/yonlendirmeler.json";

// Eski WordPress adresleri: content/yonlendirmeler.json (scripts/wp/aktar.ts üretir)
const Y = yonlendirmeler as { kalici: { kaynak: string; hedef: string }[]; kaldirildi: string[] };
// Next.js kaynak desenlerinde özel anlamı olan karakterleri kaçır
const esc = (p: string) => p.replace(/[()[\]{}?*+:]/g, (c) => `\\${c}`);

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  async redirects() {
    return [
      // WordPress akış ve yönetim adresleri
      { source: "/feed", destination: "/rss.xml", permanent: true },
      { source: "/wp-admin/:path*", destination: "/", permanent: false },
      ...Y.kalici.map((r) => ({ source: esc(r.kaynak), destination: r.hedef, permanent: true })),
    ];
  },
  async rewrites() {
    return {
      beforeFiles: Y.kaldirildi.map((k) => ({ source: esc(k), destination: "/api/kaldirildi" })),
      afterFiles: [],
      fallback: [],
    };
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
        ],
      },
    ];
  },
};

export default nextConfig;
