# FETRET — Arayüz metinleri (tam döküm)

Üretim: `araclar/metin-cikar.mjs` (dize sabiti çıkarıcı) + `araclar/tablo-kur.mjs` (süzme, veri adları, sınıflama). Kaynak ağaç salt okunur tarandı.

## Okuma kılavuzu

- **EN / PL sütunları:** FETRET için hiçbir çeviri kaynağı yoktur (bkz. arayuz.md §3). Bu yüzden her satırda `—(yok)` yazar; bu bir çıkarım hatası değil, bulgudur.
- `{…}` çalışma anında doldurulan şablon yeridir (ad, sayı, il). Aynı dosyada yinelenen metin tek satırda, satır numaraları virgülle verilir.
- **Anlaşılır mı?** sütunu kural tabanlı ilk geçiştir (eski/açıklanmamış terim sözlüğü), ardından örnekleme ile elle denetlenip kurallar düzeltildi (1.400+ satırın her biri tek tek elle puanlanmadı). “Kısmen/Hayır” gerekçesi satırdaki *ilk* sorunlu terimi söyler; bir satırda birden çok terim olabilir.
- Kapsam dışı bırakılanlar (bilerek): 246 kartın gövdeleri (aşağıda istatistik), aktör profilleri (31 aktör × çıkar/korku/hırs, toplam 3.746 karakter; aktör penceresinde görünür), `tarih_verisi.json` kişi/olay notları ve kaynakça künyeleri (“Tarihte kimdi?”, “Kaynak ve tarih notu” açılırlarında görünür), `motor/anlati-istem.js` (yapay zekâ yönergeleri; oyuncu görmez), `motor/veri.js` ≥36. satır ve `motor/anlati.js` 273–353 (geliştirici tanı iletileri), `motor/rakip.js` (görünür metin üretmiyor).

## Özet

- Toplam satır: **1424** (tekilleştirilmiş). Evet: 1073 · Kısmen: 315 · Hayır: 18 · ekranda olmayan: 18
- Dosya başına: index.html 6 · arayuz/uygulama.js 111 · arayuz/sekmeler.js 218 · arayuz/pencereler.js 150 · arayuz/parcalar.js 57 · arayuz/harita.js 18 · arayuz/anlati.js 61 · motor/ahit.js 5 · motor/anlati.js 90 · motor/durum.js 5 · motor/ekonomi.js 18 · motor/eylemler.js 114 · motor/hedef.js 2 · motor/index.js 2 · motor/kardes.js 19 · motor/kartlar.js 1 · motor/kayit.js 44 · motor/kosul.js 1 · motor/sadakat.js 37 · motor/savas.js 76 · motor/soz.js 31 · motor/takvim.js 4 · motor/tarih.js 6 · motor/tertip.js 33 · motor/tur.js 41 · motor/veri.js 13 · veri/harita.json 62 · veri/oyun_verisi.json 199
- EN karşılığı olan satır: **0** · PL karşılığı olan satır: **0**

## Açıklanmamış / eski terim sözlüğü (öncelikli)

| Terim | Oyundaki anlamı | Nerede geçiyor (örnek) | Açıklaması var mı? |
|---|---|---|---|
| salma | olağanüstü vergi (yılda bir) | motor/eylemler.js:263; sekmeler.js:270 rehber | Yalnız düğme metninde parantez içinde |
| ahit / ahdi | kardeşle ya da komşu güçle antlaşma (saldırmazlık / ittifak) | sekmeler.js:42-53, 210, 448; pencereler.js:182-196 | Hayır (süre ve bozma bedeli var, tanım yok) |
| ihsan (iç adı: lütuf) | bir kişiye akçe karşılığı bağlılık artırma | sekmeler.js:210, 381; motor/eylemler.js:42, 267 | Hayır |
| tertip | gizli plan: suikast, ayartma, isyan, iftira, kaçırma | sekmeler.js:12, 34, 486-488; motor/tertip.js:14-18 | Tür açıklamaları var; ‘tertip’ sözcüğünün kendisi yok |
| tedbir | sana kurulan tertiplere karşı koruma düzeyi | sekmeler.js:488; motor/eylemler.js:44, 287 | Evet (Tertip sekmesinde bir cümle) |
| söz / hatır / sözünün ağırlığı | serbest yazıyla vaat; hatır = hafıza puanı; ağırlık = güven % | anlati.js:353-452; pencereler.js:408 | Yardımda var; ‘hatır’ sayısı hiçbir yerde görünmez |
| gönül / bağlılık / sadakat | aynı 0-100 değer için üç ayrı ad | parcalar.js:163 (gönül), sekmeler.js:326 (bağlılık), harita.js:7 (Sadakat) | Tutarsız adlandırma |
| kin / kırgınlık | kardeşin sana düşmanlık puanı | sekmeler.js:424, 448; pencereler.js:163-168 | Evet (kinMetni) |
| ulufe | asker maaşı (mevsimlik gider) | sekmeler.js:172-186, 529; motor/ekonomi.js:119-158 | Hayır |
| akçe / kese | para birimi; ikisi aynı sayı için kullanılıyor | anlati.js:347 ‘kese akçe’; motor/soz.js:181 ‘kese’ | Hayır (birim ilişkisi belirsiz) |
| bölük | asker birimi (veride: ‘yüz kişilik bölük’) | her yerde; oyun_verisi.json sabitler.askerBirimi | Hayır — tanım veride var ama arayüz göstermiyor |
| payitaht / taht şehri | başkent ili | sekmeler.js:314; motor/savas.js:356-367 | Hayır; iki ad karışık |
| kip | oyun modu (tarihî / alternatif) ve harita modu | uygulama.js:390, 547 | Kip seçenekleri açıklı; sözcük alışılmadık |
| tohum | rastgelelik tohumu (seed) | uygulama.js:394-396 | Bir dipnot var; yine de teknik |
| yuva | kayıt yeri | uygulama.js:184 | Hayır |
| süzgeç | günlük filtresi (yalnız aria-label ve boş durum metni) | sekmeler.js:562, 565 | — |
| duruş (karşıla / temkinli / bekle) | ordunun komşu saldırısına tepkisi | sekmeler.js:145-152; motor/savas.js:250 | Kısmen (title ipucu + dipnot) |
| çözülme | muharebeden önce askerin dağılması/karşıya geçmesi | pencereler.js:221 | Yardımda |
| savaş bezginliği | moral çarpanını düşüren sayaç | uygulama.js:513; parcalar.js:175 | Hayır |
| huruç | kuşatılanın çıkış yapması | pencereler.js:205 | Hayır |
| hutbe ve sikke / metbu / tâbi | hükümdarlık ilanı; Timur’a bağlılık | motor/eylemler.js:275, 487-498 | Hayır |
| subaşı, kazasker, beylerbeyi, nişancı | divan makamları | oyun_verisi.json makamlar | Etki cümlesi var |
| emanet / rehine | Musa’nın Timur elinde tutulması | sekmeler.js:110, 158 | Kısmen |
| vakayiname | oyunun yıl yıl yazılan kroniği | sekmeler.js:532; anlati.js:315-338 | Dipnotta dolaylı |
| eylem puanı ↔ divan eylemi | mevsimde 3 hak | sekmeler.js:207 (‘eylem hakkın’), 331/487 (‘eylem puanı’), uygulama.js:534 (‘divan eylemi’) | Üç farklı ad |

## Olay kartları (gövdeler tabloya alınmadı)

Kaynak: `veri/kartlar.json` — 246 kart, 708 seçenek (kart başına 2–3, ortalama 2.88), 197 zar sonucu metni. Tema dağılımı: diplomasi 70, tarih 5, saray 33, kisi 44, savas 52, din 10, ekonomi 20, halk 12. Etiket: tarihte_olan 147, alternatif 99. Çeviri: EN —(yok), PL —(yok).

| Alan | Adet | Toplam karakter | En kısa | Ortalama | Ortanca | %90 | En uzun | Eşik | Eşiği aşan |
|---|---|---|---|---|---|---|---|---|---|
| Başlık (baslik) | 246 | 4.809 | 6 | 20 | 19 | 26 | 39 | > 40 | 0 |
| Başlık | 246 | 4.809 | 6 | 20 | 19 | 26 | 39 | > 48 | 0 |
| Gövde (metin) | 246 | 52.834 | 81 | 215 | 217 | 266 | 311 | > 420 | 0 |
| Seçenek etiketi (secenekler[].metin) | 708 | 33.677 | 12 | 48 | 47 | 67 | 93 | > 40 | 481 |
| Seçenek etiketi | 708 | 33.677 | 12 | 48 | 47 | 67 | 93 | > 48 | 325 |
| Zar sonucu metni (zar.metin / yoksaMetin) | 197 | 9.862 | 18 | 50 | 49 | 72 | 94 | > 48 | 100 |
| Kaynak notu (kaynakNotu) | 246 | 80.457 | 95 | 327 | 326 | 477 | 684 | > 420 | 47 |

- En uzun başlıklar: a_i_venedik_ve_tonteres (39), a_bursa_carsisi (31), a_m_derbent_mi_domanic_mi (31)
- En uzun gövdeler: b_karaman_ittifaki (311), b_kosmidion_suleyman (305), a_m_anadoluyu_bolmek (304)
- En uzun seçenekler: b_sigismund_golgesi/tehdit (93): “Stefan'a Belgrad'ın sahibinin Macar değil sen olduğunu bildirip haracını iki katına çıkardın.” · b_musayi_salmak/tut (92): “Musa'nın yolunu açtın ama yanına asker vermedin; askerini Süleyman'a karşı kendine sakladın.” · a_i_muhurlu_kardes/bekle (89): “Kılıç çekmedin; Musa'yla şehrin dışında görüşüp Timur'un gidişini beklemeye karar verdin.”
- Toplam kart metni (başlık + gövde + seçenek + zar + kaynak notu): 181.639 karakter.

## Tablo

| # | Kaynak dosya:satır | TR | EN | PL | Anlaşılır mı? |
|---|---|---|---|---|---|
| | **index.html** | | | | |
| 1 | index.html:7 | FETRET: Fetret Devri'nde (1402-1413) dört şehzadeden biriyle taht kavgası. Sıra tabanlı strateji ve saray entrikası. | —(yok) | —(yok) | Evet |
| 2 | index.html:8 | FETRET 1402-1413 · TarikLab | —(yok) | —(yok) | Evet |
| 3 | index.html:16 | 1402 – 1413 | —(yok) | —(yok) | Evet |
| 4 | index.html:17 | FETRET | —(yok) | —(yok) | Evet |
| 5 | index.html:18 | Yükleniyor… | —(yok) | —(yok) | Evet |
| 6 | index.html:23 | FETRET tarayıcıda çalışan bir oyundur; oynamak için JavaScript açık olmalı. | —(yok) | —(yok) | Evet |
| | **arayuz/uygulama.js** | | | | |
| 7 | arayuz/uygulama.js:180,184 | Otomatik kayıt | —(yok) | —(yok) | Evet |
| 8 | arayuz/uygulama.js:184 | Yuva {…} | —(yok) | —(yok) | Kısmen: ‘yuva’ = kayıt yeri (slot); alışılmadık |
| 9 | arayuz/uygulama.js:191 | boş | —(yok) | —(yok) | Evet |
| 10 | arayuz/uygulama.js:192 | okunamayan kayıt | —(yok) | —(yok) | Evet |
| 11 | arayuz/uygulama.js:193,500 | tarihî | —(yok) | —(yok) | Evet |
| 12 | arayuz/uygulama.js:193 | · bitti | —(yok) | —(yok) | Evet |
| 13 | arayuz/uygulama.js:193,500 | alternatif | —(yok) | —(yok) | Evet |
| 14 | arayuz/uygulama.js:209,247 | Kayıt yüklendi. | —(yok) | —(yok) | Evet |
| 15 | arayuz/uygulama.js:215 | Bu mevsim {…}, bu oyunda {…} çağrı hakkın var. | —(yok) | —(yok) | Evet |
| 16 | arayuz/uygulama.js:216 | Kapalı: bütün yazılar oyunun kendi hazır metinlerinden gelir. | —(yok) | —(yok) | Evet |
| 17 | arayuz/uygulama.js:217 | Sunucuda anlatıcı kapalı: oyun hazır metinlerle eksiksiz sürer. | —(yok) | —(yok) | Evet |
| 18 | arayuz/uygulama.js:218 | Anlatıcıya ulaşılamıyor: oyun hazır metinlerle eksiksiz sürer. | —(yok) | —(yok) | Evet |
| 19 | arayuz/uygulama.js:219 | Açık. Anlatıcı yalnız yazı yazar; kuralları ve sonuçları oyun belirler.{…} | —(yok) | —(yok) | Kısmen: ‘uç beyi’ = sınır beyi; açıklanmıyor |
| 20 | arayuz/uygulama.js:220 | Bağlantı ilk yazıda denenir.{…} | —(yok) | —(yok) | Evet |
| 21 | arayuz/uygulama.js:236 | Elle kayıt | —(yok) | —(yok) | Evet |
| 22 | arayuz/uygulama.js:237 | {…} kaydedildi. | —(yok) | —(yok) | Evet |
| 23 | arayuz/uygulama.js:239 | Kaydet | —(yok) | —(yok) | Evet |
| 24 | arayuz/uygulama.js:247 | Asıl kayıt bozuktu; bir önceki kayıt yüklendi. | —(yok) | —(yok) | Evet |
| 25 | arayuz/uygulama.js:248 | Yükle | —(yok) | —(yok) | Evet |
| 26 | arayuz/uygulama.js:254 | Sil | —(yok) | —(yok) | Evet |
| 27 | arayuz/uygulama.js:261,324,727 | FETRET | —(yok) | —(yok) | Evet |
| 28 | arayuz/uygulama.js:262,497 | Menü | —(yok) | —(yok) | Evet |
| 29 | arayuz/uygulama.js:264 | Bu tarayıcıda kalıcı depolama kapalı: kayıtlar yalnız bu sekme açıkken durur. Kaydını dosya olarak indirebilirsin. | —(yok) | —(yok) | Evet |
| 30 | arayuz/uygulama.js:265,338 | Kayıtlar | —(yok) | —(yok) | Evet |
| 31 | arayuz/uygulama.js:267 | Kaydı dosyaya indir | —(yok) | —(yok) | Evet |
| 32 | arayuz/uygulama.js:267 | Dosyadan yükle | —(yok) | —(yok) | Evet |
| 33 | arayuz/uygulama.js:268 | Ayarlar | —(yok) | —(yok) | Evet |
| 34 | arayuz/uygulama.js:272 | Her mevsim sonunda haberler penceresini göster | —(yok) | —(yok) | Evet |
| 35 | arayuz/uygulama.js:277 | Yapay zekâ anlatıcı: karakter sesi, vakayiname, serbest yazıyla söz | —(yok) | —(yok) | Kısmen: ‘vakayiname’ = kronik; tanımı yok |
| 36 | arayuz/uygulama.js:279 | Yardım | —(yok) | —(yok) | Evet |
| 37 | arayuz/uygulama.js:280,339 | Nasıl oynanır | —(yok) | —(yok) | Evet |
| 38 | arayuz/uygulama.js:280,340 | Kaynakça | —(yok) | —(yok) | Evet |
| 39 | arayuz/uygulama.js:286 | Ana menüye dön | —(yok) | —(yok) | Evet |
| 40 | arayuz/uygulama.js:286 | Kapat | —(yok) | —(yok) | Evet |
| 41 | arayuz/uygulama.js:325 | Dört şehzade, bir taht. | —(yok) | —(yok) | Evet |
| 42 | arayuz/uygulama.js:326 | Ankara'da Yıldırım Bayezid yenildi. Edirne'de Süleyman, Bursa'da İsa, Amasya'da Mehmed ve Timur'un otağında rehine Musa: on bir yıl sürecek kardeş kavgası başlıyor. Meşruiyetini dört ayrı terazide tart, beylerin gönlünü tut, kardeş kanının bedelini hesapla. | —(yok) | —(yok) | Kısmen: ‘gönül’ = bağlılık/sadakat; aynı kavrama üç ad (gönül, bağlılık, sadakat) |
| 43 | arayuz/uygulama.js:335 | Devam et | —(yok) | —(yok) | Evet |
| 44 | arayuz/uygulama.js:337 | Yeni oyun | —(yok) | —(yok) | Evet |
| 45 | arayuz/uygulama.js:344 | ← Oyunlar | —(yok) | —(yok) | Evet |
| 46 | arayuz/uygulama.js:345 | {…} kaynaklı olay kartı · {…} bey, vezir, âlim ve komşu güç · {…} il · tarihî ve alternatif kip | —(yok) | —(yok) | Kısmen: ‘kip’ = oyun modu; alışılmadık |
| 47 | arayuz/uygulama.js:372 | Yolu: {…} | —(yok) | —(yok) | Evet |
| 48 | arayuz/uygulama.js:374 | {…} il | —(yok) | —(yok) | Evet |
| 49 | arayuz/uygulama.js:374 | topraksız | —(yok) | —(yok) | Evet |
| 50 | arayuz/uygulama.js:374 | · {…} bölük · {…} akçe | —(yok) | —(yok) | Evet |
| 51 | arayuz/uygulama.js:388 | Geri | —(yok) | —(yok) | Evet |
| 52 | arayuz/uygulama.js:388 | Şehzadeni seç | —(yok) | —(yok) | Evet |
| 53 | arayuz/uygulama.js:389 | Şehzade | —(yok) | —(yok) | Evet |
| 54 | arayuz/uygulama.js:390,391 | Kip | —(yok) | —(yok) | Hayır: ‘kip’ = mod; alışılmadık öz Türkçe, açıklanmıyor |
| 55 | arayuz/uygulama.js:391 | Tarihî | —(yok) | —(yok) | Evet |
| 56 | arayuz/uygulama.js:391 | Dünya olayları tarihteki mevsiminde yaşanır; rakipler tarihteki ana hattı izler. Tarihten ayrılan her şey senin kararındır ve “alternatif” diye etiketlenir. | —(yok) | —(yok) | Evet |
| 57 | arayuz/uygulama.js:391 | Alternatif | —(yok) | —(yok) | Evet |
| 58 | arayuz/uygulama.js:391 | Dünya olayları kayabilir ya da hiç olmayabilir, Düzmece Mustafa erken çıkabilir, rakipler serbesttir. Her sapma etiketlenir ve oyun sonunda dökülür. | —(yok) | —(yok) | Evet |
| 59 | arayuz/uygulama.js:392,393 | Zorluk | —(yok) | —(yok) | Evet |
| 60 | arayuz/uygulama.js:393 | daha çekingen | —(yok) | —(yok) | Evet |
| 61 | arayuz/uygulama.js:393 | , rakipler {…} | —(yok) | —(yok) | Evet |
| 62 | arayuz/uygulama.js:393 | Senin gelirin ×{…}, rakiplerin geliri ×{…}{…}. | —(yok) | —(yok) | Evet |
| 63 | arayuz/uygulama.js:393 | daha atak | —(yok) | —(yok) | Evet |
| 64 | arayuz/uygulama.js:394,396 | Tohum | —(yok) | —(yok) | Hayır: ‘tohum’ (seed) sıradan oyuncuya anlamsız; teknik terim |
| 65 | arayuz/uygulama.js:395 | Aynı şehzade, kip, zorluk ve tohum her zaman aynı oyunu başlatır. Boş bırakma; değiştirmek istersen yaz. | —(yok) | —(yok) | Kısmen: ‘kip’ = oyun modu; alışılmadık |
| 66 | arayuz/uygulama.js:397 | {…} ile başla | —(yok) | —(yok) | Evet |
| 67 | arayuz/uygulama.js:417 | Paneller | —(yok) | —(yok) | Evet |
| 68 | arayuz/uygulama.js:444 | {…} (ayaklanma) | —(yok) | —(yok) | Evet |
| 69 | arayuz/uygulama.js:444 | Sahipsiz | —(yok) | —(yok) | Evet |
| 70 | arayuz/uygulama.js:452 | · huzursuzluk {…} | —(yok) | —(yok) | Evet |
| 71 | arayuz/uygulama.js:452 | · yıkım {…} | —(yok) | —(yok) | Evet |
| 72 | arayuz/uygulama.js:452 | Gelir {…} · insan {…} · sur {…}{…}{…} | —(yok) | —(yok) | Evet |
| 73 | arayuz/uygulama.js:453 | {…}: sana bağlılığı {…} | —(yok) | —(yok) | Evet |
| 74 | arayuz/uygulama.js:454 | {…}: {…} bölük | —(yok) | —(yok) | Evet |
| 75 | arayuz/uygulama.js:455 | Kuşatan: {…} | —(yok) | —(yok) | Evet |
| 76 | arayuz/uygulama.js:469 | {…} tarafını tutuyor | —(yok) | —(yok) | Evet |
| 77 | arayuz/uygulama.js:469 | Taraf tutmuyor | —(yok) | —(yok) | Evet |
| 78 | arayuz/uygulama.js:469 | · sana bağlılığı {…} | —(yok) | —(yok) | Evet |
| 79 | arayuz/uygulama.js:470 | Seninle ahitli | —(yok) | —(yok) | Kısmen: ‘ahit’ = antlaşma; tanımı yok |
| 80 | arayuz/uygulama.js:471 | Konuğu: {…} | —(yok) | —(yok) | Evet |
| 81 | arayuz/uygulama.js:484 | Henüz değişim yok. | —(yok) | —(yok) | Evet |
| 82 | arayuz/uygulama.js:485 | 40-60 bandının dışına taşan kısım her mevsim biraz erir; 70'in üstünde kazanç küçülür. | —(yok) | —(yok) | Evet |
| 83 | arayuz/uygulama.js:500 | Mevsim {…} / {…}. Oyun 1413 yazı bitince sona erer. | —(yok) | —(yok) | Evet |
| 84 | arayuz/uygulama.js:500 | Kip: {…} · {…} | —(yok) | —(yok) | Kısmen: ‘kip’ = oyun modu; alışılmadık |
| 85 | arayuz/uygulama.js:503 | Mevsim {…}/{…} | —(yok) | —(yok) | Evet |
| 86 | arayuz/uygulama.js:508 | Mevsimlik gelir | —(yok) | —(yok) | Evet |
| 87 | arayuz/uygulama.js:508 | Mevsimlik gider | —(yok) | —(yok) | Evet |
| 88 | arayuz/uygulama.js:513 | ({…} bölüğü ücretli) | —(yok) | —(yok) | Evet |
| 89 | arayuz/uygulama.js:513 | Ordu: {…} bölük{…}. Elindeki toprağın besleyebileceği en büyük ordu: {…}. | —(yok) | —(yok) | Evet |
| 90 | arayuz/uygulama.js:513 | Savaş bezginliği: {…} | —(yok) | —(yok) | Kısmen: ‘savaş bezginliği’nin etkisi açıklanmıyor |
| 91 | arayuz/uygulama.js:515 | {…} tehdit | —(yok) | —(yok) | Evet |
| 92 | arayuz/uygulama.js:515 | {…} açık tehdit var: kuşatma ya da sana yürüyebilecek bir kardeş. Ayrıntı Divan sekmesinin başında. | —(yok) | —(yok) | Kısmen: ‘divan’ hem sekme, hem eylem türü, hem ‘divan kur’ eylemi; üç anlam |
| 93 | arayuz/uygulama.js:519 | Meşruiyet | —(yok) | —(yok) | Evet |
| 94 | arayuz/uygulama.js:529 | Sonucu göster | —(yok) | —(yok) | Evet |
| 95 | arayuz/uygulama.js:531 | Bekleyen karar ({…}) | —(yok) | —(yok) | Evet |
| 96 | arayuz/uygulama.js:534 | {…} divan eylemin duruyor. | —(yok) | —(yok) | Kısmen: ‘divan’ hem sekme, hem eylem türü, hem ‘divan kur’ eylemi; üç anlam |
| 97 | arayuz/uygulama.js:534 | Divan eylemlerin bitti. | —(yok) | —(yok) | Kısmen: ‘divan’ hem sekme, hem eylem türü, hem ‘divan kur’ eylemi; üç anlam |
| 98 | arayuz/uygulama.js:534 | Ordu bu mevsim yürümedi. | —(yok) | —(yok) | Evet |
| 99 | arayuz/uygulama.js:535 | Mevsimi bitir | —(yok) | —(yok) | Evet |
| 100 | arayuz/uygulama.js:539 | Günlüğü aç | —(yok) | —(yok) | Evet |
| 101 | arayuz/uygulama.js:540 | {…} divan eylemi kaldı | —(yok) | —(yok) | Kısmen: ‘divan’ hem sekme, hem eylem türü, hem ‘divan kur’ eylemi; üç anlam |
| 102 | arayuz/uygulama.js:540 | Ordu bu mevsim yürüyebilir | —(yok) | —(yok) | Evet |
| 103 | arayuz/uygulama.js:540 | Ordu bu mevsim hareket etti | —(yok) | —(yok) | Evet |
| 104 | arayuz/uygulama.js:547 | Harita kipi | —(yok) | —(yok) | Hayır: ‘kip’ = mod; alışılmadık öz Türkçe, açıklanmıyor |
| 105 | arayuz/uygulama.js:548 | Yakınlaş | —(yok) | —(yok) | Evet |
| 106 | arayuz/uygulama.js:548 | Uzaklaş | —(yok) | —(yok) | Evet |
| 107 | arayuz/uygulama.js:548 | Haritanın tamamı | —(yok) | —(yok) | Evet |
| 108 | arayuz/uygulama.js:604 | Bu eylem şu an yapılamıyor. | —(yok) | —(yok) | Evet |
| 109 | arayuz/uygulama.js:612 | Akından haber | —(yok) | —(yok) | Evet |
| 110 | arayuz/uygulama.js:612 | Seferden haber | —(yok) | —(yok) | Evet |
| 111 | arayuz/uygulama.js:622 | Bu söz şu an verilemiyor. | —(yok) | —(yok) | Evet |
| 112 | arayuz/uygulama.js:634 | Bu söz şu an tutulamıyor. | —(yok) | —(yok) | Evet |
| 113 | arayuz/uygulama.js:654 | Bu seçenek artık geçerli değil. | —(yok) | —(yok) | Evet |
| 114 | arayuz/uygulama.js:685 | {…} haberleri | —(yok) | —(yok) | Evet |
| 115 | arayuz/uygulama.js:702 | Vakayinameyi oku | —(yok) | —(yok) | Kısmen: ‘vakayiname’ = kronik; tanımı yok |
| 116 | arayuz/uygulama.js:712 | {…} yüklenemedi ({…}) | —(yok) | —(yok) | Evet |
| 117 | arayuz/uygulama.js:727 | Oyun verisi yüklenemedi. Bağlantını denetleyip sayfayı yenile. | —(yok) | —(yok) | Evet |
| | **arayuz/sekmeler.js** | | | | |
| 118 | arayuz/sekmeler.js:8,206 | Divan | —(yok) | —(yok) | Kısmen: ‘divan’ hem sekme, hem eylem türü, hem ‘divan kur’ eylemi; üç anlam |
| 119 | arayuz/sekmeler.js:9 | İller | —(yok) | —(yok) | Evet |
| 120 | arayuz/sekmeler.js:10,543 | Saray | —(yok) | —(yok) | Evet |
| 121 | arayuz/sekmeler.js:11,33,544 | Kardeşler | —(yok) | —(yok) | Evet |
| 122 | arayuz/sekmeler.js:12,530 | Tertip | —(yok) | —(yok) | Hayır: ‘tertip’ = gizli plan/komplo; sekme adında açıklanmıyor |
| 123 | arayuz/sekmeler.js:13 | Hedefler | —(yok) | —(yok) | Evet |
| 124 | arayuz/sekmeler.js:14 | Defter | —(yok) | —(yok) | Evet |
| 125 | arayuz/sekmeler.js:15 | Günlük | —(yok) | —(yok) | Evet |
| 126 | arayuz/sekmeler.js:26,138 | Ordu | —(yok) | —(yok) | Evet |
| 127 | arayuz/sekmeler.js:27 | Hazine ve asker | —(yok) | —(yok) | Evet |
| 128 | arayuz/sekmeler.js:28 | Taht ve yol | —(yok) | —(yok) | Hayır: grup adı içeriği (divan kur, ilan, kaçış, sığınma) anlatmıyor |
| 129 | arayuz/sekmeler.js:29 | Siyasetler | —(yok) | —(yok) | Evet |
| 130 | arayuz/sekmeler.js:30 | Bu ilde | —(yok) | —(yok) | Evet |
| 131 | arayuz/sekmeler.js:31 | Divan makamları | —(yok) | —(yok) | Kısmen: ‘divan’ hem sekme, hem eylem türü, hem ‘divan kur’ eylemi; üç anlam |
| 132 | arayuz/sekmeler.js:32 | Kişiler ve komşular | —(yok) | —(yok) | Evet |
| 133 | arayuz/sekmeler.js:34 | Tertip ve tedbir | —(yok) | —(yok) | Kısmen: ‘tertip’ = gizli plan/komplo; tanımı yok |
| 134 | arayuz/sekmeler.js:41,109 | Hükümdar | —(yok) | —(yok) | Evet |
| 135 | arayuz/sekmeler.js:41 | Sürgün | —(yok) | —(yok) | Evet |
| 136 | arayuz/sekmeler.js:41 | Tutsak | —(yok) | —(yok) | Evet |
| 137 | arayuz/sekmeler.js:43 | ikinizden de güçlü bir kardeş var | —(yok) | —(yok) | Evet |
| 138 | arayuz/sekmeler.js:44 | senden çekiniyor | —(yok) | —(yok) | Evet |
| 139 | arayuz/sekmeler.js:45 | önce büyük rakibiyle hesaplaşmak istiyor | —(yok) | —(yok) | Evet |
| 140 | arayuz/sekmeler.js:46 | sana kin bağlamış | —(yok) | —(yok) | Evet |
| 141 | arayuz/sekmeler.js:47 | ahit bozduğunu unutmuyor | —(yok) | —(yok) | Kısmen: ‘ahit’ = antlaşma; tanımı yok |
| 142 | arayuz/sekmeler.js:48 | sahada iki kardeş kaldı, taht tektir | —(yok) | —(yok) | Evet |
| 143 | arayuz/sekmeler.js:49 | kendinden zayıfa baş eğmez | —(yok) | —(yok) | Evet |
| 144 | arayuz/sekmeler.js:50 | buna gerek görmüyor | —(yok) | —(yok) | Evet |
| 145 | arayuz/sekmeler.js:51 | rehineyle ahit olmaz | —(yok) | —(yok) | Kısmen: ‘ahit’ = antlaşma; tanımı yok |
| 146 | arayuz/sekmeler.js:52 | aranızda kuşatma sürüyor | —(yok) | —(yok) | Evet |
| 147 | arayuz/sekmeler.js:56 | Ova | —(yok) | —(yok) | Evet |
| 148 | arayuz/sekmeler.js:56 | Dağlık | —(yok) | —(yok) | Evet |
| 149 | arayuz/sekmeler.js:56 | Kıyı | —(yok) | —(yok) | Evet |
| 150 | arayuz/sekmeler.js:57 | Vakıf | —(yok) | —(yok) | Evet |
| 151 | arayuz/sekmeler.js:57 | Han | —(yok) | —(yok) | Evet |
| 152 | arayuz/sekmeler.js:97 | {…} iş | —(yok) | —(yok) | Evet |
| 153 | arayuz/sekmeler.js:97 | yapılacak iş yok | —(yok) | —(yok) | Evet |
| 154 | arayuz/sekmeler.js:108 | Öldü | —(yok) | —(yok) | Evet |
| 155 | arayuz/sekmeler.js:109 | Ordusu {…} ilinde | —(yok) | —(yok) | Evet |
| 156 | arayuz/sekmeler.js:110 | Timur'un elinde rehine | —(yok) | —(yok) | Evet |
| 157 | arayuz/sekmeler.js:110 | Sürgün: {…} | —(yok) | —(yok) | Evet |
| 158 | arayuz/sekmeler.js:111 | Tutsak: {…} zindanında | —(yok) | —(yok) | Evet |
| 159 | arayuz/sekmeler.js:124 | Oyun bitti. Günlük ve Defter sekmelerinden olup biteni okuyabilirsin. | —(yok) | —(yok) | Evet |
| 160 | arayuz/sekmeler.js:125,487 | Önce önündeki kararı ver. | —(yok) | —(yok) | Evet |
| 161 | arayuz/sekmeler.js:125 | Kararı aç | —(yok) | —(yok) | Evet |
| 162 | arayuz/sekmeler.js:131 | güç {…} | —(yok) | —(yok) | Kısmen: oranın neyin neye bölümü olduğu yalnız rehber/dipnotta |
| 163 | arayuz/sekmeler.js:131 | kuşatma | —(yok) | —(yok) | Evet |
| 164 | arayuz/sekmeler.js:139 | bu mevsim yürüdü | —(yok) | —(yok) | Evet |
| 165 | arayuz/sekmeler.js:141 | {…} bölük | —(yok) | —(yok) | Evet |
| 166 | arayuz/sekmeler.js:141 | ({…} bölüğü ücretli) | —(yok) | —(yok) | Evet |
| 167 | arayuz/sekmeler.js:145 | Ordunun duruşu | —(yok) | —(yok) | Kısmen: üç duruşun farkı yalnız title ipucunda (dokunmatikte görünmez) |
| 168 | arayuz/sekmeler.js:152 | Duruş: {…}. Düşman komşu iline yürüdüğünde ordunun ne yapacağını belirler. | —(yok) | —(yok) | Kısmen: üç duruşun farkı yalnız title ipucunda (dokunmatikte görünmez) |
| 169 | arayuz/sekmeler.js:153 | Ordu bu mevsim hareket etti. | —(yok) | —(yok) | Evet |
| 170 | arayuz/sekmeler.js:157 | Yürüt: | —(yok) | —(yok) | Hayır: neyin yürütüleceği belli değil (ordu intikali); bağlamsız etiket |
| 171 | arayuz/sekmeler.js:158 | Rehinesin: Timur Anadolu'dan çekilene dek hiçbir yere yürüyemezsin. | —(yok) | —(yok) | Evet |
| 172 | arayuz/sekmeler.js:158 | Sürgündesin: sefer için ev sahibinin gönlü ve en az birkaç bölük adam gerekir. | —(yok) | —(yok) | Kısmen: ‘gönül’ = bağlılık/sadakat; aynı kavrama üç ad (gönül, bağlılık, sadakat) |
| 173 | arayuz/sekmeler.js:158 | Ordunun yürüyebileceği yer yok. | —(yok) | —(yok) | Evet |
| 174 | arayuz/sekmeler.js:171 | Akçeyle tutulan {…} bölük. Ordu tavanının dışında durur; aynı anda en çok {…} ücretli bölük tutulur. | —(yok) | —(yok) | Evet |
| 175 | arayuz/sekmeler.js:172 | Mevsimlik ulufesi {…} akçe (aynı sayıda olağan askerin {…} katı). Elindeki her ücretli bölük yenisinin bedelini artırır; geliri yüksek olandan daha çok istenir. | —(yok) | —(yok) | Kısmen: ‘ulufe’ = asker maaşı; tanımı yok |
| 176 | arayuz/sekmeler.js:173 | Sözleşme ilk tutuştan {…} mevsim sonra biter, hepsi dağılır. Ulufe çıkmazsa o mevsim dağılırlar. Gaziler bundan hoşlanmaz (gazi {…}). | —(yok) | —(yok) | Kısmen: ‘ulufe’ = asker maaşı; tanımı yok |
| 177 | arayuz/sekmeler.js:174 | Oyun soyutlamasıdır; tarih iddiası değildir. | —(yok) | —(yok) | Evet |
| 178 | arayuz/sekmeler.js:177 | Hazineye yaklaşık {…} akçe girer. Yılda bir salınır. | —(yok) | —(yok) | Evet |
| 179 | arayuz/sekmeler.js:178 | Asker yaz (+{…} bölük) | —(yok) | —(yok) | Evet |
| 180 | arayuz/sekmeler.js:179 | Ücretli asker tut (+{…} bölük) | —(yok) | —(yok) | Evet |
| 181 | arayuz/sekmeler.js:180 | Taraftar topla (+{…} bölük) | —(yok) | —(yok) | Evet |
| 182 | arayuz/sekmeler.js:184 | {…} ücretli bölüğün var: mevsimlik ulufeleri {…} akçe, sözleşmeleri {…} sonunda biter. Ulufe çıkmazsa hemen dağılırlar. | —(yok) | —(yok) | Kısmen: ‘ulufe’ = asker maaşı; tanımı yok |
| 183 | arayuz/sekmeler.js:186 | Biriken akçeyle ücretli asker tutabilirsin: ordu tavanının üstünde durur ama pahalıdır ve geçicidir. | —(yok) | —(yok) | Evet |
| 184 | arayuz/sekmeler.js:186 | Ücretli asker için hazinede yeterli akçe olmalı (bedel gelirinle ve elindeki ücretli sayısıyla artar). | —(yok) | —(yok) | Evet |
| 185 | arayuz/sekmeler.js:188 | divan eylemin bitti | —(yok) | —(yok) | Kısmen: ‘divan’ hem sekme, hem eylem türü, hem ‘divan kur’ eylemi; üç anlam |
| 186 | arayuz/sekmeler.js:191 | Halk ve ulema hoşnut olur; en güçlü beyin gücenir. | —(yok) | —(yok) | Evet |
| 187 | arayuz/sekmeler.js:200 | Saray değiştir: | —(yok) | —(yok) | Hayır: sürgünde ev sahibi değiştirme; ‘saray’ burada devlet anlamında, açıklanmıyor |
| 188 | arayuz/sekmeler.js:207 | {…} divan eylemi kaldı | —(yok) | —(yok) | Kısmen: ‘divan’ hem sekme, hem eylem türü, hem ‘divan kur’ eylemi; üç anlam |
| 189 | arayuz/sekmeler.js:207 | {…} eylem hakkın var | —(yok) | —(yok) | Evet |
| 190 | arayuz/sekmeler.js:207 | Bu mevsimin divan eylemleri bitti | —(yok) | —(yok) | Kısmen: ‘divan’ hem sekme, hem eylem türü, hem ‘divan kur’ eylemi; üç anlam |
| 191 | arayuz/sekmeler.js:210 | İmar için İller, ihsan ve elçi için Saray, ahit için Kardeşler, gizli işler için Tertip sekmesine bak. | —(yok) | —(yok) | Kısmen: ‘tertip’ = gizli plan/komplo; tanımı yok |
| 192 | arayuz/sekmeler.js:218 | {…}/{…} yürürlükte | —(yok) | —(yok) | Evet |
| 193 | arayuz/sekmeler.js:227 | Yürürlüğe koy | —(yok) | —(yok) | Evet |
| 194 | arayuz/sekmeler.js:227 | Kaldır | —(yok) | —(yok) | Evet |
| 195 | arayuz/sekmeler.js:227 | yürürlükte | —(yok) | —(yok) | Evet |
| 196 | arayuz/sekmeler.js:227 | kapalı | —(yok) | —(yok) | Evet |
| 197 | arayuz/sekmeler.js:231 | Siyaset devlet işidir: yürürlüğe koymak için toprak tutan hükümdar olmalısın. | —(yok) | —(yok) | Evet |
| 198 | arayuz/sekmeler.js:237 | yüksek | —(yok) | —(yok) | Evet |
| 199 | arayuz/sekmeler.js:237 | düşük | —(yok) | —(yok) | Evet |
| 200 | arayuz/sekmeler.js:237 | orta | —(yok) | —(yok) | Evet |
| 201 | arayuz/sekmeler.js:242 | Tehdit ({…}) | —(yok) | —(yok) | Evet |
| 202 | arayuz/sekmeler.js:248 | ; içeridesin | —(yok) | —(yok) | Evet |
| 203 | arayuz/sekmeler.js:248 | {…} {…} kalesini kuşatıyor{…} | —(yok) | —(yok) | Evet |
| 204 | arayuz/sekmeler.js:248 | {…} {…} üstüne yürüyebilir | —(yok) | —(yok) | Evet |
| 205 | arayuz/sekmeler.js:249 | kuşatma {…} | —(yok) | —(yok) | Evet |
| 206 | arayuz/sekmeler.js:249 | güç {…} · {…} | —(yok) | —(yok) | Kısmen: oranın neyin neye bölümü olduğu yalnız rehber/dipnotta |
| 207 | arayuz/sekmeler.js:252 | ve {…} tehdit daha. Ahit, asker ya da ordunun duruşu tehdidi azaltır. | —(yok) | —(yok) | Kısmen: ‘ahit’ = antlaşma; tanımı yok |
| 208 | arayuz/sekmeler.js:252 | Güç 1'in üstündeyse saldıran üstündür. Ahit, asker ya da ordunun yeri tehdidi azaltır. | —(yok) | —(yok) | Kısmen: ‘ahit’ = antlaşma; tanımı yok |
| 209 | arayuz/sekmeler.js:262 | Bu mevsim ne yapabilirsin? | —(yok) | —(yok) | Evet |
| 210 | arayuz/sekmeler.js:267 | Rehinesin: yürüyemezsin. Aşağıdan gizlice taraftar topla ya da Saray sekmesinden maiyetine ihsanda bulun. | —(yok) | —(yok) | Kısmen: ‘ihsan’ = hediye/bağış; tanımı yok |
| 211 | arayuz/sekmeler.js:267 | Timur Anadolu'dan çekilince (1403 baharı) serbest kalırsın; o güne akçe ve adam biriktir. | —(yok) | —(yok) | Evet |
| 212 | arayuz/sekmeler.js:267 | Hazır olunca alttaki “Mevsimi bitir”e bas. | —(yok) | —(yok) | Evet |
| 213 | arayuz/sekmeler.js:269 | Ordun için bir hamle seç: aşağıda sefer açabileceğin iller ve güç oranları yazar (1'in üstü senden yana). | —(yok) | —(yok) | Evet |
| 214 | arayuz/sekmeler.js:269 | Topraksızsın: taraftar topla, ev sahibinin gönlünü al; sınırındaki bir il zayıfsa sefere çık. | —(yok) | —(yok) | Kısmen: ‘gönül’ = bağlılık/sadakat; aynı kavrama üç ad (gönül, bağlılık, sadakat) |
| 215 | arayuz/sekmeler.js:270 | Üç divan eylemin var: asker yaz, salma sal, divan kur; ya da Saray sekmesinden bir beye ihsanda bulun, Kardeşler sekmesinden ahit öner. | —(yok) | —(yok) | Kısmen: ‘salma’ = olağanüstü vergi; yalnız bir düğmede parantezle açıklanıyor |
| 216 | arayuz/sekmeler.js:271 | Üstteki dört çubuk meşruiyetindir; üstüne gelirsen ya da dokunursan neden değiştiğini görürsün. Hazır olunca “Mevsimi bitir”e bas. | —(yok) | —(yok) | Evet |
| 217 | arayuz/sekmeler.js:280 | Vadesi yaklaşan söz ({…}) | —(yok) | —(yok) | Evet |
| 218 | arayuz/sekmeler.js:280 | {…} mevsim | —(yok) | —(yok) | Evet |
| 219 | arayuz/sekmeler.js:295 | Sahipsiz | —(yok) | —(yok) | Evet |
| 220 | arayuz/sekmeler.js:296 | · huzursuz {…} | —(yok) | —(yok) | Evet |
| 221 | arayuz/sekmeler.js:296 | {…} · gelir {…} · sur {…}{…} | —(yok) | —(yok) | Evet |
| 222 | arayuz/sekmeler.js:305 | {…} (ayaklanma) | —(yok) | —(yok) | Evet |
| 223 | arayuz/sekmeler.js:305 | Sahipsiz (hisar erleri) | —(yok) | —(yok) | Kısmen: ‘hisar eri’ = kale askeri; açıklanmıyor |
| 224 | arayuz/sekmeler.js:313 | Seçimi kaldır | —(yok) | —(yok) | Evet |
| 225 | arayuz/sekmeler.js:314 | · payitaht | —(yok) | —(yok) | Kısmen: ‘payitaht’ = başkent; metinde ‘taht şehri’ ile karışık kullanılıyor |
| 226 | arayuz/sekmeler.js:314 | Rumeli | —(yok) | —(yok) | Evet |
| 227 | arayuz/sekmeler.js:314 | Anadolu | —(yok) | —(yok) | Evet |
| 228 | arayuz/sekmeler.js:318 | Gelir | —(yok) | —(yok) | Evet |
| 229 | arayuz/sekmeler.js:318,529 | {…} akçe | —(yok) | —(yok) | Evet |
| 230 | arayuz/sekmeler.js:319 | İnsan gücü | —(yok) | —(yok) | Evet |
| 231 | arayuz/sekmeler.js:320 | Sur | —(yok) | —(yok) | Evet |
| 232 | arayuz/sekmeler.js:321 | Huzursuzluk | —(yok) | —(yok) | Evet |
| 233 | arayuz/sekmeler.js:322 | Yıkım | —(yok) | —(yok) | Evet |
| 234 | arayuz/sekmeler.js:323 | Eserler | —(yok) | —(yok) | Hayır: vakıf/han yapıları kastediliyor; açıklanmıyor |
| 235 | arayuz/sekmeler.js:323,424 | yok | —(yok) | —(yok) | Evet |
| 236 | arayuz/sekmeler.js:326 | İlin beyi · sana bağlılığı {…} | —(yok) | —(yok) | Evet |
| 237 | arayuz/sekmeler.js:326 | · vergiden sana düşen pay {…} | —(yok) | —(yok) | Evet |
| 238 | arayuz/sekmeler.js:328 | {…} ({…} bölük) | —(yok) | —(yok) | Evet |
| 239 | arayuz/sekmeler.js:329 | Kuşatma altında: {…}. İlerleme {…} / {…}. | —(yok) | —(yok) | Evet |
| 240 | arayuz/sekmeler.js:330 | Savunan garnizon | —(yok) | —(yok) | Kısmen: askerî terim; anlaşılır ama açıklanmıyor |
| 241 | arayuz/sekmeler.js:331 | Bu ilde şu an yapılabilecek imar ya da hamle yok (eylem puanı, akçe ya da üst sınır). | —(yok) | —(yok) | Kısmen: başka yerde ‘divan eylemi’ deniyor; terim tutarsız |
| 242 | arayuz/sekmeler.js:331 | Bu il şu an ordunun erişiminde değil. | —(yok) | —(yok) | Evet |
| 243 | arayuz/sekmeler.js:337 | Haritadan ya da aşağıdan bir il seç: geliri, beyi, surları ve orada yapabileceklerin görünür. | —(yok) | —(yok) | Evet |
| 244 | arayuz/sekmeler.js:337 | Senin illerin ({…}) | —(yok) | —(yok) | Evet |
| 245 | arayuz/sekmeler.js:337 | Elinde il yok. | —(yok) | —(yok) | Evet |
| 246 | arayuz/sekmeler.js:337 | Öbür iller | —(yok) | —(yok) | Evet |
| 247 | arayuz/sekmeler.js:353 | {…}/{…} dolu | —(yok) | —(yok) | Evet |
| 248 | arayuz/sekmeler.js:361 | {…} ata | —(yok) | —(yok) | Evet |
| 249 | arayuz/sekmeler.js:362 | Değiştir… | —(yok) | —(yok) | Evet |
| 250 | arayuz/sekmeler.js:363 | Makamı boşalt | —(yok) | —(yok) | Evet |
| 251 | arayuz/sekmeler.js:366 | boş | —(yok) | —(yok) | Evet |
| 252 | arayuz/sekmeler.js:376 | ahitli | —(yok) | —(yok) | Kısmen: ‘ahit’ = antlaşma; tanımı yok |
| 253 | arayuz/sekmeler.js:376 | akraba | —(yok) | —(yok) | Evet |
| 254 | arayuz/sekmeler.js:376 | ev sahibin | —(yok) | —(yok) | Evet |
| 255 | arayuz/sekmeler.js:380 | {…} safında | —(yok) | —(yok) | Kısmen: ‘saf tutmak’ = taraf olmak; deyim |
| 256 | arayuz/sekmeler.js:380 | tarafsız | —(yok) | —(yok) | Evet |
| 257 | arayuz/sekmeler.js:381 | İhsan | —(yok) | —(yok) | Evet |
| 258 | arayuz/sekmeler.js:381 | Hediye | —(yok) | —(yok) | Evet |
| 259 | arayuz/sekmeler.js:381 | Ahit | —(yok) | —(yok) | Kısmen: ‘ahit’ = antlaşma; tanımı yok |
| 260 | arayuz/sekmeler.js:381 | Evlilik | —(yok) | —(yok) | Evet |
| 261 | arayuz/sekmeler.js:388 | Vezirler ve kullar | —(yok) | —(yok) | Evet |
| 262 | arayuz/sekmeler.js:388 | Beyler | —(yok) | —(yok) | Evet |
| 263 | arayuz/sekmeler.js:388 | Uç beyleri | —(yok) | —(yok) | Evet |
| 264 | arayuz/sekmeler.js:388 | Ulema | —(yok) | —(yok) | Evet |
| 265 | arayuz/sekmeler.js:388 | Tüccarlar | —(yok) | —(yok) | Evet |
| 266 | arayuz/sekmeler.js:388 | Komşu güçler | —(yok) | —(yok) | Evet |
| 267 | arayuz/sekmeler.js:388 | güç | —(yok) | —(yok) | Evet |
| 268 | arayuz/sekmeler.js:388 | kişi | —(yok) | —(yok) | Evet |
| 269 | arayuz/sekmeler.js:388 | lonca | —(yok) | —(yok) | Evet |
| 270 | arayuz/sekmeler.js:391 | Sayı, o kişinin sana bağlılığıdır (0-100). Çizgiler: {…} altında efendisini bırakır, {…} üstünde saf tutar. Adına tıklarsan hesabın dökümünü görürsün. | —(yok) | —(yok) | Kısmen: ‘saf tutmak’ = taraf olmak; deyim |
| 271 | arayuz/sekmeler.js:391 | Ölenler | —(yok) | —(yok) | Evet |
| 272 | arayuz/sekmeler.js:414 | öldü · {…} | —(yok) | —(yok) | Evet |
| 273 | arayuz/sekmeler.js:423 | · hükümdarlığını ilan etti | —(yok) | —(yok) | Evet |
| 274 | arayuz/sekmeler.js:423,446 | · elinde {…} kardeş kanı | —(yok) | —(yok) | Evet |
| 275 | arayuz/sekmeler.js:424 | İl | —(yok) | —(yok) | Evet |
| 276 | arayuz/sekmeler.js:424 | Asker | —(yok) | —(yok) | Evet |
| 277 | arayuz/sekmeler.js:424 | Güç payı | —(yok) | —(yok) | Evet |
| 278 | arayuz/sekmeler.js:424 | Sana kini | —(yok) | —(yok) | Evet |
| 279 | arayuz/sekmeler.js:424 | dost | —(yok) | —(yok) | Evet |
| 280 | arayuz/sekmeler.js:426 | {…}: {…} sonuna dek | —(yok) | —(yok) | Evet |
| 281 | arayuz/sekmeler.js:435 | Kabul eder: {…} | —(yok) | —(yok) | Evet |
| 282 | arayuz/sekmeler.js:435 | Reddeder: {…} | —(yok) | —(yok) | Evet |
| 283 | arayuz/sekmeler.js:439 | Tarihte | —(yok) | —(yok) | Evet |
| 284 | arayuz/sekmeler.js:446 | · {…} · {…} il · güç payı %{…} | —(yok) | —(yok) | Evet |
| 285 | arayuz/sekmeler.js:448 | Ahit {…} yıl sürer. Kini {…} ve üstünde olan kardeş ahit kabul etmez ve seni öncelikli hedef sayar. Ahit önerirken düğmede kardeşin ne diyeceği yazar. | —(yok) | —(yok) | Kısmen: ‘ahit’ = antlaşma; tanımı yok |
| 286 | arayuz/sekmeler.js:468 | hazır | —(yok) | —(yok) | Evet |
| 287 | arayuz/sekmeler.js:471 | Mevsimde +{…} · açığa çıkma {…} · tutma olasılığı {…} | —(yok) | —(yok) | Evet |
| 288 | arayuz/sekmeler.js:471 | · suç ortakları: {…} | —(yok) | —(yok) | Evet |
| 289 | arayuz/sekmeler.js:472 | Şimdi uygula | —(yok) | —(yok) | Evet |
| 290 | arayuz/sekmeler.js:472 | Vazgeç | —(yok) | —(yok) | Evet |
| 291 | arayuz/sekmeler.js:480 | {…} hedef | —(yok) | —(yok) | Evet |
| 292 | arayuz/sekmeler.js:486 | Kurduğun tertipler ({…}/{…}) | —(yok) | —(yok) | Kısmen: ‘tertip’ = gizli plan/komplo; tanımı yok |
| 293 | arayuz/sekmeler.js:486 | Yürüyen tertibin yok. Tertip mevsim mevsim olgunlaşır; subaşın ve hedefin yakınındaki suç ortakları işi hızlandırır, hedefin subaşısı ve tedbiri açığa çıkarabilir. | —(yok) | —(yok) | Kısmen: ‘tertip’ = gizli plan/komplo; tanımı yok |
| 294 | arayuz/sekmeler.js:487 | Yeni tertip | —(yok) | —(yok) | Kısmen: ‘tertip’ = gizli plan/komplo; tanımı yok |
| 295 | arayuz/sekmeler.js:487 | Rehineyken tertip kuramazsın. | —(yok) | —(yok) | Kısmen: ‘tertip’ = gizli plan/komplo; tanımı yok |
| 296 | arayuz/sekmeler.js:487 | Şu an kurulabilecek tertip yok (eylem puanı, akçe ya da tertip sınırı). | —(yok) | —(yok) | Kısmen: başka yerde ‘divan eylemi’ deniyor; terim tutarsız |
| 297 | arayuz/sekmeler.js:488 | Tedbir | —(yok) | —(yok) | Kısmen: ‘tedbir’ = karşı-casusluk düzeyi; yalnız Tertip sekmesinde açıklanıyor |
| 298 | arayuz/sekmeler.js:488 | Tedbir düzeyin {…}. Her düzey, sana kurulan tertiplerin açığa çıkma olasılığını artırır ve tutma olasılığını düşürür. | —(yok) | —(yok) | Kısmen: ‘tertip’ = gizli plan/komplo; tanımı yok |
| 299 | arayuz/sekmeler.js:497 | tamamlandı | —(yok) | —(yok) | Evet |
| 300 | arayuz/sekmeler.js:497 | açık | —(yok) | —(yok) | Evet |
| 301 | arayuz/sekmeler.js:497 | kilitli | —(yok) | —(yok) | Evet |
| 302 | arayuz/sekmeler.js:501 | Hedefler şehzadene özgü yol haritasıdır: zorunlu değildir, ama her biri bir ödül verir ve çoğu tarihteki bir dönemece dayanır. | —(yok) | —(yok) | Evet |
| 303 | arayuz/sekmeler.js:508 | Ödül: | —(yok) | —(yok) | Evet |
| 304 | arayuz/sekmeler.js:508 | itibar | —(yok) | —(yok) | Evet |
| 305 | arayuz/sekmeler.js:509 | Önce: {…} | —(yok) | —(yok) | Evet |
| 306 | arayuz/sekmeler.js:529 | Hazine | —(yok) | —(yok) | Evet |
| 307 | arayuz/sekmeler.js:529 | · mevsimlik net | —(yok) | —(yok) | Evet |
| 308 | arayuz/sekmeler.js:529 | Mevsimlik gelir | —(yok) | —(yok) | Evet |
| 309 | arayuz/sekmeler.js:529 | Mevsimlik gider | —(yok) | —(yok) | Evet |
| 310 | arayuz/sekmeler.js:529 | Ulufe ödenemezse ordu dağılmaya başlar. | —(yok) | —(yok) | Kısmen: ‘ulufe’ = asker maaşı; tanımı yok |
| 311 | arayuz/sekmeler.js:530 | Bu oyunun sayıları | —(yok) | —(yok) | Evet |
| 312 | arayuz/sekmeler.js:530 | Muharebe | —(yok) | —(yok) | Evet |
| 313 | arayuz/sekmeler.js:530 | Kuşatma | —(yok) | —(yok) | Evet |
| 314 | arayuz/sekmeler.js:530 | Saf değiştiren | —(yok) | —(yok) | Kısmen: ‘saf tutmak’ = taraf olmak; deyim |
| 315 | arayuz/sekmeler.js:530 | İsyan | —(yok) | —(yok) | Evet |
| 316 | arayuz/sekmeler.js:530 | Görülen olay | —(yok) | —(yok) | Evet |
| 317 | arayuz/sekmeler.js:531 | Söz defteri | —(yok) | —(yok) | Evet |
| 318 | arayuz/sekmeler.js:532 | Vakayiname | —(yok) | —(yok) | Kısmen: ‘vakayiname’ = kronik; tanımı yok |
| 319 | arayuz/sekmeler.js:532 | Her yılın sonunda bu oyunun vakayinamesine bir bölüm eklenir. | —(yok) | —(yok) | Kısmen: ‘vakayiname’ = kronik; tanımı yok |
| 320 | arayuz/sekmeler.js:532 | Vakayinameyi oku ({…} bölüm) | —(yok) | —(yok) | Kısmen: ‘vakayiname’ = kronik; tanımı yok |
| 321 | arayuz/sekmeler.js:533 | Yıl sonu tabloları | —(yok) | —(yok) | Evet |
| 322 | arayuz/sekmeler.js:533 | {…} · fetretin {…}. yılı | —(yok) | —(yok) | Evet |
| 323 | arayuz/sekmeler.js:533 | İlk tablo 1403 yazı bitince gelir. | —(yok) | —(yok) | Evet |
| 324 | arayuz/sekmeler.js:534 | Tarihte öyle olmamıştı | —(yok) | —(yok) | Evet |
| 325 | arayuz/sekmeler.js:534 | Şu ana dek ana hatlarıyla tarihin izindesin. | —(yok) | —(yok) | Evet |
| 326 | arayuz/sekmeler.js:534 | tarihî | —(yok) | —(yok) | Evet |
| 327 | arayuz/sekmeler.js:534 | Kip: {…} · zorluk: {…} · tohum: {…} | —(yok) | —(yok) | Hayır: ‘tohum’ (seed) sıradan oyuncuya anlamsız; teknik terim |
| 328 | arayuz/sekmeler.js:534 | alternatif | —(yok) | —(yok) | Evet |
| 329 | arayuz/sekmeler.js:535 | Kaynakça | —(yok) | —(yok) | Evet |
| 330 | arayuz/sekmeler.js:541 | Hepsi | —(yok) | —(yok) | Evet |
| 331 | arayuz/sekmeler.js:542 | Savaş | —(yok) | —(yok) | Evet |
| 332 | arayuz/sekmeler.js:545 | Dünya ve olaylar | —(yok) | —(yok) | Evet |
| 333 | arayuz/sekmeler.js:562 | Günlük süzgeci | —(yok) | —(yok) | Evet |
| 334 | arayuz/sekmeler.js:564 | Daha eski kayıtlar | —(yok) | —(yok) | Evet |
| 335 | arayuz/sekmeler.js:565 | Bu süzgeçte kayıt yok. | —(yok) | —(yok) | Kısmen: ‘süzgeç’ = filtre; alışılmadık |
| | **arayuz/pencereler.js** | | | | |
| 336 | arayuz/pencereler.js:6,403 | Savaş | —(yok) | —(yok) | Evet |
| 337 | arayuz/pencereler.js:6 | Saray | —(yok) | —(yok) | Evet |
| 338 | arayuz/pencereler.js:6 | Diplomasi | —(yok) | —(yok) | Evet |
| 339 | arayuz/pencereler.js:6 | Din ve ilim | —(yok) | —(yok) | Evet |
| 340 | arayuz/pencereler.js:6 | Hazine | —(yok) | —(yok) | Evet |
| 341 | arayuz/pencereler.js:6 | Halk | —(yok) | —(yok) | Evet |
| 342 | arayuz/pencereler.js:6 | Kişiler | —(yok) | —(yok) | Evet |
| 343 | arayuz/pencereler.js:6 | Zamanın akışı | —(yok) | —(yok) | Evet |
| 344 | arayuz/pencereler.js:38,386,429 | Kapat | —(yok) | —(yok) | Evet |
| 345 | arayuz/pencereler.js:89,90 | {…} olasılıkla: | —(yok) | —(yok) | Evet |
| 346 | arayuz/pencereler.js:90 | Bir şey olmaz. | —(yok) | —(yok) | Evet |
| 347 | arayuz/pencereler.js:96 | Olay | —(yok) | —(yok) | Evet |
| 348 | arayuz/pencereler.js:109 | Doğrudan etkisi yok | —(yok) | —(yok) | Evet |
| 349 | arayuz/pencereler.js:114,198 | Kaynak ve tarih notu | —(yok) | —(yok) | Evet |
| 350 | arayuz/pencereler.js:116,158,201 | Önce haritaya bak | —(yok) | —(yok) | Evet |
| 351 | arayuz/pencereler.js:124,397 | Nasıl oynanır | —(yok) | —(yok) | Evet |
| 352 | arayuz/pencereler.js:140 | {…} bölük askeri | —(yok) | —(yok) | Evet |
| 353 | arayuz/pencereler.js:140 | {…} kese akçesi | —(yok) | —(yok) | Kısmen: ‘kese’ ile ‘akçe’ aynı birim için karışık kullanılıyor |
| 354 | arayuz/pencereler.js:145,343,405 | Kardeş kanı | —(yok) | —(yok) | Evet |
| 355 | arayuz/pencereler.js:146 | {…} elinde | —(yok) | —(yok) | Evet |
| 356 | arayuz/pencereler.js:148 | {…} zincire vurulmuş, önünde duruyor. Divan susuyor; karar senin. Öldürürsen askeri, hazinesi ve iddiası biter; ama kan elinde kalır. Bağışlarsan itibarın artar; ama yaşayan kardeş yaşayan bir iddiadır. | —(yok) | —(yok) | Kısmen: ‘divan’ hem sekme, hem eylem türü, hem ‘divan kur’ eylemi; üç anlam |
| 357 | arayuz/pencereler.js:152 | Boğdur | —(yok) | —(yok) | Evet |
| 358 | arayuz/pencereler.js:152 | {…} sana kalır. | —(yok) | —(yok) | Evet |
| 359 | arayuz/pencereler.js:152 | Elinde kalan bir şeyi yok; sana yalnız iddiasının bitmesi kalır. | —(yok) | —(yok) | Evet |
| 360 | arayuz/pencereler.js:152 | Yay kirişiyle, kan dökmeden. {…} | —(yok) | —(yok) | Evet |
| 361 | arayuz/pencereler.js:152 | Öbür kardeşler kin bağlar (+{…}) | —(yok) | —(yok) | Evet |
| 362 | arayuz/pencereler.js:152 | Herkes kardeş kanını hatırlar | —(yok) | —(yok) | Kısmen: ‘hatır’ = iyilik puanı; sayısı hiçbir yerde görünmüyor |
| 363 | arayuz/pencereler.js:152 | Ulema fetva verir: tepki yarıya iner | —(yok) | —(yok) | Kısmen: ‘fetva’ koşulu yalnız esir penceresinde |
| 364 | arayuz/pencereler.js:152 | Fetva yok (ulema {…} olmalı) | —(yok) | —(yok) | Kısmen: ‘fetva’ koşulu yalnız esir penceresinde |
| 365 | arayuz/pencereler.js:153 | Zindana kapat | —(yok) | —(yok) | Evet |
| 366 | arayuz/pencereler.js:153 | Hayatta kalır, elinde tutsak olur. Her mevsim kaçmayı dener; rakiplerin onu kaçırmak için tertip kurabilir. | —(yok) | —(yok) | Kısmen: ‘tertip’ = gizli plan/komplo; tanımı yok |
| 367 | arayuz/pencereler.js:153 | Kaçabilir | —(yok) | —(yok) | Evet |
| 368 | arayuz/pencereler.js:153 | Yaşadıkça zafer yok | —(yok) | —(yok) | Evet |
| 369 | arayuz/pencereler.js:154 | Salıver | —(yok) | —(yok) | Evet |
| 370 | arayuz/pencereler.js:154 | Elini öpüp gider; bir saraya sığınır. Merhametin dillere düşer, ama o bunu unutmaz. | —(yok) | —(yok) | Evet |
| 371 | arayuz/pencereler.js:154 | Sana kin bağlar ({…}) | —(yok) | —(yok) | Evet |
| 372 | arayuz/pencereler.js:154 | Geri dönebilir | —(yok) | —(yok) | Evet |
| 373 | arayuz/pencereler.js:156 | Kazanmak için 1413 yazında hayatta kalan tek şehzade olmalısın: zindandaki ya da sürgündeki kardeş hâlâ hayattadır. Tarihte 1413'te hayatta kalan tek kardeş {…} oldu. | —(yok) | —(yok) | Evet |
| 374 | arayuz/pencereler.js:165 | {…} sana dostça bakıyor (kin yok). | —(yok) | —(yok) | Evet |
| 375 | arayuz/pencereler.js:166 | {…} sana kin beslemiyor. | —(yok) | —(yok) | Evet |
| 376 | arayuz/pencereler.js:167 | {…} sana kırgın (kin {…}; {…} olunca seni hedef alır). | —(yok) | —(yok) | Evet |
| 377 | arayuz/pencereler.js:168 | {…} sana kin bağlamış (kin {…}): ahit kabul etmez, seni öncelikli hedef sayar. | —(yok) | —(yok) | Kısmen: ‘ahit’ = antlaşma; tanımı yok |
| 378 | arayuz/pencereler.js:182 | Ahit teklifi | —(yok) | —(yok) | Kısmen: ‘ahit’ = antlaşma; tanımı yok |
| 379 | arayuz/pencereler.js:183 | Kırşehir'de anlaşma | —(yok) | —(yok) | Evet |
| 380 | arayuz/pencereler.js:183 | {…} elçi gönderdi | —(yok) | —(yok) | Evet |
| 381 | arayuz/pencereler.js:189 | {…} ile ortak düşmanınız Emir Süleyman'a karşı el sıkışma vakti. Anlaşmaya göre Musa Rumeli'ye geçip ağabeyini oradan sıkıştıracak, Anadolu Mehmed'e kalacak. {…} | —(yok) | —(yok) | Evet |
| 382 | arayuz/pencereler.js:190 | , kuvvetleriniz birbirinin yardımına koşar | —(yok) | —(yok) | Evet |
| 383 | arayuz/pencereler.js:190 | {…} seninle {…} bağlamak istiyor. Ahit {…} yıl sürer. Kabul edersen o süre içinde birbirinize saldırmazsınız{…}; ahdi çiğneyen hanedan ve ulema önünde ağır bedel öder. | —(yok) | —(yok) | Kısmen: ‘ahit’ = antlaşma; tanımı yok |
| 384 | arayuz/pencereler.js:195 | Kabul et | —(yok) | —(yok) | Evet |
| 385 | arayuz/pencereler.js:195 | saldırmazlık | —(yok) | —(yok) | Evet |
| 386 | arayuz/pencereler.js:195 | {…} yıl {…} | —(yok) | —(yok) | Evet |
| 387 | arayuz/pencereler.js:195 | Bozarsan: Hanedan {…}, Ulema {…}, kin | —(yok) | —(yok) | Evet |
| 388 | arayuz/pencereler.js:195 | ittifak | —(yok) | —(yok) | Evet |
| 389 | arayuz/pencereler.js:196 | Reddet | —(yok) | —(yok) | Evet |
| 390 | arayuz/pencereler.js:196 | {…}: sana kin {…} | —(yok) | —(yok) | Evet |
| 391 | arayuz/pencereler.js:205 | Meydan muharebesi | —(yok) | —(yok) | Evet |
| 392 | arayuz/pencereler.js:205 | Garnizona karşı | —(yok) | —(yok) | Kısmen: askerî terim; anlaşılır ama açıklanmıyor |
| 393 | arayuz/pencereler.js:205 | Yerel kuvvetlere karşı | —(yok) | —(yok) | Evet |
| 394 | arayuz/pencereler.js:205 | Kuşatmayı yarma | —(yok) | —(yok) | Evet |
| 395 | arayuz/pencereler.js:205 | Huruç | —(yok) | —(yok) | Hayır: ‘huruç’ = kuşatmadan çıkış; çok eski, açıklanmıyor |
| 396 | arayuz/pencereler.js:216 | Ezici üstünlük | —(yok) | —(yok) | Evet |
| 397 | arayuz/pencereler.js:216 | Üstünsün | —(yok) | —(yok) | Evet |
| 398 | arayuz/pencereler.js:216 | Başa baş: zar belirler | —(yok) | —(yok) | Evet |
| 399 | arayuz/pencereler.js:216 | Zayıfsın | —(yok) | —(yok) | Evet |
| 400 | arayuz/pencereler.js:216 | Bu sefer felaket olur | —(yok) | —(yok) | Evet |
| 401 | arayuz/pencereler.js:218 | Bu il ahitli kardeşinin: sefer ahdi bozar (Hanedan −8, Ulema −5, ağır kin). | —(yok) | —(yok) | Kısmen: ‘ahit’ = antlaşma; tanımı yok |
| 402 | arayuz/pencereler.js:219 | {…} aşılacak: karşı yakada ikmal zorlaşır. | —(yok) | —(yok) | Evet |
| 403 | arayuz/pencereler.js:220 | Meydanı kazansan da surlar (düzey {…}) hemen düşmez: kuşatma mevsimler sürer, hücum hızlandırır ama kan ister. | —(yok) | —(yok) | Evet |
| 404 | arayuz/pencereler.js:221 | Çözülme: {…} ordusundan {…} bölük dağılır, {…} bölüğü karşıya geçer (itibar farkı). | —(yok) | —(yok) | Kısmen: ‘çözülme’ = askerin dağılıp karşıya geçmesi; yalnız yardımda anlatılıyor |
| 405 | arayuz/pencereler.js:222 | Kış | —(yok) | —(yok) | Evet |
| 406 | arayuz/pencereler.js:222 | Kış seferi: saldıranın gücü düşer. | —(yok) | —(yok) | Evet |
| 407 | arayuz/pencereler.js:225 | Sefer | —(yok) | —(yok) | Evet |
| 408 | arayuz/pencereler.js:226 | {…} seferi | —(yok) | —(yok) | Evet |
| 409 | arayuz/pencereler.js:228 | · güç oranı {…} | —(yok) | —(yok) | Kısmen: oranın neyin neye bölümü olduğu yalnız rehber/dipnotta |
| 410 | arayuz/pencereler.js:229 | Senin gücün | —(yok) | —(yok) | Evet |
| 411 | arayuz/pencereler.js:229 | Karşı güç | —(yok) | —(yok) | Evet |
| 412 | arayuz/pencereler.js:231 | Tahmin kesin sonuç değildir: muharebede küçük bir talih payı vardır. Ordu mevsimde bir kez hareket eder. | —(yok) | —(yok) | Evet |
| 413 | arayuz/pencereler.js:233 | Vazgeç | —(yok) | —(yok) | Evet |
| 414 | arayuz/pencereler.js:275 | Ulaklar ve casuslar bildiriyor | —(yok) | —(yok) | Evet |
| 415 | arayuz/pencereler.js:279 | Bu mevsim seni doğrudan ilgilendiren bir haber gelmedi. | —(yok) | —(yok) | Evet |
| 416 | arayuz/pencereler.js:280 | Öbür saraylardan {…} haber | —(yok) | —(yok) | Evet |
| 417 | arayuz/pencereler.js:283 | Devam | —(yok) | —(yok) | Evet |
| 418 | arayuz/pencereler.js:291 | hükümdar | —(yok) | —(yok) | Evet |
| 419 | arayuz/pencereler.js:291 | sürgün | —(yok) | —(yok) | Evet |
| 420 | arayuz/pencereler.js:291 | öldü | —(yok) | —(yok) | Evet |
| 421 | arayuz/pencereler.js:291 | tutsak | —(yok) | —(yok) | Evet |
| 422 | arayuz/pencereler.js:295 | {…} yazı sonunda kardeşler | —(yok) | —(yok) | Evet |
| 423 | arayuz/pencereler.js:299 | Şehzade | —(yok) | —(yok) | Evet |
| 424 | arayuz/pencereler.js:299 | Hâl | —(yok) | —(yok) | Evet |
| 425 | arayuz/pencereler.js:299 | İl | —(yok) | —(yok) | Evet |
| 426 | arayuz/pencereler.js:299 | Asker | —(yok) | —(yok) | Evet |
| 427 | arayuz/pencereler.js:299 | Akçe | —(yok) | —(yok) | Evet |
| 428 | arayuz/pencereler.js:312 | Taht senin | —(yok) | —(yok) | Evet |
| 429 | arayuz/pencereler.js:312 | Yolun sonu | —(yok) | —(yok) | Evet |
| 430 | arayuz/pencereler.js:312 | Fetret sürüyor | —(yok) | —(yok) | Evet |
| 431 | arayuz/pencereler.js:343 | Muharebe | —(yok) | —(yok) | Evet |
| 432 | arayuz/pencereler.js:343 | Kuşatma | —(yok) | —(yok) | Evet |
| 433 | arayuz/pencereler.js:343 | Saf değiştiren | —(yok) | —(yok) | Kısmen: ‘saf tutmak’ = taraf olmak; deyim |
| 434 | arayuz/pencereler.js:343 | Tertip | —(yok) | —(yok) | Hayır: ‘tertip’ = gizli plan/komplo; sekme adında açıklanmıyor |
| 435 | arayuz/pencereler.js:343 | İsyan | —(yok) | —(yok) | Evet |
| 436 | arayuz/pencereler.js:343 | Görülen olay | —(yok) | —(yok) | Evet |
| 437 | arayuz/pencereler.js:344 | Tarihte öyle olmamıştı | —(yok) | —(yok) | Evet |
| 438 | arayuz/pencereler.js:348 | Bu oyun, ana hatlarıyla tarihin izinden gitti. | —(yok) | —(yok) | Evet |
| 439 | arayuz/pencereler.js:349 | Tarihte 1413 yazında hayatta kalan tek kardeş {…} oldu (Çamurlu, 5 Temmuz 1413). | —(yok) | —(yok) | Evet |
| 440 | arayuz/pencereler.js:351 | Günlüğü oku | —(yok) | —(yok) | Evet |
| 441 | arayuz/pencereler.js:351 | Yeni oyun | —(yok) | —(yok) | Evet |
| 442 | arayuz/pencereler.js:373 | Artık hayatta değil. | —(yok) | —(yok) | Evet |
| 443 | arayuz/pencereler.js:374 | {…} safında | —(yok) | —(yok) | Kısmen: ‘saf tutmak’ = taraf olmak; deyim |
| 444 | arayuz/pencereler.js:374 | Kimsenin safında değil | —(yok) | —(yok) | Kısmen: ‘saf tutmak’ = taraf olmak; deyim |
| 445 | arayuz/pencereler.js:374 | · sana bağlılığı {…} (hedef {…}) | —(yok) | —(yok) | Evet |
| 446 | arayuz/pencereler.js:377 | Çıkarı | —(yok) | —(yok) | Evet |
| 447 | arayuz/pencereler.js:377 | Korkusu | —(yok) | —(yok) | Evet |
| 448 | arayuz/pencereler.js:377 | Hırsı | —(yok) | —(yok) | Evet |
| 449 | arayuz/pencereler.js:377 | Hafızası | —(yok) | —(yok) | Evet |
| 450 | arayuz/pencereler.js:377 | Aranızda henüz anılacak bir şey geçmedi. | —(yok) | —(yok) | Evet |
| 451 | arayuz/pencereler.js:381 | Sana bağlılığı neden böyle? | —(yok) | —(yok) | Evet |
| 452 | arayuz/pencereler.js:383 | Bağlılık her mevsim hedefe doğru en çok {…} puan kayar. {…} ve üstündeyse saf tutar; başka bir kardeşe bağlıyken sana geçmesi için en az {…} ve belirgin bir fark gerekir; {…} altına düşerse efendisini bırakır. | —(yok) | —(yok) | Kısmen: ‘saf tutmak’ = taraf olmak; deyim |
| 453 | arayuz/pencereler.js:384 | Tarihte kimdi? | —(yok) | —(yok) | Evet |
| 454 | arayuz/pencereler.js:384 | Merkez: {…} | —(yok) | —(yok) | Evet |
| 455 | arayuz/pencereler.js:396 | Kılavuz | —(yok) | —(yok) | Evet |
| 456 | arayuz/pencereler.js:399 | Amaç | —(yok) | —(yok) | Evet |
| 457 | arayuz/pencereler.js:399 | Yıl 1402. Yıldırım Bayezid Ankara'da Timur'a yenildi; dört oğlu taht için karşı karşıya. Birini seç. 1413 yazı bittiğinde hayatta kalan tek şehzade sen olursan kazanırsın. Ölürsen kaybedersin. Kardeşlerinden biri bile hayattaysa (zindanda ya da sürgünde olsa da) fetret sürer: bu zafer sayılmaz. | —(yok) | —(yok) | Evet |
| 458 | arayuz/pencereler.js:400 | Mevsim | —(yok) | —(yok) | Evet |
| 459 | arayuz/pencereler.js:400 | Oyun 44 mevsimdir (11 yıl). Her mevsim üç divan eylemin ve bir ordu hamlen vardır. Atama, siyaset ve ordu duruşu bedelsizdir. İşin bitince “Mevsimi bitir”e bas: kardeşlerin oynar, dünya döner, haberler gelir. | —(yok) | —(yok) | Kısmen: üç duruşun farkı yalnız title ipucunda (dokunmatikte görünmez) |
| 460 | arayuz/pencereler.js:401 | Dört meşruiyet | —(yok) | —(yok) | Evet |
| 461 | arayuz/pencereler.js:401 | Hanedan (saray ve kullar), ulema, gaziler ve halk. Her biri ayrı bir çubuktur ve neredeyse her karar birini doldururken ötekini yakar: vakıf ulemayı ve halkı sevindirir, gaziyi soğutur; akın gaziyi coşturur, komşuyu düşman eder; Hristiyan güçle ahit hazineyi ve sınırı rahatlatır, gaziyi küstürür. Çubukların üstüne gelirsen son değişimlerin nedenini görürsün. | —(yok) | —(yok) | Kısmen: ‘ahit’ = antlaşma; tanımı yok |
| 462 | arayuz/pencereler.js:402 | Sadakat | —(yok) | —(yok) | Evet |
| 463 | arayuz/pencereler.js:402 | Beyler, vezirler, ulema, tüccarlar ve komşu güçler her mevsim sana ve kardeşlerine bağlılığını yeniden tartar: meşruiyetine, gücüne, hazinene, ihsanına, hatıra ve kine bakar. Bağlılığı düşen bey safını değiştirir; uç beyi ilini de götürür. Komşu güçler zayıfı kollar, beyler güçlüye yanaşır. “Saray” sekmesinde herkesin hesabını kalem kalem görebilirsin. | —(yok) | —(yok) | Kısmen: ‘ihsan’ = hediye/bağış; tanımı yok |
| 464 | arayuz/pencereler.js:403 | Ordun tek parçadır ve mevsimde bir kez yürür. Sefere çıkmadan önce tahmin penceresi iki tarafın gücünü kalem kalem gösterir. Surlu iller kuşatma ister. İki kardeş meydanda karşılaşınca itibarı düşük olanın askeri çözülüp karşıya geçebilir: savaşı çoğu zaman kılıç değil meşruiyet kazanır. Boğazları geçmek için Gelibolu ya da gemili bir dost gerekir. | —(yok) | —(yok) | Kısmen: ‘çözülme’ = askerin dağılıp karşıya geçmesi; yalnız yardımda anlatılıyor |
| 465 | arayuz/pencereler.js:404 | Hazine ve ücretli asker | —(yok) | —(yok) | Evet |
| 466 | arayuz/pencereler.js:404 | Toprağın besleyebileceği ordunun bir tavanı vardır. Hazinede akçe biriktiyse Divan sekmesinden ücretli asker tutabilirsin: tavanın üstünde durur, ama ulufesi ağırdır, her yeni bölük öncekinden pahalıdır, sözleşmesi bir yıl sonra biter ve ulufe çıkmadığı mevsim hepsi dağılır. Gaziler akçeyle tutulan askeri sevmez. Bu düzen oyun soyutlamasıdır; tarih iddiası değildir. | —(yok) | —(yok) | Kısmen: ‘ulufe’ = asker maaşı; tanımı yok |
| 467 | arayuz/pencereler.js:405 | Kardeşini ele geçirirsen üç yol var: öldür, hapset, salıver. Öldürmek rakibi bitirir ama hanedan, halk ve ulema önünde bedeli ağırdır ve herkes bunu hatırlar. Bağışlamak itibar kazandırır; ama kaçan ya da salıverilen kardeş kin bağlar ve geri döner. | —(yok) | —(yok) | Kısmen: ‘hatır’ = iyilik puanı; sayısı hiçbir yerde görünmüyor |
| 468 | arayuz/pencereler.js:406 | Olay kartları | —(yok) | —(yok) | Evet |
| 469 | arayuz/pencereler.js:406 | Her mevsim önüne olaylar gelir. Her kartta ve her seçenekte bir etiket vardır: “tarihte olan” belgeli olayı ya da tarihteki tercihi, “alternatif” belgesiz ya da tarihte olmamış yolu gösterir. Kaynaklar birbirini tutmuyorsa “kaynaklar çelişiyor” yazar; ayrıntı kartın altındaki kaynak notundadır. | —(yok) | —(yok) | Evet |
| 470 | arayuz/pencereler.js:407 | Tarihî ve alternatif kip | —(yok) | —(yok) | Kısmen: ‘kip’ = oyun modu; alışılmadık |
| 471 | arayuz/pencereler.js:407 | Tarihî kipte dünya olayları (Bayezid'in ölümü, Timur'un çekilişi, Kırşehir anlaşması...) tarihteki mevsiminde yaşanır ve rakiplerin tarihteki ana hattı izler. Alternatif kipte bu olaylar kayabilir ya da hiç olmayabilir; Düzmece Mustafa erken çıkabilir. İki kipte de senin kararların serbesttir; oyun sonunda tarihten nerede ayrıldığın dökülür. | —(yok) | —(yok) | Kısmen: ‘kip’ = oyun modu; alışılmadık |
| 472 | arayuz/pencereler.js:408 | Söz | —(yok) | —(yok) | Evet |
| 473 | arayuz/pencereler.js:408 | Bir kişinin penceresinde ona kendi sözlerinle yazabilirsin. Kâtip yazıdan akçe, makam, sefer ya da aman vaadini çıkarır; sen onaylamadan hiçbir şey olmaz. Söz verildiği an hatır kazandırır. Vadesinde tutmazsan ihanet sayılır: o kişi bunu unutmaz, haber öbür kapılara da yayılır ve sonraki sözlerinin ağırlığı düşer. | —(yok) | —(yok) | Kısmen: ‘aman’ = dokunmama güvencesi; yarı açıklı |
| 474 | arayuz/pencereler.js:409 | Anlatıcı ve vakayiname | —(yok) | —(yok) | Kısmen: ‘vakayiname’ = kronik; tanımı yok |
| 475 | arayuz/pencereler.js:409 | Karakterlerin sözlerini, her yılın sonunda yazılan vakayiname bölümünü ve oyun sonundaki “tarihte öyle olmamıştı” anlatısını bir yapay zekâ kalemi yazabilir. Bu kalem yalnız anlatır: kuralları, sayıları ve sonuçları oyun belirler; yazdığı her şey denetlenir, uymayan yazı atılır. Anlatıcı kapalıysa ya da ulaşılamıyorsa oyun kendi hazır metinleriyle eksiksiz sürer. Menüden kapatabilirsin. | —(yok) | —(yok) | Kısmen: ‘vakayiname’ = kronik; tanımı yok |
| 476 | arayuz/pencereler.js:410 | Kayıt | —(yok) | —(yok) | Evet |
| 477 | arayuz/pencereler.js:410 | Oyun her mevsim sonunda kendiliğinden kaydedilir. Menüden iki ayrı yuvaya elle kaydedebilir, kaydı dosya olarak indirip başka cihazda yükleyebilirsin. | —(yok) | —(yok) | Kısmen: ‘yuva’ = kayıt yeri (slot); alışılmadık |
| 478 | arayuz/pencereler.js:412 | Anladım | —(yok) | —(yok) | Evet |
| 479 | arayuz/pencereler.js:419 | Ansiklopedi | —(yok) | —(yok) | Evet |
| 480 | arayuz/pencereler.js:419 | Ansiklopedi (ikincil) | —(yok) | —(yok) | Evet |
| 481 | arayuz/pencereler.js:419 | Akademik makale | —(yok) | —(yok) | Evet |
| 482 | arayuz/pencereler.js:419 | Monografi | —(yok) | —(yok) | Evet |
| 483 | arayuz/pencereler.js:423 | {…} kaynak | —(yok) | —(yok) | Evet |
| 484 | arayuz/pencereler.js:424 | Kaynakça | —(yok) | —(yok) | Evet |
| 485 | arayuz/pencereler.js:426 | Oyundaki kişi, tarih ve olay bilgileri aşağıdaki kaynaklara dayanır. Her olay kartının altında o kartın kendi kaynak notu vardır. Kaynakların çeliştiği yerde tek bir anlatı kesinmiş gibi yazılmamış, çelişki belirtilmiştir. İl sınırları, gelirler ve bağlılık sayıları ise oyun soyutlamasıdır; tarih iddiası değildir. | —(yok) | —(yok) | Evet |
| | **arayuz/parcalar.js** | | | | |
| 486 | arayuz/parcalar.js:129 | Hanedan | —(yok) | —(yok) | Evet |
| 487 | arayuz/parcalar.js:129 | Ulema | —(yok) | —(yok) | Evet |
| 488 | arayuz/parcalar.js:129 | Gaziler | —(yok) | —(yok) | Evet |
| 489 | arayuz/parcalar.js:129 | Halk | —(yok) | —(yok) | Evet |
| 490 | arayuz/parcalar.js:131 | en güçlü beyin | —(yok) | —(yok) | Evet |
| 491 | arayuz/parcalar.js:132 | vezirin | —(yok) | —(yok) | Evet |
| 492 | arayuz/parcalar.js:133 | ulemadan bir adamın | —(yok) | —(yok) | Evet |
| 493 | arayuz/parcalar.js:134 | ev sahibin | —(yok) | —(yok) | Evet |
| 494 | arayuz/parcalar.js:135 | ordunun bulunduğu il | —(yok) | —(yok) | Evet |
| 495 | arayuz/parcalar.js:136 | bütün illerin | —(yok) | —(yok) | Evet |
| 496 | arayuz/parcalar.js:137 | bir ilin | —(yok) | —(yok) | Evet |
| 497 | arayuz/parcalar.js:138 | kuşatılan ilin | —(yok) | —(yok) | Evet |
| 498 | arayuz/parcalar.js:139 | kuşattığın kale | —(yok) | —(yok) | Evet |
| 499 | arayuz/parcalar.js:140 | taht şehrin | —(yok) | —(yok) | Evet |
| 500 | arayuz/parcalar.js:141 | tutsak kardeşin | —(yok) | —(yok) | Evet |
| 501 | arayuz/parcalar.js:142 | seni tutan kardeşin | —(yok) | —(yok) | Evet |
| 502 | arayuz/parcalar.js:143 | en güçlü rakibin | —(yok) | —(yok) | Evet |
| 503 | arayuz/parcalar.js:144 | bütün kardeşlerin | —(yok) | —(yok) | Evet |
| 504 | arayuz/parcalar.js:160 | {…} akçe | —(yok) | —(yok) | Evet |
| 505 | arayuz/parcalar.js:161 | {…} bölük asker | —(yok) | —(yok) | Evet |
| 506 | arayuz/parcalar.js:163 | {…}: gönül {…} | —(yok) | —(yok) | Kısmen: ‘gönül’ = bağlılık/sadakat; aynı kavrama üç ad (gönül, bağlılık, sadakat) |
| 507 | arayuz/parcalar.js:164 | hatır | —(yok) | —(yok) | Kısmen: ‘hatır’ = iyilik puanı; sayısı hiçbir yerde görünmüyor |
| 508 | arayuz/parcalar.js:164 | kırgınlık | —(yok) | —(yok) | Evet |
| 509 | arayuz/parcalar.js:166 | sana geçer | —(yok) | —(yok) | Evet |
| 510 | arayuz/parcalar.js:166 | sahipsiz kalır | —(yok) | —(yok) | Evet |
| 511 | arayuz/parcalar.js:166 | {…} eline geçer | —(yok) | —(yok) | Evet |
| 512 | arayuz/parcalar.js:169 | {…}: sana kin {…} | —(yok) | —(yok) | Evet |
| 513 | arayuz/parcalar.js:170 | {…} ile ahit | —(yok) | —(yok) | Kısmen: ‘ahit’ = antlaşma; tanımı yok |
| 514 | arayuz/parcalar.js:171 | {…} ile ahit bozulur | —(yok) | —(yok) | Kısmen: ‘ahit’ = antlaşma; tanımı yok |
| 515 | arayuz/parcalar.js:172 | {…}: huzursuzluk {…} | —(yok) | —(yok) | Evet |
| 516 | arayuz/parcalar.js:173 | {…}: yıkım {…} | —(yok) | —(yok) | Evet |
| 517 | arayuz/parcalar.js:174 | {…}: sur {…} | —(yok) | —(yok) | Evet |
| 518 | arayuz/parcalar.js:175 | Savaş bezginliği {…} | —(yok) | —(yok) | Kısmen: ‘savaş bezginliği’nin etkisi açıklanmıyor |
| 519 | arayuz/parcalar.js:176 | Tedbir {…} | —(yok) | —(yok) | Kısmen: ‘tedbir’ = karşı-casusluk düzeyi; yalnız Tertip sekmesinde açıklanıyor |
| 520 | arayuz/parcalar.js:177 | {…} ölür | —(yok) | —(yok) | Evet |
| 521 | arayuz/parcalar.js:179 | {…} safına geçer | —(yok) | —(yok) | Kısmen: ‘saf tutmak’ = taraf olmak; deyim |
| 522 | arayuz/parcalar.js:179 | {…} safından ayrılır | —(yok) | —(yok) | Kısmen: ‘saf tutmak’ = taraf olmak; deyim |
| 523 | arayuz/parcalar.js:179 | {…}, {…} safına geçer | —(yok) | —(yok) | Kısmen: ‘saf tutmak’ = taraf olmak; deyim |
| 524 | arayuz/parcalar.js:181 | Tertiplerin {…} ilerler | —(yok) | —(yok) | Kısmen: ‘tertip’ = gizli plan/komplo; tanımı yok |
| 525 | arayuz/parcalar.js:182 | {…} sarayına geçersin | —(yok) | —(yok) | Evet |
| 526 | arayuz/parcalar.js:184 | {…} makamı boşalır | —(yok) | —(yok) | Evet |
| 527 | arayuz/parcalar.js:184 | {…} {…} olur | —(yok) | —(yok) | Evet |
| 528 | arayuz/parcalar.js:186 | saldırmazlık | —(yok) | —(yok) | Evet |
| 529 | arayuz/parcalar.js:186 | {…} ile {…} ahdi | —(yok) | —(yok) | Kısmen: ‘ahit’ = antlaşma; tanımı yok |
| 530 | arayuz/parcalar.js:186 | ittifak | —(yok) | —(yok) | Evet |
| 531 | arayuz/parcalar.js:187 | Zindandan kaçarsın | —(yok) | —(yok) | Evet |
| 532 | arayuz/parcalar.js:188 | Tutsak kardeş serbest kalır | —(yok) | —(yok) | Evet |
| 533 | arayuz/parcalar.js:191 | {…}: {…} akçe | —(yok) | —(yok) | Evet |
| 534 | arayuz/parcalar.js:192 | {…}: {…} bölük | —(yok) | —(yok) | Evet |
| 535 | arayuz/parcalar.js:195 | Bunun devamı gelecek | —(yok) | —(yok) | Evet |
| 536 | arayuz/parcalar.js:228 | Toplam | —(yok) | —(yok) | Evet |
| 537 | arayuz/parcalar.js:237 | Belgeli: tarihte böyle oldu. | —(yok) | —(yok) | Evet |
| 538 | arayuz/parcalar.js:237 | tarihte olan | —(yok) | —(yok) | Evet |
| 539 | arayuz/parcalar.js:238 | Tarihte böyle olmadı ya da belgesi yok. | —(yok) | —(yok) | Evet |
| 540 | arayuz/parcalar.js:238 | alternatif | —(yok) | —(yok) | Evet |
| 541 | arayuz/parcalar.js:239 | Bu konuda kaynaklar birbirini tutmuyor; ayrıntı kaynak notunda. | —(yok) | —(yok) | Evet |
| 542 | arayuz/parcalar.js:239 | kaynaklar çelişiyor | —(yok) | —(yok) | Evet |
| | **arayuz/harita.js** | | | | |
| 543 | arayuz/harita.js:6 | Siyasi | —(yok) | —(yok) | Evet |
| 544 | arayuz/harita.js:6 | İller sahibinin rengiyle boyanır. | —(yok) | —(yok) | Evet |
| 545 | arayuz/harita.js:7 | Sadakat | —(yok) | —(yok) | Evet |
| 546 | arayuz/harita.js:7 | İlin beyi sana ne kadar bağlı? Kırmızı soğuk, yeşil sadık. | —(yok) | —(yok) | Evet |
| 547 | arayuz/harita.js:8 | Gelir | —(yok) | —(yok) | Evet |
| 548 | arayuz/harita.js:8 | İlin vergi geliri; yıkım geliri düşürür. | —(yok) | —(yok) | Evet |
| 549 | arayuz/harita.js:9 | Kale | —(yok) | —(yok) | Evet |
| 550 | arayuz/harita.js:9 | Sur düzeyi, huzursuzluk ve kuşatmalar. | —(yok) | —(yok) | Evet |
| 551 | arayuz/harita.js:105 | Rumeli ve Anadolu haritası | —(yok) | —(yok) | Evet |
| 552 | arayuz/harita.js:158 | {…} (Bizans) | —(yok) | —(yok) | Evet |
| 553 | arayuz/harita.js:318 | · yıkım {…} | —(yok) | —(yok) | Evet |
| 554 | arayuz/harita.js:318 | {…} akçe{…} | —(yok) | —(yok) | Evet |
| 555 | arayuz/harita.js:319 | · huzursuz {…} | —(yok) | —(yok) | Evet |
| 556 | arayuz/harita.js:319 | sur {…}{…} | —(yok) | —(yok) | Evet |
| 557 | arayuz/harita.js:345 | {…}: {…} bölük | —(yok) | —(yok) | Evet |
| 558 | arayuz/harita.js:353 | Kuşatma: {…} | —(yok) | —(yok) | Evet |
| 559 | arayuz/harita.js:368 | sürgün | —(yok) | —(yok) | Evet |
| 560 | arayuz/harita.js:368 | rehine | —(yok) | —(yok) | Evet |
| | **arayuz/anlati.js** | | | | |
| 561 | arayuz/anlati.js:13 | yapay zekâ kalemi | —(yok) | —(yok) | Evet |
| 562 | arayuz/anlati.js:13 | hazır metin | —(yok) | —(yok) | Evet |
| 563 | arayuz/anlati.js:15 | Anlatıcı ayarlardan kapalı. | —(yok) | —(yok) | Evet |
| 564 | arayuz/anlati.js:16 | Sunucuda anlatıcı kapalı. | —(yok) | —(yok) | Evet |
| 565 | arayuz/anlati.js:17 | Bu mevsimin çağrı hakkı bitti. | —(yok) | —(yok) | Evet |
| 566 | arayuz/anlati.js:18 | Sunucu yanıt vermiyor; bir süre hazır metinle sürüyor. | —(yok) | —(yok) | Evet |
| 567 | arayuz/anlati.js:19 | Sunucu yoğun; hazır metinle sürüyor. | —(yok) | —(yok) | Evet |
| 568 | arayuz/anlati.js:20 | Sunucudan geçerli yazı gelmedi. | —(yok) | —(yok) | Evet |
| 569 | arayuz/anlati.js:194 | Kendi ağzından dinle | —(yok) | —(yok) | Evet |
| 570 | arayuz/anlati.js:216 | kalem oynuyor… | —(yok) | —(yok) | Evet |
| 571 | arayuz/anlati.js:217 | Bu mevsim {…} çağrı hakkın var. | —(yok) | —(yok) | Evet |
| 572 | arayuz/anlati.js:326 | Bu vakayiname senin oyununa özeldir; Âşıkpaşazâde ve Neşrî tarihlerinin üslubuna öykünür, onlardan alıntı değildir. Olayları motor belirler; kalem yalnız anlatır. | —(yok) | —(yok) | Kısmen: ‘vakayiname’ = kronik; tanımı yok |
| 573 | arayuz/anlati.js:327 | İlk bölüm 1403 yazı bitince yazılır. | —(yok) | —(yok) | Evet |
| 574 | arayuz/anlati.js:329 | Tarihte öyle olmamıştı | —(yok) | —(yok) | Evet |
| 575 | arayuz/anlati.js:330 | tarihî | —(yok) | —(yok) | Evet |
| 576 | arayuz/anlati.js:330 | Kip: {…} · tohum: {…} | —(yok) | —(yok) | Hayır: ‘tohum’ (seed) sıradan oyuncuya anlamsız; teknik terim |
| 577 | arayuz/anlati.js:330 | alternatif | —(yok) | —(yok) | Evet |
| 578 | arayuz/anlati.js:333 | Vakayiname panoya kopyalandı. | —(yok) | —(yok) | Kısmen: ‘vakayiname’ = kronik; tanımı yok |
| 579 | arayuz/anlati.js:333 | Kopyalanamadı; metin olarak indirebilirsin. | —(yok) | —(yok) | Evet |
| 580 | arayuz/anlati.js:333 | Kopyala | —(yok) | —(yok) | Evet |
| 581 | arayuz/anlati.js:334 | Metin olarak indir | —(yok) | —(yok) | Evet |
| 582 | arayuz/anlati.js:335 | Geri | —(yok) | —(yok) | Evet |
| 583 | arayuz/anlati.js:335 | Kapat | —(yok) | —(yok) | Evet |
| 584 | arayuz/anlati.js:347 | {…} kese akçe | —(yok) | —(yok) | Kısmen: ‘kese’ ile ‘akçe’ aynı birim için karışık kullanılıyor |
| 585 | arayuz/anlati.js:348 | {…} makamı | —(yok) | —(yok) | Evet |
| 586 | arayuz/anlati.js:349 | {…} üstüne sefer | —(yok) | —(yok) | Evet |
| 587 | arayuz/anlati.js:350 | Aman: toprağına el uzatmamak | —(yok) | —(yok) | Kısmen: ‘aman’ = dokunmama güvencesi; yarı açıklı |
| 588 | arayuz/anlati.js:354 | Akçeyi vade dolmadan Defter sekmesindeki söz defterinden gönderirsin. | —(yok) | —(yok) | Evet |
| 589 | arayuz/anlati.js:355 | Vade dolmadan onu o makama oturtursun (Saray sekmesi). | —(yok) | —(yok) | Evet |
| 590 | arayuz/anlati.js:356 | Vade dolmadan o kardeşin üstüne sefere çıkar, ilini kuşatır ya da hücum edersin. | —(yok) | —(yok) | Evet |
| 591 | arayuz/anlati.js:357 | Vade boyunca toprağına sefer etmez, akın salmaz, ilini kuşatmazsın. | —(yok) | —(yok) | Kısmen: ‘salma’ = olağanüstü vergi; yalnız bir düğmede parantezle açıklanıyor |
| 592 | arayuz/anlati.js:366 | Kâtip sözünü deftere geçiriyor | —(yok) | —(yok) | Kısmen: kâtibin ne yaptığı (yapay zekâ yorumu) ilk bakışta belli değil |
| 593 | arayuz/anlati.js:367 | {…}: söz | —(yok) | —(yok) | Evet |
| 594 | arayuz/anlati.js:371 | Vade {…} mevsim. {…} | —(yok) | —(yok) | Evet |
| 595 | arayuz/anlati.js:371 | Söz verildiği an hatırı {…} artar; bir divan eylemi harcar. | —(yok) | —(yok) | Kısmen: ‘hatır’ = iyilik puanı; sayısı hiçbir yerde görünmüyor |
| 596 | arayuz/anlati.js:371 | Tutmazsan ihanet sayılır: hatırı ve bağlılığı düşer, hafızasına yazılır, haber öbür kapılara da yayılır. | —(yok) | —(yok) | Kısmen: ‘hatır’ = iyilik puanı; sayısı hiçbir yerde görünmüyor |
| 597 | arayuz/anlati.js:374 | Vazgeç | —(yok) | —(yok) | Evet |
| 598 | arayuz/anlati.js:375 | Bu sözü ver | —(yok) | —(yok) | Evet |
| 599 | arayuz/anlati.js:387 | Söz ver | —(yok) | —(yok) | Evet |
| 600 | arayuz/anlati.js:389 | Verdiğin söz duruyor: {…} · | —(yok) | —(yok) | Evet |
| 601 | arayuz/anlati.js:389,448 | {…} mevsim kaldı | —(yok) | —(yok) | Evet |
| 602 | arayuz/anlati.js:393 | Ona şu an verebileceğin bir söz yok. | —(yok) | —(yok) | Evet |
| 603 | arayuz/anlati.js:396 | Kendi sözlerinle yaz: “Bursa'yı alınca sana on kese akçe gönderirim.” | —(yok) | —(yok) | Kısmen: ‘kese’ ile ‘akçe’ aynı birim için karışık kullanılıyor |
| 604 | arayuz/anlati.js:396 | {…} için söz | —(yok) | —(yok) | Evet |
| 605 | arayuz/anlati.js:399 | Kâtibe yazdır | —(yok) | —(yok) | Kısmen: kâtibin ne yaptığı (yapay zekâ yorumu) ilk bakışta belli değil |
| 606 | arayuz/anlati.js:410 | Kâtip okuyor… | —(yok) | —(yok) | Kısmen: kâtibin ne yaptığı (yapay zekâ yorumu) ilk bakışta belli değil |
| 607 | arayuz/anlati.js:418 | Kâtip bu yazıda verebileceğin bir söz bulamadı. Daha açık yaz ya da aşağıdaki hazır sözlerden birini seç. | —(yok) | —(yok) | Kısmen: kâtibin ne yaptığı (yapay zekâ yorumu) ilk bakışta belli değil |
| 608 | arayuz/anlati.js:422 | Yazdığın her şey yalnız söz olarak okunur: kâtip içinden akçe, makam, sefer ya da aman vaadini çıkarır; sen onaylamadan hiçbir şey olmaz. | —(yok) | —(yok) | Kısmen: ‘aman’ = dokunmama güvencesi; yarı açıklı |
| 609 | arayuz/anlati.js:428 | Hazır sözler ({…}) | —(yok) | —(yok) | Evet |
| 610 | arayuz/anlati.js:429 | hatır +{…} | —(yok) | —(yok) | Hayır: ‘hatır’ puanının neye yaradığı düğmede açıklanmıyor |
| 611 | arayuz/anlati.js:429 | {…} mevsim | —(yok) | —(yok) | Evet |
| 612 | arayuz/anlati.js:437 | Hazinede bu kadar akçe yok. | —(yok) | —(yok) | Evet |
| 613 | arayuz/anlati.js:437 | Sözü tut: {…} kese gönder | —(yok) | —(yok) | Kısmen: ‘kese’ ile ‘akçe’ aynı birim için karışık kullanılıyor |
| 614 | arayuz/anlati.js:444 | tutulmadı | —(yok) | —(yok) | Evet |
| 615 | arayuz/anlati.js:444 | düştü | —(yok) | —(yok) | Evet |
| 616 | arayuz/anlati.js:444 | tutuldu | —(yok) | —(yok) | Evet |
| 617 | arayuz/anlati.js:446 | Sözünün ağırlığı | —(yok) | —(yok) | Evet |
| 618 | arayuz/anlati.js:446 | · tutulan {…} · tutulmayan {…} | —(yok) | —(yok) | Evet |
| 619 | arayuz/anlati.js:449 | Açık sözün yok. Bir kişinin penceresinden, kendi yazınla ya da hazır listeden söz verebilirsin. | —(yok) | —(yok) | Evet |
| 620 | arayuz/anlati.js:450 | Kapanan sözler ({…}) | —(yok) | —(yok) | Evet |
| 621 | arayuz/anlati.js:451 | Aynı anda en çok {…} söz verilir. Tutulmayan söz ihanet sayılır ve sözünün ağırlığını düşürür. | —(yok) | —(yok) | Evet |
| | **motor/ahit.js** | | | | |
| 622 | motor/ahit.js:12 | Saldırmazlık ahdi | —(yok) | —(yok) | Kısmen: ‘ahit’ = antlaşma; tanımı yok |
| 623 | motor/ahit.js:12 | İttifak ahdi | —(yok) | —(yok) | Kısmen: ‘ahit’ = antlaşma; tanımı yok |
| 624 | motor/ahit.js:47 | ahit bağlandı | —(yok) | —(yok) | Kısmen: ‘ahit’ = antlaşma; tanımı yok |
| 625 | motor/ahit.js:55 | {…} ile {…} arasında {…} bağlandı (iki yıl). | —(yok) | —(yok) | Evet |
| 626 | motor/ahit.js:65 | {…} ile {…} arasındaki ahdin süresi doldu. | —(yok) | —(yok) | Kısmen: ‘ahit’ = antlaşma; tanımı yok |
| | **motor/anlati.js** | | | | |
| 627 | motor/anlati.js:107,169 | {…}: öldü | —(yok) | —(yok) | Evet |
| 628 | motor/anlati.js:108 | {…}: {…} elinde tutsak | —(yok) | —(yok) | Evet |
| 629 | motor/anlati.js:109 | sürgün | —(yok) | —(yok) | Evet |
| 630 | motor/anlati.js:110,172 | {…}: {…} il, {…} bölük asker | —(yok) | —(yok) | Evet |
| 631 | motor/anlati.js:117 | Huzura çağrıldı; sana bağlılığını söylüyor. | —(yok) | —(yok) | Evet |
| 632 | motor/anlati.js:118 | Senin safına geçti. | —(yok) | —(yok) | Kısmen: ‘saf tutmak’ = taraf olmak; deyim |
| 633 | motor/anlati.js:119 | Safını bırakıp gitti. | —(yok) | —(yok) | Kısmen: ‘saf tutmak’ = taraf olmak; deyim |
| 634 | motor/anlati.js:120 | Ona bir söz verdin; sözü kabul etti. | —(yok) | —(yok) | Evet |
| 635 | motor/anlati.js:121 | Ona verdiğin sözü tuttun. | —(yok) | —(yok) | Evet |
| 636 | motor/anlati.js:122 | Ona verdiğin sözü tutmadın. | —(yok) | —(yok) | Evet |
| 637 | motor/anlati.js:135,379 | bağlıyor | —(yok) | —(yok) | Evet |
| 638 | motor/anlati.js:135,379 | soğutuyor | —(yok) | —(yok) | Evet |
| 639 | motor/anlati.js:149 | çok bağlı | —(yok) | —(yok) | Evet |
| 640 | motor/anlati.js:149 | bağlı | —(yok) | —(yok) | Evet |
| 641 | motor/anlati.js:149 | kararsız | —(yok) | —(yok) | Evet |
| 642 | motor/anlati.js:149 | soğuk | —(yok) | —(yok) | Evet |
| 643 | motor/anlati.js:149 | düşman | —(yok) | —(yok) | Evet |
| 644 | motor/anlati.js:150 | kimsenin safında değil | —(yok) | —(yok) | Kısmen: ‘saf tutmak’ = taraf olmak; deyim |
| 645 | motor/anlati.js:170 | {…}: tutsak | —(yok) | —(yok) | Evet |
| 646 | motor/anlati.js:171 | {…}: topraksız, sürgünde | —(yok) | —(yok) | Evet |
| 647 | motor/anlati.js:182 | Taht tek başına onun oldu. | —(yok) | —(yok) | Evet |
| 648 | motor/anlati.js:182 | Taht kavgasında can verdi. | —(yok) | —(yok) | Evet |
| 649 | motor/anlati.js:182 | 1413 yazı geldi; hayatta kaldı ama taht hâlâ paylaşılıyor. | —(yok) | —(yok) | Evet |
| 650 | motor/anlati.js:194 | Oyun sürüyor. | —(yok) | —(yok) | Evet |
| 651 | motor/anlati.js:208 | Tarihte 1413 yazında hayatta kalan tek kardeş {…} oldu. | —(yok) | —(yok) | Evet |
| 652 | motor/anlati.js:212,507,616 | tarihî | —(yok) | —(yok) | Evet |
| 653 | motor/anlati.js:363 | Kapın benim kapımdır {muhatap}; kılıcım da malım da emrindedir. Beni sana bağlayan: {neden}. | —(yok) | —(yok) | Evet |
| 654 | motor/anlati.js:363 | Devletin baki olsun {muhatap}. Bu yoldan dönmem. Sebebini sorarsan: {neden}. | —(yok) | —(yok) | Evet |
| 655 | motor/anlati.js:364 | Ne yalan söyleyeyim {muhatap}, terazi daha oynuyor. Aklımda duran: {neden}. Gerisini zaman gösterir. | —(yok) | —(yok) | Evet |
| 656 | motor/anlati.js:364 | Seni dinlerim {muhatap}; sözünle işin bir olsun. Şimdilik hesabıma yazılı olan: {neden}. | —(yok) | —(yok) | Evet |
| 657 | motor/anlati.js:365 | Bana dost görünme {muhatap}; kapına gelmem. Aramıza giren: {neden}. | —(yok) | —(yok) | Evet |
| 658 | motor/anlati.js:365 | Sözünü işittim {muhatap}, kulağımda kaldı. Unutmadığım şey: {neden}. | —(yok) | —(yok) | Evet |
| 659 | motor/anlati.js:367 | Bundan böyle sancağının altındayım {muhatap}. Beni getiren: {neden}. | —(yok) | —(yok) | Evet |
| 660 | motor/anlati.js:367 | Geldim {muhatap}; kapını açtın, ben de içeri girdim. Sebebi: {neden}. | —(yok) | —(yok) | Evet |
| 661 | motor/anlati.js:368 | Darılma {muhatap}; herkes kendi ocağını düşünür. Beni götüren: {neden}. | —(yok) | —(yok) | Evet |
| 662 | motor/anlati.js:368 | Yolumuz burada ayrılıyor {muhatap}. Sabrımı tüketen: {neden}. | —(yok) | —(yok) | Evet |
| 663 | motor/anlati.js:369 | Sözünü işittim {muhatap}, bir kenara yazdım. Tutarsan dostun olurum; tutmazsan bunu da yazarım. | —(yok) | —(yok) | Evet |
| 664 | motor/anlati.js:369 | Söz borçtur {muhatap}. Vadesinde beklerim. | —(yok) | —(yok) | Evet |
| 665 | motor/anlati.js:370 | Sözünün eri imişsin {muhatap}. Bunu unutmam. | —(yok) | —(yok) | Evet |
| 666 | motor/anlati.js:370 | Dediğini yaptın {muhatap}; benim de boynumun borcu oldu. | —(yok) | —(yok) | Evet |
| 667 | motor/anlati.js:371 | Söz verdin, tutmadın {muhatap}. Bundan sonra senin ağzından çıkan bana rüzgârdır. | —(yok) | —(yok) | Evet |
| 668 | motor/anlati.js:371 | Beni oyaladın {muhatap}. Bunun hesabı bir gün sorulur. | —(yok) | —(yok) | Evet |
| 669 | motor/anlati.js:387 | Sene {yil}: Rivayet ederler ki | —(yok) | —(yok) | Kısmen: bilerek eski üslup (vakayiname); anlam bağlamdan çıkar |
| 670 | motor/anlati.js:387 | Sene {yil}: Ol yıl | —(yok) | —(yok) | Kısmen: bilerek eski üslup (vakayiname); anlam bağlamdan çıkar |
| 671 | motor/anlati.js:387 | Sene {yil}: Bu fakir işittiğini yazar; | —(yok) | —(yok) | Kısmen: bilerek eski üslup (vakayiname); anlam bağlamdan çıkar |
| 672 | motor/anlati.js:387 | Sene {yil}: Râviler şöyle nakleder: | —(yok) | —(yok) | Kısmen: bilerek eski üslup (vakayiname); anlam bağlamdan çıkar |
| 673 | motor/anlati.js:387 | Sene {yil}: Hikâyet olunur ki | —(yok) | —(yok) | Kısmen: bilerek eski üslup (vakayiname); anlam bağlamdan çıkar |
| 674 | motor/anlati.js:388 | Andan sonra | —(yok) | —(yok) | Kısmen: bilerek eski üslup (vakayiname); anlam bağlamdan çıkar |
| 675 | motor/anlati.js:388 | Ol vakit | —(yok) | —(yok) | Kısmen: bilerek eski üslup (vakayiname); anlam bağlamdan çıkar |
| 676 | motor/anlati.js:388 | Bu arada | —(yok) | —(yok) | Evet |
| 677 | motor/anlati.js:388 | Çok geçmeden | —(yok) | —(yok) | Evet |
| 678 | motor/anlati.js:388 | Derken | —(yok) | —(yok) | Evet |
| 679 | motor/anlati.js:388 | Ol esnada | —(yok) | —(yok) | Kısmen: bilerek eski üslup (vakayiname); anlam bağlamdan çıkar |
| 680 | motor/anlati.js:388 | Beri yanda | —(yok) | —(yok) | Kısmen: bilerek eski üslup (vakayiname); anlam bağlamdan çıkar |
| 681 | motor/anlati.js:388 | Gel gelelim | —(yok) | —(yok) | Evet |
| 682 | motor/anlati.js:389 | Yıl böyle geçti; Hak Teâlâ bilir ne olacağını. | —(yok) | —(yok) | Evet |
| 683 | motor/anlati.js:389 | Bu yılın hali budur; gerisi gelecek yılın sayfasına kaldı. | —(yok) | —(yok) | Evet |
| 684 | motor/anlati.js:389 | Yaz geçti, hesap görülmedi; kılıçlar kında bekler. | —(yok) | —(yok) | Evet |
| 685 | motor/anlati.js:389 | Bu bâbın sözü burada tamam oldu; ötesini gelecek bâb söyler. | —(yok) | —(yok) | Kısmen: bilerek eski üslup (vakayiname); anlam bağlamdan çıkar |
| 686 | motor/anlati.js:392 | Kardeş kanı düştü yere, taht ağlar; bir ocak söndü, bin gönül yas bağlar. | —(yok) | —(yok) | Evet |
| 687 | motor/anlati.js:392 | El kardeşe kalkınca gök kararır; kazanan da ömrünce yüz sarartır. | —(yok) | —(yok) | Evet |
| 688 | motor/anlati.js:393 | Kılıç kından çıkınca söz susar; kale düşer, il gider, gönül küser. | —(yok) | —(yok) | Evet |
| 689 | motor/anlati.js:393 | At kişner, davul vurur, toz kalkar; kimin bahtı açıksa o gün parlar. | —(yok) | —(yok) | Evet |
| 690 | motor/anlati.js:394 | Ahit kâğıtta durur, niyet yürekte; bugün el sıkanın yarın kılıcı bilekte. | —(yok) | —(yok) | Kısmen: ‘ahit’ = antlaşma; tanımı yok |
| 691 | motor/anlati.js:394 | Söz bir köprüdür, geçen de var yıkan da; dost belli olur dar günde, sıkıntıda. | —(yok) | —(yok) | Evet |
| 692 | motor/anlati.js:395 | Kış geldi, kılıçlar kında bekledi; sabreden sabrıyla devlet ekledi. | —(yok) | —(yok) | Evet |
| 693 | motor/anlati.js:395 | Dünya bir handır, konan göçer; taht kalır, üstünde oturan geçer. | —(yok) | —(yok) | Evet |
| 694 | motor/anlati.js:466 | Sene {…}: Bu yıl kayda değer bir iş olmadı; herkes kendi köşesinde hazırlık gördü. | —(yok) | —(yok) | Evet |
| 695 | motor/anlati.js:472 | Sual: Ol yıl en çok il kimin elindeydi? Cevap: {…}; {…} il. | —(yok) | —(yok) | Kısmen: bilerek eski üslup (vakayiname); anlam bağlamdan çıkar |
| 696 | motor/anlati.js:475 | Yaz sonunda hal şuydu: {…}. | —(yok) | —(yok) | Evet |
| 697 | motor/anlati.js:475 | Nazm: {…} | —(yok) | —(yok) | Kısmen: bilerek eski üslup (vakayiname); anlam bağlamdan çıkar |
| 698 | motor/anlati.js:485 | Bu bâb fetretin {…}. yılını beyan eder ({…}) | —(yok) | —(yok) | Kısmen: bilerek eski üslup (vakayiname); anlam bağlamdan çıkar |
| 699 | motor/anlati.js:488 | Hasılı kelam {ad} kardeşleri arasında tek kaldı; taht da hutbe de onun adına oldu. Bu fakir der ki: devlet, sabredenin ve gönül alanın üstünde durur. {sayilar} Gerisini Hak bilir. | —(yok) | —(yok) | Kısmen: hutbe/sikke/tâbi dönem terimi; açıklanmıyor |
| 700 | motor/anlati.js:488 | Böylece fetret {ad} eliyle kapandı. Kimine göre kılıçla, kimine göre gönülle aldı; doğrusunu Allah bilir. {sayilar} | —(yok) | —(yok) | Evet |
| 701 | motor/anlati.js:489 | {ad} için yolun sonu böyle geldi: {sonOlay} Bu fakir der ki: taht kavgasında düşenin ardından çok söz söylenir, azı doğrudur. {sayilar} | —(yok) | —(yok) | Kısmen: bilerek eski üslup (vakayiname); anlam bağlamdan çıkar |
| 702 | motor/anlati.js:489 | Hasılı {ad} muradına eremedi. {sonOlay} Dünya kimseye kalmaz; Osmanoğlu'nun işi kardeşlerine kaldı. {sayilar} | —(yok) | —(yok) | Kısmen: bilerek eski üslup (vakayiname); anlam bağlamdan çıkar |
| 703 | motor/anlati.js:490 | On bir yıl geçti; {ad} hayattadır ama taht hâlâ paylaşılır. Bu fakir der ki: iki kılıç bir kına girmez; bu işin sonu daha yazılmadı. {sayilar} | —(yok) | —(yok) | Kısmen: bilerek eski üslup (vakayiname); anlam bağlamdan çıkar |
| 704 | motor/anlati.js:490 | {bitis} geldi; {ad} ayakta kaldı, lakin memleket bir baş altında toplanmadı. Fetret sürer; gerisini gelecek yıllar yazar. {sayilar} | —(yok) | —(yok) | Evet |
| 705 | motor/anlati.js:496 | ; {…} eliyle {…} kardeş kanı döküldü | —(yok) | —(yok) | Evet |
| 706 | motor/anlati.js:496 | Bu defterde {…} meydan muharebesi, {…} kuşatma ve saf değiştiren {…} bey yazılıdır{…}. | —(yok) | —(yok) | Kısmen: ‘saf tutmak’ = taraf olmak; deyim |
| 707 | motor/anlati.js:501 | Hatime: Tahtın sahibi | —(yok) | —(yok) | Kısmen: bilerek eski üslup (vakayiname); anlam bağlamdan çıkar |
| 708 | motor/anlati.js:501 | Hatime: Yolun sonu | —(yok) | —(yok) | Kısmen: bilerek eski üslup (vakayiname); anlam bağlamdan çıkar |
| 709 | motor/anlati.js:501 | Hatime: Fetret sürer | —(yok) | —(yok) | Kısmen: bilerek eski üslup (vakayiname); anlam bağlamdan çıkar |
| 710 | motor/anlati.js:506 | {…} itibarıyla bu oyun tarihin bildiğimiz akışından ayrılmadı: kardeşler, iller ve büyük olaylar kaynakların yazdığı yerde duruyor. {…} | —(yok) | —(yok) | Evet |
| 711 | motor/anlati.js:507 | Tarihte öyle olmamıştı. | —(yok) | —(yok) | Evet |
| 712 | motor/anlati.js:507 | Bu oyun tarihin yazdığından başka bir yola girdi; tarihte öyle olmamıştı. | —(yok) | —(yok) | Evet |
| 713 | motor/anlati.js:508 | Bunlardan başka {…} fark daha defterde yazılıdır. | —(yok) | —(yok) | Evet |
| 714 | motor/anlati.js:606 | Vakayiname-i {…} | —(yok) | —(yok) | Kısmen: ‘vakayiname’ = kronik; tanımı yok |
| 715 | motor/anlati.js:615 | Tarihte öyle olmamıştı | —(yok) | —(yok) | Evet |
| 716 | motor/anlati.js:616 | Kip: {…} · Tohum: {…} | —(yok) | —(yok) | Hayır: ‘tohum’ (seed) sıradan oyuncuya anlamsız; teknik terim |
| | **motor/durum.js** | | | | |
| 717 | motor/durum.js:15 | Bilinmeyen şehzade: {…} | —(yok) | —(yok) | Kısmen: teknik hata iletisi; oyuncuya çözüm söylemiyor |
| 718 | motor/durum.js:16 | Bilinmeyen mod: {…} | —(yok) | —(yok) | Kısmen: teknik hata iletisi; oyuncuya çözüm söylemiyor |
| 719 | motor/durum.js:17 | Bilinmeyen zorluk: {…} | —(yok) | —(yok) | Kısmen: teknik hata iletisi; oyuncuya çözüm söylemiyor |
| 720 | motor/durum.js:124 | Ankara bozgununun ardından {…} taht davasına girişti. | —(yok) | —(yok) | Evet |
| 721 | motor/durum.js:248 | Bilinmeyen meşruiyet: {…} | —(yok) | —(yok) | Kısmen: teknik hata iletisi; oyuncuya çözüm söylemiyor |
| | **motor/ekonomi.js** | | | | |
| 722 | motor/ekonomi.js:79 | Ev sahibi | —(yok) | —(yok) | Evet |
| 723 | motor/ekonomi.js:79 | {…} sarayının harçlığı | —(yok) | —(yok) | Evet |
| 724 | motor/ekonomi.js:81,108 | Zayıfı ayakta tutan dostların yardımı | —(yok) | —(yok) | Evet |
| 725 | motor/ekonomi.js:85 | İllerin vergisi (bey payı, yıkım ve kuşatma düşülmüş) | —(yok) | —(yok) | Evet |
| 726 | motor/ekonomi.js:91 | Geniş ülkede tahsilat kaybı | —(yok) | —(yok) | Evet |
| 727 | motor/ekonomi.js:92 | Halkın hoşnutluğu | —(yok) | —(yok) | Evet |
| 728 | motor/ekonomi.js:94 | Vezirin idaresi | —(yok) | —(yok) | Evet |
| 729 | motor/ekonomi.js:95,130 | Siyasetler | —(yok) | —(yok) | Evet |
| 730 | motor/ekonomi.js:96 | Dirayetli vezir yok; işler savsaklanıyor | —(yok) | —(yok) | Evet |
| 731 | motor/ekonomi.js:98 | Zorluk ayarı | —(yok) | —(yok) | Evet |
| 732 | motor/ekonomi.js:106 | Ticaret (tüccarlar, ahitli denizci cumhuriyetler) | —(yok) | —(yok) | Kısmen: ‘ahit’ = antlaşma; tanımı yok |
| 733 | motor/ekonomi.js:119 | Ordunun ulufesi ve iaşesi | —(yok) | —(yok) | Kısmen: ‘ulufe’ = asker maaşı; tanımı yok |
| 734 | motor/ekonomi.js:122 | Ücretli askerin ulufesi | —(yok) | —(yok) | Kısmen: ‘ulufe’ = asker maaşı; tanımı yok |
| 735 | motor/ekonomi.js:129 | Geniş ülkenin garnizon yükü | —(yok) | —(yok) | Kısmen: askerî terim; anlaşılır ama açıklanmıyor |
| 736 | motor/ekonomi.js:153 | Ulufe ödenemedi | —(yok) | —(yok) | Kısmen: ‘ulufe’ = asker maaşı; tanımı yok |
| 737 | motor/ekonomi.js:158 | {…} ulufeyi ödeyemedi; {…} ücretli bölük sancağı bırakıp dağıldı. | —(yok) | —(yok) | Kısmen: ‘ulufe’ = asker maaşı; tanımı yok |
| 738 | motor/ekonomi.js:158 | {…} ulufeyi ödeyemedi; {…} bölük dağıldı. | —(yok) | —(yok) | Kısmen: ‘ulufe’ = asker maaşı; tanımı yok |
| 739 | motor/ekonomi.js:166 | {…} ordusundaki {…} ücretli bölüğün sözleşmesi doldu; dağıldılar. | —(yok) | —(yok) | Evet |
| | **motor/eylemler.js** | | | | |
| 740 | motor/eylemler.js:41 | Orduyu yürüt | —(yok) | —(yok) | Evet |
| 741 | motor/eylemler.js:41 | Sefere çık | —(yok) | —(yok) | Evet |
| 742 | motor/eylemler.js:41 | Kaleye hücum et | —(yok) | —(yok) | Evet |
| 743 | motor/eylemler.js:41 | Akın düzenle | —(yok) | —(yok) | Evet |
| 744 | motor/eylemler.js:42 | Asker yaz | —(yok) | —(yok) | Evet |
| 745 | motor/eylemler.js:42 | Ücretli asker tut | —(yok) | —(yok) | Evet |
| 746 | motor/eylemler.js:42 | Taraftar topla | —(yok) | —(yok) | Evet |
| 747 | motor/eylemler.js:42 | İhsanda bulun | —(yok) | —(yok) | Evet |
| 748 | motor/eylemler.js:42 | Elçi gönder | —(yok) | —(yok) | Evet |
| 749 | motor/eylemler.js:42 | Kardeşe ahit öner | —(yok) | —(yok) | Kısmen: ‘ahit’ = antlaşma; tanımı yok |
| 750 | motor/eylemler.js:43 | İmar et | —(yok) | —(yok) | Evet |
| 751 | motor/eylemler.js:43 | Divan kur, adalet dağıt | —(yok) | —(yok) | Kısmen: ‘divan’ hem sekme, hem eylem türü, hem ‘divan kur’ eylemi; üç anlam |
| 752 | motor/eylemler.js:43 | Hükümdarlık ilan et | —(yok) | —(yok) | Evet |
| 753 | motor/eylemler.js:43 | Tertip kur | —(yok) | —(yok) | Kısmen: ‘tertip’ = gizli plan/komplo; tanımı yok |
| 754 | motor/eylemler.js:43 | Tertibi uygula | —(yok) | —(yok) | Kısmen: ‘tertip’ = gizli plan/komplo; tanımı yok |
| 755 | motor/eylemler.js:44 | Tedbir al | —(yok) | —(yok) | Kısmen: ‘tedbir’ = karşı-casusluk düzeyi; yalnız Tertip sekmesinde açıklanıyor |
| 756 | motor/eylemler.js:44 | Sığınan kardeşin iadesini iste | —(yok) | —(yok) | Evet |
| 757 | motor/eylemler.js:44 | Tutsak kardeşi idam ettir | —(yok) | —(yok) | Evet |
| 758 | motor/eylemler.js:44 | Tutsak kardeşi salıver | —(yok) | —(yok) | Evet |
| 759 | motor/eylemler.js:45 | Başka saraya sığın | —(yok) | —(yok) | Evet |
| 760 | motor/eylemler.js:45 | Kaçmayı dene | —(yok) | —(yok) | Evet |
| 761 | motor/eylemler.js:45 | Makama ata | —(yok) | —(yok) | Evet |
| 762 | motor/eylemler.js:45 | Siyaset değiştir | —(yok) | —(yok) | Evet |
| 763 | motor/eylemler.js:45 | Tertipten vazgeç | —(yok) | —(yok) | Kısmen: ‘tertip’ = gizli plan/komplo; tanımı yok |
| 764 | motor/eylemler.js:46 | Ordunun duruşunu değiştir | —(yok) | —(yok) | Kısmen: üç duruşun farkı yalnız title ipucunda (dokunmatikte görünmez) |
| 765 | motor/eylemler.js:46 | Bekle | —(yok) | —(yok) | Evet |
| 766 | motor/eylemler.js:252 | Orduyu {…} iline yürüt | —(yok) | —(yok) | Evet |
| 767 | motor/eylemler.js:255 | {…}: kuşatmayı yar | —(yok) | —(yok) | Evet |
| 768 | motor/eylemler.js:256 | {…} üzerine sefere çık | —(yok) | —(yok) | Evet |
| 769 | motor/eylemler.js:259 | Kale | —(yok) | —(yok) | Evet |
| 770 | motor/eylemler.js:259 | {…} surlarına hücum et | —(yok) | —(yok) | Evet |
| 771 | motor/eylemler.js:261 | {…} topraklarına akın düzenle | —(yok) | —(yok) | Evet |
| 772 | motor/eylemler.js:263 | Ağır salma sal (halk ve ulema küser, illerde huzursuzluk artar) | —(yok) | —(yok) | Kısmen: ‘salma’ = olağanüstü vergi; yalnız bir düğmede parantezle açıklanıyor |
| 773 | motor/eylemler.js:263 | Salma sal (olağanüstü vergi; halk hoşnutsuz olur) | —(yok) | —(yok) | Kısmen: ‘salma’ = olağanüstü vergi; yalnız bir düğmede parantezle açıklanıyor |
| 774 | motor/eylemler.js:265 | Ücretli asker tut (+{…} bölük; bir yıllığına, ulufesi ağır) | —(yok) | —(yok) | Kısmen: ‘ulufe’ = asker maaşı; tanımı yok |
| 775 | motor/eylemler.js:267 | {…} için ihsanda bulun | —(yok) | —(yok) | Kısmen: ‘ihsan’ = hediye/bağış; tanımı yok |
| 776 | motor/eylemler.js:269 | hediyeli elçi gönder | —(yok) | —(yok) | Evet |
| 777 | motor/eylemler.js:269 | ahit bağla | —(yok) | —(yok) | Kısmen: ‘ahit’ = antlaşma; tanımı yok |
| 778 | motor/eylemler.js:269 | evlilik bağı kur | —(yok) | —(yok) | Evet |
| 779 | motor/eylemler.js:271 | {…} {…} öner | —(yok) | —(yok) | Evet |
| 780 | motor/eylemler.js:273 | cami ve medrese vakfı kur | —(yok) | —(yok) | Evet |
| 781 | motor/eylemler.js:273 | han ve bedesten yaptır | —(yok) | —(yok) | Kısmen: eski yapı terimi; açıklanmıyor |
| 782 | motor/eylemler.js:273 | surları tahkim et | —(yok) | —(yok) | Kısmen: eski yapı terimi; açıklanmıyor |
| 783 | motor/eylemler.js:275 | Hükümdarlık ilan et (sikkede Timur'u metbu an) | —(yok) | —(yok) | Hayır: ‘metbu’ = bağlı olunan hükümdar; açıklanmıyor |
| 784 | motor/eylemler.js:275 | Hutbe ve sikke ile hükümdarlık ilan et | —(yok) | —(yok) | Kısmen: hutbe/sikke/tâbi dönem terimi; açıklanmıyor |
| 785 | motor/eylemler.js:277 | Tertip kur: {…} | —(yok) | —(yok) | Kısmen: ‘tertip’ = gizli plan/komplo; tanımı yok |
| 786 | motor/eylemler.js:280 | Tertibi uygula: {…} | —(yok) | —(yok) | Kısmen: ‘tertip’ = gizli plan/komplo; tanımı yok |
| 787 | motor/eylemler.js:284 | Tertipten vazgeç: {…} | —(yok) | —(yok) | Kısmen: ‘tertip’ = gizli plan/komplo; tanımı yok |
| 788 | motor/eylemler.js:287 | Tedbir al (muhafızları artır, sarayı tara) | —(yok) | —(yok) | Kısmen: ‘tedbir’ = karşı-casusluk düzeyi; yalnız Tertip sekmesinde açıklanıyor |
| 789 | motor/eylemler.js:289 | {…} iadesini iste | —(yok) | —(yok) | Evet |
| 790 | motor/eylemler.js:291 | Tutsak {…} idam ettir | —(yok) | —(yok) | Evet |
| 791 | motor/eylemler.js:293 | Tutsak {…} salıver | —(yok) | —(yok) | Evet |
| 792 | motor/eylemler.js:295 | {…} sarayına geç | —(yok) | —(yok) | Evet |
| 793 | motor/eylemler.js:297 | {…}: {…} ata | —(yok) | —(yok) | Evet |
| 794 | motor/eylemler.js:297 | {…} makamını boşalt | —(yok) | —(yok) | Evet |
| 795 | motor/eylemler.js:299 | yürürlüğe koy | —(yok) | —(yok) | Evet |
| 796 | motor/eylemler.js:299 | kaldır | —(yok) | —(yok) | Evet |
| 797 | motor/eylemler.js:301 | Ordu duruşu: {…} | —(yok) | —(yok) | Kısmen: üç duruşun farkı yalnız title ipucunda (dokunmatikte görünmez) |
| 798 | motor/eylemler.js:310 | Bu eylem şu an yapılamaz. | —(yok) | —(yok) | Evet |
| 799 | motor/eylemler.js:334 | Akın | —(yok) | —(yok) | Evet |
| 800 | motor/eylemler.js:335 | Akın ganimeti | —(yok) | —(yok) | Evet |
| 801 | motor/eylemler.js:346 | Ahitli komşuya akın | —(yok) | —(yok) | Kısmen: ‘ahit’ = antlaşma; tanımı yok |
| 802 | motor/eylemler.js:353 | {…} akıncıları {…} topraklarını vurdu; {…} kese ganimet geldi. | —(yok) | —(yok) | Kısmen: ‘kese’ ile ‘akçe’ aynı birim için karışık kullanılıyor |
| 803 | motor/eylemler.js:353 | Ahit bozuldu. | —(yok) | —(yok) | Kısmen: ‘ahit’ = antlaşma; tanımı yok |
| 804 | motor/eylemler.js:353 | Dönüşte pusuya düşen bölükler kırıldı. | —(yok) | —(yok) | Evet |
| 805 | motor/eylemler.js:363,365 | Ağır salma | —(yok) | —(yok) | Kısmen: ‘salma’ = olağanüstü vergi; yalnız bir düğmede parantezle açıklanıyor |
| 806 | motor/eylemler.js:368 | ağır bir | —(yok) | —(yok) | Evet |
| 807 | motor/eylemler.js:368 | {…} {…}salma saldı; hazineye {…} kese akçe girdi. | —(yok) | —(yok) | Kısmen: ‘salma’ = olağanüstü vergi; yalnız bir düğmede parantezle açıklanıyor |
| 808 | motor/eylemler.js:376 | Asker yazımı | —(yok) | —(yok) | Evet |
| 809 | motor/eylemler.js:377 | {…} {…} bölük asker yazdı. | —(yok) | —(yok) | Evet |
| 810 | motor/eylemler.js:388 | Ücretli asker | —(yok) | —(yok) | Evet |
| 811 | motor/eylemler.js:389 | {…} akçeyle {…} bölük ücretli asker tuttu. | —(yok) | —(yok) | Evet |
| 812 | motor/eylemler.js:396 | gözetim altında, gizlice | —(yok) | —(yok) | Evet |
| 813 | motor/eylemler.js:396 | sürgünde | —(yok) | —(yok) | Evet |
| 814 | motor/eylemler.js:396 | {…} {…} {…} bölük taraftar topladı. | —(yok) | —(yok) | Evet |
| 815 | motor/eylemler.js:402 | Tımar ve ihsan yükü | —(yok) | —(yok) | Kısmen: ‘ihsan’ = hediye/bağış; tanımı yok |
| 816 | motor/eylemler.js:403 | {…}, {…} için hil'at ve ihsan çıkardı. | —(yok) | —(yok) | Kısmen: ‘ihsan’ = hediye/bağış; tanımı yok |
| 817 | motor/eylemler.js:413 | Kâfire hediye | —(yok) | —(yok) | Kısmen: dönem dili; ipucu yok |
| 818 | motor/eylemler.js:414 | {…}, {…} katına hediyeli elçi gönderdi. | —(yok) | —(yok) | Evet |
| 819 | motor/eylemler.js:418 | Kâfirle ahit | —(yok) | —(yok) | Kısmen: ‘ahit’ = antlaşma; tanımı yok |
| 820 | motor/eylemler.js:419 | {…} ile {…} arasında ahit bağlandı. | —(yok) | —(yok) | Kısmen: ‘ahit’ = antlaşma; tanımı yok |
| 821 | motor/eylemler.js:424 | Evlilik bağı | —(yok) | —(yok) | Evet |
| 822 | motor/eylemler.js:425 | Kâfirle evlilik bağı | —(yok) | —(yok) | Kısmen: dönem dili; ipucu yok |
| 823 | motor/eylemler.js:426 | {…}, {…} hanesiyle evlilik bağı kurdu. | —(yok) | —(yok) | Evet |
| 824 | motor/eylemler.js:440 | {…}, {…} {…} teklifini geri çevirdi. | —(yok) | —(yok) | Evet |
| 825 | motor/eylemler.js:450,451 | Vakıf | —(yok) | —(yok) | Evet |
| 826 | motor/eylemler.js:452 | Para gazaya değil taşa gitti | —(yok) | —(yok) | Evet |
| 827 | motor/eylemler.js:454 | {…}, {…} ilinde cami, medrese ve imaret için vakıf kurdu. | —(yok) | —(yok) | Kısmen: eski yapı terimi; açıklanmıyor |
| 828 | motor/eylemler.js:458 | Han ve bedesten | —(yok) | —(yok) | Kısmen: eski yapı terimi; açıklanmıyor |
| 829 | motor/eylemler.js:460 | {…}, {…} ilinde han ve bedesten yaptırdı. | —(yok) | —(yok) | Kısmen: eski yapı terimi; açıklanmıyor |
| 830 | motor/eylemler.js:464 | {…}, {…} surlarını onarttı. | —(yok) | —(yok) | Evet |
| 831 | motor/eylemler.js:470,471 | Divanda adalet | —(yok) | —(yok) | Kısmen: ‘divan’ hem sekme, hem eylem türü, hem ‘divan kur’ eylemi; üç anlam |
| 832 | motor/eylemler.js:481 | {…} divan kurup şikâyetleri dinledi. | —(yok) | —(yok) | Kısmen: ‘divan’ hem sekme, hem eylem türü, hem ‘divan kur’ eylemi; üç anlam |
| 833 | motor/eylemler.js:481 | {…} hakkındaki hükümden hoşnut kalmadı. | —(yok) | —(yok) | Evet |
| 834 | motor/eylemler.js:487 | Hutbe ve sikke | —(yok) | —(yok) | Kısmen: hutbe/sikke/tâbi dönem terimi; açıklanmıyor |
| 835 | motor/eylemler.js:488 | Timur'a tâbi sikke | —(yok) | —(yok) | Kısmen: hutbe/sikke/tâbi dönem terimi; açıklanmıyor |
| 836 | motor/eylemler.js:494 | Timur'un çapulu | —(yok) | —(yok) | Evet |
| 837 | motor/eylemler.js:498 | {…} adına hutbe okundu; sikkede Timur metbu olarak anıldı. | —(yok) | —(yok) | Hayır: ‘metbu’ = bağlı olunan hükümdar; açıklanmıyor |
| 838 | motor/eylemler.js:498 | {…} adına hutbe okundu ve sikke kesildi. | —(yok) | —(yok) | Kısmen: hutbe/sikke/tâbi dönem terimi; açıklanmıyor |
| 839 | motor/eylemler.js:498 | Timur'un çapulcuları bunu cezasız bırakmadı. | —(yok) | —(yok) | Evet |
| 840 | motor/eylemler.js:525 | Suikast tertibi açığa çıktı | —(yok) | —(yok) | Kısmen: ‘tertip’ = gizli plan/komplo; tanımı yok |
| 841 | motor/eylemler.js:527 | {…} muhafızlarını artırdı, sarayı baştan aşağı taratıp yabancı yüzleri uzaklaştırdı. | —(yok) | —(yok) | Evet |
| 842 | motor/eylemler.js:527 | Bir tertip açığa çıktı: {…}. | —(yok) | —(yok) | Kısmen: ‘tertip’ = gizli plan/komplo; tanımı yok |
| 843 | motor/eylemler.js:541 | {…}, {…} altınlarını alıp misafiri {…} teslim etti. | —(yok) | —(yok) | Evet |
| 844 | motor/eylemler.js:547 | {…}, {…} iade isteğini geri çevirdi: misafir teslim edilmez. | —(yok) | —(yok) | Evet |
| 845 | motor/eylemler.js:566 | {…}, {…} sarayından ayrılıp {…} yanına geçti. | —(yok) | —(yok) | Evet |
| 846 | motor/eylemler.js:583 | {…} kaçmayı denedi; nöbetçiler uyanıktı. | —(yok) | —(yok) | Evet |
| 847 | motor/eylemler.js:602 | {…}, {…} {…} yaptı. | —(yok) | —(yok) | Evet |
| 848 | motor/eylemler.js:602 | {…} azledildi. | —(yok) | —(yok) | Evet |
| 849 | motor/eylemler.js:605 | {…}, {…} {…} makamından azletti. | —(yok) | —(yok) | Evet |
| 850 | motor/eylemler.js:613 | yürürlüğe koydu | —(yok) | —(yok) | Evet |
| 851 | motor/eylemler.js:613 | kaldırdı | —(yok) | —(yok) | Evet |
| 852 | motor/eylemler.js:613 | {…} "{…}" siyasetini {…}. | —(yok) | —(yok) | Evet |
| 853 | motor/eylemler.js:622 | Bilinmeyen eylem: {…} | —(yok) | —(yok) | Kısmen: teknik hata iletisi; oyuncuya çözüm söylemiyor |
| | **motor/hedef.js** | | | | |
| 854 | motor/hedef.js:28 | Hedef: {…} | —(yok) | —(yok) | Evet |
| 855 | motor/hedef.js:29 | {…} bir hedefe ulaştı: {…}. | —(yok) | —(yok) | Evet |
| | **motor/index.js** | | | | |
| 856 | motor/index.js:74,87,122 | Oyun bitti. | —(yok) | —(yok) | Evet |
| 857 | motor/index.js:75,123 | Önce bekleyen kararı ver. | —(yok) | —(yok) | Evet |
| | **motor/kardes.js** | | | | |
| 858 | motor/kardes.js:93 | {…} karışıklıktan yararlanıp zindandan kurtuldu. | —(yok) | —(yok) | Evet |
| 859 | motor/kardes.js:136,137,138 | Kardeş kanı | —(yok) | —(yok) | Evet |
| 860 | motor/kardes.js:151 | boğdurttu | —(yok) | —(yok) | Evet |
| 861 | motor/kardes.js:151 | suikastle ortadan kaldırttı | —(yok) | —(yok) | Evet |
| 862 | motor/kardes.js:151 | {…}, kardeşi {…} {…}. | —(yok) | —(yok) | Evet |
| 863 | motor/kardes.js:152 | Ulema nizam-ı âlem için fetva verdi; tepki yumuşadı. | —(yok) | —(yok) | Kısmen: ‘fetva’ koşulu yalnız esir penceresinde |
| 864 | motor/kardes.js:152 | Hanedan, halk ve ulema bunu unutmayacak. | —(yok) | —(yok) | Evet |
| 865 | motor/kardes.js:165 | Kardeşini bağışladı | —(yok) | —(yok) | Evet |
| 866 | motor/kardes.js:171 | {…}, kardeşi {…} kanına girmedi; onu kalede göz hapsine aldı. | —(yok) | —(yok) | Evet |
| 867 | motor/kardes.js:193 | {…} zindandan kaçtı ve {…} yanına sığındı. Hesabı kapanmadı. | —(yok) | —(yok) | Evet |
| 868 | motor/kardes.js:199 | Kardeşini salıverdi | —(yok) | —(yok) | Evet |
| 869 | motor/kardes.js:208 | {…}, kardeşi {…} ant içirip salıverdi. {…} {…} yanına sığındı. | —(yok) | —(yok) | Evet |
| 870 | motor/kardes.js:262 | Bilinmeyen esir kararı: {…} | —(yok) | —(yok) | Kısmen: teknik hata iletisi; oyuncuya çözüm söylemiyor |
| 871 | motor/kardes.js:284 | {…}, {…} eline düştü. | —(yok) | —(yok) | Evet |
| 872 | motor/kardes.js:320 | {…} Bayezid'in hayatta kalan tek oğlu olarak tahta tek başına oturdu. Fetret sona erdi. | —(yok) | —(yok) | Evet |
| 873 | motor/kardes.js:321 | {…} taht kavgasında can verdi. | —(yok) | —(yok) | Evet |
| 874 | motor/kardes.js:322 | 1413 yazı geldi. Taht fiilen {…}; ama zindanında yaşayan kardeşi var. Vakanüvisler buna zafer demedi: fetret bitmedi, ertelendi. | —(yok) | —(yok) | Kısmen: ‘vakayiname’ = kronik; tanımı yok |
| 875 | motor/kardes.js:323 | 1413 yazı geldi. {…} kardeşlerinin hepsinden uzun yaşadı; ama Mustafa Çelebi hâlâ bayrak açmış duruyor. Fetret sürüyor. | —(yok) | —(yok) | Evet |
| 876 | motor/kardes.js:324 | 1413 yazı geldi; taht hâlâ paylaşılmış. {…} hayatta ama fetret sürüyor. | —(yok) | —(yok) | Evet |
| | **motor/kartlar.js** | | | | |
| 877 | motor/kartlar.js:76 | Bu seçenek kullanılamaz. | —(yok) | —(yok) | Evet |
| | **motor/kayit.js** | | | | |
| 878 | motor/kayit.js:48 | Durum nesne değil. | —(yok) | —(yok) | Evet |
| 879 | motor/kayit.js:49,126 | Bu bir FETRET kaydı değil. | —(yok) | —(yok) | Evet |
| 880 | motor/kayit.js:50 | Kayıt sürümü uyuşmuyor (kayıt {…}, oyun {…}). | —(yok) | —(yok) | Evet |
| 881 | motor/kayit.js:51 | Mod bilinmiyor. | —(yok) | —(yok) | Kısmen: teknik hata iletisi; oyuncuya çözüm söylemiyor |
| 882 | motor/kayit.js:52 | Zorluk bilinmiyor. | —(yok) | —(yok) | Kısmen: teknik hata iletisi; oyuncuya çözüm söylemiyor |
| 883 | motor/kayit.js:53 | Oyuncu şehzadesi bilinmiyor. | —(yok) | —(yok) | Kısmen: teknik hata iletisi; oyuncuya çözüm söylemiyor |
| 884 | motor/kayit.js:54 | Tur sayısı geçersiz. | —(yok) | —(yok) | Kısmen: teknik hata iletisi; oyuncuya çözüm söylemiyor |
| 885 | motor/kayit.js:55 | Zar sayacı geçersiz. | —(yok) | —(yok) | Hayır: teknik hata iletisi |
| 886 | motor/kayit.js:57 | Alan eksik: {…}. | —(yok) | —(yok) | Kısmen: teknik hata iletisi; oyuncuya çözüm söylemiyor |
| 887 | motor/kayit.js:60 | Liste eksik: {…}. | —(yok) | —(yok) | Kısmen: teknik hata iletisi; oyuncuya çözüm söylemiyor |
| 888 | motor/kayit.js:62,66 | Söz kaydı geçersiz. | —(yok) | —(yok) | Kısmen: teknik hata iletisi; oyuncuya çözüm söylemiyor |
| 889 | motor/kayit.js:63 | Anlatı sayacı geçersiz. | —(yok) | —(yok) | Kısmen: teknik hata iletisi; oyuncuya çözüm söylemiyor |
| 890 | motor/kayit.js:71 | Şehzade eksik: {…}. | —(yok) | —(yok) | Kısmen: teknik hata iletisi; oyuncuya çözüm söylemiyor |
| 891 | motor/kayit.js:74 | {…}: hayatta alanı geçersiz. | —(yok) | —(yok) | Kısmen: teknik hata iletisi; oyuncuya çözüm söylemiyor |
| 892 | motor/kayit.js:75 | {…}: emanet alanı geçersiz. | —(yok) | —(yok) | Kısmen: ‘emanet’ = rehine tutulma; iç terim |
| 893 | motor/kayit.js:76 | {…}: durum geçersiz. | —(yok) | —(yok) | Kısmen: teknik hata iletisi; oyuncuya çözüm söylemiyor |
| 894 | motor/kayit.js:77 | {…}: hazine ya da asker geçersiz. | —(yok) | —(yok) | Kısmen: teknik hata iletisi; oyuncuya çözüm söylemiyor |
| 895 | motor/kayit.js:78 | {…}: ücretli asker sayısı geçersiz. | —(yok) | —(yok) | Kısmen: teknik hata iletisi; oyuncuya çözüm söylemiyor |
| 896 | motor/kayit.js:79 | {…}: ücretli asker sözleşmesi geçersiz. | —(yok) | —(yok) | Kısmen: teknik hata iletisi; oyuncuya çözüm söylemiyor |
| 897 | motor/kayit.js:80 | {…}: {…} meşruiyeti geçersiz. | —(yok) | —(yok) | Kısmen: teknik hata iletisi; oyuncuya çözüm söylemiyor |
| 898 | motor/kayit.js:81 | {…}: konum bilinmiyor. | —(yok) | —(yok) | Kısmen: teknik hata iletisi; oyuncuya çözüm söylemiyor |
| 899 | motor/kayit.js:82 | {…}: saray bilinmiyor. | —(yok) | —(yok) | Kısmen: teknik hata iletisi; oyuncuya çözüm söylemiyor |
| 900 | motor/kayit.js:83 | {…}: tutan bilinmiyor. | —(yok) | —(yok) | Kısmen: teknik hata iletisi; oyuncuya çözüm söylemiyor |
| 901 | motor/kayit.js:84 | {…}: siyaset listesi geçersiz. | —(yok) | —(yok) | Kısmen: teknik hata iletisi; oyuncuya çözüm söylemiyor |
| 902 | motor/kayit.js:85 | {…}: {…} makamında bilinmeyen aktör. | —(yok) | —(yok) | Evet |
| 903 | motor/kayit.js:90 | İl eksik: {…}. | —(yok) | —(yok) | Kısmen: teknik hata iletisi; oyuncuya çözüm söylemiyor |
| 904 | motor/kayit.js:93 | {…}: sahibi bilinmiyor. | —(yok) | —(yok) | Kısmen: teknik hata iletisi; oyuncuya çözüm söylemiyor |
| 905 | motor/kayit.js:94 | {…}: sayılar geçersiz. | —(yok) | —(yok) | Kısmen: teknik hata iletisi; oyuncuya çözüm söylemiyor |
| 906 | motor/kayit.js:99 | Aktör eksik: {…}. | —(yok) | —(yok) | Kısmen: teknik hata iletisi; oyuncuya çözüm söylemiyor |
| 907 | motor/kayit.js:102 | {…}: tarafı bilinmiyor. | —(yok) | —(yok) | Kısmen: teknik hata iletisi; oyuncuya çözüm söylemiyor |
| 908 | motor/kayit.js:103 | {…}: {…} sadakati geçersiz. | —(yok) | —(yok) | Kısmen: teknik hata iletisi; oyuncuya çözüm söylemiyor |
| 909 | motor/kayit.js:105 | Kuşatma kaydı geçersiz: {…}. | —(yok) | —(yok) | Evet |
| 910 | motor/kayit.js:107 | Bekleyen karar geçersiz. | —(yok) | —(yok) | Kısmen: teknik hata iletisi; oyuncuya çözüm söylemiyor |
| 911 | motor/kayit.js:124 | Kayıt okunamadı: bozuk dosya. | —(yok) | —(yok) | Evet |
| 912 | motor/kayit.js:127 | Kayıt eski bir sürüme ait (kayıt {…}, oyun {…}). | —(yok) | —(yok) | Evet |
| 913 | motor/kayit.js:128 | Kayıt bozulmuş: sağlama tutmuyor. | —(yok) | —(yok) | Hayır: teknik hata iletisi |
| 914 | motor/kayit.js:133 | Kayıt okunamadı: içerik bozuk. | —(yok) | —(yok) | Evet |
| 915 | motor/kayit.js:137 | Kayıt geçersiz: | —(yok) | —(yok) | Evet |
| 916 | motor/kayit.js:148,162 | Geçersiz yuva. | —(yok) | —(yok) | Kısmen: ‘yuva’ = kayıt yeri (slot); alışılmadık |
| 917 | motor/kayit.js:157 | Kayıt yazılamadı: | —(yok) | —(yok) | Evet |
| 918 | motor/kayit.js:157 | depo kullanılamıyor | —(yok) | —(yok) | Kısmen: teknik ifade (yerel depolama) |
| 919 | motor/kayit.js:164 | Bu yuva boş. | —(yok) | —(yok) | Kısmen: ‘yuva’ = kayıt yeri (slot); alışılmadık |
| 920 | motor/kayit.js:170 | Depo okunamadı: | —(yok) | —(yok) | Kısmen: teknik ifade (yerel depolama) |
| 921 | motor/kayit.js:203 | Depo kullanılamıyor. | —(yok) | —(yok) | Kısmen: teknik ifade (yerel depolama) |
| | **motor/kosul.js** | | | | |
| 922 | motor/kosul.js:210 | Olay | —(yok) | —(yok) | Evet |
| | **motor/sadakat.js** | | | | |
| 923 | motor/sadakat.js:62 | Eski bağlar ve mizaç | —(yok) | —(yok) | Evet |
| 924 | motor/sadakat.js:68 | {…} meşruiyeti | —(yok) | —(yok) | Evet |
| 925 | motor/sadakat.js:71 | Güç dengesi (zayıfı tutar) | —(yok) | —(yok) | Evet |
| 926 | motor/sadakat.js:71 | Güç dengesi (güçlüyü tutar) | —(yok) | —(yok) | Evet |
| 927 | motor/sadakat.js:72 | Hazinenin dolgunluğu | —(yok) | —(yok) | Evet |
| 928 | motor/sadakat.js:74 | İhsan ve teveccüh | —(yok) | —(yok) | Kısmen: ‘ihsan’ = hediye/bağış; tanımı yok |
| 929 | motor/sadakat.js:75 | Hatır | —(yok) | —(yok) | Kısmen: ‘hatır’ = iyilik puanı; sayısı hiçbir yerde görünmüyor |
| 930 | motor/sadakat.js:75 | Kırgınlık ve kin | —(yok) | —(yok) | Evet |
| 931 | motor/sadakat.js:76 | Kardeş kanı | —(yok) | —(yok) | Evet |
| 932 | motor/sadakat.js:77 | İlini o tutuyor | —(yok) | —(yok) | Evet |
| 933 | motor/sadakat.js:78 | Ahit | —(yok) | —(yok) | Kısmen: ‘ahit’ = antlaşma; tanımı yok |
| 934 | motor/sadakat.js:79 | Evlilik bağı | —(yok) | —(yok) | Evet |
| 935 | motor/sadakat.js:80 | Misafir hakkı | —(yok) | —(yok) | Evet |
| 936 | motor/sadakat.js:81 | Divanda makamı var | —(yok) | —(yok) | Kısmen: ‘divan’ hem sekme, hem eylem türü, hem ‘divan kur’ eylemi; üç anlam |
| 937 | motor/sadakat.js:82 | Makam bekliyor | —(yok) | —(yok) | Evet |
| 938 | motor/sadakat.js:83 | Sadakat yemini | —(yok) | —(yok) | Evet |
| 939 | motor/sadakat.js:86 | Kâfirle ahit | —(yok) | —(yok) | Kısmen: ‘ahit’ = antlaşma; tanımı yok |
| 940 | motor/sadakat.js:87 | Akın serbest | —(yok) | —(yok) | Evet |
| 941 | motor/sadakat.js:88 | Akın yasak | —(yok) | —(yok) | Evet |
| 942 | motor/sadakat.js:91 | Garibe arka çıkıyor | —(yok) | —(yok) | Evet |
| 943 | motor/sadakat.js:92 | Halkı eziyor | —(yok) | —(yok) | Evet |
| 944 | motor/sadakat.js:94 | Zayıf hükümdara baş eğmez | —(yok) | —(yok) | Evet |
| 945 | motor/sadakat.js:97 | Rakibi {…} el üstünde | —(yok) | —(yok) | Evet |
| 946 | motor/sadakat.js:101 | Dostu {…} onun safında | —(yok) | —(yok) | Kısmen: ‘saf tutmak’ = taraf olmak; deyim |
| 947 | motor/sadakat.js:105 | Sert hükümdardan çekinir | —(yok) | —(yok) | Evet |
| 948 | motor/sadakat.js:106 | Sertliği halka değil beye | —(yok) | —(yok) | Evet |
| 949 | motor/sadakat.js:108 | Adaletine güvenir | —(yok) | —(yok) | Evet |
| 950 | motor/sadakat.js:110 | Sulhsever bilinir | —(yok) | —(yok) | Evet |
| 951 | motor/sadakat.js:111 | Fazla sulhsever | —(yok) | —(yok) | Evet |
| 952 | motor/sadakat.js:114 | Gazi şehzade | —(yok) | —(yok) | Evet |
| 953 | motor/sadakat.js:115 | Akıncıların şehzadesi | —(yok) | —(yok) | Evet |
| 954 | motor/sadakat.js:119 | Zincirde bir şehzade | —(yok) | —(yok) | Evet |
| 955 | motor/sadakat.js:268 | {…}, {…} safını bırakıp {…} tarafına geçti. | —(yok) | —(yok) | Kısmen: ‘saf tutmak’ = taraf olmak; deyim |
| 956 | motor/sadakat.js:269 | {…}, {…} tarafını tuttu. | —(yok) | —(yok) | Evet |
| 957 | motor/sadakat.js:270 | {…}, {…} ile bağını kopardı; kimsenin adamı değil. | —(yok) | —(yok) | Evet |
| 958 | motor/sadakat.js:271 | {…} makamı boşaldı. | —(yok) | —(yok) | Evet |
| 959 | motor/sadakat.js:272 | {…} {…} onunla birlikte el değiştirdi. | —(yok) | —(yok) | Evet |
| | **motor/savas.js** | | | | |
| 960 | motor/savas.js:117 | Ordu (bölük) | —(yok) | —(yok) | Evet |
| 961 | motor/savas.js:124 | Yürüyüş ve geride bırakılan garnizon | —(yok) | —(yok) | Kısmen: askerî terim; anlaşılır ama açıklanmıyor |
| 962 | motor/savas.js:125 | Moral (gazi, halk, bezginlik) | —(yok) | —(yok) | Kısmen: ‘savaş bezginliği’nin etkisi açıklanmıyor |
| 963 | motor/savas.js:126 | Komuta (şehzade ve beylerbeyi) | —(yok) | —(yok) | Kısmen: makam/kurum adı; etkisi yalnız Saray sekmesinde |
| 964 | motor/savas.js:127 | Karşı yakada ikmal | —(yok) | —(yok) | Evet |
| 965 | motor/savas.js:128 | Kış seferi | —(yok) | —(yok) | Evet |
| 966 | motor/savas.js:129 | Dağlık arazi | —(yok) | —(yok) | Evet |
| 967 | motor/savas.js:130 | Yurt savunması | —(yok) | —(yok) | Evet |
| 968 | motor/savas.js:131 | Kapıkulu ocağı | —(yok) | —(yok) | Kısmen: makam/kurum adı; etkisi yalnız Saray sekmesinde |
| 969 | motor/savas.js:139 | Beylerin ve müttefiklerin kuvvetleri | —(yok) | —(yok) | Evet |
| 970 | motor/savas.js:145 | Sur ve yerli halk | —(yok) | —(yok) | Evet |
| 971 | motor/savas.js:145 | Kale garnizonunun desteği | —(yok) | —(yok) | Kısmen: askerî terim; anlaşılır ama açıklanmıyor |
| 972 | motor/savas.js:156 | {…} kuvvetleri | —(yok) | —(yok) | Evet |
| 973 | motor/savas.js:159 | {…} garnizonu | —(yok) | —(yok) | Kısmen: askerî terim; anlaşılır ama açıklanmıyor |
| 974 | motor/savas.js:162 | Başıboş hisar erleri | —(yok) | —(yok) | Kısmen: ‘hisar eri’ = kale askeri; açıklanmıyor |
| 975 | motor/savas.js:166 | Surlar | —(yok) | —(yok) | Evet |
| 976 | motor/savas.js:169 | Yerli halk ve hisar erleri | —(yok) | —(yok) | Kısmen: ‘hisar eri’ = kale askeri; açıklanmıyor |
| 977 | motor/savas.js:174 | Kaleye kapanan ordu | —(yok) | —(yok) | Evet |
| 978 | motor/savas.js:174 | Bırakılan müfreze | —(yok) | —(yok) | Kısmen: askerî terim; anlaşılır ama açıklanmıyor |
| 979 | motor/savas.js:179 | {…} ve adamları | —(yok) | —(yok) | Evet |
| 980 | motor/savas.js:184 | Taze garnizon | —(yok) | —(yok) | Kısmen: askerî terim; anlaşılır ama açıklanmıyor |
| 981 | motor/savas.js:189 | Yurt ve arazi üstünlüğü | —(yok) | —(yok) | Evet |
| 982 | motor/savas.js:250 | Karşıla (komşu ile her saldırıda koş) | —(yok) | —(yok) | Evet |
| 983 | motor/savas.js:250 | Temkinli (ezilmeyeceksen koş) | —(yok) | —(yok) | Evet |
| 984 | motor/savas.js:250 | Bekle (yerinden kıpırdama) | —(yok) | —(yok) | Evet |
| 985 | motor/savas.js:334 | {…} savaş meydanında {…} safını bırakıp {…} tarafına geçti. | —(yok) | —(yok) | Kısmen: ‘saf tutmak’ = taraf olmak; deyim |
| 986 | motor/savas.js:356 | Taht şehri düştü | —(yok) | —(yok) | Evet |
| 987 | motor/savas.js:356 | Payitaht elden çıktı | —(yok) | —(yok) | Kısmen: ‘payitaht’ = başkent; metinde ‘taht şehri’ ile karışık kullanılıyor |
| 988 | motor/savas.js:360 | Payitahtı aldı | —(yok) | —(yok) | Kısmen: ‘payitaht’ = başkent; metinde ‘taht şehri’ ile karışık kullanılıyor |
| 989 | motor/savas.js:360 | Kardeşinin taht şehrini aldı | —(yok) | —(yok) | Evet |
| 990 | motor/savas.js:367 | taht şehrini | —(yok) | —(yok) | Evet |
| 991 | motor/savas.js:367 | payitahtı | —(yok) | —(yok) | Kısmen: ‘payitaht’ = başkent; metinde ‘taht şehri’ ile karışık kullanılıyor |
| 992 | motor/savas.js:367 | {…} düştü: {…} {…} yitirdi | —(yok) | —(yok) | Evet |
| 993 | motor/savas.js:367 | ; hazinesinden {…} kese yağmalandı. | —(yok) | —(yok) | Kısmen: ‘kese’ ile ‘akçe’ aynı birim için karışık kullanılıyor |
| 994 | motor/savas.js:445 | {…} topraksız kaldı; {…} yanına sığındı. | —(yok) | —(yok) | Evet |
| 995 | motor/savas.js:458,459 | Ahdi bozdu | —(yok) | —(yok) | Kısmen: ‘ahit’ = antlaşma; tanımı yok |
| 996 | motor/savas.js:463 | {…}, kardeşi {…} ile ettiği ahdi çiğneyip üzerine yürüdü. | —(yok) | —(yok) | Kısmen: ‘ahit’ = antlaşma; tanımı yok |
| 997 | motor/savas.js:477 | {…} önünde {…} ordusundan {…} bölük çözüldü; {…} bölüğü {…} safına geçti. | —(yok) | —(yok) | Kısmen: ‘çözülme’ = askerin dağılıp karşıya geçmesi; yalnız yardımda anlatılıyor |
| 998 | motor/savas.js:493,494 | Muharebe kazandı | —(yok) | —(yok) | Evet |
| 999 | motor/savas.js:495,496 | Muharebe kaybetti | —(yok) | —(yok) | Evet |
| 1000 | motor/savas.js:497,709 | Kardeş kavgası | —(yok) | —(yok) | Evet |
| 1001 | motor/savas.js:520 | {…} {…} kalesine kapandı; {…} kaleyi kuşattı. | —(yok) | —(yok) | Evet |
| 1002 | motor/savas.js:521 | {…}, {…} kalesini kuşattı. | —(yok) | —(yok) | Evet |
| 1003 | motor/savas.js:529 | {…} kuşatması kalktı ({…}). | —(yok) | —(yok) | Evet |
| 1004 | motor/savas.js:557 | Fetih | —(yok) | —(yok) | Evet |
| 1005 | motor/savas.js:565 | İddiacıyı bastırdı | —(yok) | —(yok) | Evet |
| 1006 | motor/savas.js:573 | {…}, {…} ilinde {…} kuvvetlerini dağıttı ve ili aldı. | —(yok) | —(yok) | Evet |
| 1007 | motor/savas.js:573 | {…}, {…} ilini {…}aldı. | —(yok) | —(yok) | Evet |
| 1008 | motor/savas.js:577,712 | Sefer başarısız | —(yok) | —(yok) | Evet |
| 1009 | motor/savas.js:579 | {…}, {…} önünden eli boş döndü. | —(yok) | —(yok) | Evet |
| 1010 | motor/savas.js:600 | {…} {…} kalesinden çıkış yapıp kuşatmayı yardı. | —(yok) | —(yok) | Evet |
| 1011 | motor/savas.js:600 | {…} {…} imdadına yetişti; {…} kuşatmayı kaldırdı. | —(yok) | —(yok) | Evet |
| 1012 | motor/savas.js:619 | {…} {…} kalesinden çıkış denedi; geri püskürtüldü. | —(yok) | —(yok) | Evet |
| 1013 | motor/savas.js:619 | {…} {…} önündeki kuşatma çemberini kıramadı. | —(yok) | —(yok) | Evet |
| 1014 | motor/savas.js:647 | {…} ordusu {…} üzerinden {…} imdadına koştu. | —(yok) | —(yok) | Evet |
| 1015 | motor/savas.js:654 | {…}, {…} önünde {…} ordusuna yenildi ve geri çekildi. | —(yok) | —(yok) | Evet |
| 1016 | motor/savas.js:666 | {…}, {…} önünde {…} ordusunu bozdu. | —(yok) | —(yok) | Evet |
| 1017 | motor/savas.js:679 | {…} {…} eline geçti; {…} {…} yönüne çekildi. | —(yok) | —(yok) | Evet |
| 1018 | motor/savas.js:695 | {…} {…} eline geçti. | —(yok) | —(yok) | Evet |
| 1019 | motor/savas.js:713 | {…}, {…} garnizonunu söküp atamadı; geri çekildi. | —(yok) | —(yok) | Kısmen: askerî terim; anlaşılır ama açıklanmıyor |
| 1020 | motor/savas.js:720 | İl aldı | —(yok) | —(yok) | Evet |
| 1021 | motor/savas.js:721 | {…}, {…} ordusu uzaktayken {…} ilini aldı. | —(yok) | —(yok) | Evet |
| 1022 | motor/savas.js:735 | Bu ile sefer açılamaz. | —(yok) | —(yok) | Evet |
| 1023 | motor/savas.js:737 | Sefer için yeterli asker yok. | —(yok) | —(yok) | Evet |
| 1024 | motor/savas.js:740 | ordu başka sefere çıktı | —(yok) | —(yok) | Evet |
| 1025 | motor/savas.js:757 | Yürüttüğün bir kuşatma yok. | —(yok) | —(yok) | Evet |
| 1026 | motor/savas.js:773 | Hücum kırıldı | —(yok) | —(yok) | Evet |
| 1027 | motor/savas.js:774 | {…}, {…} surlarına hücum etti; merdivenler devrildi, hücum kırıldı. | —(yok) | —(yok) | Evet |
| 1028 | motor/savas.js:780,833 | Kale aldı | —(yok) | —(yok) | Evet |
| 1029 | motor/savas.js:781 | {…}, {…} kalesini hücumla aldı. | —(yok) | —(yok) | Evet |
| 1030 | motor/savas.js:790 | Ordu oraya yürüyemez. | —(yok) | —(yok) | Evet |
| 1031 | motor/savas.js:793 | ordu çekildi | —(yok) | —(yok) | Evet |
| 1032 | motor/savas.js:796 | {…} ordusuyla {…} iline geçti. | —(yok) | —(yok) | Evet |
| 1033 | motor/savas.js:820 | kuşatan ordu eridi | —(yok) | —(yok) | Evet |
| 1034 | motor/savas.js:827 | Kalesinde kuşatılıyor | —(yok) | —(yok) | Evet |
| 1035 | motor/savas.js:834 | {…} kalesi kuşatmaya dayanamadı; {…} eline geçti. | —(yok) | —(yok) | Evet |
| | **motor/soz.js** | | | | |
| 1036 | motor/soz.js:27 | Akçe vaadi | —(yok) | —(yok) | Evet |
| 1037 | motor/soz.js:27 | Belli bir süre içinde kese kese akçe göndermeyi vaat edersin. | —(yok) | —(yok) | Kısmen: ‘kese’ ile ‘akçe’ aynı birim için karışık kullanılıyor |
| 1038 | motor/soz.js:28 | Makam vaadi | —(yok) | —(yok) | Evet |
| 1039 | motor/soz.js:28 | Divanında bir makam vaat edersin. | —(yok) | —(yok) | Kısmen: ‘divan’ hem sekme, hem eylem türü, hem ‘divan kur’ eylemi; üç anlam |
| 1040 | motor/soz.js:29 | Sefer vaadi | —(yok) | —(yok) | Evet |
| 1041 | motor/soz.js:29 | Bir kardeşinin üstüne yürümeyi vaat edersin. | —(yok) | —(yok) | Evet |
| 1042 | motor/soz.js:30 | Aman sözü | —(yok) | —(yok) | Kısmen: ‘aman’ = dokunmama güvencesi; yarı açıklı |
| 1043 | motor/soz.js:30 | Toprağına el uzatmayacağına, akın salmayacağına söz verirsin. | —(yok) | —(yok) | Kısmen: ‘salma’ = olağanüstü vergi; yalnız bir düğmede parantezle açıklanıyor |
| 1044 | motor/soz.js:58,177 | Oyun bitti. | —(yok) | —(yok) | Evet |
| 1045 | motor/soz.js:59 | Önce bekleyen kararı ver. | —(yok) | —(yok) | Evet |
| 1046 | motor/soz.js:60 | Böyle biri yok. | —(yok) | —(yok) | Evet |
| 1047 | motor/soz.js:61 | Zindandan söz verilmez. | —(yok) | —(yok) | Evet |
| 1048 | motor/soz.js:62 | Rehineyken kimseye söz gönderemezsin. | —(yok) | —(yok) | Evet |
| 1049 | motor/soz.js:63 | Ona ulaşamıyorsun. | —(yok) | —(yok) | Evet |
| 1050 | motor/soz.js:64 | Bu mevsim divan eylemin kalmadı. | —(yok) | —(yok) | Kısmen: ‘divan’ hem sekme, hem eylem türü, hem ‘divan kur’ eylemi; üç anlam |
| 1051 | motor/soz.js:66 | Sözünü çok çiğnedin; artık kimse vaadine kulak asmıyor. | —(yok) | —(yok) | Evet |
| 1052 | motor/soz.js:68 | Aynı anda en çok {…} söz verilebilir; önce verdiklerini tut. | —(yok) | —(yok) | Evet |
| 1053 | motor/soz.js:69 | Ona verdiğin söz duruyor; önce onu tut. | —(yok) | —(yok) | Evet |
| 1054 | motor/soz.js:71 | Ona daha yeni söz verdin; biraz bekle. | —(yok) | —(yok) | Evet |
| 1055 | motor/soz.js:113 | {…} {…} kese akçe | —(yok) | —(yok) | Kısmen: ‘kese’ ile ‘akçe’ aynı birim için karışık kullanılıyor |
| 1056 | motor/soz.js:114 | {…} {…}lik | —(yok) | —(yok) | Evet |
| 1057 | motor/soz.js:115 | {…}: {…} üstüne sefer | —(yok) | —(yok) | Evet |
| 1058 | motor/soz.js:116 | {…} aman: toprağına el uzatmamak | —(yok) | —(yok) | Kısmen: ‘aman’ = dokunmama güvencesi; yarı açıklı |
| 1059 | motor/soz.js:126 | Bu söz ona verilemez. | —(yok) | —(yok) | Evet |
| 1060 | motor/soz.js:139 | {…} söz verdi: {…}. Söz {…} mevsim içinde tutulmalı. | —(yok) | —(yok) | Evet |
| 1061 | motor/soz.js:153 | {…} sözünü tuttu: {…}. {…} bunu unutmaz. | —(yok) | —(yok) | Evet |
| 1062 | motor/soz.js:165 | Verilen söz tutulmadı | —(yok) | —(yok) | Evet |
| 1063 | motor/soz.js:171 | {…} sözünü tutmadı: {…}. {…} bunu ihanet saydı; haber kapı kapı dolaşıyor. | —(yok) | —(yok) | Evet |
| 1064 | motor/soz.js:179 | Yerine getirilecek böyle bir akçe sözü yok. | —(yok) | —(yok) | Evet |
| 1065 | motor/soz.js:181 | Hazinede {…} kese yok. | —(yok) | —(yok) | Kısmen: ‘kese’ ile ‘akçe’ aynı birim için karışık kullanılıyor |
| 1066 | motor/soz.js:182 | Söz verdiğin kişi artık hayatta değil. | —(yok) | —(yok) | Evet |
| | **motor/takvim.js** | | | | |
| 1067 | motor/takvim.js:7 | Güz | —(yok) | —(yok) | Evet |
| 1068 | motor/takvim.js:7 | Kış | —(yok) | —(yok) | Evet |
| 1069 | motor/takvim.js:7 | İlkbahar | —(yok) | —(yok) | Evet |
| 1070 | motor/takvim.js:7 | Yaz | —(yok) | —(yok) | Evet |
| | **motor/tarih.js** | | | | |
| 1071 | motor/tarih.js:46 | Tarihte {…} geldiğinde {…} hayattaydı; bu oyunda öldü. | —(yok) | —(yok) | Evet |
| 1072 | motor/tarih.js:46 | Tarihte {…} geldiğinde {…} çoktan ölmüştü; bu oyunda yaşıyor. | —(yok) | —(yok) | Evet |
| 1073 | motor/tarih.js:59 | Tarihte {…} geldiğinde {…} {…} elindeydi; bu oyunda {…}. | —(yok) | —(yok) | Evet |
| 1074 | motor/tarih.js:70 | {…}: tarihte {…}, bu oyunda {…}. | —(yok) | —(yok) | Evet |
| 1075 | motor/tarih.js:73 | Tarihte {…}: {…}. Bu oyunda hiç yaşanmadı. | —(yok) | —(yok) | Evet |
| 1076 | motor/tarih.js:75 | Tarihte {…}: {…}. Bu oyunda şartlar oluşmadı; yaşanmadı. | —(yok) | —(yok) | Evet |
| | **motor/tertip.js** | | | | |
| 1077 | motor/tertip.js:14 | Suikast | —(yok) | —(yok) | Evet |
| 1078 | motor/tertip.js:14 | Kardeşi ortadan kaldırmak. Tutarsa kardeş kanı; açığa çıkarsa hanedan meşruiyetin sarsılır. | —(yok) | —(yok) | Evet |
| 1079 | motor/tertip.js:15 | Bey ayartma | —(yok) | —(yok) | Evet |
| 1080 | motor/tertip.js:15 | Rakibin bir adamını kendi safına çekmek için gizli vaatler. | —(yok) | —(yok) | Kısmen: ‘saf tutmak’ = taraf olmak; deyim |
| 1081 | motor/tertip.js:16 | İsyan kışkırtma | —(yok) | —(yok) | Evet |
| 1082 | motor/tertip.js:16 | Rakibin bir ilinde halkı ve hisar erlerini ayaklandırmak. | —(yok) | —(yok) | Kısmen: ‘hisar eri’ = kale askeri; açıklanmıyor |
| 1083 | motor/tertip.js:17 | İftira ve sahte ferman | —(yok) | —(yok) | Evet |
| 1084 | motor/tertip.js:17 | Rakibin bir meşruiyet dayanağını dedikodu ve sahte belgeyle çürütmek. | —(yok) | —(yok) | Evet |
| 1085 | motor/tertip.js:18 | Tutsağı kaçırma | —(yok) | —(yok) | Evet |
| 1086 | motor/tertip.js:18 | Rakibin elindeki tutsak kardeşi zindandan kaçırmak. | —(yok) | —(yok) | Evet |
| 1087 | motor/tertip.js:34 | Olağan ilerleme | —(yok) | —(yok) | Evet |
| 1088 | motor/tertip.js:36 | Şehzadenin entrika becerisi | —(yok) | —(yok) | Evet |
| 1089 | motor/tertip.js:38 | Subaşının becerisi | —(yok) | —(yok) | Kısmen: makam/kurum adı; etkisi yalnız Saray sekmesinde |
| 1090 | motor/tertip.js:40 | Suç ortakları | —(yok) | —(yok) | Evet |
| 1091 | motor/tertip.js:104 | {…} suikast | —(yok) | —(yok) | Evet |
| 1092 | motor/tertip.js:105 | {…} ayartılıyor ({…} safından) | —(yok) | —(yok) | Kısmen: ‘saf tutmak’ = taraf olmak; deyim |
| 1093 | motor/tertip.js:106 | {…} ilinde isyan ({…} aleyhine) | —(yok) | —(yok) | Evet |
| 1094 | motor/tertip.js:107 | {…} hakkında iftira ({…} nezdinde) | —(yok) | —(yok) | Evet |
| 1095 | motor/tertip.js:108 | Tutsak {…} {…} zindanından kaçırma | —(yok) | —(yok) | Evet |
| 1096 | motor/tertip.js:120 | {…} gizlice bir tertip kurdu: {…}. | —(yok) | —(yok) | Kısmen: ‘tertip’ = gizli plan/komplo; tanımı yok |
| 1097 | motor/tertip.js:142 | Suikast tertibi açığa çıktı | —(yok) | —(yok) | Kısmen: ‘tertip’ = gizli plan/komplo; tanımı yok |
| 1098 | motor/tertip.js:148 | {…} adamları bir tertibi açığa çıkardı: {…}. İpin ucu {…} uzanıyor. | —(yok) | —(yok) | Kısmen: ‘tertip’ = gizli plan/komplo; tanımı yok |
| 1099 | motor/tertip.js:154 | Tertip hazır: {…}. | —(yok) | —(yok) | Kısmen: ‘tertip’ = gizli plan/komplo; tanımı yok |
| 1100 | motor/tertip.js:165 | Bu tertip uygulanamaz. | —(yok) | —(yok) | Kısmen: ‘tertip’ = gizli plan/komplo; tanımı yok |
| 1101 | motor/tertip.js:180 | {…}, {…} gizli vaatlerine kulak verdi; {…} ile arası soğudu. | —(yok) | —(yok) | Evet |
| 1102 | motor/tertip.js:184 | {…} ilinde {…} aleyhine fısıltılar ayaklanmaya dönüyor. | —(yok) | —(yok) | Evet |
| 1103 | motor/tertip.js:186 | İftira | —(yok) | —(yok) | Evet |
| 1104 | motor/tertip.js:187 | {…} hakkında çıkan söylentiler {…} nezdinde itibarını sarstı. | —(yok) | —(yok) | Evet |
| 1105 | motor/tertip.js:195 | {…}, {…} adamlarının yardımıyla {…} zindanından kaçırıldı ve {…} yanına sığındı. | —(yok) | —(yok) | Evet |
| 1106 | motor/tertip.js:202 | Suikast boşa çıktı | —(yok) | —(yok) | Evet |
| 1107 | motor/tertip.js:203 | Tertip açığa çıktı | —(yok) | —(yok) | Kısmen: ‘tertip’ = gizli plan/komplo; tanımı yok |
| 1108 | motor/tertip.js:206 | Tertip boşa çıktı: {…}. | —(yok) | —(yok) | Kısmen: ‘tertip’ = gizli plan/komplo; tanımı yok |
| 1109 | motor/tertip.js:206 | İpin ucu {…} uzandı. | —(yok) | —(yok) | Evet |
| | **motor/tur.js** | | | | |
| 1110 | motor/tur.js:64 | (Tarihte: {…}.) | —(yok) | —(yok) | Evet |
| 1111 | motor/tur.js:77 | Mehmed ile Musa, Süleyman'a karşı anlaştı: Musa Rumeli'ye gönderilecek, ağabeyine ikinci bir cephe açacak. | —(yok) | —(yok) | Evet |
| 1112 | motor/tur.js:91 | Musa Çelebi yola çıktı; {…} yanına vardı. | —(yok) | —(yok) | Evet |
| 1113 | motor/tur.js:129 | yanında konuk | —(yok) | —(yok) | Evet |
| 1114 | motor/tur.js:129 | başına buyruk | —(yok) | —(yok) | Evet |
| 1115 | motor/tur.js:129 | Timur çekilirken {…} elinden kurtuldu; artık {…}. | —(yok) | —(yok) | Evet |
| 1116 | motor/tur.js:141,142 | Gelibolu Antlaşması | —(yok) | —(yok) | Evet |
| 1117 | motor/tur.js:157 | Süleyman Çelebi Gelibolu'da Bizans, Venedik, Ceneviz, Rodos Şövalyeleri ve Nakşa ile antlaşma yaptı. | —(yok) | —(yok) | Evet |
| 1118 | motor/tur.js:157 | Selanik Bizans'a bırakıldı; | —(yok) | —(yok) | Evet |
| 1119 | motor/tur.js:157 | Bizans haraçtan kurtuldu. Antlaşma Osmanlılar arasında hoş karşılanmadı. | —(yok) | —(yok) | Evet |
| 1120 | motor/tur.js:164 | Yıldırım Bayezid Akşehir'de, Timur'un elinde esirken öldü. Taht kavgası artık örtüsüz. | —(yok) | —(yok) | Evet |
| 1121 | motor/tur.js:169 | Timur'un ordusu doğuya döndü. Geride yeniden kurulmuş beylikler kaldı; yollar ve boğazlar açıldı. | —(yok) | —(yok) | Evet |
| 1122 | motor/tur.js:187 | Silistre Eflak'a geçti | —(yok) | —(yok) | Evet |
| 1123 | motor/tur.js:188 | Eflak voyvodası Mircea, taht kavgasından yararlanıp Silistre'yi ve Dobruca'yı yeniden aldı. {…} seyretmekle yetindi. | —(yok) | —(yok) | Evet |
| 1124 | motor/tur.js:200 | Timur'un gölgesi kalktı | —(yok) | —(yok) | Evet |
| 1125 | motor/tur.js:203 | Timur öldü. Bayezid'in oğullarının üzerindeki gölge kalktı. | —(yok) | —(yok) | Evet |
| 1126 | motor/tur.js:217 | Çandarlı Ali Paşa öldü. | —(yok) | —(yok) | Evet |
| 1127 | motor/tur.js:217 | {…} dirayetli vezirinden yoksun kaldı. | —(yok) | —(yok) | Evet |
| 1128 | motor/tur.js:247 | Musa Çelebi Sinop'tan Karadeniz'i aşıp Eflak'a çıktı; voyvoda Mircea onu karşıladı. Rumeli'nin kapısı önünde. | —(yok) | —(yok) | Evet |
| 1129 | motor/tur.js:280 | Timur'un çapulu | —(yok) | —(yok) | Evet |
| 1130 | motor/tur.js:282 | Timur'un çapulcuları {…} ilini yağmaladı. | —(yok) | —(yok) | Evet |
| 1131 | motor/tur.js:298 | Siyaset: {…} | —(yok) | —(yok) | Evet |
| 1132 | motor/tur.js:329,330 | Savaş bezginliği | —(yok) | —(yok) | Kısmen: ‘savaş bezginliği’nin etkisi açıklanmıyor |
| 1133 | motor/tur.js:338 | Ayaklanan ahali | —(yok) | —(yok) | Evet |
| 1134 | motor/tur.js:341,342 | İsyan | —(yok) | —(yok) | Evet |
| 1135 | motor/tur.js:344 | {…} ahalisi ayaklandı; {…} subaşısını şehirden kovdu. | —(yok) | —(yok) | Kısmen: makam/kurum adı; etkisi yalnız Saray sekmesinde |
| 1136 | motor/tur.js:398 | Orhan Çelebi | —(yok) | —(yok) | Evet |
| 1137 | motor/tur.js:400 | Orhan Çelebi'nin isyanı | —(yok) | —(yok) | Evet |
| 1138 | motor/tur.js:408 | İmparator Manuel, Süleyman'ın oğlu Orhan'ı {…} üzerine saldı; Orhan {…} yöresinde bayrak açtı. | —(yok) | —(yok) | Evet |
| 1139 | motor/tur.js:428 | Mustafa Çelebi | —(yok) | —(yok) | Evet |
| 1140 | motor/tur.js:430 | Mustafa Çelebi'nin dönüşü | —(yok) | —(yok) | Evet |
| 1141 | motor/tur.js:438 | Ankara'da esir düşen Mustafa Çelebi olduğunu söyleyen biri {…} yöresinde bayrak açtı. O ayakta kaldıkça taht davası kapanmaz. | —(yok) | —(yok) | Evet |
| 1142 | motor/tur.js:460 | Kazaskerin itibarı | —(yok) | —(yok) | Kısmen: makam/kurum adı; etkisi yalnız Saray sekmesinde |
| 1143 | motor/tur.js:461 | Zevk ü sefa | —(yok) | —(yok) | Evet |
| 1144 | motor/tur.js:472 | {…} topraksız kaldı; {…} yanına sığındı. | —(yok) | —(yok) | Evet |
| 1145 | motor/tur.js:495 | {…}, misafiri {…} hakkında fikir değiştirdi; onu {…} adamlarına teslim etti. | —(yok) | —(yok) | Evet |
| 1146 | motor/tur.js:510 | {…} misafirine kapıyı gösterdi; {…} {…} yanına sığındı. | —(yok) | —(yok) | Evet |
| 1147 | motor/tur.js:524 | {…} yazı geçti; fetretin {…}. yılı kapandı. | —(yok) | —(yok) | Evet |
| 1148 | motor/tur.js:552 | Bekleyen karar yok. | —(yok) | —(yok) | Evet |
| 1149 | motor/tur.js:553 | Geçersiz seçim. | —(yok) | —(yok) | Evet |
| 1150 | motor/tur.js:576 | {…}, {…} {…} teklifini geri çevirdi. | —(yok) | —(yok) | Evet |
| | **motor/veri.js** | | | | |
| 1151 | motor/veri.js:4 | Hanedan | —(yok) | —(yok) | Evet |
| 1152 | motor/veri.js:4,10 | Ulema | —(yok) | —(yok) | Evet |
| 1153 | motor/veri.js:4 | Gaziler | —(yok) | —(yok) | Evet |
| 1154 | motor/veri.js:4 | Halk | —(yok) | —(yok) | Evet |
| 1155 | motor/veri.js:8 | Savaş | —(yok) | —(yok) | Evet |
| 1156 | motor/veri.js:8 | Yönetim | —(yok) | —(yok) | Evet |
| 1157 | motor/veri.js:8 | Entrika | —(yok) | —(yok) | Evet |
| 1158 | motor/veri.js:8 | İlim | —(yok) | —(yok) | Evet |
| 1159 | motor/veri.js:10 | Vezir | —(yok) | —(yok) | Evet |
| 1160 | motor/veri.js:10 | Bey | —(yok) | —(yok) | Evet |
| 1161 | motor/veri.js:10 | Uç beyi | —(yok) | —(yok) | Evet |
| 1162 | motor/veri.js:10 | Tüccar | —(yok) | —(yok) | Evet |
| 1163 | motor/veri.js:10 | Dış güç | —(yok) | —(yok) | Evet |
| | **veri/harita.json** | | | | |
| 1164 | veri/harita.json:27 | Edirne _[harita: şehir adı (veride var, ÇİZİLMİYOR)]_ | —(yok) | —(yok) | —: ekranda yok |
| 1165 | veri/harita.json:41 | Gelibolu _[harita: şehir adı (veride var, ÇİZİLMİYOR)]_ | —(yok) | —(yok) | —: ekranda yok |
| 1166 | veri/harita.json:55 | Filibe _[harita: şehir adı (veride var, ÇİZİLMİYOR)]_ | —(yok) | —(yok) | —: ekranda yok |
| 1167 | veri/harita.json:69 | Sofya _[harita: şehir adı (veride var, ÇİZİLMİYOR)]_ | —(yok) | —(yok) | —: ekranda yok |
| 1168 | veri/harita.json:83 | Niğbolu _[harita: şehir adı (veride var, ÇİZİLMİYOR)]_ | —(yok) | —(yok) | —: ekranda yok |
| 1169 | veri/harita.json:97 | Silistre _[harita: şehir adı (veride var, ÇİZİLMİYOR)]_ | —(yok) | —(yok) | —: ekranda yok |
| 1170 | veri/harita.json:111 | Üsküp _[harita: şehir adı (veride var, ÇİZİLMİYOR)]_ | —(yok) | —(yok) | —: ekranda yok |
| 1171 | veri/harita.json:125 | Serez _[harita: şehir adı (veride var, ÇİZİLMİYOR)]_ | —(yok) | —(yok) | —: ekranda yok |
| 1172 | veri/harita.json:139 | Selanik _[harita: şehir adı (veride var, ÇİZİLMİYOR)]_ | —(yok) | —(yok) | —: ekranda yok |
| 1173 | veri/harita.json:153 | Tırhala _[harita: şehir adı (veride var, ÇİZİLMİYOR)]_ | —(yok) | —(yok) | —: ekranda yok |
| 1174 | veri/harita.json:167 | Bursa _[harita: şehir adı (veride var, ÇİZİLMİYOR)]_ | —(yok) | —(yok) | —: ekranda yok |
| 1175 | veri/harita.json:181 | İzmit _[harita: şehir adı (veride var, ÇİZİLMİYOR)]_ | —(yok) | —(yok) | —: ekranda yok |
| 1176 | veri/harita.json:195 | Balıkesir _[harita: şehir adı (veride var, ÇİZİLMİYOR)]_ | —(yok) | —(yok) | —: ekranda yok |
| 1177 | veri/harita.json:209 | Eskişehir _[harita: şehir adı (veride var, ÇİZİLMİYOR)]_ | —(yok) | —(yok) | —: ekranda yok |
| 1178 | veri/harita.json:223 | Bolu _[harita: şehir adı (veride var, ÇİZİLMİYOR)]_ | —(yok) | —(yok) | —: ekranda yok |
| 1179 | veri/harita.json:237 | Ankara _[harita: şehir adı (veride var, ÇİZİLMİYOR)]_ | —(yok) | —(yok) | —: ekranda yok |
| 1180 | veri/harita.json:251 | Amasya _[harita: şehir adı (veride var, ÇİZİLMİYOR)]_ | —(yok) | —(yok) | —: ekranda yok |
| 1181 | veri/harita.json:265 | Sivas _[harita: şehir adı (veride var, ÇİZİLMİYOR)]_ | —(yok) | —(yok) | —: ekranda yok |
| 1182 | veri/harita.json:275 | Bizans _[harita: ülke (saray)]_ | —(yok) | —(yok) | Evet |
| 1183 | veri/harita.json:283 | İstanbul _[harita: şehir]_ | —(yok) | —(yok) | Evet |
| 1184 | veri/harita.json:295 | Sırbistan _[harita: ülke (saray)]_ | —(yok) | —(yok) | Evet |
| 1185 | veri/harita.json:304 | Eflak _[harita: ülke (saray)]_ | —(yok) | —(yok) | Evet |
| 1186 | veri/harita.json:313 | Germiyan _[harita: ülke (saray)]_ | —(yok) | —(yok) | Evet |
| 1187 | veri/harita.json:322 | Candaroğulları _[harita: ülke (saray)]_ | —(yok) | —(yok) | Evet |
| 1188 | veri/harita.json:331 | Karaman _[harita: ülke (saray)]_ | —(yok) | —(yok) | Evet |
| 1189 | veri/harita.json:340 | Aydın _[harita: ülke (saray)]_ | —(yok) | —(yok) | Evet |
| 1190 | veri/harita.json:349 | Saruhan ve Menteşe _[harita: ülke (saray)]_ | —(yok) | —(yok) | Evet |
| 1191 | veri/harita.json:349 | Saruhan _[harita: ülke parça etiketi]_ | —(yok) | —(yok) | Evet |
| 1192 | veri/harita.json:349 | Menteşe _[harita: ülke parça etiketi]_ | —(yok) | —(yok) | Evet |
| 1193 | veri/harita.json:374 | Dulkadir _[harita: ülke (saray)]_ | —(yok) | —(yok) | Evet |
| 1194 | veri/harita.json:383 | Macaristan _[harita: ülke (cevre)]_ | —(yok) | —(yok) | Evet |
| 1195 | veri/harita.json:392 | Bosna _[harita: ülke (cevre)]_ | —(yok) | —(yok) | Evet |
| 1196 | veri/harita.json:401 | Arnavutluk ve Epir _[harita: ülke (cevre)]_ | —(yok) | —(yok) | Evet |
| 1197 | veri/harita.json:410 | Atina Dükalığı _[harita: ülke (cevre)]_ | —(yok) | —(yok) | Evet |
| 1198 | veri/harita.json:419 | Boğdan _[harita: ülke (cevre)]_ | —(yok) | —(yok) | Evet |
| 1199 | veri/harita.json:428 | Altın Orda ve Kırım _[harita: ülke (cevre)]_ | —(yok) | —(yok) | Evet |
| 1200 | veri/harita.json:437 | Trabzon _[harita: ülke (cevre)]_ | —(yok) | —(yok) | Evet |
| 1201 | veri/harita.json:446 | Doğu beylikleri _[harita: ülke (cevre)]_ | —(yok) | —(yok) | Evet |
| 1202 | veri/harita.json:455 | Memlûkler _[harita: ülke (cevre)]_ | —(yok) | —(yok) | Evet |
| 1203 | veri/harita.json:464 | Hamid ve Teke _[harita: ülke (cevre)]_ | —(yok) | —(yok) | Evet |
| 1204 | veri/harita.json:473 | Mora _[harita: ülke (cevre)]_ | —(yok) | —(yok) | Evet |
| 1205 | veri/harita.json:484 | Girit _[harita: ada (yalnız title)]_ | —(yok) | —(yok) | Evet |
| 1206 | veri/harita.json:488 | Rodos _[harita: ada (yalnız title)]_ | —(yok) | —(yok) | Evet |
| 1207 | veri/harita.json:492 | Sakız _[harita: ada (yalnız title)]_ | —(yok) | —(yok) | Evet |
| 1208 | veri/harita.json:497 | Midilli _[harita: ada (yalnız title)]_ | —(yok) | —(yok) | Evet |
| 1209 | veri/harita.json:501 | Limni _[harita: ada (yalnız title)]_ | —(yok) | —(yok) | Evet |
| 1210 | veri/harita.json:505 | İmroz _[harita: ada (yalnız title)]_ | —(yok) | —(yok) | Evet |
| 1211 | veri/harita.json:509 | Ağrıboz _[harita: ada (yalnız title)]_ | —(yok) | —(yok) | Evet |
| 1212 | veri/harita.json:514 | Kıbrıs _[harita: ada (yalnız title)]_ | —(yok) | —(yok) | Evet |
| 1213 | veri/harita.json:520 | Karadeniz _[harita: deniz]_ | —(yok) | —(yok) | Evet |
| 1214 | veri/harita.json:527 | Ege Denizi _[harita: deniz]_ | —(yok) | —(yok) | Evet |
| 1215 | veri/harita.json:534 | Akdeniz _[harita: deniz]_ | —(yok) | —(yok) | Evet |
| 1216 | veri/harita.json:541 | Marmara _[harita: deniz]_ | —(yok) | —(yok) | Evet |
| 1217 | veri/harita.json:548 | Adriyatik _[harita: deniz]_ | —(yok) | —(yok) | Evet |
| 1218 | veri/harita.json:557 | Tuna _[harita: nehir (yalnız title)]_ | —(yok) | —(yok) | Evet |
| 1219 | veri/harita.json:561 | Meriç _[harita: nehir (yalnız title)]_ | —(yok) | —(yok) | Evet |
| 1220 | veri/harita.json:565 | Vardar _[harita: nehir (yalnız title)]_ | —(yok) | —(yok) | Evet |
| 1221 | veri/harita.json:569 | Sakarya _[harita: nehir (yalnız title)]_ | —(yok) | —(yok) | Evet |
| 1222 | veri/harita.json:573 | Kızılırmak _[harita: nehir (yalnız title)]_ | —(yok) | —(yok) | Evet |
| 1223 | veri/harita.json:577 | Fırat _[harita: nehir (yalnız title)]_ | —(yok) | —(yok) | Evet |
| 1224 | veri/harita.json:619 | Boğaz geçidi _[harita: deniz yolu (yalnız title)]_ | —(yok) | —(yok) | Evet |
| 1225 | veri/harita.json:636 | Selanik deniz yolu _[harita: deniz yolu (yalnız title)]_ | —(yok) | —(yok) | Evet |
| | **veri/oyun_verisi.json** | | | | |
| 1226 | veri/oyun_verisi.json:18 | yüz kişilik bölük _[sabit: asker birimi (arayüzde gösterilmiyor)]_ | —(yok) | —(yok) | Evet |
| 1227 | veri/oyun_verisi.json:23 | Edirne ve Trakya _[il adı]_ | —(yok) | —(yok) | Evet |
| 1228 | veri/oyun_verisi.json:23 | Edirne _[il kısa adı (harita etiketi)]_ | —(yok) | —(yok) | Evet |
| 1229 | veri/oyun_verisi.json:34 | Gelibolu _[il adı]_ | —(yok) | —(yok) | Evet |
| 1230 | veri/oyun_verisi.json:45 | Filibe _[il adı]_ | —(yok) | —(yok) | Evet |
| 1231 | veri/oyun_verisi.json:55 | Sofya _[il adı]_ | —(yok) | —(yok) | Evet |
| 1232 | veri/oyun_verisi.json:65 | Niğbolu ve Tuna boyu _[il adı]_ | —(yok) | —(yok) | Evet |
| 1233 | veri/oyun_verisi.json:65 | Niğbolu _[il kısa adı (harita etiketi)]_ | —(yok) | —(yok) | Evet |
| 1234 | veri/oyun_verisi.json:75 | Silistre ve Dobruca _[il adı]_ | —(yok) | —(yok) | Evet |
| 1235 | veri/oyun_verisi.json:75 | Silistre _[il kısa adı (harita etiketi)]_ | —(yok) | —(yok) | Evet |
| 1236 | veri/oyun_verisi.json:85 | Üsküp uçları _[il adı]_ | —(yok) | —(yok) | Kısmen: ‘uç beyi’ = sınır beyi; açıklanmıyor |
| 1237 | veri/oyun_verisi.json:85 | Üsküp _[il kısa adı (harita etiketi)]_ | —(yok) | —(yok) | Evet |
| 1238 | veri/oyun_verisi.json:95 | Serez ve Makedonya _[il adı]_ | —(yok) | —(yok) | Evet |
| 1239 | veri/oyun_verisi.json:95 | Serez _[il kısa adı (harita etiketi)]_ | —(yok) | —(yok) | Evet |
| 1240 | veri/oyun_verisi.json:105 | Selanik _[il adı]_ | —(yok) | —(yok) | Evet |
| 1241 | veri/oyun_verisi.json:115 | Tırhala (Tesalya) _[il adı]_ | —(yok) | —(yok) | Evet |
| 1242 | veri/oyun_verisi.json:115 | Tırhala _[il kısa adı (harita etiketi)]_ | —(yok) | —(yok) | Evet |
| 1243 | veri/oyun_verisi.json:125 | Bursa _[il adı]_ | —(yok) | —(yok) | Evet |
| 1244 | veri/oyun_verisi.json:136 | Kocaeli (İzmit) _[il adı]_ | —(yok) | —(yok) | Evet |
| 1245 | veri/oyun_verisi.json:136 | Kocaeli _[il kısa adı (harita etiketi)]_ | —(yok) | —(yok) | Evet |
| 1246 | veri/oyun_verisi.json:146 | Karesi (Balıkesir) _[il adı]_ | —(yok) | —(yok) | Evet |
| 1247 | veri/oyun_verisi.json:146 | Karesi _[il kısa adı (harita etiketi)]_ | —(yok) | —(yok) | Evet |
| 1248 | veri/oyun_verisi.json:156 | Sultanönü (Eskişehir) _[il adı]_ | —(yok) | —(yok) | Evet |
| 1249 | veri/oyun_verisi.json:156 | Sultanönü _[il kısa adı (harita etiketi)]_ | —(yok) | —(yok) | Evet |
| 1250 | veri/oyun_verisi.json:166 | Bolu _[il adı]_ | —(yok) | —(yok) | Evet |
| 1251 | veri/oyun_verisi.json:176 | Ankara _[il adı]_ | —(yok) | —(yok) | Evet |
| 1252 | veri/oyun_verisi.json:186 | Amasya _[il adı]_ | —(yok) | —(yok) | Evet |
| 1253 | veri/oyun_verisi.json:196 | Tokat ve Sivas _[il adı]_ | —(yok) | —(yok) | Evet |
| 1254 | veri/oyun_verisi.json:196 | Sivas _[il kısa adı (harita etiketi)]_ | —(yok) | —(yok) | Evet |
| 1255 | veri/oyun_verisi.json:305 | Çanakkale Boğazı _[boğaz]_ | —(yok) | —(yok) | Evet |
| 1256 | veri/oyun_verisi.json:313 | İstanbul Boğazı _[boğaz]_ | —(yok) | —(yok) | Evet |
| 1257 | veri/oyun_verisi.json:446 | Vezir _[makam]_ | —(yok) | —(yok) | Evet |
| 1258 | veri/oyun_verisi.json:452 | Her yönetim puanı geliri %3 artırır. _[makam etkisi]_ | —(yok) | —(yok) | Evet |
| 1259 | veri/oyun_verisi.json:456 | Kazasker _[makam]_ | —(yok) | —(yok) | Kısmen: makam/kurum adı; etkisi yalnız Saray sekmesinde |
| 1260 | veri/oyun_verisi.json:463 | Ulema desteğini besler; ilmi yüksekse fetva eşiğini düşürür. _[makam etkisi]_ | —(yok) | —(yok) | Kısmen: ‘fetva’ koşulu yalnız esir penceresinde |
| 1261 | veri/oyun_verisi.json:467 | Beylerbeyi _[makam]_ | —(yok) | —(yok) | Kısmen: makam/kurum adı; etkisi yalnız Saray sekmesinde |
| 1262 | veri/oyun_verisi.json:475 | Her savaş puanı muharebe gücünü %2 artırır. _[makam etkisi]_ | —(yok) | —(yok) | Evet |
| 1263 | veri/oyun_verisi.json:479 | Subaşı _[makam]_ | —(yok) | —(yok) | Kısmen: makam/kurum adı; etkisi yalnız Saray sekmesinde |
| 1264 | veri/oyun_verisi.json:486 | Tertiplerini hızlandırır, sana kurulan tertipleri açığa çıkarır. _[makam etkisi]_ | —(yok) | —(yok) | Kısmen: ‘tertip’ = gizli plan/komplo; tanımı yok |
| 1265 | veri/oyun_verisi.json:491 | Sadık _[özellik]_ | —(yok) | —(yok) | Evet |
| 1266 | veri/oyun_verisi.json:492 | Efendisini kolay bırakmaz; sadakati yavaş değişir. _[özellik açıklaması (yalnız title ipucu)]_ | —(yok) | —(yok) | Evet |
| 1267 | veri/oyun_verisi.json:492 | kolay _[şehzade yolu zorluğu]_ | —(yok) | —(yok) | Evet |
| 1268 | veri/oyun_verisi.json:495 | Dönek _[özellik]_ | —(yok) | —(yok) | Evet |
| 1269 | veri/oyun_verisi.json:496 | Rüzgâra göre saf tutar; sadakati oynaktır. _[özellik açıklaması (yalnız title ipucu)]_ | —(yok) | —(yok) | Kısmen: ‘saf tutmak’ = taraf olmak; deyim |
| 1270 | veri/oyun_verisi.json:499 | Hırslı _[özellik]_ | —(yok) | —(yok) | Evet |
| 1271 | veri/oyun_verisi.json:500 | Makam ister; makamsız kalırsa küser. _[özellik açıklaması (yalnız title ipucu)]_ | —(yok) | —(yok) | Evet |
| 1272 | veri/oyun_verisi.json:503 | Tamahkâr _[özellik]_ | —(yok) | —(yok) | Evet |
| 1273 | veri/oyun_verisi.json:504 | İhsana ve dolu hazineye düşkündür. _[özellik açıklaması (yalnız title ipucu)]_ | —(yok) | —(yok) | Evet |
| 1274 | veri/oyun_verisi.json:507 | Gazi _[özellik]_ | —(yok) | —(yok) | Evet |
| 1275 | veri/oyun_verisi.json:508 | Gaza ister; Hristiyan güçlerle ahitten hoşlanmaz. _[özellik açıklaması (yalnız title ipucu)]_ | —(yok) | —(yok) | Kısmen: ‘ahit’ = antlaşma; tanımı yok |
| 1276 | veri/oyun_verisi.json:511 | Dindar _[özellik]_ | —(yok) | —(yok) | Evet |
| 1277 | veri/oyun_verisi.json:512 | Ulemanın sözüne bakar; kardeş kanını unutmaz. _[özellik açıklaması (yalnız title ipucu)]_ | —(yok) | —(yok) | Evet |
| 1278 | veri/oyun_verisi.json:515 | Kindar _[özellik]_ | —(yok) | —(yok) | Evet |
| 1279 | veri/oyun_verisi.json:516 | Hatırı da kini de uzun sürer. _[özellik açıklaması (yalnız title ipucu)]_ | —(yok) | —(yok) | Kısmen: ‘hatır’ = iyilik puanı; sayısı hiçbir yerde görünmüyor |
| 1280 | veri/oyun_verisi.json:519 | Temkinli _[özellik]_ | —(yok) | —(yok) | Evet |
| 1281 | veri/oyun_verisi.json:520 | Güçlü olanın yanında durur. _[özellik açıklaması (yalnız title ipucu)]_ | —(yok) | —(yok) | Evet |
| 1282 | veri/oyun_verisi.json:523 | Mağrur _[özellik]_ | —(yok) | —(yok) | Evet |
| 1283 | veri/oyun_verisi.json:524 | Baş eğmeyi sevmez; zayıf hükümdarı tanımaz. _[özellik açıklaması (yalnız title ipucu)]_ | —(yok) | —(yok) | Evet |
| 1284 | veri/oyun_verisi.json:527 | Halkın adamı _[özellik]_ | —(yok) | —(yok) | Evet |
| 1285 | veri/oyun_verisi.json:528 | Halkın desteğine bakar; saray erkânıyla arası soğuktur. _[özellik açıklaması (yalnız title ipucu)]_ | —(yok) | —(yok) | Evet |
| 1286 | veri/oyun_verisi.json:531 | Cömert _[özellik]_ | —(yok) | —(yok) | Evet |
| 1287 | veri/oyun_verisi.json:532 | İhsanları daha çok gönül alır. _[özellik açıklaması (yalnız title ipucu)]_ | —(yok) | —(yok) | Evet |
| 1288 | veri/oyun_verisi.json:536 | Zevke düşkün _[özellik]_ | —(yok) | —(yok) | Evet |
| 1289 | veri/oyun_verisi.json:537 | Dirayetli veziri ölünce işleri bırakmaya meyleder. _[özellik açıklaması (yalnız title ipucu)]_ | —(yok) | —(yok) | Evet |
| 1290 | veri/oyun_verisi.json:541 | Sulhsever _[özellik]_ | —(yok) | —(yok) | Evet |
| 1291 | veri/oyun_verisi.json:542 | Elçileri daha iyi karşılanır; gaziler ondan uzak durur. _[özellik açıklaması (yalnız title ipucu)]_ | —(yok) | —(yok) | Evet |
| 1292 | veri/oyun_verisi.json:546 | Sabırlı _[özellik]_ | —(yok) | —(yok) | Evet |
| 1293 | veri/oyun_verisi.json:547 | Yenilgiden sonra meşruiyeti daha az sarsılır. _[özellik açıklaması (yalnız title ipucu)]_ | —(yok) | —(yok) | Evet |
| 1294 | veri/oyun_verisi.json:551 | Adil _[özellik]_ | —(yok) | —(yok) | Evet |
| 1295 | veri/oyun_verisi.json:552 | Divanı halkı ve ulemayı daha çok memnun eder. _[özellik açıklaması (yalnız title ipucu)]_ | —(yok) | —(yok) | Kısmen: ‘divan’ hem sekme, hem eylem türü, hem ‘divan kur’ eylemi; üç anlam |
| 1296 | veri/oyun_verisi.json:556 | Sert _[özellik]_ | —(yok) | —(yok) | Evet |
| 1297 | veri/oyun_verisi.json:557 | Akıncı ve halk sever; köklü beyler ve vezirler ondan çekinir. _[özellik açıklaması (yalnız title ipucu)]_ | —(yok) | —(yok) | Evet |
| 1298 | veri/oyun_verisi.json:561 | Gazi şehzade _[özellik]_ | —(yok) | —(yok) | Evet |
| 1299 | veri/oyun_verisi.json:562 | Akınları daha çok ganimet getirir. _[özellik açıklaması (yalnız title ipucu)]_ | —(yok) | —(yok) | Evet |
| 1300 | veri/oyun_verisi.json:566 | Gururlu _[özellik]_ | —(yok) | —(yok) | Evet |
| 1301 | veri/oyun_verisi.json:567 | Ağabeyliğine güvenir; ahit teklifleri daha zor kabul görür. _[özellik açıklaması (yalnız title ipucu)]_ | —(yok) | —(yok) | Kısmen: ‘ahit’ = antlaşma; tanımı yok |
| 1302 | veri/oyun_verisi.json:574 | Uçlara akın serbestliği _[siyaset]_ | —(yok) | —(yok) | Kısmen: ‘uç beyi’ = sınır beyi; açıklanmıyor |
| 1303 | veri/oyun_verisi.json:575 | Akıncı beyleri sınırı dilediği gibi vurur. Gaziler ve uç beyleri memnun olur; Hristiyan komşular düşmanlaşır. _[siyaset açıklaması]_ | —(yok) | —(yok) | Kısmen: ‘uç beyi’ = sınır beyi; açıklanmıyor |
| 1304 | veri/oyun_verisi.json:596 | Ahde vefa _[siyaset]_ | —(yok) | —(yok) | Kısmen: ‘ahit’ = antlaşma; tanımı yok |
| 1305 | veri/oyun_verisi.json:597 | Hristiyan komşularla yapılan ahitler titizlikle korunur. Elçiler ve tüccarlar memnun olur; gaziler homurdanır. _[siyaset açıklaması]_ | —(yok) | —(yok) | Kısmen: ‘ahit’ = antlaşma; tanımı yok |
| 1306 | veri/oyun_verisi.json:617 | Kapıkulunu güçlendir _[siyaset]_ | —(yok) | —(yok) | Kısmen: makam/kurum adı; etkisi yalnız Saray sekmesinde |
| 1307 | veri/oyun_verisi.json:618 | Ulufeli kapıkulu askeri çoğaltılır. Ordu daha iyi dövüşür ama bakımı artar; uç beyleri merkezin güçlenmesinden hoşlanmaz. _[siyaset açıklaması]_ | —(yok) | —(yok) | Kısmen: ‘ulufe’ = asker maaşı; tanımı yok |
| 1308 | veri/oyun_verisi.json:634 | Beylere geniş tımar _[siyaset]_ | —(yok) | —(yok) | Kısmen: dönem terimi; açıklanmıyor |
| 1309 | veri/oyun_verisi.json:635 | Beylere bol tımar dağıtılır. Beyler bağlanır; hazineye giren gelir azalır. _[siyaset açıklaması]_ | —(yok) | —(yok) | Kısmen: dönem terimi; açıklanmıyor |
| 1310 | veri/oyun_verisi.json:651 | Vakıf muafiyetleri _[siyaset]_ | —(yok) | —(yok) | Evet |
| 1311 | veri/oyun_verisi.json:652 | Medrese ve zaviye vakıfları vergiden muaf tutulur. Ulema desteği artar; gelir azalır. _[siyaset açıklaması]_ | —(yok) | —(yok) | Evet |
| 1312 | veri/oyun_verisi.json:668 | Olağanüstü avarız _[siyaset]_ | —(yok) | —(yok) | Kısmen: dönem terimi; açıklanmıyor |
| 1313 | veri/oyun_verisi.json:669 | Savaş bahanesiyle sürekli ek vergi toplanır. Hazine dolar; halk ezilir, illerde huzursuzluk artar. _[siyaset açıklaması]_ | —(yok) | —(yok) | Evet |
| 1314 | veri/oyun_verisi.json:688 | Ahilere ve esnafa berat _[siyaset]_ | —(yok) | —(yok) | Evet |
| 1315 | veri/oyun_verisi.json:689 | Şehirlerin esnafına ve ahilerine ayrıcalık tanınır. Halk ve tüccarlar memnun olur; gelir biraz azalır. _[siyaset açıklaması]_ | —(yok) | —(yok) | Evet |
| 1316 | veri/oyun_verisi.json:711 | Rençbere ve garibe arka çık _[siyaset]_ | —(yok) | —(yok) | Evet |
| 1317 | veri/oyun_verisi.json:712 | Köylünün ve yoksulun şikâyeti beyin sözünün önüne konur. Halk bağlanır; ulema ve köklü beyler soğur. _[siyaset açıklaması]_ | —(yok) | —(yok) | Evet |
| 1318 | veri/oyun_verisi.json:733 | Çelebi (kolay) _[zorluk]_ | —(yok) | —(yok) | Evet |
| 1319 | veri/oyun_verisi.json:739 | Şehzade (olağan) _[zorluk]_ | —(yok) | —(yok) | Evet |
| 1320 | veri/oyun_verisi.json:745 | Padişah (zor) _[zorluk]_ | —(yok) | —(yok) | Evet |
| 1321 | veri/oyun_verisi.json:754 | Emir Süleyman _[şehzade]_ | —(yok) | —(yok) | Evet |
| 1322 | veri/oyun_verisi.json:758 | Edirne'de hazine, arşiv ve vezirler onda. Bizans ve Venedik'le masaya oturabilir; ama gazilerin gözünde tavizci bir beyefendi ve Rumeli'nin yarısı aslında uç beylerinin. _[şehzade tanıtımı]_ | —(yok) | —(yok) | Kısmen: ‘uç beyi’ = sınır beyi; açıklanmıyor |
| 1323 | veri/oyun_verisi.json:758 | Venedik _[aktör adı (disguc)]_ | —(yok) | —(yok) | Evet |
| 1324 | veri/oyun_verisi.json:814 | Çelebi Mehmed _[şehzade]_ | —(yok) | —(yok) | Evet |
| 1325 | veri/oyun_verisi.json:817 | orta _[şehzade yolu zorluğu]_ | —(yok) | —(yok) | Evet |
| 1326 | veri/oyun_verisi.json:818 | Amasya-Tokat'ın Türkmen beyleri arasında küçük başlar, yavaş büyür. Sabrı, lalası Bayezid Paşa ve sağlam müttefikleri en büyük sermayesi. _[şehzade tanıtımı]_ | —(yok) | —(yok) | Evet |
| 1327 | veri/oyun_verisi.json:865 | Musa Çelebi _[şehzade]_ | —(yok) | —(yok) | Evet |
| 1328 | veri/oyun_verisi.json:868 | zor (yüksek risk) _[şehzade yolu zorluğu]_ | —(yok) | —(yok) | Evet |
| 1329 | veri/oyun_verisi.json:869 | Ankara'da babasıyla esir düşmüş, topraksız bir emanet şehzade. Kozu Rumeli'nin uç beyleri, Eflak ve Şeyh Bedreddin; ya hep ya hiç. _[şehzade tanıtımı]_ | —(yok) | —(yok) | Kısmen: ‘uç beyi’ = sınır beyi; açıklanmıyor |
| 1330 | veri/oyun_verisi.json:869 | Şeyh Bedreddin _[aktör adı (ulema)]_ | —(yok) | —(yok) | Evet |
| 1331 | veri/oyun_verisi.json:911 | İsa Çelebi _[şehzade]_ | —(yok) | —(yok) | Evet |
| 1332 | veri/oyun_verisi.json:914 | çok zor _[şehzade yolu zorluğu]_ | —(yok) | —(yok) | Evet |
| 1333 | veri/oyun_verisi.json:915 | Bursa onda ama dört yanı rakip. Tarihte ilk düşen o oldu; yazgıyı tersine çevirmek için beyliklerin ve ağabeyinin kapısını çalmak zorunda. _[şehzade tanıtımı]_ | —(yok) | —(yok) | Evet |
| 1334 | veri/oyun_verisi.json:963 | Çandarlı Ali Paşa _[aktör adı (vezir)]_ | —(yok) | —(yok) | Evet |
| 1335 | veri/oyun_verisi.json:1004 | Çandarlı İbrahim Paşa _[aktör adı (vezir)]_ | —(yok) | —(yok) | Evet |
| 1336 | veri/oyun_verisi.json:1047 | Amasyalı Bayezid Paşa _[aktör adı (vezir)]_ | —(yok) | —(yok) | Evet |
| 1337 | veri/oyun_verisi.json:1087 | İmamzade Halil Paşa _[aktör adı (vezir)]_ | —(yok) | —(yok) | Evet |
| 1338 | veri/oyun_verisi.json:1126 | Kör Şah Melik _[aktör adı (vezir)]_ | —(yok) | —(yok) | Evet |
| 1339 | veri/oyun_verisi.json:1166 | Eyne Bey _[aktör adı (bey)]_ | —(yok) | —(yok) | Evet |
| 1340 | veri/oyun_verisi.json:1206 | Yeniçeri Ağası Hasan Ağa _[aktör adı (bey)]_ | —(yok) | —(yok) | Evet |
| 1341 | veri/oyun_verisi.json:1245 | Koyun Musası _[aktör adı (bey)]_ | —(yok) | —(yok) | Evet |
| 1342 | veri/oyun_verisi.json:1286 | Evrenos Bey _[aktör adı (ucbeyi)]_ | —(yok) | —(yok) | Evet |
| 1343 | veri/oyun_verisi.json:1327 | Mihaloğlu Mehmed Bey _[aktör adı (ucbeyi)]_ | —(yok) | —(yok) | Evet |
| 1344 | veri/oyun_verisi.json:1370 | Paşa Yiğit Bey _[aktör adı (ucbeyi)]_ | —(yok) | —(yok) | Evet |
| 1345 | veri/oyun_verisi.json:1410 | Tırhala Beyi Sinan Bey _[aktör adı (bey)]_ | —(yok) | —(yok) | Evet |
| 1346 | veri/oyun_verisi.json:1449 | Sarı Timurtaş Paşa _[aktör adı (bey)]_ | —(yok) | —(yok) | Evet |
| 1347 | veri/oyun_verisi.json:1489 | Timurtaş Paşaoğlu Umur Bey _[aktör adı (bey)]_ | —(yok) | —(yok) | Evet |
| 1348 | veri/oyun_verisi.json:1528 | Mezid Bey _[aktör adı (bey)]_ | —(yok) | —(yok) | Evet |
| 1349 | veri/oyun_verisi.json:1612 | Gebze Kadısı Fazlullah _[aktör adı (ulema)]_ | —(yok) | —(yok) | Evet |
| 1350 | veri/oyun_verisi.json:1654 | Şair Ahmedî _[aktör adı (ulema)]_ | —(yok) | —(yok) | Evet |
| 1351 | veri/oyun_verisi.json:1692 | Bursa tüccarları _[aktör adı (tuccar)]_ | —(yok) | —(yok) | Evet |
| 1352 | veri/oyun_verisi.json:1732 | Edirne ve Gelibolu tüccarları _[aktör adı (tuccar)]_ | —(yok) | —(yok) | Evet |
| 1353 | veri/oyun_verisi.json:1765 | Ceneviz _[aktör adı (disguc)]_ | —(yok) | —(yok) | Evet |
| 1354 | veri/oyun_verisi.json:1772 | Bizans (İmparator Manuel) _[aktör adı (disguc)]_ | —(yok) | —(yok) | Evet |
| 1355 | veri/oyun_verisi.json:1804 | Sırbistan (Despot Stefan) _[aktör adı (disguc)]_ | —(yok) | —(yok) | Evet |
| 1356 | veri/oyun_verisi.json:1835 | Eflak (Voyvoda Mircea) _[aktör adı (disguc)]_ | —(yok) | —(yok) | Evet |
| 1357 | veri/oyun_verisi.json:1930 | Karamanoğulları (Mehmed Bey) _[aktör adı (disguc)]_ | —(yok) | —(yok) | Evet |
| 1358 | veri/oyun_verisi.json:1960 | Germiyanoğulları (II. Yakub) _[aktör adı (disguc)]_ | —(yok) | —(yok) | Evet |
| 1359 | veri/oyun_verisi.json:1990 | Candaroğulları (İsfendiyar Bey) _[aktör adı (disguc)]_ | —(yok) | —(yok) | Evet |
| 1360 | veri/oyun_verisi.json:2020 | İzmiroğlu Cüneyd Bey _[aktör adı (disguc)]_ | —(yok) | —(yok) | Evet |
| 1361 | veri/oyun_verisi.json:2052 | Saruhan ve Menteşe beyleri _[aktör adı (disguc)]_ | —(yok) | —(yok) | Evet |
| 1362 | veri/oyun_verisi.json:2081 | Dulkadıroğulları (Nasıreddin Mehmed) _[aktör adı (disguc)]_ | —(yok) | —(yok) | Evet |
| 1363 | veri/oyun_verisi.json:2114 | Edirne'de düzen _[hedef (suleyman)]_ | —(yok) | —(yok) | Evet |
| 1364 | veri/oyun_verisi.json:2115 | Divanın dört makamından en az üçünü doldur. _[hedef açıklaması]_ | —(yok) | —(yok) | Kısmen: ‘divan’ hem sekme, hem eylem türü, hem ‘divan kur’ eylemi; üç anlam |
| 1365 | veri/oyun_verisi.json:2130 | Masada kazan _[hedef (suleyman)]_ | —(yok) | —(yok) | Evet |
| 1366 | veri/oyun_verisi.json:2131 | Hristiyan güçlerden en az ikisiyle ahit ya da evlilik bağı kur. _[hedef açıklaması]_ | —(yok) | —(yok) | Kısmen: ‘ahit’ = antlaşma; tanımı yok |
| 1367 | veri/oyun_verisi.json:2160 | Uçları dizginle _[hedef (suleyman)]_ | —(yok) | —(yok) | Kısmen: ‘uç beyi’ = sınır beyi; açıklanmıyor |
| 1368 | veri/oyun_verisi.json:2161 | Evrenos, Paşa Yiğit ve Mihaloğlu aynı anda senin safında olsun. _[hedef açıklaması]_ | —(yok) | —(yok) | Kısmen: ‘saf tutmak’ = taraf olmak; deyim |
| 1369 | veri/oyun_verisi.json:2186 | Ata tahtı Bursa _[hedef (suleyman)]_ | —(yok) | —(yok) | Evet |
| 1370 | veri/oyun_verisi.json:2187 | Bursa'yı ele geçir. _[hedef açıklaması]_ | —(yok) | —(yok) | Evet |
| 1371 | veri/oyun_verisi.json:2210 | Anadolu yakası _[hedef (suleyman)]_ | —(yok) | —(yok) | Evet |
| 1372 | veri/oyun_verisi.json:2211 | Anadolu'da en az dört il tut. _[hedef açıklaması]_ | —(yok) | —(yok) | Evet |
| 1373 | veri/oyun_verisi.json:2232 | Gaziye gönül _[hedef (suleyman)]_ | —(yok) | —(yok) | Evet |
| 1374 | veri/oyun_verisi.json:2233 | Gazi meşruiyetini 55'e çıkar. _[hedef açıklaması]_ | —(yok) | —(yok) | Evet |
| 1375 | veri/oyun_verisi.json:2256 | Son rakip _[hedef (suleyman)]_ | —(yok) | —(yok) | Evet |
| 1376 | veri/oyun_verisi.json:2257 | Hayatta yalnız bir kardeşin kalsın. _[hedef açıklaması]_ | —(yok) | —(yok) | Evet |
| 1377 | veri/oyun_verisi.json:2272 | İki yakanın emiri _[hedef (suleyman)]_ | —(yok) | —(yok) | Evet |
| 1378 | veri/oyun_verisi.json:2273 | On dört il tut. _[hedef açıklaması]_ | —(yok) | —(yok) | Evet |
| 1379 | veri/oyun_verisi.json:2296 | Rum'u derle _[hedef (mehmed)]_ | —(yok) | —(yok) | Evet |
| 1380 | veri/oyun_verisi.json:2297 | Amasya ve Tokat-Sivas elinde olsun, Mezid Bey safına geçsin. _[hedef açıklaması]_ | —(yok) | —(yok) | Kısmen: ‘saf tutmak’ = taraf olmak; deyim |
| 1381 | veri/oyun_verisi.json:2322 | Ankara kapısı _[hedef (mehmed)]_ | —(yok) | —(yok) | Evet |
| 1382 | veri/oyun_verisi.json:2323 | Ankara'yı al. _[hedef açıklaması]_ | —(yok) | —(yok) | Evet |
| 1383 | veri/oyun_verisi.json:2340 | Dulkadır dünürü _[hedef (mehmed)]_ | —(yok) | —(yok) | Evet |
| 1384 | veri/oyun_verisi.json:2341 | Dulkadıroğulları ile evlilik ya da ahit bağı kur. _[hedef açıklaması]_ | —(yok) | —(yok) | Kısmen: ‘ahit’ = antlaşma; tanımı yok |
| 1385 | veri/oyun_verisi.json:2364 | Bursa'da cülus _[hedef (mehmed)]_ | —(yok) | —(yok) | Evet |
| 1386 | veri/oyun_verisi.json:2365 | Bursa'yı al ve hükümdarlığını ilan et. _[hedef açıklaması]_ | —(yok) | —(yok) | Evet |
| 1387 | veri/oyun_verisi.json:2390 | Anadolu'yu topla _[hedef (mehmed)]_ | —(yok) | —(yok) | Evet |
| 1388 | veri/oyun_verisi.json:2391 | Anadolu'da en az yedi il tut. _[hedef açıklaması]_ | —(yok) | —(yok) | Evet |
| 1389 | veri/oyun_verisi.json:2415 | Beylikleri yatıştır _[hedef (mehmed)]_ | —(yok) | —(yok) | Evet |
| 1390 | veri/oyun_verisi.json:2416 | Anadolu beyliklerinden en az ikisiyle ahit ya da evlilik bağı kur. _[hedef açıklaması]_ | —(yok) | —(yok) | Kısmen: ‘ahit’ = antlaşma; tanımı yok |
| 1391 | veri/oyun_verisi.json:2441 | Boğazı aç _[hedef (mehmed)]_ | —(yok) | —(yok) | Evet |
| 1392 | veri/oyun_verisi.json:2442 | Gemi verecek bir dost bul ya da Gelibolu'yu al. _[hedef açıklaması]_ | —(yok) | —(yok) | Evet |
| 1393 | veri/oyun_verisi.json:2458 | Rumeli'ye ayak bas _[hedef (mehmed)]_ | —(yok) | —(yok) | Evet |
| 1394 | veri/oyun_verisi.json:2459 | Rumeli'de bir il tut. _[hedef açıklaması]_ | —(yok) | —(yok) | Evet |
| 1395 | veri/oyun_verisi.json:2483 | Emanetten çık _[hedef (musa)]_ | —(yok) | —(yok) | Kısmen: ‘emanet’ = rehine tutulma; iç terim |
| 1396 | veri/oyun_verisi.json:2484 | Kendi adına bir il tut. _[hedef açıklaması]_ | —(yok) | —(yok) | Evet |
| 1397 | veri/oyun_verisi.json:2501 | Tuna'nın ötesi _[hedef (musa)]_ | —(yok) | —(yok) | Evet |
| 1398 | veri/oyun_verisi.json:2502 | Eflak ile ahit ya da evlilik bağı kur. _[hedef açıklaması]_ | —(yok) | —(yok) | Kısmen: ‘ahit’ = antlaşma; tanımı yok |
| 1399 | veri/oyun_verisi.json:2526 | Akıncının gönlü _[hedef (musa)]_ | —(yok) | —(yok) | Kısmen: ‘gönül’ = bağlılık/sadakat; aynı kavrama üç ad (gönül, bağlılık, sadakat) |
| 1400 | veri/oyun_verisi.json:2527 | Mihaloğlu Mehmed Bey'i safına kat. _[hedef açıklaması]_ | —(yok) | —(yok) | Kısmen: ‘saf tutmak’ = taraf olmak; deyim |
| 1401 | veri/oyun_verisi.json:2547 | Uç beyleri safında _[hedef (musa)]_ | —(yok) | —(yok) | Kısmen: ‘saf tutmak’ = taraf olmak; deyim |
| 1402 | veri/oyun_verisi.json:2548 | Evrenos, Paşa Yiğit, Mihaloğlu ve Sinan Bey'den en az üçü senin safında olsun. _[hedef açıklaması]_ | —(yok) | —(yok) | Kısmen: ‘saf tutmak’ = taraf olmak; deyim |
| 1403 | veri/oyun_verisi.json:2575 | Edirne tahtı _[hedef (musa)]_ | —(yok) | —(yok) | Evet |
| 1404 | veri/oyun_verisi.json:2576 | Edirne'yi al. _[hedef açıklaması]_ | —(yok) | —(yok) | Evet |
| 1405 | veri/oyun_verisi.json:2599 | Şeyhin duası _[hedef (musa)]_ | —(yok) | —(yok) | Evet |
| 1406 | veri/oyun_verisi.json:2600 | Şeyh Bedreddin'i kazasker yap. _[hedef açıklaması]_ | —(yok) | —(yok) | Kısmen: makam/kurum adı; etkisi yalnız Saray sekmesinde |
| 1407 | veri/oyun_verisi.json:2620 | Kostantiniyye kapısında _[hedef (musa)]_ | —(yok) | —(yok) | Evet |
| 1408 | veri/oyun_verisi.json:2621 | Edirne ve Gelibolu elindeyken en az altmış bölük asker topla. _[hedef açıklaması]_ | —(yok) | —(yok) | Evet |
| 1409 | veri/oyun_verisi.json:2648 | İki yakanın sahibi _[hedef (musa)]_ | —(yok) | —(yok) | Evet |
| 1410 | veri/oyun_verisi.json:2649 | Rumeli'de altı, Anadolu'da bir il tut. _[hedef açıklaması]_ | —(yok) | —(yok) | Evet |
| 1411 | veri/oyun_verisi.json:2674 | Bursa'yı tut _[hedef (isa)]_ | —(yok) | —(yok) | Evet |
| 1412 | veri/oyun_verisi.json:2675 | 1404 güzünde Bursa hâlâ elinde olsun. _[hedef açıklaması]_ | —(yok) | —(yok) | Evet |
| 1413 | veri/oyun_verisi.json:2699 | Beylerle omuz omuza _[hedef (isa)]_ | —(yok) | —(yok) | Evet |
| 1414 | veri/oyun_verisi.json:2724 | Sikke ve hutbe _[hedef (isa)]_ | —(yok) | —(yok) | Kısmen: hutbe/sikke/tâbi dönem terimi; açıklanmıyor |
| 1415 | veri/oyun_verisi.json:2725 | Hükümdarlığını ilan et. _[hedef açıklaması]_ | —(yok) | —(yok) | Evet |
| 1416 | veri/oyun_verisi.json:2743 | Sultanönü ve Kocaeli _[hedef (isa)]_ | —(yok) | —(yok) | Evet |
| 1417 | veri/oyun_verisi.json:2744 | Eskişehir ve Kocaeli'yi al. _[hedef açıklaması]_ | —(yok) | —(yok) | Evet |
| 1418 | veri/oyun_verisi.json:2762 | Mehmed'i durdur _[hedef (isa)]_ | —(yok) | —(yok) | Evet |
| 1419 | veri/oyun_verisi.json:2763 | Çelebi Mehmed'e karşı bir muharebe kazan. _[hedef açıklaması]_ | —(yok) | —(yok) | Evet |
| 1420 | veri/oyun_verisi.json:2784 | Batı Anadolu senin _[hedef (isa)]_ | —(yok) | —(yok) | Evet |
| 1421 | veri/oyun_verisi.json:2785 | Bursa, Karesi, Kocaeli, Eskişehir ve Bolu elinde olsun. _[hedef açıklaması]_ | —(yok) | —(yok) | Evet |
| 1422 | veri/oyun_verisi.json:2812 | Yazgıyı çevir _[hedef (isa)]_ | —(yok) | —(yok) | Evet |
| 1423 | veri/oyun_verisi.json:2813 | 1407 güzünü gör. _[hedef açıklaması]_ | —(yok) | —(yok) | Evet |
| 1424 | veri/oyun_verisi.json:2835 | Anadolu'nun efendisi _[hedef (isa)]_ | —(yok) | —(yok) | Evet |
