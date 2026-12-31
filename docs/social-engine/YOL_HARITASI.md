# SOCIAL ENGINE: yol haritası

**Yeni sohbet önce bunu okur.** Oyunun nereye gittiği, bugün ne olduğu, ne eksik olduğu ve sıradaki iş burada yazar.
Her işin ayrıntısı [PAKETLER.md](PAKETLER.md)'de, kodun nasıl çalıştığı [HANDOFF.md](HANDOFF.md)'dedir. Çelişirlerse: yön için bu
belge, teknik gerçek için kod ve HANDOFF geçerlidir. Son güncelleme 27 Aralık 2026.

İşaretler: **[Karar]** sahibinin sözüdür, değiştirilmez. **[Öneri]** geliştiricinin tasarımıdır; daha iyisi varsa
gerekçesiyle değiştirilir ve buraya yazılır.

## 0. Bir bakışta

**30 Aralık 2026 · Görsel cila.** Açılış, telefon, sokaklar, odalar, el oyunları ve yolculuklar için 20 önce–sonra çifti alındı. Dört kat yavaşlatılmış Chromium’da ortanca açılış 510,8 ms’den 495,6 ms’ye indi. Kare aralığı 16,7 ms kaldı. Oyun paketi %0,22 büyüdü.

**29 Aralık 2026 · Oynanış.** Sekiz hayat en az dört hafta oynandı. Birinde yıl atlayarak 2030’a varıldı. Hedefler, davetler, okul yolu, kira ve para özeti düzeltildi. Yıl geçerken para uyarısı her beş dakikada bir tekrarlanmaz. Aynı 200 tohumla beş geçim yolu karşılaştırılır.

**29 Aralık 2026 · Haritalar.** 47 semtte kapılar, yürüyüş, taksi duruşları, gidiş ve dönüşler denetlendi. Eski plandaki ev, eşya, aile ve araçlar güncel sokakta kontrol edilir. Kayıt sürümü 11 ve anahtarlar korunur.

**Oyun:** Gerçekçi bir Türkiye hayat simülasyonu RPG'si. GTA 6, Racon Manager, TC SIM, TC SIM: Boardworld, The Sims, Sanalika ve
ADDICTED'ın **harmanı**; en çok da TC SIM ile Boardworld. Daramcık, Kadıköy'ün hayalî bir mahallesi ve başlangıçtır.
**Yol:** önce Daramcık'ta her mekanik eksiksiz → sonra Kadıköy'ün kendisi → İstanbul'un ilçeleri → Ankara, İzmir → diğer şehirler.

> **Şu an neredeyiz (27 Aralık 2026):** **D1–D10, E1 ve E2 bitti, canlıda** (PR #511, #512, #515, #517, #518, #521, #523, #524, #525, #526, #531, #536, #539, #541, #542, #545, #546, #547, #548, #549, #550, #553, #555, #556, #557, #561): günlük düzen, zaman geçirme, ajanda; on işyeri,
> maaş, terfi, emeklilik; on okul, askerlik; dükkân; mülk, kiracı, tadilat, evden iş; memleketteki aile, ev arkadaşı, eşin kendi hayatı, düğün; çocuk; yaşlanma, uzun hastalık, "Seneye geç"; ömrün
> sonu, miras, çocukla devam, değişen komşular; yıldan yıla artan fiyat, maaş ve kira; faturalar, kredi kartı, birikim; bayramlar, özel günler, yılın hedefi, şenlik; kovalamaca, kaporta, garaj, araç buluşması; hazırlıklı büyük iş, gündüz soygunu, tanık, komiserle hat; cezaevinde yaşanan günler, kara para, rehinci, tefeci, köprü altı deposu; her yaşta ölüm ve onun haberi, kolda bir saat, on iki yer adı, bulaşıcı hastalıklar. polisin seni neyle tanıdığı, içeridekinin evi; unvan, ekip düzeni, rakiple masa, husumet, kapıya gelen rica, sokağın taktığı ad; on üç alışkanlık, iç ses, perşembe, poliklinik; akış, sır, tanışma, gazete, yankı, taksi; kedi, köpek, kulüp, seçim, meclis, apartman, ev partisi, sokakta söz, kart; duygu hâli, istek ve korku, mutfak, tamirat, hobi; salon, dövme, sinema, kütüphane, dövüş gecesi; bilardo, pota, kupa, gece yarışı, deniz, lunapark, kar; gazete, çekçek, on dört yer, pasaport, sokakta olanlar; takvimin kendi günleri, kesintiler; kefil, senet, evde bakılan anne, koruyucu aile, vasiyet; on iki edebiyat komşusu, cönk, gece radyosu; ikinci raf, kiler, tahtalar, dizi seti, masa tenisi, karaoke, yolun cezaları. **D10 Daramcık tamam** bitti.
> **C1 bitti** (PR #562’deki çalışma #566 ile birleşti): kayıt, para, düzen ve telefon hataları, görünüm ve hız ([C1 bölümü](PAKETLER.md)).
> **W1 bitti:** harita artık tek değil. Semt tek dosya veridir, gidilince iner; oraya vapurla, otobüsle, kendi aracınla gidilir, kayıt orada da alınır. Daramcık'ta hiçbir şey değişmedi: 620 kayıt bayt bayt, 20 noktadan görüntü piksel piksel aynı.
> **W2 bitti: Kadıköy oynanıyor.** Uydurma bir mahalle değil, Kadıköy'ün kendisi: iskele ve meydan, Altıyol'da Boğa, Çarşı, Bahariye ve tramvayı, Süreyya Operası, Kadife Sokak, Moda; suyun ötesinde Haydarpaşa. 31 bina, 45 komşu, dört kadrolu iş, beş hikâye, kendi günü (3 Haziran).
> Otobüsle, vapurla, metroyla ya da rıhtımdan yürüyerek gidilir; orada çalışıp Daramcık'ta oturulur. İş, hikâye, gün, tramvay ve büyük yapılar da artık **veridir** ([W2](PAKETLER.md)).
> Telefona **e-Vatandaş** geldi. Kod konu klasörlerine ayrıldı ([DOSYALAR.md](DOSYALAR.md)).
> **K1 ve W3a–d bitti:** Kadıköy'de Kaybolanlar Kulübü (yalnız orada); başka semte taşınma; uzakta daire, kiracı ve müdür; her yerde ayrı itibar, tanınırlık ve aranma; Kadife Sokak'ta bir köşe ve onu tutanlar. Köşe dışındakileri yeni yazılan her yer kendiliğinden alır.
> **W3e bitti.** Daramcık’taki dükkânın şubesini Kadıköy’de Saatli Han’da açabilirsin. Müdür tezgâha bakar. Fiş saymak için oraya gidersin. Kadıköy’de gözaltı, tahliye ve çekilen araçlar semtin kendi polis merkezinde.
> **V1 ve V2 bitti: araçlar ve yolculuk.** Üç yerde araç gövdesi, trafik, fren, geri vites, yerel hizmetler, otobüs, dolmuş, taksi, tutanak, bakım, komşuyla yolculuk ve bisiklet (Astra). Metro ve tramvay yalnız gerçek hatlarla; bindiğin her şeyin kendi geçiş sahnesi (Claude). Ayrıntı: [V1](PAKETLER.md#v1-araçlar), [V2](PAKETLER.md#v2-yolculuk).
> **A1 bitti: Ankara · Çankaya oynanıyor** (PR #571). Rüzgâr Turizm servisinden otobüsle gidilir.
> **M1: yerin mekânları.** Her semt kendine yakışanla yaşıyor: Çankaya'da pavyon, saz barı, ikramlı dürümcü; Kadıköy'de gece kulübü, deniz kenarında meyhane, opera. Ne olduğu kadar ne olmadığı da yazılı ([M1](PAKETLER.md#m1-yerin-mekânları)).
> **A2 ve A3 bitti: Ankara'nın sekizi, İzmir'in sekizi oynanıyor.** On beş yeni yer: 428 bina, 549 komşu, 104 mekân, 60 iş, 69 hikâye (Astra yazdı, Claude denetledi ve cilaladı). M1 ile birlikte tek yayında.
> **Toplu taşıma 2026–2027 [Karar]** (27 Aralık 2026, 17.20): üç şehirde 37 hat ve servis, hepsi ilk günden açık; Marmaray, Başkentray ve İZBAN dahil. Takvim ve fiyatlar 2017.
> **Sırada: İstanbul (A4), özel çalışma [Karar]** (18.18): "istanbul en detaylısı olanı". Çıtası öbür şehirlerden yüksek, birinci dalga on semt ([YERLER.md](YERLER.md#i̇stanbul)). Astra yazıyor; PR açmaz, yayınlamaz.

| Paket | Ne | Durum | 12. bölümdeki satırları |
|---|---|---|---|
| Aşama 0 | Büyük yükseltme (A–H) | **Bitti, canlıda** | hazır 51 mekanik |
| D1 | Zaman ve düzen, ajanda | **Bitti, canlıda** | 2 var |
| D2 | Kariyer | **Bitti, canlıda** | 4 var |
| D3 | Eğitim ve askerlik | **Bitti, canlıda** | 2 var |
| D4a | Dükkân | **Bitti, canlıda** | 3 var |
| D4b | Mülk, kiracı, tadilat, evden iş, eve hizmet | **Bitti, canlıda** | 4 var |
| D5a | Aile, ev arkadaşı, eş, düğün | **Bitti, canlıda** | 5 var |
| D5b | Çocuk | **Bitti, canlıda** | 2 var |
| D5c | Yıllar: yaşlanma, uzun hastalık, diş, terapi, "Seneye geç" | **Bitti, canlıda** | 2 var |
| D5d | Kuşak: ömrün sonu, miras, çocukla devam, komşuların değişmesi | **Bitti, canlıda** | 2 var |
| D6a | Para: fiyat, maaş ve kira yıldan yıla; 2018 yazı | **Bitti, canlıda** | 3 var |
| D6b | Faturalar, kredi kartı, üyelikler, bireysel emeklilik, altın günü, kripto | **Bitti, canlıda** | 3 var |
| D6c | Takvim: yılbaşı, Ramazan, bayramlar, doğum günleri; yıllık hedef; mahalle şenliği | **Bitti, canlıda** | 3 var |
| D7a | Araç ve kaçış: kovalamaca, boya ve plaka, parçacı, modifiye, buluşma | **Bitti, canlıda** | 3 var |
| D7b | İş ve tanık: hazırlıklı büyük iş, gündüz soygunu, tanık, komiserle hat | **Bitti, canlıda** | 4 var |
| D7c | İçerisi ve kara para: cezaevinde günler, aklama, rehinci, tefeci, karaborsa | **Bitti, canlıda** | 3 var |
| E1 | Ömür (ölmek için yaşlanmak gerekmez), akıllı saat, Daramcık'ın yer adları | **Bitti, canlıda** | 8 var |
| D7c'nin kalanı | Kameralar ve maske, dosya ayıklama, içerideki adamın ailesi | **Bitti, canlıda** | 2 var |
| D7d | Örgüt ve insan: unvan, adamlar, ekip düzeni, rakip, husumet, rica, yanına almak; suç profili, taşıma sınırı, lakap | **Bitti, canlıda** | 11 var |
| D8a | Bağımlılık (ADDICTED): on üç alışkanlık, iç ses, iz, gizlemek, tedavi, komşular; sabah niyeti, yüzleşme, nöbet | **Bitti, canlıda** | 11 var |
| D8b | Ün ve sır: sosyal akış, sır, tanışma, gazete, yankı, taksi | **Bitti, canlıda** | 7 var |
| D8c | Mahalle hayatı: hayvan, kulüp, seçim, meclis, ev partisi, rozet, apartman, sokakta söz, hediye | **Bitti, canlıda** | 11 var |
| D9a | Hâl ve heves: duygu, hedef, istek ve korku, mutfak, tamirat, yangın, hobi ve ders | **Bitti, canlıda** | 5 var |
| D9b | Beden ve akşam: spor salonu, dövme, birlikte dışarı çıkmak, Sokhane, dövüş gecesi | **Bitti, canlıda** | 6 var |
| D9c | Oyun ve su: bilardo, basketbol, kupa, gece yarışı, yüzme, dalış, sandal, lunapark, kar, oyun salonu | **Bitti, canlıda** | 3 var |
| D9d | İş, yol ve sokak: küçük işler, kaçamak ve tatil, pasaport ve vize, sokakta olanlar | **Bitti, canlıda** | 4 var |
| D9e | Yılların izi: dolu, sarsıntı, iki kapalı yıl, kesintiler, çanta ve sigorta | **Bitti, canlıda** | 2 var |
| D9f | Verilen sözler: kefil, senet, görücü, düşen anne baba, koruyucu aile, vasiyet, yuvarlak yaşlar | **Bitti, canlıda** | 6 var |
| D9g | Eller ve oyunlar: ikinci raf, kiler, tahtalar, dizi seti, masa tenisi, karaoke, yolun mektupları | **Bitti, canlıda** | 11 var |
| **E2** | Edebiyat komşuları: on iki kişi, aynı saate düşen iki şey, cönk, gece radyosu | **Bitti, canlıda** | 5 var |
| D10 | "Daramcık tamam" kapısı: tekrar eden sözler, uzun ölçüm, üç tarayıcı, az parça | **Bitti, canlıda; sahibinin sözü bekleniyor** | |
| **C1** | Cila ve hata avı. Kayıtlar, günlük düzen, telefon, çizim, yükleme ve W1 hazırlığı | **Bitti, canlıda** | [Ölçümler](PAKETLER.md) |
| **EV** | e-Vatandaş: telefonda kayıtlar ve başvurular | **Bitti, canlıda** | 1 var |
| **W1** | Bölge altyapısı: semt veri dosyası, semtten semte yol, 31 ilçenin tablosu, denetçi, konu klasörleri | **Bitti, canlıda** | |
| **W2** | Kadıköy: gerçek düzeni ve yapılarıyla; kendi işi, hikâyesi, günü, tramvayı, yürüyerek gitmek | **Bitti, canlıda** | |
| **W3a** | Taşınma: gidilen yerde kiralık ev, taşınma günü, orada günlük düzen, ilçeye göre kira | **Bitti, canlıda** | 1 var |
| **K1** | Kaybolanlar Kulübü: yalnız Kadıköy'de, çamaşırhanenin yedinci makinesinin arkasında gece yayını | **Bitti, canlıda** | 1 var |
| **W3b** | Uzaktan mülk: her yerde beş boy satılık daire, kiracısı ve ustası telefondan, bir de müdür | **Bitti, canlıda** | 1 var |
| **W3c** | Her yerde ayrı itibar, tanınırlık ve aranma | **Bitti, canlıda** | 1 var |
| **W3d** | Yerin kendi köşesi ve tayfası: tanışılır, istenir, tutulur, kaybedilir | **Bitti, canlıda** | |
| **W3e** | Başka semtte şube, yerin kendi karakolu | **Bitti, canlıda** | 2 var |
| **V1** | Araçlar ve yolcular (Astra) | **Bitti, canlıda** | 1 var |
| **V2** | Yolculuk: gerçek metro ve tramvay hatları, her aracın kendi geçiş sahnesi (Claude) | **Bitti, canlıda** | 2 var |
| **A1** | Ankara · Çankaya (Kızılay): harita, yapılar, komşular, sözler, işler, hikâyeler (Astra) | **Bitti, canlıda** | |
| **A2** | Ankara'nın kalan yedisi: Ulus, Keçiören, Yenimahalle, Mamak, Etimesgut, Sincan, Gölbaşı (Astra) | **Bitti, canlıda** | |
| **M1** | Yerin mekânları: her semte yakışan gündüz, akşam ve gece (Claude; metinlerin çoğu Astra) | **Bitti, canlıda** | 1 var |
| **A3** | İzmir'in sekizi: Konak, Karşıyaka, Bornova, Buca, Bayraklı, Balçova, Karabağlar, Gaziemir; toplu taşıma 2026–2027'ye göre (Astra) | **Bitti, canlıda** | |
| **A4** | İstanbul, birinci dalga (12): Eminönü, Sultanahmet, Beyoğlu, Galata, Beşiktaş, Ortaköy, Bebek, Üsküdar, Kuzguncuk, Balat, Karagümrük, Adalar ([YERLER.md](YERLER.md#i̇stanbul)) | **Bitti, canlıda** | |
| **A5** | İstanbul, ikinci dalga (5): Şişli, Mecidiyeköy, Eyüpsultan, Ümraniye, Sarıyer (Boğaziçi Üniversitesi'nin iki yerleşkesi). **Ertelendi [Karar]** (27 Aralık 21:21): Gaziosmanpaşa, Bakırköy, Ataşehir, Beykoz, Sarıyer'in kalanı; "belki daha çok semt ekleyebiliriz istanbula veya daha çok detay ile". Yapılmıyor **[Karar]**: Maltepe, Kartal, Pendik, Beylikdüzü | **Bitti, canlıda** (kalan semtler ertelendi) | |
| **M2** | **Her semtin kendi oyunu [Karar]:** her yerde yalnız orada olan bir mekanik; racon mahalleleri ve çeteleri, Adalar'da fayton ve köşk, çarşıda pazarlık, Boğaz turu, maç günü, hipodrom, her semtin özel mülkü; Daramcık'ta hepsi ([M2](PAKETLER.md#m2-semtin-kendi-oyunu)) | **Bitti, canlıda** | |
| **V3** | **Metrobüs [Karar]** (27 Aralık 20:53): gerçek hat, 44 durak, 24 saat; yalnız hattın yanındaki semtlerde (Kadıköy, Karagümrük, Balat; Mecidiyeköy ve Eyüpsultan A5 ile) ([V3](PAKETLER.md#v3-metrobüs)) | **Bitti, canlıda** | 1 var |
| **U1** | **Boğaziçi [Karar]** (27 Aralık 21:20): başlangıçta Galatasaray Lisesi mezunu olana Boğaziçi'nde lisans, sekiz bölüm; kulüpler, çim, bahar şenliği; üniversiteden arkadaş ve sevgili (hepsi yetişkin) ([U1](PAKETLER.md#u1-boğaziçi)) | **Bitti, canlıda** | 1 var |
| **G0** | **Küreselleşme [Karar]** (28 Aralık 00:16): Varşova’nın altyapısı; ülke, zloty, vize ve oturum kuralları, uçak, şehre göre hava ([KURESEL.md](KURESEL.md)) | **Bitti** (oyunda görünmez) | 1 var |
| **A6** | İstanbul, üçüncü dalga (5): Gaziosmanpaşa, Beykoz, Bakırköy, Ataşehir, Emirgan; her birinin özel mülkü ([ASTRA.md](ASTRA.md)) | **Bitti, canlıda** (28 Aralık) | |
| **V4** | **Uçak [Karar]** (28 Aralık 01:09): Sabiha Gökçen, İstanbul, Esenboğa, Adnan Menderes; Varşova gelince Chopin. Bilet, salon, güvenlik, pasaport memuru ve damgası, uçuş, bavul bandı ([V4](PAKETLER.md#v4-uçak)) | **Bitti, canlıda** | 1 var |
| **G2a** | **Kâğıtlar:** tek pasaport, tek vize, doksan gün kuralı, fazla kalana giriş yasağı, e-Vatandaş satırları ([G2a](PAKETLER.md#g2a-kâğıtlar)) | **Bitti, canlıda** | |
| **G2b** | **Oturum ve Lehçe:** Yabancılar Dairesi, numara, dosya, karar; uzun kalış vizesi; telefonda Lehçe dersi ve B1 sınavı; vatandaşlığa kadar giden yol ([G2b](PAKETLER.md#g2b-oturum-ve-lehçe)) | **Bitti, canlıda** | |
| **G3** | **SGH Management:** lise mezununa kabul, kayıt, altı dönem, dönem harcı, kulüpler, Juwenalia, rektör bursu, Türkiye'de denklik ([G3](PAKETLER.md#g3-sgh-management)) | **Bitti, canlıda** | 1 var |
| **G1** | **Varşova'nın ilk iki semti:** Śródmieście ve Mokotów; 64 bina, 72 komşu, 17 mekân, altı hikâye, iki özel mülk (Avlu Fotoğrafçısı, Bisiklet Atölyesi). Astra çizdi (#584), halkı Claude yazdı | **Bitti, canlıda** | |
| **G4** | **Varşova'da ev ve iş:** orada imzalanan kontrat, zloty kira ve maaş, yurt, çalışma mektubu, kâğıtsız çalışmanın bedeli, vergi iadesi, ev almak ([G4](PAKETLER.md#g4-varşovada-ev-ve-iş)) | **Bitti, canlıda** | 1 var |
| **V5** | **Duraklar bulunsun [Karar]** (28 Aralık 01:28): her durağa tabela, iki haritaya işaret, ekran kenarına ok, binaların rengi, **Rota**; Daramcık–Kadıköy tramvayı ([V5](PAKETLER.md#v5-duraklar)) | **Bitti, canlıda** | 1 var |
| **G5** | **Polonyalı doğmak:** Varşova'da uyanmak, Polonyalı aile, e-vize, ikamet, Türk vatandaşlığı, Varşova'da nikâh ([G5](PAKETLER.md#g5-polonyalı-doğmak)) | **Bitti, canlıda** | 1 var |
| **G6** | **Varşova'nın tamamı:** Stare Miasto, Praga-Północ, Wola, Żoliborz, Wilanów; beş özel mülk; neon avı, Wisła gemisi, Praga'da pazarlık; şehrin kendi otobüsü, tramvayı, metrosu, taksisi ([G6](PAKETLER.md#g6-varşovanın-tamamı)) | **Bitti, canlıda** | — |
| **G7** | **Varşova'nın düğünü ve raconu:** iki günlük wesele, Praga'da Pani Bożena'nın masası ([G7](PAKETLER.md#g7-varşovanın-düğünü-ve-raconu)) | **Bitti, canlıda** | 1 var |
| **G8** | **Varşova denetiminin düzeltmeleri:** dolmuş kalktı, boş tezgâhlar doldu, para birimi, taksi, levhalar ([G8](PAKETLER.md#g8-varşova-denetiminin-düzeltmeleri)) | **Bitti, canlıda** | 1 var |
| **G9** | **Türkiye denetiminin düzeltmeleri:** ilk günün kilidi, iniş yeri, peşin toplam, boş tezgâh, kapatma düğmesi ([G9](PAKETLER.md#g9-türkiye-denetiminin-düzeltmeleri)) | **Bitti, canlıda** | |
| **H1** | **Harita sokağın kendisi:** her şehrin kendi dokusu, hızlı yürüyüş ([H1](PAKETLER.md#h1-harita-sokağın-kendisi)) | **Bitti, canlıda** | |
| **W4** | **Açık hava:** on bir uğraş, altı tepe, çadır, üç yeni el oyunu; yedi oyunun listesinde "Yok" kalan son iki satır ([W4](PAKETLER.md#w4-açık-hava)) | **Bitti, canlıda** | 1 var |
| W5–W8 | Yeni şehirler | Sonra (Claude) | |

**Sayıyla:** 12. bölümdeki 166 satırın 164’ü çalışıyor, ikisi yok (doğa sporları, golf). Aşama 0’daki 51 hazır mekanik bu tablonun dışında. 24 Aralık'ta yedi oyunun taramasıyla 46, akşam sahibinin ekledikleriyle 26 satır, 25 Aralık'ta "eksik olmasın" sözüyle 8, edebiyat komşularıyla 5 satır daha listeye girdi; oyundan bir şey eksilmedi, plan genişledi. (Satırların ağırlığı eşit değildir; bu bir yüzde değil, sayımdır.)

### Yeni sohbet nasıl başlar

1. Bu belgenin **0. ve 1. bölümünü** oku. Sırada hangi paket var, buradan gör; başka işe atlama.
2. [PAKETLER.md](PAKETLER.md)'nin **0. bölümünü ve yalnız o paketin bölümünü** oku: kurallar, sayılar, bakılacak kod, kanıt orada.
3. [HANDOFF.md](HANDOFF.md)'nin 0–5. bölümlerini oku: kod nasıl çalışıyor, nasıl denenir, nasıl yayınlanır.
4. `git fetch` yap; `git log origin/main -15 -- src/games/social-engine docs/social-engine` ile yazılanın doğru olduğunu, `git branch -r | grep
   social-engine` ile yarım kalmış bir dal olup olmadığını denetle. Yarım dal varsa **oradan sürdür**, baştan yazma.
5. Oyunu masaüstünde ve 390×700 telefonda aç, yarım saat oyna. Sonra koda dokun.
6. İşi bitirince bu bölümü ve durum tablolarını **aynı PR'da** güncelle.

**Hangi belge ne işe yarar?** Bu üçü yeter: *YOL_HARITASI* yön ve sıra, *PAKETLER* her işin ayrıntısı, *HANDOFF* kod. BALANCE ölçüm tablosudur.
GAME_DESIGN, SOCIETY_ENGINE, TECHNICAL_SPEC ve ACCEPTANCE_TESTS ilk sürümün belgeleridir; bunlarla çelişirse bu üçü geçerlidir.

## 1. Oyun nedir

Gerçekçi bir **Türkiye hayat simülasyonu RPG'si**. Daramcık'ta bir odada, cebinde birkaç yüz lirayla başlarsın. Çalışır,
okur, âşık olur, borca girer, dükkân açar, suça bulaşır, taşınırsın. İstersen bütün ömrün Daramcık'ta geçer, istersen
Ankara'da memur, İzmir'de kafe sahibi, Ümraniye'de atölyeci olursun. Dünya sana uymaz, sen dünyada yer açarsın.

### Sahibinin kararları

- **[Karar]** Asıl hedef gerçekçi Türkiye simülasyonudur. Yön TC SIM ve TC SIM: Boardworld'e kayar (23 Aralık 2026).
- **[Karar]** Oyun GTA 6, Racon Manager, TC SIM, Boardworld, The Sims, Sanalika ve ADDICTED'ın **harmanıdır**: onlardan ayrı bir şey olmaya
  çalışmaz, hepsinin mekaniğini tek hayatta birleştirir. Ağırlık TC SIM ile Boardworld'dedir. Mekanik ve fikir alınır; hiçbir oyunun adı,
  resmi, metni ya da haritası kopyalanmaz.
- **[Karar]** **Önce Daramcık kusursuz.** Bütün mekanikler Daramcık haritasında eksiksiz çalışmadan dünya büyümez.
- **[Karar]** Daramcık, İstanbul Kadıköy'ün **hayalî bir mahallesidir** ve oyunun başlangıcıdır.
- **[Karar]** Oyun başladıktan sonra oyuncu başka ilçeye ya da şehre taşınabilir; birçok şehirde ev, konut, mal, mülk alabilir.
- **[Karar]** Tamamen serbest ama **mantıklı** bir RPG. Her şey yapılabilir, her şeyin yeri, süresi, bedeli ve sonucu vardır.
- **[Karar]** Oyun **2017'de** başlar. 1980'ler ya da 1999 gibi başka başlangıç yılları dünya tamamlanınca düşünülür.
- **[Karar]** Görünüm aynı kalır: piksel sanatı, düz üstten, neon. Sahibi bu biçimi beğeniyor; ara geliştirmeler olabilir, yön değişmez.
- **[Karar]** Haritalar da bu yöne göre kurulur: Türkiye → şehir → ilçe → mahalle (6. bölüm).
- **[Karar]** İlham alınan yedi oyunun içindeki seçenekler **olabildiğince eksiksiz** alınır ve tek hayatta harmanlanır (24 Aralık 2026). ADDICTED buna örnektir: her
  madde ayrı ayrı, ayrıntılı. Sıra bozulmaz: her seçenek kendi paketinde yapılır. 24 Aralık'ta yedi oyun tarandı; bulunanlar 12. bölüme ve PAKETLER.md'deki
  "Taramada eklenenler" bölümlerine yazıldı.
- **[Karar]** **Ölmek için yaşlanmak gerekmez** (24 Aralık 2026): herkes, her yaşta, kendi hayatının sebebiyle ölebilir; ölüm önce haber verir, karar oyuncunundur, geri alınmaz. İntihar ve çocuk ölümü oyunda yoktur.
- **[Karar]** Telefonun yanında bir **akıllı saat** vardır; Daramcık'ın on iki yer adı daha haritaya girer (24 Aralık 2026, PAKETLER.md E1).
- **[Karar]** **Harman kuralı:** hiçbir ek yalnız menü olmaz; yeri, süresi, bedeli, sonucu olur, en az iki sistemi değiştirir; aynı işi yapan iki sistem olmaz.
- **[Karar]** **Sıra:** E1 → D7c'nin kalanı → D7d → D8a → D8b (iki yayın: D8b, D8c) → D9 → D10 → **C1** → W1. D10 kapısı kapanmadan W1 başlamaz.
- **[Karar] Önce cila, sonra dünya** (sahibinin sözü, 25 Aralık 2026, 22:16): "oyunu diğer semtlere şehirlere yaymaya başlamadan önceki tüm işleri tamamla. diğer semtlere geçmeden önce fable ile cila atalım istiyorum ki bir sonraki zorlu işlerimiz için de kolaylık olur hem."
- **[Karar] Cilayı ve hata avını Codex yapar** (26 Aralık 2026, 01:14): "cila ve bug fix'i chat gpt codex astra 6.3 ultra'ya yaptıralım." **[Öneri]** Codex tek bir PR açar; Claude eski kayıtları, dengeyi ve kuralları denetleyip yayına alır.
- **[Karar] Dünyanın iş bölümü** (26 Aralık 2026, 13:46 ve 18:26): Ankara ya da İzmir ilçeleriyle birlikte Astra'ya verilebilir; Claude denetler, cilalar, yayınlar. "Artık hızlanalım biraz. Semt ve şehir genişletmelerine geçelim."
  **[Öneri] Sıra:** W1 → aynı anda **A1** (Astra: Çankaya) ile **W2** (Claude: Kadıköy) → W3 (Claude) → Ankara'nın kalan yedi ilçesi, sonra İzmir (Astra) → İstanbul'un ilçeleri ve hepsinin cilası (Claude). Önce tek semt, sonra kalanı: ilkinde öğrenilen diğerlerine yazılır.
- **[Karar] Yerler gerçektir** (26 Aralık 2026, 20:59 ve 21:07): "ikinci semt random olmayacak. direkt kadıköy'e başlamalıydın." · "hata ve eksik olmasın. kadıköy önemli. hatta diğer semt ve şehirler de önemli. birebir aynı olamaz ama tutarlı bir pixel art kadıköy istanbul vesaire olmalı. oyun formatına da uygun."
  İlçe, cadde, meydan ve yapı adları gerçek; dükkânlar ve insanlar uydurma ([SEMT_REHBERI.md](SEMT_REHBERI.md), 4. bölüm). Daramcık uydurma kalır: hayatın başladığı, Kadıköy'ün yanı başındaki mahalle.
- **[Karar] Harita ve görsel yükü Astra'da** (26 Aralık 2026, 21:37): "iyi olmuş kadıköy fena değil. daha iyileştir. hataları gider eksikleri gider. astra aynı formatta diğer şehir ve semtleri halletsin sen gerekli altyapıyı falan kurduktan sonra. asıl harita ve görsel yükü astraya verelim. astra görsel üretme konusunda daha hızlı. ama astra formattan dışarı çıkmasın ona göre talimatı verelim."
  Yukarıdaki sıranın yerine geçer: **A1** Çankaya → **A2** Ankara → **A3** İzmir → **A4–A5** İstanbul (hepsi Astra); Claude aynı anda W3. Astra yalnız yerin kendi dosyalarına dokunur; eksik altyapıyı PR'a yazar.
- **[Karar] e-Vatandaş** (26 Aralık 2026, 18:43): telefonda uydurma bir kamu uygulaması; gerçek hizmetin adı, logosu, görünüşü yok; giriş, şifre, kimlik numarası istemez. Haritalar bitene kadar oyuna giren son ek budur.
- **[Karar] Dosyalar konuya göre durur** (26 Aralık 2026, 18:26): "bir ekleme çıkarma güncelleme geliştirme yapmak istediğimizde işlerimiz kolay olmalı." ([DOSYALAR.md](DOSYALAR.md))
- **[Karar] Asıl mesele dünyadır** (25 Aralık 2026, 21:50): "asıl mevzu zaten burada başlayacak. tüm eksikleri kapattıktan sonra haritayı genişleteceğiz. oyun formatına uygun şekilde. oyunu diğer semtlere şehirlere yayacağız."
- **[Karar]** (25 Aralık, sahibi) "Hataları düzeltiriz. Önemli olan eksik olmasın." Önce eksiksizlik: 12. bölümün her satırı ve sahibinin 24 Aralık listesi madde madde
  kapanır. Baştan sona uzun prova (otomatik oyuncu, on tekrar) GitHub'da koşar, burada kısa prova yapılır; hiçbir sınama atlanmaz, gevşetilmez.
- **[Karar]** Canlı yapay zekâ yok; oyun içi akıllı sistem var. 18+ sınırları HANDOFF.md 1. bölümdedir.

> **Eskiyen kural:** GAME_DESIGN.md "gerçek yer adı yoktur" der. Yeni yönle değişti: **şehir ve ilçe adları gerçek**, mahalle,
> sokak, dükkân ve insanlar **kurgudur**. Gerçek marka, gerçek kişi ve gerçek parti yine yoktur. [Öneri]

## 2. Bugün oyunda ne var

D10 envanteri C1 ile karşılaştırıldı. "Eksik" sütununda yalnız başka semt ve şehirlerin işi kalır; satır satır döküm 12. bölümdedir.

| Alan | Nerede, ne var | Eksik |
|---|---|---|
| Karakter, nitelik, huy, çanta | `rpg.ts`, `habit.ts`, `duygu.ts`, `heves.ts`: 6 nitelik, 6×3 ağaç, on bir ruh hâli, on büyük istek, elli üç küçük istek, dokuz korku | |
| Beden, sağlık, ömür | `clinic.ts`, `age.ts`, `govde.ts`, `bulas.ts`, `tani.ts`, `fate.ts`, `saat.ts`: uzun hastalık, spor salonu, bulaşıcı hastalıklar, otuz üç ölüm sebebi ve son şans, koldaki saat | |
| Konuşma, ilişki, hafıza, dedikodu | `memory.ts`, `gossip.ts`, `aims.ts`, `secret.ts`, `sokak.ts`, `edebiyat.ts`, `ses.ts`: selam, sataşma, sır, tanıklık, arkadaş grupları; on iki edebiyat komşusu; gençle yaşlının ayrı konuştuğu, hemen geri gelmeyen sözler | |
| Hikâyeler | `story.ts`, `tales.ts`, `world/` altındaki sahneler | Daramcık dışına uzanan hikâye |
| Aşk, evlilik, çocuk, kuşak | `life.ts`, `match.ts`, `wedding.ts`, `household.ts`, `child.ts`, `family.ts`, `heir.ts`, `vefa.ts`: tanışma, düğün, eşin işi, çocuğun büyümesi ve okulu, anne babaya bakmak, koruyucu aile, miras, çocukla devam | |
| Çalışma | `career.ts`, `world/work/jobs.ts`: on işyeri, meslek yolları, görüşme, terfi, kovulma, işsizlik, emeklilik; gazete, çekçek, kurye, nakliye | |
| İşletme | `shop.ts`, `orders.ts`, `life.ts`: üç dükkân yeri, sekiz iş, stok, veresiye, eleman, denetim, batma; seyyar tezgâh, ithalat ofisi, `sube.ts` ile başka semtte müdürlü şube | |
| Eğitim, askerlik | `school.ts`, `service.ts`: açık lise, kurslar, ustalık, kamu sınavı, üniversite; yoklama, tecil, sevk, bedelli | |
| Banka, piyasa, borç, fatura | `finance.ts`, `market.ts`, `card.ts`, `bills.ts`, `nest.ts`, `dues.ts`, `prices.ts`: kredi, kart, birikim, altın günü, icra, elektrik ve su, kefil, senet, enflasyon | |
| Ev | `house.ts`, `ev.ts`, `quarter.ts`, `bina.ts`: yirmi altı eşya, yirmi dört yemek, arıza ve yangın, ev arkadaşı, aidat, apartman kavgası, oda yarışması, ev toplanması | |
| Kiralık ve satılık | `life.ts`, `estate.ts`: daireler, ofis, konut kredisi, kiracı, tadilat, vergi, uzaktan mülk ve müdür | Şile’de arsa |
| Kıyafet, tarz, dövme | `wear.ts`, `govde.ts`: on altı parça, terzi, kılık değiştirme, dövme ve sakal | |
| Araç | `wheels.ts`, `garage.ts`, `chase.ts`, `trafik.ts`, `dama.ts` ve [V1](PAKETLER.md#v1-araçlar). Dört motorlu araç, bisiklet, canlı trafik, bakım, kaza, modifiye, garaj, kovalamaca, yarış, otobüs, dolmuş, taksi, moped, komşuyla yolculuk, ceza ve muayene | Uzun yol (W4) |
| Suç, polis, adalet | `crime.ts`, `caper.ts`, `chase.ts`, `witness.ts`, `jail.ts`: on dokuz suç türü, planlı işler, maske ve kamera, tanık, delil, dava, cezaevi günleri, avukatla dosya, semte göre aranma ve yerel karakol (`karakol.ts`) | |
| Tayfa ve bölge | `crew.ts`, `nizam.ts`, `shade.ts`: dört bölge, iki rakip, on bir kişi, karşı masa, arabulucu, faizci, emanetçi, Kadife köşesi ve Listeciler | |
| Gece, kumar, alışkanlık | `night.ts`, `vice.ts`, `gamble.ts`, `habit.ts`, `sabah.ts`, `yuzles.ts`, `gorus.ts`: Sokhane, Yıldız Pavyon, Amhane, on madde, iç ses, sabah niyeti, polikliniğe başvuru, perşembe halkası | |
| Telefon ve ün | `phone.ts`, `fame.ts`, `share.ts`, `trade.ts`: arama, mesaj, akış, takipçi, reklam, Elden, ödünç, dolandırıcı | |
| Mahalle | `meclis.ts`, `club.ts`, `kart.ts`, `kopek.ts`, `days.ts`: muhtarlık seçimi, meclis, dernek, gönüllülük, altı kulüp, kart, köpek ve kedi, bayram, düğün, cenaze | |
| Uğraş ve eğlence | `hobi.ts`, `zanaat.ts`, `gezi.ts`, `ring.ts`, `oyun.ts`, `su.ts`, `yol.ts`: yedi uğraş, beş kurs, sinema ve sahne, kütüphane, bilek ve ring, bilardo, pota, masa tenisi, kupalar, deniz, lunapark, on dört yere yolculuk; yirmi bir el oyunu | |
| Takvim ve dünya | `season.ts`, `donem.ts`, `olay.ts`: mevsim, dolu, sarsıntı, iki kapalı yıl, elektrik kesintisi, sokakta kendiliğinden olan on sekiz olay | |
| Zamanı ilerletme, ajanda | `routine.ts`, `pass.ts`, `years.ts`, `agenda.ts`, `diary.ts`: günlük düzen, geçirme ve durma, "Seneye geç", söz, erteleme, çakışma | |
| Harita | `world/district.ts` üzerinden okunur; `world/areas/` altında semtler, `world/turkiye.ts` içinde 31 ilçe. Daramcık: üç mahalle, yirmi sekiz bina, elli dört kapı, on dokuz yer adı, tramvay ve vapur | Başka ilçe ve şehir (W1–W8) |
| Kayıt ve ölçüm | `save.ts`, `keep.ts` sürüm 9, 10 ve 11’i açar. İkinci sekme yeni kaydı korur. `stress.mjs` takılmayı, `replay.mjs` günlük kayıtları denetler | |

## 3. Hangi oyundan ne alınıyor

Aynı depodaki oyunların **kuralı ve verisi okunur, kodu taşınmaz**; Social Engine'in dakikalık, deterministik dünyasına göre
yeniden yazılır.

| İlham | Alınan | Depoda nereye bakılır |
|---|---|---|
| TC SIM | Kariyer, eğitim, askerlik, sigorta, aile, kuşak, yıl ekonomisi, ilçe katsayıları | `public/games/tc-sim/js/`: `catalog`, `education`, `askerlik`, `social-insurance`, `parenthood`, `lifetime`, `period-economy`, `locations`, `quarters`, `mortgage` |
| Boardworld | Şehir, ilçe, yol süreleri, yerel iş piyasası, kurumlar, ajanda | `public/games/tc-sim-boardworld/`: `expansion-geography`, `expansion-economy`, `expansion-districts`, `expansion-institutions`, `calendar`, `masa/geo-*` |
| Racon Manager | Adam, itibar, husumet, emlak, mahalle haritası | `public/games/racon/` |
| ADDICTED | On üç alışkanlığın ayrı ayrı etkisi ve yoksunluğu, iç ses, akşam yüzleşmesi, tetik, karışım riski, bedende kalan iz, gizlemek, temiz gün, destek (D8a) | `src/games/addicted/src/` (`icerik.js`, `engine.js`, `argo.js`) ve `docs/addicted/README.md` |
| GTA tarzı | Serbest dolaşım, araç, aranma, planlı iş, farklı semt havası | Yalnız fikir |
| The Sims tarzı | Ev kurma, ihtiyaç, ev halkı, kuşak | Yalnız fikir |
| Sanalika tarzı | Tarz, ev gezme, sosyal çevre, ortak mekân | Yalnız fikir |

## 4. Kapı: "Daramcık tamam" ne demek

Dünya bu listenin **hepsi** işaretlenmeden büyümez.

- [x] 2. bölümdeki her satır ve 12. bölümde D paketlerine bağlı her mekanik "Var".
- [x] Her sistem para, zaman, itibar ya da ilişkiden en az ikisine bağlı. Yalnız menüden ibaret sistem yok.
- [x] Beş yaşam yolu (dürüst iş, ticaret, suç, kumar, karışık) ve yeni **kariyer** ile **esnaf** yolları 200 tohum × 180
      günde dengeli; bir yol ikinciyi iki kattan fazla geçmiyor.
- [x] En az 30 tohum × 5 oyun yılı takılmadan, hatasız, sonsuz para olmadan akıyor.
- [x] Yeni oyuncu açıklama okumadan ilk günü bitiriyor (`eyes.mjs`).
- [x] Masaüstü ve telefonda her ekran geçiyor; Chromium, WebKit ve Firefox turu temiz (`tour.mjs`).
- [ ] Sahibi oyunu kendi telefonunda oynayıp "Daramcık tamam" dedi.

## 5. Aşamalar

Her paket bir ya da iki PR'dır ve canlıya çıkar. **Ayrıntılı plan [PAKETLER.md](PAKETLER.md)'dedir;** eksiksizlik listesi 12. bölümdeki envanterdir. Sırayı bozma: sonraki paketler öncekine yaslanır.

### Aşama 0: yükseltmeyi bitir (bitti)
- [x] A telefon, B görüntü, C ilk on dakika, D his: canlıda.
- [x] E derinlik, F denge, G paylaşım, H sağlamlık: tek PR ile canlıda. Aşama aşama ne yapıldığı HANDOFF.md 0. bölümdedir.

### Aşama 1: Daramcık'ı tamamla [Öneri: paketler ve sıra]

| Paket | İçerik | Kabul |
|---|---|---|
| **D1 Zaman ve düzen** ✓ | Günlük düzen kur (iş, yemek, uyku, spor); "yarına", "haftaya", "aya" geç. Önemli bir şey olunca durur: mesaj, baskın, fatura, hastalık, davet. Geçen günler gerçekten simüle edilir | Aynı tohumda elle oynanan ve geçilen hafta aynı kurallara uyar; bir hafta telefonda 5 saniyeden kısa; hiçbir önemli olay atlanmaz |
| **D2 Kariyer** ✓ | Kadrolu iş: ilan, görüşme, deneme süresi, maaş günü, izin, terfi, kovulma, kıdem, sigorta günü, emeklilik. En az 8 iş, 3 meslek yolu | Kariyer yolu denge tablosunda; işini ihmal eden kovulur, iyi çalışan yükselir; her işin haritada yeri var |
| **D3 Eğitim ve askerlik** ✓ | Açık lise, meslek kursu, üniversite; ders, sınav, diploma, harç. Askerlik: yoklama, tecil, sevk, dönüş | Diploma gerçekten iş açar; askerlik kariyeri, aşkı ve borcu etkiler; yaş ve cinsiyete göre mantıklı |
| **D4 Esnaflık** ✓ | Dükkân haritada bir kapıdır: içine girilir, mal alınır, fiyat konur, eleman tutulur, komşular gerçekten alışveriş eder, zabıta gelir. Satılık mallar da haritadaki yerine kavuşur | Dükkânın cirosu gelen müşteriden çıkar; bırakılan dükkân batar; iki basışlık para döngüsü yok |
| **D5 Aile ve kuşak** ✓ | Anne baba ve memleket, çocuğun büyümesi, okulu, huyu; yaşlanma; hayat bitince yetişkin çocukla devam | Üç kuşak art arda oynanır; miras, borç ve itibar mantıklı devrolur |
| **D6 Yıllar** ✓ | Ücret, kira, fatura ve fiyat yıldan yıla artar; asgari ücret ve zam ayı; yılbaşı ve bayram | 2017–2025 fiyat düzeyi 7. bölümdeki tabloya uyar; hiçbir fiyat elle iki yerde yazılmaz |
| **D7 Suçun devamı** | Hazırlıklı büyük iş (keşif, ekip, alet, kaçış), araçla kovalamaca, cezaevinde yaşanan günler | Suç hızlı ama bedelli kalır; 18+ sınırları aynı |
| **E1 Ömür, saat, adlar** ✓ [Karar] | Her yaşta, kendi sebebiyle ölüm ve onun haberi; akıllı saat; on iki yer adı; bulaşıcı hastalıklar | Dört yolun ömür dağılımı 200 tohumda ölçülür; her sebep için bir test; aynı tohum aynı ölümü verir; eski kayıtta açılınca kimse ölmez |
| **D8 Çevre ve ün** | Sosyal akış ve ün, sır ve iyilik borcu, ev partisi, hayvan sahiplenme, bağımlılığın iç sesi ve temiz günler, muhtarlık seçimi | Her biri en az iki başka sistemi değiştirir |
| **D9 Beden ve boş zaman** | Spor salonu, bedenin görünüşe yansıması, hobiler, birlikte dışarı çıkma, oyunlar ve turnuvalar | Hiçbiri yalnız menü değil: yeri, süresi, bedeli ve getirisi var |
| **D10 Kusursuzluk** ✓ | 4. bölümdeki kapı listesi: denge, uzun ömür, üç tarayıcı, telefon, metin | Listenin hepsi işaretli (son satır sahibinin) |
| **C1 Cila ve hata avı** | ChatGPT Codex Astra 6.3 Ultra ile: görünüm, his, akıcılık, hatalar, kodun genişlemeye hazırlığı (PAKETLER.md) | Aynı ölçümler daha iyi, hiçbir sınama gevşemedi, bulunan her hatanın sınaması var |

### Aşama 2: dünyanın iskeleti [Öneri]

| Paket | İçerik | Kabul |
|---|---|---|
| **W1 Bölge altyapısı** | 6. bölümdeki yapı. Oyuncu için **hiçbir şey değişmez**; Daramcık yeni düzende ilk bölge olur | Eski ve yeni sürümde aynı tohumun 30 günü aynı; aynı noktadan görüntü piksel piksel aynı; eski kayıt açılır |
| **W2 İlk yolculuk** | Kadıköy ilçe haritası ve ikinci oynanan mahalle. Yürüyerek, tramvayla, araçla geçiş | Geçiş 1,5 saniyeden kısa; iki mahallenin insanı ve olayları ayrı yaşar |
| **W3 Taşınma ve mülk** | 7. bölümdeki kurallar: taşınma, birden çok ev, kiracı, uzaktan yönetim | Taşınan oyuncunun işi, davası, borcu ve ilişkisi mantıklı sonuç verir |

### Aşama 3: İstanbul [Öneri]
- **W4:** Üsküdar, Beşiktaş, Fatih, Ümraniye. Beş ilçede beş ayrı geçim: kültür, iskele, ofis, çarşı, sanayi.
- **W5:** Kalan on ilçe, ikişer ikişer.

### Aşama 4: Türkiye [Öneri]
- **W6 Ankara**, sonra **W7 İzmir**: önce merkez ilçe, sonra diğerleri. Otogar, tren, uçak, uzun yol.
- **W8:** Diğer şehirler. Önerilen sıra: Bursa, Antalya, Adana, Trabzon, Gaziantep, Eskişehir. Sahibi değiştirebilir.

## 6. Dünya nasıl kurulur

### Dört kat harita [Öneri]

| Kat | Oyuncu ne görür | Ne yapar |
|---|---|---|
| Türkiye | Şehirler | Otobüs, tren, uçak, araç; şehirler arası taşınma |
| Şehir | Gerçek ilçeler | İlçeye gitme, kira ve iş karşılaştırma |
| İlçe | Oynanan mahalleler ve kapıları | Mahalle seçme, emlak bakma |
| **Mahalle** | Bugünkü oyun ekranı | Yürüme, yaşama, her şey |

Her ilçenin **kendisi** oynanır: meydanı, caddesi, yapıları kendi sırasıyla. Tamamı karo karo çizilmez; orayı bilen birinin tanıyacağı kadarı çizilir. Daramcık tek uydurma mahalledir **[Karar]**.

### İlçeler
Boardworld'deki 31 ilçe temel alınır: **İstanbul 15** (Kadıköy, Beşiktaş, Şişli, Üsküdar, Ümraniye, Fatih, Beyoğlu, Bakırköy,
Ataşehir, Maltepe, Kartal, Pendik, Sarıyer, Eyüpsultan, Beylikdüzü; bunlardan Maltepe, Kartal, Pendik ve Beylikdüzü'nün sokağı çizilmiyor **[Karar]**), **Ankara 8** (Çankaya, Altındağ, Keçiören, Yenimahalle, Mamak,
Etimesgut, Sincan, Gölbaşı), **İzmir 8** (Konak, Karşıyaka, Bornova, Buca, Bayraklı, Balçova, Karabağlar, Gaziemir).
Yol süreleri de oradan başlar: Kadıköy–Üsküdar 25, Kadıköy–Ataşehir 30, Üsküdar–Beşiktaş 35 dakika, şehirler arası 6 saat.
İlçe ve şehir haritasının çizimi için `masa/geo-*.mjs` kullanılabilir. O veri OpenStreetMap'tendir (ODbL): kaynak yazısı
oyunda görünür, varlık kaydına işlenir.

### Bir mahalle en az neyi taşır
Kopyala yapıştır mahalle yapılmaz. Her yeni mahallede:
- 60–120 × 36 karo, en az 12 bina, en az 4 girilen mekân, en az 18 komşu (her biri isim, huy, iş, kendi lafı).
- **Kendi imzası:** bir meydan ya da yapı, bir ses, bir renk havası, yılda bir gün, başka yerde olmayan bir geçim.
- En az 3 yerel iş, 3 kiralık, 2 satılık ev, 1 satılık dükkân; en az 1 hikâye zinciri (3 sahne).
- Polis, tayfa ve esnaf düzeni Daramcık'tan **farklı**.

### Teknik yapı [Öneri]
**W1 ile kuruldu.** Haritayı oyun yalnız `world/district.ts` üzerinden okur; arkasındaki `world/map.ts` bulunulan semti tutar (`lay`) ve gidilince aynı listeleri yeniden doldurur. Başka semtteki ev, yer ve tezgâh
**eksik değil uzaktır**: adıyla sorulunca bulunur, kimsenin erişemeyeceği yerdedir. Aşağıdaki taslaktan ayrılan yerler: ızgara her semtte aynıdır (120 × 36); `place` ve `areas` yalnız Daramcık dışına çıkılınca yazılır, böylece eski kayıtlar bayt bayt aynı kalır;
kimliklerin başına `alan/` değil semtin ön eki gelir (`dos.kestane`), çünkü Daramcık'ın kimlikleri eski kayıtlarda yazılıdır.

```ts
type AreaDef = { id: string; city: string; district: string; name: string; w: number; h: number;
  build(): AreaMap;            // karo, bina, yer, eşya; bugün map.ts'te olan her şey
  people: PersonDef[]; services: Service[]; gates: Gate[]; mood: Mood };
// World'e eklenenler
place: { area: string };                    // oyuncu nerede
areas: Record<string, AreaState>;           // uyuyan mahallelerin özeti
```

- **[Karar] Üç oyun, tek hayat (25 Aralık 2026):** TC SIM, Boardworld ve SOCIAL ENGINE aynı hayatın üç biçimidir; içerikleri birbirini tutar, biçimlerine dokunulmaz. Daramcık'ın bütün komşuları ve sözleri
  ortak Daramcık paketine de gider (`scripts/daramcik-lines-build.mjs`, sonra `daramcik-pack-sync.mjs` ve `daramcik-locale-apply.mjs`); yalnız altı hikâye kişisi burada kalır. Kadro değişince `daramcik-pack.test.mjs` de geçmelidir.
  Geceler, maddeler, silahlar, suçlar ve günlük iş sayısı (`NIGHTS`, `DRUGS`, `STUFF`, `CRIMES`, `JOBS_PER_DAY`) burada değişirse rapora yazılır ki öbür iki oyuna da taşınsın.
- Aynı anda **tek mahalle** dakika dakika yaşar. Diğerleri uyur; günde bir kez özetle ilerler (kira, iş, haber, ilişki).
- Uyuyan mahalleye dönünce aradaki günler kurallarla kapanır; oyuncunun tanıdıkları kaybolmaz.
- Her mahallenin **kendi zar akışı** olur. Bir yere gitmek başka yerin gününü değiştirmez.
- Rakam yerine kimlik saklanır: evler, dükkânlar ve kapılar `alan/id` biçiminde (`daramcik/marti`).
- Her mahalle ayrı dosyaya derlenir, gidilince iner. Sesler yalnız `app-*` içinde kalır (`silence.test.mjs`).
- Kayıt sürümü artar; 9 ve sonrası `bringForward` ile açılmaya devam eder.

| Bütçe | Sınır |
|---|---|
| Açılışta inen betik, telefona giden sıkışık hâliyle | 450 KB (`build.mjs` aşınca derlemez) |
| Açılış, 4 kat yavaş işlemci ve 9 Mbit hatta | 6 saniye |
| Bir mahallenin dosyası | 80 KB |
| Kayıt (10 yıl, 5 mahalle) | 1 MB |
| Mahalle geçişi | 1,5 saniye, 4 kat yavaş işlemcide 3 saniye |
| Kare süresi | Bugünkünden kötü değil |

## 7. Ekonomi, taşınma, mülk

### Fiyatın tek formülü [Öneri]
`fiyat = 2017 taban fiyatı × ilçe katsayısı × yıl katsayısı × konfor`. Emlakta buna endeks eklenir. Sayı tek yerde durur.

**Yıl katsayısı** (yıllık ortalama tüketici fiyatı, 2017 = 1; Dünya Bankası FP.CPI.TOTL, TC SIM `period-economy.js`):

| 2017 | 2018 | 2019 | 2020 | 2021 | 2022 | 2023 | 2024 | 2025 |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 1,00 | 1,16 | 1,34 | 1,50 | 1,80 | 3,10 | 4,77 | 7,56 | 10,20 |

Bu tablo D6a ile oyundadır: fiyatlar TÜİK'in ay ay değişimiyle yürür, yılların ortalaması buna yüzde üç içinde uyar (`prices.test.ts` bu tabloyu
okuyup denetler). 2025'ten sonrasını oyunun kendi modeli yürütür: yılda yüzde 27'den 6'ya inen bir artış. Asgari ücret, kira tavanı, kur ve konut
fiyatının kaynakları PAKETLER.md'nin sonundadır; yeni sayı **resmî kaynaktan bakılıp kaynağıyla** yazılır, akıldan yazılmaz.

**İlçe katsayısı** (Kadıköy = 1; TC SIM `locations.js`'teki oyun katsayılarından çevrildi, gerçek piyasa ölçümü değildir):

| Şehir | İlçe | Kira | Satın alma | Geçim |
|---|---|---:|---:|---:|
| İstanbul | Kadıköy | 1,00 | 1,00 | 1,00 |
| İstanbul | Şişli | 1,12 | 1,09 | 1,05 |
| İstanbul | Beşiktaş | 1,09 | 1,12 | 1,02 |
| İstanbul | Beyoğlu | 0,94 | 0,87 | 0,98 |
| İstanbul | Üsküdar | 0,85 | 0,86 | 0,91 |
| İstanbul | Ümraniye | 0,79 | 0,79 | 0,92 |
| İstanbul | Fatih | 0,78 | 0,77 | 0,89 |
| Ankara | Çankaya | 0,81 | 0,91 | 0,89 |
| Ankara | Yenimahalle | 0,65 | 0,62 | 0,83 |
| Ankara | Keçiören | 0,61 | 0,60 | 0,82 |
| Ankara | Etimesgut | 0,58 | 0,58 | 0,81 |
| Ankara | Mamak | 0,55 | 0,55 | 0,79 |
| İzmir | Konak | 0,77 | 0,75 | 0,91 |
| İzmir | Karşıyaka | 0,90 | 0,95 | 0,97 |
| İzmir | Bornova | 0,69 | 0,70 | 0,86 |
| İzmir | Buca | 0,60 | 0,59 | 0,82 |
| İzmir | Balçova | 0,78 | 0,82 | 0,90 |

Otuz bir ilçenin hepsi ve yol süreleri `world/turkiye.ts` içindedir. Tabloda olmayan on dört ilçenin katsayısı aynı ölçekle konmuştur **[Öneri]**, ölçüm değildir.

### Taşınınca ne olur [Öneri]

| Seninle gelir | Geride kalır, sürer | Kopar ya da değişir |
|---|---|---|
| Para, borç, sicil, sabıka, nitelik, eş ve çocuk (razıysa), telefon, araç | Mülk, kiracı, ortaklık, açık dava, husumet | Yerel iş, bölge ve tayfa, dükkânla günlük bağ, mahalle itibarı |

- Taşınma bir gün sürer; nakliye, depozito, komisyon ister. Eşyan kamyonla gelir, yerleştirirsin.
- Eşin işi, çocuğun okulu, süren davan ve denetimli serbestliğin taşınmayı zorlaştırır ya da engeller.
- Yeni yerde itibarın sıfırdan başlar ama ünün ve dosyan önden gider.
- Eski dostlar arar, ziyarete gelir. Hiç aranmayan dostluk zamanla soğur.

### Birçok şehirde mülk [Öneri]
- Ev, dükkân, ofis ve arsa haritadaki **gerçek bir yerdir**. Alınan yere gidilir, girilir, döşenir, kiralanır, satılır.
- Her mülkün aidatı, vergisi, bakımı ve kiracısı vardır. Uzaktaki dükkân müdür ister; müdür çalabilir.
- Aynı anda tek yerde yaşarsın. İkinci ev rahatlık değil, masraf ve fırsattır.

## 8. Değişmez kurallar (özet; tamamı HANDOFF.md 1. bölümde)

- Tek adres: `tariklab.com/oyna/social-engine`. Ana sayfaya ve diğer oyunlara dokunulmaz.
- Testler sahibinin açık onayı olmadan atlanmaz, kapatılmaz, gevşetilmez.
- Bütün görseller kodla çizilir, sesler tarayıcıda üretilir. Resim, ses, font dosyası ve telifli varlık yok.
- Kalite düşürülmez; hız gereksiz iş silinerek kazanılır.
- Aynı tohum aynı sonucu verir. Eski kayıtlar (9 ve sonrası) açılır.
- Masaüstü ve telefon birlikte biter. Biri eksikse iş bitmemiştir.

## 9. Çalışma düzeni

- Bir sohbet, bir aşama paketi. Aynı anda iki sohbet Social Engine'e dokunmaz.
- Aynı depoda başka oyunların sohbetleri de çalışır. Birleştirmeden önce main alınır; başkasının testi ya da yayını iptal edilmez.
- **Cloudflare dakikası çar çur edilmez** (sahibinin sözü, 24 Aralık 2026): sınır ayda 3.000 dakikadır ve bütün siteyle ortaktır; dala giden her değişiklik 1,5–2,5 dakika yer. Paket önce burada bitirilir ve
  burada denenir, dala **bir kere** gönderilir. Ayrıntısı HANDOFF.md 3. bölümde.
- Pakete başlarken 12 sabit noktadan "önce" görüntüsü, bitince aynı noktalardan "sonra" görüntüsü alınır.
- Denenmeyene "bitti" denmez. Gerçek iPhone'da bakılması gerekenler sahibine kısa liste olarak verilir.
- Paket bitince: 0. bölümdeki "Şu an neredeyiz" ve paket tablosu, 2. bölümdeki tablo, 12. bölümdeki envanter, PAKETLER.md'deki kendi bölümü ve en
  alttaki günlük güncellenir.

## 10. Sahibinin karar vereceği konular

Cevap gelene kadar parantezdeki varsayılanla ilerle.

1. 2017'den sonraki yıllarda fiyatlar gerçek enflasyonla artsın mı? (Evet.)
2. Salgın, deprem gibi gerçek felaketler oyunda olsun mu? (Hayır. Ekonomi etkisi yıl katsayısında zaten var.)
3. İstanbul, Ankara ve İzmir'den sonra hangi şehirler, hangi sırayla? (5. bölümdeki sıra.)
4. İngilizce ve Lehçe ne zaman? (Aşama 2 bitince.)
5. Portal kartındaki "Prototip" yazısı kalksın mı? (Aşama 0 canlıya çıkınca sahibine sorulur.)

## 11. Yeni sohbetin ilk mesajı

**A2 için verilen mesajın özü (Astra, 27 Aralık 2026) [Karar]** ("diğer semtleri falan yapsın ama yayınlamasın ve çakışmasın"):

- Başlangıç dalı `social-engine-a2-taban`, çalışma dalı `codex/social-engine-a2-ankara`. Main'i almaz, PR açmaz, birleştirmez.
- Yalnız `world/areas/ankara/<ilçe>/` altındaki yeni klasörler ve `world/areas/index.ts` içinde her yerin kendi satırı. `public/` kayda girmez.
- Her yer tek kayıt. Denetim: `SE_TABAN=origin/social-engine-a2-taban … semt-bak.mjs <kimlik>`; sonra `gecis` ve `semtler` sınamaları. Firefox, WebKit ve bütün takım çalıştırılmaz ("firefox testlerini astra yapmasın işi çok uzatıyor"); onları GitHub yapar.
- Claude klasörleri kendi dalına alır, listeye satırları ekler, denetler, oynar, cilalar, birkaç yeri birlikte yayınlar. İzmir ve İstanbul aynı düzenle gelir.

**Sonraki paketler için genel mesaj:**

```
SOCIAL ENGINE'e devam. Repo: github.com/tayaz-maker/tariklab
docs/social-engine/YOL_HARITASI.md 0. bölümü oku ve oradaki sırayı izle; sıradaki paketi yap.
Tam yetkin var: tasarla, yaz, test et, PR aç, birleştir, canlıya çıkar. Testler atlanmaz.
Cloudflare dakikası sınırlı: işi önce kendi ortamında bitir ve dene, GitHub'a tek seferde gönder.
Başlamadan bana en fazla 8 satır yaz: sırada ne var, ne yapacaksın, nasıl kanıtlayacaksın. Onay bekleme, başla.
```

## 12. Mekanik envanteri

W3e, şube ve karakol için iki satır ekledi. EV bir satır ekledi (e-Vatandaş). C1 bu listeye mekanik eklemedi. Daramcık sınırları ve W1 sonrasına bırakılan işler aynı kaldı.

"Bütün mekanikler" derken neyin kastedildiği burada tek tek yazar. Her satır bir pakete bağlıdır; **paket, kendi satırlarının
hepsi "Var" olmadan bitmiş sayılmaz.** Durumlar 23 Aralık 2026'da kod taramasıyla çıkarıldı: "Yok", izi bulunamadı demektir.
GTA 6 satırları oyunun 19 Kasım 2026 çıkışından sonraki listelerden alındı. Sims ve Sanalika satırları türün bilinen özelliklerinden
yazıldı. 24 Aralık 2026'da yedi oyun bir daha tarandı (bizimkiler koddan, ötekiler etkinlik listelerinden) ve eksik kalan 46 satır eklendi. Vampir, büyü, uzay gibi
gerçekçi olmayanlar bilerek alınmadı. Yalnız fikir alınır; ad, metin, resim ve harita alınmaz. Listede olmayan iyi bir fikir çıkarsa satır olarak eklenir.

**Hazır olanlar (korunur, bozulmaz):** ihtiyaçlar, üst baş temizliği, kıyafet, ev yerleştirme, misafir, ev hırsızı, yemek pişirme,
soba ve doğalgaz, flört, nikâh, boşanma, nafaka, dedikodu, komşu hafızası, komşunun kendi derdi, zarlı konuşma, hikâye zincirleri, telefon,
mahalle grubu, ikinci el pazarlık, banka, kredi, konut kredisi, vadeli, hisse, tahvil, döviz, altın, icra, vergi, tanık, delil, dava,
avukat, aranma, kavga, tayfa, bölge, haraç, baskın, kumar, ganyan, tavla, okey, balık, hamam, halı saha, tramvay, araç sürme, ehliyet, çevirme.

| Mekanik | İlham | Bugün | Paket |
|---|---|---|---|
| Günlük düzen kurma, haftayı ve ayı geçirme | TC SIM, Boardworld | **Var** | D1 |
| Ajanda: söz verme, erteleme, karşı teklif, gelmeme | Boardworld | **Var** | D1 |
| Meslekler ve basamakları (TC SIM'de 60'a yakın iş; bizde 10 işyeri, 25 basamak) | TC SIM | **Var** | D2 |
| İlan, görüşme, deneme süresi, terfi, kovulma, tazminat | TC SIM | **Var** | D2 |
| Sigorta günü, işsizlik, emeklilik | TC SIM | **Var** | D2 |
| Tanıdık aracılığıyla iş bulma | TC SIM | **Var** | D2 |
| Okul, kurs, sınav, diploma, harç | TC SIM | **Var** | D3 |
| Askerlik: yoklama, tecil, sevk, dönüş, bedelli | TC SIM | **Var** | D3 |
| İçine girilen dükkân, stok, fiyat, eleman, reklam | Boardworld | **Var** | D4a |
| Mahalledeki arzın fiyatı ve seçenekleri değiştirmesi | Boardworld | **Var** | D4a |
| Mülkün haritada yeri; kiracı, bakım, arıza, tamir | TC SIM, Sims | **Var** | D4b |
| Ev tadilatı: duvar, zemin, oda | Sims | **Var** | D4b |
| Dükkân türleri ayrı ayrı: kahve, lokanta, kırtasiye, tamir, internet kafe, ders | TC SIM, Boardworld | **Var** | D4a |
| Evden serbest iş: özel ders, tasarım, yazılım, sipariş | TC SIM, Boardworld | **Var** | D4b |
| Eve yemek, usta ve temizlikçi çağırma | TC SIM, Sims | **Var** | D4b |
| Anne baba, kardeş, aile türü, memleket | TC SIM | **Var** | D5a |
| Çocuğun büyümesi, okulu, huyu; bakım yükü | TC SIM, Sims | **Var** | D5b |
| Eşin kendi işi, parası ve sırrı | TC SIM | **Var** | D5a |
| Ev arkadaşı | TC SIM, Sims | **Var** | D5a |
| Yaşlanma, uzun hastalık, tedavi, kontrol | TC SIM | **Var** | D5c |
| Miras ve yetişkin çocukla devam | TC SIM, Boardworld, Sims | **Var** | D5d |
| Ailelerle tanışma, isteme, nişan, kına, düğün planı, takı | TC SIM, Sims | **Var** | D5a |
| Aileden borç ve destek, altın bozdurma | TC SIM | **Var** | D5a |
| Bakıcı, kreş, velayet | TC SIM, Sims | **Var** | D5b |
| Diş, kontrol muayenesi, terapi | TC SIM | **Var** | D5c |
| Komşuların evlenmesi, taşınması, ölmesi, yerine yenisinin gelmesi | Boardworld, Sims | **Var** | D5d |
| Yıllık zam, asgari ücret, fiyat artışı | TC SIM | **Var** | D6a |
| Elektrik, su, internet faturası; kredi kartı | TC SIM | **Var** | D6b |
| Bayram, Ramazan, yılbaşı, doğum günü, düğün, cenaze | Türkiye | **Var** | D6c |
| Kripto (dönemi gelince) | TC SIM | **Var** | D6b |
| Kira sözleşmesi, zam görüşmesi, uyuşmazlık, tahliye (iki taraftan) | Boardworld, TC SIM | **Var** | D6a |
| Abonelikler, bireysel emeklilik, altın günü | TC SIM | **Var** | D6b |
| Yıllık hedef ve yıl sonu hesabı | TC SIM, Boardworld | **Var** | D6c |
| Dönem olayı: 2018 kur sıçraması | TC SIM | **Var** | D6a |
| Mahalle şenliği | Sims, GTA 6 | **Var** | D6c |
| Hazırlıklı büyük iş: keşif, yaklaşma, temas, tepki, kaçış, iz; iş sırasında emir | Racon, GTA 6 | **Var** | D7b |
| Araçla kovalamaca, polisten saklanma | GTA 6 | **Var** | D7a |
| Çalıntı aracı boyatma, plaka değiştirme, parçacıya satma | GTA 6 | **Var** | D7a |
| Erken ölüm: yaşa bağlı temel risk (TÜİK), hâle göre artan; öldürülme, madde, trafik, hastalık, ev ve iş kazası | TC SIM, ADDICTED, GTA 6 | **Var** | E1 |
| Ölümden önce belirti ve uyarı; çare aramak; zaman geçerken durup sormak | ADDICTED, TC SIM | **Var** | E1 |
| Ölüm nedeni, geride kalanlar, paylaşım kartı; "ölüm yalnız yaşlılıktan" ayarı | TC SIM, Boardworld | **Var** | E1 |
| Komşunun, eşin, anne babanın ve rakibin erken ölümü: cenaze, yas, miras, boşluk | Boardworld, Sims | **Var** | E1 |
| Akıllı saat: canlı nabız, on dört sayfa, teşhis koymayan uyarı | ADDICTED, Boardworld, TC SIM | **Var** | E1 |
| Saatin düşme algılaması ve 112; şarj, kayış, çalınma, satış; suçta bıraktığı iz | ADDICTED, GTA 6 | **Var** | E1 |
| On iki yer adı: tabela, adres, harita yazısı, insanların ağzında | Daramcık | **Var** | E1 |
| Cinsel yolla bulaşan hastalıklar ayrı ayrı: kuluçka, tahlil, tedavi, eşe bulaşma, geri gelme | TC SIM, Boardworld | **Var** | E1 |
| Suç unvanı ve basamak töreni | Racon, GTA 6 | **Var** | D7d |
| Adamın yaralanması, içeri düşmesi, askere gitmesi, izni | Racon | **Var** | D7d |
| Rakiple masa, ittifak, bozulan söz | Racon | **Var** | D7d |
| Kara parayı aklama; rehinci ve tefeci | Racon | **Var** | D7c |
| Örgüte girme, yükselme, ayrılıp temiz hayata dönme | Boardworld | **Var** | D7d |
| Cezaevinde yaşanan günler | Racon | **Var** | D7c |
| Arkadaşını yanına alıp gezme ve iş yapma | GTA 6 | **Var** | D7d |
| Gündüz dükkân soygunu: kasiyer, müşteri, süre | GTA 6 | **Var** | D7b |
| Araç modifiyesi, garaj, araç buluşması | GTA 6 | **Var** | D7a |
| Tanıkla konuşma, korkutma, uzaklaştırma | Racon | **Var** | D7b |
| Ekip düzeni: sağ kol, kâtip, lakap, zam isteği, kıskançlık | Racon | **Var** | D7d |
| Kapıya gelen rica ve dilekçe | Racon | **Var** | D7d |
| Komiserle hat: bilgi, zarf, mesafe | Racon | **Var** | D7b |
| Husumet, peşine düşme, kan bedeli | Racon | **Var** | D7d |
| Karaborsa: depo ve sevkiyat | Racon, Boardworld | **Var** | D7c |
| Polis seni neyle tanıdı: yüz, mont, araç, kamera; maske; kamerayı bozmak, görüntüyü sildirmek | GTA 6 | **Var** | D7c (kalan) |
| Avukatla dosya ayıklama; içerideki adamın ailesine bakma | Racon | **Var** | D7c (kalan) |
| Suç profili: sessiz, sert, kanlı; polisin ve sokağın buna göre davranması | GTA 6 | **Var** | D7d |
| Taşıma sınırı: üstünde az, kalanı bagajda ya da evde; yelek, ilk yardım çantası | GTA 6 | **Var** | D7d |
| Sokağın taktığı lakap; karşı masa, arabulucu, cuma çıkışı sözü | Racon | **Var** | D7d |
| Sosyal akış, paylaşım, takipçi, canlı yayın, ün | GTA 6, Sanalika | **Var** | D8b |
| Sır, iyilik borcu, söz tutma | TC SIM | **Var** | D8b |
| On üç alışkanlığın ayrı ayrı etkisi, ertesi günü ve yoksunluk takvimi | ADDICTED | **Var** | D8a |
| İç ses: bahaneler, cevaplar, akşam yüzleşmesi, sınav geceleri | ADDICTED | **Var** | D8a |
| Tetikleyen yerler ve kişiler; aç, öfkeli, yalnız, yorgun | ADDICTED | **Var** | D8a |
| Karışım riski, yerine koyma, aşırı doz | ADDICTED | **Var** | D8a |
| Bedende kalan izler: belirti, teşhis, düzelme | ADDICTED | **Var** | D8a |
| Gizleyerek yaşamak: şüphe, yalan, test | ADDICTED | **Var** | D8a |
| Temiz gün, destekçi, grup, poliklinik, yatış | ADDICTED | **Var** | D8a |
| Bağımlı komşular ve onlara el uzatmak | ADDICTED | **Var** | D8a |
| Bahis bağımlılığı: kaybı kovalamak, kendini yasaklatmak | ADDICTED | **Var** | D8a |
| Ev partisi, ev gezdirme, tarz yarışması | Sanalika, Sims | **Var** | D8c |
| Hayvan sahiplenme ve bakımı | Sims, TC SIM | **Var** | D8c |
| Muhtarlık seçimi, dernek, belediye | Boardworld | **Var** | D8c |
| Kulak misafiri olma, uzaktan bakma | GTA 6 | **Var** | D8b |
| Kulüp kurma ve üyelik | Sims, Sanalika | **Var** | D8c |
| Rozet, başarım, koleksiyon, define | Sanalika, GTA 6 | **Var** | D8c |
| Tanışma uygulaması | TC SIM | **Var** | D8b |
| Mahalle gazetesi, hakkında yazılanlar | Racon | **Var** | D8b |
| Kararın aylar sonra dönen yankısı | TC SIM | **Var** | D8b |
| El sallama, alkış, dans, sarılma | Sanalika, Sims | **Var** | D8c |
| Sabah niyeti, isteğin gün içindeki eğrisi, iç sesle gerçek zamanlı yüzleşme | ADDICTED | **Var** | D8a |
| Hastane nöbeti, "neden kaydım" özeti, eşyayı satarak dibe vurmak, başvuranın soruşturmadan korunması | ADDICTED | **Var** | D8a |
| Sokakta söz: selam, sataşma, yatıştırma; silah görünce kaçışan insanlar | GTA 6 | **Var** | D8c |
| Taksi çağırma uygulaması ve kiralık scooter | GTA 6 | **Var** | D8b |
| Köpek: sevmek, mama, sahiplenmek | GTA 6, Sims | **Var** | D8c |
| Gönüllülük, mahalle meclisi, usulsüz ihale teklifi | TC SIM, Boardworld | **Var** | D8c |
| Ev arkadaşıyla masraf ve iş bölüşümü; komşuyla aidat ve gürültü kavgası | TC SIM, Boardworld | **Var** | D8c |
| Hediye göndermek, oda yarışması, birlikte oynanan küçük oyunlar, mahalle görevi ve günlük ödül | Sanalika | **Var** | D8c |
| Spor salonu; kilo, kas ve uykunun görünüşe yansıması | GTA 6, Sims | **Var** | D9b |
| Hobi ve el becerisi: müzik, resim, tamir, bahçe | Sims | **Var** | D9a |
| Birlikte dışarı çıkma: yemek, sinema, konser | GTA 6, Sims | **Var** | D9b |
| Bilardo, basketbol, turnuva, sokak yarışı, yüzme, piknik | GTA 6, Sanalika | **Var** | D9c |
| Duygu hâli ve nedeni; konuşmayı değiştirmesi | Sims | **Var** | D9a |
| Hayat hedefi, istekler ve korkular | Sims | **Var** | D9a |
| Dövüş gecesi, bilek güreşi, atış poligonu | GTA 6 | **Var** | D9b |
| Gece kulübü: dans, kapı, müzik | GTA 6 | **Var** | D9b |
| Sandal, dalış, güneşlenme, lunapark; kartopu, kardan adam | GTA 6, Sanalika | **Var** | D9c |
| Oyun salonu, internet kafe, evde oyun | GTA 6, TC SIM | **Var** | D9c |
| Dövme, sakal, tırnak | GTA 6, Sanalika | **Var** | D9b |
| Gazete dağıtma, geri dönüşüm toplama | Sanalika | **Var** | D9d |
| Hafta sonu kaçamağı ve tatil | TC SIM | **Var** | D9d |
| Sokakta kendiliğinden olanlar: kovalamaca, kayıp çocuk, kaza | GTA 6 | **Var** | D9d |
| Tiyatro, stand-up, kütüphane; birine hediye seçmek; hobi dersi ve atölye | TC SIM, Boardworld | **Var** | D9b |
| Yurt içi ve yurt dışı tatil, pasaport ve vize | TC SIM | **Var** | D9d |
| Yemek becerisi ve tarif defteri, bozuk yemekten zehirlenmek; bozuk eşyayı kendin onarmak, çarpılmak; yangın | Sims | **Var** | D9a |
| Karakterin kendi başına yaşaması, huyuna göre istekleri; ev içi süsün moral puanı | Sims | **Var** | D9a |
| Takvimin kendi günleri: dolu, sarsıntı, iki kapalı yıl ve aşı, şubat, yüzüncü yıl | Türkiye | **Var** | D9e |
| Elektrik ve su kesintisi, sallanan lamba; kapının yanında çanta, deprem sigortası | Türkiye, Sims | **Var** | D9e |
| Kefil olmak ve bulmak; senetle alışveriş; eşyaya eşya | Türkiye | **Var** | D9f |
| Görücü çayı | Türkiye | **Var** | D9f |
| Düşen anne ya da baba: evde, bakıcıyla, yurtta, kardeşte | Türkiye | **Var** | D9f |
| Koruyucu aile | Sims, Türkiye | **Var** | D9f |
| Vasiyet | Türkiye | **Var** | D9f |
| Yuvarlak yaşlar, lise buluşması | Sims | **Var** | D9f |
| On iki edebiyat komşusu: kendi saati, yeri, ağzı, hafızası, sırrı, beş basamak yakınlığı | Telifi bitmiş eserler | **Var** | E2 |
| Her birinin bir derdi; en az iki son; aynı anda en çok üç | Telifi bitmiş eserler | **Var** | E2 |
| Haberin bağdan bağa yayılması, ikisinin kendi arasında konuşması, gece radyosu | GTA 6, Sims | **Var** | E2 |
| Aynı saate düşen iki şey: hangisini seçersen öbürü seni hatırlar | Grok paketi | **Var** | E2 |
| Cönk: mahallenin on beş yerinde on beş cümle | Grok paketi | **Var** | E2 |
| Öykü yazmak, dergiye yollamak, kitap ve imza günü | Sims | **Var** | D9g |
| Örgü: ören, giyer, verir, satar | Sims | **Var** | D9g |
| Fotoğraf: on iki kare, sergi | GTA 6, Sims | **Var** | D9g |
| Kuş gözlemi: on iki kuşluk defter | GTA 6 | **Var** | D9g |
| Kiler: salça, reçel, erişte; komşuyla kışa hazırlık | Türkiye | **Var** | D9g |
| On iki satranç sorusu | Sims | **Var** | D9g |
| Mahallede dizi çekimi, figüranlık | GTA 6, Türkiye | **Var** | D9g |
| Masa tenisi | GTA 6, Sanalika | **Var** | D9g |
| Karaoke perşembesi | Sims | **Var** | D9g |
| Radar, postayla gelen ceza, muayene; günlük kiralık araba | Türkiye, TC SIM | **Var** | D9g |
| Altmış beş aylığı | Türkiye | **Var** | D9g |
| Bölgeye göre ayrı aranma ve ün | GTA 6, Boardworld | **Var** (W3c: `yeradi.ts`) | |
| Taksi, dolmuş, vapurla karşıya geçme | GTA 6, Türkiye | Var. Vapur, tarifeli otobüs, semtler arası taksi, dolmuş ve komşunun arabası | V1 |
| Metro ve tramvay: yalnız gerçek hatlar, durak durak, açılış günleriyle | Türkiye | **Var** (`ulasim.ts`) | V2 |
| Metrobüs: peronda kapıyı kestirmek, sonrakini beklemek, yer kapmak ya da vermek, köprüde Boğaz, kapıya yanaşmak, iade cihazı | Sahibinin sözü, Türkiye | **Var** (`metrobus.ts`) | V3 |
| Yolculuk sahneleri: metro, tramvay, otobüs, dolmuş, taksi, kendi araban, motor, komşunun arabası, vapur, şehirler arası otobüs, yürüyüş, kamyon | GTA 6, Sims | **Var** (`render/yol/`) | V2 |
| Her semte yakışan mekân: pavyon, gece kulübü, meyhane, bar, türkü evi, hamam, kaplıca, teleferik, sandal, lunapark, müze, opera, pazar, hal, sanayi… | Sahibinin sözü, GTA 6, Sanalika | **Var** (`mekan.ts`) | M1 |
| Racon mahalleleri: kahvede masa, iki tayfa, köşeler, çıkmak isteyenin yolu | Sahibinin sözü, Racon Manager, GTA 6 | **Var** (`racon.ts`) | M2 |
| Adalar: fayton (2020 başına kadar), sonra elektrikli araç; ada köşkü | Sahibinin sözü | **Var** (`ada.ts`) | M2 |
| Kapalı çarşıda pazarlık, eskici müzayedesi | Sahibinin sözü, TC SIM | **Var** (`semtoyun.ts`) | M2 |
| Boğaz turu, Haliç turu, ada vapuru | Sahibinin sözü | **Var** (`semtoyun.ts`) | M2 |
| Maç günü: bilet, tribün, tezahürat | Sahibinin sözü, Sanalika | **Var** (`semtoyun.ts`) | M2 |
| Hipodromda yarış ve ganyan | Sahibinin sözü, GTA 6 | **Var** (Buca) | M2 |
| Her semtin özel mülkü: al, onar, işlet (ada köşkü, eski han, yarış atı, eski sinema…) | Sahibinin sözü, GTA 6, TC SIM | **Var** (`ozel.ts`) | M2 |
| Geceyi başka semtte geçirmek: oda, kendi yerin, bank | Türkiye, GTA 6 | **Var** (`ada.ts`) | M2 |
| Boğaziçi Üniversitesi: Galatasaray Lisesi mezunu olarak başlayana lisans, kampüs hayatı, üniversiteli arkadaş ve sevgili | Sahibinin sözü, Sims | **Var** (`bogazici.ts`) | U1 |
| Yerel hava, yerel geçim, ilçeye göre iş ve kira | GTA 6, Boardworld | **Var** (`ulke.ts`, `turkiye.ts`) | W2, G0 |
| Avcılık (kaçak avcı nöbeti, mantar), kamp, dağ, tekne ve su sporları | GTA 6 | **Var** (`acikhava.ts`) | W4 |
| Mini golf ve golf, yamaç paraşütü, ganimetli dalış, drone yarışı, gösteri atlayışı | GTA 6 | **Var** (`acikhava.ts`) | W4 |
| Telefonda kamu uygulaması: kayıtlar, borç ve sicil, başvuru | TC SIM, Boardworld | **Var** | EV |
| Başka ilçeye ve şehre taşınma | TC SIM, Boardworld | **Var** (W3a: `tasinma.ts`) | |
| Gizli kulüp, gece yayını, arayanlar, kayıp rafı (yalnız Kadıköy) | Sahibinin sözü | **Var** (K1: `kayip.ts`) | |
| Uzaktan mülk, müdür | TC SIM, Boardworld | **Var** (W3b: `uzak.ts`, `mudur.ts`) | |
| Semt dışında şube, müdür, kasa ve yerinde denetim | TC SIM, Boardworld, Sims, Sanalika | **Var** (`sube.ts`) | W3e |
| Semtin kendi karakolu, gözaltı ve yediemin | Türkiye, ADDICTED, Racon | **Var** (`karakol.ts`) | W3e |
| Uçak, havalimanı, pasaport kontrolü | Sahibinin sözü | **Var** (`ucus.ts`) | V4 |
| Durak tabelaları, haritada ulaşım ve binaların ne olduğu, Rota | Sahibinin sözü | **Var** (`isaret.ts`, `semtler.ts`) | V5 |
| Başka ülkeye taşınmak: vize, oturum, okul, iş, evlilik ya da şirketle; oranın parası ve dili | Sahibinin sözü | **Var** (`daire.ts`, `money/varsova.ts`) | G1–G4 |
| Başka ülkede doğmak, Türkiye’ye taşınmak ve vatandaş olmak | Sahibinin sözü | **Var** (`sim/time/dogum.ts`, `sim/street/gurbet.ts`) | G5 |
| SGH Management: lise diplomasıyla kabul, kampüs, arkadaş ve sevgili | Sahibinin sözü | **Var** (`sgh.ts`) | G3 |

Eski ilhamlar da geçerlidir: Sleeping Dogs'un sokak havası ve Bully'nin sosyal grupları. Karşılığı bugün tayfa, dedikodu ve hafıza
sistemleridir; sınıf arkadaşı D3'te geldi, kulüpler D8'e, semt havası W4'e girer.

## 13. Günlük

- **31 Aralık 2026, H3.** Sahibi üç iş verdi: müziğin kazancı, bir saat süren denetim, yemeğin nereden alındığı. Her semte gece büfesi, askıda ekmek ve açlık yolu geldi; 84 dükkân kendi mesleğini yapıyor. Ortak tezgâhlar kendi semtinin adını aldı: Konak'ın berberi artık Berber Cemil değil. Astra iki işi aynı gün bitirdi, denetlenip dala alındı: Mokotów'un gerçeği (#617) ve odaların içi (#618). İş 17 de aynı akşam bitti (#621): on bir semtte berbere ve sağlık ocağına kapıdan girilir. Yayını SOHBET YÖNETİMİ öteki oyunlarla birlikte yapacak **[Karar]**.
- **28 Aralık 2026, G7 ve G8.** Varşova'da düğün iki gün sürüyor, Praga'nın avlusunda bir masa var. Başka semte taşınanın senedi, pasaportu ve büyük günleri artık onu buluyor. Astra Varşova'da bir ay yaşadı (#589): beş semtin tezgâhları boş çıktı, dolduruldu; dolmuş kalktı; ATM zloty sayıyor; taksi bir adım ötede duruyor; altı levha kaydı. Astra'nın sırası: aynı denetim Beşiktaş, Çankaya ve Karşıyaka'da.
- **28 Aralık 2026, G5.** "Nerede başlıyorsun?" sorusu geldi: Varşova'da doğan orada uyanıyor, ailesi, parası, bayramı ve pasaportu Polonya'nın. Türkiye'ye e-vizeyle geliyor, isterse kalıyor. Başka semtte oturan artık hastaneden ve memleketten kendi kapısına dönüyor. Astra kalan beş semti ve yolun resimlerini bitirdi (#585, #586); denetim sırada.
- **28 Aralık 2026, W4.** Yelken, sörf, kürek, yamaç paraşütü, mini golf, golf, batığa dalış, drone, motor gösterisi, kaçak avcı nöbeti, mantar, çadır ve altı tepe. Hiçbiri yeni harita istemedi: hepsi var olan mekânlara kondu. Yedi oyunun listesinde "Yok" yazan satır kalmadı.
- **28 Aralık 2026, 15:59 [Karar].** Sahibi: "Hazır olanları yayınla. Diğer işleri bitirene kadar da devam et eksiksiz." G0–G8, V4, V5, W4 ve A6 tek yayında çıktı.
- **28 Aralık 2026, G6.** Varşova tamam: yedi semt, 212 bina, 252 komşu. Beş yeni semtin her birinde satılık bir zanaatkâr dükkânı var. Karanlıkta yürüyerek neon aranıyor, yazın Wisła'da gemi kalkıyor, Praga'nın avlusunda pazarlık var. Yolculuk resimlerine kar yağınca kaldırım da beyazlıyor; durak tabelasındaki uzun ad artık bekleyenin arkasında kalmıyor. Astra'nın kartları (#587) sayfalara asıldı; hedef kartı artık bulunduğun semti gösteriyor.
- **28 Aralık 2026, G1 ve G4.** Varşova'nın ilk iki semti haritada (#584): oyunda kırk iki yer var. Tezgâhlarında duranlar yerine oturdu, her hikâye kendi saatinde yakalanabiliyor. Orada ev tutmak, çalışmak, vergi ve zloty yazıldı. Astra kalan beş semte ve Varşova'nın araçlarına başladı. Sırada G5: Polonyalı doğmak. Yayın sahibinin sözünü bekliyor.
- **28 Aralık 2026, G3.** SGH yazıldı: başvurudan denkliğe kadar. Metrobüsün on dört manzarası da (#582) denetlendi. Sırada G4: Varşova'da ev, iş, banka ve kira.
- **28 Aralık 2026, A6.** Astra İstanbul'un kalan beş semtini bir saatte yazdı (#581). Denetlendi, özel mülkleri eklendi. İstanbul Daramcık'la yirmi dört semt oldu; oyunda kırk semt var.
- **28 Aralık 2026, G2b.** Yabancılar Dairesi, uzun kalış vizesi ve Lehçe yazıldı; Varşova'nın haritası gelince görünecek. Sırada G3 (SGH) ve yeni beş İstanbul semtinin özel mülkleri.
- **28 Aralık 2026, 11:54.** Sahibi: Varşova'nın halkını Claude yazsın, kendi listesi sonra eklensin. Yazıldı: 72 komşu, 6 hikâye; haritadan önce, ayrı dosyada. Astra durakların binasını bitirdi (#580); denetlendi, on bir iskelede oyuncu binanın arkasında kalıyordu, düzeldi.
- **28 Aralık 2026, G2a.** Uçak, karakolun verdiği pasaportu tanımıyordu; ikisi birleşti. Yurt dışında doksan gün sayılıyor, fazla kalan çıkarken öğreniyor.
- **28 Aralık 2026, 11:30.** Astra'nın limiti yenilendi (sahibi). Ertelenen İstanbul semtleri açıldı: durakların binasından sonra Gaziosmanpaşa, Beykoz, Bakırköy, Ataşehir, Emirgan; Varşova onların arkasında **[Öneri]**.
- **28 Aralık 2026, V4 ve V5.** Uçak yazıldı: dört havalimanı, uydurma dört şirket, pasaport memuru. Sahibi Daramcık'tan nasıl çıkılacağını bulamadı; haritadaki listede otobüs durağı hiç yokmuş. Her durağa tabela, iki haritaya işaret, kenara ok ve **Rota** geldi. Kadıköy'e artık tramvayla gidilir: Daramcık onun mahallesidir **[Karar]** (02:02). Astra'nın sırası ve kuralları [ASTRA.md](ASTRA.md)'de. **Yayınlanmadı [Karar]** (01:09, 01:28, 01:31).
- **28 Aralık 2026 [Karar]** (01:12): başka yıldan başlama yapılmayacak: "başka yıldan başlama özelliğine gerek yok." Oyun 2017'de başlar.
- **28 Aralık 2026, G0.** Sahibi oyunu dünyaya açmaya karar verdi: önce Varşova. Şimdilik yalnız altyapı ve plan. Yedi oyunun taraması yenilendi: on üç bağımlılığın hepsi (eroin, amfetamin, kristal dahil) var; şehre göre hava geldi.
- **27 Aralık 2026, A5 ve U1.** Şişli, Mecidiyeköy, Eyüpsultan, Ümraniye ve Sarıyer oyunda, her birinin kendi özel mülkü var. Boğaziçi Üniversitesi açıldı: Galatasaray Lisesi mezunu olarak başlayan bölümünü seçer. Kalan semtler Astra’nın limiti yenilenince.
- **27 Aralık 2026, V3.** Metrobüs geldi: gerçek hat, yalnız hattın yanındaki semtler. İkinci dalgadan Gaziosmanpaşa, Bakırköy, Ataşehir, Beykoz ve Sarıyer’in kalanı ertelendi **[Karar]**; Boğaziçi plana girdi (U1).
- **27 Aralık 2026, A4 ve M2.** Sahibinin sözü: "istanbul en detaylısı olanı", "her semtin kendi özel mekanikleri, özellikleri ve seçenekleri olacak", "her semte özel böyle bir özel mal mülk ekle", "daramcık'ta her şey olacak". Astra on iki semt yazdı; hepsi denetlendi, oyunları Claude yazdı. Düzeltilenler: bir okul flamasındaki kulüp arması söküldü (okulun adı, yılı ve renkleri durur), meydandaki küçük Galata Kulesi damların arkasına alındı, Balat'ta kırıcı bir eski çarşı adı değişti, ampul ipleri sokak levhalarının arkasından geçiyor, uzun levhaların önündeki direkler kaydırıldı, iki satılık yerin kapısını kapatan kasa ve saksı kalktı. Kadıköy İstanbul çıtasına çıktı. Maltepe, Kartal, Pendik ve Beylikdüzü listeden çıktı **[Karar]**.
  **[Öneri]** Fayton yalnız adadadır; Daramcık'ın caddesinden tramvay geçtiği için orada yürümez. Yolda kalan için geceleme her semte yazıldı.
- **27 Aralık 2026, A2 ve A3.** Sahibinin sözü: "astra halletsin. detaylar önemli! … bu hızla izmir'i de yetiştirir. sen denetle ve eksikleri tamamlattır." Bir günde on beş yer. Denetimde bulunup düzelenler: ağaç, lamba, fener ve çatı arkasında kalan levhalar (harf harf bakan bir denetçi yazıldı, `levha-bak.mjs`);
  gece yapıların çevresinde gündüz gibi parlayan kutular; kemerli pencerenin gece dört köşe yanması; hiç çizilmeyen kemerler (Buca); üstü boyanmış yazılar. İzmir'in caddelerine yeni, uzun tramvay; banliyö trenine kendi yolculuk sahnesi.
- **27 Aralık 2026, M1.** Sahibinin sözü: "her şehir ve semte uygun olarak oyun mekaniklerini yerleştir … ankaralılar pavyon sever." Ankara pavyonuna, Kadıköy gece kulübüne ve meyhanesine kavuştu. Bir semtin kapılarından içeri girilince içerisi görünüyor, orada o akşam kim varsa o oturuyor.
- **27 Aralık 2026, V2.** Sahibinin sözü: "sadece gerçek hayattaki tramvay ve metro hatlarını ekleyin. metro durağını inşa etmeye gerek yok ama metro kullandığın zaman 'metro animasyonu geçişi' oynatsın oyun … sen araba kullanıyorsan farklı, birinin arabasına misafir olarak binersen farklı."
  Üç şehrin on sekiz hattı duraklarıyla yazıldı. On iki yolculuğun her biri kendi sahnesiyle geçiyor, **Geç** ile atlanıyor. İlk gelişte iskeleye bırakan hata düzeldi; artık geldiğin durakta iniyorsun. Çankaya'nın da kendi trafiği var. Araç paketi (V1) ile tek yayında çıktı.
- **27 Aralık 2026, A1.** Çankaya yayında (PR #571). Astra A2'ye başladı.
- **27 Aralık 2026, V1.** Otobüs durağa yanaşıyor, dolmuş son koltuğu bekliyor. Bir komşunu bırakabilir, başka bir gün onun arabasına binebilirsin. Daramcık’ın kamerası Kadıköy’de ceza kesmiyor. Paket ayrı dalda, yayın incelemeden sonra.

- **27 Aralık 2026, W3e.** Kadıköy’de Saatli Han’ın giriş katı kiraya çıktı. Müdürün satışları, giderleri ve çaktırmadan eklediği fişler ayrı bir kasada tutulur. İskeleye yakın polis merkezi açıldı. Gözaltından çıkan kişi aracını da o semtte bulur. Yeni semtlerin bu ikisini nasıl alacağı SEMT_REHBERI.md’de.
- **27 Aralık 2026.** #568 ile taşınma, uzaktan mülk, yerel itibar, Kadife köşesi ve Kaybolanlar Kulübü yayına girdi.

- **26 Aralık 2026, W2.** Kadıköy. İlk yazılan uydurma mahalle, sahibinin sözüyle yayınlanmadan bırakıldı; yerine Kadıköy'ün kendisi geldi: Boğa, Süreyya Operası, Aya Triada, İskele Camii, Moda İskelesi, Haydarpaşa. Yedi buçukta durmuş bir saat, on bir cilt gürültü defteri, üç metrelik bir raf,
  sigara almaya çıkmış bir dayı ve treni bekleyen bir makinist. Orada çalışılır, burada oturulur; işler, hikâyeler, günü, tramvay ve yapılar artık veridir.
- **26 Aralık 2026, W1 ve e-Vatandaş.** Telefona e-Vatandaş geldi: sekiz kayıt, her biri kendi yerine götürür; beş başvuru var olan kurallarla işler. Harita tek olmaktan çıktı: semt tek dosya veridir, gidilince iner, denetçisi eksikleri Türkçe söyler. Kanıt: Daramcık'ın 620 kaydı ve 20 görüntüsü birebir aynı;
  yalnız sınamalar için yazılmış bir semtte 45 türlü hayat üçer gün yaşadı, 2.089 düğmeye basıldı, hiçbiri çökmedi ya da oyuncuyu duvara koymadı. 250 dosya konu klasörlerine taşındı.
- **26 Aralık 2026, C1 incelemesi.** Eski kayıtlar, iki sekme, borç, kapanışlar ve arka planda geçen süre için sınamalar eklendi. Defter, yardım, harita ve hareketler elden geçti. Açılış 26 betikten 4’e indi. Kod ayrılınca 620 kayıt ve 36 sabit görüntü değişmedi.

- **27 Aralık 2026, W3b.** Kadıköy'de daire alınır, gitmeden kiraya verilir. Yüzde sekize üç müdür: biri yavaş, biri sert, birinin fişleri şişman. **W3c:** itibar, tanınırlık ve aranma her yerde ayrı; Kadıköy'de seni kimse tanımaz, Daramcık'ta arayan orada yarım arar. **W3d:** Kadife Sokak'ın köşesinde Listeciler duruyor; adın listede yok, liste de yok.
- **26 Aralık 2026, K1.** Sahibi: "sadece kadıköy'e özel: oyuna kadıköyde bir exclusive logde ekle yarat. “kaybolanlar kulübü”. “kaybedenler kulubu”den ilham alınarak yap ekle." Tabelası, işareti, haritada adı yok. Köpük Çamaşırhane'nin yedinci makinesi
  bozuk, ama gece ışığı yanıyor. Üç gece dinleyen, bir soruya cevap veren girer. İçeride saat yok; iki mikrofon, on altı arayan, hiç konuşmayan bir üçüncü hat, sahibini bekleyen on iki eşya. Kişiler, sözler ve şarkı adları bizim; programdan söz alınmadı **[Öneri]**.
- **26 Aralık 2026, W3a.** Taşınılıyor. Nevzat'tan ya da kapıdaki kâğıttan ev tutulur, ertesi sabah Satılmış Usta'nın kamyoneti gelir, biri kapıda tabakla bekler, yeni kapıda biri merdivenden bakar. Orada uyunur, işe duraktan gidilir, kira Huriye Hanım'a. 37 türlü hayat on sekizer gün Kadıköy'de yaşadı.
- **26 Aralık 2026:** Kadıköy'ün son turu ve Astra'nın hazırlığı. Sahibi: "iyi olmuş kadıköy fena değil. daha iyileştir … asıl harita ve görsel yükü astraya verelim." Bütün odalara girildi, bütün sokaklara sabah, akşam, gece, karda bakıldı; dört hata bulundu, sınamasıyla düzeldi.
  Yeni yer artık iki komutla yazılır (`semt-yeni`, `semt-bak`); otuz ilçenin listesi YERLER.md'de, Astra'ya verilecek mesaj 11. bölümde.
- **26 Aralık 2026:** D10 bitti (PR #561): son kontrol. Yedi yüzden fazla yeni söz; yasak aylarında herkesin parasını eriten kural ve alışveriş yapamayan düzen düzeldi; üç yüzden fazla dosya yerine sekiz parça; uzun ölçüm ve üç tarayıcı turu temiz. Sırada Codex ile cila ve hata avı.
- **25 Aralık 2026:** D9g bitti (PR #557): eller ve oyunlar. Bir daktilo, iki şiş, on iki kare, on iki kuş, on iki tahta; avluda beton bir masa, perşembe bir mikrofon, postada bir fotoğraf.
- **25 Aralık 2026:** E2 canlıda (PR #556): edebiyat komşuları. On iki kişi, bir köfte tezgâhı, bir taş, bir yeşil ışık, kırk gece, on beş cümle.
- **25 Aralık 2026:** D9e ve D9f bitti (PR #555): yılların izi ve verilen sözler. On bir gün, on mektup, bir çanta; bir imza, altı senet, üç bardak çay, bir sırt çantası ve bir taş.
- **25 Aralık 2026:** D9d bitti (PR #553): iş, yol ve sokak; D9 bitti. Sekiz kapı ve bir martı, on çöp ve bir çekçek, on sekiz ayrı şey, koşan bir çanta, otuz bası, on dört yer, bir defter, bir damga ve senden sonra varan bir kart. D9 bitti.
- **25 Aralık 2026:** D9c bitti (PR #553): oyun ve su. İki yeşil masa, camında ad yazan iki makine, on şut, bir teneke kupa, ayda bir gece yarışı, yedi yüz metre deniz, bir yüzük, yirmi balon, on bir gün duran bir kardan adam.
- **25 Aralık 2026:** D9b bitti (PR #553): beden ve akşam. On dört basamak aşağıda bir salon, on iki motif, yirmi dört film, bir kütüphane ve kenarında kurşun kalem, kapıda bekleyen biri, pist, ip, bilek, poligon.
- **25 Aralık 2026:** D9a bitti (PR #553): hâl ve heves. Yüzünde bir hâl ve altında nedeni, on hedef, otuz altı istek, dokuz korku, yirmi dört yemek, altı bozulan eşya, dört hobi, beş kurs, bir açık mikrofon, üç küçük el oyunu.
- **25 Aralık 2026:** D8 bitti (PR #550): mahalle hayatı. Kapıya gelen kedi, üç köpek, altı oda, muhtarlık seçimi, ayda bir meclis ve sokağa gerçekten diktikleri, cumartesi gönüllülüğü, dosyalı adam, ev partisi, aidat ve üst kat, kaldırımda söz, mahalle kartı, hediye, taş kâğıt makas, raf. D8 bitti.
- **25 Aralık 2026:** D8b'nin ilk yarısı bitti (PR #549): ün ve sır. Telefonda bir çamaşır ipi, otuz sır, geri istenen iyilikler, Kibrit, Mahalle Postası, aylar sonra dönen cevaplar, sarı taksi ve dakikalık moped. Yol üstünde D1'den kalan bir boşluk kapandı: gece cebi boşalana da haber veriliyor. Sahibi (11.30): "hataları düzeltiriz, önemli olan eksik olmasın". Bu yüzden baştan sona uzun prova artık GitHub'da koşuyor, kısa prova burada; hiçbir sınama atlanmıyor.
- **25 Aralık 2026:** D8a bitti (PR #548). Mahallede on üç alışkanlığın on üçünün de kendi sesi var; sesin yüzü oyuncununki. Tek başına bırakan düşe kalka çıkıyor, perşembeye gidip arayacak biri olan çoğu kez ilk seferde; ağır bir alışkanlık ayda ₺900–1.290 götürüyor. Küçük ve yan tutulmuş telefonlarda en dolu hayatın para kartı haritayı örtüyordu; kart artık yalnız sıkıştıranı yazıyor. Yol üstünde bir hata düzeldi: hiç söz vermemiş oyuncuya ilk iki ay "tutulmayan söz" tehdidi gelebiliyordu; artık yalnız sözünden dönene geliyor.
- **25 Aralık 2026:** D7d bitti (PR #547); D7 de bununla bitti. Fırında sıra açılıyor, kimse nedenini söylemiyor. Kapıya on sekiz ayrı dert geliyor; birinde müdire çıkmış bir kedi var, hâlâ inmedi. İzinli adamın omzuna bir martı konuyor, adam nöbetini onunla bitiriyor.
- **25 Aralık 2026:** D7c'nin kalanı bitti (PR #546). Mahallede on gri kutu var; dokuzu bir yere bakıyor, onuncusu karakolun kendisine. Boyunluk nisanda dikkat çekiyor, ocakta herkeste var. Pazar sabahı meydandan bir minibüs kalkıyor; içindekiler yolda susuyor, dönüşte de.
- **25 Aralık 2026:** E1 bitti (PR #545). Kimse yaşlanmadan ölmez diye bir kural vardı; kaldırıldı, ama haber vermeden değil. Kolda bir saat var, teşhis koymuyor, ama susmuyor da. Sikkale'nin doksan altı basamağını sayan ilk kişi doksan yedi buldu; Rıfkı sandalye saymaya devam ediyor. Eski kayıtlar açılıyor, açılınca kimse ölmüyor.
- **24 Aralık 2026, akşam:** Sahibi plana ekledi: ölmek için yaşlanmak gerekmez, kolda bir saat, on iki yer adı, yedi oyundan on sekiz satır. Hepsi [Karar] olarak yazıldı (PAKETLER.md, E1 ve her paketin "Sahibinin eklediği satırlar"ı); sıra E1 ile başlıyor.
- **24 Aralık 2026:** D7c bitti (PR #542). Mutfak dolabının üstünde dikiş kutusu yazan bir teneke var; içinde dikiş yok. Rıhtımda perşembe gecesi motorun ışığı üç kere yanıyor; dördüncüsünü de yakmış, elektrik gelmiş sanmışlar. Kapıda bekleyeni olan simitle, olmayan bir minibüsle karşılanıyor.
- **24 Aralık 2026:** D7b bitti (PR #541). Mutfak masasına üç yer, bir tuzluk, bir de kaşık kondu; kaşığın adı Ferhat. Pasajın kasasında on dört dükkânın aidatı, bir de yöneticinin kimseye söylemediği tost makinesi var. Tost makinesine kimse dokunmuyor.
- **24 Aralık 2026:** D7a bitti (PR #539). Ekip otosu artık gerçekten sürülüyor; çarşıyı üç kere turladı, üçünde de simit almadı, çünkü gördüğü bendim. Kaporta neon takıyor, Han Garajları kepenk veriyor, ayın son cumartesisi sahilde motorlar ısınmadan anlatılıyor. Köşeyi keserken duvarın içinden geçen bir memur vardı; şimdi o da dolanıyor.
- **24 Aralık 2026:** D6 bitti (D6c, PR #536). Meydana kırk kişilik masa kuruluyor, davulcu bahşişe geliyor, temmuzda sokak trafiğe kapanıyor; trafik zaten bir panelvandı. Ocakta yılın neye ayrılacağı soruluyor.
  Dokuzu beş geçe sirenle birlikte sokak duruyor; martı da durdu, onu kimse programlamamıştı. Eski kayıtlar yılın defterini ilk sabah kendiliğinden açıyor.
- **24 Aralık 2026:** D6b bitti (PR #531). Elektrik okunuyor, su yazıyor, internet söz istiyor. Ödemeyen mum yakıyor. Kart cepte, altın günü pazar üçte, Mangır'ı kimse anlatamıyor.
  Şimdiye kadar bedava yanan ampul de sayaca yazılıyor; ilk yıl ayda kırk lira daha pahalı. Eski kayıtlar sayaçları sıfırda, faturaları bankaya bağlı açılıyor.
- **24 Aralık 2026:** D6a bitti (PR #526). Çay artık bir buçuk lira değil. Maaş ocakta, kira nisanda konuşuluyor; hesapta duran para eriyor, duvar durduğu yerde pahalanıyor.
  Dokuz yıllık otuz iki hayat takılmadan geçti; çocuk için işini bırakan eş artık işine dönebiliyor. Bundan böyle dala tek seferde gönderiliyor: Cloudflare dakikası bütün siteyle ortak.
- **24 Aralık 2026:** D5d bitti (PR #525), onunla D5. Hayat bitiyor, sokak bitmiyor: anahtar çocuğunda. Miras masasında üç yol, telefonda memlekete dönen sen, zilde hâlâ eski ad.
  Otuz sokakta üç kuşak art arda yaşandı; en uzun kayıt 222 bin harf, miras hesabı kuruşu kuruşuna tutuyor. Sıradaki D6 üç parçaya bölündü [Öneri]: D6a para (fiyat, maaş, kira), D6b faturalar ve kart, D6c takvim.
- **24 Aralık 2026:** D5c bitti (PR #524). Saçın ağarıyor, merdiven uzuyor, bir akşam bedenin bir şey söylüyor. Köşe Han'da üç kat: doktor, dişçi, bir de sekiz perşembe. Ve "Seneye geç":
  ilk ayı yaşanır, gerisini anlatırlar. Kanıt: 387 sınamanın hepsi, üç tarayıcı, 221 izlenen hayatta kaçan haber yok, on iki hayat yirmi altısından yetmiş dördüne kadar.
- **24 Aralık 2026:** D5b bitti (PR #523). Banyoda iki çizgi, dokuz ay sonra bir form: adını sen koyuyorsun. Beşikten bavula on sekiz yıl; evde ve parkta görünen, elinden tutulan, karne getiren,
  kime çektiği belli bir çocuk. Kanıt: 370 sınamanın hepsi, üç tarayıcı, 208 izlenen hayatta kaçan haber yok.
- **24 Aralık 2026:** D5a bitti (PR #521). Pazar akşamı telefon çalıyor: annen. Memlekete gidilir, onlar gelir ve yerde yatar; kirayı bölüşen bir ev arkadaşı bulunur; eşinin de bir işi,
  bir kesesi ve bir sırrı var; yüzükten son halaya kadar düğünü sen kurarsın. Kanıt: 355 sınamanın hepsi, üç tarayıcı, 200 izlenen hayatta kaçan haber yok, 1.800 hayatlık denge ölçümü.
- **24 Aralık 2026:** D4b bitti (PR #518). Satılık her yerin haritada bir kapısı, kapısında bir kâğıdı var; kiracı bir insandır, arıza bekledikçe büyür, duvarın rengini sen seçersin.
  Evde iş yapılır, kapıya yemek gelir. Ölçüm bir para deliği (kendi evine ev sahibi parası), masada yazılan yazının ücretsiz kalması ve Esc'in telefonun arkasındaki konuşmayı kapatması gibi hatalar buldu; düzeldi.
- **24 Aralık 2026:** D4a bitti (PR #517). İçine girilen üç dükkân, sekiz iş; müşteri gerçek komşudur, cironun her lirası onun cebinden çıkar. Ölçüm, yeni dükkânı iki ayda batıran bir fatura hatası ve üç para tuzağı buldu; düzeldi. Scooter artık tramvaya yol veriyor.
  Oyunun betiği parçalara ayrıldı: telefona inen ilk parça küçüldü, sonraki paketlere yer açıldı.
- **24 Aralık 2026:** D3 bitti (PR #515). On okul, sınav, belge ve diploma; yoklamadan terhise askerlik, bedelli. Kurs, sonra iş yolu iki yılda düz işin 1,11 katı kazandırır; yüz kişinin bir yıllık askerliği ayrıca yaşandı (BALANCE.md).
- **24 Aralık 2026:** Sahibi, ilham alınan yedi oyunun seçeneklerinin olabildiğince tamamını istedi; ADDICTED'ı örnek verdi ve sıranın bozulmamasını söyledi.
  Yedi oyun tarandı, 46 satır eklendi (12. bölüm); D8 ikiye ayrıldı: D8a Bağımlılık, D8b Çevre ve ün.
- **23 Aralık 2026:** D2 bitti (PR #512). On işyeri, dokuz meslek yolu, yirmi beş basamak; ilan, görüşme, deneme, ayın beşinde maaş, izin, terfi, kovulma,
  tazminat, işsizlik, emeklilik. Gündelik iş doyar. Kadrolu iş yarım yılda gündelik dürüst işin 0,90, iki yılda 1,18 katıdır; işini aksatmayanın %83'ü ilk
  yılda yükselir (BALANCE.md). İşi olan ve iş arayan hayatlarda da atlanan olay yok.
- **23 Aralık 2026:** D1 bitti (PR #511). Karakter kurulan düzeni kendi yaşar; gün, hafta ve ay gerçekten simüle edilerek geçer, önemli bir
  şey olunca durur ve nedenini söyler. 200 hayatta atlanan olay yok; hafta 4 kat yavaş işlemcide 2–3,5 sn, ay 9–14,5 sn. Yalnız zaman
  geçiren, elle dürüst oynayanın gerisinde kalır (BALANCE.md).
- **23 Aralık 2026:** Sahibi yönü yineledi: oyun ilham aldığı oyunların harmanıdır, önce Daramcık eksiksiz, sonra ilçeler ve şehirler. Bütün
  paketlerin ayrıntılı planı PAKETLER.md'ye yazıldı; bu belgenin başına tek bakışlık durum eklendi.
- **23 Aralık 2026:** Yedi adlı apartman canlıda (PR #508): görünür, satın alınır, içine taşınılır.
- **23 Aralık 2026:** Aşama 0 kapandı: E–H tek PR'da birleşti. Oyun baştan sona elle oynandı, çıkanlar düzeltildi (HANDOFF.md, "Baştan sona
  oynama turu"); beş yol 200 tohum × 180 günde ölçüldü (BALANCE.md).
- **23 Aralık 2026:** Sahibi kararı: oyun 2017'de başlar, diğer başlangıç yılları dünya tamamlanınca.
- **23 Aralık 2026:** Mekanik envanteri eklendi (12. bölüm); D paketleri dokuzdan ona çıktı.
- **23 Aralık 2026:** Belge açıldı. Yön Türkiye simülasyonuna çevrildi; Daramcık, Kadıköy'ün hayalî mahallesi ve başlangıç yeri oldu.
