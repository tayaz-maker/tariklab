# Denge ölçümü (27 Aralık 2026)

On yol ve bir de "yalnız zaman geçirme"; her biri 200 hayat ve 180 gün, toplam 2.200 hayat. Hepsi **D10'un** (Daramcık'ın son hâli) kurallarıyladır. Beşer hayat da beş tam yıl yaşandı.
İki yıllık tablo D5a'dandır, ondan sonra yeniden ölçülmedi. Ölçülen hayatların hepsi kadındır: kimse yarım yılda askere çağrılıp ölçüyü bozmasın diye (askerlik ayrı ölçülür, aşağıda).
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

## W3e · Saatli Han

Yedi iş, üç müdür, on tohum (1–10) ve aynı başlangıç kaydından iki yol. 2017’de 420 şube hesabını otuzar gün izledik. Tabloda **aylık ortalama kasa değişimi** var, en yakın liraya yuvarlandı. Hücrelerde ilk tutar haftada bir fiş sayınca, ikincisi hiç uğramayınca kalan fark. Kurulum, yol ve oyuncunun öteki gelirleri dışarıda.

| İş | Nezih | Şermin | Cüneyt |
|---|---:|---:|---:|
| Bakkal | +431 / −282 | +515 / −163 | +857 / −359 |
| Kahve | +568 / −264 | +987 / +43 | +1.042 / +110 |
| Büfe | +605 / +24 | +355 / +7 | +1.005 / +266 |
| Lokanta | +389 / −479 | +1.022 / −97 | +895 / −141 |
| Kırtasiye | +598 / −394 | +1.340 / +40 | +1.099 / −125 |
| Tamirci | +483 / −78 | +307 / −120 | +889 / +264 |
| İnternet kafe | −122 / −830 | −17 / −703 | +299 / −416 |

İlk günden başlayıp yedi günde bir 09.00’da sayım yapıldı. Oyunun anlatılan yıldaki gündeliği gece yarısında, satışları 23.55’te çalıştırıldı. Ana dükkânın açılış ayarları korundu. Aynı müdür ve iş için 21 karşılaştırmanın hepsinde sayım yapılan yol daha iyi çıktı. İnternet kafede iki müdür sayımla bile ortalamada ekside. Bu, tüm hayata yayılan gelir ölçümünden ayrı bir şube deneyi. `tests/sube.test.ts` günlük müşteri parasını, masrafı ve kasa eşitliğini de sınar.

### Taşınma ve yol

45 hayat üç iş durumunu (işsiz, Daramcık’ta çalışan, Kadıköy’de çalışan) kredi, okul, dava ve kedi durumlarıyla birleştirdi. Beş kira düzeyinde 30 gün, dönüş ve hayat başına üç kayıt açılışı sınandı. 45’i de döndü, 30 çalışan işini korudu. Kredi, okul, dava ve kedi gruplarının her birinde 24 kişi vardı. Hepsi taksidini ödedi, okula devam etti, davasını sonuçlandırdı veya kedisine erişti. 135 kayıt açılışında hata yoktu.

**İlçeler arası karşılaştırmanın sınırı.** Canlıdaki iki semt de Kadıköy ilçesinde. İkinci ilçe için yalnız sınamadaki `ornek-semt.ts` ve oyunun Üsküdar katsayıları kullanıldı. Plak Pasajı’ndaki ilk basamakta ayda ₺1.404, 26 gün ve günde 9 saat, başlangıç evi 1+1 alındı. Daramcık’ta kira ₺1.100 ve yürüyüş 936 dakika. Örnek semtte kira ₺935, gidiş dönüş 1.300 dakika ve biletler ₺119,60. Taşınma bedeli ve durakta bekleme hariç.

Kira ve biletten sonra elde ₺304 yerine ₺349,40 kalır. Fark ₺45,40, maaşın %3,23’ü ve elde kalanın %14,93’ü. **[Öneri]** Yolun 364 ek dakikasına o işin dakika ücretiyle ₺36,40 değer biçince avantaj ₺9, yani %2,96. Bu hesapta %10 sınırının altında kalır. İlk gerçek ikinci ilçede yeniden ölçülmeli.

## C1 kontrolü

Her yolda 1–8 tohumlarıyla 180 gün oynandı. Aşağıdaki küçük örneklem toplam 88 hayatı ve 15.840 günü kapsıyor.
Sahibinin kararıyla C1 ölçümü burada sonlandı. D10’daki 2.200 hayatlık sonuçlar aşağıda, kendi başlığı altında duruyor.

| Yol | Hayat | 30. gün | 60. gün | 90. gün | 120. gün | 150. gün | 180. gün | En kötü onda biri | En iyi onda biri | İlk kira ödendi | Vaktinde | İçeride geçen gün | Tutuklanma | Moral | Sağlık |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Dürüst iş | 8 | ₺2.595 | ₺4.173 | ₺5.064 | ₺7.836 | ₺11.450 | ₺13.142 | ₺10.047 | ₺15.911 | %100 | %100 | 0 | 0,0 | 64 | 64 |
| Ticaret | 8 | ₺2.752 | ₺5.170 | ₺9.456 | ₺15.508 | ₺20.722 | ₺23.917 | ₺20.630 | ₺28.497 | %100 | %100 | 0 | 0,0 | 64 | 100 |
| Suç | 8 | ₺469 | ₺986 | ₺3.025 | ₺6.314 | ₺7.895 | ₺10.682 | ₺5.293 | ₺17.097 | %88 | %75 | 82 | 4,6 | 16 | 67 |
| Kumar | 8 | −₺872 | −₺1.606 | −₺2.389 | −₺2.575 | −₺2.701 | −₺2.442 | −₺3.331 | −₺1.691 | %25 | %13 | 60 | 3,3 | 49 | 92 |
| Karışık | 8 | ₺3.876 | ₺7.568 | ₺7.291 | ₺9.625 | ₺12.906 | ₺15.257 | ₺13.357 | ₺26.722 | %100 | %50 | 84 | 4,1 | 35 | 52 |
| Kadrolu iş | 8 | ₺2.261 | ₺4.091 | ₺5.389 | ₺6.920 | ₺10.258 | ₺13.442 | ₺7.948 | ₺16.674 | %100 | %100 | 0 | 0,0 | 92 | 100 |
| Kurs, sonra iş | 8 | ₺1.990 | ₺3.547 | ₺5.597 | ₺6.796 | ₺9.070 | ₺12.686 | ₺8.392 | ₺16.069 | %100 | %100 | 0 | 0,0 | 96 | 100 |
| Esnaf | 8 | ₺2.658 | ₺4.966 | ₺7.461 | ₺8.820 | ₺19.649 | ₺28.637 | ₺14.755 | ₺34.767 | %100 | %100 | 0 | 0,0 | 48 | 100 |
| Yalnız zaman geçirme | 8 | ₺2.566 | ₺4.914 | ₺7.504 | ₺10.055 | ₺12.609 | ₺14.988 | ₺14.278 | ₺16.842 | %100 | %100 | 0 | 0,0 | 100 | 100 |
| Kadrolu iş, her akşam içki | 8 | ₺2.205 | ₺3.792 | ₺5.040 | ₺6.060 | ₺6.769 | ₺8.380 | ₺3.359 | ₺18.233 | %100 | %88 | 0 | 0,0 | 86 | 100 |
| Aynısı, iki ay sonra bırakan | 8 | ₺2.205 | ₺3.792 | ₺5.441 | ₺7.463 | ₺9.922 | ₺13.307 | ₺9.463 | ₺18.270 | %100 | %88 | 0 | 0,0 | 70 | 100 |

Dürüst işte sekiz kişinin sekizi de ilk kirayı ödedi. Altıncı ayda en yüksek ortanca varlık esnafta, ikincisi ticaretteydi. Aralarındaki oran 1,20.
Az sayıda hayatla yolları yeniden dengelemedik. Aynı komutta `all 8 180` bu örneklemi tekrarlar.

Ayrıca dört yolda sekizer ayrı tohumun **beşer oyun yılı** izlendi. Her yılın ilk ayı dakika dakika oynandı, kalanı “Seneye geç” ile anlatıldı.
32 hayat da beş yılı tamamladı. Beşinci yıl sonu varlıkları lira cinsindendir.

| Yol | Tohumlar | En az | Ortanca | En çok |
|---|---|---:|---:|---:|
| Gündelik iş | 1–8 | 29.565 | 33.533,50 | 37.329 |
| Maaşlı iş | 9–16 | 12.368 | 17.382 | 40.872 |
| Esnaf | 17–24 | 7.701 | 28.756 | 117.806 |
| Aile | 25–32 | 11.480 | 20.361 | 49.130 |

## Altı ay (D10)

Varlık = cep, hesap, yatırım, araç, ev ve dükkândaki mal; borçlar düşülür. Sütunlar ortanca hayattır.

| Yol | Hayat | 30. gün | 60. gün | 90. gün | 120. gün | 150. gün | 180. gün | En kötü onda biri | En iyi onda biri | İlk kira ödendi | Vaktinde | İçeride geçen gün | Tutuklanma | Moral | Sağlık |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Dürüst iş | 200 | ₺2.676 | ₺4.213 | ₺5.539 | ₺8.638 | ₺11.887 | ₺15.008 | ₺10.018 | ₺18.395 | %100 | %100 | 0 | 0,0 | 62 | 100 |
| Ticaret | 200 | ₺2.887 | ₺5.151 | ₺8.731 | ₺13.930 | ₺18.831 | ₺23.807 | ₺19.218 | ₺28.455 | %100 | %100 | 0 | 0,0 | 50 | 100 |
| Suç | 200 | ₺2.296 | ₺2.071 | ₺2.955 | ₺5.076 | ₺6.692 | ₺9.249 | ₺2.784 | ₺19.760 | %95 | %71 | 88 | 4,8 | 32 | 62 |
| Kumar | 200 | −₺914 | −₺1.787 | −₺2.200 | −₺2.461 | −₺2.626 | −₺2.512 | −₺3.323 | −₺1.381 | %19 | %6 | 49 | 2,9 | 34 | 84 |
| Karışık | 200 | ₺3.714 | ₺6.553 | ₺8.351 | ₺11.353 | ₺13.869 | ₺16.364 | ₺10.513 | ₺22.594 | %100 | %54 | 82 | 4,2 | 37 | 50 |
| Kadrolu iş | 200 | ₺2.460 | ₺4.348 | ₺5.789 | ₺8.319 | ₺11.324 | ₺14.228 | ₺10.447 | ₺18.092 | %100 | %100 | 0 | 0,0 | 77 | 100 |
| Kurs, sonra iş | 200 | ₺2.147 | ₺3.596 | ₺5.413 | ₺6.890 | ₺9.782 | ₺13.239 | ₺9.784 | ₺16.742 | %100 | %100 | 0 | 0,0 | 92 | 100 |
| Esnaf | 200 | ₺2.705 | ₺5.048 | ₺6.993 | ₺10.354 | ₺19.530 | ₺24.688 | ₺14.493 | ₺35.671 | %100 | %100 | 0 | 0,0 | 49 | 100 |
| Yalnız zaman geçirme | 200 | ₺2.730 | ₺5.034 | ₺7.583 | ₺10.162 | ₺12.572 | ₺15.111 | ₺14.420 | ₺18.746 | %100 | %100 | 0 | 0,0 | 100 | 100 |
| Kadrolu iş, her akşam içki | 200 | ₺2.111 | ₺3.650 | ₺5.051 | ₺5.814 | ₺7.433 | ₺9.639 | ₺2.248 | ₺15.200 | %100 | %81 | 0 | 0,0 | 76 | 100 |
| Aynısı, iki ay sonra bırakan | 200 | ₺2.111 | ₺3.650 | ₺5.433 | ₺7.577 | ₺10.587 | ₺13.691 | ₺10.224 | ₺16.616 | %100 | %81 | 0 | 0,0 | 77 | 100 |

- Dürüst oyuncunun ilk kirasını ödediği hayatlar: %100 (istenen en az %80).
- 180. günde en çok kazandıran yol Esnaf, ikinci Ticaret: 1,04 kat (istenen en çok 2).
- Kadrolu işi olan 180. günde gündelik dürüst işin 0,95 katındadır (istenen 0,8–1,3). İlk aylarda geridedir, çünkü maaş ayın sonunda gelir ve
  deneme süresinde herkes en alt basamaktadır.
- Kursa giden, gitmeyenin 60. günde 0,83, 180. günde 0,93 katındadır: harcı ve akşamları ilk aylarda ödenir, karşılığı sonra gelir.
- **Esnaf** 60. günle 90. gün arasında yavaşlar (biriktirdiği dükkâna gömülür), 180. günde dürüst işin 1,64 katındadır.
- Yalnız zaman geçiren hayat 180. günde ₺15.111: elle oynanan dürüst işin 1,01 katı, Esnaf yolunun 0,61 katı. Elle oynayan bu yarım yılda ₺7.000 kadarını
  ehliyete ve scooter'a yatırır; sonra her ay daha çok kazanır.
- **Suç** yarım yılda dürüst işin 0,62 katındadır; günlerin 88'i içeride geçer. Karışık yaşayan 1,09 katındadır ama 82 gün içeridedir ve sağlığı yarıya iner.
- **Her akşam içen** aynı işte içmeyenin 0,68 katında kalır, beş hayattan birinde bir kirasını geciktirir; iki ay sonra bırakan 0,96 katına toplar.
- Ayda binde dört olasılıkla memleketten miras kalır (₺20–120 bin). En yüksek varlıklar bunlardır, ortancaları değiştirmez.

**24 Aralık'tan (D5a) bugüne**, o günden beri eklenen her şeyle, ortancalar: Dürüst iş ₺14.160 → ₺15.008, Ticaret ₺24.431 → ₺23.807, Suç ₺12.271 → ₺9.249, Kumar −₺2.438 → −₺2.512, Karışık ₺18.392 → ₺16.364, Kadrolu iş ₺13.204 → ₺14.228, Kurs, sonra iş ₺12.389 → ₺13.239, Esnaf ₺24.413 → ₺24.688, Yalnız zaman geçirme ₺15.287 → ₺15.111.
Hiç kendine vakit ayırmadan çalışan yolların morali düştü (Esnaf 96 → 49, Ticaret 78 → 50, Dürüst iş 82 → 62): D9a'dan beri böyle yaşayan "bıktım" der, ve bu botlar ne dostluk kurar ne dinlenir.

## İki yıl

Aynı botlar, 24'er hayat; D5a'nın (24 Aralık) kurallarıyla. Uzun yaşayınca sıralama oturur.

| Yol | 180. gün | 360. gün | 540. gün | 720. gün | En kötü onda biri | En iyi onda biri |
|---|---:|---:|---:|---:|---:|---:|
| Dürüst iş | ₺14.220 | ₺31.739 | ₺51.348 | ₺69.344 | ₺52.874 | ₺85.268 |
| Ticaret | ₺24.007 | ₺52.552 | ₺83.550 | ₺112.549 | ₺98.588 | ₺124.438 |
| Suç | ₺11.158 | ₺24.591 | ₺45.113 | ₺66.261 | ₺48.028 | ₺143.963 |
| Kumar | −₺2.701 | −₺1.967 | −₺595 | −₺445 | −₺1.804 | ₺461 |
| Karışık | ₺18.365 | ₺36.090 | ₺68.317 | ₺94.274 | ₺71.505 | ₺156.818 |
| Kadrolu iş | ₺13.347 | ₺27.202 | ₺49.147 | ₺66.576 | ₺61.969 | ₺89.095 |
| Kurs, sonra iş | ₺11.506 | ₺29.018 | ₺52.312 | ₺73.692 | ₺66.187 | ₺84.246 |
| Esnaf | ₺24.632 | ₺51.342 | ₺76.440 | ₺101.725 | ₺57.338 | ₺132.080 |
| Yalnız zaman geçirme | ₺15.238 | ₺28.177 | ₺43.427 | ₺56.727 | ₺55.480 | ₺93.287 |

- Kadrolu iş iki yılda gündelik dürüst işin 0,96 katındadır. İşini hiç aksatmayanların %83'ü ilk yılda bir basamak yükselir (istenen en az %70); bu pay 200 hayatla ayrıca
  ölçüldü, çünkü yirmi dört hayatta şansla 67 ile 88 arasında oynuyor.
- **Muhasebe kursu:** ilk yılın sonunda gitmeyenle başa baş (200 hayatta 1,02), iki yılda 1,11 katında. Harcını iki yılda çıkarır ama tek yol değildir: fırında belgesiz ustalığa çıkan,
  belgeli muhasebeciyle aynı ücreti (₺2.933) alır.
- **Esnaf** iki yılda dürüst işin 1,47, Ticaretin 0,90 katındadır.
- Yalnız zaman geçiren hayat ilk yılın sonunda elle oynanan dürüst işin 0,89, ikinci yılın sonunda 0,82 katındadır.
- İki yılda en çok kazandıran Ticaret, ikinci Esnaf: 1,11 kat (istenen en çok 2).

## Beş yıl

Aynı botlar, her yoldan beşer hayat, **beş tam yıl** (18 Nisan 2017 – Nisan 2022; toplam 55 hayat, 275 yıl), D10'un kurallarıyla. Hiçbiri takılmadı, hiçbiri hata vermedi, hiçbirinde sonsuz para yok.
Varlık 2017 lirasıyladır; dördüncü yıldan sonraki iniş o yılların enflasyonudur.

| Yol | 1. yıl | 2. yıl | 3. yıl | 4. yıl | 5. yıl | En kötü onda biri | En iyi onda biri | İçeride geçen gün | Moral | Sağlık |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Dürüst iş | ₺28.946 | ₺56.665 | ₺88.584 | ₺102.285 | ₺82.573 | ₺80.079 | ₺91.239 | 0 | 61 | 100 |
| Ticaret | ₺46.252 | ₺90.159 | ₺138.693 | ₺169.851 | ₺148.511 | ₺144.277 | ₺153.752 | 0 | 41 | 100 |
| Suç | ₺20.619 | ₺40.375 | ₺58.942 | ₺77.622 | ₺75.055 | ₺54.868 | ₺192.981 | 896 | 0 | 43 |
| Kumar | −₺2.294 | −₺508 | ₺309 | −₺387 | ₺1.015 | ₺126 | ₺2.201 | 238 | 85 | 100 |
| Karışık | ₺35.945 | ₺81.040 | ₺95.266 | ₺89.219 | ₺60.857 | ₺44.755 | ₺67.360 | 355 | 53 | 100 |
| Kadrolu iş | ₺25.026 | ₺61.147 | ₺100.881 | ₺118.969 | ₺106.289 | ₺99.095 | ₺109.560 | 0 | 89 | 100 |
| Kurs, sonra iş | ₺31.174 | ₺68.552 | ₺116.840 | ₺135.688 | ₺122.306 | ₺117.345 | ₺126.153 | 0 | 99 | 100 |
| Esnaf | ₺67.316 | ₺129.755 | ₺182.750 | ₺192.375 | ₺175.699 | ₺107.258 | ₺194.861 | 0 | 53 | 100 |
| Yalnız zaman geçirme | ₺26.065 | ₺48.399 | ₺71.104 | ₺88.323 | ₺76.515 | ₺75.459 | ₺78.163 | 0 | 100 | 100 |
| Kadrolu iş, her akşam içki | ₺19.316 | ₺41.083 | ₺73.751 | ₺91.303 | ₺90.066 | ₺64.149 | ₺112.442 | 0 | 79 | 100 |
| Aynısı, iki ay sonra bırakan | ₺31.793 | ₺59.987 | ₺92.108 | ₺106.410 | ₺88.987 | ₺84.842 | ₺105.728 | 0 | 74 | 100 |

- Beş yılın sonunda en çok kazandıran yol Esnaf, ikinci Ticaret: 1,18 kat (istenen en çok 2). Kadrolu iş gündelik dürüst işin 1,29, kurs görmüş olan görmeyenin 1,15 katında; yalnız zaman geçiren 0,93.
- Her yoldan yalnız beş hayat olduğu için yan yana duran iki yolun sırası şansa bağlıdır (içen ile bırakan arasındaki gibi); bunun için 200 hayatlık tabloya bakılır.
- **Bu ölçümün bulduğu:** ilk koşuda her hayat dördüncü yılında altı ayda neredeyse sıfıra iniyordu (dürüst iş ₺96.245 → ₺1.231). Sebep 2020–21'in yasak saatleriydi: dışarıda olan her gün bir makbuz yiyordu, ve oyunun kendi düzeni de
  dışarıdaydı (230 günde 106 makbuz, ₺22.000 → −₺1.209; şimdi hiç, → ₺27.374). Yeni kural PAKETLER.md, D10'dadır.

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

## Aile ve düğün (D5a)

Aile gelir kapısı değildir. Aynı tohumlu 1.800 hayatta sıralama değişmedi: her yolun yarım yılı D4b'dekinin %95'i ile %108'i arasındadır (yukarıdaki tablo).

- **Telefon:** on bir ayda otuz kadar arama ve olay, yirmi dördü birbirinden ayrı. Kimse her pazar aynı şeyi duymaz.
- **Para:** memleketten istenen borç en çok bir aylık kira kadardır, aynı anda bir tane; altın yılda bir iki çeyrektir. İki yılda bot aileye ortalama ₺370 harcar, ₺75 alır.
- **Ev arkadaşı** kiranın yarısını ve ₺35 faturayı verir; bazı ay veremez.
- **Düğün para kazandırmaz.** Belediyede, yakınlarla ₺1.589 gider, takıdan ₺2.165 gelir; kır düğünü herkesle ₺26.580 gider, ₺8.563 gelir. En iyi fark ₺5.000'in altındadır ve hayatta bir kere olur.
- **Kadrolu iş** 200 hayatla bir yıl ayrıca ölçüldü: misafirler ve telefonlar mesaiyi aksatmıyor, ilk yılda bir basamak çıkanların payı yine %83 (istenen en az %70).

## Çocuk (D5b)

Çocuk para kazandırmaz, vakit ve para ister. Aynı üç hayat, evli, düzeni kendi yaşayan biri; bir yılın sonunda cepte ve bankada kalan (ortanca, çocuksuz ₺20.954):

| Çocuğun yaşı | Yıl sonunda | Çocuksuza göre | Yılda sorulan | Keyfi | Sana yakınlığı |
|---|---:|---:|---:|---:|---:|
| Yeni doğmuş | ₺17.159 | −₺3.795 | 22 | 86 | 87 |
| 3 | ₺18.223 | −₺2.731 | 17 | 81 | 81 |
| 7 | ₺15.890 | −₺5.064 | 12 | 77 | 77 |
| 14 | ₺15.480 | −₺5.474 | 17 | 70 | 80 |

- Ölçülen çocuklara evdeki ya da nine bakıyor. Kreş ayda ₺780, bakıcı ₺1.450, özel okul ₺1.650 ekler: özel okulla bakıcı birlikte bir kadrolu maaştan fazladır, iki maaşlı eve göredir.
- **Yanında olmak ölçülür:** sekiz yıl boyunca akşamları görülen çocukla hiç görülmeyen arasında keyifte en az 25, yakınlıkta en az 30, okulda en az 10 puan fark vardır (`child.test.ts`).
- Ödenemeyen kreş, kurs ve okul o ay durur; çocuk bedava bir yola geçer, kimse borca girmez.
- Çocuğun başına gelenlerden hiçbiri para basmaz; en çok kazandıran cevap ₺60'tır, o da on sekiz yılda bir kere.
- **Çocuğu olmayanın hayatı değişmedi:** dokuz yolun ikişer hayatı (90 ve 120 gün) D5a'daki hâliyle yan yana koşuldu, kuruşu kuruşuna aynı çıktı. Yukarıdaki tablolar bu yüzden yeniden ölçülmedi.

## Bir ömür (D5c)

On iki hayat 26 yaşından 74 yaşına kadar "Seneye geç" ile yaşandı: her yılın ilk ayı adım adım, kalanı anlatılarak; sorulara sakin cevap verildi (`node --experimental-strip-types scripts/social-engine/lifetimes.mjs 3 48`). Fiyatlar 2017'dedir; enflasyon D6'nın işidir. Üç hayatın ortancası, toplam varlık:

| Yol | 35 yaş | 45 | 55 | 65 | 73 | Üç hayatın aralığı |
|---|---:|---:|---:|---:|---:|---|
| Gündelik iş, bekâr | ₺134.395 | ₺275.231 | ₺412.801 | ₺542.388 | ₺703.428 | ₺638.643 – ₺726.407 |
| Kadrolu, bekâr | ₺111.544 | ₺330.329 | ₺488.763 | ₺693.737 | ₺821.672 | ₺729.134 – ₺901.343 |
| Esnaf, bekâr | ₺194.543 | ₺386.615 | ₺575.350 | ₺792.996 | ₺934.788 | ₺335.714 – ₺2.454.923 |
| Kadrolu, evli, bir çocuk | ₺33.014 | ₺169.540 | ₺430.244 | ₺654.802 | ₺842.554 | ₺722.032 – ₺967.078 |

- **Para düz bir çizgide birikir;** hiçbir yol kendi kendine katlanmaz. Kırk sekiz yılın sonunda dört yol birbirinin 1,4 katı içindedir; esnafın aralığı geniştir, çünkü iyi yerde iyi dükkân çok kazandırır.
- **Çocuk ilk on yılı ağırlaştırır:** 35 yaşında evli olanın birikimi bekârın üçte birinden azdır, altmışından sonra ona yetişir. Bir hayatta beş kez, kenarda bir aylık para kalmadığı için yıl yerine ay geçirildi.
- **Anlatılan yıl yaşanana benzer:** aynı hayatın aynı yılı bir de baştan sona yaşandı. Gelir ve gider yüzde yirmi içinde, seviye altı basamak içinde aynıdır (`years.test.ts`); ölçülen iki hayatta yıl sonu farkı ₺300'ü geçmedi.
- **Beden:** 73 yaşında herkesin iki ile dört arasında uzun hastalığı vardır, bakıldığı için yerinde durur; kimse hastaneye düşmedi. (İlk ölçümde iki esnaf haftada yedi gün tezgâhta durduğu için doktora hiç gidemedi, biri 12, öbürü 28 gün hastanede kaldı. Artık kontrolü on gün geciken esnaf o sabah kepengi doktordan sonra açar.)
- **Hız:** bir yıl bilgisayarda 2–4 saniye, tarayıcıda on beş saniye kadar sürer. Yılda 8–15 şey sorulur (yaşanan ay dahil). Kırk sekiz yılın sonunda bir hayatın kaydı 171–187 bin harftir.
- **İlk aylar değişmedi:** dokuz yolun ikişer hayatı (90 ve 120 gün) D5b'deki hâliyle yan yana koşuldu, kuruşu kuruşuna aynı çıktı. Yukarıdaki tablolar bu yüzden yeniden ölçülmedi.

## Kuşak (D5d)

Otuz dört sokakta üçer hayat arka arkaya yaşandı (`node --experimental-strip-types scripts/social-engine/lifetimes.mjs 34 45 kusak`): ilki 62 yaşında anahtarı çocuğuna verdi, ikincisi ve üçüncüsü kendi ömrünü bitirdi. Herkes kadrolu, evli, bir ile üç arasında çocuklu; miras olduğu gibi alındı. Fiyatlar 2017'dedir. Tamamlanan otuz sokağın ortancası (parantezde en azı ve en çoğu):

| Kuşak | Başladığı yaş | Bittiği yaş | Geride kalan | Çocuk başına pay | Ödediği vergi |
|---|---:|---:|---:|---:|---:|
| Birinci (anahtarı verdi) | 26 | 62 | ₺1.215.994 (₺501.410 – ₺2.351.163) | ₺380.936 | ₺23.015 |
| İkinci | 36 | 93 (89–96) | ₺1.791.804 (₺348.257 – ₺2.742.683) | ₺1.340.996 | ₺39.820 |
| Üçüncü | 57 | 93 (85–95) | ₺1.989.100 (₺1.395.110 – ₺3.517.398) | ₺1.227.384 | ₺34.139 |

- **Miras zenginlik makinesi değildir:** ortanca bir kuşaktan ötekine en çok bir buçuk kat artar; pay bölünür, vergi alınır, yeni aile yeniden harcar.
- **Dört sokak zorda kaldı** (3, 18, 20, 30): tek maaş, küçük çocuk, evde kalan eş. Kenarda bir aylık para birikmediği için "Seneye geç" kapalı kaldı; seksen ay ay ay izlendi, hayat sürdü ama ölçüm orada bırakıldı. Oyuncunun elinde olan çareler (daha ucuz ev, ev arkadaşı, akşam işi, kreş) ölçümde kullanılmadı.
- **Sokak:** 2140'larda hepsinde kırk dokuz kişi yaşıyor; en yaşlısı 93, ortalaması 48–62 yaşında. Yüz yirmi yılda kapıların ardında 32–47 kez başka biri oturdu, 1–8 düğün oldu.
- **Hesap:** pay, vergi, eşin payı ve borçlar toplandığında hayatın sonundaki varlıktan en çok bir buçuk kuruş sapıyor (yuvarlama).
- **Kayıt:** en uzunu 222 bin harf (sınır 1 milyon).
- **İlk aylar değişmedi:** dokuz yolun ikişer hayatı (90 ve 120 gün) D5c'deki hâliyle yan yana koşuldu, kuruşu kuruşuna aynı çıktı. Yukarıdaki tablolar bu yüzden yeniden ölçülmedi.

## Yıllar (D6a)

Her tutar 2017 lirasıdır; oyuncu o günün lirasını görür. Ölçüm: `node --experimental-strip-types scripts/social-engine/lifetimes.mjs <tohum> <yıl> gunluk,maasli,esnaf,aile`.

**Asgari ücretle ne alınıyor** (2017 = 100; o yılın en kötü ayı, en iyi ayı, ortalaması):

| Yıl | En az | En çok | Ortalama |
|---|---:|---:|---:|
| 2018 | 89 | 108 | 99 |
| 2019 | 102 | 113 | 108 |
| 2020 | 102 | 116 | 110 |
| 2021 | 91 | 122 | 113 |
| 2022 | 97 | 124 | 112 |
| 2023 | 136 | 171 | 149 |
| 2024 | 141 | 191 | 162 |
| 2025 | 140 | 174 | 155 |
| 2026 | 146 | 181 | 163 |

**Dokuz yıl** (2017'den 2026'ya, sekizer hayat, sondaki varlık):

| Yol | Ortanca | En az – en çok | Takılan |
|---|---:|---:|---:|
| Günlük iş | ₺42.218 | ₺32.686 – ₺57.089 | 0 |
| Kadrolu iş | ₺27.502 | ₺20.453 – ₺45.373 | 0 |
| Esnaf | ₺80.810 | ₺21.463 – ₺160.232 | 0 |
| Aile (evli, çocuklu) | ₺35.218 | ₺20.327 – ₺71.603 | 0 |

**Kırk beş yıl** (ikişer hayat, ortalama varlık, 2017 lirası):

| Yol | 35 yaş | 45 | 55 | 65 | 70 |
|---|---:|---:|---:|---:|---:|
| Günlük iş | ₺41.032 | ₺74.264 | ₺143.548 | ₺146.348 | ₺139.340 |
| Kadrolu iş | ₺36.922 | ₺82.560 | ₺139.564 | ₺137.350 | ₺130.653 |
| Esnaf | ₺116.665 | ₺248.421 | ₺382.460 | ₺415.648 | ₺424.278 |
| Aile | ₺41.528 | ₺129.158 | ₺240.130 | ₺299.446 | ₺321.082 |

- **Enflasyon kimseyi zengin etmez, kimseyi de tek başına batırmaz.** Vadesiz hesapta duran para erir; bu yüzden aynı hayat D5c'deki fiyatsız ölçümden daha az biriktirir.
- **Eski takılma giderildi:** D5d'de 34 sokağın dördünde tek maaşlı aile yıllarca kenara bir aylık para koyamıyor, "Seneye geç" açılmıyordu. Eş işine dönebildiği ve maaşı kirasını karşılayana bir haftalık para yettiği için sekiz ailenin sekizi de dokuz yılı geçti.
- **2017 değişmedi:** dokuz geçim yolunun ikişer hayatı ilk 90 ve 120 günde bir önceki sürümle kuruşu kuruşuna aynı.

## Faturalar (D6b)

Bir ayın faturası, her yılın ekiminde, o yılın lirasıyla (tek: bir kişi, bir lamba; aile: iki yetişkin, beş yaşında bir çocuk, televizyon, bilgisayar, çamaşır makinesi, lamba, ev interneti). Son sütun kartın o aydaki aylık faizi.

| Yıl | Tek: elektrik | Tek: su | Aile: elektrik | Aile: su | Aile: internet | Aile: toplam | Kart faizi |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 2017 | ₺26 | ₺16 | ₺62 | ₺42 | ₺65 | ₺169 | %1,84 |
| 2018 | ₺33 | ₺15,50 | ₺81 | ₺41 | ₺84 | ₺206 | %2,10 |
| 2019 | ₺40 | ₺14 | ₺98 | ₺36 | ₺91 | ₺225 | %1,80 |
| 2020 | ₺45 | ₺17,25 | ₺109 | ₺44 | ₺101 | ₺256 | %1,40 |
| 2021 | ₺56 | ₺18,75 | ₺137 | ₺52 | ₺122 | ₺311 | %1,95 |
| 2022 | ₺111 | ₺31 | ₺267 | ₺87 | ₺226 | ₺580 | %1,60 |
| 2023 | ₺95 | ₺62 | ₺224 | ₺162 | ₺364 | ₺751 | %3,00 |
| 2024 | ₺125 | ₺108 | ₺308 | ₺300 | ₺541 | ₺1.149 | %4,25 |
| 2025 | ₺166 | ₺166 | ₺387 | ₺442 | ₺719 | ₺1.548 | %3,40 |

Kartın yalnız asgarisini ödeyen biri bin liralık borcu bir yılda ₺1.053'e (2017), ₺1.062'ye (2019), ₺1.038'e (2023), ₺1.130'a (2024) kapatır: pahalı, ama tuzak değil. Tuzak hiç ödememektir; üçüncü ekstrede borç yüzde on fazlasıyla icraya gider. Bunlar `bills.test.ts`'te sınanır: hiçbir yol para üretmez, kart limitinden bir kuruş fazla vermez, altın gününde koyulan kadar alınır.

## Takvim (D6c)

On iki tohum, ikişer yıl; aynı günler, dört ayrı huyla cevaplandı (2017 lirasıyla, yıl başına).

| Nasıl cevaplıyor | Soru | Harcanan | Kazanılan | Moral toplamı | Komşu puanı |
| --- | ---: | ---: | ---: | ---: | ---: |
| Karakterin sakin cevabı ("sessiz", "seneye geç") | 32 | ₺357 | ₺0 | 152 | 265 |
| Hep ilk cevap | 32 | ₺1.220 | ₺87 | 154 | 286 |
| Hep son cevap (geçiştirmek) | 31 | ₺7 | ₺0 | 18 | 8 |

Takvimden zengin olunmuyor, takvim yüzünden batılmıyor: en cömert yıl bir asgari ücret etmiyor. Yılbaşı bileti gerçek fiyatında (çeyrek ₺15, tam ₺60) ve uzun vadede kaybettiriyor. Bunlar `days.test.ts`'te sınanır: her sorunun bedava bir cevabı vardır, hiçbir cevap bir günde hayat değiştirmez, aynı tohum aynı günü getirir.

## Kovalamaca (D7a)

Öğleden sonra üçte, rastgele bir noktada başlayan 40'ar kovalamaca (aranma 20, Sokak 4). "Kör" rastgele kaçar, "akıllı" memurlardan uzaklaşır ve mahalleden çıkan yollara gider, "saklanan" gözden kaybolunca durur, "kurnaz" bir kez de ara sokağa dalar.

| Neyle | Kör | Akıllı | Saklanan | Kurnaz | Ortanca süre |
| --- | ---: | ---: | ---: | ---: | ---: |
| Yaya | %30 | %30 | — | %40 | 14–17 sn |
| Scooter | %48 | %70 | %45 | %70 | 13–22 sn |
| Motor | %43 | %88 | %93 | %93 | 10–17 sn |
| Araba | %15 | %55 | %57 | %68 | 12–18 sn |
| Panelvan | %10 | %30 | %28 | %33 | 11–22 sn |

Kaçıp yakalananın cezası 'Dur' diyeninkinin üç katına yakın, bir de dosya: kaçmak para kazandırmıyor, yalnız yakalanmamayı umduruyor.

**Çalıntı araç ne getirir.** Parçacı iki haftada bir tane alır ve sağlam değerinin %8–12'sini verir. Gece yarısı sokakta duran araçlarla, levyeyle hesaplandı (12 tohum):

| Sokak | Kilit tutar | Hep en pahalısını alırsa, ayda | Önüne geleni alırsa, ayda |
| ---: | ---: | ---: | ---: |
| 2 | %51 | ₺1.022 | ₺438 |
| 4 | %62 | ₺1.242 | ₺532 |
| 7 | %78 | ₺1.572 | ₺674 |
| 10 | %92 | ₺1.843 | ₺790 |

Asgari ücret o yıl ₺1.404. İlk yazılan fiyat (%15–22, haftada bir) usta bir hırsıza bunun dört beş katını veriyordu; yayından önce indirildi. Her tutmayan kilit bir dosya, her parçalanan aracın dörtte biri bir iz daha. Plaka ₺700'dür, araca olan ilgiyi üçte bire indirir ve parçacıda kendini ödemez.

## Büyük iş (D7b)

Yüz ellişer hayat; bütün nitelikler 4. "Hazırlıklı" üç saate de bakmış, iki adam ve üç alet almış, dolu geceyi beklemiş olandır; adamların payı (yüzde on yedişer) ve aletlerin ₺575'i düşülmüştür. "Kör" levyesini alıp gidendir. Peşine düşülenlerin yarısı kurtuluyor sayıldı; gün, dosyanın mahkemeye varma ve mahkûmiyet ihtimaliyle çarpılmıştır.

| Yer | Yol | Hazırlıklı: eline geçen | içeride geçecek gün | peşine düşülen | Kör: eline geçen | gün | peşine düşülen |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Pasajın kasası | gece, sessizce | ₺2.134 | 1,8 | %5 | ₺470 | 6,3 | %25 |
| Pasajın kasası | gündüz, kılıkla | ₺1.954 | 2,5 | %5 | ₺437 | 10,0 | %47 |
| Pasajın kasası | kapanışta, sesli | ₺2.613 | 7,9 | %40 | ₺656 | 12,1 | %57 |
| Galerinin kasası | gece, sessizce | ₺3.162 | 1,8 | %5 | ₺728 | 6,3 | %25 |
| Galerinin kasası | gündüz, kılıkla | ₺2.953 | 2,5 | %5 | ₺722 | 10,0 | %47 |
| Galerinin kasası | kapanışta, sesli | ₺3.902 | 7,7 | %39 | ₺1.011 | 12,1 | %57 |
| Ferdi'nin deposu | gece, sessizce | ₺2.435 | 0,0 | %0 | ₺537 | 0,0 | %0 |
| Ferdi'nin deposu | gündüz, kılıkla | ₺2.313 | 0,0 | %0 | ₺493 | 0,0 | %0 |
| Ferdi'nin deposu | kapanışta, sesli | ₺3.763 | 0,0 | %0 | ₺674 | 0,0 | %0 |

Hazırlık parayı dört beş katına çıkarıyor, sessiz yollarda yatılacak günü üçte birin altına indiriyor. Sesli yol en çok kazandıran, en çok yatırandır. Ferdi polise gitmez; onun bedeli köşelere gelen baskındır (sesli girilirse öfkesi iki kat büyür).

**Bir geçim yolu mu?** Hayır. İki iş arasında yirmi bir gün, aynı yere dört ay var. Üçünü de hazırlıklı ve sessiz yapan, dolu geceleri kaçırmayan biri dört ayda ₺7.700, yani ayda ₺1.930 alır ve dört gün yatar; hep sesli giren ayda ₺2.570 alır, on altı gün yatar. O yılın asgari ücreti ₺1.404.

**Gündüz soygunu** hiçbir hesaba uymaz: sekiz esnafta otuz beş kasa denendi, ortalaması ₺188, onda dokuzu ₺300'ün altında. Yarısında kapıda siren var, her birinde adı olan bir tanık; beklenen ceza on iki gün.

## İçerisi ve kara para (D7c)

**İçerisi.** Seksener hayat; yarısının dışarıda bekleyeni var. Sabahını bir şeye ayıran sakin biri:

| Ceza | Gelen akşam | Erken çıktığı gün |
| ---: | ---: | ---: |
| 6 gün | 3,0 | 1 |
| 15 gün | 4,7 | 1 |
| 30 gün | 7,3 | 5 |

Yirmi sabahın karşılığı: atölye ₺220 kantin parası, Kerim Usta dört haftalık zanaat deneyimi, avlu beş puan güç, kütüphane Zihin, volta iki puan racon.

**Kutu.** Haftada ₺380 cebe alınır; Münir haftada ₺1.000'e kadar bozar, yüzde yirmi sekizini keser; dükkânın kasasından geçenin yüzde yirmi ikisi vergidir. Haftada ₺1.400 ciro yapan bir dükkânda, altmışar yarım yıl:

| Kasaya karışan | Haftada geçen | Yarım yılda gelen memur |
| ---: | ---: | ---: |
| %20 | ₺280 | hiç |
| %40 | ₺560 | 0,3 |
| %70 | ₺980 | 1,7 |

Gelenin cezası son iki ayda geçirilenin yüzde elli beşi: en hızlı yol, en pahalı yol.

**Borç.** Sabri'den alınan ₺1.800'ün haftalığı ₺180; bir ayda ₺720 faiz öder, borç yerinde durur. Münir'e bırakılan beş gram altın aynı ay için ₺45.

**Köprü altı.** Kırk hayat, on üçer hafta; en iyi mal seçilir, panelvanla taşınır, çarşıya azar azar satılır, kimse yakalanmaz: haftada ortalama ₺263, onda biri ₺149'un altında, onda biri ₺457'nin üstünde. Asgari ücretin haftalığı ₺327'ydi. Yakalananın kasaları da gider.

## Edebiyat komşuları (E2)

On iki yeni komşu mahallenin parasını **artırmaz**. İlk ölçümde artırıyordu: başkasına bırakılan dükkân ayda −₺490 yerine ₺578 getiriyordu. Artık sonradan gelen, alışverişten bir **pay** alır, üstüne eklemez (`sim/work/shop.ts pay`). Tek tohum, yüz gün, ₺7.092'ye açılan kafe:

| Dükkân | On ikiden önce | İlk yazılışta | Şimdi |
| --- | --- | --- | --- |
| Başkasına bırakılan | −₺490 | ₺578 | −₺348 |
| Günde bir uğranan | ₺1.120 | ₺1.670 | ₺1.058 |
| Başında durulan | ₺3.615 | ₺4.067 | ₺3.580 |

Para giren ve çıkan yerler azdır: Sadık'ın köftesi ₺9, Nurettin'in defteri ₺12. Dertlerin içinde para getiren tek yol Şahin Bey'in raporunu eksiksiz yazmaktır (₺60, maneviyattan 9 yer); aynı saate düşenlerde en büyüğü bir gece kapının arkasında duran çantadır (₺90, aranmayı 14 artırır). Öbürleri ₺4 ile ₺14 arasındadır ve çoğu para götürür. Gelen davet sayısı değişmedi (on iki hayat, birer ay: on ikiden önce 111, sonra 106).

## Eller ve oyunlar (D9g)

**Örgü** (yün, saat ve satış; asgari ücretin saati ₺6,2, haftada yalnız bir parça satılır):

| İş | Saat | Yün | Satışı | Saati |
| --- | ---: | ---: | ---: | ---: |
| Bebek patiği | 2 | ₺4 | ₺10,5–14,5 | ₺4,3 |
| Bere | 2 | ₺6 | ₺15–21 | ₺6,3 |
| Yün çorap | 3 | ₺7 | ₺18–25 | ₺5,0 |
| Atkı | 3 | ₺9 | ₺21,5–29 | ₺5,5 |
| Kazak | 7 | ₺28 | ₺71,5–99 | ₺8,4 |
| Kareli battaniye | 9 | ₺36 | ₺97–136 | ₺9,1 |

**Dergi:** kalitesi 0,3 olan öykü %4, 0,5 olan %27, 0,7 olan %50, 0,9 olan %73 basılır; telif ₺70–105. Kitap ₺520 tutar, bir yılda ₺470 ile ₺500 arası getirir: para değil, ad bırakır. **Figüranlık** günü ₺60, bir cümlesi olana ₺100; iki yılda bir. Üç uğraşın beş basamağı otuz bir ile otuz beş akşam sürer (saz, tamir gibi).

**Yolun parası (2017):**

| Ne | Tutar | Kaynak |
| --- | ---: | --- |
| Hız sınırını %10–30 aşmak; kırmızı ışık | ₺206 | CNN Türk, İstiklal |
| %30'dan çok aşmak | ₺427 | Milliyet, Karar |
| Muayenesiz araç | ₺95 | Milliyet, memurlar.net |
| Araç muayenesi, iki yılda bir | ₺198,24 | Vatan; Resmî Gazete 11.3.2017 |
| On beş günde ödeyene | %25 indirim | Karar |
| Bir aydan sonra | her ay %5, en çok iki katı | Karayolları Trafik Kanunu m. 115 |

Sınırı aşmayan hiç ceza yemez: kutular zar atmaz. **Altmış beş aylığı** ₺235 (2017'nin ilk yarısında ₺235,21; muhtaçlık sınırı ₺423,58, Milli Gazete): kirayı ödemez, sofrayı kurar.

**Masa tenisi** (el oyunu, on iki maç): hızlı el her rakibi yener; geç kalan bir el ilkini on ikide sekiz ile on, üçüncüsünü dört kere yener, sonuncusunu nadiren. **Karaoke:** çalgı bilmeyen ayık %34, bir kadehle %44, dördüncü basamak sazla %70, dört kadehle %16.

## Yılların izi ve verilen sözler (D9e, D9f)

**Kesintiler** (altı hayat, dört yıl): elektrik yılda iki ila beş akşam, su yılda 0,7 ile 2,6 gün, sallanan lamba 0,1 ile 0,8. **Çanta** sekiz parça, toplam ₺72. **Deprem sigortası** kapı başına yılda ₺118.

**İki kapalı yılda ne kazanılır:** iş yeri kapalıyken maaşın %62'si yatar, kısıtlı günlerde %85'i; dükkâna gelen müşteri ilk mektupta yarıya iner, yazın toparlanır. Kira, fatura ve taksit durmaz; kenarda iki ayı olmayan sıkışır, batmaz.

**Verilen sözler ne tutar** (2017 lirası, ayda):

| Söz | Ne kadar | Karşılığı |
| --- | ---: | --- |
| Senetle eşya | fiyatın %12 fazlası, 6 ay | peşin parası olmayana kapı |
| Kefil olmak | ödenmezse kalan borcun tamamı | olur da ödenirse yakınlık ve güven |
| Anneye evde bakmak | ₺110 ve her sabah biraz uyku | onun sağlığı en çok burada iyileşir |
| Bakıcı | ₺900 | gündüz senindir |
| Huzurevi | ₺1.500 | bütün gün senindir, pazarlar onun |
| Kardeşte | ₺250 | kardeşinin sabrı |
| Koruyucu aileye destek | +₺900 | bir çocuk için yetmez, yarıdan çoğunu öder |

Asgari ücret ₺1.404'tür: bakıcı ya da huzurevi tek maaşla zor, iki maaşla olur. Hiçbiri kâr bırakmaz.

## İş, yol ve sokak (D9d)

**Küçük işler** (ortalama; asgari ücretin saati ₺6,2):

| İş | Bir seferi | Süresi | Saati |
| --- | ---: | ---: | ---: |
| Sabah destesi (bahşiş ve altı günün ip parasıyla) | ₺13 | 1 sa 20 dk | ₺9,7 |
| Çekçek (59 kilo) | ₺19 | 2 sa | ₺9,4 |

İkisi de günde birdir: her gün ikisini de yapan ayda ₺900 dolayında kazanır, asgari ücret ₺1.404'tür.

**Kalp masajı** (hayatta kalma): eliyle yapan %78 (dikkatli), %62 (orta), %42 (acele); kurs ve kart her birine %3 ile %9 ekler. Zara bırakan %38, kursu ve kartı olan %68. Yani yapmak her zaman beklemekten iyidir, bilmek de yapmayı iyileştirir; kesin olan hiçbir şey yoktur.

**Koşan çanta:** peşinden koşan beşte beş yakalar, yürüyen hiç yakalayamaz. **Sokakta olanlar:** iki yüz altmış günde otuz ile yetmiş beş arası, yani haftada bir iki; aynısı bir mevsimde bir kere.

**Bir yolculuk ne tutar** (tek kişi, en ucuz yol, haziran 2017; asgari ücret ₺1.404):

| Hafta sonu | | Uzunca | | Yurt dışı | |
| --- | ---: | --- | ---: | --- | ---: |
| Ağva | ₺204 | Mardin | ₺670 | Batum | ₺585 |
| Eskişehir | ₺230 | Ayder | ₺695 | Selanik | ₺625 |
| Safranbolu | ₺270 | Kapadokya | ₺735 | Saraybosna | ₺895 |
| Abant | ₺292 | Kaş | ₺855 | Roma | ₺1.805 |
| Bozcaada | ₺400 | Her şey dahil | ₺1.150 | | |

Eşin ve çocukların payı senden çıkar (tam ücretin onda sekizi); arkadaş kendi parasını verir.

**Vize:** işsiz ve parasız %34, bankada ₺5.000'i olan %54, işi de olan %74, evi de olan %82, iki kere kurala uyup dönmüş olan %96, sabıkalı %5.

## Oyun ve su (D9c)

**Yeşil masa ve yarış** (kazanma yüzdesi; dikkatli el, orta el, acele el; rakip zorlaştıkça):

| Rakip | Bilardo | Sahil yolu |
| --- | --- | --- |
| 1 | 100 / 97 / 88 | 100 / 100 / 100 |
| 2 | 100 / 82 / 77 | 100 / 100 / 95 |
| 3 | 95 / 80 / 62 | 98 / 97 / 93 |
| 4 | 88 / 53 / 33 | 98 / 78 / 32 |
| 5 | 70 / 40 / 22 | 82 / 70 / 23 |
| 6 | 58 / 33 / 10 | yok |

**Pota:** on şutta dikkatli el 9,9, orta el 8, acele el 5–6 sayı atar. **Son Vapur** bir jetonda 35–54 yolcu (acele elde 19–52), **Tırtıl** 45–56 lamba (acele elde 10–13).

**Kupa** (zarla oynanınca; sekiz kişilik): niteliği 4 olan tavlada %12, bilardoda %7, halı sahada %10 şampiyon olur, ayda ortalama ₺7–15 kazanır; niteliği 7 olan %17–37 ile ₺32–70. Kimse kupadan geçinemez.

## Salon, akşam ve ring (D9b)

**Dövüş gecesinin merdiveni** (kazanma yüzdesi; satır: güç / Beden, sütun: basamak):

| Güç / Beden | 1 | 2 | 3 | 4 | 5 | 6 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 25 / 4 (idmansız) | 88 | 47 | 21 | 7 | 3 | 0 |
| 45 / 5 | 94 | 75 | 44 | 25 | 9 | 1 |
| 60 / 6 | 100 | 89 | 63 | 45 | 23 | 4 |
| 75 / 7 | 100 | 98 | 87 | 69 | 47 | 13 |
| 92 / 9 (bir yıl salon) | 100 | 100 | 98 | 96 | 85 | 38 |

**Dört küçük oyun** (0 ile 1 arası puan; dikkatli el, orta el, acele el): dans 0,97 / 0,89 / 0,65; nişan 0,93 / 0,87 / 0,76; bilek kolay rakipte 0,98 / 0,95 / 0,88, orta rakipte 0,97 / 0,93 / 0,44, son sandalyede 0,95 / 0,61 / 0,07. Yani bilekte acele eden kaybeder; öteki üçünde yalnız daha az iyi gider.

## Sokak müziği (H3)

> "120 günde müzik yapan yaklaşık ₺17.800 biriktiriyor, normal çalışan ₺7.500." (sahibi, 31 Aralık 2026)

**Önce ölçüldü.** Denge ölçümünde müzik yapan bir hayat yoktu; üç yol eklendi: `muzik` (gündelik iş tutar, arada sokakta çalar), `calgici` (yalnız çalar), `aksam` (gündüzü kendi düzeni geçirir, akşam sokakta çalar). ₺17.800, oynanışı deneyen Astra'nın kendi hayatıydı: ₺7.910'u sokaktan, hepsi beşinci basamakta; kalanı yanında yaptığı işlerden.

**Para nereden geliyordu:** kırk beş dakikalık bir oturum ortalama ₺24 veriyordu. Aynı köşe hiç bıkmıyordu, ölü saat ile iş çıkışı aynıydı, parmak yorulmuyordu, zabıta neredeyse hiç gelmiyordu ve ustalığa on günde varılıyordu.

**Kırk hayat, 120 gün** (kenarda duran para: ortanca, parantezde onda biri ile onda dokuzu):

| Hayat | Önce | Şimdi |
| --- | ---: | ---: |
| Müzik ve gündelik iş | ₺13.079 (9.017–16.260) | **₺9.289** (7.046–14.985) |
| Yalnız müzik | ₺3.998 | **₺1.710** (1.133–4.164); kira hep ödenir, yarısı bir kez gecikir |
| Düzenli gün, akşam müzik | ₺9.609 | ₺9.570 (8.977–13.122) |
| Dürüst iş | ₺9.666 (6.141–13.598) | ₺9.666 (aynı) |
| Kadrolu iş | ₺7.736 | ₺7.736 (aynı) |
| Yalnız zaman geçirme | ₺10.326 | ₺10.326 (aynı) |

Hedef ₺6.500–10.000 idi. Müzik artık düz işle yan yana durur, onu ezmez; yalnız çalan geçinir, biriktirmez.

**Bir saatin karşılığı** (yol dahil, evde çalışma hariç; altı hayat, altmış gün):

| Kim | Saati |
| --- | ---: |
| Gündelik iş (paket, emanet, kurye) | ₺13,1 |
| Müzik, 1. basamak | ₺9,2 |
| Müzik, 2. basamak | ₺9,4 |
| Müzik, 3. basamak | ₺10,3 |
| Müzik, 4. basamak | ₺13,4 |
| Müzik, 5. basamak | ₺16,8 |

**Kazanç tek sayıyla kesilmedi.** Altı sebep var; o an hangisi ağır basıyorsa sonuçta o yazar, köşenin hâli çalmadan önce de görünür (`sim/play/hobi.ts: sokakHali`):

- **Köşe:** aynı yerde her oturumun ardından duran azalır; yarısı her gece unutulur. Başka köşe tazedir.
- **Saat:** sabah herkes koşar (0,65), öğleden sonra hafta içi ölü saattir (0,75), 16.30–20.30 iş çıkışı en iyisidir (1,1), sonrası 0,85.
- **Hava:** yağmurda çalınmaz, dindikten sonra bir buçuk saat ıslak kaldırım (0,7); kışın duran azdır (0,75).
- **Yorgunluk:** günde ikinci oturumdan sonra parmak, bütün gün taşınan koliden sonra el ağırlaşır.
- **Ustalık:** daha yavaş gelir; aynı akşamın üçüncü oturumu az öğretir. Yeni başlayana cesareti için biraz bozuk para bırakılır, ustaya bırakılmaz.
- **Zabıta:** her gün aynı köşede çalanın yanına daha sık gelir.

Öteki yolların kazancı değişmez: `durust`, `kariyer` ve `duzen` kırk tohumda kuruşu kuruşuna aynı çıktı. Kazanılmış para, saz ve basamak kayıtta olduğu gibi durur (`tests/hobi.test.ts`).

## Hâl, mutfak ve hobi (D9a)

**Bir hayat neye benziyor** (beşer hayat, altmışar gün; ayakta geçen saatlerin payı):

| Hayat | Hâlleri | Olan istek |
| --- | --- | ---: |
| Akşamları dostlarla | Sakin %45, Huzurlu %23, Neşeli %19, Gururlu %6, Öfkeli %4, İlhamlı %2 | 9 (6–13) |
| "Canı ne isterse" | Sakin %41, Huzurlu %29, Neşeli %14, Gururlu %7, Öfkeli %5, İlhamlı %3 | 14 (11–16) |
| Boş zamanı evde | Sakin %61, Neşeli %12, Huzurlu %12, Gururlu %8, Öfkeli %6, Gergin %1 | 7 (3–9) |
| Parasız ve işsiz | Gergin %85, Gururlu %7, Sakin %5 | 8 (6–9) |

Parasız kalanın morali 83'e iner, ötekilerin 98–99'dur. Yani hâl hayatın aynasıdır: kimseye bedava neşe gelmez, kimse de sebepsiz kararmaz.

**Hobi:** altmış günde "canı ne isterse" diyen 58–68 saat verir ve dört hobide toplam yedi basamak çıkar; dokuz on resim yapar, mutfakta ikinci basamağa gelip üç yemek öğrenir. Hiçbiri bir iş kadar kazandırmaz.

**Üç küçük oyun** (0 ile 1 arası puan; dikkatli el, orta el, acele el): alev 0,89 / 0,79 / 0,62; teller 0,98 / 0,88 / 0,63; kablolar 0,86 / 0,82 / 0,61. Zarla geçen ortanın biraz altını alır.

## Mahalle hayatı (D8c)

**Seçim** (612 seçmen; rakipler Necdet 52, Şükran 44, Sedat 36 güçle gelir; oy payı 50 + farkın yaklaşık kendisidir):

| Aday | Güç | Necdet'e karşı | Şükran'a karşı | Sedat'a karşı |
| --- | ---: | ---: | ---: | ---: |
| İtibarı 18, herkese biraz yakın, kapı dolaşmamış | 28 | %27 | %35 | %43 |
| İtibarı 30, yakınlığı 20, birkaç kapı | 45 | %44 | %51 | %59 |
| İtibarı 45, yakınlığı 30, sekiz hafta kapı kapı | 64 | %61 | %69 | %77 |
| İtibarı 60, yakınlığı 40 | 81 | %77 | %85 | %91 |

Yani mühür tanınmayana verilmez; kapı dolaşmadan ve söz tutmadan da alınmaz. Ayda ₺1.240 getirir: asgari ücretten az, gelen istekler caba.

**Meclisin yaptırdıkları gerçekten işe yarar:** iskele lambasının altında gece soyulma 0,35 kat; bekçi kulübesiyle sokakta 0,6, evde 0,65 kat; kamerayla evde 0,8 kat; kasisle yaya kazası 0,65, çizgilerle 0,8 kat. Kapıda köpek varken eve hırsız girmesi 0,25 kat.

**Taş, kâğıt, makas** (720 el): rastgele oynayan %50, yüzü okuyan %75 kazanır. Kaybeden ₺3'lük çay ısmarlar; ikisinde de yakınlaşılır.

**Para:** hiçbiri geçindirmez. Kartı her gün dolduran ayda yedi sekiz ödül alır; beşte biri ₺60'lık zarftır (ayda ₺90 kadar), gerisi erzak, saksı, mama ve raftaki parçalar. Altı kişilik bir parti ₺9 ile ₺117 arasında tutar, ayda en çok üç kere yapılır.

## Bakanlar, sırlar ve sarı araba (D8b)

**İpe asan ve ipe bakan** (20'şer hayat, bir yıl, ortanca; asacak bir şeyi olan biri):

| Ne sıklıkta | 1. ay | 3. ay | 6. ay | 12. ay |
| --- | ---: | ---: | ---: | ---: |
| Her akşam | 15 | 59 | 160 | 520 |
| Üç günde bir | 8 | 29 | 75 | 222 |
| Haftada bir | 4 | 15 | 31 | 79 |

Her akşam asanın bir yılda reklamdan eline geçen ₺288'dir. Bakanı hazır verilmiş biri ayda ortalama şunu kazanır: 300 ve 1.000 bakanda ₺67, 3.000 bakanda ₺157, 9.000 bakanda ₺360. Bir ayda ortalama 1,6 kez sokakta tanınır, 0,4 reklam teklifi gelir, 0,2 kez rezil olunur. Yani ün en çok kira yardımı kadar para eder; asıl getirdiği kapılardır (tezgâhta indirim, görüşmede tanıyan biri), asıl götürdüğü de rahatlıktır.

## Alışkanlıklar ve çıkışı (D8a)

**Bırakmak** (24'er hayat, yarım yıl; tutukluk 65, ekstazide 40, sigarada 60). Bot her akşam o gün doğru olan cevabı verir; bir insan bundan kötü oynar. "İlk seferde", bıraktığı gece başlayıp doksan gün hiç kaymamak; "sonunda", yarım yılın bir yerinde doksan temiz günü tamamlamak:

| | Yalnız: ilk seferde | sonunda | kayma | Perşembe ve arayacak biri: ilk seferde | kayma | Doktor da varken: ilk seferde |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| İçki | %8 | %96 | 5,7 | %100 | 0,0 | %100 |
| Sigara | %71 | %100 | 0,7 | %100 | 0,0 | %100 |
| Esrar | %13 | %100 | 2,9 | %100 | 0,0 | %100 |
| Bonzai | %8 | %100 | 9,2 | %92 | 0,1 | %96 |
| Amfetamin | %8 | %92 | 6,3 | %100 | 0,0 | %100 |
| Buz | %0 | %100 | 13,5 | %79 | 0,3 | %92 |
| Kokain | %4 | %96 | 9,7 | %100 | 0,0 | %100 |
| Ekstazi | %71 | %100 | 0,4 | %100 | 0,0 | %100 |
| Ketamin | %8 | %92 | 5,2 | %100 | 0,0 | %100 |
| Eroin | %0 | %83 | 18,9 | %42 | 1,2 | %71 |
| Yeşil reçete | %0 | %88 | 6,3 | %92 | 0,1 | %100 |
| Kapsül | %38 | %100 | 2,3 | %100 | 0,0 | %100 |
| Bahis | %0 | %96 | 7,1 | %100 | 0,0 | %100 |

Yani tek başına da çıkılır, ama düşe kalka; biriyle çoğu kez ilk seferde. En zoru eroindir: tek başına her on hayattan ikisi yarım yılda çıkamıyor, doktorla bile üçte biri ilk seferde kayıyor. İçkiyi, yeşil reçeteyi ve kapsülü birden ve doktorsuz kesmek hastaneye düşürebilir (yarım yılda 0,4–0,6 kez).

**Sürdürmek** (12'şer hayat, yarım yıl; tutukluk 30'dan başlar, her akşam ne istiyorsa verilir):

| | Sonunda tutukluk | Ayda | Arka kapıya borç | Hastane | Moral | Sağlık | Kalan izler |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| İçki | 100 | ₺718 | – | 0,0 | 5 | 71 | uyku, karaciğer, çöküntü |
| Sigara | 73 | ₺288 | – | 0,0 | 100 | 100 | yok |
| Esrar | 100 | ₺923 | ₺1.022 | 0,0 | 53 | 67 | hafıza, akciğer |
| Bonzai | 100 | ₺910 | ₺593 | 2,0 | 3 | 1 | akciğer, böbrek, çöküntü |
| Amfetamin | 100 | ₺1.098 | ₺1.324 | 0,8 | 5 | 1 | kalp, kilo, uyku, diş, çöküntü |
| Buz | 100 | ₺1.279 | ₺2.087 | 1,0 | 0 | 1 | kalp, diş, kilo, uyku, çöküntü |
| Kokain | 100 | ₺1.288 | ₺3.140 | 1,3 | 3 | 1 | kalp, kilo, uyku, çöküntü |
| Ekstazi | 0 | ₺0 | – | 0,0 | 100 | 100 | yok |
| Ketamin | 100 | ₺1.008 | ₺1.831 | 0,8 | 5 | 1 | mesane, hafıza, çöküntü |
| Eroin | 100 | ₺1.159 | ₺1.392 | 3,1 | 3 | 0 | diş, kilo, uyku, böbrek, çöküntü, hafıza, karaciğer |
| Yeşil reçete | 100 | ₺929 | ₺979 | 0,2 | 5 | 49 | hafıza, çöküntü |
| Kapsül | 100 | ₺741 | ₺10 | 0,1 | 7 | 100 | çöküntü |
| Bahis | 73 | ₺1.166 | – | 0,0 | 86 | 100 | uyku |

Asgari ücretin ₺1.404 olduğu yılda ağır bir alışkanlık ayda ₺900–1.290 götürür. Yalnız haftada bir gece olan ekstazi yarım yılda kendiliğinden geçer.

**Kâtibin üç hayatı, 10'ar tohum, 180 gün** (`tests/lives.ts`; aynı iş, aynı huy, aynı tohumlar):

| | Altı ay sonunda elindeki (ortanca) | Alışkanlığa giden | Kirayı hep vaktinde ödeyen |
| --- | ---: | ---: | ---: |
| İçmeyen (`kariyer`) | ₺11.936 | – | 10/10 |
| İçen, iki ay sonra bırakan (`birakan`) | ₺11.736 | ₺682 | 6/10 |
| İçmeye devam eden (`bagimli`) | ₺7.903 | ₺1.825; üstüne ₺3.563 trafik cezası | 6/10 |

Yeniden ölçmek: `node --experimental-strip-types src/games/social-engine/tests/lives.ts bagimli 180 1 10`; ötekiler `habit.test.ts` ve `sabah.test.ts` içindeki sınırlarla korunur.

## Ad, kapı ve ocak (D7d)

Otuzar hayat; kapı ve adamlar üçer ay, ocak yarım yıl. "Sakin", 45 dakika içinde cevap vermeyenin yoludur: masrafsız ve kimseyi kırmayan. "İyi", her seferinde en iyi sonucu arayandır.

**Kapı.** Ad büyüdükçe kapı daha sık çalınır:

| Basamak | Ayda gelen rica | Sakin: ayda verilen | ayda itibar | İyi: ayda verilen | ayda itibar |
| --- | ---: | ---: | ---: | ---: | ---: |
| Selam Verilen | 2,1 | ₺47 | +2,4 | ₺241 | +4,9 |
| Delikanlı | 2,7 | ₺61 | +2,7 | ₺336 | +6,1 |
| Ağabey, Abla | 3,3 | ₺68 | +2,9 | ₺402 | +8,0 |
| Reis | 4,1 | ₺83 | +4,2 | ₺483 | +10,1 |
| Baba, Ana | 4,8 | ₺582 | +4,5 | ₺1.027 | +11,7 |

Son basamakta her pazar kurulan sofra haftada ₺120 götürür; sakin sütunundaki sıçrama odur.

**Adamlar.** Ayda üç olay. Sakin yol ayda ₺15 tutar ve üç ayda sadakate 16 katar; iyi yol ₺93 tutar, 24 katar. Alacağı olan, gözü karşı masaya kayan ve ilk beş gününde olan kimse derdini getirmez.

**Başkasının ocağı.** Her işte ocağın en çok hoşuna giden yolu seçen biri: ilk basamak ortalama on yedinci gün, sağ kolluk altmışıncı gün. Yarım yılda ₺10.231 (ayda ₺1.705; asgari ücret ₺1.404'tü), karşılığında maneviyat 19 düşer.

**İşi nasıl yaptığın** (`sim/crime/ad.ts`; adı üç tarzdan biriyle anılmayan için hepsi 1 ya da 0'dır):

| | Sessiz | Sert | Kanlı |
| --- | ---: | ---: | ---: |
| Dosyanın soğuma hızı | ×1,15 | ×1 | ×0,8 |
| Sokakta polisin bakışı | ×0,85 | ×1 | ×1,2 |
| Ceza | ×0,95 | ×1 | ×1,15 |
| Haraçta ihtimal | −6 puan | +8 puan | +6 puan |
| Tanık, rica edilince | +6 puan | −6 puan | −10 puan |
| Tanık, korkutulunca | −4 puan | +8 puan | +12 puan |
| Kapıya gelen ricanın arası | ×1 | ×1,15 | ×1,7 |

**Suç yolu, 10 hayat, 180 gün** (`tests/lives.ts suc`, tohum 1–10, D7c'dekiyle aynı bot): altı ay sonunda elindeki (ortanca) ₺10.623, içeride geçen gün (ortanca) 95, gözaltı (ortalama) 5,2. D7d'den önce ₺12.581, 92 ve 5,1'di.

## Dosya ve kameralar (D7c'nin kalanı)

**Suç yolu, 10'ar hayat, 180 gün** (`tests/lives.ts suc`, tohum 1–10, ikisinde de aynı). Bot boyunluk takmaz, kutuya bakmaz, avukata satır ayıklatmaz; kör giden birinin farkı budur:

| | Kutular asılmadan | Sonra |
|---|---:|---:|
| Altı ay sonunda elindeki (ortanca) | ₺14.465 | ₺12.581 |
| İçeride geçen gün (ortanca) | 82 | 92 |
| Gözaltı (ortalama) | 4,5 | 5,1 |

**Bir işten sonra üç hafta** (200'er tohum; günde dört saat sokakta, gerisi evde; bakkalın kapısında, dükkâncı görürken):

| | Yakalanan | Dosyadaki delil |
|---|---:|---:|
| Gece kepengi, yüzü açık | %100 (ilk gün) | 0,75 |
| Gece kepengi, boyunlukla | %9 | 0,46 |
| … sonra montunu da değiştirdi | %2 | 0,46 |
| Gasp, yüzü açık | %100 (ilk gün) | 0,96 |
| Gasp, boyunlukla | %98 (ilk gün) | 0,53 |
| … sonra montunu da değiştirdi | %42 | 0,56 |

Yani boyunluk küçük işi örter, büyüğünü örtmez; büyüğünde mont da değişmeli, asıl çare evde oturmaktır. Karşılığı: örtülü birinin raconu yarısından az artar (adını kimse bilmez), haraç toplayamaz, üniforma görünce açması istenir.

**Avukatın satırları** (`world/crime/tani.ts: TUR`): hâkim yüzü yüzde 50, montu 68, plakayı 46, kamerayı 60, saati 64 ihtimalle dosyadan çıkarır; ağır suçta sekiz puan eksik, tanıdığı çok olana biraz fazla.

**İçeridekinin evi** (200'er hayat, kırk gün içeride, başlangıç sadakati 58):

| | Konuşan | Çıkarken sadakati | Dışarıdaki arkadaşının sadakati |
|---|---:|---:|---:|
| Kapısını kimse çalmadı | %94 | 58 | 56 |
| Cuma zarfı söz verildi | %18 | 78 | 66 |
| Zarf ve her pazar görüş | %8 | 100 | 72 |

Yeniden ölçmek: `node --experimental-strip-types src/games/social-engine/tests/lives.ts suc 180 1 10`; ötekiler `tani.test.ts` ve `gorus.test.ts` içindeki sınırlarla korunur.

## Ömür (E1)

**Dört yol, 200'er tohum** (`tests/omur.ts`; yirmi beş yaşından sonuna kadar, her gün oyunun kendi kurallarından geçerek; sorular oyuncunun bastığı düğmelerle cevaplanır). Yirmi beşindeki birinin ülkedeki ortalaması 79,9 (kadın 82,3, erkek 77,4):

| Yol | Ortalama | Onda biri şundan önce | Ortanca | Onda biri şundan sonra | Ömürde sorulan | Can pazarı | Habersiz | En çok neden |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| Dikkatli: sigara yok, hareketli, yılda bir kontrol | 87,4 | 77 | 88 | 98 | 20 | 0,5 | %4 | yaşlılık 171, kalp 13, kanser 7, felç 7 |
| Sıradan: üçte biri sigara içer, arada bir hareket | 77,8 | 64 | 80 | 91 | 46 | 1,9 | %3 | yaşlılık 91, felç 25, kalp 23, kanser 21, zatürre 15 |
| Bağımlı: eroin, sigara, içki; arada temiz aylar | 49,1 | 29 | 49 | 69 | 25 | 5,8 | %3 | aşırı doz 74, kanser 29, kalp 24, felç 23, zatürre 19 |
| Suçlu: elli sekizine kadar kavga, bölge, husumet | 46,9 | 27 | 41 | 76 | 64 | 7,7 | %1 | bıçak 51, hesaplaşma 38, husumet 35, kurşun 15 |

"Habersiz": önünde hiçbir işaret, tehdit ya da görünen tehlike olmadan biten hayat. "Can pazarı": ömür boyu kaç kere son şansa kalındığı. Aynı tohum aynı ömrü ve aynı nedeni verir.

**Zemin: ülkenin tablosu.** Bin kişiden kaçı bir yıl sonrasını görmez (TÜİK, Hayat Tabloları 2017–2019, bülten 33711; tek yaşlık tablo `world/body/fate.ts: TABLO`):

| Yaş | Erkek | Kadın | Bunun dış nedenlere düşen payı |
| ---: | ---: | ---: | ---: |
| 20 | 0,66 | 0,26 | %51 |
| 30 | 0,74 | 0,30 | %28 |
| 40 | 1,21 | 0,67 | %15 |
| 50 | 3,56 | 1,76 | %8 |
| 60 | 10,87 | 4,86 | %4 |
| 70 | 27,80 | 14,77 | %2 |
| 80 | 74,80 | 53,72 | %2 |

Dış nedenlerin payı: 15–24 yaşta yüzde 50,9 (TÜİK, İstatistiklerle Gençlik 2017), yetmişlerde kırkta bir (TÜİK, Ölüm Nedeni İstatistikleri 2017). Kaza ve şiddet bu yüzden zemine değil, oyuncunun yaptıklarına bağlıdır; hastalığın payı (kalan) aşağıdakilerle çarpılır.

**Üstüne konan.** Her satır ülkenin ortalamasına göredir (1 = herkes gibi); hepsi üst üste binince çarpım 8'de durur.

| Ne | Oyunda | Kaynak |
|---|---|---|
| Sigara | hiç içmeyen 0,64, çok içen 1,79 (2,8 kat) | Jha ve ark. 2013, NEJM 368:341: 2,8–3,0 kat, en az on yıl; kırktan önce bırakan neredeyse hepsini geri alır |
| İçki | 0,96 – 2,02 | Wood ve ark. 2018, Lancet 391:1513: haftada 350 gramın üstü kırk yaşında dört beş yıl kısaltır |
| Eroin ve ötekiler | en çok 2,5 kat; aşırı doz ayrıca | Larney ve ark. 2020, JAMA Psychiatry: yüz kişi-yılda 1,6 ölüm, on kat |
| Kilo | beden kitle endeksi 25'in üstünde her 5 için 1,29 kat | Prospective Studies Collaboration 2009, Lancet 373:1083 |
| Hareket | 1,18 – 0,78 | Arem ve ark. 2015, JAMA Intern Med 175:959: önerilen kadarı 0,69 |
| Uyku | az uyuyan 1,14 kat | Cappuccio ve ark. 2010, Sleep 33:585: 1,12 |
| Uzun mutsuzluk | 1,55 kat | Cuijpers ve ark. 2014, Am J Psychiatry: 1,52 (düzeltilmiş) |
| Ağır iş | 1,16 kat | DSÖ ve ILO 2021: haftada 55 saatten çoğunda felç %35, kalp %17 fazla |
| Şeker, tansiyon, kalp, nefes | her basamak için bakılmayanda +0,36, bakılanda +0,10 | ERFC 2011, NEJM 364:829: şekerde 1,8 kat |
| Yılda bir kontrol | 0,92 | oyunun kendi sayısı [Öneri] |
| Borç ve husumet | en çok 1,28 kat; tehdit ayrıca | oyunun kendi sayısı [Öneri] |

**Son şans.** Çoğu nedenin yaşama ihtimali yüzde 55 ile 90 arasında başlar; doğru yol çoğu zaman 10–14 puan ekler, "geçer" demek 12–44 puan götürür. Yanında biri varsa +4, yoksa −5; kendiliğinden 112'yi arayan saat kalabalıkta +6, yalnızken +14; bedenin iyiyse artar, elli beşten sonra her yıl
0,6 puan eksilir. En iyisi yüzde 96, en kötüsü yüzde 5.

**Bulaşıcı hastalıklar.**

| | Belirti kaçıncı gün | Hiç belirti vermez (kadın, erkek) | Kondom ne kadar düşürür | Kaynak |
|---|---|---|---|---|
| Belsoğukluğu | 1–14 | %60, %25 | %71 | CDC, Gonorrhea Detailed Fact Sheet; USAID 2015 |
| Klamidya | 7–21 | %75, %50 | %75 | Utah Sağlık Dairesi (CDC'nin bilgisi); USAID 2015 |
| Frengi | 10–90, çoğu 21 | %50, %30 | %66 | CDC, Syphilis Detailed Fact Sheet; Holmes ve ark. 2004 (DSÖ Bülteni) |
| Uçuk | 2–12 | %80, %80 | %50 | CDC herpes bilgi notları; Wald ve ark. 2005 |

Bir gecede karşıdakinde olma ihtimali oyunun kendi sayısıdır [Öneri]: pavyon %9, Sokhane'den biri %6, Amhane %5, otel %2.

Yeniden ölçmek: `node --experimental-strip-types src/games/social-engine/tests/omur.ts 200` (bu makinede iki dakika).

## Askerlik

Yüz genç erkek (22 yaşında, lokantada on üç aydır kadrolu, bir sevgilisi var) sevk gününden terhise kadar dakika dakika yaşandı (`SE_N=100`, `tests/school.test.ts`):

- **Hepsi döndü.** On iki ayda ortalama ayda bir şey oldu; on dört ayrı kışla an'ının hepsi görüldü. Kimse aç kalmadı, sağlığı ya da morali dibe vurmadı.
- **Sevgili:** 53'ü bekledi, 47'si ayrıldı. Yakın olan bekliyor, yeni olan beklemiyor.
- **İş:** kıdem tazminatı giderken ödenir. Dönenlerin 51'i eski işine geri çağrıldı; ustasının memnun olduğu kişi yarısıydı.
- **Ev:** odayı boşaltan borçsuz döner, kirayı bankadan ödeten de. Hiçbir şey yapmadan giden borçla, icrayla ya da evsiz döner.
- **Bedelli** (Ağustos 2018 ve Haziran 2019'dan sonra): ₺15.000 ya da ₺31.343'ten başlayan para; yirmi bir gün ya da bir ay. İki yıllık birikimi götürür.


## İlk beş hafta

Aynı botlar, 60'ar hayat, D10'un kurallarıyla. Varlık değil, **ilk sabahtan beri kazanılan** yazar.

| Yol | Hayat | 7. gün | 14. gün | 21. gün | 28. gün | 35. gün | En kötü onda biri | En iyi onda biri | İlk kira ödendi | Vaktinde | İçeride geçen gün | Tutuklanma | Moral | Sağlık |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Dürüst iş | 60 | ₺697 | ₺329 | ₺1.073 | ₺1.799 | ₺2.463 | ₺259 | ₺2.633 | %100 | %100 | 0 | 0,0 | 92 | 100 |
| Ticaret | 60 | ₺688 | ₺346 | ₺1.147 | ₺1.829 | ₺2.029 | ₺1.331 | ₺2.498 | %100 | %100 | 0 | 0,0 | 87 | 100 |
| Suç | 60 | ₺1.690 | ₺1.577 | ₺1.645 | ₺1.453 | ₺350 | −₺1.816 | ₺3.043 | %85 | %78 | 14 | 1,0 | 29 | 83 |
| Kumar | 60 | −₺421 | −₺1.561 | −₺1.645 | −₺1.584 | −₺1.636 | −₺4.959 | −₺1.003 | %8 | %7 | 0 | 0,1 | 71 | 66 |
| Karışık | 60 | ₺2.144 | ₺1.834 | ₺2.444 | ₺2.622 | ₺2.798 | ₺1.063 | ₺4.783 | %90 | %53 | 14 | 0,9 | 69 | 74 |
| Kadrolu iş | 60 | ₺499 | −₺141 | ₺1.174 | ₺1.611 | ₺1.940 | ₺1.058 | ₺2.349 | %100 | %100 | 0 | 0,0 | 95 | 100 |
| Kurs, sonra iş | 60 | ₺498 | −₺141 | ₺976 | ₺1.322 | ₺1.682 | ₺719 | ₺2.004 | %100 | %100 | 0 | 0,0 | 97 | 100 |
| Esnaf | 60 | ₺689 | ₺371 | ₺1.084 | ₺1.822 | ₺2.577 | ₺2.310 | ₺2.787 | %100 | %100 | 0 | 0,0 | 94 | 100 |
| Yalnız zaman geçirme | 60 | ₺697 | ₺320 | ₺1.034 | ₺1.765 | ₺2.493 | ₺2.305 | ₺2.776 | %100 | %100 | 0 | 0,0 | 100 | 100 |
| Kadrolu iş, her akşam içki | 60 | ₺334 | −₺461 | ₺747 | ₺1.168 | ₺1.536 | ₺656 | ₺1.824 | %100 | %80 | 0 | 0,0 | 89 | 100 |
| Aynısı, iki ay sonra bırakan | 60 | ₺334 | −₺461 | ₺747 | ₺1.168 | ₺1.536 | ₺656 | ₺1.824 | %100 | %80 | 0 | 0,0 | 89 | 100 |

- Suçun kazandırdığı, dürüst işin kaç katı: 1. hafta 2,4, 2. hafta 4,8 (kira haftası; dürüst olanın elinde az kalır), 3. hafta 1,5, 4. hafta 0,8, 5. hafta 0,1.

## İstenenler ve sonuç

| İstenen | Sonuç |
|---|---|
| Dürüst oyuncu ilk ay kirasını tohumların en az %80'inde öder | %100'ünde öder |
| Hiçbir yol ötekilerin hepsini iki kattan fazla ezmez | En çok kazandıran Esnaf, ikincinin (Ticaret) 1,04 katı; iki yılda 1,11 |
| Sürekli zaman geçirmek en kârlı yol olmaz (D1) | 180. günde Esnaf yolunun 0,61, iki yılda en kârlının 0,50 katı |
| Kadrolu iş ölü seçenek olmaz (D2) | 180. günde dürüst işin 0,95, iki yılda 0,96 katı; aksatmayanın %83'ü bir yılda yükselir |
| Belge masrafını iki yılda çıkarır, ilk aylarda geride bırakır (D3) | 60. günde 0,83, 180. günde 0,93, iki yılda 1,11 |
| Dükkân ne ölü ne ezici olur; başkasına bırakılan dükkân kendiliğinden kazandırmaz (D4a) | 180. günde dürüst işin 1,64, iki yılda 1,47 katı; hiç uğranmayan dükkânların yedisi zararda, internet kafe başa baş |
| Suç hızlı ama bedelli | İlk hafta dürüst işin 2,4, ikincide 4,8, üçüncüde 1,5 katını kazandırır, dördüncü haftada geride kalır; yarım yılın 88 günü içeride geçer |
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
