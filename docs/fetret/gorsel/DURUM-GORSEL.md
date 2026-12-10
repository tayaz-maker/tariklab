# FETRET · Kol B durumu (görsel tasarım, harita, arayüz)

Kol B'nin durum kaydı. `docs/fetret/DURUM.md` motor ve içerik kolunundur; Kol B oraya yazmaz.
Her PR yalnız kendi bölümünü günceller.

## Tasarım sistemi (#372, PR-2a)

| İş | Dosya | Durum |
|---|---|---|
| Tasarım jetonları, temel sınıflar, şehzade desenleri | `public/games/fetret/tasarim/` | Oyuna henüz bağlı değil |
| Yazı tipleri (Spectral, Cormorant Garamond; OFL, kendi sunucumuzda) | `varlik/yazi/` | TR ve PL harf testi geçiyor |
| Arayüz simgeleri (89), sancaklar (21), süsler (4), dokular (4) | `varlik/ikon/`, `simge/`, `sus/`, `doku/` | Grok sürümleriyle karşılaştırıldı (K-117) |
| Önizleme sayfası ve testler | `onizleme/tasarim.html`, `scripts/fetret-tasarim*.mjs` | Tarayıcı testi CI'a eklenmedi (iş akışı değişikliği proje sahibinde) |
| Merkezî varlık kaydı | `docs/ip/ASSET_REGISTER.csv`, `docs/fetret/IHTILAL_ARCHIVE_CONTINUITY_2026-10-20.json` | A004 güncellendi, A027-A030 eklendi; IHTILAL arşiv testi süreklilik kaydıyla (Racon'daki gibi) |

## Görseller (#374)

| İş | Dosya | Durum |
|---|---|---|
| Grok görsellerinin denetimi ve WebP dönüşümü | `docs/fetret/gorsel/`, `varlik/portre`, `olay` | İki tur denetim (batch 1-34; PARTİ 7 ve `ffc02ebc`). 100 görsel geçti ve dönüştürüldü: 69 portre, 31 olay, 269 dosya |
| PARTİ 8 portreleri (`06a7785f`) | `docs/fetret/gorsel/DENETIM.md`, `varlik/portre` | 9 portre denetlendi: 6 geçti ve dönüştürüldü (18 dosya; portre toplamı 75), 3 portre sonraki partiye (tek satırlık düzeltmeler yazılı) |
| PARTİ 8 (Grok'a gidecek) | `docs/fetret/gorsel/DENETIM.md` | 24 dosya, metin hazır; `kr.musa_culus` Fable'ın tarih denetimini bekliyor; kapak PARTİ 8'de, og kapaktan kırpılacak |
| Ham klasör ile dönüştürülmüş set | `docs/fetret/gorsel/DENETIM.md` | Fazla dosya 0, eksik boy 0, eski hamdan üretilmiş dosya 0; dönüştürülmeyen 26 boyalı görselin her birinin nedeni yazılı |
| Kontak sayfaları | `docs/fetret/gorsel/kontak/portreler.png`, `olaylar.png`, `parti9.jpg` | Yenilendi; rozetler `denetim.json`'dan |
| Merkezî varlık kaydı | `docs/ip/ASSET_REGISTER.csv` (A031) | 269 görsel ve kaynak kaydı; süreklilik kaydındaki `currentSha256` güncellendi |
| İkinci ham parti (PR #379, `varlik/ham2/`) | `varlik/menu`, `sahne`, `son`; `docs/fetret/gorsel/DENETIM.md` | PARTİ 9 tek geçişte denetlendi: 12 geçti ve dönüştürüldü (24 dosya; A033). PARTİ 10 (5 dosya): 3 geçti ve dönüştürüldü (6 dosya), `sahne.suleyman_edirne` ve `sahne.mehmed_amasya` yeniden çizime (cümleler DENETIM.md'de). Son görselleri arayüz v2'nin oyun sonu penceresinde |

## Harita sürüm 2 (#377)

| İş | Dosya | Durum |
|---|---|---|
| Harita sürüm 2 (`?harita=v2`; sürüm 1'e dek `?v2=1`) | `arayuz/harita-v2.*`, `veri/harita-v2.json` | PR-2b (K-118); komşuluk ve alan testi, tarayıcı testi (etiket çakışması 0), ölçüm `docs/fetret/gorsel/harita/` (kaydırma, çimdik, teker 60 fps; 4 kat yavaş işlemci); Fable'ın tarih denetimi (14 madde) uygulandı (K-119): yaklaşık sınırlar kesik-noktalı, kaydı olmayan yerler "?", notlar ve kaynaklar `veri/harita-v2-tarih.json` ve açılır lejantta; ekran görüntüleri `docs/fetret/gorsel/harita/tarih-*.jpg`. Varlık kaydı A006 notu ve A032 |

## Arayüz sürüm 2

| İş | Dosya | Durum |
|---|---|---|
| Arayüz kabuğu: üst çubuk ve HUD portresi, senaryo ve şehzade seçimi, olay penceresi, ipucu sistemi, alt çekmece, sekmeler, v3 harita | `arayuz/v2/` (ayrı sayfa) | Sürüm 1'den beri varsayılan (K-120): eski sayfa bayraksız ziyareti buraya yollar, eski arayüz `?v2=0` ile. Sürüm 2'de (8 Aralık) işler düğmeyle yapılıyor, bütün paneller dolu; kayıt (üç yuva, otomatik kayıt, açılış ekranından yükleme) ve anlatıcı var. Sözleşme ve sapmalar: `docs/fetret/gorsel/ARAYUZ-V2.md` |
| Durum bağdaştırıcısı (durumu okuyan tek dosya) | `arayuz/v2/durum-adaptoru.js` | Bugünkü motorla ve motor yığınıyla (`e34b29f2`) çalışıyor; 20 test iki motorda da geçiyor |
| Başlangıç akışı (Senaryo seç → Şehzade seç → Başla) ve `senaryo.json` | `arayuz/v2/secim.js`, `arayuz/v2/senaryo.json` | Motorun senaryosuna bağlandı (PR #393/#394): ad, açıklama, Sıkı/Esnek akış seçimi, rozet ve zafer oranı, kısa özet, tarih özeti, saray dilinde tanıtım; Divan kartında motorun karar sözü. Motor senaryo vermezse senaryo.json'daki ad ve açıklama; yer tutucu yok (ARAYUZ-V2.md §10) |
| Divan karar kartları (sade başlık, tek satır etki, bedel, "Eski adı") | `arayuz/v2/sekme.js`, `arayuz/v2/metin.js` | Kuruldu; salt okunur (ARAYUZ-V2.md §11) |
| Mobil test matrisi (9 boy + incelemeden 568x320 ve 480x320, × 6 durum + 2 yük durumu; davranış denetimleri) | `scripts/fetret-mobil-matris.mjs` | İki motorda da 66/66 durum ve 2 yük durumu temiz, davranış denetimleri geçiyor; öz sınama 12/12. Çok ajanlı incelemenin 16 bulgusu ve iki doğrulama turunun 11 + 10 bulgusu ve dördüncü turun 4 ipucu bulgusu (artı dokunmatikte açık kalan ipucu) düzeltildi; açık kalanlar ARAYUZ-V2.md §8.3'te. Sürüm 3'ten beri `--dil tr|en|pl` ve CI'da üç dilde (`fetret-quality.yml`, `mobile` işi) |
| Bağlama (eski arayüzün yerine) ve Fable'ın panellerini şıklaştırma | — | Motor yığını main'e birleşince |

## Sürüm 3 (dal `fetret/surum-3`): nerede kaldım

Son güncelleme: 9 Aralık 2026 (Faz B ve Faz C parça 1 yayında, PR #412; kart çevirisi 391/391, PR #413; motor cümleleri, Faz D). Görev: dil (Faz A), içerik (Faz B), içerik çevirisi (Faz C), motor cümleleri (Faz D). Tek oturum, alt ajan yok.

| Faz | Durum |
|---|---|
| A. Arayüz dili | **Yayında (PR #411, canlıda doğrulandı).** Tek sözlük: `arayuz/v2`'nin ~270 satır içi dizgisi ve `metin.js`'in 173 anahtarı `dil/tr|en|pl.json`'a taşındı (797'şer anahtar, `sozlukSorunlari` boş); `metin.js` yalnız köprü. Dil seçici açılış ekranında ve Menü > Ayarlar'da (`dil-secici.js`), tercih `tariklab.fetret.dil`, `?dil=` çalışıyor, `<html lang>` güncelleniyor, dil değişince oyun aynı yerden sürüyor. EN/PL arayüz çevirisi (Lehçe çoğullar one/few/many/other). Harita yazıları (Güçler, il kartı, lejant, kipler) sözlükte. İçerik katmanı `veri/ceviri/en|pl.json`: senaryolar, zorluklar, makamlar, özellikler, siyasetler, hizipler, 48 hedef, kişi/il adları (kayıttaki `ad.en|pl`). Anlatıcı dili taşıyor (istem ve motor denetimi dile göre). Yazı tiplerinde Lehçe harfler tam (yedek gerekmedi). Testler: `arayuz/v2`'de Türkçe sabit taraması, içerik katmanı testi, anlatı dili testleri; mobil matris `--dil` ile üç dilde. Ekran görüntüleri `surum-3/` (üç dil × 390x844 ve 1440x900; seçim ve karar). Bilinen eksik: motorun günlük/haber/döküm cümleleri Türkçe; kartlar Faz C'ye dek Türkçe |
| PARTİ 20 (ham12, PR #410; 10 Aralık) | **Çevrildi, bağlandı.** Dokuz yeniden çizim denetimden geçti (filigran yok; Grok Imagine, 2026-12-09, SuperGrok hesabı). Altı simge (`gemi`, `entrika`, `miras`, `piyade`, `suvari`, `ulak`) takımın sonuna eklendi (41 simge; zemin saydam, küçük boy takım yeniden türetildi): `entrika` Entrika sekmesinde ve tertip işlerinde, `piyade` asker toplama işlerinde, `suvari` akında, `ulak` elçi işinde; `gemi` ve `miras`ı isteyen ekran yok (takımda hazır). `banner.ayarlar` Ayarlar penceresinin, `banner.harita` İller panelinin (haritayı süren panel; ayrı bir Harita paneli yok) başlığında; ikisi kırpılmadan 960x320, `@sm` ve 2x ekran için `@2x` (1920x640, 139 ve 142 KB). `tip.yeniceri.2` tip portresi oldu (`scripts/fetret-ham12-donustur.py`); `donusmeyen` boş, yeniçeri tipi üç çeşit. `varlik/arayuz` bütçesi 600 → 1100 KB (iki `@2x` yüzünden). Ayrıntı: `surum-2/ARAYUZ-DENETIM.md` §9 |
| Küçük işler | `portre_esleme.json` `donusmeyen` boş (PARTİ 20'ye dek yalnız `tip.yeniceri.2`; test dosyalarla uyuşmayı denetliyor). Mobil matris CI'a eklendi (`fetret-quality.yml` `mobile` işi, tr/en/pl) |
| B. İçerik (45 → 90 rastgele olay, 40 kişisel olay, görseller, 300 oyunluk denge) | **Yayında (PR #412).** 85 yeni olay (kart sayısı 391; küme sayımı hedefte, `fetret-kart-denetle` temiz). Her olayın `genel.*` sahnesi var; `genel.hekim` istenen listesinde (üç olay yakın sahneyle). 300 oyun: Süleyman %30, Mehmed %29,3, Musa %13,7, İsa %6 (bantta). `kosulSaglar` hızlandırıldı (sonuç aynı) |
| C. İçerik çevirisi (391 kart, 28 karar sözü, 74 kişi sözü ve tanıtımı, tarihOzeti, sarayTanitimi, epilog, "Tarihte" notları) | **Parça 1 yayında (PR #412):** 28 karar sözü, 74 kişi sözü ve rolü, şehzade tanıtımı / tarih özeti / saray tanıtımı, 7 epilog, 29 tarihî olay (ad, özet, not), 71 kronoloji özeti; dil başına 619 metin. **Kartlar: 391/391 çevrildi** (ilk 20 PR #412'de, kalan 371'i PR #413'te; başlık, anlatı, seçenek, sonuç, zar metni, kaynak notu). `scripts/fetret-kart-ceviri.test.mjs` artık `KART_CEVIRISI_TAM = true`: her kartın EN ve PL çevirisi var, yer tutucular kaynakla aynı. Kart çevirisinin sözlüğü (hitap, unvan, yer ve kişi adları) çevirilerin içinde; yeni kart eklenirse aynı karşılıklar kullanılır ve kart iki dile birlikte girer (test aksi hâlde kırılır). **Bilinen eksik:** harita döşemelerine gömülü yer yazıları Türkçe (motor cümleleri Faz D'de çevrildi) |
| D. Motor cümleleri (günlük, haber, döküm, sonuç) | **Yayında (PR #414).** Motor bu cümleleri `ileti(k, p)` (`motor/ileti.js`) ile yazar: Türkçe `metin` bayt bayt aynı, yanında `m: {k, p}`. 349 `ileti.*` anahtarı (günlük/haber `g.*`, meşruiyet nedeni `n.*`, hata `h.*`, dünya `dunya.*`, oyun sonu `son.*`, döküm `d.sadakat|ekonomi|savas.*`, iç içe adlar `ad.*`) tr/en/pl'de; Türkçe ekler `{x__i|e|in|da|k}`, Lehçe one/few/many/other (1 oddział, 3 oddziały, 5 oddziałów, 22 oddziały). Motorun Türkçe aynası `motor/ileti-sozluk.js` üretilir (`scripts/fetret-ileti-uret.mjs`, testte `--denetle`). Arayüz `iletiCevir` ile gösterir (haber, günlük, hata, sadakat/hazine dökümü, sefer tahmini, entrika ve söz defteri, isyancı adı); anahtar ya da yer tutucu eksikse Türkçeye düşer. Test `scripts/fetret-ileti.test.mjs`: EN ve PL bot oyunlarında bütün günlük satırları, nedenler ve döküm kalemleri Türkçe artığına taranır (≥120 farklı anahtar, her önek). Belirlenim: 48 bot oyununun günlük metni, nedenleri ve sonuçları eski motorla bayt bayt aynı; 300 oyunluk denge çıktısı (şehzade başına 300 oyun, üç kip) eski motorla bayt bayt aynı. **Kalan Türkçe:** vakayiname şablonu (`anlati.js`; Türkçe sözdizimine dayalı, yapay zekâ anlatıcısı dili taşıyor), `tarih.js` sapma metinleri (yalnız eski arayüz), tertip hızı dökümü (v2'de yok), Güçler listesindeki ülke kısa adları ve harita döşemelerindeki yer yazıları (harita verisi; Fable işi, ertelendi) |

## Sürüm 2 (dal `fetret/surum-2`): nerede kaldım

Son güncelleme: 8 Aralık 2026. Yeni oturum buradan devam eder.

**Sürüm 2 yayında (8 Aralık 2026).** İki parça hâlinde ana dala girdi: PR #407 (harita motoru, oyun ekranı, boyalı
simgeler, 88 sahne) ve PR #408 (kırpılmayan karar sahnesi, kapak, ceviz çerçeve ve mühür, otomatik kayıt, bildirim
kuralı, küçük boy simge takımı, Güçler listesi kuralı; main `ee15858c`). Beş fazın hepsi kapandı. Sıradaki iş bu
kolda değil: çeviri öncesi satır içi metinlerin anahtara taşınması (`surum-2/ARAYUZ-DENETIM.md` §7) ve kullanıcının
kararını bekleyen üç konu (harita işaretleri ile boyalı simgelerin üslup farkı, ham9 ceviz çerçeve ve mühür için
veto hakkı, Grok görsellerinin ticari kullanım koşulu).

| Faz | Durum |
|---|---|
| Faz 0 ölçüm | Tamam. `scripts/fetret-harita-perf.mjs`, sonuç `docs/fetret/gorsel/surum-2/faz0-olcum-svg.json`. SVG haritada hareket sırasında kare p95 17,6-18,6 ms (hedefte); donma teker/çimdik BİTİNCE: 112-124 ms uzun görev (yazı ölçümü, zorunlu yerleşim) ve yeniden rasterleme; ilk boyama 2416 ms; 2329 DOM öğesi |
| Faz 1 harita motoru | **Tamam (7 Aralık).** Tuval çizicisi `arayuz/harita-tuval.js` yeni arayüzün varsayılan haritası; SVG harita `?harita=v3` ile dönüş yolu. Ölçüm kapısı geçti (`surum-2/faz1-olcum.json`; 390x844, işlemci 4 kat yavaş, üç tekrar): teker, çimdik ve kaydırmada kare p95 en kötü 16,8 ms, 50 ms üstü uzun görev 0 (bırakıştan sonraki 800 ms dahil), ilk boyama 680 ms, harita DOM öğesi 82 (SVG'de 2329). ham8 denetlendi: 14 süs kullanıldı (`harita-v3/HAM8-DENETIM.md`). Testler: `scripts/fetret-harita-tuval.test.mjs` (8 birim testi), `scripts/fetret-harita-tuval-browser.mjs` (altı ekran boyu, dört şehzade, fare, klavye, dokunma; her görünümde sıfır çakışma). Mimari ve SVG'den ayrıldığı yerler: `harita-v3/README.md` "Tuval haritası" **8 Aralık (kapının sağlamlığı):** ara sıra çıkan 50 ms üstü görevin üç nedeni kapatıldı (resim çözme arka plana alındı; bellek ayırma ve aktarım görünümün değiştiği kareye binmiyor; kare başına en çok dört yeni döşeme). Yeni ölçüm: ilk boyama 696 ms, kare p95 en kötü 16,8 ms, uzun görev 0. Kalan seyrek sıçrama harita çizmeyen taban ölçümünde de var (ölçüm makinesinin gürültüsü); ayrıntı `harita-v3/README.md`, "Seyrek uzun görevlerin kökü" |
| Faz 2 arayüz | **Tamam (8 Aralık).** Oyun ekranı baştan kuruldu: üstte boyalı madalyonlu kaynak çubuğu ve her zaman görünen portre, altta Zaman Çarkı (mevsim madalyonu, tarih, oynat, hız, ilerle, yıl şeridi), sağda sekiz panel (Divan, İller, Saray, Aile, Ordu, Diplomasi, Entrika, Defter; `arayuz/v2/paneller.js`) ve genel pencereler (menü, kaydet-yükle, nasıl oynanır, ayarlar, vakayiname ve anlatıcı, kişi, yeni oyun; `arayuz/v2/pencere.js`). Motorun bütün işleri artık düğmeyle yapılıyor (`A.eylemListesi`, `A.oyna`); bedel düğmenin üstünde. Stil `arayuz/v2/v2-ek.css`. Testler: `fetret-arayuz-v2-browser.mjs` bölüm 3 (iş, paneller, kişi, kaydet-yükle; 1440 ve 390 px), mobil matris 7-8. adımlar. **Sonradan (8 Aralık, öbür oturum):** bildirim kuralı (pencere açıkken balon pencerenin dışındaki boş yerde durur, yer yoksa kuyruğa girer; `kabuk.js` `bildirimAlaniKur`, tarayıcı testi bölüm 4), otomatik kayıt ve açılış ekranından yükleme (`durum-adaptoru.js`, `secim.js`; bölüm 5), açılış kapağı ve dar düzende 4:5 portre (bkz. Faz 4) **Ek (8 Aralık, görsel oturumu):** görsel dilin iki eksik öğesi eklendi (`surum-2/ARAYUZ-DENETIM.md` §5): ortada duran pencerelerde gönyeli ceviz çerçeve (`varlik/arayuz/cerceve.webp`, ham9 `doku.ceviz`'den koddan kuruldu) ve karar ile oyun sonu penceresinin künyesinde mum mühür (`muhur.webp`, ham9 `muhur.2`). Kullanıcının "kullanma" listesi ham7 asıllarını kasteder; ham9'daki altı yeniden çizimden bu ikisi geçti, iki düğme ve ipek doku yine ret. Mobil matris denetçisi kaydırma kabını artık dolgu kutusuyla ölçer ve çerçevenin altında kalan yazıyı ayrıca yakalar (öz sınama 16/16). **Kapanış (8 Aralık, görsel oturumu; `surum-2/ARAYUZ-DENETIM.md` §7):** kayıt görüntüleri alındı (`surum-2/faz2-*.webp`: açılış, karar, bildirim, oyun, panel, kaydet-yükle; 1440x900 ve 390x844) ve **arayüz metinleri donduruldu**: 173 anahtar `arayuz/v2/metin.js`'te, yaklaşık 270 dizgi hâlâ satır içinde (`paneller.js`, `pencere.js`...); çeviriden önce anahtara taşınmaları gerekir. |
| Faz 3 simge | **Tamam (8 Aralık).** ham7 denetlendi (`surum-2/ARAYUZ-DENETIM.md`): 41 simgeden 35'i tek dosyalık takıma çevrildi (`varlik/arayuz/ikonlar.webp`, `tasarim/boyali-ikon.js`), 6'sı reddedildi (düzeltme cümleleri yazılı); 8 başlık resminden 6'sı kullanıldı. Çevirici: `scripts/fetret-arayuz-donustur.mjs`. Sistem emojisi yok. **Denetim eki (8 Aralık, Kol B; `ARAYUZ-DENETIM.md` §6):** 26 px altında silikleşen boyalı simgeler için aynı takımdan küçük boy sürüm türetildi (`ikonlar@kucuk.webp`, `scripts/fetret-simge-kucuk.py`; yeni çizim yok), madalyonda komşu simge taşması giderildi, şehzade kartı oyun ekranıyla aynı boyalı simgelere geçti; emoji taraması birim testi oldu, anlatıcı çıktısında resim karakteri reddediliyor; mobil matris her durumda simge adını, en küçük boyu ve doğru takımı denetliyor |
| Faz 4 görsel | Olay sahneleri ve arayüz takımı tamam. **8 Aralık:** ham6/ham9 `yeniden/` denetlendi (`surum-2/YENIDEN-DENETIM.md`): kullanıcının seçtiği `kapak.3` açılış ekranında (ad üst gökyüzünde, alt soldaki otağın üstünde yazı yok) ve `og.webp` olarak yerinde; `tip.alim.1` ve `tip.sirp.2` portre takımına girdi; deniz canavarı Akdeniz'deki ikinci deniz yılanının yerine geçti (yalnız üç döşeme yeniden pişti); `tahtta-3` madalyonu Sırbistan ve Eflak'ta. Ret: `tip.yeniceri.2` (çağ dışı kıyafet), ham6 `minyatur.tahtta.3` (zambak ve haçlı asa). Dar düzende (telefon, tablet) şehzade kartının portresi artık 4:5 küçük resim (yüz kırpılmıyor). Çevirici: `scripts/fetret-yeniden-donustur.py`. **Karar penceresi (4b):** olay sahnesi artık her ekranda 16:9 ve kırpılmadan görünür (eskiden masaüstünde 3,5:1 şeride kırpılıyordu). Geniş ya da alçak ekranda pencere iki sütun: solda sahne ve anlatı, sağda seçenekler (ilk seçenek kaydırmadan görünür); dik telefonda ve dik tablette sahne üstte tam genişlikte. Sahne gelmezse aynı boyda yer tutucu (lacivert zeminde tema simgesi) görünür, pencere zıplamaz. Bütçe: 119 sahnenin hepsi ≤ 180 KB (en büyük 179,7 KB), küçük boy 640x360 (ortalama 37 KB); telefonda küçük boy iner. Kapak adının kontrastı gerçek piksellerle ölçülür (en kötü piksel ≥ 4,39). Denetimler mobil matriste (11 boy) ve arayüz tarayıcı testinde kalıcı |
| Tarih denetimi | Tamam (8 Aralık): pencereli 124 tarihî kartta tarih hatası yok; 11 fark açıklamalı (`docs/fetret/TARIH-DENETIM-SURUM-2.md`, `scripts/fetret-tarih-pencere-denetle.mjs`) |
| Olay sahneleri | Tamam (8 Aralık): ham3, ham6, ham9, ham10, ham11 denetlendi; 88 yeni sahne çevrildi (toplam 119), 306 kartın hepsi bir sahneye bağlandı, yeniden çizim bekleyen sahne kalmadı. Denetim: `surum-2/SAHNE-DENETIM.md`; eşleşme: `KART-GORSEL-ESLESME.md` |
| Faz 5 kapı | Yerelde geçti (8 Aralık): 336 birim testi, lint, kart denetimi, `fetret-browser`, `fetret-anlati-browser`, `fetret-arayuz-v2-browser`, `fetret-harita-tuval-browser`, `fetret-harita-sahip-browser` (16 sahip türü; 3 akış × 4 şehzade = 12 gözlemci oyunu haritayla sonuna dek, hatasız konsol), mobil matris (11 boy × 15 durum, sorun yok), performans kapısı (`surum-2/faz5-olcum.json`: ilk boyama 648 ms, harita hazır 4,6 s yavaş 4G'de, kare p95 18,5 ms, 50 ms üstü uzun görev 0, harita DOM 82). Aynı makinede önceki commit de aynı kare sürelerini verdi: arayüz haritayı yavaşlatmadı. **İkinci yayın (8 Aralık akşamı; ilk yayın PR #407'den sonraki işler):** kapı son dal başında baştan koştu ve geçti: 366 birim testi, eslint, `npm run lint` (0 hata), `tsc`, kart, sahne tablosu, kronoloji ve yerleşim denetimleri; dokuz tarayıcı testi (`fetret-browser`, `harita-v3`, `harita-tuval`, `harita-sahip`, `zaman-carki`, `anlati`, `tasarim`, `harita-v2`, `arayuz-v2`); mobil matris 11 boy × 15 durum + 2 yük durumu, öz sınama 23/23 (yeni kalıcı denetim: Güçler listesi açılışta haritayı örtmez, `surum-2/ARAYUZ-DENETIM.md` §8); 120 gözlemci oyunu hatasız; performans kapısı (`surum-2/faz5-olcum.json` yenilendi: ilk boyama 696 ms, harita hazır 5,3 s yavaş 4G'de, kare p95 16,8 ms, en uzun kare 16,8 ms, 50 ms üstü uzun görev 0, harita DOM 82; uzun görev düzeltmelerinden sonra en uzun kare 50 ms'den 16,8 ms'ye indi). PARTİ 19'un (ham11) 12 sahnesi hafif tarih denetiminden geçti: ateşli silah, Gotik yapı, Batı arması, klasik dönem kubbe ve minaresi yok. **Yayınlandı (8 Aralık 2026):** PR #408 CI'da 37 denetimin hepsi yeşilken birleştirildi (main `ee15858c`); ana dalda `ci`, `tc-job-start-outcome` ve `Boardworld quality` yeşil, Cloudflare aynı commit'i yayınladı. Canlı doğrulama temiz: yeni dosyalar yerinde (harita sabiti, küçük boy simge takımı, çerçeve, mühür, kapak, paylaşım kartı); `/oyna/fetret` 1440x900 ve 390x844'te açılış ekranıyla açılıyor; `/games/fetret/` görünür düğmelerle iki akış (1440x900 Mehmed, Tarihî; 390x844 İsa, Alternatif: 16:9 sahne kırpılmadan, Güçler listesi kurala uygun, gün ilerliyor, otomatik kayıt açılış ekranından yükleniyor); 4 şehzade × 3 senaryo = 12 oyun botla sonuna dek, harita her denetimde duruldu, yatay taşma ve konsol hatası yok |

Tuval çizicisi, başlangıçtaki tasarım kararlarından üç yerde ayrıldı (nedenleri ölçümden):

- **Her karede yeniden çizim yok.** Hareket boyunca yalnız CSS dönüşümü uygulanır; tuvaller görünüm durulunca ekran
  dışında dilim dilim çizilip tek adımda öne alınır: hareket sırasında ana iş parçacığında çizim yapılmaz, kare
  süresi aygıtın çizim hızına bağlı kalmaz.
- **Döşemeler `<img>` öğeleridir** (`createImageBitmap` ve tuvale basma yok): çözme ve boyama tarayıcının arka iş
  parçacıklarında kalır. Görünen tuvaller `bitmaprenderer` bağlamıdır; görünen bir 2D tuval yazılımla derleyen
  tarayıcıda her karede baştan kopyalanıyordu (kare başına ~10 ms).
- **İl seçimi gizli kimlik ızgarasından değil** yol içi sınamasından (`isPointInPath`) yapılır: tıklama başına
  yalnız il yolları sınanır, ızgara belleği ve piksel okuma gerekmez.

Aynı kalanlar: siyasi katman ayrı tuvalde ve `multiply` ile; yazı kutuları pişirilmiş harf genişliklerinden (ölçüm
yok), çakışma çözümü salt aritmetik; klavye ve ipucu için görünmez `[data-il]` düğmeleri; mantık yardımcıları
`harita-v3-guc.js`'ten.

### Grok teslimleri (7 Aralık)

| Ham | Çekme isteği | İçerik | Durum |
|---|---|---|---|
| ham3 | #402 | PARTİ 11, 50 olay sahnesi | Denetlendi: 43 çevrildi, 4'ü ham9'daki düzeltmeyle değişti, 3 yeniden çizim |
| ham6 | #401 | PARTİ 14, 14 olay sahnesi; `yeniden/` 8 dosya | Sahneler denetlendi: 10 çevrildi. `yeniden/` denetlendi (8 Aralık): `kapak.3`, `tip.alim.1`, `tip.sirp.2`, `hayvan.deniz.1` çevrildi; `tip.yeniceri.2` ve `minyatur.tahtta.3` ret; `kapak.1`, `kapak.2` kullanılmadı (`surum-2/YENIDEN-DENETIM.md`) |
| ham7 | #400 | Arayüz takımı, 73 dosya | Denetlendi (8 Aralık): 35 simge, 6 başlık resmi, 1 ayraç ve 1 köşe süsü çevrildi; 6 simge ve 2 başlık resmi reddedildi. Dosya dosya: `surum-2/ARAYUZ-DENETIM.md` |
| ham8 | #403 | PARTİ 16, 36 harita süsü | Denetlendi (Faz 1): 14 kullanıldı, 9 geçti ama yedekte, 9 denetimden geçmedi; **kullanılmayan 4 (kullanıcı talimatı): `dag.kume.5`, `dag.kume.7`, `dalga.kume.8`, `sehir.han.2`**. Dosya dosya: `harita-v3/HAM8-DENETIM.md` |
| ham9 | #404 | PARTİ 17, 15 düzeltme (7 sahne, 6 arayüz parçası, `yeniden/` 2) | Sahneler denetlendi: 3 çevrildi, 3 yeniden çizim, `genel.yangin` yerine ham10'daki kullanıldı. `yeniden/`: `minyatur.tahtta.3` madalyon oldu (`tahtta-3`), `kapak.2` kullanılmadı |
| ham10 | #405 | PARTİ 18, 24 genel sahne | Denetlendi: 23 çevrildi; `genel.liman_yukleme` kullanılmadı (gemi Viking tarzı, bir hamal Batı kıyafetli) |
| ham12 | #410 | PARTİ 20, 9 arayüz yeniden çizimi (6 simge, 2 başlık resmi, `tip.yeniceri.2`) | Denetlendi (10 Aralık): 9'u da çevrildi ve bağlandı. Çeviriciler: `scripts/fetret-arayuz-donustur.mjs --ham12`, `scripts/fetret-ham12-donustur.py` |
| ham11 | #406 | PARTİ 19, 12 düzeltilmiş sahne | Denetlendi (8 Aralık): 12'si de çevrildi (9 yeni sahne, 3 yerine geçen çizim); 16 kartın eşleşmesi düzeltildi. Çevirici: `scripts/fetret-sahne-donustur.mjs` |

Ham dallar ve bu çekme istekleri birleştirilmez; yalnız çevrilmiş dosyalar `varlik/` altına girer.

Yeniden çizim bekleyen olay sahnesi kalmadı: sekiz sahne ve `genel.kusatma` ham11'de geldi, geçti
(`surum-2/SAHNE-DENETIM.md` §6).

Kapak: kullanıcı ham6 `yeniden/kapak.3`'ü seçti (sürüm 2 ana planı); `varlik/kapak/` altında yerinde.

### Faz 2 kapsamı (kullanıcının ek notu, 7 Aralık)

Canlı sürümde (sürüm 1) bilinen eksikler; hepsi Faz 2'ye girer:

1. **Bildirim ile il kartı (telefon, 390x844).** Bildirim balonu il kartının üst satırını örtüyordu. **Düzeltildi:**
   ipucu sayfası açıkken balonlar sayfanın üst kenarının üstüne çıkar (`ipucu.js` `--v2-sayfa-yukseklik`, `v2.css`
   `.v2-bildirimler`); mobil matriste davranış denetimi var. Yeni arayüz parçalarında da kural: bildirim ile alttan açılan
   sayfa birbirini kapatmaz.
2. **Divan kartları salt okunurdu.** **Düzeltildi (8 Aralık):** her iş bir düğme (`paneller.js`, `A.oyna`); bedeli
   (Divan Gücü, akçe) düğmenin üstünde, açıklaması ipucunda.
3. **On panelden yedisi boştu.** **Düzeltildi:** İller, Saray, Aile, Ordu, Diplomasi, Entrika, Defter dolu.
4. **Kayıt yoktu.** **Düzeltildi:** Menü → Kaydet ve yükle (üç yuva; motorun `yuvayaKaydet`/`yuvadanYukle`).
5. **Anlatıcı yoktu.** **Düzeltildi:** Menü → Vakayiname; her yıl bölümünde "Anlatıcıya yazdır" (`/api/ai/fetret`;
   kapalıysa vakanüvisin hazır metni kalır ve neden söylenir).
6. **"Nasıl oynanır" penceresi yoktu.** **Düzeltildi:** Menü → Nasıl oynanır (yedi kısa madde).
7. **Bildirim balonu karar penceresinin altını örtüyordu.** **Düzeltildi (plandaki (e) kuralı):** bir pencere açıkken
   balonlar pencerenin DIŞINDAKİ boş yerde durur (yanında; yer yoksa altında ya da üstünde); hiç yer yoksa kuyruğa
   girer ve pencere kapanınca gösterilir (`kabuk.js` `bildirimAlaniKur`, `v2-ek.css` `.v2-bildirimler[data-yer]`).
   Tarayıcı testi 1920x1080, 1440x900, 1024x768, 768x1024 ve 390x844'te balonun pencereyle kesişmediğini ölçer.
   **Ek (8 Aralık, sahneli geniş pencereyle ortaya çıkan iki gizli kusur):** üst çubuğun boyu ölçülünce pencere yer
   değiştiriyor ama balon alanı eski yerinde kalıyordu (artık çubuk boyu değişince yeniden ölçülür); pencere açıkken
   sığmayan yeni balon görünen eskisini siliyordu (artık yenisi kuyrukta bekler, hiçbir balon okunmadan kaybolmaz).
   Sahneli karar penceresi 70rem genişliğindedir: yanında balona yer ancak 1900 px ve üstünde kalır.
8. **Kayıt elle yapılıyordu, sayfa kapanınca oyun gidiyordu.** **Düzeltildi:** her karar, iş ve mevsim sonunda otomatik
   kayıt yazılır (yuvalara dokunmaz, oyun bitince silinir); açılış ekranında "Kayıtlı oyunlar" bölümü otomatik kaydı
   ("Kaldığın yerden sürdür") ve dolu yuvaları listeler.

Sürüm 2'de bilinen sınırlar (hata değil, sonraki iş):

- Dik tablette (768x1024) harita kabın tamamını doldurmaz; üstte ve altta ceviz masa görünür (tuval çizicisi haritanın
  en-boy oranını korur). İkinci yayından önce incelendi ve bilerek bırakıldı: bölmeyi dolduracak yakınlık (yaklaşık 2,2
  kat) rakip payitahtı ekranın dışına iter (`surum-2/ARAYUZ-DENETIM.md` §8). Aynı incelemede asıl kusur giderildi: dar
  bölmede açık başlayan Güçler listesi harita bölmesinin eninin %41'ini örtüyordu; artık bölme 640x480'den küçükse kapalı başlar.
- ~~Reddedilen altı simgenin (gemi, entrika, miras, piyade, suvari, ulak) yerinde yakın anlamlı boyalı simge ya da çizgi
  simge duruyor.~~ PARTİ 20'de (ham12) yeniden çizildi, takıma eklendi (`ARAYUZ-DENETIM.md` §9).
- ~~`tip.yeniceri.2` yeniden çizimi çağ dışı kıyafet yüzünden reddedildi; yeniçeri tipi iki çeşitle kalır.~~ PARTİ 20'deki çizim (düz ak börk, koyu sade kaftan) geçti; yeniçeri tipi üç çeşit.
- ~~Veri koluna not: `donusmeyen` listesi eski.~~ Sürüm 3'te düzeltildi: liste yalnız `tip.yeniceri.2`; `fetret-motor-karakter.test.mjs` listenin dosyalarla uyuştuğunu denetler.
- Paylaşım kartı `og.webp` WebP'dir (plandaki biçim); WebP göstermeyen bir önizleyici çıkarsa aynı kırpımdan JPEG üretmek tek satırlık iştir (`scripts/fetret-yeniden-donustur.py`).

Faz 5'ten önce: `data/kronoloji.json` ile Tarihî Senaryo olay/karar tarihlerinin hafif denetimi.

## Kural

Motor yığını (#357 ve sonrası) birleşene dek `arayuz/` ve `stil.css` altındaki var olan dosyalara dokunulmaz.

### Ek not (8 Aralık 2026): iki oturum, tek dal

- Faz 1'i iki oturum ayrı ayrı yazdı (yerel masaüstü oturumu ve bulut oturumu). Dalda bulut oturumunun sürümü durur
  (daha ileride: kara süsleri, 6 boy testi, 79 sahne). Yerel sürüm itilmedi; yalnız yerel `yedek/tuval-yerel`
  dalında duruyor ve gerek kalmadı.
- Yerel oturumdan eklenenler: `HEDEF_KARE_MS` 11 → 8 (macOS + SwiftShader'da en kötü tekrar kare p95 33 ms çıkıyordu;
  8 ile 18,7 ms, uzun görev 0) ve `scripts/fetret-harita-sahip-browser.mjs` (yayın kapısı: 16 sahip türü × 5 kip × 18
  il kartı, sonra her akış × her şehzade 12 bot oyunu haritayla sonuna kadar).
- PARTİ 19 geldi: `ham11/`, PR #406, dal `assets/fetret-gorseller-11`, 12 sahne (genel.iddiaci, genel.kusatma,
  genel.liman_yukleme, kr.ali_pasa_halefi, kr.izmirin_alinmasi, kr.mehmed_bursaya_girer, kr.mehmed_musa_anlasmasi,
  kr.musa_ilk_destekciler, kr.rehineler, kr.son_gecis, kr.suleyman_bursada, kr.suleyman_rumeliye_doner). Eski
  karşılıklarının yerine çevrilecek; geçici eşleşmeler, KART-GORSEL-ESLESME.md ve SAHNE-DENETIM.md güncellenecek. Ham PR
  birleşmez.
- Dala itmeden önce her seferinde `git fetch` ve yeniden tabanlama: iki oturum aynı dala yazabiliyor.
