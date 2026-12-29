# Yeni semt nasıl yazılır

Bu belge, haritaya yeni bir yer ekleyecek olan herkes içindir (Astra, Claude ya da sahibi). Kod bilmek gerekmez: bir semt **tek dosya veridir**, büyük yapıların resmi yanında ikinci bir dosyada durabilir.
**Yer gerçektir** (4. bölüm): Kadıköy yazıyorsan Kadıköy'ü, Çankaya yazıyorsan Kızılay'ı yazarsın. Uydurma semt adı yoktur.
En iyi örnek oynanan bir semttir: `src/games/social-engine/world/areas/istanbul/kadikoy/kadikoy.ts` (**Kadıköy**), yapıları yanındaki `kadikoy.yapilar.ts`. Yazmadan önce ikisini baştan sona oku.
Hangi yerler yazılacak, adları, kimlikleri, ön ekleri ve tanınacak yapıları: [YERLER.md](YERLER.md). Astra'nın sıradaki işi: [ASTRA.md](ASTRA.md).

## 1. Beş adım

1. **Başlat:** `node scripts/social-engine/semt-yeni.mjs ankara cankaya cankaya cnk "Çankaya"`
   Üç dosyayı (`world/areas/ankara/cankaya/cankaya.ts`, `cankaya.yapilar.ts`, `cankaya.mekanlar.ts`) ve listedeki satırı (`world/areas/index.ts`) kurar. İçindeki örnek hayat silinip yenisi yazılır; örnekten ne kaldıysa denetçi söyler.
2. **Yeri öğren** (4. bölüm), dosyanın başındaki `Yön`, `Sıra`, `Tanınan`, `Kaynak` satırlarını doldur. Önce kâğıtta düzen, sonra dosya.
3. **Yaz**, bu sırayla: zemin ve binalar → yapıların resmi → eşya, ışık → komşular ve sözleri → işler, hikâyeler, gün. Her adımda denetle, liste boşalana kadar düzelt:
   ```
   node --experimental-strip-types --no-warnings scripts/social-engine/semt-bak.mjs cankaya --yalniz-denetim
   ```
4. **Bak.** Aynı komut `--yalniz-denetim` olmadan dokuz büyük resim çıkarır (`/tmp/semt/cankaya`): yapılar gündüz ve gece, sokak sabah, akşam, gece, karda, telefonda, harita, bütün odaların içi, akşam mekânların önü.
   Hepsini aç, gerçek fotoğrafla yan yana koy, beğenmediğini düzelt, yeniden bak. **Resme bakılmadan yer bitmiş sayılmaz.** Tarayıcıda gezmek: `node scripts/social-engine/build.mjs`, sonra `node scripts/social-engine/serve.mjs`.
   Başka şehre Daramcık'ta Yokuş Han'ın önündeki **Rüzgâr Turizm servisinden** gidilir.
   Çalışma dalın main'den başka bir daldan başladıysa denetçiye söyle: `SE_TABAN=origin/<dal> node … semt-bak.mjs <kimlik>`.
5. `node scripts/social-engine/build.mjs`, sonra `node --test --experimental-strip-types --no-warnings src/games/social-engine/tests/{gecis,semtler,mekan,akis,sim}.test.ts` ve `node --test scripts/ip-register.test.mjs` (bu sonuncusu, başka ürünlerin adı metne karışmış mı diye bakar; “apartman yöneticisi” sözü de o listede: “bina yöneticisi” ya da “apartmanın yöneticisi” yaz). PR aç.

`semt-bak` üç satırda "tamam" demeli: **1. DENETİM** (tablolar tam mı), **2. BİÇİM** (yalnız kendi dosyaların mı), **3. HAYAT** (işlerin her anı, hikâyelerin her yolu, iki gün sohbet, her tezgâh).

### Biçimin dışına çıkılmaz [Karar]

> "astra formattan dışarı çıkmasın." (sahibi, 26 Aralık 2026)

- **Dokunulan dosyalar:** yerin kendi klasörü, `world/areas/index.ts` içinde kendi satırı, `build.mjs`in yazdığı `public/games/social-engine/`. Başka hiçbir şey: ne kural, ne çizim, ne sınama, ne belge, ne başka semt.
- **Alınabilenler:** `world/kisi.ts`, `world/oda.ts`, `world/plan.ts`, `areas/semt.ts`, `areas/mekan.ts`, `areas/ortak.yapilar.ts`, `core/time.ts`, yerin kendi dosyaları. Dosyada kod yok, veri var; tekrar için kısa yardımcı (`her`, `pencereler`) yeter.
- **Resim** yalnız çizim komutlarıyla (`world/plan.ts: Komut`), en çok 280 × 200. Resim, ses, font dosyası, ağ adresi, `Math.random`, tarih okuma yok. Yarı saydamlık, yumuşak geçiş, eğik bakış yok: piksel, düz üstten, neon.
- **Yeni sistem yok:** yeni alan, yeni düğme türü, yeni hizmet kimliği, yeni mini oyun yazılmaz. Biçimle anlatılamayan bir fikir **koda dönüşmez**, PR'a "eksik altyapı" diye yazılır; Claude yapar.
- **Denetçi gevşetilmez.** Denetçinin yanlış olduğunu düşünüyorsan PR'a yaz.

Denetçinin gerçek yer için istediği en az: 22 bina (6'sı girilir), 28 komşu (hepsinin `own` ve `bio`su var), 90 pikselden büyük 5 yapı, 8 kendi resmi, 3 iş, 3 hikâye, 10 söylenti, 6 sohbet, 5 mekân, 4 yol sözü, yılda bir gün, üç araba ve iki motor yeri, iki trafik şeridi,
iki cadde haritanın bir ucundan öbürüne, boş toprak en çok yüzde sekiz. Kadıköy'de 31 bina, 45 komşu, 4 iş, 5 hikâye var; ölçün odur.
**İstanbul'un çıtası daha yüksektir** ve kendi bölümü vardır: [YERLER.md, İstanbul](YERLER.md#i̇stanbul).

## 2. Dosyanın içi

| Alan | Ne |
|---|---|
| `on` | İki-dört harflik ön ek, sonunda nokta: `"cnk."`. Her bina, komşu ve kedi bununla başlar ki iki semtte aynı ad olmasın |
| `plan` | Harita (3. bölüm) |
| `kisiler` | En az 28 komşu. `P(kimlik, ad, hitap, yaş, ev, görünüş, kalkış, yatış, sosyallik, uğraşlar, iş)` (`world/kisi.ts`) |
| `kadinlar` | Kadın olanların kimlikleri (portre ve ses için) |
| `kediler` | En az 2: `[kimlik, ad, renk 0–5]` |
| `kapilar` | Nereden gelinip gidilir: `iskele` (yalnız denizi olan yerde), `durak`, `metro`, `metrobus` (yalnız `world/metrobus.ts: MB` içindeki semtlerde; oradaysa zorunlu), `otogar` (şehirler arası; her şehirde **bir** yerde, listede `otogar: true` yazanda), `yaya` (aynı ilçenin öbür semtine yürüyen yol). İlki boş ve açık bir yerde dursun. **Tabelayı oyun koyar** (direk, renk, halka, haritadaki işaret): her kapının hücresi ve iki yanındaki birer hücre boş kalsın, yapının üstüne ayrıca "METRO" ya da "OTOBÜS" yazma. İskele binası kapının güneyinde durur: çatısı halkanın altında başlar. `tramvay` kapısı yazılmaz, Daramcık ile Kadıköy'ün tramvayı içindir |
| `imza` | Semti kendisi yapan beş cümle: yer, ses, hava, yılda bir gün, başka yerde olmayan geçim. `yer` ilk gelişte ekranda okunur |
| `own` | Her komşunun kendi gününe dair üçer cümlesi |
| `bio` | Tanıştıkça anlattıkları: tam üç cümle, birbirinin devamı |
| `isler` | Kadrolu işler (aşağıda) |
| `hikayeler` | Komşuların hikâyeleri (aşağıda) |
| `plan.hat` | Kendi tramvayı varsa durakları ve sözü (yolu 9–13 satırındaki sokaktır) |
| `gunu` | Semtin yılda bir günü: `ad`, `ay`, `gun` (1–28), `from`–`to` (en az 45 dakika), yeri (`x`, `y`, `r`), düğmesi (`etiket`), sabah söylenen (`anlat`), orada olana söylenen (`soz`), `moral`. Boşta olan komşular kendiliğinden toplanır |
| `soylenti` | En az on söz: "Mahallede neler oluyor?" diyene, yeni bir şey yokken |
| `bilir` | Daramcık'ın sözlerinden burada da doğru olanlar (`sim/people/yerel.ts: YER`): denizi olan yer `"vapur"`, `"martı"` yazar; komşular o sözleri burada da söyler |
| `evSahibi` | Kiralık evlerin sahibi olan komşunun kimliği; kira ona ödenir. Yazılmazsa en yaşlısıdır |
| `ibadet` | İnanca göre yer adı (`sunni`, `alevi`, `hristiyan`, `yahudi`); kapısına `ibadet` hizmeti konur |
| `mekanlar` | Yerin gündüzü, akşamı, gecesi: en az beş mekân (aşağıda). Yanındaki `<kimlik>.mekanlar.ts` dosyasında durur |
| `yolda` | Oraya giden otobüste, dolmuşta, trende, vapurda duyulan en az dört ikili söz: `["Kızılay’da inecek var!", "Herkes Kızılay’da iniyor zaten."]`, her biri en çok 44 harf |
| `sohbet` | İki komşunun kaldırımda konuştuğu: en az altı konu, her birinde en az dört kısa söz (en çok 44 harf) |

**Görünüş** yedi sayıdır: ten 0–4, saç 0–7, saç biçimi 0–8, üst 0–13, alt 0–5, beden 0–2, eklenti (toplanır): 1 bıyık, 2 sakal, 4 gözlük, 8 önlük, 16 çanta,
32 yelek, 64 hırka, 128 kasket, 256 gitar, 512 uzun etek.

**İş** beş türlüdür: `vendor(unvan, yer, başlangıç, bitiş, günler, sattıkları)` tezgâhta durur; `hiddenJob(unvan, kapı, bina, başlangıç, bitiş, günler)`
içeride çalışır; `{ kind: "waiter", … }` garson (`w.garson0`–`w.garson4` yerleri şart); `{ kind: "route", route: "sweep" | "devriye" }` yürüyerek; `{ kind: "busk" }` sokak
müzisyeni. Semtin dışında çalışan için `hiddenJob` ve kapı olarak durağı yaz. `commute` yalnız Daramcık'ın vapuru içindir. Günler: `ALL`, `SIX` (pazar hariç), `WEEK`.

**Uğraşlar** boşlukla yazılır, sevilen önce: `tea bench stroll home cats watch meet shop fish halisaha`.

### İşler

Daramcık'ın işleriyle aynı biçimdedir (`world/work/jobs.ts`): `id` (ön ekli), `way` (iş kolu: hizmet, zanaat, buro, market, guvenlik, kamu, saglik, depo, cagri), `name`, `at` ("Plak Pasajı'nda"), kapısı `x`, `y`,
patronu ve yanındaki (`boss`, `mate`: komşu kimliği ya da `{ name, look }`), saatleri, günleri, yorgunluğu, `open` (yüz haftanın kaçında ilan var), basamakları `rungs` ve camdaki kâğıdı `card`. Maaş 2017 lirasıyla nettir, asgari ücret ₺1.404'tür; oyun yıla göre kendisi artırır.
`anlar`: işte başa gelen en az dört şey, `an(id, metin, yol, yol…)`. Yol: `[düğme, zar ya da null, ne oldu, etkisi, zar tutmazsa, etkisi]`. Etkiler kısa yazılır: `n` patronun gözü, `b` patronla komşuluk, `a` yanındaki, `m` moral, `p` lira, `e` enerji, `i` itibar: `"n6 m3 p-10"`.
Başka semtten işe gitmek kendiliğinden çalışır: oyuncu kendi durağından biner, yol mesaiye eklenir. Başka şehirden gidilmez.

### Hikâyeler

`{ kim, ad, nerede, sahneler, sonlar }`. Sahne: `id` (ön ekli), `ac` (oyuncunun ağzından açan cümle), `anlat`, istenirse `saat: [kaçtan, kaça]`, `bag` (en az yakınlık) ve bunlar varsa `bekle` (defterde yazan). `ek`: hikâye bir izi hatırlıyorsa eklenen cümle.
Yol: `id`, `soz`, `olur`; zar atılıyorsa `zar: ["karizma", 5]`, `olmaz`; `etki` ve `olmazEtki` (`bag`, `moral`, `itibar`, `maneviyat`, `enerji`, `para` (eksi: oyuncu öder, düğmede yazar), `ogret`, `iz`); sonra ya `sonra` ile `gun` ya da `son`. `varsa: "iz"` yalnız o iz varsa, `"!iz"` yoksa gösterir.
Kimse düğmesiz sayfada kalmasın: her sahnede en az bir koşulsuz yol olur. Üç sahne, her sahnede iki-dört yol, en az iki son iyidir. Hepsine varıldığını denetçi sayar.

### Mekânlar [Karar] (sahibinin sözü, 27 Aralık 2026)

> "her şehir ve semte uygun olarak oyun mekaniklerini yerleştir. … daramcık'ta her şey var. diğer semtlerde her şey olmak zorunda değil. … mesela fatih'te amhane olmaz … pavyon var ankarada önemli detaylardan. istanbul ve izmir pavyon bulundurmaz sevilmez daha çok gece kulubu olur. ama ankaralılar pavyon sever."

Bir yeri o yapan, içinde ne **olduğu** kadar ne **olmadığıdır**. Hangi ilçede ne olur, ne olmaz, içki var mı: `world/areas/mekan.ts` içinde `UYGUN`. Denetçi buna bakar; liste yanlışsa değiştirme, PR'a ya da nota yaz. Her yerin fikirleri [YERLER.md](YERLER.md) sonunda.
Örnek dosya: `cankaya.mekanlar.ts` (altı mekân). Biçim: `world/areas/mekan.ts` içindeki `Mekan` ve `Eylem`; kuralları oyun yürütür (`sim/play/mekan.ts`), sen yalnız yazarsın.

- **En az beş mekân**, her biri başka türden; dördü ilçenin kendi listesinden. En az biri akşam dokuzdan sonra açık. En az iki iş bir komşuyla (`biri`), en az iki iş zarla (`zar`).
- **Görünür olsun.** `yer`: ya kapısı güneyinde duran bir bina, ya da kenarı üç karodan yakın kendi çizimin (merdivenli neon kapı, sandal, kabin, tezgâh). Gece yerleri için hazır çizim var: `neonKapi("TEL KOPTU", "#2fd6a0", "#ffe9a8", "saz")`; `decor`daki y, ayağının bastığı çizgidir (binanın güney duvarı).
  Yalnız resim olan şeye hayat ver: teleferik binilsin, sandal açılsın, müze gezilsin, park oturulsun.
- `x`, `y`: önünde durulan boş hücre. Bir tezgâha ya da başka mekâna 1,4 karodan yakın olmasın.
- **`isler`**: iki-altı iş. `ad` düğmede yazar (en çok 34 harf, fiil), `dk` süresi, `tl` 2017 lirasıyla fiyatı (yazıda fiyat geçmez), `enerji`, `kere` günde kaç kez, `saat`, `mevsim`, `acik: true` (yağmurda, fırtınada olmaz).
  `olur` sırayla söylenen en az iki söz, `zar` varsa `olmaz` ve `olmazEtki`. `etki` harflerle: `m` moral, `e` enerji, `i` itibar, `v` maneviyat, `b` yanındakiyle bağ, `t` tokluk, `s` sağlık, `a` kadeh (yalnız içkili yerde), `p` lira, `k` polisin gözü; öğreten: `ir be zi ka so ma`. Ölçü: iyi bir akşam `m7`, küçük bir an `m3`.
- **`dedikodu`**: ertesi gün komşuların dediği, içinde `{ad}`.
- **Oyunun kendisi ekler, sen yazma:** pavyonda masa, şişe, şarkı isteği, oyun havası, şişirilen hesap ve kapıdaki adam; gece kulübünde pist; içkili yerde kadeh; hamam ve kaplıcada temizlenmek; sandalda kürek; pazarda ve halde ucuz erzak; sanayide ucuz tamir. Senin işlerin bunların **yanına** o yere özgü anı koyar.
- **Pavyon** yalnız Ankara'da, Çankaya (Maltepe tarafı) ve Ulus'ta. `kadro` ister: assolist, garson, kapıdaki, en az dört uydurma parça. Herkes yetişkin ve kendi işinde; açık sahne yazılmaz, kimse aşağılanmaz. İşin güzelliği hesapta, peçetede, saz arasında.
- **Olmaz:** Daramcık dışında amhane ve benzeri. Madde adı, dozu, nereden alındığı. Cami, türbe, okul önünde içki. Gerçek işletme adı. İnançla alay: ziyaret yerinde nükte insana dairdir, inanca değil.

### Özel mülk [Karar] (sahibinin sözü, 27 Aralık 2026)

> "manyak iyi fikir. her semte özel böyle bir özel mal mülk ekle mekaniğe uygun."

Her yerde bir tane: o yere benzeyen, daire olmayan bir mal (kapalı çarşıda dolap, eski sinema, gezi teknesi, yarış atı). Verisi `<kimlik>.mulk.ts` (`MULK`; biçim `world/areas/mulk.ts`, örnek `konak.mulk.ts`), yerin dosyasında `mulk: MULK`. Şimdilik Claude yazar; yeri yazan şunları bırakır:

- `<ön ek>mulk` kimlikli bir yapı (ya da dört karo içinde bir çizim), cephesinde SATILIK ya da DEVREN levhası (`["levha", x, y, "SATILIK", …]`; satın alınınca oyun kendisi indirir).
- Güneyinde boş bir kapı önü: orada kasa, saksı, direk durmaz, başka kapıya 1,4 karodan yakın olmaz.
- Ona bakabilecek yetişkin bir komşu.

Sayılar: fiyat 60 bin – 2,5 milyon; üç hazırlık işi, her biri fiyatın yüzde 3–25'i; yılda koyduğunun yüzde 9–16,5'i. En az üç dert, yazın da kışın da ikisi. Üç iş: ilki parasız, zarsız, her mevsim. İçinde uyunabilen yere `yatak: true`.

### Gerçek yapının aslı [Karar] (sahibinin sözü, 27 Aralık 2026)

> "galatasaray lisesi devlet lisesi o yüzden orjinal o kalsın. renk değişmi yapmasın. orjinalliği yakın kalsın."

Okul, müze, cami, kilise, gar, kültür merkezi: adı, rengi, kuruluş yılı, kapısı gerçeğine olabildiğince yakın çizilir. Çizilmeyen: futbol kulübü arması, şirket logosu, marka.
Uzaktaki bir yapı küçük çizilecekse suyun ötesinde ya da damların arkasında durur, meydanın ortasında durmaz. Uzun adlı sokak levhasının iki ucu da direkten açıkta olur.
**Adada** (`ada: true`) motorlu araç yazılmaz: `park`, `araclar`, benzin yok; `trafik` şeritleri fayton yoludur.

## 3. Harita

Izgara her semtte **120 × 36** karodur ve bütün eni yaşanır: caddeler 2. karodan 118. karoya kadar gider, araları bina, park, avlu, meydan, pazar yeridir.
- **Satırlar sabittir:** (aradaki doku değil: her şehrin planı [ASTRA.md, iş 11](ASTRA.md#11-her-semtin-kendi-planı)) iki cadde haritanın dışında da sürer, arkadaki evler bu satırlara göre dizilir; kaydırma. 0–2 boş kalsın. Evler 3–9, sokak 9–13, ikinci sıra ev 14–20, ikinci sokak 20–24. Denizi olan semtte 24–27 rıhtım, 27'den aşağısı su (`sea: true`). Denizsiz semtte
  26'dan aşağıya zemin yazma; oraya şehrin kalanı çizilir.
- **`ground`**: `[x0, y0, x1, y1, tür]`; sonraki öncekinin üstüne yazılır. Türler: `COBBLE` sokak, `PLAZA` meydan, `GRASS` park, `ALLEY` aralık, `QUAY` rıhtım, `PIER` iskele, `BRIDGE` köprü.
- **Binanın adı ne olduğunu söylesin** ("Kıtır Fırın", "Pens Terzi", "Bebek Camii"): büyük haritadaki rengi ve simgesi adından ve tezgâhından çıkar (`world/street/neresi.ts`). Adından anlaşılmayan bina "Dükkân, iş" sayılır.
- **`buildings`**: en az 22. Kapı güneye bakar: `res` ev sahiplerinin kapısı (evin hemen altındaki hücre). Girilen yer (en az 6) `venue: true` ve
  `door: { out, in }` ister. Oda en az 6 × 6 olsun.
- **`odalar`**: hazır odalar (`world/oda.ts`): `daire(ev, x0, y0)`, `bakkal`, `lokanta`, `cayOcagi`, `dukkan(ad, x0, y0, genişlik, mal)`. `mal` dükkânın duvarında duran şeydir, **işine uysun**: `"shelf"` bakkaliye, `"books"` kitap, `"giysi"`, `"kumas"`, `"saat"`, `"alet"` alet ve parça, `"bakir"`, `"cicek"`, `"kagit"`, `"tel"` bobin, `"bisiklet"`, `"elektrik"`, `"kutu"`. Saatçide konserve, çiçekçide gazoz durmasın. Kuralların adıyla aradığı yerleri kendileri koyar. Kendi odanı elle de yazabilirsin.
- **`props`, `benches`, `tables`, `spots`, `lamps`**: eşya, bank, masa, durulacak ve oturulacak yer, lamba. Yer adları **aynı kalır**, çünkü kural onları adıyla arar: `w.cay`, `w.bakkal`, `c.bakkal`,
  `w.lokanta`, `c.lokanta`, `w.garson0`–`4`, `feed` (kedi mamasının döküldüğü yer), masa türleri `teaIn`, `teaOut`, `lok`. `w.` çalışan, `c.` müşteri yeridir.
- **`hours`**: `cay`, `bakkal`, `lokanta` ve girilen her binanın kendi kimliği; gece yarısından sayılan **dakika** olarak açılış ve kapanış (`[420, 1410]`: 07.00–23.30).
- **`homes`**: beş büyüklükte ev, sırasıyla bodrum, 1+1, 2+1, 3+1, arka sokakta 2+1 (aynı bina birden çok kez yazılabilir). Oyuncu bunlara **taşınabilir**; kira ilçenin katsayısından kendiliğinden gelir, ilk evin kapısına ilan kâğıdı kendiliğinden asılır. Her evin `.bed .seat .cook .dolap .misafir` yerleri olur; `daire(…)` bunları koyar.
- **`services`**: oyuncunun tezgâhları. Var olan kimlikler kullanılır, kendi kapısına konur: `atm`, `eczane`, `pasaj` (ikinci el), `berber`, `giyim`, `kahve`, `ibadet`, `benzin`, `salon`, `kutup`
  (kütüphane), `saglik`, `muhtar`, `hamam`, `terzi`, `nalbur`. Sayfanın içi Daramcık'taki ile aynıdır; `label` senin semtinin adıyla yazılır.
- **`names`**: sokakların ve meydanların adı; ilk uyan geçerlidir, sonuncusu semtin adıdır. Büyük haritaya da bunlar yazılır.
- **`look.resimler`**: yerin **kendi yapıları ve eşyası**. Resim de veridir: `w` (en çok 280), `h` (en çok 200), `ox`, `oy` ve çizim komutları. Küçük şeyler için: `r` kutu, `e` elips, `l` çizgi, `p` nokta, `blok` ışıklı kutu, `tugla`, `harf`,
  `levha` (x yazının ortasıdır), `satir`. **Yapılar için:** `tas` kesme taş, `almasik` taşla tuğla sıra sıra, `cam` ve `kemer` pencere, `govde` yuvarlak kule, `kubbe` kurşun kubbe, `kulah` sivri külah (`kavis` 0 düz, 1 çan gibi), `cati` eğik çatı
  (`arduvaz` ya da `kiremit`), `alinlik` üçgen, `sutun`, `korkuluk` (`world/plan.ts: Komut`). Akşam pencerelerin üçte ikisi kendiliğinden yanar; `gece` akşam üstüne çizilen, `parlak` karanlıkta sönmeyen yer, `projektor` taşa vuran ışıktır. `parlak` yalnız yazılı tabela gibi dolu ve küçük yerler içindir; büyük bir dikdörtgen gece
  gündüz gibi parlar. Işıklı su, ampul dizisi, göldeki yansıma için `isiyan: true` yaz: o zaman `gece` ne çiziyorsa yalnız o parlar, `parlak` gerekmez.
  Dış çizgi kendiliğinden gelir, çevrede bir piksel pay bırak. Bir karo 20 × 15 pikseldir; `ox`, `oy` resmin sol üst köşesinin karonun köşesine göre yeridir.
- **`kose`** (isteğe bağlı): yerin akşam köşesi ve onu tutanlar. Biçimi `world/areas/kose.ts`, örneği Kadıköy'ün `kose`si: yeri, tayfası, reisi, rengi, iki kişinin görünüşü, reisin kuvveti (3–9), sözleri. Levhanın ya da ağacın arkasına koyma; semtin komşusu reis olmaz; ne iş yaptıkları anlatılmaz.
- **Kullanma:** `gizli`, `ic`, `kulup` yalnız Kadıköy'ündür (sahibinin sözü, 26 Aralık 2026). Bir odada oturulan koltuk ya da duvardaki resim için `Resim.arka: true` serbesttir; oturan önde kalır.
- **Girilmeyen büyük yapı** (cami, opera, kilise, gar) bir binadır: `buildings` içinde yeri, `look.houses` içinde `anit: "resmin adı"`. Ayağı binanın güney kenarına, ortaya oturur; büyük haritaya da kendisi çizilir. Karşı kıyıda ya da suyun içinde duran
  yapı `look.decor`a yazılır, haritanın biraz dışına da taşabilir. Yerde duran küçük anıtın hücrelerini `solid` alanına yaz.
- **Hazır çizimler** (`areas/ortak.yapilar.ts`): `minare`, `bayrak`, `bayrakDiregi`, `otobus(renk)`, `dolmus(renk)`, `balikTezgahi`, `kavanozlar`, `ortu`, `kayalar`; yardımcılar `her`, `pencereler`, `ton`. Aynı şeyi yeniden çizme.
- **Resmin gölgesi** `sh`: `[x, y, rx, ry]`, resmin kendi pikseliyle. Yazılmazsa gölge olmaz.
- **`look.mozaik`** meydanın ortasındaki taş işi (`[x, y, yarıçap, desen]`; desen `"halka"`, `"yildiz"`, `"isin"`, `"dalga"`, `"kilim"`). **Her meydan aynı daire olmasın:** aynı şehirde iki yer aynı deseni kullanmasın, meydanı yuvarlak olmayan yere hiç koyma. **`look.tasIskele`** iskelenin tahta değil taş olduğu.
- **`look.araclar`** bütün gün orada duran araç (taksi durağı, motor); altındaki hücreler `solid`a yazılır. **`park`** dışarıdan gelenlerin bıraktığı araba ve motor yerleri: `{ arabalar: [[x, y, yön]…], motorlar: […] }`, yön 0 cadde boyunca, 1.57 aşağı doğru.
- **V1’de park.** Bir cep sürerken yolu kesiyorsa yalnız o satıra dördüncü bir sayı, karşı kenardaki y konumunu ekle. Kadıköy örneği `[106.6, 23.2, 0, 20.8]`. Yaya geçerken aynı kalır. Sürücü için karşı taraf doluysa araç yerinden oynamaz.
- **Pompa ve çekici.** Kadıköy’deki gibi `services` içine `{ id: "benzin", label: "Pompaya yanaş · Moda Caddesi", x: 117.5, y: 20.5 }` ekle ve yolun yanındaki sabit hücreye `["pump", 118, 19]` koy. Sokağın adını ve konumları semte göre değiştir. Pompanın yanında tamir ve çekici için birkaç boş yol karosu bırak. Pompa yoksa çekici durak veya otogar arar.
- **`trafik` (zorunlu, 2–3 şerit).** Yerin kendi arabaları burada gidip gelir: `[sol, boy, y, dönüş]`. Örnek `[68, 12, 22, 1]`: 68. karodan başlar, 12 karo gider, ortası 22. satırdadır, uçta 1 karoluk yarım daire ile döner. Boy en az 7. Geniş ve boş bir yol seç: lamba, park cebi, bank, tramvay yolu değmesin. Yayaya kapalı sokağa koyma. Otobüs, durağının caddesinde iki yana 36 karo sürer; o aralığa şerit koyma, öbür caddeyi seç. Yer azsa aynı şeridi iki kez yaz, iki araba karşılıklı gider. Denetçi şeridi baştan sona sürer, çarpan yeri söyler.
- **Metro ve tramvay.** Hatlar gerçektir ve hazırdır: `world/ulasim.ts`, **dokunma**. Yerin yanında gerçekten bir durak varsa listedeki kendi satırına `istasyon: "Ulus", yuru: 3` yaz (durağın adı o dosyadaki gibi, `yuru` haritadan durağa kaç dakika yüründüğü).
  Durağın girişi haritadaysa `kapilar` içine `metro` kapısı koy; değilse trene otobüs durağından binilir. Durağı olmayan yere uydurma durak yazma. Hat 2017'den sonra açıldıysa oyun gününü kendisi söyler. Yanlış ya da eksik durak görürsen PR notuna yaz.
- **Otobüs ve dolmuş.** Aynı şehirde geçerli hedefi olan `durak` kapısından çalışır. Yatay caddenin yanında altı karoluk bir yanaşma yeri bırak. Sabit otobüs resmi gerekmez. Taksi hedeflerini yerel duraklar sağlar.
- **`look.flags`** sokağın üstündeki ipler: `[x, y, uzunluk]` bayrak, dördüncü değer `"isik"` ampul, `"fener"` kâğıt fener; son ikisi akşam yanar.
- **`look.levhalar`** sokak levhalarının iki satırı (`decor` içinde `levha`, `a` sırası). Levha okunur: önünde (güneyinde) üç karo içinde ağaç durmaz, denetçi söyler. Bittiğinde sayfada harf harf
  baktır: `SE_OUT_DIR=/tmp/mk node scripts/social-engine/build.mjs && SE_ROOT=/tmp/mk node --experimental-strip-types --no-warnings scripts/social-engine/levha-bak.mjs <kimlik>`. Her levha "okunuyor" demeli. Gece levhaya küçük bir lamba vurur, sen bir şey ekleme.
- **`hat`** (tramvay): durağın tabelası `x`'in iki karo sağında durur; dükkân tabelasının önüne gelmesin, denetçi söyler. Yeni, uzun araç geçiyorsa `yeni: true` (İzmir); kırmızı nostaljik araç yalnız Kadıköy ve İstiklal'dedir.
- **`look.houses` içinde `arch: true`** camlı kubbedir, uzaktan cami sanılır: en çok bir binada, o da han, pasaj ya da hamamsa.
- **`look.yazilar`** hazır çeşme, çiçekçi, büfe ve kulenin üstündeki söz.
- **`look`**: her binanın rengi, çatısı, tabelası (tabela kısa olsun, sığmazsa denetçi söyler), oda zemini, zeminin renk tonları (`tones`; semtin havası en çok buradan gelir), süsler, güvercinlerin yeri, haritadaki kısa adlar.

## 4. Nasıl olmalı

### Gerçek yer kuralı [Karar] (sahibinin sözü, 26 Aralık 2026)

> "ikinci semt random olmayacak. direkt kadıköy'e başlamalıydın." · "birebir aynı olamaz ama tutarlı bir pixel art kadıköy istanbul vesaire olmalı. oyun formatına da uygun."

1. **Önce yeri öğren.** Yazmadan önce en az beş kaynağa bak (ansiklopedi, belediye, ulaşım haritası, fotoğraf) ve dosyanın başına `// Kaynak: tr.wikipedia.org/wiki/…` diye yaz (başında `https` olmadan; oyunun kaynağında ağ adresi bulunmaz, sınaması var). Şu listeyi çıkar ve PR'a koy: nereden gelinir (iskele, metro, durak), hangi meydana çıkılır, hangi cadde nereye
   gider, hangi yapıların önünden geçilir, akşam nerede toplanılır. Yapıların fotoğrafına bak: kaç katlı, çatısı ne, rengi ne, kulesi nerede.
2. **Sıra korunur, ölçü korunmaz.** Harita 120 karodur; gerçeğin küçüğü. Ama iskeleden çıkan aynı sırayla yürür. Kadıköy'de: iskele → meydan ve İskele Camii → Söğütlüçeşme → Altıyol ve Boğa → Bahariye, Süreyya Operası → Aya Triada → Moda.
   Haritanın yönünü seç ve dosyanın başına yaz: `// Yön:`, `// Sıra:`, `// Tanınan:` (Kadıköy'de yukarısı doğu, deniz aşağıda, Haydarpaşa solda, Moda sağda).
3. **Tanınacak yapılar çizilir.** Orayı bilen biri ekrana bakınca adını söyleyebilmeli. En az **altı** yapı ya da köşe: ne varsa o. Birebir kopya değil; onu o yapan iki-üç şey (külahlı iki kule ve saat, üç kemerli pencere ve sundurma, tek kubbe ve bir minare).
4. **Gerçek olan:** şehir, ilçe, semt, cadde, sokak, meydan, park, iskele, durak, anıt, ibadethane, gar, müze, opera gibi herkesin olan yerlerin adı. **Uydurma olan:** bütün dükkânlar, apartmanlar, okullar, işyerleri ve **herkes**.
   Gerçek marka, dükkân, kulüp, parti, yaşayan ya da yaşamış bir kişi konuşmaz, anlatılmaz; bir yerin adında geçiyorsa yalnız yer adıdır.
5. **Toplu taşıma 2026–2027'nindir [Karar]** (sahibi, 27 Aralık 2026: "Tüm şehirler ve semtler için Toplu taşımayı 2026-2027'ye göre inşa et baba detayları ona göre düzenle."). Metro, tramvay, banliyö treni, vapur ve durakları bugün nasılsa öyledir ve oyunun ilk gününden açıktır; "daha açılmadı", "tren çalışmıyor" yazılmaz.
   Oyunun takvimi, fiyatları ve hayatın kalanı yine 2017'de başlar. **Geri kalanın yılı 2017.** O yıl ne vardıysa o: Haydarpaşa'da tren yoktu, o yüzden Makinist Şakir rıhtımda bekler. Tarih ve olay yazıyorsan kaynağını PR'a koy; emin olmadığını yazma.
6. **Oraya yakışan hayat.** İşler, hikâyeler, yılda bir gün, söylentiler oranın kendisinden çıksın. Klişe ve karikatür değil; orada yaşayan okuyunca gülümsesin.
7. **Bizim oyunumuz:** piksel, düz üstten, neon. Renkler `look.tones` ile yerin havasını alır, biçim aynı kalır.

### Kalanı

- **Kopya semt olmaz.** Başka renkte aynı sokak değil, başka bir hayat. Meydanın biçimi, sokakların yönü, dükkânların türü öbürlerinden farklı.
- Komşular **yetişkindir**. Her birinin huyu, işi, kendi lafı olur. Dil: sahici, kısa, nükteli Türkçe; kimse açıklama yapmaz, konuşur. Bir cümle en çok 130 harf.
- Gündelik ortak sözlerden Daramcık'ın yerlerini ya da Daramcıklı birinin adını anan başka yerde söylenmez (`sim/people/yerel.ts`); oranın da olanlar `bilir` ile geri gelir. Yerine geçen, senin yazdığın `own`, `soylenti` ve `sohbet`tir. Ne kadar çok yazarsan semt o kadar kendi sesiyle konuşur.
- Yıl **2017'dir**; fiyat yazma, oyun kendi hesaplar.
- Görünüm aynı: piksel, düz üstten, neon. Resim, ses, font dosyası eklenmez.
- 18+ sınırları HANDOFF 1. bölümdedir ve burada da geçerlidir.
- Aynı semtte aynı hitap iki kez geçmez; Daramcık'taki bir komşunun adı kullanılmaz.

## 5. Bugün çalışan ve sonra gelecek olan

| Çalışıyor | Sonraki paketlerde |
|---|---|
| Yürümek, girmek, oturmak, konuşmak, tanışmak, telefon numarası, alışveriş, garson, çay, yemek, kedi | |
| Semtin kendi işleri, hikâyeleri, yılda bir günü, söylentisi (W2) | |
| Semtin kendi gündüzü ve gecesi, yağmur, kar, ışıklar, köşe haritası, büyük harita; oraya taşınmak, orada kirada oturmak (W3a) | |
| Kendi tramvayı, büyük yapıları, gece ışıkları (W2) | |
| Uzaktan mülk ve müdür, yerel itibar, köşe ve tayfa (W3b–d) | |
| Şube ve karakol (W3e), ikisi de isteğe bağlı | |
| Vapur, otobüs, dolmuş, taksi, gerçek metro ve tramvay hatları, şehirler arası otobüs (6 saat), yürüyerek (aynı ilçe), kendi aracınla ya da komşunun arabasıyla; her birinin kendi geçiş sahnesi var, şehrin silüetini kendisi seçer (V1, V2) | Yolda yaşananlar (W4) |
| Daramcık'taki kira, borç, dava, telefon işlemeye devam eder | |

Kiralık ve satılık evler `homes`tan gelir. Satılık evi ayrıca yazma.

### Şube ve karakol nasıl yerleştirilir

- Şube için sokaktan girilen bir binaya `venue: true` ve `door` ver. `odalar` içine `dukkan("sube", x0, y0, genişlik)` koy. `services` içinde bir `sube` hizmeti tezgâhın müşteri tarafında (`c.sube`) durur. Müdür için `w.sube` aynı odada kalır. Henüz gidilmemiş semtin adresini telefonda göstermek için `world/areas/index.ts` içindeki kendi satırına `sube` alanında binanın adını yaz. Örneği Kadıköy’deki Saatli Han.
- Polis merkezi için kimliği semtin ön ekiyle başlayan bir bina kullan. Kadıköy’de `kad.karakol` ve `look.houses` içinde POLİS tabelası var. `services` içine bir `karakol` ekle. Sokaktaki kapının ortası x = (x0 + x1) / 2, y = y1 + 0.5 olmalı. Önünü boş bırak. Semte özgü karşılama ve çıkış sözleri için isteğe bağlı `karakol: { masa, cikis }` kullan. Çekilen aracı ve gözaltı kaydını oyun izler.
