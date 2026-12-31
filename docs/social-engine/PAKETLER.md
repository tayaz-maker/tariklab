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
| **E1** | Ömür (ölmek için yaşlanmak gerekmez), akıllı saat, Daramcık'ın yer adları | [E1](#e1-ömür-saat-adlar) |
| D8 | Sosyal medya, ün, sır, bağımlılığın sesi, seçim | [D8](#d8-çevre-ve-ün) |
| D9 | Spor salonu, hobi, birlikte dışarı çıkma, turnuva | [D9](#d9-beden-ve-boş-zaman) |
| D10 | "Daramcık tamam" kapısı | [D10](#d10-kusursuzluk) |
| W1–W3 | Dünyanın iskeleti (**W1 bitti**), **Kadıköy (W2 bitti)**, taşınma, uzaktan mülk, şube, karakol (**W3 bitti**), A1–A5 diğer yerler (Astra) | [W1–W3](#w1w3-dünyanın-iskeleti) |
| V1 | Araçlar, iki yönlü komşu yolculuğu ve yerel ulaşım (**bitti**) | [V1](#v1-araçlar) |
| V2 | Yolculuk: gerçek metro ve tramvay hatları, her aracın kendi geçiş sahnesi (**bitti**) | [V2](#v2-yolculuk) |
| M1 | Yerin mekânları: her semte yakışan gündüz, akşam, gece; ne olduğu kadar ne olmadığı | [M1](#m1-yerin-mekânları) |
| W4–W8 | İstanbul'un ilçeleri, Ankara, İzmir, diğer şehirler | [W4–W8](#w4w8-büyük-dünya) |

## 0. Her pakette aynı olan

**30 Aralık 2026 · Görsel cila.** Adımlar yürünmüş mesafeye uyar. Komşuların yüzleri, Varşova odaları ve dört şehrin kıyıları birbirinden ayrılır. Randevu varken de telefonun son sırasına dokunulur. Hareketi azaltınca fotoğraf flaşı ve ekran sarsıntısı durur.

**29 Aralık 2026 · Oynanış denetimi.** Hedef kartı uzak bir iş için haritadaki ilk seferi açar. Okul, dersin yerini ve ilk çıkış noktasını ayırır. Kira mesajı eksik tutarı söyler. Günler geçerken verilen kararların bedeli özete girer. Cep, banka ve toplam ayrı görünür. Çankaya’da banktan kalkış ve yatay telefonda yön çubuğunun üstündeki düğmeler düzeltildi.

**29 Aralık 2026 · Harita denetimi.** 47 semtte bina adlarına dokununca kapıya, durak adlarına dokununca ilgili durağa yürünür. Birbirine yakın adlar ve simgeler ayrıldı. Küçük harita seçilen hedefi izler. Varşova paspasları WEJŚCIE ve DOM yazar.

**Bir mekanik ne zaman "Var" sayılır?** Altısı birden doğruysa:
1. Haritada bir **yeri** var; yalnız menüden yapılmıyor.
2. **Zaman** alıyor ve **bir bedeli** var (para, enerji, ad ya da ilişki).
3. En az iki başka sistemi değiştiriyor (`tests/ties.test.ts` bunu oynayarak sınar).
4. Komşular bunu **görüyor**: söylüyor, hatırlıyor ya da ona göre davranıyor (`memory.ts`, `gossip.ts`).
5. "Aya geç" ile de elle oynandığı kurallarla işliyor (D1); önemli anında zamanı durduruyor (`sim/time/pass.ts: judge`).
6. Telefonda ve masaüstünde deneniyor; denge botu (`tests/lives.ts`) onu kullanabiliyor.

**Harman kuralı [Karar] (24 Aralık 2026).** Hiçbir ek yalnız menü olmaz: yeri, süresi, bedeli, sonucu olur ve en az iki başka sistemi değiştirir (`tests/ties.test.ts`). Aynı işi yapan iki sistem olmaz;
varsa birleştirilir. Bir paketin satırları "Var" olmadan paket bitmez. **Pakete başlarken yedi oyun bir kez daha taranır:** depodaki dört oyun koddan, GTA 6, Sims ve Sanalika güncel listelerden; yeni bulunan 12. bölüme
satır olarak eklenir. Yalnız fikir alınır; ad, metin, resim, ses ve harita alınmaz.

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
- Karakter, oyuncunun kullandığı kapılardan geçer (`sim/time/routine.ts: DOORS`): yürür, konuşur, öder. Ayrı bir "hızlı hesap" yoktur.
- Zaman geçirme `sim/time/pass.ts`'tedir: aynı `step`, üstünde dakikada bir bakan bir göz. Durma nedeni tek cümledir ve bir yere götürür.
- Ajanda `sim/time/agenda.ts`'tedir: söz verme, saat önerme, erteleme, iptal, gelmeme. Tutulan söz ilişkiyi ısıtır, tutulmayan duyulur.
- Hikâye `sim/time/diary.ts`'tedir: olmuş şeylerden seçilir, uydurulmaz.
- Oyuncu tuşa ya da ekrana dokunduğu an direksiyon ona geçer.

**Kanıt:** yol haritasındaki D1 satırı ve şunlar: geçilen hafta kapı kapı kaydedilip düzen kapalıyken elle yeniden yapıldığında aynı
dünya çıkar; bağımsız bir göz 200 tohumda atlanan önemli olay bulamaz; 4 kat yavaş işlemcide hafta 5 saniyenin altındadır.

**Sonraki paketlere bıraktığı kancalar:** `Routine.work` D2'de "işim" seçeneğini, `sport` D9'da salonu, `free` D8'de sosyal medyayı
alır. Yeni bir önemli olay ekleyen paket onu `pass.ts: judge`'a da yazar.

---

## D2 Kariyer

**Durum: yapıldı, canlıda (23 Aralık 2026, PR #512).** Aşağıdakiler böyle çalışır; kodun notları HANDOFF.md "D2" bölümündedir. Yaparken plandan
ayrılan yerler:
- Bir "an" her gün değil, ortalama **dört beş günde bir** gelir. Her gün gelince ay geçirmek yirmi altı kez duruyor, bölüm bir soru yağmuruna dönüyordu.
- "An"ların metni kuralda değil veridedir: `world/work/moments.ts` (yer başına en az 6, ayrıca her yerde olabilen 4).
- İş notu her gün yüzde 0,8 kadar 50'ye doğru kayar. Dünkü iyilik unutulmaz ama ömür boyu da yetmez.
- Bir günlük iş, önce bir üst koltuğun istediği niteliği öğretir. Yoksa kapıda "Sokak 5" beklenen koltuk ömür boyu boş kalıyordu.
- Sigortasız çalışan "sigortamı yaptır" diyebilir ya da Kuruma şikâyet edebilir: günleri işlenir, ihbar ve kıdemi ödenir, ama patron unutmaz ve
  küçük esnaf selamını kısaltır.
- Gündelik iş doyar: günün ilk dört işi tam, beşincisi 0,8, altıncısı 0,65, sonrakiler yarım öder; kışın hepsi 0,88. Bir esnaf haftada en çok iki
  emanet verir. Kadrolu bir gün üç işe sayılır.
- Eczanenin sağlık kursu, muhasebecilik ve müdürlük için muhasebe belgesi ve diploma, memurluk için kamu sınavı D3 ile açıldı.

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

**Yeni dosyalar:** `world/work/jobs.ts` ve `world/work/moments.ts` (veri), `sim/work/career.ts` (kural), `ui/work/work.ts` (ekran), `scripts/social-engine/career.mjs` (tarayıcı).

**Sonraki paketlere bıraktığı kancalar:** `Post.rungs[].school` D3'ün diplomalarını, `career.ts: wageNow` D6'nın yıl katsayısını bekler; `severance`,
`hire` ve `close` D4'te oyuncunun kendi elemanı için de okunur.

**Kanıt**
- `lives.ts`'e "kariyer" yolu; beş yolla birlikte 200 tohum × 180 gün; bir de 24 tohum × 2 yıl.
- İşi üç gün aksatan kovulur; hiç aksatmayan 200 tohumun en az %70'inde bir yılda bir basamak çıkar.
- Her işe yürüyerek ya da vapurla gidilir; tarayıcı botu her işte bir mesai geçirir.
- Eski kayıt işsiz ve sıfır günle açılır.

---

## D3 Eğitim ve askerlik

**Durum: yapıldı, canlıda (24 Aralık 2026, PR #515).** Aşağıdakiler böyle çalışır; kodun notları HANDOFF.md "D3" bölümündedir. Yaparken plandan
ayrılan yerler:
- **On yol var** (tablodaki dokuzuna ek olarak üniversitenin gecesi). Kurslar ve memurluk hazırlığı Sahaf Pasajı'nın üst katında, akşam; lise, ön lisans ve
  üniversite karşı yakadadır, iskeleden vapurla gidilir. Köşe Han'da yer açılmadı: pasajın üst katı boştu ve herkes orayı biliyor.
- **Sınav çalışana göredir:** akşam okulunun sınavı ders saatinde, derssiz okulunki pazar 10:00'da. Hafta içi sabah olunca işi olan hiç giremiyordu.
- **Belge işe yukarıdan başlatır:** muhasebe belgesi olan büroya elemandan girer; ustalık belgesi zanaatta, diploma her yerde beklenen haftaları kısaltır.
- **Görüşme saati** işi ya da dersi olana göre verilir (akşam, sabah erken ya da boş gün). Yoksa işi olan başka işe hiç geçemiyordu.
- Notu yüksek ve cebi boş olana **burs** çıkar; ders arkadaşından gelen "birlikte çalışalım" daveti hem dersi hem dostluğu ilerletir.
- **Bedelli** gerçekte olduğu günlerde vardır: 3 Ağustos–3 Kasım 2018 (1994'ten önce doğan, ₺15.000, 21 gün) ve 26 Haziran 2019'dan sonra herkese (₺31.343'ten
  başlar, altı ayda bir değişir, bir ay). Bedellide iş ücretsiz izne döner, kimse çıkarılamaz. On iki ay yaparken kanuna yakalanan, altı ayını doldurunca döner.
- Yedek subaylık ayrı oynanmaz: üniversite bitiren altı ay yapar. Dükkânı birine emanet etmek D4'ü bekler.
- Askerdeyken düzen işlemez, telefon yoktur; mektup ve ankesör an'ların içindedir. Ayda bir an, on dört ayrı an; bedellide üç.
- Denge ölçümündeki botlar **kadındır**, kimse yarım yılda askere çağrılıp ölçüyü bozmasın diye. Askerlik ayrıca 100 hayatta ölçüldü.
- Emeklilik yaşı kadında 58, erkekte 60 oldu.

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
**Yeni dosyalar:** `world/work/schools.ts`, `sim/work/school.ts`, `sim/work/service.ts`.
**Kanıt:** diplomalı ve diplomasız kariyer botu iki yılda ölçülür; diploma masrafını iki yılda çıkarır ama ilk yıl geride bırakır.
Askerlik 100 tohumda işi, borcu ve ilişkiyi mantıklı bırakır. Yaş ve cinsiyete göre yanlış mektup gelmez.
**Sonuç:** Muhasebe kursuna giden, gitmeyenin 60. günde 0,83'ünde kalır, ilk yılın sonunda başa baştır (1,01), iki yılda 1,11 katına çıkar (24'er hayat, 730 gün). Yüz kişinin on iki ayı dakika dakika yaşandı: hepsi sağ salim ve aç kalmadan döndü. Sevgililerin 53'ü bekledi, 47'si ayrıldı; 51 kişi eski işine geri çağrıldı; on dört kışla an'ının hepsi görüldü. Kirasını düşünüp giden borçsuz döndü, düşünmeden giden borçlu.

**Sonraki paketlere bıraktığı kancalar:** `world/work/schools.ts: SCHOOLS` ve `LEVELS` D5'te çocuğun okuluna, `sim/work/service.ts: depart / serviceOver` D7'de cezaevinin
yaşanan günlerine ve D8a'da yatışa örnektir (harita dışında geçen, ayda bir soran zaman); `player.held` değerlerinden biri eklenince `pass.ts`, `phone.ts`, `ui/app.ts:
AWAY` birlikte güncellenir.

---

## D4 Esnaflık ve mülk

**İkiye bölündü** ki her biri ayrı PR ve ayrı yayın olsun: **D4a Dükkân** ve **D4b Mülk**.

**D4a Dükkân: yapıldı, canlıda (24 Aralık 2026, PR #517).** Aşağıdaki "Dükkân" ve "Dükkân türleri" böyle çalışır; kodun notları HANDOFF.md "D4a"
bölümündedir. Yaparken plandan ayrılan yerler:
- **Üç boş dükkân:** Selvi Apartmanı'nın altı (₺700/ay), Çınar Apartmanı'nın altı (₺850) ve meydandaki eski köşk (₺1.150). Üçü satılıktır da. Aynı anda bir dükkân açılır.
- **Sekiz iş:** büfe, bakkal, kahve, ev yemekleri, kırtasiye, tamir atölyesi, internet kafe, ders stüdyosu. Seyyar tezgâh ve ithalat ofisi eskisi gibi kâğıt üstünde kaldı:
  birinin dükkânı yok, öteki D4b'de handaki yerine kavuşur.
- **Toptancı** salı ve cuma 07:30'da kamyonla gelir; peşin ya da deftere yazılır (defterin vadesi ve sınırı var). Ekmek, çorba, kek gibi günlük mal her sabah yapılır, satılmayan çöpe gider.
- **Eleman** komşudan alınır (altı kişi). Tayfadan alma kaldı: tayfadaki adamın zaten işi var. Eleman 12 saat tezgâhtadır, arada yer; sigortasızı ucuz ve cezalıdır.
- **Sahibin gözü:** dükkân sahibine bakar. Günde üç saat duranın dükkânı tam çalışır, kırk beş dakika uğrayanınki idare eder, hiç uğramayanınki iki haftada gevşer.
  Yoksa eleman tutan hiç emek vermeden kazanıyordu.
- **Denetim ve haraç** tezgâhtaki an'ların içindedir (zabıta, vergi, SGK, köşeyi tutan rakip ya da kendi tayfan). Yirmi dört an var.
- Eski kayıtta kâğıt üstündeki büfe, bakkal ve kafe, içi hazır bir dükkâna **taşındı**; "cadde üstü dükkân" tapusu Çınar'ın altının tapusudur.

**D4b Mülk: yapıldı, canlıda (24 Aralık 2026, PR #518).** Aşağıdaki "Mülk", "Evden serbest iş" ve "Eve hizmet" böyle çalışır; kodun notları HANDOFF.md
"D4b" bölümündedir. Yaparken plandan ayrılan yerler:
- **Kapıdaki kâğıt:** satılık her yerin kapısında bir kâğıt durur (Martı, Fener, Poyraz, Lale apartmanları ve Yokuş Han). Yanında **Oku** dersin: kapının arkasındaki her
  dairenin hâli, fiyatı ve aşağı yukarı kirası yazar. Yedi adlı apartman, girişleri oldukları kapıdadır. Şile'deki arsa kâğıtta değil, Nevzat'tadır.
- **Kiracı** yirmi kişiden biridir: yaşı, işi, lafı, ödeme huyu, eve bakışı. İlanı asarsın, bakanlar gelir, anahtarı sen seçtiğine verirsin. Nevzat'ın her biri için bir sözü var;
  sözler doğrudur ama dosdoğru değildir. Kiracı on altı ayrı şey için arar.
- **Evini geri almak** üç yoldur: taşınma parası (iki kira, bir hafta), bir yıl dolunca kendi ihtiyacın (otuz gün), iki ihtardan sonra dava (üç dört ay).
- **Kira tavanı** şimdilik yılda yüzde ondur; D6'da yıllara bağlanır.
- **Bozulanlar** sekiz çeşittir, bekledikçe pahalanır. Usta (Nalbur Hasan) ertesi gün gelir, kendin yaparsan malzeme parası; kiralık evde ev sahibine de söylersin.
- **Tadilat** beş çeşittir: boya (sekiz renk, istersen kendin), zemin (altı çeşit), mutfak, banyo, cam. Renk odada görünür. **Oda bölmek** ara duvarla olur: üç parça yan yana gelir,
  içinden geçecek yer kalır; rahatlığa sayılır.
- **Evden iş** beş zanaattır ve bir eşya ister (masa, bilgisayar, dikiş makinesi, tamir tezgâhı). Müşteri numarası sende olan komşudur. Hobiler (D9) ücreti sonra etkileyecek.
- **Eve hizmet:** yemeği Kurye Barış getirir, temizliğe Şükran Hanım gelir. Gelen eve bakar ve merdivende anlatır; ortada suç eşyası varsa onu da.
- **İthalat ofisi** Yokuş Han'ın üçüncü katındadır; ofisin tapusu sendeyse aylık giderinden kirası düşer.

**Oyuncu ne yaşar.** Boş dükkânın kepengini açar, içini kendi düzer. Sabah toptancıdan mal alır, fiyatı yazar. Hatice Abla girer, bakar,
"Bakkalda elli kuruş ucuz" der, çıkar. Akşam kasayı sayar.

**Dükkân**
- Haritada **boş dükkân kapıları** olur (en az üç; biri caddede). Mevcut "Cadde üstü dükkân" oraya kavuşur. İçi ev gibi yerleştirilir
  (`house.ts` ve `ui/family/decor.ts` ızgarası): raf, tezgâh, tabela, buzdolabı.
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

**Taramada eklenenler (24 Aralık 2026)**
- **Dükkân türleri** ayrı ayrı oynanır: bakkal, kahve ve lokanta (pişirme ve masa), kırtasiye, tamir atölyesi (gelen eşya, söz verilen gün), internet ve
  oyun kafe, ders stüdyosu. Her türün bir ustalığı, bir derdi, bir müşterisi vardır (TC SIM `quarters.js`, `bank-business.js`; Boardworld `deep-content.mjs`).
- **Evden serbest iş:** özel ders, tasarım, yazılım, dikiş, tamir siparişi. Müşteri telefondan gelir; söz verilen gün ajandaya yazılır; iş kötüyse geri
  döner. D3'ün belgeleri ve D9'un hobileri fiyatı belirler.
- **Eve hizmet:** yemek söylemek, usta ve temizlikçi çağırmak. Gelen bir komşudur; eve bakar, gördüğünü anlatır.

**Bakılacak kod:** Boardworld `expansion-economy.mjs`, `expansion-districts.mjs` (arz ve fiyat); TC SIM `mortgage.js`, `bank-business.js`.
**Yeni dosyalar:** `sim/work/shop.ts`, `world/work/shops.ts`, `sim/tenant.ts`, `ui/work/shop.ts`.
**Kanıt:** cironun her lirası bir komşunun cebinden çıkar (toplam para sınanır); "esnaf" yolu denge tablosunda; açılmayan dükkân 60 günde
batar; `loops.test.ts` al-sat döngüsü bulamaz.
**D4b'nin sonucu:** alınıp baştan aşağı yenilenip hemen satılan hiçbir yer kazandırmaz (`tests/estate.test.ts`); bakılan yer yılda değerinin yüzde 4,6 kadarını kira
olarak bırakır, bakılmayan aynı kirayı alır ama yılda değerinin yüzde altı kadarını kaybeder ve kiracısı kaçar (BALANCE.md).
**D4a'nın sonucu:** dördü de sınanıyor (`tests/shop.test.ts`, `tests/loops.test.ts`). Esnaf 180. günde dürüst işin 1,61, iki yılda 1,51 katını kazanır; yedi dükkânın yedisi iki yılda dürüst işin en az 0,8 katındadır; hiç uğranmayan dükkân en iyi ihtimalle başa baş kalır (BALANCE.md).

---

## D5 Aile ve kuşak

**Dörde bölündü** [Öneri] ki her biri ayrı PR ve ayrı yayın olsun: **D5a Aile** (memleket, eş, ev arkadaşı, düğün), **D5b Çocuk** (büyüme, okul, huy, bakıcı, velayet), **D5c Yıllar**
(yaşlanma, uzun hastalık, diş, kontrol, terapi, "Seneye geç"), **D5d Kuşak** (ömrün sonu, miras, çocukla devam, anahtarı devretmek, komşuların ve anne babanın yılları).

**D5a Aile: yapıldı, canlıda (24 Aralık 2026, PR #521).** Aşağıdaki "Köken", eşle ev arkadaşı, "Evliliğe giden yol" ve "Aile parası" böyle çalışır; kodun notları HANDOFF.md "D5a"
bölümündedir. Yaparken verilen kararlar, hepsi **[Öneri]**:
- **Köken:** beş ev (memur, esnaf, çiftçi, işçi, dağılmış) ve on dört memleket. Karakter kurulurken seçilir ya da hayatın tohumundan gelir. Anne, baba ve senden küçük bir kardeş vardır.
  Eski kayıtta ertesi sabah dokuzda teyze arar ve kim olduğunu anlatır.
- **Telefon** pazar akşamı bir iki haftada bir, bir de iki bayramın arifesinde çalar. Kırk bir ayrı şey için ararlar; açılmayan telefon bir mesaj ve biraz kırgınlık bırakır.
- **Gitmek** iki ya da dört gündür, yolu ayrıca sürer (Edirne üç saat, Van yirmi iki, Duisburg uçakla). Paran yoksa bileti evden alırlar ve borcuna yazarlar. Çay sözü olanlara haber gider;
  duruşma, sınav, iş görüşmesi ya da kendi düğünün varken gidilmez.
- **Gelmeleri** dört ile yedi gündür: evde görünürler, mutfakta ve sofrada yanlarına gidip konuşulur, yerde yatak serilir. Düzen, kimseyi sana sormadan çağırmaz ve seni yola çıkarmaz.
- **Ev arkadaşı:** iki haftada bir üç kişi oda arar; her biri için mahalle grubunun bir sözü vardır. Kiranın yarısını ve ₺35 fatura payını verir, bazen veremez.
- **Eşin** maaşı kendi işindendir (öğrencinin bursu), kesesi ayrı ya da ortaktır. Altı sırdan biri üç ipucundan sonra söylenir.
- **Düğün** telefonda planlanır: dört salon, üç sofra, müzik, kıyafet, fotoğraf, davetli. Tanışma ve isteme şarttır, nişan ve kına isteğe bağlıdır; gün Evlendirme Dairesi'nde alınır. Hazır
  paketler orada durur: beklemek istemeyen, kimseye söylemeden de evlenir ve memleket bunu komşudan duyar. Kadın oyuncuyu istemeye gelirler, kahveyi o yapar.
- **Evin parası:** aynı anda tek borç, faizsiz, 120 gün. Çoraptan çıkan çeyrek altın kuyumcuda bozdurulur; anne bunu bir gün sorar.
- Anne ve baba D5d'ye kadar ölmez; hastalanır, iyileşir.

**D5b Çocuk: yapıldı, canlıda (24 Aralık 2026, PR #523).** Aşağıdaki "Çocuk" ve "Bakıcı ve velayet" böyle çalışır; kodun notları HANDOFF.md "D5b" bölümündedir. Yaparken
verilen kararlar, hepsi **[Öneri]**:
- **Zaman gerçektir:** iki çizgi dördüncü haftada görülür, bekleyiş 252 gün sürer; bir yaş 365 gündür. Büyüme "zaman geçir" ile yaşanır; çocuğun başına gelenler seçilen başlıkla durdurur (Aile).
- **Kim:** yüzü, saçı, yetenekleri yarı yarıya iki ebeveynden gelir, gerisi hayatın tohumundandır. Üç huyu vardır: içe ya da dışa dönük, uysal ya da inatçı, meraklı ya da sakin. Adını hastanede üç
  isimden sen seçersin.
- **Altı boy:** beşikteki bebekten senin boyuna gelen gence kadar, evde ve sokakta yaşına göre çizilir. Evde oynar, uyur, okula gider, güzel havada parktaki salıncağın oraya iner.
- **98 ayrı şey** başına gelir; yaşına, mevsime, evin huzuruna, kimin baktığına göre. Aynısı kolay kolay dönmez. Ergenin yanlışı (okulu asmak, sigara, gizli telefon) yalnız
  konuşularak ele alınır; ceza ya da korku sahnesi yoktur.
- **Ne büyütür:** yanında olduğun günler. Beş akşamdan biri bile sayılır; hiç görülmeyen çocuk içine kapanır, notu düşer, sana az anlatır. Bir sayı değil bir söz gösterilir ("sana anlatır").
- **Elinden tutmak:** 1–12 yaş arası, gündüz ve kuru havada. Yanındayken arabaya binilmez, karanlık iş yapılmaz, kavga çıkarsa çocuk eve bırakılır.
- **Gündüz kim bakar:** eş (maaşı durur), sen, nine, bakıcı ₺1.450, kreş ₺780, etüt ₺320, anahtar boynunda. Doğum izni kadına 8 hafta, erkeğe 5 gün; ilk dört ay bakıcı sorulmaz.
- **Okul:** devlet ₺60, özel ₺1.650; servis köşeden 07.50'de kalkar. Yedi kurs. Ocakta ve haziranda karne, kasımda ve nisanda veli toplantısı.
- **Velayet:** sende, bir hafta sende bir hafta onda ya da onda. Hâkim yakınlığa, kusura ve sicile bakar; çocuk el değiştirme günü cuma altıdır, ajandada yazar. Nafaka ayda ₺400 ya da ₺150.
- **On sekizinde** üniversiteye ya da işe gider, başka eve çıkar; arar, gelir. Hayatın onunla sürmesi D5d'nin işidir.
- **Dokunulmaz:** çocuk `w.npcs`'te değildir; suç, kavga, hastalık zinciri ve aşk ona uzanamaz.

**D5c Yıllar: yapıldı, canlıda (24 Aralık 2026, PR #524).** Aşağıdaki "Bakım" ve yaşlanma böyle çalışır; kodun notları HANDOFF.md "D5c" bölümündedir. Yaparken verilen
kararlar, hepsi **[Öneri]**:
- **Yaş görünür:** saç 41 ile 54 arasında, herkeste ayrı bir yılda ağarmaya başlar; otuz yıl sonra bembeyazdır. Berberde boya iki ay dayanır. 45'ten sonra sağlığın, 50'den sonra gücün
  tavanı iner; 55'ten sonra gece az dinlendirir; 60'tan sonra bacaklar yavaşlar. Hiçbiri bir günde olmaz.
- **Altı uzun hastalık:** bel (36), tansiyon (42), şeker (45), nefes darlığı (48), kalp (52), diz (58 yaşından sonra); aynı anda en çok dördü. Sigara, içki, ağır iş, uzun süren mutsuzluk çağırır.
- **Önce adı yoktur.** Beden akşamları bir şey söyler: gece dördüncü kez suya kalkmak gibi. Doktora giden adını öğrenir, geçiştirenin hastalığı hızlı ilerler. Adı konunca ayda ₺18–46 ilaç, üç
  ayda bir kontrol ister. Bakılan hastalık olduğu yerde durur; bakılmayan bir gece ambulansla biter: üç gün hastane.
- **Köşe Han** Çarşı Sokağı'ndadır: girişte Dr. Sibel (muayene bedava), ikinci katta dişçi (dolgu ₺120, temizlik ₺80), üçüncü katta Nilgün Hanım. Kontrol günü ajandaya yazılır; düzenini yaşayan
  karakter kendi gider.
- **Terapi** sekiz perşembedir, her biri ₺150. Konuşma oyuncunundur; sonunda moralin bir daha inemeyeceği bir taban kalır. Kapılar açılır, çare satılmaz.
- **İlaç adı, doz, tedavi tarifi yoktur;** unutan eczacıya sorar.
- **"Seneye geç":** ilk otuz gün gerçekten yaşanır, kalan 335 gün o aya bakılarak anlatılır. Kira, maaş, taksit, kiracı, sınav, doğum, karne, ilaç yine kendi gününde olur. Yılda birkaç şey
  sorulur: yalnız oyuncunun karar verebileceği olanlar. Peşinde dosya, tayfa, icra, askerlik ya da düğün defteri varken yıl geçirilemez; neden geçirilemediği düğmenin üstünde yazar.
- **Ölüm bu pakette yoktur;** ömrün sonu D5d'nin işidir.

**D5d Kuşak: yapıldı, canlıda (24 Aralık 2026, PR #525). D5 bitti.** Aşağıdaki "Yaşlanma ve sonraki hayat"ın ikinci maddesi ve "Komşular da yaşlanır" böyle çalışır; kodun notları HANDOFF.md
"D5d" bölümündedir. Yaparken verilen kararlar, hepsi **[Öneri]**:
- **Ömür:** yalnız yaşından kimse 74'ten önce ölmez, kimse 99'u görmez. Sınırı bedenin hâli belirler: sağlık, moral, sigara, içki, bakılmayan hastalık. İyi bakılan bedenin ortancası doksanın
  üstü, bakılmayanınki yetmiş yedidir.
- **Son mevsim** haber verir: elli ile yüz gün. Doktorun kâğıdı, çocuklar (yoksa rehberdeki isimler), yıllardır selam vermediğin biri, oturulacak bir yer. Acı, korku, hastane sahnesi yoktur; son
  cümle nerede oturduğuna göre yazılır.
- **Sonraki hayat:** her çocukla sürdürülür. Aynı sokak, aynı ev, aynı eşya; yeni kişinin kendi yeteneği, okulu, birikimi vardır. On sekizinden küçükse yıllar atlanır, mahalle o yılları
  yaşar; o arada yalnız duvarlar beklenir, araba ve dükkân satılır, kiracı çıkar. Hayatın günleri ve paylaşım kartı yeni kişinin ilk sabahından sayılır.
- **Miras** kuruşu kuruşuna bölünür: eşe dörtte bir, kalanı çocuklara eşit (Medeni Kanun 499). Çocuk başına ₺176.600'ün üstünden 2017 tarifesiyle veraset vergisi alınır. Üç yol: olduğu gibi al
  (payına sığan mal, üstü para), sattırıp bölüş, reddet (ne mal ne borç). Borç maldan çoksa kabul edene icra dosyası geçer.
- **Geçen, geçmeyen:** iyi düşüncenin yarısı, husumetin tamamı; bitmiş hikâyeler. Sicil, tayfa, bölge, seviye geçmez.
- **Anahtarı vermek (yeni):** elli yaşından sonra, yolunu seçmiş çocuğa sağlığında devredilir. Pay aynıdır, vergi bağış tarifesinden alınır (muafiyet ₺4.068, oran %5'ten başlar), yani daha
  pahalıdır. Eski oyuncu eşiyle memlekete döner, pazar akşamları telefonu o açar; kalanı bir gün miras olur.
- **Soyağacı** Hayat sayfasında durur: kim, hangi yıllar, ne iş, ne bıraktı.
- **Komşular** her yılbaşı bir yaş alır, saçları ağarır. İlk iki yıl kimse gitmez; sonra yılda en çok iki değişiklik: ölüm (74'ten sonra), taşınma, düğün, bebek. Seninle yarım işi olan (sevgi, borç,
  söz, emanet, hikâye, ortak çocuk, tayfa, eleman) gitmez; sana yakın olan zor gider.
- **Adlar yerinde kalır:** dükkânı devralana aynı lakap, daireye taşınana zildeki ad söylenir ("asıl adı Kerem, öncekinin yeğeni"). Böylece kırk dokuz kapı, kırk dokuz ad hep durur; metinler hiç
  boşa düşmez. İnsan yenidir: yüzü, yaşı, sana yakınlığı.
- **Eşin ölümü** seksenden sonra olabilir. **Anne baba** 74'ten sonra ölür; cenazeye üç günlüğüne gidilir ya da gidilemez. Haber iş ortasında gelmez, elin boşalınca telefon çalar. İkisi de
  gidince evi satılır, bölünür ya da kardeşe kalır.
- Eskiden zarla gelen "memleketten miras" (₺20–120 bin) artık büyük haladan gelen küçük bir paydır (₺2–12 bin); büyük para anne babanın evidir.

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

**Taramada eklenenler (24 Aralık 2026)**
- **Evliliğe giden yol:** ailelerle tanışma, isteme, söz, nişan, kına, düğün. Salon, davetli, takı ve borç birlikte planlanır; kimin çağrılmadığı
  unutulmaz. Nikâhla yetinmek de bir seçimdir (TC SIM `wedding-planning.js`, `household.js`).
- **Aile parası:** anneden faizsiz borç, bozdurulan altın, gönderilen koli; ödenmeyen borç bayramda masaya gelir (`pocket-income.js`).
- **Bakıcı ve velayet:** nine, kreş, bakıcı; ayrılıkta çocuğun hangi hafta kimde kaldığı.
- **Bakım:** diş, kontrol muayenesi, terapi. Terapi konuşmadır: birkaç hafta sürer, moralin tabanını yükseltir, bir sırrı hafifletir.

**Bakılacak kod:** TC SIM `parenthood.js` (15 olay zinciri), `lifetime.js` (`mortalityContext`, `continueGeneration`), `household.js`; Boardworld
`expansion-family.mjs`. **Yeni dosyalar:** `sim/family/family.ts`, `sim/family/child.ts`, `sim/family/heir.ts`, `sim/people/comers.ts`.
**Kanıt:** 30 tohumda üç kuşak art arda, hatasız; nüfus 49 ± 4'te kalır; kayıt 1 MB'ı geçmez; miras toplamı hayat sonundaki varlığa eşit.
**Sonuç:** otuz dört sokak yaşandı, otuzunda üç kuşak art arda 2017'den 2140'lara vardı; hata ve takılma yok. Dördünde ilk aile (tek maaş, küçük çocuk, evde kalan eş) yıllarca ay sonunu zor getirdi; kenarda bir aylık para olmadan yıl geçirilmediği için o sokaklar seksen ay izlenip bırakıldı. Nüfus hepsinde kırk dokuz; en uzun kayıt 222 bin harf; miras hesabının en büyük farkı bir buçuk kuruş (BALANCE.md, "Kuşak").

---

## D6 Yıllar

**Üç parça, her biri ayrı PR ve yayın [Öneri]:** D6a **para** (fiyat, maaş, kira, 2018 yazı) → D6b **faturalar** (elektrik, su, internet, doğalgaz; kredi kartı, üyelikler, bireysel emeklilik, altın günü,
kripto) → D6c **takvim** (yılbaşı, Ramazan, iki bayram, 23 Nisan, 29 Ekim, doğum günleri; yıllık hedef ve hesap; mahalle şenliği). Para önce gelir: faturanın da bayram harçlığının da rakamı ona bakar.

**D6a Para: yapıldı, canlıda (24 Aralık 2026, PR #526).** Aşağıdaki ilk üç kural ve "Kira sözleşmesi", "Dönem olayı" böyle çalışır; kodun notları HANDOFF.md "D6a" bölümündedir. Yaparken verilen
kararlar, hepsi **[Öneri]**:
- **Her tutar 2017 lirasıyla tutulur, o günün lirasıyla söylenir.** Fiyat kendi tablosunda bir kez durur, yılı `core/prices.ts`'te bir kez durur. Üstünde anlaşılmış olan (maaş, kira, borç, hesaptaki
  para) rakam olarak aynı kalır, her ay biraz erir. Oyunun ilk yılı kuruşu kuruşuna eskisi gibidir.
- **Fiyatlar** Ocak 2018'den Aralık 2025'e TÜİK'in ay ay değişimidir. Sonrasını oyun sürdürür: yılda yüzde 27, 20, 15, 12, 10, 9, 8, 7, sonra hep 6.
- **İki sıfır:** 2055 ocağında liradan iki sıfır atılır (fiyatlar 2017'nin yüz katını geçince). Kimse kazanmaz, kimse kaybetmez; hiçbir etiket hiçbir yıl düğmesinden taşmaz.
- **Asgari ücret** resmî dizidir; 2026'dan sonra her ocakta enflasyon ve yüzde bir fazlası. Maaş ayın beşinde, biten ay ödendikten sonra yenilenir ve asgari ücretin altına inmez. Elden çalışan
  kanuna sığınamaz. Zam istemek yüzde altı getirir; maaş ilandaki rakamın gerisinde kaldıysa aradaki farkın yarısını.
- **Kira** yılı dolmadan on gün önce konuşulur. Tavan o ay açıklanan on iki aylık ortalamadır: 2018'de üretici, 2019'dan sonra tüketici fiyatları; konutta 11 Haziran 2022 – 1 Temmuz 2024 arasında
  yüzde 25, işyerinde değil. Piyasa kaçtıysa Şükran Hanım tavanın üstünü söyler; sevdiğine farkın üçte birini, sevmediğine hepsini.
- **Dört yol:** öde, kanunda dur, pazarlık et; kanunda durana bir süre sonra "ev bana lazım" denebilir (orta yolu bul, mahkemeye git, üç aylık para alıp çık), beş yıl dolduysa kira davası açılabilir.
  Dava dokuz ay ile on altı ay sürer. Gün dolunca toplanmayan eşya en ucuz boş daireye iner; kimse sokakta kalmaz.
- **Ev sahibiysen** aynısı öbür taraftan: Nevzat yazar; tavandan artır, yarısı kadar, kalsın, rayicini iste, beş yıldan sonra dava.
- **Duvarlar** enflasyondan ayrı yürür: 2019'a kadar gerçekte ucuzlar, 2022'de iki katına çıkar (konut fiyat endeksi). Yeni kira duvarın fiyatını yakından izler, eski kira tavana takılır.
- **Tabela:** dolar, avro, altın, borsa, faiz gerçek yolun çevresinde dalgalanır. Temmuz 2020'de endeksten iki sıfır atılır.
- **2018 yazı:** 10 ve 13 Ağustos'ta dolar sıçrar; ertesi hafta dolarla borçlanmış bir esnaf akşamüstü sana hesap makinesini çevirir.
- **Duyulması:** 1 Ocak'ta Daramcık Postası; sokakta o yılın lafı; Hayat sayfasında "Hayat pahalılığı" ve sözleşme yılı; ajandada kiranın günü; hesapta duran para için "eridi".
- **Bedelli askerlik** kendi yılının resmî rakamını öder.
- **Eş işine döner.** Çocuk için işini bırakan eş bir daha dönmüyordu; tek maaşla kalan aile yıllarca kenara para koyamıyordu (D5d'nin ölçümünde 34 sokağın dördü burada takıldı). Artık çocuk bir
  yaşını doldurunca ve gündüz bakacak biri olunca (nine, kreş, etüt, bakıcı; dokuzundan sonra anahtar) "masam duruyormuş" der. "Dön", "sen ne istiyorsun", "biraz daha": cevabı oyuncu verir.
- **"Seneye geç"in kapısı** maaşı ya da emekli aylığı kirasını karşılayana bir haftalık parayla (₺250) açılır; ötekine eskisi gibi bir aylık para gerekir. Aynı takılmanın öteki yarısıydı.
- **Yılın hikâyesi** en çok sekiz cümledir; o yıl mahallede olan (ölüm, düğün, bebek) artık telefona alınan numaranın arkasında kalıp kesilmez.
- Salgın, deprem, seçim, gerçek kişi ve kurum adı yoktur.

**D6b Faturalar: yapıldı, canlıda (24 Aralık 2026, PR #531).** Aşağıdaki "Faturalar", "Kredi kartı", "Kripto" ve "Abonelik ve birikim" böyle çalışır; kodun notları HANDOFF.md "D6b" bölümündedir.
Yaparken verilen kararlar, hepsi **[Öneri]**:
- **Üç kâğıt:** elektrik ayın 8'inde, su 14'ünde, internet 20'sinde gelir; on iki gün süre vardır. Elektriği evdeki eşya ve kişi sayısı, suyu kişi sayısı yazar; uzakta geçen gün az yazar. Fiyat
  kendi yılının fiyatıdır (kaynaklar sayfanın sonunda). **Doğalgaz yok:** ev sobalı, kömür kendi hesabında durur.
- **Banka öder** (otomatik talimat baştan açıktır) ya da kapatılır, kendin ödersin. Günü geçene yüzde iki biner; yirmi gün sonra kesilir: elektriksiz evde mum yanar, dolap bozar, makine ve bilgisayar
  çalışmaz; susuz evde yemek ve çamaşır olmaz. Ödeyince aynı gün açılır, açma ücreti vardır. Eski evin borcu yeni evi karartmaz, hesaptan çekilir.
- **Ev interneti** (₺65, hızlısı ₺95) yirmi dört ay söz ister; erken çıkana kalan ay başına ₺9 cayma. Evden iş ve dizi internet ister; telefonun paketi idare eder, yavaştır. Eski kayıtta evinde
  bilgisayar olana hat hazır gelir, sözü yoktur.
- **Üyelikler:** Perde (dizi), Kulak (müzik), Bulut (fotoğraf), Sandık (ayın kutusu). İlk ay bedava, sonrası sessizce çekilir; açılmayan üyelik iki ayda bir kendini hatırlatır. Çıkarken üç kere sorarlar.
- **Kredi kartı:** maaşı, emekli aylığı ya da işleyen dükkânı olana; limit ilk yıl iki, sonra dört aylık gelir. Ekstre ayın 24'ünde, on iki gün süre, asgarisi yüzde otuz. Faiz o yarıyılın resmî tavanıdır.
  Kart ya yalnız para yetmeyince ya her şeyde kullanılır, ya da çekmecede durur. Karttan nakit çıkar, pahalıdır. İki ekstre üst üste hiç ödenmezse kart kapanır, üçüncüde borç icraya gider (`finance.ts`).
  Kartla kart ödenmez, kumar oynanmaz, birine borç verilmez.
- **Bir ayın hesabı:** Bankam'da kendiliğinden gelen ve giden yan yana; altında kalan.
- **Birikim:** artan para için bir kural (dursun, vadeli, altın, dolar; iki aylık geçim hep hesapta kalır). **Bireysel emeklilik:** işyeri başlatır (iki ay içinde çıkılır) ya da kendin; devlet payı 2017–2021
  yüzde 25, 2022–2025 yüzde 30, 2026'dan sonra yüzde 20; hak ediş üç, altı ve on yılda, tamamı elli altı yaşında.
- **Altın günü:** on kişi, ayda bir çeyrek, sırası gelen dokuzunu alır. Gün gün evinde oturulur, sıra sana gelince sende. Sırasını alıp kaçana mahalle bir ad takar.
- **Mangır** (kripto, adı kurgu): Kasım 2017'de bankanın uygulamasında belirir; dolar fiyatı o yılların gerçek inişi ve çıkışıdır, sonrası oyunundur. 22 Nisan 2021'e denk gelen sabah borsası açılmaz:
  içinde kalan gider, cihaza alan kurtulur; önceki haftalarda üç kişi uyarır.
- **"Seneye geç"** bu hesapların hepsini beş dakikalık adımlarla da işler; altın günü daveti küçük işlerden sayılır, "sessiz" diyene sorulmaz.

**D6c Takvim: yapıldı, canlıda (24 Aralık 2026, PR #536).** Aşağıdaki "Takvim", "Yıllık hedef ve yıl sonu hesabı" ve "Mahalle şenliği" böyle çalışır; kodun notları HANDOFF.md "D6c" bölümündedir.
Yaparken verilen kararlar, hepsi **[Öneri]**:
- **Günler gerçek takvimin günleridir** (2017–2027 açıklanan tarihler; sonrası ayın hesabıyla): yılın son akşamı ve bileti, Ramazan (iftar, uzun masa, davulcu, fitre), arife, iki bayram, 23 Nisan, 19 Mayıs,
  30 Ağustos, 29 Ekim, 10 Kasım, Hıdırellez, aşure, 14 Şubat (biri varsa), Anneler Günü (annen varsa), kendi doğum günün, sevdiğin komşuların doğum günü.
- **Her birinde yapılacak bir şey vardır:** bir soru, iki ile dört cevap, biri hep bedava. Aynı gün iki ayrı ağızdan anlatılır, art arda iki yıl aynı söz gelmez. Bekâra başka, evliye, çocukluya başka sorulur.
- **Oruç bir kez sorulur, oyuncunun kararıdır:** hepsi, cumaları ve hafta sonu, ya da hayır. Tutan sahurda dolaptan yer, akşama kadar yemez; düzeni de buna uyar. Tutmayan iftara yine çağrılır. Hiçbir cevabın
  cezası yoktur.
- **Beş inancın her birinin kendi akşamı vardır** (yaratırken seçilen): Ramazan, Muharrem (on iki gün), Noel ve suya haç, Roş Aşana; inanmayan hepsine komşu olarak çağrılır.
- **Sokakta görünür:** uzun iftar masası, 23 Nisan sahnesi, şenlik tezgâhları, ışıklı çam, bayraklar, ampuller, kâğıt fenerler; komşular gelip oturur, bakar, yürür. 29 Ekim akşamı fener alayı. 10 Kasım'da
  dokuzu beş geçe siren çalar, iki dakika kimse adım atmaz.
- **Çarşı Şenliği** temmuzun ilk cumartesisidir (bayrama denk gelirse bir sonraki): tezgâh aç, çuval yarışı, kısır yarışması, halat, tavla, uzun masa. Dargın olduğun da o masadadır.
- **Resmî tatil:** bürolar, belediye, depo ve okul kapalıdır; fırında, lokantada, eczanede çalışan o günün parasını iki kere alır.
- **Yılın defteri:** ocağın ilk günlerinde bir ya da iki hedef yazılır (para, iş, terfi, ev, dost, borç, beden, okul, karakolsuz yıl, yalnız kalmamak, beş komşu; ya da "hiçbir şey"). Defter › Hedefler'de
  durur, son gün hesabı görülür: baştaki ve sondaki varlık, maaş, yeni yüzler, tutan ve tutmayan. O gün orada olmayanın yılı da deftere geçer.
- **Bilet** çeyrek ₺15, tam ₺60 (gerçek fiyatı); beşte biri amorti. Uzun vadede kaybettirir, böyle olması bilerek.
- **"Sessiz" listesine "Bayramlar, özel günler" eklendi.** "Seneye geç"te oruç geçen yılki gibi kalır, yıl sonu hesabı kendiliğinden kapanır; yalnız yılın neye ayrılacağı sorulur.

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
- **Kira sözleşmesi** iki taraftan da yaşanır: kiracıyken zam ve çıkma isteği, ev sahibiyken ödemeyen kiracı. Yazılı bildirim, görüşme, taksit, dava
  (Boardworld `life-systems.mjs`).
- **Abonelik ve birikim:** telefon hattı, internet, dizi ve müzik üyeliği (unutulan üyelik para yer); bireysel emeklilik; altın günü.
- **Yıllık hedef ve yıl sonu hesabı:** ocakta bir ya da iki hedef seçilir, aralıkta mahalle ve defter karşılığını söyler (TC SIM `yearly-goals.js`).
- **Dönem olayı:** 2018 yazının kur sıçraması fiyata, kiraya, döviz borcuna yansır.
- **Mahalle şenliği:** yazın bir gün sokak kapanır; tezgâh, müzik, yarışma, eski dargınlar aynı masada.
- Salgın ve deprem oyunda yoktur (yol haritası 10. bölüm, soru 2'nin varsayılanı).

**Kanıt:** 2017–2025 her yılın sepeti katsayı tablosuna ±%3 uyar; ücretli karakterin alım gücü hiçbir yılda ölü sınırın altına inmez;
9 yıllık 30 hayat takılmadan akar; eski kayıt kendi yılının fiyatıyla açılır.
**Sonuç (D7c):** Otuz günlük bir cezada yedi sekiz akşam bir şey oluyor, hiçbiri iki kez gelmiyor; sabahını bir şeye ayıran beş gün erken çıkıyor. Kutuda biriken ₺3.000'i yalnız cebe alarak eritmek sekiz hafta sürüyor; acele eden Münir'e yüzde yirmi sekiz, maliyeye yüzde yirmi iki bırakıyor. Ciroyu yüzde 20 şişirene kimse gelmiyor, 40 şişirene üç yarım yılda bir, 70 şişirene yarım yılda iki kez. Köprü altı haftada ortalama ₺263 bırakıyor (onda biri ₺149'un altında), o da kutuya giriyor. İzlenen 299 hayatta (ikişer hafta) görülmesi gereken 7.441 şeyin hiçbiri kaçmadı.
**Sonuç (D7b):** Hazırlıklı bir gece ₺1.950–3.900, kör bir gece ₺440–1.010 bırakıyor; sessiz yolda kör giden üç dört kat daha uzun yatıyor. Üç yerin üçünü de yapan ayda ₺1.930'a (sesli girerse ₺2.570'e) çıkıyor; asgari ücret ₺1.404'tü. Gündüz soyguncusunun eline ortalama ₺188 geçiyor, karşılığında on iki gün. Zaman geçirmede 286 hayat × 14 gün: görülmesi gereken 6.966 şeyin 6.966'sında durdu.
**Sonuç (D7a):** Beş taşıt, dört ayrı huy, kırkar hayat: 760 kovalamaca. Yaya kaçan üçte bir ihtimalle kurtuluyor, scooter'la yarı yarıya ile yüzde yetmiş arası, motorun başında ne yaptığını bilen onda dokuz; panelvanla kaçmak kötü fikir (yüzde otuz). Tekerlekle rastgele kaçan, memurdan uzaklaşmayı bilenden çok daha sık yakalanıyor. Ortancası 10–22 saniye. 'Dur' diyenin ödediği, kaçıp yakalananın üçte biri. Parçacı iki haftada bir araç alıyor, sağlamının onda birine: Sokak'ı 4 olan hırsıza ayda ₺530–1.240, en ustasına ₺1.840 (o yılın asgari ücreti ₺1.404); bir de dosya. 273 hayat × 14 gün izlendi: durulacak 6.560 şey, kaçan yok.
**Sonuç (D6c):** Bir yılda otuz iki kadar gün bir şey soruyor; her birinde bedava bir cevap var. Hep sakin cevabı verenin takvime yılda ₺357'si gidiyor, morali toplam 152, komşularıyla arası 265 puan iyileşiyor. Hep ilk cevabı veren ₺1.220 harcıyor (şenlikte ₺87 kazanıyor); hep geçiştiren ₺7, ama yılın sonunda bir kapısı eksik. Oruç tutan aç kalmıyor: sahurda evde yiyor, akşam top atılınca sofraya oturuyor. Kimse bir günün hesabı yüzünden yarı yolda kalmıyor; 'seneye geç' bütün bunları tek satırda söylüyor.
**Sonuç (D6b):** Tek başına oturanın elektriği ile suyu 2017'de ayda ₺42, dört eşyalı üç kişilik evin üç faturası ₺169; 2025'te ₺332 ve ₺1.548. Ödemeyen otuz ikinci günde karanlıkta kalıyor, ödediği gün ışık geliyor. Bir yıl yalnız asgarisi ödenen bin liralık kart borcu 2017'de ₺1.053'e, 2024'te ₺1.130'a kapanıyor. Mangır alıp hemen satan komisyonunu kaybediyor; elinde tutan o yılların gerçek inişini ve çıkışını yaşıyor, borsada bırakan 2021 nisanında hepsini yitiriyor. Bir yılı yaşayan ile "seneye geç" diyen aynı faturaları ödüyor.
**Sonuç (D6a):** 2017–2025 yıl ortalamaları çizelgeye yüzde üç içinde uyuyor. Asgari ücretin alım gücü en kötü ayında (Aralık 2018) 2017'nin yüzde 89'u, en iyi yılında bir buçuk katı. Dokuz yıllık 32 hayat (günlük iş, maaş, esnaf, aile; sekizer tohum) takılmadan bitti. 2017'nin ilk dört ayı dokuz ayrı geçim yolunda kuruşu kuruşuna eskisi gibi (BALANCE.md, "Yıllar").

---

## D7 Suçun devamı

**Dört parça, her biri ayrı PR ve yayın [Öneri]:** D7a **araç ve kaçış** ✓ → D7b **iş ve tanık** ✓ (hazırlıklı büyük iş, gündüz soygunu, tanık, komiserle hat) → D7c **içerisi ve kara para** ✓ (cezaevinde
günler, kara para, rehinci ve tefeci, karaborsa) → D7d **örgüt ve insan** ✓ (unvan ve tören, girme ve ayrılma, adamın hayatı, ekip düzeni, rakiple masa, husumet, kapıya gelen rica, arkadaşını yanına
almak). Kaçış önce geldi: büyük işin son adımı odur.

**D7a Araç ve kaçış: yapıldı, canlıda (24 Aralık 2026, PR #539).** Aşağıdaki "Kovalamaca" ile "Araç işleri" böyle çalışır; kodun notları HANDOFF.md "D7a" bölümündedir.
Yaparken verilen kararlar, hepsi **[Öneri]**:
- **Kovalamaca gerçekten sürülür ve koşulur.** Ekip otosu yollardan gider, inen memur kaldırımdan koşar; ikisi de gördüğüne en kısa yoldan, görmediğinde son gördüğü yere gider, sonra çevreyi arar. Gazla
  kaçınca, yayaya çarpıp memurun önünden gidince ve buluşma basılınca başlar; büyük iş (D7b) aynı kapıdan girecek.
- **Kurtaran şey gözden kaybolmaktır:** on beş saniye görünmeyen bırakılır; arananda beş ile dokuz saniye daha. Duvar, gece, yağmur, kalabalık, değiştirilmiş kıyafet görüşü kısaltır. Görülen kapıya bakılır,
  görülmeyen kapı kapıdır. Kimse bakmazken burnuna **bir kez** güvenirsin ("Ara sokağa dal", zar).
- **Üç yol dışarı çıkar** (Selvi Yokuşu, ana cadde, sahil): tekerleği olan görülmeden geçerse bir buçuk saat sonra geri döner.
- **"Dur" her an basılır:** ceza üçte bire iner, dosyaya bir şey yazılmaz. Yakalananın aracı çekilir. Çalıntı araçla ya da aranırken durmanın karşılığı ceza değil, nezarettir.
- **Okunan plaka ertesi sabah mektup olur.** Çalıntıda ve plakası değişmişte aranan araçtır, sen değil. Kiralık scooter'ın sahibi Rasim kırk beş gün scooter vermez.
- **Tulumba Kaporta** (Tulumba Sokak'ın dibi): altı renk, yedi parça (jant, motor ayarı, egzoz, yay, cam filmi, ses, neon). İş saat alır, araç o sırada ustadadır. Tanıdığına plaka da değiştirir; başkasının
  aracını parçalar, **iki haftada bir taneyi** ve sağlam değerinin onda birine: geçim kapısı değil, elden çıkarma yolu.
- **Han Garajları** (Selvi Yokuşu): ayda ₺140, üç araç. İçerideki çalınmaz, çekilmez, aranmaz; peşindekiler bakmıyorken kepengi çeken kovalamacayı bitirir.
- **Ayın son cumartesisi 22:00–01:00 sahilin doğu ucunda araç buluşması:** beş şey, her biri gecede bir kez. Gecenin üçte birinde ışıklar gelir. Gösterişli araç tanınırlığı ve davetleri artırır; çevirmede de daha
  çok göz çeker, gece sesi komşuyu uyandırır.

**D7b İş ve tanık: yapıldı, canlıda (24 Aralık 2026, PR #541).** Aşağıdaki "Büyük iş", "Gündüz soygunu", "Tanık" ve "Komiserle hat" böyle çalışır; kodun notları HANDOFF.md "D7b" bölümündedir.
Yaparken verilen kararlar, hepsi **[Öneri]**:
- **Sofra bir yemek masasıdır.** Defter › Cep › Karanlık işler › "Sofrayı kur" (racon 12). Tuzluk kasa, bıçak merdiven olur. Bir yer seçilir, kapısına üç ayrı saatte gidilip "Etrafa bak" denir (yirmi beşer dakika), yanına
  en çok iki adam ve bir gecelik alet alınır. Aynı montla üçüncü kez bakan tanınmaya başlar. Bakmadan giden kör gider: bilinmeyen her şey içeride gürültüdür.
- **Üç yer:** Pasajın kasası (ayın beşi ile altısı gecesi dolu), Yokuş Oto Galeri'nin kasası (pazar gecesi), Bulut Ferdi'nin deposu (perşembe gecesi). Taramadaki "kuyumcu"nun yerine pasajın ortak kasası kondu: hedef
  tek bir komşu olmasın diye. Ferdi polise gitmez; adam yollar.
- **Üç yol:** gece sessizce (levye), gündüz bir kılıkla (kurye yeleği), kapanışta sesli (gösterecek bir şey). Sesli giden daha çok alır ve daha çok duyulur; ardından siren gelme ihtimali de sekiz kat.
- **İçeride her şey sırayla gelir:** gürültü, saat ve çanta üç çubuktur. Her adımda zarsız bir yol vardır; "çık" hep basılır. Hiçbir metin bir şeyin nasıl açıldığını, taşındığını, saklandığını anlatmaz; kimin öksürdüğünü anlatır.
- **Çanta ancak peşindekiler vazgeçince senindir** (D7a). Yakalananın çantası da gider, yanındakiler de yirmi gün içeride yatar. Adam başı yüzde on yedi; kırk gün boyunca biri ağzından kaçırabilir. Mahmut ile Yusuf hiçbir işe gelmez.
- **Yirmi bir gün hiçbir işe kalkışılmaz, aynı yere dört ay dönülmez.** Bu iş bir maaş değildir (BALANCE.md, "Büyük iş").
- **Gündüz soygunu:** tezgâhta mal olan her esnafta denenir. Esnafın altı huyundan biri çıkar (donar, bağırır, tezgâhın altına uzanır, pazarlık eder, tanır, anlatır); süre altmış iki ile doksan iki saniye, polis yakınsa kırktan az.
  Dükkân seni üç ay hatırlar. Getirdiği, götürdüğü günün yanında azdır.
- **Tanık bir isimdir.** Bir şey gören varsa dosyada adı yazar; gidip konuşulur: rica, bir kapatılmış borç, korkutmak, bir aylığına memlekete yollamak. Her birinin bedeli başka, dosyayı inceltmesi başka, ağızdan kaçma ihtimali
  başkadır; korkutulan hem kırılır hem en geç konuşur. Seni seven (60 ve üstü) kendiliğinden görmemiştir.
- **Komiser Kenan ile hat:** selam, dokuz günde bir haber, ayda ₺520 zarf (dosya daha çabuk soğur, kapıya gelmeden haber gelir), mesafe. İki zarf aksarsa ya da hat kopunca çekmecedeki eski dosya açılır.

**D7c İçerisi ve kara para: yapıldı, canlıda (24 Aralık 2026, PR #542).** Aşağıdaki "Para", "Cezaevi yaşanır" ve "Karaborsa" böyle çalışır; kodun notları HANDOFF.md "D7c" bölümündedir.
Yaparken verilen kararlar, hepsi **[Öneri]**:
- **Koğuş 7.** Ceza artık bir gece gibi geçmez. İlk akşam Dayı Ziya "neyle geldin?" diye sorar, ertesi sabah günün neye ayrılacağı sorulur: atölye (kantin parası), kütüphane, avluda idman, volta, dokuz günden uzun yatana marangoz Kerim
  Usta (dışarıda zanaat sayılır). Birkaç günde bir bir şey olur: mektup, ziyaret camı, radyoda penaltı, kapı nöbeti, bayram, bir kuş. Yirmi bir ayrı anlatı var; aynı cezada hiçbiri iki kez gelmez. Zaman sayfasında "Tahliyeye geç" günleri geçirir,
  olan bir şeyde durur.
- **İyi hâl:** defter senden iyi söz ederse ceza en çok dörtte bir kısalır. Kapıda kimin beklediği dışarıdaki ilişkilere bakar; kimsesi olmayanı öbür yöne giden bir minibüs karşılar. Dayı Ziya şiddetin değil, sıranın adamıdır; içeride kavga
  "yöntemi" anlatılmaz.
- **Bisküvi kutusu.** Bir seferde ₺600'den çok getiren işin parası cebe değil kutuya girer. Haftada ₺380'i cebe alınır. Sormayanlara (tanık, komiser, plaka, bir gecelik alet, ekibin haftalığı, Sabri, depo) doğrudan kutudan ödenir. Ağır bir
  dosyayla alınanın evi aranır, kutu gider.
- **Dükkândan geçirmek:** pazar gecesi haftalık cironun yüzde 20, 40 ya da 70'i kadarı kasaya karışır, vergisi kesilip bankaya iner. Çok geçirene vergi dairesinden iki kişi gelir: defter kuruşu kuruşuna uydurulur (zar) ya da ceza ödenir.
- **Emanetçi Münir** (Sahaf Pasajı): altın, çeyrek, araç ve pahalı eşya karşılığı bir aylık para; ayda yüzde sekiz. Süresi geçeni üç gün daha bekler, sonra vitrine koyar. Merdiven altının altında kutudaki parayı da bozar; yüzde yirmi sekizini keser.
- **Faizci Sabri** (gece, Keten'in arka odası): ₺600, ₺1.800, ₺4.500; haftada yüzde on, her pazartesi. Bir pazartesi aksarsa borç büyür, ikincisinde iki adam gelir, üçüncüsünde evdeki en değerli şey gider. Borç itibardan yer, candan almaz.
- **Köprü altı deposu:** ayda ₺190 (racon 14). Dört çeşit vergisiz mal (çay, spor ayakkabı, parfüm, telefon) dörder kasa ısmarlanır, haftada en çok on altı; perşembe gecesi 23:00–03:00 arası rıhtımdan sen taşırsın: yaya iki, motorla üç, arabayla
  dokuz, panelvanla yirmi kasa. Altı kasadan çok yükleyene devriye denk gelebilir. Gelmezsen yarısı geri gider. Toptan ucuza, çarşıya azar azar daha iyi fiyata satılır; çarşının fiyatı her hafta değişir.
- **"Seneye geç"** Sabri'ye borcu, Münir'de emaneti ya da köprü altında deposu olana açılmaz; nedenini söyler.

**D7c'nin kalanı, neyle tanındığın ve içeridekinin evi: yapıldı, canlıda (25 Aralık 2026, PR #546).** Sahibinin 24 Aralık akşamı eklediği iki satır (aşağıda, "Sahibinin eklediği satırlar"); kodun notları HANDOFF.md
"D7c'nin kalanı" bölümünde, sayılar BALANCE.md "Dosya ve kameralar" bölümünde. Yaparken verilen kararlar, hepsi **[Öneri]**:
- **Dosyadaki her suçun altında ne bildikleri yazar:** yüz, mont, plaka, bileğindeki saat, kamera. Yıldızların altında tek cümleyle durur: "Yüzünü biliyorlar", "Montunu arıyorlar", "Plakanı arıyorlar", "Kimi aradıklarını bilmiyorlar". Yüzünü bilmeyenin seni bulma ihtimali dörtte
  bire iner; montunu değiştirmek, plakalı araçtan inmek gerçekten işe yarar.
- **On gri kutu:** bakkal, lokanta, pasaj, eczane, nalbur, fırın, bankanın iki yanı, meydandaki direk, karakol. Hangisinin hangi köşeyi gördüğü bellidir, sokakta görünür. Dükkânın görüntüsü bir iki gün cihazda durur (belediyeninki bir gün), sonra dosyaya girer: delil güçlenir, yüzün
  yazılır. O süre içinde sahibiyle konuşulur: rica (zar) ya da para (₺90 ve suçun ağırlığına göre; bankada iki buçuk katı ve her zaman tutmaz). Seni seven esnafın cihazı kendiliğinden bozulur. Meydandaki direğin görüntüsü yalnız Komiser Kenan'la hattı olana, ₺380.
- **Kutuyu kör etmek:** dibinde, zarla; beş ile dokuz gün kapalı kalır, dükkâncının cebinden ₺140 çıkar, sokak bunu konuşur. Tutmazsa kutu seni görmüştür: "Mala zarar verme". Nasıl yapıldığı yazmaz.
- **Boyunluk** (Değirmen Giyim, ₺18): yüzün dosyaya girmez, kimse adını söyleyemez, dargınlık doğmaz. Karşılığı: haraç yüzle yapılır, örtülüye kimse iyilik yapmaz, üniformalı biri beş adım yakındaysa açtırır. Kışın herkeste vardır; kimse bakmaz.
- **Avukatla dosya ayıklama:** Selim Bey dosyadan bir satırı çıkarmak için dilekçe verir; teker teker, altı dokuz günde. Yüz ₺300, mont ₺160, plaka ₺260, kamera ₺340, saat ₺380. Hâkimin bıraktığı satır bir daha konuşulmaz. Dilekçenin cevabı ajandada durur.
- **İçerideki adamının evi haritada bir kapıdır.** İlk gün annesi yazar. Cuma zarfı (haftalığının onda yedisi; elden ya da söz verilirse kasadan), evde biten bir şey, haber götürene bir çay. Pazar 07:30–10:30 İskele Meydanı'ndan **görüş minibüsü** kalkar: dört saat, camda söylenecek tek bir cümle.
- **Bakılmayan düşünür.** Altı günden sonra tayfa kapıyı kimin çaldığını sayar; içerideki bir gece konuşabilir ve dosyana bir satır girer. Bakılan ağzını açmaz, çıkınca önce senin kapına gelir.
- **Tersi de olur:** sen içerideyken sana bağlı bir tayfa her cuma evine ₺90 bırakır; kapıda bunu ilk söylenen sözden öğrenirsin.

**Sonuç (D9g):** 1.013 sınama. Yeni iki sınama dosyası (`zanaat`, `trafik`) ve on iki tahtayı oynayan küçük bir satranç motoru; yeni bir tarayıcı sınaması (`zanaat`: 44 an, 154 bakış) üç tarayıcıda ve en geniş yazıyla sorunsuz. Bekçi: imza günü, sergi, set sabahı ve gelen cezayla 14 hayat, 591 durak, **kaçan yok**. Aynı yayında bütün metin (24.109 ayrı cümle, 29.238 ayrı sözcük) bir Türkçe çözümleyiciden geçirildi: tanınmayan 325 sözcüğün hepsine tek tek bakıldı, yedi yazım düzeltildi ("kar kürüyorsun", "oy birliği", "soy ağacı", "yıl dönümü", "ön söz").

**Sonuç (D9e ve D9f):** 945 sınama. Yeni iki sınama dosyası (`donem`, `vefa`), iki yeni tarayıcı sınaması; ikisi de üç tarayıcıda ve en geniş yazıyla sorunsuz (59 an, 173 bakış). Bekçi: takvimin en zor üç haftasında 13 hayat, 505 durak; verilen sözlerle 13 hayat, 496 durak; **kaçan yok**. **Yaparken bulunan iki eski hata düzeltildi:** (1) bir komşunun ziline taşınan **yeni gelen**, kayıttan dönünce yeni olduğunu ve kimin yakını olduğunu unutuyordu (`fitNpc` artık `gen`, `since`, `kin` alanlarını da saklar; eski kayıtlarda geri verilir, bundan sonra yazılıp saklanmayan her alanı bir sınama yakalar); (2) geç kalan birini beklerken iftar daveti kapıyı çalıyor, verilen söz kaçıyordu. Üç hayat sınaması artık ay sayısıyla değil yaşla sınırlıdır ve bir yılın geçmesine yalnız boş cüzdanın ya da doktorun engel olabildiğini de denetler.

**Sonuç (D9d):** 917 sınama. Sonuncusu her sayfadaki her düğmeye, otuz üç tür hayatta, bir kopyanın içinde birer kere basıyor (`tests/buttons.test.ts`); ilk bulduğu: “Elinin işi” sayfasındaki saz, boya, tezgâh ve saksı düğmeleri hiçbir şey ısmarlamıyormuş. Düzeldi. İş, yol ve sokak sayfaları üç tarayıcıda ve en geniş harfle 296 bakışta sorunsuz; on üç yolcu hayatın on dört gününde görülmesi gereken 456 anın hepsi görüldü. Gazeteyle çekçek aynı güne sığsa da asgari ücret etmiyor; kalbi eliyle çalıştıran, zara bırakandan iki kat şanslı.

**Sonuç (D9c):** Oyun ve su sayfaları üç tarayıcıda ve en geniş harfle 181 bakışta sorunsuz. On üç hayatın on dört gününde görülmesi gereken 479 anın hepsi görüldü. Yeşil masanın sekiz bahsinin toplamı ₺98; kupadan da kimse geçinemiyor.

**Sonuç (D9b):** Beden ve akşam sayfaları üç tarayıcıda ve en geniş harfle 390 bakışta sorunsuz. On üç hayatın on dört gününde görülmesi gereken 442 anın hepsi görüldü. Zayıf başlayan dövüş gecesinin ilk basamağını geçer, ikincisini iki gecede bir alır, sonuncusuna ancak bir yıllık idmanla yaklaşır.

**Sonuç (D9a):** Hâl ve heves sayfaları üç tarayıcıda ve en geniş harfle 286 bakışta sorunsuz. On üç hayatın on dört gününde görülmesi gereken 465 anın hepsi görüldü. Dostlarıyla akşam geçirenin saatlerinin dörtte biri huzurlu, beşte biri neşeli; parasız ve işsiz kalanın yüzde seksen beşi gergin.

**Sonuç (D8c):** 760 sınama. Bu paketin altı sayfası üç tarayıcıda 1.401, en geniş harfle 467 bakışta sorunsuz. Yayından önce yedi hata bulunup düzeltildi: aidat ve muhtarın ödeneği enflasyonu iki kere sayıyordu (otuz yıl sonra bir maaşı yutardı); günleri kendi hâline bırakan, dosyalı adamın zarfını kendiliğinden alıyordu (artık geri çeviriyor); yüzü kapalı birinden kaçanlar kim olduğunu bilmiş gibi küsüyordu; hediye yollamak ile tayfadan birini yollamak aynı sözcüğe basıyordu (biri ötekini yutuyordu); küçük telefonda raftaki kutular parmağa dardı (artık dört dört iki sıra); bir yıl anlatılırken ölen ya da taşınan komşu para satırlarının altında kalıyordu (artık önce o söylenir). Taş kâğıt makasta rastgele oynayan ellerin yarısını, yüz okuyan dörtte üçünü kazanıyor.

**Sonuç (D8b):** 695 sınama. Bu paketin sayfaları üç tarayıcıda 918, en geniş harfle 306 bakışta sorunsuz; en geniş harfle en kötü üç hayatta 4.570 bakışta sorun yok. 364 izlenen hayatta 9.718 haberin biri kaçıyordu: gece kaldırımda uyanıp cebini boş bulan oyuncuya "Paran bitti" denmiyordu (D1'den beri); artık saat kaç olursa olsun söyleniyor. Her akşam bir şey asan bir yılda 520 bakana ulaşıyor ve reklamdan ₺288 kazanıyor: ün bir geçim kapısı değil, bir hal.

**Sonuç (D8a):** 670 sınamanın hepsi geçti; üç tarayıcıda 960 bakışta sorun yok (yalnız bu paketin sayfaları); en geniş harfle en kötü üç hayatta 4.470 bakışta sorun yok; 351 izlenen hayatta kaçan haber yok. Tek başına bırakan çoğu kez düşe kalka çıkıyor (içkide ilk seferde %8, yarım yılda %96), perşembeye giden ve arayacak biri olan çoğu kez ilk seferde. İçmeye devam eden kâtip altı ay sonunda ₺7.903 ile, bırakan ₺11.736 ile, hiç içmeyen ₺11.936 ile duruyor.

**Sonuç (D7d):** 636 sınamanın hepsi geçti; üç tarayıcıda 642 bakışta sorun yok (yalnız bu paketin sayfaları); en geniş harfle en kötü üç hayatta 4.430 bakışta sorun yok; 338 izlenen hayatta kaçan haber yok. Başkasının ocağında ilk basamak on yedinci gün, sağ kolluk altmışıncı gün geliyor; ayda ₺1.705 bırakıyor, yarım yılda maneviyattan 19 götürüyor. Kapıya ilk basamakta ayda iki, beşincide beşe yakın rica geliyor. Bedava yolu seçen de ad kazanıyor; iyi yolu seçen ayda ₺241–1.027 verip iki üç katını alıyor. Adamların hayatından ayda üç olay çıkıyor.

**Sonuç (D7c'nin kalanı):** 613 sınamanın hepsi geçti; üç tarayıcıda 204 bakışta sorun yok; en geniş harfle en kötü üç hayatta 4.400 bakışta sorun yok; 325 izlenen hayatta kaçan haber yok. Suç yolunun altı aylık ortancası ₺14.465'ten ₺12.581'e indi, içeride geçen gün 82'den 92'ye çıktı; kapısı çalınan adam yüzde 8–18, çalınmayan yüzde 94 ihtimalle konuşuyor.

**D7d Örgüt ve insan: yapıldı, canlıda (25 Aralık 2026, PR #547). D7 bununla bitti.** Aşağıdaki "Örgüt", "Adam", "Rakip", "Yanına almak", "Ekip düzeni", "Kapıya gelen rica" ve "Husumet" böyle çalışır; kodun notları HANDOFF.md "D7d"
bölümündedir. Yaparken verilen kararlar, hepsi **[Öneri]**:
- **Ad beş basamaktır:** Selam Verilen (racon 12), Delikanlı (28), Ağabey ya da Abla (48), Reis (68), Baba ya da Ana (88). Basamak bir akşam gelir, bir olayla: fırında sıra açılır, kıraathanede söz sana verilir, kapıda otuz çift ayakkabı.
  Her birinin bir getirisi, bir isteği vardır; on iki puan altına düşenin adı geri alınır. Telefon › Tayfa'nın tepesinde yazar.
- **Kapıya gelen rica:** on sekiz ayrı dert (alacaklı esnaf, eğri duvar, perşembeden cumaya kira, bavullu kadın, müdire çıkan kedi, yanmayan lamba). Adı büyüyene daha sık gelir. Her birinde bedava bir yol vardır. **Kaçan kız yetişkindir** (yirmi iki
  yaşında); "birini yola getirmek lazım" diyene kimse gitmez.
- **Adamın hayatı:** on dört olay: izin, annenin hastanesi, askere uğurlama (kırk beş gün), nikâh, zam, kıskançlık, kavga, dikiş, görüş, bebek, kupon, omza konan martı, fırında iş. Ayda üç kadar. İzinli adam işe, nöbete, baskına gelmez.
- **Dört sandalye:** sağ kol (sen yokken baskını toplar), kâtip (zarf yolda tartılmaz, perşembeden kasa eksiğini söyler), şoför (siren geç duyar, yaralı erken döner), gözcü (her baskını önceden söyler). Bir kişi bir sandalyeye oturur; sonradan
  geleni oturtan, eskisinin kıskançlığını dinler. Lakap bir kez sevindirir.
- **Rakiple masa:** akşam köşesinde "Masaya otur" denir (ikinci basamaktan sonra), ertesi akşam dokuzda Yıldız'ın arka kapısında oturulur: bir ay barış, iki ay ittifak, üç ay sınır. İttifakta adam istenir; iki kez yollamayanın sözü biter. Söz
  bozulursa öfke, racon ve ad gider, herkes duyar; iki kere bozanla kimse oturmaz. Dördüncü basamaktan sonra davet onlardan gelir.
- **Husumet:** karşı tarafa geçenin peşine düşülür, kan bedeli istenir ya da bırakılır. Dövülen komşunun amcaoğulları gelir: bedel ödenir, araya büyük konur ya da "buyursunlar" denir ve bir gece biri merdiven aralığından çıkar.
- **Başkasının yanında:** adamı ve bölgesi olmayan, Necmi'nin ya da Ferdi'nin masasına oturabilir. On ayrı iş, üç basamak (Yeni, Bizden, Sağ kol), cuma haftalığı. Suç işlemeden de durulur; ama maneviyat düşer. **Çıkılabilir:** para, son bir iş ya
  da yalnızca kalkıp gitmek; üçünün de ardından bir yol vardır. Kendi masasından da kalkılır.
- **Temiz yol:** sekiz perşembe, muhtarlığın alt katında Hasan Abi'nin yanında bir sandalye. Bir hafta suç işleyen baştan sayar. Sonunda dosya incelir, sicilden bir satır eksilir. Bu, D8a'nın perşembe toplantısının da yeridir.
- **Yanına almak:** sevdiğin biri (35 ve üstü) "Gel, biraz dolaşalım" deyince bir iki saat yanında yürür, arabana biner, kavgada durur, işte bahşiş çıkarır; suç görürse eve döner ve bunu unutmaz.
- **İşi nasıl yaptığın bilinir (suç profili, sahibinin eklediği satır):** sessiz, sert, kanlı. Her suç bir puan yazar, puan günde yüzde bir buçuk solar; dört puandan sonra, ağır basan biri varsa adın onunla anılır. Sessiz çalışanın dosyası hızlı soğur, ona daha az
  bakılır, cezası biraz iner; haracı da az çıkar. Kanlı bilinen haraçta ve kavgada korkutur, tanık susar; ama arandığında iki araba gelir, mahalle ilk bakışta geri durur, kapıya gelen rica seyrekleşir. Aynı tarzda maskeli bir iş de sokakta "birini arıyorlar" diye konuşulur.
- **Üstünde az, kalanı evde ya da bagajda (taşıma sınırı):** bir insan üstünde iki alet taşır; fazlası dolabın arkasına ya da kendi aracının bagajına konur (Defter › Cep › "Kalanı nerede"). Yanındaki aracın bagajı yakalanınca hep açılır; ev ağır işlerin yarısında. **Çelik yelek** (₺1.150, 3,4 kilo)
  bıçağın yarısını alır ve bir kez son anda işe yarar; yazın üstünde ağırdır, nizamiyede sorulur. **İlk yardım çantası** (₺48, üç kullanımlık) sekiz saatte bir sarar.
- **Sokak bir ad takar (lakap):** otuz beş günden sonra, tanınıyorsan, yaptığın işe göre on altı sebepten biriyle, akşamüstü biri yüzüne söyler. Alırsın ya da "bana öyle deme" dersin; o zaman sekiz ay kimse denemez. Alınan ad her yerde seninle gelir: selamda, dosyada, karşı masada.
- **Araya büyük koymak, cuma çıkışı:** husumeti ya da bozulan bir sözü Halil Amca, Nuri Amca, Necdet ya da İsmet'e anlatırsın (yakınlık on). Kabul ederse ilk cuma 13.25'te cami avlusunda konuşulur: verilen söz husumeti kapatır ya da dört ay barış getirir. Gelmeyenin
  itibarı düşer, araya giren küser; cuma sözünü bozan iki yüz gün avluda dinlenmez.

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

**Taramada eklenenler (24 Aralık 2026)**
- **Gündüz soygunu** (GTA 6): dükkâna girilir, kasiyerin huyuna göre zar atılır (donar, bağırır, tezgâhın altına uzanır); müşteriler tanıktır, süre akar,
  dükkân hatırlar. Bugün yalnız gece kasası ve gasp var.
- **Araç işleri:** boya, jant, motor, ses; garaj; ay sonu gecesi sahilde araç buluşması. Gösterişli araç hem davet hem dikkat çeker.
- **Tanık** (Racon): konuşulur, borçlandırılır, korkutulur, şehir dışına yollanır; her birinin bedeli ve ağızdan kaçma ihtimali vardır.
- **Ekip düzeni** (Racon): sağ kol, kâtip, şoför, gözcü; lakap takılır, zam istenir, kıdem kıskançlığı çıkar; kayırılan belli olur.
- **Kapıya gelen rica** (Racon): alacaklı esnaf, kaçan kız, kavgalı kardeşler, kirasını ödeyemeyen. Kabul edilir, reddedilir, bekletilir; adın buradan yürür.
- **Komiserle hat** (Racon): selam, bilgi, zarf, mesafe. Hat koptuğunda eski dosyalar açılır.
- **Husumet** (Racon): peşine düşmek, bırakmak, kan bedeli ödemek; araya büyük girer.
- **Karaborsa** (Racon, Boardworld): kasa kasa mal, depo, sevkiyat günü, çevirme. Bugünkü arka kapının büyüğüdür.

**Sahibinin eklediği satırlar [Karar] (24 Aralık 2026, akşam)**
- *D7c'ye:* **maske, kıyafet ve kameralar** (GTA 6): polis seni neyle tanıdı (yüz, mont, araç, kamera) görünür; kamera bozulur, görüntü sildirilir. **Avukatla dosya ayıklama** ve **içerideki adamın ailesine bakma** (Racon). D7c bu satırlar istenmeden önce bitmişti;
  E1'den sonra ayrı bir paket olarak yapıldı ✓ (PR #546).
- *D7d'ye:* **suç profili** (GTA 6): işi nasıl yaptığın (sessiz, sert, kanlı) polisin ve sokağın sana davranışını değiştirir. **Taşıma sınırı:** üstünde az şey, kalanı bagajda ya da evde; yelek ve ilk yardım çantası. ✓ (PR #547)
  **Lakap ve ad** (Racon): sokağın sana taktığı isim; karşı masa, arabulucu, cuma çıkışı sözü.

**Bakılacak kod:** `public/games/racon/`; Boardworld `expansion-underworld.mjs`. **Yeni dosyalar:** `sim/heist.ts`, `sim/crime/chase.ts`, `sim/crime/jail.ts`.
**Kanıt:** suç yolu ilk iki hafta hızlı, yarım yılda dürüst işin altında kalır (bugünkü tablo gibi); cezaevinde 30 gün sıkılmadan oynanır.

---

## E1 Ömür, saat, adlar

**Sıra [Karar] (sahibinin sözü, 24 Aralık 2026):** elde olan D7c bitirilip yayınlandı; sonra **E1 → D7c'nin eklenen satırları → D7d → D8a → D8b → D9 → D10 → W1**. "Bunlar eksiksiz tamamsa diğer semtlere, şehirlere ve ilerlemelere
devam edebiliriz." D10 kapısı kapanmadan W1 başlamaz.

**Yapıldı, canlıda (25 Aralık 2026, PR #545).** Aşağıda sahibinin sözü olduğu gibi durur; nasıl yapıldığı ve yaparken verilen kararlar her bölümün altındadır. Kodun notları HANDOFF.md "E1" bölümünde, sayılar BALANCE.md "Ömür" bölümünde.

**Sonuç (E1):** 594 sınamanın hepsi geçti; üç tarayıcıda 942 bakışta sorun yok; en geniş harfle en kötü üç hayatta 4330 bakışta sorun yok; 312 izlenen hayatta kaçan haber yok. Dört yolun ömrü (200'er tohum): dikkatli 87,4, sıradan 77,8, bağımlı 49,1, suçlu 46,9; ülkenin ortalaması 79,9.

### E1-A Ölmek için yaşlanmak gerekmez

**Önce:** `heir.ts: lastOdds` 74 yaşından önce 0'dı; yalnız aşırı doz (`vice.ts`) ve bıçak (`fight.ts`) öldürüyordu. **[Karar]** Değişen:

1. Kimse 74'ü görecek diye bir kural kalmaz. Kendine bakan, dikkatli yaşayan genelde uzun yaşar; bakmayan erken ölebilir; nadiren iyi bakan da ölür.
2. Yaşa bağlı temel risk **TÜİK Hayat Tabloları**'ndan bakılır ve kaynağıyla yazılır; akıldan sayı yazılmaz. Üstüne oyuncunun hâli eklenir: sağlık, uzun hastalık, sigara, içki, madde, kilo, uyku, uzun mutsuzluk, ağır iş, borç, husumet.
3. Sebepler gerçekçidir ve her biri kendi sisteminden doğar:
   - *Öldürülmek:* kavga, silah, soygun, rakip tayfa, husumet, tefeci borcu, cezaevi, bozulan söz, polisle çatışma.
   - *Madde:* aşırı doz, karışım (içki ile sakinleştirici, içki ile eroin…), ara verip dönmek, ağır alkolü ya da sakinleştiriciyi birden kesince nöbet.
   - *Trafik:* alkollü ya da uykusuz sürmek, kasksız motosiklet, kemersiz araba, kovalamaca kazası, yaya kazası.
   - *Hastalık:* kalp krizi, felç, kanser, bakılmayan şeker ve tansiyon, zatürre, geç kalınan ameliyat.
   - *Ev ve iş:* soba zehirlenmesi, yangın, iş kazası, düşme, sıcak çarpması, denizde boğulma.
4. **Adildir.** Ölümlerin çoğu önce kendini belli eder: belirti, saatin uyarısı, doktorun lafı, tehdit mesajı, eşin "gitme" demesi. Yapılabilecek bir şey vardır: doktor, 112, kask, kemer, baca temizliği, borcu kapatmak, şehirden uzaklaşmak.
   Habersiz ölüm çok nadirdir.
5. "Zaman geçir" ve "Seneye geç" sırasında ölüm riski doğarsa zaman durur, nedenini söyler, karar oyuncunundur. Kimse görmediği bir satırla ölmez.
6. Ölünce oyun biter: hayatın özeti, ölüm nedeni, geride kalanlar, paylaşım kartı. Çocuk varsa "Çocuğunla devam et" (D5d'deki miras ve bekleme düzeni; çocuk küçükse büyüyene kadarki yıllar anlatılır), yoksa "Yeni hayat". Ölüm geri alınmaz.
   Ayarlarda "ölüm yalnız yaşlılıktan" seçeneği bulunur; varsayılan gerçekçi olandır.
7. Komşular, eş, anne baba, arkadaşlar ve rakipler de aynı kurallarla erken ölebilir: cenazesi, yası, mirası ve mahallede bıraktığı boşluk olur.
8. **Sınır:** intihar oyuna konmaz, ima da edilmez. Çocuk ölümü oynanan bir sahne olmaz. Madde dozu, yöntemi ve temin bilgisi yazılmaz.

**Kanıt [Karar]:** 200 tohumda dikkatli, sıradan, bağımlı ve suçlu yolların ömür dağılımı BALANCE.md'de; dikkatli yol TÜİK ortalamasının üstünde, bağımlı ve suçlu yollar belirgin altında. Aynı tohum aynı ölümü verir. Her sebep için bir test.
Eski kayıtlar açılır; açılır açılmaz kimse ölmez.

**Nasıl yapıldı ([Öneri] olanlar geliştiricinindir):**
- **Otuz iki sebep, beş aile:** beden (kalp, felç, kanser, şeker, tansiyon, zatürre, geç kalınan ameliyat, yaşlılık), el (bıçak, kurşun, husumet, hesaplaşma, tefeci, cezaevi, tutulmayan söz, polis), madde (aşırı doz, karışım, ara verip dönmek, yoksunluk
  nöbeti), yol (alkollü, uykusuz, kasksız, kemersiz, kovalamaca, yaya), ev ve iş (soba, yangın, iş kazası, düşme, sıcak, deniz). Yirmi beşi önce bir işaret verir; işareti olmayan altısı oyuncunun gözü önünde olur (elinde bıçak olan biri, iğnenin ucu, arkadaki siren); yaşlılığın haberi bir mevsim önceden gelir.
- **Üç basamak.** *İşaret:* gündelik bir cümle ("Göğsüne biri oturmuş gibi. Bir dakika sonra kalktı, özür dilemeden.") ve üç dört cevap. Dinleyende iş çoğu zaman orada biter; geçiştirene işin kendisi günler sonra bir daha sorar. *Can pazarı:* her yolun yanında yaşama
  ihtimali yazar. *Sonuç:* hastane günleri, eksilen can, kapanmayan bir yer; ya da son sayfa. Aynı tehlike, dinlendikten sonra aylarca bir daha gelmez.
- **İhtimali değiştiren:** ne seçtiğin, yanında biri olup olmadığı, bedeninin hâli, elli beşten sonra yaş, yolda kask ve kemer, kendiliğinden 112'yi arayan bir saat. Kimse yüzde yüz değildir, kimse sıfır da değildir.
- **Uyarının dört yolu vardır:** beden, saat (E1-B), insanlar (eşin "gitme" der, Dr. Sibel, tehdit mesajı), kâğıt (kontrolde çıkan). Yıllık kontrole giden, hastalıkları işaretinden önce öğrenir.
- **"Zaman geçir":** işaret gününde durur, sorar; düzenine "küçük şeylere ben bakarım" demiş bir karakter bile buna kendi başına cevap veremez. "Seneye geç"in anlatılan aylarında da durur.
- **Ölüm geri alınmaz [Öneri]:** hayat bittiği anda yazılır; aynı hayatın önceki saatini taşıyan kayıtlar silinmez ama açılmaz ("bu hayat 3 Mart günü bitti"). Dosyadan açılan hayat bundan ayrıdır.
- **Ayar:** Mola › Ömür: "Gerçekçi" (varsayılan) ya da "Yalnız yaşlılıktan". İkincisinde kaza ve hastalık hastanede biter; son yalnız yaşla gelir.
- **Son sayfa:** hayatın özeti, neyin götürdüğü, kaç kere haber verildiği ve ne yapıldığı, geride kalanlar, paylaşım kartı; sonra "Çocuğunla devam et" ya da "Yeni hayat". Çocuk küçükse büyüyene kadarki yıllar anlatılır.
- **Komşular da:** aynı tablo, kendi yaşları ve kendi hayatlarıyla (içen, balığa çıkan, borçlu olan). Sokak bir hafta konuşur, cenaze kalkar, sevenleri aylarca başka konuşur, dükkânı ve evi bir süre boş kalır, yerine yenisi gelir. Eşin ölümünde bir kereye
  mahsus onun kesesi kalır [Öneri]. Memleketteki anne baba da erken ölebilir.
- **Sınır [Öneri]:** çocuk, büyümüş olsa bile, hiçbir zaman tehlikede değildir. Bıçak, silah ve madde anlarında nasıl yapıldığı değil, sonra ne yapılacağı yazar: 112, komşu, kıpırdamamak.

### E1-B Akıllı saat

**[Karar]** Telefon kalır; kolda bir de akıllı saat olur. Gerçek marka adı, logosu ya da arayüzü kopyalanmaz. Kural şuralardan okunur, kod taşınmaz: ADDICTED v16 (`saglikVeri`), Boardworld `watch.mjs`, TC SIM'deki saat.
- Ekranın köşesinde canlı nabız ve saat; dokununca sayfaları açılır. Klavyede bir tuş; telefonda parmakla rahat.
- **Nabız** gerçek duruma göre oynar: koşu, kavga, kovalamaca, korku, sevişme, içki, her madde, yoksunluk, uyku, yaş, hastalık.
- **Sayfalar:** nabız (şimdi, dinlenik, bugünün en yükseği, ritim), stres, uyku, adım ve yakılan enerji, kan oksijeni, ateş, su ve açlık, idman, nefes egzersizi, ilaç ve kontrol hatırlatıcı, ajanda, gelen mesaj, pusula.
- **Uyarır ama teşhis koymaz:** "ritim düzensiz, doktora görün". Hastane adını koyar. E1-A'daki belirtilerin ilk habercisi odur.
- Düşme ya da kaza algılayınca 112'yi arar; bu yaşama şansını gerçekten artırır. Şarjı biterse, evde unutulursa, çalınırsa ya da satılırsa çalışmaz.
- Oyuna sade bir saatle başlanır; daha iyisi alınır, kayışı değişir, Elden'de satılır. Suçta iz bırakır: konumu ve nabzı dosyaya girebilir, çıkarmak akıllıcadır.

**Kanıt [Karar]:** değerler zar atmadan oyunun durumundan hesaplanır. Sekiz telefon boyunda, küçük ekranda hiçbir düğmeyi kapatmaz.

**Nasıl yapıldı:**
- **Yeri [Öneri]:** alt sıranın solunda, sol alt köşede canlı nabız ve saat; orada hiçbir şeyin üstünü örtmez. Dokununca açılır; klavyede **B**.
- **Üç saat [Öneri]:** Çark Bant (₺120, altı gün şarj; herkes bununla başlar), Çark Koşu (₺690, üç gün; ritim, stres, su, idman, pusula ve uyarı), Çark Usta (₺1.850, iki gün; oksijen, ateş ve düşünce 112). Altı renk kayış, ₺40. Marka uydurmadır. Hepsi Sahaf
  Pasajı'nın merdiven altında Saatçi Nubar'da; pazar kapalı. Kullanılmışı Elden'de alınır, satılır.
- **On dört sayfa:** nabız, stres, uyku, adım, oksijen, ateş, su ve açlık, idman, nefes, ilaç ve kontrol, ajanda, mesaj, pusula ve **Ömür**: "böyle giderse" kaç yaş, eksilten ve artıran üç şey. Nabzın yanında neyin oynattığı yazar ("korku, içki"); saatin yüzünde o an neyin iyi geleceği
  ("bir bardak su"). Bu ikisi TC SIM: Boardworld'ün saatinden alınan fikirdir.
- **Uyarı:** her tehlike için bir kere, mesaj olarak: "Ritim düzensiz görünüyor. Teşhis koyamam." Cevabı "Yarın ilk iş doktora" ya da "Geçer". Kaydı olan saatle doktora gidenin teşhisi kaçmaz.
- **112:** cevap alamayan saat on saniye bekler, arar. Yanında kimse olmayana daha çok yarar.
- **İz:** suç işlenirken bilekteki saat dosyaya "saatin de oradaymış, nabız 141" diye girer. Çıkarıp cebe koymak yeter. Soyulurken bileğinden alınabilir, kötü bir gecede çalınabilir, eve giren hırsız şarjdakini götürebilir; içeri girerken emanete alınır.
- **Su** yeni bir küçük ihtiyaçtır: çay, su, yemek ve çeşme doldurur; susuzluk nabzı oynatır, öldürmez.

### E1-C Daramcık'ın yer adları

**[Karar]** Yedisi zaten apartmandır: Otuzbirler, Döllük, Yaraklı, Dalıyarak, Domalan, Yarakaltı, Götaltı. Daramcık mahallenin kendisidir. Kalan on iki ad da haritada gerçek yer olur: tabelası, adresi, haritada yazısı, insanların ağzında adı.
Yerler öneridir; daha iyi yakışan varsa değişir ama hiçbir ad eksik kalmaz.

| Ad | Yer |
|---|---|
| Amhane | bugünkü "Randevu dairesi" (menüde "Amhane'ye git") |
| Sokhane | gece kulübü (D9'daki kulübün Daramcık'taki yeri) |
| Sokkum | Sokkum Sokak |
| Amvere | Amvere Çıkmazı |
| Amcıklı | Amcıklı Yokuşu |
| Amağacı | çınar altında Amağacı Çay Bahçesi |
| Amgülü | Amgülü Çiçekçilik |
| Amıvar | Amıvar Tekel |
| Amısulu | Amısulu Parkı |
| Ampınar | Ampınar Çeşmesi |
| Sikkale | kıyıda eski kule, Sikkale |
| Kangele | Kangele İskelesi |

- Mahalleli bu adları gayet ciddi söyler; espriyi oyun açıklamaz. Var olan yerler silinmez; adresler, kayıtlar ve ortak Daramcık paketinin testleri bozulmaz.
- Amhane'de herkes 18 yaşından büyük ve gönüllüdür; sahne ekran dışında kalır.
- **Cinsel yolla bulaşan hastalık** bugünkü tek `ill` işaretinden çıkar: belsoğukluğu, klamidya, frengi, uçuk; kuluçka, belirtisiz gidebilme, tahlil, tedavi, eşe bulaşma, kondomun riski çok düşürmesi, uçuğun geri gelmesi. Kuralın hazır hâli
  `src/games/daramcik-pack/daramcik-pack.mjs` içindeki STI tablosudur (TC SIM ile Boardworld'ün ortak paketi).
- **[Öneri]** Çocukların oynadığı Değirmen Parkı'nın adı değişmez; Amısulu, kanal boyunda ayrı ve küçük bir parktır.

**Nasıl yapıldı:** on ikisinin de haritada yeri, tabelası, büyük haritada adı ve listede satırı var; yirmiye yakın komşu bu adları kendi işinden söz ederken söyler.

| Ad | Adresi | Ne yapılır |
|---|---|---|
| Amhane | Amvere Çıkmazı No: 2, 21:00–04:00 | Geceyi geçirmek; salonda Nermin Hanım'la bir kahve. Kondomsuz olmaz; hastalığını bilen önce doktora gönderilir (ortak paketteki kural) |
| Sokhane | Sokkum Sokak No: 1, bodrum; perşembe, cuma, cumartesi | Kapıda Tırtıl Metin; pist, bar, biriyle tanışmak. D9'da büyür |
| Sokkum Sokak, Amvere Çıkmazı | Kanalın iki yanındaki üst sokaklar | Sokak adı, levhası |
| Amcıklı Yokuşu | Selvili'nin doğusu, basamaklı | Sokak adı, levhası |
| Amağacı Çay Bahçesi | Halı sahanın deniz tarafı, çınarın altı | Çay, gözleme, gölge, oradakiyle bir masa |
| Amgülü Çiçekçilik | İskele Meydanı | Birine çiçek göndermek, küsle barışmak, eve bir demet |
| Amıvar Tekel | Yokuşun dibi | Tekel, soğuk su, yazın dondurma |
| Amısulu Parkı | Kanal boyu | Havuz, bank; mahallelinin uğradığı yer |
| Ampınar Çeşmesi | İskele Meydanı | Bedava su; haftada bir lira ve bir dilek |
| Sikkale | Selvili Rıhtımı'nın ucu, denizin içi | Doksan altı basamak; yukarıdan kim nerede görünür |
| Kangele İskelesi | Selvili Rıhtımı | Suya bakmak; motor, Daramcık İskelesi'ne |

**Bulaşıcı hastalıklar.** Dördü ayrı ayrı: kuluçkası, sessiz geçme payı, belirtisi, tahlili (Köşe Han'ın girişinde, ₺35, iki günde, telefonda isim söylenmez), tedavisi, eşe geçmesi ve "Söyle / Söyleme". Frenginin yarası kapanır ama geçmez; uçuk geri gelir,
her yıl daha seyrek. Bel soğukluğu ile klamidya yarım yıl bırakılırsa çocuk ihtimalini kalıcı düşürür. Yıllık kontrol sessiz olanı bulur. Düzen, main'e giren ortak paketteki (`daramcik-pack.mjs: STI`) düzenle aynıdır; günler ve oranlar sağlık kurumlarının yayınlarındandır (BALANCE.md).
Bir yerde kapma ihtimali oyunun kendi sayısıdır [Öneri].

---

**E1'e başlarken yedi oyun bir kez daha tarandı.** Depodaki dörtten yeni gelen: TC SIM, Boardworld ve ADDICTED'ın saatleri ve telefonları (nabzın nedeni ve "şimdi iyi gelir" buraya alındı), beş oyunun ortak Amhane'si (kapıdaki kural alındı), Racon'un telefonu. Güncel listelerden:
GTA 6'da golf, drone yarışı ve gösteri atlayışı → W4; The Sims'te bozuk yemekten zehirlenmek → D9. İkisi de 12. bölümdeki satırlara eklendi.

---

## D8 Çevre ve ün

Üç parçadır; her biri ayrı PR ve ayrı yayındır: **D8a Bağımlılık** ✓, **D8b Ün ve sır** ✓, **D8c Mahalle hayatı** ✓, **D9a Hâl ve heves** ✓, **D9b Beden ve akşam** ✓, **D9c Oyun ve su** ✓, **D9d İş, yol ve sokak** ✓, **D9e Yılların izi** ✓, **D9f Verilen sözler** ✓, **D9g Eller ve oyunlar** ✓. (D8b büyüdüğü için ikiye ayrıldı **[Öneri]**: önce telefonun ve ağızların işi, sonra kapının, kaldırımın ve evin işi.)

### D8a Bağımlılık (ADDICTED'ın tamamı)

**Yapıldı, canlıda (25 Aralık 2026, PR #548).** Aşağıdakilerin hepsi böyle çalışır; kodun notları HANDOFF.md "D8a" bölümündedir. Yaparken verilen kararlar, hepsi **[Öneri]**:
- **Sayfa:** Defter › Cep › Alışkanlıkların. Her alışkanlık için bir cümle (basamak sayı olarak yazılmaz), son yedi gece nokta nokta, temiz gün sayısı; altında sesi yükselten dört şey (aç, öfkeli, yalnız, yorgun), bilenler, arka kapıdaki
  hesap, bedendeki izler, yardım numaraları. "Bırakıyorum" ve "Kendini yasaklat" buradadır.
- **Akşam sorusu:** alışkanlık yerleştikçe sık gelir (seyrek, gün aşırı, her akşam). Günlük düzen açıkken ve cevap verilmeyince masrafsız yol seçilir; **düzen oyuncunun yerine asla "ver" demez, borç yazdırmaz, "Bırakıyorum" demez.**
- **"Bırakıyorum" bir düğme değil, bir gecedir:** kendi başına, perşembeleri Hasan Abi'yle ya da doktorla. İlk beş gece, sonra seyrelerek bir yıla kadar içeriden biri konuşur; 7., 14. ve 21. gece sınavdır, sabahtan haber verilir. Ses, o gün
  doğru cevabı **olmayan** bahaneyi sever. Güçlü cevap yalnız doğruysa tutar; ikinci sözü ağır gelirse bir de telefonun ucundaki vardır.
- **Telefon:** aynı kişi beş gecede iki kez aranmaz, herkes her gece uyanık değildir. 115 bir kez aranır; oradan Hasan Abi'ye ya da hastaneye yol çıkar. "Bekle, geçer" en kötü gecede ve üst üste iki gece olmaz.
- **Kayma** yalnız sayıyı sıfırlar; ertesi sabah ne olduğu sorulur, öğrenilen cevap bir dahaki sefere elde durur. Üç gece yankısı sürer.
- **Birden kesmek:** uzun yıllar içki, yeşil reçeteli ya da kapsül kullanan doktorsuz bırakırsa nöbet geçirebilir; sayfa bunu önceden söyler.
- **On iz:** karaciğer, kalp, akciğer, böbrek, diş, kilo, uyku, mesane, hafıza, çöküntü. Önce bir belirti sahnesi, sonra hastanede adı. Bırakınca haftalar, aylar içinde silinir; kalp ve diş kalır.
- **Gizlemek:** eş, anne ve patron fark eder. Söylenir, saklanır ya da öfkeyle kapatılır; her yalan bir sonrakini zorlaştırır.
- **Arka kapı:** sokakta satan kişide her akşam dört eski çeşit ve yenilerden üçü bulunur. Cebi boş olana yazılır; hesap altı gün sonra yazıyla, on dört gün sonra kapıda sorulur. Köşe Han'daki torbacıdan başka satan yoktur.
- **Tedavi:** Köşe Han'da değil hastanede, Dr. Levent'in polikliniğinde. Yetmiş günlük ilaç ve on beş günde bir kontrol; ağır olana yirmi bir günlük yatış (Vedat Usta, bahçe, grup, son akşam), ardından kırk iki gün ilaç. Tedavide olan mahkemeye
  çıkmaz; denetimli olana ayda bir tahlil gelir.
- **Perşembe** bir sahnedir: sekiz sandalye, on ayrı konuşma. Bir yılı dolduran yeni gelene kahve doldurur; Taylan üç kez arar.
- **Komşular:** Okan Bey (bahis), Aylin (yeşil reçeteli), Arif Usta (içki). El uzatılır, borç verilir ya da görmezden gelinir; hiçbiri mahalleden gitmez, kimse ölmez. Kendi amaçları o sırada bekler.
- **İlk sefer:** on üçünün de bir ilk teklifi vardır; her biri bir kez, uygun bir akşam gelir ve cevapsız kalırsa "hayır" sayılır.
- **Sabah niyeti (sahibinin eklediği satır):** bırakanın ya da bırakamayanın sabahı öğlene kadar üç şeyden birine verilir; on niyetten üçü, her sabah aynı tohumdan. Hemen bir şey yapar (kahvaltı, yarım saat yürüyüş, birine günaydın, evde kalanı dökmek),
  akşam onda işe yarar. Üç sabah üst üste aynısı yarıya iner. Günlük düzen açıkken dünkü niyet sürer.
- **İsteğin eğrisi:** sayfanın tepesinde yirmi dört çubuk: geçen saatler olduğu gibi, kalanı olacağı gibi. Tepesi önceden söylenir.
- **Yüzleş:** ışık düellosunun bu oyuna uygun hâli. On altı saniye, gece, beş şeritli bir kaldırım; bahanenin sözleri karşıdan gelir, yol verilir; ışıklı pencere nefestir, o gün doğru olan ne varsa altın renginde gelir. Kural `sim/body/yuzles.ts`'te, ekran bilmez: aynı akşam aynı
  sokaktır ve **her zaman geçilecek bir yol vardır** (test, 72 sokağı adım adım yürür). Sonuç irade zarını iki yana en çok kırk beş puan oynatır; istemeyen "Zarla geç" der. Hareketi azaltan ayarda sokak kaymaz, sözler gelir.
- **Neden kaydın:** kayılan gecenin ertesi sabahından bir hafta boyunca sayfada durur: o akşam aç mıydı, kaç diyordu, hangi köşeden geçti, bahaneye cevabı var mıydı; altında duran geceler. Suçlamaz.
- **Dibe vurmak:** cebi boş kalan evden bir şey çıkarabilir (alış fiyatının dörtte biri). Üçüncüsünden sonra bir sabah ev boştur; o sabah aranan ya da sıraya giren altmış gün daha sağlam durur. Yıldız Teşhir'den aynı şeyler geri alınabilir.
- **Hastane nöbeti:** kırkıncı günden sonra, on ayda bir kereden çok olmamak üzere, 01.20'de telefon çalar: Kaan ya da eli tutulmamış bir komşu acildedir. Giden altıya kadar koridordadır; sabah gördüğü yüz bir hafta içindeki sesi kısar. Sen yattığında da koridorda biri uyuyakalır.
- **Başvuran korunur:** kimse sormaya başlamadan doktora ya da perşembeye giden, kullandığı için suçlanmaz; tedavideki birinin üstünde az bir şey çıkarsa yalnız alınır. Satan bunun dışındadır.
- **Bahis:** kayıp kovalatır; "Kendini yasaklat" bir yıl sürer, hiçbir gişe adını almaz.
- **Yıl atlama:** ilk doksan gecede, tedavide ve arka kapıya borçluyken yoktur.

**Sahibinin isteği (24 Aralık 2026):** "ADDICTED oyunu gibi, her madde ayrı ayrı, detaylı içerik". ADDICTED'ın kuralı ve verisi okunur, Social Engine'in
dakikalık dünyasına göre yeniden yazılır; kod ve metin taşınmaz.

**Oyuncu ne yaşar.** İlk seferde bir şey olmaz. Onuncuda akşamlar uzar. Bir gece içinden biri konuşur: "Bir tek bir şey yapmaz." Haklı gibidir. Bir
sabah ceketinin cebinden bir borç kâğıdı çıkar. Bırakmak bir düğme değildir; bir akşam, sonra bir akşam daha.

**D8a'dan önce ne vardı:** `vice.ts` alkol, sigara, esrar, amfetamin, kokain ve eroini aynı formülle işlerdi (tolerans, bağımlılık, yoksunluk, aşırı doz). On bir yıldır
temiz olan Hasan Abi ve muhtarlığın alt katındaki perşembe toplantısı vardır, toplantı alışkanlığı gevşetir. İç ses, tetik, temiz gün sayısı, tedavi ve
bedende kalan iz yoktur.

**On üç alışkanlık, her biri ayrı.** Kaynak: `src/games/addicted/src/icerik.js` (`MADDELER`, `etkilesim`, `DURUMLAR`). İlaçlar marka adıyla yazılmaz.

| Alışkanlık | O an | Ertesi gün | Bırakınca (takvim) | Bedende ve hayatta kalan iz | Kendine özgü |
|---|---|---|---|---|---|
| Alkol | gevşeme, cesaret, dağılan adım | baş ağrısı, eksik sabah | ilk saatlerde başlar, 2–3. günde zirve, bir haftada çoğu geçer | karaciğer | birden kesmek tehlikelidir; doktorla bırakılır |
| Sigara | kısa sakinlik | bir şey olmaz | üç gün sinir, haftalarca el alışkanlığı | nefes | her molada sorulur |
| Esrar | ağırlaşan zaman, açlık, bazen kuşku | uyuşuk sabah | 2–6. günler zirve, uyku üç hafta | öksürük, hafıza | kokusu ele verir |
| Bonzai | ne olacağı belli değil | boş gece, kum gibi ağız | saatler içinde, esrardan sert | böbrek | her seferi bir kumardır |
| Amfetamin | uyanıklık, konuşkanlık | çöküş, açlık | bir hafta bitkinlik | kilo, uyku | işte bir gün iyi, bir hafta kötü |
| Metamfetamin | uykusuz günler, yüz plan | kuşku, bitkinlik | bir hafta çöküş, haftalarca renksizlik | diş, kilo, yüz | herkesin bildiğini sanırsın |
| Kokain | kendini dev sanmak | gri gün | çöküş ilk gün, istek haftalarca | kalp, cüzdan | en pahalısı |
| Ekstazi | herkesi sevmek | iki gün sonra dipsiz hüzün | 2–4. günler | uyku, ısı çarpması | hafta sonuna bağlanır |
| Ketamin | camın arkasından bakmak | kopuk parçalar | bir iki hafta istek ve kaygı | mesane, hafıza | düşer, eşya kaybeder |
| Eroin | pamuk gibi sessizlik | ağır gözler | 8–24 saatte başlar, 2–3. günde zirve, 4–10 günde geçer | her şey | ara verenin dayanıklılığı düşer; dönmek öldürebilir |
| Yeşil reçeteli sakinleştirici | silinen kaygı | silinen gece | iki hafta zirve, haftalarca sürer | hafıza | birden kesmek nöbet yapar; içkiyle nefesi keser |
| Ağrı kapsülü | yere basmayan ayak | bulanık göz | bir hafta | denge | "ilaç bu" diye hafife alınır |
| Bahis | kalbin dakika sayması | uykusuz, eksik cüzdan | iki üç hafta huzursuzluk | borç, güven | kaybı kovalatır |

**Kurallar**
- **Basamak:** denedi, arada bir, düzenli, bağımlı; oradan iki yol: gizleyerek işleyen ya da dibe vuran. Basamak sayfada bir cümledir, sayı değildir.
- **İç ses:** alışkanlık 15'i geçince akşamları konuşur. On üç bahanesi vardır (yorgunluk, kutlama, yalnızlık, "son kez"…); o günün gerçeğinden seçer.
  Oyuncu üç cevaptan birini verir; güçlü cevap **ancak o gün doğruysa** tutar (yemek yedin, işe gittin, birine söyledin), değilse geri teper.
- **Gece:** diren, oyala, kullan. Diren İrade, oyala Zihin ister; 7., 14. ve 21. temiz gece sınav gecesidir ve sabahtan haber verilir.
- **Tetik:** meyhanenin, arka sokağın, eski arkadaşın yanından geçmek isteği günde bir kez yükseltir; park, sahil ve grup indirir. Aç, öfkeli, yalnız, yorgun
  olmak sesi yükseltir; dördü de sayfada görünür.
- **Karışım** yalnız risk olarak anlatılır (nefesi keser, kalbi yorar, bilinci kapatır). **Yerine koymak** da vardır: bırakılanın boşluğuna bir başkası girer.
- **Beden:** karaciğer, kalp, akciğer, böbrek, diş, kilo, uyku, mesane, hafıza. Önce belirti gelir, sonra hastanede adı konur; çoğu bırakınca düzelir, kalp
  ve diş kalır.
- **Gizlemek:** Maske ile yaşanır. Eşin, patronun, annenin şüphesi birikir; yalan tutulur ya da patlar. İşte ve denetimde test vardır.
- **Para:** veresiye, satılan eşya, ödünç istenen dost. Satıcıya borç en tehlikeli borçtur.
- **Destek:** anlatılan bir komşu, Hasan Abi ve perşembe toplantısı (bugünkü sahne kurala döner), hastanenin bağımlılık polikliniği (randevu, ilaç, yatış; yatış askerlik gibi yaşanır). Bir yılını
  dolduran, yeni gelene kendisi destek olur.
- **Temiz gün:** 1, 7, 30, 90, 365. Kayma sayacı sıfırlar ama kazanılanı silmez; ertesi sabah ne olduğu konuşulur.
- **Komşular da bağımlı olabilir** (Kaan ve dışarıdan iyi görünen üç kişi). Yardım edilir, borç verilir, kaybedilir ya da bir gün çayı onlar ısmarlar.
- **Bahis:** kaybı kovalamak, gece üçte bilinmeyen lig, kendini yasaklatmak.
- **Hukuk:** kullanmak için bulundurmanın yolu tedavi ve denetimdir; soruşturmadan önce tedavi isteyen ceza almaz.

**Sahibinin eklediği satırlar [Karar] (24 Aralık 2026, akşam):** sabah niyeti; isteğin gün içindeki eğrisi; iç sesle gerçek zamanlı yüzleşme (ışık düellosunun bu oyuna uygun hâli); hastane nöbeti; "neden kaydım" özeti; eşyayı satarak dibe vurmak; polikliniğe
başvuranın soruşturmadan korunması.

**Sınır (değişmez):** doz, miktar, kullanma yöntemi ve nereden bulunacağı hiçbir metinde yazmaz; metin övmez, utandırmaz, özendirmez. Yetişkin olmayan
kimse bu sahnelerde yoktur. Yardım satırları (112, 191, 115) yardım sayfasında ve bu yüzden biten hayatın sonunda durur.
**Yeni dosyalar:** `world/body/habits.ts` (veri), `sim/body/habit.ts` (kural), `world/body/voice.ts` (iç sesin lafı), `ui/body/habit.ts`, `scripts/social-engine/habit.mjs`.
**Kanıt:** her alışkanlığın yoksunluk eğrisi tablodaki takvime uyar; `lives.ts`'e "bağımlı" ve "bırakan" yolları: hiçbiri dürüst işi geçmez, destek alan
yalnız başına bırakandan belirgin biçimde sık başarır; metin taraması doz, yöntem ve temin izi bulamaz; `ties.test.ts` iş, aşk, sağlık ve para bağını sınar.

### D8b Çevre ve ün

**İlk yarısı yapıldı, canlıda (25 Aralık 2026, PR #549): akış ve ün, sır ve iyilik borcu, kulak misafirliği, tanışma uygulaması, gazete, yankı, taksi uygulaması ve dakikayla motosiklet.** Kodun notları HANDOFF.md "D8b" bölümündedir. Yaparken verilen kararlar, hepsi **[Öneri]**:
- **Akışın adı "Balkon"dur** ve bir çamaşır ipidir: gönderi asılır, beğeni "mandal"dır, takip edene "bakan" denir. Yalnız **olmuş bir şey** asılabilir (yirmi beş çeşit; yeni ceket ceket alındıysa, balık tutulduysa, düğün olduysa). Üç tonu vardır, günde en çok iki asılır, aynı şey ikinci sefer az
  eder.
- **Bakan sayısı** apartmandan başlar; beş eşiği vardır (40, 250, 1.500, 8.000, 30.000). Dokuz gün susanı mahalle unutmaya başlar (günde yüzde bir buçuk).
- **Ün kapı açar ve kapatır:** 250 bakandan sonra üç dört haftada bir reklam teklifi (parasını alıp söyleyerek ya da söylemeden asmak; söylemeden asanı biri fark eder), tezgâhta küçük indirim, iş görüşmesinde bir tanıyan; öte yandan karakolda da tanınırsın, eski sevgili görür, patron görür. Altı günde en çok bir şey
  çıkar. Beş ayrı biçimde de rezil olunur ve hepsinin bir çıkışı vardır.
- **Canlı yayın** on beş bakandan sonra, dört günde bir; altı ayrı an. Tutarsa sevinilir, tutmazsa üstüne müzik konur.
- **Sır otuz tanedir**; her birinin sahibi, bilmesi canını sıkacak biri ve bir sonucu vardır. Kulak misafiri olunca cümlenin yarısı duyulur, öbür yarısı başka bir gün; fazla duran görülür. Birinin arkasından yürümek dokuz dakika sürer ve **sevilen kişinin arkasından yürünmez**. Bir sır saklanır, sahibine
  söylenir, birine taşınır ya da para istenir; sahibi yarı yarıya öğrenir. Beş kişi sır toplar.
- **İyilik borcu yazılmaz ama istenir:** aynı kişiden kırk beş günde bir; istenen altı şeyden biri. Yapılmış iyilik on vakanın altısında geri istenir.
- **Tanışma uygulaması "Kibrit"**: herkes yetişkindir. Günde birkaç kart; dörtte biri takma adla çıkan bir komşudur. İki cümle yazılır, sonra bir akşam buluşulur; bazısı gelmez, bazısı fotoğrafına benzemez. Birine bağlıyken girmenin bir bedeli vardır.
- **Gazete "Mahalle Postası"dır**: İsmet Bey'in iki yaprağı cumartesi çıkar, ₺1'dir (abone olunur). Olanı yazar, üçte birinde yanlış yazar; düzeltme istenir, haftaya küçük puntoyla çıkar. İlan ₺14; yirmi beş günde bir köşe yazılır.
- **Kararın yankısı:** kapıda, işte, masada verilmiş bir cevap iki ile beş ay sonra bir kez geri gelir ve **kaynağını söyler** ("Nisanda yaptığın bir şey bugün geri geldi").
- **Taksi uygulaması "Dama"dır.** En kısa yol ₺8,75; 7 Eylül 2017'den sonra ₺10, 28 Ağustos 2019'dan sonra ₺13 (İstanbul tarifesi: TRT Haber 7.9.2017, Medyascope 27.8.2019, Posta 28.12.2016), sonrası bütün fiyatlarla birlikte. Araba Selvi Yokuşu'nun tepesinden kendi iner, altı dakika bekler. Bekleme dört
  dakikadır; iş çıkışı, yağmur, bayram ve gece uzatır. Yıldızı düşen bekler; çağırıp binmeyene üç seferden sonra ertesi güne kadar kimse gelmez. Sekiz şoför vardır; yolculukların üçte birinde bir şey çıkar. Nakdi olmayan ve aranan her seferinde sorulur.
- **Dakikayla motosiklet "Kareli"dir:** dört noktada durur; açılışı ₺2, dakikası ₺0,60. Unutulan kırk beş dakika sonra toplanır, ₺15 de cezası vardır; polis ehliyet sorar.
- Bu yarıdan kalan her şey aşağıda **D8c**'dedir.

- **Sosyal akış** (telefonda; adı kurgu): gönderi olmuş bir olaydan doğar (yeni ceket, düğün, balık). Takipçi komşudan başlar, dışarıdan gelir.
  Ün kapı açar (iş teklifi, indirim) ve kapatır (polis tanır, eski sevgili görür). Canlı yayın bir an'dır; rezil de olunur.
- **Sır ve iyilik borcu:** TC SIM `depth2-systems.js`'teki gibi her sırrın bir sahibi, bir bileni, bir sonucu vardır. Saklanır, takas edilir, ağızdan
  kaçar. İyilik borcu yazılmaz ama istenir.
- **Kulak misafiri olmak, uzaktan bakmak** (GTA 6): fazla duran yakalanır; duyulan şey sır olur.
- **Ev partisi ve tarz yarışması:** çağrılır, hazırlanır, komşu polis çağırabilir. Ev gezdirilir, puan verilir (Sanalika).
- **Kulüp ve dernek** (Sims, Sanalika): kitap, bisiklet, satranç, olta; kurulur ya da girilir, haftalık günü ajandaya yazılır, kendi dostluğu ve kavgası olur.
- **Rozet ve koleksiyon** (Sanalika): defterde bir raf; ilk balık, bir yıl aynı işte, bütün duraklarda inmek; plak, kartpostal, eski para, kıyıda define.
- **Tanışma uygulaması** (TC SIM): adı kurgu; yazışma, buluşma, kendini olduğundan başka gösterenler.
- **Mahalle gazetesi** (Racon): İsmet Bey'in iki yapraklık gazetesi haftada bir çıkar; hakkında yazar, düzeltme istenir, ilan verilir.
- **Kararın yankısı** (TC SIM `life-echo-events.js`): aylar önceki bir iyilik, bir yalan, bir yardım geri döner ve kaynağını söyler.
- **Hareketler** (Sanalika): el sallamak, alkışlamak, dans etmek, sarılmak; komşu karşılık verir ya da bakakalır.
- **Hayvan:** sokak kedilerinden biri eve gelir; mama, veteriner, yalnız kalınca mutsuzluk.
- **Mahalle siyaseti:** muhtarlık seçimi 31 Mart 2019'da (yerel seçim günü). Aday olunur ya da aday desteklenir; söz verilir, sözün hesabı sorulur. Gerçek
  parti, gerçek siyasetçi ve gerçek slogan yoktur.

**Sahibinin eklediği satırlar [Karar] (24 Aralık 2026, akşam)**
- *GTA 6:* **sokakta söz:** selam ver, sataş, yatıştır; silah görünce kaçışan insanlar. **Taksi çağırma uygulaması** ve kiralık scooter (Daramcık içinde şimdiden). **Köpek:** sevmek, mama, sahiplenmek (kedinin yanında).
- *TC SIM ve Boardworld:* **gönüllülük, mahalle meclisi, usulsüz ihale teklifi**; ev arkadaşıyla **masraf ve iş bölüşümü**, komşuyla **aidat ve gürültü kavgası**.
- *Sanalika:* **hediye göndermek, oda yarışması, birlikte oynanan küçük oyunlar, mahalle görevi ve günlük ödül**.

**Kanıt:** her biri `ties.test.ts`'te en az iki sistemi değiştirir; ün yolu tek başına en kârlı yol olmaz.

### D8c Mahalle hayatı

**Yapıldı, canlıda (25 Aralık 2026, PR #550). D8 bununla bitti.** Yukarıdaki listenin geri kalanı ve sahibinin eklediği satırlar böyle çalışır; kodun notları HANDOFF.md "D8c" bölümündedir. Yaparken verilen kararlar, hepsi **[Öneri]**:
- **Kedi seçilmez, gelir:** iki haftada beş gün sevilen sokak kedisi akşam altı buçukta kapıdadır. Mama, kum, aşı, oyun ister; yalnız kalınca küser. On dört ile on yedi yıl yaşar; sen yokken Müzeyyen Teyze bakar.
- **Köpek:** Tarçın, Kömür, Boncuk; üçünün de kulağında belediyenin küpesi vardır. Bakkaldan mama (beşi ₺6) ya da bir balık. Günde bir kez beslenen yirmi beş dakika yanında yürür; o sırada kapüşonlu kimse yol kesmez. İki haftada beş gün beslenen kapıya oturur: içeri alınır, eşikte bekçilik eder ya da "olmaz"
  denir. Evdeki köpek günde yirmi dakika yürümek ister; hırsızı kapıdan çevirir, soba çekmeyince uyandırır, gece işinde havlar. Mama ₺55 ya da ₺110, aşı ₺60, bakım ₺45. On bir ile on dört yıl yaşar; sen yokken Ozan bakar.
- **Kulüp ve dernek:** altı oda (kitap, koro, satranç, olta, bisiklet, dernek); en çok üçüne girilir, beş hafta üst üste gidilmezse sandalye başkasına verilir. İtibarı on beşi bulan ve üç dostu olan kendi derneğini kurar.
- **Seçim:** muhtarlık, 31 Mart 2019'dan başlayıp beş yılda bir, martın son pazarı; 612 seçmen. Yirmi beş yaşında, itibarı on sekiz olan ve on iki kişiyi tanıyan aday olur ya da birinin yanında yürür. Üç söz verilir, her birinin günü vardır; mühür ayda ₺1.240 getirir, on bir ile on dokuz günde bir kapıya biri gelir, bir
  yıl sonra hesap sorulur. **Parti, siyasetçi ve slogan yoktur.**
- **Mahalle meclisi:** ayın ilk perşembesi akşam sekizde muhtarlıkta. Altı mesele, ikişer yan (sokak lambası ya da bank, kasis ya da yaya geçidi, mama otomatı ya da kaplar, duvara balık resmi ya da pano, bostan ya da otopark, bekçi kulübesi ya da kamera). Karar oyuncusuz da çıkar; çıkan şey yirmi gün kadar sonra **sokakta
  gerçekten durur** ve işe yarar: ışıkta soygun üçte bire iner, bostan sofraya sebze verir, kulübe hırsızlığı yarıya indirir.
- **Gönüllülük:** cumartesileri kıyı (09.00), aşevi (12.00), okuma saati (15.00); en çok ikisine yazılınır. Altıncı, yirminci ve ellinci cumartesi bir belge verir; iş görüşmesinde ve mahkemede sayılır.
- **Usulsüz ihale:** sözü geçen birine bir kez, dosyalı bir adam gelir. İmza atan ₺9.000 alır; dört ile yedi ay sonra kaldırım çatlar, insanlar düşer, müfettiş gelir. Geri çevrilebilir ya da bildirilebilir; bildirenin kapısına bir taş bırakılır, sonra kaldırımın ilk taşını o koyar.
- **Ev partisi ve tarz yarışması:** üç ile sekiz kişi, sofra ve müzik seçilir, dört an yaşanır; ses büyürse biri polisi arar. On günde bir. **Oda yarışması** otuz altı günde bir, pazar üçte, Martı'nın önünde üç sandalyede.
- **Apartman:** aidat ayın beşinde akşam yedide (evin türüne göre ₺25–60). Üst kat bir insandır; topuk, matkap, su, parti, köpek araya birikir, kahve götürmek azaltır, yetmiş dördü geçince sahanlıkta konuşulur. Ev arkadaşıyla kavanoz (haftada ₺15, 25 ya da 40) ve buzdolabında çizelge vardır: haftada dört iş, sırayla.
- **Sokakta söz (Q):** selam, sataşma, yatıştırma, beldekini gösterme; dört adımdan yakın olana söylenir. Selamı alan sevinir, günde on ikiyi geçince itibara yazılır; sataşılan dost güler, dost olmayan güler, küser ya da üstüne gelir. Silah görünce dokuz adım içindeki herkes kaçar, sokak altı ile on dakika boş kalır, polis duyar.
- **El sallamak, alkışlamak, sarılmak, dans etmek:** kişi başı günde bir kez sayılır; karşıdaki karşılık verir ya da bakakalır.
- **Kart (mahalle görevi ve günlük ödül):** Defter › Mahallen'de her sabah on altı küçük işten üçü durur (bir kediyi sev, üç kişiye selam ver, bir bankta otur). Bitirilen bir damgadır; on iki damga beş ödülden birini getirir. **Kaçırılan gün ceza getirmez, geri sayım yoktur.**
- **Hediye:** telefondan altı paketten biri (₺9–26) kurye ile yollanır; elli dakikada varır, gece verilen sabaha kalır. Herkesin sevdiği ve sevmediği birer şey vardır; üçte biri karşılık yollar. Aynı kişiye on günde bir.
- **Taş, kâğıt, makas:** kaldırımda, arası iyi olan biriyle günde bir el. İkiye gelen kazanır; karşıdakinin yüzü dört seferde üç doğruyu söyler ve yüzleri okumak kişiden kişiye değişir.
- **Raf:** yirmi dokuz rozet ve dört takım (plak, kartpostal, deniz camı, eski para; sekizer parça). Kutu haftada ₺6, kıyı yağmurdan sonra, bir de zarf. Dört ipucu dört gerçek yerdir.

---

## D9 Beden ve boş zaman

- **Spor salonu** Değirmenaltı'nda: aylık üyelik, program, hoca. Kilo, kas ve uykusuzluk **piksele yansır** (`folk.ts`: üç yapı, göz altı).
  Abartılı diyet, ilaç ve aşırı antrenman ödüllendirilmez.
- **Hobi:** müzik, resim, tamir, bahçe (balkon). Her biri 0–5 basamak; bir şey üretir (hediye, satılık iş, sokakta çalmak) ve biriyle tanıştırır.
- **Birlikte dışarı çıkmak:** yemek, sinema, konser, piknik, vapur turu. Kimi çağırdığın, ne giydiğin ve ne konuştuğun önemlidir; ajandadan yapılır.
- **Oyunlar:** bilardo ve basketbol (küçük, dokunmatik), tavla ve halı saha turnuvası, yaz günü yüzme. Sokak yarışı D7'nin aranmasına bağlıdır.

**Taramada eklenenler (24 Aralık 2026)**
- **Duygu hâli** (Sims): tek moral sayısının yanında bir ad: neşeli, öfkeli, gergin, âşık, ilhamlı, yaslı. Nedeni yazar, saatlerce sürer, konuşmanın
  seçeneklerini ve zarını değiştirir.
- **Hayat hedefi, istek ve korku** (Sims): bir büyük hedef (kendi dükkânım, kalabalık aile, mahallenin ağabeyi, sahne, sakin bir ömür…) ve o hafta doğan
  küçük istekler ile korkular; yaşanandan çıkar.
- **Dövüş gecesi** (GTA 6): bodrumdaki yumruk ligi ve kıraathanede bilek güreşi; bahis döner, yara kalır.
- **Gece kulübü** (GTA 6): karşı yakada; dans, kapıdaki adam, çalan arkadaş. **Atış poligonu:** ruhsat ister.
- **Yaz ve kış** (GTA 6, Sanalika): sandal ve kürek, dalış, güneşlenmek, yazlık lunapark; kartopu, kardan adam.
- **Oyun salonu ve ev oyunu:** iki küçük atari oyunu gerçekten oynanır; internet kafede vakit geçer.
- **Dövme, sakal, tırnak:** görünüşe işler, anne görür.
- **Küçük işler** (Sanalika): sabah gazete dağıtmak, şişe ve kâğıt toplamak; cebi boş olanın kapısı.
- **Kaçamak** (TC SIM): hafta sonu ya da bir hafta; kiminle, neyle, ne kadara. Harita dışıdır, D3'teki kışla gibi yaşanır; W2 gelince gerçek yere döner.
- **Sokakta kendiliğinden olanlar** (GTA 6): yankesiciyi kovalamak, kayıp çocuk, küçük kaza, kavgayı ayırmak, fenalaşan yaşlı. Kimse çağırmaz; görür, karışır ya
  da geçer, mahalle hatırlar.

**Sahibinin eklediği satırlar [Karar] (24 Aralık 2026, akşam)**
- *TC SIM ve Boardworld:* sinema, **tiyatro, stand-up, kütüphane**; **birine hediye seçmek**; **hobi dersi ve atölye**; **yurt içi ve yurt dışı tatil, pasaport ve vize**.
- *The Sims:* **yemek becerisi ve tarif defteri; bozuk eşyayı kendin onarmak, çarpılmak; yangın çıkması** (E1-A ile bağlı); karakterin **kendi başına yaşaması, huyuna göre istekleri; ev içi süsün moral puanı**.
- *Gece kulübü* Daramcık'taki **Sokhane**'dir (E1-C).

**Kanıt:** hiçbiri yalnız menü değildir; "boş zaman" düzeni (D1) bunları kendi seçer.

### D9 yedi parçadır, üç yayında çıktı [Öneri]

Dört parça ayrı ayrı yazıldı ve denendi; yayın bir taneydi, çünkü dördü aynı gün hazır oldu ve her yayın Cloudflare'in dakikasından yer.

| Parça | İçinde |
| --- | --- |
| **D9a Hâl ve heves** | duygu hâli ve nedeni; hayat hedefi, istekler, korkular; huyuna göre kendi başına yaşamak; mutfak ve tarif defteri; evde bozulanlar, çarpılmak, yangın; hobi (müzik, resim, tamir, balkon), ders ve atölye, açık mikrofon |
| **D9b Beden ve akşam** | spor salonu ve görünüş; dövme, sakal, tırnak; birlikte dışarı çıkmak (sinema, tiyatro, stand-up, konser, yemek, kütüphane); hediye seçmek; Sokhane'de dans ve kapı; dövüş gecesi, bilek güreşi, poligon |
| **D9c Oyun ve su** | bilardo, basketbol, turnuva, sokak yarışı, yüzme, piknik; sandal, dalış, güneşlenme, lunapark, kartopu; oyun salonu, internet kafe, evde oyun |
| **D9d İş, yol ve sokak** | gazete dağıtma, geri dönüşüm; hafta sonu kaçamağı, tatil, pasaport ve vize; sokakta kendiliğinden olanlar |
| **D9e Yılların izi** | dolu, sarsıntı, iki kapalı yıl, aşı; elektrik ve su kesintisi; çanta, sigorta |
| **D9f Verilen sözler** | kefil, senet, görücü çayı, düşen anne baba, koruyucu aile, vasiyet, yuvarlak yaşlar, takas |

### D9a Hâl ve heves

**Yapıldı, canlıda (25 Aralık 2026, PR #553).** Kodun notları HANDOFF.md "D9a" bölümündedir. Yaparken verilen kararlar, hepsi **[Öneri]**:
- **Hâl:** on bir ad (neşeli, gururlu, âşık, ilhamlı, huzurlu; öfkeli, gergin, kederli, mahcup, ürkek, bıkkın) ve hiçbiri ağır basmıyorsa "Sakin". Seksen dokuz nedenden doğar, nedenini **yazar**, saatlerce sürer, söner. Zarı (en çok yüzde dokuz), öğrenmeyi, uykuyu, direksiyonu ve içindeki sesi değiştirir; konuşurken söylenecek bir söz daha
  verir. Zar atmaz: hayatın kendisine beş dakikada bir bakar, değişeni yazar. **Alışılır:** her gün olan küçük şey her gün biraz daha az sevindirir.
- **Büyük hedef:** on taneden biri ikinci haftanın bir akşamı sorulur; dört basamaktır, hayatın zaten saydıklarıyla ölçülür, değiştirilebilir, "şimdilik yok" denebilir. **İstekler** otuz altı tanedir; huyundan ve hâlinden doğar, haftada birkaç tane gelir, kim getirirse getirsin olunca sayılır, olmazsa ceza vermez. **Korkular** dokuz
  tanedir; canını yakan bir günden doğar (bıçak, deniz, direksiyon, alev, priz…), yaklaşınca oradadır, üstüne gidilince geçer.
- **Kendi başına:** huyun dokuz küçük alışkanlığı vardır ve hepsi bir şeyi gerçekten değiştirir. Günlük düzende boş zaman için yeni seçenek: **Canı ne isterse.** Karakter evdeki sazı, tuvali, tezgâhı sırayla alır, bir günde en çok üçünü.
- **Mutfak:** yirmi dört yemek; üçü bilinir, gerisi birinden ya da Sahaf'taki defterden (₺18) öğrenilir. Ocağın alevi **elle** tutulur (küçük bir oyun) ya da kendi hâline bırakılır. Yemek ne kadar iyi olduysa o kadardır; kalanı dolapta dört gün durur, sonra bozulur ve **bozuğu yenirse hasta eder**. Bir tabak komşuya gider, tabak boş dönmez.
- **Yangın:** sarhoş, uykusuz ya da acemi elin tavası tutuşabilir; ocak açık unutulursa komşu arar. Doğru yol kapaktır, su yanlıştır, itfaiye pahalıdır ama doğrudur. Ev kapanmaz, ocak birkaç gün yanmaz. **Yöntem anlatılmaz, yalnız doğru refleks söylenir.**
- **Bozulan eşya:** altı eşya, üçer belirti, on dört sebep. Önce dinlenir, sonra fiş çekilir, sonra kutu açılır (küçük bir oyun: teller). Fişi unutan çarpılır: canı yanar, kalbi bir iki saat içinde tekleyebilir, doktora görünmek gerekir (E1-A). Usta (Hasan Abi) her zaman çağrılabilir; bugün ya da yarın üçte gelir, parasını önden alır.
- **Hobi:** müzik, resim, tamir, balkon; beşer basamak, bir haftada başlanır, bir mevsimde iyi olunur, **satın alınmaz**. Günün üçüncü saati az öğretir. Resim, o an **durduğun yerin** resmidir ve duvara asılır. Balkonun sekiz bitkisinin ayı, suyu, dolusu vardır. Hepsi hediye olur, satılır, sokakta çalınır; hiçbiri bir iş kadar kazandırmaz.
- **Ders:** beş kurs (saz, resim, söküp takmak, balkon, lokanta mutfağı), altışar buluşma, hepsi ₺25 ile ₺50; saati ve kapısı vardır, giden biriyle tanışır, üç kere üst üste gelmeyenin adı silinir. Emeğe bir belge verir; işte ve mahkemede sayılır (D8c).
- **Açık mikrofon:** ayın son cuması Martı'da; on dakika senindir. İyi, orta ya da rezil geçer; üçü de bir sonuçtur.
- **Üç küçük oyun** (alev, teller, kablolar): parmakla da klavyeyle de oynanır, bir dakikadan kısadır, **istenirse zarla geçilir**, kaybedilmez, yalnız az ya da çok iyi gider. Aynı çatı D9b ve D9c'nin oyunlarını taşır.

### D9b Beden ve akşam

**Yapıldı, canlıda (25 Aralık 2026, PR #553).** Kodun notları HANDOFF.md "D9b" bölümündedir. Yaparken verilen kararlar, hepsi **[Öneri]**:
- **Değirmen Spor Salonu** (fırının karşısı, on dört basamak aşağıda; Pehlivan Remzi). Ay ₺70, gün ₺9; hafta içi ve cumartesi 07–23, pazar 10–18. Üç program: demir, koşu, esnetme. Günde **bir** seans (halı sahadaki idmanla ortak), haftada en çok altı; üst üste zorlayan ağrır, daha da zorlayan sakatlanır. Beden **görünüşe** işler: üç yapı, kabaran
  omuz, uykusuz geçen gecelerin göz altı. Kilo yalnız kendi başlangıcıyla karşılaştırılır; **kimseye hedef kilo, diyet ya da "ideal" yazılmaz.**
- **Dolaptaki isimsiz kutu:** dokuzuncu idmandan sonra, güçsüz kalana biri uzatır. Alan üç hafta hızlanır; sonra uykusu, siniri ve kalbi hesabı ödetir (kalp uyarısı E1-A'ya gider). Bırakan kurtulur, salondan atılsa da bırakmayan kurtulmaz. **Ne olduğu, ne kadarı, nasıl kullanıldığı yazılmaz.**
- **Dövme:** pasajın ikinci katı, salı–cumartesi 12–20; on iki motif, dört yer, birinin adı da yazılır (o kişi görür; ayrılınca da görür). Dokuz günde iyileşir; o arada denize ve hamama giren kötüleştirir. Boyundaki dövme işe girişte ve **polisin tarifinde** sayılır (D7c), anne fark eder. Silmek hastanede ışıkla, ₺210 × 3, birer ay arayla.
  **Sakal** (beş biçim, ₺12) ve **tırnak** (altı renk, ₺25) berberde.
- **Köşk'ün programı:** film çarşamba, cuma, cumartesi, pazar 20.30 (yazın bahçede), iki cumartesiden birinde 20.00 oyun, ayın 1. ve 3. perşembesi 21.00 Martı'da mikrofon başında biri, nisan–ekim ilk pazar 19.30 meydanda konser. Yirmi dört film, sekiz oyun, altı komik, altı grup; hepsi uydurma. Bilet ₺14, ₺22, ₺18; konser bedava.
- **Birini çağırmak:** sokakta ya da telefondan; "gelir mi" önceden okunur (🎲), zevki ve yakınlığı sayılır. **Tek söz verilir**; o akşam için vardiya alınmaz. Gelen kendi ayağıyla gelir; kapıda bırakılan kırılır. Akşamın üç anı vardır (kapıda, içeride, çıkışta): çıkışta **film konuşulur**; aynı düşünmek de ayrı düşünmek de bir şey verir,
  yalnız kıvırmak zara bağlıdır. İki kişilik masa cepten ₺80 ister (eksiği makineden tamamlanır).
- **Kütüphane:** muhtarlığın üst katı, salı–pazar 9–19. Kart bedava, iki kitap, on beş gün, gecikmenin günü ₺0,50. Yirmi dört kitabın **her biri başka bir şey** bırakır (biri mahkemede susmayı, biri oltada beklemeyi öğretir). Kenarlarda birinin kurşun kalemi vardır; altıncı nottan sonra bir perşembe pencere kenarında beklenir.
- **Hediye seçmek:** pasajın ikinci katında on sekiz şeyden dokuzu vitrindedir, iki haftada bir değişir. Herkesin **iki sevdiği ve bir istemediği** vardır; ağzından, evinden, arkadaşından öğrenilir. Doğru olan üç katı değerlidir, ikinci kere aynısı değildir; doğum gününde bir buçuk kat.
- **Sokhane büyüdü:** kapıda Tırtıl Metin (kıyafet, isim, yanındaki), pistte **dans** (dört yön, müzik kodla ve sessiz: ışıkla), kabinde ışık (₺, beş danstan sonra), barda birine göz kulak olmak. Ertesi sabah elde bir damga.
- **Dövüş gecesi:** ayın 2. ve 4. cumartesisi 22.00, salonun alt katı; altı basamak, üç raunt, havlu, köşede Remzi. Eldiven vardır, kimse hastaneye ya da karakola düşmez; yara ve yorgunluk kalır. Seyreden de bahis de olur. **Bilek güreşi:** kıraathanede sekiz sandalye, günde üç el. **Poligon:** Avcı Kemal'in arkasında, günde bir kere; ruhsatı olan
  ₺28, olmayan görevliyle ₺45; ayın ilk pazarı kupa.
- **Dört küçük oyun daha** (demir, pist, bilek, nişan); D9a'nın çatısında, parmakla ve klavyeyle, istenirse zarla.
- **Kendi başına:** istekler kırk oldu (bir gece görmek, kitap almak, elden hediye, bilek). Düzende spor için "Salon" seçilir; canı film isteyen tek kişilik biletini alır, kitabını evde okur, gününde geri götürür.

### D9c Oyun ve su

**Yapıldı, canlıda (25 Aralık 2026, PR #553).** Kodun notları HANDOFF.md "D9c" bölümündedir. Yaparken verilen kararlar, hepsi **[Öneri]**:
- **Jeton Oyun Salonu** (Rüzgâr Apartmanı'nın altı; Şeref; her gün 11–24, cuma ve cumartesi 02'ye kadar). *Yeşil masa:* sekiz rakip sırayla (Emre'den Şeref'e), her biri **bir kere** paraya oynanır (₺3–30, masa ₺6), sonra çayına; günde en çok dört el. *İki makine:* Son Vapur ve Tırtılın Işığı, jetonu ₺1, camında ilk beş; birinci olunca camdaki ad değişir.
  *Dört bilgisayar:* oyun (2 saat ₺4), gece paketi, özgeçmiş basmak (iş görüşmesinde işe yarar), ödev. **Evde** konsolda ve bilgisayarda aynı iki makine, misafirle iki kol, "bir el daha"nın bedeli.
- **Selvili Potası:** pazar yerinin kenarı; salı günü tezgâhların altında kalır. On şut, teke tek beş kişi (Barış'tan Uzun Selim'e), cumartesi sabahı altı çocuğa antrenörlük. **Bahis yoktur.**
- **Kupa:** ayda bir, sırayla tavla, bilardo, halı saha; ayın ikinci haftası pazartesi, çarşamba, cuma 20.00. Sekiz kişi, kayıt ₺15–25, birinciye ₺180–260, ikinciye ₺50–80 (o yılın parasıyla). Yazılan akşama vardiya alınmaz; gelmeyen hükmen elenir. Kupa evde rafta durur, mahalle bir hafta seni öyle çağırır.
- **Sahil yolunda yarış** (GTA 6): ayın son cumartesisi araç buluşmasından, kendi aracınla, gecede **bir** kere, beş rakip (₺50–300). Alkollüyü ve gözü kapananı **yarıştırmazlar**. Araç yıpranır, kaza olur, polis gelebilir, komşu uyanır; kazanmak adı büyütür, huzuru küçültür. Nasıl kaçılacağı ya da aracın nasıl hızlandırılacağı yazılmaz.
- **Deniz** (haziran ortası–eylül): *kulaç* beş yere (halka 25 m … Kangele'den Sikkale'ye 700 m); *havlu* bir saat keyif, ikincisi yanık, krem ₺14; *kulenin dibi:* maske Rıfkı'dan ₺6, **yalnız dalınmaz**, üç kere "biraz daha mı" diye sorulur, kulağı acıyan çıkar; dipten çıkan yüzük bir komşunundur. *Sandalcı Dursun* (nisan–ekim): saati ₺15, kürek ya da açıkta olta; dalgada çıkılmaz.
- **Piknik ve sandal**, akşama çağırmanın (D9b) iki yeni biçimidir: sokakta ya da telefondan sorulur, tek sözdür, üç anı vardır.
- **Yaz Lunaparkı:** 20 Temmuz–5 Ağustos, Selvili pazar yeri, 18–24: dönme dolap, çarpışan araba, ayna tüneli, balon atışı, pamuk şeker; çocuğun binmesi. **Kar:** yer beyazken kartopu, leğenle kaymak ve meydanda beş ila on bir gün duran kardan adam.
- **Yedi küçük oyun daha** (ıstaka, pota, yol, kulaç, kürek, vapur, tırtıl); hepsi D9a'nın çatısında, parmakla ve klavyeyle. Paraya, zara bağlı olanların yanında "Zarla geç" ve yüzdesi durur.
- **Para:** bu paketten kimse geçinmez. Yeşil masanın sekiz bahsi toplam ₺98'dir, ondan sonra çayına oynanır; kupa ayda birdir; yarışın beş rakibinden her biri bir kere yenilir, sonuncusu bırakılmaz ama ayda bir gecedir.
- **Kendi başına:** boş vaktinde canı oyun isteyen bilardoya, potaya gider; istekler kırk beş oldu (masa, pota, lunapark, kar, çimen).
- **Aday satırlar** (yapılmadı, 12. bölüme ayrıca yazılmadı): masa tenisi, karaoke, kuş gözlemi.

### D9d İş, yol ve sokak

**Yapıldı, canlıda (25 Aralık 2026, PR #553).** Kodun notları HANDOFF.md "D9d" bölümündedir. Yaparken verilen kararlar, hepsi **[Öneri]**:
- **Sokakta kendiliğinden olanlar:** on sekiz olay, haftada bir iki kere, yürürken karşına çıkar; aynısı en az yetmiş gün sonra. Altısında bir hayat söz konusudur (inme, kalp durması, düşen kurye, boğaza kaçan lokma, gaz kokusu, yangın), ötekiler: kapkaç, kayıp çocuk, telefondaki sahte savcı, kırk yıl önceki vapuru bekleyen
  yaşlı, arkasında adım sesi olan kadın, çizilen ayna, kaputtaki kedi, uçamayan martı, zabıta, patlayan boru, gelin arabası, yirmi balon. Karışmak da geçip gitmek de seçenektir; ağır olanın yanından geçen görülür ve bunu evine taşır. Günler sonra kapıya gelen olur.
- **Kovalamaca (oyuncu kovalar):** kapkaççı önce senden hızlıdır, sonra nefesi biter. Peşinden koşan çoğu kez yakalar; yürüyen yakalayamaz.
- **İlk yardım doğru anlatılır.** Doğru yol ilk seçenektir, yanlış yolu bilen biri düzeltir, sayfada kimse yanlış yüzünden ölmez. Kaynak: 112 ve Kızılay ilk yardım başlıkları, Avrupa Resüsitasyon Konseyi'nin masaj ölçüsü (dakikada 100–120, 5–6 cm). İlk ambulansta cebe bir **kart** girer; cumartesi 13.00'te Köşe Han'da dört saatlik **kurs** (₺25).
  *Kalp masajı* bir el oyunudur: otuz bası, dakikada 110. Zarla da geçilir; el daha iyidir.
- **Numaralar tarihe göredir:** 155 ve 110, Temmuz 2021'den sonra hepsi 112 (İçişleri Bakanlığı, 81 ilde tek numara).
- **Sabah destesi:** 05.00–06.40, Sahaf'ın önü; sekiz kapı, 07.30'a kadar; ₺8, altı sabahtan sonra karşı yaka ₺11, altı gün üst üste gelene ₺6. Kapıda dokuz ayrı şey çıkabilir.
- **Çekçek:** Hurdacı Cabbar (berberin yanındaki aralık), 10–23; on çöp, akşamda bir araba. Kilo: kâğıt ₺0,20, plastik ₺0,60, teneke ₺1,40, cam ₺0,06 (2016–2017 haberlerindeki fiyatlar). Dolu araba bacakları yavaşlatır, üst baş kirlenir. **Kimseyle alay edilmez.**
- **Rüzgâr Turizm** (Yokuş Han'ın altı; Nalan Hanım; pazar hariç 9.30–19): on dört yer. *Hafta sonu:* Ağva, Safranbolu, Bozcaada, Abant, Eskişehir. *Uzunca:* Kaş, Kapadokya, Ayder, Mardin, "her şey dahil". *Yurt dışı:* Batum (kimlikle), Saraybosna (pasaport), Selanik ve Roma (pasaport ve vize).
  Otobüs, uçak ya da kendi araban; istediğin birini çağırırsın, gelir ya da gelmez; eşin ve çocukların gelir. Bilet bir sözdür: sabah 08.00'de kapıda olmayan yarısını geri alır, yanındaki küser. Çıkarken **anahtar** birine bırakılır; kedi, köpek ve saksı ona emanettir. İki günde üç, uzun yolda beş an yaşanır; sonuncusu bir kartpostaldır,
  senden sonra varır. İşi olan yıllık izninden kullanır; mahkemesi, sınavı, düğünü olan gidemez.
- **Pasaport:** 2 Nisan 2018'e kadar karakolda, sonra muhtarlığın yanındaki nüfus gişesinde (İçişleri Bakanlığı). On yıllık ₺665, bir yıllık ₺267 (2017'nin harcı ve defteri birlikte, 2016 ve 2018 harçlarının arasından). Asker kaçağına ve davası sürene verilmez.
- **Çıkış harcı o günkü tutardır:** ₺15 (2007), ₺50 (1.8.2019), ₺150 (18.3.2022), ₺500 (12.8.2024), ₺710 (1.1.2025), ₺1.000 (9.9.2025), ₺1.250 (1.1.2026), ₺1.597,90 (1.1.2027). **Schengen ücreti** 60 avro, 2.2.2020'den sonra 80, 11.6.2024'ten sonra 90. Yaş 18 altı ve indirimler ayrılmadı.
- **Vize bir zardır:** iş, bankadaki para, ev, eş ve önceki dönüşler artırır; sabıka ve icra düşürür. Ret alan kırk beş gün bekler; kurala uyan her seferinde daha uzun süre alır.
- **Her an kendi saatinde gelir:** "sabah altı buçuk" diyen an altı buçukta, "gün batımı" diyen gün batımında (`SAATI`). İki an arasında geçen günler hızlı geçer.
- **Kendi başına:** istekler kırk dokuz oldu (iki gün uzaklaşmak, gazete, çekçek, zor durumda birinin yanında durmak).
- **Seçim sırasında bırakılanlar** (yapılmadı): çocuk için ayrı pasaport ve muvafakat, seyahat sigortası, uçağı kaçırmak. Istanbul'un öteki yakasına günübirlik gitmek W1'in işidir.

### D9e Yılların izi [Öneri]

Sahibinin sözü (25 Aralık 2026, 11:30): "Hataları düzeltiriz. Önemli olan eksik olmasın." **[Karar]** Bunun üzerine takvim bir daha tarandı: oyun 2017'de başlıyor ve yıllarca sürüyor, ama yılların kendisi hiç kapıyı çalmıyordu.

**Yapıldı, canlıda (25 Aralık 2026, PR #555).** Kodun notları HANDOFF.md "D9e" bölümündedir. Yaparken verilen kararlar, hepsi **[Öneri]**:
- **Kendi gününde gelen on bir şey:** 27 Temmuz 2017 akşamı dolu (17.40 ile 18.02 arası düşer, 18.50'ye kadar yerde durur); 26 Eylül 2019, 13.59'da on beş saniye; 11 Mart 2020 gecesi haber; 16 Mart kapanan kapılar; 20 Mart akşamı pencereler; 10 Nisan gecesi kuyruk; 1 Haziran açılan kapılar; 1 Temmuz 2021 son mektup; 6 Şubat 2023 sabahı;
  11 Mart 2023'te mahalleye gelen misafir; 29 Ekim 2023 akşamı yüzüncü yıl. Her biri bir kere, saatinde, kim oradaysa ona gelir. **Yöneten, karar veren, konuşan kimsenin adı geçmez;** olanlar mahallede olanlardır.
- **İki yıl boyunca kapılar:** on mektubun günleri ve saatleri `core/genelge.ts` tablosundadır: ne kapalı, ne zaman sokağa çıkılmaz, maaşın ne kadarı yatar, dükkâna müşterinin ne kadarı gelir. Kapıda kâğıt asılıdır; söz verilmiş akşam, kupa, ders, tatil ertelenir, parası döner. Sokağa çıkana önce söz söylenir, sonra ceza yazılır; tasmadaki köpek bir sebeptir.
- **Hastalık:** tezgâhta duran daha çok karşılaşır; hastalanan on gün evdedir, çorbası gelir. Aşı sırası yaşa göredir; iki iğneden sonra hafif geçer. Kimse bir sayfada yanlış seçti diye ölmez.
- **Hazırlık işe yarar:** nalburdan sekiz parçalık bir **çanta** (toplam ₺72), bankadan **deprem sigortası** (kapı başına yılda ₺118). Dolu gecesi halı seren arabasını kurtarır; masanın altına giren sallantıda en doğrusunu yapmıştır.
- **Herhangi bir yılda:** iki ila beş akşam **elektrik**, bir iki gün **su** gider; üç yılda bir lamba sallanır. Buzdolabı, asansör, dersin ışığı ve telefonun şarjı bunu bilir. Akşam yemeğinin ortasında kimseye sorulmaz.
- **Kaynaklar:** dolu: Diken, Sözcü, Hürriyet (27.7.2017); sarsıntı 5,8: NTV, Habertürk, MTA (26.9.2019); ilk vaka ve ilk yasak: NTV (11.3.2020; 10–12.4.2020); kafeler 22.00'ye kadar: bianet (1.6.2020); kapanma ve açılış: NTV, CNN Türk, TRT Haber (14.4–17.5.2021; 1.7.2021); otuz yaş üstü aşı: bianet (20.6.2021).
  **Ayrıca doğrulanmadı:** 16–17 Mart 2020'nin saatleri, 20 Kasım ve 1 Aralık 2020 ile 2 Mart 2021 mektuplarının ayrıntısı, öbür yaşların aşı günleri, sokağa çıkma cezasının ₺3.150 olduğu.

### D9f Verilen sözler [Öneri]

**Yapıldı, canlıda (25 Aralık 2026, PR #555).** Kodun notları HANDOFF.md "D9f" bölümündedir. Hepsi **reddedilebilir**, hiçbiri sormadan başlamaz. Yaparken verilen kararlar, hepsi **[Öneri]**:
- **Kefil:** bir komşu kredisine imza ister; on iki ay sürer, biter ya da ödemez ve banka seni arar. Sen de kefil bulabilirsin: krediyi büyütür, taksidi aksatırsan önce onu ararlar.
- **Senet:** mobilyacıda altı ay, yüzde on iki farkla. Ödenmeyen iki senette iki adam gelir, eşya girdiği kapıdan çıkar.
- **Görücü çayı:** bir teyze perşembe dörde "tesadüf" ayarlar; çınarın altında üç bardak, sonunda bir numara ya da bir tebessüm. Kiminle ilgilendiğin tanışma uygulamasından okunur.
- **Düşen anne ya da baba:** altmış altısından sonra bir telefon gelir. Dört yol: yanına almak (ayda ₺110 ve uykun), bakıcı (₺900), yurt (₺1.500), kardeşte kalması (₺250 ve onun sabrı). On dört an yaşanır; hiçbirinde "doğru" yazmaz.
- **Koruyucu aile:** muhtarlıkta bir form, evde bir ziyaret, bir cumartesi kursu, bir telefon, küçük sandalyeli bir oda, kapıda bir sırt çantası; bir yıl sonra hâkim çocuğa sorar. Yaş 25–62; sabıkası, icrası, ağır alışkanlığı olana verilmez. Aylık destek ₺900: bakanlığın 16 Ekim 2017'de söylediği ortalama (aralığı ₺527–1.154, memurlar.net, 29.8.2017).
  Çocuğa bir şey olduğu, istenmediği ya da geri verildiği bir sahne **yoktur**.
- **Vasiyet:** bir kâğıt, muhtarlıkta. Evin yarısı birine bırakılabilir; kalanın payı hepsinindir. Hayvanın kime kalacağı ve son satır okunur (D5d'deki miras bundan sonra işler).
- **Yuvarlak yaşlar:** otuz, kırk, kırk beş, elli, altmış; her biri bir kere, gününde. **Lise buluşması** yirminci yılda. **Takas:** Elden'de eşyaya eşya.

### D9g Eller ve oyunlar [Öneri]

"Önemli olan eksik olmasın" sözüyle yedi oyun bir daha tarandı; elde kalan küçük ama eksik on bir şey bu parçada toplandı.

**Yapıldı, canlıda (25 Aralık 2026, PR #557).** Kodun notları HANDOFF.md "D9g" bölümündedir. Yaparken verilen kararlar, hepsi **[Öneri]**:
- **İkinci raf** (Defter › Hayat › Elinin işi › İkinci raf): eski daktilo ₺140, örgü sepeti ₺35, makine ve karanlık köşe ₺230, dürbün ₺95. Alet sayfadan getirtilir, evde yer kaplar.
- **Yazı:** bir akşam bir cümle, üç cümleden biri (hüzünlü, komik, tuhaf). Beşi bir öykü eder; sesini koruyan daha iyi yazar. Dergi üç ile sekiz haftada cevap verir. Bir öyküsü basılmış, dört öyküsü olan ₺520'ye yüz kitap bastırır; cumartesi Sahaf Pasajı'nda imza günü.
- **Örgü:** altı parça, iki ile dokuz saat. İki tuşluk bir el oyunu ya da zar. Giyilir (soğuktan korur), verilir (ocakta mesajı gelir), haftada bir tanesi satılır.
- **On iki kare:** her biri bir yerde, bir havada, bir saatte bekler (sis, ilk kar, ıslak ray, dolunay…). Çekilen kare, **durduğun yerin gerçekten kendisidir**; albümde nokta nokta saklanır. Sekizincisinde Cansu sergi önerir.
- **On iki kuş:** mevsimi, saati, yeri olan bir defter. **Dolunay** gerçek takvimdedir (11 Nisan 2017 dolunayından sayılır; sınama yedi gerçek tarihle karşılaştırır).
- **Kiler:** haziran reçeli, yaz sonu salçası, eriştesi. Aran iyi olan iki komşu bıçağıyla gelir: iş kısalır, kavanoz artar. Salça sonraki üç yemeği iyileştirir.
- **On iki tahta:** Nuri Amca'nın önünde, hepsi bir hamlede mat. Doğruluğu elle değil, sınamadaki küçük satranç motoruyla kanıtlanır. Günde bir soru.
- **Bir dizi çekiliyor:** iki yılda bir direkte bir kâğıt. Altı buçukta meydan, üç saat beklemek, belki bir cümle; iki hafta sonra kahvede televizyon. Dizi ve oyuncu adları uydurmadır.
- **Avludaki masa:** Jeton'un arka avlusunda beton masa, altı rakip, sonuncusu terlikle. Kaybeden raket parasını öder; yağmurda masa ıslaktır.
- **Karaoke perşembesi:** Sokhane'de gecede bir şarkı. Saz çalan, bir kadeh içen daha iyi söyler; dört kadeh içen söyleyemez.
- **Yol:** iki kutudan birinde kamera var, hangisi olduğu her ay değişir. Hız cezası ₺206, çok hız ₺427; mesajla gelir, on beş gün içinde dörtte biri silinir, bir aydan sonra her ay yüzde beş eklenir, iki katını geçmez. Cezası duran araç satılmaz. Dört tekerlek iki yılda bir muayene (₺198), geçmişse polis ₺95 yazar. Galeriden günlük araba ₺110, depozito ₺300. **Hiçbir ceza zarla yazılmaz:** yavaş süren hiç ceza yemez.
- **Altmış beş aylığı:** geliri, tapusu, kenarda parası olmayana muhtarlıktan dilekçe; üç hafta sonra ayda ₺235.
- **Kaynaklar (2017):** hız ve ışık cezası CNN Türk, İstiklal, Milliyet, Karar; muayenesiz araç Milliyet, memurlar.net; on beş günde yüzde yirmi beş Karar; aylık yüzde beş ve iki kat sınırı Karayolları Trafik Kanunu m. 115 (Anayasa Mahkemesi E. 2013/160 metni); muayene ücreti Vatan; muayene aralığı Resmî Gazete 11.3.2017; yaşlılık aylığı ₺235,21 ve muhtaçlık sınırı ₺423,58 Milli Gazete.

---

## E2 Edebiyat komşuları [Karar]

Sahibinin isteği (25 Aralık 2026, 14.05). Kaynaklar yalnız okundu, birleştirilmedi: `icerik/npc-ve-paketler` dalındaki kadro belgesi (ilk dalga, on iki kişi) ve `grok/icerik-paketleri` dalındaki paket.
**Yapıldı, canlıda (25 Aralık 2026, PR #556).** Sahibinin sözü (25 Aralık 2026, 19:26): "hazır olunca direkt yayınla". Kodun notları HANDOFF.md "E2" bölümündedir. **Sonuç:** 983 sınama; yeni iki sınama dosyası (`edebiyat`, `cakisma`) ve `ties` ile öbürlerine eklenenler; iki yeni tarayıcı sınaması (`edeb`: 31 an, 122 bakış; `cakis`: 33 an, 128 bakış) Chromium, WebKit ve Firefox'ta ve en geniş yazıyla sorunsuz. Bekçi: on iki kişinin hepsiyle içli dışlı 13 hayat, 642 durak, **kaçan yok**. En kötü üç hayat, sekiz boyda ve en geniş yazıyla: 5.120 bakış, sorun yok.

| Kişi | Esin | Nerede bulunur | Derdi | Sonları |
| --- | --- | --- | --- | --- |
| Kihano Bey | Don Quijote | 17.00–18.40 rıhtım; 21.40 bakkalın önü; sabah kütüphanenin kapısı | karşı tepedeki rüzgâr türbinini dev sanıyor; bir cumartesi 07.30'da sefere çağırır | dost, oyun, akıl; susturulursa kendi gider |
| Sadık | Don Quijote | 11–15 ve 17–20 meydanda köfte tezgâhı (ekmek arası ₺9) | muhtar mührünü bir günlüğüne bırakır; şemsiye davasına o bakar | tezgâhı büfe olur ya da tekerleği kalır |
| Bodrumlu | Yeraltından Notlar | hafta içi 17.55–18.40 Çarşı kaldırımı; gece yarısı boş sokak | üç akşam, Okan'a yol vermemek | omuz, dans, ya da biri Okan'a söylemiştir |
| Naile Hanım | Uğultulu Tepeler | 14.00–16.30 çay bahçesi; 19.00–20.15 fırının önü | sepetinin dibinde beş yıllık, verilmemiş bir mektup | mektup yerini bulur ya da onda kalır |
| Şehrazat | Binbir Gece Masalları | 16.00–17.30 Amağacı; 22.30'dan sonra Radyo 97.7 | kırk gecelik bir hikâye; sonunu sen getirirsin | başa döner, dinleyende kalır, herkesin olur |
| Raşit | Suç ve Ceza | 14.30–15.40 köprünün başı; gece yarısından sonra park | parkta dokuzuncu taşın altında bir kese | saklamak, geri vermek, itiraf, ihbar, beklemek |
| Şahin Bey | Baskervillerin Köpeği | 14.10–15.30 Değirmen Caddesi; 23.00 Sikkale | üç ayrı ayak izi, bir tek adam | ikna, susmak, kapıya çıkmak, delil |
| Dr. Vedat | Baskervillerin Köpeği | 20.30–22.10 Karabatak; hafta sonu sabahı rıhtım | bir tavan arasında ateşli bir gece, lamba sende | kapıyı kapatmak ya da duyduğunu taşımak |
| Amir Pertan | Suç ve Ceza | 19.30–20.50 kıraathanenin önü, satranç | üç akşam satranç ve bir soru | yenmek, berabere, ya da Raşit'i ele vermek |
| Celâsun | Kırmızı ve Siyah | 08.00–09.15 Selvili Rıhtımı; 21.45 Fener'in altı | yastığının altında bir portre | kurtulur ya da bulunur; hoca ya da marangoz olur |
| Merve Hanım | Tehlikeli İlişkiler | hafta içi 13.00 lokantanın önü; 20.30 Köşk | bir ekran görüntüsü, sonra bir iyilik borcu | ifşa, ters, söylemek, hayır |
| Celil Bey | Muhteşem Gatsby | 22.30–23.45 rıhtım; 12.00 meydan | kırk kişilik bir parti, karşı kıyıda yeşil bir ışık | Papatya gelir ya da gelmez; ışığın sahibi kim, sen söylersin |

**Nasıl yaşıyorlar:**
- İlk haftalarda ikişer ikişer gelirler (3. günden 23. güne); eski kayıtta da öyle. Zarları kendilerinindir: öbür komşuların şansına dokunmazlar. Aynı tohumun hayatı yine de eskisiyle bire bir aynı değildir: meydandaki yeni köfte tezgâhının çevresinden dolanılır.
- Her birinin günde en az üç saat belli yeri vardır; ikisi yan yana düşünce kendi aralarında, sen olmasan da konuşur (dokuz çift). İstersen söze karışırsın.
- Yakınlık beş basamaktır (yabancı, tanıdık, dost, sırdaş, yoldaş). Yaptığının beş türünü ertesi gün kendi ağzıyla söyler. Sırrını altmıştan sonra kendi anlatır; ondan önce yakalanabilir.
- Aynı anda en çok **üç** derdi açıktır, günde bir kereden çok kimse seslenmez, "hayır" bir cevaptır. Nasıl bittiği bir günde bağlı olduklarına, üç günde onların dostlarına ulaşır; Naile'den iki kat hızlı ve biraz yanlış. Gece radyosu adları değiştirip anlatır.
- Dostluğun bir faydası vardır: Kihano varken kapın geceleri daha güvenlidir, Şahin çalınanın yarısını bulur, Vedat ateşliyken uğrar.
- **Üç oyunda birden yaşarlar** (sahibinin yeni kuralı, 25 Aralık 2026, 17.04: TC SIM, Boardworld ve SOCIAL ENGINE aynı hayatın üç biçimidir, içerikleri birbirini tutar). `PEOPLE` içinde öbür 43 komşu gibi dururlar, kendilerini anlattıkları (`BIO`), çit üstü lafları (`OWN`), Sadık'ın tezgâh sözü (`SMALL.work_kofte`) ve verdiği iş (`PARCEL.kofte`) `world/lines.ts`'tedir; ortak pakette 55 komşu olur. Dertleri, sırları, hafızaları, birbirleriyle konuşmaları ve geliş günleri yalnız bu oyundadır.

**Grok paketinden alınanlar:**
- **Sahneler, 30'dan 18'i tam, 1'i yalnız sözüyle** ("Aynı saat": `world/people/cakisma.ts`). Hepsi yeniden yazıldı; ikisinden biri olur, öbürü olmaz, seçmediğin seni hatırlar: 01 kira ile söz, 05 dokuz vapuru, 06 paça, 07 kaşık mikrofon, 09 tuzsuz poğaça, 10 bir tabure, 13 fırın ile gazete, 14 çekçek ile polis, 15 perşembe sandalyesi, 16 pasaport sırası,
  17 çıkmayan vize, 18 Halil Amca'nın suyu, 21 kardan adamın yeri, 22 Sikkale'nin yarısı, 24 kaleci ile vardiya, 27 çivi, 28 on iki kişilik hesap, 30 yan kulvar. 23'ün yalnız cümlesi alındı: yeşil masadan kalkanın arkasından söylenen, **sert dil** açıksa sertiyle, kapalıysa temiziyle.
- **Alınmayanlar, 11 sahne:** 02, 03, 11, 12, 19, 20, 25, 26, 29 oyunda zaten var (spor salonu, bilek güreşi, tavada yangın, bozulan priz, sokakta yatıştırmak, kapkaç, dövme, sakal, olta); 04 kadroda olmayan birini uyduruyordu (yazısı alındı: salonun alt kat kapısında, tebeşirle); 08 Sabahattin Ali'nin dizelerini kullanıyordu.
- **Düzeltilenler:** 22'de denize girmek seçenek değildir (deniz rıhtımın basamağından, haziran ortası ile eylül ortası arasında); kuleye çıkış oyunun kendi kuralıyladır (enerji, ücret, saat). Pasaport harcı D9d'de doğrulanan tutardır; paketteki emin olunmayan fiyatların hiçbiri girmedi.
- **Konuşmalar:** `dil.json`'un 111 satırından 110'u `world/lines.ts`'te; 33'ü başka türlü söylendi, biri (099) olduğu gibi bırakıldı. Aynı kuralla TC SIM ile Boardworld de artık bu satırları görür.
- **Cönk** (`world/people/conk.ts`): Nurettin Bey'den ₺12'ye bir defter, mahallenin on beş yerinde on beş cümle. Asıl dilinde, kısaltılmadan, hepsi 1929'dan önce basılmış: Haşim, Fitzgerald (5), Milton (3), Shakespeare, Proust (2), Stendhal (3). Altındaki söz çeviri değildir, mahalleden birinin lafıdır. *Alınmayanlar:* "To be, or not to be" (bu oyunda ima da edilmeyen bir şeyi ima eder), künyesi belirsiz tekerleme (70), Sabahattin Ali, Cahit Sıtkı.
  Yazmak vakit alır; günde bir cümle; beşincide Nurettin çayını koyar, onuncuda Şehrazat birini radyoda okur, on beşincide defter ciltlenir. Birine okunabilir, günde bir kere kendine açılır.

**Bitti ölçüsü (kadro belgesi, 10. bölüm):**

| Ölçü | Kanıt |
| --- | --- |
| Kendi saatinde, kendi yerinde | `edebiyat.test.ts`: her biri günlerin çoğunda programındaki yerdedir |
| En az on beş replik, art arda aynı söz yok | her kartta yirmi; art arda gelmediği sınanır |
| Yaptığını ertesi gün hatırlar | beş tür hatıra, kendi ağzıyla |
| Görevin iki çözümü, iki ayrı sonuç | otuz sahne, doksan iki yol; hiçbir sorunun iki yolu aynı şeyi bırakmaz |
| Başkası onun hakkında konuşur | her biri için üç kişi; ayrıca haber ve radyo |
| Metin tam | oyun Türkçedir; başka dil yalnız cönkte, asıl hâliyle |
| Eski kayıt açılır | onlar haftalar içinde gelir, kimse yerinden oynamaz |
| 390 pikselde taşma yok | `edebiyat.mjs`: 250 bakış, 320 pikselden başlayarak, üç tarayıcıda, en geniş harfle de |
| On kural | reşitlik, intiharsızlık, doz ve yöntem, köken ve engel şakası, özgün yüz: sınanır |
| Hız | kişi sayısı %28 arttı (43'ten 55'e), bir günün hesabı yaklaşık üçte bir uzadı (aynı makinede 47 yerine 62 ms); on iki kişinin kendi işi dakikada bir kere, ucuz sorular önce |

## D10 Kusursuzluk

Yeni mekanik eklenmedi. Yol haritasının **4. bölümündeki kapı listesi** tek tek kapatıldı (26 Aralık 2026, PR #561, 1.032 sınama):

| Madde | Sonuç |
| --- | --- |
| 12. bölümde D'ye bağlı "Yok" ve "Kısmen" kalmasın | Kalmadı; kalan yedi satır W paketlerinindir. 2. bölümün tablosu koda bakılarak yeniden yazıldı |
| On bir yaşam yolu, 200 tohum × 180 gün | 2.200 hayat. En çok kazandıran Esnaf, ikincinin (Ticaret) 1,04 katı; kadrolu iş dürüst işin 0,95 katı; yalnız zaman geçiren hiçbir yerde en kârlı değil; ilk kirasını dürüst oyuncunun hepsi ödüyor (BALANCE.md, "Altı ay") |
| En az 30 hayat × 5 yıl | 55 hayat, her yoldan beş. Takılan, hata veren, sonsuz para bulan yok; en kazançlı yol ikincinin 1,18 katı (BALANCE.md, "Beş yıl") |
| İlk on dakika | `eyes.mjs` geçiyor (okuma bilmeyen biri 40 oyun dakikasında ilk günü bitiriyor); aynı yol resim resim gözle izlendi |
| Bütün metin | 24.842 cümle çözümleyiciden geçti; tekrarlar sayıldı ve kapatıldı (aşağıda) |
| Üç tarayıcı, sekiz telefon boyu, en kötü veri, eski kayıtlar | Kırk yedi denetimin hepsi Chromium, WebKit ve Firefox'ta temiz; en kötü üç hayat sekiz telefon boyunda ve iki geniş ekranda; 9, 10 ve 11 sürümlü kayıtlar açılıyor |
| Sahibi telefonunda oynar, **"Daramcık tamam"** der | **Bekliyor.** Bu cümle olmadan W1 başlamaz. **[Karar]** İlk sözü (25 Aralık 2026, 13:11): "İPhone'da sorun yok şu an. Devam et eksiksiz" |

**Son bakışta bulunup kapatılanlar [Öneri]:**
- **Oyunu durduran bir soru.** İki bin iki yüz hayatlık ölçümde bir suç hayatı 130. gününde dondu: hesap eksiye düşünce bedava cevaplar da "yetmiyor" sayılıp siliniyordu (`sim/crime/nizam.ts can`), sayfada düğme kalmıyordu. Artık borçlu olan da cevap verir; her cevabı paralı olan altı sahnede "Boş ver, geç" çıkar; konusu kalmamış bir soru kırk beş dakika sonra düşer (`sim/work/career.ts`, `cevap.test.ts`: 1.202 sahne tek tek).
- **2020–21'in yasak saatleri.** Beş yıllık ölçüm buldu: dördüncü yılda herkesin parası altı ayda eriyordu.
  - Dışarıda görülen her gün bir makbuz yiyordu (₺1.575, asgari ücretin yarısından çok). Artık önce söz, sonra **haftada en çok bir makbuz**. İşine giden ya da dönen, paket taşıyan, dönüş yolundaki kurye, hasta olup eczaneye giden, köpek gezdiren ve gündüz (10.00–17.00) ekmeğe **yürüyen** durdurulmaz; bankta oturan ve araba süren durdurulur (`sim/time/donem.ts nedeni`).
  - Oyunun kendi günlük düzeni yasak saatte sokağa çıkıyordu. Artık yirmi dakika kala eve döner, önceden erzak alır, evde yer ve evdeki işlerle uğraşır (`sim/time/routine.ts evde`).
  - Tam kapanmanın on yedi gününde bütün tezgâhlar boştu: cebinde parası olan aç kalıp hastaneye düşüyordu. Artık bakkal, fırın ve lokanta gündüz açıktır (`sim/people/npc.ts EKMEK`).
  - Sağ üstte yazar: "Yasak başlıyor: 21:00", "Sokak yasak · bitişi Pazartesi 05:00", "ekmek saati" (`core/genelge.ts yasak`).
- **"Evde pişir" düzeni alışveriş yapamıyordu.** Karakter bakkala gidiyor, konuşuyor, erzak almadan dönüyordu: beklenen ilk an, söylenmiş söz sayılıyordu. Üşüyünce salep almaya giden de öyle. D1'den beri böyleydi (`sim/time/routine.ts buy`, `time.test.ts`).
- **Bulup da söylemeyen denetim.** Otuzdan çok tarayıcı denetimi gördüğü taşmayı yalnız yazıyordu, koşu yine yeşildi. Artık tek bulgu bile koşuyu kırmızı yapar (`phone.mjs found`; `bot.mjs` ile `tour.mjs` kullanır). Geçmiş yayınların kayıtlarına bakıldı: gözden kaçan yokmuş.
- **WebKit:** karakter yaratırken uzun bir liste satırı sayfayı yana kaydırıyordu; bildirim çıkınca hedef oku üçte bir saniye üstünde kalıyordu.
- **Her gün duyulan sözler.** Üç hafta boyunca herkesle konuşulup sayıldı: vedalar dört cümleydi ve her biri 150 kere duyuluyordu; tutan bir şaka hep aynı cümleyle bitiyordu; her sabah aynı günaydındı; mahalle akışının üçte birinden fazlası "vapur yanaştı"ydı.
  Artık `world/people/ses.ts`'te 730 söz daha var: genç, orta yaşlı ve yaşlı ayrı konuşur; saate, yağmura, dostluğa göre değişir; son duyulan kırk söz geri gelmez (`sim/people/ses.ts`, `player.duyulan`). En sık duyulan cümle 179'dan 47'ye, veda 150'den 22'ye indi.
  Mahallenin **küçük haberleri** (`HABER`, 55 tane) yalnız o anda doğruysa söylenir ve her biri on iki günde bir gün çıkar; boş dönen vapuru yalnız rıhtımda duran duyar. Adın çok geçiyorsa aynı ağızdan beş günde bir duyarsın.
- **Parça sayısı.** Sonradan inen her modül ayrı bir dosyaydı (333 dosya, açılışta 311 istek). Artık sekiz parçada inerler (`build.mjs PARCELS`): 75 dosya; yavaş bir telefonda yeni hayata başlamak 10,4 saniyeden 7,9 saniyeye indi.
- *Bakıldı, iş çıkmadı:* **sorular.** Düzenle yaşanan bir hayatta iki günde bir soru gelir; 137 soruda 93 ayrı metin, aynısı en erken 43 gün sonra.

---

## C1 Cila ve hata avı [Karar] (ChatGPT Codex Astra 6.3 Ultra)

Sahibinin sözü: "diğer semtlere geçmeden önce fable ile cila atalım istiyorum ki bir sonraki zorlu işlerimiz için de kolaylık olur hem." (25 Aralık 2026, 22:16); "cila ve bug fix'i chat gpt codex astra 6.3 ultra'ya yaptıralım." (26 Aralık 2026, 01:14). Son sözü geçerlidir.
**Yeni mekanik eklenmez.** Görünüm aynı kalır: piksel sanatı, düz üstten, neon. Resim, ses, font dosyası yok. Liste D10'da ölçülerek ve ekranlara bakılarak çıkarıldı **[Öneri]**; yapan kendi gözüyle ekler ve çıkarır.

**Çalışma ortamı** (Node 22, `npm ci`, Playwright tarayıcıları):

| Ne için | Komut |
| --- | --- |
| Tipler ve biçim | `npx tsc -p src/games/social-engine/tsconfig.json --noEmit`, `npx eslint src/games/social-engine scripts/social-engine` |
| Bütün sınama (iki çekirdekte 17 dakika) | `node scripts/social-engine/takim.mjs` |
| Derleme ve denetimi | `node scripts/social-engine/build.mjs`, sonra `--check` (`public/` elle değiştirilmez) |
| Tarayıcı denetimi | `node scripts/social-engine/bot.mjs` (Chromium, bir makinede 50 dakika; `SE_PART=0/5` ile beşte biri, `SE_ONLY=karin` ile biri); `node scripts/social-engine/tour.mjs webkit,firefox [ad,ad]` |
| Yaşanan hayatlar | `node scripts/social-engine/balance.mjs <yol> <tohum> <gün>`; on makinede: Actions, "SOCIAL ENGINE balance" |
| Geçen günlerde kaçan bir şey | `src/games/social-engine/tests/watcher.ts` |

**1. Hata avı** (önce bu)
- **Şimdiye kadar bulunan hataların türleri;** aynıları başka yerde de aranmalı:
  - *Kayıt:* bir alan kaydedilirken unutuluyor (komşularda `sim/people/npc.ts fitNpc`; yeni taşınan kim olduğunu unutmuştu). Her sistem ortasından kaydedilip açılmalı ve aynı sürmeli.
  - *Sonradan inen parça:* bir ad henüz gelmeden okunuyor ya da başka bir geç modülden aktarılıyor (`late.test.ts` bir bölümünü yakalar).
  - *Tekrarlanan bedel:* bir kural her gün yeniden işliyor ve kimse fark etmeden bütün parayı götürüyor (yasak saatinin makbuzu); uzun ölçümde bir yılın sütunu birden düşerse böyle bir şey vardır.
  - *Düzen ile dünya ayrı:* `sim/time/routine.ts` yeni bir kuralı bilmiyor (yasak, kapanan yer, grev, tatil). Her yeni kuralda "düzenle yaşayan ne yapar" diye bakılmalı.
  - *Eksi para:* `ücret <= para` karşılaştırması bedava olanı da siliyor (D10'da oyunu durduran hata buydu, `cevap.test.ts`).
  - *Takılan durum:* `career.at`, `held`, `sleepUntil`, `convo`, `paper` bir daha boşalmıyor. Rastgele düğmeye basan bir oyuncu saatlerce koşturulmalı; hiçbir hayat bir oyun gününden uzun donmamalı.
  - *Söz ile iş ayrı:* yazı "ısmarladın" diyor, para ya da saat işlemiyor (dört düğme böyle bulunmuştu).
  - *Sayfa:* uzun ad ve büyük yazı taşırıyor; WebKit'te uzun bir liste satırı sayfayı yana kaydırıyordu; bildirim, ok ve kartlar üst üste biniyor.
- **Zorlanacak hâller:** 70 yaş üstü; cezaevi, askerlik, hastane ve memleket sırasında her sayfa; iki ev, üç dükkân, beş çocuk; borç ve icra; telefon yan çevrilince; oyun arka planda bir saat kalınca; depo dolu ya da kapalıyken; iki sekmede aynı kayıt; 9, 10 ve 11 sürümlü kayıtlar.
- Her hatanın sınaması yazılır; düzeltme kaydı bozmaz.

**2. His ve görünüm** (telefonda 390 × 632 ve 390 × 844, sonra masaüstü)
- Sokak: kapı açılması, alışveriş, para, zar, seviye, veda gibi en sık yaşanan yirmi anın hareketi ve zamanlaması tek elden geçsin; azaltılmış harekette de okunur kalsın.
- Defter › Hayat: uzun listeler (mülkler, çocuklar) sağa yaslı ve iç içe; okunur bir düzen bulunmalı. Dolu bir hayatta sağ üst köşe de fazla uzuyor.
- "Nasıl oynanır" düz yazı duvarı: oyunun kendi çizimleriyle kısa ve bakılır hâle gelsin, hiçbir bilgi eksilmeden.
- Harita sayfası oyunun kendisinden daha soluk; aynı dünyanın haritası gibi dursun. Yeni semtler de bu sayfaya sığacak.
- On sekiz el oyunu ve kırk küsur sahne resmi: aynı ışık, aynı çizgi, aynı bitiş.
- Gece neonu, yağmur, kar, mevsim: eldeki motorla daha çok atmosfer; kare süresi artmadan.

**3. Akıcılık** (önce ölç, sonra değiştir; bugünkü sayılar)
- Bir oyun günü 62 ms (on iki yeni komşudan önce 47). Tarayıcı denetiminde dört kat yavaşlatılmış makinede bir hafta 3–4 saniye; sınır 5. En ağırları: yol arama (%13), `engine.ts step` (%11), dakikalık işler.
- Açılış: 75 dosya, 304 KB ilk ekran, toplam 1,57 MB (sıkışık). Yavaş telefonda hayata başlama 7,9 saniye.
- Çizimin süresi gerçek telefonda ölçülmeli; ölçüm yapılan makinede ekran kartı yoktu.

**4. Genişlemeye hazırlık** (oyuncu hiçbir fark görmez; W1'in yolunu açar)
- Haritayı doğrudan okuyan **76 dosya** var (`SPOTS`, `BUILDINGS`, `SERVICES`, `PROPS`, `W`, `H`). W1'in ilk işi bunların tek kapıdan okuması; cilada en azından okuyanlar bir yerde toplanabilir.
- `sim/play/dis.ts` bir sorunun hangi parçaya ait olduğunu altı ayrı yerde uzun koşullarla seçiyor; her yeni parça altısına da dokunuyor. Tek bir kayıt tablosu yeter.
- `ui/app.ts` 2.651, `render/renderer.ts` 1.926, `sim/player.ts` 1.400 satır: işe göre bölünsün.
- Bütün sınama 50, tarayıcı denetimi 55 dakika sürüyor. Aynı şeyi iki kere sınayanlar birleşebilir; **hiçbiri atlanmaz, gevşetilmez.**
- Aynı tohum aynı hayatı verir: bu bölümdeki değişiklikten önce ve sonra yirmi tohumun otuz günü bayt bayt aynı olmalı.

**Bitti sayılır:** aynı ölçümler bugünkünden kötü değil, çoğu daha iyi; bütün sınamalar geçiyor; bulunan her hatanın sınaması var; sabit noktalardan önce ve sonra görüntüler yan yana konmuş; eski kayıtlar açılıyor. **[Öneri]** PR'ı Claude (Opus 5.6) denetler ve yayına alır; sonra sahibi telefonunda oynar.

### C1 uygulaması ve yerel ölçüm (26 Aralık 2026)

**İncelemede.** Dayanak D10 (`2134b84`). Aynı kayıt biçimi, tek harita ve aynı mekanikler korunuyor. Çizimler kodda. Yeni resim, font veya ses dosyası yok.

1. **Hata avı.** Kayıt listesi bozuk ya da eksik olduğunda asıl hayata bakılıyor. Eski sekmenin otomatik kaydı ve kapanış işlemi yeni hayatın üstüne yazamıyor. Yer dolduğunda yarım yedek başarılı sayılmıyor. Eski mobilya, sakal ve saat kayıtları ile sürüm 9–11’den devam sınanıyor.
   Borç ücretsiz seçenekleri kapatmıyor. Eksi bakiye karttan fazladan çekilmiyor. Taksitler kuruşuna kadar tutuyor ve yeni takip eskisini silmiyor.
   Düzen kapalı yere gitmiyor. Dersler, spor salonu, son tramvay ve ücretsiz biniş elle oynanan kuralla aynı. Yıl atlaması, muayenenin bittiği dakika ve arka planda duran saat denetleniyor.
   Çocukla salıncağa gelince yakından geçen biri “Salla” düğmesini almıyor. İki parmakla yakınlaştırma ve yürüme, uygulama odağı kaybedince bitiyor. Tarayıcı turu kendi bağlantı noktasını açıyor.
2. **Görünüm ve his.** Defterde çocuklar ve mülkler ayrı listelerde. Yardımın 77 konusu oyun çizimleriyle gruplandı. Haritada adlarla işaretler birbirinin üstünü örtmüyor.
   Kapıdan vedaya hareket süreleri `motion.ts` içinde. Hareket azaltılınca metin kalıyor. On sekiz el oyunu, sahneler, mevsimler, kar, yağmur ve gece ışıkları aynı piksel ızgarasını kullanıyor.
   390 × 632, 390 × 844 ve 1280 × 720’de aynı on iki konum D10 ve C1 ile karşılaştırıldı.
3. **Akıcılık.** İlk ekranda gerekmeyen betikler ayrı iniyor. Kart listesi bir yuvayı tekrar tekrar açmıyor. Yol arama eski sırayı koruyor. Sokak, eşya ve hava çizimi her karede değişmeyen hesapları yeniden yapmıyor.
4. **Genişleme.** `district.ts` haritanın tek girişi. `dis.ts` soru yönlendirmesini tek tabloda tutuyor. Oyuncu, çizim ve arayüz dosyaları görevlerine ayrıldı. Ayrımdan önceki ve sonraki 36 sabit görüntü bire bir aynı.
   `replay.mjs` ile 1–20 tohumlarında her günün sonunda ve ölçüm kapanınca alınan **620 kayıt** bayt bayt eşleşti. Ortak SHA-256 değeri `87b9a1b5c600448de57ab9e86dbef6b02f9f9f3d6fd3a9fcbaba15f23e608327`. Bu karşılaştırma hata düzeltmelerinden sonra başlıyor.

| Ölçüm | Önce | C1 |
|---|---:|---:|
| İlk ekran / toplam JS dosyası | 26 / 75 | 4 / 12 |
| İlk ekran / toplam JS, gzip bayt | 304.257 / 1.585.817 | 285.179 / 1.563.660 |
| Yeni hayat düğmesi hazır | 1,45 sn | 1,21 sn |
| Sayfa açılışından oynanabilir hayata | 3,32 sn | 3,31 sn |
| Çizim, kare başına ortanca süre | 1,37 ms | 1,23 ms |
| Çizim, 95. yüzdelik | 3,28 ms | 2,97 ms |
| 52.003 yol aramasının işlemci süresi | 631,8 ms | 502,5 ms |
| Dört kayıt için gövde okuma / büyük JSON çözme | 32 / 40 | 4 / 8 |

Açılışta Apple M2 üzerinde Chromium, 390 × 632, piksel oranı 2, dört kat yavaş işlemci, 1 MiB/sn indirme, 80 ms gecikme, temiz önbellek ve tohum 4377 kullanıldı. Üç dönüşümlü denemenin ortancası alındı. Oynanabilir hâle gelmedeki küçük fark ölçüm oynaklığı içinde.
Çizimde üç boy ve dört sahnede üçer kez 240 kare ölçüldü. Tabloda her sahnenin üç denemedeki ortancasının on iki sahne üzerinden ortalaması var. Çizim süresi tarayıcının betiği çalıştırdığı süre. Yol aramada eşya düzeni 15 kez değişti, 958.649 yol noktası aynı kaldı.

**Uzun denemeler.** [Denge ölçümünde](BALANCE.md) 11 yolda sekizer hayat 180 gün yaşadı. Ayrıca 32 ayrı tohum beş yılı tamamladı.
Sahibinin 26 Aralık kararıyla C1 için 88 hayat yeterli bulundu. D10’un 200 tohumluk tabloları tarihçede kaldı.
WebKit’te 320 pikselde haritayı örten kovalamaca şeridi daraltıldı. “Dur” düğmesi, taksi etiketi ve muayene, tarayıcının saatiyle sınanıyor.
“Gezdir”e basınca köpek kapıya varamadan yatıyordu. Artık evden çıkmaya fırsat veriyor. Akşam altı çocuğun her biri evde ya da sokakta aranıyor ve yağmurda altısı da eve dönüyor.

**Telefonda açık kalanlar.** Gerçek iPhone’da kare süresi, Safari çubukları ve çentik, telefonu çevirip uygulamadan dönme, paylaşım menüsü ve sesin geri gelmesi. Sahibinin “Daramcık tamam” kararı bekleniyor.

---

## W1–W3 Dünyanın iskeleti

### W1 nasıl yapıldı (26 Aralık 2026, Claude Opus 5.6)

- **Semt veridir:** `world/areas/<şehir>/<ilçe>/<semt>.ts`, listesi `world/areas/index.ts`. Derleme her semti ayrı dosya yapar (örnek semt 12 KB), gidilince iner; açılış ağırlaşmaz (289 KB).
- **Yol:** iskele (var olan sefer saatleri), durak, metro, otogar (şehirler arası 6 saat, ₺65 **[Öneri]**) ve kendi aracın. İlçeler arası süreler Boardworld'ün ağından; her aktarma bir bilet (₺2,30). Kovalanan, mesaide olan, elinden çocuk tutan, üstünde iş olan yola çıkamaz; neden söylenir.
- **Daramcık uyurken:** kira, fatura, borç, dava, okul, telefon işler. Günlük düzen ve gün geçirme yalnız Daramcık'tadır; dükkâna müşteri gelmez. **[Öneri]**
- **Kanıt:** 20 tohum × 30 günün 620 kaydı bayt bayt aynı; gündüz ve gece yirmi görüntü piksel piksel aynı; `tests/gecis.test.ts` (on sınama); `tests/semt-kurallari.ts` denetçisi; `scripts/social-engine/semt.mjs` semti telefonda ve masaüstünde gezer.
- **Klasörler:** 250 dosya dokuz konuya ayrıldı; kaynağı okuyan sınamalar alt klasörleri de okur.

### W2 Kadıköy (Claude Opus 5.6)

> **[Karar]** (sahibi, 26 Aralık 2026, 20:59 ve 21:07): "ikinci semt random olmayacak. direkt kadıköy'e başlamalıydın." · "hata ve eksik olmasın. kadıköy önemli. hatta diğer semt ve şehirler de önemli. birebir aynı olamaz ama tutarlı bir
> pixel art kadıköy istanbul vesaire olmalı. oyun formatına da uygun." Uydurma mahalle bırakıldı, hiç yayınlanmadı. Kural: [SEMT_REHBERI.md](SEMT_REHBERI.md) 4. bölüm.

- **Yer:** Kadıköy'ün kendisi, kendi sırasıyla. Deniz aşağıda, Haydarpaşa solda, Moda sağda: iskele ve meydan, İskele Camii, eski hal (tiyatro), Söğütlüçeşme Caddesi ve Osmanağa Camii, Balık Pazarı ve Güneşlibahçe Sokak, Altıyol'da Boğa,
  Bahariye'de Süreyya Operası ve Aya Triada, Kadife Sokak, Moda Caddesi, Moda Sahili ve Moda İskelesi; suyun ötesinde Haydarpaşa Garı. Tramvayı kendi halkasında altı durakta işler. Yerler gerçek, 25 dükkân ve apartman ile 45 komşu uydurmadır.
- **Yapılar veridir:** `kadikoy.yapilar.ts`; taş, kubbe, külah, kemer, çatı komutları `world/plan.ts: Komut`, çizimi `render/resim.ts`. Girilmeyen yapı `Style.anit` ile bina olur, geceleri pencereleri yanar, ışık alır, kar tutar, büyük haritaya küçülmüş hâliyle girer.
- **İşler veri oldu:** `Semt.isler`. Plakçı yamağı, büfeci yamağı, sahne işçisi, etüt görevlisi; yirmi an. `world/work/jobs.ts: postOf` bir işi bulunduğun yerden gösterir: oradaysan kendi kapısında, değilsen kendi durağında ve yol süresi mesaiye ekli.
  Daramcık'ın işlerine de Kadıköy'den aynı otobüsle gidilir. Başka şehirden gidilmez; işe gitmeyen devamsız sayılır. Yol parası işverendendir **[Öneri]**.
- **Hikâyeler veri oldu:** `Semt.hikayeler` (`world/areas/hikaye.ts`), kurallar `sim/people/semthikaye.ts`. Yedi buçuk, Raf dediği sahne, Dayının dükkânı, Son tren, Gürültü defteri: on beş sahne, on beş son.
- **Günü:** `Semt.gunu`, `sim/semtgunu.ts`. 3 Haziran akşamı boşta olan herkes Altıyol'a çıkar; hanın saati yılda bir kez doğruyu söyler.
- **Tramvay her yerin kendi hattı:** `Taslak.hat`, `sim/street/tram.ts`. Vapur da iskelesi olan her yere yanaşır.
- **Yürümek:** aynı ilçenin yerleri arasında `yaya` kapısı. Daramcık'tan rıhtım boyunca on sekiz dakika, bilet yok.
- **İbadet, sözler:** `Semt.ibadet` ile caminin ve kilisenin kapısı çalışır; `Semt.bilir` ile vapur, martı, lodos sözleri Kadıköylülerin de ağzındadır.
- **Haber:** gitmemiş oyuncuya Daramcık Postası bir kez yazar; haftada en çok bir yer.
- **Kayıt:** yeni alan yok. İşi başka yerde olan bir hayat açılırken oranın dosyası beklenir; hat yoksa oyun onsuz açılır, bozulmaz.
- **Kaynak:** düzen ve yapılar ansiklopedi maddeleri, tramvay durak listesi ve açık lisanslı fotoğraflara bakılarak kuruldu. Haydarpaşa: ana hat Ocak 2012'de, banliyö 19 Haziran 2013'te durdu; Son tren hikâyesi buna uyar.
- **Kanıt:** `tests/kadikoy.test.ts` (dokuz sınama: bir ay orada çalışıp burada oturmak, her anın her yolu, her hikâyenin her sonu, 3 Haziran, yürüyüş), denetçiye iş, hikâye, gün, hat, yapı ve ibadet kuralları, `scripts/social-engine/semtler.mjs` (telefonda ve masaüstünde yaşanan bir sabah).
- **Son bakışta düzelenler:** başka semtte bir odaya girince çizim duruyordu (duvar rengi yalnız Daramcık'ın odalarında vardı); dükkânların saatleri yanlış yazılmıştı; dışarıdan gelenlerin arabaları Daramcık'ın yerlerine, burada binaların içine park ediyordu
  (`Taslak.park`); 320 × 568'de haber şeridi düğmenin üstüne biniyordu. Dördünün de sınaması var.
- **Diğer yerler için kurulan:** `semt-yeni.mjs`, `semt-bak.mjs`, `tests/semtler.test.ts` (listedeki her yer: işlerin anları, hikâyelerin yolları, iki gün sohbet), sayfada her yerin kısa turu, `Kayit.otogar` (her şehirde bir yer), [YERLER.md](YERLER.md).
- Kiralık evler, tayfa ve karakol W3 ile eklendi. Kapalı yapıların içi (opera gecesi, sahne) sonra **[Öneri]**.

### A1–A5 Diğer yerler (ChatGPT Codex Astra 6.3 Ultra) [Karar]

> (sahibi, 26 Aralık 2026, 21:37) "iyi olmuş kadıköy fena değil. daha iyileştir. … astra aynı formatta diğer şehir ve semtleri halletsin sen gerekli altyapıyı falan kurduktan sonra. asıl harita ve görsel yükü astraya verelim.
> astra görsel üretme konusunda daha hızlı. ama astra formattan dışarı çıkmasın ona göre talimatı verelim."

- **Astra:** haritalar, yapılar, eşya, ışık, komşular, sözler, işler, hikâyeler. Yalnız yerin kendi dosyalarında. **Claude:** altyapı, denetim, cila, oynama, yayın; Kadıköy'de öğrenileni rehbere yazmak.
- **Hangi yerler, hangi sırayla:** [YERLER.md](YERLER.md). Otuz ilçenin adı, kimliği, ön eki, denizi, tanınacak yapıları ve 2017'de farklı olanları orada. A1 Çankaya tek başına gelir; onaydan sonra A2 Ankara'nın kalanı, A3 İzmir, A4–A5 İstanbul.
- **Nasıl:** [SEMT_REHBERI.md](SEMT_REHBERI.md). `semt-yeni.mjs` boş yeri kurar, `semt-bak.mjs` denetler, biçimin dışına çıkılmışsa söyler, iki gün yaşar ve sekiz resim çıkarır.
- **Kabul:** `semt-bak` üç satırda "tamam" der; `gecis`, `semtler`, `sim` sınamaları ve GitHub yeşil; orayı bilen biri resimlere bakınca en az altı yeri tanır; boş, bozuk ya da başka yere benzeyen köşe yok. Claude oynar, düzeltir, yayınlar.
- **A1 Çankaya:** Kızılay'ın kendisi; Güvenpark ve anıtı, Atatürk Bulvarı, Sakarya ve Konur sokakları, Kocatepe, yukarıda Kuğulu Park, ufukta Atakule. Memurluk, dershane, avukatlık; akşam beşte boşalan cadde, kuru ayaz; sıra, evrak, tanıdık. Sabah 08.30 ile akşam 17.30 arası başka, sonrası başka.
- Satılık ve kiralık ev yazılmaz (altyapısı W3'te gelir ve aynı dosyaya eklenir).

**W1 Bölge altyapısı (ilk plan).** Oyuncu hiçbir fark görmez. `world/map.ts` tek harita olmaktan çıkar, `AreaDef` listesinin ilk satırı olur (tasarım yol
haritası 6. bölümde). Sıra:
1. `SPOTS`, `BUILDINGS`, `SERVICES`, `PROPS`, `W`, `H` okuyan bütün dosyaları say; her biri `area(w)` üzerinden okusun.
2. Kaydın içindeki yer kimlikleri `daramcik/…` olur; `bringForward` eskisini çevirir.
3. Zar akışı bölgeye bağlanır (`areas[id].rng`); Daramcık bugünkü akışı sürdürür.
4. Çizim ve yol bulma önbellekleri bölge değişince boşalır (`path.ts: known`, `renderer.ts` kaynakları).

Kanıt: 20 tohumun 30 günü kuruşu kuruşuna aynı; 12 sabit noktadan görüntü aynı; hız bugünkünden kötü değil.

**W2 İlk yolculuk.** Kadıköy'ün kendisi (yukarıda). Uyuyan mahalle günde bir kez özetle ilerler; dönünce aradaki günler kurallarla kapanır ve biri olanı anlatır.

**W3 Taşınma ve mülk.** Emlakçıda ilçe karşılaştırması: kira, yol, iş, komşu. Taşınma günü yaşanır (kamyon, veda, yeni kapı). Ne gelir, ne kalır, ne
kopar: yol haritası 7. bölüm. Uzaktaki mülk telefondan yönetilir; müdür ve kiracı insan gibi davranır. Aranma, ün ve itibar **ilçeye göre** ayrı tutulur,
dosya her yerde aynıdır. Arsa burada yerini bulur: Şile.

**W3 nasıl yapılıyor** (**[Öneri]**). Üç ayrı yayın; her birinden önce Daramcık'taki yirmi hayatın 620 kaydı bayt bayt aynı kalmalı.

1. **W3a Taşınmak: bitti** (26 Aralık 2026). Kod: `sim/family/tasinma.ts`, sözler `world/family/tasinma.ts`, resimler `ui/family/tasinma.ts`.
   - **Nereden:** Emlakçı Nevzat gidilmiş her yerin kiralıklarını gösterir: fiyat, işine kaç dakika, kamyonet. Başka yerde en ucuz evin kapısındaki kâğıt aynı işi görür; oradan Daramcık'a dönülür ya da aynı yerde başka eve geçilir.
   - **Kira:** Daramcık'taki beş boyun kirası × ilçenin `kira` katsayısı (`world/turkiye.ts`) × yerin kendi `kat`ı (Kadıköy'ün ortası 1,2 **[Öneri]**) × yılın düzeyi. Kamyonet: aynı ilçe ₺300, şehir içi ₺450, başka şehir ₺1.800 **[Öneri]**.
   - **Gün:** imzadan sonraki sabah dokuzda kamyonet kapıda. Üç an: taşıma, kapıda vedalaşan, yeni kapıdaki komşu. Evde olmayanın eşyası onsuz taşınır, bir kutu düşer. "Haftaya gelirim" diyen iki haftada gitmezse bilinir.
   - **Ne gelir:** eşya, para, borç, dosya, telefon, eş ve çocuk (araları 35'in altındaysa eş gelmez, taşınma olmaz; eşin işi yerinde kalır, duraktan gidip gelir). **Ne kalır:** dükkân, okul, tayfa, mülk, dostlar. Başka şehre taşınan işinden ayrılmış olur.
   - **Orada yaşamak:** kira oranın ev sahibine (Kadıköy'de Huriye Hanım, `Semt.evSahibi`), elden ya da telefondan; üç kira gecikirse oranın bodrumuna inilir. Günlük düzen ve gün geçirme evin olduğu yerde çalışır. Kendi evi Daramcık'ta olan geri taşınabilir.
   - **Teknik:** `home.semt?`, `tasin?`; ikisi de yoksa her şey eskisi gibi. `world/map.ts: homeOfTier` evin yerini bilir (`evKur`), altmış okuyan değişmedi. `sim/yer.ts: evdenUzak` ile `disarida` ayrıldı.
   - **Kanıt:** 20 hayatın 620 kaydı bayt bayt aynı; `tests/tasinma.test.ts` (dokuz sınama); 37 türlü hayat taşındı, on sekizer gün Kadıköy'de yaşadı, çökme yok, zamanın yüzde altmış ikisi kendi evinde; `scripts/social-engine/tasinma.mjs` günü telefonda baştan sona yürür.
   - Yolda bulunan: mahalle kartının "iki ucunu gör" satırı, duvar resminin balığı ve pazar fotoğrafı başka semtte de sayılıyordu; düzeldi.
2. **W3b Uzaktan mülk: bitti** (27 Aralık 2026). Kod: `sim/money/uzak.ts` (ilanlar), `sim/money/mudur.ts` (müdür), sözler `world/money/uzak.ts` ve `world/money/mudur.ts`.
   - **Ne satılık:** görülmüş her yerde beş boy daire. Kimliği `ev.<yer>.<boy>`; fiyatı Daramcık'taki aynı boyun fiyatı × ilçenin `satis` katsayısı × yerin `kat`ı. Yeni yer eklenince ilanları kendiliğinden gelir, dosyaya bir şey yazılmaz.
   - **Nerede:** Nevzat'ın masasında "Başka yerler": her yer tek satır, tek düğme; kendi sayfası `semtev:<yer>`. Otuz yer olunca da masa kısa kalır. Gidilen yerde en ucuz evin kapısındaki kâğıt da aynı işi görür.
   - **Ne yapılır:** peşin ya da krediyle alınır, telefondan kiraya verilir, usta çağrılır, tadilat yapılır, satılır, içine taşınılır (kamyonetle). Kendi elinle tamir için kapısına gitmek gerekir. Uzaktayken merdivende olan sana anlatılmaz.
   - **Müdür:** kiranın yüzde sekizi **[Öneri]**. Üç kişi, üç huy: Nezih Bey dürüst ama yavaş, Şermin Hanım çabuk ama sert, Cüneyt sevimli ama fişleri şişman. Boş yeri kiralar, ustayı yollar, geciken kirayı ister, kiracıya senin yerine cevap verir, ayın ikisinde hesap yazar.
     "Defteri göster" dersen Cüneyt yakalanabilir (Zihin zarı); dürüst olana çok sorarsan anahtarı bırakır. Tadilat ve satış sende kalır.
   - **Bulunan:** banka oturulan evi satınca oyuncu başka semtte de olsa evi Daramcık'a düşüyordu; artık aynı yerde bodrum kiralanıyor.
   - **Teknik:** `Property.tier?` ve `mud?`, `player.mudur?`. Şile'deki arsanın kapısı, Şile yazılınca (A5) gelir.
   - **Kanıt:** `tests/uzak.test.ts` (beş sınama; üç müdürün her biri 150 gün), `scripts/social-engine/uzak.mjs`; Daramcık'taki yirmi hayatın 620 kaydı bayt bayt aynı.
3. **W3c Her yerde ayrı ad: bitti** (27 Aralık 2026). Kod: `sim/street/yeradi.ts`.
   - İtibar, tanınırlık ve aranma bulunduğun yerindir. Giderken orada kalır, dönünce yerinde bulunur. Yeni yere aynı şehirde adının beşte ikisi, aranmanın yarısı gider; başka şehre daha azı **[Öneri]**. Yokken aranma günde 1,6 düşer. Orada karıştırdığın iş eve de gelir.
   - Sicil, dava, borç, kredi notu her yerde aynıdır. Defter'in Ben sayfası her yerdeki adını söyler; hayatın sonunda en iyi adın anlatılır.
   - Eski kayıt Daramcık'taki adını aynen korur (`areas[…].ad?`). Kanıt: `tests/yeradi.test.ts`; 620 kayıt bayt bayt aynı.
4. **W3d Yerin kendi köşesi: bitti** (27 Aralık 2026). Veri: `Semt.kose?` (`world/areas/kose.ts`), kurallar `sim/crime/yerkose.ts`. İsteğe bağlıdır; yazılmamış yer köşesiz kalır, bir şey bozulmaz.
   - **Kadıköy:** Kadife köşesi, Listeciler, reisleri Listeci Kürşat. Akşam altıdan gece ikiye iki kişi durur; yerde kendi işaretleri vardır.
   - **Tanışmak:** selam, bir tur çay, iki saat kapıda durmak (₺170 **[Öneri]**). Aranız iyiyse o semtin dar sokağında önün kesilmez.
   - **Köşeyi istemek:** racon 12 ister, reisle kavgadır. Kazanınca haftada ₺340 × ilçenin geçim katsayısı **[Öneri]**, tayfanın kasasına. İki kişi bekletmek haftada ₺190.
   - **Geri gelirler:** bir gün önceden haber yollarlar. O akşam orada olmayan köşeyi kaybeder; bekletilen ikisi bazen tutar. İstenirse geri verilir, araları düzelir.
   - **Bulunan:** Daramcık'ta köşesi ya da adı olan oyuncu başka semtteyken oyun durabiliyordu (esnaf listesi o anki haritaya bakıyordu). Düzeldi; tayfası olan 37 türlü hayat on altı gün Kadıköy'de yaşadı, çökme yok.
   - Kanıt: `tests/yerkose.test.ts` (beş sınama), `scripts/social-engine/uzak.mjs`.
5. **W3e Şube ve karakol bitti** (27 Aralık 2026).
   - **Yer ve bedel.** Daramcık’ta kurulmuş bir dükkânın varsa Kadıköy’de Saatli Han’a git. Giriş katındaki tezgâhta 08.00–20.00 arasında bir müdür seç. Bir müdür iki iş tutamaz. Dersi bizzat verdiğin stüdyo bu yüzden şube açamaz.
   - **Teklif** demirbaş, ruhsat, bir kira kadar usta ücreti ve on günlük işletme parası içerir. Öğleden önce anlaşırsan yarın, sonra anlaşırsan öbür gün 07.00’de ustalar çıkar. Yedi iş kolu ana dükkânın fiyat, saat, gün ve üretim kararlarına uyar. Kasa, mal alımı ve müşteriler ayrıdır.
   - **[Öneri]** Nezih’in taban maaşı ₺1.700, Şermin’in ₺2.100, Cüneyt’in ₺1.450. Kira ilçeye, ücretler yıla uyar. Şube sabit giderlerini, sattığı malın maliyetini ve pozitif farkın %15’ini her akşam 23.55’te düşer. Siftahı yapan komşu seni hatırlar, semtte itibarın artar.
   - **Dükkân › Şube.** Yatırınca varsa açık kapanır ve beş günlük para eklenir. Çekince beş günlük para kasada kalır. Kasa tükenince saat durur. Yeni sermayeyle ertesi sabah iş başlar. Şube kapalı kaldığı günlere geriye dönük satış yazmaz.
   - **Fişler.** Son sayımdan dört gün geçince her gün talep %2,5 düşer, en çok %35. Günde bir kez yerinde sayım on dakika ve iki enerji götürür. Şişirilmiş gider bir kez geri alınır. Şube devrinde kasa ve yarım demirbaş hesaplanır. Ana dükkânın devri, iflas ve miras tüm şubeleri kapsar.
   - **Kadıköy Polis Merkezi.** Menekşe Apartmanı’nın yanındadır. Teslim olmak, yakalanmak, gözaltından çıkmak ve çekilen aracı almak burada olur. Dosya, sabıka ve duruşma seninle gider. Karakolsuz semt için Daramcık’ın eski yolu durur.
   - **Kanıt.** `tests/sube.test.ts`, `tests/sube-yol.test.ts`, `tests/karakol.test.ts`, `tests/ties.test.ts`, `scripts/social-engine/sube.mjs` ve `karakol.mjs`. W3e’ye özel ölçümler [BALANCE.md](BALANCE.md) içinde.
   - **Karşılaştırma.** Daramcık’ın 620 kaydı değişmedi. Taşınan 45 hayatın hepsi bir ay sonra döndü. Kayıtlar 135 kez açıldı. İki oynanabilir semt aynı ilçede olduğundan ilçeler arası yol karşılaştırması örnek semtle yapıldı.
   - **Taşınırken bulunan hata.** Sahiplenilen kedi ve köpeğin adı kayıtta kalsa da kendileri eski semtte kalabiliyordu. Artık ev değiştirirler. Eski kayıtlar da açılışta düzeltilir.
   - **Uzun sınamalar.** 1.100 hayatta 7.554 işlemci saniyesi, 155.474 eylem ve 24.232 kayıt işlemi. 200 hayat × 14 günde saatin durması gereken 7.041 olaydan kaçan yok. Tarayıcı deneyi artık dövüş gecesinde kararın ekrana gelmesini bekler. Pertan ile Şahin konuşurken Kömür araya girerse önce köpeğin, sonra yaklaşınca konuşanın düğmesini arar.
   - **Yedi oyun taraması.** TC SIM ve Boardworld’de işletme giderleri, Racon ve ADDICTED’da polis ile bölge ilişkisi incelendi. [The Sims](https://help.ea.com/en/articles/the-sims/the-sims-4/how-to-set-up-a-small-business/) çalışan yönetimi ve [Sanalika](https://play.google.com/store/apps/details?hl=tr&id=air.com.oyunstudyosu.sanalika.mobile) kafe işletmeciliği için fikir verdi. [GTA VI](https://www.rockstargames.com/VI/only-in-leonida/cal) tanıtımı yalnız karakter ve yer anlatımı için okundu.

**K1 Kaybolanlar Kulübü: bitti** (26 Aralık 2026). Yalnız Kadıköy'de. Veri: `world/areas/kulup.ts` (biçim), `world/areas/istanbul/kadikoy/kulup.ts` (içi). Kurallar `sim/play/kayip.ts`, resimler `ui/play/kayip.ts`.
   - **Nerede:** Köpük Çamaşırhane, Şifa Sokak. Gündüz çamaşırhanedir (₺9 **[Öneri]**, kırk dakika, üstün temizlenir). Gece 23.30–02.30 arası yedinci makinenin camı yanar; önünden geçen iki kişinin konuştuğunu duyar. Harita, kapı paspası ve liste bir şey söylemez.
   - **Nasıl girilir:** üç ayrı gece cama kulak dayanır; dördüncü gece kapak açılır, Zübeyde Abla sorar: "Ne kaybettin?" Beş cevaptan ikisi zar ister. Tutmayan ertesi gece yeniden dener. Verilen cevap günler sonra içeride geri gelir.
   - **İçeride:** saat yazmaz ("··:··"). Nevra (eski haritacı) ile Vecdi Abi (vapurların kayıp eşyası) mikrofonda; her gece semtten üç kişi koltukta. Kırmızı lamba sönünce herkes çıkar.
   - **Yayın:** gecede bir, üç arayan. On altı arayanın hepsi aramadan kimse ikinci kez aramaz. Dinleyen sayısı büyür; arayanın sonu günler sonra telefona düşer. Para yoktur; moral, sosyallik, biraz itibar.
   - **Üçüncü hat:** her gece çalar, kimse konuşmaz. Üç gece sonra kim olduğu anlaşılır. Adını yayında söylemek hikâyeyi kötü bitirir; söylemeyen bir gece onu kapıda bulur (iki iyi son).
   - **Kayıp rafı:** on iki eşya, on iki komşu. Biri alınır, sokakta sorulur: "Bu senin mi?" Yanlış kişi de bir şey söyler.
   - **Beş basamak:** kapının önündeki, 41 numara, müdavim, mikrofon, bulunmayan.
   - **Teknik:** `Building.gizli` (kimseye söylenmeyen yer: saatleri, paspası, soygunu yok, kapısı itilince açılmaz) ve `ic` (içeriden adı); `Resim.arka` (odada oturanın arkasında kalan resim); `player.kayip?`. Kadıköy'e daha önce gitmiş hayatlara iki yeni komşu kendiliğinden gelir (`gecis.ts: tamamla`).
   - **Kanıt:** `tests/kayip.test.ts` (dokuz sınama), `scripts/social-engine/kayip.mjs` (telefonda baştan sona); Daramcık'taki yirmi hayatın 620 kaydı bayt bayt aynı.

**Kanıt:** taşınıp bir ay yaşayan 45 türlü hayat; işi, davası, borcu, okulu, evcil hayvanı olan taşınınca hiçbir şey havada kalmaz; geri dönüş; eski kayıt; telefonda ve masaüstünde taşınma günü; denge: ucuz ilçede oturup pahalıda çalışmak yolu hesaba katınca Daramcık'tan en çok yüzde on kârlı.

---

## V1 Araçlar

**Durum: bitti (27 Aralık 2026, Astra; denetim ve yayın Claude).** Daramcık, Kadıköy ve Çankaya’da çalışır.

- **Sürüş.** Gövdenin uzunluğu, genişliği ve yönü çizimle aynı. Duvara, tezgâha, park eden ve hareketli araca çarpar. Eski kayıtta iç içe duran araçlar uzaklaşabilir. Çubuk yönü gösterir. Shift veya Fren ile durulur, basılı tutunca geri gidilir. Yağmur ve kar tutuşu azaltır.
- **Yer.** Kamera kutuları Daramcık’ta. Postadaki ceza nereye gidersen gelir. Kadıköy’de Moda Caddesi’nde pompa ve usta var. Çekici bulunduğun semte bakar. Çalınma haberi aracın kaldığı semti söyler.
- **Otobüs.** Seferin saati tohum ve duraktan gelir. On dakikada bir kalkar, iki dakika kapı açar. Kaçıran sonrakine biner. İki semt arasında yol 12 dakika ve tek bilet ₺2,30. 65 yaşından itibaren ücretsiz. Kart ücreti ikinci kez kesilmez. Yolcu koltuğunu verebilir. 07.00–09.30 ve 17.00–19.30 arasında ayakta kalır.
- **Dolmuş ve taksi.** Dolmuş aynı duraktan 8 kişiyle kalkar. Ücret ₺3,50. Para üç el değiştirir. Son dört dakikada seslenince ilk fırsatta durur. Dama her iki semtten çağrılır. 2017 başlangıç tarifesinde mahalle içi ₺8,75, öbür semte ₺17,50.
- **Trafik.** Şeritler yerin kendi dosyasındadır (`plan.trafik`; Daramcık’ınki `sim/street/akis.ts`). En çok üç sivil araç şeridini izler, yavaşlar, kaldırıma yanaşır ve yeniden kalkar. Yayaya, önündekine, tramvaya ve görevdeki araçlara yol verir. Beklemeler kayda yazılmaz.
- **Kaza.** Hız farkı hasarı belirler. Tutanak kusuru ve sigortanın karşıladığı kısmı gösterir. Alkollü sürüşte sigorta ödemez, ceza kesilir ve araç çekilir. Kaçanın masrafına polis takibi eklenir. Çocuklar kaza sahnesine girmez.
- **Bakım.** Lastik, fren ve akü kullanıldıkça eskir. Telefonda durumları görülür. Mevcut tamire bakım dahildir. Bisiklet ₺240, yakıtsız ve aküsüz. Telefon › Araç’tan sokakta teslim alınır. Yüz karo pedal 2,5 enerji götürür.
- **Komşu.** Araba veya panelvandayken Telefon › Araç’tan tanıdığın bir yetişkini alıp bırakabilirsin. O da rica edebilir. Durakta arabası olan bir tanıdık bazen seni davet eder. İçmişse uyarı teklifin yanında görünür. Reddetmek serbest. Sohbet yolculukta, varış öteki durakta.
- **V2 ile sınır.** `w.yolda.how` için V1 değerleri `durak`, `dolmus`, `taksi`, `araba:<araç no>`, `misafir:<komşu kimliği>`. Mevcut diğer ulaşım değerleri korunur. `ui/yolculuk.ts` yalnız yazı ve seçimleri gösterir. Karartma ekranı, geçiş çizimleri, metro ve semtler arası tramvay V2’ye aittir. V1 yalnız sokakta durağa yaklaşan otobüsü çizer.
- **Sınama.** `tests/vehicle-*.test.ts`, `tests/akis.test.ts` ve `tests/taxi-places.test.ts`. Sayfa turunda `arac,misafir,taksiyol,akis,fren,kaza,bakim,yolcu,bisiklet` var. `arac-gor.mjs` iki semti sabit saatlerde gündüz, yağmur ve gece gösterir. Kayıt sürümü ve anahtarı değişmedi.

## V2 Yolculuk

**Durum: bitti (27 Aralık 2026, Claude).** Sahibinin sözü **[Karar]**: "ayrıca tramvay, metro seferlerini ekle … sadece gerçek hayattaki tramvay ve metro hatlarını ekleyin. metro durağını inşa etmeye gerek yok ama metro kullandığın zaman 'metro animasyonu geçişi' oynatsın oyun. tramvayda da … otobüste de … takside de … araba için de eğer sen araba kullanıyorsan farklı animasyon geçişi olsun, eğer sen birinin arabasına misafir olarak binersen farklı."

- **Hatlar** (`world/ulasim.ts`). Yalnız gerçek olanlar, duraklarıyla, sırasıyla. **27 Aralık 2026'dan beri Aralık 2026'daki ağ [Karar]:** üç şehirde 37 hat ve servis; metro, tramvay, füniküler ve banliyö (Marmaray, B2, Başkentray, İZBAN); hepsi ilk günden açık (kaynaklar dosyanın başında). Takvim ve fiyatlar 2017 kaldı.
  Oyunun bir yeri `istasyon` yazınca aralarındaki tren kendiliğinden çalışır; yol en kısa olandır, aktarma 6, iki durak arası 2,1 dakika sayılır. Tek bilet ₺2,30, her ek trene yarısı, 65 yaşından sonra ücretsiz. Gece sefer yok.
- **Nereden binilir.** Haritada metro kapısı varsa oradan (Kadıköy, Kızılay). Yoksa otobüs durağından: Daramcık’tan sekiz dakika yürüyüp Ayrılık Çeşmesi’nden M4 **[Öneri]**.
- **Sahneler** (`render/yol/`, ekranı `ui/street/gecit.ts`). Metro (peron, kapılar, tünel, hat şeridi), tramvay (eski ve yeni), otobüs, dolmuş, taksi (arka koltuktan, sayaç işler), kendi araban (direksiyon), motor (gidon), komşunun arabası (karşıdan, ikiniz konuşurken), vapur, şehirler arası otobüs, yürüyüş, taşınma kamyonu.
  Saat, hava, mevsim, şehrin silüeti, senin görünüşün, aracının rengi ve yoldaki komşular gerçektir. Resim dosyası yok. Bir sahne 5–7 saniye; otobüs, dolmuş ve komşunun arabasında V1’in seçimleri üstte durur ve kendi hızında gider.
- **Saat resme uyar.** Yolculuk kaç dakikaysa oyun saati sahne bitince oraya varacak hızda akar. **Geç** (dokun, boşluk, E, Enter) kalanı bir anda geçer. Hareketi azalt açıksa tek duran resim. Kural yazılmaz, kayda bir şey girmez; zar da atılmaz.
- **Kayıt.** `World.yolda` isteğe bağlı `nerden`, `ray { hat, renk, d }` ve `tl` aldı. Sürüm 11 ve anahtarlar aynı.
- **Düzelen hatalar.** İlk kez gidilen yere otobüsle ya da metroyla gelen iskeleye bırakılıyordu: kapı artık varışta, nasıl gelindiğine bakılarak seçilir (`gecis.ts: inilen`). Kadıköy’de motor park yeri trafik şeridine taşıyordu; şerit kısaldı, denetçi bunu artık her yerde sınar.
- **Banliyö** kendi sahnesiyle gelir (gök altında, iki kapılı uzun tren). Boğaz'ın iki yakası Marmaray'la bağlandı.
- **Sınama.** `tests/ulasim.test.ts`, `tests/akis.test.ts` (üç yer), `tests/semt-kurallari.ts` (istasyon, şerit), sayfa turunda `gecit` (on iki sahnenin onu, dar telefon, yan telefon, masaüstü, hareketi azalt).

## M1 Yerin mekânları

Sahibinin sözü **[Karar]** (27 Aralık 2026, 16:23): "her şehir ve semte uygun olarak oyun mekaniklerini yerleştir. social engine çok seçenekleri olan bir oyun. daramcık'ta her şey var. diğer semtlerde her şey olmak zorunda değil. her semt ve şehre uygun seçenekleri yerleştir. … mesela fatih'te amhane olmaz … pavyon var ankarada önemli detaylardan. istanbul ve izmir pavyon bulundurmaz sevilmez daha çok gece kulubu olur."

- **Ne nerede olur** (`world/areas/mekan.ts: UYGUN`). Otuz iki ilçenin her biri için olanlar, asla olmayanlar ve içki olup olmadığı. Denetçi zorunlu tutar. Pavyon yalnız Çankaya ve Altındağ'da; Fatih, Eyüpsultan, Üsküdar, Ümraniye, Keçiören ve Sincan'da içkili yer yok. Fikirler: [YERLER.md](YERLER.md), "Her yerin hayatı".
- **Biçim.** Otuz dört tür (son üçü İstanbul için: kapalı çarşı, Boğaz turu, tribün; kendi oyunları A4'te). Bir mekân semtin kendi `<kimlik>.mekanlar.ts` dosyasında veridir: kapısı, saati, günleri, giriş parası, karşılama sözleri, iki-altı işi (süre, para, enerji, zar, yanındaki komşu, ne oldu, ne bıraktı), ertesi günün dedikodusu. Kapı `services` içine `mekan:<kimlik>` diye kendiliğinden girer; haritada adı ve simgesi vardır.
- **Kural** (`sim/play/mekan.ts`). Açık mı, paran, gücün, yanındaki orada mı; içeride o akşam kimler var (yaşına göre), onlarla tanışılır. Altı ayrı akşamdan sonra müdavimsin, hesap onda bir iner. Yeni şans `rng2`'den.
  Türün kendisi ekler: kulüpte pist (elle oynanır), içkili yerde kadeh, hamam ve kaplıcada temizlenmek, sandalda kürek (elle), bisiklette tur, lunaparkta balon (elle), sahada pota (elle), pazarda erzak (17.30'dan sonra yarı fiyatına), halde gece kasa taşımak, sanayide dörtte bir ucuz tamir.
- **Pavyon.** Masa açılır; şişe, peçeteyle istenen şarkı ve masaya oturan hesaba yazılır, kimse rakam söylemez. Hesabı fısıldatabilirsin. Kalkarken şişmiş gelir (çok içtiysen daha çok, sorduysan ve müdavimsen daha az): öde, itiraz et, bir isim söyle, deftere yazdır ya da merdivene koş. Masayı bırakıp gitmek de deftere yazar.
  Defterdeki borç üç günde bir onda bir artar, kapıdaki adam görünür, itibar iner; borç kapanmadan masa açılmaz. Masaya oturan yetişkindir ve işindedir; her gece biraz daha anlatır, bir gün kendi bürosunu açar. Evde biri varsa kulağına gidebilir. Açık sahne yok.
- **İçerisi görünür** (`ui/play/mekan.ts`). On sekiz iç mekân kodla çizilir; dışarıdaysa sokaktaki kendi çizimi, o saatin göğüyle. İçindeki insanlar o akşam orada olan komşulardır.
- **Gün planı.** Günlük düzeni açık olan, boş vaktinde günde bir kez ucuz bir mekâna kendi yürür. Pavyona ve kulübe kendiliğinden gitmez.
- **Yazılanlar.** Çankaya (altı), Kadıköy (altı), Ankara'nın yedisi (46) ve İzmir'in sekizi (58): 116 mekân.
- **Yol sözü.** Yerin `yolda` sözleri, oraya giden otobüste, dolmuşta, trende ve vapurda duyulur.
- **Denetçiye eklenen.** Ağacın, çizimin, tabelanın ya da lambanın örttüğü sokak levhası; birden çok camlı kubbe; meydana sığmayan taş deseni; ibadet tezgâhı olmayan yer. Meydan için beş desen.
- **Kayıt.** `Player.masa?` ve `done` içinde `mk…` sayaçları. Sürüm 11 ve anahtarlar aynı.
- **Bırakılan [Öneri].** Hipodromda bahis (Buca gelince Ganyan'ın kuralıyla), kulübe ve meyhaneye biriyle sözleşip gitmek, mekânda çalışmak.
- **Sınama.** `tests/mekan.test.ts` (her yerde her kapı, her iş), sayfa turunda `mekan`.

## A2 ve A3 Ankara ve İzmir

**Durum: bitti (27 Aralık 2026; yazan Astra, denetleyen ve cilalayan Claude).** Ulus, Keçiören, Yenimahalle, Mamak, Etimesgut, Sincan, Gölbaşı; Konak, Karşıyaka, Bornova, Buca, Bayraklı, Balçova, Karabağlar, Gaziemir. 428 bina, 549 komşu, 104 mekân, 60 iş, 69 hikâye.

- **Nasıl bakıldı.** Her yerin yapıları, akşamı, mekân kapıları ve sözleri tek tek; kurallar, iki günlük hayat, her tezgâh, her iş ve her hikâyenin bütün yolları denetçiyle.
- **Denetimde düzelenler.** Örtülen on dört levha; dükkân adını örten yedi tramvay durağı; gece gündüz gibi parlayan altı büyük kutu; kemerli pencerelerin gece dört köşe yanması; Buca'da hiç çizilmeyen kemerler; üstü boyanmış iki yazı.
- **Görünüm.** İzmir'in caddelerinde yeni, uzun tramvay (`Hat.yeni`); kırmızı nostaljik araç Kadıköy'de kaldı. Sokak levhalarına küçük lamba. `Resim.isiyan`: gece çizilen ne varsa yalnız o parlar.
- **Denetçiye eklenen.** Fener ve bayrak ipi arkasındaki levha, tramvay durağının örttüğü tabela, resimde üstü boyanan yazı. `scripts/social-engine/levha-bak.mjs` bütün levhaları sayfada harf harf okur.

## M2 Semtin kendi oyunu

**[Karar]** (sahibi, 27 Aralık 2026, 18:34): "ghetto semtlerin atmosferi de olur. çeteler falan orada. mekanikleri daha iyi olur oyunun komple. her semtin kendi özel mekanikleri, özellikleri ve seçenekleri olacak böylece."

Her yerin **yalnız kendinde olan** bir mekaniği olur; komşusunun boyanmışı değildir. **Daramcık istisnadır [Karar]** (18:40): "daramcık hariç. daramcık'ta her şey olacak. daramcık özel mahallemiz." Buradaki her mekaniğin Daramcık'a uyan bir hâli de olur. Sıra **[Öneri]**: önce sokağın kanunu, sonra Adalar, sonra kalanı semtler geldikçe.

1. **Racon mahalleleri. Yazıldı** (`sim/crime/racon.ts`, `world/crime/racon.ts`). Karagümrük ve Gaziosmanpaşa; hafif hâli Ulus, Mamak, Karabağlar; Daramcık'ta kıraathanede akşam beşten sonra Ketenciler ile Bulutlar arasında. Masada bir mesele çözülür (akılla, çayla ya da masaya vurarak), söz götürülür (olduğu gibi, yumuşatarak, sertleştirerek), alacak istenir ya da cepten kapatılır, gergin gecede araya girilir, bir yanda durulur ya da ışık söndürülür. Gerilim günü gününe değişir. Her iş polisin ilgisini, yarayı ya da borcu yanında getirir; dört işten sonra "Bu işlerden elini çek" açılır, bir ay kimse çağırmaz. Yöntem öğretilmez, çocuk karışmaz.
2. **Adalar. Fayton yazıldı** (`sim/play/ada.ts`, `world/play/ada.ts`). Adada motorlu araç yürümez: yolda fayton, kıyıda bisiklet (`akis.ts: neyle`). Duraktan küçük ya da büyük tur; yirmi yerlik defter; araba paylaşılır, yokuşta inilip yürünür; Boncuk adlı at havuçla tanır. Takvim gerçektir: 20 Aralık 2019'da ahırlar karantinaya girer, 2020 kışında atlar gider (Boncuk çiftliğe yollanabilir ya da vedalaşılır), 28 Haziran 2020'de sessiz elektrikli araçlar başlar. **Ada köşkü** `adl.kosk` özel mülktür, içinde kalınır.
   - **Geceyi dışarıda geçirmek (her semtte):** son sefer gidince kapı sayfasında "Geceyi burada geçir" çıkar: oda (fiyatı ilçenin kirasına göre; adada yazın pahalı), o semtteki kendi yerin (daire ya da yatağı olan özel mülk, `yatak: true`) ya da bank (bedava; az dinlendirir, bazen cepten eksilir).
3. **Kapalı çarşı ve müzayede. Yazıldı** (`carsi`: Eminönü, Sultanahmet, Balat; Daramcık'ta pazar günü hurdacının önünde). Tezgâhta her gün üç parça. İlk fiyat selamdır: eline alıp bakmak, "yarısı" demek, kusurunu göstermek, dönüp yürümek. Sabır biter, bazen aldanılır. Alınan Elden'e düşer; mal değerinin altına inmez.
4. **Boğaz turu. Yazıldı** (`vapurturu`): iki yaka, yirmi yer, her gidişte bir yenisi; lodosta kalkmaz. Balat'ta (ve Eyüpsultan'da) Haliç turu, Adalar'da ada vapuru onar yerlik kendi defteriyle. Daramcık'ın iskelesinden de binilir.
5. **Maç günü. Yazıldı** (`tribun`: Beşiktaş, Kadıköy, Karagümrük; Daramcık'ta mahalle takımı, halı sahada). İki haftada bir iç saha maçı; bilet ya da kombine, tribünde ses ritim oyunudur, çıkışta kalabalık. Çok galibiyet gören uğurlu, üst üste yenilgi gören uğursuz sayılır. Kulüp adı ve arması yazılmaz.
6. **Hipodrom. Yazıldı** (Buca): ringin kenarında atlara bakmak bir ipucu verir, bazen yanlış; bahis Ganyan'ın kuralıyladır, kazanan hep kasadır.
7. **Semtin özel mülkü [Karar]** (18:40): "manyak iyi fikir. her semte özel böyle bir özel mal mülk ekle mekaniğe uygun." **Yazıldı.** Sıradan daire değildir (onlar her yerde zaten satılır, `sim/money/uzak.ts`): her semtte bir tanedir ve o yere benzer.
   - **Nasıl işler** (`sim/money/ozel.ts`): kapısında anahtarlı bir levha durur; peşin ya da yüzde 40 peşinat ve on iki ayla alınır. Üç iş ister, ilki bitmeden para getirmez, üçüncüsünde tam kazanır. Semtten biri bakar (yüzde 20; dostunsa 15), para kasada bekler ya da yüzde 5'e bankaya yatar. Haftada yaklaşık yüzde 13 ihtimalle kendine özgü bir derdi çıkar, haberi telefona gelir; iki hafta bakılmazsa mülk yıpranır. İçinde üç iş vardır, yapan o hafta fazla kazanır. Satınca her zaman konandan azı döner: para döngüsü yok. Yılda koyduğunun yüzde 5–17'si döner (sınav: `tests/ozel.test.ts`). Mirasa ve servete girer.
   - **Verisi** semtin yanında durur: `<semt>.mulk.ts` (`MULK`); kuralı `tests/semt-kurallari.ts: mulkHatalari`. Kapının önündeki levha satılıkken anahtar, iş sürerken merdiven, çalışınca fener olur (`render/ozel.ts`).
   - Daramcık: Çifte Hamam'ın otuz yıldır kilitli yarısı (sokağın ortasında zaten duran yapı; eski değirmenin yerine geçti).
   - Ankara: Çankaya Gökdelen'in son katı (kapalı lokanta); Ulus Yazma Han; Keçiören bağ evi; Yenimahalle halde soğuk depo; Mamak yamaçtaki son bahçe; Etimesgut şeker fabrikasının vagonu; Sincan parkın küçük treni; Gölbaşı yanardöner serası.
   - İzmir: Konak cumbalı ev; Karşıyaka "Kör Talih" yelkenlisi; Bornova köşkün arabalığı; Buca "Geç Kalan" adlı yarış atı; Bayraklı kulenin neon tabelası; Balçova mandalina bahçesi; Karabağlar mobilya atölyesi; Gaziemir emekli yolcu uçağı.
   - İstanbul: Kadıköy Prova Stüdyosu; Eminönü Kapalıçarşı'da sedefli dolap; Sultanahmet teraslı pansiyon; Beyoğlu Leylak Sineması; Galata çatı atölyesi; Beşiktaş İki Yumurta; Ortaköy Köz Patates; Bebek Sedef gezi teknesi; Üsküdar Salacak'ta çay bahçesi; Kuzguncuk bostanlı ahşap ev; Balat Telve Antika; Karagümrük Pas Kahvesi; Adalar ada köşkü. İkinci dalganınkiler semtler geldikçe (yapının kimliği `<ön ek>mulk`).
   - Satın alınınca cephedeki SATILIK ya da DEVREN levhası iner (`render/resim.ts: tabelasiz`). Telefonda Mülk sayfası hem seninkileri hem gördüğün satılıkları yazar.

## V3 Metrobüs

**[Karar]** (sahibi, 27 Aralık 2026, 20:53): "Oyuna metrobüs de ekle ama sadece İstanbul’da var olan semtlerin gerçek metrobüs güzergahlarında olsun. Zaten çok yok. Metrobüs mekaniği eksik kalmış tamamlayalım."

**Yazıldı.** Hat gerçektir (Aralık 2026): Beylikdüzü'nden Söğütlüçeşme'ye 44 durak, 85 dakika, gece de çalışır (00.00–06.00 arası on beş dakikada bir). Yalnız hattın gerçekten yanından geçtiği semtlerde kapısı olur: Kadıköy (Söğütlüçeşme), Karagümrük (Edirnekapı), Balat (Ayvansaray); A5 ile Mecidiyeköy ve Eyüpsultan. Daramcık'ta yoktur, çünkü orası gerçek bir semt değildir.

- **Peron:** Kapının nerede açılacağını kestirirsin: önde, ortada, arkada. Yabancıya iki ipucu verilir, biri yanlıştır; bir kez binen o durağın kapısını bir daha unutmaz. Kalabalıksa sonrakini beklersin, çoğu zaman daha boştur.
- **İçeride:** Doğru kapı koltuk demektir (iş çıkışında ancak ayakta iyi bir yer). Yer verilir, uyunur, tutunulur, çanta öne alınır. Tutunmayan ilk frende bir teyzenin poşetine gider. Altmış yolculukta bir araç bozulur, özel yoldan yürünür.
- **Köprü:** Anadolu'dan Avrupa'ya geçen yolculukta Boğaz'a bakılır; günde bir kez içi açar.
- **İnmek:** Kapıya yanaşmayan, uyuyan ya da kalabalıkta kalan durağını kaçırabilir; bir sonrakinde inip geri döner.
- **İade:** Kart binişte en uzun yolun ücretini çeker. İnince kırk dakika içinde cihaza okutulursa gidilmeyen durakların farkı geri gelir (2026 tarifesinin oranları, oyunun kendi bilet fiyatıyla).
- **Sahne:** Körüklü araç kendi yolunda gider, iki yanındaki trafik durur. Duraklar adlarıyla geçer; `duraklar.ts` içinde çizimi olan durağın arkasında kendi yapısı görünür (Edirnekapı'da surlar ve cami). Köprüde kuleler, halatlar, su, vapur; gece ışıklar.
- **Sınav:** `tests/metrobus.test.ts`; sayfada `metrobus` denetimi.

## U1 Boğaziçi

**[Karar]** (sahibi, 27 Aralık 2026, 21:20): "boğaziçi'ni ekledim çünkü üniversiteden arkadaş edinir … okumaya boğaziçi'nden kabul alabiliyorsun (başlangıç seçeneklerinde eğer "galatasaray lisesi" mezunu olma tercihi ile başlarsan, üniversitede boğaziçi üniversite'sinden (bölümler sen ayarla (lisans)) başlama hakkın oluyor öğrenci olarak."

**Yazıldı.** Üniversiteliler yetişkindir (en küçüğü 21); açık sahne yazılmaz.

- **Başlangıç:** yeni geçmiş "Galatasaray Lisesi mezunu". Yalnız seçilir; "Rastgele" eskisi gibi ilk altıdan çeker, böylece tohumlar değişmez. Altında bölüm sorulur, "Şimdi değil" de denebilir; hak durur.
- **Sekiz bölüm [Öneri]:** İşletme, Ekonomi, Tarih, Türk Dili ve Edebiyatı, Çeviribilim (Güney); Bilgisayar Mühendisliği, Fizik, Psikoloji (Kuzey). Sekiz dönem, harç yok, her birinin dersi başka söz söyler. Liseden gelmeyene kapı zihin 8 ile açılır **[Öneri]**.
- **Yol:** okul başka semttedir. Durağa yol kadar erken varılır, eve o kadar geç dönülür (Daramcık'tan 100 dakika). Kampüsteyken kapıdan girilir. Başka şehirden gidilmez.
- **Arkadaş:** yan sırada üç öğrenci. Derslerde yakınlaşır, numarasını kendi yollar. Orta Saha'da çay, ortak ders; Güney Kapı'da dört kulüp (dağcılık, tiyatro, caz korosu, münazara), her dördüncü toplantı bir gece; 18–20 Mayıs bahar şenliği.
- **Sevgili:** Sarıyer'in on yetişkin öğrencisiyle Daramcık'takiler gibi flört, çıkma, nişan, evlilik (`Semt.bekar`; başka semt de bu listeyi yazabilir). Evlenen eşyasıyla gelir. Bir semt hikâyesi "sevgili" diye biterse artık hayatta da sevgilidir (Duru).
- **Teknik:** `world/work/schools.ts` (`BOGAZICI`), sözler `world/work/bogazici.ts`, kural `sim/work/bogazici.ts` ve `sim/work/school.ts` (`okulYolu`). Kayıt biçimi 11, yeni alan yok; sayaçlar `done` ve `school.f` içinde. Sınama `tests/bogazici.test.ts`, sayfada `tour.mjs … bogazici`.

## V4 Uçak

**[Karar]** (sahibi, 28 Aralık 2026, 01:09): "Başka bir ülkeye Türkiye’den ancak uçakla gidilir … Mesela “Daramcık Airlines” ile uçuşlar. Ama airport isimleri orijinal olmalı nasıl olsa devletin. … Pasaport kontrolü animasyonu geçişi eklenmeli (paper’s please oyununda da vardı yani mesela)."

**Bitti, canlıda.** Havalimanı semt değildir: herhangi bir otobüs durağından, metrodan ya da otogardan istenir, içinden geçilir, öbür şehirde çıkılır.

- **Alanlar:** Sabiha Gökçen (M4), İstanbul (M11), Esenboğa (servis), Adnan Menderes (İZBAN); Varşova'nın ilk semti gelince Chopin kendiliğinden açılır. Yol 2026–2027'dir, fiyat 2017.
- **Şirketler:** Daramcık Airlines (çayı ikram), Dalıyarak Jet (ucuz, geç kalır, bavulu paralı), Sikkale Air, Domalan Air (yalnız yurt dışı). Rötar ve bavul kaybı şirkete göredir.
- **Bilet:** bugünkü uçuş ya da ilerisi için; erken alan ucuza alır, iptal edene yüzde kırkı döner, gelmeyenin bileti yanar. Akşamdan mesaj gelir.
- **Yol:** salon (bavul, cam ya da koridor) → güvenlik (kemer, cep, su; unutan öter) → yurt dışıysa **pasaport** → kapı (rötar, simit, uyku; uyuyan uçağı kaçırabilir) → uçuş (ikram, pencere, sarsıntı) → bavul bandı (kendi rengini tanı) → şehir.
- **Pasaport memuru:** kâğıtları sırayla ister, yanlış kâğıdı geri verir, yurt dışı çıkış harcının pulunu sorar, varışta tek soru sorar. Yeşil ya da kırmızı damga vurur; kırmızı eve döndürür. Harç yalnız Türk vatandaşından alınır.
- **Seçmeyen de varır:** hiç dokunmadan yolculuk biter, biraz geç ve biraz sinirli.
- **Teknik:** `world/havalimani.ts`, `world/street/ucus.ts`, `sim/street/ucus.ts`, sahnesi `render/yol/ucak.ts`. Hayatta isteğe bağlı `Player.ucus` ve `BusTicket.uc`; kayıt biçimi 11.
- **Sınav:** `tests/ucus.test.ts` (yüz yolculuk dahil); sayfada `havalimani` denetimi; sahnelere bakmak için `ucak-bak.mjs`.
- **Kâğıtları:** [G2a](#g2a-kâğıtlar).

## G2a Kâğıtlar

**Bitti, canlıda.** Oyunda pasaport ve vize zaten vardı (karakol, Nisan 2018'den sonra nüfus gişesi; vize Rüzgâr Turizm'de), ama uçak onları tanımıyor, kendi kaydını arıyordu. Artık tek pasaport, tek vize var.

- **Sınır neye bakar:** pasaport (üç ay daha geçerli), vize ya da oturum, askerlik, süren dava, giriş yasağı. Eksik olan, uçak sayfasında nereden alınacağıyla yazar.
- **Doksan gün:** Schengen vizesiyle yüz seksen günde doksan gün kalınır, giriş ve çıkış günü sayılır. Acenteyle gidilen vizeli tatil de bu hesaptan düşer. Oturum izni sayılmaz.
- **Uyarı:** konsolosluk on dört gün kala, üç gün kala, son gün ve bittiği gün yazar; ajandada da son gün görünür.
- **Fazla kalan [Öneri]:** çıkarken memur sayar. Üç güne kadar azar, doksan güne kadar bir yıl, fazlası üç yıl giriş yasağı. Eve dönüş yolu hiçbir zaman kapanmaz.
- **e-Vatandaş:** pasaport satırı (yoksa nereden alınacağı) ve yurt dışındayken kalan gün.
- **Yan düzeltme:** çıkış harcının iki ayrı tablosu vardı, günü gününe olan kaldı.
- **Teknik:** `sim/street/sinir.ts`; `Player.ucus` içinde isteğe bağlı `izin`, `girdi`, `kal`, `yasak`. Kayıt biçimi 11.
- **Sınav:** `tests/sinir.test.ts`, `tests/ucus.test.ts` (yüz gün kalan konuk); sayfada `vatandas`, `havalimani`, `yol`.

## G2b Oturum ve Lehçe

**Bitti, canlıda.**

- **Sıra:** Yabancılar Dairesi hafta içi sekizde açılır. Beşten sonra kapıda elden ele dolaşan bir liste vardır, adını yazdıran öne geçer; sekizden sonra makineden numara alınır, geç gelenin numarası uzaktır, öğleden sonra biter. Beklenir ya da çıkıp gezilir; kaçan numara yanar.
- **Dosya:** salonda fotoğraf kabini, fotokopi, sigorta. Gişede yasadaki bütün izinler durur, eksik olan düğmenin üstünde yazar. Harç yasadaki zlotydir.
- **Beklemek:** pasaporta "bekliyor" damgası vurulur. O damgayla kalınır, ama çıkan geri giremez. Karar kırk ile doksan gün arasında mektupla gelir (vatandaşlık dört ay ve üstü); o gün şartlardan biri bozulmuşsa ret gelir, on dört gün verir.
- **Yıllar sayılır:** eş oturumu iki yıl olunca sürekli oturum, o da iki yıl olunca vatandaşlık. Dosya beklerken yıl kesilmez. Vatandaş olan Türk pasaportunu da tutar.
- **Uzun kalış vizesi (D):** okuldan kabul yazısı olana Rüzgâr Turizm'de açılır. Kabulü [G3](#g3-sgh-management) (SGH) verir.
- **Lehçe:** telefonda günde altı kelime, 116 kelime. Üç kere doğru bilinen öğrenilir; A1 (15), A2 (42), B1 (80). Dil bilene gişede yeni form daha az çıkar. B1 belgesi sınavla alınır (cumartesi, on iki sorudan sekizi); vatandaşlık onu ister. Sınavın 120 avroluk ücreti **[Öneri]**.
- **Teknik:** `sim/street/daire.ts` (`halim`: hayatın gişeden görünüşü), `sim/street/lehce.ts`; `Player.ucus` içinde `sira`, `kagit`, `basvuru`, `gecmis`, `cifte`, ayrıca `Player.dil`, hepsi isteğe bağlı. Tezgâh, yurt dışındaki semtin `<ön ek>daire` kimlikli binasında kendiliğinden açılır. Kayıt biçimi 11.
- Polonyalı doğanın Türkiye ikameti [G5](#g5-polonyalı-doğmak), iş sözleşmesi ve şirket [G4](#g4-varşovada-ev-ve-iş) ile geldi.
- **Sınav:** `tests/daire.test.ts`; sayfada `vatandas` (Lehçe sayfası dahil).

## G3 SGH Management

**Bitti, canlıda.**

- **Başvuru:** telefonda Okul sayfasından (ya da okulun kapısından), lise diplomasıyla, 85 zł dosya parası. Lise mezunu her zaman kabul edilir **[Karar]**. Mektup iki üç haftada gelir, on dört ay geçerlidir ve uzun kalış vizesinin istediği kabul yazısıdır. Sayfa sıradaki adımı söyler: kabul, vize, kayıt.
- **Kayıt:** okulun kapısında, hafta içi 10:00–15:00. Dönemler gerçektekine uyar: 1 Ekim ve 20 Şubat; üç haftaya kadar geç gelen de alınır. Altı dönem, üç yıl. Ders pazartesi–perşembe 09:50–13:20; Polonya'nın kendi tatilleri geçerlidir.
- **Harç:** dönemi 2.000 € **[Öneri]**, dönem başlamadan on gün önce mektup gelir, son gün başladıktan on dört gün sonra. Yatmazsa kayıt donar, öğrenci oturumunun dayandığı kayıt da düşer. Ortalaması seksen olana rektör bursu.
- **İnsanları:** okul ilk gün yan sıradakilerden birini "kardeş öğrenci" yapar, önce o yazar. Dört kulüp (Girişim, Yabancılar Sofrası, Koşu Takımı, Öğrenci Radyosu), yazın parkta çim, kışın piramidin altında kaloriferin dibi, 12–14 Mayıs'ta Juwenalia, bedava Lehçe kursu. Hepsi yetişkin.
- **Denklik:** dışarıda diplomadır; Daramcık'ta üniversite diploması isteyen iş YÖK'ün denkliğini de sorar. Dosya telefondan gider (600 TL **[Öneri]**), iki ile beş ay arasında döner, yarısı bir kere eksik belgeyle.
- **Teknik:** `sim/work/sgh.ts`, `world/work/sgh.ts`; ders ve sınav `sim/work/school.ts`; kulüp ve çim Boğaziçi ile ortak (`sim/work/bogazici.ts`, farkı bir veri satırı: `Kampus`). Tezgâh, yurt dışındaki semtin `<ön ek>sgh` kimlikli binasında kendiliğinden açılır. Kayıtta yalnız isteğe bağlı `school.at.harc`. Kayıt biçimi 11.
- **Yan düzeltme:** kaydı üç aydan uzak bir döneme yapılan okulda telefon "dersler bitti" diyordu.
- **Sınav:** `tests/sgh.test.ts`; harita gelmeden Varşova'yı deneyen vekil semt: `tests/fixtures/varsova.ts`.

## G4 Varşova'da ev ve iş

**Bitti, canlıda.** Rakamların kaynağı [KURESEL.md](KURESEL.md) içinde.

- **Ev:** kontrat orada imzalanır; uzun vizesi, oturumu ya da başvuru damgası olana yapılır, kısa vizeyle olmaz. Kamyonet sınır geçmez: ev o gün senindir, kutular iki haftada paletle gelir (2.400 lira **[Öneri]**). Evli olanın eşi, arası iyiyse birlikte gelir. Dönüş de böyledir. İki Varşova semti arasında kamyonet işler.
- **Kira:** zloty ile, semtine göre. Yılda bir Polonya'nın enflasyonu kadar artar; Şükran Hanım'ın pazarlığı ve mahkemesi orada yoktur. Mokotów'daki yurt odası yalnız SGH öğrencisinedir, öğrencilik bitince konuk ücretine döner.
- **Para:** evin neredeyse paran da oranındır. Varşova'da oturanın cebi, bankası, kirası ve maaşı zlotydir, liranın kaybıyla erimez; taşınırken yüzde bir makas ödenir. Gezmeye gidenin parası liradır, tabelada zloty okur.
- **Satın almak:** aynı sayfadan, orada, peşin. Fiyatı Varşova'nın kendi yıllarıyla yürür; Türkiye'deki banka oraya kredi vermez.
- **İş:** çalışma hakkı olmayana patron mektup yazar. Mektup Yabancılar Dairesi'nin "Çalışma ve oturum" için istediği kâğıttır; yeri iki yüz gün tutulur. Kart gelince patron yazar, ilk gün konuşulur. O karta bağlı iş biterse bir ay sonra kart da biter.
- **Kâğıtsız çalışmak:** iki küçük yer elden para verir. Yeşil üniformalılar ortalama iki üç ayda bir gelir: ceza 1.000 zł, iş biter, on dört günde çıkış, bir yıl giriş yasağı. Yöntem öğretilmez, bedeli ödenir.
- **Dil:** ilk basamak dil sormaz; ikincisi A1, üçüncüsü A2 ister.
- **Şirket:** Daramcık'taki dükkânın Varşova'da iki şubesi olan (ya da bir şubesi bölgenin ortalama maaşı kadar kazanan) "iş kurana oturum" ister.
- **Vergi:** nisanın son günü beyan kendi dolar; eksik ay çalışana kesilen geri gelir. Ağustos 2019'dan sonra yirmi altı yaşından küçüğün maaşından vergi kesilmez. Bayramlar Polonya'nınkidir; işten çıkarılana bir ile üç maaş arası ödenir.
- **Yan düzeltme:** 2018'den sonra taşınma kamyoneti ve semt köşesinin haftalığı iki kere zamlanıyordu; artık bir kere. "İşim" sayfasında bir üst basamağın maaşı yıllara göre yazıyor.
- **Teknik:** `sim/money/varsova.ts`, `world/money/varsova.ts`, yıllar `core/para.ts` (`plUcret`, `plDaire`, `zlotyKaldi`); iş `sim/work/career.ts` (`plde`), taşınma `sim/family/tasinma.ts`. Kayıtta isteğe bağlı `ucus.soz`, `ucus.pit`, `house.palet`; kayıt biçimi 11.
- **Denge:** kendi kendine yaşayan karakterle dörder ay: ortak evde oturan ve barda çalışan ayda 200 zł artırıyor, aynı maaşla tek başına 1+1 tutan ayda 600 zł eksiliyor; Kadıköy'de oturan ayda 200–300 lira artırıyor.
- **Sınav:** `tests/varsovaevi.test.ts`.

## G5 Polonyalı doğmak

**Bitti, canlıda.** Yasanın ve harçların kaynağı [KURESEL.md](KURESEL.md) içinde.

- **Başlangıç:** karakter yaparken "Nerede başlıyorsun?" sorusu: İstanbul ya da Varşova. Varşova sekiz geçmiş verir (Łódź'dan gelen, tersaneden çıkan, Politeknik'i bırakan, Londra'dan dönen, dükkânı batan, istifa eden memur, Polonezköylü torun, SGH'yi kazanan). Her biri Daramcık'taki bir geçmişin eşidir; hikâyeler, huylar, nitelikler aynen işler. Ad, aile adı ve memleket Polonya'dandır.
- **İlk sabah:** Śródmieście'de avluya bakan oda, SGH'yi kazananda Mokotów'daki yurt. Kapıyı ev sahibi çalar; kira, bir kavanoz, bir tabak. Üç cevap da bir yere varır. Hedefler Varşova'dan başlar, sınırın öte yanına uzanır.
- **Aile:** trenle iki üç saat uzakta. Sazan, isim günü, mantar, iki günlük düğün; Noel arifesinde ve Paskalya'dan önce arar. Arada sınır varken ne onlar gelir ne sen otobüse binersin.
- **Varşova'nın günleri:** Daramcık'ın bayramı, fırını, davulu orada görünmez; Varşova'nın on beş günü kendi sözüyle, kapalı günü kapalı.
- **Türkiye'ye gitmek:** pasaport Yabancılar Dairesi'nin yan kapısından, otuz günde. Türkiye e-vize ister, telefondan alınır; 2 Mart 2020'den sonra istemez. Yüz seksen günde doksan gün.
- **Türkiye'de kalmak:** ev tutulur, sigorta alınır, ikamet telefondan istenir. Çalışma izni için patron başvurur; ikinci basamak A1 Türkçe ister. Türkçe, Lehçe dersinin öteki yüzüdür. Beş yıl sonra vatandaşlık; yirmi ikisini geçmiş erkek askerliğini yapmış sayılır, geçmemişse şube arar.
- **Nikâh Varşova'da:** Yabancılar Dairesi'nin üst katında. Yüzük, beyan (84 zł), yasanın istediği bir ay, sonra "evet". Varşova'da oturan herkese açık. İki günlük Polonya düğünü yazılmadı **[Öneri]**.
- **Çocuk ve miras:** çocuğun adı Polonyaca sorulur. Miras kalana ülke, vatandaşlık ve dil de kalır; ölenin son durduğu yerde değil, evinde uyanır.
- **Telefon:** banka, hat ve gazete Varşova'nınkidir (hepsi uydurma ad); Daramcık'ın grubu, Daramcık'tan biriyle tanışınca gelir. Yurt dışındayken Daramcık'ın günlük işleri önerilmez.
- **Yan düzeltmeler (Türkiye'yi de ilgilendirir):** aile ziyaretinden, hastaneden ve uzun yoldan dönen, başka semtte oturuyorsa artık kendi kapısına döner; eskiden Daramcık'a düşüyordu. Başka semtin tramvayından inen o semtte kalır (Astra buldu, #586). Yazdığın ad, ülke değiştirince silinmez.
- **Teknik:** `world/family/pl.ts`, `sim/time/dogum.ts`, `world/time/acilis.ts`, `sim/time/acilis.ts`, `world/street/gurbet.ts`, `sim/street/gurbet.ts`, `world/time/plgun.ts`; dönüş `sim/engine.ts: donus`; nikâh `sim/family/wedding.ts: nikahGrup`. Kayıtta isteğe bağlı `bio.kok`, `ucus.yurt`, `ucus.evize`, `ucus.nikah`; kayıt biçimi 11.
- **Sınav:** `tests/dogum.test.ts`; Varşova'nın günleri `tests/varsovaevi.test.ts`.

## G6 Varşova'nın tamamı

**Bitti, canlıda.** Haritaları ve yolun resimlerini Astra çizdi (#585, #586); denetim, mülkler ve oyunlar Claude'un.

- **Beş semt:** Stare Miasto, Praga-Północ, Wola, Żoliborz, Wilanów. Yedi semtte 212 bina, 252 komşu, 58 mekân. Stare Miasto ile Śródmieście arası yürünür (on sekiz dakika).
- **Özel mülkler:** Akrep Yelkovan (saatçi), Koltuk Kabuğu (döşemeci), Bir Çift (kunduracı), Sırt Yazısı (ciltçi), Yağmur Payı (şemsiyeci).
- **Neon avı** (yalnız Varşova): hava kararınca yürüyerek aranır, her semtte iki neon, on dördü bir defter. Voleybolcu kız ile dönen küre gerçektir, ötekiler uydurma.
- **Wisła gemisi** (Stare Miasto): mayıstan eylüle, on yerlik defter.
- **Bazar Różyckiego'da pazarlık** (Praga): kapalı çarşının kuralı, avlunun kendi sözü ve malı.
- **Taksi:** beyaz araba, `WA` plaka, dört Varşovalı sürücü ve yolda çıkan beş kısa hikâye. Ankara'da plaka 06, İzmir'de 35.
- **Kartlar** (Astra, #587): Varşova'da oturanın telefonunda Wisła ve köprüden geçen tramvay; Polonya'daki sekiz memleketin her birinin kendi manzarası; Yabancılar Dairesi'nin kapısı, salonu, gişesi ve yan kapısı; nikâhta masa, salon ve kapıda ekmek ile tuz; dil dersinin defteri. İnsanları oyun koyar.
- **Rehber:** başka semtteyken hedef artık bulunduğun semtte aranır; ev işleri kendi evini gösterir. Varşova'da doğana ilk gün "Daramcık" yazıyor, onu durağa yolluyordu.
- **Denetimde düzelen:** üç lokantanın masası yan binanın duvarına giriyordu, binalar genişledi; park eden yedi araçtan altısı ve bir şerit çakışıyordu, kaydı; Plac Zamkowy'nin faytonunda Adalar'ın turu çıkıyordu, artık çıkmıyor.
- **Teknik:** `world/play/varsovaoyun.ts`, `sim/play/semtoyun.ts` (`neonGrup`, `hatOf`), `world/street/dama.ts` (`SOFORLER_PL`), `world/areas/varsova/*/*.mulk.ts`, `render/varsova/`, `ui/street/varsova.ts`.
- **Sınav:** `tests/semtoyun.test.ts`, `tests/varsova-kart.test.ts`, `tests/dogum.test.ts` (rehber), `tests/dama.test.ts`, `tests/semtler.test.ts`, `tests/ozel.test.ts`, `tests/varsova.test.ts`.

## G7 Varşova'nın düğünü ve raconu

**Bitti, canlıda.** İkisi de G5 ve G6'da öneri olarak durmuştu.

- **Wesele, iki gün:** Varşova'da nikâhı kıyılan, doksan gün içinde üst katta bir salon tutar (itfaiye salonu, Kültür Evi, saray bahçesinde çadır). Cumartesi beşte dört sahne: ekmek ve tuz, "gorzko", gece yarısı duvak ile kravat, zarflar. Pazar ikide bir daha: dünkü bigos. Zarflar masrafı aşağı yukarı çıkarır. Gitmeyenin eşi tek başına dans eder.
- **Praga'nın masası:** avlunun dibinde Pani Bożena'nın limonlu çayı; Karagümrük'teki kuralın aynısı, sözü ve on meselesi Praga'nın kendi.
- **Taşınanın takvimi (bütün semtler):** başka semtte oturanın senedi, kefilliği, düşen annesi ya da babası, karakoldan beklediği pasaport ve büyük günler artık orada da geliyor. Eskiden hepsi Daramcık'a dönene kadar bekliyordu. Büyük günler uzakta haber olarak duyulur; salgının kapanma saatleri yalnız Daramcık'ta uygulanır **[Öneri]** (`sim/play/dis.ts: disUzakta`).
- **Teknik:** `sim/family/wesele.ts`, `world/family/wesele.ts`, `world/crime/raconpl.ts`, `sim/crime/racon.ts` (`dil`). Kayıtta `player.wesele` (seçmeli).
- **Sınav:** `tests/wesele.test.ts`, `tests/racon.test.ts`.

## G8 Varşova denetiminin düzeltmeleri

**Bitti, canlıda.** Astra Varşova'da bir ay yaşadı ve on yedi bulgu yazdı (konu #589). Beşi eksik özel mülktü (G6'da yazıldı). Kalanlar:

- **Dolmuş kalktı [Karar]** (sahibi, 28 Aralık 2026, 16:33): "Varşova’da “dolmuş” var mı? 2027’de? Dolmuş değil otobüs olmasın o?" Varşova'nın semtleri arasında tramvay ve otobüs, M1 ve M2, yürüyüş ve taksi var.
- **Boş tezgâhlar:** beş yeni semtin açık dükkânlarında kimse yoktu, bu yüzden yiyecek alınamıyordu; Śródmieście de pazar günü tamamen kapalıydı. Pazar açlığının sebebi buydu. Artık her tezgâhın başında biri var; dönerci, pho çorbacısı, obwarzanek, piernik, salata, elma ve kestane satıcıları da sattıklarını satıyor. Śródmieście'nin gündüz kasiyeri Mirka geldi: Leszek'in on yıldır notlaştığı kişi.
- **Günlük düzen:** başka semtte oturan, cumartesi öğleden sonra pazar için erzak alır; dükkân kapalıysa evindekini pişirir.
- **Para:** ATM'de yazılan sayı zloty sayılır ve düğmesinde zloty yazar; banka bilgisi buranın makinelerini söyler; borç isteyen, kendi yaşadığı yerin parasıyla ister.
- **Taksi:** çağrılan taksi bekleyenin ayağının üstünde değil, bir adım ötede durur (bütün semtler, 1.011 kapıda ölçüldü).
- **Levhalar:** altı sokak levhası otobüsten inenin önünü kapatıyordu, kaydı (Praga-Północ, Wola, Żoliborz, Eminönü, Balat, Emirgan). Kural semt denetimine eklendi, yeni semtlerde de bakılır.
- **Küçükler:** mekânda tanışılan sayılır; tezgâhında çalışan, kendi mekânında "işte" sayılmaz; Anneler Günü Polonya'da 26 Mayıs; hediye çeki mesajı yerel; "Çarşı Bakkalı'ndan"; kapalı günde "açık günler" yazar; 320 pikselde durak adları ve telefonun simge adları taşmaz.
- **Söz yerinde (Claude'un kendi denetimi):** Varşova'da ikişer aylık üç hayat dinlendi, otuz iki söz Daramcık'tan sızıyordu; Ankara, İzmir ve Beşiktaş'ta da birkaçı. Artık başka semtte oturan: komşusuyla **o semtin kendi kahvesinde** buluşur (eskiden yol tarifi Karabatak'ı gösteriyordu); Daramcık sokaklarının haberini almaz (orada tayfası ya da dükkânı yoksa); iş haberini yaşadığı yerden alır; Varşova'da "lira", "simitçi", "çay ocağı" yerine zloty, halkacı, kafe okur. Mahalle kartı yapılamayacak iş vermez. Adın ardından gelen "da / de" ada uyar.
- **Teknik:** `sim/people/yerel.ts` (`yerel`, `oranin`, `uzakHaber`, `cayYeri`), `core/suffix.ts` (`yerden`, `dahi`). `package.json` "sideEffects: false" dediği için yalnız yüklenince iş yapan dosya yazılmaz; sınavı var.
- **Sınav:** `tests/denetim.test.ts`, `tests/semt-kurallari.ts` (levha kuralı).

## G9 Türkiye denetiminin düzeltmeleri

**Bitti, canlıda.** Astra Beşiktaş, Çankaya ve Karşıyaka'da birer hayat yaşadı, dokuz semte uğradı ve yirmi dokuz bulgu yazdı (konu #590). Beşi G8 ile zaten düzelmişti (vapur düdüğü, "Simge da", mahalle kartı, Martı, buluşma yeri).

- **İlk günün kilidi:** ilk sabah Daramcık'tan taşınan "bugün ilk günün" yazısında kalıyor, gün atlayamıyordu. Başka semtte ev tutan için ilk sabah biter; yalnız gezmeye giden onu evinde bulur.
- **İniş yeri:** raylı yolculuk tabelanın son durağında bırakır (Karşıyaka İskele). T4 ve T5 bütün tabelalarda tramvaydır.
- **Kira ve ev:** düğmede peşin toplam yazar; vade günü ödeme saati görünür; hedef, oturulan evin sahibini söyler; kira uyarısı ruh hâlinin üstünde durur.
- **İş ve emanet:** adadan işe ilk vapurla gidilir; emaneti başka semtte beklenen kişi "içeride" değil "Daramcık'ta bekliyor" diye yazar, süre yolda biterse telefona haber gelir.
- **Boş tezgâh:** açık dükkânda görevli yoksa "Seslen" çıkar; kimin geleceğini ya da saatini söyler, moladakini çağırır.
- **Balık:** kovası dolu olan, başka semtteyse Daramcık'taki alıcıya yönlendirilir.
- **Pazarlar:** kumaş, oyuncak, takı, antika, resim pazarında erzak satılmaz; tadına bakan biraz doyar.
- **Görünüm:** kaydırılan sayfada kapatma düğmesi kendi şeridinde durur, hiçbir sayının üstüne gelmez; yatık telefonda mekânın resmi yazının yanına geçer; sinemanın tabelası kesilmez; Ulus metrosu dönme dolabın yanına, "SATILIK" levhası duvara alındı.
- **Kabul edilen [Öneri]:** Daramcık'ın Kanal durağında tramvay ve otobüs levhaları yan yana kalır; geçen araç oyuncunun önüne gelince saydamlaşır.
- **Teknik:** `sim/street/tezgah.ts`, `sim/time/opening.ts` (`openingUzakta`), `sim/street/isaret.ts` (`gorunen`), `sim/play/mekan.ts` (`ERZAKSIZ`), `ui/app.ts` (`serit`).
- **Sınav:** `tests/turkiye.test.ts`.

## H1 Harita sokağın kendisi

> "haritalar daha tutarlı olmalı. … haritalandırma her şehre uygun olmalı. … sadece bu harita değil komple tüm haritalar için geçerli" ve "yürüme hızını arttırsın. player çok yavaş yürüyor" (sahibi, 29 Aralık 2026)

**Bitti, canlıda.**

- **Harita artık ayrı bir kroki değildir:** büyük harita da köşedeki küçük harita da sokağın kendisini, aynı çizimle ve aynı en-boy oranıyla küçültüp gösterir (`ui/citymap.ts: haritaCiz`). Bütün semtlerde ev, anıt, ağaç, su ve zemin kendiliğinden tutarlıdır; semte ne çizilirse haritaya da o gelir.
- **Şehrin dokusu** (`render/doku.ts`): iki caddenin arkasında ve önünde kalan şehir her ilde kendi evleriyle durur. Varşova uzun, bitişik, ağırbaşlı bloklar; İstanbul dar, omuz omuza, kiremitli; Ankara bahçeli bej apartmanlar; İzmir beyaz ve alçak. Aralarından sokak geçer. Daramcık kendi renklerini korur.
- **Yürüyüş:** 2,6'dan 3,8'e, koşu 4,2'den 6,1'e çıktı (saniyede karo; `core/time.ts`). Peşine düşen polis, yanındaki köpek, çocuk ve arkadaş aynı oranda hızlandı; kaçmanın zorluğu değişmedi.
- **Semtlerin kendi planı** (Astra, iş 11–14): dört şehrin kırk altı semti gerçek sokak düzenine göre yeniden kuruldu, otuz iki yerel ev tipi çizildi, Varşova'nın levhaları Lehçe oldu. Kaynak tabloları PR #608–#611'de.
- **Harita adları:** kilise, saray, kale ve oturulan evler dükkân sayılmaz (`world/street/neresi.ts`).

## H2 Son denetim ve görsel cila

> "eksik ve hata kalmasın artık … oynanış mekaniklerini de ekle bu plana … en son görsel cila atsın" (sahibi, 29 Aralık 2026)

**Tek yayında: Astra'nın üç PR'ı (#612 harita, #613 oynanış, #614 görsel cila) ve Claude'un son denetimi.** Astra'nın yaptıkları belgenin başındaki üç maddede ve PR'ların metninde.

Claude'un denetiminde bulunup düzeltilenler:

- **Geçen günün özeti:** para hesabı kuruşu kuruşuna kaldı, sokağın son sözü geri geldi ("Kimse çalmadı; yıl çaldı.", "Kenarda duruyor; biraz nefes demek."). `sim/time/diary.ts: moneyStory`.
- **Zaman dururken verilen cevap:** sonuç penceresi olayın kendi başlığını taşır; dilekçenin, kedinin, gitarın sonucu artık "Davet" diye başlamaz. `ui/time/time.ts: runPress`.
- **Durak camı, büfe, ilan sütunu:** oyuncunun önüne düşünce ağaç gibi saydamlaşır. Śródmieście'de otobüsten inen kendini görür. `render/outdoors.ts: hidesWalker`.
- **Varşova'nın ilk düğmesi:** oyuncu yatağın dibinde doğduğu için ilk büyük düğme "Uzan" oluyor, dokunan altı saat uyuyup ilk işi kaçırıyordu. Artık birkaç adım ötede, ayakta başlar; ilk düğme hedefe götürür. `sim/time/dogum.ts: kalkti`.
- **Sahte kazanç yazısı:** hayat açılırken ve lira zlotiye dönünce cüzdanın üstünde "+850", "−206" gibi bir sayı beliriyordu; artık yalnız gerçek gelir ve gider görünür. `ui/app.ts: kese`.
- **Yeni gün bandı** telefonda tek satır; hedef kartının altında kaydırma çubuğu belirmez.
- **Sınav:** `tests/street-art.test.ts`, `tests/meeting-direction.test.ts`, `tests/dogum.test.ts`, `tests/hud-touch.test.mjs`.

## H3 Yemek, müzik ve bir saatlik denetim

> "yemek nerden alınıyor kardeşim? aç mıyız açıkta mıyız?" · "müzik fazla kazandırıyor" · "her yayın 1 saat sürüyor" (sahibi, 31 Aralık 2026)

**Hazır, yayını SOHBET YÖNETİMİ sohbeti yapacak.**

**Yemek**

- **Kural:** 47 yerin her birinde bir sıcak yemek yeri, her gün açık bir bakkal ve sabaha kadar açık bir **gece büfesi** var. En uzak kaldırımdan en çok 31 dakika yürünür. Denetim tablosu haritalardan okunur: [YEMEK_VE_MEKANLAR.md](YEMEK_VE_MEKANLAR.md).
- **Gece büfesi** (`bufe` hizmeti) benzin istasyonuna en yakın boş kaldırımdadır: kapının, tezgâhın ve anıtın önünü kapatmaz (`areas/index.ts: bufesi`). Sokakta ışıklı bir büfe olarak durur, Varşova'da yanında ortak buzdolabıyla; arabasız Adalar'da iskelededir. Fiyatı gündüzün 1,2 katı. Varşova'da zapiekanka ve bardakta pancar çorbası.
- **Parası olmayan** askıdan ekmek alır, bakkaldan da ister; Varşova'da ortak buzdolabı vardır. Günde bir kere, yalnız gerçekten aç ve parasız olana. Parası olan da bir ekmek asabilir.
- **Uyarı üç basamaklı:** "Acıkıyorsun" (62), "Karnın acıktı" (75), "Açlıktan başın dönüyor" (92). Altında gidilecek yer yazar; dokununca oraya yürünür. Sıcak tabağı atıştırmalığa, tezgâhtaki insanı pencereye yeğler; evde yemek varsa eve götürür (`sim/street/karin.ts: acikana`).
- **Harita:** açık olan her yemek yerinde bir tabak işareti; sayfada "Nerede yenir?" listesi: yemek, fiyat, tokluk, saat, açık mı. Aç olana liste en başta gelir. Konuşmada da yemeğin yanında tokluğu yazar.
- **Evde erzak bitince** bir kez söylenir, en yakın bakkalın saati ve fiyatıyla. Boş dolaba bakınca erzağın nereden alınacağı yazar.

**Her dükkân kendi işini yapar.** Denetimin başında 85 dükkânda müşteri yalnız konuşabiliyordu, bir oda bomboştu. Şimdi 30 meslek var (`world/street/meslek.ts`): her birinin üç işi, 84 dükkânın her birinin **yalnız orada olan** bir işi ve kendi sözü. Hiçbiri para kazandırmaz. Tezgâhın önünde durunca ya da satıcıya "Tezgâha bakayım" deyince açılır. Mokotów'un fırını artık ekmek satıyor, Tarçın Kutusu'nun tezgâhında kurabiye ustası var. Odaların **resmi** Astra'nın işi ([ASTRA.md](ASTRA.md), iş 16).

**Aynı berber kırk altı semtte.** Denetimde çıktı: Konak'taki berberin sayfasında "Berber Cemil", Beyoğlu'ndaki sağlık ocağında "Köşe Han" yazıyordu; eczane, terzi, hamam, kahve, muhtar, nalbur, pasaj da öyle. Artık her sayfa kendi binasının adını taşır, karşılayan o semtte çalışan kişidir (Keser Saç'ta Tunahan). `sim/street/burada.ts`.

**İç mekânlar** (çizim Astra, #618): 84 dükkân ve ortak odalar kendi mesleğinin eşyasıyla döşendi. Claude ekledi: tezgâhtaki kişi işine göre giyinir (aşçı ve eczacı beyaz, tamirci mavi, bakkal önlüklü; çanta elde kalmaz), **berber, eczane, terzi ve sağlık ocağı** sayfasında içerisi görünür. Bu evlerin çoğu üç dört hücre genişliğindedir, içine oda sığmaz.

**On bir semtte kapıdan girilir** (harita ve çizim Astra, #621): 11 berber, 11 sağlık ocağı, 9 eczane, 7 terzi. Mokotów, Śródmieście, Kadıköy, Beşiktaş, Beyoğlu, Üsküdar, Çankaya, Ulus, Konak, Karşıyaka, Bornova. Claude bağladı:

- Odası olan evin ustası gündüz **tezgâhında durur**; sokaktaki ikinci düğme kalktı, içeri girilir (`world/areas/index.ts: tezgahaGecir`). Harita bir eve oda verince bu kendiliğinden olur.
- Komşulardan kimsenin çalışmadığı yedi tezgâhta **dışarıdan gelen biri** durur; adı bilinmez, kayda girmez (`render/isgiysi.ts: yabanciUsta`). Sahibi Varşova listesini verince yerlerine komşu geçer.
- **Eski kayıt:** komşunun işi yeni haritadaki yerine taşınır; bu hayatta başka iş bulmuş olan işinde kalır (`sim/save-map.ts: isleriTazele`).
- Beşiktaş terzisi, Beyoğlu terzisi ve eczanesi, Ulus eczanesi komşuları arasında sığmadı; onlarda içerisi sayfada görünür.

**Mokotów ve SGH** (Astra, #617): kampüs, park, yaya köprüsü, Rakowiecka 37, Iluzjon ve tramvay yerli yerinde. Kaynakları PR'da.

**Müzik:** [BALANCE.md](BALANCE.md), "Sokak müziği". Kazanç tek sayıyla kesilmedi; aynı köşe, saat, hava, yorgunluk, ustalık ve zabıta belirler, sebebi her seferinde söylenir.

**Denetim süresi:** 66–71 dakika süren tarayıcı işi beş makineye, on parçada ikişer dönen tekrar yirmi tura, her tur üç parçaya bölündü. Hiçbir denetim silinmedi, tekrar 20/20. Yirmi makine boşken 23–25 dakika (ölçülen parçalardan hesap); gerçek koşu PR'da. Ayrıntı [HANDOFF.md](HANDOFF.md) 3. bölümde.

- **Rastgele düşen denetimlerin kökü:** denetim bir düğmeye uzanırken oyun kendi kendine bir pencere açıyordu (maskeli hırsız, mesai, bir komşunun sorusu). Tarayıcı denetiminde sokak artık kendiliğinden pencere açmaz (`__se.sakin`); kendiliğinden gelmesi **sınanan** sahneler bunu kapatır. Bilinen iki tohum, 1057239795 ve 1062757710, yeniden yaşandı ve geçti.
- **Büyük harita** yarım boyanıp kışın yeniden açılınca yaz ile kar yan yana durmaz (`ui/citymap.ts`).
- **Sınav:** `tests/karin.test.ts`, `tests/burada.test.ts`, `tests/mekan-denetim.ts`, `tests/hobi.test.ts`, `scripts/social-engine/karin.mjs`, `scripts/social-engine/parts.test.mjs`.

## W4 Açık hava

**Bitti, canlıda.** Yedi oyunun listesinde "Yok" yazan son iki satır. Yeni harita yok; her iş, yeri zaten olan bir mekâna kondu.

- **On bir uğraş, günde bir basamak** (üç ile beş arası): yelken ve ondan sonra rüzgâr sörfü (Karşıyaka), kürek takımı (Beykoz), yamaç paraşütü ve kaçak avcı nöbeti (Gölbaşı), mini golf (Konak, Etimesgut), golf (Wilanów), batığa dalış (Adalar), drone yarışı (Gaziemir), motor gösterisi (Sincan), mantar günü (Żoliborz). Her birinin ayı, saati, bedeli ve düşünce söylenen sözü var. Üçünü bitirene "Açık Hava" rozeti.
- **Zirve defteri:** Kayışdağı, Yücetepe, Balçova sırtı, Hüseyin Gazi, Uzundere sırtı, Kopiec. Her biri bir kere.
- **Çadır:** Balçova ve Kayışdağı. Akşam kurulur, sabah yedide biter; sekiz ayrı gece.
- **Mühürlü testi:** batığın son dalışında bulunur. Müzeye haber vermek itibar, satmak para getirir ve iki hafta sonra duyulur. Üç gün susana eğitmenin haberi yeter.
- **Üç yeni el oyunu:** golf (duvar, değirmen, güç), kanat (paraşüt ve drone), yelken (rüzgâra karşı zikzak). Hepsi zarla da geçilir.
- **Kurallar:** av hayvanı vurulmaz; mantarda hangisinin yendiği yazmaz; gösteri motoru ekip, kask ve sağlıkçı olmadan çıkmaz.
- **Teknik:** `sim/play/acikhava.ts`, `world/play/acikhava.ts`, `sim/play/el7.ts`, `ui/play/el7.ts`; kayıtta `player.acik` (seçmeli). Yeni şans `rnd2`.
- **Sınav:** `tests/acikhava.test.ts`, `tests/el.test.ts`.

## V5 Duraklar

**[Karar]** (sahibi, 28 Aralık 2026, 01:28): "oyunda ulaşım noktaları tam belli olmuyor duraklar istasyonlar falan. Haritada bulmakta zorlandır yürürken. Çöz." Ardından: "daramcık’tan başka semtlere ya da şehirlere gitmenin yolu yok mu?"

**Eksik buydu:** çıkışlar vardı ama görünmüyordu. Köşedeki haritada ve büyük haritada durak işareti, Daramcık'ın yer listesinde otobüs durağı yoktu.

- **Sokakta:** her durağın yanında direk, renkli tabela ve yerde dönen halka; ağacın, aracın arkasında kalmaz, gece ışır. Otobüs yeşil, metro kırmızı, metrobüs turuncu, vapur mavi, otogar mor, tramvay pembe, yürüyüş kahverengi; bütün şehirlerde aynı.
- **Ekran kenarında:** görünmeyen en yakın iki durağın yönü ve uzaklığı. Kartların, düğmelerin ve sözlerin üstüne binmez. Mola menüsündeki "Yol işareti" kapatınca bunlar da kapanır.
- **Köşedeki harita:** işaretler; dışarıda kalan durak kenarda bekler. Telefonda her sözde kaybolmaz, yalnız söz üstüne gelecekse çekilir.
- **Büyük harita:** adıyla işaretler, üstte "Duraklar" listesi (en yakın önce, metresiyle). İşarete ya da listeye dokunan oraya yürür.
- **Rota** (haritanın üstündeki düğme; adını Claude koydu, sahibinin isteği 02:02: "daha cool ve elit bir isim bul"): şehir seçilir, yer seçilir, karakter en çabuk gidilecek durağa yürür ve o yerin sayfası kendiliğinden açılır. Doğrudan gidilmeyen yerde önce nereye gidileceği yazar.
- **Daramcık, Kadıköy'ün mahallesidir [Karar]** (28 Aralık 2026, 02:02): "Daramcıktan vapur değil, tramvay ile Kadıköy’e gidilir. Daramcık, Kadıköy’ün bir mahallesi gibi düşün tasarla." Aynı tramvay iki mahalleden geçer: Daramcık'ın yedi durağının her birinden Altıyol'a on dakika, dönüşte İskele Meydanı. Bilet aynı, abonman geçer. Daramcık İskelesi'nden vapur karşıya gider: Eminönü ve Beşiktaş **[Öneri]**. Vapurların süresi tarifeye yakındır (Kadıköy–Eminönü yirmi dakika; eskiden kara yolunun süresi yazıyordu).
- **Binaların rengi [Karar]** ("haritada neyin ne olduğu iyi anlaşılsın"): büyük haritada her bina ne olduğunu simgesi ve rengiyle söyler (ev, yeme içme, dükkân, sağlık, resmî ve okul, kültür ve ibadet, park ve spor, gece); anahtarı haritanın üstünde, "Yerler" listesi aynı başlıklarla. Oyun bunu binanın adından ve tezgâhından kendisi çıkarır (`world/street/neresi.ts`).
- **Yan düzeltme:** Konak'ta Alsancak Gar tramvay durağının yerinde saksı duruyordu, kaldırıldı.
- **Teknik:** `world/street/isaret.ts` (renk, söz, şekil), `sim/street/isaret.ts` (duraklar ve yol tarifi), `render/durak.ts`, `world/street/neresi.ts`, `ui/street/semtler.ts`, `ui/citymap.ts`; iki mahallenin tramvayı `world/areas/index.ts: TRAMLA`, `sim/gecis.ts: tramKapilari`. Kayıt biçimi değişmez. Yeni semt hiçbir şey yazmadan bunları alır.
- **Sınav:** `tests/isaret.test.ts` (her yerden her yere yol var mı); sayfada `durak` denetimi.

## W4–W8 Büyük dünya

**Sahibinin eklediği satır [Karar] (24 Aralık 2026):** mini golf, yamaç paraşütü, ganimetli dalış (GTA 6) W4'te gelir.

**Kural [Karar]:** yerler **gerçektir**; ilçenin kendi meydanı, caddesi, yapısı, kendi sırasıyla. Dükkânlar ve insanlar uydurmadır. Birebir kopya değil, tanınan ve tutarlı bir piksel hâli ([SEMT_REHBERI.md](SEMT_REHBERI.md), 4. bölüm). Her yer başka bir **hayat**
sunar, başka renkte aynı sokağı değil. Tablodaki yapılar başlangıç listesidir; yazan, kaynaktan doğrular ve tamamlar.

Otuz yerin tamamı, kimlikleri ve 2017 notlarıyla [YERLER.md](YERLER.md) içindedir; W4–W7 yerlerini Astra A2–A5 paketlerinde yazar.

| Paket | İlçe | Tanınacak yerler | Geçim | Düzeni |
|---|---|---|---|---|
| W2 | **Kadıköy** (bitti) | İskele Meydanı, Boğa, Süreyya Operası, Aya Triada, Kadife Sokak, Moda, Haydarpaşa | Kafe, müzik, plak, öğrenciye ev | Tayfa zayıf, gürültü şikâyeti çok |
| W4 | **Üsküdar** | Mihrimah Sultan Camii ve meydan, sahil, Salacak, Kız Kulesi, Kuzguncuk yokuşu | Hastane, vakıf, iskele esnafı | Dedikodu hızlı, suç az |
| W4 | **Beşiktaş** | İskele ve meydan, Çarşı, Barbaros Bulvarı, Akaretler, Ortaköy Camii ve köprü | Ofis, ajans, gece hayatı | Güvenlik ve kamera çok |
| W4 | **Fatih: Eminönü** | Galata Köprüsü, Yeni Cami, Mısır Çarşısı, Sirkeci Garı, Kapalıçarşı hanları | Toptan, hamallık, atölye; D4'ün malı buradan alınır | Eski aileler, sert pazarlık |
| W4 | **Ümraniye** | Alemdağ Caddesi, çarşı, sanayi siteleri | Sanayi, servis, gece vardiyası | Ucuz kira, uzun yol, işçi dayanışması |
| W5 | Beyoğlu, Şişli, Bakırköy, Ataşehir, Sarıyer, Eyüpsultan (Maltepe, Kartal, Pendik, Beylikdüzü çıktı **[Karar]**) | Her biri kendi meydanıyla (Beyoğlu: İstiklal, Taksim, Galata Kulesi) | İkişer ikişer | W4'te öğrenilene göre |
| W6 | Ankara · **Çankaya** (A1) | Kızılay, Güvenpark, Konur Sokak, Kocatepe, Kuğulu Park, Atakule | Memurluk, dershane, avukatlık | Sıra, evrak, tanıdık; memur kariyeri asıl burada |
| W6 | Ankara · Altındağ (Ulus, Kale, Hamamönü), Yenimahalle, Mamak ve kalanlar | Kendi yerleri | Üretim, yerel esnaf | |
| W7 | İzmir · **Konak** | Saat Kulesi, Kemeraltı, Kızlarağası Hanı, Kordon, Asansör | Kafe, çarşı, liman | Rahat tempo, turist parası, yazlıkçı |
| W7 | İzmir · Karşıyaka, Bornova ve kalanlar | Kendi yerleri | Üniversite, sahil | |
| W8 | Bursa, Antalya, Adana, Trabzon, Gaziantep, Eskişehir | Önce her birinin merkezi | Otomotiv, turizm, tarım, liman ve yayla, mutfak ve ticaret, öğrenci şehri | |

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
| Tüketici fiyatları, ay ay | Ocak 2018 – Aralık 2025, TÜİK (2003=100) | [Hazine ve Maliye Bakanlığı, Fiyatlar](https://ms.hmb.gov.tr/uploads/2026/01/V-FIYATLAR-fe274f44a0a0fc7c.pdf) |
| Kira tavanı, ay ay | 2018 üretici, 2019'dan sonra tüketici fiyatları; %25 dönemi | [Hukuki Haber, tablo](https://www.hukukihaber.net/aralik-ayi-kira-artis-orani-yuzde-5851-oldu) |
| Dolar, avro, politika faizi | Yıl ortalamaları ve yıl sonları, 2017–2025 | [Hazine, temel ekonomik göstergeler](https://ms.hmb.gov.tr/uploads/2026/01/temelekonomikgostergeler-58570852c68efb27.pdf); 2020–2021 ay ay [2021 sayısı](https://ms.hmb.gov.tr/uploads/2021/12/temelekonomikgostergeler.pdf). 2018, 2019, 2022, 2023'ün aylara dağılımı yaklaşıktır; yıl ortalamaları resmîdir |
| Konut fiyatları | Aralık 2018 yıllık +%5,4; 2021 endeksi 247,2; 2022 662,5; 2023 1163,2 (2017=100); 2024 +%29,4; 2025 +%29,0. 2019–2020'nin arası bu ikisinden bölünmüştür | TCMB, [2018](https://www.alomaliye.com/2019/02/19/aralik-2018-konut-fiyat-endeksi/), [2021](https://www.ekonomist.com.tr/emlak/konut-fiyat-artisinda-yeni-rekor-29384), [2022](https://www.alomaliye.com/2023/02/16/konut-fiyat-endeksi-kfe-aralik-2022/), [2023](https://www.alomaliye.com/2024/02/16/konut-fiyat-endeksi-kfe-aralik-2023/) |
| Elektrik, konut | 230 kWh'lik yıllık ve aylık faturadan kWh: 2017 ₺1.136,62 (yıl), Ocak 2021 ₺183,11, Ocak 2022 ₺370,80, Ocak 2023 ₺435 (ay) | [EMO çizelgesi](https://eski.emo.org.tr/ekler/c41c1b1ed506368_ek.pdf); Nisan 2025 ₺476,6 → ₺595,8 [BirGün](https://www.birgun.net/haber/dagitim-sirketlerinin-karni-doyacak-dar-gelirliden-sirketlere-bol-zamli-transfer-613020) |
| Su, konut (İstanbul) | m³: Ocak 2018 ₺4,59 → ₺4,37; Mayıs 2024 ₺23,72 → ₺32,28; 2025 ₺42,37 → ₺46,62. 2019–2023'ün aylara dağılımı yaklaşıktır | [CNN Türk 2018](https://www.cnnturk.com/son-dakika-istanbulda-su-fiyatlarina-indirim-geliyor), [NTV 2024](https://www.ntv.com.tr/ntvpara/istanbulda-suya-zam-yapildi,orUW2OOlkUOX2PNLZV2KMw), [Halk TV 2025](https://halktv.com.tr/ekonomi/istanbulda-suya-zam-geldi-2-938431h) |
| Kredi kartı azami faizi | Aylık, yarıyıl yarıyıl. Kasım 2020 – Temmuz 2024 resmî dizi; 2019 – 2020 ortası yaklaşık | [TCMB](https://tcmb.gov.tr/wps/wcm/connect/EN/TCMB+EN/Main+Menu/Statistics/Banking+Data/Maximum+Interest+Rates+for+Credit+Cards) |
| Bireysel emeklilikte devlet payı | %25; Ocak 2022'den %30; 1 Ocak 2026'dan %20. Hak ediş %15 / %35 / %60 / %100 | [Medyascope](https://medyascope.tv/2026/01/07/beste-devlet-katkisi-yuzde-30dan-yuzde-20ye-indi/), [EY sirküler 2026/3](https://www.ey.com/tr_tr/services/tax/sosyal-guvenlikte-gundem/sirkuler/2026/sirkuler-no-3) |
| Ramazan ve bayramların ilk günleri | 2017–2027 | Diyanet takvimi üzerinden: [2019](https://www.islamveihsan.com/2019-dini-gunler.html/amp), [2020](https://www.internethaber.com/2020-ramazan-ne-zaman-basliyor-diyanet-dini-gunler-takvimi-2065364h.htm), [2022](https://www.cnnturk.com/yasam/bu-yil-ramazan-ayi-ne-zaman-basliyor-diyanet-2022-ramazan-baslangici-hangi-gun-1760119), [2025](https://www.ntv.com.tr/turkiye/galeri-ramazan-ayi-baslangici-2025-ilk-oruc-ne-zaman-tutulacak-ramazan-ayi-ne-zaman-basliyor,SSzxWopbSEWE_XWRtrL6Hg) |
| Kurban bedeli, fitre | 2017: hisse ₺850, vekâletle yurt dışı ₺600; fitre ₺16 | [CNN Türk](https://cnnturk.com/ekonomi/diyanet-vekaletle-kurban-bedellerini-acikladi-664292), [İslam ve İhsan](https://www.islamveihsan.com/2017-fitre-miktari-ne-kadar.html) |
| Yılbaşı bileti | 2017 sonu: tam ₺60, çeyrek ₺15 | [Milliyet](https://www.milliyet.com.tr/gundem/2018-milli-piyango-yilbasi-buyuk-ikramiye-tutari-ne-kadar-iste-milli-piyango-bilet-fiyatlari-2580551) |
