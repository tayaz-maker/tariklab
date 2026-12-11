# FETRET — Olay Kartı Yazım Kılavuzu

FETRET, Fetret Devri'ni (1402-1413) anlatan sıra tabanlı bir strateji ve saray entrikası oyunudur. Oyuncu Yıldırım Bayezid'in dört oğlundan birini (Süleyman, Mehmed, Musa, İsa) oynar. Her mevsim (tur) başında oyuncuya bir **olay kartı** gelebilir: bir durum anlatılır, oyuncu 2-4 seçenekten birini seçer, motor seçeneğin etkilerini uygular.

Bu kılavuz kart yazan herkes için bağlayıcıdır. Kartlar veri dosyasıdır; kod yazılmaz.

Havuz tek dosyadır: `public/games/fetret/veri/kartlar.json` (246 kart). Yeni kart yazan kişi kendi parça dosyasında çalışır (bkz. Bölüm 3); parça, şema denetiminden ve bağımsız bir tarih denetiminden geçtikten sonra havuza katılır ve parça dosyası silinir.

## 1. Değişmez kurallar

1. **Tarih uydurma.** Tarihî bir iddia (kişi, tarih, yer, olay, kim kime ne yaptı) ancak şu iki yerden birine dayanabilir:
   - `public/games/fetret/veri/tarih_verisi.json` içindeki kayıtlar (önce bunu oku), ya da
   - bu görev sırasında web'de bizzat bulup okuduğun bir kaynak. Bu kaynağı dosyanın `yeniKaynaklar` bölümüne künye ve URL ile ekle.
   Hafızadan, "herkes bilir" diye yazma. Emin olamadığın ayrıntıyı karta koyma.
2. **Etiket dürüst olsun.** Her kartın ve her seçeneğin etiketi vardır:
   - `tarihte_olan`: kart belgeli bir duruma dayanıyor; seçenek tarihte gerçekten yapılmış seçim.
   - `alternatif`: durum kurgusal (sahne uydurma) ya da seçenek tarihte yapılmamış.
   Durum belgeli ama sahnenin ayrıntısı (konuşma, mekân) kurguysa kart `tarihte_olan` olabilir; `kaynakNotu` içinde "Sahnenin ayrıntısı kurgudur." diye yaz. Tamamen kurgu kartlarda `kaynakNotu` "Kurgusal durum; belgeli bir olaya dayanmaz." diye başlar ve `kaynak` listesinin ilk anahtarı `KURGU` olur. Dönemin çerçevesi gerçek bir kaynağa dayanıyorsa o kaynak `KURGU`'dan sonra yazılır ve notta neyin o kaynaktan geldiği söylenir; çerçevesi de uydurma olan kart yalnız `["KURGU"]` taşır. `KURGU` gerçek bir kaynak değildir: tarih kayıtlarında kullanılamaz, `tarihte_olan` etiketiyle birlikte olamaz. Veri denetimi bunları sınar. Kurgu kartta hiçbir seçenek `tarihte_olan` olamaz.
3. **Kaynaklar çelişiyorsa söyle.** Kaynakların ayrıştığı bir konuya dayanan kartta `"celiski": true` olsun ve `kaynakNotu` farklı versiyonları kısaca saysın. Tek versiyonu kesinmiş gibi yazma. (tarih_verisi.json içindeki `celiski` alanlarına bak.)
4. **Türkçe, sade, kısa.** Kart metni 2-4 cümle (40-520 karakter). Dönem havası olsun ama ağdalı Osmanlıca olmasın; okur lise öğrencisi de olabilir. Yerinde, ince bir mizah olabilir; şaklabanlık ve bugünün argosu olmaz. Anakronizm yok (top, tüfek, kahve, tütün, "sultan" unvanının rastgele kullanımı vb.).
5. **Oyuncuya "sen" diye hitap et.** Kart metni şimdiki zamanda durumu anlatır. Seçenek metni geçmiş zamanda, oyuncunun yaptığı şeydir: "Antlaşmayı imzaladın."
6. **Her seçeneğin bir bedeli olsun.** Açıkça en iyi seçenek olmasın. Oyunun ana fikri: dört meşruiyet çubuğundan (hanedan, ulema, gazi, halk) birini doldururken öbürünü yakarsın.
7. Telifli metin kopyalama; kaynaklardan cümle aktarma. Kendi cümlelerinle yaz.

## 2. Oyun takvimi (tur numaraları)

Tur 1 = Güz 1402, tur 44 = Yaz 1413. Kış, Aralık'ta başlar ve ertesi yılın adını taşır.

| Yıl | Kış | İlkbahar | Yaz | Güz |
|---|---|---|---|---|
| 1402 | - | - | - | 1 |
| 1403 | 2 | 3 | 4 | 5 |
| 1404 | 6 | 7 | 8 | 9 |
| 1405 | 10 | 11 | 12 | 13 |
| 1406 | 14 | 15 | 16 | 17 |
| 1407 | 18 | 19 | 20 | 21 |
| 1408 | 22 | 23 | 24 | 25 |
| 1409 | 26 | 27 | 28 | 29 |
| 1410 | 30 | 31 | 32 | 33 |
| 1411 | 34 | 35 | 36 | 37 |
| 1412 | 38 | 39 | 40 | 41 |
| 1413 | 42 | 43 | 44 | - |

Örnek: Aralık 1406 → Kış 1407 → tur 18. Haziran 1410 → Yaz 1410 → tur 32.

Oyun tarihten sapabilir (oyuncu İsa'yla kazanabilir). Bu yüzden kartın koşulları oyun durumuna bakmalıdır: belli bir kişiye bağlı kartta o kişinin hayatta olduğunu, belli bir ile bağlı kartta o ilin oyuncuda olduğunu koşula yaz.

## 3. Dosya biçimi

Kendi dosyana yaz (sana söylenen ad, örn. `public/games/fetret/veri/kartlar/a.json`):

```json
{
  "yeniKaynaklar": {
    "ORNEK-ANAHTAR": { "kunye": "Yazar, \"Başlık\", Yayın, yıl.", "url": "https://...", "tur": "ansiklopedi" }
  },
  "kartlar": [ { ...kart... }, { ...kart... } ]
}
```

`yeniKaynaklar` anahtarları büyük harf, rakam ve tire içerir. `tur`: `ansiklopedi`, `ansiklopedi-ikincil`, `makale`, `monografi`, `kronik` değerlerinden biri. tarih_verisi.json'daki hazır kaynak anahtarlarını (TDV-FETRET, KASTRITSIS, WP-GALLIPOLI, ...) doğrudan kullanabilirsin; yeniden tanımlama.

### Kart

```json
{
  "id": "a_ornek_kart",
  "baslik": "Kısa başlık",
  "metin": "Durumu anlatan 2-4 cümle.",
  "tema": "saray",
  "etiket": "tarihte_olan",
  "kaynak": ["TDV-FETRET"],
  "kaynakNotu": "Hangi bilginin hangi kaynağa dayandığı; neyin kurgu olduğu.",
  "celiski": false,
  "kosul": { "tur": [5, 12], "sehzade": ["mehmed"], "hayatta": ["isa"] },
  "zorunlu": false,
  "tekrar": false,
  "agirlik": 1,
  "secenekler": [
    {
      "id": "kabul",
      "metin": "Teklifi kabul ettin.",
      "etiket": "tarihte_olan",
      "kosul": { "enAz": { "akce": 8 } },
      "etki": { "akce": -8, "mesruiyet": { "hanedan": 3 }, "hafiza": { "dulkadir": 12 } }
    },
    {
      "id": "reddet",
      "metin": "Elçiyi eli boş çevirdin.",
      "etiket": "alternatif",
      "etki": { "mesruiyet": { "gazi": 3 }, "hafiza": { "dulkadir": -8 } },
      "zar": {
        "olasilik": 0.3,
        "metin": "Elçi yolda soyuldu; suçu senin adamlarına attılar.",
        "etki": { "hafiza": { "dulkadir": -10 } },
        "yoksaMetin": "",
        "yoksa": {}
      }
    }
  ]
}
```

- `id`: yalnız küçük harf, rakam, alt çizgi. **Sana verilen önekle başlat** (örn. `a_`). Aynı önek yeni bayrak adlarında da kullanılır.
- `baslik`: 3-60 karakter. `metin`: 40-520 karakter.
- `tema`: `savas`, `saray`, `diplomasi`, `din`, `ekonomi`, `halk`, `kisi`, `tarih` değerlerinden biri (arayüzde simge için).
- `tarihRef`: kartın dayandığı kronoloji kayıtları, örn. `["kr.gelibolu_antlasmasi"]` (kimlikler `tarih_verisi.json > kronoloji` içindedir; kaynağı `docs/fetret/data/kronoloji.json`). Oyun "Tarihte" notunu, güven etiketini ve TTK atıflarını bu kayıtlardan üretir; karta elle yazılmaz. Bağlanan kayıtta kaynaklar ayrışıyorsa kart `"celiski": true` taşımalıdır. Kurgu kart `tarihRef` taşıyamaz. Bağı olmayan `tarihte_olan` kart oyunda "tamamlayıcı kaynak" diye gösterilir.
- Tarih tetikli halka: `"olay": true, "zorunlu": true` ve `kosul.tarih: ["1403-05-01", "1403-06-30"]`. Koşul tuttuğu ilk gün gelir (gün esaslı); rakiplere de gelir, Sıkı kipte rakip `tarihte_olan` seçeneği seçer. Oyun 1 Eylül 1402'de başlar: daha erken tarihli olaylar geriye dönük anlatılır.
- `zorunlu: true`: koşulu sağlandığı ilk turda mutlaka gelir. Yalnız takvime bağlı gerçek dönüm noktaları için; dar bir `tur` aralığı ver.
- `tekrar: true`: aynı oyunda yeniden gelebilir (en erken 10 tur sonra). Yalnız genel yönetim kartları için.
- Bir mevsimde oyuncunun önüne en çok iki kart gelir: önce zincirin vakti gelen halkası, sonra zorunlu kartlar; yer kalırsa çekiliş (zorunlu kart gelmediyse %80, geldiyse %35 olasılıkla).
- Zincir halkası (`kart` etkisiyle sıraya konan kart) oyuncunun seçiminin sonucudur: o seçim yinelenirse halka da yeniden gelir, `tekrar` alanına bakılmaz. Yinelenebilen bir kartın halkasını buna göre yaz (koşulunda zincirin bayrağı olsun, seçenekleri o bayrağı kapatsın).
- `agirlik`: çekilme ağırlığı (varsayılan 1; sıradan genel kartlar için 0.4-0.7).
- 2-4 seçenek. En az bir seçenek koşulsuz olmalı (oyuncu kilitlenmesin). Seçenek `metin` 5-220 karakter.
- `zar`: isteğe bağlı kumar. `olasilik` ihtimalle `etki` + `metin`, aksi hâlde `yoksa` + `yoksaMetin` uygulanır. Seçeneğin kendi `etki`si her durumda uygulanır.

## 4. Koşul dili (`kosul`)

Kart ve seçenek koşullarında yalnız şu anahtarlar kullanılabilir (hepsi "ve" ile bağlanır):

| Anahtar | Anlamı | Örnek |
|---|---|---|
| `tur` | tur aralığı (dahil) | `[5, 12]` |
| `sehzade` | oyuncu bu şehzadelerden biri | `["musa"]` |
| `mod` | oyun modu | `"alternatif"` |
| `durum` | oyuncunun durumu | `"hukumdar"`, `"surgun"`, `"tutsak"` |
| `ilan` | hükümdarlığını ilan etti mi | `true` |
| `sahip` | bu illerin hepsi oyuncuda | `["bursa"]` |
| `sahipHerhangi` | bu illerden en az biri oyuncuda | `["edirne","gelibolu"]` |
| `sahipDegil` | bu illerin hiçbiri oyuncuda değil | `["selanik"]` |
| `yaka` | o yakada en az bir ili var | `"rumeli"` |
| `sahipSayisi` | il sayısı | `{ "yaka": "anadolu", "enAz": 4 }` |
| `konum` | ordusu bu illerden birinde | `["edirne"]` |
| `hayatta` / `olu` | bu şehzadeler hayatta / ölü | `["suleyman"]` |
| `rakipEnCok` / `rakipEnAz` | hayattaki rakip kardeş sayısı | `1` |
| `aktorHayatta` / `aktorOlu` | bu aktörler hayatta / ölü | `["candarli_ali"]` |
| `aktorBende` | bu aktörlerin hepsi oyuncunun safında | `["evrenos"]` |
| `aktorSayisi` | listeden en az şu kadarı oyuncunun safında | `{ "icinden": ["evrenos","pasa_yigit"], "enAz": 1 }` |
| `aktorKimde` | aktör kimin safında | `{ "evrenos": "suleyman" }`, değer `"@rakip"` (bir rakibin safında), `"@kimse"` (tarafsız), `"@oyuncu"`, `"@bendeDegil"` (tarafsız ya da rakipte) de olabilir |
| `ilSahibi` | bir il kimde | `{ "bursa": "mehmed" }`; değer `"@oyuncu"`, `"@oyuncuDegil"`, `"@rakip"` (herhangi bir rakip kardeş), `"@sahipsiz"`, `"@disguc"` ya da bir dış güç kimliği olabilir |
| `rakip` | bir kardeşin durumu (o kardeş hayatta olmalı) | `{ "musa": { "durum": "hukumdar", "yaka": "rumeli" } }`; alanlar: `durum`, `yaka` (o yakada ili var), `saray` (şu saraylardan birinde sürgün), `sahip` (illerin hepsi onda), `sahipHerhangi`, `konum` (ordusu orada), `ilan`, `il` (`{enAz, enCok}` il sayısı), `tutan` (`"@oyuncu"` ya da bir şehzade: onun tutsağı). Anahtar `"@herhangi"` olursa rakiplerden biri uysun yeter |
| `saray` | oyuncu bu saraylardan birinde sürgün | `["eflak"]` |
| `bayrak` | bayrak durumu | `{ "geliboluImzalandi": true }` |
| `enAz` / `enCok` | akçe ve asker sınırı | `{ "akce": 10 }` |
| `mesruiyetEnAz` / `mesruiyetEnCok` | meşruiyet sınırı | `{ "gazi": 60 }` |
| `siyaset` / `siyasetYok` | şu siyasetler yürürlükte / değil | `["akin_serbest"]` |
| `makam` | makam durumu | `{ "kazasker": "seyh_bedreddin" }`, `"@dolu"`, `"@bos"` |
| `makamDolu` | en az şu kadar makam dolu | `3` |
| `ittifakSayisi` | listeden en az şu kadarıyla ahit/evlilik | `{ "icinden": ["bizans","venedik"], "enAz": 1 }` |
| `ittifakVar` / `ittifakYok` | bu güçlerle ahit var / yok | `["bizans"]` |
| `gemi` | boğazı geçecek gemisi var | `true` |
| `kusatmada` / `kusatiliyor` | bir ili kuşatıyor / bir ili kuşatılıyor | `true` |
| `tutsakVar` | elinde tutsak kardeş var | `true` |
| `kan` | döktüğü kardeş kanı sayısı | `{ "enAz": 1 }` |
| `zafer` | kazandığı muharebe | `{ "rakip": "mehmed", "enAz": 1 }` |
| `bezginlik` | savaş bezginliği (0-20) | `{ "enAz": 8 }` |
| `ahit` | bir kardeşle ahit | `{ "kardes": "musa", "var": true }` ya da `"@herhangi"` |
| `mevsim` | mevsim | `["Kış"]` |

**Anlatı ile koşul tutmalı.** Kart metni oyundaki bir durumu varsayıyorsa (bir kardeş Rumeli'de, bir il rakipte, biri sürgünde, bir bey karşı safta) bunu koşula yaz: `rakip`, `ilSahibi`, `aktorKimde` bunun içindir. Oyun tarihten sapmışsa kart o oyunda hiç gelmemelidir; gelip oyundaki durumla çelişen bir hikâye anlatmamalıdır.

Koşulda `bayrak: { "x": false }` hiç konmamış bayrakla da eşleşir. `gemi: false` "boğazı geçecek gemisi yok" demektir.

Hazır bayraklar (motor koyar): `timurAnadoluda` (Timur İlkbahar 1403'e dek Anadolu'da), `timurHayatta` (Kış 1405'e dek), `bayezidOldu`, `geliboluImzalandi` (Süleyman 1403 antlaşmasını imzaladıysa), `silistreEflakta` (Mircea Silistre'yi geri aldıysa), `kirsehir` (Mehmed-Musa ittifakı kurulduysa), `musaGecti` (Musa Eflak'a çıktıysa), `orhanCikti`, `mustafaCikti`. Kendi zincirlerin için yeni bayrak koyabilirsin; adını önekinle başlat (`a_mektupGitti`).

**Dünya olayları ve kart zamanı.** Takvime bağlı dünya olayları mevsimin başında, kartlardan önce işlenir: Bayezid'in ölümü tur 3'te (İlkbahar 1403) haber olarak gelir, o mevsimin kartı `bayezidOldu: true` koşulunu görür. Tek istisna Musa'nın Karadeniz'i aşmasıdır; o mevsimin sonunda olur, sonucu ertesi mevsim görülür. Tarihî modda sıra şöyledir: Gelibolu Antlaşması tur 2, Bayezid'in ölümü ve Timur'un çekilişi tur 3, Mircea'nın Silistre'yi alması tur 8, Timur'un ölümü tur 10, Çandarlı Ali'nin ölümü tur 18, Kırşehir tur 27, Musa'nın geçişi tur 28'in sonu. Alternatif modda bunlar birkaç mevsim kayabilir ya da hiç olmayabilir; kart bayrağa baksın, tura güvenmesin.

**Musa'nın ilk yılları.** Musa oyuna Timur'un elinde rehine (emanet) olarak başlar: Timur çekilene dek saray değiştiremez, sefere çıkamaz, ahit yapamaz. Oyuncu Musa'ya tur 1-2'de gelecek kart bunu varsaymalı; onu yola çıkaran ya da anlaşma yaptıran kartın koşulunda `bayrak: { "timurAnadoluda": false }` olmalı. Tarihî modda rakip Musa Kırşehir'e dek Anadolu'da bir sarayda konuktur; Kırşehir'den sonra İsfendiyar'ın yanına (Candar) gider, oradan Eflak'a çıkar.

## 5. Etki dili (`etki`)

| Anahtar | Anlamı | Olağan büyüklük |
|---|---|---|
| `akce` | hazine (kese akçe) | ±4 … ±15 (en çok ±30) |
| `asker` | ordu (bölük) | ±3 … ±8 (en çok ±15) |
| `mesruiyet` | `{ "hanedan": n, "ulema": n, "gazi": n, "halk": n }` | ±2 … ±8 (en çok ±12) |
| `sadakat` | aktörün oyuncuya kısa süreli teveccühü (her mevsim %15 erir) | ±4 … ±12 (en çok ±20) |
| `hafiza` | aktörün oyuncuya uzun süreli hatırı ya da kini (her mevsim %4 erir) | ±5 … ±20 (en çok ±40) |
| `kin` | o kardeşin oyuncuya kini: `{ "isa": 10 }` (eksi değer yumuşatır); anahtar `"@tutsak"` (oyuncunun elindeki tutsak kardeş), `"@tutan"` (oyuncuyu tutsak eden kardeş), `"@enGuclu"` olabilir | ±5 … ±20 |
| `bayrak` | `{ "a_bayrakAdi": true }` | |
| `bolge` | il sahibini değiştir: `{ "selanik": "bizans" }`; değer şehzade, dış güç, `null` (sahipsiz) ya da `"@oyuncu"` | çok seyrek kullan |
| `ittifak` / `ittifakBoz` | dış güçle ahit kur / boz: `["eflak"]` | |
| `huzursuzluk` | ilde huzursuzluk (0-10 ölçeği): `{ "bursa": 2 }`; anahtar `"@konum"` (ordunun bulunduğu il; kuşatma yürütüyorsa kuşatılan düşman kalesi), `"@hepsi"`, `"@rastgele"` (oyuncunun illerinden), `"@kusatilan"` (oyuncunun kuşatma altındaki ili), `"@kusatma"` (oyuncunun kuşattığı kale), `"@taht"` (oyuncunun taht şehri) olabilir | ±1 … ±3 |
| `yikim` | ilde savaş yıkımı (0-5 ölçeği), aynı anahtarlar | ±1 … ±2 |
| `kale` | sur düzeyi: `{ "@konum": 1 }`; `"@kusatilan"`, `"@kusatma"`, `"@taht"` da olabilir | ±1 |
| `saray` | sürgündeki oyuncu şu saraya geçer: `"bizans"` (hükümdar, tutsak ya da rehineyse etkisiz) | yalnız sürgün kartlarında |
| `kacis` | `true`: tutsak oyuncu zindandan kaçar, bir saraya sığınır | yalnız tutsaklık kartlarında, çoğunlukla `zar` içinde |
| `tutsakSal` | `true`: oyuncunun elindeki tutsak kardeş(ler) serbest kalır. Meşruiyet etkisini ve (varsa) kini ayrıca yaz; `kin: { "@tutsak": n }` aynı seçenekte tutsak salınmadan önce işler | seyrek |
| `makam` | makama atama: `{ "kazasker": "seyh_bedreddin" }`; aktör oyuncunun safına geçer ve makama oturur, eski sahibi düşer. Değer `null` ise makam boşalır. Aktör makama uygun olmalı (vezir: vezir; kazasker: ulema ya da vezir, ilim en az 6; beylerbeyi: bey, uç beyi ya da vezir, savaş en az 5; subaşı: bey ya da vezir) | metin "şunu şu makama getirdin" diyorsa mutlaka kullan |
| `ahit` | kardeşle ahit kur: `{ "mehmed": "saldirmazlik" }` ya da `"ittifak"` (iki yıl sürer; ikisi de hayatta ve serbestse) | metin bir anlaşma anlatıyorsa |
| `bezginlik` | savaş bezginliği (0-20) | ±1 … ±3 |
| `tedbir` | oyuncunun suikasta karşı tedbiri | +1 |
| `tertip` | oyuncunun yürüyen tertiplerine ilerleme | +10 … +30 |
| `aktorOl` | aktör ölür: `["candarli_ali"]` | yalnız belgeli ölümler |
| `aktorTaraf` | aktörü bir safa geçir: `{ "umur_bey": "@oyuncu" }` ya da `null` | seyrek |
| `kart` | zincir: `{ "id": "a_devami", "tur": 3 }` → 3 tur sonra o kart gelir (koşulları sağlanıyorsa) | tur 1-12 |
| `rakip` | bir rakibe etki: `{ "mehmed": { "asker": 5 } }` ya da `"@enGuclu"`; içinde yalnız `akce`, `asker`, `mesruiyet` | |

`sadakat` ve `hafiza` anahtarlarında `"@bey"` (oyuncunun en güçlü beyi), `"@vezir"`, `"@ulema"`, `"@saray"` (sürgündeki oyuncunun ev sahibi) jokerleri kullanılabilir. Karşılığı olmayan joker sessizce atlanır.

Şehzadeyi öldüren ya da esir düşüren kart etkisi bilerek yoktur: ölüm kararı motorda (muharebe, kuşatma, tertip, esir kararı) verilir. Kart yalnız zemini hazırlar (`kin`, `tertip`, `rakip`, `hafiza`).

Zincir kartı (yalnız `kart` etkisiyle gelen kart) normal çekilişe girmesin istiyorsan koşuluna kendi bayrağını koy: önceki seçenek `bayrak` ile açar.

## 6. Kimlikler

**Şehzadeler:** `suleyman`, `mehmed`, `musa`, `isa`.

**İller (18).** Rumeli: `edirne`, `gelibolu`, `filibe`, `sofya`, `nigbolu`, `silistre`, `uskup`, `serez`, `selanik`, `tirhala`. Anadolu: `bursa`, `kocaeli`, `karesi`, `eskisehir`, `bolu`, `ankara`, `amasya`, `sivas`.
Başlangıç: Rumeli'nin tamamı Süleyman'da; Bursa ve Karesi İsa'da; Amasya ve Sivas Mehmed'de; Kocaeli, Eskişehir, Bolu, Ankara sahipsiz; Musa topraksız, Germiyan sarayında.

**Aktörler (oyuncuya sadakati olan kişiler ve güçler):**
- Vezirler: `candarli_ali` (Süleyman'ın veziri; Kış 1407'de ölür), `candarli_ibrahim`, `bayezid_pasa` (Mehmed'in lalası), `imamzade_halil`, `kor_sah_melik` (Musa'nın veziri)
- Beyler: `eyne_bey`, `hasan_aga` (yeniçeri ağası), `koyun_musasi` (Musa'nın adamı), `sinan_bey` (Tırhala), `sari_timurtas` (İsa'nın komutanı, Karesi), `umur_bey` (Timurtaş Paşaoğlu), `mezid_bey` (Sivas)
- Uç beyleri: `evrenos` (Serez), `mihaloglu_mehmed` (Niğbolu), `pasa_yigit` (Üsküp)
- Ulema: `seyh_bedreddin`, `fazlullah` (Gebze kadısı), `ahmedi` (şair)
- Tüccarlar (soyutlama): `bursa_tuccarlari`, `rumeli_tuccarlari`
- Dış güçler: `bizans`, `sirbistan`, `eflak`, `venedik`, `ceneviz`, `karaman`, `germiyan`, `candar`, `aydin` (İzmiroğlu Cüneyd), `saruhan` (Hızır Şah), `mentese`, `dulkadir`

**Saraylar (sürgün yerleri):** `bizans`, `sirbistan`, `eflak`, `germiyan`, `candar`, `karaman`, `aydin`, `saruhan`, `mentese`, `dulkadir`.

**Makamlar:** `vezir`, `kazasker`, `beylerbeyi`, `subasi`.

**Siyasetler:** `akin_serbest`, `ahde_vefa`, `kul_ocagi`, `timar_bollugu`, `vakif_muafiyeti`, `avariz`, `esnaf_berati`, `garibe_arka`.

Kartta adı geçen ama aktör olmayan tarihî kişiler (Manuel, Stefan Lazarević, Mircea, Vuk, Orhan, Cüneyd...) metinde anılabilir; etkilerde ilgili dış gücün kimliğini kullan (Manuel → `bizans`, Stefan → `sirbistan`, Mircea → `eflak`, Cüneyd → `aydin`).

## 7. İyi kartın özellikleri

- Bir ikilem kurar: iki meşru çıkar çatışır (gazi mi ahit mi, hazine mi halk mı, kardeş mi taht mı).
- Etkiler metinle tutarlıdır: metinde beyler küsüyorsa etkilerde bey sadakati düşer.
- Tarihte ne olduğunu oyuncuya öğretir ama ders vermez.
- Koşulları dardır: yalnız anlamlı olduğu durumda gelir (doğru şehzade, doğru yıl, doğru sahiplik, ilgili kişi hayatta).
- Aynı durumu başka bir kartla tekrar etmez. Var olan kartlara bak: `public/games/fetret/veri/kartlar.json`.

## 8. Denetim

Parça dosyanı yazdıktan sonra şu komut **hatasız** bitmeli:

```
node scripts/fetret-kart-denetle.mjs public/games/fetret/veri/kartlar/<dosyan>.json
```

Havuzun tamamı argümansız denetlenir (`node scripts/fetret-kart-denetle.mjs`); aynı denetim `scripts/fetret-tarih-verisi.test.mjs` içinde her test koşusunda çalışır.

Uyarılar (tema yok, aynı başlık, tarihte yapılan seçim işaretlenmemiş) da giderilmelidir; son uyarı yalnız tarihte kimsenin belgeli bir seçimi yoksa kalabilir.

## 9. Rastgele olaylar (hacim yazımı)

Rastgele olay, takvime bağlı olmayan, döneme uygun **genel** bir durumdur (kıtlık, firar, fetva isteği). Tarih
iddiası taşımaz; bu yüzden her zaman kurgudur. Oyun bu olayı koşulu tuttuğu sürece, ortalama `mtth` günde bir
getirir.

### Şema

```json
{
  "id": "olay_pazar_yangini",
  "baslik": "Çarşıda yangın",
  "metin": "Durumu anlatan 2-4 cümle; ikinci tekil kişi, şimdiki zaman.",
  "tema": "halk",
  "etiket": "alternatif",
  "kaynak": ["KURGU"],
  "kaynakNotu": "Kurgusal oyun olayı; belgeli bir olaya dayanmaz. Döneme uygun genel bir durumu anlatır.",
  "kosul": { "durum": "hukumdar" },
  "olay": true,
  "mtth": 3000,
  "tekrar": true,
  "kume": "il_halk",
  "gorsel": "genel.yangin",
  "secenekler": [
    { "id": "onar", "metin": "Hazineden yardım verdin.", "etiket": "alternatif", "kosul": { "enAz": { "akce": 5 } }, "etki": { "akce": -5, "mesruiyet": { "halk": 3 } }, "yz": 2 },
    { "id": "birak", "metin": "Esnaf kendi başının çaresine baksın dedin.", "etiket": "alternatif", "etki": { "mesruiyet": { "halk": -2 } }, "yz": 1 }
  ]
}
```

### Kurallar

1. `olay: true`, `zorunlu` yok. `kume` zorunlu; `kaynak` yalnız `["KURGU"]`; kart ve bütün seçenekler `alternatif`.
   `tarihRef` ve `celiski` yazılmaz.
2. **Gerçek kişi adı yok.** Gerçek bir kişiye söz, davranış ya da huy yakıştırılmaz ("Evrenos şunu dedi" olmaz).
   Makam ve tür adı kullan: "uç beylerinden biri", "kadı", "hazinedar". Komşu güç adı (Venedik, Karaman, Eflak)
   geçebilir; o güce belgeli olmayan belirli bir olay yakıştırılmaz.
3. Yer ve yıl verme. Olay her yıl, her ilde olabilecek türden olmalı. Belirli bir savaşa, antlaşmaya, ölüme
   değinen olay rastgele olay değildir; tarihî kart olarak yazılır (§3, `tarihRef`).
4. `mtth` 2400-3200 gün arası (yaklaşık 7-9 yılda bir). Daha sık gelmesi gereken olay için gerekçe yaz.
5. Etkiler küçük ve iki yönlü: bir seçenek bir şey kazandırıyorsa bir şey de götürür. Sınırlar: akçe ±8,
   asker ±3, tek meşruiyet çubuğu ±4, hatır (`hafiza`) ±6. Bedelsiz kazanç ve "doğru cevap" yok.
6. Akçe isteyen seçenek `kosul: { "enAz": { "akce": n } }` taşır; en az bir seçenek koşulsuz kalır.
7. `yz`: yapay zekânın seçme ağırlığı (çoğu zaman temkinli seçenek 2, öteki 1).
8. Koşul olayı anlamlı kılmalı: kış olayı `mevsim: ["Kış"]`, uç olayı `yaka: "rumeli"`, ordu olayı
   `enAz: { "asker": n }`, zafer sonrası olay `zafer: { "enAz": 1 }` taşır.
9. Dil: sade Türkçe, 40-520 karakter, anakronizm yok (top, tüfek, matbaa, kahve, tütün, patates, "sultan"
   unvanının resmî kullanımı, "İstanbul'un fethi" yok).
10. Kişisel olaylarda (`kume: "kisisel"`) kaynakla doğrulanmamış kişilik iddiası yapılmaz: olay şehzadenin
    başına gelen bir durumdur (rüya, uykusuzluk, eski bir hoca), huyu hakkında hüküm değildir.

### Kümeler, hedef sayılar ve örnekler

Hedef sayılar `04-icerik-plani.md` §6'dandır; altında kalınmaz. Her kümede beş örnek olay yazılıdır.

| `kume` | Küme | `tema` | Hedef | Örnek olaylar (`kartlar.json`) |
|---|---|---|---|---|
| `il_halk` | İl ve halk | `halk` | 18 | `olay_bereketli_hasat`, `olay_kuraklik`, `olay_koylu_sikayeti`, `olay_pazar_yangini`, `olay_sehirde_salgin` |
| `ordu` | Ordu ve sefer | `savas` | 14 | `olay_ordugahta_hastalik`, `olay_gazilerin_coskusu`, `olay_firar`, `olay_erzak_darligi`, `olay_ganimet_kavgasi` |
| `saray` | Saray ve hizip | `saray` | 14 | `olay_usta_katip`, `olay_divanda_cekisme`, `olay_iftira`, `olay_bayram_hediyesi`, `olay_av_meclisi` |
| `uc` | Uç ve akın | `savas` | 10 | `olay_izinsiz_akin`, `olay_esir_pazarligi`, `olay_uc_dugunu`, `olay_sinirda_casus`, `olay_akinci_yetimleri` |
| `ulema` | Ulema ve tekke | `din` | 10 | `olay_fetva_istegi`, `olay_seyhin_unu`, `olay_medrese_onarimi`, `olay_kadi_sikayeti`, `olay_kis_sadakasi` |
| `ticaret` | Ticaret ve deniz | `ekonomi` | 10 | `olay_kervan_eskiyasi`, `olay_latin_tuccar`, `olay_korsan`, `olay_gumruk_kavgasi`, `olay_narh` |
| `dis_saray` | Dış saraylar | `diplomasi` | 8 | `olay_surgunde_dedikodu`, `olay_elcinin_hediyesi`, `olay_siginan_bey`, `olay_sinir_pazari`, `olay_bekleyen_elci` |
| `hazine` | Hazine | `ekonomi` | 6 | `olay_sikke_ayari`, `olay_tuccardan_borc`, `olay_kayip_defter`, `olay_muafiyet_dilekcesi`, `olay_gomu` |
| `kisisel` | Kişisel | `kisi` | 40 | `olay_bir_evlat`, `olay_cocuk_hastaligi`, `olay_ruya`, `olay_eski_hoca`, `olay_uykusuz_gece` |

### Görsel (`gorsel`)

Her kart isteğe bağlı bir `gorsel` kimliği taşır; dosya adı `<kimlik>.webp` (`varlik/olay/`). Kimlikler
`docs/fetret/data/olay_gorselleri.json` dosyasındadır.

- `kr.<kayıt>`: bir kronoloji kaydının kendi sahnesi. Yalnız kartın `tarihRef` listesindeki bir kayıt olabilir.
- `genel.<sahne>`: genel sahne. Rastgele olay yalnız bunu kullanır. Dosyası olan 52 sahne (güncel liste katalogdadır):
  `genel.akin`, `genel.armagan`, `genel.asik`, `genel.av`, `genel.bayram`, `genel.casus`, `genel.cenaze`,
  `genel.cirit`, `genel.demirci`, `genel.deprem`, `genel.dervis`, `genel.divan`, `genel.dogum`, `genel.dugun`,
  `genel.elci`, `genel.esir`, `genel.esnaf`, `genel.gece_nobet`, `genel.gocmen`, `genel.hac`, `genel.hamam`,
  `genel.hasat`, `genel.hasta_cocuk`, `genel.hazine`, `genel.iddiaci`, `genel.isyan`, `genel.kadi`,
  `genel.kis`, `genel.kitlik`, `genel.kopru`, `genel.kuraklik`, `genel.liman`, `genel.manastir`,
  `genel.medrese`, `genel.ogut`, `genel.ordugah`, `genel.panayir`, `genel.pazar`, `genel.ruya`, `genel.sair`,
  `genel.salgin`, `genel.sel`, `genel.sinir`, `genel.surgun`, `genel.tahta_cikis_hazirlik`, `genel.talim`,
  `genel.tekke`, `genel.ulak`, `genel.vergi`, `genel.yangin`, `genel.yayla`, `genel.zindan`.
- Hangi karta hangi sahnenin, neden bağlandığı: `docs/fetret/gorsel/KART-GORSEL-ESLESME.md`.
- Uygun sahne yoksa alan yazılmaz; yeni kimlik uydurulmaz.

### Doğrulama

```
node scripts/fetret-kart-denetle.mjs public/games/fetret/veri/kartlar/<dosyan>.json
```

Komut hatasız bitmeli. Çıktıdaki "Rastgele olay (küme: yazılan/hedef)" satırı kalan işi gösterir. Kimlik öneki
`olay_` ile başlar; aynı başlık iki kartta kullanılmaz (betik uyarır).

## 10. Saray dili (üslup rehberi)

Oyunun biçimi değişmez (JSON veri ve `dil/*.json` anahtarları); yalnız üslup ve olay yapısı tarif edilir.

- **Olay yapısı:** kısa, hikâyemsi başlık; 2-4 cümlelik anlatı (en çok 280 karakter); 2-4 seçenek. Seçenek adı
  kısa bir eylemdir ("Vergiyi hafiflet"). Etki özeti satırını oyun kendisi üretir; elle yazılmaz.
- **Üslup:** kısa cümleler; hitap "Şehzadem"; imalı bitiş ("Söylenmedi ama anlaşıldı ki..."). Bir metinde en çok
  2-3 eski kelime, hepsi bağlamdan anlaşılır. Ağdalı, anlaşılmaz cümle yok.
- **Seçeneğin iki metni:** `metin` düğmede görünen kısa eylem adıdır (en çok 60 karakter); `sonuc` seçimden sonra
  vakayinameye yazılan geçmiş zamanlı cümledir ("Kadıyı azlettin."). `sonuc` yoksa `metin` kullanılır.
- **Sade kalanlar:** etki satırları, düğme adları, ipuçları ve "Tarihte" notları. Açıklamasız terim kalmaz: ya
  kısa açıklamayla ya sade adla yazılır ("Olağanüstü vergi topla (salma)", "ulufe (maaş)").
- **Kararlar:** düğme adı sade kalır (`kararlar[].ad`); saray dili cümlesi ayrı alandadır (`kararlar[].soz`, en
  çok 140 karakter).
- Uydurma kaynak ve çağ dışı öge yasağı aynen geçerlidir.

Bu üslupla yazılanlar: 391 kartın tümü (başlık, anlatı, seçenek adı), 28 kararın `soz` cümlesi ve 74 kişinin
tanıtım satırı (`oyun_verisi.json > kisiSozleri`, motor: `veri.kisiSozu[kisi.*]`, en çok 140 karakter). Kişilerin
`rol` alanı ve aktörlerin `profil` alanı sade "Tarihte" dilinde kalır.
