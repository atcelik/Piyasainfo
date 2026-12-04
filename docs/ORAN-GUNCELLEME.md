# Resmi oranların güncellenmesi

Tüm araçlar ve "Resmi oranlar" sayfası tek bir dosyadan beslenir: `content/resmi-oranlar.json`. Değer değiştiğinde yalnızca bu dosya güncellenir, `kontrol` tarihi bugüne alınır ve yayına alınır. Doğrulanmamış değer girmeyin; her değeri resmi kaynağından (Resmî Gazete, TÜİK, TCMB, BDDK, SGK, Hazine ve Maliye Bakanlığı) kontrol edin.

## Takvim

| Ne zaman | Ne | JSON anahtarı |
|---|---|---|
| Her ayın 3'ü (TÜİK enflasyonu) | Kira artış üst sınırı: listenin başına yeni ay | `kira.aylar` |
| Her ayın 3'ü | Aylık TÜFE (emekli zammı için) | `enflasyon.aylar` |
| Her ayın 3'ü | Yıl içi birikimli TÜFE (enflasyon aracı); ocakta geçen yılın aralık/aralık oranı `yillar` listesine eklenir | `enflasyonYillik` |
| Her ay sonu (TCMB) | Kredi kartı azami faizleri | `kartFaiz` |
| Ocak ve temmuz başı | Emekli zammı kesin oranı | `emekliZammi.kesinOran`, sonraki dönem için `donem` ve `aylar` |
| Ocak ve temmuz başı | Kıdem tazminatı tavanı: listenin başına yeni dönem | `kidemTavani.donemler` |
| Yılbaşı | Gelir vergisi dilimleri (ücret ve ücret dışı) | `gelirVergisi.dilimler`, `gelirVergisiUcretDisi.dilimler` |
| Karar çıktıkça | KDV oranları | `kdv` |
| Yılbaşı (veya ara zam) | Asgari ücret, SGK alt/üst sınır | `asgariUcret`, `sgk.pekAlt`, `sgk.pekUst` |
| Karar çıktıkça | Asgari ödeme oranları, mevduat stopajı, KKDF/BSMV | `kartAsgariOdeme`, `mevduatStopaji`, `krediVergi` |

## Ocak 2027 kontrol listesi

- [ ] 5 Ocak: aralık TÜFE → `enflasyon.aylar` içinde `2026-12`; emekli zammı kesinleşince `emekliZammi.kesinOran`
- [ ] Ocak kira oranı → `kira.aylar` başına `2027-01`
- [ ] 2027 gelir vergisi tarifesi (Aralık sonu Resmî Gazete) → `gelirVergisi`, `gelirVergisiUcretDisi`
- [ ] 2026 yıllık enflasyonu → `enflasyonYillik.yillar` sonuna; `yilIci` ocak verisiyle 2027'ye geçer
- [ ] 2027 asgari ücret → `asgariUcret`; SGK taban ve tavanı → `sgk`
- [ ] Ocak 2027 kıdem tavanı → `kidemTavani.donemler` başına
- [ ] Maaş aracı ve yazılardaki "2026" ifadelerini güncelleyin (`content/blog/brutten-nete-maas-nasil-hesaplanir.md` vb.)
- [ ] `npm test` (testler 2026 değerleriyle yazıldı; yeni değerlere göre beklenen sonuçları güncelleyin)
