# FETRET · Grok PARTİ 13 harita çizimleri denetimi (PR #392, `varlik/ham5/`)

Kaynak: PR #392 (`assets/fetret-gorseller-5`, `public/games/fetret/varlik/ham5/`), 10 dosya, üretim tarihi 2026-12-05.
PR #392 birleşmez: ham dosyalar yayına girmez. Bu denetim ham dalı yalnız okudu; o dala commit atılmadı.

Her dosyaya tam çözünürlükte ve harita boyunda (madalyon 21 birim, kara süsü 32-46 birim, deniz süsü 54-62 birim, şerit
10 birim yükseklik) bakıldı. Bakılanlar:

- **Zemin.** Düz parşömen mi, renk-alfa (beyaz saydam) ile parşömenin üstüne çarpma gibi oturur mu? Kenar şeridinden
  ölçülen kâğıt, ikinci derece yüzeye bölündükten sonra en çok %2 iz bırakıyor (99. yüzdelik). Hepsi uygun.
  `minyatur.tahtta.2`'nin zemini ötekilerden turuncudur; bölme bunu siler.
- **Yazı ve çağ dışı öge.** Harf ya da harfe benzeyen iz, rakam, arma ve haç, modern süs (yıldız parıltısı, kıvrımlı
  hava çizgisi), 16. yüzyıl sonrası biçim.
- **Şerit dikişi.** İki şerit uç uca eklenince dikiş görünüyor mu?

Çevirme: `scripts/fetret-ham5-donustur.py` (yöntem `fetret-ham4-donustur.py` ile aynı). Kâğıt saydam yapılır, kırpılır,
küçültülür, WebP yapılır. Hükümdar minyatürleri yuvarlak kesilir, içi opak kâğıt tonudur. Dosya başına kaynak SHA-256 ve
kesim kutusu: `varlik/harita/sus/DONUSUM-ham5.json`, `varlik/harita/madalyon/DONUSUM.json`.

## Özet

| Karar | Sayı | Dosyalar |
|---|---:|---|
| Kullanıldı | 7 | `minyatur.tahtta.1`, `minyatur.tahtta.2`, `hayvan.deniz.2`, `kervan.deve.1`, `ordugah.cadir.1` (notla), `ordugah.cadir.2`, `cerceve.serit.yatay.1` (kırpılarak) |
| Geçti, ayrı dosya gerekmedi | 1 | `cerceve.serit.dikey.1`: yatay şeridin saat yönünün tersine 90° döndürülmüşüyle piksel piksel aynı; çizici yatay resmi döndürür |
| Yeniden çizilecek | 2 | `minyatur.tahtta.3`, `hayvan.deniz.1` |
| **Toplam** | **10** | |

## Kullanılanlar

| Dosya | Haritada | Not |
|---|---|---|
| `minyatur.tahtta.1` | Hükümdar madalyonu: dört şehzade ve Müslüman beylikler (Germiyan, Candaroğulları, Karaman, Aydın) | Sarıklı hükümdar minderde. Minderin iki ucu yuvarlak kesimin dışında kalır |
| `minyatur.tahtta.2` | Hükümdar madalyonu: Bizans, Sırbistan, Eflak | Taçlı hükümdar tahtta; tahtın oymaları dik dörtgen (sivri kemer yok) |
| `hayvan.deniz.2` | Deniz süsü: Karadeniz'in doğusu ve Akdeniz'de Kıbrıs'ın kuzeyi | Pullu deniz yılanı. Gemi, pusula, kartuş, deniz adı ve tarihî deniz yolundan uzakta; dalga ve sığlık noktaları altına girmez |
| `kervan.deve.1` | Kara süsü: Konya-Aksaray kervan yolu (Sultan Hanı yöresi) | Yer yaklaşıktır |
| `ordugah.cadir.1` | Kara süsü: Rumeli'de, Meriç ovasında otağ | Çadır bezindeki küçük çiçek motifleri harita boyunda kaybolur; flamalarda işaret yok |
| `ordugah.cadir.2` | Kara süsü: Bozok yaylasında Türkmen obası | Yer yaklaşıktır |
| `cerceve.serit.yatay.1` | Çerçeve şeridi (dört kenar; dikey kenarlarda döner) | Ham şeridin iki ucu bir yıldızı ortadan keser: olduğu gibi uç uca eklenince dikiş görünür. Tekrar birimi x 340-2902 (2562 px) kesilince iki uç aynı yıldızın ortasından geçer ve dikiş görünmez. Bant satırları 499-684 |

Kara süsleri az ve dağınıktır (üç tane, birbirinden en az 120 birim uzak). Şehir, il adı, göl, dağ ve ağaç damgasıyla
çakışmaz; yer uymazsa üretici çevresinde arar (`scripts/fetret-harita-v3-uret.py`, `KARA_SUS`).

Kodla çizilenlerin yerine geçenler: çerçeve şeridindeki yaldız çizgi ve azurit/zinober baklava nakışı (şerit resmi
yoksa kod yine çizer). Madalyonlar, portrelerden kesilen geçici madalyonların yerine geçti.

## Yeniden çizilecekler (Grok'a tek satır)

**Sonuç (8 Aralık 2026):** ikisi de geldi ve denetlendi (`../surum-2/YENIDEN-DENETIM.md`). `hayvan.deniz.1` (ham6
`yeniden/`) geçti: haritada Akdeniz'deki deniz süsü oldu (`sus/deniz-canavari.webp`). `minyatur.tahtta.3`'ün ham6'daki
çizimi zambak deseni ve haçlı asa yüzünden reddedildi; ham9'daki çizim geçti ve üçüncü madalyon oldu
(`madalyon/tahtta-3.webp`: Sırbistan ve Eflak).

| Dosya | Neden |
|---|---|
| `minyatur.tahtta.3` | Oturan hükümdar değil, göğüs portresi; gravür taraması (çapraz çizgi) minyatür üslubuna uymuyor |
| `hayvan.deniz.1` | Doğal çizim balina, çevresinde modern yıldız parıltıları ve kıvrımlı süs çizgileri var |

Yapıştırılacak satırlar:

```
minyatur.tahtta.3.png: Aynı taçlı hükümdar, göğüs portresi değil tam boy: tahtta oturur, minyatür üslubunda düz boya, çapraz tarama yok; zemin düz parşömen.
hayvan.deniz.1.png: Aynı balina, ortaçağ deniz canavarı gibi (pullu, yüzgeçli); çevresinde yıldız parıltısı ve kıvrımlı süs çizgisi olmasın; zemin düz parşömen.
```
