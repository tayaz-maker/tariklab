# FETRET — Motor ve Proje Altyapısı Denetimi

Tarih: 2026-12-03 · Dal: `docs/fetret-phase-0` (çalışma ağacı temiz, denetim sonunda da temiz) · Son FETRET commit'i: `2eeda99` (Faz 5).
Kapsam: `public/games/fetret/motor/*.js` (22 dosya, 6795 satır, tamamı okundu), `veri/oyun_verisi.json`, `scripts/fetret-*`, portal bağlantıları. Arayüz/harita/metin başka denetçide.
Yol kısaltması: `motor/` = `public/games/fetret/motor/`. Satır numaraları bu commit'e göredir.

---

## 1. Dosya yapısı, derleme, portal bağlantısı

### 1.1 Oyun klasörü `public/games/fetret/` (toplam ~1,32 MB)

| Dosya | Boyut | Amaç |
|---|---|---|
| `index.html` | 1,1 KB | Tek sayfa; `./stil.css` ve `<script type="module" src="./arayuz/uygulama.js">` yükler. |
| `stil.css` | 44,8 KB | Bütün stil. |
| `arayuz/uygulama.js` | 38,3 KB | Açılış, depo (localStorage), kayıt/dışa-içe aktarma, üst çubuk, `M.oyna / M.kararVer / M.turuBitir` çağrıları (602, 653, 675). |
| `arayuz/sekmeler.js`, `pencereler.js`, `parcalar.js`, `harita.js` | 40 / 32 / 14 / 20 KB | Sekmeler, pencereler, ortak parçalar, SVG harita. |
| `arayuz/anlati.js` | 23,3 KB | Anlatı istemcisi; `/api/ai/fetret` ucuna `fetch` (satır 7, 28). |
| `motor/index.js` | 217 satır | Genel arayüz (saf sarmalayıcılar) ve yeniden dışa aktarma. |
| `motor/durum.js` | 341 | Durum nesnesinin kurulması, ortak okuyucular, meşruiyet/kin/günlük yazıcıları. |
| `motor/rng.js` | 64 | Tohumlu mulberry32, `sinirla`, `kes`. |
| `motor/takvim.js` | 42 | 44 mevsimlik takvim, `tarihtenTura`. |
| `motor/veri.js` | 436 | Ham JSON → dondurulmuş dizinli `veri`; `veriDenetle` (şema, kimlik, koşul/etki dili denetimi). |
| `motor/tur.js` | 671 | Mevsim başı/sonu boru hattı, dünya olayları, iller, iddiacılar, meşruiyet akışı, sürgünler, bekleyen kararlar. |
| `motor/eylemler.js` | 627 | Geçerli eylem listesi, bedeller, eylemin uygulanması (27 eylem türü). |
| `motor/savas.js` | 865 | Muharebe gücü, garnizon, karşılama, çözülme, sefer/hücum/intikal, kuşatma, tehdit listesi. |
| `motor/sadakat.js` | 282 | Aktör sadakati dökümü, saf değişimi, boğaz/gemi kuralları. |
| `motor/kardes.js` | 349 | Kardeş kanı, hapis, salıverme, sürgün, esir düşme, oyun sonu (`sonucKontrol`). |
| `motor/ekonomi.js` | 170 | Gelir/gider dökümü, ücretli asker, denge desteği. |
| `motor/tertip.js` | 209 | Çok mevsimli entrikalar (5 tür). |
| `motor/ahit.js` | 72 | Kardeşler arası ahit (saldırmazlık/ittifak). |
| `motor/soz.js` | 259 | Oyuncunun aktörlere verdiği yapılandırılmış sözler. |
| `motor/kartlar.js` | 96 | Olay kartı çekimi ve seçimi. |
| `motor/kosul.js` | 310 | Ortak koşul değerlendirici ve etki uygulayıcı (kart + hedef dili). |
| `motor/hedef.js` | 32 | Hedef ağacı durumu ve mevsim sonu denetimi. |
| `motor/rakip.js` | 632 | Rakip (ve oyuncu botu) karar kuralları. |
| `motor/tarih.js` | 88 | Tarihten sapma dökümü. |
| `motor/kayit.js` | 205 | Kayıt zarfı, sağlama, doğrulama, yuvalar. |
| `motor/anlati.js` | 618 | Anlatı istekleri (olgular), çıktı denetimi, hazır şablonlar, vakayiname. Ağ çağrısı yok. |
| `motor/anlati-istem.js` | 171 | Sunucuyla ortak: sınırlar, JSON şemaları, istem kurma. Hiçbir şey içe aktarmaz. |
| `motor/dil.js` | 39 | Türkçe hâl ekleri. |
| `veri/oyun_verisi.json` | 61 KB | Oyun kuralı verisi (`surum: 2`): sabitler, 18 il, komşuluk, boğazlar, saraylar, makamlar, özellikler, siyasetler, zorluklar, şehzadeler, 31 aktör, 32 hedef. |
| `veri/tarih_verisi.json` | 66 KB | 82 kaynak, 39 kişi, 12 güç, 29 olay, 7 "tarihî akış" anı. |
| `veri/kartlar.json` | 613 KB | 246 olay kartı (tek dosya; `veri/kartlar/` klasörü yok). |
| `veri/harita.json` | 20 KB | Harita geometrisi (`scripts/fetret-harita-uret.mjs` çıktısı). |

### 1.2 Derleme

- **Oyun için derleme adımı yok.** Düz ES modülleri; `uygulama.js` veri dosyalarını `fetch(new URL("../veri/…", import.meta.url))` ile çeker (`arayuz/uygulama.js:709-717`). Tek üretilen varlık `veri/harita.json` (elle çalıştırılan `scripts/fetret-harita-uret.mjs`).
- Portal derlemesi (`package.json` `build`): `vite build` + `boardworld-build-assets` + `db:migrate`. `vite.config.ts:270` `public/` klasörünü (arşivlenen oyunlar hariç) statik varlık olarak yayınlar; fetret'e özel işlem yok.
- Motorun bir dosyası sunucu paketine girer: `src/lib/ai/fetret-anlati.ts:21` → `import … from "../../../public/games/fetret/motor/anlati-istem.js"`. **Bu dosyanın yolu/dışa aktarımları değişirse sunucu derlemesi kırılır.**

### 1.3 Portal bağlantısı

- Rota: `src/routes/oyna.$slug.tsx:15-35`. `canonicalPlaySlug` → `isHtml5Slug` ve `GAMES` denetimi; bileşen (`:44,72-78`) `<iframe src="/games/${slug}/index.html" allow="fullscreen; gamepad">` basar. Üstte 32 px'lik portal şeridi var (`:49`).
- Kayıt defteri `src/lib/games.ts`: kategori rafı `strategy` (`:24`), `HTML5_SLUGS` (`:52`), `GAMES` girdisi (`:109-116`: `slug:"fetret"`, `title:"FETRET 1402-1413"`, `status:"live"`, `href:"/oyna/fetret"`, `icon:"fetret"`, rozet "Yeni").
- İkon: `src/components/portal/game-icons.tsx:3,9`. Çeviri kataloğu: `src/lib/i18n.ts:261,312`; `public/i18n/tlab-i18n.js:583,637,668,715`.
- `public/sitemap.xml:16`, `public/credits.html:147-150`, `docs/README.md:35`, `docs/WEB_APP_SYNC_LEDGER.md:1924-1946`.
- API rotası: `src/routes/api.ai.fetret.ts` (`/api/ai/fetret`), `src/routeTree.gen.ts:19,57-59`.
- CI: `.github/workflows/fetret-quality.yml` — `engine` işi (eslint, `fetret-kart-denetle.mjs`, `node --test 'scripts/fetret-*.test.mjs'` **üç kez art arda**), `browser` işi (`fetret-browser.mjs`, `fetret-anlati-browser.mjs`, Playwright).

### 1.4 Fetret'i sabitleyen dış testler ve manifestler

| Yer | Ne sabitler |
|---|---|
| `scripts/legacy-games-b.test.mjs:15` | Canlı oyun listesi **sırasıyla**: `[…,'racon','fetret','tc-sim',…]`. |
| `scripts/portal-categories.test.mjs:11` | Canlı slug kümesi içinde `fetret`. |
| `scripts/duel-hotfix.test.mjs:99` | `fetret` için ek kaynak: `public/games/fetret/arayuz/uygulama.js` (dosya var olmalı). |
| `scripts/duel-release.test.mjs:304` | Öğretici içerik: `public/games/fetret/arayuz/pencereler.js` var olmalı ve `/Nasıl oynanır|…|Amaç/` kalıbını içermeli. |
| `archives/legacy-games-b-2026-10-22/manifest.json` `protectedFiles` (192 kayıt) | Yalnız `apartman, duel-core, hanedan, hanedanian, next-wave, racon, shared, son-kasaba, tc-sim` klasörleri. **Fetret dosyası yok**; `archives/` altında "fetret" geçmiyor. |
| Hash sabitleyen test | Fetret dosyalarının SHA'sını sabitleyen test **bulunamadı**. Motor testleri davranışı sabitler (bkz. §2), bayt değil. Tek "bayt bayt" beklenti: eski kayıt testi (`fetret-motor.test.mjs:1318`) — eski kayıttan sürdürülen oyun ile bugünkü motorun ürettiği durumun aynı olması. |

---

## 2. Testler ve araçlar

### 2.1 Komutlar

- Depo geneli: `npm test` = `node --test 'scripts/**/*.test.mjs' && node --experimental-strip-types … src/**.test.ts` (`pretest`: `duel-art-unpack.mjs`).
- Fetret: `node --test scripts/fetret-*.test.mjs` (bağımlılık gerektirmez; yalnız `node:test`, `node:assert`, motor). `fetret-ai-sunucu.test.mjs` TypeScript içe aktarır; Node 24'te yerleşik tür ayıklama ile sorunsuz çalıştı.

### 2.2 Çalıştırma sonucu (bu denetimde, Node v24.21.0, macOS)

```
node --test scripts/fetret-*.test.mjs
tests 99 · pass 99 · fail 0 · cancelled 0 · skipped 0 · todo 0
duration_ms 10441,9   (duvar saati 10,5 sn; CPU 29,2 sn)
```
Çalışma ağacı testten sonra temiz (testler depoya dosya yazmıyor).

### 2.3 `scripts/fetret-*` dökümü

| Dosya | Tür | Test sayısı | Ne sınar / ne yapar |
|---|---|---|---|
| `fetret-motor.test.mjs` (117 KB) | node:test | **65** | Kural birim testleri: determinizm, saflık, kaydet/yükle, yuvalar, 3 EP + 1 ordu hamlesi, meşruiyet sınırları ve erime, sadakat dökümü/özellikler/saf değişimi, kardeş kanı/fetva/merhamet, kin davranışı, ahit, emanet, boğazlar, muharebe çarpanları, karşılama, çözülme, kuşatma, taht şehri, tertip, siyaset, makam, gelir/gider, ordu tavanı, ücretli asker (3 test), eski kayıt, eylem grupları, isyan, hedef ağacı, dünya olayları (tarihî/alternatif), Kırşehir, Musa geçişi, Mircea, sonuç koşulları, Mustafa/Orhan, sapma dökümü, kart dili (koşul/etki/çekim), Türkçe ekler, özet, söz (4 test). |
| `fetret-oyun.test.mjs` | node:test | **7** | Kabul: 4 şehzade × 2 mod tam 44 turluk oyun + değişmezler; rastgele hamle taraması; kart akışı kapsamı; rakip YZ davranış yelpazesi; 3 zorluk; Kırşehir zinciri; terminal oyunu (bot + elle). |
| `fetret-tarih-verisi.test.mjs` | node:test | **10** | Veri denetimi; kaynak/güven/çelişki zorunlulukları; takvim (44 mevsim); alt sınırlar (≥150 kart, 18 il vb.); kart metni güvenliği; harita ↔ komşuluk tutarlılığı. |
| `fetret-anlati.test.mjs` | node:test | **10** | Çağrı bütçesi (3/mevsim, 90/oyun); şablonların kendi denetiminden geçmesi; şema; olgu dışı yıl/ad reddi; sapma; serbest yazıdan söz; istem enjeksiyonu; vakayiname. |
| `fetret-ai-sunucu.test.mjs` | node:test | **7** | `src/lib/ai/fetret-anlati.ts` ve rota: sağlayıcı yok/kapalı, geçersiz istek, istem kurulumu, sağlayıcı hataları, hız sınırı, uçtan uca 5 tür, rota kayıt denetimi. |
| `fetret-test-yardimci.mjs` | yardımcı | — | Durum değişmezleri (`degismezler`), tohumlu rastgele oyuncu, sahte depo. |
| `fetret-veri.mjs` | yardımcı | — | Veri yükleyici; `M` (motor) ve `veri` dışa aktarır. |
| `fetret-cli.mjs` | araç | — | Terminal oyunu: `--sehzade … [--bot] [--mod] [--zorluk] [--tohum] [--kayit dosya] [--sessiz]`. |
| `fetret-denge.mjs` | araç | — | Bot denge ölçümü: `--oyun N --zorluk --sehzade --tohum --cikti`. `olc()` ve `ozetle()` dışa aktarır. Yalnız "oyuncu koltuğundaki bot + 3 kural tabanlı rakip" oynatır. |
| `fetret-kart-denetle.mjs` | araç (CI) | — | Kart havuzu şema/kaynak denetimi; hata varsa çıkış kodu 1. |
| `fetret-harita-uret.mjs` / `fetret-harita-denetle.mjs` | araç | — | `harita.json` üretimi ve oyun komşuluğuyla karşılaştırma. |
| `fetret-browser.mjs`, `fetret-anlati-browser.mjs` | Playwright (CI `browser` işi) | — | Tarayıcı kabul testleri (bu denetimde **çalıştırılmadı**: pencere açmama kuralı ve kapsam dışı). |
| `fetret-sahte-anlati.mjs` | yardımcı | — | Tarayıcı testleri için sahte `/api/ai/fetret`. |
| `fetret-eski-kayit.json` (118 KB) | fikstür | — | Bkz. §4.5. |

Ek ölçüm (bu denetimde): `node scripts/fetret-denge.mjs --oyun 40` (160 oyun) birkaç saniyede bitti; toplamlar: Süleyman zafer %25 / ölüm %52,5 / fetret %22,5; Mehmed %15 / %52,5 / %32,5; Musa %15 / %55 / %30; İsa %2,5 / %62,5 / %35 (küçük örneklem; resmî 4000 oyunluk sonuç `docs/fetret/DENGE_RAPORU.md`). Tek bir tam bot oyunu ≈ 0,2 sn.

Kapsam boşlukları: `arayuz/` için birim test yok (yalnız Playwright); `fetret-denge.mjs`, `fetret-harita-uret.mjs` için test yok; `rakip.js` puanlama fonksiyonları dolaylı sınanıyor.

---

## 3. Durum yönetimi

### 3.1 Mimari

- Üç katman beyanı (`motor/index.js:1-14`): Katman 1 deterministik motor; durum **düz JSON**; dil modeli karar vermez.
- **Genel API saftır, iç işlevler yerinde değiştirir.** `oyna / kararVer / sozVer / sozTut / anlatiSay / anlatiYaz / turuBitir / botAdimi` önce `structuredClone` (`durum.js:9-11`) alır, sonra `…Ic` adlı iç işlevi klon üzerinde çalıştırır; başarısızsa eski durumu döndürür (`index.js:73-127`). Yani "reducer" görünümlü ama içeride serbest mutasyon; her eylemde bütün durum (oyun sonunda ~128 KB, günlük 579 satır) klonlanır.
- `veri` ayrı, **dondurulmuş** (`veri.js:106-112`) ve duruma hiç yazılmaz; her işlev `(durum, veri, …)` alır.
- Durum, `motor/durum.js:14-127` `yeniOyun`'da kurulur; `index.js:53-59` ardından `sadakatBaslat` → `dunyaTakvimi` → `turBasi` çağırır.

### 3.2 Durum nesnesinin üst düzey anahtarları (`durum.js:18-52`)

| Anahtar | Anlam |
|---|---|
| `oyun: "fetret"`, `surum: 2` | Kimlik ve durum sürümü (`OYUN_KIMLIGI`, `DURUM_SURUMU`, `durum.js:5-6`). |
| `tohum` (metin), `rng` (uint32) | Tohum ve mulberry32 sayacı. |
| `mod` | `"tarihi"` \| `"alternatif"` (`MODLAR`, `:7`). |
| `zorluk` | `celebi` \| `sehzade` \| `padisah`. |
| `oyuncu` | Oyuncunun şehzade kimliği. |
| `tur` | 0 tabanlı mevsim sayacı (0…44). |
| `sehzadeler{id}` | Bkz. aşağı. |
| `bolgeler{id}` | `{sahip, kale, huzursuzluk (0-10), yikim (0-5), asi:{ad,guc,iddiaci?}|null, sonEl (tur|null), eser:{vakif,han}}` (`:54`). `sahip` şehzade kimliği, **dış güç kimliği** (ör. `"bizans"`, `"eflak"`) ya da `null` olabilir. |
| `aktorler{id}` | `{hayatta, taraf (şehzade|null), sadakat{p}, lutuf{p} (−40..40), hafiza{p} (−60..45), makam, biat (tur|null)}` (`:102`). |
| `kusatmalar{bolgeId}` | `{kim, baslangic, ilerleme, icerde}`. |
| `tertipler[]`, `tertipSayaci` | `{id, kim, tur, hedef, aktor, bolge, alan, guc (0-100), baslangic}`. |
| `ahitler[]` | Kardeş ahitleri `{a, b, tur, baslangic, bitis}`. |
| `ittifak{p}{gucId}`, `evlilik{p}{gucId}` | Dış güçlerle ahit/evlilik bayrakları (boolean, süresiz). |
| `turKaydi{p}` | Mevsimlik eylem kaydı: `{ep, ordu, lutuf[], ata[], divan, iade, kacis, ucretli}`; her `turBasi`'nda sıfırlanır (`tur.js:625`). |
| `bayraklar{}` | Serbest adlı kalıcı bayraklar. Başlangıç: `timurAnadoluda:true, timurHayatta:true`. Motorun yazdıkları: `bayezidOldu, geliboluImzalandi, silistreEflakta, kirsehir, musaGecti, orhanCikti, mustafaCikti, orhanBitti/mustafaBitti`; okudukları ayrıca `timurKorumasi`. Kartlar 55 farklı bayrak adı kullanıyor (§8.8). |
| `dunya{olayId}` | Dünya olaylarının planlandığı tur (ya da `null` = iptal). |
| `olaySonucu{olayId}` | `{tur, oldu: true|false|null}`. |
| `bekleyen[]` | Oyuncuyu bloke eden kararlar: `{tip:"kart", kart, secenekler}` \| `{tip:"esir", esir, secenekler:["oldur","hapset","saliver"]}` \| `{tip:"ahit", kimden, tur, olay?, etiket?, secenekler:["kabul","ret"]}`. |
| `gorulenKartlar[]`, `kartTurlari{id: tur}`, `planliKartlar[{id, tur}]` | Kart geçmişi ve zincir planı. |
| `gunluk[]` | Olay günlüğü: `{t, zaman, tip, kim, hedef?, etiket?, kaynak?, celiski?, gizli?, veri?, metin}`. **Sınırsız büyür.** Hem arayüz hem kural (söz denetimi, `soz.js:192-213`) hem anlatı bunu okur. |
| `istatistik` | `{muharebe, kusatma, saf, tertip, isyan}`. |
| `sozler[]`, `sozSayaci`, `sozKaydi{tutulan,bozulan}` | Oyuncunun sözleri. |
| `anlati` | `{toplam, tur, turSayisi, metinler?{alan:{…,kaynak}}}` — YZ çağrı sayacı ve saklanan vakayiname metinleri. |
| `sonuc` | `null` ya da `{durum:"zafer"|"olum"|"fetret", tur, kazanan, olum?, yasayan?, alt?}`. |

Şehzade kaydı (`durum.js:58-94`): `id, hayatta, durum ("hukumdar"|"surgun"|"tutsak"|"olu"), akce, asker, ucretli, ucretliBitis, konum (il|null), saray (dış güç|null), tutan, emanet, mesruiyet{hanedan,ulema,gazi,halk}, kan, ilan, tabi, kin{q} (−50..100), tedbir (0-5), durus, bezginlik (0-20), siyasetler[], siyasetSon{id:tur}, makamlar{vezir,kazasker,beylerbeyi,subasi}, hedefler{id:tur+1}, zaferler{toplam,[q]}, ahitBozdu, sonSefer, sonBozgun{bolge,tur}, sonTertip, sonSiginma, sonVergi, ahitTeklif{q:tur}, degisim[] (son 20 meşruiyet nedeni), olum`.

Başlangıç durumu ≈ 13 KB JSON; kayıt zarfı ≈ 15 KB; 36 mevsimlik bot oyunu sonunda ≈ 128 KB.

### 3.3 RNG

- Algoritma: **mulberry32** (`rng.js:14-20`); tohum metni FNV-1a ile 32 bite indirgenir (`rng.js:5-11`, 0 ise 1).
- Sayaç **durumun içinde**: `durum.rng`; her `zar()` çağrısı ilerletir. Kayda girer; `durumSorunlari` 0…0xffffffff tam sayı olmasını denetler (`kayit.js:55`).
- Türevler: `zarAralik`, `zarTam`, `sans`, `karistir`, `agirlikliSec`.
- Tek akış var: savaş zarı, YZ puan sarsıntısı (`rakip.js:185,486`), kart çekimi, sadakat oynaklığı hepsi aynı sayacı tüketir. **Sonuç: oyuncunun bir eylemi (ör. tedbir, akın) sonraki bütün zarları kaydırır; alt sistem başına ayrı akış yok.**
- Motorda `Math.random` / `Date` kullanımı yok. Anlatı şablon çeşitliliği oyunun zarına dokunmaz (`anlati.js:50-57`, ayrı FNV özeti).

---

## 4. Kaydet / yükle

### 4.1 localStorage anahtarları (tam metin)

| Anahtar | Yazan | İçerik |
|---|---|---|
| `tariklab.fetret.v1.yuva1` | `kayit.js:141,153` | Kayıt zarfı. Yuva 1 = **otomatik kayıt** (`uygulama.js:11,180`). |
| `tariklab.fetret.v1.yuva2`, `…yuva3` | aynı | Elle kayıt yuvaları (`YUVA_SAYISI = 3`, `kayit.js:10`). |
| `tariklab.fetret.v1.yuvaN.yedek` | `kayit.js:152` | Üzerine yazılmadan önceki kayıt; asıl bozuksa yükleme buna düşer (`:165`). |
| `tariklab.fetret.v1.yuvaN.bilgi` | `kayit.js:154` | `{etiket, tur, oyuncu, mod, zorluk, bitti}` özet JSON'u. |
| `tariklab.fetret.ayar` | `uygulama.js:12` | Arayüz ayarları (`{haberler, anlati, …}`). |
| `tariklab.fetret.sinama` | `uygulama.js:18-19` | Depo erişim sınaması (yazılıp hemen silinir). |

localStorage kapalıysa bellek içi `Map` deposuna düşer (`uygulama.js:15-25`).

### 4.2 Zarf ve sürüm

- Zarf (`kayit.js:113-116`): `{"oyun":"fetret","surum":2,"saglama":"<8 hex FNV-1a>","yuk":"<durumun JSON metni>"}`. Sağlama `yuk` metninin FNV-1a'sıdır (`:12-16`).
- **Anahtar öneki `v1`, durum sürümü `2`** — ikisi bağımsız; öneki sürümle karıştırmamalı.
- Yükleme (`kayittanYukle`, `:119-139`): JSON → `oyun` kimliği → `surum !== DURUM_SURUMU` ise **reddet** → sağlama → iç JSON → `kaydiGuncelle` → `durumSorunlari` (ilk 3 sorunla hata).

### 4.3 Göç (migration)

- Tek göç: `kaydiGuncelle` (`kayit.js:22-43`) — `ucretli`/`ucretliBitis` alanı olmayan (Faz 5 öncesi) kayıtlara varsayılan ekler; alanı **`asker` anahtarının hemen ardına** yerleştirir ki eski kayıttan sürdürülen oyun bayt bayt aynı kalsın. **Sürüm numarası artırılmadı**; alan varlığına bakılıyor.
- Sürüm 1 → 2 için kod yok; sürümü uyuşmayan kayıt hata ile reddedilir (`:127`). Yani "sürümlü kayıt" var ama **zincirleme göç altyapısı yok**: `DURUM_SURUMU` 3 yapılırsa bütün mevcut kayıtlar yüklenemez.
- `soz.js:35-40` ve `anlati.js:20-27` eksik alanları tembelce (`||=`) tamamlar; ama `durumSorunlari` (`kayit.js:59-63`) `sozler`, `sozKaydi`, `anlati.toplam` yoksa kaydı reddeder — bu tembel tamamlama fiilen yalnız testler için.

### 4.4 Dışa / içe aktarma

- Dışa aktar: `uygulama.js:195-205` — zarfı `fetret-<oyuncu>-<mevsim>-<yıl>.json` adıyla indirir.
- İçe aktar: `uygulama.js:206-212` — dosya metni → `M.kayittanYukle`.
- Terminal: `fetret-cli.mjs --kayit <dosya>`.

### 4.5 `scripts/fetret-eski-kayit.json`

`{aciklama, kayit}`. `kayit`, ücretli asker alanı eklenmeden **önceki** motorla (açıklamaya göre commit `6c6bca1e`) üretilmiş gerçek bir zarf: Süleyman, tarihî kip, tohum `eski-kayit`, 20 mevsim bot oyunu, `surum: 2`. Tek kullanıcı: `fetret-motor.test.mjs:1318-1348` (eski kayıt yüklenir, alanlar varsayılanla gelir, oyun sürer). Büyük yeniden tasarımda bu fikstür "eski kayıtlar ne olacak" sorusunun somut sınamasıdır.

---

## 5. Zaman modeli

### 5.1 Takvim (`motor/takvim.js`)

- `TUR_SAYISI = 44`, `MEVSIMLER = ["Güz","Kış","İlkbahar","Yaz"]`, `BASLANGIC_YILI = 1402` (`:6-8`). Tur 0 = Güz 1402; tur 43 = Yaz 1413.
- `turBilgisi(i)` (`:11-22`): `mevsimNo = i % 4`; `yil = 1402 + floor((i+3)/4)` (Kış ertesi yılın adını taşır); `saltanatYili = floor(i/4)+1`; `yilSonu = mevsimNo === 3`.
- `tarihtenTura({yil, ay})` (`:33-42`): ay 9-11 → Güz, 12 ve 1-2 → Kış, 3-5 → İlkbahar, 6-8 → Yaz. **Gün bilgisi kullanılmaz** (tarih verisinde bazı olayların `gun` alanı var ama motor okumuyor).
- `veri.sabit.turSayisi` (44) ile `TUR_SAYISI` (44) iki ayrı kaynak; ayrıca `durum.js:276` ve `uygulama.js:197` sabit `43` yazıyor.
- Mevsimin kurala etkisi yalnız şunlar: kış (`durum.js:146`, `mevsimNo === 1`) → saldırana `kisCarpani 0,9` (`savas.js:128`), kuşatma ilerlemesi ×0,5 ve kuşatanın yıpranması %6 (yoksa %3) (`savas.js:812-823`); rakip akını ilkbaharda (`rakip.js:226`, `tur % 4 === 2`); kart koşulu `mevsim` (`kosul.js:110`); yıl sonu kaydı (Yaz).
- Duraklat/hız kavramı yok; oyun tümüyle oyuncu girdisiyle ilerler.

### 5.2 Bir mevsimin akışı

**Oyuncu evresi** (sırasız, oyuncu `turuBitir` diyene dek): bekleyen kararlar (varsa önce onlar; `index.js:75,123`), en çok 3 divan eylemi (`eylemPuani: 3`), 1 ordu hamlesi, sınırsız bedelsiz eylem.

**`turSonu`** (`tur.js:640-671`) — tam sıra:

| # | Adım | Kaynak |
|---|---|---|
| 1 | Rakipler `karistir` ile rastgele sırada oynar: her biri için `yzOyna` (bedelsiz kararlar → ordu hamlesi → EP bitene dek divan eylemleri) + `konumlariDuzelt`; oyuncu ölürse döngü kırılır | `tur.js:643-648`, `591-618` |
| 2 | `sonucKontrol` (bittiyse çık) | `:649` |
| 3 | `timurCapulu` — Timur Anadolu'dayken %30 olasılıkla 6 ilden birine +1 yıkım | `:264-283` |
| 4 | `kusatmalariIsle` | `savas.js:801-838` |
| 5 | `tertipleriIlerlet` | `tertip.js:135-159` |
| 6 | `ekonomiIsle` — gelir, gider, ulufe krizi, ücretli sözleşmesi | `ekonomi.js:135-170` |
| 7 | `siyasetleriIsle` — siyasetlerin mevsimlik etkileri | `tur.js:286-312` |
| 8 | `dengeYardimi` — zayıfa asker yardımı | `:315-322` |
| 9 | `bezginlikIsle` — −0,4/mevsim; ≥8 halk −1, ≥14 halk −2 | `:324-332` |
| 10 | `illeriIsle` — yıkım onarımı, huzursuzluk, isyan | `:348-370` |
| 11 | `iddiacilar` — Orhan, Mustafa; iddiacı gücü +1 (en çok 30) | `:377-440` |
| 12 | `mesruiyetAkisi` — ortaya doğru erime | `:446-463` |
| 13 | `sozleriDenetle` | `soz.js:216-244` |
| 14 | `sadakatGuncelle` — sadakat yeniden hesabı ve saf değişimi | `sadakat.js:190-261` |
| 15 | `topraksizlar` — ili kalmayan hükümdar sürgüne | `tur.js:466-475` |
| 16 | `surgunler` — ev sahibi kovar/teslim eder | `:478-512` |
| 17 | `ahitleriIsle` — süresi dolan ahitler | `ahit.js:60-72` |
| 18 | `hedefleriDenetle` | `hedef.js:18-32` |
| 19 | `dunyaOlaylari(…, "son")` — yalnız `musa_rumeliye_gecer` | `tur.js:37, 666` |
| 20 | `yilSonuKaydi` (Yaz ise günlüğe tablo) | `:514-525` |
| 21 | `durum.tur += 1` | `:668` |
| 22 | `sonucKontrol` (tur ≥ 44 → "fetret") | `:669` |
| 23 | `turBasi`: `turKaydi` sıfırla → `dunyaOlaylari("bas")` → `konumlariDuzelt` → `sonucKontrol` → `bekleyenleriAyikla` → `kartCek` | `:624-632` |

Not: yorum satırındaki özet (`tur.js:635-638`) koddaki sırayla uyumlu ama `dengeYardimi`, `bezginlikIsle`, `sozleriDenetle`, `topraksizlar` adımlarını saymıyor.

Bot oyunu (`botAdimiIc`, `index.js:130-136`): oyuncu koltuğu için `yzOyna(…, {oyuncuBotu:true})` → `konumlariDuzelt` → `sonucKontrol` → `turSonu`.

### 5.3 Dünya olayları (takvime bağlı) — `tur.js:28-261`

`DUNYA_OLAYLARI` (8 adet) ve tarihî turları (0 tabanlı; `yeniOyun` çıktısından): `gelibolu_antlasmasi` 1, `bayezid_olumu` 2, `timur_ayrilir` 2, `mircea_silistre` 7, `timur_olumu` 9, `candarli_ali_olumu` 17, `kirsehir_ittifaki` 26, `musa_rumeliye_gecer` 27.
Alternatif modda (`dunyaTakvimi`, `:41-54`): her biri `+zarTam(−2,3)` kayar (1…42'ye sınırlı), `gelibolu` 1-5, `timur_ayrilir` 1-6, `timur_olumu ≥ timur_ayrilir+2`; iptal olasılıkları `mircea_silistre 0,3`, `candarli_ali_olumu 0,4`, `kirsehir_ittifaki 0,5`; Kırşehir iptalse Musa geçişi de iptal. İşleyici `true/false/null/"ertele"` döndürür; `null` = karar oyuncuda (kart ya da ahit kararı).

---

## 6. Oyun kuralları — formüller ve sabitler

### 6.1 Üst çubuktaki iki kaynak

`arayuz/uygulama.js:506-513`:
- **"21 (+2)"** = **akçe** (`Math.floor(s.akce)`, kese) ve parantezde **mevsimlik net** (`gelirDokumu.toplam − giderDokumu.toplam`). İpucu gelir/gider dökümünü gösterir.
- **"32 / 32"** = **asker** (bölük; `askerBirimi: "yüz kişilik bölük"`) **/ ordu tavanı**. (Mehmed'in açılışı: akçe 26, net +2,0, asker 32, tavan 32.)

Başka kaynak yok (erzak, insan gücü havuzu, prestij vb. yok). İnsan gücü (`insan`) yalnız tavan/kota hesabına girer.

### 6.2 Gelir (`ekonomi.js:72-110`, sabitler `:4-18`)

```
hamGelir = Σ_il (il.gelir + eser.han) × beyPayi × (1 − 0,1×yıkım) × (kuşatma ? 0,5 : 1)      (durum.js:191-214)
beyPayi  = 1 (bey yok/ölü) | 0,35 (bey sahibin safında değil) | 0,5 + 0,5×sadakat/100
gelir    = hamGelir × 0,75
         × 1/(1 + 0,04×max(0, il sayısı − 3))            "geniş ülkede tahsilat kaybı"
         × (0,55 + halk/200)                              halk 0 → 0,55; 100 → 1,05
         × (1 + 0,03 × vezirin yönetim becerisi)
         × Π siyaset.carpan.gelir
         × (zevke_duskun ve vezir becerisi < 7 ? 0,9 : 1)
         × zorluk (oyuncuGelir | rakipGelir)
       + 2 × (ahitli/evli "ticaret" gücü sayısı + safındaki tüccar aktör sayısı)
       + 1,5 × dengeDestegi (en çok 3)
```
Sürgün: `harçlık = 2 + ev sahibinin sadakati/25` (+ denge yardımı). Tutsak: 0.
`dengeDestegi` (`:55-67`): güç payı `< 0,8 × (1/yaşayan sayısı)` ise, `agirlik.guc < 0` olan ve ahitli/safında/ev sahibi olan dış güç başına 1 (en çok 3) → mevsimlik +1,5 akçe ve (tavana sığıyorsa) +1 asker (`tur.js:315-322`).

### 6.3 Gider (`ekonomi.js:113-132`)

```
gider = (asker − ücretli) × (sürgün ? 0,08 : 0,12) + ücretli × 0,36
      × (1 + 0,05 × max(0, il − 4)) × Π siyaset.carpan.bakim
```
Akçe eksiye düşerse (`:145-160`): ücretli varsa hepsi, yoksa `max(1, round(asker×0,1))` dağılır; akçe 0'a çekilir; gazi −2.
Bina bakımı, makam maaşı, borç, faiz yok.

### 6.4 Eylem puanı ve eylem sınıfları (`eylemler.js:33-38, 75-81`)

- `eylemPuani: 3` divan eylemi / mevsim; **1** ordu hamlesi / mevsim; "serbest" eylemler bedelsiz.
- Ordu: `intikal, sefer, hucum, akin`. Divan: `vergi, asker, ucretli, taraftar, lutuf, elci, ahit, imar, divan, ilan, tertip, tertipUygula, tedbir, iade, infaz, saliver, siginma, kacis` (+ `sozVer`, `soz.js:129-130`). Serbest: `ata, siyaset, tertipBirak, durus, bekle` (+ `sozTut`).
- Tutsak: yalnız `kacis` (mevsimde 1) ve `bekle` (`:128`). Rehine (emanet): yalnız `taraftar`, `lutuf` (dış güç hariç), `tedbir`, `bekle` (`:130-143`).

### 6.5 Meşruiyet (4 çubuk: `hanedan, ulema, gazi, halk`; 0-100)

- `mesruiyetEkle` (`durum.js:247-262`): pozitif kazanç 70 üstünde `n × (1 − (önce−70)/60)`; 0,1 hassasiyet; son 20 neden `degisim[]`'da.
- Mevsimlik akış (`tur.js:446-463`): `|v−50| > 10` ise `−işaret × (|v−50| − 10) × 0,08`. Tutsakta 30 üstü her çubuk −0,5. Kazasker ilmi ≥ 6 ve ulema < 70 → ulema +0,5. `zevke_duskun` ve vezir < 7 ve gazi > 20 → gazi −0,5.
- Ne işe yarar: halk → tahsilat çarpanı, asker kotası, huzursuzluk, moral; gazi → moral, akın ganimeti; hanedan+gazi+halk → birlik puanı (çözülme); ulema → fetva eşiği; dördü birden → aktör sadakati (`agirlik × (m−50) × 0,35`); hanedan+halk → suikast kalkanı.
- Değiştiren başlıca kaynaklar (kod sabitleri):

| Kaynak | Etki |
|---|---|
| Salma / ağır salma | halk −5 / −10, ağırda ulema −2 ve her ilde huzursuzluk +1 |
| Asker yazımı | halk −1 |
| Ücretli asker | gazi −1 |
| İhsan (ulema dışı) | halk −1 |
| Vakıf | ulema +5, halk +2, gazi −2 |
| Han | halk +1 |
| Divan | halk +4 (adil: +5), ulema +2 |
| İlan | hanedan +10 (tâbi: +5, gazi −4) |
| Akın | gazi +5, halk +1; ahitliye akın: hanedan −3 |
| Hristiyana hediye / ahit / evlilik | gazi −1 / gazi −4 / ulema −2 (evlilik ayrıca hanedan +2) |
| Muharebe | galip gazi +3, hanedan +1; mağlup hanedan −3 (sabırlı −2), gazi −2; saldıran halk −1 |
| Garnizon/yerel sefer başarısız | hanedan −2; garnizondan il alma gazi +2; dış güçten fetih gazi +5 |
| Hücum | başarısız hanedan −2; kale alma gazi +3; kuşatmayla alma gazi +2 |
| Kalede kuşatılmak | hanedan −1/mevsim |
| Taht şehri / payitaht düşmesi | kaybeden hanedan −7 / −4; alan +2 / +4 (payitaht) |
| Ahit bozma | hanedan −8, ulema −5 |
| Kardeş kanı | hanedan −14, halk −9, ulema −7 (fetva varsa halk/ulema yarım) |
| Hapsetme / salıverme | hanedan +4, ulema +3, halk +3 / hanedan +6, halk +5, ulema +2 |
| Ulufe ödenememesi | gazi −2 |
| Bezginlik ≥ 8 / ≥ 14 | halk −1 / −2 her mevsim |
| İsyan | halk −3, hanedan −2 |
| Timur çapulu | halk −2 (ilan sonrası baskın: halk −6) |
| İddiacı | hanedan −3; bastırınca +3 |
| Söz tutmama | hanedan −2 |
| Tertip: iftira | hedefin seçilen çubuğu −8; suikast açığa çıkarsa −4, boşa çıkıp açığa çıkarsa −6; diğer tertip açığa çıkarsa ulema −2 |
| Siyasetler, kartlar, hedef ödülleri | veri dosyasında (§8) |

### 6.6 Sadakat (`motor/sadakat.js`)

Her aktörün her şehzadeye 0-100 sadakati vardır. Mevsim sonunda **hedef** yeniden hesaplanır, gerçek değer hedefe en çok `ESIK.adim = 9` (sadık: 5,4) yaklaşır, üstüne `±2` (dönek: `±7`) zar eklenir (`:198-208`). `lutuf × 0,85`, `hafiza × 0,96` (kindar: 0,985) erir (`:209-210`).

Hedef = aşağıdaki kalemlerin toplamı, 0-100'e sınırlı (`sadakatDokumu`, `:48-123`):

| Kalem | Değer |
|---|---|
| Eski bağlar | `aktor.taban[p]` |
| Her meşruiyet çubuğu | `agirlik[m] × (m − 50) × 0,35` (gazi/dindar/halkçı özelliği ilgili ağırlığı ×1,15) |
| Güç dengesi | `agirlik.guc × (temkinli ? 1,5 : 1) × (gucPayi − 1/n) × 70` (dış güçlerde ağırlık çoğunlukla **negatif**: zayıfı tutar) |
| Hazine | `agirlik.servet × (tamahkâr ? 1,5 : 1) × (servetPayi − 1/n) × 40` |
| İhsan | `lutuf × (tamahkâr ? 1,3 : 1) × (şehzade cömert ve lutuf>0 ? 1,25 : 1)` |
| Hatır/kin | `hafiza` |
| Kardeş kanı | `−(agirlik.kan + (dindar ? 3 : 0)) × kan × 2,5` |
| İlini o tutuyor / Ahit / Evlilik / Misafir | +8 / +8 / +6 / +5 |
| Makamı var (safındaysa) | +10 (hırslı +16); hırslı ve makamsız −8; sadık +8 |
| Gazi aktör | Hristiyan ahdi başına −4 (en çok −12); `akin_serbest` +3; `ahde_vefa` −3 |
| Halkçı aktör | `garibe_arka` +5; `avariz` −4 |
| Mağrur ve meşruiyet ort. < 45 | −6 |
| Rakibi o safta makamda / dostu o safta | −8 / +5 |
| Şehzade mizacı | sert: vezir/uç beyi/ilili bey −4 (maiyet ve safındaysa 0), halkçı +4; adil: ulema/tüccar +3; sulhsever: Hristiyan +4, uç beyi −3; gazi_sehzade: uç beyi **+9** (`GAZI_SEHZADE_UC`), Hristiyan −3 |
| Tutsak şehzade | toplam ×0,5 |

`gucPuani = asker + 1,5 × hamGelir` (`durum.js:228-232`); `gucPayi` yaşayanlar arasında pay; `servetPayi` akçe payı.

Saf değişimi eşikleri (`ESIK`, `:18-25`): tarafsız aktör sadakat ≥ 58 ile katılır; mevcut efendiye < 38 ise bırakır; başkasına geçiş ≥ 55 **ve** eskisinden ≥ 12 fazla; uç beyi/bey ilini de götürür: sadakat ≥ 62, il eski efendide, eski efendinin ordusu ilde değil, kuşatma yok (`:237-254`) — sürgün yeni efendi bu yolla **hükümdar olur**. Erişim kuralı `erisir` (`:32-41`): bey/uç beyi/tüccar ancak kendi yakasında toprağı, ordusu ya da komşu sarayı olan şehzadenin adamı olabilir; dış güç, ulema, maiyet her yerde. Kartla gelen biat 2 mevsim sabit (`BIAT_SURESI`, `:10, 220`).

Ayrıca meydan ihaneti (`savas.js:308-339`): muharebe öncesi sadakati < 48 ve karşı tarafa daha bağlı aktör `clamp((fark+8)/50, 0,1, 0,8)` olasılıkla saf değiştirir.

### 6.7 Ordu tavanı, asker yazımı, ücretli

- `orduTavani = round(14 + √insanGucu × 6)`; hükümdar değilse 24 (`eylemler.js:87-91`; sabitler `oyun_verisi.json` `sabitler`). `insanGucu = Σ il.insan × ilVerimi`.
- `askerKotasi = min( round(√insanGucu × 2 × (0,7 + halk/170) × (1 − bezginlik×0,02)) + 1, tavan boşluğu, floor(akçe/1,5) )` (`:93-99`); eylem kota ≥ 2 ise görünür; bedel `kota × 1,5`.
- Ücretli (`ekonomi.js:26-48`, `eylemler.js:165, 381-392`): +4 bölük, mevsimde 1 kez, en çok 16; bedel `round(4×3×(1 + 0,5×grup) + 0,3×mevsimlik gelir)`; ulufe 0,36/bölük; ilk tutuştan 4 mevsim sonra hepsi dağılır; tavanın dışında; gazi −1.
- Sürgün `taraftar`: 6 akçe → +4 bölük (tavan 24).

### 6.8 Hareket

- **İntikal** (`savas.js:227-246, 789-798`): ordu kendi (kuşatmasız) illeri üzerinden **en çok 2 konak**; boğaz açık olmalı; yürüttüğü kuşatma kalkar. Anlıktır.
- **Sefer hedefleri** (`:198-224`): hükümdar ordusunun bulunduğu ilin **komşuları**; sürgün, ev sahibinin sadakati ≥ 40 ise sarayın `komsu` illeri (ev sahibinin kendi ili hariç); kuşatılmışsa yalnız huruç. Kuşatma süren ile yeni sefer açılmaz (kendi ilineyse "yardım").
- Ordu tek parçadır: şehzade başına **bir** ordu, tek `konum`. Bölünme, birleşme, yolda olma durumu yok. `konumlariDuzelt` (`:418-429`) ordu geçersiz yerdeyse komşu kendi iline/en iyi iline ışınlar.
- En az sefer askeri: 6 (`EN_AZ_SEFER_ASKERI`, `:8`).

### 6.9 Boğazlar (`sadakat.js:160-174`; veri `bogazlar`)

- İki boğaz: **Çanakkale** (`gelibolu`–`karesi`, `donanmaYeter: true`), **İstanbul** (`edirne`–`kocaeli`, `donanmaYeter: false`).
- `bogazAcik`: `timurAnadoluda` iken **kapalı**; değilse (a) `donanmaYeter` ve şehzadenin `donanma` özellikli ili (yalnız `gelibolu`) varsa açık, ya da (b) "gemi dostu" varsa: `gemi` özellikli aktör (`bizans, venedik, ceneviz`) safındaysa **ya da** sadakati ≥ 55 **ya da** ahitli/evliyse.
- Ek: karşı yakada saldıran/yardıma giden ordu `karsiYakaCarpani 0,9` alır (`savas.js:127`; şehzadenin `evYaka`'sına göre; Musa'nın `evYaka`'sı `null`, ceza almaz).
- Geçiş bedeli, donanma savaşı, abluka yok.

### 6.10 Muharebe (`motor/savas.js`)

**Güç** (`muharebeGucu`, `:111-147`):
```
ordu = asker
     × 0,95                         (saldıran/yardım: yürüyüş)
     × (0,8 + gazi/250 + halk/500 − bezginlik×0,01)      moral
     × (1 + 0,02×(şehzade savaş becerisi − 5) + 0,015×beylerbeyi savaş becerisi)
     × 0,9  (saldıran, karşı yaka)   × 0,9 (saldıran, kış)
     × 1,15 (savunan, dağ)           × yurtCarpani (saldıran/kuşatan değilse ve il yurdundaysa)
     × Π siyaset.carpan.muharebe     (kul_ocagi 1,08)
beyler = Σ safındaki, sahadaki, guc>0 aktör: guc × (0,5 + sadakat/200)
sur    = savunan: kale×2 + insan×0,3 + tazeGarnizon(6, el değişiminden <2 mevsim)
         yardım: kale×3 · huruç: kale×2
toplam = ordu + beyler + sur
```
`yurtCarpani` (`:90-94`): tur ≤ 24 iken 1,15; sonra tur 44'e doğru doğrusal 1'e iner. `aktorSahada` (`sadakat.js:277-282`): dış güç yalnız sınır ilinde; maiyet her yerde (efendi kuşatılmışsa yalnız o kalede); diğerleri kendi yakasında.

**Garnizon** (`garnizonGucu`, `:150-191`): `kale×6 + insan×0,8×(1−0,08×yıkım) + müfreze + (ilin beyi safındaysa guc×(0,5+sad/200)×1,2) + taze garnizon 6`, × yurt × dağ. Müfreze: ordu içerdeyse `asker×0,8×moral`, değilse `asker×0,12/(1+0,1×max(0, il−3))`. Sahipsiz il: asi gücü, ya da dış güç `kale×5 + guc×1,3 + 5`, ya da `kale×4 + 5`.

**Sefer adımları** (`seferYap` `:733-752` → `kardesSeferi` `:630-727`):
1. Ahit varsa çiğnenir (`AHIT_BOZMA`: hanedan −8, ulema −5, her aktörde hatır −4, karşıda kin +30 tabandan; `ahitBozdu = true`).
2. Meydan ihaneti zarları.
3. **Karşılama**: savunanın ordusu komşu kendi ilindeyse ve duruşu izin veriyorsa o ile koşar.
4. Savunanın ordusu ildeyse → **meydan muharebesi** (`carpis`, `:467-508`):
   a. **Çözülme** (`:62-71`, zarsız): `birlik = (hanedan+gazi+halk)/3 − kan×3 − bezginlik×0,5`; `fark = birlikA − birlikB + max(0, tur−24)×5×ilPayiFarki`; `|fark| > 10` ise zayıfın askerinin `min(0,3, (|fark|−10)/100)` kadarı gider, yarısı karşıya geçer.
   b. `oran = S/max(1,D) × exp(U(−0,18, +0,18))`; `oran > 1` saldıran kazanır.
   c. Kayıp: mağlup %32; galip `%10 + %12×yakınlık`, `yakınlık = clamp(1,6 − max(oran, 1/oran), 0, 1)`.
   d. Meşruiyet (§6.5), savunanda saldırana kin +12, iki tarafa bezginlik +1, zafer sayaçları, taraftar hafızası (mağlup −3, galip +2).
   e. Saldıran yenilirse: `oran < 0,6` ise %12 esir düşer.
   f. Saldıran kazanırsa: **kovalama** olasılığı `clamp(0,12 + 0,3×(oran−1) + (uç beyi varsa 0,08) + gecOyunPayi, 0,08, 0,7)` → tutarsa il düşer **ve savunan şehzade esir**. Tutmazsa savunan komşu kendi iline çekilir; `kale < 2` ise il düşer, `kale ≥ 2` ise **kuşatma başlar**. Çekilecek yer yoksa: `kale ≥ 2` → şehzade kaleye kapanır (kuşatma `icerde`), değilse il düşer ve `bozgunAkibeti` (yakalanma `0,4 + gecOyunPayi`, yoksa uzak ile kaçış ya da sürgün).
5. Ordu ilde değilse → **garnizona saldırı**: `oran = S/G × exp(U(±0,18))`; kin +12, halk −1; kaybederse asker ×0,82, hanedan −2; kazanırsa asker ×0,9 ve `kale < 2` ise il düşer (gazi +2), değilse kuşatma başlar.
6. Sürgünün kuşatma takımı yok: surlu yeri ancak `oran > 1,5` ile alır (`:549, 664-665, 706`).
7. Sahipsiz/asi/dış güç ili: `yerelSefer` (`:538-582`) — kazanırsa asker ×0,9; dış güçten alırsa hatır −30, gazi +5, öbür Hristiyanlarda ihsan −6, ahit silinir; kaybederse asker ×0,8, hanedan −2.
8. `gecOyunPayi` (`:32-36`): tur > 24'ten sonra 0,1'den 0,3'e tırmanır.
9. İl düşünce (`ilDustu`, `:372-382`): yıkım +1, huzursuzluk +2, `sonEl = tur`; taht şehri/payitahtsa hazinenin %35/%20'si yağmalanır (`baskentDustu`, `:350-369`).

**Muharebe penceresi verisi**: `seferTahmini` (`:271-305`) zarsız ön tahmin döndürür: `{tip: meydan|garnizon|yerel|yardim|huruc, saldiri, savunma, oran, kusatmaGerekir, cozulme, kalemler{saldiri[], savunma[]}}`. Sonuç nesnesi: `{tamam, bolge, hedefTuru, bogaz, tip, oran, kazandi, saldiri{toplam,kalemler}, savunma{…}, savunan, karsilama?, ihanetler[], esir, akibet?}`. **Tek zarlı, tek adımlı çözüm**; tur/safha, kanat, birlik türü yok.

### 6.11 Duruşlar: Karşıla / Temkinli / Bekle — gerçekte ne yapar?

Yalnızca **savunmada karşılama kararını** etkiler (`karsilar`, `savas.js:257-268`); saldırıya, hıza, kayba, gelire etkisi yok.
Ön koşullar: savunan hükümdar, ordusu ≥ 6, ordusu hedef ile **komşu kendi ilinde**, kuşatılmamış ve kuşatma yürütmüyor, yol açık (boğaz dahil).
- `karsila`: her zaman koşar → çarpışma garnizon saldırısı yerine meydan muharebesine döner.
- `temkinli` (**varsayılan**, `durum.js:78`): yalnız `D ≥ S × 0,85` ise koşar; il payitaht ya da yurdundaysa `D ≥ S × 0,65`.
- `bekle`: hiç koşmaz.
Değiştirmek bedelsiz (`serbest`), yalnız hükümdar (`eylemler.js:237`). **Rakip YZ duruşu hiç değiştirmez** (`rakip.js` içinde `durus` eylemi üretilmiyor) → bütün rakipler kalıcı olarak "temkinli".

### 6.12 Kuşatma (`savas.js:510-531, 755-838`)

- Kayıt: `{kim, baslangic, ilerleme, icerde}`. Kuşatılan il gelirin/insan gücünün yarısını verir (`durum.js:205`); imar yapılamaz; ahit konuşulamaz.
- Mevsim sonu: kuşatan asker `ceil(asker × 0,03)` (kış 0,06) kaybeder; iki tarafa bezginlik +0,5; `S < G×0,6` ise kuşatma kalkar; ilerleme `+1` (`S ≥ 1,5G` ise 1,25), kışın ×0,5; içerdeki ordu %4 erir ve hanedan −1; **`ilerleme ≥ kale − 1`** olunca il düşer (kale 2 → 1 mevsim, kale 3 → 2, kale 4 → 3), içerdeki şehzade için `bozgunAkibeti` yakalanma 0,65.
- **Hücum** (ordu hamlesi): `oran = S/(G×1,35) × exp(U(±0,18))`; başarı: asker ×0,8, il düşer, gazi +3, içerdeki için yakalanma 0,75; başarısız: asker ×0,7, ilerleme −0,5, hanedan −2. Her durumda bezginlik +1.
- **Yardım/huruç** (`yardimSavasi`, `:585-627`): kuşatanla `carpis`; kazanılırsa kuşatma kalkar, kuşatan şehzade `clamp(0,06 + 0,25×(oran−1) + gecOyun, 0,05, 0,6)` olasılıkla esir; huruç başarısızsa ilerleme +0,5.
- Kuşatan başka sefere çıkarsa ya da intikal ederse kuşatma kalkar.

### 6.13 Tertip (entrika) — `motor/tertip.js`

- 5 tür ve bedeli: `suikast 18`, `ayartma 10`, `isyan 12`, `iftira 8`, `kacirma 12` (`:13-19`). Aynı anda en çok `enCokTertip: 2`.
- Mevsimlik ilerleme (`tertipHizi`, `:33-42`): `8 + entrika×2 + subaşı becerisi×1,5 + suç ortağı×5` (suç ortağı: hedefin safında olup tertipçiye daha bağlı, dış güç olmayan en çok 3 aktör). Güç 100'de "hazır".
- Mevsimlik keşif (`:45-51`): `clamp(0,04 + hedef entrika×0,008 + hedef subaşı×0,012 + hedef tedbir×0,02 − (kim entrika×0,005 + kim subaşı×0,004), 0,02, 0,4)`, suikastta ×1,3. Keşifte: hedefte kin +15, tedbir +1, suikastsa tertipçiye hanedan −4.
- Uygulama (1 EP) başarı olasılığı (`:54-66`): suikast `clamp(0,14 + clamp((50 − (hanedan+halk)/2)/80, 0, 0,3) + ortak×0,09 − tedbir×0,05, 0,05, 0,65)`; ayartma `clamp(0,6 + ortak×0,05, 0,3, 0,9)`; isyan `clamp(0,55 + (50−halk)/100, 0,25, 0,9)`; iftira `clamp(0,6 + ortak×0,05 − tedbir×0,03, 0,3, 0,85)`; kaçırma `clamp(0,4 + ortak×0,1, 0,2, 0,8)`.
- Etkiler (`:173-207`): suikast → `kardesKani(…, "suikast")` (ganimet ve miras **yok**); ayartma → hatır +22, ihsan +10, eski efendide ihsan −12; isyan → ilde huzursuzluk +6; iftira → seçilen çubuk −8; kaçırma → tutsak bir saraya kaçar. Başarısızsa %50 açığa çıkar (kin +25/+12, hanedan −6 ya da ulema −2).
- **Tedbir** (8 akçe, 0-5; eylemle en çok 4): bana kurulan her tertibi %35 ile bulur (`eylemler.js:514-530`). **Tedbir zamanla azalmıyor** (hiçbir yerde düşürülmüyor).

### 6.14 Ahit (kardeşler arası) — `motor/ahit.js`

- Türler: `saldirmazlik`, `ittifak`. Süre `AHIT_SURESI = 8` mevsim. Kurulunca aradaki kuşatma kalkar, karşılıklı kin −10.
- İki tür arasında **kural farkı çok az**: yalnız YZ hedef değerinde `ittifak` −40 (`rakip.js:64`) ve kabul koşulu. Ortak savaş, yardım çağrısı, geçiş hakkı yok.
- Kabul (`ahitDegerlendir`, `:19-40`): ret → emanet, aralarında kuşatma, kin ≥ 30, teklif eden daha önce ahit bozmuş, yaşayan ≤ 2, "gururlu" ve teklif eden zayıf (ortak tehdit yoksa). Kabul → ortak tehdit (üçüncü kardeşin güç payı ikisinden de > +0,03), çekinme (hedef 0,1'den fazla zayıf), öncelik. `ittifak` yalnız ortak tehdit ve kin < 15.
- Aynı kardeşe yeniden teklif 4 mevsim sonra (`eylemler.js:208`); ret → teklif edene kin +5 (oyuncu reddederse; `AHIT_RET_KINI`).
- YZ ahitliye saldırmaz (eşik 99; tur ≥ 36'da eşik ≥ 2) (`rakip.js:101`).

### 6.15 Söz — `motor/soz.js` (yalnız oyuncu)

- 4 tür: `akce` (basamaklar 5,10,15,20,30,40,60; vade 3), `makam` (vade 3), `sefer` (vade 4), `aman` (vade 6). Aynı anda en çok 3 açık söz; aynı kişiye 4 mevsimde bir; 1 EP.
- Verilince aktörde ihsan `+round(hamDeger × sozGuveni)`; `hamDeger`: akçe `min(14, 4 + değer×0,3)`, makam 10 (hırslı 13), sefer 10 (hedefe sadakati < 40) / 6, aman 8. `sozGuveni = clamp((1+tutulan)/(1+tutulan+2×bozulan), 0,2, 1)`.
- Tutma: akçe → `sozTut` ile ödeme; makam → atama; sefer → sözden **sonra** o kardeşe sefer/kuşatma/hücum günlük kaydı; aman → vade boyunca saldırmama (vade dolunca tutulmuş sayılır). Tutulunca hatır +8.
- Bozma: ihsan `−(puan+6)`, hatır −25, sadakat anında −15, varsa ittifak silinir, bütün öbür aktörlerde ihsan −2, hanedan −2. `bozulan ≥ 3` ve `> tutulan` ise artık söz verilemez.
- Denetim **günlükteki sıra** (`soz.sira = gunluk.length`) üzerinden yapılır (`:192-213`) — günlük kural verisi olarak kullanılıyor.

### 6.16 Kardeş mekaniği — `motor/kardes.js`

- **Esir düşme** (`esirDus`, `:269-290`): galibe esirin askerinin %30'u; esirin illeri karadan bitişik olanlar galibe, kalanı sahipsiz (`topraklariDagit`); taraftarlar dağılır (galibe ihsan +5); galip oyuncuysa `bekleyen` kararı, değilse `yzEsirKarari`.
- **Öldür** (`kardesKani`, `:124-155`): `kan += 1`; idamda ganimet asker %35, akçe %50; hanedan −14, halk −9, ulema −7; **fetva**: katilin ulema'sı ≥ `65 − max(0, kazasker ilmi − 5)×2` ise halk/ulema cezası ×0,5; her yaşayan kardeşte kin +10; her aktör sadakat dökümünde kanı sonsuza dek sayar.
- **Hapset**: hanedan +4, ulema +3, halk +3; tutsak mevsimde bir `kacis` dener: `0,15 + (tutanın halkı < 40 ? 0,1 : 0) + entrika×0,01`; kaçınca kin 50 (tabandan).
- **Salıver**: hanedan +6, halk +5, ulema +2; salınan en bağlı saraya sığınır, kin 40.
- **Sürgün** (`surguneGit`, `:216-236`): en sadık saray (kovalayanın safındaki hariç); sadakat < 35 ve zorla değilse kaçamaz → esir; asker `max(2, ×0,3)`.
- **İade** (divan eylemi; bedel `25 + round(0,3×gelir)`): `clamp(0,15 + (ev sahibinin bana − ona sadakati)/100 + gucPayi×0,3, 0,05, 0,8)`.
- Ev sahibi kendiliğinden (`tur.js:478-512`): misafire sadakat < 30 ve bir hükümdara ≥ 60 ise %50 teslim; < 22 ise daha sadık saraya kovar (asker ×0,8).
- **Kin**: şehzadeden şehzadeye −50…100 (`durum.js:269-273`); YZ hedef seçimini, sefer eşiğini, tertibi, sığınılacak sarayı belirler (`KIN_ESIGI 30`, `KAN_DAVASI 80`).
- **Emanet** (rehine): Musa oyuna `emanet: true` ile başlar; `timur_ayrilir`/`timur_olumu` ile biter.

### 6.17 Siyasetler (`oyun_verisi.json` `siyasetler`; işleyiş `tur.js:286-312`, `eylemler.js:113-120`)

En çok `enCokSiyaset: 3`; aç/kapa sonrası aynı siyaset `siyasetBekleme: 4` mevsim kilitli; bedelsiz; yalnız hükümdar açabilir. Rakipler kişiliklerindeki 2 siyasetle başlar.

| id | Çarpan | Mevsimlik | Dışlar |
|---|---|---|---|
| `akin_serbest` | — | gazi +1 (tavan 78); uç beyi ihsan +1,5; Hristiyan hatır −0,8; Hristiyan komşuya sınır varsa akçe +2 | `ahde_vefa` |
| `ahde_vefa` | — | gazi −1 (taban 25); Hristiyan hatır +0,8; tüccar ihsan +1 | `akin_serbest` |
| `kul_ocagi` | muharebe 1,08; bakım 1,12 | uç beyi ihsan −1 | `timar_bollugu` |
| `timar_bollugu` | gelir 0,88 | bey ve uç beyi ihsan +1,5 | `kul_ocagi` |
| `vakif_muafiyeti` | gelir 0,92 | ulema +1 (tavan 78) | — |
| `avariz` | gelir 1,2 | halk −1,5 (taban 10); huzursuzluk +0,5 | `esnaf_berati` |
| `esnaf_berati` | gelir 0,95 | halk +0,5 (tavan 75); tüccar ihsan +1,5; huzursuzluk −0,25 | `avariz` |
| `garibe_arka` | — | halk +1 (tavan 80), ulema −0,5; bey ve vezir ihsan −1; huzursuzluk −0,5 | — |

### 6.18 Makamlar (`oyun_verisi.json` `makamlar`)

| id | Beceri | Uygun tür | En az | Kodda etkisi |
|---|---|---|---|---|
| `vezir` | yönetim | vezir | 0 | Gelir `×(1+0,03×beceri)`; `zevke_duskun` cezasını beceri ≥ 7 kaldırır |
| `kazasker` | ilim | ulema, vezir | 6 | Ulema +0,5/mevsim (ulema < 70); fetva eşiği `−2×(beceri−5)` |
| `beylerbeyi` | savaş | bey, ucbeyi, vezir | 5 | Muharebe `+0,015×beceri` (veri metni "%2" diyor, kod **%1,5**: `SAVAS.beylerbeyi`, `savas.js:13`) |
| `subasi` | entrika | bey, vezir | 0 | Tertip hızı `+1,5×beceri`; keşif `+0,012×beceri`; gizlilik `−0,004×beceri` |

Atama bedelsiz, makam başına mevsimde 1 (`eylemler.js:226, 587-608`): azledilende hatır −12; ilk makamında hatır +6; makam sahibi sadakat +10 (hırslı +16).

### 6.19 Aktörler

31 aktör (§8.3): 5 vezir, 8 bey (3'ü ilili), 3 uç beyi, 3 ulema, 2 tüccar, 11 dış güç (9'u saray). Alanlar: `id, ad, tur, yaka, bolge?, guc, maiyet?, beceri{savas,yonetim,entrika,ilim}, ozellikler[], taban{p}, agirlik{hanedan,ulema,gazi,halk,guc,servet,kan}, ilkTaraf?, ilkMakam?, tarihRef, profil{cikar,korku,hirs}, rakip[]?, dost[]?, hristiyan?, gemi?, ticaret?, evlilik?, soyutlama?`.
Aktör ne yapar: saf tutar (taraf), muharebeye `guc` katar, ilinin gelirini/askerini ölçekler (`beyPayi`), makamda beceri verir, sürgüne ev sahipliği yapar (saray), gemi verir, ticaret geliri verir, ilini götürebilir. **Aktörlerin kendi gündemi/eylemi yok**; ölmezler (yalnız `candarli_ali_olumu` dünya olayı ve kart etkisi `aktorOl`).

### 6.20 Kart / olay motoru (`kartlar.js`, `kosul.js`, `veri.js`)

- 246 kart: 147 `tarihte_olan`, 99 `alternatif`; 29 `zorunlu`; 43 `tekrar`; 104'ü zarlı seçenek içerir; 28'i zincir başlatır; temalar: diplomasi 70, savaş 52, kişi 44, saray 33, ekonomi 20, halk 12, din 10, tarih 5; şehzadeye özel: Süleyman 39, Mehmed 44, Musa 43, İsa 17; ortak 110.
- Kart alanları: `id, baslik, metin, etiket, tema, kaynak[], kaynakNotu, celiski?, kosul?, zorunlu?, tekrar?, agirlik?, secenekler[2-4]`. Seçenek: `{id, metin, etiket, kosul?, etki?, zar?:{olasilik, metin, etki, yoksa, yoksaMetin?, etiket?, yoksaEtiket?}}`.
- **Yalnız oyuncuya** kart çekilir (`kartCek`, `kartlar.js:44-69`), mevsim başında, en çok 2: (1) vakti gelen zincir kartı (`planliKartlar`; koşul tutmuyorsa 3 mevsime dek bekler), (2) koşulu tutan `zorunlu` kartlar, (3) `%80` (bir kart zaten geldiyse `%35`) olasılıkla ağırlıklı çekiliş (`agirlik`, tarihî modda `tarihte_olan` ×2). Tekrarlı kart en erken 10 mevsim sonra. Rehineye `saray`/`ahit` etkili kart gelmez.
- Kart **bekleyen karar** olur; karar verilmeden eylem yapılamaz, mevsim bitirilemez.
- **Koşul sözlüğü** (44 anahtar, `veri.js:16-22`; değerlendirme `kosul.js:15-112`): `tur [alt,üst]` (**1 tabanlı**: `durum.tur + 1`), `sehzade`, `mod`, `durum`, `ilan`, `sahip`, `sahipHerhangi`, `sahipDegil`, `yaka`, `sahipSayisi{yaka?,enAz,enCok}`, `konum`, `hayatta`, `olu`, `rakipEnCok`, `rakipEnAz`, `aktorHayatta`, `aktorOlu`, `aktorBende`, `aktorSayisi{icinden,enAz}`, `aktorKimde{a: p|@oyuncu|@rakip|@kimse|@bendeDegil}`, `saray`, `bayrak{ad:bool}`, `enAz/enCok{akce|asker}`, `mesruiyetEnAz/EnCok`, `siyaset`, `siyasetYok`, `makam{m: aktör|@dolu|@bos}`, `makamDolu`, `ittifakSayisi`, `ittifakVar`, `ittifakYok`, `gemi`, `kusatmada`, `kusatiliyor`, `tutsakVar`, `kan`, `zafer{rakip?,enAz}`, `bezginlik`, `ahit{kardes|@herhangi, var}`, `mevsim[]`, `ilSahibi{il: p|@oyuncu|@oyuncuDegil|@rakip|@sahipsiz|@disguc}`, `rakip{q|@herhangi: {durum,yaka,saray,sahip,sahipHerhangi,konum,ilan,il{enAz,enCok},tutan}}`. VE mantığı; VEYA/DEĞİL birleştirici yok.
- **Etki sözlüğü** (25 anahtar, `veri.js:28-32`; `etkiUygula`, `kosul.js:210-310`): `akce` (±30), `asker` (±15), `mesruiyet{m:n}` (±12), `sadakat{aktör|@bey|@vezir|@ulema|@saray: n}` (aslında **lutuf** ekler, ±20), `hafiza` (±40), `bayrak`, `bolge{il: sahip|@oyuncu|null}`, `kin{q|@tutsak|@tutan|@enGuclu: n}` (±40), `ittifak[]`, `ittifakBoz[]`, `huzursuzluk{il|@konum|@hepsi|@rastgele|@kusatilan|@kusatma|@taht: n}` (±6), `yikim` (±3), `kale` (±2), `bezginlik`, `tedbir`, `aktorOl[]`, `aktorTaraf{a: p|@oyuncu|null}`, `tertip` (kendi tertiplerine güç), `kart{id, tur:1-12}` (**gecikmeli zincir**), `rakip{q|@enGuclu: {akce,asker,mesruiyet}}`, `saray`, `kacis`, `tutsakSal`, `makam{m: aktör|null}`, `ahit{q: tür}`.
- Gecikmeli etki tek biçimde var: `etki.kart` → `planliKartlar.push({id, tur: şimdi + n})`. Süreli değiştirici (modifier) yok; etkiler anlık ve kalıcıdır, dolaylı süre yalnız `lutuf`/`hafiza` erimesi ve meşruiyet akışıyla oluşur.
- Bayraklar: serbest adlı boolean; kart koşulu `bayrak` ile okunur.

### 6.21 Anlatı sistemi (`anlati.js`, `anlati-istem.js`, `src/lib/ai/fetret-anlati.ts`, `src/routes/api.ai.fetret.ts`)

- **Evet, bir LLM çağrısı var; uç `/api/ai/fetret`.** `GET` → `{ok:true, acik:boolean}` (model çağrılmaz). `POST` JSON `{tur, olgular, oyuncuMetni?}` → `{ok:true, cikti, kaynak:"yz"}` ya da `{ok:false, neden:"kapali"|"gecersiz"|"sinir"|"saglayici"}`.
- **Sunucu tarafı**: köken denetimi (aynı host), `content-type` JSON, gövde ≤ `6000+280+400` bayt, hız sınırı dakikada 20 + günlük sınır (`AI_DAILY_LIMIT`), istemin kurulması (`istemKur`: sabit sistem istemi + `{OLGULAR, OYUNCU_METNI?}`), sağlayıcı çağrısı (önce `ANTHROPIC_API_KEY` → `https://api.anthropic.com/v1/messages`; yoksa `XAI_API_KEY` → `https://api.x.ai/v1/chat/completions`; `AI_MODEL`, `AI_DISABLED`), 9 sn zaman aşımı, çıktının şemaya göre süzülmesi. Sunucuda oyun durumu **tutulmaz**; kimlik doğrulama yok.
- **İstemci/motor tarafı**: olgu kartı kurma (`sesIstegi, yilIstegi, kapanisIstegi, sapmaIstegi, sozIstegi`), çıktı denetimi (`anlatiDogrula`: şema + yasak kalıplar + Türkçe + olgularda olmayan yıl/ad/kişi reddi), bütçe (`ANLATI.mevsimSiniri 3`, `oyunSiniri 90`, `deneme 2`), **her tür için hazır şablon** (`anlatiSablonu`). YZ kapalı/bozuk/yavaşsa oyun şablonla sürer.
- 5 istek türü: `ses` (aktörün ağzından söz), `yil` (yıllık vakayiname bölümü), `kapanis`, `sapma` ("tarihte öyle olmamıştı"), `soz` (serbest yazıdan yapılandırılmış söz çıkarma — modelin tek "karar benzeri" işi; çıktı ancak motorun `sozSecenekleri` listesindeki bir kalemle eşleşirse geçerli).
- YZ oyun durumunu değiştiremez; duruma yazılan yalnız `durum.anlati` (sayaç + metinler). Sayaç `durum.tur`'a anahtarlı.

### 6.22 Hedefler (`hedef.js`, veri `hedefler`)

Şehzade başına 8, toplam 32 hedef (§8.6). Alanlar: `id, sehzade, ad, aciklama, etiket, kaynak, onkosul[]?, kosul, odul`. Durum: `tamam | acik | kilitli`. Mevsim sonunda koşul + ön koşul sağlanınca **bir kez** ödül (`etkiUygula`) verilir; **rakipler için de** işler; tutsak için işlemez. Çatışma/karşılıklı dışlama, seçim, süre sınırı yok (koşuldaki `tur` penceresi hariç). Ağaç derinliği en çok 3 (ör. `s1→s4→s5→s8`).

### 6.23 Rakip YZ (`motor/rakip.js`, sürücü `tur.js:591-618`)

Düz puanlama; dil modeli yok. Mevsim başına bir kez, sırayla:
1. **Bedelsiz** (`yzSerbestEylemler`, `:496-534`): her makama `beceri + (sadakat−50)/25` puanı mevcut olandan ≥ 2 fazla olan adayı ata; siyaset: `siyasetPuanlari` (`:541-598`) ≤ 0 olanı kaldır, ≥ 2 olanı koy (mevsimde en çok birer).
2. **Ordu hamlesi** (`yzOrduHamlesi`, `:162-277`), öncelik: huruç (oran ≥ 0,9) → kuşatılan ile yardım (oran ≥ 0,95) → yürüyen kuşatma (hücum `S ≥ G×1,35×1,3`; ev tehlikedeyse ×1,1 ya da bırak) → sefer (her hedef için `seferTahmini.oran ≥ seferEsigi`; puan `22 + (min(oran,2,2) − eşik)×25×(0,5+saldırganlık) + hedefDegeri − (kuşatma gerekirse 3) + meydan primi`; puan > 20 ise yap) → ilkbaharda akın (saldırganlık > 0,6 ya da gazi < 30) → intikal (kuşatılan ilin yanına / tehdit altındaki merkeze / en değerli hedefin sınırına) → akın.
   - `seferEsigi` (`:78-104`): kardeşe `kisilik.esik − tur×0,009 − (tur≥36 ? 0,12 : 0)`; garnizona en çok 1,2; yerel 1,15; kin `−min(0,3, kin/200)` (taban 1,05); son bozgun +0,5 (6 mevsim); iki kişi kalınca −0,15; zayıf sürgün +5; zorluk `rakipEsik` (+0,1 / 0 / −0,1); ahit 99; Kırşehir sonrası Mehmed–Musa +1.
   - `hedefDegeri` (`:49-76`): `gelir×1,5 + payitaht 6 + donanma 3`; kardeşse `4 + kin/2 (+8 kin≥30) + (gucPayi−0,3)×40`, ittifak −40, ordu avı (`tur>24`: `1,5×(tur−24)`, iki kişi +10); dış güç ili −8 (ahitliyse −60); yurt +8; **tarihî eğilim** (`tarihiEgilim`, `:20-34`): Süleyman tur<5 Anadolu −60, tur≤12 +16; Mehmed Rumeli tur<34 −60, Bursa tur 2-6 +14; Musa Rumeli tur≥24 +18.
3. **Divan** (`yzDivanEylemi`, `:480-493`): en çok 3 kez, her seferinde bütün geçerli divan eylemlerini `divanPuani + U(0,4)` ile puanla, > 4 olan en yükseği yap. Puanlar hâle bağlı eşik kurallarıdır (`:331-477`): akçe < 12 → salma 20; ordu hedefin altındaysa asker 14-30; halk < 32 → divan 21; Timur Anadolu'dayken tâbi ilan 14, sonra bağımsız ilan 16; hazır tertip 40; `gecOyun` (tur ≥ 30) ya da ≤ 2 yaşayan → infaz 30; kin ≥ 80 → suikast; vb.
4. **Esir kararı** (`yzEsirKarari`, `kardes.js:242-256`): öldürme olasılığı `zalim×0,6 + tur/60 + (kin>20 ? 0,15 : 0) + (tur≥36 ? 0,3 : 0) + (≤2 yaşayan ? 0,2 : 0) − (kendinden güçlü üçüncü varsa ve tur<36: 0,4)`; değilse %70 hapset, %30 salıver.
- YZ **hedef güdümlü değil**: hedef ağacına bakmaz (ödülü tesadüfen alır). Plan/bellek yok (yalnız `sonBozgun`, `sonSefer`, `sonTertip`, `kin`). Gizli bilgiye bakmadığı belirtilmiş (`:299, 434`).
- Rakipler: kart çekmez, söz vermez, duruş değiştirmez, ama aynı `gecerliEylemler` listesinden oynar ve aynı ekonomi/sadakat kurallarına tabidir (zorluk gelir çarpanı ve eşik dışında hile yok).
- Tarihî modda rakip Musa betikli: Eflak'a geçene (ya da tur 30'a) dek ordu hamlesi yapmaz (`:168`), saray değiştirmez (`:466-471`, `durum.js:319-325`).

### 6.24 Kazanma / kaybetme, zorluk, modlar

- `sonucKontrol` (`kardes.js:298-316`):
  - **Ölüm**: oyuncunun şehzadesi öldüyse (`durum:"olum"`).
  - **Zafer**: yaşayan tek şehzade oyuncuysa **ve** Mustafa iddiacısı il tutmuyorsa. (Hapsedilmiş/sürgün kardeş "yaşayan" sayılır, K-05.)
  - **Fetret**: tur ≥ 44; `alt`: `zindan` (öbürleri oyuncunun zindanında), `iddiaci` (yalnız Mustafa ayakta), `paylasim`.
  - Puan/skor, hanedan puanı, kısmi zafer yok.
- **Zorluk** (`oyun_verisi.json` `zorluklar`): `celebi` (oyuncu gelir ×1,15; rakip ×0,9; rakip eşik +0,1), `sehzade` (1; 1; 0), `padisah` (×0,9; ×1,12; −0,1). Ayrıca her şehzadenin veride `zorluk` etiketi var (kolay/orta/zor/çok zor) — yalnız bilgi metni.
- **Modlar**: `tarihi` / `alternatif`. Fark: dünya olaylarının kayması/iptali (§5.3); kart çekilişinde `tarihte_olan` ×2; YZ `tarihiEgilim` ve Musa betiği; Mustafa iddiacısı yalnız alternatifte (`tur 12-38`, mevsimlik %5; `tur.js:412-440`); Orhan'ın olasılığı (tarihî: tarihî turdan 1 önce itibaren %50; alternatif: %12); kart koşulu `mod`.
- **"Tarihî akış"**: `veri.akis` (7 an: 1402-09, 1403-05, 1403-09, 1404-03, 1409-10, 1411-02, 1413-07; her biri `hayatta[]` ve `sahip{il: şehzade}`) yalnız **karşılaştırma** içindir (`tarihtenSapma`, `tarihiSonuc`). Tarihi yeniden oynatan/seyrettiren bir "history mode" **yok**.

---

## 7. Sistem denetim listesi

| Sistem | Durum | Not |
|---|---|---|
| Gün tabanlı zaman | **YOK** | Tek zaman birimi mevsim (`durum.tur`); tarih verisindeki `gun` okunmuyor. |
| Duraklat / hız | **YOK** | Gerçek zaman yok; her şey oyuncu girdisiyle. |
| Hazine dökümü | **VAR** | `gelirDokumu` / `giderDokumu` kalem kalem (`ekonomi.js:72-132`); arayüz aynen gösterir. Geçmiş defteri yok. |
| İkmal / erzak | **YOK** | Yalnız dolaylı: karşı yaka 0,9, kış 0,9, kuşatma yıpranması. |
| Prestij | **YOK** | En yakını 4 meşruiyet çubuğu ve `gucPayi`. |
| 4 çubuğun ötesinde hizipler | **KISMEN** | Hizip nesnesi yok; 31 adlandırılmış aktör 6 türde (vezir/bey/uç beyi/ulema/tüccar/dış güç) tek tek sadakat taşır. |
| İl alanları | **KISMEN** | Statik: `gelir, insan, kale, arazi (ova/dag/kiyi), yaka, payitaht?, donanma?`. Dinamik: `sahip, kale, huzursuzluk, yikim, asi, sonEl, eser{vakif,han}`. **Nüfus/ticaret ayrı alan değil** (`insan` = insan gücü; ticaret il alanı değil). **Şehzade başına il sadakati yok** (yalnız tek `huzursuzluk`; ilin beyinin sadakati dolaylı). |
| Birlik türleri | **YOK** | Tek sayı `asker` (bölük) + `ucretli` alt sayısı. Akıncı/kapıkulu yalnız siyaset ve aktör `guc`'ü olarak soyut. |
| Komutanlar | **KISMEN** | Şehzadenin `beceri.savas`'ı + `beylerbeyi` makamının savaş becerisi çarpan olarak. Orduya atanan komutan yok. |
| Muharebe penceresi verisi | **VAR** | `seferTahmini` ve sonuç nesnesi kalem dökümlü (§6.10). Tek adımlı çözüm; safha yok. |
| Kuşatma | **VAR** | İlerleme, yıpranma, hücum, yardım, huruç, içeride kapanma (§6.12). |
| Diplomasi: ittifak | **VAR** | Dış güçle `elci/ittifak` (sadakat ≥ 55, bedelsiz, süresiz); kardeşle `ahit/ittifak` (8 mevsim). |
| Diplomasi: evlilik | **KISMEN** | `elci/evlilik` (7 güçte `evlilik: true`; sadakat ≥ 40; bedel `12 + 0,3×gelir`): yalnız boolean bağ (+6 sadakat, hanedan +2). Eş, çocuk, veraset yok. |
| Diplomasi: ateşkes/saldırmazlık | **VAR** | Kardeşle `ahit/saldirmazlik` (8 mevsim). Dış güçlerle savaş hâli kavramı yok. |
| Diplomasi: vasallık | **KISMEN** | Yalnız Timur'a tâbi ilan (`tabi`). Beylikleri vasal yapma yok. |
| Diplomasi: rehine | **KISMEN** | `emanet` (Musa'nın açılış durumu) ve tutsak kardeş. Rehine verme/alma eylemi yok. |
| Diplomasi: haraç | **YOK** | Yalnız kart metinlerinde; kalıcı haraç akışı yok. |
| Diplomasi: geçiş hakkı | **KISMEN** | Boğaz için "gemi dostu" (§6.9); sürgünün ev sahibi sınırından sefer çıkması. Kara geçiş hakkı yok. |
| Görüş (opinion) sistemi | **VAR** | Aktör→şehzade `sadakat` kalem dökümlü; `lutuf`/`hafiza` erimeli. Şehzade→şehzade yalnız `kin`. Aktör→aktör statik `rakip/dost`. |
| Timur vasallığı | **KISMEN** | `ilan {tabi:true}`: hanedan +5 (yerine +10), gazi −4; Timur çapulu tâbinin illerine dokunmaz; bağımsız ilan Timur Anadolu'dayken %50 baskın (asker ×0,7, halk −6). `timur_olumu` rakiplerin `tabi`'sini kaldırır (+2 hanedan) — **oyuncununkini kaldırmaz** (`tur.js:198`, muhtemelen karta bırakılmış; açık değil). Haraç/yükümlülük yok. |
| Antlaşma sistemi | **KISMEN** | `ahitler[]` (süreli, 2 tür), `ittifak`/`evlilik` bayrakları, `gelibolu_antlasmasi` olayı. Maddeli antlaşma yok. |
| Entrika | **VAR** | 5 tertip türü, çok mevsimli ilerleme, keşif, tedbir (§6.13). |
| Divan kararları listesi | **VAR** | Aşağıdaki tablo. |
| Olay türleri: tarihî | **VAR** | 147 `tarihte_olan` kart + 8 dünya olayı. |
| Olay türleri: rastgele | **VAR** | Ağırlıklı çekiliş; 43 tekrar edebilen kart. |
| Olay türleri: zincir | **VAR** | 28 kart `etki.kart` ile sonraki halkayı planlar. |
| Olay türleri: alternatif tarih | **VAR** | 99 `alternatif` kart; zar kollarında ayrı etiket; `mod` koşulu. |
| Olay türleri: kişisel | **KISMEN** | Tema `kisi` (44 kart) ve şehzadeye özel kartlar; karakter özelliği/sağlık temelli olay yok. |
| Süreli değiştiriciler | **YOK** | Genel modifier nesnesi yok. Yalnız özel süreler: ahit 8, ücretli 4, biat 2, taze garnizon 2, siyaset bekleme 4. |
| Gecikmeli etkiler | **KISMEN** | Yalnız `planliKartlar` (1-12 mevsim sonra kart), söz vadeleri, dünya takvimi. Genel zamanlayıcı yok. |
| Otomatik ipucu (tooltip) | **KISMEN** | Motor kalem dökümleri üretir (gelir, gider, sadakat, muharebe, tertip hızı, esir öngörüsü) ve arayüz bunları gösterir; **kart etkilerinden** otomatik metin üreten bir işlev motorda yok (arayüz denetçisi doğrulamalı). |
| Ön koşullu/çatışmalı hedef ağacı | **KISMEN** | Ön koşul var (`onkosul`); çatışma/dışlama yok. |
| Karakter özellikleri ve yetenekler | **VAR** | 18 özellik (10 aktör, 8 şehzade); 4 beceri 0-10. Statik: kazanılmaz/kaybedilmez. |
| Sağlık / ölüm | **KISMEN** | Şehzade yalnız idam/suikastle ölür; yaş, hastalık, savaşta ölüm yok. Aktör yalnız olay/kartla ölür. |
| Evlilik / doğum / veraset | **YOK** | Evlilik yalnız dış güç bayrağı. Çocuk, vâris, oyuncu ölünce devam yok (oyun biter). Orhan ve Mustafa asi il olarak modellenmiş. |
| Hedef güdümlü YZ | **KISMEN** | Kişilik + tehdit + kin + tarihî eğilimle anlık puanlama; plan yok. |
| Tohumlu RNG | **VAR** | mulberry32, sayaç durumda (§3.3). |
| Sürümlü kayıt | **KISMEN** | Sürüm + sağlama + doğrulama var; göç zinciri yok (§4.3). |
| YZ-YZ simülasyon araçları | **KISMEN** | `fetret-denge.mjs` (toplu, tohumlu, JSON çıktı) ve `fetret-cli.mjs --bot`. Hep bir "oyuncu koltuğu" vardır (kart çeken, `BOT_IHTIYAT` uygulanan); dört tarafı da simetrik YZ olan gözlemci kipi yok. Olay başına iz/CSV yok (günlük durumdadır). |

### 7.1 Oyuncunun bütün eylemleri (bedel ve etki)

Kaynak: `eylemler.js:14-16` (`MALIYET`, `GELIR_PAYI`), `:123-240` (uygunluk), `:308-625` (etki). "Gelirle ölçekli" = `taban + round(pay × mevsimlik gelir)`.

| Eylem (`tip`) | Sınıf | Akçe | Koşul | Etki |
|---|---|---|---|---|
| `intikal {hedef}` | ordu | 0 | hükümdar; ≤ 2 konak kendi ili | Ordu taşınır; kuşatması kalkar. |
| `sefer {hedef}` | ordu | 0 | asker ≥ 6 | §6.10. |
| `hucum` | ordu | 0 | yürüttüğü kuşatma, asker ≥ 6 | §6.12. |
| `akin {hedef}` | ordu | 0 | ordu kendi ilinde, Hristiyan güce sınır | Ganimet `round(6 + U(0,8) + gazi/20 + (gazi_sehzade 3) + (akin_serbest 2))`; gazi +5, halk +1; hedefte hatır −15, ihsan −10; öbür Hristiyanlar ihsan −4; uç beyleri +4; ahitliyse ahit bozulur (hanedan −3, hatır −15 daha); %20 ile 3 bölük kayıp. |
| `vergi {agir}` | divan | — | il var; son salmadan ≥ 4 mevsim | `+round(hamGelir × 1,2)` (ağır ×2,0); halk −5 (ağır −10, ulema −2, her ilde huzursuzluk +1). |
| `asker` | divan | `kota × 1,5` | kota ≥ 2 | +kota bölük; halk −1. |
| `ucretli` | divan | §6.7 | mevsimde 1; ≤ 16 | +4 ücretli bölük (4 mevsim); gazi −1. |
| `taraftar` | divan | 6 | sürgün/rehine; asker+4 ≤ tavan | +4 bölük. |
| `lutuf {aktor}` | divan | `6 + 0,2×gelir` | dış güç değil; aktör başına mevsimde 1 | İhsan +14; ulema değilse halk −1. |
| `elci {guc, hediye}` | divan | `8 + 0,2×gelir` | dış güç | İhsan +12 (sulhsever→Hristiyan +15); Hristiyansa gazi −1. |
| `elci {guc, ittifak}` | divan | 0 | sadakat ≥ 55 | `ittifak[p][g] = true`; hatır +6; Hristiyansa gazi −4. |
| `elci {guc, evlilik}` | divan | `12 + 0,3×gelir` | `evlilik` özellikli güç; sadakat ≥ 40 | `evlilik = true`; hatır +10; hanedan +2; Hristiyansa ulema −2. |
| `ahit {kardes, tur}` | divan | 0 | §6.14 | YZ hemen yanıtlar; kabulse ahit. |
| `imar {bolge, vakif}` | divan | 14 | vakıf < 2 | ulema +5, halk +2, gazi −2; huzursuzluk −1; ilde kalıcı huzursuzluk −0,15/mevsim. |
| `imar {bolge, han}` | divan | 12 | han < 2 | İl geliri +1; halk +1; o yakanın tüccarında ihsan +6. |
| `imar {bolge, kale}` | divan | 10 | kale < 4 | Kale +1. |
| `divan` | divan | 0 | mevsimde 1 | halk +4 (adil +5), ulema +2; en güçlü beyde ihsan −5; ordunun ilinde huzursuzluk −2, en huzursuz ilde −1. |
| `ilan {tabi}` | divan | 0 | payitaht (`edirne`/`bursa`) elinde; bir kez | hanedan +10 (tâbi +5, gazi −4); kardeşlerde kin +10; bağımsızsa Timur baskını riski. |
| `tertip {tur, hedef, …}` | divan | 8-18 | §6.13 | Tertip başlar. |
| `tertipUygula {id}` | divan | 0 | güç 100 | §6.13. |
| `tedbir` | divan | 8 | tedbir < 4 | Tedbir +1; bana kurulan tertipleri %35 ile bulur. |
| `iade {hedef}` | divan | `25 + 0,3×gelir` | hükümdar; hedef sürgün; mevsimde 1 | §6.16. |
| `infaz {hedef}` | divan | 0 | tutsağım | `kardesKani(idam)`. |
| `saliver {hedef}` | divan | 0 | tutsağım | §6.16. |
| `siginma {saray}` | divan | 0 | sürgün; hedef `gecis` listesinde ve sadakat ≥ 45; 4 mevsim bekleme | Saray değişir; eski ev sahibinde hatır −4. (Musa için Kırşehir sonrası Eflak yolu: sadakat ≥ 35, beklemesiz.) |
| `kacis` | divan | 0 | tutsak; mevsimde 1 | §6.16. |
| `sozVer(aktor, soz)` | divan (liste dışı) | 0 | §6.15 | İhsan + puan. |
| `ata {makam, aktor|null}` | serbest | 0 | makam başına mevsimde 1 | §6.18. |
| `siyaset {id, ac}` | serbest | 0 | §6.17 | Aç/kaldır. |
| `tertipBirak {id}` | serbest | 0 | — | Tertip silinir (para iade yok). |
| `durus {deger}` | serbest | 0 | hükümdar | §6.11. |
| `sozTut(id)` | serbest (liste dışı) | sözün tutarı | açık akçe sözü | Söz tutulur. |
| `bekle` | serbest | 0 | — | Hiçbir şey (mevsimi **bitirmez**; mevsim `turuBitir` ile biter). |
| Bekleyen kararlar | — | — | — | Kart seçeneği; esir: `oldur/hapset/saliver`; ahit: `kabul/ret`. |

---

## 8. Sabit kimlikler (yeniden tasarımda korunmalı ya da eşlenmeli)

### 8.1 İller (18) — `oyun_verisi.json` `bolgeler`

| id | Ad | Kısa | Yaka | Gelir | İnsan | Kale | Arazi | Ek |
|---|---|---|---|---|---|---|---|---|
| `edirne` | Edirne ve Trakya | Edirne | rumeli | 9 | 7 | 3 | ova | payitaht |
| `gelibolu` | Gelibolu | Gelibolu | rumeli | 5 | 3 | 3 | kiyi | donanma |
| `filibe` | Filibe | Filibe | rumeli | 6 | 6 | 2 | ova | |
| `sofya` | Sofya | Sofya | rumeli | 4 | 5 | 1 | dag | |
| `nigbolu` | Niğbolu ve Tuna boyu | Niğbolu | rumeli | 4 | 6 | 2 | ova | bey: `mihaloglu_mehmed` |
| `silistre` | Silistre ve Dobruca | Silistre | rumeli | 3 | 5 | 1 | ova | |
| `uskup` | Üsküp uçları | Üsküp | rumeli | 5 | 6 | 2 | dag | bey: `pasa_yigit` |
| `serez` | Serez ve Makedonya | Serez | rumeli | 6 | 5 | 1 | ova | bey: `evrenos` |
| `selanik` | Selanik | Selanik | rumeli | 7 | 3 | 3 | kiyi | |
| `tirhala` | Tırhala (Tesalya) | Tırhala | rumeli | 5 | 4 | 1 | ova | bey: `sinan_bey` |
| `bursa` | Bursa | Bursa | anadolu | 10 | 6 | 3 | ova | payitaht |
| `kocaeli` | Kocaeli (İzmit) | Kocaeli | anadolu | 4 | 4 | 2 | kiyi | |
| `karesi` | Karesi (Balıkesir) | Karesi | anadolu | 5 | 5 | 1 | kiyi | bey: `sari_timurtas` |
| `eskisehir` | Sultanönü (Eskişehir) | Sultanönü | anadolu | 3 | 4 | 1 | ova | |
| `bolu` | Bolu | Bolu | anadolu | 3 | 4 | 1 | dag | |
| `ankara` | Ankara | Ankara | anadolu | 5 | 5 | 3 | ova | |
| `amasya` | Amasya | Amasya | anadolu | 6 | 7 | 3 | dag | |
| `sivas` | Tokat ve Sivas | Sivas | anadolu | 5 | 7 | 2 | dag | bey: `mezid_bey` |

Tüccar aktörlerin `bolge` alanı da var (`bursa_tuccarlari`→`bursa`, `rumeli_tuccarlari`→`edirne`) ama `beyBolgesi`'ne **son yazan kazanır** mantığıyla girer (`veri.js:65-66`): aktör sırasında tüccarlar beylerden sonra geldiği için **`beyBolgesi.bursa = "bursa_tuccarlari"` ve `beyBolgesi.edirne = "rumeli_tuccarlari"`** olur. Sonuç: `beyPayi` (`durum.js:191-199`) Bursa ve Edirne'nin gelirini/insan gücünü tüccar loncasının safına ve sadakatine göre ölçekler (0,35 ya da 0,5-1,0), garnizona da "bey" katkısı hesaplanır (`guc: 0` olduğu için 0). `veriDenetle` bunu bilerek serbest bırakıyor (`veri.js:239-240`: tüccar için "zaten beyi var" hatası yok) ama `beyBolgesi` kurulurken tür ayrımı yok. **Bunun kasıtlı olup olmadığı koddan anlaşılmıyor**; yeniden tasarımda netleştirilmeli (iki payitahtın geliri buna bağlı).

Komşuluk (23 kara kenarı): `edirne–gelibolu, edirne–filibe, edirne–silistre, edirne–serez, filibe–sofya, filibe–nigbolu, sofya–nigbolu, sofya–uskup, nigbolu–silistre, uskup–serez, uskup–selanik, serez–selanik, selanik–tirhala, bursa–kocaeli, bursa–karesi, bursa–eskisehir, kocaeli–bolu, kocaeli–eskisehir, bolu–ankara, eskisehir–ankara, ankara–amasya, ankara–sivas, amasya–sivas`.
Boğazlar: `gelibolu–karesi` (Çanakkale Boğazı, `donanmaYeter: true`), `edirne–kocaeli` (İstanbul Boğazı, `donanmaYeter: false`).
Kodda adıyla geçen iller: `selanik`, `silistre`, `edirne` (`tur.js:143, 174, 387`), Timur çapulu listesi `bursa, kocaeli, karesi, eskisehir, ankara, bolu` (`tur.js:266`), Orhan listesi `selanik, tirhala, serez, gelibolu` (`tur.js:393`), `ankara, eskisehir, bolu, bursa` (`rakip.js:27-28`).

### 8.2 Şehzadeler (4) — sıra `suleyman, mehmed, musa, isa`

| id | Ad | Renk | Beceri (sav/yön/ent/ilim) | Özellikler | Yurt (ilk = taht şehri) | evYaka | Başlangıç (akçe/asker/konum/iller) | Meşruiyet (han/ule/gaz/hlk) | Kişilik (saldırganlık/diplomasi/imar/zalim/eşik; siyasetler) |
|---|---|---|---|---|---|---|---|---|---|
| `suleyman` | Emir Süleyman | `#b3261e` | 5/6/5/6 | comert, sulhsever, zevke_duskun | edirne, gelibolu | rumeli | 50 / 48 / edirne / 10 Rumeli ilinin hepsi | 64/55/34/50 | 0,35/0,9/0,6/0,5/1,25; ahde_vefa, esnaf_berati |
| `mehmed` | Çelebi Mehmed | `#1f4e9c` | 7/7/6/5 | sabirli, adil | amasya, sivas | anadolu | 26 / 32 / amasya / amasya, sivas | 46/50/54/56 | 0,55/0,7/0,7/0,75/1,15; timar_bollugu, vakif_muafiyeti |
| `musa` | Musa Çelebi | `#2e7d32` | 8/3/5/4 | sert, gazi_sehzade | — | null | 14 / 9 / saray `germiyan`, **emanet** / il yok | 36/36/60/42 | 0,9/0,4/0,2/0,9/1,0; akin_serbest, garibe_arka |
| `isa` | İsa Çelebi | `#c79a12` | 4/5/4/5 | gururlu | bursa, karesi | anadolu | 30 / 28 / bursa / bursa, karesi | 50/46/44/46 | 0,5/0,8/0,4/0,5/1,2; esnaf_berati, timar_bollugu |

Açılışta sahipsiz iller: `kocaeli, eskisehir, bolu, ankara`.
Şehzade kimlikleri kodda sabit yazılı: `SEHZADELER` (`veri.js:5`), `TARIHI_FAIL/TARIHI_OLAY` (`kardes.js:8-9`), `durum.sehzadeler.musa/mehmed/suleyman` (`tur.js:70, 136, 223, 238, 385`; `durum.js:299, 320`; `rakip.js:24-31, 102, 168, 466`; `eylemler.js:183, 499, 563`).
Kişi ama oynanmayan: `mustafa`, `orhan` (iddiacı kimliği olarak `asi.iddiaci`), `kasim`, `bayezid1`, `timur`.

### 8.3 Aktörler (31)

| id | Ad | Tür | Yaka | İl | Güç | İlk taraf / makam | Özellikler | Diğer |
|---|---|---|---|---|---|---|---|---|
| `candarli_ali` | Çandarlı Ali Paşa | vezir | rumeli | — | 0 | suleyman / vezir | sadik, temkinli | maiyet |
| `candarli_ibrahim` | Çandarlı İbrahim Paşa | vezir | anadolu | — | 0 | — | temkinli, dindar | maiyet |
| `bayezid_pasa` | Amasyalı Bayezid Paşa | vezir | anadolu | — | 6 | mehmed / vezir | sadik | maiyet |
| `imamzade_halil` | İmamzade Halil Paşa | vezir | anadolu | — | 0 | mehmed / — | temkinli | maiyet |
| `kor_sah_melik` | Kör Şah Melik | vezir | rumeli | — | 0 | musa / vezir | hirsli | maiyet |
| `eyne_bey` | Eyne Bey | bey | rumeli | — | 4 | suleyman / subasi | temkinli | maiyet |
| `hasan_aga` | Yeniçeri Ağası Hasan Ağa | bey | rumeli | — | 5 | suleyman / — | tamahkar | maiyet |
| `koyun_musasi` | Koyun Musası | bey | rumeli | — | 2 | musa / subasi | sadik, kindar | maiyet |
| `evrenos` | Evrenos Bey | ucbeyi | rumeli | serez | 9 | suleyman / beylerbeyi | gazi, temkinli | |
| `mihaloglu_mehmed` | Mihaloğlu Mehmed Bey | ucbeyi | rumeli | nigbolu | 8 | suleyman / — | gazi, hirsli | |
| `pasa_yigit` | Paşa Yiğit Bey | ucbeyi | rumeli | uskup | 8 | suleyman / — | gazi, temkinli | |
| `sinan_bey` | Tırhala Beyi Sinan Bey | bey | rumeli | tirhala | 5 | suleyman / — | temkinli | |
| `sari_timurtas` | Sarı Timurtaş Paşa | bey | anadolu | karesi | 6 | isa / beylerbeyi | sadik | |
| `umur_bey` | Timurtaş Paşaoğlu Umur Bey | bey | anadolu | — | 5 | — | hirsli | maiyet |
| `mezid_bey` | Mezid Bey | bey | anadolu | sivas | 6 | — | magrur | |
| `seyh_bedreddin` | Şeyh Bedreddin | ulema | rumeli | — | 0 | — | halkci | ilim 10 |
| `fazlullah` | Gebze Kadısı Fazlullah | ulema | anadolu | — | 0 | — | dindar, temkinli | |
| `ahmedi` | Şair Ahmedî | ulema | anadolu | — | 0 | — | tamahkar | |
| `bursa_tuccarlari` | Bursa tüccarları | tuccar | anadolu | bursa | 0 | — | tamahkar | soyutlama |
| `rumeli_tuccarlari` | Edirne ve Gelibolu tüccarları | tuccar | rumeli | edirne | 0 | suleyman / — | tamahkar | soyutlama |
| `bizans` | Bizans (İmparator Manuel) | disguc | rumeli | — | 10 | — | — | hristiyan, gemi, evlilik, **saray** |
| `sirbistan` | Sırbistan (Despot Stefan) | disguc | rumeli | — | 9 | — | — | hristiyan, evlilik, saray |
| `eflak` | Eflak (Voyvoda Mircea) | disguc | rumeli | — | 8 | — | — | hristiyan, evlilik, saray |
| `venedik` | Venedik | disguc | rumeli | — | 0 | — | — | hristiyan, gemi, ticaret (sarayı yok; akın sınırı `tirhala, selanik`) |
| `ceneviz` | Ceneviz | disguc | anadolu | — | 0 | — | — | hristiyan, gemi, ticaret (sarayı ve sınırı yok) |
| `karaman` | Karamanoğulları (Mehmed Bey) | disguc | anadolu | — | 9 | — | — | evlilik, saray |
| `germiyan` | Germiyanoğulları (II. Yakub) | disguc | anadolu | — | 5 | musa / — | — | evlilik, saray |
| `candar` | Candaroğulları (İsfendiyar Bey) | disguc | anadolu | — | 6 | — | — | evlilik, saray |
| `aydin` | İzmiroğlu Cüneyd Bey | disguc | anadolu | — | 6 | — | donek | saray (komşu ili yok) |
| `saruhan_mentese` | Saruhan ve Menteşe beyleri | disguc | anadolu | — | 5 | — | — | saray |
| `dulkadir` | Dulkadıroğulları (Nasıreddin Mehmed) | disguc | anadolu | — | 6 | — | — | evlilik, saray |

Kodda adıyla geçen aktörler: `candar`, `eflak` (`tur.js:74-76, 82, 176, 241`; `eylemler.js:183`), `bizans`, `venedik`, `ceneviz`, `evrenos`, `mihaloglu_mehmed`, `pasa_yigit` (`tur.js:150`), `candarli_ali` (`tur.js:207`). Dış güç kimliği aynı zamanda saray kimliği ve `bolgeler[].sahip` değeri olabilir.

### 8.4 Saraylar (9) — `saraylar{id: {komsu[], gecis[], denizle[]?}}`

| id | Komşu iller (sefer çıkışı) | Geçiş (saray değiştirme) |
|---|---|---|
| `bizans` | edirne, kocaeli, selanik (denizle: kocaeli, selanik) | sirbistan, eflak, germiyan, candar, karaman, aydin, saruhan_mentese, dulkadir |
| `sirbistan` | uskup, sofya, nigbolu | eflak, bizans |
| `eflak` | nigbolu, silistre | sirbistan, bizans, candar |
| `germiyan` | eskisehir, karesi, bursa | karaman, candar, aydin, saruhan_mentese, dulkadir, bizans |
| `candar` | bolu, ankara, amasya | germiyan, karaman, aydin, dulkadir, eflak, bizans |
| `karaman` | ankara, eskisehir | germiyan, candar, aydin, saruhan_mentese, dulkadir, bizans |
| `aydin` | — | germiyan, karaman, saruhan_mentese, bizans |
| `saruhan_mentese` | karesi | germiyan, aydin, karaman, bizans |
| `dulkadir` | sivas | karaman, candar, germiyan, bizans |

`akinSiniri`: `venedik: [tirhala, selanik]`. `veri.sinir[güç]` = sarayın `komsu`'su ya da akın sınırı.

### 8.5 Makamlar, siyasetler, özellikler, zorluklar, sabitler

- Makamlar (4): `vezir, kazasker, beylerbeyi, subasi` (§6.18).
- Siyasetler (8): `akin_serbest, ahde_vefa, kul_ocagi, timar_bollugu, vakif_muafiyeti, avariz, esnaf_berati, garibe_arka` (§6.17). Kodda adıyla: `akin_serbest, ahde_vefa, garibe_arka, avariz` (`sadakat.js:87-92`; `eylemler.js:332`; `rakip.js:225, 560-590`).
- Özellikler (18): aktör — `sadik, donek, hirsli, tamahkar, gazi, dindar, kindar, temkinli, magrur, halkci`; şehzade — `comert, zevke_duskun, sulhsever, sabirli, adil, sert, gazi_sehzade, gururlu`. Hepsi kodda adıyla sınanıyor.
- Zorluklar (3): `celebi, sehzade, padisah`.
- Modlar: `tarihi, alternatif`. Etiketler: `tarihte_olan, alternatif`.
- Aktör türleri: `vezir, bey, ucbeyi, ulema, tuccar, disguc`. Beceriler: `savas, yonetim, entrika, ilim`. Araziler: `ova, dag, kiyi`. Yakalar: `rumeli, anadolu`. Şehzade durumları: `hukumdar, surgun, tutsak, olu`. Kart temaları: `savas, saray, diplomasi, din, ekonomi, halk, kisi, tarih`.
- `sabitler`: `turSayisi 44, eylemPuani 3, enCokSiyaset 3, siyasetBekleme 4, enCokTertip 2, yurtCarpani 1,15, yurtSonTur 24, karsiYakaCarpani 0,9, kisCarpani 0,9, araziCarpani 1,15, orduTavaniTaban 14, orduTavaniInsan 6, surgunOrduTavani 24, askerBirimi "yüz kişilik bölük"`.
- Kodda duran sabit kümeleri: `EKONOMI`, `UCRETLI` (`ekonomi.js`), `SAVAS`, `AHIT_BOZMA`, `EN_AZ_SEFER_ASKERI` (`savas.js`), `ESIK`, `BIAT_SURESI`, `GAZI_SEHZADE_UC` (`sadakat.js`), `MALIYET`, `GELIR_PAYI`, `SIGINMA_ARASI`, `SALMA_ARASI`, `TARAFTAR_BOLUGU`, `SALMA_CARPANI` (`eylemler.js`), `KAN_BEDELI`, `MERHAMET`, `FETVA_ESIGI`, `ESIR_KOZU` (`kardes.js`), `TERTIP_TURLERI` (`tertip.js`), `AHIT_SURESI` (`ahit.js`), `SOZ` (`soz.js`), `KART_OLASILIGI`, `EK_KART_OLASILIGI`, `MEVSIMLIK_KART_SINIRI`, `TEKRAR_ARASI` (`kartlar.js`), `AKIS`, `AHIT_RET_KINI`, `IPTAL_OLASILIGI` (`tur.js`), `KIN_ESIGI`, `KAN_DAVASI`, `KIN_TERTIP_ARASI`, `BOT_IHTIYAT`, `ORDU_AVI` (`rakip.js`), `ANLATI` (`anlati-istem.js`).

### 8.6 Hedefler (32)

| id | Ad | Ön koşul | Koşul | Ödül |
|---|---|---|---|---|
| `s1` | Edirne'de düzen | — | 3 makam dolu | akçe +10 |
| `s2` | Masada kazan | — | bizans/venedik/ceneviz/sirbistan/eflak'tan ≥ 2 bağ | hanedan +3; rumeli_tuccarlari hatır +8 |
| `s3` | Uçları dizginle | — | tur 9-44; evrenos, pasa_yigit, mihaloglu_mehmed safında | gazi +6 |
| `s4` | Ata tahtı Bursa | s1 | bursa | hanedan +8 |
| `s5` | Anadolu yakası | s4 | Anadolu'da ≥ 4 il | asker +8 |
| `s6` | Gaziye gönül | — | gazi ≥ 55 | halk +4; evrenos, pasa_yigit hatır +6 |
| `s7` | Son rakip | — | rakip ≤ 1 | akçe +20 |
| `s8` | İki yakanın emiri | s5 | ≥ 14 il | hanedan +5, halk +3 |
| `m1` | Rum'u derle | — | amasya, sivas; mezid_bey safında | asker +6, gazi +3 |
| `m2` | Ankara kapısı | — | ankara | akçe +10 |
| `m3` | Dulkadır dünürü | — | dulkadir ile bağ | asker +4; dulkadir hatır +8 |
| `m4` | Bursa'da cülus | m2 | bursa + ilan | hanedan +8, ulema +3 |
| `m5` | Anadolu'yu topla | m4 | Anadolu'da ≥ 7 il | asker +8, halk +5 |
| `m6` | Beylikleri yatıştır | — | 6 beylikten ≥ 2 bağ | akçe +12 |
| `m7` | Boğazı aç | — | gemi var | akçe +10 |
| `m8` | Rumeli'ye ayak bas | m7 | Rumeli'de ≥ 1 il | gazi +5, hanedan +3 |
| `u1` | Emanetten çık | — | ≥ 1 il | asker +5 |
| `u2` | Tuna'nın ötesi | — | eflak ile bağ | eflak hatır +10; asker +4 |
| `u3` | Akıncının gönlü | — | mihaloglu_mehmed safında | asker +6, gazi +5 |
| `u4` | Uç beyleri safında | u3 | evrenos/pasa_yigit/mihaloglu_mehmed/sinan_bey'den ≥ 3 | asker +8 |
| `u5` | Edirne tahtı | u1 | edirne | hanedan +10 |
| `u6` | Şeyhin duası | — | kazasker = seyh_bedreddin | halk +6 |
| `u7` | Kostantiniyye kapısında | u5 | edirne, gelibolu; asker ≥ 60 | gazi +8, akçe +12 |
| `u8` | İki yakanın sahibi | u5 | Rumeli ≥ 6 il ve Anadolu'da il | hanedan +6, halk +4 |
| `i1` | Bursa'yı tut | — | bursa; tur 9-44 | hanedan +6 |
| `i2` | Beylerle omuz omuza | — | 5 beylikten ≥ 2 bağ | asker +6 |
| `i3` | Sikke ve hutbe | — | ilan | hanedan +4, akçe +6 |
| `i4` | Sultanönü ve Kocaeli | — | eskisehir, kocaeli | akçe +10 |
| `i5` | Mehmed'i durdur | — | Mehmed'e karşı ≥ 1 zafer | gazi +6, hanedan +3 |
| `i6` | Batı Anadolu senin | i4 | bursa, karesi, kocaeli, eskisehir, bolu | asker +6, halk +5 |
| `i7` | Yazgıyı çevir | — | tur 21-44 | hanedan +6, ulema +3 |
| `i8` | Anadolu'nun efendisi | i6 | Anadolu'da ≥ 7 il | asker +8, hanedan +5 |

### 8.7 Dünya olayları ve tarih kayıtları

- Motorun işlediği 8 olay: §5.3. Ayrıca adıyla okunan: `orhan_isyani` (`tur.js:390`), `isa_olumu, suleyman_olumu, camurlu` (`kardes.js:9`).
- Tarih verisindeki 29 olay kimliği: `ankara_savasi, suleyman_rumeliye_gecer` (oyun öncesi), `timur_izmir, gelibolu_antlasmasi, bayezid_olumu, timur_ayrilir, ulubat, isa_doner, isa_olumu, mehmed_dulkadir_evliligi, suleyman_bursa, mircea_silistre, timur_olumu, cuneyd_izmir, candarli_ali_olumu, kirsehir_ittifaki, musa_rumeliye_gecer, mehmed_bursayi_geri_alir, kosmidion, vuk_idami, edirne_1410, suleyman_olumu, musa_hukumdar, istanbul_kusatmasi_1411, silivri_antlasmasi, orhan_isyani, incegiz, ibrahim_istanbulda_kalir, camurlu`. `mevsimPayi: 1` yalnız `kirsehir_ittifaki` ve `musa_rumeliye_gecer`'de.
- Kodda adıyla geçen kartlar: `gelibolu_masasi`, `c_dis_eflak_dobruca` (`tarih.js:11-12`, `tur.js:179`).

### 8.8 Diğer kimlik uzayları

- Kart kimlikleri (246): önek aileleri — öneksiz çekirdek (~21), `a_*` (açılış; `a_s_`, `a_m_`, `a_i_`, `a_u_` şehzadeye özel), `b_*`, `c_sule_*`, `c_musa_*`, `c_meh_*`, `c_dis_*`, `d_*` (genel/rastgele; `d_alt_*` 14 kart). Kayıtlar `gorulenKartlar`, `kartTurlari`, `planliKartlar`, `bekleyen[].kart` ve günlükte kart kimliği taşır → **kart kimliği değişirse eski kayıt `durumSorunlari`'nda (bekleyen kart) reddedilebilir.**
- Bayrak adları (kartlarda 55): `a_iBozgun, a_iGizlendi, a_iUlubat, a_kasimRehin, a_mHilat, a_mMezidKusatma, a_mMezidYakalandi, a_mTimurElcisi, a_mustafaFidye, a_uNaasBende, b_ayasulukSeferi, b_cuneydAffedildi, b_cuneydOhride, b_eflakta, b_karamanaGitti, b_kosmidion, b_kosmidionYenildi, b_lazarElde, b_lazarYakalandi, b_musaSalindi, b_musaYemin, b_rumeliyeDonus, b_vukBende, b_vukIhanet, bayezidOldu, c_ahdiTanimadi, c_bedreddinSerbest, c_incegizBozgunu, c_manuelAhdi, c_musaSikke, c_orhanBizansta, c_orhanKacti, c_suleymanKacti, d_adamGitti, d_ayarDustu, d_borcAlindi, d_casusCevrildi, d_casusSurdu, d_destanYaziliyor, d_mustafaSinirda, d_mustafaYolda, d_obaYerlesti, d_tuzakKuruldu, dulkadirDunuru, geliboluImzalandi, isaSuleymanGolgesinde, kirsehir, mehmedHimayesi, mustafaCikti, orhanCikti, silistreEflakta, timurAnadoluda, timurHaberi, timurHayatta, timurKorumasi`. Motorun ayrıca yazdıkları: `musaGecti`, `orhanBitti`, `mustafaBitti`.
- Günlük `tip` değerleri (anlatı, söz denetimi ve arayüz bunlara bağlı): `baslangic, kart, atama, siyaset, sefer, asker, elci, vergi, lutuf, saf_degisimi, meydan_ihaneti, hedef, dunya, ittifak, evlilik, ilan, intikal, emanet, kusatma, kusatma_kalkti, ahit, ahit_ret, ahit_bitti, ahit_bozuldu, siginma, divan, tertip, tertip_hazir, tertip_acik, tertip_sonuc, tedbir, hucum, il_dustu, baskent, yil_sonu, ucretli, ucretli_bitti, ulufe, esir, kardes_kani, hapis, saliverme, kacis, teslim, surgun, imar, akin, cozulme, karsilama, capul, isyan, iddiaci, soz, soz_tutuldu, soz_bozuldu, son`. (`anlati.js:69-74` `"infaz"` tipini de sayıyor ama motor bu tipte kayıt **yazmıyor** — ölü eşleşme.)
- Eylem `tip` değerleri: §7.1. Söz türleri: `akce, makam, sefer, aman`; söz durumları `acik, tutuldu, bozuldu, dustu`. Tertip türleri: `suikast, ayartma, isyan, iftira, kacirma`. Ahit türleri: `saldirmazlik, ittifak`. Duruşlar: `karsila, temkinli, bekle`. Sonuç: `zafer, olum, fetret` (+ `alt: zindan|iddiaci|paylasim`).

---

## 9. Kod kalitesi ve yeniden tasarım değerlendirmesi

### 9.1 Güçlü yanlar

- Motor arayüzden tam ayrık; DOM/ağ/saat bağımlılığı yok; Node'da 0,2 sn'de tam oyun. Aynı kod tarayıcı, CLI, testler ve (bir dosyasıyla) sunucuda.
- Deterministik ve kayıt/yükle sonrası aynı geleceği üretir (testli).
- Veri denetimi sıkı (`veriDenetle`): bilinmeyen koşul/etki anahtarı, kimlik, büyüklük sınırı yüklemede hata verir.
- "Döküm" deseni tutarlı: gelir, gider, sadakat, muharebe, garnizon, tertip hızı kalem listesi döndürür; arayüz aynı sayıyı gösterir.
- 99 test, 3 ardışık CI koşusu; değişmez denetçisi (`fetret-test-yardimci.mjs`).

### 9.2 Modül bağlaşımı

İçe aktarma grafiği (döngü var mı diye bakıldı): `savas → kardes`, `kardes → sadakat, durum`; `ahit → savas`; `kosul → savas, kardes, ahit, sadakat`; `eylemler → savas, kardes, tertip, ahit, ekonomi, sadakat`; `soz → eylemler`; `rakip → eylemler, savas, tertip, ahit, kosul, ekonomi`; `tur → hepsi`. Yaprak modüller: `rng, takvim, dil, anlati-istem`. Açık döngü görülmedi ama çekirdek (`durum, sadakat, savas, kardes`) sıkı bağlı ve hepsi aynı `durum` nesnesini serbestçe değiştiriyor; olay veri yolu/abonelik yok — yan etkiler doğrudan işlev çağrısıyla zincirleniyor (ör. `ilDustu → baskentDustu → mesruiyetEkle/lutufEkle/gunlugeYaz`).

### 9.3 Bulunan tutarsızlıklar / riskler / ölü kod

1. **`beyBolgesi` tüccar çakışması** (§8.1): Bursa ve Edirne'nin "beyi" tüccar loncası oluyor. Kasıt belirsiz.
2. **Beylerbeyi etkisi**: veri metni "%2", kod `0,015` (§6.18).
3. **Sihirli sayılar**: savaş zarı `SAVAS.zar = 0,18` tanımlı ama `yerelSefer`, garnizon ve hücumda `0,18` elle yazılmış (`savas.js:546, 705, 763`); `rakip.js:313` `bakim: s.asker * 0.12` (`EKONOMI.bakim` yerine); `durum.js:276` ve `uygulama.js:197` `43`; `eylemler.js:133, 180` `+ 4` (`TARAFTAR_BOLUGU` yerine); `rakip.js:155` `< 6`.
4. **Tur sayısının üç kaynağı**: `takvim.TUR_SAYISI`, `veri.sabit.turSayisi`, sabit `43`.
5. **Tur tabanı karışık**: `durum.tur` 0 tabanlı; kart/hedef koşulu `tur` 1 tabanlı (`kosul.js:18`); `hedefler[id] = tur + 1`; `olay.tur` 0 tabanlı.
6. **`etki.sadakat` aslında `lutuf` yazar** (`kosul.js:216-219`) — ad yanıltıcı; kart yazarları için tuzak.
7. **Tedbir hiç azalmıyor** (§6.13); **oyuncunun `tabi` bayrağı Timur ölünce kalkmıyor** (§7).
8. **Dış güçlerle `ittifak`/`evlilik` süresiz**; bozulma yalnız akın, fetih, söz bozma ya da kart ile.
9. **Günlük sınırsız büyüyor** ve hem kural (söz denetimi) hem kayıt boyutu (oyun sonu ~128 KB × 3 yuva × 2 yedek) hem her eylemdeki `structuredClone` maliyetini etkiliyor.
10. **Tek RNG akışı**: herhangi bir yeni zar tüketimi bütün sonraki oyunu değiştirir; "eski kayıttan sürdürülen oyun bayt bayt aynı" beklentisi (test 1318) yeni mekanik eklemeyi kırılgan kılar.
11. **Kayıt göç altyapısı yok** (§4.3): sürüm artışı bütün kayıtları geçersiz kılar.
12. **Ölü/atıl kod**: `anlati.js` `ONEMLI/ONCELIK` içindeki `"infaz"` tipi ve `kapanisIstegi`'ndeki `g.tip === "infaz"` (motor yazmıyor); `soz.js:259` `_bolgeleri`, `_iHali` dışa aktarımları (kullanılmıyor); `rakip.js:632` `export { taraftarlar }` ve `eylemler.js:627` `export { MESRUIYET_ADI, TERTIP_TURLERI }` (gereksiz yeniden dışa aktarma); `veri.guc` (tarih güç dizini) motor tarafından okunmuyor; `SIGINMA_ARASI`, `BIAT_SURESI`, `EK_KART_OLASILIGI`, `MEVSIMLIK_KART_SINIRI`, `BOT_IHTIYAT`, `ORDU_AVI`, `ESIR_KOZU`, `ARAZILER`, `DURUMLAR`, `kaydiGuncelle`, `topraklariDagit`, `olumIsle`, `yzEsirKarari`, `ilDustu`, `enIyiIl`, `konumuDuzelt`, `kirsehirKur` dışa aktarılıyor ama modül dışında kullanılmıyor (zararsız). `saliver` divan puanı her zaman 0 (YZ kendiliğinden salıvermez; yalnız esir kararı anında %30×(1−öldürme)).
13. **Asimetriler**: kart, söz ve anlatı yalnız oyuncu için; rakipler duruş değiştirmez; `sozleriDenetle` oyuncu ölünce durur. Oyuncusuz (4 YZ) simülasyon için `durum.oyuncu` zorunlu.
14. **`ahit` türleri arasındaki fark çok zayıf** (§6.14); `ittifak` adı beklenti yaratıyor ama ortak savaş yok.
15. **Sunucu ↔ oyun bağı**: `src/lib/ai/fetret-anlati.ts` motor dosyasını göreli yolla içe aktarıyor; `motor/anlati-istem.js` taşınırsa derleme kırılır. `fetret-ai-sunucu.test.mjs` bunu yakalar.

### 9.4 Gün tabanlı, duraklatılabilir saate geçiş: ne kadar zor?

**Dürüst değerlendirme: zor — "motorun zaman omurgasının yeniden yazımı" düzeyinde; saf hesap modülleri kurtarılabilir, akış modülleri kurtarılamaz.** Kabaca kod hacminin %35-45'i (tur.js, eylemler.js'in bütçe/uygunluk kısmı, savas.js'in hareket/kuşatma kısmı, rakip.js'in sürücüsü, kartlar.js çekimi, soz.js vadeleri) ve 99 testin büyük çoğunluğu (mevsim, 44 tur, 3 EP varsayımlı) yeniden yazılır. Gerekçeler, "mevsimde bir tik" varsayan yerlerle:

**A. Zaman kimliği her yerde tam sayı `durum.tur`.**
`durum.tur` karşılaştırması olan süre/bekleme sabitleri (hepsi mevsim birimli): `SALMA_ARASI 4`, `SIGINMA_ARASI 4`, `siyasetBekleme 4`, ahit teklifi 4, `AHIT_SURESI 8`, `UCRETLI.sure 4`, `SOZ.vade {3,3,4,6}`, `SOZ.ara 4`, `TEKRAR_ARASI 10`, `BIAT_SURESI 2`, taze garnizon 2, `sonEl < 4`, `BOZGUN_HAFIZASI 6`, `KIN_TERTIP_ARASI 12`, `hakimiyetBaslangic 24`, `yurtSonTur 24`, `ORDU_AVI.baslangic 24`, YZ eşikleri `tur ≥ 16/24/30/36`, `tarihiEgilim` tur pencereleri, kart `kosul.tur [1..44]` (246 kart verisi), `etki.kart.tur 1-12`, plan bekleme 3, Mustafa `12-38`, dünya takvimi kaydırması `−2..+3`, ölüm etiketi `±2`, sapma `mevsimPayi`. Hepsinin gün karşılığı ve veri göçü gerekir.

**B. Mevsimlik oranlar tek adımda uygulanıyor** (`turSonu`): gelir/gider, `lutuf ×0,85`, `hafiza ×0,96`, sadakat adımı 9 + zar, meşruiyet akışı %8, bezginlik −0,4, yıkım −0,25, huzursuzluk deltası, isyan %25/%50, Timur çapulu %30, keşif olasılığı, tertip ilerlemesi (≈ +20-30/mevsim), kuşatma ilerlemesi +1 ve `ilerleme ≥ kale − 1` eşiği, kuşatma yıpranması %3/%6, iddiacı gücü +1, Orhan/Mustafa olasılıkları, ev sahibi teslim %50, siyaset mevsimlik etkileri, denge yardımı. Gün tabanına inince ya (a) bu "mevsim sonu hesaplaşması" bir takvim olayı olarak korunur (aylık/mevsimlik kapanış), ya da (b) her oran yeniden türetilir ve yeniden dengelenir (4000 oyunluk denge çalışması baştan).

**C. Eylem ekonomisi mevsime kilitli.** `turKaydi` (3 EP, 1 ordu hamlesi, aktör başına 1 ihsan, makam başına 1 atama, 1 divan, 1 iade, 1 kaçış, 1 ücretli) `turBasi`'nda sıfırlanır. Gerçek zamanda "mevsimde 3 eylem" yerine bekleme süreleri, süren işler ya da başka bir kıtlık mekanizması tasarlanmalı; bu bir kod değil **tasarım** kararı ve bütün dengeyi değiştirir.

**D. Hareket ve savaş anlık.** `intikalYap`/`seferYap` tek çağrıda ışınlar ve sonucu yazar; ordu "yolda" olamaz, iki ordu aynı anda hareket edemez, karşılama `karsilar()` ile anında çözülür. Gün tabanında: yol süresi, hareket emri kuyruğu, varış olayı, yolda karşılaşma, eşzamanlı varış çatışmaları, kuşatmanın günlük ilerlemesi gerekir. `savas.js`'in güç formülleri (`muharebeGucu`, `garnizonGucu`, `cozulme`, `carpis` çekirdeği) korunabilir; `seferHedefleri`, `intikalHedefleri`, `kardesSeferi` akışı, `konumlariDuzelt` yeniden yazılır. Şehzade başına tek ordu/tek `konum` varsayımı da (durum şeması, `kusatmalar.kim`, `icerde`) buna bağlı.

**E. Sıra tabanlı YZ.** `yzOyna` bir rakibin bütün mevsimini tek seferde oynar (bedelsiz → ordu → ≤ 3 divan) ve rakipler `karistir` sırasıyla **ardışık** oynar; oyuncu hep önce oynar. Gerçek zamanda YZ'nin "ne zaman düşüneceği" (günlük/haftalık tik, olay tetikli), süren emirleri ve eşzamanlılık kuralları tanımlanmalı. Puanlama işlevleri (`hedefDegeri`, `seferEsigi`, `divanPuani`, `siyasetPuanlari`) büyük ölçüde korunabilir.

**F. Bloke eden kararlar.** `bekleyen.length > 0` iken `oyna` ve `turuBitir` reddedilir (`index.js:75, 123`); kartlar yalnız `turBasi`'nda çekilir (mevsimde ≤ 2). Gerçek zamanda: otomatik duraklatma, süre sınırlı kararlar, olayların gün içine dağıtılması gerekir.

**G. Tek RNG akışı + determinizm testleri.** Günlük tikler zar tüketim sırasını tümüyle değiştirir; "aynı tohum aynı oyun" korunabilir ama mevcut tohumlara bağlı bütün test beklentileri ve eski kayıt fikstürü geçersizleşir. Öneri: alt sistem başına türetilmiş akışlar.

**H. Kayıt.** `durumSorunlari` `tur`'un 0…`turSayisi` tam sayı olmasını şart koşar; `gunluk[].t`, `sozler[].vade`, `ahitler[].bitis`, `ucretliBitis`, `sonEl`, `sonVergi`, `siyasetSon`, `kartTurlari`, `planliKartlar`, `dunya`, `olaySonucu`, `anlati.tur`, `hedefler` hepsi tur birimli. Göç = her alanı `gün = tur × ~91` ile çevirmek + süren mevsim içi durumu (`turKaydi`) eşlemek; mevcut `kaydiGuncelle` deseni buna yetmez, gerçek sürüm zinciri gerekir. Alternatif: eski kayıtları "yüklenemez" ilan etmek (anahtar önekini `v2` yapıp eskiyi bırakmak).

**I. Anlatı ve tarih karşılaştırması.** `yilIstegi` `saltanatYili`'na ve `yil_sonu` günlük kaydına, bütçe `durum.tur`'a anahtarlı; `tarihtenTura` yalnız `{yil, ay}` okur (veride `gun` olan 13 olay var — gün tabanlı takvim için elverişli başlangıç). `veri.akis` 7 an ile kaba.

**Saat nereye bağlanır?** Tek giriş noktası `index.js:121` `turuBitir` → `tur.js:640` `turSonu`. Gerçekçi iki yol:

1. **Melez (önerilen ilk adım; orta zorluk).** Durumda `gun` (ör. 0…~3960) tutulur, `tur = floor(gun / 90)` türetilir; arayüzde gün akar, duraklat/hız yalnız arayüz zamanlayıcısıdır; mevsim sınırına gelince mevcut `turSonu` çalışır. Ordu emirleri ve kuşatma günlük ilerlemeye ayrılır (B'nin yalnız D ile ilgili kısmı), geri kalan mevsimlik hesaplaşma olarak kalır. EP bütçesi korunur ya da güne yayılır. Mevcut testlerin çoğu yaşar. Risk: "gün akıyor ama dünya 90 günde bir zıplıyor" hissi.
2. **Tam gün tabanlı çekirdek (zor).** `tur.js` bir olay kuyruğu/zamanlayıcıya (günlük tik + takvimli işler) dönüştürülür; A-I maddelerinin tamamı ele alınır; denge sıfırdan ölçülür. Kurtarılan modüller: `rng, dil, veri (şema genişler), ekonomi dökümleri, sadakatDokumu, muharebeGucu/garnizonGucu/cozulme, kosul/etki dili, kayit zarfı, anlati*, tarih, hedef`. Yeniden yazılan: `tur, eylemler (uygunluk/bütçe), savas (akış), rakip (sürücü), kartlar (çekim), soz (vade), tertip (ilerleme), ahit (süre), takvim`.

**En büyük riskler (öncelik sırasıyla):** (1) dengenin tümüyle bozulması ve 4000 oyunluk ölçümün yeniden gerekmesi; (2) 246 kartın `kosul.tur` pencereleri ve zincir gecikmelerinin veri göçü; (3) eşzamanlılık (iki ordunun aynı gün aynı ile varması, karar bekleyen oyuncu varken rakiplerin ilerlemesi) için kural boşlukları; (4) eski kayıt uyumluluğu ve tek RNG akışı; (5) testlerin toptan yeniden yazımı sırasında regresyon ağının geçici kaybı; (6) `motor/anlati-istem.js` yolunun sunucu derlemesine bağlı olması; (7) portal testlerinin sabitlediği dosya yolları (`arayuz/uygulama.js`, `arayuz/pencereler.js` + "Nasıl oynanır" kalıbı) ve canlı oyun sırası.

---

## Ek: Belirsiz kalanlar (tahmin edilmedi)

- `beyBolgesi`'nde tüccarların payitaht "beyi" olması kasıtlı mı (§8.1)?
- Oyuncunun `tabi` bayrağının Timur ölünce kalkmaması kasıtlı mı (kartla mı çözülüyor)? `timur_oldu` kartının etkisi bu denetimde tek tek okunmadı.
- 246 kartın tek tek etkileri okunmadı; yalnız yapısal istatistik ve sözlük çıkarıldı (kart içerik denetimi kapsam dışı sayıldı).
- Tarayıcı kabul betikleri (`fetret-browser.mjs`, `fetret-anlati-browser.mjs`) çalıştırılmadı.
- `fetret-eski-kayit.json` açıklamasındaki commit (`6c6bca1e`) git geçmişinde doğrulanmadı.
