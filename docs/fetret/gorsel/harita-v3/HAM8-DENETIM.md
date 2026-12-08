# FETRET · Grok PARTİ 16 harita süsleri denetimi (PR #403, `varlik/ham8/`)

Kaynak: PR #403 (`assets/fetret-gorseller-8`, `public/games/fetret/varlik/ham8/`), 36 dosya (1536x1536 PNG), üretim
tarihi 2026-12-07. PR #403 birleşmez: ham dosyalar yayına girmez. Bu denetim ham dalı yalnız okudu; o dala commit
atılmadı. Denetim sürüm 2'nin Faz 1'inde (tuval haritası) yapıldı.

Her dosyaya tam çözünürlükte ve harita boyunda (şehir çizimi 20-21 birim, kara süsü 28-46 birim, gemi 28-34 birim, dağ
damgası 30-46 birim) bakıldı. Bakılanlar:

- **Zemin.** Düz parşömen mi, kâğıt bölünüp saydam yapılabiliyor mu? Hepsi uygun (kenar şeridinden ölçülen kâğıt ikinci
  derece yüzeye bölünür; yöntem PARTİ 12 ve 13 ile aynı).
- **Çağ ve üslup.** 1402 için çağ dışı öge (klasik dönem kubbe ve kalem minare, Rönesans şehir planı, iki direkli
  gemi), Batı ya da Uzak Doğu üslubu, çocuk kitabı çizimi, kuşbakışı plan (haritadaki çizimlerin hepsi eğik bakıştır).
- **Harita boyunda okunurluk.** 20-46 birimde (telefonda 16-40 piksel) leke gibi mi kalıyor, biçimi okunuyor mu?

Çevirme: `scripts/fetret-ham8-donustur.py` (yöntem `fetret-ham4-donustur.py` ve `fetret-ham5-donustur.py` ile aynı).
Kâğıt saydam yapılır, kırpılır, küçültülür, WebP yapılır; gemi ve şehir çizimlerinin içi opak kalır (altındaki deniz ve
boya görünmesin). Dosya başına kaynak SHA-256, kesim kutusu ve not: `varlik/harita/sus/DONUSUM-ham8.json`.

## Özet

| Karar | Sayı | Dosyalar |
|---|---:|---|
| Kullanıldı | 14 | `gemi.kadirga.4`, `gemi.yelkenli.4`, `dag.kume.6`, `orman.kume.3`, `orman.kume.4`, `kervan.deve.2`, `ordugah.cadir.3`, `ordugah.cadir.4`, `sehir.han.1`, `sehir.koy.1`, `sehir.koy.3`, `sehir.hisar.3`, `sehir.liman.3`, `sehir.kale.6` |
| Geçti, yedekte (haritaya konmadı) | 9 | `dag.kume.8`, `dalga.kume.7`, `gemi.kadirga.5`, `gemi.yelkenli.5`, `orman.kume.5`, `sehir.cami.2`, `sehir.hisar.4`, `sehir.liman.4`, `sehir.buyuk.4` |
| Kullanılmaz (kullanıcı kararı) | 4 | `dag.kume.5`, `dag.kume.7`, `dalga.kume.8`, `sehir.han.2` |
| Kullanılmaz (bu denetim) | 9 | `dalga.kume.5`, `dalga.kume.6`, `hayvan.deniz.3`, `sehir.cami.1`, `sehir.kale.4`, `sehir.kale.5`, `sehir.koy.2`, `sehir.koy.4`, `sehir.buyuk.3` |
| **Toplam** | **36** | |

## Kullanılanlar

| Ham dosya | Çıktı | Haritada | Not |
|---|---|---|---|
| `gemi.kadirga.4` | `kadirga.webp` | İki kadırga: batıda Adriyatik-İyon açıkları ve Karadeniz'in doğusu | Kürekli, tek direkli, Latin yelkenli; kızıl flama. Kodla çizilen kadırganın yerine geçti (resim yoksa kod yine çizer) |
| `gemi.yelkenli.4` | `yelkenli-2.webp` | Karadeniz'in batısında | Tek direkli, kare yelkenli yuvarlak tekne (koka): Karadeniz ticaret yolu |
| `dag.kume.6` | `dag-6.webp` | Uzun, yatay sırtlarda `dag-4` ile dönüşümlü (6 damga) | Etekleri taramalı geniş sıradağ (3:1) |
| `orman.kume.3` | `orman-3.webp` | Yüksek ve kuzey ormanları (4 damga) | Köknar kümesi |
| `orman.kume.4` | `orman-4.webp` | Ova ve yayla ormanları (5 damga) | Yapraklı ağaç kümesi; ağaçların altındaki zemin lekesi alt kenarda yumuşakça silindi |
| `kervan.deve.2` | `kervan-2.webp` | Kara süsü: Sivas-Erzincan yolu | Üç develi kervan, iki binici. Yer yaklaşıktır |
| `ordugah.cadir.3` | `ordugah-3.webp` | Kara süsü: Bucak bozkırı, Tatar obası | Topak evler, tuğ, otlayan atlar |
| `ordugah.cadir.4` | `ordugah-4.webp` | Kara süsü: Çubuk ovası, boşalmış ordugâh (1402) | Dört çadır ve ocak. Ankara Savaşı'nın meydanı Çubuk ovasıdır; yer yaklaşıktır |
| `sehir.han.1` | `han.webp` | Kara süsü: Konya-Aksaray yolu, Sultan Hanı | Avlulu, burçlu Selçuklu kervansarayı (Sultan Hanı 13. yüzyıl yapısıdır; 1402'de ayaktadır) |
| `sehir.koy.1` | `koy-1.webp` | Kara süsü: Menteşe yöresi | Kiremit damlı, servili köy; küçük minare |
| `sehir.koy.3` | `koy-3.webp` | Kara süsü: Germiyan yaylası | Yamaç köyü, taş minare, bağlar |
| `sehir.hisar.3` | `sehir-hisar-3.webp` | Şehir çizimi: Ankara | Kayalık tepede iç kale ve sur |
| `sehir.liman.3` | `sehir-liman-3.webp` | Şehir çizimi: Gelibolu | Surlu liman şehri, mendirek ve kadırgalar (donanma üssü) |
| `sehir.kale.6` | `sehir-kale-6.webp` | Şehir çizimi: Selanik | Yamaca tırmanan surlar, kubbeli kilise |

14 WebP dosya, her biri 9-27 KB. Çevrilen her dosya haritada kullanılır (ölü dosya yok; test bunu denetler).

## Yerleşim kuralı: süs yazıya, sancağa ve sınıra binmez

Kullanıcı kuralı: "Süsler il yazılarının, sancakların ve sınırların üstüne binmesin."

- **Sınır, nehir, göl, şehir, dağ ve orman damgası, öteki süsler.** Üreticide (`scripts/fetret-harita-v3-uret.py`,
  `KARA_SUS`, `kara_damgalari`) statik olarak sağlanır: kara süsü sınır çizgisinden en az 2,5 birim, nehir yatağından
  1,5 birim, şehir noktalarından ve il adının yerinden uzakta, karanın ve çerçevenin içinde durur; iki süs arasında en
  az 6 birim vardır. Hedef yer uymazsa üretici 36 birim çevresinde arar; yer bulamazsa durur.
- **Yazılar ve işaretler.** Ekranda sabit boydadır: uzak görünümde haritada büyük yer kaplar. Telefonda bütün harita
  açıkken Osmanlı çekirdeğinde boş yer kalmaz (42 görünümde ölçüldü). Bu yüzden kara süsleri (kervan, ordugâh, han,
  köy) tuval haritasında döşemeye **pişmez**; çalışma anında, yazılar ve işaretler yerleştikten sonra çizilir. Süs,
  o görünümde hiçbir il ya da güç adına, şehir işaretine, sancağa, madalyona, orduya, kuşatma işaretine, pişmiş süse
  ve haritanın üstündeki kutulara değmiyorsa ve ekranda en az 16 piksel genişse görünür; yoksa gizlidir, yakınlaşınca
  çıkar. Dağ ve orman damgaları arazidir (döşemede kalır; yazı haleyle üstünde okunur). Gemiler, deniz yılanları,
  rüzgâr gülleri ve kartuş döşemededir ve yazı için engeldir (yazı onların üstüne yerleşmez).
- **SVG harita (`?harita=v3`).** Kara süsleri orada statiktir (`h3-damga-sus`); dönüş yolu olduğu için değiştirilmedi.
- **Kartuş.** Denetim sırasında bulundu: küçük telefonda (ölçek 0,40-0,57) Candar sancağı kartuşun alt kenarına 4-9
  piksel giriyordu. Kartuş 26 birim kuzeye alındı (alt kenarı Kastamonu'nun 78 birim kuzeyinde).

Testler: `scripts/fetret-harita-tuval.test.mjs` (sınır, nehir, şehir, pişmiş süs uzaklıkları),
`scripts/fetret-harita-tuval-browser.mjs` (altı ekran boyu, her yakınlık adımı, kaydırma, beş kip, dört şehzade: süs
hiçbir görünümde yazıya, işarete, orduya ya da kutuya değmez).

## Yedektekiler (geçti, haritaya konmadı)

| Dosya | Neden yedekte |
|---|---|
| `dag.kume.8` | Çapraz uzanan sırt: yalnız kuzeydoğu-güneybatı yönlü bir sıradağa uyar; damgalar dik basılıyor |
| `dalga.kume.7` | Akıntı çizgileri (mavi mürekkep): boğaz akıntısı için uygun; dalgalar şimdilik kodla çiziliyor |
| `gemi.kadirga.5` | Latin yelkenli kadırga, lacivert tekne: `gemi.kadirga.4` ile aynı işi görür, rengi haritada ağır kalıyor |
| `gemi.yelkenli.5` | İki direkli yelkenli: 1402 için sınırda (iki direkli tekneler 15. yüzyıl içinde yaygınlaşır); kullanılacaksa küçük boyda |
| `orman.kume.5` | Servi ve zeytin: Ege kıyısı için uygun; şu anki orman yerlerinde kullanılacak boşluk yok |
| `sehir.cami.2` | Çok kubbeli ulu cami, eğik bakış: Bursa Ulu Camii'ni (1399) andırır; minareleri klasik dönem kalem minaresi gibi, bu yüzden konmadı |
| `sehir.hisar.4` | Tepe kalesi: `sehir.hisar.3` ile aynı işi görür |
| `sehir.liman.4` | Koylu liman kasabası, yalnız çizgi: `sehir.liman.3` daha okunur |
| `sehir.buyuk.4` | Deniz kıyısında büyük surlu şehir, ortasında minare: 1402'de İstanbul Bizans'ındır, minare çağ dışı kalır. İstanbul vinyeti kodla çizilmeye devam ediyor |

## Kullanılmayanlar

Kullanıcı kararı (sürüm 2 ana planı): `dag.kume.5` (yastık gibi yuvarlak tepeler), `dag.kume.7` (üç ot yığını gibi
tümsek), `dalga.kume.8` (sarmal girdap rozeti), `sehir.han.2` (kuşbakışı çift avlulu han planı). Dönüştürme betiği bu
dört dosyayı reddeder (`YASAK`); test dönüşüm kaydında bulunmadıklarını denetler.

| Dosya | Neden |
|---|---|
| `dalga.kume.5` | Köpüklü, kıvrık tepeli dalga: Japon ağaç baskısı üslubu; portolan haritasına uymaz |
| `dalga.kume.6` | Üç sıra üsluplaştırılmış kıvrık dalga bloğu: Uzak Doğu deseni gibi; haritadaki ince su çizgileriyle uyuşmaz |
| `hayvan.deniz.3` | Gülümseyen, çocuk kitabı üslubunda balina: ortaçağ deniz canavarı değil |
| `sehir.cami.1` | Çok kubbeli büyük cami, iki yanda uzun kalem minare, cepheden: klasik dönem (16. yüzyıl) görünümü; 1402 için çağ dışı |
| `sehir.kale.4` | Düzgün altıgen planlı surlu kasaba: Rönesans ideal şehir planı; kırmızı kiremit ve mavi kubbe renkleri mürekkep üslubundan ayrılıyor |
| `sehir.kale.5` | Yuvarlak surlu kasaba, külahlı kuleler, doygun kırmızı ve mavi: Batı Avrupa kasabası görünümü |
| `sehir.koy.2` | Dik çatılı evler, taş köprü, tarla parselleri: Orta Avrupa köyü görünümü |
| `sehir.koy.4` | Kuyunun çevresinde tam daire dizilmiş evler: yapay düzen, kuşbakışı |
| `sehir.buyuk.3` | Kuşbakışı, iç içe halkalı tam daire şehir planı: haritadaki hiçbir şehre karşılık gelmez |

Yeniden çizim istenmedi: gereken her tür (gemi, dağ, orman, kervan, ordugâh, han, köy, şehir) için geçen çizim var.
