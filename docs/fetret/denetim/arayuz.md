# FETRET — Arayüz katmanı denetimi

Tarih: 2026-12-03 · Kapsam: `public/games/fetret/` (arayuz/*.js, stil.css, index.html, veri/harita.json, kullanıcıya metin üreten motor/*.js), `public/i18n/`, `scripts/fetret-harita-*.mjs`, `scripts/fetret-browser.mjs`.
Yöntem: kaynak dosyalar baştan sona okundu; depo **salt okunur** kullanıldı (depoya dosya yazılmadı, `npm install` çalıştırılmadı). Ölçümler başsız (headless) alındı: depoda `node_modules` yok ve `npx --no-install playwright` çalışmıyor, ama makinede Playwright'ın önbelleğindeki `chrome-headless-shell` (chromium_headless_shell-1234) vardı; bu ikili doğrudan CDP ile sürüldü (`araclar/olc.mjs`). Hiçbir pencere açılmadı; sunucu ve tarayıcı süreçleri kapatıldı.

Dosya yolları `public/games/fetret/` köküne göredir. Tam metin dökümü: [ui-metinleri.md](ui-metinleri.md). Ekran görüntüleri: `docs/fetret/denetim/goruntu/`. Ham ölçüm dosyaları ve yardımcı betikler denetim sırasında geçici klasörde üretildi, depoya alınmadı.

---

## 0. En önemli on bulgu

1. **Harita elle yazılmış ~960 köşeli, yalnız düz çizgili (M/L/Z) çokgenlerden oluşuyor.** Kaynak veri yok (Natural Earth, GeoJSON vb. yok); kıyılar ve sınırlar `scripts/fetret-harita-uret.mjs` içinde boylam-enlem olarak elle girilmiş. Sonuç köşeli, "ilk taslak" görünümlü bir harita (bkz. `goruntu/oyun-1440.png`).
2. **Deniz tek renk + tek bir 26×13 dalga deseni**; desenin zemine kontrastı 1,49:1, yani pratikte düz mavi. Derinlik, kıyı gölgesi, doku yok.
3. **Harita yazıları telefonda okunmuyor:** 390 px genişlikte il adı ekranda 8,1 px, ülke adı 7,2 px; 320×568'de 4,6 px ve 4,1 px (otomatik 2× yakınlaşmadan *sonra*). Yazılar yakınlaşmayla ölçeklenir, karşı-ölçekleme yok.
4. **Çalışma anında etiket çakışma denetimi yok.** Ölçülen çakışmalar: "Adriyatik × Arnavutluk ve Epir" (56×7 birim), "Amasya × sancak", "Marmara × sancak", "Sofya/Bursa/Sultanönü × şehir simgesi"; Sadakat/Gelir/Kale kiplerinde il adı ile alt satırı 18 ilin hepsinde 2 birim üst üste biniyor.
5. **Çeviri sıfır:** FETRET için EN ve PL metin yok; portal kataloğu bunu açıkça yazıyor ("Game in Turkish." / "Gra po turecku."). 1.424 arayüz dizesi + 246 kart (181.639 karakter) tamamen Türkçe; kapsam belgelerinde FETRET satırı bile yok.
6. **Portre, görsel, ses, animasyon yok.** SVG'de `image` ve `filter` sayısı 0; 31 aktör, 4 şehzade ve 246 kartın hiçbirinde resim yok. Bütün pencereler aynı kâğıt kutusu.
7. **Olay penceresi var ama ayırt edici değil:** `pencere-kart`, `pencere-esir`, `pencere-aktor`, `pencere-menu`, `pencere-soz`, `pencere-vakayiname` sınıflarının stil.css'te hiçbir kuralı yok. Muharebe sonucu için özel pencere yok; sonuç bir haber listesi olarak gelir.
8. **Telefon yerleşimi çalışıyor ama çok sıkışık:** yatay taşma yok (320/360/390/768'de `scrollWidth == clientWidth`), fakat 320×568'de panel gövdesine 170 px kalıyor ve Divan içeriği 1.514 px (9 ekran kaydırma); Saray 2.407 px.
9. **Terimler:** salma, ahit, ihsan, tertip, tedbir, ulufe, hatır, kip, tohum, yuva, huruç, metbu gibi sözcükler tanımsız; aynı kavram için üç ad kullanılıyor (gönül / bağlılık / sadakat; eylem hakkı / eylem puanı / divan eylemi; akçe / kese).
10. **Performans iyi, tek ağırlık kartlar:** ilk yüklemede 35 istek, 1.320.723 B ham / ≈319 KB gzip; bunun 612.734 B'si (gzip 108.768 B) `kartlar.json` ve giriş ekranı çizilmeden önce, peşin yükleniyor.

---

## 1. Harita

### 1.1 Teknoloji
- **Satır içi SVG**, çalışma anında DOM ile kurulur (`arayuz/harita.js:103-203`). Canvas, WebGL, görsel dosya, CSS arka plan resmi ya da SVG süzgeci yok (`harita.js:165-166` yorumu; ölçüm: `filter: 0`, `image: 0`).
- Kök: `<svg class="harita" viewBox="0 0 1200 900" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Rumeli ve Anadolu haritası">` (`harita.js:105`).
- Ölçülen düğüm sayısı (1440×900, oyun başı): SVG içinde **284 düğüm** (path 119, text 66, g 37, circle 18, rect 11, pattern 4). Bütün belge 442 düğüm; dolu Divan sekmesiyle 588.

### 1.2 Geometri verisi (`veri/harita.json`, 20.358 B)
- Üst alanlar: `gorunum [0,0,1200,900]`, `izdusum`, `iller` (18), `ulkeler` (20), `adalar` (8), `denizler` (5), `nehirler` (6), `bogazlar` (2), `denizYollari` (2), `gecilmez` (boş dizi).
- Her il: `{ yol, etiket:[x,y], sehir:{ad, nokta:[x,y]} }`. Her ülke: `{ ad, tur, yol, etiket }` (+ Bizans'ta `sehir`, Saruhan-Menteşe'de `etiketler`).
- `yol` bir SVG path dizesidir; **yalnız `M`, `L`, `Z`** komutları (denetçi başka komutu reddeder: `scripts/fetret-harita-denetle.mjs:24`). Eğri yok. Koordinatlar 0,1 birim hassasiyetinde.
- Toplam 52 yol, **959 köşe**; bunun 370'i 18 ilin (il başına ortalama ≈20 köşe).
- **Koordinat sistemi / izdüşüm:** eşit aralıklı silindirik (plate carrée türevi). Boylam 18,5–39,5 → x 0–1200; enlem 46,8–34,8 → y 0–900 (`scripts/fetret-harita-uret.mjs:17-27`, `harita.json` `izdusum.not`: "40-41. enlemde gerçek oran").

### 1.3 Nasıl üretildi
- `scripts/fetret-harita-uret.mjs` (617 satır). **Kaynak veri seti yok**: betik hiçbir dış dosya okumaz (yalnız il adları için `oyun_verisi.json`, satır 549); `natural|geojson|topojson|shapefile|osm|fetch` araması 0 sonuç verir.
- Yöntem: adlandırılmış düğümler `N` (satır 31-111, boylam-enlem elle yazılmış, yanında "Silivri", "Kilitbahir" gibi açıklamalar), sınır hatları `H` (satır 114-290, ara noktalar yine elle), çokgenler bu hatların birleşimi `ILLER` (292) / `ULKELER` (318); adalar `ADALAR` (364) doğrudan nokta listesi. Komşu çokgenler aynı hattı paylaştığı için boşluk/taşma olmaz.
- Etiket yeri üretimde hesaplanır: `etiketNoktasi` (satır 506-538) çokgen içinde, kenardan en uzak, kendi şehir noktasını örtmeyen kutuyu arar. Birkaç etiketin x'i elle düzeltilmiş (`ETIKET_X`, satır 424: Bosna 44, Trabzon 1158, Doğu 1128, Adriyatik 62).
- `scripts/fetret-harita-denetle.mjs` (520 satır) tutarlılık denetler: il kümesi oyun verisiyle aynı mı, yol geçerli mi, çokgenler taşıyor mu, ortak kenar = komşuluk listesi mi, saray-il komşulukları, deniz yolları, etiket/şehir noktası çokgenin içinde mi, boğazlar (satır 222-410). **Etiketlerin birbirine çarpmasını denetlemez.**
- Karar günlüğü bunu doğruluyor: "Harita elle değil, boylam-enlem düğümlerinden üreten bir betikle çizilir" (`docs/fetret/KARAR_GUNLUGU.md` K-22). Pratikte düğümlerin kendisi elle girilmiştir.

### 1.4 Katmanlar (çizim sırası, alttan üste — `harita.js:126`)
| # | Katman | İçerik | Kaynak |
|---|---|---|---|
| 1 | `deniz` | tüm görünümü kaplayan tek `rect`, `fill="url(#ft-deniz)"` | harita.js:131 |
| 2 | `kiyi` | bütün kara yollarının birleşimi iki kez çizgiyle (9 px %22 ve 4 px %30 açık mavi "hale") + rüzgâr gülü | harita.js:167-169; stil.css:810-825 |
| 3 | `ulke` | 20 komşu ülke çokgeni | harita.js:136-151 |
| 4 | `ada` | 8 ada | harita.js:172 |
| 5 | `il` | 18 il (tıklanır) | harita.js:184-193 |
| 6 | `nehir` | 6 kırık çizgi (Tuna, Meriç, Vardar, Sakarya, Kızılırmak, Fırat) | harita.js:173 |
| 7 | `yol` | 2 boğaz çizgisi, 2 deniz yolu (kesikli) | harita.js:176-178 |
| 8 | `doku` | kâğıt lifi deseni (`ft-doku`, %50) + çift altın cetvel | harita.js:170-171 |
| 9 | `sehir` | il başına bir şehir simgesi (payitahtta kubbeli) + İstanbul simgesi | harita.js:53-79, 195-197 |
| 10 | `isaret` | yalnız `arazi === "dag"` illerde tek dağ işareti | harita.js:95-97, 194 |
| 11 | `yazi` | deniz, ülke, il adları ve il alt satırı | harita.js:132, 150, 163, 198-200 |
| 12 | `ordu` | sancaklar, kuşatma halkaları, sürgün sancakları | harita.js:331-371 |
| 13 | `secim` | seçili ilin altın çerçevesi | harita.js:328-329 |

### 1.5 Deniz (tam olarak)
- Zemin `#2d6f86` (`.deniz-zemin`, stil.css:618; aynı renk `.harita-bolmesi` arka planı, stil.css:594).
- Desen `ft-deniz`: 26×13 birimlik karo, içinde tek bir çift kemerli çizgi `M0 13 Q6.5 1 13 13 Q19.5 1 26 13` (`harita.js:109`), çizgi `#63a3b6`, 1 px, opaklık 0,55 (`.deniz-pul`, stil.css:622-627). Hesaplanan kontrast **1,49:1** — desen uzaktan görünmez.
- Kıyı "halesi" iki yarı saydam çizgidir (yukarıda). Derinlik geçişi, kıyı gölgesi, sığlık, akıntı çizgisi, eğimli dolgu yok.
- Deniz adları: 5 etiket, 15 px italik, harf aralığı 0,22em, `#d4ebf0` %85 (stil.css:936-943); kontrast ≈3,76:1.

### 1.6 Etiketler
- İl adı: `veri.bolge[id].kisa`, üretimde hesaplanan `il.etiket` noktasında, 12,5 px kalın, açık kontur (`harita.js:198`; stil.css:905-911). Alt satır (`yazi-il-ek`) aynı x, y+11, 9,5 px (`harita.js:199`; stil.css:913-918).
- Ülke adı: 11 px italik; saray türünde 12 px kalın (stil.css:920-934). Saruhan-Menteşe iki ayrı etiket taşır.
- **Şehir adları çizilmez**: `il.sehir.ad` veride var (Edirne, İzmit, Balıkesir…) ama yalnız İstanbul yazılır (`harita.js:163`). İl "Kocaeli", şehir "İzmit"; il "Karesi", şehir "Balıkesir"; il kısa adı "Sultanönü" (kimlik `eskisehir`) — şehir simgesinin hangi şehir olduğu ekranda yazmaz.
- **Çakışma yönetimi:** yalnız üretimde, yalnız etiketin kendi çokgenine sığması ve kendi şehir noktasına basmaması için. Çalışma anında hiçbir çakışma/öncelik/gizleme mantığı yok; sancaklar şehir noktasının soluna sabit ofsetle konur (`harita.js:343`: `x - 30 - i*28, y - 9`) ve etiketi örtebilir.
- Ölçülen çakışmalar (1440×900, siyasi kip): yazı-yazı 1 (Adriyatik × Arnavutluk ve Epir); yazı-simge 5 (Marmara × sancak, Sofya × şehir, Bursa × payitaht, Sultanönü × şehir, Amasya × oyuncu sancağı). Sadakat kipinde 9, Gelir ve Kale kiplerinde 19 yazı-yazı çakışması (il adı ile alt satırı her ilde 2 birim biniyor).
- Yakınlaşmada yazı boyu sabit kalmaz (SVG ile birlikte ölçeklenir). Ekrandaki gerçek boylar: 1440'ta il 10,4 px / ülke 9,1 px; 768'de 11,3 / 9,9; 390'da 8,1 / 7,2; 360'ta 7,5 / 6,6; 320×568'de 4,6 / 4,1.

### 1.7 Harita kipleri (`harita.js:5-10`, renkler `287-303`)
| Kip | Dolgu | Alt satır |
|---|---|---|
| Siyasi | sahibin rengi kâğıt rengiyle %42 karıştırılır (`karistir(renk, "#e9d9b4", 0.42)`); sahipsiz `#cbbd9a`; dış güç sahibi `DIS_GUC_RENGI` (bizans `#7a4a8c`, eflak `#8c6a3f`, sirbistan `#5f7f8c`, diğerleri `#777777`) %45; ayaklanma `ft-asi` çapraz şerit deseni | ayaklanan adı ya da dış sahip adı |
| Sadakat | 15 → `#a8392b`, 45 → `#d8b65a`, 80 → `#4f8a4a` doğrusal; beysiz il `#d9cfae` (benim) / `#cfc6ad` | "Bey adı + sayı" |
| Gelir | 1 → `#e6dcc0`, 5 → `#d9b65c`, 10 → `#a8741f` | "N akçe · yıkım N" |
| Kale | 0 → `#e3d6b6`, 2 → `#b9a988`, 4 → `#6f6a66` | "sur N · huzursuz N" |
- Lejant yalnız siyasi kipte dört şehzadenin renk noktasını gösterir; diğer kiplerde **renk cetveli yok**, yalnız bir açıklama cümlesi (`uygulama.js:549-555`).
- Sadakat cetveli kırmızı-yeşil; renk körlüğü için ikinci bir ipucu yalnız alt satırdaki sayı.
- `kok.setAttribute("data-mod", mod)` yazılıyor (`harita.js:306`) ama stil.css'te `data-mod` seçicisi yok.

### 1.8 Kaydırma / yakınlaştırma / dokunma (`harita.js:205-285`)
- viewBox değiştirilerek yapılır (transform değil). Sınır: 1× – 4× (`gw/4`, satır 209); taşma engellenir (`sinirla`).
- Fare tekeri: imleç merkezli ×1,2 (satır 230-237, `passive:false`). Düğmeler: ×1,4, ×1/1,4, "Haritanın tamamı" (`uygulama.js:548`).
- Pointer Events: tek parmak sürükleme (6 px eşik, sürükleme sonrası tıklama yutulur, satır 278), iki parmak kıstırma (satır 244-259). `touch-action: none` (stil.css:608).
- Yok: atalet, animasyonlu geçiş, çift dokunuşla yakınlaşma, klavyeyle kaydırma, mini harita, ile tıklayınca ortalama. `odakla()` yalnız oyun açılışında, dar ekranda bir kez çağrılır (`uygulama.js:427-434`); listeden il seçmek haritayı oraya götürmez.
- Dar ekran açılışı: `window.innerWidth < 900` ise 2× yakınlaşıp oyuncunun iline odaklanır (`uygulama.js:427`).
- Klavye: iller `tabindex="-1"` (`harita.js:187`) — Sekme ile ulaşılamaz; saray ülkeleri `tabindex="0"`.

### 1.9 Ordu sancakları ve işaretler
- Sancak: direk + çatal uçlu bez (şehzade rengi) + altın alem + koyu kutuda asker sayısı (`sancak()`, `harita.js:39-51`); oyuncununki altın-kahve kutu (stil.css:980). Aynı ilde birden çok ordu 28 birim sola dizilir.
- Kuşatma: şehir çevresinde kesikli halka + kırmızı ilerleme yayı (`harita.js:349-355`). `kusatmada` sınıfı ile eklenir (satır 315) ama **stil.css'te `.kusatmada` kuralı yok**.
- Sürgün/rehine: ev sahibi ülke etiketinin altında küçük sancak (`harita.js:361-371`); `sancak-surgun` sınıfının da stili yok. Ev sahibi ülkenin sınırı kırmızı olur (`.ulke-konuk`, stil.css:650).
- Hedef vurgusu: sefer hedefi koyu kırmızı kesikli, intikal hedefi açık noktalı kenar (stil.css:679-690); tehdit altındaki il kırmızı kalın kenar (stil.css:2499).

### 1.10 Kimlik listeleri
**İller (18):** `edirne`, `gelibolu`, `filibe`, `sofya`, `nigbolu`, `silistre`, `uskup`, `serez`, `selanik`, `tirhala` (Rumeli) · `bursa`, `kocaeli`, `karesi`, `eskisehir` (ekranda "Sultanönü"), `bolu`, `ankara`, `amasya`, `sivas` (Anadolu).

**Ülkeler (`ulkeler`, 20):**
| id | Ad | tur |
|---|---|---|
| bizans | Bizans (+ şehir: İstanbul) | saray |
| sirbistan | Sırbistan | saray |
| eflak | Eflak | saray |
| germiyan | Germiyan | saray |
| candar | Candaroğulları | saray |
| karaman | Karaman | saray |
| aydin | Aydın | saray |
| saruhan_mentese | Saruhan ve Menteşe (iki etiket) | saray |
| dulkadir | Dulkadir | saray |
| macaristan | Macaristan | cevre |
| bosna | Bosna | cevre |
| arnavutluk | Arnavutluk ve Epir | cevre |
| atina | Atina Dükalığı | cevre |
| bogdan | Boğdan | cevre |
| altinordu | Altın Orda ve Kırım | cevre |
| trabzon | Trabzon | cevre |
| dogu | Doğu beylikleri | cevre |
| memluk | Memlûkler | cevre |
| hamid_teke | Hamid ve Teke | cevre |
| mora | Mora | cevre |

`saray` = tıklanabilir, sürgüne ev sahibi olabilen güç (kesikli kenar, `tabindex=0`); `cevre` = yalnız dekor. **Adalar (8):** Girit, Rodos, Sakız (`sahip: ceneviz`), Midilli, Limni, İmroz, Ağrıboz (`sahip: venedik`), Kıbrıs — `sahip` alanı çizimde kullanılmaz (`harita.js:172`). **Denizler:** Karadeniz, Ege Denizi, Akdeniz, Marmara, Adriyatik.

---

## 2. Ekran yapısı

### 2.1 Ekranlar (`body[data-ekran]`)
| Değer | Ne | Kaynak |
|---|---|---|
| `yukleniyor` | statik HTML: "1402 – 1413 / FETRET / Yükleniyor…" | index.html:12-18 |
| `giris` | amblem, başlık, tanıtım paragrafı; düğmeler: Devam et (varsa son kayıt özeti), Yeni oyun, Kayıtlar, Nasıl oynanır, Kaynakça, "← Oyunlar" (yalnız çerçeve dışında), dipnot sayımları | uygulama.js:311-349 |
| `yeni` | "Şehzadeni seç": 4 şehzade kartı + Kip (Tarihî/Alternatif) + Zorluk (3) + Tohum girdisi + "{ad} ile başla" | uygulama.js:357-402 |
| `oyun` | üst çubuk · harita · sağ panel · alt çubuk | uygulama.js:407-439 |
- `data-ekran` değeri stil.css'te hiç kullanılmıyor (yalnız test kancası).
- **Şehzade seçimi var**: kart başına renk bandı, ad, "Yolu: kolay/…", tanıtım, "N il · N bölük · N akçe", 4 meşruiyet mini çubuğu, özellik etiketleri (açıklama yalnız `title`) (`uygulama.js:361-378`). Portre yok.
- **Zorluk var**: Çelebi (kolay) / Şehzade (olağan) / Padişah (zor); açıklama gelir çarpanlarından üretilir (`uygulama.js:393`). Varsayılan: mehmed, tarihî, şehzade (`uygulama.js:359`).
- URL ile doğrudan giriş: `?sehzade=&mod=&zorluk=&tohum=` (`uygulama.js:730-743`).

### 2.2 Üst çubuk (`ustCubuguCiz`, uygulama.js:489-523)
Menü düğmesi · zaman ("Güz 1402", ilerleme çubuğu, "Mevsim 1/44"; ipucu: kip + zorluk) · şehzade adı + hâli · akçe (+ net; ipucu: gelir ve gider dökümü) · asker "/ tavan" (ipucu: ücretli, tavan, bezginlik) · varsa kırmızı tehdit sayacı · 4 meşruiyet (simge, ad, 40/60 işaretli çubuk, sayı; ipucu: son 7 değişim nedeniyle).

### 2.3 Harita üstü araçlar (uygulama.js:545-557)
Kip düğmeleri (Siyasi/Sadakat/Gelir/Kale), yakınlaş/uzaklaş/tamamı, sol altta lejant. Bildirimler (en çok 2 satır, kendiliğinden kaybolur) haritanın altında (`uygulama.js:164-173`; stil.css:2230).

### 2.4 Sağ panel sekmeleri (`SEKMELER`, sekmeler.js:7-16)
| Sekme | Gösterdiği | Eylemler |
|---|---|---|
| **Divan** (sekmeler.js:115-283) | Tehdit listesi (en çok 4); vadesi yaklaşan sözler; ilk iki mevsim "Bu mevsim ne yapabilirsin?" rehberi; **Ordu** grubu (asker/tavan, duruş, sefer hedefleri güç oranıyla, hücum, akın, "Yürüt:" intikal düğmeleri); **Divan** bölümü (3 eylem pipi) → **Hazine ve asker** (salma, asker yaz, ücretli asker, taraftar topla), **Taht ve yol** (divan kur, hükümdarlık ilanı, kaçış, saray değiştir); **Siyasetler** (8 siyaset, 3'ü yürürlükte olabilir). Bekleyen karar varsa yalnız "Önce önündeki kararı ver." + "Kararı aç". | durus, sefer, hucum, akin, intikal, vergi, asker, ucretli, taraftar, divan, ilan, siginma, kacis, siyaset |
| **İller** (286-338) | Seçili ilin ayrıntısı (sahip, yaka, arazi, gelir, insan gücü, sur /4, huzursuzluk /10, yıkım /5, eserler, bey ve bağlılığı, ordular, kuşatma, savunan garnizon dökümü) + "Senin illerin" + "Öbür iller" listeleri | imar (vakıf, han, sur), o ile sefer/intikal/hücum |
| **Saray** (341-392) | 4 divan makamı (açılır listeyle atama) + kişiler 6 grupta: Vezirler ve kullar, Beyler, Uç beyleri, Ulema, Tüccarlar, Komşu güçler (31 aktör); her satırda taraf, bağlar, bağlılık sayısı ve eşik çizgili çubuk; Ölenler | ata, lutuf ("İhsan"), elci (Hediye/Ahit/Evlilik); satıra basınca aktör penceresi |
| **Kardeşler** (401-450) | Kendi özetin + 3 kardeş kartı: durum, il, asker, güç payı, "sana kini", 4 meşruiyet mini çubuğu, ahit ve süresi, "Tarihte" açılırı | ahit öner (kabul/ret öngörüsü rozetiyle), iade, infaz, saliver |
| **Tertip** (453-490) | Kurulu tertipler (/2): ilerleme çubuğu, mevsimlik hız, açığa çıkma ve tutma olasılığı, suç ortakları; yeni tertip (5 tür, açılır); tedbir düzeyi | tertip, tertipUygula, tertipBirak, tedbir |
| **Hedefler** (493-513) | Şehzadeye özgü hedefler (toplam 32, şehzade başına 8): ad, durum rozeti (tamamlandı/açık/kilitli), tarih etiketi, açıklama, ödül rozetleri, önkoşul | — (salt bilgi) |
| **Defter** (516-537) | Hazine (akçe, net, gelir/gider dökümü); oyun sayaçları; Söz defteri; Vakayiname düğmesi; yıl sonu tabloları; "Tarihte öyle olmamıştı" sapma listesi; kip/zorluk/tohum; Kaynakça | söz tut (akçe gönder), vakayiname, kaynakça |
| **Günlük** (548-567) | 5 süzgeç (Hepsi, Savaş, Saray, Kardeşler, Dünya ve olaylar); mevsime göre gruplu, yapışkan başlıklı kayıt listesi; 120'şer + "Daha eski kayıtlar" | süzgeç |
Başka sekme yok (8 sekme). Sekme sayacı yalnız Tertip'te hazır tertip sayısını gösterir; `kardesler` sayacı hep 0 (`uygulama.js:575`).

### 2.5 Alt çubuk (uygulama.js:525-543)
Son günlük satırı (tek satır, kırpılır, tıklayınca Günlük; dar ekranda gizli) · 3 eylem pipi + ordu hakkı bayrağı (yalnız `title`) · ana düğme: "Mevsimi bitir" / "Bekleyen karar (N)" (kırmızı) / "Sonucu göster".

### 2.6 Pencereler (`pencereKatmani`, pencereler.js:9-65)
Aynı anda tek pencere; `role="dialog" aria-modal`, odak tuzağı, Esc ve perdeye tıklama (kapatılabilenlerde), kapanınca odağı geri verir. Her pencerede aynı bezeme şeridi.
| Pencere | Kapatılabilir | İçerik | Kaynak |
|---|---|---|---|
| **Olay kartı** | hayır | tema simgesi + adı, zaman, tarih etiketi; başlık; metin; seçenek düğmeleri (etki rozetleri, zar olasılıkları, "tarihte olan/alternatif"); "Kaynak ve tarih notu" açılırı; alt: "Nasıl oynanır", "Önce haritaya bak" | pencereler.js:80-118 |
| **Esir kararı** | hayır | Boğdur / Zindana kapat / Salıver, motor öngörüsünden bedel rozetleri | 128-160 |
| **Ahit teklifi** (Kırşehir dâhil) | hayır | Kabul et / Reddet + bozma bedeli | 172-203 |
| **Sefer tahmini** (muharebe öncesi) | evet | hüküm satırı, güç oranı, iki tarafın kalem kalem dökümü, uyarı notları; Vazgeç / onay | 208-235 |
| **Haberler** (mevsim sonu ve sefer/akın sonrası) | evet | önce seni ilgilendirenler, "Öbür saraylardan N haber" açılırı, varsa yıl tablosu, karakter sesi, yıl bölümü; "Devam" | 264-285; uygulama.js:611-613, 685 |
| **Sonuç** (oyun sonu) | hayır | "Taht senin / Yolun sonu / Fetret sürüyor", son kayıt, ölüm ayrıntısı, kapanış anlatısı, sayaçlar, sapmalar; Vakayinameyi oku / Günlüğü oku / Yeni oyun | 326-353 |
| **Aktör** | evet | taraf, bağlılık (hedef), karakter sesi, profil (çıkarı/korkusu/hırsı/hafızası), beceriler, özellikler, "Sana bağlılığı neden böyle?" dökümü, **Söz ver** bölümü, eşik dipnotu, "Tarihte kimdi?"; alt: o kişiye eylemler | 356-388 |
| **Yardım** | evet | 12 başlıklı uzun metin | 391-414 |
| **Kaynakça** | evet | sıralı kaynak listesi | 417-431 |
| **Menü** | evet | kayıt yuvaları (kaydet/yükle/sil), dosyaya indir/yükle, 2 ayar, yardım | uygulama.js:223-288 |
| **Söz onayı** | evet | kâtibin yorumu, vade, sonuçlar | anlati.js:361-378 |
| **Vakayiname** | evet | yıl bölümleri, kapanış, sapma; Kopyala / Metin olarak indir | anlati.js:315-338 |
- **Muharebe sonucu penceresi yok**: sonuç, "Seferden haber"/"Akından haber" başlıklı haber listesidir. Savaş animasyonu, kayıp dökümü tablosu, komutan gösterimi yok.
- **Mevsim sonu özeti**: haberler penceresi (ayarla kapatılabilir, `uygulama.js:269-272`). Sayısal "bu mevsim ne değişti" özeti (gelir, asker, meşruiyet farkı) yok; yalnız yaz sonunda dört kardeş tablosu.

### 2.7 İpuçları ("neden değişti" dökümleri)
- Özel ipucu sistemi: `.ipuclu` öge + `__ipucu`; farede 220 ms, dokunmatikte düğme/yol için 480 ms basılı tutma, diğerlerinde dokunma; odakta klavyeyle de açılır (`uygulama.js:112-159`).
- Dökümler: meşruiyet (son 7 değişim: mevsim, neden, ±; `uygulama.js:475-487`), mevsimlik gelir ve gider (`508`), ordu (`513`), il (`441-457`), ülke (`459-473`), salma tahmini, ücretli asker açıklaması (`sekmeler.js:167-177`), aktör bağlılık dökümü (pencere), garnizon dökümü, sefer güç dökümü.
- Bunun yanında **yerel `title` öznitelikleri** kullanılıyor ve dokunmatikte hiç görünmez: harita kipi açıklaması (`uygulama.js:547`), özellik açıklamaları (`uygulama.js:376`, `pencereler.js:380`), duruş açıklaması (`sekmeler.js:148`), kin açıklaması (`sekmeler.js:424`), kalan eylem ve ordu hakkı (`uygulama.js:540`), tarih etiketleri (`parcalar.js:237-239`), ada/nehir/boğaz adları (SVG `<title>`).

### 2.8 Öğretici / ipuçları
- Etkileşimli öğretici yok. İlk iki mevsimde Divan'ın başında 3 maddelik rehber kutusu (`sekmeler.js:257-275`), "Nasıl oynanır" penceresi (12 bölüm, salt metin) ve karar pencerelerinden yardıma geçiş düğmesi var. Vurgu, ok, adım adım yönlendirme, ilk kullanım işaretleri yok.

### 2.9 Anlatı (anlati.js)
- Uç: `/api/ai/fetret` (GET yoklama, POST yazı; 12 sn / 6 sn zaman aşımı; 3 ardışık hatada 5 dk ara; `anlati.js:7-11`). Her isteğin hazır şablon karşılığı var; sunucu kapalı/erişilemezse oyun şablonla sürer. Gelen yazı motorda yeniden denetlenir (`anlati.js:101`).
- Yüzeyler: karakter sesi (aktör penceresi, mevsim haberleri), yıl bölümü, kapanış, "tarihte öyle olmamıştı", serbest yazıyla **söz** (kâtip yorumu → onay penceresi), vakayiname penceresi. Kaynak rozeti: "yapay zekâ kalemi" / "hazır metin".
- Statik sunucuda uç 404 verir; konsola "Failed to load resource" hatası düşer (ölçümde her sayfada 1-2 kez). Oyun etkilenmez.

---

## 3. Çok dillilik (TR / EN / PL)

**Sonuç: FETRET yalnız Türkçedir. EN kapsamı %0, PL kapsamı %0.** Kanıtlar:

1. `index.html` yalnız `stil.css` ve `arayuz/uygulama.js` yükler; `<html lang="tr">` (index.html:2). Öbür oyunların yüklediği `/i18n/tlab-i18n.js`, `/i18n/boot.js`, `/i18n/pl-body.js` FETRET'te **yok** (karşılaştırma: `public/games/apartman/index.html:9,13`, `amiral-batti/index.html:9-14`, `esik/index.html:8`).
2. `arayuz/` ve `motor/` içinde `i18n`, `tlabI18n`, dil seçimi araması boş; bütün metinler kaynakta Türkçe dize sabitidir.
3. `public/i18n/pl/` klasöründe 18 oyun sözlüğü var; `fetret.json` yok.
4. `public/i18n/tlab-i18n.js` içinde FETRET yalnız dört yerde, portal kataloğu için geçer ve dili açıkça söyler: satır 583 "…Game in Turkish.", 637 "…Gra po turecku.", 668 ve 715 (kaynaklar sayfası). Aynısı `src/lib/i18n.ts:261-264, 312`.
5. `docs/INTERACTIVE_LANGUAGE_I18N_COVERAGE.json` 20 oyun listeler; **`fetret` kaydı yok**. `docs/TARIKLAB_PL_COVERAGE.md` içinde "fetret" geçmiyor.
6. Test: `scripts/fetret-browser.mjs:169` yalnız `document.documentElement.lang === "tr"` olduğunu doğrular; bağlam `locale: "tr-TR"` (satır 88, 146). FETRET için eksik anahtar / çeviri kapsamı testi yok. `scripts/absolute-i18n-closure.test.mjs` ve `scripts/i18n-layer.test.mjs` içinde "fetret" geçmiyor.

**Portalın mevcut düzeneği (başka oyunlarda):** EN, `tlab-i18n.js` + `boot.js` ile DOM metin değişimi (MutationObserver, Türkçe kaynağa anahtarlı ifade sözlüğü); PL, `pl-body.js` ile görünen metne anahtarlı `/i18n/pl/<oyun>.json` (`docs/TARIKLAB_PL_COVERAGE.md:13-22`). FETRET bu düzeneğe bağlı değil.

**Çevirinin hacmi ve yapısal engeller:**
- 1.424 tekil arayüz/motor/veri dizesi (`ui-metinleri.md`) + 246 kart: başlık 4.809, gövde 52.834, 708 seçenek 33.677, 197 zar metni 9.862, kaynak notu 80.457 karakter (toplam 181.639) + aktör profilleri 3.746 karakter + `tarih_verisi.json` notları.
- **Dinamik dizeler çevrilmemiş ve çevrilmesi zor:** motor cümleleri Türkçe hâl ekiyle birleştirilir (`motor/dil.js`: `iHali`, `eHali`, `inHali`, `daBaglaci`); örnek kalıplar `{…}, kardeşi {…} {…}.` (`motor/kardes.js:151`), `{…} {…}salma saldı` (`motor/eylemler.js:368`). DOM metin değişimiyle (görünen metne anahtarlı sözlük) bu cümleler eşlenemez; şablon düzeyinde yeniden yazım gerekir.
- Sayı biçimi sabit: `toLocaleString("tr-TR")` (`parcalar.js:58`), yüzde `%35` biçimi (`parcalar.js:66`), `toLocaleLowerCase("tr")` çağrıları.
- Günlük kayıtları **metin olarak kayda yazılır** (`durum.gunluk[].metin`); dil sonradan değişse eski kayıtlar Türkçe kalır.
- Anlatıcı yalnız Türkçe yazar ve motor denetimi Türkçe olmayan çıktıyı reddeder (`motor/anlati-istem.js:63`, `motor/anlati.js:285-291`).

---

## 4. Mobil / duyarlı davranış (stil.css)

### 4.1 Kırılım noktaları
| Koşul | Değişiklik | Satır |
|---|---|---|
| varsayılan (≥900 px) | ızgara: üst / harita + panel (`clamp(340px, 31vw, 440px)`) / alt; sekmeler 4×2 ızgara | 402-407, 1084-1091 |
| `max-width: 899px` | tek sütun: üst, harita `minmax(200px, 40dvh)`, panel, alt; gövde 14,5 px; meşruiyet 4 sütun tam satır; sekmeler yatay kaydırmalı şerit (kaydırma çubuğu gizli); alt haber gizli; pencere alta yaslı; yalnız son bildirim | 2266-2381 |
| `≤899px` + yatay + `max-height: 520px` | harita ve panel yan yana 42/58; meşruiyet adları görsel olarak gizli | 2384-2416 |
| `max-width: 380px` | meşruiyet adı 0,6rem | 2419-2428 |
| `max-width: 340px` | meşruiyet adı 0,54rem | 2430-2435 |
| `≤899px` + dikey + `max-height: 660px` | harita `minmax(150px, 30dvh)` | 2437-2441 |
Tablet için ayrı düzen yok: 768 px'te telefon düzeni (tek sütun) kullanılır.

### 4.2 Ölçülen yerleşim (başsız Chromium)
| Görünüm | Üst çubuk | Harita | Panel gövdesi | Alt | Yatay taşma |
|---|---|---|---|---|---|
| 320×568 | 117 | 170 | 170 | 58 | yok |
| 360×740 | 117 | 296 | 217 | 58 | yok |
| 390×844 | 117 | 338 | 279 | 58 | yok |
| 768×1024 | 86 | 410 | 418 | 58 | yok |
- `documentElement.scrollWidth > clientWidth` giriş, yeni oyun, oyun (pencereli/penceresiz), 7 sekme, menü, aktör ve haber pencerelerinde **hiçbir genişlikte doğru çıkmadı**. Bilinçli tek yatay kayan öge sekme şeridi (691 px içerik). Tek küçük sapma: 320'de Hedefler sekmesinde panel gövdesi 324/320 (4 px).
- Dikey sıkışma asıl sorun: 320×568'de Divan içeriği 1.514 px / görünen 170 px; Saray 2.407 px; aktör penceresinin gövdesi 1.228 px / 171 px. 390×844'te Divan 1.345 / 279.
- 320'de harita kip çubuğu, üç yakınlık düğmesi, lejant ve bildirim 170 px'lik haritanın büyük kısmını örter (`goruntu/divan-320.png`).

### 4.3 Yazı boyları
- Taban 15 px (gövde, stil.css:32), dar ekranda 14,5 px (2267). Tek yazı ailesi: `--yazi: "Iowan Old Style", "Palatino Linotype", Palatino, "Book Antiqua", "Noto Serif", Georgia, serif` (stil.css:15). **Web yazı tipi yok** (`@font-face` 0); cihaza göre Iowan / Palatino / Noto Serif / Georgia arasında değişir, ölçü ve görünüm platformlar arası tutarsız olur.
- En küçük tanımlı boylar: `.mesruiyet-ad` 0,54rem ≈ **8,6 px** (≤340 px; ölçüldü), 0,6rem ≈ 9,6 px (≤380), 0,68rem ≈ 10,9 px (≤899); `.sekme-sayac`, `.etiket` 0,72rem; `.ust-zaman small`, `.yil-tablosu th`, `.anlati-kaynak` 0,74rem; `.bilgi span`, `.sayac span`, `.ust-sehzade small` 0,76rem (≈11-11,8 px).
- Harita yazıları (SVG birimi): il 12,5; alt satır 9,5; ülke 11; saray 12; şehir 11; deniz 15; sancak sayısı 10 — ekrandaki karşılıkları §1.6'da.

### 4.4 Dokunma hedefleri
- 44 px: `.dugme` (137), `.dugme-simge` (180-181), `.eylem` (1189), `.il-satiri`, `.tehdit`, `.grup-baslik`, `.onay`, dar ekranda `.sekme` (2327), `.secenek` 48 px (2031).
- 44'ün altı (ölçüldü): `.mod-dugme` 36 / dar ekranda 34 px yükseklik, 45 px genişlik; harita yakınlık düğmeleri 40×40; dar ekranda üst menü düğmesi 40×40; `.eylem-kucuk` 40 px (intikal düğmeleri, "Yürürlüğe koy"); `.durus-dugme` 40; `.makam-sec` 40; `.suzgec` 36; `.tertip-turu summary` 40; `.kaynak-notu summary` 30; `.haber-gerisi summary` 34; `.dugme-yazi` 2rem; masaüstü `.sekme` 40; meşruiyet göstergeleri (ipucu hedefi) 28-30 px; `.alt-haber` 21 px.
- Haritada iller dokunma hedefidir; 390 px'te küçük iller (Gelibolu, Bizans şeridi) birkaç milimetre. İstanbul için ayrı simge hedefi eklenmiş (`harita.js:152-164`).
- `:active` durumu, `hover: none` / `pointer: coarse` sorgusu yok; vurgu geri bildirimi yalnız `:hover`.

### 4.5 Güvenli alan
- `viewport-fit=cover` açık (index.html:5) ama `env(safe-area-inset-*)` **yalnız bir yerde**: alt çubuğun alt dolgusu (stil.css:1894). Üst çubukta (çentik), yatay tutuşta sol/sağda, pencerelerde ve giriş/yeni ekranlarında güvenli alan dolgusu yok.

### 4.6 Taşma riskleri
- `white-space: nowrap` 9 yerde: `.mesruiyet-ad` (ellipsis, ipucu var), `.grup-ozet` (ellipsis, ipucu yok), `.alt-haber span` (ellipsis, yalnız `title="Günlüğü aç"`; kırpılan metnin tamamı ipucunda yok), `.rozet` (nowrap + `max-width:100%`, 2566; uzun rozet kırpılmaz, taşabilir), `.etiket`, `.eylem-bedel`, `.yil-tablosu td/th` (kap `overflow-x:auto`), `.anlati-kaynak`.
- Sabit/asgari genişlikler: `.ust-zaman min-width:132px` (dar ekranda 0), `.ust-mesruiyet` `repeat(4, minmax(96px,1fr))` (dar ekranda `minmax(0,1fr)`), `.mini-cubuk` `62px 1fr 2em` (uzun ad sığmaz: "Gaziler" sınırda), `.makam-sec max-width:60%`, `.cubuk min-width:40px`.
- Uzun Türkçe sözcükler için `overflow-wrap` yalnız `.kaynaklar li` ve `.soz-yazi`'da; `hyphens:auto` yalnız anlatı ve vakayiname paragraflarında (`lang="tr"` olduğu için çalışır).
- EN/PL eklenirse: sekme adları, `.mod-dugme`, `.durus-dugme` (3 eşit sütun), `.mini-cubuk` 62 px etiket sütunu ve `.bilgi` kutuları ilk taşacak yerlerdir (Türkçeye göre boyutlanmış).

### 4.7 Hareket azaltma
- `prefers-reduced-motion: reduce` iki blok: `.grup-ok { transition:none }` (1678) ve `* { transition: none !important }` (2443). Zaten animasyon (keyframes) yok; yalnız 4 geçiş var (il parlaklığı, grup oku, bildirim solması, …). Destek tam ama hareket de neredeyse yok.

### 4.8 Renk paleti
CSS özel özellikleri (stil.css:2-18):
| Değişken | Değer | Kullanım |
|---|---|---|
| `--kagit` | `#f0e4c8` | ana zemin |
| `--kagit-2` | `#e6d6b0` | alt çubuk, hover |
| `--kagit-3` | `#d7c394` | sekme şeridi, kenarlar |
| `--murekkep` | `#2a2018` | gövde metni |
| `--soluk` | `#6b5a43` | ikincil metin |
| `--altin` | `#a8802a` | çerçeve, bezeme |
| `--altin-2` | `#d8b55c` | vurgu, odak halkası |
| `--lacivert` | `#1e3350` | üst çubuk, ana düğme |
| `--lacivert-2` | `#2c4a72` | bağlantı, hover |
| `--al` | `#a3261c` | başlıklar, uyarı |
| `--yesil` | `#2f6b3a` | olumlu |
| `--golge` | `0 6px 24px rgb(20 14 6 / .28)` | pencere gölgesi |
| `--yaricap` | `6px` | köşe |
Değişken dışı sık renkler: kart zemini `#f8f0db`, `#f7eed8`, `#fbf5e4`; deniz `#2d6f86`, dalga `#63a3b6`; ülke dolguları `#d3c49d` / `#e2d4ac`; harita kâğıdı `#e9d9b4` (harita.js:12); ipucu zemini `#1c2738`; meşruiyet çubukları `#d8b55c` `#8fb5e0` `#e08a7d` `#9fcf93`; rozetler `#dcebd2/#1f4d28`, `#f3d9d0/#7c130c`; alternatif etiketi `#6b4a8a`; şehzadeler (veri): Süleyman `#b3261e`, Mehmed `#1f4e9c`, Musa `#2e7d32`, İsa `#c79a12`.
`color-scheme: light` sabit; koyu tema yok (`prefers-color-scheme` 0). stil.css'te değişken yerine doğrudan yazılmış onlarca hex var; tema değiştirmek dosya genelinde arama-değiştirme ister.

### 4.9 Kontrast (WCAG oranı, hesaplandı)
| Çift | Oran | Not |
|---|---|---|
| mürekkep / kâğıt | 12,62 | iyi |
| soluk / kâğıt (dipnot, alt satırlar) | 5,25 | AA geçer; 11-12 px italikte okunaklılık zayıf |
| soluk / kâğıt-2 | 4,61 | sınırda |
| al / kâğıt (başlıklar) | 5,83 | geçer |
| yeşil / kâğıt | 5,06 | geçer |
| altın / kâğıt (çerçeve, bezeme, pip) | **2,88** | metin dışı ögede 3:1 altı |
| ordu hakkı "yok" bayrağı `#a39678` / kâğıt-2 | **2,03** | durum yalnız renkle anlatılıyor |
| deniz adı / deniz | 3,76 | büyük italik; 390 px'te ≈10 px olur |
| ülke adı `#5c4d35` / `#d3c49d` | 4,73 | 9-11 px italik; küçük ekranda zayıf |
| dalga deseni / deniz | **1,49** | desen görünmüyor |
| üst çubuk metni / lacivert | 10,29 | iyi |
Ayrıca: iyi/kötü ayrımı çoğu yerde yalnız renkle (yeşil/kırmızı rozet, `.iyi`/`.kotu`); artı/eksi işareti çoğunda var, tehdit düzeyi ve ahit yanıtı rozetlerinde metin de var. Sadakat harita kipi kırmızı-yeşil ekseninde.

---

## 5. Arayüz metinleri

Tam tablo: `ui-metinleri.md`.
- 1.424 tekil satır: arayüz kabuğu 621 (index.html 6, uygulama 111, sekmeler 218, pencereler 150, parcalar 57, harita 18, anlati 61), motor 542, veri adları/açıklamaları 261.
- EN ve PL sütunları her satırda "—(yok)" (§3).
- Anlaşılırlık (kural tabanlı sözlük + örnekleme ile elle denetim): Evet 1.073 · Kısmen 315 · Hayır 18. Tek tek elle puanlanmadı; gerekçe satırdaki ilk sorunlu terimi gösterir.
- Kart istatistikleri: başlık en uzun 39 (40'ı aşan 0, 48'i aşan 0); gövde en uzun 311 (420'yi aşan 0); seçenek etiketi ortanca 47, en uzun 93 — **40'ı aşan 481/708, 48'i aşan 325/708**; zar metni en uzun 94 (48'i aşan 100/197); kaynak notu en uzun 684 (420'yi aşan 47).
- Seçenek etiketleri düğme metni değil, geçmiş zamanlı tam cümle ("Tâbiiyet bildirdin, hediyeler gönderdin."); 390 px'te 2-3 satıra kırılıyor (`goruntu/oyun-390-pencere.png`).

Öne çıkan metin sorunları (ayrıntı ve satır numaraları tablodaki sözlükte):
- Tanımsız eski terimler: salma, ahit/ahdi, ihsan, tertip, tedbir, ulufe, hatır, payitaht, huruç, metbu, hutbe/sikke, bedesten, hisar eri.
- Aynı kavrama birden çok ad: gönül / bağlılık / sadakat; "eylem hakkın" (`sekmeler.js:207`) / "eylem puanı" (`sekmeler.js:331, 487`) / "divan eylemi" (`uygulama.js:534`); akçe / kese / "kese akçe"; payitaht / taht şehri; iç ad `lutuf`, ekranda "İhsan".
- "Divan" üç anlamda: sekme, eylem türü, "Divan kur" eylemi. "Saray" iki anlamda: sekme (kişiler) ve sürgünün sığındığı devlet.
- Öz Türkçe arayüz sözcükleri: kip (mod), tohum (seed), yuva (kayıt yeri), süzgeç — K-71 kararıyla bilerek seçilmiş (`docs/fetret/KARAR_GUNLUGU.md`), ama açıklanmıyor.
- "bölük" biriminin tanımı veride var (`oyun_verisi.json` `sabitler.askerBirimi`: "yüz kişilik bölük") fakat arayüz hiçbir yerde göstermiyor.
- Grup adı "Taht ve yol" içeriğini anlatmıyor; "Yürüt:" etiketi bağlamsız; "Eserler" neyi kastettiğini söylemiyor.

---

## 6. Performans

Ölçüm ortamı: yerel statik sunucu (sıkıştırmasız, `cache-control: no-store`), başsız Chromium, soğuk profil. Ağ gecikmesi yok; süreler yalnız ayrıştırma/çalıştırma maliyetini gösterir, gerçek ağ için değil.

### 6.1 Aktarım boyutu
| Grup | Dosya | Ham (B) | gzip (B) |
|---|---|---|---|
| HTML | 1 | 1.112 | 628 |
| CSS | 1 | 44.813 | 9.821 |
| Arayüz JS | 6 | 167.863 | 56.203 |
| Motor JS | 23 | 346.585 | 112.611 |
| Veri JSON | 4 | 760.350 | 139.713 |
| **Toplam** | **35** | **1.320.723** | **318.976** |
Dosya başına (ham / gzip): `kartlar.json` 612.734 / 108.768 · `tarih_verisi.json` 66.211 / 14.136 · `oyun_verisi.json` 61.047 / 11.029 · `harita.json` 20.358 / 5.780 · `stil.css` 44.813 / 9.821 · `sekmeler.js` 40.284 / 12.830 · `uygulama.js` 38.277 / 12.017 · `pencereler.js` 32.252 / 11.174 · `anlati.js` (arayüz) 23.321 / 7.994 · `harita.js` 19.668 / 6.805 · `parcalar.js` 14.061 / 5.383 · motor: `savas.js` 42.367 / 11.753, `anlati.js` 39.305 / 14.246, `rakip.js` 32.221 / 10.344, `tur.js` 31.692 / 9.613, `eylemler.js` 31.458 / 9.209, `veri.js` 26.851 / 7.266, diğer 17 modül her biri < 17 KB. Tam liste `(ham ölçüm, depoda yok)` → `ilkYukleme.istekler`.
gzip değerleri Node `gzipSync` varsayılan düzeyiyledir; barındırmanın gerçekte hangi sıkıştırmayı uyguladığı bu depodan görülemedi.

### 6.2 İstek sayısı ve yükleme
- **İlk yüklemede 35 statik istek + 1 API yoklaması** (`/api/ai/fetret` GET). Favicon ayrı (`/favicon.svg`, index.html:9; oyun klasörü dışında).
- Paketleme yok: 29 ES modülü tek tek istenir; `modulepreload` yok, modül grafiği sırayla keşfedilir (index → uygulama.js → motor/index.js → …). HTTP/2 yoksa şelale uzar.
- **`kartlar.json` peşin yüklenir**: `Promise.all([tarih, oyun, kartlar, harita])` giriş ekranı çizilmeden önce (`uygulama.js:709-718`); giriş ekranı kart sayısını dipnotta yazdığı için de buna bağlı (`uygulama.js:345`). gzip toplamının %34'ü, ham toplamın %46'sı.
- Yerelde: DOMContentLoaded 70 ms, son kaynak 98 ms, giriş ekranı ≈150 ms'de hazır (betik 402 ms ölçtü; bunun 250 ms'si ölçüm döngüsünün sabit beklemesidir). `?sehzade=` ile doğrudan oyun ekranı ≈90 ms + aynı bekleme.
- Önbellek/çevrimdışı: servis işçisi, manifest, sürümlü dosya adı yok (index.html). Önbellek başlıkları barındırmaya bağlı; **ölçülemedi**.

### 6.3 Çalışma anı
- Her eylemde panelin, üst ve alt çubuğun **tamamı** yeniden kurulur (`ciz()`, `uygulama.js:559-592`; `doldur` = boşalt + ekle). Harita yalnız güncellenir (dolgu, sınıf, ordu katmanı).
- Ölçüm: `ciz()` ortalama **≈1 ms** (20 tekrar, 1440×900); "Mevsimi bitir" (rakip turları dâhil) 13-21 ms. DOM 442-588 düğüm. Performans sorunu görülmedi.
- Kırılganlık: yeniden kurma odağı ve açık `<details>` hâlini düşürür; gruplar için hâl elle saklanıyor (`sekmeler.js:86-90`), Saray kişi satırları ve Tertip türleri için saklanmıyor; panel kaydırma konumu elle geri yüklenir (`uygulama.js:588-591`).
- Konsol hatası: yalnız statik sunucuda `/api/ai/fetret` 404 (oyun kodu hatası yok).

---

## 7. Profesyonel büyük-strateji görünümüne göre eksikler (yalnız kanıtlananlar)

### Harita
1. **Elle girilmiş kaba geometri.** 959 köşe, yalnız düz parçalar; kıyılar köşeli (Mora, Girit, Karadeniz kıyısı). Gerçek kıyı verisi kullanılmamış (§1.3).
2. **Çevre ülkeler düz renkli boş alan**: 11 `cevre` çokgeni tek renk `#d3c49d`, etkileşimsiz; haritanın yarısından fazlası "ölü" yüzey.
3. **Deniz düz**: desen kontrastı 1,49; derinlik, kıyı gölgesi yok (§1.5).
4. **Arazi yok**: yalnız `dag` araziye sahip illerde tek bir dağ işareti; orman, ova, yol, geçit, sınır kalesi çizimi yok. Nehirler 6 kırık çizgi, kalınlık sabit.
5. **Etiket çakışması ve okunmazlık** (§1.6): çakışma denetimi yok; telefonda 4-8 px; Bosna/Trabzon/Doğu etiketleri kenara elle itilmiş; "Dulkadir" ile "Doğu beylikleri" yan yana yapışık; şehir adları yazılmıyor.
6. **Harita kiplerinde renk cetveli yok**; kip değişimi animasyonsuz; kırmızı-yeşil sadakat cetveli.
7. **Ordu gösterimi küçük sancak**: birlik büyüklüğü yalnız 10 birimlik sayı; hareket oku, yürüyüş animasyonu, savaş işareti yok; sancak etiketi örtebiliyor. Rakip orduların hareketi haritada canlandırılmaz, yalnız haberlerde yazar.
8. **Stili olmayan durum sınıfları**: `.kusatmada`, `.sancak-surgun`, `[data-mod]` (§1.7, §1.9).
9. **Etkileşim eksikleri**: ile tıklayınca harita ortalanmaz; atalet, çift dokunuş, klavye kaydırma, mini harita yok; iller klavyeyle seçilemez (`tabindex=-1`).
10. Bizans şeridi dokunmak için çok küçük; ayrı İstanbul simgesiyle telafi edilmiş (`harita.js:68, 152`).

### Görsel kimlik
11. **Hiç görsel varlık yok**: portre (4 şehzade, 31 aktör), kart illüstrasyonu, bina/yapı resmi, arma yok. Şehzadeler yalnız renk noktası; aktörler düz metin satırı.
12. **Pencere türleri ayırt edilmiyor** (§0 madde 7): olay kartı, esir kararı, aktör, menü aynı kutu. Oyun sonu yalnız başlık rengi değiştirir (`.pencere-sonuc-zafer`, stil.css:2149).
13. **Sistem yazı tipi**: cihazdan cihaza değişir; başlık için ayırt edici bir yazı yok (K-61 kararı: yazı tipi yüklenmez).
14. **Ses ve hareket yok**; geçişler 4 küçük CSS transition ile sınırlı.
15. Renkler değişkenlerle tek yerden yönetilmiyor; koyu tema yok.

### Bilgi mimarisi
16. **Uzun dikey listeler**: Divan 1.3-1.5 bin px, Saray 2,3-2,4 bin px; 31 aktör düz liste, arama/sıralama yok. Telefonda 170-280 px'lik pencereden kaydırılır.
17. **Muharebe sonucu ve mevsim özeti için özel ekran yok** (§2.6); sayısal fark özeti yok.
18. **Etkileşimli öğretici yok**; yardım tek uzun metin.
19. **Bekleyen karar varken Divan boşalır** ("Önce önündeki kararı ver."), haritaya bakıp karar vermek isteyen oyuncu eylem listesini göremez (`sekmeler.js:125`).
20. `title` ile verilen açıklamalar dokunmatikte erişilemez (§2.7).
21. Alt çubukta ordu hakkı yalnız renkle (kontrast 2,03) ve `title` ile anlatılıyor.

### Dil
22. **EN/PL yok** (§3); metin mimarisi (Türkçe ek birleştirme, kayda yazılan metin) çeviriyi zorlaştırıyor.
23. Tanımsız ve tutarsız terimler (§5); sözlük/terim ipucu sistemi yok.

### Mobil
24. Güvenli alan yalnız alt çubukta (§4.5).
25. 44 px altı hedefler: harita kipleri 34 px, yakınlık 40, küçük eylemler 40, süzgeç 36 (§4.4).
26. 320×568'de harita 170 px ve üstündeki araçlar/bildirim onu örtüyor; 8,6 px meşruiyet adı.
27. Tablet düzeni yok (768'de telefon düzeni).

### Belirsiz kalanlar
- Portalın `/oyna/fetret` çerçevesinin oyuna dil ya da stil enjekte edip etmediği incelenmedi; oyun dosyalarında buna dair iz yok.
- Gerçek barındırmadaki sıkıştırma, HTTP sürümü ve önbellek başlıkları ölçülemedi.
- Gerçek cihazda dokunma davranışı (basılı tutma ipucu, kıstırma) yalnız koddan okundu; dokunma hareketleri başsız ortamda denenmedi.
- Anlatıcı uç açıkken arayüz davranışı (bekleme göstergesi, gecikme) denenmedi; uç statik sunucuda yok.
