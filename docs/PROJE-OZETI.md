# Piyasa Info: proje özeti

Bu belge sitenin ne olduğunu, neyin yapıldığını, nasıl çalıştığını ve sırada ne olduğunu anlatır. Teknik ayrıntılar `README.md` ve `docs/`, `deploy/` klasörlerindeki belgelerdedir.

## Ne bu?

piyasainfo.com'un WordPress kullanılmadan, kodla sıfırdan yazılmış yeni sürümü. Türk okuyucuya yönelik bir finans sitesi: döviz, altın ve kripto fiyatları, resmi oranlar, ücretsiz hesaplama araçları, rehber yazıları ve haberler. Kimliği lacivert ve kırmızı; sloganı "Paranın gündemi".

Hedef, Google'dan düzenli trafik almak ve AdSense onayı almak. Bu yüzden içerik stratejisi "çok sayıda kopya haber" yerine "insanların gerçekten aradığı, doğru ve kaynaklı araçlar ve rehberler" üzerine kurulu.

## Teknoloji

| Parça | Seçim | Neden |
|---|---|---|
| Çatı | Next.js 16 + React 19 + TypeScript | Hızlı, SEO dostu, sayfalar sunucuda üretilir |
| Tasarım | Tailwind CSS 4, Manrope yazı tipi | Açık/koyu tema, mobil öncelikli |
| İçerik | Markdown dosyaları (`content/`) | Veritabanı gerekmez, git'te sürüm takibi |
| Resmi oranlar | Tek dosya: `content/resmi-oranlar.json` | Her değer kaynağı ve geçerlilik tarihiyle |
| Piyasa verisi | Yalnızca ücretsiz kaynaklar | Ücretli API kullanılmaz |
| Sunucu | Oracle Cloud Always Free (Ampere, 2 çekirdek, 12 GB) + Cloudflare + Caddy | Ücretsiz, hızlı, güvenli |

## Sayfalar

**Ana sayfa:** Uzun portal düzeni. Manşet ve sürmanşetler, hızlı hesaplama kutusu, kategori kutuları, lacivert piyasa ekranı, güncel resmi oran kartları, bilanço yazıları, araçlar, ekonomik takvim, kripto, rehberler ve bülten aboneliği. Üstte canlı fiyat şeridi ve kırmızı son dakika bandı.

**Piyasalar:**
- Döviz: 14 kur, her biri için grafikli detay sayfası
- Altın: gram, çeyrek, yarım, tam, cumhuriyet, ons ve gümüş
- Kripto: ilk 50 coin, detay sayfaları
- BIST hisse fiyatları bilinçli olarak yok: lisanslı veri gerektiriyor ve AdSense'i riske atabilirdi. Borsa bölümü haber, bilanço analizi ve rehberle devam ediyor.

**Hesaplama araçları (15):**

| Araç | Ne yapar |
|---|---|
| Kira artışı | 12 aylık ortalama TÜFE'ye göre yasal üst sınırla yeni kira |
| Kredi | KKDF ve BSMV dahil ödeme planı |
| Kredi kartı | BDDK asgari ödeme oranı ve TCMB azami faizi |
| Maaş | Brütten nete / netten brüte, 12 aylık bordro, işveren maliyeti |
| Kıdem ve ihbar tazminatı | Güncel tavan, ihbar süresi, kesintiler |
| Emekli zammı | Açıklanan aylık enflasyonla SSK/Bağ-Kur zammı |
| Gelir vergisi | 2026 dilimleri, ücret ve ücret dışı tarife |
| KDV | KDV dahil ve hariç tutar |
| Enflasyon | Geçmişteki tutarın bugünkü karşılığı |
| Yüzde | Beş temel yüzde hesabı |
| Mevduat getirisi | Vadeye göre stopaj ve net getiri |
| Döviz, altın, kripto çevirici, çapraz kur | Güncel fiyatlarla çeviri |

Her araç sayfasında hesabın dayanağı (kanun, tebliğ, kurum kararı), oran tabloları, sık sorulan sorular ve ilgili rehber yazısına bağlantı var. Hesaplamalar otomatik testlerle doğrulanıyor.

**İçerik:**
- 14 rehber yazısı (maaş, kıdem, ihbar, emekli zammı, gelir vergisi, KDV, enflasyon, yüzde, kredi faizi, reel getiri, BIST 100 vb.)
- 3 analiz yazısı
- Örnek haber ve bültenler taslak durumunda; yayında görünmezler
- Resmi oranlar sayfası, ekonomik takvim, yayın ilkeleri, hakkımızda, iletişim, gizlilik, çerez politikası, yasal uyarı

## Resmi oranlar (Aralık 2026 itibarıyla dosyada olanlar)

Kira artış sınırları (Aralık 2026: %31,13), aylık TÜFE, kredi kartı asgari ödeme oranları ve azami faizler, mevduat stopajı, KKDF/BSMV, asgari ücret, 2026 gelir vergisi tarifeleri, SGK prim oranları ve tavanı, damga vergisi, kıdem tazminatı tavanı, ihbar süreleri, KDV oranları, yıllık enflasyon (2010–2026).

Bir oran değişince yalnızca bu dosya güncellenir; tüm araçlar ve sayfalar kendiliğinden yenilenir. Güncelleme takvimi: `docs/ORAN-GUNCELLEME.md`.

## Piyasa verisi nasıl çalışıyor?

| Veri | Kaynak |
|---|---|
| Döviz, ons, gümüş | Yahoo Finance; dolar için yedek Binance |
| Gram ve ziynet altın | Ons × dolar kurundan teorik hesap |
| TCMB kurları | TCMB günlük XML |
| Kripto | CoinGecko ve Binance |

Sunucuda bir veri toplayıcı her dakika tüm fiyatları çekip bir dosyaya yazar; sayfalar önce bu dosyayı okur. Böylece ziyaretçi sayısı ne olursa olsun kaynaklara giden istek sayısı sabit kalır. Kaynak geçici olarak çökerse son bilinen fiyat gösterilir. Geliştirme sırasında `MARKET_DATA_MODE=demo` ile örnek fiyatlar kullanılır.

## AdSense ve Google için yapılanlar

- `ads.txt` (yayıncı kimliği: pub-5756955231887323)
- AdSense kodu ve yazı, araç ve ana sayfadaki reklam alanları (kimlik ortam ayarından okunur)
- KVKK uyumlu çerez bandı: izin verilmezse kişiselleştirilmemiş reklam
- Çerez politikası, güncel gizlilik politikası, yayın ilkeleri, yasal uyarı
- Yazar profili altyapısı (`/yazar/...`) ve yapılandırılmış veri (Person, Article, Breadcrumb, FAQ)
- Site haritası, robots.txt, RSS akışı, paylaşım görseli, kanonik adresler
- Taslak ve örnek içerikler yayında gizli

## Eski sitenin taşınması

`scripts/wp/` altındaki betikler:
1. **Envanter:** WordPress dışa aktarma dosyası ve Search Console raporundan her yazı için trafik, kelime sayısı ve öneri içeren bir tablo çıkarır.
2. **Aktarım:** Tabloda "taşı" denen yazıları yeni siteye taslak olarak alır, görselleri indirir.
3. **Yönlendirme:** Taşınan yazıların eski adresleri yeni adrese 301 ile, silinenler 410 ile kapatılır. Eski `/feed` adresi yeni RSS'e gider.

Adımlar: `docs/TASIMA.md`.

## Sunucu kurulumu

`deploy/` klasöründe her şey hazır:
- `kurulum.sh`: Oracle sunucusunda tek komutla Node.js, Caddy, güvenlik duvarı, servisler, veri toplayıcı ve günlük yedek
- `guncelle.sh`: yeni sürümü ayrı klasörde derler, başarılıysa yayına alır, sorun çıkarsa önceki sürüme döner
- GitHub Actions: `main` dalına her gönderimde kontrol (tip, test, derleme) ve başarılıysa otomatik yayına alma
- `yedek.sh`: gece yedeği, isteğe bağlı Oracle Object Storage'a kopya

Adım adım rehber: `deploy/KURULUM.md`.

## Klasör düzeni

```
content/            yazılar (blog, analizler, haberler, bultenler), resmi-oranlar.json, yazarlar, yönlendirmeler
src/app/            sayfalar ve API uçları
src/components/     arayüz bileşenleri ve araçlar
src/lib/            hesaplama, piyasa verisi, içerik, biçimlendirme
scripts/wp/         WordPress taşıma betikleri
tests/              otomatik testler (38)
deploy/             sunucu kurulumu
docs/               belgeler
```

## Bilgisayarda çalıştırma

```bash
npm install
cp .env.example .env.local      # MARKET_DATA_MODE=demo ile örnek fiyatlar
npm run dev                     # http://localhost:3000
npm test                        # testler
npm run build                   # üretim derlemesi
```

Not: Bu proje geliştirildiği ortamda paket kurulamadığı için `npm run build` henüz gerçek ortamda çalıştırılmadı; tip kontrolü, testler ve tüm sayfaların üretimi ayrı yöntemlerle doğrulandı. İlk `npm install` ve `npm run build` bilgisayarında veya sunucuda yapılmalı; hata çıkarsa düzeltilecek.

## Sırada ne var?

| İş | Gereken |
|---|---|
| Yazıların taşınması | WordPress dışa aktarma dosyası + Search Console "Sayfalar" raporu |
| Yazar profilleri | Ad, unvan, kısa özgeçmiş, fotoğraf |
| Yayına alma | Oracle sunucusu + Cloudflare'de alan adı |
| AdSense başvurusu | Site yayında ve içerik taşınmış olarak birkaç hafta |
| Ocak 2027 oranları | Emekli zammı, kira oranı, yeni vergi dilimleri, asgari ücret, SGK ve kıdem tavanı |
| Yönetim paneli (Payload CMS) | Sunucu kurulduktan sonra |
