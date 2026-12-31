# Astra'nın iş listesi

Bu belge ChatGPT Codex Astra içindir. Sahibi yalnız "SOCIAL ENGINE'e devam et" dese de ne yapılacağı burada yazar. **[Karar]** (sahibi, 28 Aralık 2026, 01:09): "Astra pixel art yaratır. Astra için de gerekli talimatları github’da yerleştir. Eğer sen prompt’a yazmasan bile Astra ne yapması gerektiğini bilsin."

**İş bölümü:** Claude altyapıyı, kuralı, sayfayı, denetimi ve yayını yapar. Astra resmi, haritayı ve semtin hayatını yapar.

## Başlarken

1. `git fetch origin main` ve `git fetch origin social-engine-k0:refs/remotes/origin/social-engine-k0` (kopyan yalnız main'i izliyorsa düz `git fetch` bu dalı getirmez). Dal duruyor ve main'e girmemişse **oradan** başla; girmişse `origin/main`'den. Dalının adı `social-engine-astra-<iş>`.
2. Oku: bu belge, [SEMT_REHBERI.md](SEMT_REHBERI.md) (biçim), [YERLER.md](YERLER.md) (yerler), Varşova için [KURESEL.md](KURESEL.md).
3. Aşağıdaki listeden **durumu "Bekliyor" olan ilk işi** al. Sahibi başka bir iş söylediyse o geçerlidir.
4. Bitince dalı gönder (`git push`), taslak PR aç: ne yaptın, hangi kaynağa baktın, neyi eksik gördün. Sonra dur ve sahibine kısa bir özet yaz.

**Her işte geçerli kurallar**

- **Yayınlama, birleştirme, PR kapatma yok.** Main'e yazma, force-push yok. Yayını yalnız sahibi ister, Claude yapar.
- Yalnız işin satırında yazan dosyalara dokun. `sim/`, `ui/`, `tests/`, `scripts/` ve `public/` senin değil. Derlenmiş dosyaları gönderme; bakmak için `SE_OUT_DIR=/tmp/onizleme node scripts/social-engine/build.mjs`.
- Kural değişmesi gerekiyorsa kod yazma, PR'a "eksik altyapı" diye yaz.
- Piksel sanatı, düz üstten, neon. Resim, ses, font dosyası yok; her şey çizim komutu ya da `Pix`. Gerçek marka, gerçek kişi, kulüp arması, kopya logo yok. Yer, durak, havalimanı ve yapı adları gerçektir.
- Her resmi gerçek fotoğraflarla karşılaştır, sonra oyundaki hâline bak: 390 × 632, 320 × 568 ve yatık telefon; gündüz ve gece. **Bakılmayan resim bitmiş sayılmaz.**
- Firefox çalıştırma; Chromium yeter. Aynı testi gereksiz yere tekrarlama.
- Herkes yetişkindir. Açık sahne, madde dozu ve yöntemi, intihar iması, çocuğa zarar yazılmaz.
- Bitmeden limitin dolacaksa yarım yeri gönderme: biten yerleri kaydet, PR'a nerede kaldığını yaz.

## Sıra

| No | İş | Durum |
|---|---|---|
| 1 | [Durakların binası](#1-durakların-binası) | **Bitti** (PR #580, denetlendi, `social-engine-k0` içinde) |
| 2 | [İstanbul'un kalan beş semti](#2-istanbulun-kalan-beş-semti) | **Bitti** (PR #581, denetlendi, `social-engine-k0` içinde) |
| 3 | [Metrobüs durakları](#3-metrobüs-durakları) | **Bitti** (PR #582, denetlendi, `social-engine-k0` içinde) |
| 4 | [Havalimanı sahneleri](#4-havalimanı-sahneleri) | **Bitti** (PR #583, denetlendi, `social-engine-k0` içinde) |
| 5 | [Varşova'nın ilk iki semti](#5-varşovanın-ilk-iki-semti) | **Bitti** (PR #584, denetlendi, `social-engine-k0` içinde) |
| 6 | [Varşova'nın kalan beş semti](#6-varşovanın-kalanı) | **Bitti** (PR #585, `social-engine-k0` içinde; özel mülkleri ve şehrin kendi oyunları da yazıldı) |
| 7 | [Varşova'nın araçları ve ufku](#7-varşovanın-araçları-ve-ufku) | **Bitti** (PR #586, `social-engine-k0` içinde; tramvay hatası ve taksi plakası düzeldi) |
| 8 | [Varşova'nın kartları](#8-varşovanın-kartları) | **Bitti** (PR #587, `social-engine-k0` içinde, sayfalara bağlandı) |
| 9 | [Varşova'da bir ay: bağımsız denetim](#9-varşovada-bir-ay-bağımsız-denetim) | **Bitti** (konu #589; on yedi bulgu düzeltildi, `social-engine-k0` içinde) |
| 10 | [Türkiye'de üç hafta: ikinci denetim](#10-türkiyede-üç-hafta-ikinci-denetim) | **Bitti** (konu #590; yirmi dokuz bulgu, `social-engine-k0` içinde düzeltildi) |
| 11 | [Her semtin kendi planı](#11-her-semtin-kendi-planı) | **İlk dört semt bitti** (PR #606, `social-engine-k0` içinde); kalanı iş 14 |
| 12 | [Varşova, en yüksek doğrulukla](#12-varşova-en-yüksek-doğrulukla) | **Bitti** (PR #608, denetlendi, `social-engine-k0` içinde) |
| 13 | [Her şehrin gerçek evleri](#13-her-şehrin-gerçek-evleri) | **Bitti** (PR #608–#611, otuz iki ev tipi) |
| 14 | [Türkiye'nin kalan semtleri](#14-türkiyenin-kalan-semtleri) | **Bitti** (PR #609–#611, `social-engine-k0` içinde) |
| 15 | [Mokotów ve SGH çevresi, gerçeği gibi](#15-mokotów-ve-sgh-çevresi-gerçeği-gibi) | **Bitti** (PR #617, denetlendi, `social-engine-yemek` içinde) |
| 16 | [Her mekânın içi kendi işine benzesin](#16-her-mekânın-içi-kendi-işine-benzesin) | **Bitti** (PR #618, denetlendi, `social-engine-yemek` içinde) |
| 17 | [Berberin, eczanenin, terzinin ve sağlık ocağının odası](#17-berberin-eczanenin-terzinin-ve-sağlık-ocağının-odası) | **Bitti** (PR #621, denetlendi, `social-engine-oda` içinde) |

## 1. Durakların binası

Sahibi (28 Aralık 2026, 01:28): "oyunda ulaşım noktaları tam belli olmuyor duraklar istasyonlar falan. Haritada bulmakta zorlandır yürürken."

**Claude'un yaptığı, senin çizmeyeceğin:** her durağın direği, renkli tabelası ve yerdeki halkası (`render/durak.ts`), haritadaki işareti, ekran kenarındaki ok. Oyun bunları her semtte kendisi koyar. **Kendi resmine ayrıca "OTOBÜS", "METRO", "VAPUR" tabelası yazma;** durağın adı (`KIZILAY`, `BEBEK İSKELESİ`) yazılabilir.

**Senin işin:** tabelanın yanında ne olduğu ilk bakışta anlaşılan bir yapı.

- **Otobüs durağı:** camlı sundurma, bank, saat panosu; şehrin rengiyle (İstanbul turkuaz, Ankara kırmızı, İzmir mavi). Önünden geçilir, içine girilmez.
- **Metro girişi:** aşağı inen merdiven ya da yürüyen merdiven, korkuluk, ışıklı saçak; gerçek girişi nasılsa öyle (cam kutu, taş kemer, asansör kulesi).
- **İskele:** kendi binası, bekleme kapısı, bağlama babaları. **Bina halkanın güneyinde durur**, çatısı halkanın altında başlar; oyuncu arkasında kaybolmaz.
- **Otogar servisi:** beyaz servis otobüsü ve bavullar.

**Bugün yapısı olmayanlar, önce bunlar:** Kadıköy İskelesi, Konak durakları (sundurma yok), Bornova aktarma durağı (sundurma yok). **Sonra gözden geçir:** `merdiven` ve `sundurma` resmi semtten semte aynı kalanlar; en az metro girişleri kendi semtine benzesin (Taksim, Üsküdar, Karaköy, Kızılay, Konak, Üçyol). Daramcık'ın Kanal durağı ve Rüzgâr Turizm servisi için yalnız resmi yaz (`Resim`, yeni dosya `world/areas/daramcik.duraklar.ts`); yerine Claude koyar.

**Dosyalar:** `world/areas/**/<semt>.yapilar.ts`, aynı semtin `plan.decor` satırları, `world/areas/daramcik.duraklar.ts`.
**Kural:** kapının durduğu hücre ve iki yanındaki birer hücre boş kalır (direk oraya dikilir). Durağın önünden caddeye çıkan yol kapanmaz.
**Bakmak:** `node --experimental-strip-types --no-warnings scripts/social-engine/semt-bak.mjs <semt>`.

## 2. İstanbul'un kalan beş semti

**[Karar]** (27 Aralık 2026, 21:21): bu semtler limit yenilenene kadar ertelenmişti; yenilendi. "belki zaten daha çok semti daha ekleyebiliriz istanbula veya daha çok detay ile." Biçim [SEMT_REHBERI.md](SEMT_REHBERI.md), yerler ve mekânlar [YERLER.md](YERLER.md), çıta İstanbul'unkidir (28 bina, 42 komşu, 8 büyük yapı, 8 mekân, 4 iş, 6 hikâye).

**Sırayla, birer birer yaz; her biten semti ayrı gönder.** Limit yetmezse kalan semtler bozulmadan bekler.

| Sıra | Semt | Başlatma | Durağı (haritaya yakın olanı doğrula) | Dikkat |
|---|---|---|---|---|
| 1 | Gaziosmanpaşa | `istanbul gaziosmanpasa gaziosmanpasa gop "Gaziosmanpaşa"` | T4 `Karadeniz` ya da `Taşköprü` | Racon burada da olur: tayfanın adı Son Durak, reisi Akordeon Bahri, yeri üstteki kahve (`world/crime/racon.ts`, değiştirme). Suç bedelini öder, yöntem öğretilmez, fakirlik alay konusu olmaz |
| 2 | Beykoz | `istanbul beykoz beykoz byk "Beykoz"` | yok | `iskele` kapısı Kanlıca İskelesi'dir. Pavyon, kulüp, hal, sanayi, racon olmaz |
| 3 | Bakırköy | `istanbul bakirkoy bakirkoy bkr "Bakırköy"` | Marmaray `Bakırköy` ya da M3 `Özgürlük Meydanı` | **`iskele` kapısı koyma:** bugün çalıştığı doğrulanan bir hat yok. İskelenin binası resim olarak durabilir |
| 4 | Ataşehir | `istanbul atasehir atasehir ats "Ataşehir"` | M12 `Ataşehir` ya da `Finans Merkezi`, M8 `İçerenköy` | 2017'de finans merkezi şantiyedir: vinç, tel örgü, boş kat |
| 5 | Emirgan | `istanbul sariyer emirgan emg "Emirgan"` | yok | Sarıyer'in kalanı **[Öneri]**. Koru ve köşkleri, çınaraltı çay bahçesi, Emirgan İskelesi (`iskele`), Baltalimanı, İstinye koyu. Kampüs bugünkü Sarıyer haritasındadır, tekrar çizme |

Her satırın başına `node scripts/social-engine/semt-yeni.mjs` yaz.

- **Hazır olan:** ilçe satırları, yollar, vapur hatları, hangi mekân olur ve olmaz. Tabela, haritadaki işaret, bina rengi ve **Rota** kendiliğinden gelir.
- **Her semtin yalnız kendine ait bir havası olsun:** saatine göre değişen kalabalık, kendi sesi ve kokusu, başka yerde duyulmayan altı hikâye. Kurulu semtlerin kopyası kabul edilmez.
- **Özel mülkünü Claude ekler.** Sen her semtte bir kişinin satın almak isteyeceği, o semte benzeyen bir yapı bırak ve PR'da adını yaz.
- **Dosyalar:** `world/areas/istanbul/<ilçe>/**`, `world/areas/index.ts` içinde kendi satırların.
- **Yapılmaz [Karar]:** Maltepe, Kartal, Pendik, Beylikdüzü, Zeytinburnu, Esenyurt.
- **Sahibi isterse sonra [Öneri]:** Sarıyer Merkez (çarşı, balıkçı barınağı, börek).

## 3. Metrobüs durakları

Metrobüsün penceresinden bakınca hangi durakta olduğun arkadaki yapıdan anlaşılmalı. Örnek çizilmiş durak: Edirnekapı.

- **Dosya:** `render/yol/duraklar.ts`, yalnız `ARKA` satırları. Ölçü 176 yüksek; alttaki 66 pikseli otobüs ve durak çatısı örter, tanınacak şey üstteki 110'da, ortanın sağında ya da solunda durur. `gece`: karanlıkta yanan, `isik`: vuran ışık.
- **Sıra:** Söğütlüçeşme, Mecidiyeköy, Ayvansaray–Eyüpsultan; sonra Zincirlikuyu, Altunizade, Çağlayan, Okmeydanı, Halıcıoğlu, Uzunçayır, Acıbadem, Fikirtepe; sonra İncirli, Topkapı, Cevizlibağ. Kalan duraklarda ofis sırası kalır.
- **Sokaktaki merdivenler** (`world/areas/istanbul/metrobus.yapilar.ts`) birbirine benziyor: Söğütlüçeşme, Edirnekapı, Ayvansaray ve Mecidiyeköy kendi hâlini alsın. Ölçü ve kapının yeri aynı kalır.
- **Bakmak:** `node scripts/social-engine/yol-bak.mjs Söğütlüçeşme` → `/tmp/yol/metrobus.png`.

## 4. Havalimanı sahneleri

Uçuş çalışıyor: bilet, yol, salon, güvenlik, pasaport, kapı, uçuş, bavul bandı. Sahneleri Claude örnek olarak çizdi (`render/yol/ucak.ts`); sen zenginleştireceksin.

- **Her alan kendine benzesin** (`q.uc.a` ve `q.uc.b` alanın kodudur): **IST** yüksek kemerli beyaz tavan, tavandan süzülen gün ışığı, lale biçimli kule; **SAW** geniş cam cephe, çelik kirişler; **ESB** alçak ve sakin salon, bozkır ufku; **ADB** cam ve çelik, palmiye, körfez ışığı; **WAW** gri kalkan cephe, ahşap sıcaklığı, dışarıda huş ağaçları ve kışın kar.
- **Pasaport kulübesi:** memurun yüzü saate ve ülkeye göre değişsin (en az üç Türk, üç Polonyalı memur; hepsi uydurma), masada damga, mühür yastığı, bardak, evrak. Damganın inişi ağır ve tok olsun.
- **Güvenlik:** tarayıcının ekranında bavulun içi (çorap, kitap, simit, şampuan). **Kapı:** pist, yer hizmeti araçları, körük. **Uçuş:** bulut üstü, gün batımı, gece şehir ışıkları, inişte o şehrin kuşbakışı.
- **Uçakların boyası:** Daramcık Airlines, Dalıyarak Jet, Sikkale Air, Domalan Air; adlar ve renkler `world/havalimani.ts` içindedir, değiştirme. Kuyruk amblemi uydurma olsun, var olan bir şirketi andırmasın.
- **Dosyalar:** `render/yol/ucak.ts`; büyürse yanına `render/yol/alanlar.ts`. Dışarı verilen `ucakta(c, q)` imzası ve `UcSahne` alanları değişmez.
- **Bakmak:** `node scripts/social-engine/ucak-bak.mjs salon pasaport` → `/tmp/yol/ucak.png` (adsız: hepsi).

## 5. Varşova'nın ilk iki semti

Śródmieście ve Mokotów. Biçim [SEMT_REHBERI.md](SEMT_REHBERI.md) ile aynıdır, çıta İstanbul'unkidir (28 bina, 8 büyük yapı, 8 mekân, 4 iş); komşusu ve hikâyesi hazırdır.

```
node scripts/social-engine/semt-yeni.mjs varsova srodmiescie srodmiescie srd "Śródmieście"
node scripts/social-engine/semt-yeni.mjs varsova mokotow mokotow mok "Mokotów"
```

**Hazır olan:** ilçe satırları ve aradaki yol (`world/turkiye.ts`), M1 ve M2 hatları (`world/ulasim.ts`), hangi mekân olur ve olmaz (`world/areas/mekan.ts: UYGUN`), Varşova havası, zloty, Lehçe harfler (Ą Ć Ę Ł Ń Ó Ś Ź Ż). Semt haritaya girince Chopin Havalimanı kendiliğinden açılır.

| Semt | Durağı (`istasyon`) | Tanınacak yerler (fotoğraftan doğrula) | Hayat |
|---|---|---|---|
| Śródmieście | `Centrum` | Kültür ve Bilim Sarayı ve meydanı, Merkez Garı, Marszałkowska ve Aleje Jerozolimskie, Nowy Świat, Chmielna, Plac Zbawiciela, Politechnika | Süt barı, avlu barları, gece kulübü, sahne, ofis, oturum dairesi, yabancıların ilk günü |
| Mokotów | `Pole Mokotowskie` | SGH'nin ana binası ve piramit camlı aulası, kütüphanesi, Pole Mokotowskie parkı, Puławska caddesi, Morskie Oko parkı, Królikarnia, Mordor denen ofis bölgesi | Öğrenci evi, kampüs çimi, bisiklet, süt barı, ofis servisi, kiralık oda |

- **Kapılar:** `durak` (otobüs ve tramvay) ve `metro`. `iskele`, `otogar`, `metrobus` konmaz. Tramvay hattı (`hat`) Śródmieście'de Marszałkowska'dan geçer.
- **Halk hazır, sen komşu yazma [Karar]** (28 Aralık 2026, 11:54): "Varşova’ya sen normal sayıda karakter npc yerleştir. Ben listeyi sonra atacağım eklersin ona göre." Her iki semtin otuz altı komşusu, sözleri, dedikodusu, yol sözleri, kedileri ve üçer hikâyesi yanındaki `<kimlik>.halk.ts` ve `<kimlik>.hikayeler.ts` dosyalarında. `semt-yeni.mjs` onları semtin dosyasına kendisi bağlar; bu iki dosyaya dokunma.
- **Haritada şu binalar olacak:** `<kimlik>.halk.ts` başındaki `binalar`. Kimlik ön ekle yazılır (`srd.sutbari`), adı aynen kullanılır, kapısı (`res` ya da girilen yerde `door`) olur. Eksik kalan olursa oyun adıyla söyler. Üstüne istediğin binayı ekle.
- **Tezgâh yerleri** (`spots`): Śródmieście'de `w.corba`, `w.cicek`, `w.halka`, `w.busk`; Mokotów'da `w.sebze`, `w.bufe`.
- **Sahibinin kendi karakterleri sonra gelecek:** üç dairenin kapısını boş bırak, Claude yerleştirir.
- Polonyalılar Türkçe konuşur, araya kısa Lehçe söz girer, anlamı cümleden belli olur. Şaka herkese eşittir; millet aşağılanmaz. Bu, mekân ve iş sözlerinde de böyledir.
- **Yıl 2017:** fiyat, dükkân, iş 2017'dir; ulaşım 2027'dir. Pazar günleri dükkân kapanması Mart 2018'de başlar, sözlerde "geçen yıl" gibi zaman verme.
- **Olmaz:** pavyon, meyhane, hamam, amhane, dolmuş, simitçi, vapur, nargile, düğün salonu. Süt barı `lezzet`, votka barı `bar` türüdür.
- **SGH ve oturum dairesi:** Mokotów'da `mok.sgh`, Śródmieście'de `srd.daire`. Binasını çiz, kapısını (`res`) ver, önünde üç hücre boş kalsın; tezgâhı kendiliğinden açılır, kuralı yazıldı.
- **Kiralık evler** (`homes`): Mokotów'da ilki `mok.yurt` (öğrencinin ilk odası), kalan dördü `mok.tugla`; Śródmieście'de kendi seçtiğin iki ev. Hepsinin içine `daire(…)` konur.
- **Dosyalar:** `world/areas/varsova/**`, `world/areas/index.ts` içinde kendi satırların.

## 6. Varşova'nın kalanı

İlk iki semt denetlendi ve kabul edildi; çıta onlardır. Dalın adı `social-engine-astra-varsova2`, tabanı güncel `social-engine-k0`. Sırayla yaz, her semti ayrı commit yap; hepsi tek taslak PR'da olabilir.

| Sıra | Semt | `semt-yeni.mjs` | Durağı | Tanınacak yerler (fotoğraftan doğrula) | Hayat |
|---|---|---|---|---|---|
| 1 | Stare Miasto | `varsova srodmiescie staremiasto stm "Stare Miasto"` | `Ratusz Arsenał` | Zamek Królewski ve Kolumna Zygmunta, Rynek ve Syrenka, Barbakan, katedral, Kamienne Schodki, Vistül bulvarı, W-Z tüneli | Turist fiyatı, meydanda ressam ve akordeon, fayton, akşam bulvarda oturmak, aralıkta Noel pazarı |
| 2 | Praga-Północ | `varsova pragapolnoc praga prg "Praga-Północ"` | `Dworzec Wileński` | Ząbkowska, Bazar Różyckiego, Cerkiew św. Marii Magdaleny, Katedra św. Floriana, Koneser'in tuğla duvarı (2017'de şantiye), Targowa, avlulardaki küçük şapeller | Varşova'nın raconu: avlu, bodrum atölyesi, pazar, mahalle barı, duvar resimleri |
| 3 | Wola | `varsova wola wola wol "Wola"` | `Rondo Daszyńskiego` | Cam kuleler, Muzeum Powstania Warszawskiego'nun kulesi, eski fabrika salonları, Hala Mirowska, Towarowa'nın tramvayı | Ofis öğleni, vinçler, akşam boşalan sokaklar, eski işçi blokları |
| 4 | Żoliborz | `varsova zoliborz zoliborz zol "Żoliborz"` | `Plac Wilsona` | Plac Wilsona ve metro girişi, Cytadela'nın kapısı, Żoliborz Oficerski villaları, Park Żeromskiego, Kępa Potocka | Mahalle sineması, bahçe, köpek gezdiren yazarlar, pazar kahvaltısı |
| 5 | Wilanów | `varsova wilanow wilanow wil "Wilanów"` | yok, yalnız `durak` | Pałac w Wilanowie ve bahçesi, Potocki türbesi, Świątynia Opatrzności Bożej, Miasteczko Wilanów'un blokları, göl | Saray bahçesi, çocuk arabası trafiği, bisiklet, kışın bahçede ışıklar |

- **Biçim ve ölçü** ilk iki semtin aynısı: en az 28 bina, 8 büyük yapı, 8 mekân, 4 iş, 3 kiralık olmayan boş ev (sahibinin kendi karakterleri için; PR'da adlarını yaz), `durak` ve varsa `metro` kapısı, 2 sokak tezgâhı.
- **Halkı bu beşinde sen yaz:** semt başına otuz altı ile kırk iki arası yetişkin, sözleri, dedikodusu, sohbeti, altı hikâyesi ([SEMT_REHBERI.md](SEMT_REHBERI.md)). İlk iki semt için yazıp geri çektiğin geçici kadro (`f35d950e` commit'indeki seksen dört kişi ve on iki hikâye) duruyor; adı, işi ve evi yeni semte uyanları buraya taşı, yazık olmasın. Śródmieście ve Mokotów'daki yetmiş iki komşunun adını ve hitabını yineleme.
- **Karışım gerçekçi olsun:** çoğu Polonyalı; Ukraynalı, Vietnamlı, Belaruslu komşular; semtte iki üç Türk.
- **Özel mülk:** her semte bir bina ayır, adı `<ön ek>mulk` olsun, resmini ve "satılık" levhasını çiz, önünü boş bırak, bakacak komşuyu PR'da öner. Verisini Claude yazar. Şimdiye kadarkilerden farklı olsun (fotoğrafçı, bisiklet atölyesi, kayıkhane, fidanlık, maket, konfeksiyon var).
- **Mekân türleri** `world/areas/mekan.ts: UYGUN` içindedir; Stare Miasto'nun kendi satırı eklendi (fayton orada olur).
- **Saygı:** Ayaklanma, savaş ve katedral sahnesinde şaka yapılmaz; şaka insanların bugününde olur. Müzeye girilir, içeride sessizlik anlatılır.
- **Yıl 2017:** Koneser ve Norblin henüz açılmadı, şantiyedir. Ulaşım 2026–2027'dir; Wilanów tramvayı bu yüzden vardır (güzergâhını doğrula, semt içi `hat` olarak çizilebilir).
- **Kapanmayan yer:** bir odanın saati tek aralıktır. Gece yarısını geçen barda oda gece yarısı kapanır, menüsü sokakta sürer; Son Tramvay'da yaptığın gibi bırak.
- **Dosyalar:** `world/areas/varsova/**`, `world/areas/index.ts` içinde kendi satırların.

## 7. Varşova'nın araçları ve ufku

Varşova'da araca binince pencereden İzmir'in saat kulesi, sokakta mavi beyaz tramvay görünüyor. Şehrin kendi yüzü yok.

- **Ufuk** (`render/yol/kit.ts: uzak`): Kültür ve Bilim Sarayı, cam kuleler, Świętokrzyski köprüsünün tek ayağı, kilise kuleleri. İstanbul, Ankara ve İzmir'in dalları değişmez; Varşova'nınki eklenir.
- **Renk:** otobüs ve tramvay sarı ile kırmızı (`render/otobus.ts: RENK`, `render/yol/disari.ts`), sokakta geçen tramvay da aynı. M1 ile M2'nin vagonu ve duvar rengi, istasyon tabelası gerçektekine yakın; işaret ve logo kopyalanmaz.
- **Taksi ve plaka** (`render/yol/iceri.ts`): beyaz araba, plakası `WA` ile başlar.
- **Mevsim:** Varşova'da kar daha sık; karlı tramvay, buğulu cam, ağaçların kışı.
- **Kural:** yalnız resim. Hız, süre, sahne alanları ve imzalar değişmez; öteki üç şehrin resmi birebir aynı kalır.
- **Bakmak:** Varşova'da otobüse, tramvaya, metroya bin; gündüz, gece, karda; dik ve yatık telefon.
- **Dosyalar:** `render/yol/**`, `render/otobus.ts`; sokaktaki tramvay `render/things.ts: tram` (yeni bir isteğe bağlı değişkenle) ve onu çağıran satır (`render/outdoors.ts`).

## 8. Varşova'nın kartları

Dal: `social-engine-astra-varsova-kart` (kökü `origin/social-engine-k0`). Varşova'da oturanın telefonunda hâlâ İstanbul'un kubbesi ve vapuru, Polonya'daki ailesinin evinin arkasında Anadolu duruyor; Yabancılar Dairesi, nikâh ve dil dersi sayfalarında hiç resim yok. Bu kartları çiz.

**Yalnız yeni dosyalar:** `src/games/social-engine/render/varsova/` klasörü. Var olan hiçbir dosyaya dokunma; kartları sayfalara Claude bağlar. Her dosya yalnız `render/pix.ts` ve `render/font.ts`'yi okur, `sim/` ve `ui/` okumaz; bir `Pix` alır, üstüne çizer, geri bir şey vermez, zar atmaz (aynı girdi aynı resim).

| Dosya | Fonksiyon | Boy | Ne |
|---|---|---|---|
| `duvar.ts` | `varsovaDuvar(g, vakit, kar)` | 60 × 104 | Telefonun arka planı: üstte gökyüzü, ortada Stare Miasto'nun damları, kale kulesi ve köprünün tek ayağı, altta Wisła ve üstünden geçen bir tramvay. Eşi `ui/phone.ts: wall`. Üstüne simgeler gelir: orta ve alt sakin kalsın |
| `memleket.ts` | `memleket(g, yer, vakit)` | 176 × 70 | Ailenin evinin arkası, y = 60'taki toprağa kadar (`ui/scene.ts: land` gibi; evi ve insanları oyun koyar). `yer`: `lodz` (dokuma fabrikasının bacası), `krakow` (Wawel, Mariacki'nin iki kulesi), `gdansk` (Żuraw vinci, tersane), `lublin` (kale), `bialystok` (orman, bir bizon), `zakopane` (Giewont, ahşap ev), `poznan` (belediye kulesi), `londra` (teras evler, yağmur) |
| `daire.ts` | `dairePic(g, hal, kare)` | 176 × 70 | Yabancılar Dairesi. `hal`: `liste` (sabah beş, kapı kapalı, araba kaputunda bir kâğıt), `salon` (numara ekranı, fotoğraf kabini, plastik sandalyeler), `gise` (cam, kaşe, bir saksı), `pasaport` (yan kapı) |
| `nikah.ts` | `nikahPic(g, hal, kare)` | 176 × 70 | Üst kattaki nikâh dairesi. `hal`: `beyan` (masa, iki imza), `salon` (sıra sandalyeler, çiçek, duvarda kurgu bir arma), `kapi` (tepside ekmek ve tuz, konfeti) |
| `ders.ts` | `dersPic(g, dil)` | 176 × 70 | Dil dersi: masa, defter, kelime kartları. `dil`: `pl` (pierogi, tramvay, şemsiye) ya da `tr` (çay, simit, vapur); harf yazma, resimle anlat |

`vakit`: `gun`, `aksam`, `gece`. `kare`: 0–3, dört kareli yavaş film (en çok birkaç piksel oynar). İnsan çizme: masanın, gişenin, kapının önünde x = 40–140 arası, y = 66 ayak çizgisi boş kalsın, kişileri oyun koyar.

- **Bakmak:** kendi geçici sayfanda (göndermeden) hepsini yan yana, iki kat büyüterek; gündüz, akşam, gece, kar. Yer resimlerini gerçek fotoğrafla karşılaştır, kaynakları PR'a yaz.
- **Bitti demek için:** `tsc` ve `eslint` temiz, dosyalar 40 KB'yi geçmiyor, klasörün dışında değişiklik yok, PR'da bütün kartların tek resmi.

## 9. Varşova'da bir ay: bağımsız denetim

Kod yazmadığın, oyunu oynadığın bir iş. Amaç, yazanın görmediğini bulmak. Dal gerekmez; yalnız rapor. **Önce `git fetch`:** `social-engine-k0` içinde #585'in semtleri, "G5" ([PAKETLER.md](PAKETLER.md#g5-polonyalı-doğmak)) ve "G6" ([PAKETLER.md](PAKETLER.md#g6-varşovanın-tamamı)) olmalı.

1. Önizlemeyi kur (`SE_OUT_DIR=/tmp/onizleme`), Chromium'da 390 × 632'de aç. Yeni hayat, "Nerede başlıyorsun?": **Varşova**. İlk sabahı baştan sona oyna: kapı, kavanoz, tabak.
2. Bir ay yaşa: iş bul, kira öde, aile arayınca cevap ver, pasaport iste, taksiye, tramvaya, M1 ve M2'ye bin, dil dersi al. "Zaman" sayfasıyla gün atlayabilirsin.
3. Yedi semtin hepsine git. Her birinde: bir komşuyla konuş, bir mekâna gir, özel mülkün kapısını oku, haritayı ve Rota'yı aç; gece ve karda bir kez bak.
4. E-vizeyle İstanbul'a uç, Daramcık'a git, bir hafta kal, dön.
5. 320 × 568'de ve yatık telefonda ana sayfaları bir kez daha aç: taşan, kesilen, üst üste binen yazı var mı.

**Ara:** Varşova'da görünen Daramcık sözü ya da ₺ işareti, yarım cümle, yanlış ek, kapıya ulaşamamak, duvarda ya da ağaçta kalmak, kaybolan komşu, boş sayfa, yanlış yön tarifi, gerçeğe uymayan yer adı.

**Rapor:** GitHub'da tek bir konu (issue) aç, başlığı "SOCIAL ENGINE: Varşova denetimi". Her bulgu tek satır: nerede, ne yaptın, ne oldu, ne olmalıydı; ekran görüntüsü yolu. Önem sırasıyla: oynanmıyor, yanlış, çirkin. Bulamadığın başlığa "baktım, temiz" yaz. Düzeltme yapma; harita çizimindeki hataları da yaz, Claude hepsini birlikte düzeltir. Aynı şeyi iki kere deneme, bir buçuk saati geçme.

## 10. Türkiye'de üç hafta: ikinci denetim

Dokuzuncu işin aynısı, bu kez Türkiye'nin semtlerinde. Kod yok, dal yok, yalnız rapor. O denetim on yedi gerçek hata buldu; bu semtlerde henüz kimse yaşamadı.

**Önce:** `git fetch origin social-engine-k0:refs/remotes/origin/social-engine-k0`, önizleme `SE_OUT_DIR=/tmp/onizleme`, Chromium, 390 × 632.

1. **Üç ayrı hayat, her biri bir hafta.** Daramcık'ta başla, Rota'dan git, o semtte ev tut ve orada yaşa: **Beşiktaş** (İstanbul), **Çankaya** (Ankara), **Karşıyaka** (İzmir). Her birinde: günlük düzeni aç ve bir pazar gününü geçir, bir işe gir, kirayı öde, bakkaldan alışveriş yap, bir mekâna gir, özel mülkün kapısını oku, taksi çağır.
2. **Yalnız uğra:** İstanbul'dan Balat, Emirgan, Adalar, Gaziosmanpaşa, Mecidiyeköy; Ankara'dan Ulus, Gölbaşı; İzmir'den Konak, Balçova. Her birinde: inince nerede doğduğuna bak, bir komşuyla konuş, bir mekâna gir, haritayı ve Rota'yı aç.
3. **Yolda:** bir kez metrobüs, bir kez vapur, bir kez dolmuş, bir kez otogardan şehir değiştirmek.
4. 320 × 568'de ve yatık telefonda: harita, telefon, mekân sayfası.
5. Hazırsa **açık hava** (Defter › Yardım › Açık hava): bir spor, bir zirve, bir gece kamp.

**Ara:** boş tezgâh, kapalı sanılan açık yer, üst üste binen levha, araç ve insan, başka semti anlatan söz, yanlış yön, yanlış ek, yarım cümle, kesilen yazı, kapıya ulaşamamak, gerçeğe uymayan yer adı.

**Rapor:** tek bir GitHub konusu, başlığı "SOCIAL ENGINE: Türkiye denetimi". Biçimi #589 ile aynı: her bulgu tek satır, önem sırasıyla oynanmıyor, yanlış, çirkin; temiz çıkanı da yaz. Görüntü yükleyemiyorsan yazı yeter. Düzeltme yapma. İki saati geçme; vakit yetmezse sırayla Beşiktaş, Çankaya, Karşıyaka, sonra ötekiler.

## Biten işler

| Ne | Ne zaman |
|---|---|
| Çankaya; Ankara'nın yedisi; İzmir'in sekizi | 26–27 Aralık 2026, canlıda |
| Araçların resmi (#572 içeriği) | 27 Aralık 2026, canlıda |
| İstanbul'un on yedisi | 27–28 Aralık 2026, canlıda |
| Durakların binası, bütün şehirler (#580) | 28 Aralık 2026, `social-engine-k0` içinde. Claude iskele binalarını halkanın güneyine aldı, Daramcık'ın iki çizimini yerleştirdi, Keçiören'in bankını ve Kuğulu Park levhasını kaydırdı |
| Gaziosmanpaşa, Beykoz, Bakırköy, Ataşehir, Emirgan (#581) | 28 Aralık 2026, `social-engine-k0` içinde. Claude özel mülklerini yazdı, iki kapının önündeki saksıyı ve Emirgan iskelesini kaydırdı |
| Metrobüsün on dört durağı ve dört giriş (#582) | 28 Aralık 2026, `social-engine-k0` içinde. Astra'nın iki uyarısı üzerine Claude yan tutulan telefonda manzarayı açtı, Mecidiyeköy'ün çift levhasını kaldırdı |
| Beş havalimanı, pasaport kulübeleri, uçaktan görünen şehirler (#583) | 28 Aralık 2026, `social-engine-k0` içinde, olduğu gibi alındı |
| Śródmieście ve Mokotów (#584) | 28 Aralık 2026, `social-engine-k0` içinde. Claude özel mülklerini ve Pani Wiesia’nın yerini yazar |
| Stare Miasto, Praga-Północ, Wola, Żoliborz, Wilanów (#585) | 28 Aralık 2026, `social-engine-k0` içinde. Özel mülkleri yazıldı. Haritada düzelen: üç lokantanın masası yan duvara giriyordu (praga, wola, zoliborz; bina genişledi), park eden yedi araç lambaya ya da kapıya değiyordu, Plac Wilsona'nın tabelası durak direğinin arkasındaydı. Özel mülk eksikken denetim bunları göstermiyordu |
| Varşova'nın kartları (#587) | 28 Aralık 2026, `social-engine-k0` içinde, olduğu gibi alındı. Claude telefona, Aile'ye, Yabancılar Dairesi'ne, nikâha ve dil dersine bağladı, içine insanları koydu |
| Varşova'nın ufku, sarı kırmızı otobüs ve tramvay, M1 ve M2, beyaz taksi, kar (#586) | 28 Aralık 2026, `social-engine-k0` içinde, olduğu gibi alındı. Bulduğu tramvay hatası düzeldi (Türkiye'deki semtlerde de vardı); taksinin plakası ve sürücüleri artık şehrin kendisinin |

## 11. Her semtin kendi planı

Sahibi (29 Aralık 2026): "haritalar daha tutarlı olmalı. astra olabildiğince daha tutarlı görüntüler oluşturmalı. haritalandırma her şehre uygun olmalı. … sadece bu harita değil komple tüm haritalar için geçerli."

**Claude'un yaptığı:** harita artık sokağın kendisidir; ayrıca harita resmi çizme. İki caddenin arkasındaki şehir her ilde kendi evleriyle durur (`render/doku.ts`).

**Sorun:** bütün semtler aynı kalıpta: iki yatay cadde, arasında eşit enli evler. Haritadan hangi şehir olduğu yalnız anıtlardan anlaşılıyor.

**Senin işin:** semtin **plan biçimini** gerçeğine benzetmek. Önce gerçek haritasına bak, sonra şunları değiştir:

| Şehir | Planı |
|---|---|
| Varşova | Geniş, düz bulvarlar; uzun bitişik bloklar, içlerinde avlu; büyük boş meydan. Stare Miasto bunun tersi: ortada kare pazar meydanı, çevresinde dar evler, sur ve eğri ara sokak. Wilanów: sarayın ekseni ve bahçe |
| İstanbul | Eğri ve dar ara sokaklar, farklı enlerde sıkışık evler, küçük meydancıklar, kıyıya inen aralıklar. Boğaz semtinde yalı sırası, adada bahçe içinde köşk |
| Ankara | Kuzeyden güneye geniş bulvar ve onu kesen caddeler, kavşakta meydan; bahçeli apartman sırası. Ulus'ta kaleye çıkan eski dokular |
| İzmir | Kıyı boyu ferah kordon, ona dik inen kısa sokaklar, palmiyeli ada bloklar; Kemeraltı'nda kıvrılan çarşı |

**Nasıl:** `plan.ground`, `plan.buildings`, `plan.names`, `look.houses`, `look.decor`. Araç şu: bina **enleri ve derinlikleri** eşit olmasın; en az iki dikey sokak ya da aralık iki caddeyi bağlasın; ortadaki sıra tek dizi ev olmasın (avlu, pasaj, bahçe, meydan). Ev renkleri `render/doku.ts` içindeki şehrin renklerine yakın dursun, dükkân cepheleri canlı kalabilir. Aynı ilin semtleri akraba görünür, aynı görünmez.

**Değişmeyen:** 120 × 36 ızgara; iki ana caddenin satırları (9–13 ve 20–24), çünkü tramvay, trafik ve kapılar onlara göre yürür; **bina, komşu, kapı, tezgâh ve mekân kimlikleri** (eski kayıtlar onlarla açılır); gerçek yapının aslı. Bina taşınınca kapısı, tezgâhı, evdeki yerleri ve mekânı da onunla taşınır.

**Sıra:** önce Varşova ([iş 12](#12-varşova-en-yüksek-doğrulukla)), sonra Beyoğlu, Çankaya, Konak. Taslak PR aç ve dur; sahibi beğenince kalanlar aynı ölçüyle yapılır. Daramcık'a dokunma.

**Bakmak:** `semt-bak.mjs <semt>`; `7-harita-telefon` resmini gerçek haritayla yan yana koy. `semt-bak` üç satırda "tamam" demeli.
**Dosyalar:** yalnız o semtlerin klasörü. **Eksik altyapı** (örneğin dikey araç yolu) PR'a yazılır, Claude yapar.

## 12. Varşova, en yüksek doğrulukla

Sahibi (29 Aralık 2026): "varşova en değerlimiz o yüzden ona çok özensin. maximum doğrulukta."

Sahibi Varşova'yı yakından tanır. Uydurma, yaklaşık ya da "Avrupa şehri" gibi duran hiçbir şey kalmaz. İş 11'in plan kuralları burada da geçer; bunlar üstüne eklenir.

**Çalışma biçimi:** her semt için önce gerçek haritaya bak (OpenStreetMap, mapa.um.warszawa.pl), sonra yapı yapı fotoğrafa. **Bir şeyden emin değilsen iki ayrı kaynakla doğrula; doğrulayamıyorsan çizme, PR'a yaz.** Aşağıdaki bilgiler de denetlenir: yanlış bulursan kaynağıyla düzelt.

**Şimdiden bilinen hatalar, önce bunlar:**

- Sokak levhalarında Türkçe ek var ("MARSZAŁKOWSKA CADDESİ", "CHMIELNA SOKAĞI", "DOMANIEWSKA CADDESİ", "SŁUŻEWIEC OFİSLERİ", "GÜNEY GİRİŞİ"). Varşova'da levha Lehçedir: `ULICA`, `ALEJA`, `PLAC`, `RONDO` ya da yalnız ad. Dükkân ve yapı tabelaları da Lehçedir (APTEKA, PIEKARNIA, KSIĘGARNIA, BAR MLECZNY). Oyuncuya söylenen söz ve düğme Türkçe kalır.
- Levha rengi: şehrin bilgi sisteminde (MSI) zemin **mavi**, yazı beyazdır; semt adı **kırmızı** şerittedir; tarihî ve turistik bölgede zemin **kahverengidir** (se.pl, MSI'nin 30. yılı). Yeşil sokak levhası kalkar; Stare Miasto kahverengi olur.
- Hala Mirowska, Wola'nın içinde duruyor; adresi plac Mirowski 1 ve kaynaklar Śródmieście'yi gösteriyor. İlçe sınırını denetle; Wola'da kalacaksa doğu kenarında ve sınırda olduğu belli olsun.

**Yön ve sıra doğruluğu:** haritanın dosyadaki `Yön` satırı bir vaattir: soldan sağa ve yukarıdan aşağı her yapı gerçek sırasında, doğru yakada, komşusunun yanında durur. Sığmayan atlanır, yeri değiştirilmez.

| Semt | Doğru olacak olan |
|---|---|
| Śródmieście | Marszałkowska kuzey-güney, Aleje Jerozolimskie doğu-batı; kesiştikleri yer rondo Dmowskiego ve metro Centrum. Pałac Kultury i Nauki ile plac Defilad kavşağın kuzeybatısında, Centralna sarayın güneybatısında. Plac Konstytucji ve plac Zbawiciela güneyde, Marszałkowska üstünde. Chmielna yaya sokağı; Nowy Świat doğuda, rondo de Gaulle'a palmiyeyle; Muzeum Narodowe onun doğusunda. MDM'nin kalın kemerli taş blokları, savaş öncesi kamienica'lar ve düz bloklar birbirinden ayrılır |
| Stare Miasto | Güneyde plac Zamkowy: Zygmunt sütunu, doğuda kraliyet sarayı. Świętojańska ve katedralden kare Rynek'e (ortada Syrenka), Nowomiejska'dan Barbakan'a, çevrede tuğla sur. Evler dar, dört-beş katlı, renkli ve bitişik; meydanın dört yüzü de kapalı |
| Praga-Północ | Vistül'ün doğu yakası. Yıkılmamış tuğla kamienica'lar, derin avlular ve avlu şapelleri; Ząbkowska'nın eğrisi, Koneser, Bazar Różyckiego, iki kuleli św. Florian, soğan kubbeli Ortodoks kilisesi, Dworzec Wileński |
| Wola | Rondo Daszyńskiego çevresinde cam kuleler, dibinde kalan tuğla fabrikalar ve işçi evleri: eskiyle yeninin yan yana oluşu semtin kendisidir. Isı ve gaz binaları, Norblin, Muzeum Powstania'nın kulesi |
| Żoliborz | Plac Wilsona'dan ışınsal çıkan yollar, Żoliborz Oficerski'nin bahçeli küçük evleri, iki savaş arası modern bloklar, Cytadela, park Żeromskiego |
| Mokotów | Rakowiecka ve SGH (sahibinin okulu: binalarına ayrıca özen göster), aleja Niepodległości'nin geniş ekseni, Puławska, iki savaş arası villalar ve büyük bloklar, Królikarnia, Morskie Oko |
| Wilanów | Sarayın doğu-batı ekseni, giriş avlusu ve arkadaki bahçe, göl; św. Anna; Potocki anıt mezarı; karşısında alçak yeni Miasteczko Wilanów ve Świątynia Opatrzności Bożej |

**Sokağın kendisi:** kaldırım, lamba, ağaç (ıhlamur, çınar; palmiye yalnız rondo de Gaulle'a), sarı-kırmızı tramvay ve otobüs, durak direği, Veturilo tarzı ama markasız bisiklet, kamienica kapısı (`brama`) ve avlusu, süt barı, kiosk. Duvar renkleri `render/doku.ts` içindeki `varsova` satırına yakın.
**Yıl:** oyun 2017'de başlar; toplu taşıma 2026–2027 hâlidir [Karar]. Yapı 2017'den sonra açıldıysa bunu PR'a yaz.
**Hassasiyet:** ayaklanma, getto ve anıt yerleri ağırbaşlı çizilir; şaka, dükkân ve gece mekânı yanına konmaz.
**Lehçe:** her ad işaretleriyle yazılır (ł, ó, ś, ż, ź, ć, ń, ą, ę). Harf çizilmiyorsa "eksik altyapı" diye yaz.

**Teslim:** semt başına ayrı kayıt. Sıra: Śródmieście, Stare Miasto, Mokotów, Praga, Wola, Żoliborz, Wilanów. PR'da her semt için bir tablo: yapı, gerçekte nerede, oyunda nerede, kaynak bağlantısı; yanında gerçek harita bağlantısı ve oyunun haritası. Limit biterse biten semtleri gönder, kalanı yaz.
**Dosyalar:** yalnız `world/areas/varsova/**`. Kimlikler değişmez.

## 13. Her şehrin gerçek evleri

Sahibi (29 Aralık 2026): "astra hızlı çalıştığı için kapsamını genişletebilirsin. daha gerçekçi çalışabilir."

**Sorun:** anıtlar gerçek, sıradan evler her şehirde aynı kutu: aynı pencere, aynı çatı, yalnız renk değişiyor. Şehri asıl sıradan evler anlatır.

**Senin işin:** her şehre **kendi ev tiplerini** çizmek, sonra anıt olmayan ve içine girilmeyen evlerde kullanmak (`look.houses[id].anit`). Şehir başına en az sekiz tip, her tipin iki-üç renk ve en değişkeni; aynı tip yan yana iki kez durmaz.

| Şehir | Tipler |
|---|---|
| Varşova | Savaş öncesi bezemeli kamienica, sıvası dökülmüş tuğla kamienica (Praga), MDM'nin kemerli taş bloğu, iki savaş arası beyaz modern ev, altmışların uzun bloğu, büyük pano blok (`blok z wielkiej płyty`), Stare Miasto'nun dar renkli evi, yeni cam-tuğla konut |
| İstanbul | Cumbalı ahşap ev, Levanten apartmanı, Rum taş evi, yalı, altmışların bitişik apartmanı, seksenlerin beş katlısı, gecekondudan dönme ev, yeni site bloğu |
| Ankara | Erken cumhuriyet taş apartmanı, bahçeli üç katlı, yetmişlerin geniş balkonlu apartmanı, memur kooperatif bloğu, kale içi hımış ev, çok katlı yeni blok |
| İzmir | Sakız evi, Levanten köşkü, kordonun balkonlu apartmanı, Kemeraltı hanı, yamaç evi, güneş kırıcılı modern blok |

- **Yeri:** `world/areas/<il>/evler.yapilar.ts` (her ilde bir dosya, semtler oradan alır). Biçim ve ölçü `Resim`; kapı aynı hücrede kalır, geceleri yanacak pencereler doldurulur, dükkânı olan evin vitrini ve tabelası okunur.
- **Arkadaki şehir:** `render/doku.ts` bu iş için sana açıktır: duvar, çatı, en, ara ve sokak sayılarını gerçeğe göre ayarla. Alan ekleme, işlev değiştirme yok. Ev tiplerini oraya Claude bağlar.
- **Yük:** bir semtin paketi 130 KB'ı geçmesin. Ortak çizimi kopyalama, al.

## 14. Türkiye'nin kalan semtleri

Varşova bitince, iş 11'in plan kuralları ve iş 13'ün evleriyle, şehir şehir: önce İstanbul'un, sonra Ankara'nın, sonra İzmir'in kalan semtleri. Ölçü iş 12'nin ölçüsüdür: gerçek sıra, doğru yaka, kaynaklı tablo, önce ve sonra resmi. Daramcık hariç. Şehir başına ayrı PR.

## 15. Mokotów ve SGH çevresi, gerçeği gibi

Sahibi (31 Aralık 2026), "Mokotów ve SGH çevresi gerçeğine benziyor mu" satırı için: "hala eksikleri ve hataları var. astra düzeltsin." Burası **sahibinin okulu ve eski mahallesi**; her köşesini bilir.

**Başlangıç:** `origin/social-engine-yemek` (31 Aralık'ın işi orada; main'e girdiyse `origin/main`). Dalın: `social-engine-astra-mokotow`.

**Haritada bugün yanlış ya da eksik olan** (31 Aralık'ta bakıldı):

| Yer | Bugün | Gerçekte |
|---|---|---|
| Pole Mokotowskie | Bar ile market arasında bir gölet; arkasında sıra sıra ev | Şehrin en büyük parklarından. Caddenin iki yakasında sürer, iki parçayı al. Niepodległości üstündeki **yaya köprüsü** bağlar. Kuzey-batı bütünüyle yeşil olmalı: çayır, su, yol, ağaç, uzakta Biblioteka Narodowa. O tarafın arka sırasında ev durmaz |
| Market, bisikletçi, atölye, kort | Parkın içinde, yan yana | Parkın yerini alıyorlar. Rakowiecka'nın güney yakasına ya da Puławska ile Wiśniowa çevresine taşı; park açılsın |
| SGH, G binası (al. Niepodległości 162) | Kubbe alçak, düz bir tümsek; önünde piknik örtüsü ve büfe | Ana giriş **caddeye** bakar: geniş merdiven, yanında iki yanı korkuluklu uzun rampa, camlı kapılar, önünde otopark ve bisiklet tamir direği. Kubbe **basamaklı cam piramit**: 28 metre en, yerden 40 metre, 224 pencere. Binanın en belirgin parçası odur; gece içinden ışır |
| SGH, A binası (Rakowiecka 24) | **Yok** | 1926'nın deney pavyonu. Rakowiecka'nın üstünde durur; betonarme iskelet, büyük cam yüzeyler, saçak altında **seramik levhalar**. Sokaktan gelen önce bunu görür |
| SGH kütüphanesi (B, Rakowiecka 22B) | Rakowiecka'ya cepheli, G'ye bitişik | 1931. **Kuzeyde, Batorego tarafında**, bahçenin arkasında. A ile aynı kare plan, neredeyse bütünüyle cam. Önünde ağaçlı iç bahçe |
| SGH'nin S binası (Batorego 8) | Yok | Yeni bina: pembemsi beton çapraz kuşakların içinde cam küp, terasları ve çatısı yeşil. 2017'den sonra açıldı; çiz, yılını PR'a yaz |
| Rakowiecka'nın güneyi, SGH'nin karşısı | Süt barı, kafe, fırın, kamienica dizisi | Karşıda eski **Mokotów Cezaevi** (Rakowiecka 37) uzun duvarıyla durur, bugün müzedir. Ağırbaşlı: şaka, dükkân ve gece mekânı yanına konmaz. Süt barı ve kafeyi Wiśniowa ile Puławska arasına al |
| al. Niepodległości | İki ağaçlı dar bir meydan | Çok şeritli, orta refüjlü, ağaçlı geniş eksen; metro girişleri iki yakada. G ile Sabinki (al. Niepodległości 147) caddenin **karşılıklı** iki yakasında |
| Domaniewska ofisleri (“Mordor”) | Kilisenin bitişiğinde, Rakowiecka'da | Służewiec'te, birkaç kilometre güneyde. Haritanın en ucunda, açık bir boşlukla ayrılmış dursun; sığmıyorsa evin kimliğini koru, Rakowiecka'daki gerçek bir ofise çevir |
| Tramvay | Ray yok | Puławska'da ve Rakowiecka'da tramvay gider. Önce ztm.waw.pl'den güncel hattı doğrula; `hat` alanı yalnız gerçekten rayı olan caddeye konur (örnek: `wola.ts`) |
| Kino Iluzjon | Yok | Narbutta 50A'nın yuvarlak binası; Eski Mokotów'un en kolay tanınan yapılarından |
| Plac Unii Lubelskiej | Yok | Puławska'nın başı: iki küçük 1818 gümrük evi, yanında cam kule. Doğu ucunda, uzakta görünsün |
| Arkadaki sokaklar | Her yerde aynı iki katlı kiremit çatılı ev | Eski Mokotów: üç-beş katlı, düz çatılı, yuvarlak köşeli iki savaş arası apartmanı ve bahçeli villa. Kendi ev tiplerini kullan (`evler.yapilar.ts`) |

Bu tablodaki her satırı **önce kendin iki kaynakla doğrula**; yanlışım varsa kaynağıyla düzelt, körü körüne çizme. Kaynak başlangıcı: sgh.waw.pl/en/campus-history, sgh.waw.pl/en/architectural-accessibility-sgh, gazeta.sgh.waw.pl/en/node/2025, whitemad.pl (SGH ana binası), Leśniakowska'nın yazısı (czasopisma.pan.pl, 1/29/2011), SGH kampüs planı (gazeta.sgh.waw.pl, 2016 özel sayısı, s. 3), openstreetmap.org/#map=17/52.2089/21.0088.

**Doğru olanlar kalsın:** Sabinki'nin yeri, św. Andrzej Bobola kilisesi, Pole Mokotowskie metrosu, Pałac Szustra ve Gołębnik'in Morskie Oko parkında oluşu, Królikarnia.

**İçeri [Öneri]:** SGH'ye girilebilsin. G binasında **Aula Spadochronowa**: kare avlu, çevresinde katlı galeriler ve direkler, tepeden basamaklı camın ışığı, yerde öğrenci masaları. Kütüphanede sütunlu okuma salonu. Oda ekliyorsan binaya `venue`, `door` ve `odalar` satırı yaz; `sgh` hizmeti kapıda kalır.

**Dosyalar:** yalnız `world/areas/varsova/mokotow/**` ve `world/areas/varsova/{evler,ortak}.yapilar.ts` (oradaki var olan çizimi başka semt için değiştirme, ekle). **Kimlikler değişmez** (`mok.*`, `c.*`, `w.*`), kimsenin işi ve evi boşta kalmaz.

**Nasıl denetlenir**

1. `node --experimental-strip-types --no-warnings src/games/social-engine/tests/semt-kurallari.ts src/games/social-engine/world/areas/varsova/mokotow/mokotow.ts mokotow` "tamam" der; `node --experimental-strip-types --test src/games/social-engine/tests/{semtler,karin,mekan}.test.ts` geçer. `karin.test.ts`in tablo sınaması senden sonra kızarabilir: `… tests/mekan-denetim.ts --yaz` ile yenile, o belgeyi gönder.
2. Önizlemede 390 × 632, 320 × 568, yatık telefon ve masaüstü; gündüz, gece, kar. Haritayı da aç: adlar yapıların üstüne binmesin.
3. PR'da tablo: yapı, gerçek yeri, oyundaki yeri, kaynak; önce ve sonra harita resmi; **gerçek fotoğraf ile oyundaki hâli yan yana** (bağlantı ver, fotoğrafı depoya koyma): G, A, kütüphane, kubbe, Iluzjon, park köprüsü.
4. Son soru: "SGH'de dört yıl okuyan biri metrodan çıkınca nerede olduğunu anlar mı?" Cevap hayırsa bitmedi.

## 16. Her mekânın içi kendi işine benzesin

Sahibi (31 Aralık 2026): "Fırın, lokanta, bakkal, eczane, berber, kahve gibi her mekân kendi işini yapsın. Birbirinin kopyası olan ya da boş kalan oda kalmasın."

Kuralı ve düğmeleri Claude yazdı: 84 dükkânın her biri artık kendi mesleğini yapıyor (`world/street/meslek.ts`), nerede ne yapıldığı [YEMEK_VE_MEKANLAR.md](YEMEK_VE_MEKANLAR.md) tablosunda. **Resim buna yetişmedi:** hepsi aynı oda. Yeşil tezgâh, çizgili kilim, köşede saksı, bir sandık; fırında bile ocak yerine market rafı var, tenis kulübü elbise askısı.

**Başlangıç:** `origin/social-engine-yemek` ya da main'e girdiyse `origin/main`. Dalın: `social-engine-astra-ic-mekan`.

**Hangi odada ne duracak**

| Meslek (`DUKKAN`taki adı) | Tezgâh | Raf, ocak, makine | Masa ve gereç | İnsan |
|---|---|---|---|---|
| Fırın (`mok.firin`, Daramcık Has Fırın) | Camlı ekmek tezgâhı, tartı | Taş ağızlı odun fırını (içi kızıl), kürek, tel raflarda somun | Un çuvalı, hamur teknesi | Önlüklü, unlu |
| Lokanta, süt barı | Buharı tüten yemek küvetleri | Ocak üstünde tencere, davlumbaz | Örtülü masa; Varşova'da tepsi ve fiyat tahtası | Kepçeli aşçı |
| Bakkal, market | Kasa, sakız ve pil | Gıda rafı, süt dolabı, ekmek dolabı | Sebze kasası, boş damacana | Bakkal |
| Çay ocağı, kafe | Türkiye'de semaver ve bardak dizisi; Varşova'da kahve makinesi ve pasta camı | Demlik, tepsi | Küçük masa, tabure | Ocakçı, barista |
| Kitapçı, okuma salonu (`kitap`, `okuma`) | Üstü kitap yığılı alçak masa | Duvar boyu kitaplık, merdiven | Okuma koltuğu, lamba; salonda uzun masalar | Gözlüklü |
| Plakçı, çalgıcı (`plak`, `calgi`) | Pikap, kulaklık | Plak kasaları; duvarda bağlama, gitar, keman | Tabure, nota sehpası | Satıcı |
| Kırtasiye, baskı, büro (`kagit`, `baski`, `buro`) | Fotokopi makinesi; baskı presi; masa ve mühür | Kâğıt topu, dosya rafı | Kesme masası, afiş askısı | Kolluklu |
| Hırdavatçı (`hirdavat`) | Üstünde terazi | Kırk küçük çekmece, asılı alet | Merdiven, kova | Usta |
| Tamirci, saatçi, atölye (`tamir`, `saat`, `sanayi`) | Lehim masası, büyüteç; torna | Radyo rafı; duvar saatleri; bakır bobin | Parça kutuları, yerde talaş | Önlüklü |
| El işi, takı, halı (`elisi`, `taki`, `hali`) | Alçak çalışma masası | Bakır kap, çini tabak, çerçeve; tel ve boncuk; üst üste halı, askıda halı | Minder | Usta |
| Çiçekçi (`cicek`) | Kâğıt rulosu, makas | Kovalarda demetler, saksı rafı | Musluk, ıslak yer | Eldivenli |
| Bisikletçi (`bisiklet`) | Alet panosu | Tavandan jantlar, tamir sehpasında bisiklet | Pompa | Yağlı önlük |
| Kumaş, tuhafiye, giyim, forma, çanta (`kumas`, `dikis`, `giyim`, `forma`, `canta`) | Metre çakılı kesim masası | Kumaş topları; makara duvarı; askı; forma duvarı; çanta askısı | Dikiş makinesi, boy aynası, manken | Mezuralı |
| Gözlükçü (`gozluk`) | Ayna ve çerçeve tepsisi | Işıklı çerçeve rafı | Harf tablosu, ölçü koltuğu | Beyaz önlük |
| Baharat, turşu, şeker (`baharat`, `tursu`, `seker`) | Terazi, külah | Çuvallar ve kavanoz; fıçılar; bakır kazan ve şeker kavanozu | Tabure | Önlüklü |
| Denizci, yelken (`deniz`, `yelken`) | Misina makarası | Olta dizisi, ağ; serili yelken, halat | Can yeleği, kova | Kasketli |
| Züccaciye (`ev`) | Paket kâğıdı | Bardak, tencere, tabak rafı | Tavandan sarkan kaplar | Satıcı |
| Kort, sahne (`kort`, `sahne`) | Raket ve top tezgâhı; ışık masası | Kupa rafı, soyunma dolabı; dekor paneli, perde | Bank; sahne ve sandalyeler | Antrenör; amir |
| Eczane, sağlık ocağı | Camlı tezgâh, terazi | İlaç çekmeceleri | Bekleme koltuğu; muayene masası, perde | Beyaz önlük |
| Berber, terzi | Aynalı sıra | Şişeler, havlular; askıda yarım ceket | Berber koltuğu; dikiş makinesi | Berber, terzi |
| Şube, iş hanı | Danışma | Kargo rafı | Bekleme sırası | Görevli |

**Gece büfesi sokakta görünsün.** Her semtte, istasyona en yakın boş kaldırımda sabaha kadar açık bir pencere var (hizmet adı `bufe`; Adalar'da iskelede). İş verilirken yalnız yazısı vardı. İstasyon duvarına küçük, sarı ışıklı bir pencere, buhar ve bir raf çiz; Varşova'da zapiekanka tahtası, yanında **ortak buzdolabı**. Geceleri uzaktan ışığı belli olsun. Resmi `Resim` olarak ver, semtlere bağlamayı Claude yapar.

**Nasıl yapılır**

- `world/oda.ts`: `dukkan(...)`ın aldığı mal adlarına yenilerini ekle ya da mesleğe göre kendi oda işlevini yaz. **Nokta adları değişmez**: `w.<ad>` tezgâhın arkası, `c.<ad>` önü, `b.<ad>` rafın önü; kapıdan `c.` noktasına yürünebilir kalır. Aynı meslekte bile şehirden şehre yer döşemesi, duvar ve raf rengi değişsin.
- Aynı semtte iki oda birbirine benzemez. 47 yerin hepsi biter; meslek meslek git, bir mesleği bitirince kaydet.
- Bir odanın resmi 60 hücreyi, bir mesleğin çizimi 6 KB'ı geçmesin; ortak parçayı kopyalama, al.

**Senin dosyaların:** `world/oda.ts`, `render/shopfit.ts`, `render/furniture.ts`, `render/things.ts` (yalnız yeni eşya ve `mal`), `render/interiors.ts` (yalnız duvar ve döşeme), `world/areas/**` içinde yalnız `odalar` ve `props` satırları.
**Dokunma:** `sim/**`, `ui/**`, `tests/**`, `scripts/**`, `public/**`, `world/street/meslek.ts`, `world/street/karin.ts`, `world/areas/index.ts`, `world/plan.ts`, hiçbir semtin `kisiler`, `isler`, `mekanlar`, `services` satırı. Daramcık'ın kendi odalarını bozma; Has Fırın ve Karabatak örnek olsun.

**Nasıl denetlenir**

1. `semtler`, `karin`, `mekan` sınamaları geçer (herkes tezgâhına yürüyebilir, tezgâhın önünde durulabilir).
2. Her meslekten bir odayı 390 × 632, 320 × 568 ve yatık telefonda, gündüz ve gece aç. Oyuncu, satıcı ve kapı eşyanın arkasında kalmaz.
3. PR'a tek bir toplu resim koy: her meslekten bir oda yan yana, **adını yazmadan**. Bakan biri dükkânın ne olduğunu bilemiyorsa o oda bitmedi.

## 17. Berberin, eczanenin, terzinin ve sağlık ocağının odası

Sahibi (31 Aralık 2026): "Fırın, lokanta, bakkal, eczane, berber, kahve gibi her mekân kendi işini yapsın."

Eşyalarını iş 16'da çizdin, ama bu evlerin çoğu 3–5 hücre genişliğinde ve kapısı kapalı: oyuncu yalnız sayfada içeriyi görüyor. Oda için ev en az **6 × 6** hücre olmalı (`world/oda.ts: dukkan`).

**Başlangıç:** `origin/social-engine-yemek`, main'e girdiyse `origin/main`. Dalın: `social-engine-astra-oda`. Tek taslak PR.

**Hangi semtler, bu sırayla:** Mokotów, Śródmieście, Kadıköy, Beşiktaş, Beyoğlu, Üsküdar, Çankaya, Ulus, Konak, Karşıyaka, Bornova. Her birinde **bir berber ve bir sağlık ocağı** girilir olsun; yer varsa eczane ve terzi de. Kalan semtler bu PR'da yok.

**Nasıl**

- Evi, yanındaki boşluğu ya da adsız bir evi kullanarak genişlet. Gerçek bir yapının, meydanın, parkın yerini alma; sığmıyorsa o evi bırak ve PR'da adını yaz.
- Evin `id`si, adı ve sokağa bakan yüzü aynı kalır. Binanın satırına `venue: true` ve `door` gelir, `res` kalkmaz. Oda `odalar` satırına `dukkan("berber", x, y, w)`, `dukkan("saglik", …)`, `dukkan("eczane", …)`, `dukkan("terzi", …)` diye girer. Böylece tezgâh noktaları `w.berber`, `c.berber` olur.
- Berberde tezgâhın yerine ayna ve koltuk önde dursun; sağlık ocağında bekleme sırası kapıya yakın, perde dipte.
- Komşunun işini değiştirme: tezgâha geçmesini Claude bağlar (`hiddenJob` satırları `kisiler` içindedir, dokunma).

**Senin dosyaların:** yalnız yukarıdaki semtlerin haritası (`buildings`, `odalar`, `props`, `look` satırları) ve `render/shopfit.ts`. **Dokunma:** iş 16'daki liste.

**Nasıl denetlenir:** `semtler`, `karin`, `burada`, `mekan` sınamaları geçer. Gece büfesi (`areas/index.ts: bufesi`) boş kaldırımı kendi arar; evi genişletince yeri kayabilir, `mekan-denetim.ts --yaz` tabloyu yeniler. Her odayı üç telefon ölçüsünde, gündüz ve gece aç; PR'a adsız toplu resim koy.

## Bundan sonra her teslimde

- Kendin denetle, sonra bir kez de **sahibinin gözüyle** bak: "Bu semti bilen biri tanır mı, neye güler?" Bulduğunu teslimden önce düzelt.
- Bir PR'ı bitirince durma; sıradaki işe geç, yeni dal aç. Yalnız geri alınamaz bir karar varsa dur.
- `mekan.test.ts`in beş günlük sınaması düzeldi (`social-engine-k0`); derleme çıktısını Claude üretir. Bu ikisi için bekleme.
- Dikey araç yolu yapılmayacak: dikey sokak yaya sokağı, yaya geçidi, park etmiş araç ve ağaçla anlatılır.
