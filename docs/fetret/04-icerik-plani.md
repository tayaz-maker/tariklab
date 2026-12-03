# FETRET — 04 · İçerik Planı

Tarih: 3 Aralık 2026 · Dayanak: brief Bölüm 6, `01-kronoloji.md`, `02-karakterler.md`, `03-sistem-tasarimi.md`.
Bu belge **ne kadar içerik yazılacağını ve her parçanın hangi tarih kaydına bağlanacağını** söyler.
Metinlerin kendisi Aşama 3'te yazılır.

Bağlayıcı kural: tarihî olay ya da hedef, `data/kronoloji.json` içindeki bir kayda (`tarihRef`) bağlı
değilse **tarihî** etiketi alamaz. Kayıt C güvenliyse ya da TTK kaynağı doğrulanamadıysa, olay oyunda
"rivayet" olarak sunulur. Kaynakların farklı anlattığı her kayıt için oyuncuya "Kaynaklar farklı anlatıyor"
ipucu gösterilir.

---

## 1. Sayı hedefleri

| Tür | Bugün | Hedef (en az) | Not |
|---|---|---|---|
| Tarihî olay ve zincir halkası | 29 tarihî olay (kart olarak dağınık) | **45** | Aşağıda §2: 53 halka planlandı |
| Rastgele olay | 246 kartın büyük bölümü | **90** | Mevcut kartlar elden geçirilip yeni biçime taşınır; kısaltılır |
| Kişisel olay (şehzadeye ya da kişiye özgü) | — | **40** | Şehzade başına 8, başlıca kişiler için 8 |
| Alt tarih olayı | — | **30** | §3'teki 10 sapma noktasından türer |
| Hedef düğümü | 32 | **48** (şehzade başına 12) | §5 |
| Divan kararı | 33 eylem | **25 yeni** + mevcut 33'ün taşınması | §4 |

Uzunluk sınırları `05-ui-kilavuzu.md` §1.1'dedir (başlık ≤ 40, seçenek ≤ 48, metin ≤ 420 karakter).
Her olayın TR/EN/PL metni birlikte yazılır; eksik dil testte hata sayılır.

---

## 2. Tarihî zincirler

Her halka bir kronoloji kaydına bağlıdır. "Tetik" sütunu tarihî akışta olayın ne zaman çıktığını,
"Oyuncu" sütunu olayın hangi şehzade oynanırken karar olarak geldiğini gösterir (diğerlerinde haber olur).

### Zincir A — Bozgun (1402), 7 halka

| # | Olay | tarihRef | Tetik | Oyuncu |
|---|---|---|---|---|
| A1 | Ankara'dan haber | `kr.ankara_savasi`, `kr.ankara_esirler` | Oyun açılışı | hepsi |
| A2 | Kaçış yolu | `kr.sehzadelerin_kacisi` | 1. gün | Süleyman, İsa, Mehmed |
| A3 | Bursa hazinesi | `kr.suleyman_bursada` | Ağustos 1402 başı | Süleyman |
| A4 | Bursa yağması | `kr.bursa_yagmasi` | 3 Ağustos 1402 | hepsi (haber) |
| A5 | Boğazı geçmek | `kr.suleyman_rumeliye_gecer` | 20 Ağustos 1402 | Süleyman |
| A6 | Rum'a çekilmek | `kr.mehmed_ruma_cekilir` | Ağustos 1402 | Mehmed |
| A7 | Bursa'da İsa | `kr.isa_bursaya_yerlesir` | Kasım 1402 – Ocak 1403 | İsa |

### Zincir B — Timur'un gölgesi (1402-1405), 6 halka

| # | Olay | tarihRef | Oyuncu |
|---|---|---|---|
| B1 | Beylikler geri döner | `kr.beyliklerin_ihyasi` | hepsi |
| B2 | Timur'un yarlığı | `kr.timur_yarliklari` | Süleyman, İsa, Mehmed |
| B3 | İzmir düşer | `kr.izmirin_alinmasi` | haber |
| B4 | Babanın ölümü | `kr.bayezid_olumu`, `kr.bayezid_olum_sebebi`, `kr.bayezid_defni` | hepsi |
| B5 | Musa serbest | `kr.musa_serbest` | Musa, Mehmed |
| B6 | Timur gider, Timur ölür | `kr.timur_ayrilir`, `kr.timur_olumu` | hepsi |

### Zincir C — Gelibolu ve Bizans (1403), 5 halka

| # | Olay | tarihRef | Oyuncu |
|---|---|---|---|
| C1 | Elçiler Gelibolu'da | `kr.suleyman_rumeli_diplomasisi` | Süleyman |
| C2 | Antlaşmanın bedeli | `kr.gelibolu_antlasmasi`, `kr.gelibolu_hukumleri` | Süleyman |
| C3 | Rehineler | `kr.rehineler` | Süleyman |
| C4 | İmparator döner | `kr.manuel_doner` | haber |
| C5 | Belgrad'da yeni despot | `kr.stefan_belgrad` | Süleyman |

### Zincir D — Bursa kimin (1403-1406), 8 halka

| # | Olay | tarihRef | Oyuncu |
|---|---|---|---|
| D1 | Germiyan'la söz | `kr.mehmed_germiyan` | Mehmed |
| D2 | Ulubat | `kr.ulubat` | Mehmed, İsa |
| D3 | Bursa'da tahta çıkış | `kr.mehmed_bursaya_girer` | Mehmed |
| D4 | İsa geri gelir | `kr.isa_donusu` | İsa, Mehmed |
| D5 | İsa'nın sonu (TTK: 1405-1406 dolayları; 1403 anlatımı ipucunda) | `kr.isa_olumu` | İsa, Mehmed |
| D8 | Dulkadır nişanı | `kr.mehmed_dulkadir_nisani` | Mehmed |
| D6 | Süleyman Anadolu'da | `kr.suleyman_bursayi_alir`, `kr.ankaranin_alinmasi` | Süleyman, Mehmed |
| D7 | Cüneyd | `kr.cuneyd_aydin`, `kr.suleyman_bati_anadolu` | Süleyman |

### Zincir E — İki payitaht (1405-1409), 6 halka

| # | Olay | tarihRef | Oyuncu |
|---|---|---|---|
| E1 | Vezirin vakfı | `kr.ali_pasa_vakfiyesi` | Süleyman |
| E2 | Vezir ölür | `kr.ali_pasa_olumu`, `kr.ali_pasa_halefi` | Süleyman |
| E3 | Yenişehir önünde | `kr.yenisehir` | Süleyman, Mehmed |
| E4 | Karaman ve Germiyan | `kr.mehmed_karaman_germiyan` | Mehmed |
| E5 | Kardeşi salmak | `kr.mehmed_musa_anlasmasi` | Mehmed, Musa |
| E6 | Sinop'tan Eflak'a | `kr.musa_eflaka_gecer` | Musa |

### Zincir F — Musa'nın yükselişi (1409-1411), 8 halka

| # | Olay | tarihRef | Oyuncu |
|---|---|---|---|
| F1 | İlk sancaklar | `kr.musa_ilk_destekciler` | Musa |
| F2 | Yanbolu | `kr.yanbolu` | Musa, Süleyman |
| F3 | Süleyman döner | `kr.suleyman_rumeliye_doner` | Süleyman |
| F4 | Kosmidion | `kr.kosmidion` | Musa, Süleyman |
| F5 | Edirne önünde | `kr.edirne_1410` | Musa, Süleyman |
| F6 | Ağa saf değiştirir | `kr.hasan_aga` | Süleyman, Musa |
| F7 | Süleyman'ın sonu | `kr.suleyman_olumu` | Süleyman, Musa |
| F8 | Edirne'de Musa | `kr.musa_culus` | Musa |

### Zincir G — Musa'nın saltanatı (1411-1412), 7 halka

| # | Olay | tarihRef | Oyuncu |
|---|---|---|---|
| G1 | Beylere sert el | `kr.musa_siyaseti` | Musa |
| G2 | Venedik'le ahit | `kr.silivri_antlasmasi` | Musa |
| G3 | Surların önünde | `kr.istanbul_kusatmasi_1411` | Musa |
| G4 | Orhan | `kr.orhan_meselesi` | Musa |
| G5 | Sırbistan seferi | `kr.sirbistan_seferleri` | Musa |
| G6 | Kadı aracı olur | `kr.fazlullah` | Mehmed |
| G7 | İnceğiz | `kr.incegiz`, `kr.incegiz_sonrasi` | Mehmed, Musa |

### Zincir H — Çamurlu (1412-1413), 6 halka

| # | Olay | tarihRef | Oyuncu |
|---|---|---|---|
| H1 | Büyük ittifak | `kr.ittifak_1413` | Mehmed |
| H2 | Son geçiş | `kr.son_gecis` | Mehmed |
| H3 | Çamurlu | `kr.camurlu` | Mehmed, Musa |
| H4 | Bursa kuşatma altında | `kr.karaman_bursa` | Mehmed |
| H5 | Musa'nın adamları | `kr.musa_adamlari`, `kr.musa_defni` | Mehmed |
| H6 | Tek taht | `kr.mehmed_edirne_culus` | Mehmed |

**Toplam: 53 halka** (hedef 45). Epilog (`kr.mustafa_ilk_hareket`, `kr.bedreddin_isyani`,
`kr.gelibolu_deniz_1416`, `kr.evrenos_olumu`, `kr.mehmed_olumu`, `kr.murad_culus`, `kr.mustafa_1421`)
oyun sonu ekranında "Sonra ne oldu?" sayfasında metin olarak verilir; oynanmaz.

Kurum kaydı `kr.sikke_unvanlar`, "Sikke bastır" kararının "Tarihte" notudur. `kr.sehzade_sancaklari`,
`kr.bayezid_saltanati`, `kr.timur_sefere_cikar`, `kr.ankara_kuvvetler`, `kr.timur_guzergahi`,
`kr.suleyman_ikinci_gelis` açılış anlatımında ve Rehber'de kullanılır.

---

## 3. Sapma noktaları (alt tarih)

Alt tarih içeriği her zaman **"Alt tarih"** rozeti taşır ve hangi gerçek olaydan saptığını söyler.

| Kimlik | Soru | Saptığı kayıt | Açtığı içerik |
|---|---|---|---|
| `sapma.isa_ayakta` | İsa 1403'ü atlatırsa? | `kr.isa_olumu` | İsa'nın Karesi-Bursa beyliği; 4 olay |
| `sapma.suleyman_yasar` | Süleyman 1411'de kaçmayı başarırsa? | `kr.suleyman_olumu` | İstanbul'dan dönüş zinciri; 3 olay |
| `sapma.musa_kazanir` | Musa Çamurlu'yu kazanırsa? | `kr.camurlu` | Musa'nın tek başına saltanatı; 4 olay |
| `sapma.bolusme` | Kardeşler ülkeyi kalıcı olarak bölüşürse? | `kr.mehmed_musa_anlasmasi` | Rumeli-Anadolu ikili düzeni; 3 olay |
| `sapma.timur_kalir` | Timur 1403'te çekilmezse? | `kr.timur_ayrilir` | Uzayan tâbilik; 3 olay |
| `sapma.gelibolu_reddi` | Süleyman 1403 tavizlerini vermezse? | `kr.gelibolu_antlasmasi` | Deniz ablukası, Haçlı tehdidi; 3 olay |
| `sapma.yenisehir_savasi` | Yenişehir'de meydan savaşı olursa? | `kr.yenisehir` | 3 olay |
| `sapma.bedreddin_erken` | Bedreddin hareketi 1413'ten önce başlarsa? | `kr.bedreddin_isyani` | 3 olay |
| `sapma.orhan_tahtta` | Bizans Orhan'ı tahta oturtursa? | `kr.orhan_meselesi` | 2 olay |
| `sapma.mustafa_erken` | Mustafa esaretten erken dönerse? | `kr.mustafa_ilk_hareket` | 2 olay |

Toplam 30 alt tarih olayı.

---

## 4. Yeni Divan kararları (25)

Mevcut 33 eylem yeni karar biçimine taşınır (`03-sistem-tasarimi.md` §9.1). Eklenecekler:

| # | Karar | Kısa etkisi | Tarih dayanağı |
|---|---|---|---|
| 1 | Sikke bastır | Meşruiyet artar, rakiple görüş düşer | `kr.sikke_unvanlar` |
| 2 | Hutbe okut | Ulema çubuğu artar | `kr.sikke_unvanlar` |
| 3 | Timur'a tâbiliği bildir | Timur tehdidi kalkar, hanedan çubuğu düşer | `kr.timur_yarliklari` |
| 4 | Tâbiliği sona erdir | Tersi; yalnız Timur gittikten sonra güvenli | `kr.timur_ayrilir` |
| 5 | Rehine ver | Görüş büyük artar, hanedan çubuğu düşer | `kr.rehineler` |
| 6 | Toprak bırak | Antlaşma kolaylaşır, prestij düşer | `kr.gelibolu_hukumleri` |
| 7 | Haraçtan vazgeç | Görüş artar, gelir düşer | `kr.gelibolu_hukumleri` |
| 8 | Boğaz geçişi satın al | Ordu karşı yakaya geçer | `kr.son_gecis` |
| 9 | Kardeşi sal | Rakibin arkasında yeni cephe açar | `kr.mehmed_musa_anlasmasi` |
| 10 | Taht adayını destekle | Rakip topraklarda isyan | `kr.orhan_meselesi` |
| 11 | Vezir ata | Hizip dengesi değişir | `kr.musa_culus` |
| 12 | Beylerbeyi ata | Uç beyleri sadakati | `kr.musa_culus` |
| 13 | Kazasker ata | Ulema çubuğu | `kr.musa_culus` |
| 14 | Uç beyine akın izni ver | Gelir ve gazi desteği; komşu görüşü düşer | `kr.musa_siyaseti` |
| 15 | Büyük beyin malına el koy | Hazine artar, bey sadakati çöker | `kr.musa_siyaseti` |
| 16 | Evlilik ittifakı kur | Kalıcı görüş artışı | `kr.ittifak_1413` |
| 17 | Vakıf kur | Ulema ve halk çubuğu, kalıcı gider | `kr.ali_pasa_vakfiyesi` |
| 18 | Babanı defnet | Hanedan çubuğu | `kr.bayezid_defni` |
| 19 | Sürgüne gönder | Rakip danışmanı oyundan çıkarır | `kr.musa_adamlari` |
| 20 | Affet | Sadakat artar, entrika riski kalır | `kr.musa_adamlari` |
| 21 | Yağmayı yasakla | Halk çubuğu artar, asker morali düşer | `kr.bursa_yagmasi` |
| 22 | Şehri onar | İl refahı | `kr.bursa_yagmasi` |
| 23 | Elçi gönder (çok taraflı) | Birden çok sarayla tek görüşme | `kr.gelibolu_antlasmasi` |
| 24 | Ticaret ahdi ver | Gelir, Latin görüşü | `kr.silivri_antlasmasi` |
| 25 | Geri çekil ve bekle | Ordu korunur, prestij düşer | `kr.yenisehir` |

---

## 5. Hedef ağaçları (şehzade başına 12)

Her şehzadenin ağacı üç daldan oluşur: **tarihî yol** (gerçekte olanı izler), **sağlamlaştırma**
(iç düzen) ve **alt tarih** (sapma noktasına bağlı). Ödül sınırı `03-sistem-tasarimi.md` §10.1'dedir.

| Şehzade | Tarihî yol (5) | Sağlamlaştırma (4) | Alt tarih (3) |
|---|---|---|---|
| Süleyman | Rumeli'ye geç · 1403 antlaşması · Bursa'yı al · Ankara'yı al · Batı Anadolu'yu bağla | Vezirini koru · Uç beylerini yanında tut · Hazineyi doldur · Edirne'yi payitaht yap | 1411'i atlat · Musa'yı Eflak'ta durdur · Tavizsiz barış |
| Mehmed | Rum'u topla · Germiyan'la anlaş · Ulubat'ı kazan · Bursa'da tahta çık · Çamurlu | Yerel beyleri bastır · Dulkadır bağı · Bizans'la geçiş anlaşması · Musa'nın adamlarını kazan | Yenişehir'de savaş · Süleyman'la bölüş · Timur'suz saltanat |
| Musa | Serbest kal · Eflak'a geç · İlk zafer · Edirne'yi al · Tek hükümdar ol | Akıncıları doyur · Büyük beyleri dizginle · Venedik'le ahit · Kapıkulunu kur | Çamurlu'yu kazan · İstanbul'u al · Beylerle barış |
| İsa | Bursa'ya yerleş · Timur'un yarlığını al · Karesi'yi tut · Batı beylerini topla · Mehmed'i durdur | Bursa'yı onar · Süleyman'la anlaş · Hazine bul · Ulema desteği | 1403'ü atlat · Bursa beyliği · Süleyman'a karşı dön |

İsa'nın tarihî yolu kısa olduğu için (TTK anlatımına göre 1405-1406'da biter), dördüncü ve beşinci hedefleri zorluk açısından en yüksek
ödülü taşır; ağacının asıl uzunluğu alt tarih dalındadır. Bu durum oyuncuya açıkça söylenir.

---

## 6. Rastgele ve kişisel olaylar

Rastgele olaylar (90) şu kümelere dağılır; her küme tarihî bir olguya değil, döneme uygun **genel**
durumlara dayanır ve "Tarihte" notu taşımaz:

| Küme | Sayı | Örnek |
|---|---|---|
| İl ve halk | 18 | kıtlık, salgın, pazar yangını, göç |
| Ordu ve sefer | 14 | firar, erzak, hastalık, ganimet kavgası |
| Saray ve hizip | 14 | vezir çekişmesi, iftira, hediye beklentisi |
| Uç ve akın | 10 | izinsiz akın, esir pazarlığı |
| Ulema ve tekke | 10 | fetva isteği, şeyhin ünü, medrese |
| Ticaret ve deniz | 10 | Latin tüccar, korsan, gümrük |
| Dış saraylar | 8 | elçi, evlilik teklifi, sığınmacı |
| Hazine | 6 | sikke ayarı, borç, kayıp defter |

Kişisel olaylar (40): şehzade başına 8 (sağlık, aile, hoca, rüya, dostluk, öfke, kuşku, zafer sonrası)
ve başlıca sekiz kişi için birer olay (Çandarlı Ali Paşa, Bayezid Paşa, Evrenos, Mihaloğlu Mehmed,
Şeyh Bedreddin, Cüneyd, Stefan Lazarević, Mircea). Kişisel olaylarda kaynakla doğrulanmamış kişilik
iddiası yapılmaz (`02-karakterler.md` §4).

---

## 7. Yazım sırası (Aşama 3)

1. Zincir A ve B (oyunun ilk yılı; dört şehzade için de gerekli).
2. Zincir D ve H (Mehmed'in uçtan uca oynanabilmesi için).
3. Zincir C, E, F, G.
4. Hedef ağaçları; ardından simülasyonla sağlanabilirlik denetimi.
5. Rastgele ve kişisel olaylar.
6. Alt tarih.

Her adımın sonunda: şema doğrulaması, üç dilde uzunluk sınaması, `tarihRef` bütünlüğü.

## 8. Araştırmaya bağlı kalanlar

Aşağıdakiler kaynakla doğrulanmadığı için **tarihî** etiketiyle yazılmaz (rivayet ya da kurgu etiketi alır):
annelerin adları, Musa'nın Tocco evliliği, Mircea'nın Silistre harekâtı, devşirme içeren her olay,
şehzadelerin kesin yaşına dayanan olaylar (yalnız yaş sırası bilinir).
