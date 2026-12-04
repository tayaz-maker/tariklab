# FETRET — Aşama 0 Denetimi

Tarih: 3 Aralık 2026 · Denetlenen commit: `2bb7702` (`main`) · Dal: `docs/fetret-phase-0`
Kapsam: brief Bölüm 3.1'deki dokuz madde. Oyun koduna dokunulmadı.

Bu dosya özet ve karar dosyasıdır. Kanıtlı ayrıntı üç ekte durur:

| Ek | İçerik |
|---|---|
| [denetim/motor.md](denetim/motor.md) | Motor, kurallar, formüller, kayıt, testler, sabit kimlikler (dosya:satır referanslı, 880 satır) |
| [denetim/arayuz.md](denetim/arayuz.md) | Harita, ekranlar, çok dillilik, mobil, performans ölçümleri |
| [denetim/ui-metinleri.md](denetim/ui-metinleri.md) | **Bütün arayüz metinleri** (1.424 satır; TR / EN / PL / "anlaşılır mı?") |

Ekran görüntüleri (başsız tarayıcıyla alındı): [1440 px oyun ekranı](denetim/goruntu/oyun-1440.png),
[320 px Divan](denetim/goruntu/divan-320.png), [390 px olay penceresi](denetim/goruntu/oyun-390-pencere.png).

---

## 0. Brief ile gerçek durum arasındaki farklar

Brief tek bir ekran görüntüsünden yazılmıştı. Kod okununca şu farklar çıktı:

| Brief ne diyordu | Kodda durum |
|---|---|
| "Basit bir prototip" | 6.795 satır motor, 246 olay kartı, 32 hedef, 31 adlandırılmış kişi, 5 entrika türü, kuşatma, ahit, söz verme, yapay zekâlı anlatı. Prototipten ileri; eksik olan derinlik değil, **görsel kalite, dil ve bazı sistemler**. |
| "Şehzade seçim ekranı yok" | Var: şehzade + oyun kipi + zorluk + tohum seçilir. Eksik olan portre ve kart tasarımı. |
| "Olay penceresi yok" | Var, ama diğer pencerelerle aynı düz kutu; kendine özgü görünümü yok. |
| "Kararların sonucu görünmüyor" | Motor her sayı için kalem kalem döküm üretiyor (gelir, gider, sadakat, muharebe). Eksik olan bunların görünür ve tutarlı sunumu; kart seçeneklerinden otomatik etki satırı üretilmiyor. |
| "Dil seçici: TR / EN / PL" | Dil seçici **portalın** çerçevesinde. Oyunun kendisinde EN ve PL çeviri **sıfır**; portal kataloğu da "Game in Turkish" diyor. |
| "İller: … Trabzon, Karaman, Dulkadir vb." | Oynanabilir il 18 tanedir. Karaman, Dulkadır, Trabzon il değil, dış ülkedir (haritada 20 dış ülke, 9'u tıklanabilir "saray"). |
| "Tarihi veri kaynaklı" | Kaynaklı, ama 82 kaynak anahtarının 44'ü Wikipedia; **TTK kaynağı yalnızca 1** (bir Belleten makalesi). Yeni kaynak kuralına göre baştan doğrulanması gerekiyor (bkz. Madde 9). |

---

## 1. Dosya yapısı, derleme, testler

- **Yer:** `public/games/fetret/` (1,32 MB, 35 dosya). `motor/` 22 ES modülü, `arayuz/` 6 modül, `veri/` 4 JSON, `stil.css`, `index.html`.
- **Derleme yok.** Dosyalar tarayıcıya olduğu gibi gider; aynı modüller Node testlerinde de çalışır.
- **Portal bağı:** `/oyna/fetret` rotası oyunu iframe ile yükler (`src/routes/oyna.$slug.tsx`); katalog kaydı `src/lib/games.ts`.
- **Sunucu bağı:** `src/lib/ai/fetret-anlati.ts`, `motor/anlati-istem.js` dosyasını göreli yolla içe aktarır. Bu dosya taşınırsa sunucu derlemesi kırılır. `/api/ai/fetret` ucu yalnızca anlatı metni yazar; kapalıyken şablon yedeği devreye girer.
- **Testler:** `node --test scripts/fetret-*.test.mjs` → **99 test, 99 geçti**, yaklaşık 10 sn. (motor 65, oyun 7, tarih verisi 10, anlatı 10, yapay zekâ sunucusu 7). Depo genel komutu `npm test` bunları kendiliğinden kapsar. Ayrıca `.github/workflows/fetret-quality.yml`.
- **FETRET'i dışarıdan sabitleyen testler:** `legacy-games-b.test.mjs` (oyun sırası), `portal-categories.test.mjs`, `duel-hotfix.test.mjs` (`arayuz/uygulama.js` var olmalı), `duel-release.test.mjs` (`arayuz/pencereler.js` içinde "Nasıl oynanır / Amaç" kalıbı). Yeniden yazımda bu dört test hesaba katılacak.
- **Hash'i sabitlenmiş arşiv manifesti** (`archives/legacy-games-b-2026-10-22/manifest.json`) FETRET dosyalarını **kapsamıyor**; dokunmaya gerek yok.
- **Araçlar:** `fetret-denge.mjs` (toplu tohumlu simülasyon), `fetret-cli.mjs` (komut satırından oyun), `fetret-harita-uret.mjs` (haritayı üretir), `fetret-browser.mjs` (Playwright duman testi; bu denetimde pencere açmama kuralı gereği çalıştırılmadı).

## 2. Harita

- **Teknoloji:** satır içi SVG, `viewBox 0 0 1200 900`, 284 düğüm. Canvas, görsel ve süzgeç yok.
- **Veri:** `veri/harita.json` (20 KB). 18 il + 20 dış ülke + 8 ada + 6 nehir + 5 deniz etiketi. Toplam 52 yol, 959 köşe, **yalnız düz çizgi** (eğri yok).
- **Kaynağı:** gerçek bir coğrafi veri setinden değil; `scripts/fetret-harita-uret.mjs` içinde elle yazılmış enlem-boylam noktalarından, eşit aralıklı silindirik izdüşümle üretiliyor. Köşeli görünümün nedeni bu.
- **Deniz:** tek renk (`#2d6f86`) + tek dalga deseni; desenin zemine kontrastı 1,49:1, yani pratikte düz mavi.
- **Etiketler:** konumlar üretimde sabitleniyor, çalışma anında çakışma denetimi yok. Ölçülen çakışmalar: Adriyatik × Arnavutluk ve Epir, sancak × Amasya / Marmara, şehir simgesi × Sofya / Bursa / Sultanönü.
- **Kipler:** Siyasi, Sadakat, Gelir, Kale. Siyasi dışındakilerde renk cetveli yok.
- **Etkileşim:** teker, sürükleme, kıstırma (en çok 4×). Çift dokunma, atalet ve klavyeyle il seçimi yok.
- **İl kimlikleri (korunacak):** `edirne, gelibolu, filibe, sofya, uskup, nigbolu, silistre, serez, selanik, tirhala, karesi, bursa, kocaeli, bolu, sultanonu, ankara, amasya, sivas`. Oyun mantığı, 246 kart ve kayıt dosyaları bu kimliklere bağlı. Tam kimlik tabloları (il, şehzade, aktör, saray, hedef, siyaset, makam): [denetim/motor.md §8](denetim/motor.md).

## 3. Durum yönetimi, kayıt ve yükleme

- **Durum:** düz JSON nesnesi. Dış arayüz saf (her eylem kopya üzerinde çalışır).
- **Rastgelelik:** tohumlu (mulberry32), sayaç durumda saklanır; aynı tohum + aynı girdi = aynı oyun. Tek akış olduğu için araya eklenen her yeni zar sonraki bütün oyunu kaydırır; yeni sistemler eklenirken **alt akışlara** bölünmesi gerekecek.
- **Kayıt anahtarları (korunacak):** `tariklab.fetret.v1.yuva1` … `yuva3` (+ `.yedek`, `.bilgi`), `tariklab.fetret.ayar`, `tariklab.fetret.sinama`. Yuva 1 otomatik kayıttır.
- **Zarf:** `{ oyun, surum: 2, saglama, yuk }`. Sürüm eşit değilse kayıt reddedilir; **göç zinciri yok.** Dışa/içe aktarma var.
- **Sonuç:** Aşama 1'de kayıt sürümü 3'e çıkar; sürüm 2 kayıtları yeni motora taşınamaz (zaman modeli değişiyor), bu yüzden "nazikçe reddet ve eski kaydı yedek anahtarında sakla" yolu izlenecek. Karar: `03-sistem-tasarimi.md` §11.

## 4. Çok dillilik

- **EN: %0, PL: %0.** `index.html` portalın i18n betiklerini yüklemiyor; `public/i18n/pl/fetret.json` yok; kapsam belgelerinde FETRET satırı yok.
- Çevrilecek hacim: **1.424 arayüz dizesi + 246 kart (181.639 karakter)** + 31 kişi profili + tarih notları.
- **Yapısal engel:** motor cümleleri Türkçe hâl ekleriyle kuruyor (`motor/dil.js`: "Mehmed'i", "Bursa'ya"). Sözlükle birebir çeviri bu yüzden çalışmaz. Aşama 1a'da metin üretimi **anahtar + parametre** biçimine çevrilecek; her dil kendi dilbilgisini uygulayacak.
- **Eksik anahtar denetimi:** FETRET için yok. Aşama 1a'da eklenecek.

## 5. Mevcut oyun kuralları

Ayrıntı ve formüller: [denetim/motor.md §5-7](denetim/motor.md). Özet:

| Konu | Şimdiki kural |
|---|---|
| Zaman | 44 mevsimlik tur (Güz 1402 – Yaz 1413). Gün, duraklatma, hız yok. |
| Bir mevsimde | 3 divan eylemi + 1 ordu hamlesi + bedelsiz eylemler. Mevsim sonu 23 adımlı sabit sırayla işlenir. |
| Kaynaklar | İki tane: **akçe** (üst çubukta "21 (+2)" = hazine ve mevsimlik net) ve **asker** ("32 / 32" = bölük / ordu tavanı). Erzak, prestij, insan havuzu yok. |
| Meşruiyet | Dört çubuk: Hanedan, Ulema, Gaziler, Halk. Her birinin döküm kalemleri var. |
| Sadakat | 31 adlandırılmış kişinin her biri dört kardeşe ayrı sadakat taşır; kalem kalem dökümü var. |
| Ordu | Kardeş başına tek ordu, tek konum, tek sayı. Birlik türü, komutan ataması, ikmal yok. Hareket anlık. |
| Muharebe | Tek zarlı tek adım. Mağlup %32, galip %10-22 kayıp verir. |
| Duruş (Karşıla / Temkinli / Bekle) | **Yalnızca savunmada**, komşu ile saldırı gelince ordunun karşılamaya gidip gitmeyeceğini belirler. Rakip yapay zekâ bu ayarı hiç değiştirmez. Adlar bunu anlatmıyor. |
| Kuşatma | Var: ilerleme, yıpranma, hücum, yardım, çıkış hareketi. |
| Boğaz geçişi | Var: Çanakkale ve İstanbul boğazları; gemi ya da "gemi dostu" gerekir. |
| Diplomasi | Dış güçlerle hediye, ittifak, evlilik (yalnız evet/hayır bağı). Kardeşle ahit (saldırmazlık / ittifak, 8 mevsim). Haraç, rehine verme, maddeli antlaşma yok. |
| Timur | Yalnızca "tâbi" bayrağı. Bir hata: Timur ölünce oyuncunun tâbi bayrağı kalkmıyor. |
| Entrika ("Tertip") | 5 tür: suikast, ayartma, isyan, iftira, kaçırma. Çok mevsimli ilerleme, karşı önlem var. |
| Olaylar | 246 kart: 147 "tarihte olan", 99 "alternatif"; 28'i zincir, 43'ü tekrar edebilir. Kartlar yalnız oyuncu için işler. |
| Hedefler | 32 hedef (kardeş başına 8). Ön koşul var; birbirini dışlayan hedef yok. |
| Yapay zekâ | Anlık puanlama (kişilik + tehdit + kin + tarihî eğilim). Plan yapmaz. Hile yok; zorluk yalnız gelir çarpanı ve sefer eşiğidir. |
| Zafer | Bayezid'in dört oğlundan hayatta kalan tek kişi olmak. 1413 sonunda birden çok kardeş yaşıyorsa sonuç "fetret sürüyor". |
| Yenilgi | Oyuncunun şehzadesi ölürse oyun biter; veraset yok. |
| Denge (40 oyunluk örnek) | Zafer oranı: Süleyman %25, Mehmed %15, Musa %15, İsa %2,5. Tarihî galip Mehmed öne çıkmıyor; İsa neredeyse hiç kazanamıyor. |

**Var / kısmen / yok tablosu** (brief Bölüm 6'ya göre): [denetim/motor.md §7](denetim/motor.md). Kısaca **yok**: gün tabanlı zaman, duraklat/hız, ikmal, prestij, birlik türleri, süreli etken (modifier) nesnesi, evlilik-doğum-veraset, haraç. **Kısmen**: il alanları, Timur'a tâbilik, gecikmeli etki, hedef ağacı, hizipler, sağlık ve ölüm, yapay zekâ.

Denetimde bulunan tutarsızlıklar (Aşama 1'de düzeltilecek; şimdi dokunulmadı): beylerbeyi etkisi metinde %2, kodda %1,5; "tedbir" hiç azalmıyor; tüccar loncaları Bursa ve Edirne'nin "beyi" sayılıp gelirlerini ölçekliyor; tur sayacı bir yerde 0, bir yerde 1 tabanlı; günlük sınırsız büyüyor.

## 6. Arayüz metinleri

Tam tablo: [denetim/ui-metinleri.md](denetim/ui-metinleri.md).

- 1.424 dize: **1.073 anlaşılır, 315 kısmen, 18 anlaşılmaz**, 18'i ekranda görünmüyor. (Değerlendirme terim sözlüğüne dayalı kural + örneklemeli elle denetimdir; her satır tek tek elle puanlanmadı.)
- **Açıklamasız eski terimler:** salma, ahit, ihsan, tertip, tedbir, ulûfe, hatır, huruç, metbu; ayrıca teknik sözcükler: kip, tohum, yuva.
- **Aynı kavrama birden çok ad:** gönül / bağlılık / sadakat; eylem hakkı / eylem puanı / divan eylemi; akçe / kese.
- **Uzunluk:** kart başlıkları ve gövdeleri brief'teki sınırların içinde. Kart **seçenek etiketlerinin 708'inden 481'i 40 karakteri, 325'i 48 karakteri aşıyor**; hepsi kısaltılacak.
- Birçok açıklama yalnız `title` özniteliğinde; dokunmatik ekranda görünmüyor.

## 7. Sekmeler ne yapıyor

| Sekme | İçerik | Not |
|---|---|---|
| **Divan** | Mevsimin eylemleri: asker yaz, salma, divan topla, ordu duruşu, sefer ve yürüyüş emirleri, imar. | 320 px'te 1.514 px uzunluğunda; çok kaydırma gerekiyor. |
| **İller** | 18 ilin sahibi, geliri, kalesi, huzursuzluğu. | Nüfus, ticaret, il bazında sadakat yok. |
| **Saray** | 31 kişinin kime ne kadar bağlı olduğu, makam atamaları, hediye (ihsan), söz verme. | 320 px'te 2.407 px uzunluğunda. |
| **Kardeşler** | Diğer üç şehzadenin durumu, kin, ahit önerisi, tutsak kardeş için karar. | Aile ağacı, anne, eş, çocuk yok. |
| **Tertip** | Gizli planlar: suikast, ayartma, isyan çıkarma, iftira, kaçırma; karşı önlem ("tedbir"). | "Tertip" sözcüğü açıklanmıyor. Yeni adı: **Entrika**. |
| **Hedefler** | Şehzadeye özel 8 hedef, ödül ve tarihî/alternatif etiketi. | Ağaç değil, düz liste. |
| **Defter** | Gelir ve gider dökümü, siyasetler (8 süreli politika). | Geçmiş mevsimlerin kaydı yok. |
| **Günlük** | Olay günlüğü, süzgeçli. | Kararla sonucu arasındaki bağ görünmüyor. |

Pencereler: 12 tür (olay kartı, esir kararı, kişi kartı, söz, vakayiname, menü, oyun sonu vb.). **Muharebe için özel pencere ve mevsim sonu özeti yok**; sonuçlar haber listesi olarak gelir. Etkileşimli rehber yok, yalnızca "Bu mevsim ne yapabilirsin?" kutusu.

## 8. Mobil davranış ve performans

Ölçümler başsız Chromium ile alındı (ayrıntı: [denetim/arayuz.md §4, §6](denetim/arayuz.md)).

- **Yatay taşma yok** (320 / 360 / 390 / 768 px).
- **Harita yazıları telefonda okunmuyor:** 390 px'te il adı 8,1 px; 320 px'te 4,6 px.
- **Dikey sıkışıklık:** 320×568'de panel gövdesine 170 px kalıyor.
- **Tablet düzeni yok:** 768 px'te telefon düzeni kullanılıyor.
- **Dokunma hedefleri:** ana düğmeler 44 px; harita kipi düğmeleri 34-36 px, yakınlaştırma 40 px, süzgeçler 36 px (hedef 44 px).
- **Güvenli alan** yalnızca alt çubukta uygulanıyor.
- **Yazı tipi:** web yazı tipi yok, sistem serif yığını. Koyu tema yok.
- **Performans iyi:** ilk yüklemede 35 istek, 1,32 MB ham / yaklaşık 319 KB sıkıştırılmış. `kartlar.json` tek başına 613 KB ve giriş ekranından önce yükleniyor (tembel yüklenmeli). Tam yeniden çizim yaklaşık 1 ms, mevsim sonu 13-21 ms.
- **Ölçülemeyenler:** canlı sitedeki sıkıştırma ve önbellek başlıkları; gerçek cihazda dokunma hareketleri; orta seviye telefonda kare hızı.

## 9. Mevcut tarih verisinin doğruluk denetimi

`veri/tarih_verisi.json`: 39 kişi, 12 dış güç, 29 olay, 7 "tarihî akış" durağı, 82 kaynak anahtarı.

**Yapısal bulgu:** kayıtlar kaynaklı ve çelişkiler işaretli; iyi bir temel. Ancak 82 kaynağın 44'ü Wikipedia, 28'i TDV İslâm Ansiklopedisi, **yalnızca 1'i TTK yayını**. Kastritsis'in kitabı doğrudan okunmamış (dosyanın kendi notu). Yeni kaynak kuralına (TTK esas) göre bütün kayıtlar yeniden dayandırıldı; sonuç `data/kronoloji.json` ve `data/karakterler.json` dosyalarıdır.

**Kayıt kayıt karşılaştırma** (mevcut oyun verisi → yeni doğrulanmış veri): `01-kronoloji.md` §5 ve `02-karakterler.md` §6'da tablo hâlinde durur; orada hangi kaydın doğrulandığı, hangisinin düzeltildiği ve hangisinin TTK'da doğrulanamadığı tek tek yazılıdır.

Güven etiketi eşlemesi: eski `yuksek / orta / dusuk` → yeni `A / B / C` birebir değildir; her kayıt yeniden değerlendirildi.

---

## Denetimden çıkan kararlar

1. **Zaman modeli:** gün tabanlı, duraklatılabilir saate tam geçiş mevcut tabanda "zor" (mevsim varsayımı tur işleyicisine, eylem bütçesine, yapay zekâya, kart pencerelerine ve 99 testin çoğuna gömülü). Karar ve gerekçe: `03-sistem-tasarimi.md` §2.
2. **Kimlikler korunur:** 18 il, 4 şehzade, 31 aktör, 9 saray kimliği aynen kalır; yeni iller eklenirse eşleme tablosu yazılır.
3. **Kayıt:** sürüm 3; sürüm 2 kayıtları taşınmaz, silinmez.
4. **Çeviri:** önce metin üretimi anahtar tabanına çevrilir (Aşama 1a), çeviri ondan sonra.
5. **Dış testler:** FETRET'i sabitleyen dört portal testi her PR'da çalıştırılır.
