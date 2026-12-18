# SOCIAL ENGINE — devir notu (1 Aralık 2026)

Bu not, oyunu bundan sonra sürdürecek kişi ya da model içindir. Görüntü motoru ve büyük görsel
işler bitti; kalan işler içerik, denge ve küçük düzeltme türündendir. Buradaki her şey depoda
doğrulanabilir; doğrulanamayanlar ayrıca yazıldı.

## 1. Sahibinin değişmez kuralları

- Oyun yalnızca `tariklab.com/oyna/social-engine` adresinde yaşar (dosyalar `public/games/social-engine/`). Yeni ad, yeni adres açılmaz.
- Ana sayfa (portal) tasarımına ve diğer oyunlara dokunulmaz. Yeni Worker açılmaz, Vercel'e dokunulmaz.
- Testler sahibinin açık onayı olmadan atlanmaz, kapatılmaz, gevşetilmez. Test edilmemiş iş bitmiş sayılmaz.
- Hiçbir zaman sahibinin yerine şifre yazılmaz.
- Telifli hiçbir varlık yok: bütün görseller kodla çizilir; oyunda resim, ses ya da font dosyası bulunmaz.
- Sahibiyle sade Türkçe konuşulur; commit ve PR metinleri İngilizcedir.
- **Ses yalnız SOCIAL ENGINE'de açıktır** (sahibi 3 Aralık 2026'da onayladı). Bütün sesler tarayıcıda üretilir (`ui/audio.ts`); ses dosyası yoktur. Ses oyuncunun ilk tıklaması ya da tuşuyla başlar, Mola menüsündeki "Ses" düğmesiyle kapatılır ve bu seçim cihazda saklanır. `scripts/silence.test.mjs` sitenin geri kalanında sesi yasaklamayı sürdürür; istisna yalnız bu modül ve oyunun derlenmiş betiği içindir. `docs/social-engine/parked/` altındaki dosyalar eski taslaktır.

## 2. Kod haritası

`src/games/social-engine/`

| Klasör | Ne var |
|---|---|
| `core/` | Zaman (`time.ts`), para, rastgelelik, tipler, mevsim takvimi (`season.ts`) |
| `world/` | Harita (`map.ts`: 120×36 karo; eski dilim, kanalın ötesinde Değirmenaltı, caminin ötesinde Selvili), mahalleli (`people.ts`, 43 kişi) |
| `sim/` | Kurallar. `engine.ts` adımı atar; `npc.ts` mahalleli, `player.ts` oyuncu, `services.ts` tezgâh yönlendirici, `tram.ts`, `crime.ts`, `finance.ts`, `life.ts`, `night.ts`, `vice.ts`, `winter.ts` (soba, kömür, doğalgaz, grip), `goals.ts` (hedef zinciri), `selvili.ts` (Salı pazarı, erzak ve evde yemek, hamam, muhtarlık, halı saha), `save.ts` (`SAVE_VERSION = 8`) |
| `render/` | 2B görünüm (canvas) ve portre çizimi (`people.ts: drawPortrait`) |
| `render3d/` | 3B görünüm (WebGL2, kütüphanesiz): `gl.ts` motor ve shader'lar, `geo.ts` geometri, `city.ts` şehir, `actors.ts` insan/tramvay/vapur/tekne, `props3d.ts` eşyalar, `renderer3d.ts` kare çizimi |
| `ui/` | `app.ts` (döngü, kamera, paneller, fotoğraf modu, görüntü ayarı), `index.html`, `styles.css` |
| `tests/` | `sim.test.ts`, `crime.test.ts`, `district.test.ts`, `winter.test.ts`, `tram.test.ts`, `goals.test.ts`, `dialogue.test.ts`, `economy.test.ts` (+ `economy.ts`: bir yıllık ölçüm), `selvili.test.ts`, `mood.test.ts` |

Simülasyon deterministiktir: `World` düz JSON'dur, aynı tohum aynı sonucu verir. **3B görünüme
özgü şeyler (yapraklar, kelebekler, bayrak) kurallara dokunmaz.** Kurala giren her şey `sim/`
altında ve testlidir. Tramvay vagonu artık kuralın sefer çizelgesine göre gider (`sim/tram.ts:
tramCar`); iki görünüm de vagonu oraya çizer, böylece binen de inen de vagonun yanında olur.

## 3. Çalışma döngüsü

```
cd src/games/social-engine && npx tsc --noEmit -p tsconfig.json     # tip denetimi
npx eslint src/games/social-engine scripts/social-engine            # lint
node --test scripts/social-engine-core.test.mjs scripts/silence.test.mjs
node scripts/social-engine/build.mjs && node scripts/social-engine/build.mjs --check
node scripts/social-engine/serve.mjs &                              # 127.0.0.1:8098
PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/usr/bin/google-chrome node scripts/social-engine/bot.mjs
git diff --check origin/main...HEAD                                 # CI "changes" işi bunu ister
scripts/social-engine/ship.sh <pr> <head-sha>                       # birleştir, bekle, yayınla, doğrula
```

Bilinmesi gerekenler:

- **Derleme çıktısı commit edilir.** Kaynak değişince `build.mjs` çalıştırılır; `public/games/social-engine/` altındaki dosyalar da commit'e girer. `--check` bunu denetler.
- **Belgelerin sonunda boş satır kalmamalı**; `git diff --check` yoksa CI'yi düşürür.
- **Yayın sırası:** PR → zorunlu kontroller → squash merge → merge commit'indeki *bütün* push iş akışları (yalnızca `ci` değil) → `cloudflare-production.yml` (`expected_sha` ile) → iki "production" işi. `ship.sh` bunu yapar.
- **Aynı anda tek yayın.** Yayın iş akışı, commit artık `main`'in başı değilse reddeder. İki işi birlikte çıkarmak için ilkini birleştir, yayınlamadan ikincisini birleştir, sonuncuyu yayınla.
- Force-push yapılmaz; rebase sonrası yeni dal adı kullanılır.
- `scripts/social-engine-core.test.mjs` dosyasının özeti `scripts/ci-optimization.test.mjs` içinde sabitlenmiştir; sarmalayıcı değişirse o sabit de güncellenir. Aynı test ortak `unit` parçalarını `[0,1,2,3]` olarak sabitler; bunlar zorunlu kontrol olabilir, adları değiştirilmemelidir.
- Oyunun kendi iş akışı (`social-engine-quality.yml`): 20 tekrar dört makineye bölünmüştür; `simulation` işi hepsi geçerse geçer.
- `npm audit --audit-level=high` CI'de zorunludur; yeni bir uyarı bütün PR'ları düşürür. Çözüm genelde `npm audit fix` (yalnızca kilit dosyası).

## 4. Sınama anahtarları (yalnızca `?qa=1` ile)

- `&r=3d` / `&r=2d`: görünümü zorlar. `&fx=1`: sınama düzeninde de tam efektleri (yansıma) açık tutar.
- `window.__se`: `world()`, `minute()`, `look(x, y, zoom)`, `attractTo(dakika)`, `rain(true|false)`, `season(ay, gün)`, `portraits()`, `gfx(mod)`, `renderer()`, `colours()`, `break3d()`, `perf()`.
- Fotoğraf çekmek için en kolay yol oyunun kendi fotoğraf modudur (mola menüsü).

## 5. Bilinen sınırlar ve doğrulanamayanlar

- **Ölçüldü (18 Aralık 2026, sahibinin Apple M2 Retina makinesi, Chrome):** 3B görünüm saniyede 29 kare, 100 ms'lik takılmalar; kare başına ~22 ms betik (figürler her karede yeniden kuruluyor) ve yarım çözünürlükte bile ~20 ms ekran kartı (en çok yansıma için şehrin ikinci kez çizilmesi ve son işleme). 2B görünüm sabit 60 kare. Bu yüzden "Otomatik" artık 2B görünümü açar; sahibi 3B motorun kaldırılmasını ve düz üstten 2B görünüme geçilmesini onayladı. Yakınlaştırma: +/− tuşları, haritanın yanındaki düğmeler, tekerlek ve trackpad (0,6–2×, cihazda saklanır).
- **Eski not:** gerçek ekran kartında kare hızı hiç ölçülmemişti. Geliştirme makinesinde yalnızca yazılım GL vardı. Önlemler: motor çözünürlüğü kendisi düşürür; "Otomatik" ayarda yavaşlık sürerse oyun "Hafif"e geçer; oyuncu mola menüsünden seçebilir.
- **Yazılım GPU'da 3B** (ekran kartı olmayan makine, CI'nin tarayıcısı): "Yüksek" ayarda 1440×900'de bir kare 9 saniye sürüyordu; tıklamalar 30 saniye gecikiyor, tarayıcı botu "Görüntü" düğmesinde zaman aşımına düşüyordu (eski sürümde de, ara sıra). Artık yazılım GPU'da 3B yarı çözünürlükte başlar ve yarım saniyeyi aşan kareler çözünürlüğü hemen düşürür (`renderer3d.ts: quality`, `slow`); eskiden 400 ms'yi aşan kareler duraklama sayılıp yok sayılıyordu. Resim değişince eski GL bağlamı hemen bırakılır (`dispose`: `loseContext`). CI'deki tarayıcıyı yerelde taklit etmek için Chrome `--disable-gpu` ile açılır (SwiftShader).
- **Safari'nin motoru (WebKit) sınandı, Safari'nin kendisi ve Firefox denenmedi.** Geliştirme makinesine Firefox indirilemedi. WebKit için `scripts/social-engine/webkit-smoke.mjs` vardır (CI'de çalışmaz; kurulumu dosyanın başında): oyunu WebKitGTK'de başlatır, gerçek tuşlarla yürür, dükkâna girer, çay alır, mola menüsünü açar, 3B ve 2B görüntüye bakar. Aralık 2026'da geçti; 3B görüntü Chrome ile aynıdır (altı görünümde ortalama renk farkı 1/255'in altında). WebKitGTK Safari değildir (Safari Metal ile çizer), ama sayfa motoru ve shader çevirici aynıdır.
- **Hassasiyet kuralı.** GLSL ES'te doku okumaları, aksi yazılmadıkça düşük hassasiyetlidir. Masaüstü ekran kartları bunu yok sayar; WebKit'in yazılım yolu ve telefon ekran kartları saymaz. Derinlik dokusu 16 bit okununca köşe gölgesi (AO) bütün zemini çizgi çizgi karartıyordu. Her fragment shader `precision highp sampler2D;` ile başlar; `render3d.test.ts` bunu denetler. Yeni shader eklenirse aynı satır yazılmalı.
- **Renk düzeni resmin içindedir.** Sıcak-soğuk renk düzeni, film greni ve kararan köşeler eskiden sayfanın tuvalin üstüne serdiği üç CSS katmanıydı (`mix-blend-mode`). WebKit bir katmanı tuvalin üstünde harmanlamaz; katmanlar gri bir perde gibi görünüyordu. Şimdi 3B'de son shader'da (`gl.ts: POST_FS`, `softLight`), 2B'de çizimin sonunda (`renderer.ts: grade`) resme işlenir; Chrome'daki görüntü değişmedi. Fotoğraf modunda kaydedilen resim artık ekrandakiyle aynıdır. Tuvalin üstüne harmanlanan CSS katmanı eklenmemeli (test denetler).
- Canlı site geliştirme ortamından açılamıyordu; yayın, iş akışının kendi kabul sınamalarıyla doğrulandı.
- Yansımalar, çeşme, tekne, bayrak yalnızca 3B görünümdedir. 2B görünümde tramvay ve mevsimler vardır (Aralık 2026): erguvanlar baharda pembe açar (3B ile aynı ağaçlar), ekimde yapraklar ağaç ağaç sararır, kasımda dökülür, kışın dallar çıplak ve karlıdır; çimen sararır, yere yaprak düşer, kar ayak basılmayan yerde kalın, sokakta ince ve çamurlu durur, damlar beyazlar; kar yağarken yağmur yerine kar taneleri düşer; açıkta mahalleli palto ve atkı giyer. Zemin parçaları mevsim değişince (onda bir adımla) yeniden boyanır (`renderer.ts: lastSeason`, `ground.ts: seasonTile`, `props.ts: setSeason`). Fotoğraf modunun mevsimi iki görünüm için de `core/season.ts: showSeason`'dadır.
- Haritanın doğusundaki dekor bloklar sokağın güneyinde alçaktır (1–2 kat); eskiden yüksek oldukları için doğu ucu görünmüyordu. Selvili'nin doğusunda harita biter.
- Yeni bir mekân (venue) eklenirse `render/buildings.ts` içindeki `FLOORS` ve `WALLS` kayıtları da eklenmelidir; yoksa 3B görünüm kurulurken hata verir ve oyun sessizce 2B'ye düşer (`selvili.test.ts` bunu denetler).
- Fotoğraf modunda kış seçilince mahalleli kışlık giyinir ama davranışı oyunun kendi tarihine göredir.
- Portal kartında oyun hâlâ "Prototip / Geliştiriliyor" yazar; portal kuralı nedeniyle değiştirilmedi. Sahibi isterse değiştirilir.
- Yağmur başlayınca açıkta oturanlar (bank, çay bahçesi, olta, kedi besleme, sokak dinleyicisi) iki dakika içinde toparlanıp kalkar; süren bir sohbet önce biter (`npc.ts: RAINED_OFF`, `weather.test.ts`). Yağmurda kedi beslemeye de gidilmez.
- **Yer tutma.** Bank, tabure, saha gibi yerler gidenin ya da oradakinin adına tutulur (`w.spots`). Sahada topun peşinden koşanlar yerlerini bırakmıyordu; sekiz koşudan sonra saha sonsuza dek dolu kalıyordu (60 günde 403 istekten 8 maç). Düzeltildi; `soak.test.ts` kırk gün yaşatıp her tutulan yerin sahibinin oraya gittiğini ya da orada olduğunu denetler.
- Aynı karoda iki sokak eşyası duramaz (`district.test.ts`): rıhtımdaki bir bank ATM'nin içinde kalmıştı.
- **Harita büyüyecek** (sahibinin isteği). Görüntü buna göre kuruldu:
  - Cephe dokuları tek bir bellek bütçesini paylaşır (`city.ts: facadeScales`, `render3d.test.ts`). Sokak binaları en çok 3×, dekor bloklar en çok 2× çizilir; bina sayısı arttıkça uzak bloklar kendiliğinden biraz kabalaşır. Işıklı pencere dokusu yarım boydadır.
  - Zemin dokusu harita genişliğinden hesaplanır (`groundPx`).
  - Harita büyütülünce yeni bir sabit yazılmaz; yalnızca `render3d.test.ts` geçmeli ve 3B görüntü yakından bakılarak kontrol edilmeli.
- **Görsel yön: gerçekçilik** (sahibi çizgi roman görünümünü istemedi).
  - **Sarım kuralı (önemli).** Shader, arka yüzün normalini çevirir (ince kabuklar iki yandan ışık alsın diye). Bu yüzden her üçgen, normalinin baktığı yöne sarılmalıdır; yoksa şekil içten dışa ışık alır. Aralık 2026'ya kadar bütün yuvarlak şekiller (insanlar, ağaç tepeleri, direkler, saksılar) böyle ters ışık alıyordu. `Geo.triN` artık sarımı normale göre kendisi düzeltir; aynalı geçişte `gl.frontFace` çevrilir. `render3d.test.ts` bunu her şekil için denetler. Yeni bir şekil eklenirse o teste de eklenmeli.
  - **NaN kuralı.** Tek bir bozuk sayı, parlama (bloom) geçişinde ekrana siyah bir kare olarak yayılır. Normal bölmeleri korumalıdır ve ana shader'ın son satırı NaN/sonsuz değeri dışarı bırakmaz. Shader'a yeni bir `normalize`, `pow`, `sqrt`, `acos` eklenirse sıfır ve eksi girdiler düşünülmeli.
  - Ağaç tepeleri: her öbek kendi gölgesini taşır, tepe tek kütle gibi ışık alır (`Geo.volume`), öbeklerin birleştiği yerler ve tepenin içi köşe rengine koyu işlenir (`city.ts: tree`). Yapraklar kiremit gibi üst üste biner (`gl.ts`, yaprak hücreleri). Sonbaharda ağaç ağaç, öbek öbek, yaprak yaprak döner.
  - Her öbek bir dala bağlıdır. İnce dallar ayrı bir malzemedir (`MAT.twig`): ağaç yapraklıyken çizilmez, kışın çıplak görünür.
  - Cam pencereler sokağı ve gökyüzünü yansıtır. 3B cephede cam, lento ve söve gölgesiyle duvarın içine oturur; bazı pencerelerde kenara toplanmış tül vardır (`buildings.ts: glass`, `curtains`).
  - **Boya ve cam** ayrı bir malzemedir (`MAT.gloss`): gökyüzünü ve güneşli sokağı yansıtır, güneşte parlar. `Geo.glow` yüzeyin ne kadar ayna olduğunu (0 boyalı sac … 1 cam), `Geo.on` gece içeriden ne kadar aydınlandığını söyler. Tramvay, arabalar ve motosikletler bu malzemededir. Tramvayın çatısı ve kaportalar `Geo.arch` ile kavislidir.
  - Mevsim zemine de iner: çimen sonbaharda sararır, kışın solar; papatyalar yalnız mevsiminde açar; dökülen yapraklar çimende ve taşta öbek öbek durur. Ağaç tepeleri yaprak dökerken kare kare değil, dağınık öbekler hâlinde seyrelir; gölge geçişi de aynı biçimde seyreltir (iki shader'daki formül aynı kalmalı).
  - **Yürüyüş** (`actors.ts`: `stepLength`, `dutyOf`, `reachOf`, `footAt`): adım boyu hızla uzar; hızlı yürüyüşten sonra ayağın yerde kalma payı düşer (tempolu koşu, sonra iki ayağın da havada olduğu koşu). Yere basan ayak gövdenin hızıyla geriye gider, yani yerde sabit kalır; `render3d.test.ts` bunu yedi hızda denetler. Önce topuk, sonra düz taban, sonra parmak ucu. Bacaklar gidilen yöne bakar; yalnız omuzlar adıma karşı döner.
  - Oyuncunun varsayılan hızı (saniyede 2,6 karo) bu ölçekte hafif bir koşudur ve öyle çizilir; mahalleli (1,5–1,95) yürür.
  - **Hız.** Sokaktaki insanlar her karede yeniden kurulur (kalabalık meydanda yüz bin üçgen). Yuvarlak şekiller (`orb`, `tube`, `lathe`) köşelerini bir kez hesaplayıp bir ızgaradan diker (`geo.ts: corner`, `stitch`); yolda küçük dizi üretilmez, sinüs iki kez alınmaz. Bu, aynı görüntü için dört kat hızlıdır. Uzaktayken figürler yarı üçgenle çizilir (`actors.ts: detail`; `S >= 1.75` olunca ince hâle geçer). Bu dosyalara dokunan, `/tmp` altında küçük bir ölçümle (40 kişi × 100 kare) önce/sonra süresine bakmalı.
  - **Ağaçlar.** Ekranın dışındaki ağaç hiçbir geçişte çizilmez (`renderer3d.ts`: `inView(tr.x, tr.y, 420)`; pay gölge içindir). Her öbek bir top değil bir yumrudur: `geo.ts: lump` köşeleri yöne bağlı yavaş bir dalgayla içeri dışarı iter (aynı yerdeki köşeler aynı yerde kalır, dikiş açılmaz). Öbek ağını seyreltmek siluette altıgen köşeler bırakır; denendi, geri alındı.
  - **Su.** Deniz üç boy dalgacıkla (`gl.ts`, su dalı: sürüklenen gürültünün eğimi, birbirine göre döndürülmüş) kırışır; en incesi pikselden küçük kalınca bırakılır. Güneşe bakan sırt daha açık, kıyıda köpük dantel gibi yırtılır, taşla suyun birleştiği yerde ince bir çizgi durur. Havuz gibi durgun sular (`vCol.g = 1`) yalnızca ince kırışır. Fıskiye kesintisiz yaylardır (`renderer3d.ts`), damlalar ve yayılan halkalar ayrı çizilir.
  - Canlandırmayı kare kare görmek için: sayfaya `requestAnimationFrame` ve `performance.now` yerine elle ilerleyen bir saat konur, her karede ekran görüntüsü alınır. Gerçek zamanlı ekran görüntüsü kareleri atlar, yanıltır.

## 6. Sıradaki işler (içerik ve denge ağırlıklı)

Hiçbiri görüntü motoruna dokunmayı gerektirmez.

1. ~~**Kış içeriği**~~ — yapıldı (Aralık 2026): sıcak yiyecek/içecek üşümeyi alır, kışın çay ocağında salep; Martı'daki iki evde soba ve kömür (Hayat menüsünden kömürcü, günde 15 kg), üst evlerde kombi ve her ayın biri doğalgaz faturası; soğuk evde uyku dinlendirmez, moral düşer; ayazda ya da soğuk evde grip, eczanede ilacı; karlı sabahlarda esnafın önünü kürüme işi. Mahalleli de grip olur (soğuk aylarda günde kişi başı %0,4, kar varken %1,2): 3–6 gün evden çıkmaz, esnafın tezgâhı boş kalır, mahallede konuşulur; dün ya da bugün konuştuğun biri hastalanırsa %25 sana da bulaşır.
2. ~~**Tramvay**~~ — yapıldı (Aralık 2026): tek vagon, sabit çizelge (44 dk'da bir tur); oyuncu ve mahalleli durakta bekleyip vagon gelince biner; uzun yolda yürümekten hızlıysa (yağmurda/karda biraz daha sabırlı) mahalleli tramvaya biner, 65 yaş üstü ücretsiz; 30 günlük abonman ₺69; kaçak binişte %18 kontrolör, ₺60 ceza ve ilk durakta indirilme.
3. ~~**Hedefler**~~ — yapıldı (Aralık 2026): hedefler `sim/goals.ts`'e taşındı ve yedi bölüme çıktı (İlk gün, Geçim, Mahalleli, Ayakta, Esnaf, Yuva, Mahallenin büyüğü). Tutturulan hedef kalıcıdır (`done["g:<id>"]`); bölüm bitince moral, uzun bölümlerde tanınırlık ve mahalle haberi gelir. Defterde geçilen bölümler, içinde olunan ve bir sonraki görünür.
4. ~~**Diyalog**~~ — yapıldı (Aralık 2026): her komşunun selamlaşınca açtığı kendi üç lafı (`lines.ts: OWN`), mevsime ve kara göre sohbet (`SEASON_TALK`), oyuncunun hâline ve dedikodusuna göre selamın ardından gelen söz (`REMARK`: sabıka, polisin gözü, grip, ayaz, sarhoşluk, yeni tahliye, geciken kira, tramvay cezası, kar küreme, iş, evlilik, itibar, tanınırlık).
5. ~~**Denge**~~ — ölçüldü (Aralık 2026): `node --experimental-strip-types src/games/social-engine/tests/economy.ts 365 1 tasra` dürüst ve çok çalışkan bir oyuncuyu (emanet, balık, kar küreme, kira, kömür, ısınma) bir yıl oynatıp aylık dökümü basar (~30 sn). Balık ₺2,50 iken ayda ~₺5.000 (asgarinin 3,5 katı) çıkıyordu; ₺1'e indi. Şimdi günde 16 saat, haftada 7 gün çalışan ayda ~₺3.200 kazanır (saatte ₺6–7, asgarinin biraz altı), kışın sıcak içecek ve kömürle fazlası ~₺600'e düşer, bir yılın sonunda net varlık ~₺18.700. En fakir başlangıç (₺300) ilk kirayı öder. Moral artık anlamlı: kendi hâline bırakılınca 65'e doğru yavaşça döner; üç gün üst üste hiç soluklanmayan (sohbet, çay, ısmarlama, kedi sevme, bankta/masada oturma, hamam, maç yok) bezginleşir, moral günde ~4 düşer ve balıktan alınan keyif azalır (HUD'da "bezgin", sabah 10'da uyarı). Ölçüm: hiç mola vermeyen çalışkan bot ~47'de, günde bir kez iki laf eden ~100'de kalır (`economy.ts … mola`, `mood.test.ts`). Kumar ve yatırım kâğıt üstünde denetlendi (Aralık 2026): rulet tek sıfırlıdır (kasa %2,7), ganyan gişesi yatırılanın %28'ini tutar, pokerde masa her pottan %5 alır, yirmi birde krupiye 17'de durur; hiçbirinde oyuncunun lehine beklenti yoktur. Vadeli net ~%8,8, tahvil bir yıllıktır, tüketici kredisi yılda ~%18'dir; borç alıp vadeliye yatırmak kazandırmaz, döviz ve hisse kazandırabilir ama risklidir (günlük rastgele yürüyüş, ara sıra şok). İş kurma ölçüldü (Aralık 2026, `tests/business.test.ts`): eskiden dükkânlar yılda fiyatlarının %50–100'ünü, ₺12.500'lük ithalat ofisi ayda ₺20.000'e kadar getiriyordu. Şimdi tanınan, sevilen birinin dükkânı yılda fiyatının üçte biri kadar, tanınmayanınki onda biri kadar kazandırır; seyyar tezgâh cep harçlığıdır; ithalat ofisi tanıdıksız zarar eder, en iyi tanıdıklarla iyi kazandırır. Yankesicilik ve gaspta alınan para kurbanın cebinden çıkar. Suç yolu kâğıt üstünde: yankesicilik uzun vadede kazandırmaz (yakalanınca ceza ve hapis); gece soygunu ve haraç kazandırabilir ama şikâyet ve dava riski taşır.
6. ~~**Yeni mahalle**~~ — yapıldı (Aralık 2026): **Selvili** (x 84–119). Has Fırın (girilebilir, fırıncı Kadir), Selvili Çifte Hamamı (3B'de kubbeler ve fil gözleri; yıkanma ₺30, kese köpük ₺55: üşümeyi alır, moral ve sağlık verir, gribi bir gün kısaltır), Selvili Muhtarlığı (haftalık çay → nüfuz; eli dara ayda ₺150 nakit yardım; sobalı fakir eve kışta bir kez 250 kg kömür), Lale/Selvi/Çınar apartmanları, Yokuş Han, Selvi Yokuşu. Salı Pazarı: sekiz tezgâh, üçü pazarcı (Bayram, Zeliha'nın gözlemesi, Kâmil), salı 07:30–18:00; alışverişi seven mahalleli o gün pazara gider. Erzak: pazardan ₺24, bakkaldan ₺35 (7 öğün, en çok 21); evde ocağın başında **E** ile pişer (açlık −62, 25 dk). Işıklı halı saha (akşam 18:00–23:30, karda kapalı, ₺15, 75 dk): güç, moral, birlikte oynayanlarla yakınlık; maç seven gençler akşamları sahada koşturur. Tramvay iki durak uzadı (Pazaryeri, Selvili; tur 70 dk). Dokuz yeni komşu (biyografi + kendi lafları). Polis devriyesi Selvili'yi de dolaşır, kurye Barış iki mahalleyi arşınlar.
   Selvili'de ev: Lale Apartmanı'nda kiralık 2+1 (₺1.450, kombili; emlakçıda 5. kiralık, `tier 4`). Ev sıraları kayıtlarda numara olarak durduğu için yeni ev sona eklendi; konfor sırası `map.ts: comfortOf` ile ayrı tutulur (Lale, deniz gören 2+1 ile aynı konforda). Salı sabahı 10:00'a kadar pazarcıya "Tezgâha yardım edeyim mi?" denebilir: öğlene kadar 4 saat, ₺40, haftada bir. Halı sahada oynayanlar koşar (2,3 kat hız). Pazar tezgâhlarındaki mallar yalnız salı pazar saatlerinde görünür (2B `props.ts: setMarket`, 3B hareketli katmanda `stallGoods`).
7. ~~**Erişilebilirlik ve dokunmatik**~~ — yapıldı (Aralık 2026): oyun klavyesiz oynanır. Yere dokun/tıkla → oraya yürür; ekrandaki istem ("Rıza Usta ile konuş") bir düğmedir; alt çubuktaki etkileş/defter/cep/hayat/karanlık işler düğmeleri tuşlarla aynı işi yapar (`ui/app.ts: press`). Telefonda (≤860 px) çubuk tam genişlikte, akış tek satır, bölge adı ve istem üst üste binmez. Tarayıcı botu telefon görünümünde dokunarak yürür, konuşur, defteri ve Hayat'ı açar (`checks.touch`). Koşmak dokunmatikte yoktur (yere dokununca zaten koşarak gider).
8. **Tarayıcı sınaması:** WebKit'te yapıldı (yukarıda, 5. bölüm). Açık kalan: gerçek Safari'de (Mac/iPhone) ve Firefox'ta elle bir tur; gerçek ekran kartında kare hızı.
9. **Gerçekçilik (sahibinin isteği):** ağaçlar, cam, cephe keskinliği, doğru ışık, yürüyüş, oturma/kalkma geçişi, yerinde dönerken adım, yüzler, boya ve cam malzemesi, yeni tramvay, duvar yıpranması, pencere derinliği, mevsime göre zemin yapıldı. Vapurun ve balıkçı teknesinin camları, dalgalı su, çalışan çeşme, yumrulu ağaç tepeleri, yeni kediler de yapıldı. 2B görünüme mevsim de geldi (Aralık 2026).
   Her adım önce/sonra ekran görüntüsüyle sahibine gösterilir.
