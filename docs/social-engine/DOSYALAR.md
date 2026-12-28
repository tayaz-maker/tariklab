# Neyi değiştirmek istersen hangi dosya

Oyunun kodu `src/games/social-engine/` altındadır. Üç klasör aynı konulara ayrılır; bir şeyin **kuralı** `sim/`, **sözü ve verisi** `world/`, **görünüşü** `ui/` içinde, aynı konu klasöründe ve çoğu zaman
aynı adla durur. Örnek: fatura → `sim/money/bills.ts`, `world/money/bills.ts`; komşu sözleri → `world/lines.ts` ve `world/people/`.

| Konu klasörü | Ne var |
|---|---|
| `time/` | Günlük düzen, zamanı geçirme, "Seneye geç", ajanda, takvim günleri, kış, dönem olayları, hedefler, ilk sabah, ömür kartı |
| `people/` | Komşuların günü, konuşma, hafıza, dedikodu, sır, hikâyeler, edebiyat komşuları, kedi ve köpek, sokakta olanlar |
| `family/` | Aşk, tanışma, düğün, ev halkı, çocuk, anne baba, miras, söz ve kefillik, ev, eşya, mutfak, tamirat, apartman |
| `body/` | Sağlık, ömür, saat, alışkanlık, ruh hâli, istek ve korku, spor, kıyafet |
| `money/` | Banka, piyasa, kart, fatura, birikim, fiyatlar, mülk ve kiracı, ikinci el, e-Vatandaş |
| `work/` | Kariyer, okul, askerlik, dükkân, şube ve müdürü, evden iş, küçük işler |
| `crime/` | Suç, kovalamaca, büyük iş, tanık, semtin karakolu ve yediemin, cezaevi, tayfa, örgüt, bölge, kavga |
| `play/` | El oyunları, uğraşlar, bilardo, deniz, kumar, gece, kulüpler, yolculuk, rozet rafı |
| `street/` | Daramcık'ın kendi yerleri: Selvili, meclis, gazete, sosyal akış, taksi, tramvay, vapur, araç, garaj, trafik |

**Klasörsüz duranlar herkesin kullandığı temeldir.** `sim/`: `engine.ts` (bir dakika), `create.ts` ve `save.ts` (hayatın başı ve kaydı), `player.ts`, `reach.ts` (neye uzanılır), `services.ts` (tezgâhlar),
`phone.ts`, `rpg.ts`, `yer.ts` (hangi semtte), `gecis.ts` (semtten semte). `world/`: `district.ts` (haritanın tek kapısı), `plan.ts` (bir semt neden yapılır), `turkiye.ts` (şehir, ilçe, katsayı, yol),
`people.ts` ve `lines.ts` (Daramcık'ın komşuları ve sözleri), `areas/` (semtler: `<il>/<ilçe>/<yer>.ts`, listesi `index.ts`). `ui/`: `app.ts` (ekran), `phone.ts`, `book.ts`, `citymap.ts`, `icons.ts`, `styles.css`. `render/`: çizim. `core/`: zaman, para, rastgelelik, türler.

## Sık istenenler

| İstek | Dosya | Denetim |
|---|---|---|
| Yeni semt | `scripts/social-engine/semt-yeni.mjs` dosyalarını kurar (`world/areas/…`, listede bir satır), `semt-bak.mjs` denetler ve resimlerini çıkarır, `levha-bak.mjs` sokak levhalarını harf harf okur: [SEMT_REHBERI.md](SEMT_REHBERI.md); hangileri: [YERLER.md](YERLER.md) | `tests/semt-kurallari.ts`, `tests/gecis.test.ts`, `tests/semtler.test.ts`, sayfada `semtler.mjs` |
| Bir yerin yapısı, cami, heykel, otobüs | Yerin kendi `….yapilar.ts` dosyası; herkesin kullandığı `world/areas/ortak.yapilar.ts`; yeni çizim komutu `world/plan.ts: Komut` ve `render/resim.ts` | `tests/semt-kurallari.ts` |
| Bir ilçenin kira, satış, geçim katsayısı, yol süresi | `world/turkiye.ts` | `tests/gecis.test.ts` |
| Semtin mekânı (pavyon, kulüp, hamam, teleferik…) | `world/areas/<il>/<ilçe>/<yer>.mekanlar.ts`; biçim ve ne nerede olur `world/areas/mekan.ts`; kural `sim/play/mekan.ts`, sözleri `world/play/mekan.ts`, resmi `ui/play/mekan.ts` | `tests/mekan.test.ts` |
| Semtin özel mülkü (dolap, sinema, tekne, köşk…) | `world/areas/<il>/<ilçe>/<yer>.mulk.ts`; biçim `world/areas/mulk.ts`; kural `sim/money/ozel.ts`, ortak sözler `world/money/ozel.ts`, resmi `ui/money/ozel.ts`, kapıdaki levha `render/ozel.ts` | `tests/ozel.test.ts` |
| Racon masası, iki tayfa | `sim/crime/racon.ts`, `world/crime/racon.ts` | `tests/racon.test.ts` |
| Çarşıda pazarlık, Boğaz ve Haliç turu, ada vapuru, maç günü, padok | `sim/play/semtoyun.ts`, `world/play/semtoyun.ts` | `tests/semtoyun.test.ts` |
| Fayton, elektrikli araç, geceyi başka yerde geçirmek | `sim/play/ada.ts`, `world/play/ada.ts`; sokaktaki araç `sim/street/akis.ts`, çizimi `render/wheels.ts` | `tests/ada.test.ts` |
| Metrobüs: hat, durak, yolculuk, iade | `world/metrobus.ts`, `sim/street/metrobus.ts`, `world/street/metrobus.ts`; sahnesi `render/yol/metrobus.ts` ve `duraklar.ts`; sokaktaki kapısı `world/areas/istanbul/metrobus.yapilar.ts` | `tests/metrobus.test.ts` |
| Boğaziçi: bölümler, kulüpler, çim, şenlik | `world/work/schools.ts` (`BOGAZICI`), `world/work/bogazici.ts`, `sim/work/bogazici.ts`; yol `sim/work/school.ts` (`okulYolu`) |
| Uçak, havalimanı, bilet, pasaport kontrolü | `world/havalimani.ts`, `world/street/ucus.ts`, `sim/street/ucus.ts`; sahnesi `render/yol/ucak.ts` (bakmak: `scripts/social-engine/ucak-bak.mjs`) | `tests/ucus.test.ts` |
| Sınır: pasaport, vize, doksan gün, giriş yasağı | `sim/street/sinir.ts`, sözleri `world/street/ucus.ts: SINIR`; pasaportu ve vizeyi `sim/play/yol.ts` verir | `tests/sinir.test.ts` |
| Yabancılar Dairesi, uzun vize, vatandaşlık; Lehçe dersi ve sınavı | `sim/street/daire.ts`, `sim/street/lehce.ts`, sözleri `world/street/daire.ts`, `world/street/lehce.ts` | `tests/daire.test.ts` |
| SGH Management: başvuru, kayıt, dönem harcı, kulüpler, denklik | `sim/work/sgh.ts`, sözleri ve takvimi `world/work/sgh.ts`; ders ve sınav `sim/work/school.ts` | `tests/sgh.test.ts` |
| Varşova'da ev, kira, çalışma mektubu, kâğıtsız iş, vergi iadesi | `sim/money/varsova.ts`, sözleri ve fiyatları `world/money/varsova.ts`; zlotynin yılları `core/para.ts` | `tests/varsovaevi.test.ts` |
| Polonyalı doğmak: geçmişler, aile, ilk sabah, e-vize, Türkiye'de ikamet, Varşova'da nikâh | `world/family/pl.ts`, `sim/time/dogum.ts`, `sim/time/acilis.ts`, `world/time/acilis.ts`, `sim/street/gurbet.ts`, `world/street/gurbet.ts`; nikâh `sim/family/wedding.ts` | `tests/dogum.test.ts` |
| Açık hava: yelken, kürek, paraşüt, golf, dalış, drone, gösteri, nöbet, mantar, çadır, tepeler | `world/play/acikhava.ts`, `sim/play/acikhava.ts`; el oyunları `sim/play/el7.ts`, `ui/play/el7.ts` | `tests/acikhava.test.ts`, `tests/el.test.ts` |
| Varşova'da iki günlük düğün | `sim/family/wesele.ts`, `world/family/wesele.ts` | `tests/wesele.test.ts` |
| Praga'nın raconu | `world/crime/raconpl.ts`, `sim/crime/racon.ts` | `tests/racon.test.ts` |
| Varşova'nın kendi oyunları: neon avı, Wisła gemisi, Praga'da pazarlık | `world/play/varsovaoyun.ts`, `sim/play/semtoyun.ts` | `tests/semtoyun.test.ts` |
| Varşova'nın kartları: telefonun arka planı, memleketler, Yabancılar Dairesi, nikâh, dil defteri | `render/varsova/`, `ui/street/varsova.ts`, `ui/scene.ts` (`TOPRAK_PL`), `ui/phone.ts` (`wall`) | `tests/varsova-kart.test.ts` |
| Varşova'nın kendi günleri | `world/time/plgun.ts`, `sim/time/days.ts` | `tests/varsovaevi.test.ts` |
| Varşova'nın halkı | `world/areas/halk.ts`; kişiler `world/areas/varsova/<ilçe>/<semt>.halk.ts`, hikâyeler `<semt>.hikayeler.ts` | `tests/varsova.test.ts` |
| Durak tabelası, haritadaki işaret, binanın türü, Rota | `world/street/isaret.ts`, `world/street/neresi.ts`, `sim/street/isaret.ts`, `render/durak.ts`, `ui/street/semtler.ts`, `ui/citymap.ts` | `tests/isaret.test.ts` |
| Ülke, zloty, vize ve oturum, şehrin havası | `world/ulke.ts`, `core/para.ts`, `world/oturum.ts`, `sim/oturum.ts` ([KURESEL.md](KURESEL.md)) |
| Metro ya da tramvay hattı, durak | `world/ulasim.ts`; yerin durağı `world/areas/index.ts: istasyon` | `tests/ulasim.test.ts` |
| Yolculuk sahnesi | `render/yol/`, ekranı `ui/street/gecit.ts`, kulak misafiri sözler `world/street/laflar.ts` | `scripts/social-engine/gecit.mjs` |
| Yerin arabaları | Yerin dosyasında `plan.trafik` | `tests/akis.test.ts` |
| Yeni iş | `world/work/jobs.ts` bir satır, anları `world/work/moments.ts` | `tests/career.test.ts` |
| Yeni kurs, okul | `world/work/schools.ts` | `tests/school.test.ts` |
| Yeni dükkân türü | `world/work/shops.ts` | `tests/shop.test.ts` |
| Yeni ev eşyası | `sim/family/house.ts: FURN`, resmi `render/furniture.ts` | `tests/home.test.ts` |
| Yeni kıyafet | `sim/body/wear.ts: CLOTHES` | `tests/home.test.ts` |
| Yeni yemek | `world/family/mutfak.ts` | `tests/hal.test.ts` |
| Komşu sözü | `world/lines.ts`, `world/people/ses.ts` | `tests/dialogue.test.ts`, `tests/ses.test.ts` |
| Yeni rozet | `world/play/shelf.ts` | `tests/quarter.test.ts` |
| Sokakta olay | `world/people/olay.ts`, `sim/people/olay.ts` | `tests/olay.test.ts` |
| Telefona uygulama | `ui/phone.ts: APPS`, sayfası konu klasöründe, resmi `ui/icons.ts` | `tests/buttons.test.ts` |
| Fiyat düzeyi | `core/prices.ts`, `sim/money/prices.ts` | `tests/prices.test.ts` |
| Bir şeyi **çıkarmak** | Verisini (`world/`) sil. Kuralı (`sim/`) da kalkıyorsa `sim/engine.ts` içindeki çağrısını, `sim/services.ts` içindeki adını ve `scripts/social-engine/build.mjs: LATE` satırını da sil. Kayıttaki alan **silinmez**, yalnız okunmaz olur | Bütün sınamalar |

Yeni bir `.ts` dosyası ilk ekranda gerekmiyorsa `build.mjs: LATE` listesine de yazılır; yoksa açılışı ağırlaştırır (sınır 450 KB, bugün 289 KB).
