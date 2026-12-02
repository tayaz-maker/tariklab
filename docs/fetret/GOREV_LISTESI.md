# FETRET — Görev Listesi

Durumlar: `BEKLIYOR` / `DEVAM` / `BITTI` / `BLOKE`. Bir madde ancak kanıtla `BITTI` olur (test çıktısı, komut sonucu ya da ekran görüntüsü); kanıt satırın yanına yazılır. Kanıt sütunundaki test adları `scripts/fetret-*.test.mjs` dosyalarındaki testlerdir.

## 0. Önce yap

| No | Madde | Durum | Kanıt |
|---|---|---|---|
| G-01 | Repo incelendi: mevcut oyunların yapısı, Cloudflare Workers dağıtımı, AI altyapısı | BITTI | Repo yapısı ve kuralları K-01, K-02, K-03, K-21'de; oyun `public/games/fetret/` altında, testler `scripts/fetret-*.test.mjs`. |
| G-02 | Aynı yapı ve repo kuralları kullanılıyor (PR, test, Cloudflare yayın doğrulama) | DEVAM | Dal `fetret/faz-1-cekirdek-motor`; testler repo test komutuna giriyor. CI için `fetret-quality.yml` eklendi (K-63). PR Faz 2'de, katalog kaydı, birleştirme ve Cloudflare doğrulaması Faz 5'te (K-64). |
| G-03 | Bu görev listesi yazıldı; promptun tüm maddeleri ayrı satır | BITTI | Bu dosya: 10 bölüm (0-9), 95 numaralı madde. |
| G-04 | Belirsiz kararlar KARAR_GUNLUGU.md'ye tek satırla yazılıyor | DEVAM | KARAR_GUNLUGU.md: K-01 ... K-90. |

## 1. Oyun tasarımı

| No | Madde | Durum | Kanıt |
|---|---|---|---|
| T-01 | Tür: sıra tabanlı hafif strateji + saray entrikası | DEVAM | Tarayıcıda oynanıyor: mevsim mevsim sıra, harita ve ordu, divan eylemleri, saray (sadakat, makam), kardeşler (ahit, esir), tertip sekmesi. Kanıt: `node scripts/fetret-browser.mjs` (dört oyun). Faz 2 denetimi bekleniyor. |
| T-02 | 1402-1413, 11 yıl x 4 mevsim = 44 tur | BITTI | Test: "takvim: Güz 1402'den Yaz 1413'e 44 mevsim"; "kabul: ... 44 turluk oyun". |
| T-03 | Bir oyun 1-2 saat sürer | DEVAM | Ölçüm: tam bir oyunda 44 mevsim, 32-35 olay kartı ve mevsimde en çok 3 divan + 1 ordu eylemi, yani 200-260 karar; karar başına 20-30 saniyeyle 70-130 dakika. İnsan oyuncuyla süre ölçümü son kabulde. |
| T-04 | 4 oynanabilir şehzade | DEVAM | Motor ve terminal: test "kabul: dört şehzadenin her biriyle..." ve "terminal oyunu". Tarayıcı Faz 2. |
| T-05 | Süleyman: Edirne, zengin, Bizans/Venedik diplomasisi, gazi güveni zayıf | DEVAM | Veri: 10 il, 50 akçe, gazi 34, `sulhsever`; test "karakter özellikleri..." (Bizans +4, uç beyi -3). Tarayıcı Faz 2. |
| T-06 | Mehmed: Anadolu, yavaş büyür, sabırlı | DEVAM | Veri: 2 il (Amasya, Sivas), `sabirli`, `adil`. Tarayıcı Faz 2. |
| T-07 | Musa: Rumeli, uç beyleri, Eflak, Şeyh Bedreddin, yüksek risk | DEVAM | Veri: topraksız, `gazi_sehzade`; test "emanet: ...", "Musa'nın geçişi", hedef ağacı (Şeyhin duası, Tuna'nın ötesi, Akıncının gönlü). Tarayıcı Faz 2. |
| T-08 | İsa: Bursa, zor mod | DEVAM | Veri: Bursa ve Karesi, zorluk "çok zor". Tarayıcı Faz 2. |
| T-09 | Kazanma: 1413'te hayatta kalan tek şehzade olmak | BITTI | Test: "sonuç: tek yaşayan oyuncu kazanır, ölen kaybeder, 1413 yazında taht paylaşılmışsa fetret sürer". |
| T-10 | Kaybetme: ölmek | BITTI | Aynı test (ölüm sonucu) ve "kabul" testindeki ölümle biten oyunlar. |
| T-11 | Meşruiyet 4 ayrı çubuk (hanedan, ulema, gaziler, halk); biri dolarken öbürü yanar | DEVAM | Motor: test "meşruiyet 0-100..." ve "ödünleşim: bir çubuğu dolduran her eylem...". Çubukların ekranda gösterimi Faz 2. |
| T-12 | Sadakat: beyler, vezirler, ulema, tüccarlar ve dış güçler (Bizans, Sırbistan, Eflak, Venedik, Cenova, Karamanoğulları) her tur yeniden hesaplar ve taraf değiştirebilir | DEVAM | Motor: test "sadakat her mevsim yeniden hesaplanır...", "uç beyi safını değiştirirken...", "dış güçler zayıfı..."; veri: 31 aktör, 11 dış güç. Ekran Faz 2. |
| T-13 | Kardeş kanı ikilemi: öldürmek güç verir, meşruiyeti düşürür; öldürmezsen o seni hedef alır | DEVAM | Motor: test "kardeş kanı: ...", "fetva: ...", "merhametin bedeli: ...", "öldürmezsen o seni hedef alır: ..." (24 oyunda kinli 26, kinsiz 6 düşmanca iş; K-51). Ekran Faz 2. |
| T-14 | Her olay kartında "tarihte olan" / "alternatif" etiketi | DEVAM | Veri: test "olay kartları: en az 150, hepsi etiketli..." (246 kart). Ekranda etiket Faz 2. |
| T-15 | Oyun sonunda oyuncuya özel vakayiname (Aşıkpaşazade/Neşri üslubu) | DEVAM | Her yıl sonunda bir bölüm, oyun sonunda kapanış ve "tarihte öyle olmamıştı"; vakayiname penceresi (kopyala, metin olarak indir). Test "vakayiname: ..." (`fetret-anlati.test.mjs`); `node scripts/fetret-anlati-browser.mjs` 5/5 (indirilen dosya ekrandaki metinle birebir); dört tam oyunda bölüm sayısı = biten yıl + 2 (`fetret-browser.mjs`). Bağımsız denetim (Faz 3-4) yapıldı; bulguları düzeltildi ve testlendi (K-86 ... K-90). Test "hazır vakayiname üslubu: ...". Canlı doğrulama bekleniyor. |

## 2. Tarih kuralları

| No | Madde | Durum | Kanıt |
|---|---|---|---|
| H-01 | Tüm kişi, tarih, olay verisi tarih_verisi.json içinde kaynak notuyla | BITTI | Test: "her tarih kaydının kaynağı, kaynak notu ve güven düzeyi var"; "veri denetimi temiz". Denetimin bulduğu veri dışı cümleler (Sinop, Gelibolu, Mustafa) veriye bağlandı (K-56). |
| H-02 | Web aramasıyla doğrulama yapıldı | DEVAM | tarih_verisi.json: 81 kaynak, hepsi bağlantılı; dört bağımsız denetim 225 kartı kapsadı (K-36); Silistre (K-38) ve Timur'un Kütahya ordugâhı (K-56) için ayrıca arama. İkinci bağımsız denetim 21 temel kartı web kaynaklarıyla, 27 kartın Kastritsis sayfa atıfını kitabın metniyle karşılaştırdı; bulguları uygulandı (K-66). Üçüncü denetim bekleniyor. |
| H-03 | Çelişen kaynaklarda "kaynaklar çelişiyor" etiketi; tek versiyon kesinmiş gibi yazılmıyor | DEVAM | Veri ve motor: test "çelişen kaynaklar tek versiyona indirilmemiş"; günlük kayıtları `celiski` taşır (terminalde "[kaynaklar çelişiyor]"). Ekran Faz 2. |
| H-04 | Verilen bilgiler doğrulandı: Ankara 1402, Süleyman'ın ölümü 1411, Çamurlu 1413, Bedreddin kazasker, 1403 antlaşması, İsa'nın akıbeti | BITTI | Test: "görevde adı geçen olgular veride doğru ve kaynaklı duruyor". |
| H-05 | Tarihî modda AI olgu değiştiremez; alternatif modda değişiklik etiketlenir | DEVAM | Yazı, motorun verdiği olgu kartına göre denetlenir: olgularda olmayan yıl ya da özel ad geçen çıktı atılır (test "tarihî modda yapay zekâ olgu değiştiremez: ..."); farkı motor hesaplar (`tarihtenSapma`), modele giden farklar motorun listesidir (`node scripts/fetret-anlati-browser.mjs` 5/5). Her yazının altında kaynağı yazar (K-82). Bağımsız denetim (Faz 3-4) yapıldı; bulguları düzeltildi ve testlendi (K-86 ... K-90). Test "tarihî modda yapay zekâ olgu değiştiremez: ..." denetimin bulduğu on atlatma yolunu da kapsar. |

## 3. Mimari

| No | Madde | Durum | Kanıt |
|---|---|---|---|
| M-01 | Katman 1: deterministik motor (kurallar, sayılar, sadakat, savaş, sonuçlar düz kodla) | BITTI | 23 modül, `public/games/fetret/motor/`; 59 kural testi (`fetret-motor.test.mjs`) ve 8 anlatı testi (`fetret-anlati.test.mjs`). |
| M-02 | Tohumlu rastgelelik | BITTI | Test: "determinizm: aynı tohum aynı oyunu..."; motorda `Math.random` ve saat yok (arama boş). |
| M-03 | JSON oyun durumu | BITTI | Test: "kabul" (her mevsim JSON gidiş-dönüş değişmezi, K-48). |
| M-04 | Kaydet / yükle | BITTI | Test: "kaydet / yükle: ...", "kayıt yuvaları: ..."; "kabul" testinde her mevsim kaydet-yükle. |
| M-05 | Motorda AI karar vermez | BITTI | Motorda ağ çağrısı yok: `fetch`, `XMLHttpRequest`, `WebSocket`, `import(` araması boş; rakipler `rakip.js` kurallarıyla oynar. |
| M-06 | Katman 2: tarih veritabanı | BITTI | `veri/tarih_verisi.json`: 81 kaynak, kişi, güç, olay ve tarihî akış kayıtları; test "veri denetimi temiz". |
| M-07 | Olay kartı havuzu: en az 150 kart, kaynaklı | BITTI | 246 kart; test "olay kartları: en az 150, hepsi etiketli, kaynaklı ve kaynak notlu"; `node scripts/fetret-kart-denetle.mjs` -> "Denetim temiz." (uyarı yok) |
| M-08 | Katman 3: AI anlatı katmanı | DEVAM | Üç parça: ortak çekirdek (`motor/anlati.js`, `motor/anlati-istem.js`), sunucu ucu (`src/lib/ai/fetret-anlati.ts`, `src/routes/api.ai.fetret.ts`), istemci (`arayuz/anlati.js`). Testler: `fetret-anlati.test.mjs` (8), `fetret-ai-sunucu.test.mjs` (7), `node scripts/fetret-anlati-browser.mjs` (5 senaryo). Bağımsız denetim (Faz 3-4) yapıldı; bulguları düzeltildi ve testlendi (K-86 ... K-90). Gerçek modelle canlı deneme bekleniyor (K-84). |

## 4. AI katmanı

| No | Madde | Durum | Kanıt |
|---|---|---|---|
| A-01 | Küçük ve hızlı model; tur başına en fazla 1-3 çağrı; oyun başına toplam limit | DEVAM | Model: `claude-haiku-5-5` (yoksa `grok-4.5`; `AI_MODEL` ile değişir), belirteç sınırı 80-420. Bütçe: mevsimde 3, oyunda 90, yeniden deneme dahil (K-78). Test "çağrı bütçesi: ...", "istem sunucuda kurulur: ..."; tarayıcıda "mevsimde en çok üç çağrı" denetimi. Bağımsız denetim (Faz 3-4) yapıldı; bulguları düzeltildi ve testlendi (K-86 ... K-90). |
| A-02 | Sabit JSON şeması; motor doğrular; geçersizse yeniden dener; olmazsa hazır şablon; AI çökse oyun durmaz | DEVAM | Sabit şemalar (`SEMALAR`), `anlatiDogrula`, bir kez yeniden deneme, olmazsa `anlatiSablonu`. Test "şema denetimi: ...", "hazır metinler her zaman geçerlidir: ..." (1500'den çok hazır metin), "sağlayıcı çökse de uç çökmez"; `node scripts/fetret-anlati-browser.mjs` 2/5 (bozuk çıktı: iki istek, sonra hazır metin) ve 4/5 (çökük, 500, erişilmez uç: oyun sürer). Bağımsız denetim (Faz 3-4) yapıldı; bulguları düzeltildi ve testlendi (K-86 ... K-90). Asılı uç senaryosu eklendi (4/5). |
| A-03 | Özellik A: karakter sesi (kararı motor verir, AI gerekçeyi karakterin ağzından söyler); profil kartları (çıkar, korku, hırs, hafıza) | DEVAM | Kişi penceresi: ses (hazır söz + "Kendi ağzından dinle"), profil kartında çıkar, korku, hırs ve hafıza; mevsim haberlerinde en önemli karakter olayının sesi. Kararı motor verir (bağlılık dökümü olgu kartına girer). `node scripts/fetret-anlati-browser.mjs` 1/5. Bağımsız denetim (Faz 3-4) yapıldı; bulguları düzeltildi ve testlendi (K-86 ... K-90). |
| A-04 | Özellik B: serbest yazıyla diplomasi (yapılandırılmış söz: tür, hedef, değer; motor denetimi; tutulmayan söz hafızaya yazılır, ihanet olarak döner) | DEVAM | Serbest yazı kutusu -> kâtibin yorumu (tür, hedef, değer) -> oyuncu onayı -> `sozVer`; söz defteri, "sözü tut", vadesi yaklaşan söz uyarısı; tutulmayan söz hafızaya yazılır ve ihanet olarak döner. Test "söz: ..." (3 test, `fetret-motor.test.mjs`), "serbest yazıdan söz: ..."; `node scripts/fetret-anlati-browser.mjs` 1/5 ve 2/5. Bağımsız denetim (Faz 3-4) yapıldı; bulguları düzeltildi ve testlendi (K-86 ... K-90). Test "söz: sıra önemlidir; ..." ve olumsuz cümle, bileşik sayı sınamaları. |
| A-05 | Özellik C: yıl sonu raporu ve vakayiname | DEVAM | Yıl sonu haberlerinde o yılın bölümü; oyun sonunda kapanış; vakayiname penceresi. `node scripts/fetret-anlati-browser.mjs` 1/5 (yıl bölümü kayda yazılır) ve 5/5. Bağımsız denetim (Faz 3-4) yapıldı; bulguları düzeltildi ve testlendi (K-86 ... K-90). |
| A-06 | Özellik D: alternatif tarih farkını motor hesaplar, AI "tarihte öyle olmamıştı" diye anlatır | DEVAM | `tarihtenSapma` farkı hesaplar; `sapmaIstegi` bu listeyi olgu olarak verir; yazı sonuç penceresinde "Tarihte öyle olmamıştı" başlığı altında, motorun maddeleriyle birlikte durur. `node scripts/fetret-anlati-browser.mjs` 5/5: modele giden farklar motorun listesiyle birebir. Bağımsız denetim (Faz 3-4) yapıldı; bulguları düzeltildi ve testlendi (K-86 ... K-90). Test "'tarihte öyle olmamıştı' anlatısı motorun saydığı farklara değinmek zorundadır; ...". |
| A-07 | AI'yı bozma denemeleri (rol dışı istek, kod isteme, talimat değiştirme) etkisiz; oyuncu metni her zaman veri | DEVAM | Test "istem enjeksiyonu: ..." (saldırı yazıları ve düşman çıktılar), "geçersiz istek modele gitmez", "istem sunucuda kurulur"; `node scripts/fetret-anlati-browser.mjs` 3/5: düşman çıktı ve üç enjeksiyon yazısından sonra oyun durumu birebir aynı, ekrana sızıntı yok, yazı HTML olarak işlenmiyor. Gerçek modelle deneme yayından sonra (K-84). Bağımsız denetim (Faz 3-4) yapıldı; bulguları düzeltildi ve testlendi (K-86 ... K-90). |

## 5. Görsel

| No | Madde | Durum | Kanıt |
|---|---|---|---|
| V-01 | SVG tabanlı bölge haritası | DEVAM | `arayuz/harita.js`: 18 il, komşu ülkeler, adalar, nehirler, boğazlar, şehir ve sancak simgeleri; kaydırma ve yakınlaştırma. Kanıt: `node scripts/fetret-browser.mjs` (haritada 18 il sayılır, ile tıklanınca il paneli açılır); `artifacts/fetret/ekran-masaustu-oyun.png`. Faz 2 denetimi bekleniyor. |
| V-02 | 4 şehzade için ayrı renk (kırmızı, mavi, yeşil, sarı) | DEVAM | Veri: Süleyman kırmızı, Mehmed mavi, Musa yeşil, İsa sarı; harita, lejant, sancaklar ve kardeş kartları bu renklerle boyanır (ekran görüntüleri). Faz 2 denetimi bekleniyor. |
| V-03 | Minyatür estetiği | DEVAM | Kâğıt zemin, lacivert ve altın çerçeve, al başlıklar, bezeme şeridi, sekiz köşeli yıldız amblemi, minyatür üslubunda şehir ve sancak simgeleri (`stil.css`, `parcalar.js`). Ekran görüntüleri `artifacts/fetret/`. Faz 5 cilası ve denetim bekleniyor. |
| V-04 | Telifli görsel, font, ses yok; her şey özgün ya da telifsiz | DEVAM | Oyun klasöründe resim, yazı tipi ve ses dosyası yok (yalnız .js, .json, .css, .html); yazı tipleri aygıttan gelir, bütün çizimler kodla üretilen özgün SVG (K-61). Son teslimde dosya taramasıyla yeniden kanıtlanacak. |
| V-05 | Mobil uyumlu | DEVAM | `node scripts/fetret-browser.mjs`: iki oyun 390x844 dokunmatik ekranda baştan sona oynanır; her ekranda yatay taşma denetimi geçer; dokunmayla ipucu açılır. `artifacts/fetret/ekran-telefon-oyun.png`. Son kabul (S-17) bekleniyor. |
| V-06 | Arayüz Türkçe | DEVAM | `node scripts/fetret-browser.mjs`: her ekran görüntüsünde `lang="tr"` ve görünen yazıda İngilizce arayüz sözü ile ham değer (undefined, NaN) taraması geçer. Faz 2 denetimi bekleniyor. |
| V-07 | Harita eksiksiz, hatasız, tutarlı ve mantıklı (23:23 talimatı): bütün iller, komşuluklar oyun verisiyle birebir, boğazlar, komşu devletler, denizler, nehirler; otomatik denetim ve gözle kontrol | DEVAM | Harita verisi, üretici ve denetçi: test "harita eksiksiz ve tutarlı"; önizleme `artifacts/fetret/harita-onizleme.png`. Oyun içi çizim Faz 2. |

## 6. Faz kabul kriterleri

| No | Madde | Durum | Kanıt |
|---|---|---|---|
| F1-1 | Faz 1: AI'sız çekirdek motor + testler + kardeş kanı ve sadakat mekaniği | DEVAM | Motor ve testler tamam (94 test). Bağımsız denetim 13 bulgu verdi; 12'si düzeltildi ve testlendi (K-51 ... K-58), İkinci denetim bir engel daha buldu (suikast sarmalı) ve kart düzeltmeleri istedi; hepsi uygulandı (K-65 ... K-67). Kapanış denetimi bekleniyor. |
| F1-2 | Faz 1 kabul: terminalde 44 turluk oyun baştan sona oynanıyor | DEVAM | Test "terminal oyunu: dört şehzadeyle bot baştan sona oynar...; elle oyun da ilerler". Bağımsız denetçi 8 bot oyununu ve bir elle oyunu kendisi oynadı: hepsi sonuçla bitti. Kapanış denetimi bekleniyor. |
| F1-3 | Faz 1 kabul: testler geçiyor | DEVAM | `node --test 'scripts/fetret-*.test.mjs'` -> 94 geçti, 0 kaldı (iki denetçi ayrı ayrı çalıştırdı: kararsız test yok). Repo test komutu (CI) ve kapanış denetimi bekleniyor. |
| F2-1 | Faz 2: harita, arayüz, olay kartları, tam oynanabilir akış | DEVAM | Giriş, yeni oyun (şehzade, kip, zorluk, tohum), oyun ekranı, olay kartı, esir ve ahit kararları, sefer öngörüsü, mevsim haberleri, sonuç ve "tarihte öyle olmamıştı" dökümü, kayıt yuvaları çalışıyor. Kanıt: `node scripts/fetret-browser.mjs`. Bağımsız denetim bekleniyor. |
| F2-2 | Faz 2 kabul: tarayıcıda baştan sona oynanıyor | DEVAM | `node scripts/fetret-browser.mjs` -> "FETRET tarayıcı testi geçti: 4 oyun" (Süleyman 44 mevsim fetret; Mehmed, Musa, İsa ölümle bitti; konsol hatasız; kayıt birebir geri yüklendi). Rapor: `artifacts/fetret/tarayici-raporu.json`. Bağımsız denetim bekleniyor. |
| F3-1 | Faz 3: AI anlatı katmanı (A, C) + yedek şablonlar | DEVAM | A ve C tarayıcıda çalışıyor; her yazının hazır karşılığı var. Kanıt: A-03, A-05 satırları; `node scripts/fetret-anlati-browser.mjs`. Bağımsız denetim (Faz 3-4) yapıldı; bulguları düzeltildi ve testlendi (K-86 ... K-90). Kapanış: son denetimde yeniden bakılacak. |
| F4-1 | Faz 4: serbest yazıyla diplomasi + söz/ihanet hafızası (B), alternatif tarih (D) | DEVAM | B ve D tarayıcıda çalışıyor. Kanıt: A-04, A-06, A-07 satırları; `node scripts/fetret-anlati-browser.mjs`. Bağımsız denetim (Faz 3-4) yapıldı; bulguları düzeltildi ve testlendi (K-86 ... K-90). Kapanış: son denetimde yeniden bakılacak. |
| F5-1 | Faz 5: bot denge testi (4 şehzade için binlerce bot oyunu), kazanma oranları dengelendi | BEKLIYOR | |
| F5-2 | Faz 5: cila ve mobil | BEKLIYOR | |
| F5-3 | Faz 5: yayın ve yayın doğrulama | BEKLIYOR | |

## 7. Çalışma kuralları

| No | Madde | Durum | Kanıt |
|---|---|---|---|
| C-01 | Çalışmayan ya da test edilmemiş hiçbir şey "bitti" denmedi; sayılar ve tarihler çalıştırılarak doğrulandı | DEVAM | Her madde test adıyla kanıtlanıyor; kanıtsız madde BITTI yazılmıyor. |
| C-02 | Faz 1-2'de oynanış kalitesine odaklanıldı | DEVAM | Faz 1: denge ve oynanış için K-23 ... K-28, K-42 ... K-47 kararları; bot oyunlarıyla ölçüldü. |
| C-03 | Uzun işlerde tek satırlık durum mesajları | DEVAM | Oturum boyunca kısa durum mesajları gönderildi. |
| C-04 | En sonda: oyunun adresi, nasıl oynanır, bilinen eksikler, karar günlüğü özeti | BEKLIYOR | |

## 8. Tamamlama garantisi

| No | Madde | Durum | Kanıt |
|---|---|---|---|
| S-01 | Hiçbir adım atlanmadı, küçültülmedi; yapılamayan "BLOKE: sebep" diye yazıldı | DEVAM | Şu ana dek atlanan ya da BLOKE madde yok. |
| S-02 | Her "devam"da önce bu liste ve karar günlüğü baştan okundu | DEVAM | 2 Aralık 08:16, 13:12 ve 19:23 "devam"larında iki dosya baştan okundu; Faz 1 kapanışından önce yeniden okundu. |
| S-03 | Faz sonu denetimi: işi görmemiş ayrı ajan listeyi ve kodu karşılaştırdı (her faz için) | DEVAM | Faz 1: bağımsız denetçi 81 komut çalıştırdı, 13 bulgu verdi (3'ü kapatmayı engelliyordu); hepsi ele alındı (K-51 ... K-58). İkinci denetim (97 komut) düzeltmeleri kendi deneyleriyle sınadı, yeni bir engel ve kart düzeltmeleri bildirdi; uygulandı (K-65 ... K-67). Faz 2: bağımsız denetçi oyunu kendisi oynadı (iki şehzade, masaüstü ve telefon), 3 engel ve 12 düzeltme bildirdi; uygulandı (K-68 ... K-73). İki faz için de kapanış denetimi bekleniyor. Faz 3-4: bağımsız denetçi 48 komut ve kendi deneyleriyle 7 bulgu verdi (2'si yüksek); hepsi uygulandı (K-86 ... K-90). |
| S-04 | Yer tutucu yok: TODO, FIXME, "ileride", sahte veri, boş fonksiyon araması temiz | DEVAM | Faz 1 kodunda denetçinin araması temiz: TODO, FIXME, XXX, HACK, lorem, placeholder, dummy, mock yok; boş işlev gövdesi yok; "ileride", "şimdilik", "sahte" eşleşmelerinin hepsi kart metni ya da test dublörü. Son teslimde bütün kod için yinelenecek. |
| S-05 | Alt sınır: 4 oynanabilir şehzade | DEVAM | Motor ve terminalde dört şehzade oynanıyor (test "kabul", "terminal oyunu"). Tarayıcı Faz 2. |
| S-06 | Alt sınır: 44 tur | BITTI | Test: "takvim: ... 44 mevsim"; "kabul" (oyun 44 mevsimi aşamaz, fetret sonucu 44. mevsimde). |
| S-07 | Alt sınır: en az 150 kaynaklı olay kartı | BITTI | 246 kart; test "olay kartları: en az 150, hepsi etiketli, kaynaklı ve kaynak notlu". |
| S-08 | Alt sınır: en az 20 adlandırılmış karakter/güç | BITTI | Test: "alt sınırlar: ... 20'den çok adlandırılmış karakter ve güç" (31 aktör). |
| S-09 | Alt sınır: 4 meşruiyet çubuğu | BITTI | Test: "alt sınırlar: 4 şehzade, 4 meşruiyet çubuğu, 2 mod...". |
| S-10 | Alt sınır: tarihî ve alternatif mod | DEVAM | Motor: test "dünya olayları tarihî modda...", "alternatif modda dünya olayları kayar..."; mod seçimi ekranı Faz 2. |
| S-11 | Alt sınır: 4 AI özelliği (A, B, C, D) | DEVAM | A, B, C, D tarayıcıda çalışıyor (A-03 ... A-06). Denetim ve canlı doğrulama bekleniyor. |
| S-12 | Son kabul 1: 4 şehzadenin her biriyle baştan sona bir oyun oynandı, sonuç kaydedildi | BEKLIYOR | |
| S-13 | Son kabul 2: AI kasten kapatıldı/bozuldu; oyun yedek metinlerle sürdü | DEVAM | `node scripts/fetret-anlati-browser.mjs` 2/5 ve 4/5: bozuk, çökük, 500 dönen, erişilmez ve ayardan kapalı uç ile oyun sürdü; dört tam oyun anlatıcı kapalıyken bitti (`fetret-browser.mjs`, hiç yazı isteği gitmedi). Son kabulde yayındaki sürümde yinelenecek. |
| S-14 | Son kabul 3: prompt enjeksiyonu denemeleri etkisiz kaldı | DEVAM | `node scripts/fetret-anlati-browser.mjs` 3/5 ve test "istem enjeksiyonu: ...". Son kabulde yayındaki sürümde (ve anahtar varsa gerçek modelle) yinelenecek. |
| S-15 | Son kabul 4: tarih verisindeki her kaydın kaynak notu var (otomatik kontrol) | BITTI | Test: "her tarih kaydının kaynağı, kaynak notu ve güven düzeyi var; kaynak anahtarları tanımlı". |
| S-16 | Son kabul 5: bot dengesi raporu (kazanma oranları ve gerekçeli ayar) | BEKLIYOR | |
| S-17 | Son kabul 6: mobil ve masaüstünde ekran kontrolü | BEKLIYOR | |
| S-18 | Son kabul 7: yayınlanan adreste canlı doğrulama | BEKLIYOR | |
| S-19 | Son raporda bu listenin tamamı gösterildi (kaç BITTI, kaç BLOKE, kanıtlar) | BEKLIYOR | |

## 9. Paradox düzeyi derinlik (22:53 talimatı; ölçüt K-14)

| No | Madde | Durum | Kanıt |
|---|---|---|---|
| P-01 | Harita: en az 18 il; arazi, kale, komşuluk, boğazlar; ordu konumu ve intikal | DEVAM | Motor: test "oyun verisi: 18 il, iki yaka, boğazlar...", "boğazlar: ..."; harita çizimi Faz 2. |
| P-02 | Savaş: meydan muharebesi, kuşatma (çok mevsimli), hücum, yardım (huruç), kış ve ikmal etkisi, komutan etkisi, muharebe dökümü | DEVAM | Motor: test "muharebe gücü", "karşılama", "çözülme", "kuşatma", "taht şehri düşerse". Ekranda döküm Faz 2. |
| P-03 | Divan makamları (vezir, kazasker, beylerbeyi, subaşı) ve atama | DEVAM | Motor: test "makamlar: atama beceriyi devreye sokar...". Ekran Faz 2. |
| P-04 | Karakter becerileri ve özellikleri (şehzadeler ve aktörler); sadakati etkiler | DEVAM | Motor: test "karakter özellikleri sadakati etkiler...". Ekran Faz 2. |
| P-05 | Tertip sistemi: çok mevsimli entrika, suç ortakları, açığa çıkma, karşı tedbir | DEVAM | Motor: test "tertip: ...", "suikast tertibi tutarsa...". Ekran Faz 2. |
| P-06 | Kalıcı siyasetler (zümre imtiyazları): süregelen ödünleşimler | DEVAM | Motor: test "siyasetler: en çok üç...". Ekran Faz 2. |
| P-07 | Kardeşler arası ahit (saldırmazlık/ittifak) ve bozmanın bedeli; dış güçlerle ittifak, evlilik | DEVAM | Motor: test "ahit: ...", "rakipten gelen ahit teklifi...", "ödünleşim" (dış güçle ahit). Ekran Faz 2. |
| P-08 | Şehzade başına hedef ağacı (koşul ve ödül) | DEVAM | Motor: test "hedef ağacı: koşul sağlanınca ödül bir kez verilir...". Ekran Faz 2. |
| P-09 | Huzursuzluk ve isyan, yıkım, savaş bezginliği | DEVAM | Motor: test "huzursuzluk taşan il ayaklanır...", "taht şehri düşerse" (yıkım), "çözülme" (bezginlik). Ekran Faz 2. |
| P-10 | Taht iddiacıları (Orhan; alternatif modda Mustafa) | DEVAM | Motor: test "Orhan Çelebi: ...", "alternatif modda Mustafa bayrak açmışsa...". Ekran Faz 2. |
| P-11 | Neden dökümleri: sadakat, gelir/gider, muharebe gücü, meşruiyet değişimi | DEVAM | Motor: test "sadakat dökümü", "gelir ve gider dökümü", "muharebe gücü", "meşruiyet..." (değişim defteri). Ekranda ipucu Faz 2. |
| P-12 | Oyun kuralları: zorluk düzeyi, mod | DEVAM | Motor: test "zorluk düzeyleri: ..."; mod testleri. Seçim ekranı Faz 2. |
| P-13 | Olay zincirleri (bir kararın sonraki kartı tetiklemesi) | DEVAM | Motor: test "kart çekimi: ... zincir kartı planlanan turda gelir", "Kırşehir zinciri". Ekran Faz 2. |
| P-14 | Defter: istatistikler, yıl sonu tabloları | DEVAM | Motor: istatistikler ve yıl sonu kayıtları (test "kabul": her biten yıl için kayıt). Defter ekranı Faz 2. |
| P-15 | Arayüz: ipuçları (tooltip), harita modları (siyasi, sadakat, gelir, kale), mesaj akışı, il ve karakter panelleri | DEVAM | `node scripts/fetret-browser.mjs` "arayüz turu": meşruiyet ipucu açılır, dört harita kipi illeri farklı boyar, haritadan il paneli, saraydan kişi paneli (sadakat dökümü, çıkar-korku-hırs), günlük süzgeçleri, sekiz hedef, defter dökümleri, yardım ve 60+ kaynaklı kaynakça. Bağımsız denetim bekleniyor. |
| P-16 | Rakip yapay zekâ: cephe seçimi, ordu yürüyüşü, kuşatma/yardım, tertip, ahit, atama ve siyaset kararları | BITTI | Test: "rakip yapay zekâ: cephe seçer, yürür, kuşatır, yardıma koşar, tertip kurar, ahit yapar, atar, siyaset belirler"; "rakibin siyaset kararı hâle bakar"; "öldürmezsen o seni hedef alır: ..." (kin kararı belirler); "ahit ile kuşatma bir arada olmaz: ..." (denetimin bulduğu ahit hatası kapandı, K-52). |
