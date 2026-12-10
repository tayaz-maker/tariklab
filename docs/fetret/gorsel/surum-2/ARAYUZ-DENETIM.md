# FETRET sürüm 2: arayüz takımı denetimi (PARTİ 15, ham7, PR #400)

Tarih: 8 Aralık 2026. Denetleyen: uygulama oturumu (gözle, dosya dosya; küçük boyda okunurluk 24-64 px'te sınandı).
Ham dosyalar `assets/fetret-gorseller-7` dalında (PR #400) durur ve birleşmez; depoya yalnız dönüştürülmüş hâlleri
girer (`public/games/fetret/varlik/arayuz/`, çevirici `scripts/fetret-arayuz-donustur.mjs`, kayıt `DONUSUM.json`).

Ölçüt: okunur yazı yok, çağ dışı öge yok (ateşli silah, 15. yüzyıl sonrası giyim ve eşya), Osmanlı ve Anadolu
beylikleri dünyasına yabancı biçim yok, 24 px'te ne olduğu anlaşılır.

## 1. Simgeler (41 dosya: 35 kullanıldı, 6 reddedildi)

Kullanılanlar (takımdaki sırayla): hazine, ordu, meshruiyet, halk, divan_gucu, hanedan, din, diplomasi, casus, kale,
payitaht, arazi, ticaret, vergi, kusatma, isyan, ittifak, sadakat, esir, evlilik, dogum, olum, hastalik, hekim,
kitlik, ilim, sair, harita, okcu, ayar, zaman, ilkbahar, yaz, sonbahar, kis.

Dönüşüm: zemin düz değil, hafif geçişli krem kâğıt. Zemin kenar şeridinden ikinci dereceden yüzey olarak kestirildi
ve renkten saydamlığa çevrildi; kalem çizgileri küçük boyda okunsun diye koyulaştırıldı. Koyu zeminde (üst çubuk,
Zaman Çarkı) simgenin altına krem madalyon ve yaldız halka konur.

Notla kabul edilenler:

| Dosya | Not | Grok'a düzeltme cümlesi |
|---|---|---|
| `ikon.hazine` | Kesenin ağzında modern görünen metal kilit var; küçük boyda fark edilmiyor | "Deri kese: metal kilit yerine büzgü ipli ağız, yanında birkaç gümüş akçe." |
| `ikon.meshruiyet`, `ikon.halk` | İnce ve dikey çizimler (tuğ, başak); 24 px'te zayıf kalıyor | "Aynı konu, daha dolgun ve kare kadraja yayılan çizim: tuğ için at kılı püskülü geniş, başak için üçlü demet." |
| `ikon.hanedan` | Soy ağacı çok açık tonda; madalyonda soluk | "Aynı ağaç, koyu mürekkep gövde ve dallar, yapraklar yaldız." |

Reddedilenler (oyunda kullanılmıyor; yerlerinde çizgi simge ya da yakın anlamlı boyalı simge var):

| Dosya | Neden | Grok'a düzeltme cümlesi |
|---|---|---|
| `ikon.gemi` | Viking tarzı tekne | "15. yüzyıl başı Akdeniz kadırgası: alçak gövde, tek sıra kürek, latin (üçgen) yelken, ejder başı ve kalkan dizisi yok." |
| `ikon.entrika` | Venedik karnaval maskesi; saray entrikasını değil Batı balosunu çağrıştırıyor | "Kıvrık hançer ve mühürlü küçük mektup, perde kıvrımının önünde; maske yok." |
| `ikon.miras` | Rokoko koltuk (18. yüzyıl Avrupa mobilyası) | "Alçak Osmanlı tahtı (sedir biçimli, minderli) ve yanında kavuk; Avrupa koltuğu yok." |
| `ikon.piyade` | Batılı şövalye görünümü | "Yaya asker: börk ya da sivri miğfer, zincir gömlek üstü kaftan, kalkan ve mızrak; levha zırh yok." |
| `ikon.suvari` | Batılı şövalye görünümü | "Sipahi: sivri miğfer, zincir zırh, yay ve kalkanla hafif zırhlı atlı; at zırhsız, mızrakta küçük flama." |
| `ikon.ulak` | Jokey görünümlü binici | "Ulak: kaftanlı ve börklü atlı, omzunda deri mektup çantası, dörtnala at." |

## 2. Panel başlık resimleri (8 dosya: 6 kullanıldı, 2 reddedildi)

Kullanılanlar: `banner.aile`, `banner.diplomasi`, `banner.divan`, `banner.hazine`, `banner.kronik`, `banner.ordu`.
3:1 kırpıldı (ortadan), 960x320 ve 480x160. Yatay telefonda yer dar olduğu için gösterilmez.

| Dosya | Neden | Grok'a düzeltme cümlesi |
|---|---|---|
| `banner.ayarlar` | 19. yüzyıl atölyesi görünümü | "15. yüzyıl nakkaşhanesi: alçak rahleler, fırçalar, boya hokkaları, mum ışığı; makine ve cam lamba yok." |
| `banner.harita` | Redingotlu figürler (çağ dışı giyim) | "Kaftanlı ve sarıklı iki kişi alçak masada parşömen haritaya eğilmiş; pergel ve kum saati olabilir, yazı okunmaz." |

## 3. Süsler ve öbür parçalar

| Dosya | Karar | Not |
|---|---|---|
| `ayrac.1` | Kullanıldı (`ayrac.1.webp`) | Nasıl oynanır penceresinde |
| `kose.panel.1` | Kullanıldı (`kose.webp`) | Pencere başlığının sol köşesinde |
| `ayrac.2`, `ayrac.3` | Kullanılmadı | Şimdilik yer yok |
| `kose.panel.2` | Kullanılmadı | Tek köşe süsü yetiyor (`kose.panel.1`) |
| `baslik.serit.1` | Reddedildi | Rokoko kartuş; "Düz tezhip şeridi: lacivert zemin, yaldız rumî kıvrım, uçlarda şemse" |
| `baslik.serit.3` | Reddedildi | Art deco geometri; aynı düzeltme cümlesi |
| `baslik.serit.2`, `dugme.3`, `panel.cerceve.2`, `panel.cerceve.3`, `muhur.1` | Kullanılmadı | Düğme ve çerçeveler jetonlarla (CSS) çiziliyor; resim gerekmedi |
| `doku.*` (8 dosya) | Kullanılmadı | Dokular sürüm 1'deki parşömen takımıyla sürüyor |
| `panel.cerceve.1`, `dugme.1`, `dugme.2`, `doku.ipek_lacivert`, `doku.ceviz`, `muhur.2` | Kullanılmaz | Kullanıcının "kullanma" listesi: ham7'deki asıllar (beyaz zeminli düğme, dikişli doku). Düzeltilmiş hâlleri PARTİ 17'de (ham9) geldi; onların denetimi §5'te |

## 4. Bütçe

`varlik/arayuz/` toplamı 582 KB (çerçeve 6 KB, mühür 8 KB ve küçük boy simge takımı 66 KB dahil; test sınırı 600 KB).
Seçim ekranında yalnız küçük boy takım (66 KB) iner; oyun ekranında ana takım (121 KB) da iner. Başlık resimleri tembel
yüklenir (`loading="lazy"`), telefonda 480 px'lik `@sm` sürümü seçilir (her biri 5-13 KB).

## 5. PARTİ 17 düzeltmeleri (ham9, PR #404): 6 arayüz parçası

Tarih: 8 Aralık 2026. Denetleyen: görsel oturumu (Kol B). Bu altı dosya, ham7'deki aynı adlı parçaların yeniden
çizimidir (ham9 `DOKUM.json` istemleri: "dikişsiz ceviz", "sekiz kollu geometrik rozet" vb.). Kullanıcının "kullanma"
listesi ham7'deki asılları kasteder; plan da ham9'daki arayüz parçalarının kullanılmasını ister (Faz 2 d, Faz 3).
Ham dosyalar `assets/fetret-gorseller-9` dalında durur ve birleşmez; çevirici `scripts/fetret-arayuz-ek-donustur.py`,
kayıt `varlik/arayuz/DONUSUM-ham9.json`.

Ölçümler: doku dikişi için komşu sütun ve satır farkı (ortadaki 511. çizgide sıçrama var mı); düğme ve çerçevede dört
kenarın resim içinde kalıp kalmadığı; mühürde yazı ve arma olup olmadığı (4 kat büyütmeyle gözle).

| Dosya | Karar | Ölçüm ve not |
|---|---|---|
| `doku.ceviz` | **Geçti, kullanıldı** (`cerceve.webp`) | Dikişsiz: en büyük sütun farkı 4,91, ortada sıçrama yok. Doku olduğu gibi zemine serilmedi; ondan gönyeli pencere çerçevesi kuruldu (üst ve alt kayıtta damar yatay, yanlarda dikey; kabartma ve yaldız çizgiler koddan). 256x256, 6 KB |
| `muhur.2` | **Geçti, kullanıldı** (`muhur.webp`) | Kırmızı mum mühür, sekiz kollu geometrik rozet; yazı, tuğra ve arma yok. Zemin kenardan dolguyla ayrıldı (mühürün içindeki krem desen yerinde kaldı). 192x192, 8 KB; 40-48 px'te okunuyor |
| `panel.cerceve.1` | Geçti, kullanılmadı | Dört kenar tam. Pencere çerçevesi ceviz kayıttan kurulduğu için gerek kalmadı |
| `dugme.1`, `dugme.2` | **Reddedildi** | Zemin artık koyu (beyaz zemin düzelmiş) ama düğmenin çerçevesi resmin kenarında kesiliyor; dokuz dilime bölünemez. Düğmeler jetonlarla (CSS) çizilmeye devam ediyor. Grok'a: "Düğmenin dört kenarı ve dört köşesi resmin içinde kalsın, çevresinde en az yüzde 8 boşluk; zemin düz ve tek renk." |
| `doku.ipek_lacivert` | **Reddedildi** | Ortada hâlâ dikiş var (x=511 ve y=511'de komşu fark 4,75; ortalama 3,56). Lacivert zeminler düz jeton rengi ve deniz dokusuyla sürüyor. Grok'a: "Kenarları karşı kenarla kusursuz birleşen, ortasında birleşme çizgisi olmayan lacivert ipek doku." |

Yerleşim:

- **Çerçeve:** ortada duran pencerelerde (karar, oyun sonu, menü, kayıt, nasıl oynanır, ayarlar) 10 px'lik ceviz kayıt,
  CSS `border-image` (dilim 64, kenarlar damar boyunca esner). Telefon kiplerinde pencere tam ekran sayfadır, çerçeve
  yoktur. Resim inmezse kenarlık düz sepya kalır.
- **Mühür:** karar ve oyun sonu penceresinde künyenin (zaman satırı ve başlık) sağ üstünde, 48 px (telefonda 40 px).
  Süstür (`aria-hidden`); künye ona sağda yer ayırır, başlık altına girmez; sahnenin üstüne binmez.
- Sınama: `scripts/fetret-tasarim.test.mjs` ("pencere çerçevesi ve mühür"), `scripts/fetret-arayuz-v2-browser.mjs`
  (bölüm 6) ve mobil matris.

## 6. Faz 3 denetimi: emoji, simge boyları, erişilebilir ad, küçük boy takım

Tarih: 8 Aralık 2026. Denetleyen: görsel oturumu (Kol B). Kapsam: yeni arayüzün bütün durumları (açılış, şehzade
seçimi, karar penceresi, oyun ekranı, on panel, altı pencere) 1440x900, 390x844 ve 844x390'da.

**Sistem emojisi.** `public/games/fetret/` altındaki bütün metin dosyaları (js, css, html, json, svg) tarandı: emoji
olarak çizilebilecek tek karakter eski arayüzün zaman çarkındaki `▶` (U+25B6) idi. Ardına yazı biçimi seçici (U+FE0E)
eklendi; artık iOS'ta da yazı olarak çizilir. Yeni arayüzde hiç yok: oyun kavramları boyalı simgeyle (kese, tuğlu
miğfer, kale, mühürlü ferman...), denetimler çizgi simgeyle (kapat, menü, oklar) gösterilir. Yapay zekâ anlatıcısının
metni de denetlenir: resim karakteri içeren çıktı atılır, yerine şablon metin gelir (`motor/anlati.js`
`metinSorunlari`). Kalıcı sınama: `scripts/fetret-tasarim.test.mjs` ("sistem emojisi yok") ve
`scripts/fetret-anlati.test.mjs`.

**Reddedilen altı simge** (gemi, entrika, miras, piyade, süvari, ulak; §1). Arayüz bunlardan yalnız `entrika`yı ister
(Entrika sekmesi); o da koddan çizilmiş çizgi simgedir (`varlik/ikon/ikonlar.svg`). Öbür beşi hiçbir ekranda
istenmiyor; boş kalan yer yok. Sürgündeki şehzadenin "sürgün" simgesi de çizgi simgedir (boyalı karşılığı yok).

**Boylar** (CSS px). Çizgi simgeler 16, 20, 24 ve 48 px. Boyalı simgeler düz zeminde 1,1-2,5 rem (17,6, 20, 24, 28,
32, 36 ve 40 px); madalyonda (koyu zeminde krem yuvarlak) 1,75-2,5 rem (28, 32, 36 ve 40 px), simgenin kendisi
yuvarlağın %78'i (22-31 px). 14 px'ten küçük simge yok.

**Küçük boy takım** (`varlik/arayuz/ikonlar@kucuk.webp`, 448x320, 64 px hücre, 66 KB). Boyalı takım 96 px'lik ince
kalem çizimlerinden oluşur; 26 px'in altında çizgiler silikleşiyordu (soy ağacı, başak, tuğ, kandil neredeyse
görünmüyordu). Yeni çizim istenmedi: aynı takımdan koddan ikinci bir dosya türetildi
(`scripts/fetret-simge-kucuk.py`). Her simge kendi kutusuna yayılır (kenar boşluğu atılır); ince çizimler
kalınlaştırılır, soluk çizimler koyulaştırılır; zaten dolgun ve koyu olanlara (kese, beşik, karga) neredeyse
dokunulmaz, yoksa küçük boyda kara lekeye dönerlerdi. Kayıt: `varlik/arayuz/DONUSUM-kucuk.json` (ham kaynaklar ana
takımınkilerle aynı, türetildiği dosyanın özeti yazılı).

- Kural: simgenin kendisi (madalyonda iç boy) 1,6 rem'in (25,6 px) altındaysa küçük boy takım, değilse ana takım
  (`tasarim/boyali-ikon.js` `BOYALI_KUCUK_ESIK`). Boyu koddan verilen simgede takım kendiliğinden seçilir; boyu
  stilden gelen üst çubuk madalyonlarında çağıran söyler. Mevsim madalyonu yalnız yatay telefonda (2 rem) küçük boy
  takıma geçer.
- Madalyon: takım artık yalnız iç kutuda boyanır (`background-clip: content-box`). Önceden yuvarlağın kenar payında
  komşu simgelerin ucu görünebiliyordu; simgeler kutularını doldurunca bu belirginleşti ve giderildi.
- Şehzade kartındaki başlangıç satırı (il, asker, akçe) oyun ekranındaki boyalı simgelerle aynı oldu: kale, tuğlu
  miğfer, kese (önce çizgi simgeydi).

**Erişilebilir ad.** Her simge ya adlıdır (`role="img"` ve `aria-label`) ya da süstür (`aria-hidden`) ve adı
yanındadır: içinde durduğu düğmenin, sekmenin ya da göstergenin adı ya da yazısı; denetimin dışındaysa aynı satırın
yazısı. Üç boyda, bütün durumlarda adsız simge çıkmadı.

**Kalıcı sınama.** Mobil matris (`scripts/fetret-mobil-matris.mjs`, 11 boy x 15 durum) artık her durumda şunları da
denetler: görünen her simgenin adı var (madde 11), 14 px'ten küçük simge yok, boyalı simge boyuna uyan takımdan
çizilmiş (madde 12). Denetçinin öz sınamasına yedi düzenek eklendi (ana takımdan çizilen küçük simge, küçük boy
takımdan çizilen büyük simge, etiketsiz simge, ne adlı ne süs simge, yanında adı olmayan süs simge, 14 px altı simge;
doğru kullanılan simgede yanlış alarm yok). Birim testi (`scripts/fetret-tasarim.test.mjs` "küçük boy simge takımı")
iki takımın sırasını, türetme özetini, eşik ile madalyon oranının kodda ve stilde aynı olduğunu sınar.

**Harita işaret atlasıyla üslup** (`varlik/harita/isaret.webp`: şehir ve kale işaretleri). Atlas kalın mürekkep
çizgili, düz boyalı işaretlerden oluşur ve koddan çizilmiş çizgi simge takımıyla (`varlik/ikon/ikonlar.svg`; aynı
`sehir-1..3`, `kale-1..4` biçimleri) tek çizim dilindedir. Boyalı takım (ham7) kalem ve sulu boya üslubundadır;
haritada karşılığı boyalı süsler ve hükümdar madalyonlarıdır. İkisinin ortak yanı mürekkep rengi, krem kâğıt ve kiremit
kırmızısıdır. Küçük boy takım boyalı simgeleri küçük boyda koyu ve kalın çizgiye yaklaştırdığı için, işaret atlasının
ağırlığına en çok orada yaklaşır. Tam aynı üslup değildir: boyalı takım Grok çizimi, işaret atlası bizim çizimimizdir.
İkisini tek üsluba indirmek isteyen karar (bütün oyun kavramlarını çizgi simgeye çevirmek ya da işaretleri boyalı
çizdirmek) kullanıcınındır; bu sürümde ikisi de yerinde bırakıldı.

## 7. Faz 2 kapanışı: kayıt görüntüleri ve metin dondurma

Tarih: 8 Aralık 2026. Görüntüler oyunun kendisinden alındı (Çelebi Mehmed, Tarihî senaryo, esnek akış; 1440x900 tek
kat, 390x844 iki kat çözünürlük). Dosyalar bu klasörde, `faz2-<durum>-<boy>.webp`:

| Durum | 1440x900 | 390x844 | Ne gösterir |
|---|---|---|---|
| `acilis` | var | var | Açılış: kapak (ad üst gökyüzünde), kayıtlı oyunlar (otomatik kayıt ve dolu yuva), senaryo kartları |
| `karar` | var | var | Karar penceresi: 16:9 sahne kırpılmadan, künyede mühür, seçenekler; geniş ekranda ceviz çerçeve. Bildirim balonları pencerenin dışında (geniş ekranda altındaki boşlukta; telefonda kuyrukta, görünmez) |
| `bildirim` | | var | Telefonda pencere kapanınca kuyruktaki balonlar sırayla görünür; üst çubukta "Bekleyen karar" çipi |
| `oyun` | var | var | Oyun ekranı: her zaman görünen portre, boyalı madalyonlu kaynak çubuğu, harita, Zaman Çarkı; geniş ekranda Divan paneli |
| `panel` | var (İller) | var (Divan, alt çekmece) | Panel: başlık resmi, iş düğmeleri, bedel çipleri |
| `kayit` | var | var | Kaydet ve yükle penceresi (üç yuva) |

Plandaki Faz 2 maddelerinin sınaması: (a) sekiz panel ve (b) etkileşimli Divan kartları
`scripts/fetret-arayuz-v2-browser.mjs` bölüm 3; (c) kayıt/yükleme ve menü pencereleri bölüm 3 ve 5, anlatıcı
`scripts/fetret-anlati-browser.mjs`, "nasıl oynanır" mobil matrisin `nasil` durumu; (d) görsel dil bölüm 6 ve §5;
(e) bildirim kuralı bölüm 4 (1920, 1440, 1024, 768 ve 390 px); mobil matris 11 boy x 15 durum yeşil.

### Metin dondurma

Yeni arayüzün Türkçe metinleri bu sürümle donduruldu; çeviri (İngilizce, Lehçe) bu hâl üzerinden yapılır. Metnin
durduğu yerler:

| Yer | Ne | Sayı |
|---|---|---|
| `arayuz/v2/metin.js` | Kabuğun anahtarlı metinleri (`m("anahtar")`): seçim ekranı, üst çubuk, karar penceresi, harita, sekmeler | 173 anahtar |
| `arayuz/v2/paneller.js` | Sekiz panelin metinleri, **satır içinde** (anahtarsız) | yaklaşık 145 |
| `arayuz/v2/pencere.js` | Menü, kaydet-yükle, nasıl oynanır, ayarlar, vakayiname, kişi pencereleri, **satır içinde** | yaklaşık 70 |
| `arayuz/v2/durum-adaptoru.js`, `ust-cubuk.js` ve öbür modüller | Durum cümleleri, ipucu başlıkları, birkaç etiket, **satır içinde** | yaklaşık 55 |
| `veri/*.json` | Olay kartları, seçenekler, "Tarihte" notları, senaryo ve kişi metinleri | içerik; bu dondurmanın dışında |
| `dil/tr.json`, `en.json`, `pl.json` | Eski arayüzün (`?v2=0`) sözlükleri | değişmedi |

Satır içi sayılar yaklaşık değerdir (kaynak koddaki Türkçe dizgiler sayıldı). **Çeviriye başlamadan önce** satır içi
metinler `metin.js` anahtarlarına taşınmalıdır (yaklaşık 270 dizgi); bu taşıma metni değiştirmez, yalnız yerini
değiştirir. Çeviri oturumunun ilk işi budur; bu sürümde yapılmadı, çünkü yayından hemen önce yüzlerce satıra dokunan
bir düzenleme oyuncuya bir şey kazandırmaz, yalnız risk getirir.

## 8. Faz 5 öncesi son düzeltme: Güçler listesi haritayı örtmesin

**Bulgu.** Haritanın sol altındaki `Güçler` listesi pencere 700 pikselden genişse açık başlıyordu. Ölçü pencerenin
ölçüsüydü, harita bölmesinin değil; panelin yanında dar kalan bölmede açık liste (167 piksel en, 432 piksele dek boy)
haritanın büyük bir parçasını, Ege kıyısındaki illeri (Aydın, Saruhan, Karesi) örtüyordu.

**Düzeltme.** Liste artık harita bölmesi en az 640x480 piksel ise açık başlar (`arayuz/harita-tuval.js`
`GUCLER_ACIK_EN_AZ`); daha dar ya da basık bölmede kapalı başlar, başlığına dokununca açılır. Basık ekranda (yüksekliği
480 pikselden az) liste açılınca il kartı, dar ekranda olduğu gibi, çekilir (`arayuz/harita-tuval.css`).

| Ekran | Harita bölmesi | Önce | Sonra |
|---|---|---|---|
| 768x1024 (dikey tablet) | 408x855 | açık, bölmenin eninin %41'i | kapalı |
| 1024x768 | 604x599 | açık, %28 | kapalı |
| 844x390 (yatay telefon) | 556x273 | açık, enin %30'u ve boyun üçte ikisi | kapalı |
| 1280x800 | 860x631 | açık, %19 | değişmedi |
| 1440x900 | 1008x731 | açık, %17 | değişmedi |
| 1920x1080 | 1440x911 | açık, %12 | değişmedi |
| Telefonlar (600 pikselden dar) | 192-412 piksel | kapalı | değişmedi |

**Kalıcı denetim.** Mobil matris her boyda oyun açılınca ölçer: liste eşiğe göre açık ya da kapalı başlamalı, açık
başladığı yerde bölmenin eninin en çok dörtte birini tutmalı (`scripts/fetret-mobil-matris.mjs`, "Harita açılışı").
Eşik düşürülürse 1024x768'de (%28) denetim kırmızıya döner.

**Dikey tablette haritanın üstündeki ve altındaki ceviz zemin.** İlk yayının (PR #407) "bilinen eksik" diye yazdığı
bu görüntü incelendi; kusur değil, tasarım: parşömen harita ceviz bir masada durur (`veri/harita-tuval.json`
`tuval.masa`), bölme haritadan uzunsa masanın kalanı görünür. Açılış görünümü dar ekranda iki payitahtı (Edirne,
Bursa) ve oyuncunun ilini birlikte gösterecek yakınlıkta (1,5 kat) durur. Bölmeyi boydan boya dolduracak yakınlık
(yaklaşık 2,2 kat) haritanın eninin yarısından azını gösterir, rakip payitahtı ekranın dışına iterdi; "ilk bakışta
kim nerede" bilgisi boş zeminden değerlidir. Olduğu gibi bırakıldı; oyuncu çimdikle dilediği kadar yakınlaşır.

## 9. PARTİ 20 yeniden çizimleri (ham12, PR #410; 10 Aralık 2026)

§1 ve §2'de reddedilen sekiz dosyanın ve `tip.yeniceri.2`'nin yeniden çizimi (Grok Imagine, 2026-12-09, SuperGrok
hesabı; DOKUM.json'da dokuzunda da `filigran: false`, köşe izi yok). Ham PR birleştirilmez. Dokuzu da geçti.

| Dosya | Görülen | Çıktı ve yeri |
|---|---|---|
| `ikon.gemi` | Latin yelkenli alçak kadırga, tek kürek sırası | Takımda (36. simge); isteyen ekran yok |
| `ikon.entrika` | Perde kıvrımı önünde kıvrık hançer ve mühürlü mektup; maske yok | Entrika sekmesi (çizgi simgenin yerine) ve tertip işleri (`casus`un yerine) |
| `ikon.miras` | Alçak minderli sedir ve kavuk | Takımda; isteyen ekran yok |
| `ikon.piyade` | Börklü yaya: zincir gömlek üstü kaftan, kalkan ve mızrak | Asker toplama ve ücretli asker işleri (`ordu`nun yerine) |
| `ikon.suvari` | Sivri miğferli sipahi: yay, kalkan, flamalı mızrak; at zırhsız | Akın işi (`okcu`nun yerine) |
| `ikon.ulak` | Kaftanlı, börklü atlı; omzunda deri çanta, dörtnala | Elçi işi (`diplomasi`nin yerine) |
| `banner.ayarlar` | Mum ışığında rahlede çalışan sarıklı nakkaş; makine ve cam lamba yok | Ayarlar penceresinin başlığı |
| `banner.harita` | Kaftanlı ve sarıklı iki kişi alçak masada parşömen haritaya eğilmiş; pergel ve kum saati; yazı okunmuyor | İller panelinin başlığı (haritayı süren panel; ayrı bir Harita paneli yok) |
| `tip.yeniceri.2` | Düz ak keçe börk, koyu sade kaftan; püskül, sırma, cepken yok | `varlik/portre/tip.yeniceri.2{,@sm,@xs}.webp`; henüz kimseye verilmedi |

**Simgeler.** Altısının krem zemini hafif tonlu ve birbirinden farklıydı; her dosyanın zemini kendi kenar şeridinden
kestirilip saydamlığa çevrildi (ham7 takımıyla aynı yöntem ve aynı betik, `--ham12`). Takımın sonuna eklendi (41
simge, 7 sütun, 96 px; 146 KB); küçük boy takım (64 px; 80 KB) aynı betikle yeniden türetildi. 16, 20, 24 ve 32 px'te
bakıldı: kadırga, hançer-mektup, atlılar ve yaya okunuyor; `miras` yatay bir çizim olduğu için 16 px'te en zayıfı
(isteyen ekran yok). Koyu zeminde öbür simgeler gibi krem madalyonla (parşömen rozet) gösterilir.

**Başlık resimleri.** Ham 3072x1024 (tam 3:1): kırpılmadı. 960x320 (43 ve 39 KB), `@sm` 480x160 ve 2x ekran için
`@2x` 1920x640 (kalite 78 ve 80; 139 ve 142 KB, sınır 150 KB). `@2x` yalnız bu ikisinde var; srcset'e `1920w` olarak girer.
`varlik/arayuz` klasör bütçesi 600 KB'tan 1100 KB'a çıktı (klasör 978 KB).
