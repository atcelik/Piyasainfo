# WordPress yazılarının taşınması

Amaç: trafik alan ve değerli yazıları yeni siteye almak, geri kalanını Google'a doğru sinyalle (301 veya 410) kapatmak.

## Gerekenler

1. **WordPress dışa aktarma dosyası:** WordPress paneli → Araçlar → Dışa Aktar → "Tüm içerik" → `.xml` dosyası.
2. **Search Console sayfa raporu:** Performans → tarih aralığı "Son 12 ay" → Sayfalar sekmesi → Dışa aktar → CSV. Zip içindeki `Sayfalar.csv` (İngilizce arayüzde `Pages.csv`) dosyası kullanılır.

## Adımlar

```bash
# 1. Envanter: her yazı için kelime sayısı, tıklama, gösterim ve öneri
npm run wp:envanter -- wordpress.xml Sayfalar.csv
#    → tasima/envanter.csv

# 2. tasima/envanter.csv dosyasını Excel/Google Sheets'te açın, "karar" sütununu doldurun:
#    tasi       yazı yeni siteye alınır, eski adres yeni adrese 301 ile yönlenir
#    birlestir  benzer bir yazıyla birleştirilir; "hedef" sütununa yeni adresi yazın (301)
#    sil        kaldırılır, eski adres 410 döner
#    (boş)      dokunulmaz, eski adres 404 döner
#    CSV olarak kaydedin.

# 3. Aktarım
npm run wp:aktar -- wordpress.xml tasima/envanter.csv --yazar "Ad Soyad" --indir
#    → content/<koleksiyon>/*.md  (draft: true)
#    → content/yonlendirmeler.json
#    → public/uploads/... (görseller, --indir ile)
```

"oneri" sütunu yalnızca bir başlangıç noktasıdır: trafik alan yazılar için "tasi", şablon bültenler ve kısa yazılar için "sil" önerir. Son kararı siz verirsiniz.

## Yayına almadan önce her yazı için

Aktarılan yazılar `draft: true` ile gelir ve yayında görünmez. Her birini açıp:

- Başlığı ve açıklamayı kontrol edin; eski tarihli verileri güncelleyin ya da "güncellendi" notu düşün.
- Başka sitelerden alınmış veya yapay zekâyla yeniden yazılmış haber metinlerini yayına almayın; bunları "sil" yapın.
- Kaynakları yazının sonuna ekleyin, `author:` alanına gerçek yazarın adını yazın.
- Hazır olunca `draft: true` satırını silin.

Kategori eşleştirmesi `scripts/wp/kategori-esleme.json` dosyasındadır; WordPress kategorileriniz farklıysa önce bunu düzenleyin. Var olan bir `.md` dosyasının üzerine yazılmaz; betiği tekrar çalıştırmak güvenlidir.

## Yayından sonra

- Search Console'a yeni site haritasını (`/sitemap.xml`) gönderin.
- İlk haftalarda Search Console → Sayfalar raporunda 404 hatalarını izleyin; trafik alan bir adres atlanmışsa envantere ekleyip aktarımı yeniden çalıştırın.
- Yönlendirmeleri en az bir yıl kaldırmayın.
