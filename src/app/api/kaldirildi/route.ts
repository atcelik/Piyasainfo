// Kaldırılan eski yazılar için 410 Gone. next.config.ts içindeki rewrite kuralları buraya yönlendirir.
import { SITE } from "@/lib/site";

const html = `<!doctype html><html lang="tr"><head><meta charset="utf-8"><meta name="robots" content="noindex"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Bu içerik kaldırıldı · ${SITE.name}</title>
<style>body{font-family:system-ui,sans-serif;background:#f2f4f7;color:#0b1220;display:grid;place-items:center;min-height:100vh;margin:0}main{max-width:32rem;padding:2rem;text-align:center}a{color:#e11d2e;font-weight:700}</style></head>
<body><main><h1>Bu içerik kaldırıldı</h1><p>Aradığınız sayfa yayından kalıcı olarak kaldırıldı.</p><p><a href="/">Ana sayfaya dön</a> · <a href="/araclar">Hesaplama araçları</a> · <a href="/blog">Rehberler</a></p></main></body></html>`;

function gone() {
  return new Response(html, { status: 410, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=3600" } });
}

export const GET = gone;
export const HEAD = gone;
