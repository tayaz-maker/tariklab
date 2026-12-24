# Denge ölçümü (24 Aralık 2026)

Sekiz yol ve bir de "yalnız zaman geçirme" (D1); her biri 200 hayat ve 180 gün, toplam 1.800 hayat. Bir de 24'er hayat iki yıl yaşandı. Sayılar
D4a'nın (dükkân) kurallarıyladır. Eski yollar D3'tekinden biraz oynadı: haritaya giren köşkün çevresinden dolaşılıyor, scooter kullanan bot da artık tramvaya
yol veriyor ve hastaneye daha az gidiyor. Ölçülen hayatların hepsi kadındır: kimse yarım yılda askere çağrılıp ölçüyü bozmasın diye (askerlik ayrı ölçülür, aşağıda).
Hayatları `src/games/social-engine/tests/lives.ts`'teki botlar yaşar: insanın kullandığı kapılardan geçer, telefonu, tezgâhları ve konuşma seçeneklerini
kullanırlar; dünyayı elle değiştirmezler. Aynı tohumda bütün yollar aynı kişi olarak, aynı günde ve aynı parayla başlar.

- **Dürüst iş:** emanet, paket, kurye, vardiya, balık, Salı pazarı.
- **Ticaret:** Elden'den alıp onarıp satma, bir de pazar tezgâhı.
- **Suç:** cüzdan, gece yarısı dükkân kasası, haraç, tayfa, gece paketi; aranınca saklanır, avukat tutar.
- **Kumar:** gündüz iş; kazandığının üçte birini gece masaya götürür, öğlen at yarışına oynar.
- **Karışık:** gündüz dürüst iş; mahalle unuttuğunda gece yarısı bir kasa.
- **Kadrolu iş** (D2): ilan görür, görüşmeye gider, işe girer, hiç aksatmaz; mesai dışında gündelik iş yapar.
- **Kurs, sonra iş** (D3): aynı kişi, muhasebe programına yazılır (₺281 kayıt, ayda ₺117), üç akşam derse gider, sınavı geçince büroya elemandan girer.
- **Esnaf** (D4a): gündelik işle para biriktirir, sermayesi denkleşince bir dükkân açar ve içinde durur; haftada bir rafına, tabelasına, ilanına bakar. Hangi dükkân olduğu
  tohuma bağlıdır: bakkal, kafe, büfe, lokanta, kırtasiye, tamir, internet kafe sırayla.
- **Yalnız zaman geçirme:** düzeni bir kez kurar ("Dengeli", davetlere karakter bakar), sonra hep "Aya geç" der; hiçbir şeye elle karışmaz.

## Altı ay

Varlık = cep, hesap, yatırım, araç, ev ve dükkândaki mal; borçlar düşülür. Sütunlar ortanca hayattır.

| Yol | Hayat | 30. gün | 60. gün | 90. gün | 120. gün | 150. gün | 180. gün | En kötü onda biri | En iyi onda biri | İlk kira ödendi | Vaktinde | İçeride geçen gün | Tutuklanma | Moral | Sağlık |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Dürüst iş | 200 | ₺2.578 | ₺4.054 | ₺5.106 | ₺8.355 | ₺11.955 | ₺15.219 | ₺8.287 | ₺20.758 | %100 | %100 | 0 | 0,0 | 92 | 100 |
| Ticaret | 200 | ₺2.907 | ₺5.162 | ₺8.401 | ₺13.022 | ₺18.232 | ₺23.988 | ₺17.932 | ₺29.631 | %100 | %100 | 0 | 0,0 | 86 | 100 |
| Suç | 200 | ₺2.948 | ₺1.688 | ₺3.669 | ₺6.102 | ₺9.023 | ₺11.815 | ₺4.967 | ₺23.484 | %97 | %76 | 87 | 3,9 | 22 | 54 |
| Kumar | 200 | −₺923 | −₺1.898 | −₺2.200 | −₺2.547 | −₺2.376 | −₺2.372 | −₺3.419 | −₺772 | %19 | %5 | 49 | 2,5 | 0 | 84 |
| Karışık | 200 | ₺3.872 | ₺7.384 | ₺8.709 | ₺12.354 | ₺14.935 | ₺18.110 | ₺10.624 | ₺25.430 | %100 | %80 | 72 | 3,4 | 36 | 61 |
| Kadrolu iş | 200 | ₺2.371 | ₺4.177 | ₺5.449 | ₺7.496 | ₺10.372 | ₺13.125 | ₺9.474 | ₺17.504 | %100 | %100 | 0 | 0,0 | 99 | 100 |
| Kurs, sonra iş | 200 | ₺2.022 | ₺3.278 | ₺5.309 | ₺6.323 | ₺9.187 | ₺12.586 | ₺8.547 | ₺15.128 | %100 | %100 | 0 | 0,0 | 100 | 100 |
| Esnaf | 200 | ₺2.664 | ₺5.012 | ₺6.029 | ₺9.702 | ₺18.220 | ₺24.517 | ₺13.524 | ₺33.418 | %100 | %100 | 0 | 0,0 | 99 | 100 |
| Yalnız zaman geçirme | 200 | ₺2.736 | ₺4.950 | ₺7.474 | ₺10.024 | ₺12.606 | ₺15.152 | ₺14.434 | ₺18.909 | %100 | %100 | 0 | 0,0 | 100 | 100 |

- Dürüst oyuncunun ilk kirasını ödediği hayatlar: %100 (istenen en az %80).
- 180. günde en çok kazandıran yol Esnaf, ikinci Ticaret: 1,02 kat (istenen en çok 2).
- Kadrolu işi olan 180. günde gündelik dürüst işin 0,86 katındadır (istenen 0,8–1,3). İlk aylarda geridedir, çünkü maaş ayın sonunda gelir ve
  deneme süresinde herkes en alt basamaktadır.
- Kursa giden, gitmeyenin 60. günde 0,78, 180. günde 0,96 katındadır: harcı ve akşamları ilk aylarda ödenir, karşılığı sonra gelir.
- **Esnaf** 60. günle 90. gün arasında yerinde sayar (biriktirdiği dükkâna gömülür), 180. günde dürüst işin 1,61, Ticaretin 1,02 katındadır.
- Yalnız zaman geçiren hayat 180. günde ₺15.152: elle oynanan dürüst işin 1,00 katı, Esnaf yolunun 0,62 katı. Elle oynayan bu yarım yılda ₺7.000 kadarını
  ehliyete ve scooter'a yatırır; sonra her ay daha çok kazanır (aşağıdaki tablo).
- Ayda binde dört olasılıkla memleketten miras kalır (₺20–120 bin). En yüksek varlıklar bunlardır, ortancaları değiştirmez.

## İki yıl

Aynı botlar, 24'er hayat. Uzun yaşayınca sıralama oturur.

| Yol | 180. gün | 360. gün | 540. gün | 720. gün | En kötü onda biri | En iyi onda biri |
|---|---:|---:|---:|---:|---:|---:|
| Dürüst iş | ₺15.214 | ₺32.336 | ₺52.921 | ₺68.355 | ₺55.497 | ₺75.363 |
| Ticaret | ₺24.579 | ₺54.922 | ₺86.862 | ₺117.818 | ₺104.413 | ₺174.442 |
| Suç | ₺14.225 | ₺36.685 | ₺58.094 | ₺75.257 | ₺43.222 | ₺143.979 |
| Kumar | −₺2.128 | −₺2.133 | −₺553 | −₺872 | −₺1.478 | ₺60.357 |
| Karışık | ₺18.301 | ₺37.132 | ₺63.805 | ₺85.689 | ₺72.501 | ₺96.231 |
| Kadrolu iş | ₺13.580 | ₺30.081 | ₺51.710 | ₺69.329 | ₺56.779 | ₺122.711 |
| Kurs, sonra iş | ₺11.695 | ₺29.422 | ₺51.759 | ₺74.587 | ₺65.469 | ₺83.958 |
| Esnaf | ₺24.892 | ₺44.837 | ₺78.405 | ₺102.894 | ₺55.943 | ₺130.275 |
| Yalnız zaman geçirme | ₺15.047 | ₺28.221 | ₺43.437 | ₺56.756 | ₺55.574 | ₺60.853 |

- Kadrolu iş iki yılda gündelik dürüst işin 1,01 katındadır. İşini hiç aksatmayanların %83'i ilk yılda bir basamak yükselir (istenen en az %70).
- **Muhasebe kursu:** ilk yılın sonunda gitmeyenin 0,98, iki yılda 1,08 katında. Harcını iki yılda çıkarır ama tek yol değildir: fırında belgesiz ustalığa çıkan,
  belgeli muhasebeciyle aynı ücreti (₺2.933) alır.
- **Esnaf** iki yılda dürüst işin 1,51, Ticaretin 0,87 katındadır.
- Yalnız zaman geçiren hayat ilk yılın sonunda elle oynanan dürüst işin 0,87, ikinci yılın sonunda 0,83 katındadır.
- İki yılda en çok kazandıran Ticaret, ikinci Esnaf: 1,15 kat (istenen en çok 2).

## Dükkânlar (D4a)

İlk dört sütun bir ayda kalandır: aynı dükkân, dört hayat, yetmiş beş gün, dört ayrı sahip. Son iki sütun esnaf botunun varlığıdır (ortanca).

| Dükkân | Açılışı | Hep tezgâhta | Eleman, günde üç saat sen | Eleman, kırk beş dakika uğramak | Eleman, hiç uğramadan | Botun yarım yılı | Botun iki yılı |
|---|---:|---:|---:|---:|---:|---:|---:|
| Bakkal | ₺5.658 | ₺2.250 | ₺50 | ₺30 | −₺410 | ₺16.056 | ₺60.931 |
| Kafe | ₺7.092 | ₺3.520 | ₺1.200 | ₺750 | −₺720 | ₺28.038 | ₺121.288 |
| Büfe (meydandaki köşk) | ₺4.689 | ₺1.520 | −₺580 | −₺670 | −₺1.070 | ₺13.714 | ₺61.751 |
| Ev yemekleri | ₺6.481 | ₺2.610 | ₺420 | −₺280 | −₺1.930 | ₺27.307 | ₺127.104 |
| Kırtasiye | ₺6.626 | ₺2.110 | −₺210 | −₺780 | −₺1.810 | ₺32.168 | ₺130.309 |
| Tamir atölyesi | ₺3.954 | ₺2.940 | −₺1.110 | −₺1.090 | −₺1.150 | ₺24.148 | ₺84.628 |
| İnternet kafe | ₺9.299 | ₺3.020 | ₺940 | ₺780 | ₺120 | ₺14.200 | ₺55.208 |
| Ders stüdyosu | ₺4.113 | ₺3.600 | ₺830 | ₺150 | −₺980 | – | – |

- **Dükkân sahibine bakar.** Tezgâhta kendin durursan sekizi de geçindirir. Eleman tutup günde üç saat duran, elemanın ücretini çıkarır ve başka işe vakit bulur; beş dükkânda
  üstüne para da kalır. Hiç uğramayan en iyi ihtimalle başa baş kalır: kimse bir şey yapmadan kazanmaz.
- Sermaye bir ayla üç ay arasında geri gelir.
- Kırtasiyenin mevsimi eylüldür; botun yarım yılı oraya denk geldiği için yüksek görünür.
- **Ölçerken bulunan ve düzeltilen hatalar.** İlk ölçümde bakkal ve büfe iki ayda batıyor, internet kafe iki yılda sermayesini zor çıkarıyordu. Nedenleri: ayın yirmi beşinde açılan
  dükkâna beş gün sonra bir aylık fatura çıkması; ödenemeyen faturanın kasada para birikse bile beklemesi; biriken kasanın yarısının bir gecede çalınması; paradan fazla sipariş
  verilip kamyonun geri dönmesi. Dördü de düzeldi, dört zayıf dükkânın işi biraz arttı. Artık iki yılın sonunda yedi dükkânın yedisi de dürüst işin en az 0,8 katındadır.

## Mülk ve evden iş (D4b)

Beş hayat, her birinde yedi ayrı yer (bodrumdan 3+1'e, dükkân ve ofis), bir yıl dakika dakika. Bakan sahip arızayı hemen ustaya söyler ve kiracısını seçer; bakmayan ilk gelene verir,
hiçbir şey yaptırmaz.

| Sahip | Net kira (yılda, değerin yüzdesi) | Yıl sonunda yerin hâli (sokağın fiyatına göre) | Kaçan kiracı (35 yerde) |
|---|---:|---:|---:|
| Bakan | %4,6–4,7 | %99 | 0 |
| Bakmayan | %4,2–4,7 | %90–96 | 16 |

- Kira yılda değerin yüzde beşi kadardır; bankadaki vadeli hesap yüzde on bir getirir. Mülkün kazancı fiyatının artmasındadır (bu bir yılda yüzde 10–15), o da satılana kadar kâğıt üstündedir.
- Alıp baştan aşağı yeniletip hemen satmak her yerde zarardır.
- **Evden iş** (sekiz hayat, dört ay, düzen kendi yaşar; ortanca para): evde iş yapmayan ₺5.909; bilgisayar ₺7.708 (aletin fiyatı ₺1.450, işi düzensizdir), dikiş makinesi ₺8.397 (₺620), masada ders ve günlük yazı ₺11.066 (₺420). Hepsi gündüz işinin üstüne gelir. Aletini masa iki haftada, dikiş makinesi bir ayda, bilgisayar üç ayda çıkarır.

## Askerlik

Yüz genç erkek (22 yaşında, lokantada on üç aydır kadrolu, bir sevgilisi var) sevk gününden terhise kadar dakika dakika yaşandı (`SE_N=100`, `tests/school.test.ts`):

- **Hepsi döndü.** On iki ayda ortalama ayda bir şey oldu; on dört ayrı kışla an'ının hepsi görüldü. Kimse aç kalmadı, sağlığı ya da morali dibe vurmadı.
- **Sevgili:** 53'ü bekledi, 47'si ayrıldı. Yakın olan bekliyor, yeni olan beklemiyor.
- **İş:** kıdem tazminatı giderken ödenir. Dönenlerin 51'i eski işine geri çağrıldı; ustasının memnun olduğu kişi yarısıydı.
- **Ev:** odayı boşaltan borçsuz döner, kirayı bankadan ödeten de. Hiçbir şey yapmadan giden borçla, icrayla ya da evsiz döner.
- **Bedelli** (Ağustos 2018 ve Haziran 2019'dan sonra): ₺15.000 ya da ₺31.343'ten başlayan para; yirmi bir gün ya da bir ay. İki yıllık birikimi götürür.


## İlk beş hafta

Aynı botlar, 60'ar hayat. Bu tablo D2'dendir (D3 bu yollara dokunmadı; D4a'dan sonra yeniden ölçülmedi). Varlık değil, **ilk sabahtan beri kazanılan** yazar.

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
| Hiçbir yol ötekilerin hepsini iki kattan fazla ezmez | En çok kazandıran Esnaf, ikincinin 1,02 katı; iki yılda Ticaret, 1,15 |
| Sürekli zaman geçirmek en kârlı yol olmaz (D1) | 180. günde Esnaf yolunun 0,62, iki yılda Ticaret yolunun 0,48 katı |
| Kadrolu iş ölü seçenek olmaz (D2) | 180. günde dürüst işin 0,86, iki yılda 1,01 katı; aksatmayanın %83'i bir yılda yükselir |
| Belge masrafını iki yılda çıkarır, ilk aylarda geride bırakır (D3) | 60. günde 0,78, 180. günde 0,96, iki yılda 1,08 |
| Dükkân ne ölü ne ezici olur; başkasına bırakılan dükkân kendiliğinden kazandırmaz (D4a) | 180. günde dürüst işin 1,61, iki yılda 1,51 katı; hiç uğranmayan dükkânların yedisi zararda, internet kafe başa baş |
| Suç hızlı ama bedelli | İlk üç hafta dürüst işin en az iki katını kazandırır, dördüncü haftada geride kalır; yarım yılın 87 günü içeride geçer |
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
