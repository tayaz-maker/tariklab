# FETRET · Grok PARTİ 12 harita süsleri denetimi (PR #389, `varlik/ham4/`)

Kaynak: PR #389 (`assets/fetret-gorseller-4`, `public/games/fetret/varlik/ham4/`), 36 dosya, üretim tarihi 2026-12-05.
PR #389 birleşmez: ham dosyalar yayına girmez. Bu denetim ham dalı yalnız okudu; o dala commit atılmadı.

Her dosyaya tam çözünürlükte ve 40-120 px harita boyunda bakıldı. Bakılanlar: harfe benzeyen işaret, leke, çağ dışı
biçim (Barok kıvrım, Rönesans kubbesi, 16. yüzyıl kalyonu, Japon dalgası), arma ve haç, küçük boyda okunurluk.

Çevirme: `scripts/fetret-ham4-donustur.py`. Kâğıt saydam yapılır, harfe benzeyen izler ve lekeler silinir, kırpılır,
küçültülür, WebP yapılır. Dosya başına kaynak SHA-256, kesim kutusu ve rötuş notu: `varlik/harita/sus/DONUSUM.json`.

## Özet

| Karar | Sayı | Dosyalar |
|---|---:|---|
| Kullanıldı | 12 | `harita.zemin.2`, `sus.kose.2`, `kartus.cerceve.2`, `gul.pusula.2`, `gemi.yelkenli.2`, `sehir.kale.1`, `sehir.kale.3`, `sehir.hisar.1`, `dag.kume.1`, `dag.kume.2`, `dag.kume.4`, `orman.kume.1` |
| Geçer, şimdilik kullanılmadı | 8 | `dag.kume.3`, `gemi.kadirga.3`, `gemi.kayik.1`, `gemi.kayik.2`, `sehir.hisar.2`, `sehir.liman.1`, `sehir.liman.2`, `sus.kose.1` |
| Yeniden çizilecek (PARTİ 14) | 8 | `gemi.kadirga.1`, `gemi.kadirga.2`, `dalga.kume.1`, `dalga.kume.2`, `dalga.kume.3`, `sehir.buyuk.2`, `sehir.kale.2`, `orman.kume.2` |
| Kötü, yerine başkası kullanıldı | 6 | `harita.zemin.1`, `kartus.cerceve.1`, `gul.pusula.1`, `gemi.yelkenli.1`, `gemi.yelkenli.3`, `sehir.buyuk.1` |
| Kullanılamaz | 2 | `harita.zemin.3`, `dalga.kume.4` |
| **Toplam** | **36** | |

**Eksik kalanlar (haritada hâlâ kodla çizilen):** kadırga, deniz dalgası, İstanbul'un büyük çizimi. Bunlar PARTİ 14'te.

## Kullanılanlar

| Dosya | Haritada | Rötuş |
|---|---|---|
| `harita.zemin.2` | Parşömen sayfası (`zemin.webp` içinde) | Kat izi (y 830-910) ve lekeler giderildi; ton kodla üretilen kâğıdın tabanına çekildi, yoksa mavi ve yeşil boyalar sararır |
| `sus.kose.2` | Çerçeve köşeleri (dört köşe, aynalı) | Köşedeki "j" biçimli iki ince uzantı silindi (harfe benziyor) |
| `kartus.cerceve.2` | Başlık kartuşu | İç alan opak kâğıtla dolduruldu; köşelerdeki rulo uçları 16. yüzyıla yakın ama kabul edildi |
| `gul.pusula.2` | Rüzgâr gülü | Güneydeki ikinci zambak kırpıldı; kuzey zambağı 15. yüzyıl sonuna yakın (tahminen), kabul edildi |
| `gemi.yelkenli.2` | Koka (iki yerde) | Yelkenlerdeki iki küçük kızıl iz yelken rengine döndürüldü |
| `sehir.kale.3` | Edirne'nin büyük çizimi (nehir kıyısı şehri) | Su yansımasının alt bölümü kırpıldı. Evler biraz geç dönem görünüyor, harita boyunda doku olarak kalıyor |
| `sehir.kale.1` | Bursa ve Konya'nın büyük çizimi (surlu şehir) | Yok. Evler İtalyan tepe kasabasını andırıyor, harita boyunda seçilmiyor |
| `sehir.hisar.1` | Amasya'nın büyük çizimi (tepe kalesi) | Yok |
| `dag.kume.1`, `dag.kume.2`, `dag.kume.4` | Dağ damgaları | `dag.kume.4` çok yassı (5,2:1): yalnız uzun sıradağlarda, en az 60 birim genişlikte |
| `orman.kume.1` | Ağaç damgası | Ağaçların altındaki yeşil yıkama silindi |

## Geçer ama şimdilik kullanılmadı

| Dosya | Neden bekliyor | Not |
|---|---|---|
| `dag.kume.3` | Üç damga yetiyor | Altında sepya yıkama gölgesi var; kullanılırsa silinmeli |
| `gemi.kadirga.3` | Kadırga değil, küçük kürekli tüccar teknesi | Yelkende rakama benzeyen soluk iz var; kullanılırsa silinmeli |
| `gemi.kayik.1` | Karada süs yeri yok | Dönemsiz, klipart gibi duruyor |
| `gemi.kayik.2` | Karada süs yeri yok | Kıyı ya da nehir işareti olabilir |
| `sehir.hisar.2` | Yedek tepe kalesi | Taş derzleri büyütünce harfe benziyor, harita boyunda görünmüyor |
| `sehir.liman.1`, `sehir.liman.2` | Ceneviz ve Venedik limanları için (Galata, Sakız, Kefe); haritada henüz yer açılmadı | Osmanlı şehri için kullanılmaz (haçlı kilise). `liman.2`'de fenerli kubbe 1402'ye geç (tahminen) |
| `sus.kose.1` | `sus.kose.2` seçildi | Osmanlı tezhibi havası; ileride kartuş süsü olabilir |

## Kötü ya da kullanılamaz

| Dosya | Sorun | Sonuç |
|---|---|---|
| `harita.zemin.1` | Sol üstte büyük su lekesi (haritada göl gibi okunur); alt kenarda el yazısına benzeyen karalama | `zemin.2` kullanıldı; yeniden istenmez |
| `harita.zemin.3` | Yüzeyi saran çatlak çizgileri (nehir ya da sınır gibi okunur), sağ kenar koyu ve benekli; parşömen değil mermer gibi | Kullanılamaz |
| `kartus.cerceve.1` | Barok-Rokoko kıvrımlar, akantus yaprakları, kurdele (17-18. yüzyıl) | `kartus.cerceve.2` kullanıldı |
| `gul.pusula.1` | Ok uçları (18-19. yüzyıl), Barok kıvrımlar, metalik altın ve kabartma küre | `gul.pusula.2` kullanıldı |
| `gemi.yelkenli.1` | Flamalarda altın zambak (Fransız krallık arması), gövdede zambak plakası, top lombarı gibi delikler | `gemi.yelkenli.2` kullanıldı |
| `gemi.yelkenli.3` | Camlı pencere sıraları (16. yüzyıl kalyonu, haritada top lombarı gibi okunur), ağır 3B gölge | `gemi.yelkenli.2` kullanıldı |
| `sehir.buyuk.1` | Büyük merkezi kubbe ve basamaklı kubbeler (16. yüzyıl selatin camisi), Memlük minareleri, harfe benzeyen frizler | Bursa ve Edirne için başka çizim kullanıldı; yeniden istenmez |
| `dalga.kume.4` | Dalga değil, Barok sarmal süs; bir kısmı harf gibi okunuyor | Kullanılamaz |
| `gemi.kadirga.1`, `gemi.kadirga.2` | Harfe benzeyen işaretler, zambak, arma, ejder başı, Barok kıç oyması | PARTİ 14 |
| `dalga.kume.1`-`3` | Japon ukiyo-e dalgası (pençe kıvrımlı köpük, çukurda Fuji gibi tepe), lekeler; `3` çok ince | PARTİ 14 |
| `sehir.buyuk.2` | 1402 Konstantinopolis'inde minare var; kilise cephesi Rönesans | PARTİ 14 |
| `sehir.kale.2` | Fenerli Rönesans-Barok kubbe (1402'ye geç); evlerde bozuk duvar parçaları | PARTİ 14 |
| `orman.kume.2` | Altında taşlı toprak şeridi ve yıkama; çamlar bonsai gibi; çizgi çok ince | PARTİ 14 |

## PARTİ 14 (Grok'a olduğu gibi yapıştırılacak metin)

```text
PARTİ 14 — 8 harita süsü yeniden üretilecek. Aynı dosya adıyla ham4/ klasörüne yaz; DOKUM.json'da parti: 14.
Değişmeyen kurallar: düz, lekesiz krem parşömen zemin üstünde mürekkep çizim, isteğe bağlı hafif sulu boya.
Yazı, harf, rakam, harfe benzeyen işaret, imza, filigran, çerçeve YOK. Konu tuval kenarlarından en az %5 içeride.
Dünya: 1402-1413, Ege, Marmara, Karadeniz, Anadolu ve Rumeli. Renkler: sepya mürekkep, azurit, zinober, malakit, altın.
Hiçbirinde OLMAMALI: zambak (fleur-de-lis), arma ya da kalkan, top ya da top lombarı, Barok-Rokoko kıvrım,
Rönesans kubbesi, Gotik sivri kule, Japon ya da Çin resim üslubu, ağır 3B gölge, kahve lekesi.

1. gemi.kadirga.1.png (1536x1536)
   Düzelt: Bayraklar ve flamalar düz tek renk olsun (lacivert ya da zinober), üzerlerinde hiçbir işaret olmasın.
   Kıç kasarasındaki armalı kalkanları ve aralarındaki kıvrık çizgileri kaldır, yerlerine sade ahşap pano çiz.
   Baştaki altın "oo" işaretlerini ve ejder başına benzeyen süsü kaldır, yerlerine düz boya şeridi koy. Yelkenin
   altındaki mavi bulut lekelerini sil, yelken düz keten rengi olsun. Uzun alçak gövde, tek direk, latin yelken ve
   16 kürek aynen kalsın.
   OLMAMALI: harf, rakam, harfe benzer işaret, haç, arma, zambak, ejder başı, top lombarı, leke.

2. gemi.kadirga.2.png (1536x1536)
   Düzelt: Baştaki gövde şeridindeki kırmızı, harfe benzeyen işaretleri kaldır; şerit düz zinober ya da düz lacivert
   olsun. Direk tepelerindeki altın zambakları sade bir topuz yap. Kıç kasarasındaki pencere ızgarasını düz tahta pano
   yap. Kıçtaki büyük kıvrık oymayı alçak, sade bir bodoslama ile değiştir. İki direk, iki latin yelken, düz kırmızı
   flamalar ve kürekler aynen kalsın.
   OLMAMALI: harf, yazı, sahte Arapça, rakam, zambak, arma, haç, top lombarı, Barok oyma.

3. dalga.kume.1.png (1536x1536)
   Düzelt: Ortaçağ portolan ve minyatür üslubunda küçük deniz dalgası kümesi: üst üste 3-4 sıra yumuşak kemer ya da
   pul biçimli dalga çizgisi, tepelerde en fazla tek basit kıvrım. Kahverengi mürekkep çizgi, hafif azurit dolgu.
   40-120 px'te okunacak kalın, sade çizgi.
   OLMAMALI: Japon "Büyük Dalga" pençe kıvrımları ve parmaklı köpük, dalga çukurunda Fuji'ye benzer sivri tepe,
   kahve lekesi, mürekkep sıçraması.

4. dalga.kume.2.png (1536x1536)
   Düzelt: Portolan denizi gibi alçak, yatay dalga kümesi: yan yana tekrarlanan küçük yay ya da pul dalgaları, 3 sıra,
   tepeler yuvarlak ya da tek basit kıvrımlı. Kahverengi mürekkep kontur, çizgi dışına taşmayan açık azurit dolgu.
   OLMAMALI: pençe ya da tırnak biçimli dalga tepesi, Japon üslubu, çukurda sivri tepe, taşan sulu boya.

5. dalga.kume.3.png (1536x1536)
   Düzelt: Tek renk koyu sepya mürekkeple alçak deniz dalgası şeridi: düzenli tekrarlanan yay ya da pul dalgaları,
   altında 2-3 paralel dalgalı çizgi. Kalın ve koyu çizgi; 40 px genişlikte bile okunsun.
   OLMAMALI: parmaklı köpüklü kıvrık tepe, Japon "Büyük Dalga" kıvrımı, ince ve soluk çizgi.

6. sehir.buyuk.2.png (1536x1536)
   Düzelt: 1402 Bizans Konstantinopolis'i. Öndeki alçak dış sur ve arkasındaki kuleli yüksek iç sur (Theodosius kara
   surları gibi çift hat) aynen kalsın. Merkezde Ayasofya: geniş ve basık ana kubbe, kubbe eteğinde pencere sırası,
   iki yanda yarım kubbeler ve kalın payandalar, tuğla-taş bantlı sade cephe. Çevrede küçük kubbeli Bizans kiliseleri.
   İnce mürekkep çizgi; zemin çizgisi kenarlardan en az %5 içeride.
   OLMAMALI: hiçbir minare (sağdaki kalem minare tamamen kalksın), cami, üçgen alınlıklı ve pilastırlı cephe, yüksek
   kasnaklı Rönesans kubbesi, Gotik kule.

7. sehir.kale.2.png (1536x1536)
   Düzelt: Aynı surlu kasaba, köşe kuleleri ve kiremit çatılı evler kalsın. Merkezdeki kubbeyi fenersiz, alçak
   kasnaklı, kasnağında pencere sırası olan küçük bir Bizans kilise kubbesiyle değiştir (tepede küçük sade bir haç
   olabilir). Evlerde üst üste binen bozuk duvar ve pencere parçaları olmasın.
   OLMAMALI: fenerli dilimli kubbe, Gotik kule, top mazgalı ya da köşeli tabya, minare.

8. orman.kume.2.png (1536x1536)
   Düzelt: Akdeniz-Anadolu ağaç kümesi: 1-2 fıstık çamı (şemsiye biçimli, yassı geniş tepe), 1 servi, 1 zeytin. Koyu
   sepya mürekkep, kalın dış kontur, isteğe bağlı hafif malakit dolgu. Ağaçlar düz zeminde dursun; gövde dibinde en
   fazla kısa tek bir çim çizgisi. 40-120 px'te okunacak sade siluet.
   OLMAMALI: taşlı ya da çalılı toprak şeridi, kahverengi yıkama gölgesi, bonsai ya da Çin-Japon mürekkep resmi
   tarzında katmanlı çam, örümcek ağı gibi ince çizgi.
```

## PARTİ 13 (PR #392, `varlik/ham5/`)

Geldi, henüz denetlenmedi: oturan hükümdar minyatürleri (`minyatur.tahtta.1-3`), deniz hayvanları, deve kervanı,
ordugâh çadırları, yatay ve dikey çerçeve şeritleri. Madalyonlar (`varlik/harita/madalyon/`) bu minyatürler
denetlenene kadar geçicidir.
