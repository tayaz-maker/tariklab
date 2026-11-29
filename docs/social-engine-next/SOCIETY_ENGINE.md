# SOCIETY_ENGINE — mahalleli nasıl yaşar

## Kadro
30 yetişkin, kurgusal mahalleli (`world/people.ts`): esnaf (çaycı, bakkal, aşçı, garson,
balıkçı, simitçi, sahaf, iskele görevlisi, kayıkçı), kapalı dükkânda çalışanlar (eczacı,
terzi, turşucu), temizlik işçisi, gece bekçisi, sokak müzisyeni, vapurla karşıya giden altı
çalışan ve emekliler. Her birinin evi, uyku saatleri, hobileri ve anlatacak üç şeyi vardır.
Ayrıca altı sokak kedisi.

## Karar döngüsü
Bir işi biten herkes sıradakini aynı sırayla seçer (`sim/npc.ts → decide`):

1. Uyku saatiyse eve gider, uyur.
2. Vardiyadaysa işinin başına geçer (öğün saatinde ve acıkmışsa önce yer).
   Vardiyaya 12 dakikadan az kaldıysa şimdiden yola çıkar; daha erkense seçtiği iş
   vardiyaya yetişecek şekilde kısaltılır.
3. Açlık 62'yi geçtiyse hemen yemek planlar.
4. Karşıda çalışıyorsa vapuruna göre kahvaltı eder, iskeleye iner.
5. Öğün saatiyse yer: lokanta, simitçi, bakkal ya da ev.
6. Boş zamandır: çay, bank, balık, kedi besleme, alışveriş, müzisyeni izleme, gezinti, ev.

Yağmurda dışarıdaki işler gözden düşer, herkes içeri çekilir. Yatma saatine 45 dakika kala
eve dönülür.

## Sohbet
Yan yana oturan ya da duran iki kişi konuşmaya başlar; ekranda konuşma balonları görünür,
aralarındaki yakınlık artar. Sosyal olanlar birinin yanındaki boş yeri seçer.

## Vapur
Günde 12 sefer. Konumu yalnız saate bağlıdır. Yolcular iskelede bekler, vapur kalkarken
"karşıya" geçer, dönüş vapuruyla geri gelir. Vapuru kaçıran bir sonrakine biner.

## Şimdilik soyut bırakılanlar (bilerek)
- Maaş ve emekli aylığı her gece yarısı düz bir tutar olarak yatar; gerçek ekonomi 3. aşamada.
- Evde yenen yemeğin malzemesi takip edilmez.
- Karakterler suç işlemez; 4. aşamada.

## Ölçüler
`tests/sim.test.ts` iki ayrı tohumla 30'ar gün koşar; sınırlar ACCEPTANCE_TESTS.md'dedir.
