# GAME_DESIGN — SOCIAL ENGINE · DARAMCIK

Masaüstü öncelikli, tek oyunculu, 2.5D izometrik şehir yaşamı ve (ileride) suç simülasyonu.
Hedef his: mahalle oyuncu olmadan da yaşar; oyuncu o hayata karışır.

## Dünya: Kadıköy esintili Daramcık
Gerçek yer adı ve gerçek marka yoktur; hepsi özgün karşılıklardır.
(23 Aralık 2026'dan sonra: Daramcık, Kadıköy'ün hayalî bir mahallesidir; şehir ve ilçe adları gerçek olur. Yeni yön: [YOL_HARITASI.md](YOL_HARITASI.md).)

| Daramcık'ta | Esin |
|---|---|
| Daramcık İskelesi, vapur seferleri, karşıya giden çalışanlar | iskele ve vapur hayatı |
| İskele Meydanı ve Karabatak heykeli ("Karabatak'ta buluşalım") | meydandaki buluşma heykeli |
| Çarşı Sokağı: bakkal-manav, balıkçı, sahaf, lokanta, terzi, turşucu | çarşı ve balıkçılar |
| Karabatak Çay Ocağı ve çınar altı çay bahçesi | çay bahçeleri |
| Rıhtım: banklar, olta atanlar, kayıkçı | sahil yürüyüşü |
| Sokak kedileri, mama saati, kedi evi | mahallenin kedileri |
| Keten Sokak'ta duvar resmi ve bitmeyen belediye kazısı | duvar resimli ara sokaklar |
| Akşam meydanda çalan sokak müzisyeni | sokak müziği |

İlk oynanabilir dilim "İskele Meydanı"dır: iskele, rıhtım, meydan, Çarşı Sokağı, çay bahçesi
ve içine girilen dört mekân (ev, çay ocağı, bakkal, lokanta).

## Oyuncu
- WASD/ok tuşlarıyla yürür, Shift ile koşar, yere tıklayınca oraya kendisi yürür.
- E ile en yakın kişiyle konuşur; konuşurken karşıdaki bekler. Yürüyen birine biraz uzaktan
  seslenebilir.
- Esnaftan alışveriş konuşmanın içindedir (çay, simit, tost, yemek…).
- Mekânlara kapıdan yürüyerek girer; içeri girince çatı ve ön duvarlar kalkar.
- Acıkır ve yorulur; banka oturur, evindeki yatakta uyur (gece hızla akar).
- Kedileri sever.
- Defter (J): hedefler (İlk gün, Geçim, Mahalleli), cüzdan ve kira durumu, tanıdıklar ve
  öğrendikleri, mahalle günlüğü.

## Geçim (ilk adım)
- **Ayak işi:** iş başındaki esnafa "Yapılacak bir iş var mı?" diye sorulur. Esnaf bir emanet
  verir (çay tepsisi, erzak torbası, sefertası, kitap paketi…), kime gideceğini ve kaç lira
  vereceğini baştan söyler. İki saat içinde teslim edilirse para ve iki tarafın da hatırı
  kazanılır; geç kalınırsa iş geri alınır ve esnafla ara biraz soğur. Günde en çok 5 iş.
  Aranan kişinin başında sarı flama, haritada sarı halka görünür.
- **Balık:** rıhtımdaki boş olta yerlerinde E ile olta atılır. Kova 8 balık alır; balıklar
  Kaptan'ın tezgâhına tanesi ₺2,50'den satılır.
- **Çay ısmarlamak:** çay içen komşuya günde bir kez çay ısmarlanır; hatır hızlı büyür.
- **Ahbaplık:** hatır 20'yi geçince "ahbap" olunur; ahbap esnaf yüzde on indirim yapar.
- **Kira:** her ayın 1'inde 20:00'de aylık ₺1.100 kira borç yazılır; ev sahibi Şükran Hanım'a elden
  ödenir. Ödenmezse iki gün sonra apartmanda konuşulur ve ev sahibiyle ara açılır. Tahliye yok.
- Mahalle günlüğü oyuncunun işlerini de yazar; komşular bunları haber diye anlatır.

## Türkiye 2017
Oyun **18 Nisan 2017 Salı** sabahı başlar ve gerçek takvimle ilerler (ay uzunlukları, artık yıl).
Daramcık kurgusal bir mahalledir ama parası, fiyatı, alışkanlığı 2017 Türkiye'sidir:
çay ₺1,50 · simit ₺1,25 · günün yemeği ₺14 · balık ekmek ₺8 · giriş kat dairenin kirası ayda
₺1.100 · asgari ücret net ₺1.404 · dolar ₺3,65 · gram altın ₺150 dolayında. Para lira ve kuruştur;
bütün fiyatlar 25 kuruşun katıdır.

## Karakter (RPG değerleri)
Yedi değer, hepsi 0–100: **itibar, tanınırlık, sosyallik, bürokratik güç, moral, sağlık, güç.**
Yapılanla değişir ve karşılığını verir: itibarlıya iş için daha çok para verilir, sosyal olan
daha çabuk sevilir, morali bozuk olan çabuk yorulur, aç kalan sağlığından yer.
Yeni hayat başlarken **geçmiş** (taşradan gelen, askerden dönen, üniversiteyi bırakan,
Almanya'dan dönen, dükkânı batmış esnaf, istifa etmiş memur), **inanç** ve **yaş** seçilir ya da
"rastgele" bırakılır; seçilmeyen her şeyi zar belirler, iki hayat aynı başlamaz.

## Para dünyası
- **ATM** (rıhtımda, her saat): para yatır, para çek.
- **Sahaf Pasajı**: zemin katta *Sarraf Agop* (kuyumcu ve döviz bürosu), üst katta
  *Daramcık Bankası Çarşı Şubesi* (hafta içi 09:00–17:00).
- **Piyasa** her iş günü 10:00'da bir kez oynar. 18 Nisan 2017 seviyelerinden açılır (dolar ₺3,65,
  euro ₺3,91, ons $1.285, BIST 100 90.500, gösterge faiz %11,4); sonrası yazılı değildir, her
  gün zar atılır: liranın yavaş değer kaybı, hissenin lira bazında yavaş yükselişi, ara sıra şok
  günleri. Hisseler kurgusaldır (DRMCK, BOGAZ, ANPER, MARTI, KRBTK).
- **Banka**: vadesiz hesap; 32 günlük vadeli mevduat (yüzde 15 stopaj) ya da katılım hesabı (faiz
  yok, vade sonunda kâr payı, oranı önceden bilinmez); ihtiyaç kredisi (aylık %1,39, 12/24/36 ay,
  limit itibara, bürokratik güce ve kredi siciline bağlı); hisse (lot, komisyon binde 2);
  bir yıllık devlet tahvili.
- **Kuyumcu/döviz**: dolar, euro, gram altın; alış-satış makasıyla.
- **İcra ve haciz**: taksit günü para hesapta yoksa gecikme yazılır, sicil düşer. Üç gecikmede
  banka krediyi icraya verir (borç + yüzde 15 masraf). İcra dairesi her sabah hesapları süpürür;
  14 günde kapanmazsa eve haciz gelir, eşya gider ve kazancın dörtte biri kesilir. Borç kapanınca
  dosya kapanır, sicil yavaş yavaş düzelir.

## Gece hayatı ve yetişkin içerik
Oyun yetişkinler içindir; oyuncu iyi de olabilir kötü de. Hiçbir şey ders vermez, her şeyin
bedeli oyunun içindedir. Bütün karakterler yetişkindir; cinsellik sahne olarak gösterilmez.
- **Tekel Bayii** (pasaj, 06:00–22:00; gece içki satışı yok): bira, şarap, rakı, sigara.
  İçki sarhoş eder (bacaklar yavaşlar), ertesi sabah akşamdan kalma bırakır.
- **Ganyan Bayii** (pasaj, 11:00–18:00): günde altı koşu, kurgusal atlar; oynanan her liranın
  28 kuruşu kesilir. Koşu saatinde sonuç gelir.
- **Keten Sokak arka kapısı** (21:00–04:00, tabelasız):
  - *Arka oda*: tek sıfırlı rulet, blackjack (krupiye 17'de durur, blackjack 3:2), dört kişilik
    beşli kapalı poker (kasa yüzde 5 keser). Baskın yenir, ceza yazılır.
  - *Torbacı* (her gece yoktur): esrar, amfetamin, kokain, eroin. Her birinin etkisi, süresi,
    inişi, bağımlılığı ve krizi ayrıdır; üst üste ya da zayıf bedenle kullanmak aşırı doza,
    hastaneye ya da ölüme götürür. Ölüm oyunu bitirir.
  - *Tezgâh altı*: sustalı, kaçak tabanca.
  - *Gece*: üç adres, üç fiyat (pavyon arkası ₺150, randevu dairesi ₺400, lüks otel süiti
    ₺1.200). Fiyatı yer belirler; yer ucuzladıkça soyulma, baskın ve hastalık ihtimali artar.
- **Kanun**: gece bekçisi yakındayken üstünde yasak bir şey taşıyan aranabilir. Yakalanınca mala
  el konur, sabıka yazılır: ilk seferde nezaret ve bir yıl denetimli serbestlik, tekrarında bir
  hafta, ruhsatsız silahta beş gün. **Ruhsat**: Avcı Kemal'den dosya verilir (21 yaş, temiz
  sabıka, sağlık, ₺1.350 harç); bürokratik gücü olan daha az bekler.
- **Derman Eczanesi**: tedavi ve korunma.
- **C** tuşu: üstündekiler ve bedenin hâli (alışkanlıklar, kriz).

## Hayat: ev, inanç, evlilik, iş
- **Emlakçı Nevzat** (pasaj): dört kiralık (₺750–₺3.300/ay; taşınırken bir kira depozito, bir kira
  komisyon) ve altı satılık (1+1 ₺285.000, 2+1 ₺460.000, 3+1 ₺690.000, dükkân ₺520.000, ofis
  ₺310.000, arsa ₺95.000; yüzde 4 harç ve komisyon). Konut kredisi: dörtte bir peşin, 120 ay,
  aylık %0,98. Mülk oturulur, kiraya verilir (ayda değerinin binde 4,2'si) ya da satılır.
  Fiyat endeksi her ay başı oynar. Üç taksit gecikirse banka evi sattırır.
- **İnanç** (H → İbadethane): seçilen inanca göre cami, cemevi, kilise ya da sinagog; günlük
  ibadet, haftalık toplu ibadet (cuma namazı, perşembe cemi, pazar ayini, şabat) ve sadaka.
  **Manevi güç** artar, kötü günde morali tutar. İnanç ömürde bir kez değiştirilebilir;
  mahalle konuşur. İnançsız olan rıhtımda sükûnete çekilir.
- **Gönül**: bekâr komşularla hatır 30'u geçince flört (günde bir, tutmayabilir), beş iyi günden
  sonra çıkma teklifi, iki hafta sonra yüzükle (Sarraf Agop, ₺1.450) evlenme teklifi, belediyede
  nikâh (sade ₺350, salon ₺14.000, kır düğünü ₺38.000; takı düğüne göre gelir).
- **Evlilik**: evin **huzuru** her gün ilgiyle artar, ihmalle, içkiyle, borçla düşer. İstenirse
  çocuk olur (dokuz ay sonra); çocuk masraftır, sevinçtir. Evliyken dışarıda geçirilen gece
  ortaya çıkabilir.
- **Boşanma**: eş razıysa anlaşmalı (30 gün), değilse çekişmeli (avukat ₺6.000, 240 gün).
  Evlilikte edinilen servetin yarısı paylaşılır; kusurlu taraf oyuncuysa ₺15.000 tazminat ve
  aylık ₺500 yoksulluk nafakası, her çocuk için ₺400 iştirak nafakası. Ödenmeyen icraya gider.
  Huzur dibe vurursa davayı eş açar.
- **Miras**: seyrek olarak memleketten veraset ilamı gelir. Hayat biterse mirasın kime kaldığı
  yazılır (eş dörtte bir, çocuklar dörtte üç).
- **Daireler** (H → Kaymakamlık ve odalar): bürokratik güç iki yoldan artar. Temiz yol: dernek ve
  oda aidatı (yılda ₺300). Kestirme yol: memura zarf (₺200; yüzde altı ihtimalle tutanak, ceza
  ve sabıka).
- **İş kurma** (Mali Müşavir Saadet Hanım, pasaj): seyyar tezgâh ₺1.800, büfe ₺55.000, bakkal
  ₺120.000, kafe ₺260.000, limited şirket ₺12.500. Kasa her akşam kapanır; kazanç itibara,
  tanınırlığa, sosyalliğe (şirkette bürokratik güce) bakar. Ay başında sabit gider ve kârın
  yüzde 20'si vergi düşülür; kasa iki ay ekside kalırsa iş batar, borç icraya düşer.

## Zaman
1 oyun dakikası = 1 gerçek saniye. Gün 07:00'de başlar. Gece-gündüz ışığı, güneş gölgeleri,
hava (açık, bulutlu, yağmur) ve vapur tarifesi saate bağlıdır.

## Sonraki aşamalarda gelecekler
Kişilik ve hafıza, dedikodu, karakterler arası olaylar (2); düzenli işler, vardiya, araçlar ve
Daramcık'ın tamamı (3); hırsızlık, tanık, ihbar, polis, çeteler (4); cila ve 1.0 (5).

## Evler haritada (30 Kasım 2026)

Taşınmak artık soyut değil. Mahallede içine girilen üç ev var: ucuz daireler Martı Apartmanı'nda
(bodrum stüdyo, giriş kat 1+1, satılık 1+1), deniz gören 2+1 Fener Apartmanı'nda, bahçeli 3+1
Poyraz Apartmanı'nda. Emlakçıda yeni bir ev tuttuğunda ya da kendi dairene taşındığında anahtar
değişir: yeni evin kapısı açılır, eskisi kilitlenir, yatağın yeni evdedir. Başkasının dairesine
girmeye kalkarsan kapı açılmaz ve oyun nedenini söyler.

Çarşı Sokağı'nın taşıt yolu ile meydan arasında bir bordür çizgisi vardır. (3B görünümde yol
bir bordür aşağıdaydı ve insanlar inip çıkarken adımlıyordu; 3B görünüm 18 Aralık 2026'da kaldırıldı.)

## Suç ve adalet (30 Kasım 2026)

**F** tuşu "Karanlık işler"i açar; hepsi en yakındaki kişiye ya da kapısında durduğun dükkâna yapılır:

| İş | Koşul | Sonuç |
|---|---|---|
| Yankesicilik | yakında biri | Tutarsa cüzdan parası; yakalanırsan itibar düşer, dosya açılır |
| Tezgâhtan aşırma | iş başında esnaf | Karnın doyar; görülürsen o dükkânla aran bozulur |
| Kavga | yakında biri | Güç ve silah belirler; kazansan da dosya açılır |
| Gasp | bıçak ya da tabanca | Para kesin gelir; mağdur her zaman karakola gider |
| Haraç | iş başında esnaf | Racon, güç ve silah ikna eder; haftada bir zarf toplanır, biri konuşana kadar |
| Mal satmak | üstünde madde | Dört komşudan biri alıcıdır; yanlış kişi ihbar eder |
| Gece soygunu | 00:00–05:30, kapalı dükkân kapısı, levye | Kasadan para; bekçi yakındaysa suçüstü |

**Aranma (0–100).** Tanıklar ve şikâyetler yükseltir, sakin günler düşürür (evde beklemek iki kat hızlı).
25'in üstünde ve dosyan varsa polis seni arar: sokakta ekip otosu, çok aranıyorsan sabaha karşı evin kapısı.

**Gözaltı ve dava.** Yakalanınca yasak olan her şeye el konur. Hafif dosyada bir gece nezaret ve
4–6 gün sonra duruşma; ağır dosyada (gasp, haraç, soygun, ticaret ya da iki sabıka) duruşmaya kadar tutukluluk.
Mahkemede her suçlama delil gücüne göre tutar ya da düşer. Barodan avukat ücretsizdir ve az işe yarar;
Av. Selim Bey (Sahaf Pasajı, ₺2.500) delili zayıflatır ve cezayı indirir. Nüfuz mahkûmiyet ihtimalini azaltır.
İlk küçük suç para cezası ve denetimli serbestlikle biter; ödenmeyen ceza günle ödenir. Hapis en çok 45 gün
oynanır, kalanı denetimli serbestliğe döner. Dosyayı rüşvetle kapattırmak mümkündür; tutmazsa para gider,
yanlış kişiye denk gelirsen dosyaya rüşvet de eklenir. Kendi ayağınla teslim olmak cezayı dörtte bir indirir.

**İçerisi.** Cezaevinde güç artar, moral ve sağlık düşer, racon birikir; kira ve borçlar işlemeye devam eder.

## Değirmenaltı: kanalın karşısı (30 Kasım 2026)

Harita doğuya doğru büyüdü. Eski doğu kıyısı artık bir kanal; karşısında ikinci mahalle var.

- **İki köprü:** Çarşı Sokağı'nı karşıya taşıyan taş Çarşı Köprüsü ve rıhtım boyunca yaya Rıhtım Köprüsü. Karşıya başka yol yok.
- **Değirmen Caddesi:** Yıldız Pavyon (gece hayatı kapıdan girilir), Değirmen Kıraathanesi, Berber Cemil, Tulumba Sokak, Değirmen Nalburiye, Rüzgâr ve Tepe apartmanları.
- **Karakol Meydanı:** Daramcık Polis Merkezi. Aranıyorsan kapıdan girip teslim olabilir, ₺15'e adli sicil belgesi alabilirsin.
- **Değirmen Parkı:** çimen, ağaçlar, banklar.
- **Cami Avlusu:** Değirmenaltı Camii; ibadet artık kapısından yapılır (Hayat menüsündeki yol da duruyor).
- **Değirmenaltı Rıhtımı:** dört yeni olta yeri, ikinci ATM.

**Yeni komşular (34 kişi oldu):** Komiser Kenan ve Memur Derya iki vardiya hâlinde iki yakayı köprülerden dolaşır
(08:00–16:00 ve 15:30–23:30); yakındaysalar polis seni dört kat daha kolay bulur. Berber Cemil dükkânında,
Yıldız Hanım geceleri pavyonda çalışır. Eski mahallenin sakinleri de gezinirken karşıya geçer.

Eski kayıtlar açılır; dört yeni komşu ilk gece taşınmış olur.
