# Denge ölçümü (24 Aralık 2026)

Yedi yol ve bir de "yalnız zaman geçirme" (D1); her biri 200 hayat ve 180 gün, toplam 1.600 hayat. Bir de 24'er hayat iki yıl yaşandı. Sayılar
D3'ün (okul ve askerlik) kurallarıyladır; ilk beş yol D2'deki tabloyla kuruşu kuruşuna aynıdır, çünkü okul ve şube onlara dokunmaz. Ölçülen hayatların hepsi kadındır:
kimse yarım yılda askere çağrılıp ölçüyü bozmasın diye (askerlik ayrı ölçülür, aşağıda). Hayatları `src/games/social-engine/tests/lives.ts`'teki
botlar yaşar: insanın kullandığı kapılardan geçer, telefonu, tezgâhları ve konuşma seçeneklerini kullanırlar; dünyayı elle
değiştirmezler. Aynı tohumda bütün yollar aynı kişi olarak, aynı günde ve aynı parayla başlar.

- **Dürüst iş:** emanet, paket, kurye, vardiya, balık, Salı pazarı.
- **Ticaret:** Elden'den alıp onarıp satma, bir de pazar tezgâhı.
- **Suç:** cüzdan, gece yarısı dükkân kasası, haraç, tayfa, gece paketi; aranınca saklanır, avukat tutar.
- **Kumar:** gündüz iş; kazandığının üçte birini gece masaya götürür, öğlen at yarışına oynar.
- **Karışık:** gündüz dürüst iş; mahalle unuttuğunda gece yarısı bir kasa.
- **Kadrolu iş** (D2): ilan görür, görüşmeye gider, işe girer, hiç aksatmaz; mesai dışında gündelik iş yapar.
- **Kurs, sonra iş** (D3): aynı kişi, muhasebe programına yazılır (₺281 kayıt, ayda ₺117), üç akşam derse gider, sınavı geçince büroya elemandan girer.
- **Yalnız zaman geçirme:** düzeni bir kez kurar ("Dengeli", davetlere karakter bakar), sonra hep "Aya geç" der; hiçbir şeye elle karışmaz.

## Altı ay

Varlık = cep, hesap, yatırım, araç, ev ve dükkândaki mal; borçlar düşülür. Sütunlar ortanca hayattır.

| Yol | Hayat | 30. gün | 60. gün | 90. gün | 120. gün | 150. gün | 180. gün | En kötü onda biri | En iyi onda biri | İlk kira ödendi | Vaktinde | İçeride geçen gün | Tutuklanma | Moral | Sağlık |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Dürüst iş | 200 | ₺2.602 | ₺4.004 | ₺4.099 | ₺7.209 | ₺10.190 | ₺13.595 | ₺6.515 | ₺18.770 | %100 | %100 | 0 | 0,0 | 89 | 100 |
| Ticaret | 200 | ₺2.866 | ₺5.018 | ₺7.221 | ₺12.573 | ₺17.891 | ₺22.657 | ₺16.119 | ₺28.515 | %100 | %100 | 0 | 0,0 | 84 | 100 |
| Suç | 200 | ₺2.817 | ₺1.864 | ₺3.639 | ₺5.755 | ₺8.573 | ₺11.195 | ₺4.755 | ₺21.500 | %96 | %74 | 90 | 4,2 | 28 | 50 |
| Kumar | 200 | −₺902 | −₺1.846 | −₺2.200 | −₺2.592 | −₺2.609 | −₺2.439 | −₺3.479 | −₺813 | %22 | %8 | 50 | 2,5 | 0 | 79 |
| Karışık | 200 | ₺3.556 | ₺5.775 | ₺6.995 | ₺10.244 | ₺12.799 | ₺15.985 | ₺9.396 | ₺24.947 | %99 | %78 | 73 | 3,4 | 32 | 63 |
| Kadrolu iş | 200 | ₺2.405 | ₺4.092 | ₺5.077 | ₺7.373 | ₺9.822 | ₺12.516 | ₺8.660 | ₺17.992 | %100 | %100 | 0 | 0,0 | 99 | 100 |
| Kurs, sonra iş | 200 | ₺2.017 | ₺3.332 | ₺5.254 | ₺6.252 | ₺9.024 | ₺12.169 | ₺8.323 | ₺16.505 | %100 | %100 | 0 | 0,0 | 100 | 100 |
| Yalnız zaman geçirme | 200 | ₺2.746 | ₺4.947 | ₺7.462 | ₺10.119 | ₺12.701 | ₺15.173 | ₺14.469 | ₺18.617 | %100 | %100 | 0 | 0,0 | 100 | 100 |

- Dürüst oyuncunun ilk kirasını ödediği hayatlar: %100 (istenen en az %80).
- 180. günde en çok kazandıran yol Ticaret, ikinci Karışık: 1,42 kat (istenen en çok 2).
- Kadrolu işi olan 180. günde gündelik dürüst işin 0,92 katındadır (istenen 0,8–1,3). İlk aylarda geridedir, çünkü maaş ayın sonunda gelir ve
  deneme süresinde herkes en alt basamaktadır.
- Kursa giden, gitmeyenin 60. günde 0,81, 180. günde 0,97 katındadır: harcı ve akşamları ilk aylarda ödenir, karşılığı sonra gelir.
- Yalnız zaman geçiren hayat 180. günde ₺15.173: elle oynanan dürüst işin 1,12 katı, Ticaretin 0,67 katı. Elle oynayan bu yarım yılda
  ₺7.000 kadarını ehliyete ve scooter'a yatırır; beşinci aydan sonra her ay daha çok kazanır ve ilk yılın sonunda öne geçer (aşağıdaki tablo).
  Yalnız 90. günde bir ara en öndedir (₺7.462'ye karşı Ticaret ₺7.221), çünkü ötekiler tam o sırada araca ve mala para bağlar; ölçülen
  öteki günlerin hiçbirinde değildir. Teslimat işini tekerlekliye daha az saymak denendi (8 hayat); farkı kapatmadı, alınmadı.
- Ayda binde dört olasılıkla memleketten miras kalır (₺20–120 bin). En yüksek varlıklar bunlardır, ortancaları değiştirmez.

## İki yıl

Aynı botlar, 24'er hayat. Uzun yaşayınca sıralama oturur.

| Yol | 180. gün | 360. gün | 540. gün | 720. gün | En kötü onda biri | En iyi onda biri |
|---|---:|---:|---:|---:|---:|---:|
| Dürüst iş | ₺13.625 | ₺28.536 | ₺47.557 | ₺58.627 | ₺52.252 | ₺75.586 |
| Ticaret | ₺23.287 | ₺52.214 | ₺82.356 | ₺109.394 | ₺96.704 | ₺119.022 |
| Suç | ₺12.540 | ₺24.690 | ₺38.921 | ₺53.515 | ₺42.137 | ₺123.935 |
| Kumar | −₺2.229 | −₺1.875 | −₺387 | ₺209 | −₺1.617 | ₺43.509 |
| Karışık | ₺15.298 | ₺33.936 | ₺58.287 | ₺75.076 | ₺58.702 | ₺91.287 |
| Kadrolu iş | ₺12.236 | ₺29.063 | ₺50.174 | ₺67.775 | ₺58.097 | ₺76.047 |
| Kurs, sonra iş | ₺12.810 | ₺29.278 | ₺53.948 | ₺75.298 | ₺68.297 | ₺101.972 |
| Yalnız zaman geçirme | ₺15.229 | ₺28.347 | ₺43.885 | ₺57.140 | ₺56.122 | ₺60.911 |

- Kadrolu iş ilk yılın sonunda gündelik dürüst işi yakalar, iki yılda 1,16 katına çıkar. İşini hiç aksatmayanların %88'i ilk yılda bir basamak
  yükselir (istenen en az %70).
- **Muhasebe kursu** (24'er hayat): 60. günde gitmeyenin 0,83 katında, ilk yılın sonunda başa baş (1,01), iki yılda 1,11 katında. Harcını iki yılda fazlasıyla çıkarır ama tek yol
  değildir: fırında belgesiz ustalığa çıkan, belgeli muhasebeciyle aynı ücreti (₺2.933) alır.
- Yalnız zaman geçiren hayat ilk yılın sonunda elle oynanan dürüst işin 0,99, ikinci yılın sonunda 0,97 katındadır.
- Ticaret iki yılda ikincinin (Kurs, sonra iş) 1,45 katıdır (istenen en çok 2).

## Askerlik

Yüz genç erkek (22 yaşında, lokantada on üç aydır kadrolu, bir sevgilisi var) sevk gününden terhise kadar dakika dakika yaşandı (`SE_N=100`, `tests/school.test.ts`):

- **Hepsi döndü.** On iki ayda ortalama ayda bir şey oldu; on dört ayrı kışla an'ının hepsi görüldü. Kimse aç kalmadı, sağlığı ya da morali dibe vurmadı.
- **Sevgili:** 53'ü bekledi, 47'si ayrıldı. Yakın olan bekliyor, yeni olan beklemiyor.
- **İş:** kıdem tazminatı giderken ödenir. Dönenlerin 51'i eski işine geri çağrıldı; ustasının memnun olduğu kişi yarısıydı.
- **Ev:** odayı boşaltan borçsuz döner, kirayı bankadan ödeten de. Hiçbir şey yapmadan giden borçla, icrayla ya da evsiz döner.
- **Bedelli** (Ağustos 2018 ve Haziran 2019'dan sonra): ₺15.000 ya da ₺31.343'ten başlayan para; yirmi bir gün ya da bir ay. İki yıllık birikimi götürür.


## İlk beş hafta

Aynı botlar, 60'ar hayat. Bu tablo D2'dendir (D3 bu yollara dokunmadı). Varlık değil, **ilk sabahtan beri kazanılan** yazar.

| Yol | Hayat | 7. gün | 14. gün | 21. gün | 28. gün | 35. gün | En kötü onda biri | En iyi onda biri | İlk kira ödendi | Vaktinde | İçeride geçen gün | Tutuklanma | Moral | Sağlık |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Dürüst iş | 60 | ₺673 | ₺306 | ₺1.031 | ₺1.740 | ₺2.319 | −₺465 | ₺2.576 | %100 | %100 | 0 | 0,0 | 91 | 100 |
| Ticaret | 60 | ₺656 | ₺324 | ₺1.134 | ₺1.900 | ₺2.123 | ₺1.055 | ₺2.620 | %100 | %100 | 0 | 0,0 | 89 | 100 |
| Suç | 60 | ₺2.135 | ₺2.227 | ₺2.081 | ₺1.116 | ₺962 | −₺1.400 | ₺4.299 | %83 | %68 | 12 | 1,0 | 24 | 88 |
| Kumar | 60 | −₺468 | −₺1.638 | −₺1.591 | −₺1.456 | −₺1.411 | −₺5.137 | −₺593 | %17 | %3 | 0 | 0,0 | 10 | 62 |
| Karışık | 60 | ₺2.103 | ₺1.460 | ₺1.854 | ₺2.162 | ₺2.535 | ₺132 | ₺4.023 | %93 | %73 | 8 | 0,7 | 76 | 73 |
| Kadrolu iş | 60 | ₺511 | −₺218 | ₺1.079 | ₺1.504 | ₺1.860 | ₺985 | ₺2.079 | %100 | %100 | 0 | 0,0 | 97 | 100 |
| Yalnız zaman geçirme | 60 | ₺682 | ₺327 | ₺1.054 | ₺1.782 | ₺2.507 | ₺2.383 | ₺2.669 | %100 | %100 | 0 | 0,0 | 100 | 100 |

- Suçun kazandırdığı, dürüst işin kaç katı: 1. hafta 3,2, 2. hafta 7,3 (kira haftası; dürüst olanın elinde az kalır), 3. hafta 2,0, 4. hafta 0,6, 5. hafta 0,4.

## İstenenler ve sonuç

| İstenen | Sonuç |
|---|---|
| Dürüst oyuncu ilk ay kirasını tohumların en az %80'inde öder | %100'ünde öder |
| Hiçbir yol ötekilerin hepsini iki kattan fazla ezmez | En çok kazandıran Ticaret, ikincinin 1,42 katı; iki yılda 1,45 |
| Sürekli zaman geçirmek en kârlı yol olmaz (D1) | 180. günde Ticaretin 0,67, iki yılda 0,52 katı; yalnız 90. günde yüzde 3 önde |
| Kadrolu iş ölü seçenek olmaz (D2) | 180. günde dürüst işin 0,92, iki yılda 1,16 katı; aksatmayanın %88'i bir yılda yükselir |
| Belge masrafını iki yılda çıkarır, ilk aylarda geride bırakır (D3) | 60. günde 0,81, 180. günde 0,97, iki yılda 1,11 |
| Suç hızlı ama bedelli | İlk üç hafta dürüst işin en az iki katını kazandırır, dördüncü haftada geride kalır; yarım yılın 90 günü içeride geçer |
| Sonsuz para döngüsü yok | `tests/loops.test.ts` bütün tezgâhlarda ikişerli bütün basışları ve aynı şeye otuz kez basmayı dener; hiçbiri zaman ya da emek harcamadan para bırakmaz |

## Yeniden ölçmek

GitHub'da on makine paylaşır, yarım saat kadar sürer ve hiç kendi kendine başlamaz: Actions → **SOCIAL ENGINE balance** → *Run workflow*
(`.github/workflows/social-engine-balance.yml`); tablo koşunun özet sayfasındadır. Tek makinede:

```
node scripts/social-engine/balance.mjs all 200 180    # altı aylık tablo; saatler sürer, yarıda kalırsa kaldığı yerden sürer
node scripts/social-engine/balance.mjs all 60 35      # ilk beş hafta, hafta hafta
node scripts/social-engine/balance.mjs all 24 730     # iki yıl
```

Aynı tohum her makinede aynı hayatı verir: bu ölçümün 772 hayatı iki ayrı makinede oynandı, hepsi kuruşu kuruşuna aynı çıktı.
