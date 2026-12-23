# Denge ölçümü (23 Aralık 2026)

Beş yol ve bir de "yalnız zaman geçirme" (D1); her biri 200 hayat ve 180 gün, toplam 1.200 hayat. Hayatları `src/games/social-engine/tests/lives.ts`'teki
botlar yaşar: insanın kullandığı kapılardan geçer, telefonu, tezgâhları ve konuşma seçeneklerini kullanırlar; dünyayı elle
değiştirmezler. Aynı tohumda bütün yollar aynı kişi olarak, aynı günde ve aynı parayla başlar.

- **Dürüst iş:** emanet, paket, kurye, vardiya, balık, Salı pazarı.
- **Ticaret:** Elden'den alıp onarıp satma, bir de pazar tezgâhı.
- **Suç:** cüzdan, gece yarısı dükkân kasası, haraç, tayfa, gece paketi; aranınca saklanır, avukat tutar.
- **Kumar:** gündüz iş; kazandığının üçte birini gece masaya götürür, öğlen at yarışına oynar.
- **Karışık:** gündüz dürüst iş; mahalle unuttuğunda gece yarısı bir kasa.
- **Yalnız zaman geçirme:** düzeni bir kez kurar ("Dengeli", davetlere karakter bakar), sonra hep "Aya geç" der; hiçbir şeye elle karışmaz.

## Altı ay

Varlık = cep, hesap, yatırım, araç, ev ve dükkândaki mal; borçlar düşülür. Sütunlar ortanca hayattır.

| Yol | Hayat | 30. gün | 60. gün | 90. gün | 120. gün | 150. gün | 180. gün | En kötü onda biri | En iyi onda biri | İlk kira ödendi | Vaktinde | İçeride geçen gün | Tutuklanma | Moral | Sağlık |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Dürüst iş | 200 | ₺3.367 | ₺5.714 | ₺11.054 | ₺16.552 | ₺21.711 | ₺27.436 | ₺20.148 | ₺34.376 | %100 | %100 | 0 | 0,0 | 93 | 100 |
| Ticaret | 200 | ₺3.798 | ₺6.480 | ₺13.657 | ₺20.822 | ₺27.977 | ₺34.976 | ₺29.660 | ₺41.835 | %100 | %100 | 0 | 0,0 | 87 | 100 |
| Suç | 200 | ₺2.650 | ₺1.939 | ₺3.772 | ₺6.441 | ₺8.580 | ₺11.917 | ₺4.932 | ₺23.710 | %98 | %78 | 88 | 4,1 | 23 | 50 |
| Kumar | 200 | −₺723 | −₺904 | −₺1.100 | −₺1.422 | −₺1.532 | −₺1.186 | −₺2.874 | ₺458 | %47 | %17 | 44 | 2,0 | 13 | 86 |
| Karışık | 200 | ₺4.215 | ₺8.222 | ₺11.131 | ₺16.563 | ₺20.259 | ₺23.715 | ₺15.496 | ₺34.327 | %99 | %79 | 69 | 3,1 | 36 | 73 |
| Yalnız zaman geçirme | 200 | ₺4.077 | ₺7.408 | ₺10.793 | ₺14.152 | ₺17.501 | ₺20.781 | ₺20.094 | ₺24.156 | %100 | %100 | 0 | 0,0 | 100 | 100 |

- Dürüst oyuncunun ilk kirasını ödediği hayatlar: %100 (istenen en az %80).
- 180. günde en çok kazandıran yol Ticaret, ikinci Dürüst iş: 1,27 kat (istenen en çok 2).
- Yalnız zaman geçiren hayat 180. günde ₺20.781: elle oynanan dürüst işin 0,76 katı. İlk iki ay önde gider (60. günde
  ₺7.408'e ₺5.714), çünkü elle oynayan o sırada ehliyete ve scooter'a para yatırır; üçüncü aydan sonra kurye işi arayı açar. Ölçülen hiçbir
  günde en kârlı yol değildir: 30. ve 60. günde Karışık, 90. günden sonra Ticaret öndedir.
- Ayda binde dört olasılıkla memleketten miras kalır (₺20–120 bin). En yüksek varlıklar bunlardır, ortancaları değiştirmez.

## İlk beş hafta

Aynı botlar, 60'ar hayat. Bu tabloda varlık değil, **ilk sabahtan beri kazanılan** yazar.

| Yol | Hayat | 7. gün | 14. gün | 21. gün | 28. gün | 35. gün | En kötü onda biri | En iyi onda biri | İlk kira ödendi | Vaktinde | İçeride geçen gün | Tutuklanma | Moral | Sağlık |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Dürüst iş | 60 | ₺1.024 | ₺974 | ₺2.063 | ₺2.347 | ₺3.486 | ₺2.043 | ₺3.784 | %100 | %100 | 0 | 0,0 | 92 | 100 |
| Ticaret | 60 | ₺997 | ₺913 | ₺1.972 | ₺2.594 | ₺3.983 | ₺2.054 | ₺4.374 | %100 | %100 | 0 | 0,0 | 92 | 100 |
| Suç | 60 | ₺2.273 | ₺2.085 | ₺2.189 | ₺1.619 | ₺826 | −₺1.300 | ₺6.065 | %87 | %77 | 10 | 0,9 | 26 | 88 |
| Kumar | 60 | −₺277 | −₺1.480 | −₺1.344 | −₺1.302 | −₺1.341 | −₺4.564 | −₺100 | %35 | %18 | 0 | 0,0 | 29 | 67 |
| Karışık | 60 | ₺2.781 | ₺2.024 | ₺2.313 | ₺2.699 | ₺2.689 | ₺1.230 | ₺6.213 | %92 | %72 | 9 | 0,7 | 61 | 61 |
| Yalnız zaman geçirme | 60 | ₺1.018 | ₺940 | ₺2.001 | ₺3.043 | ₺4.063 | ₺3.871 | ₺4.267 | %100 | %100 | 0 | 0,0 | 100 | 100 |

- Suçun kazandırdığı, dürüst işin kaç katı: 1. hafta 2,2, 2. hafta 2,1, 3. hafta 1,1, 4. hafta 0,7, 5. hafta 0,2.

## İstenenler ve sonuç

| İstenen | Sonuç |
|---|---|
| Dürüst oyuncu ilk ay kirasını tohumların en az %80'inde öder | %100'ünde öder |
| Hiçbir yol ötekilerin hepsini iki kattan fazla ezmez | En çok kazandıran Ticaret, ikincinin (Dürüst iş) 1,27 katı |
| Sürekli zaman geçirmek en kârlı yol olmaz (D1) | Dürüst işin 0,76, Ticaretin 0,59 katı |
| Suç hızlı ama bedelli | İlk iki hafta dürüst işin iki katı kadar kazandırır, dördüncü haftada geride kalır; yarım yılın 88 günü içeride geçer |
| Sonsuz para döngüsü yok | `tests/loops.test.ts` bütün tezgâhlarda ikişerli bütün basışları ve aynı şeye otuz kez basmayı dener; hiçbiri zaman ya da emek harcamadan para bırakmaz |

## Yeniden ölçmek

GitHub'da on makine paylaşır, yarım saat kadar sürer ve hiç kendi kendine başlamaz: Actions → **SOCIAL ENGINE balance** → *Run workflow*
(`.github/workflows/social-engine-balance.yml`); tablo koşunun özet sayfasındadır. Tek makinede:

```
node scripts/social-engine/balance.mjs all 200 180    # altı aylık tablo; saatler sürer, yarıda kalırsa kaldığı yerden sürer
node scripts/social-engine/balance.mjs all 60 35      # ilk beş hafta, hafta hafta
```

Aynı tohum her makinede aynı hayatı verir: bu ölçümün 772 hayatı iki ayrı makinede oynandı, hepsi kuruşu kuruşuna aynı çıktı.
