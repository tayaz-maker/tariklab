# Yerlerin listesi

Üç şehrin her ilçesinden birer yer: ne adla, hangi dosyada, nesi tanınacak. **[Karar]** (sahibi, 26 Aralık 2026, 21:37): "astra aynı formatta diğer şehir ve semtleri halletsin sen gerekli altyapıyı falan kurduktan
sonra. asıl harita ve görsel yükü astraya verelim. ama astra formattan dışarı çıkmasın." Yazan: ChatGPT Codex Astra 6.3 Ultra. Altyapı, denetim, cila, yayın: Claude.
Sıradaki iş ve kuralları: [ASTRA.md](ASTRA.md). **Daramcık, Kadıköy'ün bir mahallesidir [Karar]** (28 Aralık 2026): uydurma tek yer odur, Kadıköy'le arasında tramvay işler. Nasıl yazılacağı: [SEMT_REHBERI.md](SEMT_REHBERI.md). Kalite ölçüsü: oynanan Kadıköy.

**Tablo nasıl okunur.** Tanınacak yerler **başlangıç listesidir, kaynak değildir.** Yazan her birini kaynaktan doğrular, eksiğini tamamlar, yanlışını düzeltir ve PR'a yazar. "2017" sütunu o yıl bugünkünden farklı olandır. **Toplu taşımada bu sütuna bakılmaz [Karar]** (sahibi, 27 Aralık 2026): bütün şehirlerde metro, tramvay, banliyö ve vapur 2026–2027'deki gibidir ve baştan açıktır; hatları ve duraklarını Astra güncelliyor (`world/ulasim.ts`).
Kimlik ve ön ek değişmez: `node scripts/social-engine/semt-yeni.mjs <il> <ilçe> <kimlik> <ön ek> "<Ad>"`.
Gerçek marka, dükkân, kulüp, parti, şirket kulesi ve alışveriş merkezi adı yazılmaz; yapı resme girebilir, adı "ikiz kuleler", "stadyum", "çarşı" olur.

## Sıra

| Paket | Yerler | Durum |
|---|---|---|
| W2 | Kadıköy | **Bitti** |
| **A1** | Ankara · Çankaya | **Bitti, canlıda** (PR #571) |
| **A2** | Ankara'nın kalan yedisi, aşağıdaki sırayla | **Yazıldı ve denetlendi;** mekânları gelince tek yayınla çıkar |
| **A3** | Ankara'nın yedisine mekân ve düzeltme, ardından İzmir'in sekizi | **Canlıda** (Astra yazdı, Claude denetledi, 27 Aralık 2026) |
| **A4** | **İstanbul, birinci dalga (12):** Eminönü, Sultanahmet, Beyoğlu, Galata, Beşiktaş, Ortaköy, Bebek, Üsküdar, Kuzguncuk, Balat, Karagümrük, Adalar | **Bitti, canlıda** |
| A5 | **İstanbul, ikinci dalga (5):** Şişli, Mecidiyeköy, Eyüpsultan, Ümraniye, Sarıyer (Boğaziçi) | **Canlıda** (Astra yazdı, Claude denetledi, 27 Aralık 2026) |
| A6 | **İstanbul, üçüncü dalga (5):** Gaziosmanpaşa, Beykoz, Bakırköy, Ataşehir, Emirgan (Sarıyer'in kalanı) | **Yazıldı** (28 Aralık 2026, #581), özel mülkleri: konfeksiyon atölyesi, kayıkhane, bisikletçi, maket atölyesi, lale fidanlığı. Yayın sahibinin sözünü bekler |
| G1 | **Varşova, ilk iki semt:** Śródmieście, Mokotów | **Yazıldı** (28 Aralık 2026, #584), özel mülkleri: avlu fotoğrafçısı, bisiklet atölyesi. |
| G6 | **Varşova, kalan beş semt:** Stare Miasto, Praga-Północ, Wola, Żoliborz, Wilanów | **Yazıldı** (28 Aralık 2026, #585), özel mülkleri: saatçi, döşemeci, kunduracı, ciltçi, şemsiyeci |

Her paket **tek PR**, her yer kendi kayıtlarıyla (commit). Bir yer bitmeden öbürüne geçilmez; yarım yer gönderilmez. Paket uzun sürerse bitenlerle ikiye bölünebilir. **[Öneri]**

## Ankara (deniz yok)

| İlçe | Kimlik · ön ek · ad | Tanınacak yerler (doğrula) | Hayat | 2017 |
|---|---|---|---|---|
| Çankaya | `cankaya` · `cnk` · Çankaya | Kızılay Meydanı, Güvenpark ve anıtı, Atatürk Bulvarı, Ziya Gökalp Caddesi, Sakarya ve Konur sokakları, Kocatepe Camii, Tunalı, Kuğulu Park, ufukta Atakule | Memurluk, dershane, avukatlık; akşam beşte boşalan cadde | Atakule'nin kulesi yerinde, dibi inşaat ve kapalı (Ekim 2018'de açıldı) |
| Altındağ | `ulus` · `uls` · Ulus | Zafer Anıtı ve Ulus Meydanı, Birinci ve İkinci Meclis, Ankara Palas, Hacı Bayram Camii ve Augustus Tapınağı, Ankara Kalesi, Hamamönü evleri, Samanpazarı, Ankara Garı | Toptan, bakırcı, saatçi, hastane çevresi | Banliyö treni çalışmıyor |
| Keçiören | `kecioren` · `kec` · Keçiören | Keçiören Meydanı ve şelalesi, Estergon Kalesi, teleferik, Kalaba, yokuşlu apartman sıraları | Kalabalık aile, pazar, minibüs | Metrosu 5 Ocak 2017'de açıldı: yeni ve parlak |
| Yenimahalle | `yenimahalle` · `yen` · Yenimahalle | Ragıp Tüzün Caddesi, bahçeli iki katlı evler, Şentepe'ye çıkan teleferik, Batıkent, Atatürk Orman Çiftliği | Emekli memur, küçük sanayi, toptan sebze | |
| Mamak | `mamak` · `mam` · Mamak | Mamak ve Natoyolu caddeleri, istasyon, Abidinpaşa Köşkü, Hüseyin Gazi Dağı, gecekondudan apartmana dönen yamaç | Kapıcılık, inşaat, dönüşüm; dayanışma | Banliyö treni çalışmıyor, istasyon boş |
| Etimesgut | `etimesgut` · `eti` · Etimesgut | Etimesgut istasyonu, şeker fabrikası, Eryaman blokları, Göksu Parkı | Genç aile, asker ailesi, uzun yol | Metro var, banliyö treni yok |
| Sincan | `sincan` · `sin` · Sincan | Lale Meydanı, istasyon, Harikalar Diyarı, organize sanayi | Fabrika vardiyası, servis, çarşı | Metro var, banliyö treni yok |
| Gölbaşı | `golbasi` · `gol` · Gölbaşı | Mogan Gölü ve parkı, Eymir'e giden yol, sevgi çiçeği, kıyıdaki balıkçılar | Bahçe, düğün salonu, hafta sonu gelen şehir | Göl suyu haritada `sea: true` ile çizilebilir; iskele kapısı **konmaz** |

**Durakları (yazan doğrular, `world/ulasim.ts` içindeki adla yazar):** Ulus `Ulus`; Yenimahalle `Yenimahalle`; Keçiören `Belediye` ya da `Dutluk`, haritanın ortasına hangisi yakınsa; Sincan `OSB–Törekent` (merkeze uzak, `yuru` büyük); Etimesgut yalnız harita Eryaman'ı gösteriyorsa `Eryaman 1-2`, yoksa durak yok.
Mamak ve Gölbaşı'nda metro yok; durak yazma. Çankaya'nınki `Kızılay`.

## İzmir

| İlçe | Kimlik · ön ek · ad | Deniz | Tanınacak yerler (doğrula) | Hayat | 2017 |
|---|---|---|---|---|---|
| Konak | `konak` · `kon` · Konak | var | Saat Kulesi, Yalı Camii, Hükûmet Konağı, vapur iskelesi, Kemeraltı, Hisar Camii, Kızlarağası Hanı, Kordon, tarihî Asansör, yukarıda Kadifekale | Çarşı, liman, kafe; rahat tempo | Tramvayı yok (Mart 2018'de açıldı) |
| Karşıyaka | `karsiyaka` · `ksk` · Karşıyaka | var | İskele, Çarşı (Kemalpaşa Caddesi), Zübeyde Hanım Anıt Mezarı, Latife Hanım Köşkü, sahil ve palmiyeler, Bostanlı | Sahil, emekli, öğrenci; kendi şehri gibi | Sahil tramvayı Nisan 2017'de açıldı: `hat` burada olur |
| Bornova | `bornova` · `bor` · Bornova | yok | Büyükpark, Levanten köşkleri, Büyük Cami, üniversite kapısı, Küçükpark, metro | Üniversite, yurt, fotokopi, bar | |
| Buca | `buca` · `buc` · Buca | yok | Levanten köşkleri ve kiliseler, Hasanağa Bahçesi, Şirinyer, Kızılçullu su kemerleri, hipodrom, Gölet | Öğrenci, eski köşk, at yarışı | |
| Bayraklı | `bayrakli` · `bay` · Bayraklı | var | Tepekule (Eski Smyrna) höyüğü, sahil parkı, adliye, yeni kuleler, yamaçtaki evler | Adliye, plaza temizliği, şantiye | Kulelerin çoğu inşaat |
| Balçova | `balcova` · `bal` · Balçova | var | Teleferik ve tepesi, termal kaplıca, İnciraltı kıyısı ve kent ormanı | Kaplıca, hastane, öğrenci yurdu | Teleferik 2015'te yenilendi |
| Karabağlar | `karabaglar` · `kbl` · Karabağlar | yok | Mobilyacılar çarşısı, Yeşilyurt, Bozyaka, Üçyol'a inen yokuş, yamaç evleri | Marangoz, döşemeci, atölye | |
| Gaziemir | `gaziemir` · `gaz` · Gaziemir | yok | Fuar alanı, havalimanı yolu, İZBAN istasyonu, eski Seydiköy çarşısı | Havalimanı vardiyası, serbest bölge, asker | |

## İstanbul

> "istanbul en detaylısı olanı o yüzden diğer şehirler tamam olduktan sonra istanbul'a özel çalışmak lazım." (sahibi, 27 Aralık 2026, 18:18)

> "her semtin kendi özel mekanikleri, özellikleri ve seçenekleri olacak." · "ghetto semtlerin atmosferi de olur. çeteler falan orada." · "zeytinburnu ve esenyurt gereksiz onu çıkart. eyüp'ü ekle. fatih'te karagümrük'ü ekle … sadece mafyatik işler olsun burada." · "bebek de olsun." · "adalar fikrini çok beğendim. adalarda kilise ve başka ilginç detaylar da var. ayrıca at arabası vesaire de var. ayrıca adalar'da ev sahibi olma seçeneğini de ekle." · "şişli-mecidiyeköy, ümraniye eklenmeli." (sahibi, 27 Aralık 2026, 18:34) **[Karar]**

**Çıta yüksektir, denetçi ister** (`tests/semt-kurallari.ts: ISTANBUL`): en az 28 bina (7'si girilir), 42 komşu, 90 pikselden büyük **8** yapı, 14 kendi resmi, 9 tanınan yer, 8 kaynak, 4 iş, 6 hikâye, 14 söylenti, 8 sohbet, **8 mekân**, boş toprak en çok yüzde altı.
**Büyük ilçe tek haritaya sığmaz.** Fatih dört, Beşiktaş üç, Beyoğlu, Üsküdar ve Şişli ikişer semttir; aynı ilçenin semtleri `yaya` kapısıyla birbirine yürünür (kapı, öbür semtin bulunduğu yöndeki harita ucuna konur).
**İstanbul kalabalıktır:** aynı sokakta her saatin insanı başkadır (sabah vapurdan inen, öğlen turist, akşam iş çıkışı, gece eve dönen). Komşuların kalkış, yatış ve iş saatleri buna göre dağıtılır; hepsi aynı saatte aynı yerde durmaz.
**Üç yeni mekân türü** yalnız İstanbul'dadır: `carsi` (kapalı çarşı, pazarlık), `vapurturu` (Boğaz turu, ada vapuru), `tribun` (maç günü; takım adı yazılmaz, "siyah beyaz", "sarı lacivert" denir, kavga oynanmaz). Astra sözlerini ve işlerini yazar, kendi oyunlarını Claude ekler.
**[Karar]** (sahibi, 27 Aralık 2026, 20:00): Maltepe, Kartal, Pendik ve Beylikdüzü yapılmıyor; ikinci dalganın listesinden kendisi sildi. İlçe olarak `turkiye.ts` içinde, durak olarak ulaşım hatlarında kalırlar.
**Adalar** (`ada: true`): arabayla, otobüsle, taksiyle gidilmez, yalnız `iskele`. **At arabası vardır:** oyun 2017'de başlar, faytonlar 2020 başına kadar çalışır, sonra yerini elektrikli araçlar alır (takvimin kendisi böyle). `park` yazılmaz; `trafik` şeritleri fayton yoludur. Faytonun çizimini, yürüyüşünü ve turunu Claude yapar; Astra meydandaki durağını, ahırların yolunu ve arabacıyı yazar. Orada ev alınır (her semtteki gibi beş boy) ve bir de **ada köşkü** (Claude).
**Karagümrük** küçüktür ve yalnız raconundur: kahvehane, eski stat, lokal, gece çorbacısı. Çıtası öbür gerçek yerlerinki kadardır (22 bina, 28 komşu, 5 mekân). `racon` türü yalnız burada ve Gaziosmanpaşa'dadır. Suç hep bedelini öder, yöntem öğretilmez, kimsenin gerçek adı anılmaz, stadın kulübü yazılmaz.
**Kendi sokağı olan mahalleler** (Karagümrük, Gaziosmanpaşa): duvar yazısı, damdan dama tel, köşede bekleyen, erken inen kepenk, balkondan balkona haber. Fakirlik alay konusu değildir; orada yaşayanların çoğunun suçla işi yoktur ve sözleri bunu bilir.

| İlçe | Kimlik · ön ek · ad | Deniz, ray | Tanınacak yerler (doğrula) | Yalnız orada olan |
|---|---|---|---|---|
| Fatih | `sultanahmet` · `sul` · Sultanahmet | T1 (`hat`, `yeni: true`) | Ayasofya, Sultanahmet Camii, At Meydanı ve Dikilitaş, Alman Çeşmesi, Yerebatan Sarnıcı, saray kapısı ve Gülhane, Soğukçeşme'nin ahşap evleri, Arasta | Sarnıçta su damlası, sabah ezanında boş meydan, turiste yol tarif eden halıcı, minyatür ustası |
| Fatih | `balat` · `blt` · Balat | Haliç (`sea: true`), T5 (`hat`, `yeni: true`) | Renkli yokuş evleri, kırmızı mektep, Demir Kilise, Ahrida Sinagogu, çarşı, kıyıdaki park, merdivenli yokuş | Çamaşır ipi komşuluğu, eskici müzayedesi (`carsi`), kahve sırası, üç dinin bayramı |
| Beyoğlu | `galata` · `gal` · Galata | deniz, T1 (`hat`, `yeni: true`), Tünel | Galata Kulesi, Kamondo Merdivenleri, Bankalar Caddesi, Arap Camii, Perşembe Pazarı'nın hırdavatçıları, Karaköy iskelesi, köprünün bu ucu, balıkçı pazarı | Kulede sıra, merdivende akşam konseri, hırdavatçıda olmayan vidayı aramak |
| Beşiktaş | `ortakoy` · `ort` · Ortaköy | var | Büyük Mecidiye Camii ve üstünden geçen köprü, kumpirci sırası, sinagog ile kilisenin aynı sokağı, Esma Sultan yalısı, Kuruçeşme parkı | Köprü ışıkları altında gece, akıntıda olta, pazar günü takı tezgâhları |
| Üsküdar | `kuzguncuk` · `kzg` · Kuzguncuk | var | İcadiye Caddesi'nin ahşap evleri, bostan, yan yana kilise ile cami, sinagog, koru, saray kapısı, Çengelköy'ün çınarı, köprü ayağı | Bostanda parsel çekilişi, film ekibi basan sokak, çınar altında kahvaltı |
| Beşiktaş | `bebek` · `beb` · Bebek | var | Bebek koyu ve demirli tekneler, Bebek Parkı, küçük cami, Arnavutköy'ün ahşap yalıları ve akıntı burnu, eski konsolosluk yalısı, Aşiyan yokuşu, üniversite kapısı | Kıyıda kahve ve görünme derdi, teknede davet, akıntı burnunda olta, vale ve yalı kapıcısı |
| Fatih | `karagumruk` · `kgm` · Karagümrük | T4 yakını | Eski stat, Kariye, Tekfur Sarayı, sur dibi ve bostanlar, Edirnekapı'daki tek kubbeli cami, dar kahvehaneler | **Yalnız racon:** masada anlaşma, haber götürmek, borç kapatmak, köşe tutmak, mahalleden çıkmak isteyenin hikâyesi |
| Şişli | `mecidiyekoy` · `mcd` · Mecidiyeköy | M2, M7 | Meydan ve üst geçit, metrobüs durağı, iş hanları, plazaların dibi, arka sokakta esnaf lokantası, eski likör fabrikası | Mesai saati, çağrı merkezi vardiyası, kurye yarışı, öğle arası, gece ofis temizliği |
| Gaziosmanpaşa | `gaziosmanpasa` · `gop` · Gaziosmanpaşa | T4 | Meydan ve çarşı, belediye, yokuşlu sokaklar, kat çıkılmış evler, kentsel dönüşüm duvarları, atölye bodrumları, halı saha | İki tayfa, bir mahalle: köşeler, atölye vardiyası, yıkılacak evin son kışı |
| Beykoz | `beykoz` · `byk` · Beykoz | var | Yalılar ve duvarlı villalar, Kanlıca iskelesi, Anadolu Hisarı ve Göksu, Hidiv Kasrı ve korusu, çayır, balıkçı köyü | Zenginin mahallesi: yalıda çalışmak, davete girmek, yoğurt, Göksu'da kürek |
| Adalar | `adalar` · `adl` · Büyükada | yalnız vapur | İskele binası, saatli meydan, ahşap köşkler, beyaz kubbeli eski otel, **Aya Yorgi Kilisesi ve yokuşu**, meydana yakın öbür kiliseler, sinagog, ahşap yetimhane, fayton durağı, bisikletçiler, çamlık, plajlar | **Fayton**, son vapuru kaçırmak, ip bağlayarak tepeye çıkmak (23 Nisan), yazlıkçı ile kışçı, boşalan kış, **ada köşkü** |

Tablonun kalanı (birinci dalganın öbür dördü ve ikinci dalga):
| İlçe | Kimlik · ön ek · ad | Deniz | Tanınacak yerler (doğrula) | Hayat | 2017 |
|---|---|---|---|---|---|
| Üsküdar | `uskudar` · `usk` · Üsküdar | var | İskele ve meydan, Mihrimah Sultan Camii, III. Ahmed Çeşmesi, Şemsi Paşa Camii, Salacak, karşıda Kız Kulesi, Kuzguncuk | Vakıf, hastane, iskele esnafı | Marmaray var; Ümraniye metrosu 15 Aralık 2017'de açıldı |
| Beşiktaş | `besiktas` · `bes` · Beşiktaş | var | İskele, Barbaros Anıtı ve bulvarı, Sinan Paşa Camii, Deniz Müzesi, Çarşı ve kartal heykeli, Akaretler, Dolmabahçe Saat Kulesi, Ortaköy Camii ve köprü | Ofis, ajans, öğrenci, gece | |
| Fatih | `eminonu` · `emn` · Eminönü | var | Galata Köprüsü ve oltacılar, Yeni Cami ve güvercinleri, Mısır Çarşısı, Rüstem Paşa Camii, Sirkeci Garı, yokuş yukarı hanlar ve Kapalıçarşı | Toptan, hamallık, atölye | Sirkeci'den banliyö treni kalkmıyor; caddeden tramvay geçer (`hat`) |
| Beyoğlu | `beyoglu` · `byg` · Beyoğlu | yok | Taksim Meydanı ve Cumhuriyet Anıtı, İstiklal Caddesi, Galatasaray Lisesi kapısı, pasajlar, Sent Antuan Kilisesi, Tünel, Galata Kulesi | Sahne, bar, otel, sahaf | Cadde yıl boyu kazılıydı: nostaljik tramvay Ocak'tan 30 Aralık'a kadar çalışmadı. Meydandaki kültür merkezi boş duruyordu |
| Şişli | `sisli` · `sis` · Şişli | yok | Şişli Camii, Halaskargazi Caddesi, Osmanbey, Teşvikiye Camii, Nişantaşı köşeleri, eski Bomonti fabrikası | Tekstil toptanı, vitrin, muayenehane | |
| Ümraniye | `umraniye` · `umr` · Ümraniye | yok | Alemdağ Caddesi, meydan ve merkez camii, belediye, sanayi siteleri | Sanayi, servis, gece vardiyası | Metro ancak 15 Aralık 2017'de açıldı |
| Ataşehir | `atasehir` · `ats` · Ataşehir | yok | Mimar Sinan Camii, gökdelen inşaatları, eski İçerenköy çarşısı, Kayışdağı | Ofis, güvenlik, kurye, şantiye | Finans merkezi inşaattı |
| Bakırköy | `bakirkoy` · `bkr` · Bakırköy | var | Özgürlük Meydanı, çarşı, istasyon, sahil, eski iskele binası, Yeşilköy Feneri | Mağaza, hastane, sahil yürüyüşü | Ulaşım 2026–2027'dir: Marmaray ve M3 var, vapur kapısı yok (hat 2026'da çalışmıyordu) |
| Sarıyer | `sariyer` · `sar` · Sarıyer | var | **Canlıda:** Hisarüstü ve üniversitenin iki yerleşkesi | Öğrenci, kopyacı, yurt | |
| Sarıyer | `emirgan` · `emg` · Emirgan **[Öneri]** | var | Emirgan Korusu ve köşkleri, çınaraltı, iskele, Baltalimanı, İstinye koyu, yalılar | Balıkçı, bahçıvan, yalı kapıcısı | |
| Eyüpsultan | `eyupsultan` · `eyp` · Eyüpsultan | yok | Eyüp Sultan Camii ve meydanı, türbeler, mezarlık yamacı, Pierre Loti tepesi ve teleferik, Haliç | Oyuncakçı, tesbihçi, sünnet kafilesi | Haliç haritada `sea: true` ile çizilebilir; iskele kapısı isterse Claude `turkiye.ts`e işler |

## Her yerin hayatı [Karar] (sahibi, 27 Aralık 2026, 16:23)

Bir yer ne olduğu kadar ne olmadığıyla kendisidir. **Daramcık'ta her şey vardır** (uydurma mahalle, oyunun evi). Başka yerde o yere ne yakışırsa o olur. Bağlayıcı liste `world/areas/mekan.ts` içindeki `UYGUN`; aşağıdaki fikirlerdir, yazan doğrular ve kendi sözüyle yazar. Nasıl yazılır: SEMT_REHBERI, "Mekânlar".

**Şehirlerin gecesi.** Ankara **pavyonu** sever: bağlama, assolist, peçete, şişen hesap; Ulus'ta ve Maltepe tarafında. İstanbul'da ve İzmir'de pavyon yoktur, gece **kulüp, bar, meyhanedir**. İzmir'in akşamı kaldırımdadır: kordonda çimen, meyhanede ağır meze, kulüpte geç saat.
**İçkisiz yerler:** Eminönü (Fatih), Eyüpsultan, Üsküdar, Ümraniye, Keçiören, Sincan. Onların akşamı çay bahçesi, nargile, muhallebici, sahur, Hıdırellez, mehtaptır; daha az değil, başka türlü. Ulus'ta Hacı Bayram çevresinde de içki yoktur, pavyon Çankırı Caddesi tarafındadır.
**Hiçbirinde:** Daramcık'tan başka yerde amhane ve benzeri.

| Yer | Mekân fikirleri (en az beşi) | Ek tezgâh |
|---|---|---|
| Çankaya | **Yazıldı** (`cankaya.mekanlar.ts`): pavyon, saz barı, ikramlı dürümcü, evrak dairesinde tiyatro, kuğular, sinema | tamam |
| Ulus | Pavyon (Çankırı Caddesi, saçağı ampullü eski gazino); hamam (Hamamönü'nde, kese ve göbek taşı); müze (eski bedesten, Hitit güneşi); Kale burcunda manzara ve uçurtma; Gençlik Parkı'nda lunapark ve sandal; bakırcı ustasının tezgâhı (`atolye`); Hacı Bayram ziyareti | hamam |
| Keçiören | Teleferik (kabinden kendi balkonunu görmek; fırtınada durur); şelaleye bakan çay bahçesi; Estergon Kalesi (müze, tavanı oymalı oda); semt pazarı; halı saha; hemşeri derneği lokali; gece açık çorbacı (`lezzet`) | ibadet, muhtar |
| Yenimahalle | Şentepe teleferiği (işe onunla giden biri); küçük sanayi; toptancı hali (sabaha karşı kasa taşımak); çiftlikte dondurma ve ayran (`koru` ya da `lezzet`); emekliler lokali; semt pazarı | ibadet, salon |
| Mamak | Cemevinde lokma ve semah izlemek (`ziyaret`, saygıyla); türkü evi (içkisiz ya da içkili, saz elden ele); mahalle halı sahası; yamaçta bostan ve tandır (`lezzet`); hemşeri derneği; pazar | ibadet (sunni ve alevi), muhtar |
| Etimesgut | Göksu Parkı'nda sandal ve küçük lunapark; hava müzesi (uçağın içine oturmak); göl çevresinde bisiklet; çay bahçesi; pazar | ibadet, giyim, salon |
| Sincan | Harikalar Diyarı (`koru`, dev masal heykelleri arasında); sanayi (vardiya yemeği); düğün salonu (tanımadığın düğünde halay); lale zamanı; pazar; gece çorbacısı | muhtar |
| Gölbaşı | Mogan'da kayık; kıyıda olta ve balık ekmek (`balik`); Eymir yolunda bisiklet; kır düğünü; göl kıyısında meyhane; sevgi çiçeği yürüyüşü (`koru`, mayıs ve haziran) | ibadet, muhtar |
| Konak | Alsancak'ta gece kulübü; meyhane (kordona açılan sokak); bar; tarihî Asansör'de manzara; Kültürpark'ta lunapark ve ağustosun son günleri fuar; Kızlarağası'nda kumda kahve, sabah boyoz ve gevrek (`lezzet`); agora (müze); Kemeraltı hamamı | hamam, kutup, pasaj |
| Karşıyaka | Bostanlı'da bar; balıkçı meyhanesi; sahilde bisiklet; iskelede gün batımı ve gevrek; sahil anfisinde konser (`sahne`); yelken okulu (`spor`) | kutup |
| Bornova | Küçükpark'ta bar; kampüste çim ve bahar şenliği (`okulbahcesi`); Büyükpark (`koru`); Levanten köşkünde sergi (`muze`); öğrenci tiyatrosu; kumru (`lezzet`) | kutup, salon |
| Buca | Hipodrom (yarış, tribün, tahmin; oynamak zorunlu değil, kumar övülmez); Gölet (`koru`); kampüs; köşk ve kilise gezisi (`muze`); pazar; söğüş ya da kokoreç (`lezzet`) | ibadet (sunni ve hristiyan) |
| Bayraklı | Höyük (`muze`, dünyanın eski sokaklarından biri); sahilde bisiklet ve basketbol (`spor`); adliye önünde çay bahçesi (bekleyenler); pazar; midye (`lezzet`) | muhtar |
| Balçova | Teleferikle tepeye çıkmak, orada mangal (`koru`); kaplıca; İnciraltı'nda bisiklet ve çay; öğrenci lokantası | hamam |
| Karabağlar | Marangoz atölyesi (`atolye`, bir sandalyenin son zımparası); sanayi; pazar; halı saha; yamaçtan körfez manzarası; gece söğüşçüsü | muhtar |
| Gaziemir | Fuar; havalimanı telinin dibinde uçak seyri (`manzara`); pazar; düğün salonu; asker uğurlaması zamanı davul (`dugun`); spor | muhtar |
| Üsküdar | Salacak'ta mehtap ve çekirdek (`manzara`); çay bahçesi; hamam; türbe ziyareti; iskelede balık ekmek; Kuzguncuk bostanı | hamam |
| Beşiktaş | Çarşı barları; meyhane; gece kulübü (Ortaköy kıyısı); kumpir ve kahvaltı sokağı (`lezzet`); deniz müzesi; maç günü (`spor`) | |
| Eminönü | Köprüde olta ve balık ekmek; hamam; Mısır Çarşısı'nda koku ustası (`atolye`); turşu suyu, tatlıcı (`lezzet`); nargile; türbe; saray bahçesi (`muze`) | hamam, pasaj |
| Sultanahmet | Sarnıç ve saray (`muze`); meydanda ziyaret; hamam; minyatür ve ebru atölyesi; Arasta'da pazarlık (`carsi`); parkta çay; köfte ve boza (`lezzet`); çatıda manzara; nargile | hamam |
| Balat | Müzayede (`carsi`); yokuşta fotoğraf (`manzara`); kahve; hamam; atölye; kıyıda kürek ve olta; ziyaret; pazar; lezzet | ibadet (sunni, hristiyan, yahudi) |
| Galata | Kulede manzara; bar; meyhane; sahne; balık ekmek; lutiye (`atolye`); sergi (`muze`); lezzet; nargile | pasaj |
| Ortaköy | Gece kulübü; kumpir (`lezzet`); meyhane; bar; kıyıda manzara; olta; Boğaz turu (`vapurturu`); koru; takı pazarı | |
| Kuzguncuk | Bostan (`koru`); çınar altında çay; atölye; sahne; olta; saray (`muze`); manzara; ziyaret; lezzet | ibadet |
| Bebek | Kıyıda kahve (`gazoz`); koyda tekne (`vapurturu`); meyhane; bar; olta; park; badem ezmesi (`lezzet`); manzara; gece kulübü | |
| Karagümrük | Racon kahvesi (`racon`); eski statta maç günü (`tribun`); lokal (`dernek`); halı saha; gece çorbacısı (`lezzet`) | ibadet |
| Mecidiyeköy | Bar (iş çıkışı); atölye; öğle lokantası (`lezzet`); kafe (`gazoz`); sinema; kulüp; sahne; spor | |
| Gaziosmanpaşa | Racon kahvesi (`racon`); halı saha; pazar; dernek; sanayi; düğün salonu; çay bahçesi; gece çorbacısı | muhtar |
| Beykoz | Koru ve kasır; balık lokantası (`meyhane`); hisarda manzara; Göksu'da kürek (`spor`); iskelede yoğurt (`lezzet`); barınakta olta; Boğaz turu; kasır (`muze`) | |
| Adalar | Ada vapuru (`vapurturu`); bisiklet; Aya Yorgi (`ziyaret`); çamlık; meyhane; dondurma (`lezzet`); eski köşk (`muze`); çay bahçesi; manzara | ibadet |
| Beyoğlu | Meyhane sokağı; canlı müzik barı; gece kulübü; eski sinema; sahne; kulede manzara; sergi | pasaj, kutup |
| Şişli | Kulüp; bodrum tiyatrosu; terzi ve numune atölyesi; ıslak hamburger (`lezzet`); caz barı | |
| Ümraniye | Sanayi; pazar; halı saha; çay bahçesi; dernek; gece çorbacısı | muhtar |
| Ataşehir | Yürüyüş parkuru (`spor`); kafe; tepede piknik; sinema; içkili ofis çıkışı (`bar`) | salon |
| Bakırköy | Sahilde bisiklet; balıkçı meyhanesi; belediye tiyatrosu; fenerde manzara; sinema | |
| Emirgan | Çınaraltında çay ve börek (`lezzet`); balık meyhanesi; koru ve nisanda lale (`koru`); kıyıda manzara; barınakta ağ onarmak (`balik`); koru köşkü (`muze`); Boğaz turu | |
| Eyüpsultan | Tepe kahvesinde manzara (teleferikle); türbe ziyareti ve sessizlik; oyuncak ustası (`atolye`); nargile; helvacı (`lezzet`) | |

**Yolun kendisi de oranındır** (hafifçe): `yolda` sözleri ve durak. Ankara'da dolmuş kâhyası, "müsait bir yerde", ayaz; İzmir'de vapurda gevrek atmak, imbat, "inecek var" yerine "burda inem"; İstanbul'da sarı dolmuş, akbil sesi, martı.

## İlçeye göre değişmeyen

- Şehrin kendi rengi vardır: Ankara'da kırmızı-mavi otobüs ve kuru ayaz, İzmir'de mavi-yeşil körfez vapuru, palmiye ve imbat, İstanbul'da sarı dolmuş, martı, lodos. Aynı şehrin yerleri birbirini tanır; hiçbiri öbürünün boyanmışı değildir.
- Bir yerin komşusu, işi, hikâyesi başka yerin adını anabilir (yalnız gerçek yer adını); başka yerin insanını anmaz.
- Her ilde **bir** yerin `otogar` kapısı olur ki öbür şehirden gelinsin: İstanbul'da Daramcık, Ankara'da Çankaya, İzmir'de Konak. Diğerlerine şehir içinden gidilir.
