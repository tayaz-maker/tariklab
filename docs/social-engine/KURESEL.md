# Küreselleşme: Varşova ve sonrası

Sahibinin sözü **[Karar]** (28 Aralık 2026, 00:16): "şimdi oyunu artık globalleştirmeye başlıyoruz yavaştan. polonya varşova’ya taşınma seçeneğini ekleyelim … istersen polak olarak varşovada doğ, türkiyeye taşın. istersen türk ol, varşova’ya taşın … vize’ye oturuma (okul olabilir (sgh warsaw school of economics’te management bölümünden kabul alıp. eğer lise mezunu isen (lise mezuniyeti kabul almak için yeterli) kabul alıyorsun direkt.) ve öğrenci ol veya vatandaşlığa (yatırım veya evlilik olabilir.) başvur (2017 yılına ait yasalarına göre seçenekleri ayarla. ekonomiyi de ona göre. tüm mekanikleri de ona göre ayarla. ama tüm transport 2027 yılına göre olsun … (Bunlar (globalleşme) gelecek planlarıdır. Henüz sadece altyapıyı hazırla diğer işleri beklerken."

"İleride başka şehirleri de ekleyeceğiz farklı mekanikler ile. O yüzden her şey ona göre hazır olmalı planlanmış olmalı."

**Durum:** altyapı (G0) ve uçak (V4) yazıldı. Varşova oyunda görünmez; ilk semti haritaya girince Chopin Havalimanı kendiliğinden açılır. Astra'nın yapacakları: [ASTRA.md](ASTRA.md).

## Paketler

| Paket | İş | Kim | Durum |
|---|---|---|---|
| **G0** | Ülke, para birimi, izin kuralları, uçak, şehre göre hava | Claude | **Bitti** |
| **V4** | Uçak ve havalimanları, pasaport memuru ([PAKETLER.md](PAKETLER.md#v4-uçak)) | Claude | **Yazıldı, yayınlanmadı** |
| **G1** | Varşova'nın ilk iki semti: Śródmieście ve Mokotów (SGH) | Astra çizdi (#584), halkı ve özel mülkleri Claude'un | **Yazıldı, yayınlanmadı** |
| **G2a** | Tek pasaport, tek vize, doksan gün kuralı, kâğıtların telefonda sayfası ([PAKETLER.md](PAKETLER.md#g2a-kâğıtlar)) | Claude | **Yazıldı, yayınlanmadı** |
| **G2b** | Oturum dairesi ve sırası, uzun kalış (D) vizesi, dil (Lehçe) ([PAKETLER.md](PAKETLER.md#g2b-oturum-ve-lehçe)) | Claude | **Yazıldı, yayınlanmadı** |
| **G3** | SGH Management: kabul, altı dönem, kampüs arkadaşları ve sevgili, hepsi yetişkin ([PAKETLER.md](PAKETLER.md#g3-sgh-management)) | Claude | **Yazıldı, yayınlanmadı** |
| **G4** | İş, ev, banka, vergi, kira: Varşova'nın 2017 ekonomisi zloty ile ([PAKETLER.md](PAKETLER.md#g4-varşovada-ev-ve-iş)) | Claude | **Yazıldı, yayınlanmadı** |
| **G5** | Polonyalı doğmak: Varşova'da başlangıç, Lehçe adlar, Türkiye'ye taşınma ve oradaki ikamet ([PAKETLER.md](PAKETLER.md#g5-polonyalı-doğmak)) | Claude | **Yazıldı, yayınlanmadı** |
| **G6** | Varşova'nın kalan beş semti ve şehrin kendi oyunları ([PAKETLER.md](PAKETLER.md#g6-varşovanın-tamamı)) | Astra (#585, #586), Claude | **Yazıldı, yayınlanmadı** |

Sıra **[Öneri]**: Astra G1'i çizerken Claude G2'yi yazar; ikisi birlikte yayınlanır. İstanbul'un kalan beş semti Varşova'dan önce gelir ([ASTRA.md](ASTRA.md)).

## G0: altyapı nerede

| Ne | Dosya |
|---|---|
| Ülkeler, saat farkı, acil numara, şehirlerin havası | `world/ulke.ts` |
| Şehrin ülkesi (`Il.ulke`), uçakla kapıdan kapıya süre (`UCUS`) | `world/turkiye.ts` |
| Zloty: kur, Polonya enflasyonu, etiket | `core/para.ts`; `tl()` bulunulan ülkenin parasını söyler (`core/money.ts: paraSec`) |
| Vize, oturum, vatandaşlık satırları ve kuralı | `world/oturum.ts`, `sim/oturum.ts` |
| Havalimanları, şirketler, uçuşlar | `world/havalimani.ts`; semt ayrıca bir şey yazmaz |
| Varşova'nın altı ilçesi, aralarındaki yol, M1 ve M2 (2027), hangi mekân olur | `world/turkiye.ts`, `world/ulasim.ts`, `world/areas/mekan.ts: UYGUN` |
| Lehçe harfler, ülkesine göre büyük harf | `render/font.ts`, `world/ulke.ts: buyukHarf` |
| Sınama | `tests/ulke.test.ts` |

**Yeni bir şehir eklemek:** `ILLER` ve `ILCELER` satırı (yabancıysa `ulke`), `IKLIM` satırı, semt dosyası, `SEMTLER` satırı. Kendi oyunu olacak yerler `sim/play/semtoyun.ts` ve mekân türleriyle gelir. Yeni ülke için bir de `ULKELER`, para ve `IZINLER` satırları.

**Para:** bütün tutarlar yine 2017 lirasıyla saklanır; kayıt biçimi değişmez. Polonya fiyatı kendi 2017 zlotysiyle yazılır (`zl(12, m)`) ve oranın enflasyonuyla büyür. 2017'de bir zloty bir liraya çok yakındır (yaklaşık 0,97 lira), sonra lira erir.

## Yasa, 2017

| İzin | Şart | Süre ve ücret | Kaynak |
|---|---|---|---|
| Ulusal vize (D) | Kabul yazısı, sigorta, geçim | En çok 1 yıl, 80 € | [AB göç portalı](https://home-affairs.ec.europa.eu/policies/migration-and-asylum/eu-immigration-portal/student-poland_en) |
| Öğrenci oturumu | Kayıt, sigorta, geçim | İlki 15 ay, sonra en çok 3 yıl; 340 zł | [Yabancılar dairesi](https://mos.cudzoziemcy.gov.pl/en/question-and-answer-database/study-and-science/), [Mazovya valiliği arşivi](https://archiwum.mazowieckie.pl/) |
| İş kurana oturum | Bölgenin yıllık ortalama maaşı kadar gelir **ya da** 12 ay iki çalışan | En çok 3 yıl, 340 zł | [Poznań valiliği](https://migrant.poznan.uw.gov.pl/en/procedury/business-activity) |
| Sürekli oturum (evlilik) | 3 yıl evlilik, son 2 yılı eş oturumuyla kesintisiz | Süresiz | [Poznań valiliği](https://migrant.poznan.uw.gov.pl/en/procedury/spouse-polish-citizen) |
| Vatandaşlık (evlilik) | 3 yıl evlilik, 2 yıl sürekli oturum, B1 Lehçe | 219 zł | [İçişleri](https://www.gov.pl/web/mswia-en/apply-to-be-recognised-as-a-polish-citizen), 2 Nisan 2009 yasası, madde 30 |
| Vatandaşlık (ikamet) | 3 yıl sürekli oturum, gelir, ev, B1 Lehçe | 219 zł | [Avrupa'nız](https://www.gov.pl/web/your-europe/ask-to-be-recognised-as-a-polish-citizen) |
| Türk vatandaşlığı (yatırım) | 12 Ocak 2017: 1 milyon $ ev (3 yıl satılmaz), 2 milyon $ sermaye, 3 milyon $ mevduat ya da 100 kişilik iş | Eylül 2018'de 250 bin $ ev, 500 bin $ sermaye, 50 kişi | [Resmî Gazete metni](https://www.alomaliye.com/2017/01/12/turk-vatandasligi-kanununun-uygulanmasi), [değişiklik](https://www.haberturk.com/konut-alana-vatandaslikta-limit-indi-2147569-ekonomi) |

- **Polonya'da yatırımla vatandaşlık yoktur.** Yatırım yalnız şirket üzerinden oturuma götürür; oyunda da öyle olacak. Yatırımla vatandaşlık Türkiye tarafında vardır.
- **Kısa kalış:** Schengen vizesiyle yüz seksen günde en çok doksan gün; giriş ve çıkış günü de sayılır. Hesabı `sim/street/sinir.ts`.
- **Türkiye'ye girmek:** Polonya vatandaşından vize 2 Mart 2020'de kalktı (Resmî Gazete, NTV haberi); önce e-vize gerekirdi, o da yüz seksen günde doksan gün verir.
- **Türkiye'nin harçları:** 2017'de çalışma izni ve ikamet belgesinin kâğıt bedeli 63 lira olarak doğrulandı. İkametin kendi harcı ülkeye ve süreye göre değişir; oyundaki 350 lira yuvarlak bir rakamdır **[Öneri]**, `teyit` işareti bu yüzden durur.
- **Nikâh:** Polonya'da beyandan sonra yasa bir ay bekletir (Aile Kanunu, madde 4); nikâh dairesinin harcı 84 zł.
- 440 ve 640 zł resmî listeden doğrulandı (28 Aralık 2026, [Poznań valiliği](https://migrant.poznan.uw.gov.pl/en/node/2101)).

## SGH Management

- Lisans, İngilizce, altı dönem, tek alım yazın; lise diploması ve İngilizce belgesi istenir ([SGH](https://www.sgh.waw.pl/en/first-cycle-studies/bachelor-studies-management), [study.gov.pl](https://study.gov.pl/sgh-warsaw-school-economics-17)). Oyunda **[Karar]**: lise mezunu doğrudan kabul alır.
- **Yazıldı** ([G3](PAKETLER.md#g3-sgh-management)). Dönemler 1 Ekim ve 20 Şubat; SGH o yıl iki dönem için de öğrenci aldı ([2017/2018 kabul kuralları](https://www.otouczelnie.pl/uczelnia_dzial/682/Zasady-rekrutacji-na-SGH-20172018)).
- Ücret yayınlanan eski sayfalarda dönemi 2.000 €; oyunun 2017 fiyatı budur **[Öneri]**.
- Kampüs Mokotów'da, Al. Niepodległości 162; metro M1 Pole Mokotowskie.
- Ana binanın camlı salonunun adı gerçekten Aula Spadochronowa, Paraşüt Salonu ([SGH](https://www.sgh.waw.pl/en/campus-history)).
- Türkiye'de geçmesi için YÖK denkliği gerekir; dosya onaylı tercüme, not dökümü ve giriş çıkış kaydı ister ([YÖK](https://denklik.yok.gov.tr/)).

## Varşova'nın semtleri **[Öneri]**

| Semt | Kendine özgü |
|---|---|
| Śródmieście (Centrum) | Kültür Sarayı'nın terası, süt barı, gece kulüpleri, avlu barları, oturum dairesi |
| Mokotów | SGH, Pole Mokotowskie'de çim, öğrenci evi, yabancıların ilk odası |
| Stare Miasto | Meydan, kraliyet sarayı, turist fiyatı, Vistül bulvarı |
| Praga-Północ | Eski avlular, pazar, atölyeler, Varşova'nın raconu |
| Wola | Cam kuleler, ofis işi, sanayiden kalan salonlar |
| Żoliborz ya da Wilanów | Park ve villa; aile hayatı |

**Olur:** gece kulübü, süt barı, votka barı, Vistül kıyısı, bilet kontrolü, Mart 2018'den sonra pazar günleri kapalı dükkân, 13 zł saat ücreti. **Olmaz:** pavyon, meyhane, amhane, hamam, dolmuş, simitçi, vapur. Gerçek marka ve gerçek kişi yine yok.

**Ekonomi 2017:** asgari ücret 2.000 zł brüt, 1.459 zł net ([infor.pl](https://kadry.infor.pl/kadry/wynagrodzenia/rozliczanie_wynagrodzen/749698,Minimalne-wynagrodzenie-2017-r-wplyw-na-swiadczenia-pracownicze.html)); ev metrekaresi 7–8 bin zł ([bankier.pl](https://www.bankier.pl/wiadomosc/Ceny-transakcyjne-mieszkan-IV-kw-2016-r-Raport-7502959,2.html)).

**Kira:** 2017 sonunda Warszawa'da metrekaresi ortalama 53,5 zł ([Forsal, NBP verisi](https://forsal.pl/artykuly/1179700,czynsze-rosna-wraz-z-cenami-lokali.html)); 45 metrelik ev 2.400 zł eder. Oyunda merkezde 1+1 2.380, Mokotów'da 2.010, ortak evde oda 1.060 zł. Oda ve yurt (öğrenciye 480, konuğa 900 zł) tahmindir **[Öneri]**.

**Maaş:** iş ilanlarındaki sayı 2017'nin net zlotysidir: süt barı 1.720, votka barı 1.900, ofis 2.300, en üst basamak 4.700 **[Öneri]**. Yıllar içinde asgari ücretle birlikte artar: brüt 2018'de 2.100, 2020'de 2.600, 2023'te 3.490 ve 3.600, 2025'te 4.666, 2026'da 4.806 zł ([ZUS](https://www.zus.pl/baza-wiedzy/skladki-wskazniki-odsetki/wskazniki/minimalne-wynagrodzenie-za-prace-od-2003-r), [pit.pl](https://www.pit.pl/wynagrodzenie-minimalne/)).

**Ev fiyatı:** 2017'de metrekaresi 7–8 bin, 2026'da 17 bine yakın ([NBP verisiyle](https://sonarhome.pl/blog/artykuly/ceny-mieszkan-w-polsce-2006-vs-2026)); aradaki yıllar yuvarlak **[Öneri]**.

**Ulaşım 2027:** metro M1 ve M2 (M2'nin Karolin'e uzanan son üç durağının inşaatı Kasım 2026'da bitti, açılışı 2027 başında bekleniyor; oyunda açıktır, [Super Express](https://www.se.pl/warszawa/koniec-budowy-metra-kiedy-otwarcie-stacji-na-bemowie-aa-c5pE-q1mT-u8KR.html)), tramvay (Wilanów hattı dahil), banliyö treni, otobüs. İstanbul–Varşova uçakla.

## İki yönlü hayat

- **Türk doğ, Varşova'ya git:** okul, iş, eş ya da şirket. Her yolun kâğıdı, süresi, kuyruğu ayrı. İzin biterse gidilir; kaçak kalmanın bedeli vardır.
- **Polonyalı doğ, Türkiye'ye gel:** ikamet (ev, okul, iş, aile), sonra vatandaşlık (evlilik, beş yıl ya da yatırım). Askerlik kâğıdı ona çıkmaz; Türk vatandaşı olursa: 7179 sayılı Askeralma Kanunu, madde 43 (vatandaşlığa girdiği yıl yirmi iki ve üstü yaşta olan askerliğini yapmış sayılır). Yazıldı: [G5](PAKETLER.md#g5-polonyalı-doğmak).
- **Aşk:** okuldan, işten, komşudan. Herkes yetişkin; açık sahne yazılmaz. Evlenen eş taşınır (`esle`), oturum evlilikle değişir.
- **Dil:** Lehçe 0'dan B2'ye; bilmeyen market dışında konuşamaz, B1 olmadan pasaport yok. Türkiye'ye gelen Polonyalı için aynısı Türkçe.

## Sahibinin Varşova karakterleri

**[Karar]** (28 Aralık 2026, 11:54): "Varşova’ya sen normal sayıda karakter npc yerleştir. Ben listeyi sonra atacağım eklersin ona göre."

**Yazıldı:** Śródmieście'de 36, Mokotów'da 36 komşu (Kadıköy'de 45, öbür semtlerde en az 28); her birinin evi, işi, saatleri, üç günlük sözü ve üç cümlelik geçmişi var. Yirmi üçü bekârdır, sevgili olunabilir. Çoğu Polonyalı; beş Türk, dört Ukraynalı, üç Vietnamlı, bir Belaruslu. Her semtte üç hikâye. Harita gelmeden yazıldı: `world/areas/varsova/<ilçe>/<semt>.halk.ts` ve `<semt>.hikayeler.ts`; haritadaki kapıları `world/areas/halk.ts` bulur. Sınaması `tests/varsova.test.ts`.

Sahibinin listesi gelince aynı dosyaya birer satır eklenir. Bir kişi için yeten bilgi:

| Alan | Örnek |
|---|---|
| Ad, yaş (18+), kadın ya da erkek | Uydurma ad; gerçek kişi olmaz |
| Uyruğu, nereden | Polonyalı, Łódź'dan gelmiş |
| İşi ya da bölümü | SGH Management, üçüncü sınıf |
| Nerede oturur, nerede takılır | Mokotów, öğrenci evi; akşam avlu barı |
| Huyu, iki üç kelime | Dakik, alaycı, çabuk küser |
| Neyi sever, neye kızar | Kedi; bekletilmek |
| Dili | Lehçe ve İngilizce, üç kelime Türkçe |
| Bekâr mı, sevgili olabilir mi | Evet |
| Sırrı ya da hikâyesi, bir cümle | Okulu bırakmış, evdekiler bilmiyor |

Boş kalanı Claude tamamlar ve **[Öneri]** diye işaretler. Biçimi: `<semt>.halk.ts` içinde bir satır.
