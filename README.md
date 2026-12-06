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
| Piyasalar | `/piyasalar`, `/piyasalar/doviz`, `/piyasalar/altin`, `/piyasalar/kripto` (Borsa İstanbul fiyatları bilinçli olarak yok) |
| Resmi oranlar | `/resmi-oranlar` (kira artışı, kart faizi, asgari ödeme, stopaj, KKDF/BSMV, asgari ücret) |
| Detay + grafik | `/piyasalar/doviz/USDTRY`, `/piyasalar/kripto/BTC` … |
| İçerik | `/haberler` (+ `/haberler/kategori/[kategori]`), `/bulten`, `/analiz`, `/blog` |
| Araçlar | `/araclar/kira-artis-hesaplama`, `kredi-hesaplama`, `kredi-karti-hesaplama`, `maas-hesaplama`, `kidem-tazminati-hesaplama`, `emekli-zammi-hesaplama`, `gelir-vergisi-hesaplama`, `kdv-hesaplama`, `enflasyon-hesaplama`, `yuzde-hesaplama`, `mevduat-hesaplama`, `doviz-cevirici`, `altin-cevirici`, `kripto-cevirici`, `capraz-kur` |
| Diğer | `/ekonomik-takvim`, `/hakkimizda`, `/yayin-ilkeleri`, `/iletisim`, `/yasal-uyari`, `/gizlilik`, `sitemap.xml`, `robots.txt` |
| API | `/api/quotes?ids=USDTRY,GRAM`, `/api/chart?id=USDTRY&range=1mo`, `/api/iletisim` ve `/api/bulten` (POST) |

## Veri kaynakları (yalnızca ücretsiz)

Projede ücretli API yoktur ve anahtar gerektiren bir kaynak zorunlu değildir. Tüm istekler sunucu tarafında yapılır ve Next.js önbelleğinde tutulur. Böylece ziyaretçi sayısından bağımsız olarak kaynaklara dakikada yalnızca birkaç istek gider.

| Veri | Birincil kaynak | Yedek | Önbellek |
|---|---|---|---|
| Kripto (BTC, ETH…) | Binance herkese açık piyasa verisi (`data-api.binance.vision`) | Yahoo Finance | 30 sn |
| Kripto listesi (ilk 50) | CoinGecko ücretsiz API | Binance | 120 sn |
| USD/TRY, EUR/TRY ve diğer kurlar | Yahoo Finance | Binance USDT/TRY (USD/TRY için) | 60 sn |
| TCMB gösterge kurları | `tcmb.gov.tr/kurlar/today.xml` (resmi, herkese açık) | — | 30 dk |
| Ons altın | Yahoo Finance (GC=F) | Binance PAXG/USDT | 60 sn |
| Gram ve ziynet altın | Hesaplama: ons × USD/TRY ÷ 31,1035 | — | — |
| Döviz ve kripto grafikleri | Yahoo Finance | — | 1 dk–6 saat |

### Bilinmesi gereken riskler

- **BIST verisi lisanslıdır.** Borsa İstanbul verilerinin yayını, Borsa İstanbul veya yetkili dağıtıcılarıyla yapılan sözleşmeye bağlıdır. Ücretsiz ve lisanslı bir BIST fiyat kaynağı yoktur (TradingView'in ücretsiz widget'ları da BIST'i kapsamaz).
- **Yahoo Finance resmi bir API değildir.** Anahtar istemez ama haber vermeden değişebilir veya erişimi kısıtlayabilir. Kod bu durumda sayfayı bozmaz, fiyat yerine "—" gösterir.
- **Binance** herkese açık piyasa verisi için ayrı bir kullanım politikası yayımlamamıştır; makul kullanım çerçevesinde kullanılır. `USDT/TRY` fiyatı resmi USD/TRY kurundan biraz farklı olabilir, bu yüzden yalnızca yedek olarak kullanılır.
- **CoinGecko** ücretsiz planı kaynak gösterilmesini ister; sitede kaynak notu bulunur.

Karar gereği Borsa İstanbul fiyatları, dünya endeksleri ve emtia vadeli fiyatları sitede yer almaz (lisans ve AdSense riski). Borsa bölümü haber, bilanço analizi ve rehberlerle sürer.

Takip edilen semboller `src/lib/market/instruments.ts` içindedir. Kaynak bağlantıları `src/lib/market/providers.ts` içinde izole edilmiştir.

## Resmi oranlar

Hesaplama araçlarının ve `/resmi-oranlar` sayfasının kullandığı tüm yasal oranlar `content/resmi-oranlar.json` dosyasındadır: kira artış üst sınırı (aylara göre), kredi kartı asgari ödeme kademeleri, kart azami faizleri, mevduat stopajı, KKDF/BSMV ve asgari ücret. Yeni oran açıklandığında yalnızca bu dosya güncellenir; `kontrol` alanına kontrol tarihi yazılır. Açıklanmamış veya doğrulanmamış bir değer `null` bırakılır, araç bu durumda kullanıcıdan oranı ister.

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
| `COINGECKO_API_KEY` | İsteğe bağlı, ücretsiz CoinGecko Demo anahtarı (limitleri yükseltir) |
| `NEWSLETTER_WEBHOOK_URL` | Bülten aboneliklerinin iletileceği webhook (e-posta servisi). Tanımsızsa sunucu kaydına yazılır. |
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


## Veri toplayıcı

Sunucuda bir zamanlayıcı her dakika `/api/toplayici` adresini `COLLECTOR_TOKEN` ile çağırır. Toplayıcı tüm fiyatları, kripto listesini ve TCMB tablosunu `.data/market.json` dosyasına yazar; sayfalar önce bu dosyayı okur, dosya yoksa veya eskiyse kaynaklara doğrudan gider. Ziyaretçi sayısı artsa da ücretsiz kaynaklara giden istek sayısı sabit kalır. Kaynak geçici olarak yanıt vermezse son bilinen fiyat korunur.

## Yazarlar

Yazar profilleri `content/yazarlar/` altındadır. `_ornek-yazar.md` şablonunu kopyalayın, doldurun ve `draft: true` satırını silin. Yazılardaki `author:` değeri profildeki `name` ile aynıysa imza `/yazar/<dosya-adi>` sayfasına bağlanır ve yapılandırılmış veriye (Person) eklenir.

## Belgeler

- [deploy/KURULUM.md](deploy/KURULUM.md): Oracle Cloud + Cloudflare kurulumu, otomatik yayına alma, yedekleme
- [docs/TASIMA.md](docs/TASIMA.md): WordPress yazılarının taşınması ve yönlendirmeler
- [docs/PROJE-OZETI.md](docs/PROJE-OZETI.md): Projenin genel özeti
- [docs/ORAN-GUNCELLEME.md](docs/ORAN-GUNCELLEME.md): Resmi oranların güncelleme takvimi
