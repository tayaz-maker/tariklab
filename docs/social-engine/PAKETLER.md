# SOCIAL ENGINE: paketlerin ayrıntılı planı

[YOL_HARITASI.md](YOL_HARITASI.md) yönü ve sırayı söyler; bu belge **her paketin içinde ne olduğunu** söyler. Yeni sohbet hepsini
okumaz: **0. bölümü ve yalnız kendi paketini** okur. Karar ve sıra yol haritasındadır; ikisi çelişirse yol haritası geçerlidir.

Buradaki kurallar ve sayılar, yanında **[Karar]** yazmıyorsa **[Öneri]**dir: daha iyisi bulunursa gerekçesiyle değiştirilir ve
aynı PR'da buraya yazılır. "TC SIM'de" diye geçen sayılar o oyunun kodundan okundu (23 Aralık 2026). Yasa ve ücret bilgilerinin
kaynağı en alttadır.

| Paket | Bir cümlede | Bölüm |
|---|---|---|
| D1 | Günü bir kez kur, haftayı ve ayı geçir, söz ver, sözünü tut | [D1](#d1-zaman-ve-düzen) |
| D2 | Kadrolu iş, maaş, terfi, kovulma, sigorta, emeklilik | [D2](#d2-kariyer) |
| D3 | Okul, kurs, diploma, askerlik | [D3](#d3-eğitim-ve-askerlik) |
| D4 | İçine girilen dükkân, mülk, kiracı, tadilat | [D4](#d4-esnaflık-ve-mülk) |
| D5 | Anne baba, çocuk, yaşlanma, miras, kuşak | [D5](#d5-aile-ve-kuşak) |
| D6 | Yıllar, zam, enflasyon, fatura, bayram | [D6](#d6-yıllar) |
| D7 | Büyük iş, kovalamaca, cezaevi, örgüt | [D7](#d7-suçun-devamı) |
| D8 | Sosyal medya, ün, sır, bağımlılığın sesi, seçim | [D8](#d8-çevre-ve-ün) |
| D9 | Spor salonu, hobi, birlikte dışarı çıkma, turnuva | [D9](#d9-beden-ve-boş-zaman) |
| D10 | "Daramcık tamam" kapısı | [D10](#d10-kusursuzluk) |
| W1–W3 | Dünyanın iskeleti: ikinci mahalle, taşınma, uzaktan mülk | [W1–W3](#w1w3-dünyanın-iskeleti) |
| W4–W8 | İstanbul'un ilçeleri, Ankara, İzmir, diğer şehirler | [W4–W8](#w4w8-büyük-dünya) |

## 0. Her pakette aynı olan

**Bir mekanik ne zaman "Var" sayılır?** Altısı birden doğruysa:
1. Haritada bir **yeri** var; yalnız menüden yapılmıyor.
2. **Zaman** alıyor ve **bir bedeli** var (para, enerji, ad ya da ilişki).
3. En az iki başka sistemi değiştiriyor (`tests/ties.test.ts` bunu oynayarak sınar).
4. Komşular bunu **görüyor**: söylüyor, hatırlıyor ya da ona göre davranıyor (`memory.ts`, `gossip.ts`).
5. "Aya geç" ile de elle oynandığı kurallarla işliyor (D1); önemli anında zamanı durduruyor (`sim/pass.ts: judge`).
6. Telefonda ve masaüstünde deneniyor; denge botu (`tests/lives.ts`) onu kullanabiliyor.

**Şimdiden dünyaya hazır yaz.** Daramcık bir gün ilk mahalle olacak (W1). D2'den itibaren her yeni şey:
- İş, dükkân, ev ve okul koda gömülmez, **veri satırıdır** (`{ id, yer, saat, ücret… }`); kural o satırı okur.
- Yer `daramcik/lokanta` biçiminde bir kimlikle tutulur, koordinatla değil.
- Ücret ve fiyat tek yerden hesaplanır: 2017 tabanı × yıl katsayısı × ilçe katsayısı. İlçe katsayısı şimdilik 1'dir.
- Yeni metinde "burası" yerine mahallenin adı bir değişkenden gelir.

**Kaynak oyunlar.** `public/games/tc-sim/js/` ve `public/games/tc-sim-boardworld/` haftalık ya da kart tabanlı oyunlardır; Social
Engine dakikalıktır. **Kural ve sayı alınır, kod ve metin alınmaz.** O klasörlere yazılmaz.

**Her paketin sonunda:** yol haritasının 0, 2, 12 ve 13. bölümleri, bu belgede kendi bölümü ("yapıldı", ne değişti), HANDOFF,
BALANCE (denge oynadıysa) ve `docs/WEB_APP_SYNC_LEDGER.md` aynı PR'da güncellenir.

---

## D1 Zaman ve düzen

**Durum: yapıldı, canlıda (23 Aralık 2026, PR #511).** Aşağıdakiler böyle çalışır; kodun notları HANDOFF.md "D1" bölümündedir.

**Oyuncu ne yaşar.** Bir kez "7'de kalkarım, 9–17 çalışırım, evde yerim, salı akşamı koşarım" der. Sonra "Haftaya" basar; karakteri
kendi yaşar, sokak akar. Songül davet edince saat durur: "Songül seni cuma 19:00 için çayda görmek istiyor." Cevap verir, devam eder.
Hafta bitince birkaç cümlelik hikâyesini okur.

**Kurallar**
- Karakter, oyuncunun kullandığı kapılardan geçer (`sim/routine.ts: DOORS`): yürür, konuşur, öder. Ayrı bir "hızlı hesap" yoktur.
- Zaman geçirme `sim/pass.ts`'tedir: aynı `step`, üstünde dakikada bir bakan bir göz. Durma nedeni tek cümledir ve bir yere götürür.
- Ajanda `sim/agenda.ts`'tedir: söz verme, saat önerme, erteleme, iptal, gelmeme. Tutulan söz ilişkiyi ısıtır, tutulmayan duyulur.
- Hikâye `sim/diary.ts`'tedir: olmuş şeylerden seçilir, uydurulmaz.
- Oyuncu tuşa ya da ekrana dokunduğu an direksiyon ona geçer.

**Kanıt:** yol haritasındaki D1 satırı ve şunlar: geçilen hafta kapı kapı kaydedilip düzen kapalıyken elle yeniden yapıldığında aynı
dünya çıkar; bağımsız bir göz 200 tohumda atlanan önemli olay bulamaz; 4 kat yavaş işlemcide hafta 5 saniyenin altındadır.

**Sonraki paketlere bıraktığı kancalar:** `Routine.work` D2'de "işim" seçeneğini, `sport` D9'da salonu, `free` D8'de sosyal medyayı
alır. Yeni bir önemli olay ekleyen paket onu `pass.ts: judge`'a da yazar.

---

## D2 Kariyer

**Durum: yapıldı, canlıda (23 Aralık 2026, PR #NNN).** Aşağıdakiler böyle çalışır; kodun notları HANDOFF.md "D2" bölümündedir. Yaparken plandan
ayrılan yerler:
- Bir "an" her gün değil, ortalama **dört beş günde bir** gelir. Her gün gelince ay geçirmek yirmi altı kez duruyor, bölüm bir soru yağmuruna dönüyordu.
- "An"ların metni kuralda değil veridedir: `world/moments.ts` (yer başına en az 6, ayrıca her yerde olabilen 4).
- İş notu her gün yüzde 0,8 kadar 50'ye doğru kayar. Dünkü iyilik unutulmaz ama ömür boyu da yetmez.
- Bir günlük iş, önce bir üst koltuğun istediği niteliği öğretir. Yoksa kapıda "Sokak 5" beklenen koltuk ömür boyu boş kalıyordu.
- Sigortasız çalışan "sigortamı yaptır" diyebilir ya da Kuruma şikâyet edebilir: günleri işlenir, ihbar ve kıdemi ödenir, ama patron unutmaz ve
  küçük esnaf selamını kısaltır.
- Gündelik iş doyar: günün ilk dört işi tam, beşincisi 0,8, altıncısı 0,65, sonrakiler yarım öder; kışın hepsi 0,88. Bir esnaf haftada en çok iki
  emanet verir. Kadrolu bir gün üç işe sayılır.
- Yalnız D3'ü bekleyenler: eczanenin sağlık kursu, muhasebecilik ve müdürlük için muhasebe diploması, memurluk için lise diploması; ilanda aranan
  nitelik olarak görünürler. Emeklilik yaşı D3'te cinsiyet gelince kadında 58 olur; bugün herkese 60'tır.

**Oyuncu ne yaşar.** Lokantanın camında "Garson aranıyor" yazar. Girer, Rıza Usta'yla görüşür, iki ay denenir. Maaş ayın beşinde
bankaya yatar, kira ayın birindedir. Geç kalır, izin ister, patronla kavga eder, şef olur ya da kapıya konur.

**İşler.** Net ücret = 2017 net asgari ücreti (₺1.404,06) × TC SIM'deki maaş ÷ 9.000. En az bu sekizi, üç meslek yoluyla:

| Yol | Basamaklar (aylık net, 2017) | Yer | Koşul |
|---|---|---|---|
| **Hizmet** | Garson ₺1.529 → Kasa sorumlusu ₺1.778 → İşletme sorumlusu ₺3.058 | Rıhtım Lokantası | 16, sonra 24 hafta deneyim |
| **Zanaat** | Fırın çırağı ₺1.498 → Kalfa ₺1.841 → Usta ₺2.933 | Has Fırın; aynı basamaklar Değirmen Nalburiye'de elektrik işiyle | 24, sonra 48 hafta |
| **Büro** | Ofis asistanı ₺1.997 → Muhasebe elemanı ₺2.309 → Muhasebeci ₺2.933 → Müdür ₺4.056 | Yokuş Han, 2. kat | Son iki basamak D3'teki diplomayı ister |
| Market | Reyon ₺1.404 | Çarşı Bakkalı | |
| Gece | Güvenlik ₺1.716 | Yıldız Pavyon | Sabıka engel |
| Kamu | Temizlik işçisi ₺1.435 → Belediye kadrosu ₺2.153 → Memur ₺2.371 | Muhtarlık ve sokak | Kadro için sabıkasızlık; memurluk D3'ten sonra |
| Sağlık | Eczane kalfası ₺2.090 | Derman Eczanesi | D3'teki sağlık kursu; o güne dek ilanda "aranan nitelik" olarak görünür |
| Karşı yaka | Depo ₺1.810, Çağrı merkezi ₺1.654 | Vapurla gidilir; oyuncu bugün komşuların bindiği vapura biner | İskeleye vaktinde yetişmek |

**İşe girme**
- **İlan** üç yerden gelir: dükkânın camı, İş Kapısı uygulaması, tanıdık. Tanıdık ilanı (ilişki ≥ 25) görüşmede +2 zardır; işe girince
  yaptığın ona da yazılır.
- **Görüşme** bir konuşmadır ve ajandaya yazılır. Üç soru, üç nitelik: üst baş (`wear.ts`), deneyim, "neden ayrıldın". Yalan söylenebilir:
  tutmazsa iş yok, tutarsa bir gün ortaya çıkar.
- **Deneme** en çok iki aydır (İş Kanunu m. 15). Süre bitince iş notu 40'ın altındaysa yollar ayrılır, tazminat yoktur.

**Çalışma**
- Mesai haritadaki yerde geçer. Zaman akar ama günde bir **an** gelir: müşteri kavgası, eksik kasa, patronun ricası, hasta arkadaşın
  vardiyası. Seçenekler nitelik zarı ister. Her iş için en az 6 an, her biri iki satır.
- **İş notu** 0–100, 50'den başlar: vaktinde gelmek +1; on dakikayı geçen gecikme −3; habersiz gelmemek −15; an'lar −6…+6; moral 25'in
  altındayken −1. Ayda üç habersiz yokluk kovulmadır.
- **İzin:** bir yıl dolunca yılda 14 gün (m. 53). Rapor hastaneden alınır. İzin günlük düzene ve "aya geç"e işler.
- **Terfi** kendiliğinden gelmez: not ≥ 70, yeterli hafta ve boş koltuk gerekir. Koltuk için bir komşuyla yarışılır.
- **Zam** ocakta konuşulur (D6 gelince asgari ücretle birlikte). İstemeyene en azı verilir.

**Bitişi**
- **Kovulma ve istifa:** ihbar süresi kıdeme göre 2, 4, 6 ya da 8 hafta (m. 17). Bir yılı dolduran ve kusuru olmadan çıkarılan, yıl başına
  30 günlük brüt ücret kıdem alır (1475 s. K. m. 14). İstifa eden almaz.
- **Kayıt dışı çalışma:** patron "sigortasız elden vereyim" diyebilir: %12 fazla para, sıfır sigorta günü, yaralanınca masraf senden.
  Şikâyet etmek de patronu ele vermek de seçenektir.
- **İşsizlik ödeneği:** kusursuz çıkarılmış, son 120 gün işte ve son üç yılda 600 gün sigortalı olmak; 30 gün içinde başvurmak. 600, 900 ve
  1.080 güne göre 180, 240 ve 300 gün ödenir.
- **Emeklilik:** 2008'den sonra ilk kez sigortalı olana 7.200 gün ve kadında 58, erkekte 60 yaş. Oyunda günler **Hayat** sayfasında görünür.

**Denge uyarısı (ölçülmüş bir gerçek).** BALANCE.md'de dürüst gündelik iş ayda yaklaşık **₺4.500 biriktiriyor**; asgari ücret ₺1.404.
Bu hâliyle kadrolu iş ölü seçenek olur. D2 önce bunu çözer:
- Gündelik iş **doyar**: aynı gün üçüncü paketten sonra teklifler ve ücret düşer; kışın azalır; aynı esnaf haftada en çok iki emanet verir.
- Maaşlının üstünlüğü gerçek olur: banka kredisi bordro ister, sağlık masrafı sigortadan düşer, kiralık evde "bordron var mı" sorulur,
  yemek işten çıkar, kıdem birikir.
- Hedef: 180. günde kariyer yolu, dürüst gündelik işin 0,8–1,3 katı; bir yılda önde. İlk kira yine en az %80 ödenir.

**Bağlar:** suç (sabıka ve gözaltı işi bozar), aşk (eş mesaiden şikâyet eder), dedikodu (kovulma duyulur), sağlık, kıyafet, tayfa.

**Bakılacak kod:** TC SIM `catalog.js` (58 iş, koşullar), `social-insurance.js`, `job-start-outcome.js`; Boardworld `deep-content.mjs: EMPLOYERS`
(patron, beklenti, esneklik). Bizde: `phone.ts` (`vardiya`), `npc.ts: ferry` ile giden komşular, `life.ts`.

**Yeni dosyalar:** `world/jobs.ts` ve `world/moments.ts` (veri), `sim/career.ts` (kural), `ui/work.ts` (ekran), `scripts/social-engine/career.mjs` (tarayıcı).

**Sonraki paketlere bıraktığı kancalar:** `Post.rungs[].school` D3'ün diplomalarını, `career.ts: wageNow` D6'nın yıl katsayısını bekler; `severance`,
`hire` ve `close` D4'te oyuncunun kendi elemanı için de okunur.

**Kanıt**
- `lives.ts`'e "kariyer" yolu; beş yolla birlikte 200 tohum × 180 gün; bir de 24 tohum × 2 yıl.
- İşi üç gün aksatan kovulur; hiç aksatmayan 200 tohumun en az %70'inde bir yılda bir basamak çıkar.
- Her işe yürüyerek ya da vapurla gidilir; tarayıcı botu her işte bir mesai geçirir.
- Eski kayıt işsiz ve sıfır günle açılır.

---

## D3 Eğitim ve askerlik

**Oyuncu ne yaşar.** Gündüz fırında, akşam kursta. Sınavdan önceki gece çalışır ya da kahveye gider. Diplomayı duvara asar; ertesi hafta
bir kapı açılır. Yirmisinden sonra celp gelir: işi, sevgilisi ve borcu ne olacak?

**Okullar.** Harçlar TC SIM oranlarından 2017 lirasına çevrildi (÷ 9.000 × 1.404):

| Okul | Süre | Kayıt / aylık | Verdiği | Yer |
|---|---|---|---|---|
| Meslek kursu | 3 ay, akşam | ₺187 / ₺109 | Teknik | Köşe Han'da halk eğitim |
| Sağlık destek kursu | 4 ay | ₺343 / ₺172 | Sağlık: eczane kalfası, hasta bakıcı | aynı yer |
| Muhasebe programı | 3 ay | ₺281 / ₺117 | İşletme | aynı yer |
| Çıraklık ve ustalık | 1 yıl, işte | ₺94 / ₺31 | Zanaat belgesi | iş yeri |
| Açık lise | 1–2 yıl, sınavla | düşük | Lise | sınav karşı yakada |
| Ön lisans | 2 yıl | ₺281 / ₺140 | Ön lisans | karşı yaka, vapurla |
| Üniversite | 4 yıl | ₺468 / ₺234 | Lisans | karşı yaka, vapurla |
| Açık öğretim | 4 yıl, çalışırken | ₺125 / ₺62 | Lisans | kitap ve sınav |
| Kamu sınavı hazırlığı | 4 ay | ₺312 / ₺140 | Memurluk kapısı | Sahaf Pasajı üst kat |

**Kurallar**
- Ders **derse gidince** ya da evde kitapla ilerler. Tam zamanlı haftada 3, yarı zamanlı 2 adım (TC SIM). Yorgun ve aç öğrenmez.
- Sınav bir gündür: Zihin zarı + çalıştığın adım + uyku. Kopya, Maske zarıdır; yakalanırsan dönem gider.
- Harç ödenmezse kayıt donar. Burs: not ve gelir. Geçmişi "Üniversiteyi bırakan" olan kaldığı yerden dönebilir.
- **Diploma gerçekten iş açar** (D2 koşulları) ama tek yol değildir: usta, okumadan da iyi kazanır.
- Okul **sınıf arkadaşı** getirir: iki yeni yüz, bir çalışma grubu, bir kopya teklifi.

**Askerlik** (erkek karakter, 20–41 yaş)
- 2017'de er 12 ay, üniversite mezunu 6 ay yapar. **26 Haziran 2019'dan sonra** er 6, yedek subay 12 aydır ve bedelli kalıcıdır.
- Akış: yoklama mektubu → tecil (okuyana ya da masrafla, sınırlı) → sevk → görev → dönüş. Kaçan için dosya açılır, iş başvurusunda sorulur,
  çevirmede çıkar.
- Görev, zaman geçirerek yaşanır; ayda bir an gelir (nöbet, çarşı izni, telefon, arkadaş). Çatışma ve gerçek birlik adı yoktur.
- Geride kalan yaşar: kira işler, iş beklemez, sevgili bekler ya da beklemez, dükkân birine emanet edilir. Dönüşte mahalle bir şey hazırlar.
- Oyunda bugün **cinsiyet bilgisi yok** (23 Aralık 2026'da arandı, bulunamadı). D3 onu karakter yaratmaya ekler; eski kayda ilk açılışta bir kez
  sorulur. Kadın karaktere celp gelmez; yaşı geçmiş eski kayıtlarda "yapılmış" sayılır.

**Bakılacak kod:** TC SIM `education.js` (13 yol, puanlar), `askerlik.js`.
**Yeni dosyalar:** `world/schools.ts`, `sim/school.ts`, `sim/service.ts`.
**Kanıt:** diplomalı ve diplomasız kariyer botu iki yılda ölçülür; diploma masrafını iki yılda çıkarır ama ilk yıl geride bırakır.
Askerlik 100 tohumda işi, borcu ve ilişkiyi mantıklı bırakır. Yaş ve cinsiyete göre yanlış mektup gelmez.

---

## D4 Esnaflık ve mülk

**Oyuncu ne yaşar.** Boş dükkânın kepengini açar, içini kendi düzer. Sabah toptancıdan mal alır, fiyatı yazar. Hatice Abla girer, bakar,
"Bakkalda elli kuruş ucuz" der, çıkar. Akşam kasayı sayar.

**Dükkân**
- Haritada **boş dükkân kapıları** olur (en az üç; biri caddede). Mevcut "Cadde üstü dükkân" oraya kavuşur. İçi ev gibi yerleştirilir
  (`house.ts` ve `ui/decor.ts` ızgarası): raf, tezgâh, tabela, buzdolabı.
- Bugünkü beş iş türü (`life.ts: TRADES`) korunur; akşamki rastgele kâr yerine **gerçek satış** gelir.
- **Mahallenin parası aynıdır.** Komşular bugün zaten alışveriş ediyor (`npc.ts: pay`, `w.tills`). Senin müşterin, başka esnafın müşterisiydi:
  yakınlık, fiyat, ilişki, tazelik ve ad paylaşımı belirler. Bakkal bunu fark eder ve sana söyler.
- **Stok:** toptancıdan (galeri tarafına gelen kamyon ya da Elden), veresiye defteri, bozulan mal, tedarik gecikmesi. Fiyat bir sayıdır: taban
  × 0,8–1,5; pahalı satan ün kaybeder.
- **Eleman:** komşu ya da tayfadan; maaş (D2 ücretleri), sadakat, iş notu. Sigortasız çalıştırmak ucuz ve cezalıdır. Kasadan çalabilir.
- **Devlet:** zabıta, muhasebeci, ay sonu vergi, ruhsat. Tayfa haracı ve kollama buraya da uğrar.
- **Bırakılan dükkân batar:** açılmayan her gün müşteri alışkanlığını azaltır.

**Mülk**
- Satılık her ev ve dükkân haritada bir kapıdır. Yedi adlı apartman hazırdır (`world/map.ts: REAR`); kalan üç daire, dükkân ve ofis de
  yerini alır. Arsa Daramcık'ın dışındadır, W3'e kalır.
- **Kiracı** bir insandır: adı, işi, ödeme huyu. Musluk bozar, geciktirir, evlenir, çıkar. Kira artışı yasal tavanı aşamaz (D6).
- **Bakım:** çatı, kombi, boya. Ertelenen arıza büyür ve değeri düşürür. Tamiri usta yapar ya da zanaat bilen oyuncu.
- **Tadilat:** duvar rengi, zemin, bir odayı bölmek. Değeri ve rahatlığı değiştirir, birkaç gün gürültü yapar; komşu duyar.

**Bakılacak kod:** Boardworld `expansion-economy.mjs`, `expansion-districts.mjs` (arz ve fiyat); TC SIM `mortgage.js`, `bank-business.js`.
**Yeni dosyalar:** `sim/shop.ts`, `world/shops.ts`, `sim/tenant.ts`, `ui/shop.ts`.
**Kanıt:** cironun her lirası bir komşunun cebinden çıkar (toplam para sınanır); "esnaf" yolu denge tablosunda; açılmayan dükkân 60 günde
batar; `loops.test.ts` al-sat döngüsü bulamaz.

---

## D5 Aile ve kuşak

**Oyuncu ne yaşar.** Pazar akşamı annesi arar. Oğlu yürür, okula başlar, bir gün camı kırar. Kendi saçı ağarır. Bir sabah hayat biter;
oyun "Elif, 24 yaşında" diye sürer.

**Köken**
- Karakter yaratılırken **memleket ve aile** seçilir ya da zarla gelir: memur, esnaf, çiftçi, dağılmış aile. Anne baba memlekettedir; telefonla
  yaşar, bayramda gelinir ya da gidilir (W3'e kadar "gittin geldin" bir hafta sonudur).
- Ailenin durumu bir şey ister: para, ziyaret, evlilik baskısı, hastalık, tarla davası.
- Eski kayıtta aile yoktur; ilk aramada zarla kurulur ve bunu bir akraba anlatır.

**Çocuk**
- Yaş evreleri: bebek (0–2), küçük (3–5), okul (6–13), ergen (14–17), genç (18+). Her evrede haritada görünür, büyür, kendi günü olur.
- Bakım yükü vardır: uyku, para, kreş, nine. İhmal edilen çocuk içine kapanır; TC SIM'deki gibi okul baskısı ve arkadaş baskısı birikir.
- **Huy** anne babadan yarı yarıya gelir, gerisi yaşadıklarıdır: evde bağırılan ev, sokakta geçen akşam, okunan kitap.
- Çocuğa zarar verme, cinsellik ya da suça itme sahnesi **yoktur**. Ergenin yanlışı (okulu asmak, sigara) konuşmayla ele alınır.

**Eş, ev arkadaşı, komşular**
- Eşin kendi işi, parası, dostu ve bir sırrı olur. Ev arkadaşı kirayı böler, dolabı boşaltır.
- **Komşular da yaşlanır:** evlenir, taşınır, ölür; dükkânı oğluna kalır, dairesine yeni biri gelir. Yılda en çok iki değişiklik; hikâyesi süren
  kişi gitmez. Yeni gelenin adı, işi ve lafı havuzdan üretilir.

**Yaşlanma ve sonraki hayat**
- 40'tan sonra saç, 60'tan sonra hız ve enerji değişir. Uzun hastalık: teşhis, ilaç, kontrol günü. Yaşam sınırı TC SIM'deki gibi 74–98 arasında
  sağlığa göredir; kimse yalnız yaşı yüzünden 70'te ölmez.
- Hayat bitince 18 yaşını doldurmuş çocukla devam edilir. **Miras:** mal ve borç birlikte geçer, reddedilebilir; veraset vergisi ve kardeş payı
  vardır. İtibarın yarısı, husumetin tamamı "sen onun çocuğusun" diye geçer.

**Bakılacak kod:** TC SIM `parenthood.js` (15 olay zinciri), `lifetime.js` (`mortalityContext`, `continueGeneration`), `household.js`; Boardworld
`expansion-family.mjs`. **Yeni dosyalar:** `sim/family.ts`, `sim/child.ts`, `sim/heir.ts`, `sim/comers.ts`.
**Kanıt:** 30 tohumda üç kuşak art arda, hatasız; nüfus 49 ± 4'te kalır; kayıt 1 MB'ı geçmez; miras toplamı hayat sonundaki varlığa eşit.

---

## D6 Yıllar

**Oyuncu ne yaşar.** 1 Ocak sabahı gazetede yeni asgari ücret. Şükran Hanım kirayı konuşmaya gelir. 2021'de çay beş lira olmuştur ve
herkes bunu konuşur.

**Kurallar**
- Tek formül: `fiyat = 2017 tabanı × yıl katsayısı × ilçe katsayısı` (yol haritası 7. bölüm). **Hiçbir fiyat iki yerde yazmaz**; bunu bir test
  tarar. Bugün kodda duran bütün lira sayıları `core/prices.ts`'e taşınır.
- **Net asgari ücret** (Çalışma Bakanlığı; TC SIM `period-economy.js`): 2017 ₺1.404,06 · 2018 ₺1.603,12 · 2019 ₺2.020,90 · 2020 ₺2.324,71 · 2021
  ₺2.825,90 · 2022 ₺4.253,40, temmuzda ₺5.500,35 · 2023 ₺8.506,80, temmuzda ₺11.402,32 · 2024 ₺17.002,12 · 2025 ₺22.104,67.
- **Kira zammı** sözleşme yılında olur. Tavan, on iki aylık ortalama tüketici enflasyonudur; **11 Haziran 2022 – 1 Temmuz 2024** arasında
  konutta %25'tir. Ev sahibi tavanın üstünü isteyebilir: ödemek, pazarlık, dava ya da çıkmak seçenektir. (2019 öncesi tavan ÜFE'ye bağlıydı;
  D6'da kaynağından doğrulanır.)
- **Faturalar:** elektrik, su, internet, doğalgaz; kullanıma göre. Ödenmeyen kesilir ve etkisi görünür (karanlık ev, soğuk su).
- **Kredi kartı:** limit bordroya bağlı, asgari ödeme, faiz. Borç sarmalı `finance.ts`'teki icraya bağlanır.
- **Takvim:** yılbaşı, Ramazan (oruç tutan ve tutmayan komşu), iki bayram (gerçek tarihleriyle), 23 Nisan, 29 Ekim, doğum günleri, düğün, cenaze.
  Her birinin sokakta görüntüsü ve en az bir yapılacak şeyi vardır.
- **Kripto** 2017 sonunda uygulamada belirir; adı kurgudur, oynaklığı gerçektir.
- Salgın ve deprem oyunda yoktur (yol haritası 10. bölüm, soru 2'nin varsayılanı).

**Kanıt:** 2017–2025 her yılın sepeti katsayı tablosuna ±%3 uyar; ücretli karakterin alım gücü hiçbir yılda ölü sınırın altına inmez;
9 yıllık 30 hayat takılmadan akar; eski kayıt kendi yılının fiyatıyla açılır.

---

## D7 Suçun devamı

18+ sınırları HANDOFF 1. bölümdekiyle aynıdır: yöntem öğretilmez, madde dozu ve temin yolu yazılmaz, suç hep bedellidir.

- **Büyük iş** altı adımdır (Racon'dan): keşif, ekip, alet, yaklaşma, temas, kaçış. Her adım haritada bir yerdir ve ertelenebilir. Keşfedilmeyen
  iş kör gidilir. Ortalama getirisi, karşılığındaki ceza gününü ancak iyi hazırlananda karşılar. Sokakta tek hedef yerine üç: kuyumcu, galeri kasası,
  depo. Planlama ekranı bir yemek masasıdır; ayrıntılı "nasıl yapılır" metni yoktur.
- **Kovalamaca:** `wheels.ts` üstüne polis aracı, görüş açısı, ara sokak, bekleme. Araç boyatmak, plaka değiştirmek ve parçacı, izi soğutur, paraya mal olur.
- **Örgüt:** bugünkü racon puanı beş basamaklı bir unvana döner; her basamağın bir töreni, bir ayrıcalığı ve bir borcu vardır. Örgüte girilir,
  yükselinir, **ayrılınabilir**: ayrılmanın bedeli ve temiz hayata dönüşün desteği vardır (Cemo'nun hikâyesi buraya bağlanır).
- **Adam:** yaralanır, içeri düşer, askere gider, izin ister, evlenir. **Rakip:** masaya oturulur, ittifak kurulur, söz bozulur.
- **Para:** kara para doğrudan bankaya girmez. Dükkândan (D4) geçirilir; ciro şişerse maliye bakar. Rehinci ve tefeci vardır; tefeci borcu itibar yer.
- **Cezaevi yaşanır:** koğuş, sayım, ziyaret, iş atölyesi, koğuş ağası, mektup. Günler D1 ile geçer; haftada bir an gelir. Meslek kursu (D3) içeride
  de sürer. Dışarıda dükkân, kira ve ilişki işler.
- **Yanına almak:** bir arkadaş seninle gezer; işte, kavgada ve arabada işe yarar, gördüğünü anlatır.

**Bakılacak kod:** `public/games/racon/`; Boardworld `expansion-underworld.mjs`. **Yeni dosyalar:** `sim/heist.ts`, `sim/chase.ts`, `sim/jail.ts`.
**Kanıt:** suç yolu ilk iki hafta hızlı, yarım yılda dürüst işin altında kalır (bugünkü tablo gibi); cezaevinde 30 gün sıkılmadan oynanır.

---

## D8 Çevre ve ün

- **Sosyal akış** (telefonda; adı kurgu): gönderi olmuş bir olaydan doğar (yeni ceket, düğün, balık). Takipçi komşudan başlar, dışarıdan gelir.
  Ün kapı açar (iş teklifi, indirim) ve kapatır (polis tanır, eski sevgili görür). Canlı yayın bir an'dır; rezil de olunur.
- **Sır ve iyilik borcu:** TC SIM `depth2-systems.js`'teki gibi her sırrın bir sahibi, bir bileni, bir sonucu vardır. Saklanır, takas edilir, ağızdan
  kaçar. İyilik borcu yazılmaz ama istenir.
- **Bağımlılığın iç sesi** (ADDICTED'dan): alışkanlık 15'i geçince akşamları bir ses konuşur, pazarlık eder. Oyuncu cevap verir. Temiz günler sayılır,
  tökezleme sıfırlamaz ama iz bırakır. Destek: bir komşu, bir grup, hastane. Metin utandırmaz, övmez.
- **Ev partisi ve tarz yarışması:** çağrılır, hazırlanır, komşu polis çağırabilir.
- **Hayvan:** sokak kedilerinden biri eve gelir; mama, veteriner, yalnız kalınca mutsuzluk.
- **Mahalle siyaseti:** muhtarlık seçimi 31 Mart 2019'da (yerel seçim günü). Aday olunur ya da aday desteklenir; söz verilir, sözün hesabı sorulur. Gerçek
  parti, gerçek siyasetçi ve gerçek slogan yoktur.

**Kanıt:** her biri `ties.test.ts`'te en az iki sistemi değiştirir; ün yolu tek başına en kârlı yol olmaz.

---

## D9 Beden ve boş zaman

- **Spor salonu** Değirmenaltı'nda: aylık üyelik, program, hoca. Kilo, kas ve uykusuzluk **piksele yansır** (`folk.ts`: üç yapı, göz altı).
  Abartılı diyet, ilaç ve aşırı antrenman ödüllendirilmez.
- **Hobi:** müzik, resim, tamir, bahçe (balkon). Her biri 0–5 basamak; bir şey üretir (hediye, satılık iş, sokakta çalmak) ve biriyle tanıştırır.
- **Birlikte dışarı çıkmak:** yemek, sinema, konser, piknik, vapur turu. Kimi çağırdığın, ne giydiğin ve ne konuştuğun önemlidir; ajandadan yapılır.
- **Oyunlar:** bilardo ve basketbol (küçük, dokunmatik), tavla ve halı saha turnuvası, yaz günü yüzme. Sokak yarışı D7'nin aranmasına bağlıdır.

**Kanıt:** hiçbiri yalnız menü değildir; "boş zaman" düzeni (D1) bunları kendi seçer.

---

## D10 Kusursuzluk

Yeni mekanik eklenmez. Yol haritasının **4. bölümündeki kapı listesi** tek tek kapatılır:
1. 12. bölümde D'ye bağlı "Yok" ve "Kısmen" kalmaz.
2. Yedi yaşam yolu 200 tohum × 180 gün; 30 tohum × 5 yıl.
3. İlk on dakika yeni birine izletilir (`eyes.mjs` ve sahibinin tanıdığı bir kişi).
4. Bütün metin baştan okunur: imla, kişi, ton, uzun ad.
5. Üç tarayıcı, sekiz telefon boyu, en kötü veri, eski kayıtlar.
6. Sahibi kendi telefonunda oynar ve **"Daramcık tamam"** der. Bu cümle olmadan W1 başlamaz. **[Karar]**

---

## W1–W3 Dünyanın iskeleti

**W1 Bölge altyapısı.** Oyuncu hiçbir fark görmez. `world/map.ts` tek harita olmaktan çıkar, `AreaDef` listesinin ilk satırı olur (tasarım yol
haritası 6. bölümde). Sıra:
1. `SPOTS`, `BUILDINGS`, `SERVICES`, `PROPS`, `W`, `H` okuyan bütün dosyaları say; her biri `area(w)` üzerinden okusun.
2. Kaydın içindeki yer kimlikleri `daramcik/…` olur; `bringForward` eskisini çevirir.
3. Zar akışı bölgeye bağlanır (`areas[id].rng`); Daramcık bugünkü akışı sürdürür.
4. Çizim ve yol bulma önbellekleri bölge değişince boşalır (`path.ts: known`, `renderer.ts` kaynakları).

Kanıt: 20 tohumun 30 günü kuruşu kuruşuna aynı; 12 sabit noktadan görüntü aynı; hız bugünkünden kötü değil.

**W2 İlk yolculuk.** Kadıköy'ün ikinci oynanan mahallesi: **Saatçayırı** (kurgu ad): öğrenci evleri, tribün günü, plakçılar, gece açık büfeler;
kirası Daramcık'tan yüksek, sahili yok. Gidiş: tramvay (bugünkü hat uzar), yürüyüş (haritanın kenarındaki kapı), araç, dolmuş, taksi.
Uyuyan mahalle günde bir kez özetle ilerler; dönünce aradaki günler kurallarla kapanır ve biri olanı anlatır.

**W3 Taşınma ve mülk.** Emlakçıda ilçe karşılaştırması: kira, yol, iş, komşu. Taşınma günü yaşanır (kamyon, veda, yeni kapı). Ne gelir, ne kalır, ne
kopar: yol haritası 7. bölüm. Uzaktaki mülk telefondan yönetilir; müdür ve kiracı insan gibi davranır. Aranma, ün ve itibar **ilçeye göre** ayrı tutulur,
dosya her yerde aynıdır. Arsa burada yerini bulur: Şile.

---

## W4–W8 Büyük dünya

**Kural:** her yeni yer başka bir **hayat** sunar, başka renkte aynı sokağı değil. Mahalle adları kurgudur; açılmadan önce gerçek bir mahalle adı olmadığı
denetlenir, gerekirse değişir.

| Paket | İlçe · mahalle (kurgu) | Geçim | İmzası | Düzeni |
|---|---|---|---|---|
| W2 | Kadıköy · **Saatçayırı** | Kafe, müzik, öğrenciye ev | Maç günü kalabalığı, plakçı pasajı | Tayfa zayıf, gürültü şikâyeti çok |
| W4 | Üsküdar · **Feneryokuşu** | Hastane, vakıf, iskele esnafı | Yokuşta kedili merdiven, sabah çorbacısı | Dedikodu hızlı, suç az |
| W4 | Beşiktaş · **Çarkıfelek** | Ofis, ajans, gece hayatı | Çarşı heykeli, çatı katları | Güvenlik ve kamera çok |
| W4 | Fatih · **Kumaşhan** | Toptan, hamallık, atölye | Han avluları; D4'ün malı buradan alınır | Eski aileler, sert pazarlık |
| W4 | Ümraniye · **Demirdere** | Sanayi, servis, gece vardiyası | Kaynak ışıkları, sanayi lokantası | Ucuz kira, uzun yol, işçi dayanışması |
| W5 | Şişli, Beyoğlu, Bakırköy, Ataşehir, Maltepe, Kartal, Pendik, Sarıyer, Eyüpsultan, Beylikdüzü | İkişer ikişer | W4'te öğrenilene göre | |
| W6 | Ankara · Çankaya · **Dosyacılar** | Memurluk, dershane, avukatlık | Akşam beşte boşalan cadde, kuru ayaz | Sıra, evrak, tanıdık; memur kariyeri asıl burada |
| W6 | Ankara · Yenimahalle, Mamak ve kalanlar | Üretim, yerel esnaf | | |
| W7 | İzmir · Konak · **İmbatlı** | Kafe, çarşı, liman | Öğleden sonra rüzgârı, kordonda akşam | Rahat tempo, turist parası, yazlıkçı |
| W7 | İzmir · Bornova, Karşıyaka ve kalanlar | Üniversite, sahil | | |
| W8 | Bursa, Antalya, Adana, Trabzon, Gaziantep, Eskişehir | Otomotiv, turizm, tarım, liman ve yayla, mutfak ve ticaret, öğrenci şehri | Her biri önce tek mahalle | |

- **Yol:** ilçe içi 25–35 dakika (Boardworld `expansion-geography.mjs: networks`), şehirler arası otobüs 6 saat. Yol da yaşanır: yan koltuk, mola yeri,
  kaçan vapur. Bilet ve yakıt 2017 tabanından.
- **Yerel ekonomi:** ilçe katsayıları yol haritası 7. bölümde. Her ilçenin iki iş kolu bol, biri kıttır (TC SIM `locations.js: sectors`).
- **Memleket:** D5'te seçilen aile, şehir açıldıkça gerçekten oradadır.
- Her mahalle, yol haritasının 6. bölümündeki "en az neyi taşır" listesini doldurur ve kendi PR'ı ile çıkar.

---

## Türkiye'nin gerçekleri: kaynaklar

Oyundaki sayı buradan gelir. Yeni sayı kaynağıyla eklenir, akıldan yazılmaz. Kaynaklara 23 Aralık 2026'da bakıldı.

| Konu | Bilgi | Kaynak |
|---|---|---|
| Deneme süresi | En çok 2 ay | [4857 s. İş Kanunu](https://www.mevzuat.gov.tr/mevzuatmetin/1.5.4857.htm) m. 15 |
| İhbar süresi | 6 aydan az 2 hafta; 6 ay–1,5 yıl 4; 1,5–3 yıl 6; 3 yıldan çok 8 hafta | [Çalışma Bakanlığı, sık sorulanlar](https://csgb.gov.tr/tr/sikca-sorulan-sorular/calisma-genel-mudurlugu/%C4%B1s-kanunu/) |
| Kıdem tazminatı | En az 1 yıl; yıl başına 30 günlük brüt ücret, tavanlı | aynı yer; 1475 s. K. m. 14 |
| Çalışma süresi | Haftada en çok 45 saat; fazla mesai %50 zamlı | aynı yer |
| Yıllık izin | 1–5 yıl 14, 5–15 yıl 20, 15 yıl ve üstü 26 gün | aynı yer |
| İşsizlik ödeneği | Son 120 gün, son 3 yılda 600 gün; 180, 240 ya da 300 gün; 30 gün içinde başvuru | [Alomaliye, 2017 koşulları](https://www.alomaliye.com/2017/04/15/issizlik-sigortasindan-yararlanma-sartlari/) |
| Emeklilik (4/a) | 1 Mayıs 2008 sonrası ilk giriş: 7.200 gün, K 58 / E 60 | [Ankara Ü. açık ders](https://acikders.ankara.edu.tr/mod/resource/view.php?id=119137) |
| Askerlik | 2019'a dek er 12, üniversite mezunu 6 ay; sonra er 6, yedek subay 12 ay | [7179 s. Kanun](https://resmigazete.gov.tr/eskiler/2019/06/20190626-1.htm); [Bianet](https://bianet.org/haber/yeni-zorunlu-askerlik-sistemi-yasalasti-209758) |
| Kira zammı | Tavan 12 aylık ortalama TÜFE; 11.06.2022–01.07.2024 arasında konutta %25 | [Hukuki Haber](https://www.hukukihaber.net/2026da-kira-artis-siniri-kalkti-mi-ev-sahibi-ve-kiracinin-guncel-haklari) |
| Net asgari ücret | D6'daki dizi | [Çalışma Bakanlığı tablosu](https://www.csgb.gov.tr/Media/t2qlvwrg/asgari-%C3%BCcret-net-br%C3%BCt-i%C5%9Fverene-maliyet.pdf), TC SIM `period-economy.js` |
| Tüketici fiyatları | Yıl katsayısı | [Dünya Bankası FP.CPI.TOTL](https://data.worldbank.org/indicator/FP.CPI.TOTL?locations=TR) |
