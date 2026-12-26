# Yeni semt nasıl yazılır

Bu belge, haritaya yeni bir semt ekleyecek olan herkes içindir (Astra, Claude ya da sahibi). Kod bilmek gerekmez: bir semt **tek dosya veridir**.
En iyi örnek oynanan bir semttir: `src/games/social-engine/world/areas/istanbul/kadikoy/saatcayiri.ts`. Boş iskelet için `src/games/social-engine/tests/fixtures/ornek-semt.ts`: kopyala, içindeki her şeyi değiştir.

## 1. Beş adım

1. Örneği `src/games/social-engine/world/areas/<şehir>/<ilçe>/<semt>.ts` adıyla kopyala. Örnek: `world/areas/ankara/cankaya/dosyacilar.ts`.
   İçe aktarma yollarını düzelt (`../../../../core/time.ts` gibi).
2. İçini yaz (2. ve 3. bölüm). Yazarken denetle; ne eksikse Türkçe söyler, liste boşalana kadar düzelt:
   ```
   node --experimental-strip-types --no-warnings src/games/social-engine/tests/semt-kurallari.ts src/games/social-engine/world/areas/ankara/cankaya/dosyacilar.ts cankaya
   ```
3. İçinde yürü. Ana listeye girmeden, yalnız bakmak için derlenir; resimler `/tmp/semt` klasörüne düşer:
   ```
   SE_SEMT=dosyacilar:cankaya:world/areas/ankara/cankaya/dosyacilar.ts SE_OUT_DIR=/tmp/bak node scripts/social-engine/build.mjs
   SE_ROOT=/tmp/bak node scripts/social-engine/semt.mjs dosyacilar
   ```
   Aynı derlemeyi tarayıcıda açmak: `SE_ROOT=/tmp/bak node scripts/social-engine/serve.mjs`. Daramcık'ta aynı şehrin semtine **Kanal durağından** ya da iskeleden,
   başka şehre Yokuş Han'ın önündeki **Rüzgâr Turizm servisinden** gidilir. Başka şehirdeki bir semte bakarken `semt.mjs` komutunun başına `SE_UZAK=1` yaz.
4. `world/areas/index.ts` içindeki `SEMTLER` listesine **bir satır** ekle:
   `{ id: "dosyacilar", on: "dos.", ad: "Dosyacılar", ilce: "cankaya", getir: () => import("./ankara/cankaya/dosyacilar.ts"), haber: "…" },`
   `on` dosyadaki ön ektir. `haber`, hiç gitmemiş oyuncuya gazetenin bir kez yazdığı iki cümledir: nasıl gidilir, orada ne var. Adı "bir şeyin bir şeyi" ise (Saat-çayırı, Fener-yokuşu) `nin: true` yazılır; ek o zaman doğru gelir ("Saatçayırı'na").
5. `node scripts/social-engine/build.mjs`, sonra `node --test --experimental-strip-types --no-warnings src/games/social-engine/tests/gecis.test.ts`. PR aç.

Başka hiçbir dosyaya dokunma. Kural, çizim, ses ve telefon semte bakar; semt onlara bakmaz. Semtin olması gereken bir şey bu biçimle yazılamıyorsa
**kodu değiştirme**, PR'a yaz; eksik olan altyapıdır ve ayrı işlenir.

## 2. Dosyanın içi

| Alan | Ne |
|---|---|
| `on` | İki-dört harflik ön ek, sonunda nokta: `"dos."`. Her bina, komşu ve kedi bununla başlar ki iki semtte aynı ad olmasın |
| `plan` | Harita (3. bölüm) |
| `kisiler` | En az 18 komşu. `P(kimlik, ad, hitap, yaş, ev, görünüş, kalkış, yatış, sosyallik, uğraşlar, iş)` (`world/kisi.ts`) |
| `kadinlar` | Kadın olanların kimlikleri (portre ve ses için) |
| `kediler` | En az 2: `[kimlik, ad, renk 0–5]` |
| `kapilar` | Nereden gelinip gidilir: `iskele` (yalnız denizi olan yerde), `durak`, `metro`, `otogar` (şehirler arası), `yaya` (aynı ilçenin öbür semtine yürüyen yol). İlki boş ve açık bir yerde dursun |
| `imza` | Semti kendisi yapan beş cümle: yer, ses, hava, yılda bir gün, başka yerde olmayan geçim. `yer` ilk gelişte ekranda okunur |
| `own` | En az 12 komşunun kendi gününe dair üçer cümlesi |
| `bio` | Tanıştıkça anlattıkları: tam üç cümle, birbirinin devamı |
| `isler` | Kadrolu işler (aşağıda) |
| `hikayeler` | Komşuların hikâyeleri (aşağıda) |
| `gunu` | Semtin yılda bir günü: `ad`, `ay`, `gun` (1–28), `from`–`to` (en az 45 dakika), yeri (`x`, `y`, `r`), düğmesi (`etiket`), sabah söylenen (`anlat`), orada olana söylenen (`soz`), `moral`. Boşta olan komşular kendiliğinden toplanır |
| `soylenti` | En az sekiz söz: "Mahallede neler oluyor?" diyene, yeni bir şey yokken |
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

## 3. Harita

Izgara her semtte **120 × 36** karodur. Küçük semt yazıyorsan kalanını boş bırak; boş yer yapılı şehir olarak çizilir.
- **Satırlar:** 0–2 boş kalsın. Evler 3–9, sokak 9–13, ikinci sıra ev 14–20, ikinci sokak 20–24. Denizi olan semtte 24–27 rıhtım, 27'den aşağısı su (`sea: true`). Denizsiz semtte
  26'dan aşağıya zemin yazma; oraya şehrin kalanı çizilir.
- **`ground`**: `[x0, y0, x1, y1, tür]`; sonraki öncekinin üstüne yazılır. Türler: `COBBLE` sokak, `PLAZA` meydan, `GRASS` park, `ALLEY` aralık, `QUAY` rıhtım, `PIER` iskele, `BRIDGE` köprü.
- **`buildings`**: en az 12. Kapı güneye bakar: `res` ev sahiplerinin kapısı (evin hemen altındaki hücre). Girilen yer (en az 4) `venue: true` ve
  `door: { out, in }` ister. Oda en az 6 × 6 olsun.
- **`odalar`**: hazır odalar (`world/oda.ts`): `daire(ev, x0, y0)`, `bakkal`, `lokanta`, `cayOcagi`, `dukkan(ad, x0, y0, genişlik, "shelf" | "books" | "rack")`. Kuralların adıyla aradığı yerleri kendileri koyar. Kendi odanı elle de yazabilirsin.
- **`props`, `benches`, `tables`, `spots`, `lamps`**: eşya, bank, masa, durulacak ve oturulacak yer, lamba. Yer adları **aynı kalır**, çünkü kural onları adıyla arar: `w.cay`, `w.bakkal`, `c.bakkal`,
  `w.lokanta`, `c.lokanta`, `w.garson0`–`4`, `feed` (kedi mamasının döküldüğü yer), masa türleri `teaIn`, `teaOut`, `lok`. `w.` çalışan, `c.` müşteri yeridir.
- **`hours`**: `cay`, `bakkal`, `lokanta` ve girilen her binanın kendi kimliği; dakika olarak açılış ve kapanış.
- **`homes`**: beş büyüklükte ev (küçükten büyüğe, aynı bina birden çok kez yazılabilir). Her evin `.bed .seat .cook .dolap .misafir` yerleri olur; `daire(…)` bunları koyar.
- **`services`**: oyuncunun tezgâhları. Var olan kimlikler kullanılır, kendi kapısına konur: `atm`, `eczane`, `pasaj` (ikinci el), `berber`, `giyim`, `kahve`, `ibadet`, `benzin`, `salon`, `kutup`
  (kütüphane), `saglik`, `muhtar`, `hamam`, `terzi`, `nalbur`. Sayfanın içi Daramcık'taki ile aynıdır; `label` senin semtinin adıyla yazılır.
- **`names`**: sokakların ve meydanların adı; ilk uyan geçerlidir, sonuncusu semtin adıdır. Büyük haritaya da bunlar yazılır.
- **`look.resimler`**: semtin **başka yerde olmayan** yapısı ve eşyası. En az bir tane çiz (saat kulesi, anıt, tente, köprü ayağı…). Resim de veridir: `w`, `h`, `ox`, `oy` ve çizim komutları
  (`r` kutu, `e` elips, `l` çizgi, `p` nokta, `blok` ışıklı kutu, `tugla`, `harf`, `levha`, `satir`); `gece` akşam yananlardır. Dış çizgi kendiliğinden gelir, çevrede bir piksel pay bırak. Adını `props` ya da `look.decor` içinde kullan;
  üstünde yürünmeyecek hücreleri `solid` alanına yaz. Bir karo 20 × 15 pikseldir; `ox`, `oy` resmin sol üst köşesinin karonun köşesine göre yeridir.
- **`look.levhalar`** sokak levhalarının iki satırı (`decor` içinde `levha`, `a` sırası), **`look.yazilar`** hazır çeşme, çiçekçi, büfe ve kulenin üstündeki söz.
- **`look`**: her binanın rengi, çatısı, tabelası (tabela kısa olsun, sığmazsa denetçi söyler), oda zemini, zeminin renk tonları (`tones`; semtin havası en çok buradan gelir), süsler, güvercinlerin yeri, haritadaki kısa adlar.

## 4. Nasıl olmalı

- **Kopya semt olmaz.** Başka renkte aynı sokak değil, başka bir hayat. Meydanın biçimi, sokakların yönü, dükkânların türü Daramcık'tan farklı.
- Semt adı ve herkes **kurgudur**. Şehir ve ilçe adı gerçektir. Gerçek marka, kişi, parti, kulüp, okul adı yoktur. Bilinen bir yapı adıyla ya da birebir biçimiyle konmaz.
- Komşular **yetişkindir**. Her birinin huyu, işi, kendi lafı olur. Dil: sahici, kısa, nükteli Türkçe; kimse açıklama yapmaz, konuşur. Bir cümle en çok 130 harf.
- Gündelik ortak sözlerden rıhtımı, vapuru ya da Daramcıklı birinin adını anan semtte söylenmez (`sim/people/yerel.ts`); yerine geçen, senin yazdığın `own`, `soylenti` ve `sohbet`tir. Ne kadar çok yazarsan semt o kadar kendi sesiyle konuşur.
- Yıl **2017'dir**; fiyat yazma, oyun kendi hesaplar.
- Görünüm aynı: piksel, düz üstten, neon. Resim, ses, font dosyası eklenmez.
- 18+ sınırları HANDOFF 1. bölümdedir ve burada da geçerlidir.
- Aynı semtte aynı hitap iki kez geçmez; Daramcık'taki bir komşunun adı kullanılmaz.

## 5. Bugün çalışan ve sonra gelecek olan

| Çalışıyor (W1) | Sonraki paketlerde |
|---|---|
| Yürümek, girmek, oturmak, konuşmak, tanışmak, telefon numarası, alışveriş, garson, çay, yemek, kedi | Semtin kiralık ve satılık evleri (W3) |
| Semtin kendi işleri, hikâyeleri, yılda bir günü, söylentisi (W2) | Semtin tayfası, köşeleri, karakol düzeni (W3) |
| Semtin kendi gündüzü ve gecesi, yağmur, kar, ışıklar, köşe haritası, büyük harita | Oraya taşınmak, orada dükkân (W3) |
| Vapur, otobüs, metro, şehirler arası otobüs (6 saat), yürüyerek (aynı ilçe), kendi aracınla gidiş dönüş; kayıt orada da alınır | Yolda yaşananlar (W4) |
| Daramcık'taki kira, borç, dava, telefon işlemeye devam eder | |

Bu yüzden şimdilik kiralık ve satılık ev **yazma**; fikrini PR'a not et. Altyapısı gelince aynı dosyaya eklenir, haritaya dokunulmaz.
