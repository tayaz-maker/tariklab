# FETRET — Görev Listesi

Durumlar: `BEKLIYOR` / `DEVAM` / `BITTI` / `BLOKE`. Bir madde ancak kanıtla `BITTI` olur (test çıktısı, komut sonucu ya da ekran görüntüsü); kanıt satırın yanına yazılır. Kanıt sütunundaki test adları `scripts/fetret-*.test.mjs` dosyalarındaki testlerdir.

## 0. Önce yap

| No | Madde | Durum | Kanıt |
|---|---|---|---|
| G-01 | Repo incelendi: mevcut oyunların yapısı, Cloudflare Workers dağıtımı, AI altyapısı | BEKLIYOR | |
| G-02 | Aynı yapı ve repo kuralları kullanılıyor (PR, test, Cloudflare yayın doğrulama) | BEKLIYOR | |
| G-03 | Bu görev listesi yazıldı; promptun tüm maddeleri ayrı satır | BEKLIYOR | |
| G-04 | Belirsiz kararlar KARAR_GUNLUGU.md'ye tek satırla yazılıyor | BEKLIYOR | |

## 1. Oyun tasarımı

| No | Madde | Durum | Kanıt |
|---|---|---|---|
| T-01 | Tür: sıra tabanlı hafif strateji + saray entrikası | BEKLIYOR | |
| T-02 | 1402-1413, 11 yıl x 4 mevsim = 44 tur | BEKLIYOR | |
| T-03 | Bir oyun 1-2 saat sürer | BEKLIYOR | |
| T-04 | 4 oynanabilir şehzade | BEKLIYOR | |
| T-05 | Süleyman: Edirne, zengin, Bizans/Venedik diplomasisi, gazi güveni zayıf | BEKLIYOR | |
| T-06 | Mehmed: Anadolu, yavaş büyür, sabırlı | BEKLIYOR | |
| T-07 | Musa: Rumeli, uç beyleri, Eflak, Şeyh Bedreddin, yüksek risk | BEKLIYOR | |
| T-08 | İsa: Bursa, zor mod | BEKLIYOR | |
| T-09 | Kazanma: 1413'te hayatta kalan tek şehzade olmak | BEKLIYOR | |
| T-10 | Kaybetme: ölmek | BEKLIYOR | |
| T-11 | Meşruiyet 4 ayrı çubuk (hanedan, ulema, gaziler, halk); biri dolarken öbürü yanar | BEKLIYOR | |
| T-12 | Sadakat: beyler, vezirler, ulema, tüccarlar ve dış güçler (Bizans, Sırbistan, Eflak, Venedik, Cenova, Karamanoğulları) her tur yeniden hesaplar ve taraf değiştirebilir | BEKLIYOR | |
| T-13 | Kardeş kanı ikilemi: öldürmek güç verir, meşruiyeti düşürür; öldürmezsen o seni hedef alır | BEKLIYOR | |
| T-14 | Her olay kartında "tarihte olan" / "alternatif" etiketi | BEKLIYOR | |
| T-15 | Oyun sonunda oyuncuya özel vakayiname (Aşıkpaşazade/Neşri üslubu) | BEKLIYOR | |

## 2. Tarih kuralları

| No | Madde | Durum | Kanıt |
|---|---|---|---|
| H-01 | Tüm kişi, tarih, olay verisi tarih_verisi.json içinde kaynak notuyla | BEKLIYOR | |
| H-02 | Web aramasıyla doğrulama yapıldı | BEKLIYOR | |
| H-03 | Çelişen kaynaklarda "kaynaklar çelişiyor" etiketi; tek versiyon kesinmiş gibi yazılmıyor | BEKLIYOR | |
| H-04 | Verilen bilgiler doğrulandı: Ankara 1402, Süleyman'ın ölümü 1411, Çamurlu 1413, Bedreddin kazasker, 1403 antlaşması, İsa'nın akıbeti | BEKLIYOR | |
| H-05 | Tarihî modda AI olgu değiştiremez; alternatif modda değişiklik etiketlenir | BEKLIYOR | |

## 3. Mimari

| No | Madde | Durum | Kanıt |
|---|---|---|---|
| M-01 | Katman 1: deterministik motor (kurallar, sayılar, sadakat, savaş, sonuçlar düz kodla) | BEKLIYOR | |
| M-02 | Tohumlu rastgelelik | BEKLIYOR | |
| M-03 | JSON oyun durumu | BEKLIYOR | |
| M-04 | Kaydet / yükle | BEKLIYOR | |
| M-05 | Motorda AI karar vermez | BEKLIYOR | |
| M-06 | Katman 2: tarih veritabanı | BEKLIYOR | |
| M-07 | Olay kartı havuzu: en az 150 kart, kaynaklı | BEKLIYOR | |
| M-08 | Katman 3: AI anlatı katmanı | BEKLIYOR | |

## 4. AI katmanı

| No | Madde | Durum | Kanıt |
|---|---|---|---|
| A-01 | Küçük ve hızlı model; tur başına en fazla 1-3 çağrı; oyun başına toplam limit | BEKLIYOR | |
| A-02 | Sabit JSON şeması; motor doğrular; geçersizse yeniden dener; olmazsa hazır şablon; AI çökse oyun durmaz | BEKLIYOR | |
| A-03 | Özellik A: karakter sesi (kararı motor verir, AI gerekçeyi karakterin ağzından söyler); profil kartları (çıkar, korku, hırs, hafıza) | BEKLIYOR | |
| A-04 | Özellik B: serbest yazıyla diplomasi (yapılandırılmış söz: tür, hedef, değer; motor denetimi; tutulmayan söz hafızaya yazılır, ihanet olarak döner) | BEKLIYOR | |
| A-05 | Özellik C: yıl sonu raporu ve vakayiname | BEKLIYOR | |
| A-06 | Özellik D: alternatif tarih farkını motor hesaplar, AI "tarihte öyle olmamıştı" diye anlatır | BEKLIYOR | |
| A-07 | AI'yı bozma denemeleri (rol dışı istek, kod isteme, talimat değiştirme) etkisiz; oyuncu metni her zaman veri | BEKLIYOR | |

## 5. Görsel

| No | Madde | Durum | Kanıt |
|---|---|---|---|
| V-01 | SVG tabanlı bölge haritası | BEKLIYOR | |
| V-02 | 4 şehzade için ayrı renk (kırmızı, mavi, yeşil, sarı) | BEKLIYOR | |
| V-03 | Minyatür estetiği | BEKLIYOR | |
| V-04 | Telifli görsel, font, ses yok; her şey özgün ya da telifsiz | BEKLIYOR | |
| V-05 | Mobil uyumlu | BEKLIYOR | |
| V-06 | Arayüz Türkçe | BEKLIYOR | |
| V-07 | Harita eksiksiz, hatasız, tutarlı ve mantıklı (23:23 talimatı): bütün iller, komşuluklar oyun verisiyle birebir, boğazlar, komşu devletler, denizler, nehirler; otomatik denetim ve gözle kontrol | BEKLIYOR | |

## 6. Faz kabul kriterleri

| No | Madde | Durum | Kanıt |
|---|---|---|---|
| F1-1 | Faz 1: AI'sız çekirdek motor + testler + kardeş kanı ve sadakat mekaniği | BEKLIYOR | |
| F1-2 | Faz 1 kabul: terminalde 44 turluk oyun baştan sona oynanıyor | BEKLIYOR | |
| F1-3 | Faz 1 kabul: testler geçiyor | BEKLIYOR | |
| F2-1 | Faz 2: harita, arayüz, olay kartları, tam oynanabilir akış | BEKLIYOR | |
| F2-2 | Faz 2 kabul: tarayıcıda baştan sona oynanıyor | BEKLIYOR | |
| F3-1 | Faz 3: AI anlatı katmanı (A, C) + yedek şablonlar | BEKLIYOR | |
| F4-1 | Faz 4: serbest yazıyla diplomasi + söz/ihanet hafızası (B), alternatif tarih (D) | BEKLIYOR | |
| F5-1 | Faz 5: bot denge testi (4 şehzade için binlerce bot oyunu), kazanma oranları dengelendi | BEKLIYOR | |
| F5-2 | Faz 5: cila ve mobil | BEKLIYOR | |
| F5-3 | Faz 5: yayın ve yayın doğrulama | BEKLIYOR | |

## 7. Çalışma kuralları

| No | Madde | Durum | Kanıt |
|---|---|---|---|
| C-01 | Çalışmayan ya da test edilmemiş hiçbir şey "bitti" denmedi; sayılar ve tarihler çalıştırılarak doğrulandı | BEKLIYOR | |
| C-02 | Faz 1-2'de oynanış kalitesine odaklanıldı | BEKLIYOR | |
| C-03 | Uzun işlerde tek satırlık durum mesajları | BEKLIYOR | |
| C-04 | En sonda: oyunun adresi, nasıl oynanır, bilinen eksikler, karar günlüğü özeti | BEKLIYOR | |

## 8. Tamamlama garantisi

| No | Madde | Durum | Kanıt |
|---|---|---|---|
| S-01 | Hiçbir adım atlanmadı, küçültülmedi; yapılamayan "BLOKE: sebep" diye yazıldı | BEKLIYOR | |
| S-02 | Her "devam"da önce bu liste ve karar günlüğü baştan okundu | BEKLIYOR | |
| S-03 | Faz sonu denetimi: işi görmemiş ayrı ajan listeyi ve kodu karşılaştırdı (her faz için) | BEKLIYOR | |
| S-04 | Yer tutucu yok: TODO, FIXME, "ileride", sahte veri, boş fonksiyon araması temiz | BEKLIYOR | |
| S-05 | Alt sınır: 4 oynanabilir şehzade | BEKLIYOR | |
| S-06 | Alt sınır: 44 tur | BEKLIYOR | |
| S-07 | Alt sınır: en az 150 kaynaklı olay kartı | BEKLIYOR | |
| S-08 | Alt sınır: en az 20 adlandırılmış karakter/güç | BEKLIYOR | |
| S-09 | Alt sınır: 4 meşruiyet çubuğu | BEKLIYOR | |
| S-10 | Alt sınır: tarihî ve alternatif mod | BEKLIYOR | |
| S-11 | Alt sınır: 4 AI özelliği (A, B, C, D) | BEKLIYOR | |
| S-12 | Son kabul 1: 4 şehzadenin her biriyle baştan sona bir oyun oynandı, sonuç kaydedildi | BEKLIYOR | |
| S-13 | Son kabul 2: AI kasten kapatıldı/bozuldu; oyun yedek metinlerle sürdü | BEKLIYOR | |
| S-14 | Son kabul 3: prompt enjeksiyonu denemeleri etkisiz kaldı | BEKLIYOR | |
| S-15 | Son kabul 4: tarih verisindeki her kaydın kaynak notu var (otomatik kontrol) | BEKLIYOR | |
| S-16 | Son kabul 5: bot dengesi raporu (kazanma oranları ve gerekçeli ayar) | BEKLIYOR | |
| S-17 | Son kabul 6: mobil ve masaüstünde ekran kontrolü | BEKLIYOR | |
| S-18 | Son kabul 7: yayınlanan adreste canlı doğrulama | BEKLIYOR | |
| S-19 | Son raporda bu listenin tamamı gösterildi (kaç BITTI, kaç BLOKE, kanıtlar) | BEKLIYOR | |

## 9. Paradox düzeyi derinlik (22:53 talimatı; ölçüt K-14)

| No | Madde | Durum | Kanıt |
|---|---|---|---|
| P-01 | Harita: en az 18 il; arazi, kale, komşuluk, boğazlar; ordu konumu ve intikal | BEKLIYOR | |
| P-02 | Savaş: meydan muharebesi, kuşatma (çok mevsimli), hücum, yardım (huruç), kış ve ikmal etkisi, komutan etkisi, muharebe dökümü | BEKLIYOR | |
| P-03 | Divan makamları (vezir, kazasker, beylerbeyi, subaşı) ve atama | BEKLIYOR | |
| P-04 | Karakter becerileri ve özellikleri (şehzadeler ve aktörler); sadakati etkiler | BEKLIYOR | |
| P-05 | Tertip sistemi: çok mevsimli entrika, suç ortakları, açığa çıkma, karşı tedbir | BEKLIYOR | |
| P-06 | Kalıcı siyasetler (zümre imtiyazları): süregelen ödünleşimler | BEKLIYOR | |
| P-07 | Kardeşler arası ahit (saldırmazlık/ittifak) ve bozmanın bedeli; dış güçlerle ittifak, evlilik | BEKLIYOR | |
| P-08 | Şehzade başına hedef ağacı (koşul ve ödül) | BEKLIYOR | |
| P-09 | Huzursuzluk ve isyan, yıkım, savaş bezginliği | BEKLIYOR | |
| P-10 | Taht iddiacıları (Orhan; alternatif modda Mustafa) | BEKLIYOR | |
| P-11 | Neden dökümleri: sadakat, gelir/gider, muharebe gücü, meşruiyet değişimi | BEKLIYOR | |
| P-12 | Oyun kuralları: zorluk düzeyi, mod | BEKLIYOR | |
| P-13 | Olay zincirleri (bir kararın sonraki kartı tetiklemesi) | BEKLIYOR | |
| P-14 | Defter: istatistikler, yıl sonu tabloları | BEKLIYOR | |
| P-15 | Arayüz: ipuçları (tooltip), harita modları (siyasi, sadakat, gelir, kale), mesaj akışı, il ve karakter panelleri | BEKLIYOR | |
| P-16 | Rakip yapay zekâ: cephe seçimi, ordu yürüyüşü, kuşatma/yardım, tertip, ahit, atama ve siyaset kararları | BEKLIYOR | |
