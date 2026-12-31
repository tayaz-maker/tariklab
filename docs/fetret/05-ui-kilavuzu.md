# FETRET — Arayüz Kılavuzu

Tarih: 3 Aralık 2026 · Dayanak: brief Bölüm 7–11, eski arayüzün denetimi (git geçmişinde `docs/fetret/denetim/`).
Bu belge Aşama 2–4'ün (harita, arayüz, portre, mobil) uygulama sözleşmesidir. Brief'teki ilkeler
burada yinelenmez; yalnızca **kararlar, ölçülmüş değerler ve denetimden çıkan düzeltmeler** yazılıdır.

> 23 Aralık 2026: arayüz v2 gece temasına geçti (`tasarim/gece.css`, K-142…K-145). Aşağıdaki parşömen renkleri ve kontrast
> çiftleri eski arayüz (`?v2=0`) ile belgelerin (`.v2-kagit`) temelidir; gece çiftleri `scripts/fetret-tasarim.test.mjs`'tedir.
> Dil, dokunma, ipucu ve erişilebilirlik kuralları aynen geçerlidir.
>
> 24 Aralık 2026: on sekme beş bölüme indi, "Daha fazla" kalktı; Divan'ın başında "Şimdi ne yapabilirsin" ve "Nasıl kazanırsın"
> durur; ilk oyunda beş adımlık rehber çıkar (K-149…K-153). §1.5 ve §6'daki sekme listesi yerine bunlar geçerlidir. Düğme
> yazısı düz Türkçedir ve altında ne yaptığı yazar; saray dili anlatıda kalır.

---

## 1. Dil

### 1.1 Kurallar (brief Bölüm 7'den, bağlayıcı)

| Öğe | Sınır | Denetimde bugünkü durum |
|---|---|---|
| Olay başlığı | ≤ 40 karakter | Uyuyor |
| Seçenek etiketi | ≤ 48 karakter, en çok 6 sözcük, fiille başlar | 708 etiketin 325'i aşıyor; hepsi yeniden yazılacak |
| Olay metni | ≤ 420 karakter | Uyuyor |
| İpucu | ≤ 200 karakter | Ölçülmedi; çoğu `title` özniteliğinde |

Sınırlar üç dilde ayrı ayrı sınanır (Lehçe ve İngilizce metin Türkçeden uzun olabilir; sınır aynıdır).

### 1.2 Tek terim, tek anlam

Denetimde aynı kavrama birden çok ad bulundu. Bağlayıcı adlar:

| Kavram | Eski adlar | Yeni tek ad | İpucu |
|---|---|---|---|
| Kişinin bir şehzadeye bağlılığı | gönül, bağlılık, sadakat | **Sadakat** | "Bu kişinin sana ne kadar bağlı olduğu (0–100)." |
| Dış hükümdarın tutumu | hatır, gönül | **Görüş** | "Bu sarayın sana bakışı (−100 … +100)." |
| Karar bütçesi | eylem hakkı, eylem puanı, divan eylemi | **Divan Gücü** | "Karar vermek için harcadığın güç. Her ay birikir." |
| Para | akçe, kese | **Akçe** (kaynak adı: **Hazine**) | |
| Hediye | ihsan, lütuf | **Hediye** (toprak ise **İkta**) | |
| Gizli plan | tertip | **Entrika** | "Gizli plan: suikast, ayartma, isyan çıkarma…" |
| Karşı önlem | tedbir | **Koruma** | "Sana kurulan entrikaları bulma şansı." |
| Olağanüstü vergi | salma | **Olağanüstü vergi (Salma)** | Sözlükteki tanım |
| Yazılı anlaşma | ahit | **Ahit** (ipucu zorunlu) | Sözlükteki tanım |
| Kaleden çıkış saldırısı | huruç | **Çıkış hareketi** | |
| Bağlı olunan hükümdar | metbu | **Üst hükümdar** | |
| Oyun ayarı | kip | **Oyun türü** | |
| Rastgelelik tohumu | tohum | **Oyun kodu** | "Aynı kodla aynı oyun yeniden kurulur." |
| Kayıt yeri | yuva | **Kayıt** | |
| Savunma duruşları | Karşıla / Temkinli / Bekle | **Meydan oku / Tedbirli / Kalede bekle** | `03-sistem-tasarimi.md` §6.5 |

Dönem terimlerinin tam listesi ve üç dildeki karşılıkları: `SOZLUK.md`.

### 1.3 Metin üretimi

- Bütün arayüz metinleri **anahtar + parametre** ile üretilir (`dil/tr.json`, `en.json`, `pl.json`). Motor cümle kurmaz; yalnızca anahtar ve veri döndürür.
- Türkçe hâl ekleri TR kalıplarının içinde çözülür; EN ve PL kendi kalıplarını kullanır (Lehçede çekim gereken yerde ad yalın hâlde kalacak biçimde cümle kurulur: "Cel: Bursa", "Do: Bursa" yerine "Kierunek: Bursa").
- Etki satırları otomatik üretilir (`03-sistem-tasarimi.md` §9.4): `▲ Hazine +10`, `▼ Halk −5`, `◆ %25: "Timur'un öfkesi"`.
- Renk tek başına anlam taşımaz: artış ▲ ve "+", azalış ▼ ve "−", olasılık ◆ ile gösterilir.
- İç içe ipucu: ipucu içindeki altı çizili terim dokunulunca kendi ipucunu açar (en çok 2 düzey).

### 1.4 "Tarihte" notu

Her tarihî olayın altında, küçük ve italik: `Tarihte: …` + güven rozeti + kaynak kısaltması.

| Güven | Rozet | Metin |
|---|---|---|
| A | ● dolu daire | Tarihte |
| B | ◐ yarım daire | Kaynaklar farklı anlatıyor (dokununca anlatımlar listelenir) |
| C | ○ boş daire | Belirsiz |
| K | ✦ | Alternatif tarih |
| TTK'da doğrulanamadı | ek "TTK?" işareti | "Bu bilgi TTK yayınlarında doğrulanamadı; dayanağı: …" |

### 1.5 Rehber

İlk üç mevsimde vezirin ipuçları (atlanabilir, ayarlardan yeniden açılabilir). "Bu mevsim ne
yapabilirsin?" kutusu **Yapılacaklar** paneline dönüşür: her satır tıklanınca ilgili sekmeyi ve
düğmeyi vurgular. Portal testlerinden biri `arayuz/pencereler.js` içinde "Nasıl oynanır / Amaç"
kalıbını arıyor; rehber penceresi bu başlıkları korur.

---

## 2. Renk

### 2.1 Jetonlar ve ölçülen kontrast

Brief'teki palet aynen alındı ve WCAG kontrast oranları hesaplandı (metin / zemin):

| Jeton | Hex | Parşömen Açık üstünde | Parşömen Orta üstünde | Kullanım kararı |
|---|---|---|---|---|
| `--murekkep` | `#2A1B10` | 12,3 | 9,7 | Ana metin ✔ |
| `--sepya` | `#5A4129` | 7,0 | 5,5 | İkincil metin ✔ (Parşömen Koyu üstünde 4,1: metin için kullanılmaz) |
| `--lacivert-derin` | `#16324A` | 9,8 | 7,7 | Koyu panel zemini; üstünde `#F4EAD0` metin 11,0 ✔ |
| `--lacivert-orta` | `#24506B` | 6,4 | 5,0 | Deniz; üstünde açık metin 7,2 ✔ |
| `--turkuaz-sig` | `#3F7A89` | 3,6 | 2,8 | **Yalnız dolgu.** Metin tonu: `#2D5762` |
| `--yaldiz` | `#B8923A` | 2,2 | 1,7 | **Yalnız çerçeve ve dolgu.** Üstüne metin: Mürekkep (5,7 ✔). Metin tonu: `#634E1F` |
| `--yaldiz-acik` | `#D9B65E` | 1,4 | 1,1 | Yalnız süs; koyu zeminde 6,8 ✔ |
| `--sangar` | `#9C3326` | 5,4 | 4,2 | Açık zeminde metin ✔; Orta zeminde metin tonu `#913023` (4,6) |
| `--zumrut` | `#2F6B52` | 4,7 | 3,7 | Açık zeminde metin ✔ (sınırda); Orta zeminde `#285A45` (4,7) |
| `--cini` | `#2B5F94` | 4,9 | 3,9 | Açık zeminde metin ✔; Orta zeminde `#265382` (4,6) |
| `--safran` | `#C98A2B` | 2,2 | 1,7 | **Yalnız dolgu.** Üstüne metin: Mürekkep (5,7 ✔). Metin tonu: `#6D4A17` |

**Karar:** her vurgu rengi iki jeton taşır: `--x` (dolgu, çizgi, rozet) ve `--x-metin` (parşömen
üstünde yazı). Yaldız, Safran ve Turkuaz hiçbir zaman parşömen üstünde yazı rengi olmaz.
Zemin jetonları: `--parsomen-acik #EBDDBA`, `--parsomen-orta #D8C497`, `--parsomen-koyu #BFA877`.
Koyu zemin üstü metin: `--kagit #F4EAD0`.

### 2.2 Şehzade renkleri ve desenleri

Renk körlüğü için her şehzade renk + desen + simge üçlüsü taşır:

| Şehzade | Renk | Harita deseni | Sancak simgesi |
|---|---|---|---|
| Süleyman | Şangar `#9C3326` | Yatay ince tarama | Hilal |
| Mehmed | Çini `#2B5F94` | Çapraz tarama (45°) | Sekiz köşeli yıldız |
| Musa | Zümrüt `#2F6B52` | Noktalı | Kılıç |
| İsa | Safran `#C98A2B` | Dikey tarama | Kandil |

Simgeler özgün çizimdir, tarihî arma iddiası taşımaz (bu şehzadelerin belgeli kişisel arması
bilinmiyor); lejantta "Simgeler oyuna özgüdür" notu yer alır.

Mevcut oyunun renkleri (`#b3261e` kırmızı, mavi, yeşil, sarı; deniz `#2d6f86`) bu palete taşınır.
Kayıtlarda renk saklanmadığı için kayıt uyumu etkilenmez.

### 2.3 Dış güç tonları

Brief'teki soluk tonlar aynen: Bizans `#6B4A7A`, Karaman `#A98C5F`, Germiyan `#B88A84`, Candar
`#7D8450`, Dulkadır `#B5A06A`, Batı Anadolu beylikleri `#A6A18E`, Sırp `#4F6A8F`, Eflak `#B0663F`,
Macar `#7F8C84`, Memlük `#6D6A63`, Trabzon `#A5683F`. Bunlar yalnız dolgu rengidir; adlar Mürekkep ile yazılır.

---

## 3. Tipografi

Bugün web yazı tipi yok (sistem serif yığını).

| Rol | Yazı tipi (aday) | Lisans | Not |
|---|---|---|---|
| Başlık, harita kartuşu, şehzade adı | Cormorant Garamond | SIL OFL 1.1 | Büyük boyda zarif; 16 px altında kullanılmaz |
| Gövde, düğme, sayı | Spectral | SIL OFL 1.1 | Ekran için çizilmiş serif; küçük boyda okunaklı |
| Yedek | EB Garamond → Georgia → sistem serif | OFL / sistem | |

- **Glif sınaması Aşama 2a'da yapılır:** `ğ ı İ ş ç ö ü â î û` ve `ą ć ę ł ń ó ś ź ż` ile bunların büyük harfleri; ayrıca tabular rakam (`font-variant-numeric: tabular-nums`). Bir aday sınamadan geçmezse yedeğe düşülür ve `LICENSES.md` güncellenir.
- Yazı tipleri depoda barındırılır (`public/games/fetret/varlik/yazi/`), yalnız `woff2`, Latin + Latin Extended-A alt kümesi; dış istek yok.
- Ölçek (`clamp` ile akışkan): gövde 15–17 px, etiket 12–13 px, küçük başlık 18–20 px, başlık 24–32 px. Satır yüksekliği gövdede 1,45.
- **Harita etiketleri ekranda en az 11 px** kalır: yakınlaştırmaya ters ölçeklenir (bugün 390 px'te 8,1 px, 320 px'te 4,6 px).

---

## 4. Simgeler

Özgün SVG, 24 px ızgara, 1,5 px çizgi, yuvarlak uç. Her simgenin erişilebilir adı vardır.

| Küme | Simgeler |
|---|---|
| Kaynak | Hazine (kese), Asker (miğfer), Erzak (başak), Prestij (rozet), Divan Gücü (mühür), Meşruiyet (taht) |
| Çubuk | Hanedan, Ulema, Gaziler, Halk (mevcut dört simge yeniden çizilir) |
| Harita | Şehir (3 boy), payitaht (kubbe), kale (burç sayısı = seviye), liman, tersane, ordu sancağı, kuşatma, yağma, salgın, kıtlık, isyan, olay uyarısı, geçit, boğaz geçişi |
| Etki | ▲ ▼ ◆ ile birlikte sayı; süre için kum saati |
| Güven | ● ◐ ○ ✦ |

Başka oyunların simgeleri, yazı tipleri ya da arayüz parçaları kullanılmaz (brief Bölüm 2.2).

---

## 5. Harita

Bugünkü durum: elle yazılmış 959 köşeli düz çokgenler, tek renk deniz, çakışan etiketler.

### 5.1 Veri

- Kıyı çizgisi ve adalar: **Natural Earth 1:10m** (kamu malı) kıyı verisinden, mevcut izdüşüm ve `viewBox 0 0 1200 900` korunarak yeniden üretilir; yumuşatılmış eğri yollar (`C` / `Q`).
- İl ve ülke sınırları elle çizilir ("Sınırlar yaklaşıktır" notu). 18 kök il kimliği ve 20 dış ülke kimliği korunur; kökten
  kesilen iller (`ana`) iç çizgiyle ayrılır, bu çizgiler de yaklaşıktır.
- Üretim betiği (`scripts/fetret-harita-uret.mjs`) korunur ve genişler; üretilen dosya depoya yazılır, çalışma anında hesap yapılmaz.

### 5.2 Katmanlar (alttan üste)

Parşömen dokusu (hazır görsel, mobilde süzgeç yok) → deniz → kara dolgusu (siyasi renk, çarpma karışımı)
→ tarama → nehirler → dağlar → sınırlar (iç: tek ince; dış: çift; hak iddiası: kesikli) → şehir ve kale
işaretleri → etiketler → ordu sancakları → kartuş, pusula, ölçek → seçim vurgusu.

### 5.3 Deniz — tek stil kuralı

Bütün denizlerde aynı: üç tonlu derinlik (`--lacivert-derin`, `--lacivert-orta`, `--turkuaz-sig`), kıyıdan
içeri üç eşmerkezli su çizgisi (opaklık %35 → %20 → %10), hizalı seyrek dalga motifi, italik ve harf
aralıklı eğri deniz adları. Marmara ve Boğazlar için ayrı kural: su çizgisi sayısı bire iner, ad
yatay yazılır, iki geçiş noktası (Gelibolu, İstanbul Boğazı) simgeyle işaretlenir.

### 5.4 Etiketler

- Çalışma anında çakışma çözümü: öncelik sırası (seçili il > ordu sancağı > şehir > il adı > ülke adı > deniz adı); çakışan düşük öncelikli etiket gizlenir ya da önceden tanımlı ikinci konuma kayar.
- Yakınlaştırma düzeyleri: uzak (yalnız bölge ve deniz adları), orta (il adları, payitahtlar), yakın (şehirler, kaleler, geçitler).
- Aynı ildeki iki ordu sancağı yan yana dizilir.
- Otomatik test: her düzeyde etiket ve rozet kutuları kesişmez.

### 5.5 Kipler ve etkileşim

- Kipler: Siyasi, Sadakat, Gelir, Kale, **Arazi**, **Fetihler** (K-155: baştaki iller kendi renginde, alınanlar altın, yitirilenler kızıl). Her kipte renk cetveli (lejant) zorunlu.
- Sürükleme, kıstırma, çift dokunma, atalet; "ile ortala" düğmesi; klavyeyle il seçimi (ok tuşları komşu ile gider, Enter seçer).
- Harita kipi ve yakınlaştırma düğmeleri 44 px (bugün 34–40 px).

---

## 6. Bileşenler

| Bileşen | Karar |
|---|---|
| **Üst çubuk** | Sol: seçili şehzadenin portresi (40 px) + adı ve unvanı. Orta: tarih + duraklat + hız + "ilerle" düğmeleri. Sağ: Hazine, Asker, Erzak, Prestij, Divan Gücü (simge + sayı; dokununca döküm). Dört meşruiyet çubuğu ikinci satırda; telefonda dört küçük halka. |
| **Sağ panel / alt çekmece** | Sekmeler: Divan, İller, Saray, Aile, Ordu, Diplomasi, Entrika, Hedefler, Defter, Günlük. Telefonda alt gezinti: Divan, İller, Aile, Hedefler, Daha Fazla. |
| **Olay penceresi** | Üst görsel bandı, başlık, metin, seçenek düğmeleri (her birinde 1–3 etki satırı), "Tarihte" notu. Telefonda tam ekran sayfa. |
| **Muharebe penceresi** | Yeni. İki taraf kartı, tür tür bölükler, çarpan listesi, safha sonuçları, kayıp, esir, ganimet. |
| **Mevsim özeti** | Mevsim kapanınca saat durur ve özet açılır (K-155): tamamlanan hedefler, değişen kalemler (öncesi → sonrası, ne işe yaradığı), şimdi ne yapılabileceği, zümrelerin isteği, kardeşler, öne çıkan haberler. Ayarlar'dan kapatılır. |
| **Kararın sonucu** | Karar verilince aynı pencere sonuca döner (K-155): seçilen hüküm, olan biten, ne değişti, şimdi ne olacak, "Devam et" (hep ekranda). |
| **Taht yolu şeridi** | Haritanın üstünde tek satır: solda ilerleme, sağda sıradaki iş. İkisi de düğmedir. |
| **Geçiş sahnesi ve sancak şeridi** | Savaş, ölüm ve varis için ekranı kaplayan 2,7-3,2 sn'lik sahne; il ve hedef için haritanın üstünde şerit. Dokununca ya da tuşla geçilir, ses yok, "hareketi azalt" açıkken sahne oynamaz. |
| **Antlaşma penceresi** | Yeni. Taraflar, maddeler, süre, ihlal cezası. |
| **Aile ağacı** | Yeni. Bayezid'den aşağı; kişiye dokununca portre, özellikler, ilişkiler, "Tarihte" notu. |
| **Şehzade seçim ekranı** | Mevcut ekran dört portre kartına dönüşür: ad, unvan, zorluk, başlangıç yeri, üç özellik, kısa özet, "Seç". |
| **Düğmeler** | Birincil (yaldız dolgu + mürekkep yazı), ikincil (çerçeveli), tehlikeli (şangar dolgu + kâğıt yazı). En az 44×44 px. |
| **İpucu** | Masaüstünde üzerine gelince; dokunmatikte `(i)` düğmesi ya da basılı tutma; telefonda alt çekmece olarak açılır. `title` özniteliğine bilgi konmaz. |

Her pencere türünün kendi sınıfı ve stili olur (bugün `pencere-kart`, `pencere-esir`, `pencere-aktor` gibi sınıfların hiç kuralı yok).

---

## 7. Portreler

- **Yol A (varsayılan):** kodla çizilmiş SVG madalyon portreler, minyatür ve tezhip esinli, tek ortak şablondan (aynı kadraj, aynı ışık, aynı çerçeve). Oyun bununla yayımlanır.
- **Yol B (isteğe bağlı):** kullanıcının kendi aracıyla ürettiği boyalı portreler aynı dosya adlarıyla üstüne konur; kod değişmez.
- Dosya yeri: `public/games/fetret/varlik/portre/<kisi_kimligi>.svg` (ve varsa `.webp`, 768×960, 384×480, 192×240).
- Kapsam: 4 şehzade (tam ayrıntı) + `data/karakterler.json` içindeki öteki kişiler için **tip portreleri** (vezir, uç beyi, âlim, Bizanslı, Sırp, Eflaklı, Timurlu, hatun); kişiye özgü renk ve başlık farkıyla.
- **Dürüstlük:** bu kişilerin güvenilir dönem portresi yoktur. Her portrede "Hayalî portre" notu çıkar. Sonraki yüzyıllara ait minyatürler kopyalanmaz.
- Durumlar: esir (parmaklık rozeti), yaralı, hasta, ölü (gri ton). Rozet + metin; yalnız süzgece güvenilmez.
- Şehzadelerin yaşları `data/karakterler.json` içindeki doğum aralıklarından gelir; doğum tarihi belirsiz olana "genç" görünüm verilir ve belirsizlik notu eklenir.

---

## 8. Mobil ve duyarlı düzen

### 8.1 Kırılım noktaları

| Genişlik | Düzen |
|---|---|
| < 600 px | Telefon: harita tam ekran, üstte kompakt çubuk, altta gezinti, paneller alt çekmece (yarım / tam) |
| 600–1023 px | Tablet (**yeni**; bugün telefon düzeni kullanılıyor): harita + 360 px yan panel, yatayda da geçerli |
| ≥ 1024 px | Masaüstü: harita + 420–480 px sağ panel |
| Yatay telefon (yükseklik < 480 px) | Panel sağda dar şerit; pencereler tam ekran |

### 8.2 Denetimden çıkan zorunlu düzeltmeler

1. Harita yazıları en az 11 px (bugün 4,6–8,1 px).
2. Uzun sekmeler bölünür: Divan (bugün 320 px'te 1.514 px) ve Saray (2.407 px) alt başlıklara ayrılır; her alt başlık katlanabilir.
3. Bütün dokunma hedefleri ≥ 44 px (bugün harita kipleri 34–36, yakınlaştırma 40, süzgeçler 36).
4. Güvenli alan dört kenarda uygulanır (bugün yalnız alt çubukta).
5. `title` özniteliğindeki bütün bilgi dokunulabilir ipucuna taşınır.
6. `kartlar.json` (613 KB) tembel yüklenir; giriş ekranı onu beklemez.
7. Modüller tek dosyada birleştirilmez (derleme adımı yok ilkesi korunur), ama `modulepreload` ile önceden bildirilir.

### 8.3 Sınama matrisi

320×568, 360×640, 390×844, 412×915, 768×1024, 1024×768, 1280×800, 1920×1080, 844×390 (yatay).
Her boyutta: yatay taşma yok, kırpılmış metin yok (kırpma varsa ipucu var), üst üste binen öğe yok,
dokunma hedefi ≥ 44 px, kontrast ≥ 4,5:1. Görüntüler başsız tarayıcıyla alınır; pencere açılmaz.

### 8.4 Erişilebilirlik ve hareket

- Klavye ile tam gezinme, görünür odak halkası (yaldız, 2 px), simgelere metin karşılığı.
- `prefers-reduced-motion`: geçişler kapanır, saat hızı etkilenmez.
- `prefers-contrast: more`: tarama desenleri kalınlaşır, soluk tonlar koyulaşır.
- Tarayıcı yazı boyutu ayarına uyulur (`rem`).

### 8.5 Performans bütçesi

| Ölçü | Bugün | Hedef |
|---|---|---|
| İlk yükleme (sıkıştırılmış) | ≈ 319 KB | ≤ 450 KB (yazı tipleri ve harita dahil; portreler ve olay verisi tembel) |
| Harita verisi | 20 KB | ≤ 300 KB sıkıştırılmış |
| Portreler (toplam) | yok | ≤ 400 KB |
| Tam yeniden çizim | ≈ 1 ms | ≤ 4 ms |
| Harita kaydırma | ölçülmedi (gerçek cihaz yok) | orta seviye telefonda 60 kare/sn; Aşama 4'te ölçülür |
