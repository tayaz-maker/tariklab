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
| `panel.cerceve.1`, `dugme.1`, `dugme.2`, `doku.ipek_lacivert`, `doku.ceviz`, `muhur.2` | Kullanılmaz | Kullanıcının "kullanma" listesi |

## 4. Bütçe

`varlik/arayuz/` toplamı yaklaşık 530 KB; ilk açılışta yalnız simge takımı (124 KB) iner. Başlık resimleri tembel
yüklenir (`loading="lazy"`), telefonda 480 px'lik `@sm` sürümü seçilir (her biri 5-13 KB).
