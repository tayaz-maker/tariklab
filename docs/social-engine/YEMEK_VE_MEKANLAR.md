# Nerede yenir, hangi kapı ne işe yarar

Bu dosyayı elle değiştirme. Haritalardan ve komşuların işlerinden okunur:
`node --experimental-strip-types --no-warnings src/games/social-engine/tests/mekan-denetim.ts --yaz`.
`tests/karin.test.ts` aynı denetimi kural olarak tutar: işe yaramayan kapı, yemeksiz semt, uzak bakkal yazılamaz.

**Özet.** 47 yer, girilen 433 kapı: 144 yemek ve erzak, 84 dükkân, 135 hizmet, 19 keyif, 48 ev, 3 kiralık dükkân.
İşlevsiz kapı: **0**. Bu denetimin başında (31 Aralık 2026) 85 dükkânda müşteri yalnız konuşabiliyordu, bir oda bomboştu.

**Kural.** Her semtte en az bir sıcak yemek yeri, her gün açık bir bakkal, sabaha kadar açık bir pencere. İki caddenin en uzak ucundan yürüyerek kaç dakika tuttuğu tabloda.
Parası olmayan pencerede askıdan ekmek alır (Varşova'da ortak buzdolabı), günde bir kere.

| Yer | Sıcak yemek (öğlen) | Bakkal | Gece penceresi | Nerede yenir |
|---|---|---|---|---|
| Daramcık | en çok 9 dk | 07:30–23:00, en çok 25 dk | 24 saat, en çok 16 dk | Tulumba Büfe (24 saat); Çarşı Bakkalı (07:30–23:00); Balıkçı (08:00–18:30); Karabatak Çay Ocağı (07:00–23:30); Has Fırın (05:30–13:30); Rıhtım Lokantası (10:30–22:00); Gözlemeci (08:00–17:30); Simitçi (06:30–11:00) |
| Kadıköy | en çok 13 dk | 08:00–23:50, en çok 26 dk | 24 saat, en çok 28 dk | Gece büfesi (24 saat); Nimet Turşuları (09:30–20:30); Küpeşte (18:00–01:30); Balık Pazarı mezadı (05:00–20:00); Gececi Büfe (08:00–23:50); Fikret'in Çay Bahçesi (07:00–23:30); Öğrenci Lokantası (10:00–22:30); Simitçi (06:30–11:00) |
| Çankaya | en çok 19 dk | 07:00–23:00, en çok 26 dk | 24 saat, en çok 27 dk | Gece büfesi (24 saat); İkramcı Yaşar (11:00–02:30); Dut Bakkalı (07:00–23:00); İki Şeker Çay Evi (07:00–23:00); İkinci Tabak (10:00–22:00); Simitçi (06:00–17:00) |
| Ulus | en çok 19 dk | 07:00–23:00, en çok 26 dk | 24 saat, en çok 23 dk | Gece büfesi (24 saat); Peron Bakkalı (07:00–23:00); Semaveraltı (07:00–23:00); Sulu Tencere (10:00–22:00); Simitçi (06:00–18:00) |
| Keçiören | en çok 18 dk | 07:00–23:00, en çok 27 dk | 24 saat, en çok 25 dk | Gece büfesi (24 saat); Altı Tabak Gece Çorbacısı (22:00–06:00); Kestirme Bakkalı (07:00–23:00); Kıtlama Çay Evi (07:00–23:00); Altı Tabak (10:00–22:00); Simitçi (06:00–17:00) |
| Yenimahalle | en çok 12 dk | 07:00–23:00, en çok 17 dk | 24 saat, en çok 30 dk | Gece büfesi (24 saat); Atatürk Orman Çiftliği (08:00–22:00); Ostim Küçük Sanayi (07:30–19:00); Ankara Toptancı Hali (03:00–14:00); Sepetsiz Bakkal (07:00–23:00); Dem Payı (07:00–23:00); Kepçelik (10:00–22:00); Simitçi (06:00–17:00) |
| Mamak | en çok 17 dk | 07:00–23:00, en çok 26 dk | 24 saat, en çok 26 dk | Gece büfesi (24 saat); Hüseyin Gazi Cemevi (19:00–22:00); Yamaç Bostanı ve Tandırı (07:00–19:00); Veresiye Bakkalı (07:00–23:00); İnce Belli (07:00–23:00); Az Daha Lokantası (10:00–22:00); Simitçi (06:00–17:00) |
| Etimesgut | en çok 18 dk | 07:00–23:00, en çok 25 dk | 24 saat, en çok 29 dk | Gece büfesi (24 saat); Bir Ekmek Bakkalı (07:00–23:00); Mavi Kaşık (07:00–23:00); Açık Tencere (10:00–22:00); Simitçi (06:00–17:00) |
| Sincan | en çok 19 dk | 07:00–23:00, en çok 26 dk | 24 saat, en çok 27 dk | Gece büfesi (24 saat); Paydos’un Gece Çorbacısı (22:00–08:00); Organize Sanayi Yemekhanesi (05:30–23:30); Öteki Bakkal (07:00–23:00); Son Dem (07:00–23:00); Paydos Sofrası (10:00–22:00); Simitçi (06:00–17:00) |
| Gölbaşı | en çok 20 dk | 07:00–23:00, en çok 17 dk | 24 saat, en çok 24 dk | Gece büfesi (24 saat); İki Kılçık’ın göl sofrası (17:00–00:00); İnce Misina’nın olta başı (06:00–21:00); Saz Bakkal (07:00–23:00); Rüzgârlık Çay Evi (07:00–23:00); Tava Tava (10:00–22:00); Simitçi (06:00–17:00) |
| Konak | en çok 13 dk | 07:00–23:00, en çok 25 dk | 24 saat, en çok 28 dk | Gece büfesi (24 saat); Ayvalı Kadeh (17:00–01:00); Kızlarağası avlusu (07:00–20:00); Kulplu Sepet (07:00–23:00); İki Kıyı Çay Ocağı (07:00–23:00); Enginar Sapı (10:00–22:00); Gevrekçi (06:00–17:00) |
| Karşıyaka | en çok 28 dk | 07:00–23:00, en çok 26 dk | 24 saat, en çok 22 dk | Gece büfesi (24 saat); Kılçık Meyhanesi (17:00–01:00); İskelede gevrek (06:00–21:00); Zeytin Dalı Bakkalı (07:00–23:00); Kuğu Çay Evi (07:00–23:00); Sakızlı Kabak (10:00–22:00); Gevrekçi (06:00–17:00) |
| Bornova | en çok 20 dk | 07:00–23:00, en çok 21 dk | 24 saat, en çok 25 dk | Gece büfesi (24 saat); Isırık Kumru (10:00–01:00); Aralık Bakkalı (07:00–23:00); İnce Çay (07:00–23:00); Taban Kaldı Ev Yemekleri (10:00–22:00); Gevrekçi (06:00–17:00) |
| Buca | en çok 17 dk | 07:00–23:00, en çok 22 dk | 24 saat, en çok 20 dk | Gece büfesi (24 saat); Keskin Söğüş (11:00–01:00); Yaren Bakkal (07:00–23:00); Çit Çay Ocağı (07:00–23:00); Bir Tas Ev Yemekleri (10:00–22:00); Gevrekçi (06:00–17:00) |
| Bayraklı | en çok 11 dk | 07:00–23:00, en çok 24 dk | 24 saat, en çok 28 dk | Gece büfesi (24 saat); Çekirdek Bakkal (07:00–23:00); İkindi Çayı (07:00–23:00); Tencere Kapağı (10:00–22:00); Gevrekçi (06:00–17:00) |
| Balçova | en çok 20 dk | 07:00–23:00, en çok 21 dk | 24 saat, en çok 21 dk | Gece büfesi (24 saat); Dolu Kepçe öğrenci sırası (11:00–22:00); İki File (07:00–23:00); Demli Ada (07:00–23:00); Dolu Kepçe (10:00–22:00); Gevrekçi (06:00–17:00) |
| Karabağlar | en çok 21 dk | 07:00–23:00, en çok 21 dk | 24 saat, en çok 24 dk | Gece büfesi (24 saat); Çatal Söğüş (17:00–03:00); Son Basamak (07:00–23:00); Topaç Çay Ocağı (07:00–23:00); Üç Kat Sefer Tası (10:00–22:00); Gevrekçi (06:00–17:00) |
| Gaziemir | en çok 24 dk | 07:00–23:00, en çok 21 dk | 24 saat, en çok 23 dk | Gece büfesi (24 saat); Çitlembik Bakkal (07:00–23:00); Paydos Çay Ocağı (07:00–23:00); Sabah Sofrası (10:00–22:00); Gevrekçi (06:00–17:00) |
| Eminönü | en çok 28 dk | 07:00–23:00, en çok 29 dk | 24 saat, en çok 26 dk | Gece büfesi (24 saat); Balık ekmek tekneleri (11:00–22:00); Kiler Bakkalı (07:00–23:00); Demlik Çay Ocağı (07:00–23:00); Kepçe Lokantası (10:00–22:00); Simitçi (06:00–16:00) |
| Sultanahmet | en çok 29 dk | 07:00–23:00, en çok 28 dk | 24 saat, en çok 26 dk | Gece büfesi (24 saat); Kaşık Köfte’nin önü (10:00–22:00); Kese Bakkalı (07:00–23:00); Kulplu Çay Ocağı (07:00–23:00); Kaşık Köfte (10:00–22:00); Simitçi (05:30–15:00) |
| Beyoğlu | en çok 16 dk | 07:00–23:00, en çok 23 dk | 24 saat, en çok 29 dk | Gece büfesi (24 saat); Pasajın içi (10:00–23:00); Kırık Nar (17:00–01:00); Kileraltı Bakkalı (07:00–23:00); Madlen Çay Ocağı (07:00–23:00); Muhabbet Lokantası (10:00–22:00); Simitçi (06:00–16:00) |
| Galata | en çok 16 dk | 07:00–23:00, en çok 28 dk | 24 saat, en çok 18 dk | Gece büfesi (24 saat); Ağ Meyhanesi (17:00–01:00); İskelede poğaça (06:00–16:00); Karaköy Balık Pazarı (07:00–19:00); Çark Bakkalı (07:00–23:00); Paslı Demlik (07:00–23:00); Burgulu Lokanta (10:00–22:00); Simitçi (05:30–15:00) |
| Beşiktaş | en çok 25 dk | 07:00–23:00, en çok 25 dk | 24 saat, en çok 24 dk | Gece büfesi (24 saat); Son Dem (17:00–01:00); İki Yumurta (06:00–15:00); Turnike Bakkalı (07:00–23:00); Köşe Demliği (07:00–23:00); Düz Tabak Lokantası (10:00–22:00); Simitçi (05:30–16:00) |
| Ortaköy | en çok 16 dk | 07:00–23:00, en çok 19 dk | 24 saat, en çok 23 dk | Gece büfesi (24 saat); Köz Patates (11:00–01:00); Maşa Bakkalı (07:00–23:00); Parmak Çay Ocağı (07:00–23:00); Bakla Lokantası (10:00–22:00); Simitçi (06:00–16:00) |
| Bebek | en çok 14 dk | 07:00–23:00, en çok 16 dk | 24 saat, en çok 27 dk | Gece büfesi (24 saat); Çağla Ezmesi (08:00–20:00); Bir Dilim (17:00–01:00); Cebi Bakkal (07:00–23:00); Nöbet Çay Ocağı (07:00–23:00); Misket Lokantası (10:00–22:00); Simitçi (06:00–16:00) |
| Üsküdar | en çok 29 dk | 07:00–23:00, en çok 27 dk | 24 saat, en çok 28 dk | Gece büfesi (24 saat); Çinekop Tava (10:00–22:00); File Bakkalı (07:00–23:00); Vardiya Çay Ocağı (07:00–23:00); Nöbetçi Lokanta (10:00–22:00); Simitçi (05:30–16:00) |
| Kuzguncuk | en çok 28 dk | 07:00–23:00, en çok 23 dk | 24 saat, en çok 27 dk | Gece büfesi (24 saat); Çınarın altında kahvaltı (06:00–16:00); Kürek Balık (11:00–22:00); Sepet Bakkal (07:00–23:00); Durul Çay Ocağı (07:00–23:00); Açık Tencere (10:00–22:00); Simitçi (06:00–16:00) |
| Balat | en çok 19 dk | 07:00–23:00, en çok 18 dk | 24 saat, en çok 24 dk | Gece büfesi (24 saat); Pul’un kıyı tezgâhı (11:00–22:00); Gül Bakkal (07:00–23:00); İnce Çay Ocağı (07:00–23:00); Burma Lokanta (10:00–22:00); Simitçi (06:00–16:00) |
| Karagümrük | en çok 12 dk | 07:00–23:00, en çok 24 dk | 24 saat, en çok 29 dk | Gece büfesi (24 saat); Ağaran’da gece çorbası (17:00–04:00); Elek Bakkal (07:00–23:00); Basamak Çay Ocağı (07:00–23:00); Somun Lokanta (10:00–22:00); Simitçi (06:00–16:00) |
| Büyükada | en çok 23 dk | 07:00–23:00, en çok 24 dk | 24 saat, en çok 16 dk | İskele Büfesi (24 saat); Kuzey’de kış masası (17:00–01:00); Ilgın Bakkal (07:00–23:00); Mil Çay Ocağı (07:00–23:00); Yaz Sofrası (10:00–22:00); Simitçi (06:00–16:00) |
| Şişli | en çok 15 dk | 07:00–23:00, en çok 19 dk | 24 saat, en çok 26 dk | Gece büfesi (24 saat); Taşlık’ta öğle paydosu (10:00–22:00); Dolap Bakkal (07:00–23:00); Süzme Çay Ocağı (07:00–23:00); Taşlık Lokanta (10:00–22:00); Simitçi (06:00–16:00) |
| Mecidiyeköy | en çok 12 dk | 07:00–23:00, en çok 26 dk | 24 saat, en çok 29 dk | Gece büfesi (24 saat); Öğlen’de ayakta servis (07:00–20:00); Viyadük altı pilavı (11:00–16:00); Sepet Bakkaliyesi (07:00–23:00); Kısa Çay Ocağı (07:00–23:00); Güveç Lokantası (10:00–22:00); Lokantacı (08:00–18:00); Simitçi (06:00–16:00) |
| Eyüpsultan | en çok 13 dk | 07:00–23:00, en çok 30 dk | 24 saat, en çok 25 dk | Gece büfesi (24 saat); Demet Bakkal (07:00–23:00); Salkım Çay Ocağı (07:00–23:00); Gül Sofrası (10:00–22:00); Simitçi (06:00–16:00) |
| Ümraniye | en çok 17 dk | 07:00–23:00, en çok 29 dk | 24 saat, en çok 29 dk | Gece büfesi (24 saat); Ufuk Bakkal (07:00–23:00); Yonca Çay Ocağı (07:00–23:00); Tava Lokantası (10:00–22:00); Simitçi (06:00–16:00) |
| Sarıyer | en çok 28 dk | 07:00–23:00, en çok 29 dk | 24 saat, en çok 29 dk | Gece büfesi (24 saat); Yamaç Bakkal (07:00–23:00); Çimen Çay Ocağı (07:00–23:00); Sahan Lokantası (10:00–22:00); Simitçi (06:00–16:00) |
| Gaziosmanpaşa | en çok 15 dk | 07:00–23:00, en çok 30 dk | 24 saat, en çok 29 dk | Gece büfesi (24 saat); Kulp Gece Çorbası (21:00–08:00); Bizim Kat Bakkalı (07:00–23:00); Pul Çay Ocağı (07:00–23:00); Kısmet Lokantası (10:00–22:00); Simitçi (06:00–16:00) |
| Beykoz | en çok 13 dk | 07:00–23:00, en çok 28 dk | 24 saat, en çok 25 dk | Gece büfesi (24 saat); Orsa’da akşam (17:00–01:00); Akşam Bakkalı (07:00–23:00); Çimen Çay Ocağı (07:00–23:00); Çiğdem Lokantası (10:00–22:00); Simitçi (06:00–16:00) |
| Bakırköy | en çok 13 dk | 07:00–23:00, en çok 27 dk | 24 saat, en çok 25 dk | Gece büfesi (24 saat); Saz Balık (17:00–01:00); Salı Bakkalı (07:00–23:00); Telsiz Çay Ocağı (07:00–23:00); Ispanak Lokantası (10:00–22:00); Simitçi (06:00–16:00) |
| Ataşehir | en çok 13 dk | 07:00–23:00, en çok 30 dk | 24 saat, en çok 28 dk | Gece büfesi (24 saat); İçerenköy’de sıcak gözleme (08:00–19:00); Yatık Bakkal (07:00–23:00); Pota Çay Ocağı (07:00–23:00); Yaprak Lokantası (10:00–22:00); Simitçi (06:00–16:00) |
| Emirgan | en çok 16 dk | 07:00–23:00, en çok 29 dk | 24 saat, en çok 20 dk | Gece büfesi (24 saat); İstinye’de Koyda Balık (17:00–01:00); Kardel Bakkalı (07:00–23:00); Çınaraltı (07:00–23:00); Fincan Lokantası (10:00–22:00); Simitçi (06:00–16:00) |
| Stare Miasto | en çok 16 dk | 07:00–23:00, en çok 31 dk | 24 saat, en çok 26 dk | Gece büfesi (24 saat); Kavanoz (07:00–23:00); Sarı Fincan (07:00–23:00); Çorba Kaşığı (10:00–20:00) |
| Praga-Północ | en çok 23 dk | 07:00–23:00, en çok 20 dk | 24 saat, en çok 25 dk | Gece büfesi (24 saat); Kese (07:00–23:00); Gazete ve poğaça satıcısı (06:00–16:00); Sıcak Bardak (07:00–23:00); Üç Çatal (10:00–20:00) |
| Wola | en çok 22 dk | 07:00–22:00, en çok 26 dk | 24 saat, en çok 17 dk | Gece büfesi (24 saat); Öğle Zili (08:00–17:00); Vagon (07:00–22:00); Yarım Mola (07:00–23:00); Öğle Zili (08:00–17:00); Salata satıcısı (06:00–14:00) |
| Żoliborz | en çok 19 dk | 07:00–22:00, en çok 24 dk | 24 saat, en çok 16 dk | Gece büfesi (24 saat); Uzun Pazar (07:00–15:00); Yeşil Torba (07:00–22:00); Arka Bahçe (07:00–23:00); Uzun Pazar (07:00–15:00) |
| Wilanów | en çok 13 dk | 07:00–22:00, en çok 20 dk | 24 saat, en çok 17 dk | Gece büfesi (24 saat); Taze Dal (07:00–22:00); Göl Molası (07:00–23:00); Kır Sofrası (09:00–17:00) |
| Śródmieście | en çok 12 dk | 08:00–18:00, 22:00–06:00, en çok 30 dk | 24 saat, en çok 24 dk | Gece büfesi (24 saat); Gececi Market (08:00–18:00, 22:00–06:00); Kafe Kadife (09:00–17:00); Çorbacı (10:00–19:00); Halka satıcısı (06:30–15:30); Döner Kulesi (11:00–01:00); Süt Barı Papatya (06:00–14:00) |
| Mokotów | en çok 22 dk | 06:00–20:00, en çok 25 dk | 24 saat, en çok 24 dk | Gece büfesi (24 saat); Market Kavanoz (06:00–20:00); Kafe Virgül (07:30–16:00); Fırın Altı Buçuk (03:30–12:00); Süt Barı Kepçe (08:00–15:00) |

## Kapı kapı

### Daramcık

| Kapı | Ne | Orada ne yapılır | Yemek |
|---|---|---|---|
| Martı Apartmanı | hizmet | muayene |  |
| Çarşı Bakkalı | yemek | su, peynirli sandviç, mevsim meyvesi · haftalık erzak | var |
| Rıhtım Lokantası | yemek | günün yemeği, mercimek çorbası | var |
| Fener Apartmanı | hizmet | ölçü, temizleme |  |
| Karabatak Çay Ocağı | yemek | bir çay, kaşarlı tost, tarçınlı salep | var |
| Meydan Köşkü | kiralık | boş dükkân: kiralar, kendi işini kurarsın |  |
| Poyraz Apartmanı | ev | yatak, ocak, dolap |  |
| Has Fırın | yemek | peynirli poğaça, tahinli çörek | var |
| Lale Apartmanı | ev | yatak, ocak, dolap |  |
| Selvi Apartmanı | kiralık | boş dükkân: kiralar, kendi işini kurarsın |  |
| Çınar Apartmanı | kiralık | boş dükkân: kiralar, kendi işini kurarsın |  |

### Kadıköy

| Kapı | Ne | Orada ne yapılır | Yemek |
|---|---|---|---|
| Menekşe Apartmanı | hizmet | ev |  |
| Öğrenci Lokantası | yemek | günün yemeği, mercimek çorbası | var |
| Gececi Büfe | yemek | su, peynirli sandviç, mevsim meyvesi · haftalık erzak · burada işe girilir | var |
| Saatli Han | hizmet | kendi şuben |  |
| Ihlamur Apartmanı | ev | yatak, ocak, dolap |  |
| Plak Pasajı | dükkân | zemindeki ucuz kutuyu eşele; kulaklığı tak, dinle; ikinci el plak al; bu haftayı sor · burada işe girilir |  |
| Yeğenin Yeri | dükkân | dayının not defterini oku; roman al; rafların önünde oku; ne okuyacağını sor |  |
| Aydın Eczanesi | hizmet | ilaç |  |
| Leylak Apartmanı | hizmet | muayene |  |
| Kuaför İbo | hizmet | saç, sakal |  |
| Köpük Çamaşırhane | keyif | gizli yayın: bilmeyene çamaşırhane |  |
| Fikret'in Çay Bahçesi | yemek | bir çay, kaşarlı tost, tarçınlı salep · semaver söyle; huriye hanım’a fincanını uzat; tavlada talihini dene | var |

### Çankaya

| Kapı | Ne | Orada ne yapılır | Yemek |
|---|---|---|---|
| Kehribar Apartmanı | hizmet | ev |  |
| Hiza Cilt | dükkân | meclis tutanağı cildini tut; bir afiş bastır; makinenin başında dur; eski bir kitabı ciltlet · burada işe girilir |  |
| Dut Bakkalı | yemek | su, peynirli sandviç, mevsim meyvesi · haftalık erzak | var |
| İkinci Tabak | yemek | günün yemeği, mercimek çorbası | var |
| Makas Payı | hizmet | saç, sakal |  |
| Funda Apartmanı | ev | yatak, ocak, dolap |  |
| İlik Han | hizmet | kendi şuben |  |
| Kırkikindi Eczanesi | hizmet | ilaç |  |
| İki Şeker Çay Evi | yemek | bir çay, kaşarlı tost, tarçınlı salep | var |
| Duble Paça | hizmet | ölçü, temizleme |  |
| Akşam Polikliniği | hizmet | muayene |  |
| Kenar Sahaf | dükkân | sobanın yanında şiir oku; roman al; rafların önünde oku; ne okuyacağını sor |  |

### Ulus

| Kapı | Ne | Orada ne yapılır | Yemek |
|---|---|---|---|
| Koza Apartmanı | hizmet | ev |  |
| Peron Bakkalı | yemek | su, peynirli sandviç, mevsim meyvesi · haftalık erzak | var |
| Kantarcı Han | hizmet | kendi şuben |  |
| İnce Mil Saat | dükkân | kurmalı bir masa saati al; saatini ayarlat; büyütecin altına bak; duvar saatlerini kur · burada işe girilir |  |
| Turna Apartmanı | ev | yatak, ocak, dolap |  |
| İki Kulp Bakırcısı | dükkân | tencereni kalaylat; elinin altını izle; bir parça da sen yap; tezgâhtan küçük bir şey al · reyhan’la bakıra gül işle; ustayla çatlak tası bul; eski bir tepsiyi parlat · burada işe girilir |  |
| Hisar Polikliniği | hizmet | muayene · burada işe girilir |  |
| Ustura Payı | hizmet | saç, sakal |  |
| Sulu Tencere | yemek | mercimek çorbası, günün yemeği | var |
| Tela Terzi | hizmet | ölçü, temizleme |  |
| Semaveraltı | yemek | bir çay, kaşarlı tost, tarçınlı salep | var |

### Keçiören

| Kapı | Ne | Orada ne yapılır | Yemek |
|---|---|---|---|
| Sedef Apartmanı | hizmet | ev |  |
| Burç Han | hizmet | kendi şuben |  |
| Kıtlama Çay Evi | yemek | bir çay, kaşarlı tost, tarçınlı salep | var |
| Örgü File | hizmet | giysi · burada işe girilir |  |
| Karanfil Apartmanı | ev | yatak, ocak, dolap |  |
| Kestirme Bakkalı | yemek | su, peynirli sandviç, mevsim meyvesi · haftalık erzak | var |
| Altı Tabak | yemek | günün yemeği, mercimek çorbası · limonlu süzme mercimek iç; askıya bir çorba bırak; tufan’la bir soru çöz | var |
| Sarım Elektrik | dükkân | süpürge motoru sardır; tezgâhın başında dur; kırık bir parçayı yaptır; paydosta yerleri süpür · burada işe girilir |  |

### Yenimahalle

| Kapı | Ne | Orada ne yapılır | Yemek |
|---|---|---|---|
| Çam Apartmanı | hizmet | ev |  |
| Yiv Torna | dükkân | demirden bir topaç yaptır; tezgâhın başında dur; kırık bir parçayı yaptır; paydosta yerleri süpür · burada işe girilir |  |
| Sepetsiz Bakkal | yemek | su, peynirli sandviç, mevsim meyvesi · haftalık erzak | var |
| Pergel Han | hizmet | kendi şuben |  |
| Karbon Kırtasiye | dükkân | üç nüsha senet yaz; defter ve kalem al; dilekçeni temize çek; raf saymasına yardım et · burada işe girilir |  |
| Yonca Apartmanı | ev | yatak, ocak, dolap |  |
| Dem Payı | yemek | bir çay, kaşarlı tost, tarçınlı salep | var |
| Kepçelik | yemek | günün yemeği, mercimek çorbası | var |

### Mamak

| Kapı | Ne | Orada ne yapılır | Yemek |
|---|---|---|---|
| Kiraz Apartmanı | hizmet | ev |  |
| Teyel Evi | hizmet | giysi · burada işe girilir |  |
| Avlu Han | hizmet | kendi şuben |  |
| İnce Belli | yemek | bir çay, kaşarlı tost, tarçınlı salep | var |
| Faz Elektrik | dükkân | sigorta tahtasını söktür, bak; bozuk radyonu baktır; lehim tutmayı öğren; hurda kutusunu ayıkla · burada işe girilir |  |
| Aralık Apartmanı | ev | burada işe girilir |  |
| Veresiye Bakkalı | yemek | su, peynirli sandviç, mevsim meyvesi · haftalık erzak | var |
| Az Daha Lokantası | yemek | günün yemeği, mercimek çorbası | var |

### Etimesgut

| Kapı | Ne | Orada ne yapılır | Yemek |
|---|---|---|---|
| Güneş Apartmanı | hizmet | ev |  |
| Bir Ekmek Bakkalı | yemek | su, peynirli sandviç, mevsim meyvesi · haftalık erzak | var |
| Mavi Kaşık | yemek | bir çay, kaşarlı tost, tarçınlı salep · para | var |
| Ütü Molası | hizmet | giysi · burada işe girilir |  |
| Dört Köşe Kutu | dükkân | taşınma kolisi al; elinin altını izle; bir parça da sen yap; tezgâhtan küçük bir şey al · burada işe girilir |  |
| Selvi Apartmanı | ev | yatak, ocak, dolap |  |
| Pusula Han | hizmet | kendi şuben |  |
| Açık Tencere | yemek | günün yemeği, mercimek çorbası | var |

### Sincan

| Kapı | Ne | Orada ne yapılır | Yemek |
|---|---|---|---|
| Sargı Motor | dükkân | yanık bobini kokla, öğren; tezgâhın başında dur; kırık bir parçayı yaptır; paydosta yerleri süpür · burada işe girilir |  |
| Ekin Apartmanı | hizmet | ev |  |
| Son Dem | yemek | bir çay, kaşarlı tost, tarçınlı salep | var |
| Mola Han | hizmet | kendi şuben |  |
| Körük İş Giyim | hizmet | giysi · burada işe girilir |  |
| Yön Apartmanı | ev | yatak, ocak, dolap |  |
| Öteki Bakkal | yemek | su, peynirli sandviç, mevsim meyvesi · haftalık erzak | var |
| Paydos Sofrası | yemek | günün yemeği, mercimek çorbası · sıcak mercimek çorbası iç; gececiye bir kâse bırak; tolun’la tuzuna bak | var |

### Gölbaşı

| Kapı | Ne | Orada ne yapılır | Yemek |
|---|---|---|---|
| Taze Dal Fidanlık | dükkân | göl kenarına bir söğüt dik; bir demet al; saksı değiştirmeyi öğren; kovaları doldurmaya yardım et · burada işe girilir |  |
| Ayaz Apartmanı | hizmet | ev |  |
| Saz Bakkal | yemek | su, peynirli sandviç, mevsim meyvesi · haftalık erzak | var |
| Rüzgârlık Çay Evi | yemek | bir çay, kaşarlı tost, tarçınlı salep | var |
| Ada Han | hizmet | kendi şuben |  |
| Serin Apartmanı | ev | yatak, ocak, dolap |  |
| Yokuşsuz Bisiklet | dükkân | gidonuna zil taktır; bisikletini baktır; lastik yamamayı öğren; dükkânın bisikletiyle bir tur · burada işe girilir |  |
| Tava Tava | yemek | günün yemeği, mercimek çorbası | var |

### Konak

| Kapı | Ne | Orada ne yapılır | Yemek |
|---|---|---|---|
| Yasemin Apartmanı | hizmet | ev |  |
| Keser Saç | hizmet | saç, sakal |  |
| Kulplu Sepet | yemek | su, peynirli sandviç, mevsim meyvesi · haftalık erzak | var |
| İki Dirhem | dükkân | dibek kahvesi çektir; pul biber ve kekik al; kış çayı kaynattır; çuvalları kokla, öğren · burada işe girilir |  |
| İğne İzi Cilt | dükkân | ilkokul karneni kaplat; bir afiş bastır; makinenin başında dur; eski bir kitabı ciltlet · burada işe girilir |  |
| Kıyı Yeli Apartmanı | ev | yatak, ocak, dolap |  |
| İki Kıyı Çay Ocağı | yemek | bir çay, kaşarlı tost, tarçınlı salep | var |
| Salkım Polikliniği | hizmet | muayene |  |
| Tüzün Eczanesi | hizmet | ilaç |  |
| Bademli Han | hizmet | kendi şuben |  |
| Enginar Sapı | yemek | günün yemeği, mercimek çorbası | var |

### Karşıyaka

| Kapı | Ne | Orada ne yapılır | Yemek |
|---|---|---|---|
| Gümüş Çapa Apartmanı | hizmet | ev |  |
| İnce Tel Bisiklet | keyif | bisiklet kirala, kıyıyı dolaş; aysu’yla jantı düzelt · burada işe girilir |  |
| Ahenk Eczanesi | hizmet | ilaç |  |
| Zeytin Dalı Bakkalı | yemek | su, peynirli sandviç, mevsim meyvesi · haftalık erzak | var |
| Görkem Han | hizmet | kendi şuben |  |
| Çizgi Nota Evi | dükkân | vapur düdüğünü notaya döktür; duvardakini dene; nota defteri al; akort yapılışını izle · burada işe girilir |  |
| Kıyı Polikliniği | hizmet | muayene |  |
| Gonca Apartmanı | ev | yatak, ocak, dolap |  |
| Kıl Payı | hizmet | saç, sakal |  |
| Sakızlı Kabak | yemek | günün yemeği, mercimek çorbası · para | var |
| Kuğu Çay Evi | yemek | bir çay, kaşarlı tost, tarçınlı salep | var |
| İlik İplik | hizmet | ölçü, temizleme |  |

### Bornova

| Kapı | Ne | Orada ne yapılır | Yemek |
|---|---|---|---|
| Defne Apartmanı | hizmet | ev |  |
| Paydos Fotokopi | dükkân | kaybolan ders notunu bul; defter ve kalem al; dilekçeni temize çek; raf saymasına yardım et · burada işe girilir |  |
| Aralık Bakkalı | yemek | su, peynirli sandviç, mevsim meyvesi · haftalık erzak | var |
| Zambak Han | hizmet | kendi şuben |  |
| Yonca Eczanesi | hizmet | ilaç |  |
| Dar Raf Kitap | dükkân | dar raftan ince bir kitap çek; roman al; rafların önünde oku; ne okuyacağını sor · burada işe girilir |  |
| Biçki Evi | hizmet | ölçü, temizleme |  |
| Taban Kaldı Ev Yemekleri | yemek | günün yemeği, mercimek çorbası | var |
| İnce Çay | yemek | bir çay, kaşarlı tost, tarçınlı salep | var |
| Fönlü Berber | hizmet | saç, sakal |  |
| Kampüs Polikliniği | hizmet | muayene |  |
| Kiraz Apartmanı | ev | yatak, ocak, dolap |  |

### Buca

| Kapı | Ne | Orada ne yapılır | Yemek |
|---|---|---|---|
| Dutluk Apartmanı | hizmet | ev |  |
| Yaren Bakkal | yemek | su, peynirli sandviç, mevsim meyvesi · haftalık erzak | var |
| İncir Han | hizmet | kendi şuben |  |
| Saplı Radyo | dükkân | maçı radyodan dinle; bozuk radyonu baktır; lehim tutmayı öğren; hurda kutusunu ayıkla · burada işe girilir |  |
| Sahaf Dönemeç | dükkân | sayfa arasındaki mektubu oku; roman al; rafların önünde oku; ne okuyacağını sor · burada işe girilir |  |
| Yaka Apartmanı | ev | yatak, ocak, dolap |  |
| Çit Çay Ocağı | yemek | bir çay, kaşarlı tost, tarçınlı salep | var |
| Bir Tas Ev Yemekleri | yemek | günün yemeği, mercimek çorbası | var |

### Bayraklı

| Kapı | Ne | Orada ne yapılır | Yemek |
|---|---|---|---|
| Bulut Apartmanı | hizmet | ev |  |
| Çekirdek Bakkal | yemek | su, peynirli sandviç, mevsim meyvesi · haftalık erzak | var |
| İplik Tuhafiye | dükkân | kayıp düğmenin eşini ara; iğne iplik takımı al; yay bağlamayı izle; bir minder diktir · burada işe girilir |  |
| Duru Han | hizmet | kendi şuben |  |
| Turuncu Dosya | dükkân | turuncu dosyaya hayatını koy; defter ve kalem al; dilekçeni temize çek; raf saymasına yardım et · burada işe girilir |  |
| Asma Apartmanı | ev | yatak, ocak, dolap |  |
| Tencere Kapağı | yemek | günün yemeği, mercimek çorbası | var |
| İkindi Çayı | yemek | bir çay, kaşarlı tost, tarçınlı salep | var |

### Balçova

| Kapı | Ne | Orada ne yapılır | Yemek |
|---|---|---|---|
| Fulya Apartmanı | hizmet | ev |  |
| İki File | yemek | su, peynirli sandviç, mevsim meyvesi · haftalık erzak | var |
| Kıyı Han | hizmet | kendi şuben |  |
| Uzak Cam | dükkân | teleferiğe karşı dürbün dene; gözünü ölçtür; güneş gözlüğü al; camlarını sildir · burada işe girilir |  |
| Arma Kitabevi | dükkân | otobüs biletini takas et; roman al; rafların önünde oku; ne okuyacağını sor · burada işe girilir |  |
| Beyaz Ev Apartmanı | ev | yatak, ocak, dolap |  |
| Demli Ada | yemek | bir çay, kaşarlı tost, tarçınlı salep | var |
| Dolu Kepçe | yemek | günün yemeği, mercimek çorbası · tabldot al; masada bir kişilik yer aç | var |

### Karabağlar

| Kapı | Ne | Orada ne yapılır | Yemek |
|---|---|---|---|
| Menekşe Apartmanı | hizmet | para · ev |  |
| Son Basamak | yemek | su, peynirli sandviç, mevsim meyvesi · haftalık erzak | var |
| Sırma Han | hizmet | kendi şuben |  |
| İğde Döşeme | dükkân | koltuktan çıkanları gör; iğne iplik takımı al; yay bağlamayı izle; bir minder diktir · burada işe girilir |  |
| Sarı Sap Hırdavat | dükkân | sarı saplı tornavida al; bir avuç vida al; matkap nasıl tutulur, öğren; yeni gelen kolileri taşı · burada işe girilir |  |
| Sardunya Apartmanı | ev | yatak, ocak, dolap |  |
| Topaç Çay Ocağı | yemek | bir çay, kaşarlı tost, tarçınlı salep | var |
| Üç Kat Sefer Tası | yemek | günün yemeği, mercimek çorbası | var |

### Gaziemir

| Kapı | Ne | Orada ne yapılır | Yemek |
|---|---|---|---|
| Afiş Baskı | dükkân | yarım düğün afişini al; bir afiş bastır; makinenin başında dur; eski bir kitabı ciltlet · para · burada işe girilir |  |
| İkizler Apartmanı | hizmet | ev |  |
| Çitlembik Bakkal | yemek | su, peynirli sandviç, mevsim meyvesi · haftalık erzak | var |
| Salkım Han | hizmet | kendi şuben |  |
| Son Cep Çanta | dükkân | son cebi sorup öğren; sırt çantası al; kopan askını diktir; deri kesmeyi izle · burada işe girilir |  |
| Çınarlı Apartmanı | ev | yatak, ocak, dolap |  |
| Paydos Çay Ocağı | yemek | bir çay, kaşarlı tost, tarçınlı salep | var |
| Sabah Sofrası | yemek | günün yemeği, mercimek çorbası | var |

### Eminönü

| Kapı | Ne | Orada ne yapılır | Yemek |
|---|---|---|---|
| Kırk Nakış Bakırcı | dükkân | adını bakıra dövdür; elinin altını izle; bir parça da sen yap; tezgâhtan küçük bir şey al · para · burada işe girilir |  |
| Motif Kumaş | dükkân | bir metre basma kestir; kumaş pantolon kestir; düğmeni diktir; topları yerine kaldır · burada işe girilir |  |
| Leylak Apartmanı | hizmet | ev |  |
| İpek Apartmanı | ev | yatak, ocak, dolap |  |
| Demlik Çay Ocağı | yemek | bir çay, kaşarlı tost, tarçınlı salep | var |
| Kepçe Lokantası | yemek | günün yemeği, mercimek çorbası | var |
| Kemerli İş Hanı | hizmet | kendi şuben |  |
| Kiler Bakkalı | yemek | su, peynirli sandviç, mevsim meyvesi · haftalık erzak | var |

### Sultanahmet

| Kapı | Ne | Orada ne yapılır | Yemek |
|---|---|---|---|
| Uç Düğüm Halı | dükkân | halının hikâyesini dinle; düğüm saymayı öğren; küçük bir yolluk al; elma çayını iç, pazarlığı dinle · burada işe girilir |  |
| İnce Dal Nakış | dükkân | kendini minyatüre çizdir; elinin altını izle; bir parça da sen yap; tezgâhtan küçük bir şey al · burada işe girilir |  |
| Kese Bakkalı | yemek | su, peynirli sandviç, mevsim meyvesi · haftalık erzak · para | var |
| Mermer Apartmanı | ev | yatak, ocak, dolap |  |
| Kulplu Çay Ocağı | yemek | bir çay, kaşarlı tost, tarçınlı salep | var |
| Kaşık Köfte | yemek | günün yemeği, mercimek çorbası · köfteyle piyaz söyle; elvan’a iki sandalye çıkar; üstüne tarçınlı boza iç | var |
| Eşik Han | hizmet | kendi şuben |  |
| Çifte Çınar Apartmanı | hizmet | ev |  |

### Beyoğlu

| Kapı | Ne | Orada ne yapılır | Yemek |
|---|---|---|---|
| Dipnot Sahaf | dükkân | dipnotları takip et; roman al; rafların önünde oku; ne okuyacağını sor · burada işe girilir |  |
| Muhabbet Lokantası | yemek | günün yemeği, mercimek çorbası | var |
| Tını Plak | dükkân | kapı zilini çaldır; kulaklığı tak, dinle; ikinci el plak al; bu haftayı sor · burada işe girilir |  |
| Kileraltı Bakkalı | yemek | su, peynirli sandviç, mevsim meyvesi · haftalık erzak | var |
| Nota Apartmanı | hizmet | ev |  |
| Beste Apartmanı | ev | yatak, ocak, dolap |  |
| Madlen Çay Ocağı | yemek | bir çay, kaşarlı tost, tarçınlı salep | var |
| Perçem Berberi | hizmet | saç, sakal |  |
| Pera Sağlık Ocağı | hizmet | muayene |  |
| Vitray İş Hanı | hizmet | kendi şuben |  |

### Galata

| Kapı | Ne | Orada ne yapılır | Yemek |
|---|---|---|---|
| Yaylı Tel | dükkân | yarım gitarı sahiplen; duvardakini dene; nota defteri al; akort yapılışını izle · burada işe girilir |  |
| Çark Bakkalı | yemek | su, peynirli sandviç, mevsim meyvesi · haftalık erzak | var |
| Mektup Apartmanı | ev | yatak, ocak, dolap |  |
| Burgulu Lokanta | yemek | günün yemeği, mercimek çorbası | var |
| Diş Dibi Hırdavat | dükkân | iskeleden düşen cıvatayı bul; bir avuç vida al; matkap nasıl tutulur, öğren; yeni gelen kolileri taşı · burada işe girilir |  |
| Kırmızı Palas | hizmet | ev |  |
| Sivri Han | hizmet | kendi şuben |  |
| Paslı Demlik | yemek | bir çay, kaşarlı tost, tarçınlı salep | var |

### Beşiktaş

| Kapı | Ne | Orada ne yapılır | Yemek |
|---|---|---|---|
| Çizgi Forma | dükkân | atkı ördür, renkleri say; çubuklu forma al; eski formaları anlattır; dükkânın önünde top sektir · burada işe girilir |  |
| Kıyı Kitap | dükkân | vapur kitabı seçtir; roman al; rafların önünde oku; ne okuyacağını sor · burada işe girilir |  |
| Turnike Bakkalı | yemek | su, peynirli sandviç, mevsim meyvesi · haftalık erzak · para | var |
| Yıl Apartmanı | hizmet | ev |  |
| Yelken Apartmanı | ev | yatak, ocak, dolap |  |
| Köşe Demliği | yemek | bir çay, kaşarlı tost, tarçınlı salep | var |
| Düz Tabak Lokantası | yemek | günün yemeği, mercimek çorbası | var |
| Perde Berber | hizmet | saç, sakal |  |
| Basamak İş Hanı | hizmet | kendi şuben |  |
| Nar Eczanesi | hizmet | ilaç |  |
| Yel Sağlık Ocağı | hizmet | muayene |  |

### Ortaköy

| Kapı | Ne | Orada ne yapılır | Yemek |
|---|---|---|---|
| Dal Apartmanı | hizmet | ev |  |
| Renk İş Hanı | hizmet | kendi şuben |  |
| Mektup Kâğıt | dükkân | kendine mektup yolla; defter ve kalem al; dilekçeni temize çek; raf saymasına yardım et · burada işe girilir |  |
| İlmek Takı | dükkân | tek küpenin eşini yaptır; deri bileklik al; boncuk dizmeyi dene; gümüşünü parlatt · burada işe girilir |  |
| Maşa Bakkalı | yemek | su, peynirli sandviç, mevsim meyvesi · haftalık erzak · para | var |
| Ceviz Apartmanı | ev | yatak, ocak, dolap |  |
| Bakla Lokantası | yemek | günün yemeği, mercimek çorbası | var |
| Parmak Çay Ocağı | yemek | bir çay, kaşarlı tost, tarçınlı salep | var |

### Bebek

| Kapı | Ne | Orada ne yapılır | Yemek |
|---|---|---|---|
| Nöbet Çay Ocağı | yemek | bir çay, kaşarlı tost, tarçınlı salep · para | var |
| Fora Yelken | dükkân | branda çantası al; rüzgâr geçirmez mont al; yelken dikişini izle; halat bağlamayı öğren · burada işe girilir |  |
| İnci Çiçek | dükkân | beyaz kovayı kim alıyor, sor; bir demet al; saksı değiştirmeyi öğren; kovaları doldurmaya yardım et · burada işe girilir |  |
| Sarnıç İş Hanı | hizmet | kendi şuben |  |
| Gümüş Apartmanı | hizmet | ev |  |
| Cebi Bakkal | yemek | su, peynirli sandviç, mevsim meyvesi · haftalık erzak | var |
| Misket Lokantası | yemek | günün yemeği, mercimek çorbası | var |
| Dantel Apartmanı | ev | yatak, ocak, dolap |  |

### Üsküdar

| Kapı | Ne | Orada ne yapılır | Yemek |
|---|---|---|---|
| Tomurcuk Eczanesi | hizmet | ilaç |  |
| Bahçe Sağlık Ocağı | hizmet | muayene |  |
| Sedef Apartmanı | hizmet | ev |  |
| Kalıp Terzi | hizmet | ölçü, temizleme |  |
| Sarkaç Saat | dükkân | vapur saatini tuttur; saatini ayarlat; büyütecin altına bak; duvar saatlerini kur · burada işe girilir |  |
| Verev Kumaş | dükkân | ceketine astar seç; kumaş pantolon kestir; düğmeni diktir; topları yerine kaldır · para · burada işe girilir |  |
| File Bakkalı | yemek | su, peynirli sandviç, mevsim meyvesi · haftalık erzak | var |
| Yaren İş Hanı | hizmet | kendi şuben |  |
| Vardiya Çay Ocağı | yemek | bir çay, kaşarlı tost, tarçınlı salep | var |
| Nöbetçi Lokanta | yemek | günün yemeği, mercimek çorbası | var |
| Erguvan Apartmanı | ev | yatak, ocak, dolap |  |
| Ustura Berber | hizmet | saç, sakal |  |

### Kuzguncuk

| Kapı | Ne | Orada ne yapılır | Yemek |
|---|---|---|---|
| Filiz Fide | dükkân | bostandan bir fide edin; bir demet al; saksı değiştirmeyi öğren; kovaları doldurmaya yardım et · burada işe girilir |  |
| Pile Perde | dükkân | penceren için tül ölçtür; iğne iplik takımı al; yay bağlamayı izle; bir minder diktir · burada işe girilir |  |
| Dut Apartmanı | hizmet | ev |  |
| Sepet Bakkal | yemek | su, peynirli sandviç, mevsim meyvesi · haftalık erzak · para | var |
| İncir İş Hanı | hizmet | kendi şuben |  |
| Durul Çay Ocağı | yemek | bir çay, kaşarlı tost, tarçınlı salep | var |
| Mor Apartman | ev | yatak, ocak, dolap |  |
| Açık Tencere | yemek | günün yemeği, mercimek çorbası | var |

### Balat

| Kapı | Ne | Orada ne yapılır | Yemek |
|---|---|---|---|
| Nar Apartmanı | hizmet | ev |  |
| Pervaz Çerçeve | keyif | paspartuyu ortala; ilay’la arkadaki yazıyı oku · burada işe girilir |  |
| Gül Bakkal | yemek | su, peynirli sandviç, mevsim meyvesi · haftalık erzak | var |
| Fıçı Turşu | dükkân | bir kavanoz erik turşusu al; bir bardak turşu suyu iç; karışık tabak ye; fıçı kurmaya yardım et · burada işe girilir |  |
| Çıpa Han | hizmet | kendi şuben |  |
| İnce Çay Ocağı | yemek | bir çay, kaşarlı tost, tarçınlı salep | var |
| Lale Apartmanı | ev | yatak, ocak, dolap |  |
| Burma Lokanta | yemek | günün yemeği, mercimek çorbası | var |

### Karagümrük

| Kapı | Ne | Orada ne yapılır | Yemek |
|---|---|---|---|
| Diş Aparat | dükkân | vitrindeki motoru çözmeye çalış; bozuk radyonu baktır; lehim tutmayı öğren; hurda kutusunu ayıkla · burada işe girilir |  |
| Taş Apartmanı | hizmet | ev |  |
| Verev Astar | dükkân | ceketinin iç cebini büyüt; iğne iplik takımı al; yay bağlamayı izle; bir minder diktir · burada işe girilir |  |
| Bulut Han | hizmet | kendi şuben · para |  |
| Basamak Çay Ocağı | yemek | bir çay, kaşarlı tost, tarçınlı salep | var |
| Hazan Apartmanı | ev | yatak, ocak, dolap |  |
| Elek Bakkal | yemek | su, peynirli sandviç, mevsim meyvesi · haftalık erzak | var |
| Somun Lokanta | yemek | günün yemeği, mercimek çorbası | var |

### Büyükada

| Kapı | Ne | Orada ne yapılır | Yemek |
|---|---|---|---|
| Yasemin Apartmanı | hizmet | ev |  |
| Ilgın Bakkal | yemek | su, peynirli sandviç, mevsim meyvesi · haftalık erzak | var |
| Mercan Han | hizmet | kendi şuben |  |
| Pedal Bisiklet | keyif | nizam yolunu pedalla; murat’la seleyi ayarla · burada işe girilir |  |
| Külah Dondurma | keyif | para · sakızlıyı dene; lale’ye külah tut · burada işe girilir |  |
| Mil Çay Ocağı | yemek | bir çay, kaşarlı tost, tarçınlı salep | var |
| Yaz Sofrası | yemek | günün yemeği, mercimek çorbası | var |
| Yelken Apartmanı | ev | yatak, ocak, dolap |  |

### Şişli

| Kapı | Ne | Orada ne yapılır | Yemek |
|---|---|---|---|
| Mekik Kumaş | dükkân | topun sonundan parça al; kumaş pantolon kestir; düğmeni diktir; topları yerine kaldır · burada işe girilir |  |
| Pilili Giyim | dükkân | mankene poz ver; askıdan bir gömlek al; aynanın karşısında dene; rafları katlamaya yardım et · burada işe girilir |  |
| Çizgi Apartmanı | hizmet | ev |  |
| Dolap Bakkal | yemek | su, peynirli sandviç, mevsim meyvesi · haftalık erzak | var |
| Şerit Han | hizmet | kendi şuben |  |
| Süzme Çay Ocağı | yemek | bir çay, kaşarlı tost, tarçınlı salep | var |
| Taşlık Lokanta | yemek | günün yemeği, mercimek çorbası · günün tabağını al; dursun’a boşları taşı | var |
| Gonca Apartmanı | ev | yatak, ocak, dolap |  |

### Mecidiyeköy

| Kapı | Ne | Orada ne yapılır | Yemek |
|---|---|---|---|
| Sepet Bakkaliyesi | yemek | su, peynirli sandviç, mevsim meyvesi · haftalık erzak | var |
| İz Kırtasiye | dükkân | toplantı kartviziti bastır; defter ve kalem al; dilekçeni temize çek; raf saymasına yardım et · burada işe girilir |  |
| Fermuar Apartmanı | hizmet | ev |  |
| Dik Yaka | dükkân | ütüsünü öğle arasında yaptır; askıdan bir gömlek al; aynanın karşısında dene; rafları katlamaya yardım et · burada işe girilir |  |
| Köşegen Han | hizmet | kendi şuben |  |
| Kısa Çay Ocağı | yemek | bir çay, kaşarlı tost, tarçınlı salep | var |
| Kaset Apartmanı | ev | yatak, ocak, dolap |  |
| Güveç Lokantası | yemek | günün yemeği, mercimek çorbası | var |

### Eyüpsultan

| Kapı | Ne | Orada ne yapılır | Yemek |
|---|---|---|---|
| Tane Tesbih | dükkân | kopan ipi yeniden dizdir; elinin altını izle; bir parça da sen yap; tezgâhtan küçük bir şey al · burada işe girilir |  |
| Burgu Şekeri | dükkân | çocukluğundaki şekeri tarif et; bir külah şeker al; bir kutu çörek al, otur ye; şekerin çekilişini izle · burada işe girilir |  |
| Avlu Apartmanı | hizmet | ev |  |
| Demet Bakkal | yemek | su, peynirli sandviç, mevsim meyvesi · haftalık erzak | var |
| Tuğla Han | hizmet | kendi şuben |  |
| Reyhan Apartmanı | ev | yatak, ocak, dolap |  |
| Gül Sofrası | yemek | günün yemeği, mercimek çorbası | var |
| Salkım Çay Ocağı | yemek | bir çay, kaşarlı tost, tarçınlı salep | var |

### Ümraniye

| Kapı | Ne | Orada ne yapılır | Yemek |
|---|---|---|---|
| Ufuk Bakkal | yemek | su, peynirli sandviç, mevsim meyvesi · haftalık erzak | var |
| Kovan Han | hizmet | kendi şuben |  |
| Somun Hırdavat | dükkân | yanlış etiketli çekmeceyi bul; bir avuç vida al; matkap nasıl tutulur, öğren; yeni gelen kolileri taşı · burada işe girilir |  |
| Yonca Çay Ocağı | yemek | bir çay, kaşarlı tost, tarçınlı salep | var |
| Duru Apartmanı | hizmet | ev |  |
| Sergen Züccaciye | dükkân | çeyiz listesini gör; iki çay bardağı al; kapaksız tencerene kapak ara; bardakları vitrine diz · burada işe girilir |  |
| Tava Lokantası | yemek | günün yemeği, mercimek çorbası | var |
| Çiçek Apartmanı | ev | para |  |

### Sarıyer

| Kapı | Ne | Orada ne yapılır | Yemek |
|---|---|---|---|
| Yamaç Bakkal | yemek | su, peynirli sandviç, mevsim meyvesi · haftalık erzak | var |
| Dipnot Kitap | dükkân | tuzlu sayfayı koklat; roman al; rafların önünde oku; ne okuyacağını sor · burada işe girilir |  |
| Dosya Kırtasiye | dükkân | balıkçı defteri al; defter ve kalem al; dilekçeni temize çek; raf saymasına yardım et · burada işe girilir |  |
| Yokuş Han | hizmet | kendi şuben · para |  |
| Çeviri Apartmanı | hizmet | ev |  |
| Çimen Çay Ocağı | yemek | bir çay, kaşarlı tost, tarçınlı salep | var |
| Sahan Lokantası | yemek | günün yemeği, mercimek çorbası | var |
| Kavak Apartmanı | ev | yatak, ocak, dolap |  |

### Gaziosmanpaşa

| Kapı | Ne | Orada ne yapılır | Yemek |
|---|---|---|---|
| Tork El Aletleri | dükkân | hilti’yi bir saatliğine kirala; bir avuç vida al; matkap nasıl tutulur, öğren; yeni gelen kolileri taşı · burada işe girilir |  |
| Makara Tuhafiye | dükkân | bozuk fermuarını değiştir; iğne iplik takımı al; yay bağlamayı izle; bir minder diktir · burada işe girilir |  |
| Yokuş Han | hizmet | kendi şuben |  |
| Bizim Kat Bakkalı | yemek | su, peynirli sandviç, mevsim meyvesi · haftalık erzak | var |
| Pul Çay Ocağı | yemek | bir çay, kaşarlı tost, tarçınlı salep · gölgeyi takip et; boş bardakları içeri götür | var |
| Kale Apartmanı | hizmet | ev |  |
| Kısmet Lokantası | yemek | günün yemeği, mercimek çorbası | var |
| Erik Apartmanı | ev | yatak, ocak, dolap |  |

### Beykoz

| Kapı | Ne | Orada ne yapılır | Yemek |
|---|---|---|---|
| İğne Olta | dükkân | hava raporunu kopya et; yedek olta takımı al; iki düğüm öğren; yırtık bir ağı ör · burada işe girilir |  |
| Çimen Çay Ocağı | yemek | bir çay, kaşarlı tost, tarçınlı salep | var |
| Kavis Çiçek | dükkân | dağ kekiği demeti al; bir demet al; saksı değiştirmeyi öğren; kovaları doldurmaya yardım et · para · burada işe girilir |  |
| İnci Han | hizmet | kendi şuben |  |
| Akşam Bakkalı | yemek | su, peynirli sandviç, mevsim meyvesi · haftalık erzak | var |
| Kemer Apartmanı | hizmet | ev |  |
| Çiğdem Lokantası | yemek | günün yemeği, mercimek çorbası | var |
| Sepet Apartmanı | ev | yatak, ocak, dolap |  |

### Bakırköy

| Kapı | Ne | Orada ne yapılır | Yemek |
|---|---|---|---|
| Salı Bakkalı | yemek | su, peynirli sandviç, mevsim meyvesi · haftalık erzak | var |
| Nota Defteri | dükkân | boş nota defterine başlık koy; defter ve kalem al; dilekçeni temize çek; raf saymasına yardım et · burada işe girilir |  |
| Kırma Pilise | dükkân | pantolonuna ütü izi bastır; askıdan bir gömlek al; aynanın karşısında dene; rafları katlamaya yardım et · burada işe girilir |  |
| Peron Han | hizmet | kendi şuben |  |
| Telsiz Çay Ocağı | yemek | bir çay, kaşarlı tost, tarçınlı salep | var |
| Çift Yaka Apartmanı | hizmet | ev |  |
| Yel Apartmanı | ev | yatak, ocak, dolap |  |
| Ispanak Lokantası | yemek | günün yemeği, mercimek çorbası | var |

### Ataşehir

| Kapı | Ne | Orada ne yapılır | Yemek |
|---|---|---|---|
| Tuğla Han | hizmet | kendi şuben |  |
| Kat Kahve | keyif | köpüğe harf yazdır; yasemin’le bardak ayır · burada işe girilir |  |
| Dallı Apartmanı | hizmet | ev |  |
| Yatık Bakkal | yemek | su, peynirli sandviç, mevsim meyvesi · haftalık erzak | var |
| Pota Çay Ocağı | yemek | bir çay, kaşarlı tost, tarçınlı salep | var |
| Kare Kırtasiye | dükkân | plaza kalemini geri iste; defter ve kalem al; dilekçeni temize çek; raf saymasına yardım et · burada işe girilir |  |
| Sel Apartmanı | ev | yatak, ocak, dolap |  |
| Yaprak Lokantası | yemek | günün yemeği, mercimek çorbası | var |

### Emirgan

| Kapı | Ne | Orada ne yapılır | Yemek |
|---|---|---|---|
| Kıyı Çini | dükkân | fazla yaprağı sor; elinin altını izle; bir parça da sen yap; tezgâhtan küçük bir şey al · burada işe girilir |  |
| Çiğdem Çiçek | dükkân | lale soğanı al; bir demet al; saksı değiştirmeyi öğren; kovaları doldurmaya yardım et · burada işe girilir |  |
| Revak Han | hizmet | kendi şuben |  |
| Dut Apartmanı | hizmet | ev |  |
| Kardel Bakkalı | yemek | su, peynirli sandviç, mevsim meyvesi · haftalık erzak | var |
| Çınaraltı | yemek | bir çay, kaşarlı tost, tarçınlı salep · kıyıya bir açık çay iste; ali’nin tepsisine yer aç | var |
| Fincan Lokantası | yemek | günün yemeği, mercimek çorbası | var |
| Asma Apartmanı | ev | yatak, ocak, dolap |  |

### Stare Miasto

| Kapı | Ne | Orada ne yapılır | Yemek |
|---|---|---|---|
| Çanlı Avlu | hizmet | ev |  |
| Eski Baskı | dükkân | yanık haritada sokağını bul; roman al; rafların önünde oku; ne okuyacağını sor |  |
| Sarı Fincan | yemek | bir çay, kaşarlı tost | var |
| Kırk Çerçeve | dükkân | aynanın önünde kırkıncı ol; elinin altını izle; bir parça da sen yap; tezgâhtan küçük bir şey al · burada işe girilir |  |
| Kırmızı Kepenk | ev | yatak, ocak, dolap |  |
| Son Fayton | keyif | turşu tabağı söyle; kornel’e hesabı bölmede yardım et |  |
| Kavanoz | yemek | su, peynirli sandviç, mevsim meyvesi · haftalık erzak · para | var |
| Çorba Kaşığı | yemek | günün yemeği, mercimek çorbası · burada işe girilir | var |
| Tarçın Kutusu | dükkân | kalbin üstüne isim yazdır; bir külah şeker al; bir kutu çörek al, otur ye; şekerin çekilişini izle · burada işe girilir |  |
| Kiremit Han | hizmet | kendi şuben · para |  |

### Praga-Północ

| Kapı | Ne | Orada ne yapılır | Yemek |
|---|---|---|---|
| Beş Balkon | hizmet | ev |  |
| Kese | yemek | su, peynirli sandviç, mevsim meyvesi · haftalık erzak · para | var |
| Kâğıt Fener | dükkân | kediyi 19. yüzyıl rafından indir; roman al; rafların önünde oku; ne okuyacağını sor |  |
| Arka Oda | keyif | ıga’yla masa ayağını düzelt; soğanlı ringa söyle |  |
| Teneke Sahne | dükkân | teneke gök gürültüsü çal; provayı izle; ışıkları tut; boş role gir, bir cümle söyle · bülent’le ilk sıraya geç; taş basamakta soluklan |  |
| Çın Çın | keyif | istasyonları ıza’yla ayır; radyonun kasasını parlat · burada işe girilir |  |
| Sıcak Bardak | yemek | bir çay, kaşarlı tost | var |
| Paslı Avlu | ev | yatak, ocak, dolap |  |
| Üç Çatal | yemek | günün yemeği, mercimek çorbası · kıymalı krep al; ıvan’a boşları uzat · burada işe girilir | var |
| Kalay İş Hanı | hizmet | kendi şuben · para |  |

### Wola

| Kapı | Ne | Orada ne yapılır | Yemek |
|---|---|---|---|
| Cetvel | dükkân | dökme demir harfle baş harfini bas; defter ve kalem al; dilekçeni temize çek; raf saymasına yardım et |  |
| Kırkıncı Kat | dükkân | camdan binaları saydır; formunu doldurt; manzaraya bak, sıranı bekle; dosyaları tarihe göre diz · burada işe girilir |  |
| Turna Blok | hizmet | ev |  |
| Yarım Mola | yemek | bir çay, kaşarlı tost · kulplu fincanda kahve iç; servis arkadaşına not bırak | var |
| Son Vardiya | keyif | bojan’ın kart oyununa katıl; soğanlı ekmek paylaş |  |
| Potanın Altı | keyif | zeki’yle pas çalış; paydos maçının skorunu tut |  |
| Öğle Zili | yemek | günün yemeği, mercimek çorbası · kotlet ve patates söyle; eliza’yla uzun masa kur · burada işe girilir | var |
| Vagon | yemek | su, peynirli sandviç, mevsim meyvesi · haftalık erzak · para | var |
| İki Rulman | keyif | matylda’yla parçaları eşle; ustaya tezgâhın yaşını sor · burada işe girilir |  |
| Kestane Avlusu | ev | yatak, ocak, dolap |  |
| Vardiya İş Hanı | hizmet | kendi şuben · para |  |

### Żoliborz

| Kapı | Ne | Orada ne yapılır | Yemek |
|---|---|---|---|
| Armut Avlusu | hizmet | ev |  |
| Çifte Blok | ev | yatak, ocak, dolap |  |
| Parantez | dükkân | satranç köşesine otur; bir masaya otur, oku; eski gazetelere bak; ödünç kitap al · burada işe girilir |  |
| Arka Bahçe | yemek | bir çay, kaşarlı tost · nhung’dan buzlu kahve al; pencere önünde bir bölüm oku | var |
| Çim Kort | keyif | antek’le vole çalış; topları sepete topla |  |
| Yeşil Torba | yemek | su, peynirli sandviç, mevsim meyvesi · haftalık erzak · para | var |
| Çınarlı Han | hizmet | kendi şuben · para |  |
| Uzun Pazar | yemek | günün yemeği, mercimek çorbası · turplu taze peynir söyle; lidia’ya tabak taşı · burada işe girilir | var |
| Tek Vites | keyif | sylwan’la sepet seç; kanal yolunu haritada izle · burada işe girilir |  |

### Wilanów

| Kapı | Ne | Orada ne yapılır | Yemek |
|---|---|---|---|
| Asma Avlusu | hizmet | ev |  |
| İki Pedal | keyif | minh’le zil dene; sergiusz’a geniş yolu sor · burada işe girilir |  |
| Düz Çizgi | keyif | luiza’yla hızlı pas çalış; çift bağcık dene |  |
| Kır Sofrası | yemek | günün yemeği, mercimek çorbası · fincanda pancar çorbası al; maja’yla servis sırası kur · burada işe girilir | var |
| Kurşun Kalem | dükkân | kurşun kalemle altını çiz; roman al; rafların önünde oku; ne okuyacağını sor |  |
| Taze Dal | yemek | su, peynirli sandviç, mevsim meyvesi · haftalık erzak · para | var |
| Mor Zambak | dükkân | mor zambağın adını öğren; bir demet al; saksı değiştirmeyi öğren; kovaları doldurmaya yardım et · burada işe girilir |  |
| Göl Molası | yemek | bir çay, kaşarlı tost · sıcak szarlotka söyle; cemre’yle kelime çalış | var |
| Eski Ev | ev | yatak, ocak, dolap |  |
| Söğüt İş Hanı | hizmet | kendi şuben · para |  |

### Śródmieście

| Kapı | Ne | Orada ne yapılır | Yemek |
|---|---|---|---|
| Bez Çanta İş Hanı | hizmet | kendi şuben · para |  |
| Döner Kulesi | yemek | ekmek arası döner, ayran | var |
| Avlulu Kamienica | hizmet | ev |  |
| Votka Barı Son Tramvay | keyif | çavdar ekmeğiyle turşu al; jacek’le kadeh kaldır · burada işe girilir |  |
| Merkez Polikliniği | hizmet | muayene |  |
| Sahaf Sayfa Kırk | dükkân | kırkıncı sayfadan başla; roman al; rafların önünde oku; ne okuyacağını sor |  |
| Gececi Market | yemek | su, peynirli sandviç, mevsim meyvesi · haftalık erzak | var |
| Kafe Kadife | yemek | bir çay, kaşarlı tost | var |
| Terzi İlik | dükkân | yarım ceketi dene; kumaş pantolon kestir; düğmeni diktir; topları yerine kaldır · ölçü, temizleme |  |
| Marszałkowska Bloğu | ev | yatak, ocak, dolap |  |
| Süt Barı Papatya | yemek | günün yemeği, mercimek çorbası · soğanlı pierogi söyle; halina’ya siparişi lehçe ver · burada işe girilir | var |
| Saray Eczanesi | hizmet | ilaç |  |
| Yandan Ayır | hizmet | saç, sakal |  |

### Mokotów

| Kapı | Ne | Orada ne yapılır | Yemek |
|---|---|---|---|
| Sabinki Öğrenci Yurdu | hizmet | ev · zuza’yla ev ilanını çevir; iki kupaya kakao böl |  |
| Radyo Tamiri Lehim | dükkân | eski radyoda varşova’yı ara; bozuk radyonu baktır; lehim tutmayı öğren; hurda kutusunu ayıkla |  |
| Tuğla Kamienica | ev | yatak, ocak, dolap |  |
| Fırın Altı Buçuk | yemek | obwarzanek, peynirli poğaça | var |
| SGH Varşova Ekonomi Okulu | keyif | öğrenci kulüplerini gez; galeride sunuma hazırlan |  |
| SGH Kütüphanesi | keyif | eski yıllıkları karıştır; ders notlarını temize çek |  |
| Tenis Kulübü Toprak | dükkân | emekli çiftle bir oyun oyna; duvara karşı oyna; toprağı tırmıkla; maçı kenardan izle |  |
| Yeşil Merdiven İş Hanı | hizmet | kendi şuben · para |  |
| Kestane Eczanesi | hizmet | ilaç |  |
| Mokotów Polikliniği | hizmet | muayene |  |
| Puławska Bloğu | hizmet | ölçü, temizleme |  |
| Market Kavanoz | yemek | su, peynirli sandviç, mevsim meyvesi · haftalık erzak | var |
| Süt Barı Kepçe | yemek | günün yemeği, mercimek çorbası · ekşi çavdar çorbası al; wiesia’yla fişleri ayır · burada işe girilir | var |
| Bisikletçi Jant | dükkân | kampüs turu için sepet taktır; bisikletini baktır; lastik yamamayı öğren; dükkânın bisikletiyle bir tur · burada işe girilir |  |
| Kafe Virgül | yemek | bir çay, kaşarlı tost | var |
| Yeni Site | hizmet | saç, sakal |  |
