# Piyasa Info

Canlı piyasa verileri, finans haberleri, analizler ve ücretsiz finans araçları sunan, sıfırdan kodlanmış bir Next.js sitesi.

**Teknolojiler:** Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · Markdown içerik · harici veritabanı yok

## Hızlı başlangıç

```bash
npm install
cp .env.example .env.local      # gerekirse düzenleyin
npm run dev                     # http://localhost:3000
```

İnternet olmadan ya da veri sağlayıcıları olmadan denemek için `.env.local` içinde `MARKET_DATA_MODE=demo` yapın. Bu modda örnek fiyatlar üretilir ve sitenin üstünde "Demo modu" uyarısı görünür.

```bash
npm run build && npm start      # üretim derlemesi
npm run typecheck               # TypeScript kontrolü
npm test                        # birim testleri (Node 22.6+)
```

## Sayfalar

| Bölüm | Adres |
|---|---|
| Ana sayfa | `/` (göstergeler, haberler, bülten, yükselen/düşen hisseler, takvim, yatırımcı profili anketi) |
| Piyasalar | `/piyasalar`, `/piyasalar/borsa`, `/piyasalar/doviz`, `/piyasalar/altin`, `/piyasalar/kripto`, `/piyasalar/endeksler`, `/piyasalar/emtia` |
| Detay + grafik | `/piyasalar/borsa/THYAO`, `/piyasalar/doviz/USDTRY`, `/piyasalar/kripto/BTC`, `/piyasalar/endeksler/SPX`, `/piyasalar/emtia/BRENT` … |
| İçerik | `/haberler` (+ `/haberler/kategori/[kategori]`), `/bulten`, `/analiz`, `/blog` |
| Araçlar | `/araclar/kredi-hesaplama`, `mevduat-hesaplama`, `doviz-cevirici`, `altin-cevirici`, `kripto-cevirici`, `capraz-kur` |
| Diğer | `/ekonomik-takvim`, `/hakkimizda`, `/iletisim`, `/yasal-uyari`, `/gizlilik`, `sitemap.xml`, `robots.txt` |
| API | `/api/quotes?ids=USDTRY,XU100,GRAM`, `/api/chart?id=THYAO&range=1mo`, `/api/iletisim` (POST) |

## Veri kaynakları

Tüm istekler sunucu tarafında yapılır ve Next.js önbelleğiyle saklanır (fiyatlar 30–60 sn, grafikler aralığa göre 1 dk–6 saat).

| Veri | Kaynak | Not |
|---|---|---|
| BIST endeks ve hisseleri, döviz, dünya endeksleri, emtia, grafikler | Yahoo Finance (resmi olmayan chart API) | Anahtar gerekmez. BIST verisi ~15 dk gecikmelidir. |
| Kripto fiyatları | Binance + CoinGecko | CoinGecko limitleri için isteğe bağlı `COINGECKO_API_KEY`. |
| TCMB gösterge kurları | `tcmb.gov.tr/kurlar/today.xml` | Döviz sayfasındaki tablo ve çeviricideki diğer para birimleri. |
| Gram ve ziynet altın | Hesaplama | ons × USD/TRY ÷ 31,1035; ziynetlerde 22 ayar (0,916). İşçilik hariç teorik değer. |

**Önemli:** Yahoo Finance resmi bir API değildir ve ticari kullanım koşulları kısıtlayıcıdır. Gerçek zamanlı BIST verisi Borsa İstanbul lisansı gerektirir. Ticari yayında lisanslı bir veri sağlayıcısına (ör. Matriks, Foreks, Finnhub, Twelve Data) geçmeniz önerilir. Sağlayıcılar `src/lib/market/providers.ts` içinde izole edildiği için değişiklik yalnızca bu dosyayı ve `service.ts` dosyasını etkiler.

Takip edilen semboller `src/lib/market/instruments.ts` içinde. Hisse veya döviz eklemek için listeye bir satır eklemeniz yeterli.

## İçerik yönetimi

İçerikler `content/` klasöründeki Markdown dosyalarıdır. Yeni bir yazı için ilgili klasöre `.md` dosyası ekleyin. Dosya adı adres olur.

```markdown
---
title: Başlık
description: Arama motorları ve kartlar için kısa açıklama
date: 2026-12-03T09:00
author: Ad Soyad
category: ekonomi      # haberler: piyasalar | ekonomi | borsa | kripto
type: gunluk           # bultenler: gunluk | forex — analizler: teknik | bilanco | makro
tags: [enflasyon, TÜİK]
sample: false          # true ise "Örnek" etiketi gösterilir
draft: false           # true ise üretimde yayınlanmaz
---

Markdown metni…
```

- `content/haberler`, `content/bultenler`, `content/analizler`, `content/blog`
- Ekonomik takvim: `content/ekonomik-takvim.json`. `"sample": true` olduğu sürece sayfada örnek veri uyarısı çıkar.

> Haber, bülten ve takvimdeki mevcut kayıtlar **örnek içeriktir** (`sample: true`). Yayına almadan önce gerçek içerikle değiştirin. Blog ve analiz yazıları kalıcı rehber içeriklerdir.

İçerik markdown dosyalarında olduğu için yeni yazı eklemek yeniden derleme (deploy) gerektirir. İleride bir yönetim paneli ya da headless CMS (Sanity, Strapi, Payload) eklenecekse yalnızca `src/lib/content/index.ts` değiştirilir.

## Ortam değişkenleri

| Değişken | Açıklama |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | Canlı adres (canonical, sitemap, Open Graph). Varsayılan `https://piyasainfo.com` |
| `MARKET_DATA_MODE` | `live` (varsayılan) veya `demo` |
| `COINGECKO_API_KEY` | İsteğe bağlı CoinGecko Demo API anahtarı |
| `CONTACT_WEBHOOK_URL` | İletişim formu mesajlarının gönderileceği webhook (Slack, Make, Zapier…). Tanımsızsa mesajlar sunucu kaydına yazılır. |

## Proje yapısı

```
content/                 Markdown içerikler ve ekonomik takvim
src/app/                 Sayfalar (App Router), API uçları, sitemap, robots
src/components/          Arayüz bileşenleri (grafik, tablolar, araçlar, içerik)
src/lib/market/          Veri katmanı: instruments, providers, parsers, service, demo
src/lib/content/         Markdown yükleyici ve frontmatter çözümleyici
src/lib/calc.ts          Kredi, mevduat ve dönüşüm hesapları
src/lib/format.ts        Türkçe sayı/tarih biçimlendirme
tests/                   Birim testleri (node:test)
```

## Yayına alma

- **Vercel:** Repoyu içe aktarın, ortam değişkenlerini girin, gerisi otomatik.
- **Kendi sunucunuz:** `npm run build && npm start` (Node 20.9+). Önüne Nginx veya Caddy koyun; PM2 ya da systemd ile çalıştırın.
- **Docker:** `next.config.ts` içine `output: "standalone"` ekleyip resmi Next.js Docker örneğini kullanabilirsiniz.

## Alınan kararlar

- Açık/koyu tema geçişi; ilk ziyarette sistem teması kullanılır, tercih `localStorage`'da saklanır.
- Grafikler kütüphanesiz, özel SVG bileşeniyle çizilir (`PriceChart.tsx`). 1G–5Y aralıkları desteklenir.
- Fiyat tabloları ve şerit 30 saniyede bir `/api/quotes` ile yenilenir. Sekme arka plandayken istek atılmaz.
- Kredi hesaplamada KKDF ve BSMV oranları düzenlenebilir alanlardır (varsayılan ihtiyaç/taşıt %15, konut %0). Mevzuat değiştiğinde `LoanCalculator.tsx` içindeki varsayılanları güncelleyin.
- Analiz/reklam betiği eklenmedi. Eklenirse gizlilik politikası ve çerez onayı güncellenmelidir.
