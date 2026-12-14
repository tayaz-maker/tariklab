# FETRET — Sistem Tasarımı

Tarih: 3 Aralık 2026 · Dayanak: brief Bölüm 6, `00-denetim.md`, `denetim/motor.md`.
Bu belge Aşama 1'in (PR-1a … PR-1f) uygulama sözleşmesidir. Buradaki sayılar **başlangıç
değeridir**; kesin değerler toplu simülasyonla (§15) ayarlanır ve `DENGE_RAPORU.md` içine yazılır.
Buradaki hiçbir sayı tarih iddiası değildir; tarih iddiaları yalnızca `data/` altındaki kaynaklı
kayıtlardan gelir.

---

## 1. İlkeler

1. **Her sayı açıklanabilir.** Her değer `taban + Σ kalem` biçiminde hesaplanır ve kalemler
   (ad, miktar, kaynak, kalan süre) durumda saklanır. Arayüz dökümü motordan alır, kendisi hesaplamaz.
2. **Tek değiştirici dili.** Bütün süreli etkiler tek tip "etken" (modifier) nesnesidir (§9.3).
   Özel sayaçlar (ahit 8 mevsim, ücretli asker 4 mevsim vb.) bu nesneye taşınır.
3. **Veri güdümlü içerik.** Olay, karar, hedef, özellik, birlik türü JSON'dur; motor bunları yorumlar.
   Koşul ve etki sözlüğü tek yerdedir; içerik yazarı kod yazmaz.
4. **Belirlenimci.** Aynı tohum + aynı girdi = aynı oyun. Rastgelelik adlandırılmış alt akışlardan gelir (§11.2).
5. **Tarih ile oyun ayrı.** `tarihRef` alanı bir oyun öğesini `data/kronoloji.json` ya da
   `data/karakterler.json` kaydına bağlar; "Tarihte" notu, güven etiketi ve kaynak oradan okunur.
6. **Kimlikler korunur.** 18 kök il, 4 şehzade, 31 aktör, 9 saray kimliği değişmez (`denetim/motor.md` §8). Aralık 2026'da
   harita 43 ile çıktı: yeni iller bir kök ilden kesilir ve `ana` alanında kökünü taşır (K-122, K-123).

---

## 2. Zaman modeli — karar

### 2.1 Karar

**Gün tabanlı, duraklatılabilir saat; aylık ve mevsimlik kapanışlarla.** Brief'in varsayılanı
(Bölüm 6.1) uygulanır. Tek fark uygulama biçimindedir: her şey her gün yeniden hesaplanmaz;
hesaplar üç ritme bölünür.

| Ritim | Ne işlenir |
|---|---|
| **Her gün** | Ordu yürüyüşü, kuşatma ilerlemesi, entrika ilerlemesi, etkenlerin süresi, gecikmeli etkiler, tarihe bağlı olaylar, rastgele olay zarı, yapay zekâ emirleri, ölüm ve sağlık denetimi |
| **Her ayın 1'i** | Gelir ve gider, ulûfe, erzak tüketimi, sadakat ve hizip memnuniyeti kayması, il huzuru, görüş (opinion) erimesi |
| **Mevsim başı** (1 Mart, 1 Haziran, 1 Eylül, 1 Aralık) | Hasat ve vergi toplama (güz), kışlak kuralları (kış), sefer mevsimi (bahar), hedef denetimi, **mevsim özeti penceresi**, otomatik kayıt |

Oyun takvimi kaynakların kullandığı takvimdir (Jülyen); dönüşüm yapılmaz. Hicrî karşılık
(804–816) ipucunda gösterilir.

- **Başlangıç:** 1 Ağustos 1402 (Ankara Savaşı'nın ertesi; savaşın günü kaynaklarda ihtilaflı olduğundan oyun ayın başında açılır).
- **Bitiş:** 31 Aralık 1413. Toplam **4.171 gün**. Tarihî son (Çamurlu, 5 Temmuz 1413) 3.992. güne düşer.
- **Hız ve oynama biçimi:** **Zaman Çarkı** ile (§2.5). Oyuncu iki biçimden birini seçer ve istediği an değiştirir: **Akan zaman** (duraklat + 5 hız) ya da **Tur tur** (saat hep durur; oyuncu "mevsim sonuna kadar" gibi adımlarla ilerletir).
- **Divan hakkı:** "mevsimde 3 eylem" kuralı **Divan Gücü** kaynağına dönüşür (§3): ayda birikir, kararlar bunu harcar. Böylece gerçek zamanda da eylem bolluğu olmaz.

### 2.5 Zaman Çarkı (onaylandı: 3 Aralık 2026)

Proje sahibinin kararı: zaman **seçenekli** olacak; hem hızlandırılıp duraklatılabilen akan saat,
hem de mevsimlik tur gibi adım adım oynama. İkisi **aynı gün tabanlı motorun** iki kullanım biçimidir;
kayıt, denge ve olay sırası biçimden bağımsızdır (aynı oyun kodu, aynı emirler → aynı sonuç).

**Oynama biçimleri**

| Biçim | Nasıl ilerler | Kime göre |
|---|---|---|
| **Akan zaman** | Saat seçilen hızda akar; boşluk tuşu ya da düğme duraklatır. | Masaüstü, strateji oyunlarına alışkın oyuncu |
| **Tur tur** | Saat kendiliğinden akmaz. Oyuncu emirlerini verir, sonra "Mevsimi bitir" (ya da "Ayı bitir") der; motor o tarihe kadar günleri işler ve durur. | Telefon, eski oyuna alışkın oyuncu |

**Hızlar** (gerçek süre / oyun günü): 1 = 2 sn · 2 = 1 sn · 3 = 0,5 sn · 4 = 0,2 sn · 5 = 0,05 sn.
En yüksek hızda bile bir karede en çok 8 gün işlenir; sekme arka plandayken saat durur.
Bir oyun yılı 3. hızda yaklaşık 3 dakika, bütün oyun (4.171 gün) kesintisiz 3. hızda yaklaşık 35 dakikadır;
olaylar ve kararlarla gerçek süre bunun birkaç katıdır.

**Adım düğmeleri** (iki biçimde de çalışır): 1 gün · 1 hafta · ay sonuna kadar · mevsim sonuna kadar ·
sonraki olaya kadar. Adım, aşağıdaki "kendiliğinden durma" nedenlerinden biri çıkarsa erken biter ve nedenini söyler.

**Kendiliğinden durma** (oyunun mantığına uygunluk buradadır). Saat şu durumlarda durur ve nedeni çarkta yazar:

| Neden | Varsayılan | Kapatılabilir mi |
|---|---|---|
| Karar isteyen olay | durur | hayır |
| Muharebe başladı / bitti | durur | hayır |
| Mevsim özeti (1 Mart, 1 Haziran, 1 Eylül, 1 Aralık) | durur | evet |
| Kuşatma düştü ya da kalktı | durur | evet |
| Düşman ordusu topraklarına girdi | durur | evet |
| Bir kişi öldü, taraf değiştirdi ya da esir düştü | durur | evet |
| Entrika ortaya çıktı | durur | evet |
| Hedef tamamlandı ya da süresi doldu | durur | evet |
| Hazine eksiye düştü | durur | evet |
| Tarihî olay haberi (karar gerektirmeyen) | durmaz, bildirim | evet |

**Tehlike yavaşlatması:** Oyuncunun bir ordusu düşman ordusuna üç günlük yoldan yakınsa ya da
payitahtı kuşatma altındaysa hız en çok 2 olur (çarkta "tehlike yakın" yazar). Oyuncu bunu ayarlardan kapatabilir.
Amaç, kısa sürede sonuçlanan çarpışmaların (1410'da 26 gün arayla iki muharebe) yüksek hızda kaçmamasıdır.

**Duraklamışken oynamak:** Saat dururken bütün emirler verilebilir (ordu hedefi, karar, diplomasi, entrika).
Emirler hemen kuyruğa girer, etkileri saat ilerleyince işlenir. "Tur tur" biçiminin tamamı budur.

**Divan Gücü ile ilişkisi:** Karar bütçesi takvime bağlıdır (ay başında birikir), gerçek süreye değil.
Bu yüzden hızlı oynayan oyuncu yavaş oynayandan daha çok karar veremez.

**Denetimler:** boşluk = duraklat/sürdür · `1`-`5` = hız · `+` / `-` = hız artır/azalt · `.` = 1 gün ·
`Enter` = mevsimi bitir ("Tur tur" biçiminde). Telefonda çark ekranın altında sabit durur: büyük
duraklat düğmesi, hız dilimleri ve tek "ileri" düğmesi (uzun basınca adım seçenekleri).
Çark her zaman tarihi (gün, ay, yıl, mevsim), hızı ve duruyorsa **neden durduğunu** gösterir.

**Uygulama:** `public/games/fetret/motor/cekirdek/gun.js` (takvim) ve `saat.js` (çark durumu, adım ve durma
mantığı); arayüzden bağımsız, saf ve belirlenimci. Testi: `scripts/fetret-saat.test.mjs`.

### 2.2 Gerekçe

- Denetim, tam geçişin mevcut tabanda "zor" olduğunu gösterdi: mevsim varsayımı tur işleyicisine
  (23 adımlı sabit sıra), eylem bütçesine, yapay zekâya, 246 kartın tur pencerelerine ve 99 testin çoğuna gömülü.
- Buna rağmen gün tabanına geçiyoruz, çünkü: (a) Aşama 1 zaten motorun bu kısımlarını yeniden yazıyor
  (ordu türleri, ikmal, olay motoru, diplomasi, aile); mevsim turunu koruyup sonra güne geçmek aynı işi
  iki kez yaptırır; (b) dönemin kilit olayları gün ve hafta ölçeğindedir (15 Haziran ve 11 Temmuz 1410
  muharebeleri arasında 26 gün vardır; mevsim turunda ikisi aynı tura düşer); (c) yürüyüş süresi,
  kuşatma süresi ve "yetişebilir miyim?" sorusu ancak gün ölçeğinde anlam kazanır.
- Üç ritimli yapı, mevcut ekonomi, sadakat ve meşruiyet formüllerinin (mevsimlik değerler) aya
  bölünerek **yeniden kullanılmasını** sağlar; doğrulanmış denge bilgisi çöpe gitmez.

### 2.3 Bedeli (açıkça)

- `tur.js`, eylem bütçesi, sefer akışı, yapay zekâ sürücüsü ve kart çekimi yeniden yazılır.
- 246 kartın tetik pencereleri mevsimden tarih aralığına çevrilir (betikle; kural: mevsim *n* → o mevsimin ilk ve son günü).
- Mevcut 99 testin yaklaşık yarısı yeniden yazılır. **Hiçbiri silinip yerine boşluk bırakılmaz:** her eski test, aynı davranışı yeni saatte sınayan bir testle eşleştirilir; eşleme tablosu PR-1b açıklamasında verilir.
- Sürüm 2 kayıtları yeni motora taşınamaz (§11.3).

### 2.4 Vazgeçilen seçenek

**Mevsimlik tur + Paradox derinliği:** daha ucuz ve testlerin çoğu yaşar; ama yürüyüş ve kuşatma
süreleri anlamsız kalır, 1410 ve 1413 seferleri tek tura sıkışır, "duraklat ve düşün" hissi olmaz.
Kullanıcı gün tabanlı modeli istemezse geri dönüş yolu budur; fark yalnızca §2.1 tablosundaki
"her gün" satırının mevsim sonuna taşınmasıdır, diğer bütün bölümler aynen geçerlidir.

---

## 3. Kaynaklar ve ekonomi

| Kaynak | Birim | Nereden gelir | Nereye gider |
|---|---|---|---|
| **Hazine** | akçe | İl vergisi, ticaret, cizye, ganimet, haraç, salma | Ulûfe, saray, hediye, haraç, inşa, entrika, elçi |
| **Asker** | bölük (türüne göre, §6.1) | Tımar çağrısı, ücretli, akıncı havuzu, vasal birlikleri | Muharebe, firar, yıpranma |
| **Erzak** | ay × bölük | İl üretimi, satın alma, ganimet | Ordu tüketimi; kışın ve kuşatmada artar |
| **Prestij** | 0–100 | Zafer, antlaşma, payitaht, türbe, evlilik | Yenilgi, bozulan ahit, ödenen haraç; zamanla 50'ye doğru erir |
| **Divan Gücü** | puan (en çok 6) | Ayda `0,6 + 0,05 × (hükümdar idare + vezir idare)` | Her karar 1–3 puan |

### 3.1 Aylık gelir

```
ilGeliri   = tabanGelir × (1 − yıkım × 0,15) × (1 − huzursuzluk × 0,04) × hanÇarpanı × vezirÇarpanı
ticaret    = Σ liman ve yol illeri: ticaretDeğeri × açıkYolOranı × antlaşmaÇarpanı
cizye      = Σ iller: gayrimüslimPayı × tabanGelir × 0,25
aylıkGelir = (Σ ilGeliri + ticaret + cizye) / 3 + alınanHaraç − verilenHaraç
```

Mevcut oyunun mevsimlik il gelirleri (`oyun_verisi.json`) korunur ve üçe bölünür.
`vezirÇarpanı = 1 + 0,03 × vezirin idaresi` (mevcut kural).

### 3.2 Aylık gider

```
ulûfe   = Σ birlik türü: bölük × türMaaşı        (akıncı 0; tımarlı 0,1; azap 0,2; kapıkulu 0,5; ücretli 0,6)
saray   = 1 + 0,5 × dolu makam sayısı
garnizon= Σ iller: kale seviyesi × 0,15
gider   = ulûfe + saray + garnizon + süreli taahhütler (haraç, vakıf, söz)
```

Hazine eksiye düşerse: borç etkeni (gelir −%10), ödenmeyen her ay için kapıkulu ve ücretli birliklerde
firar zarı (§6.6) ve "Ulûfe isyanı" olayı tetiklenebilir.

### 3.3 Erzak

- Ordu, bulunduğu ilin `ikmalSınırı` (insan gücü ve arazi) kadar bölüğü bedelsiz besler; fazlası depodan yer.
- Depo boşsa aylık yıpranma: sınırı aşan bölüklerin %8'i (kışın %12, kuşatmada %10).
- Kışın (Aralık–Şubat) sefer hâlindeki ordunun tüketimi 1,5 katıdır. "Kışlak kur" kararı bunu kaldırır, orduyu baharın ilk gününe kadar yerinde tutar.

### 3.4 Prestij

Prestij dış aktörlerin görüşüne (`+ (prestij − 50) / 5`) ve Hanedan meşruiyetine (`+ (prestij − 50) / 10`) kalem olarak girer.
Örnek değişimler: meydan muharebesi zaferi +6, yenilgi −8, payitaht almak +10, kaybetmek −12,
çok taraflı antlaşma +4, haraç ödemeye başlamak −5, bozulan ahit −6.

---

## 4. Meşruiyet ve hizipler

### 4.1 Dört çubuk (korunur)

Hanedan, Ulema, Gaziler, Halk; her biri 0–100. Her çubuk bir **hedef değere** ayda %10 yaklaşır;
hedef değer kalemlerden oluşur.

| Çubuk | Başlıca kalemler |
|---|---|
| Hanedan | Yaş sırası (büyük kardeş olma), payitaht (Bursa ve Edirne), Bayezid'in cenazesi ve türbesi, Timur'un yarlığı (yaşarken +, öldükten sonra 0), sikke ve hutbe, hayattaki rakip sayısı, kardeş kanı (−), prestij |
| Ulema | Kazasker makamı ve ilmi, vakıflar, adalet (divan toplama), Hristiyan ittifakları (−), aykırı görüşlü kazasker (olaya bağlı) |
| Gaziler | Akın serbestliği, zaferler, ganimet paylaşımı, uç beylerine ikta, Hristiyan komşuyla barış ve haraç (−), uç beyinin azli (−) |
| Halk | Vergi yükü, salma (−), yağma ve yıkım (−), kıtlıkta tahıl, adalet, uzun barış (+) |

**Toplam meşruiyet** tek sayı olarak da gösterilir: `0,35 × Hanedan + 0,2 × Ulema + 0,25 × Gaziler + 0,2 × Halk`.
Eşikler: toplam < 35 → firar ve ihanet olayları açılır; < 20 → her ay bir il "asi" olma zarı atar.

### 4.2 Hizipler (yeni)

Yedi hizip; her birinin **memnuniyeti** (0–100), **gücü** (o an elindeki il, asker ve kişilerden türetilir)
ve en çok bir **açık talebi** vardır.

| Kimlik | Hizip | Gücünü belirleyen | Tipik talep |
|---|---|---|---|
| `hizip.uc_beyleri` | Rumeli uç beyleri | Rumeli uç illeri, akıncı havuzu | Akın izni, beylerbeyilik, ikta |
| `hizip.gaziler` | Gaziler ve akıncılar | Akıncı bölükleri | Ganimet, sefer |
| `hizip.kapikulu` | Kapıkulu ve yeniçeriler | Kapıkulu bölükleri | Ulûfe, bahşiş |
| `hizip.anadolu` | Anadolu tımarlıları ve Türkmen boyları | Anadolu illeri | Tımarların tanınması, beylik baskısına karşı koruma |
| `hizip.ulema` | Ulema ve tarikat çevreleri | Kadı ve müderris atamaları, vakıflar | Kazaskerlik, vakıf |
| `hizip.esnaf` | Şehirli tüccar ve esnaf | Bursa, Edirne, liman illeri | Yol güvenliği, imtiyaz, salmanın kaldırılması |
| `hizip.zimmi` | Hristiyan tebaa ve vasaller | Hristiyan nüfuslu iller, vasal birlikleri | Yağmanın durdurulması, antlaşmalara uyulması |

- Adlandırılmış kişi (aktör) bir hizbe bağlıdır; kişinin sadakati hizbin memnuniyetini, hizbin memnuniyeti kişinin sadakat tabanını etkiler (her yönde ağırlık 0,25).
- Talep karşılanırsa memnuniyet +10 ve 12 ay süreli etken; reddedilirse −8; yanıtsız bırakılırsa 6 ay sonra −5.
- Tavır: memnuniyet ≥ 60 sadık, 35–59 kararsız, < 35 huzursuz. Huzursuz hizbin gücü rakip kardeşe sadakat kalemi olarak akar.
- Dört çubukla ilişki: Gaziler çubuğu = `uc_beyleri` ve `gaziler` hiziplerinin güce göre ağırlıklı memnuniyeti + kalemler; Ulema çubuğu = `ulema`; Halk = `esnaf`, `anadolu`, `zimmi`; Hanedan = `kapikulu` + hanedan kalemleri.

---

## 5. İl sistemi

18 kök il kimliği aynen kalır; kesilen 25 il `ana` alanıyla köküne bağlıdır (toplam 43). Statik alanlar veri dosyasında,
dinamik alanlar durumdadır.

| Alan | Tür | Not |
|---|---|---|
| `id`, `adlar {tr,en,pl}`, `yaka` | — | Mevcut |
| `gelir`, `insan`, `kale` (0–4), `arazi` | sayı / `ova, dag, kiyi` | Mevcut; `arazi`ye `orman` ve `gecit` eklenir |
| `nufus` | 1–10 ölçek | Yeni; oyun soyutlaması, tarih iddiası değil |
| `ticaret` | 0–5 | Yeni; liman ve kervan yolu illeri |
| `gayrimuslimPayi` | 0–1 | Yeni; cizye ve `hizip.zimmi` gücü için. Değerler yaklaşık ve "oyun soyutlaması" notuyla |
| `ucIli` | boolean | Yeni; akıncı havuzu ve uç beyi hanedanı (`yerelHanedan`) |
| `liman`, `tersane`, `payitaht` | boolean | Kısmen mevcut |
| `ikmalSiniri` | bölük | Yeni; `4 + insan × 1,5`, dağda ×0,7 |
| `sahip`, `kontrol` | şehzade / dış güç | `kontrol` işgal ve kuşatma sırasında `sahip`ten ayrılır |
| `sadakat {suleyman, isa, mehmed, musa}` | 0–100 | Yeni; mevcut tek `huzursuzluk` alanının yerini alır |
| `huzur` | 0–10 | `huzursuzluk`un tersi; dökümlü |
| `yikim`, `kitlik`, `salgin` | sayaç / etken | `yikim` mevcut |
| `eser {vakif, han, kale}` | sayı | Mevcut |

**İl sadakati:** bir ilin bir şehzadeye sadakati, o ilde gücü olan hiziplerin memnuniyeti, ilin
yerel hanedanının (aktör) kişisel sadakati, son 24 aydaki yağma ve vergi yükü ile "kim elinde tutuyor"
kaleminden oluşur. İl el değiştirince eski sahibin sadakati ayda 2 erir. Düşük sadakat (< 30) garnizon
giderini ikiye katlar ve isyan zarını açar.

**Komşuluk:** mevcut 23 kara kenarı ve 2 boğaz korunur. Her kenara `mesafe` (gün) ve `gecit` (dağ geçidi)
alanı eklenir; simetri testle denetlenir.

**Yeni il eklenmesi:** harita Aşama 2'de yeniden çizilirken il sayısı artırılabilir (ör. Anadolu'da
Karahisar-ı Sahib, Rumeli'de Vidin). Kural: mevcut 18 kimlik silinmez ve bölünmez; yeni il yeni kimlik alır;
kararlar `KARAR_GUNLUGU.md` içine yazılır. Aşama 1 mevcut 18 il ile tamamlanır.

---

## 6. Ordu ve savaş

### 6.1 Birlik türleri

| Kimlik | Tür | Saldırı | Savunma | Hız (gün/kenar çarpanı) | Maaş | Not |
|---|---|---|---|---|---|---|
| `kapikulu` | Kapıkulu / yeniçeri (yaya) | 3 | 4 | 1,0 | 0,5 | Az sayıda; sadakati ulûfeye bağlı. Sayılar kaynaklarda belirsiz (güven B) |
| `timarli` | Tımarlı sipahi (atlı) | 4 | 3 | 0,8 | 0,1 | Yalnızca kendi yakasında tam güç; karşı yakada ×0,9 |
| `akinci` | Akıncı (hafif atlı) | 3 | 1 | 0,6 | 0 | Yalnız uç illerinden; ganimet bekler; kuşatmada işe yaramaz |
| `azap` | Azap / yaya | 2 | 2 | 1,0 | 0,2 | Hızlı toplanır, hızlı dağılır |
| `turkmen` | Türkmen boy atlıları | 3 | 2 | 0,7 | 0 | Yalnız Anadolu; hizip memnuniyetine bağlı |
| `vasal` | Vasal ve müttefik birlikleri | 4 | 4 | 1,0 | 0 | Sırp ağır süvarisi, Eflak yardımcıları, beylik askeri; ittifak sürdükçe |
| `ucretli` | Ücretli asker | 3 | 3 | 1,0 | 0,6 | 12 ay süreli |

Mevcut tek sayı `asker` yeni motorda türlerin toplamıdır; mevcut "bölük" birimi korunur.
Ateşli silah birliği **yoktur** (dayanak: `02-karakterler.md`, "Kurumlar ve anakronizm").

### 6.2 Ordular ve komutanlar

- Bir şehzadenin **en çok 3 ordusu** olabilir (şimdi 1). Şehzadenin bulunduğu ordu "hükümdar ordusu"dur.
- Her orduya bir **komutan** (aktör) atanır. Komutanın askerlik değeri muharebe çarpanına `+3%/puan`, özellikleri ek kalem olarak girer.
- Komutanın kişisel sadakati < 30 ise ordu, rakip kardeşle karşılaştığında **taraf değiştirme zarı** atar. Bu, dönemin belirleyici olgusudur (1410 ve 1411'de orduların saf değiştirmesi; bkz. `01-kronoloji.md`).

### 6.3 Hareket

- Ordu komşuluk çizgesinde gün gün yürür: `süre = kenar.mesafe × arazi çarpanı × en yavaş türün hız çarpanı × mevsim çarpanı` (kış 1,3; bahar çamuru Mart 1,15).
- Boğaz geçişi: **Çanakkale** için tersane ili (Gelibolu) ya da gemi veren bir müttefik (Bizans, Ceneviz, Venedik) gerekir; **İstanbul Boğazı** yalnızca Bizans izniyle ya da Ceneviz gemileriyle geçilir. Geçiş 3 gün sürer; geçiş sırasında saldırıya uğrayan ordu savunmada ×0,7 alır.
- Deniz yolu (ör. Sinop → Eflak): yalnızca ilgili saray ev sahibi ya da müttefikse; olayla açılır.

### 6.4 Muharebe

Mevcut tek zarlı çözüm, **üç safhalı** çözüme genişler (öncü, asıl çarpışma, takip). Her safhada:

```
güç(taraf) = Σ tür: bölük × (saldıran ? saldırı : savunma)
             × arazi × mevsim × ikmal × moral × komutan × payitaht/yurt × etkenler
oran       = güç(saldıran) / güç(savunan) × exp(U(−0,18; +0,18))
```

- `moral` (0,6–1,2): son maaş, son muharebe, komutana sadakat, meşruiyet.
- Safha sonunda kaybeden taraf moral zarı atar; moral < 0,5 ise ordu çözülür (takip safhasına geçilir).
- Kayıplar: mağlup toplamda %25–40, galip %8–20 (türlere orantılı; akıncı ve Türkmen önce dağılır).
- **Saf değiştirme:** asıl çarpışma başında, sadakati düşük komutanların ve vasal birliklerin zarı atılır; geçen birlikler karşı tarafın gücüne eklenir.
- **Muharebe penceresi:** iki tarafın kartı (portre, komutan, tür tür bölükler), çarpan listesi, safha safha sonuç, kayıp, esir ve ganimet. Veri motordaki sonuç nesnesinden gelir.
- **Savaş öncesi tahmin:** sefer emrinden önce "zayıf / denk / üstün" değil, kalem kalem güç dökümü ve olası kayıp aralığı gösterilir (mevcut `seferTahmini` genişletilir).

### 6.5 Duruşlar

Mevcut üç duruş korunur, yeniden adlandırılır ve saldırıya da etki eder:

| Eski ad | Yeni ad | Anlamı |
|---|---|---|
| Karşıla | **Meydan oku** | Komşu ile giren düşmanı karşılamaya yürür. Saldırıda ×1,1; savunmada kale korumasından vazgeçer. |
| Temkinli | **Tedbirli** | Yalnızca denk ya da zayıf düşmanı karşılar (mevcut eşik: düşman gücü ≥ 0,85 × benim gücüm ise bekler). |
| Bekle | **Kalede bekle** | Karşılamaz; kuşatılırsa kale korumasını alır, erzak tüketir. |

Yapay zekâ da duruş seçer (şimdi seçmiyor).

### 6.6 Kuşatma, firar, savaş sonrası

- **Kuşatma:** mevcut sistem (ilerleme, yıpranma, hücum, yardım, çıkış hareketi) günlük ilerlemeye çevrilir. `gün başına ilerleme = (kuşatan güç / (kale seviyesi × 40)) × ikmal`; ilerleme 100 olunca kale düşer. Kale komutanının sadakati < 35 ise "kapıların açılması" zarı.
- **Firar:** aylık zar; ödenmeyen ulûfe, moral < 0,7, kışta sefer, komutan sadakati < 40. Firar eden bölüklerin yarısı en yakın rakip kardeşe geçer.
- **Savaş sonrası:** esirler (adlandırılmış kişi yakalanırsa karar olayı), ganimet (gazilere pay verilmezse Gaziler −), yağma seçeneği (hazine +, il yıkımı +, Halk ve il sadakati −).

---

## 7. Diplomasi

### 7.1 Görüş

Her dış aktörün her şehzadeye **görüşü** −100…+100; kalemlerden oluşur ve kalemler ayda erir.
Mevcut aktör sadakati (0–100) görüşe `(sadakat − 50) × 2` ile taşınır. Kalem örnekleri:
hediye +12 (24 ayda erir), evlilik bağı +20 (kalıcı), ortak düşman +10, bozulan ahit −30 (60 ay),
toprağına akın −15, haraç ödeniyor +8, prestij, dinî fark (Hristiyan aktör için Gaziler çubuğu yüksekse −).

Mevcut kural korunur: **dış güçler zayıf kardeşi, beyler güçlü kardeşi tutar** (`KARAR_GUNLUGU.md` K-09).

### 7.2 Eylemler

| Eylem | Koşul | Etki |
|---|---|---|
| Elçi gönder | Divan Gücü 1, akçe | Görüş +, bilgi (aktörün niyeti görünür) |
| Hediye | akçe | Görüş + (süreli) |
| İttifak | görüş ≥ +20 | Savaşta vasal birliği ya da gemi; ihlali ağır |
| Evlilik | uygun aday, görüş ≥ 0 | Kalıcı görüş +, Hanedan +, çocuk ihtimali (§10.3) |
| Ateşkes / ahit | kardeşle | 24 ay saldırmazlık; bozan −prestij, −Hanedan |
| Barış / bölüşüm | kardeşle | İl devri; "Anadolu–Rumeli bölüşümü" alternatif tarih hedeflerinin anahtarı |
| Tâbilik | güçlü aktöre | Koruma + haraç gideri; Gaziler − |
| Rehine ver / al | aile üyesi gerekir | Görüş +25, ahit bozma maliyeti artar; rehine olayları |
| Haraç iste / öde | — | Aylık akçe akışı; prestij |
| Geçiş izni | Bizans, Ceneviz, Candar, Eflak | Boğaz ve deniz yolu |
| Ticaret anlaşması | Venedik, Ceneviz, Bizans | Ticaret geliri +, Gaziler − |
| Taht iddiası ilanı | payitaht | Mevcut `ilan` eylemi |

### 7.3 Timur'a tâbilik

- Oyun başında Timur Anadolu'dadır. Her şehzade için `timur: tabi | cekimser | karsi` durumu vardır.
- Tâbi: Timur'un birlikleri illerine dokunmaz, Hanedan +5 kalemi (yarlık), Gaziler −4. Karşı: Timur Anadolu'dayken her ay baskın zarı.
- Timur'un Anadolu'dan ayrılışı ve ölümü tarihî olaylardır (`01-kronoloji.md`); ölümle birlikte **bütün** tâbilik durumları ve kalemleri kalkar (mevcut koddaki "oyuncunun bayrağı kalkmıyor" hatası giderilir).
- Şartların ayrıntısı kaynaklarda belirsiz olduğundan mekanik sade tutulur ve arayüzde "Belirsiz" etiketiyle gösterilir.

### 7.4 Antlaşmalar

Antlaşma = taraflar + maddeler + süre. Madde türleri: toprak devri, haraç (kalkar / başlar), ticaret
imtiyazı, esir iadesi, rehine, geçiş hakkı, saldırmazlık, "baba-oğul" hitabı (prestij −, görüş +).
Her maddenin ihlal koşulu ve cezası vardır. 1403 antlaşması bu sistemin ilk tarihî örneğidir ve
olay zinciriyle kurulur; maddeleri `data/kronoloji.json` kaydına bağlıdır.

---

## 8. Entrika

Mevcut "Tertip" sistemi **Entrika** adıyla korunur ve genişler.

| Plan | Mevcut mu | Not |
|---|---|---|
| Suikast, ayartma (sadakat satın alma), isyan çıkarma, iftira, kaçırma | Evet | İlerleme günlüğe çevrilir |
| Kale kapısını açtırma | Yeni | Kuşatmayla birlikte çalışır |
| Sahte mektup | Yeni | İki aktör arasındaki görüşü düşürür |
| Evlilik bozma | Yeni | |
| Kaçış ayarlama | Yeni | Tutsak ya da rehine akraba için |

Her plan: `ajan` (bir aktör), `hedef`, `ilerleme` (0–100, günlük `ajanın entrikası − hedefin korunması`),
`ifşaRiski` (aylık zar), maliyet. İfşa: hedefle görüş −40, Hanedan −3, ajanın yakalanma ihtimali.
Karşı önlem ("Tedbir") artık zamanla erir (şimdi erimiyor).

Kör etme: dönemde siyasi ceza olarak kullanıldığına dair TTK kaynaklı kayıt bulunursa karar olarak
eklenir; dayanak `02-karakterler.md` içinde. Kaynak yoksa oyuna girmez.

---

## 9. Kararlar ve olay motoru

### 9.1 Divan kararları

En az 25 karar. Her karar veridir:

```yaml
id: karar.salma
ad: { tr: "Olağanüstü vergi topla (Salma)", en: "Raise an emergency levy", pl: "Ściągnij podatek nadzwyczajny" }
divanGucu: 2
bekleme_gun: 360
kosul: [ { il_sayisi: { enaz: 1 } } ]
etkiler: [ { hazine: { carpan_aylik_gelir: 3.6 } }, { cubuk: [halk, -5] } ]
gecikmeli: [ { gun: 30, olasilik: 20, olay: olay.rast.salma_sikayeti } ]
risk: { tr: "Halk desteği 30'un altındaysa isyan çıkabilir." }
```

Mevcut 33 oyuncu eylemi (`denetim/motor.md` §7.1) bu biçime taşınır; yeni kararların listesi `04-icerik-plani.md` §4'tedir.

### 9.2 Olaylar

```yaml
id: olay.tar.gelibolu_1403
tur: tarihi            # tarihi | zincir | rastgele | alt_tarih | kisisel
tetik:
  tarih_aralik: ["1403-01-01", "1403-02-28"]
  oyuncu: [suleyman]            # boşsa herkes
  kosul: [ { hayatta: suleyman }, { sahip: [gelibolu, suleyman] } ]
  kez: 1
mtth_gun: null                  # rastgele olaylarda ortalama gerçekleşme süresi
agirlik_carpanlari: []          # rastgele olaylarda koşullu ağırlık
baslik: { tr: "...", en: "...", pl: "..." }
metin:  { tr: "...", en: "...", pl: "..." }
gorsel: olay/antlasma
secenekler:
  - id: imzala
    etiket: { tr: "Antlaşmayı imzala" }
    yz_tercih: { taban: 70, tarihi_akis_siki: 100 }
    etkiler: [ ... ]            # anında
    gecikmeli: [ { gun: 120, olay: olay.zin.manuel_doner } ]
    etkenler: [ { id: etken.gelibolu_barisi, sure_gun: 3000 } ]
    bayraklar: [ gelibolu_imzalandi ]
tarihRef: kr.gelibolu_antlasmasi   # "Tarihte" notu, güven ve kaynak buradan okunur
```

- **Tarihî ve zincir olaylar** tarih aralığı ve koşulla; **rastgele olaylar** MTTH ile (her gün `1 − 2^(−1/mtth)` olasılık, koşullu çarpanlarla); **alternatif tarih** olayları bir sapma bayrağıyla; **kişisel** olaylar karakter özelliği, sağlık ve ilişkiyle tetiklenir.
- "Tarihi Akış: Sıkı" kipinde yapay zekâ `tarihi_akis_siki` tercihini kullanır ve tarihî olayların tetik koşulları gevşer (olay, koşul tutmasa da en yakın uygun biçimde gerçekleşir).
- Her olayda en az 2 seçenek ve her seçenekte en az bir görünür etki zorunludur (testle denetlenir).
- Olaylar **bütün şehzadeler için** işler; yapay zekâ `yz_tercih` ile seçer (şimdi kartlar yalnız oyuncuya gelir).

### 9.3 Etkenler (modifier)

```yaml
id: etken.gelibolu_barisi
ad: { tr: "Gelibolu barışı" }
kapsam: sehzade            # sehzade | il | ordu | kisi | hizip | saray
etkiler: [ { ticaret_carpani: 0.15 }, { cubuk_hedef: [gazi, -6] }, { gorus: [bizans, 15] } ]
sure_gun: 3000             # null = kalıcı
kaynak: olay.tar.gelibolu_1403
```

Etkenler arayüzde "Etkenler" listesinde ad, kaynak, kalan süre ve etkileriyle görünür.

### 9.4 Koşul ve etki sözlüğü, otomatik ipuçları

- Mevcut koşul dili (`kosul.js`) ve etki dili korunur ve genişler; her koşul ve etki türünün **üç dilde bir cümle kalıbı** vardır.
- İpucu metni bu kalıplardan otomatik üretilir: `{ hazine: -10 }` → "Hazine −10"; `{ gorus: [timur, 20], sure_gun: 365 }` → "Timur'un görüşü +20 (1 yıl)". Elle ipucu yalnızca terim açıklamalarında yazılır.
- Türkçe hâl ekleri (`motor/dil.js`) yalnızca TR kalıplarında kullanılır; EN ve PL kendi kalıplarını taşır.

---

## 10. Hedefler, karakterler, aile

### 10.1 Hedef ağacı

```yaml
id: hedef.mehmed.bursayi_al
sehzade: mehmed
dayanak: tarihi                # tarihi | alt_tarih
sapma: null                    # alt_tarih ise sapma noktası kimliği (04-icerik-plani.md §3)
gerekce: { tr: "..." }
onkosul: [ hedef.mehmed.isayi_yen ]
cakisma: [ hedef.mehmed.isayla_bolus ]
kosul: [ { sahip: [bursa, mehmed] } ]
sure_siniri: "1405-12-31"
sonuc: [ { prestij: 6 }, { etken: etken.dar_us_saltana } ]
basarisizlik: [ { cubuk: [hanedan, -4] } ]
tarihRef: kr.mehmed_bursaya_girer
```

Kardeş başına en az 12 düğüm. Ödül üst sınırı: tek hedef en çok +10 prestij ya da 12 aylık gelirin %20'si
değerinde etki verir. Önkoşulların oyunda sağlanabilirliği simülasyonla denetlenir (§15).

### 10.2 Karakterler

- **İstatistikler (0–10):** Diplomasi, İdare, Askerlik, Entrika, İlim. Mevcut dört beceri (`savas, yonetim, entrika, ilim`) taşınır; Diplomasi eklenir.
- **Özellikler:** en az 40; her biri etki satırları, zıttı ve kaynak notuyla. Kronik iddiasına dayanan özellikler (ör. Süleyman için "Zevk düşkünü") `iddia: true` taşır ve arayüzde "Kronikler böyle anlatır" notuyla çıkar.
- **Sağlık:** `saglam / hasta / yarali / agir_hasta`. Aylık ölüm zarı yaş ve sağlığa bağlı. Muharebede komutan için yaralanma ve ölüm zarı.
- **Tarihî ölüm tarihleri:** "Tarihi Akış: Sıkı"da sabit (kaynaktaki aralık içinde); diğer kiplerde olasılıksal.
- Dört şehzadenin ve başlıca kişilerin başlangıç değerleri ve gerekçeleri: `02-karakterler.md` §4 ve `data/karakterler.json` içindeki `oyun` bloğu.

### 10.3 Aile

- **Evlilik:** yalnızca `data/karakterler.json` içindeki gerçek adaylar ya da "adı kaynaklarda geçmeyen hanedan kızı" (açıkça K etiketli) ile. Her evlilik bir görüş kalemi ve bir ittifak kapısıdır.
- **Doğum:** evli ve 15 yaşından büyük hükümdar için yıllık %12 zar; çocuk 1413'e kadar yetişkin olmaz, yalnızca veraset adayı ve rehine olabilir.
- **Veraset:** oyuncu şehzade ölürse oyun bitmez; sırasıyla (1) yetişkin oğul, (2) küçük oğul adına naiplik (meşruiyet −15, 24 ay etken), (3) aynı saftaki kardeş yoksa oyun biter. Tarihî örnek Süleyman'ın oğlu Orhan'dır.
- **Rehine:** aile üyesi bir saraya verilir; görüş +25, ahit bozma cezası iki kat. Rehineye dair olaylar (kaçış, din değiştirme, rakip aday olarak salıverilme) §9.2 ile.
- **Kardeş ilişkisi:** mevcut `kin` değerine `guven` ve `korku` eklenir; ahit kabul formülü bu üçünü kullanır.
- **Kardeş kanı:** yasal bir "kardeş katli kuralı" yoktur. Kardeşi öldürmek bir karardır; bedeli Hanedan ve Ulema kalemleri ile diğer kardeşlerin korkusudur.

---

## 11. Kayıt, rastgelelik, sürümler

### 11.1 Kayıt

- Anahtarlar korunur: `tariklab.fetret.v1.yuva1…3` (+ `.yedek`, `.bilgi`), `tariklab.fetret.ayar`.
- Zarf: `{ oyun: "fetret", surum: 3, saglama, yuk }`. `yuk` içinde `motorSurumu`, `icerikSurumu`, `tohum`, `rngSayaclari`.
- Otomatik kayıt: her mevsim başında yuva 1'e; ayrıca her olay kararından önce `.yedek` anahtarına.
- Dışa / içe aktarma: tek JSON dosyası (mevcut).

### 11.2 Rastgelelik

Tohumdan türeyen **adlandırılmış alt akışlar**: `muharebe`, `olay`, `yz`, `dogum_olum`, `entrika`, `firar`.
Bir akışa yeni zar eklemek diğerlerini kaydırmaz. Algoritma mevcut mulberry32'dir.

### 11.3 Sürüm 2 kayıtları

Taşınmaz (zaman modeli ve durum biçimi değişiyor). Yükleme denemesinde: "Bu kayıt oyunun önceki
sürümüne ait. Yeni sürümde açılamıyor; silinmedi." iletisi gösterilir ve kayıt `…yuvaN.v2` anahtarına
kopyalanır. Sürüm 3'ten itibaren **göç zinciri** tutulur (`surum n → n+1` işlevleri ve her biri için fikstür testi).

---

## 12. Yapay zekâ, Tarihi Akış, oyun sonu

### 12.1 Yapay zekâ

- **Hedef güdümlü:** her yapay zekâ şehzadesi kendi hedef ağacından bir "etkin hedef" seçer (`değer × ulaşılabilirlik × tarihî önyargı − tehdit`) ve ona giden kararları puanlar. Ayda bir hedefi gözden geçirir, her gün emir verir.
- Mevcut kişilik, tehdit ve kin puanlaması korunur; plan katmanı eklenir.
- Olay seçeneklerinde `yz_tercih` ağırlıklı seçim.
- Hile yok; zorluk yalnızca gelir çarpanı, sefer eşiği ve olay şiddetidir (mevcut ilke).

### 12.2 Tarihi Akış

| Kip | Yapay zekâ | Olaylar |
|---|---|---|
| **Sıkı** | Tarihî tercih ağırlığı 100; sapma yalnız oyuncunun eylemiyle | Tarihî olaylar koşul gevşetilerek gerçekleşir; ölüm tarihleri sabit |
| **Esnek** (varsayılan) | Tarihî önyargı + serbestlik | Tarihî olaylar koşul tutarsa |
| **Serbest** | Tarihî önyargı kapalı | Tarihî olaylar yalnız genel koşullarla |

Mevcut oyunun "kip" seçimi bu üç kipe eşlenir.

### 12.3 Oyun sonu

- **Zafer:** hayattaki tek taht adayı olmak (mevcut kural) **ya da** seçilen ana hedefi tamamlamak (ör. "Anadolu–Rumeli bölüşümü" alternatif sonu).
- **Yenilgi:** şehzade ölür, vâris yoktur; ya da toplam meşruiyet 12 ay boyunca 10'un altında kalır.
- **Süre sonu:** 31 Aralık 1413; "Dönem Sonu" özeti.
- **Dönem sonu ekranı:** sonucun tarihe uygunluğu, ayrılınan sapma noktaları, **epilog** (gerçekte olanlar; `data/kronoloji.json` içindeki `kapsam: epilog` kayıtlarından, güven etiketleriyle).

### 12.4 İki senaryo ve yeni oyun akışı

Oyun tarihe esinlidir; oynanabilirlik önce gelir. İki senaryo vardır (`oyun_verisi.json > senaryolar`):

| | Tarihî Senaryo (`tarihi`) | Alternatif Tarih (`alternatif`) |
|---|---|---|
| Başlangıç | Her şehzade tarihteki yerinden ve gücüyle (`sehzadeler[].baslangic`) | Benzer güçte, farklı dağılımlı başlangıç paketi (`senaryolar[].sehzadeler[].baslangic`); oyun kuralı, KURGU |
| Tarihi Akış | Sıkı ya da Esnek | Serbest |
| Zorluk | Seçilmez; şehzadeden gelir, rozetle gösterilir | Kolay / Olağan / Zor seçilir |
| Denge hedefi | Yok; gerçekçilik dengeye feda edilmez. İsa en az %5 | Hedef dördü de %22-29 idi; tutmadı (aşağıda "Bilinen eksik") |

**Rozet** bot zafer oranından türetilir (`rozetHesapla`): %30 ve üstü Kolay, %20-30 Orta, %10-20 Zor, %10 altı
Çok zor. Ölçüm sayıları veride durur (`senaryolar[].olcum`); test rozetin ölçümle tuttuğunu denetler.

**Başlangıç paketi:** dört şehzade benzer güçle, farklı dağılımla başlar: aynı askerle (30) ve aynı hazineyle (30) başlar; 18 ilin hepsi dağıtılır. Fark il
dağılımındadır: becerisi yüksek olan küçük, düşük olan geniş ülke alır (Mehmed 2, Süleyman 5, Musa 5, İsa 6 il).
Kimlik beceride, meşruiyet dağılımında ve beylerin bağlılığında kalır. Ölçümde asker ve akçe etkili bir ayar kolu
çıkmadı; il dağılımı çıktı. Musa bu senaryoda sürgün değil, Batı Rumeli'nin hükümdarıdır.

**Bilinen eksik (denge kapandı, K-114):** şans eşit değildir. Son ölçüm (şehzade başına 1000 oyun, `--tohum bin`):
Süleyman %28, Mehmed %20,5, Musa %24,5, İsa %17,3. Bu yüzden ekranda ve metinlerde "eşit şans" denmez; senaryo
açıklaması "Dört şehzade benzer güçle, farklı dağılımla başlar" der. Yeni denge turu açılmayacak.

**Yeni oyun akışı:** 1) senaryo seç, 2) şehzade seç, 3) başla. Motor çağrısı:
`M.yeniOyun(veri, { senaryo, sehzade, mod, zorluk, tohum })`. Senaryo izin vermeyen kip hata verir; zorluk seçici
olmayan senaryoda zorluk hep olağandır.

**Ekranın ihtiyaç duyduğu alanlar** (hepsi `veri.senaryo[id]` altında; ekran kural yazmaz):

| Alan | Yer | Not |
|---|---|---|
| Senaryo adı, açıklaması | `ad`, `aciklama` | Kısa; kartta gösterilir |
| İzinli kipler, varsayılan kip | `akislar`, `varsayilanAkis` | Kip adları `M.AKIS[kip].ad` |
| Zorluk seçici var mı | `zorlukSecici` | Varsa düzeyler `veri.zorluk` |
| Şehzade başına kısa özet | `sehzadeler[p].ozet` | Tarihîde tarihî özet, alternatifte paket özeti |
| Şehzade başına rozet | `sehzadeler[p].rozet` | Yalnız Tarihî Senaryo: `kolay`, `orta`, `zor`, `cok_zor` |
| Rozetin dayandığı oran | `olcum.zafer[p]`, `olcum.oyun` | İpucunda "bot zafer oranı %N" yazılabilir |
| Başlangıç paketi | `sehzadeler[p].baslangic` (yoksa `veri.sehzade[p].baslangic`) | İller, asker, akçe, meşruiyet |
| Kurgu işareti | `kaynak` (`KURGU`) | Alternatif Tarih'te "Tarihte böyle olmadı" notu |
| Tarih özeti (2-3 cümle, sade) | `veri.sehzade[p].tarihOzeti` | "Tarihte" üslubu; iki senaryoda da aynı |
| Saray dili tanıtımı (tek satır) | `veri.sehzade[p].sarayTanitimi` | En çok 140 karakter |

**Harita için il verisi:** `M.ilDurumu(durum, veri)` her il için şunu verir: `sahip` (şehzade ya da null), `kontrol`
(`{ tur: sehzade / asi / sahipsiz, kim }`: fiilen kimin elinde), `kusatan` ve `kusatmaIlerlemesi` (0..1), `hakIddia`
(ili yurdu sayan ya da ana hedefinde adı geçen öbür şehzadeler; oyun kuralı), `hukumdar` (sahibin adı), `payitaht`
(Edirne, Bursa), `saray` (o an o ilde bulunan şehzadeler), ayrıca `ad`, `kisa`, `yaka`.

---

## 13. Veri dosyaları ve klasör düzeni

Aşama 0 (bu PR), yalnızca belge verisi:

```
docs/fetret/data/kaynaklar.json     kaynak künyeleri, tür, erişim düzeyi
docs/fetret/data/kronoloji.json     tarihî olaylar (kaynaklı, güven etiketli)
docs/fetret/data/karakterler.json   kişiler ve aile (kaynaklı, güven etiketli)
scripts/fetret-sema-dogrula.mjs     doğrulayıcı
scripts/fetret-sema.test.mjs        doğrulayıcının testi (npm test içinde çalışır)
```

Aşama 1'de oyun verisi (`public/games/fetret/veri/`):

```
tarih/kaynaklar.json, kronoloji.json, karakterler.json   ← docs/fetret/data'dan derlenir (tek yön)
iller.json, komsuluk.json, birlikler.json, hizipler.json, saraylar.json
ozellikler.json, etkenler.json, kararlar.json, hedefler.json
olaylar/tarihi.json, zincir.json, rastgele.json, alt_tarih.json, kisisel.json
dil/tr.json, en.json, pl.json
```

Şema kuralları (doğrulayıcının bugün uyguladıkları):

- Her tarihî kayıtta `guven` (A / B / C), `ttk.durum` (`tam_metin` / `ikincil_atif` / `dogrulanamadi`), en az bir kaynak.
- `ttk.durum: tam_metin` yalnızca tam metni gerçekten okunmuş TTK kaynağıyla yazılabilir; aksi hâlde `aktaran` zorunludur.
- B ve C güvenli ya da TTK'da doğrulanamayan kayıtta `not` zorunlu.
- `farkliAnlatimlar` varsa en az iki anlatım, her biri kaynaklı, ve oyunun esas aldığı `varsayilan` zorunlu; böyle kayıt A olamaz.
- A güveni en az iki ayrı kaynak ister.
- Kimse doğumundan önce ya da ölümünden sonra bir olayda aktör olamaz (anılanlar ayrı alanda).
- Aile bağları iki yönlü tutarlı; ebeveyn ile çocuk arasında en az 12 yaş.
- Başlık ve ad alanları üç dilde dolu.

Aşama 1a bu doğrulayıcıyı olay, karar, hedef, il ve dil dosyalarına genişletir (brief Bölüm 12.2'deki sekiz denetim).

---

## 14. Mevcut koddan ne kalır

| Kalır (aynen ya da küçük değişiklikle) | Yeniden yazılır |
|---|---|
| `rng.js` (alt akışlar eklenir), `kayit.js` zarfı, `dil.js` (yalnız TR) | `tur.js` (mevsim işleyicisi → günlük, aylık, mevsimlik ritim) |
| `ekonomi.js` döküm yapısı, `sadakat.js` kalem sistemi | `savas.js` (türler, komutan, safhalar, günlük kuşatma) |
| `kosul.js` koşul ve etki dili | `rakip.js` (plan katmanı) |
| `tertip.js`, `ahit.js`, `soz.js` mantığı (süreler etkene taşınır) | `kartlar.js` → olay motoru (MTTH, bütün şehzadeler) |
| `anlati*.js` ve sunucu ucu (dokunulmaz; dosya yolu sabit) | `eylemler.js` → veri güdümlü kararlar |
| `veri/oyun_verisi.json` içindeki il, aktör, saray kimlikleri ve taban sayılar | `hedef.js` → hedef ağacı |
| 246 kartın metinleri (yeni şemaya betikle taşınır, sonra elden geçirilir) | Arayüzün tamamı (Aşama 2–4) |

---

## 15. Test stratejisi (Aşama 1'den itibaren)

- **Birim:** her formül için döküm kalemleriyle birlikte beklenen değer.
- **Veri:** brief Bölüm 12.2'deki sekiz denetim (şema, referans, zaman, coğrafya, tarihî veri, dil, hedef mantığı, olay erişilebilirliği).
- **Belirlenimcilik:** aynı tohum + aynı girdi = aynı durum özeti (hash).
- **Toplu simülasyon:** dört tarafı da yapay zekâ olan **gözlemci kipi** (şimdi yok) ile her Tarihi Akış kipinde ≥ 1.000 koşu. Hedefler: Sıkı'da Mehmed zaferi ≥ %70; Serbest'te hiçbir şehzade < %5 ya da > %60; hiçbir koşu kilitlenmez; hazine ve asker sayıları sınırlar içinde.
- **Kayıt:** kaydet → yükle → aynı hash; göç fikstürleri.
- **Eski testler:** 99 mevcut testin her biri için "korundu / yeni saatte karşılığı yazıldı" eşlemesi.
