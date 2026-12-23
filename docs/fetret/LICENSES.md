# FETRET — Lisanslar ve Kaynak Varlıklar

Kural (brief Bölüm 2.2): oyunda kullanılan her yazı tipi, simge, görsel ve veri açık lisanslı
(OFL, CC0, MIT, kamu malı) ya da özgün olmalıdır. Başka oyunlardan hiçbir varlık alınmaz.
Bu dosya her yeni varlıkla birlikte güncellenir.

## 1. Depoda bulunanlar

Yollar `public/games/fetret/` klasörüne göredir.

| Varlık | Kaynak | Lisans | Not |
|---|---|---|---|
| Oyun kodu (`public/games/fetret/motor`, `arayuz`, `stil.css`) | TarikLab, özgün | Depo lisansı (`LICENSE`) | Üçüncü taraf kitaplık yok; derleme adımı yok |
| Harita geometrisi (`veri/harita.json`) | Özgün; `scripts/fetret-harita-uret.mjs` içinde elle girilmiş noktalardan üretiliyor | Depo lisansı | Dış veri seti kullanılmıyor |
| Harita sürüm 2 geometrisi (`veri/harita-v2.json`, `?harita=v2` bayrağıyla; sürüm 1'e dek `?v2=1`) | Kıyı, ada, göl, nehir ve sıradağ alanları: [Natural Earth](https://www.naturalearthdata.com/) 1:10m fiziksel vektörleri (`nvkelso/natural-earth-vector@ca96624a`); il ve ülke bölüşümü `veri/harita.json`'dan. Üretici: `scripts/fetret-harita-v2-uret.py` | Natural Earth: kamu malı; türetilen dosya depo lisansı | İzdüşürüldü, sadeleştirildi, boğazlar okunurluk için genişletildi; iç sınırlar elle çizim görünümü için hafifçe kıvrıldı. Varlık kaydı A032 (`docs/ip/ASSET_REGISTER.csv`, §5) |
| Harita sürüm 3 atlas katmanı (`veri/harita-v3.json`, `varlik/harita/zemin*.webp`, `arayuz/harita-v3*.js`; sürüm 1'den beri varsayılan harita) | Kıyı, göl ve nehirler: Natural Earth 1:10m (A032 ile aynı kopya) ve `veri/harita-v2.json`'un oyun alanları; sıradağ, orman, ek göl, nehir yatakları, limanlar, rumbalar ve güç renkleri üreticide elle yerleştirildi. Parşömen Grok'un `harita.zemin.2` sayfasıdır (§1.4); deniz yıkaması, dağ gölgesi ve kenar kararması onun üstüne koddan basılır. Çerçeve, bayraklar, sancak direkleri ve İstanbul vinyeti kodla çizildi. Üretici: `scripts/fetret-harita-v3-uret.py` | Natural Earth: kamu malı; çizim depo lisansı; Grok parçaları §1.4 | Portolan ve minyatür geleneğinden esinli özgün çizim; hiçbir tarihî harita, oyun görseli ya da yazı tipi kopyalanmadı veya izlenmedi. Varlık kaydı A034 (§5; #374 A033'ü kullandığı için yeniden numaralandı) |
| Düz harita döşemeleri (`varlik/harita/doseme/*/*.webp`, `varlik/harita/onizleme.webp`) ve işaret atlası (`varlik/harita/isaret.webp`, `veri/harita-tuval.json`); ekran kartı olmayan aygıtta `arayuz/harita-tuval.js` bunları çizer | Döşemeler ve önizleme alttaki satırdaki verilerden boyandı (`scripts/fetret-arazi/disari.py`); işaret atlası harita sürüm 3'ün şehir ve sur simgelerinden (`scripts/fetret-harita-pisir.mjs`) | Alttaki satırla aynı; işaret atlası depo lisansı | 512 px WebP, iki yakınlık düzeyi. 22 Aralık 2026'dan önceki döşemeler SVG haritadan pişirilmişti ve Grok parşömenini taşıyordu; artık taşımaz. Varlık kaydı A038 (§5) |
| Kabartma haritası (`varlik/harita/kabartma/*/*.webp`, `varlik/harita/renk.webp`, `varlik/harita/deniz.webp`, `varlik/harita/yukseklik.webp`, `varlik/harita/kiyi.webp`, `veri/harita-kabartma.json`; WebGL çizicisi `arayuz/kabartma/`, varsayılan harita) ve `veri/harita-v2.json`'un araziye oturtulan sınırları | Yükseklik ve deniz derinliği: [AWS Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) (Mapzen/Tilezen Joerd). Arazi örtüsü: [ESA WorldCover 2021 v200](https://esa-worldcover.org/). Kıyı, göl, büyük nehirlerin yatağı: Natural Earth 1:10m (kamu malı). Işık, renk, ağaç ve deniz koddan boyandı: `scripts/fetret-arazi/` | WorldCover: CC BY 4.0. Terrain Tiles: açık veri, kaynak gösterilir. Türetilen resimler depo lisansı; atıf satırları korunur | Atıf (oyunda "Sınırlar yaklaşıktır" notunun altında yazar): "© ESA WorldCover project / Contains modified Copernicus Sentinel data (2021) processed by ESA WorldCover consortium"; "Europe terrain data produced using Copernicus data and information funded by the European Union - EU-DEM layers"; "Austria terrain data © offene Daten Österreichs – Digitales Geländemodell (DGM) Österreich"; "Global ETOPO1 terrain data U.S. National Oceanic and Atmospheric Administration"; "global GMTED2010 and SRTM terrain data courtesy of the U.S. Geological Survey". Değişiklikler: izdüşürüldü, örneklendi, boyandı, bugünün baraj gölleri silindi. Varlık kaydı A041 (§5) |
| Şehzade seçimindeki küçük harita (`veri/harita-secim.json`) | `scripts/fetret-secim-harita-uret.py`, oyunun kendi haritasından (`veri/harita-tuval.json` illeri, `veri/harita-kabartma.json` kıyısı) sadeleştirilerek üretiliyor | Kaynağıyla aynı: Natural Earth (kamu malı) ve kendi il bölümümüz | Yeni dış veri yok |
| Şehir, kale, ordugâh ve asker maketleri (`arayuz/kabartma/maket.js`) | Özgün; geometri kodla kurulur, dosya ya da resim yok | Depo lisansı | — |
| `public/vendor/earcut/earcut-3.2.3.min.mjs` (çokgenleri üçgenlere böler; yalnız kabartma haritası yükler) | [mapbox/earcut](https://github.com/mapbox/earcut) 3.2.3 npm paketi, esbuild ile tek dosyaya derlendi | ISC (metni yanında: `LICENSE`) | Değiştirilmedi. Varlık kaydı A042 (§5) |
| Eski arayüz simgeleri (`arayuz/parcalar.js` içinde) | Özgün satır içi SVG | Depo lisansı | Aşama 3a'da yeni simge kümesine geçilir |
| Olay kartı metinleri, oyun verisi | Özgün | Depo lisansı | |

### 1.1 Yazı tipleri (Aşama 2a)

Kendi sunucumuzda barındırılır (`varlik/yazi/`); dışarıdan yazı tipi isteği yapılmaz. Kaynak: google/fonts deposu,
işleme `ea38d571f5afd617cab890d5e86377c75ced3e99`. Dosyalar Latin ve Latin Genişletilmiş-A alt kümesine daraltıldı,
ipuçları (hinting) çıkarıldı; bu yüzden **değiştirilmiş sürümlerdir**. Dört lisans metninde de Ayrılmış Yazı Tipi Adı
(Reserved Font Name) bildirimi yoktur; yazı tiplerinin adı değiştirilmedi. Arayüz v2 yalnız Alegreya ile Alegreya Sans'ı
indirir (K-142); Spectral ile Cormorant Garamond eski arayüzde (`?v2=0`) ve paylaşım görselinde kullanılır. Yeniden üretim: `scripts/fetret-yazi-uret.py`
(kaynak adresleri ve SHA-256 değerleri betiğin içinde). Türkçe ve Lehçe harf denetimi: `scripts/fetret-tasarim.test.mjs`.

| Dosya | Yazı tipi | Kaynak dosya, sürüm | Lisans |
|---|---|---|---|
| `varlik/yazi/alegreya-400.woff2` | Alegreya 400 (Juan Pablo del Peral, Huerta Tipográfica; © 2011 The Alegreya Project Authors) | `ofl/alegreya/Alegreya[wght].ttf`, 2.009; wght=400 durağan örnek; kullanılmayan üslup takımları çıkarıldı | SIL Open Font License 1.1 (`varlik/yazi/OFL-Alegreya.txt`) |
| `varlik/yazi/alegreya-400-italik.woff2` | Alegreya 400 italik | `ofl/alegreya/Alegreya-Italic[wght].ttf`, 2.009; wght=400 durağan örnek | SIL Open Font License 1.1 (`varlik/yazi/OFL-Alegreya.txt`) |
| `varlik/yazi/alegreya-700.woff2` | Alegreya 700 | `ofl/alegreya/Alegreya[wght].ttf`, 2.009; wght=700 durağan örnek | SIL Open Font License 1.1 (`varlik/yazi/OFL-Alegreya.txt`) |
| `varlik/yazi/alegreya-sans-400.woff2` | Alegreya Sans 400 (Juan Pablo del Peral, Huerta Tipográfica; © 2013 The Alegreya Sans Project Authors) | `ofl/alegreyasans/AlegreyaSans-Regular.ttf`, 2.004 | SIL Open Font License 1.1 (`varlik/yazi/OFL-AlegreyaSans.txt`) |
| `varlik/yazi/alegreya-sans-500.woff2` | Alegreya Sans 500 | `ofl/alegreyasans/AlegreyaSans-Medium.ttf`, 2.004 | SIL Open Font License 1.1 (`varlik/yazi/OFL-AlegreyaSans.txt`) |
| `varlik/yazi/alegreya-sans-700.woff2` | Alegreya Sans 700 | `ofl/alegreyasans/AlegreyaSans-Bold.ttf`, 2.004 | SIL Open Font License 1.1 (`varlik/yazi/OFL-AlegreyaSans.txt`) |
| `varlik/yazi/OFL-Alegreya.txt`, `varlik/yazi/OFL-AlegreyaSans.txt` | Lisans metinleri | `ofl/alegreya/OFL.txt`, `ofl/alegreyasans/OFL.txt` (yalnız satır sonu boşlukları silindi) | — |
| `varlik/yazi/spectral-400.woff2` | Spectral 400 (Production Type; © 2017 The Spectral Project Authors) | `ofl/spectral/Spectral-Regular.ttf`, 2.005 | SIL Open Font License 1.1 (`varlik/yazi/OFL-Spectral.txt`) |
| `varlik/yazi/spectral-400-italik.woff2` | Spectral 400 italik | `ofl/spectral/Spectral-Italic.ttf`, 2.005 | SIL Open Font License 1.1 (`varlik/yazi/OFL-Spectral.txt`) |
| `varlik/yazi/spectral-600.woff2` | Spectral 600 | `ofl/spectral/Spectral-SemiBold.ttf`, 2.005 | SIL Open Font License 1.1 (`varlik/yazi/OFL-Spectral.txt`) |
| `varlik/yazi/cormorant-garamond-600.woff2` | Cormorant Garamond 600 (Christian Thalmann, Catharsis Fonts; © 2015 The Cormorant Project Authors) | `ofl/cormorantgaramond/CormorantGaramond[wght].ttf`, 4.001; wght=600 durağan örnek | SIL Open Font License 1.1 (`varlik/yazi/OFL-CormorantGaramond.txt`) |
| `varlik/yazi/cormorant-garamond-700.woff2` | Cormorant Garamond 700 | aynı kaynak; wght=700 durağan örnek; `aalt` ve `ss01`-`ss15` üslup takımları çıkarıldı | SIL Open Font License 1.1 (`varlik/yazi/OFL-CormorantGaramond.txt`) |
| `varlik/yazi/OFL-Spectral.txt`, `varlik/yazi/OFL-CormorantGaramond.txt` | Lisans metinleri | `ofl/spectral/OFL.txt`, `ofl/cormorantgaramond/OFL.txt` (bayt bayt kopya) | — |

CSS yığınında adı geçen EB Garamond, Georgia, Palatino gibi adlar yalnız ziyaretçinin aygıtında kuruluysa kullanılır;
bu yazı tipleri depoya konmaz ve indirilmez.

### 1.2 Tasarım sistemi (Aşama 2a)

Aşağıdakilerin hepsi **özgün, bu proje için üretildi**; hiçbir oyunun, simge takımının ya da gerçek armanın kopyası
değildir. Sancak simgeleri oyuna özgü işaretlerdir; tarihî arma iddiası taşımaz. Lisans: depo lisansı (`LICENSE`).

| Dosya | Ne | Nasıl üretildi |
|---|---|---|
| `tasarim/jetonlar.css` | Renk, yazı, boşluk, gölge, hareket jetonları ve `@font-face` tanımları | Özgün, bu proje için üretildi (elle yazıldı) |
| `tasarim/temel.css` | Jetonlarla yazılmış temel bileşen sınıfları | Özgün, bu proje için üretildi (elle yazıldı) |
| `tasarim/gece.css` | Arayüz v2'nin gece teması: koyu mürdüm zemin, varak altını çizgi, belgelerde parşömen; Alegreya `@font-face` tanımları | Özgün, bu proje için üretildi (elle yazıldı) |
| `tasarim/desen.js` | Şehzade desenleri (renk körlüğü için tarama) | Özgün, bu proje için üretildi (elle yazıldı) |
| `tasarim/ikon.js` | Simge, sancak ve süs yardımcıları | Özgün, bu proje için üretildi (elle yazıldı) |
| `tasarim/boyali-ikon.js` | Boyalı simge takımının (`varlik/arayuz/ikonlar.webp`, küçük boyda `ikonlar~kucuk.webp`) yardımcı işlevi ve simge sırası | Özgün, bu proje için üretildi (elle yazıldı) |
| `varlik/ikon/tek/*.svg` | Arayüz simgeleri, her biri ayrı dosya; tam liste ve üç dildeki adları `varlik/ikon/ikonlar.json` | Özgün, bu proje için üretildi: 24 birim ızgarada elle yazılmış SVG yolları |
| `varlik/ikon/ikonlar.json` | Simge kimlikleri, TR/EN/PL adları ve açıklamaları | Özgün, bu proje için üretildi |
| `varlik/ikon/ikonlar.svg` | Tek dosyalık simge kümesi (`<symbol>`) | `scripts/fetret-ikon-derle.mjs` ile `tek/` klasöründen üretilir |
| `varlik/simge/simgeler.json` | Sancak kimlikleri ve TR/EN/PL adları | Özgün, bu proje için üretildi |
| `varlik/simge/sancak.suleyman.svg` | Sancak: hilal | Özgün, bu proje için üretildi |
| `varlik/simge/sancak.mehmed.svg` | Sancak: sekiz köşeli yıldız | Özgün, bu proje için üretildi |
| `varlik/simge/sancak.musa.svg` | Sancak: kılıç | Özgün, bu proje için üretildi |
| `varlik/simge/sancak.isa.svg` | Sancak: kandil | Özgün, bu proje için üretildi |
| `varlik/simge/sancak.bizans.svg` | Sancak: kubbeli yapı | Özgün, bu proje için üretildi |
| `varlik/simge/sancak.venedik.svg` | Sancak: dük başlığı | Özgün, bu proje için üretildi |
| `varlik/simge/sancak.ceneviz.svg` | Sancak: deniz feneri | Özgün, bu proje için üretildi |
| `varlik/simge/sancak.sirp.svg` | Sancak: şövalye miğferi | Özgün, bu proje için üretildi |
| `varlik/simge/sancak.eflak.svg` | Sancak: dağ ve köknarlar | Özgün, bu proje için üretildi |
| `varlik/simge/sancak.macar.svg` | Sancak: üç uçlu sade taç | Özgün, bu proje için üretildi |
| `varlik/simge/sancak.timur.svg` | Sancak: fil | Özgün, bu proje için üretildi |
| `varlik/simge/sancak.karaman.svg` | Sancak: koç boynuzu | Özgün, bu proje için üretildi |
| `varlik/simge/sancak.germiyan.svg` | Sancak: yay ve ok | Özgün, bu proje için üretildi |
| `varlik/simge/sancak.candar.svg` | Sancak: çapa | Özgün, bu proje için üretildi |
| `varlik/simge/sancak.aydin.svg` | Sancak: kadırga | Özgün, bu proje için üretildi |
| `varlik/simge/sancak.saruhan.svg` | Sancak: at başı | Özgün, bu proje için üretildi |
| `varlik/simge/sancak.mentese.svg` | Sancak: balık | Özgün, bu proje için üretildi |
| `varlik/simge/sancak.dulkadir.svg` | Sancak: göçebe çadırı | Özgün, bu proje için üretildi |
| `varlik/simge/sancak.memluk.svg` | Sancak: hurma ağacı | Özgün, bu proje için üretildi |
| `varlik/simge/sancak.trabzon.svg` | Sancak: dalgalar üstünde kıyı kalesi | Özgün, bu proje için üretildi |
| `varlik/simge/sancak.rodos.svg` | Sancak: yaban gülü | Özgün, bu proje için üretildi |
| `varlik/sus/kose-susu.svg` | Panel köşe süsü (tek renk) | Özgün, bu proje için üretildi |
| `varlik/sus/ayrac.svg` | Yatay ayraç (tek renk) | Özgün, bu proje için üretildi |
| `varlik/sus/pusula.svg` | Pusula gülü (tek renk, harfsiz) | Özgün, bu proje için üretildi |
| `varlik/sus/kartus.svg` | Harita başlığı için boş kartuş (tek renk) | Özgün, bu proje için üretildi |
| `varlik/doku/parsomen-acik.webp` | Açık parşömen dokusu, 512x512, kusursuz döşenir | Özgün, bu proje için üretildi: `scripts/fetret-doku-uret.mjs` ile koddan |
| `varlik/doku/parsomen-orta.webp` | Orta parşömen dokusu, 512x512 | Özgün, bu proje için üretildi: `scripts/fetret-doku-uret.mjs` ile koddan |
| `varlik/doku/parsomen-koyu.webp` | Koyu parşömen dokusu, 512x512 | Özgün, bu proje için üretildi: `scripts/fetret-doku-uret.mjs` ile koddan |
| `varlik/doku/deniz.webp` | Deniz dokusu, 512x512 | Özgün, bu proje için üretildi: `scripts/fetret-doku-uret.mjs` ile koddan |

Grok'un aynı adlı ham sancak, süs ve doku sürümleri (PR #367, `varlik/ham/simge`, `varlik/ham/doku`) dosya dosya
karşılaştırıldı ve **hiçbiri kullanılmadı**; gerekçeler `docs/fetret/gorsel/secim.json` dosyasında (K-117).
Karşılaştırma sayfaları (`docs/fetret/gorsel/kontak/`) Grok'un ham dosyalarının görüntüsünü yalnız inceleme için içerir;
oyunda servis edilmez.

### 1.3 Boyalı görseller: portre, olay, kapak, menü, sahne, son (Yol B, Grok ile üretildi)

Kullanıcı (TarikLab) bu proje için Grok Imagine ile üretti; ham dosyalar PR #367'de (`assets/fetret-gorseller`) ve
ikinci parti PR #379'da (`assets/fetret-gorseller-2`, `varlik/ham2/`) durur; bu iki PR birleşmez. Sürüm 2'nin olay
sahneleri PR #402 (`ham3/`, PARTİ 11), #401 (`ham6/`, PARTİ 14), #404 (`ham9/`, PARTİ 17 düzeltmeleri), #405
(`ham10/`, PARTİ 18) ve #406 (`ham11/`, PARTİ 19 düzeltmeleri) dallarında durur; onlar da birleşmez. Buradakiler denetimden geçen ham dosyaların kırpılıp WebP'ye çevrilmiş hâlidir
(`scripts/fetret-gorsel-donustur.py`; ham11 için aynı kurallarla `scripts/fetret-sahne-donustur.mjs`). Her dosyanın ham kaynağı, SHA-256 özeti, kırpma kutusu ve kalitesi
`varlik/gorsel-kaynak.json` dosyasındadır. Denetim: `docs/fetret/gorsel/DENETIM.md`. Sürüm 2 sahnelerinin denetimi:
`docs/fetret/gorsel/surum-2/SAHNE-DENETIM.md`.

| Dosya | İçerik | Kaynak ve kullanım koşulu |
|---|---|---|
| `varlik/portre/*.webp` | 78 portre, her biri üç boyda (768x960, `~sm` 384x480, `~xs` 192x240), 4:5 | Grok ile üretildi (Grok Imagine), üretim tarihi 2026-12-04 (ikisi, `tip.alim.1` ve `tip.sirp.2`, PARTİ 14 yeniden çizimi: PR #401 `ham6/yeniden/`, 2026-12-07; `scripts/fetret-yeniden-donustur.py`. Biri, `tip.yeniceri.2`: PARTİ 20 yeniden çizimi (`ham12/`, PR #410, dal `assets/fetret-gorseller-12`; ham PR birleştirilmez), Grok Imagine, üretim tarihi 2026-12-09, SuperGrok hesabı, filigran yok (DOKUM.json'da dosya dosya `filigran: false`; denetimde köşe izi görülmedi); `scripts/fetret-ham12-donustur.py`). Kullanım koşulları ticari kullanıma izin veriyor mu: **xAI SSS'si ticari kullanıma izin veriyor görünüyor; yazılı doğrulama ve hukukçu görüşü bekliyor; para kazanılmadan önce çözülecek** |
| `varlik/olay/*.webp` | 119 olay resmi (31'i sürüm 1'den, 88'i sürüm 2'de eklendi; üçü ham11'deki yeni çizimle değişti), iki boyda (1280x720, `~sm` 640x360), 16:9 | Grok ile üretildi (Grok Imagine), üretim tarihi 2026-12-04 (sürüm 1) ve 2026-12-07 (sürüm 2: PR #401, #402, #404, #405, #406). Kullanım koşulları ticari kullanıma izin veriyor mu: **xAI SSS'si ticari kullanıma izin veriyor görünüyor; yazılı doğrulama ve hukukçu görüşü bekliyor; para kazanılmadan önce çözülecek** |
| `varlik/kapak/*.webp` | Kapak (`kapak.webp` 1600x900, `kapak~sm.webp` 800x450) ve kapaktan ortadan kırpılan og görseli (`og.webp` 1200x630; üst gökyüzünde oyunun adı ve yılı, `varlik/yazi/` altındaki Cormorant Garamond ile, OFL) | Grok ile üretildi (Grok Imagine), PARTİ 14 yeniden çizimi `kapak.3` (PR #401, `ham6/yeniden/`), üretim tarihi 2026-12-07; kullanıcı üç kapak arasından bunu seçti. `scripts/fetret-yeniden-donustur.py` ile çevrildi (denetim: `docs/fetret/gorsel/surum-2/YENIDEN-DENETIM.md`). Kullanım koşulları ticari kullanıma izin veriyor mu: **xAI SSS'si ticari kullanıma izin veriyor görünüyor; yazılı doğrulama ve hukukçu görüşü bekliyor; para kazanılmadan önce çözülecek** |
| `varlik/menu/*.webp` | Menü arka planı, iki boyda (1280x720, `~sm` 640x360), 16:9 | Grok ile üretildi (Grok Imagine), PARTİ 9 (PR #379), üretim tarihi 2026-12-04. Kullanım koşulları ticari kullanıma izin veriyor mu: **xAI SSS'si ticari kullanıma izin veriyor görünüyor; yazılı doğrulama ve hukukçu görüşü bekliyor; para kazanılmadan önce çözülecek** |
| `varlik/sahne/*.webp` | 2 başlangıç sahnesi (`sahne.musa_germiyan`, `sahne.isa_bursa`), iki boyda (1280x720, `~sm` 640x360), 16:9 | Grok ile üretildi (Grok Imagine), PARTİ 9 ve 10 (PR #379), üretim tarihi 2026-12-04 ve 2026-12-06. Kullanım koşulları ticari kullanıma izin veriyor mu: **xAI SSS'si ticari kullanıma izin veriyor görünüyor; yazılı doğrulama ve hukukçu görüşü bekliyor; para kazanılmadan önce çözülecek** |
| `varlik/son/*.webp` | 12 son sahnesi, iki boyda (1280x720, `~sm` 640x360), 16:9 | Grok ile üretildi (Grok Imagine), PARTİ 9 ve 10 (PR #379), üretim tarihi 2026-12-04 ve 2026-12-06. Kullanım koşulları ticari kullanıma izin veriyor mu: **xAI SSS'si ticari kullanıma izin veriyor görünüyor; yazılı doğrulama ve hukukçu görüşü bekliyor; para kazanılmadan önce çözülecek** |
| `varlik/arayuz/ikonlar.webp` | 41 boyalı simgelik takım (7 sütun, 96 px kare; zemin saydamlaştırıldı, çizgiler koyulaştırıldı) | Grok ile üretildi (Grok Imagine). İlk 35 simge: PARTİ 15 (`ham7/`, PR #400), üretim tarihi 2026-12-07. Son altı simge (`gemi`, `entrika`, `miras`, `piyade`, `suvari`, `ulak`; ham7'de reddedilenlerin yerine): PARTİ 20 yeniden çizimi (`ham12/`, PR #410, dal `assets/fetret-gorseller-12`; ham PR birleştirilmez), Grok Imagine, üretim tarihi 2026-12-09, SuperGrok hesabı, filigran yok (DOKUM.json'da dosya dosya `filigran: false`; denetimde köşe izi görülmedi). `scripts/fetret-arayuz-donustur.mjs` ile dönüştürüldü (denetim: `docs/fetret/gorsel/surum-2/ARAYUZ-DENETIM.md`). Kullanım koşulları ticari kullanıma izin veriyor mu: **xAI SSS'si ticari kullanıma izin veriyor görünüyor; yazılı doğrulama ve hukukçu görüşü bekliyor; para kazanılmadan önce çözülecek** |
| `varlik/arayuz/ikonlar.json` | Takımdaki simgelerin sırası ve ölçüsü | Özgün, araç çıktısı |
| `varlik/arayuz/banner.*.webp` | 8 panel başlık resmi (aile, ayarlar, diplomasi, divan, harita, hazine, kronik, ordu), iki boyda (960x320, `~sm` 480x160), 3:1; `ayarlar` ve `harita` ayrıca 2x ekran için `~2x` (1920x640, ≤ 150 KB; ham 3072x1024, kırpılmadı) | Grok ile üretildi (Grok Imagine). Altısı: PARTİ 15 (`ham7/`, PR #400), üretim tarihi 2026-12-07. `banner.ayarlar` ve `banner.harita` (ham7'de reddedilenlerin yerine): PARTİ 20 yeniden çizimi (`ham12/`, PR #410, dal `assets/fetret-gorseller-12`; ham PR birleştirilmez), Grok Imagine, üretim tarihi 2026-12-09, SuperGrok hesabı, filigran yok (DOKUM.json'da dosya dosya `filigran: false`; denetimde köşe izi görülmedi). `scripts/fetret-arayuz-donustur.mjs` ile dönüştürüldü (denetim: `docs/fetret/gorsel/surum-2/ARAYUZ-DENETIM.md`). Kullanım koşulları ticari kullanıma izin veriyor mu: **xAI SSS'si ticari kullanıma izin veriyor görünüyor; yazılı doğrulama ve hukukçu görüşü bekliyor; para kazanılmadan önce çözülecek** |
| `varlik/arayuz/DONUSUM.json` | Arayüz takımının dönüşüm kaydı (ham dosya, SHA-256, ölçü) | Özgün, araç çıktısı |
| `varlik/arayuz/muhur.webp` | Karar ve oyun sonu penceresinin künyesindeki kırmızı mum mühür (192x192, zemin saydam): sekiz kollu geometrik rozet, yazı ve arma yok | Grok ile üretildi (Grok Imagine), PARTİ 17 düzeltmesi (`ham9/muhur.2.png`, PR #404), üretim tarihi 2026-12-07; `scripts/fetret-arayuz-ek-donustur.py` ile dönüştürüldü (denetim: `docs/fetret/gorsel/surum-2/ARAYUZ-DENETIM.md` §5). Kullanım koşulları ticari kullanıma izin veriyor mu: **xAI SSS'si ticari kullanıma izin veriyor görünüyor; yazılı doğrulama ve hukukçu görüşü bekliyor; para kazanılmadan önce çözülecek** |
| `varlik/arayuz/DONUSUM-ham9.json` | PARTİ 17'den eklenen mührün dönüşüm kaydı (ham dosya, SHA-256, ölçü) | Özgün, araç çıktısı |
| `varlik/arayuz/ikonlar~kucuk.webp` | Boyalı simge takımının küçük boy (optik) sürümü (7 sütun, 64 px kare, aynı sıra): simgenin kendisi 26 px'in altında gösterilirken kullanılır. `ikonlar.webp`'ten koddan türetildi (her simge kutusuna yayıldı, ince çizimler kalınlaştırıldı, soluklar koyulaştırıldı); yeni çizim ve yeni ham kaynak yok | `varlik/arayuz/ikonlar.webp` ile aynı kaynak: Grok ile üretildi (Grok Imagine), PARTİ 15 (`ham7/`, PR #400), üretim tarihi 2026-12-07; `scripts/fetret-simge-kucuk.py` ile türetildi (denetim: `docs/fetret/gorsel/surum-2/ARAYUZ-DENETIM.md` §6). Kullanım koşulları ticari kullanıma izin veriyor mu: **xAI SSS'si ticari kullanıma izin veriyor görünüyor; yazılı doğrulama ve hukukçu görüşü bekliyor; para kazanılmadan önce çözülecek** |
| `varlik/arayuz/DONUSUM-kucuk.json` | Küçük boy simge takımının dönüşüm kaydı (ham dosyalar, SHA-256, türetildiği dosyanın özeti, ölçü) | Özgün, araç çıktısı |
| `varlik/arayuz/ikonlar~altin.webp`, `varlik/arayuz/ikonlar~kucuk~altin.webp` | Boyalı simge takımının koyu zemin maskeleri (gece teması): `ikonlar.webp` ile `ikonlar~kucuk.webp`'ten koddan türetildi (mürekkebin koyuluğu saydamlığa çevrildi, renk stilden gelir; aynı hücre ve sıra); yeni çizim ve yeni ham kaynak yok | `varlik/arayuz/ikonlar.webp` ile aynı kaynak: Grok ile üretildi (Grok Imagine), PARTİ 15 ve PARTİ 20; `scripts/fetret-simge-altin.py` ile türetildi. Kullanım koşulları ticari kullanıma izin veriyor mu: **xAI SSS'si ticari kullanıma izin veriyor görünüyor; yazılı doğrulama ve hukukçu görüşü bekliyor; para kazanılmadan önce çözülecek** |
| `varlik/arayuz/DONUSUM-altin.json` | Koyu zemin maskelerinin dönüşüm kaydı (ham dosyalar, SHA-256, türetildiği dosyanın özeti, ölçü) | Özgün, araç çıktısı |
| `varlik/logo/fetret.svg` | Oyunun açılış ekranındaki adı (FETRET): tek parça yazı, son harfin ayağı kılıç gibi uzar; düz altın geçiş | Özgün, bu proje için üretildi. Harfler Alegreya'nın (OFL 1.1) küçük büyük harflerinin dış çizgisinden alındı ve elle değiştirildi; OFL, yazı tipiyle yapılan çizime izin verir |
| `varlik/gorsel-kaynak.json` | Dönüştürülen her görselin kaynak kaydı | Özgün, araç çıktısı |

Grok dalındaki not (`varlik/ham/LISANS.md`) "ticari kullanım xAI'nin güncel Grok Imagine koşullarına bağlıdır" der;
bu depo o koşulları okumadı ve doğrulamadı. Görseller tarihî belge değildir: kişilerin gerçek görünüşünü yansıttığı
iddia edilmez. Varlık kaydı: A031 (portre ve olay) ve A033 (menü, sahne, son); ikisi de REVIEW (`docs/ip/ASSET_REGISTER.csv`, §5).

### 1.4 Harita sürüm 3: Grok süsleri, madalyonlar ve harita yazısı

**Grok süsleri.** Kullanıcı (TarikLab) bu proje için Grok Imagine ile üretti (PARTİ 12, üretim tarihi 2026-12-05). Ham
dosyalar PR #389'da (`assets/fetret-gorseller-4`, `varlik/ham4/`) durur ve birleştirilmez. 36 dosyanın 12'si denetimden
geçti ya da küçük notla geçti. Bunlar `scripts/fetret-ham4-donustur.py` ile çevrildi: kâğıt saydam yapıldı, harfe benzeyen
izler ve lekeler silindi, kırpıldı, küçültüldü, WebP yapıldı. Dosya başına kaynak SHA-256 ve yapılan rötuş
`varlik/harita/sus/DONUSUM.json` içindedir. Dosya dosya karar ve yeniden çizim istemleri:
`docs/fetret/gorsel/harita-v3/HAM4-DENETIM.md`. Kullanım koşulları ticari kullanıma izin veriyor mu: **xAI SSS'si ticari kullanıma izin veriyor görünüyor; yazılı doğrulama ve hukukçu görüşü bekliyor; para kazanılmadan önce çözülecek**. Varlık kaydı A035.

| Dosya | Ne | Kaynak (PR #389) |
|---|---|---|
| `varlik/harita/sus/kose.webp` | Çerçeve köşe süsü | `sus.kose.2` |
| `varlik/harita/sus/kartus.webp`, `varlik/harita/sus/kartus~sm.webp` | Başlık kartuşu | `kartus.cerceve.2` |
| `varlik/harita/sus/pusula.webp`, `varlik/harita/sus/pusula~sm.webp` | Rüzgâr gülü | `gul.pusula.2` |
| `varlik/harita/sus/yelkenli.webp` | Koka (yelkenli) | `gemi.yelkenli.2` |
| `varlik/harita/sus/sehir-nehir.webp` | Nehir kıyısı şehri (Edirne) | `sehir.kale.3` |
| `varlik/harita/sus/sehir-sur.webp` | Surlu şehir (Bursa, Konya) | `sehir.kale.1` |
| `varlik/harita/sus/sehir-hisar.webp` | Tepe kalesi (Amasya) | `sehir.hisar.1` |
| `varlik/harita/sus/dag-1.webp`, `varlik/harita/sus/dag-2.webp`, `varlik/harita/sus/dag-4.webp` | Dağ damgaları | `dag.kume.1`, `dag.kume.2`, `dag.kume.4` |
| `varlik/harita/sus/orman-1.webp` | Ağaç kümesi | `orman.kume.1` |
| `varlik/harita/zemin*.webp` (içinde) | Parşömen sayfası | `harita.zemin.2` |

**Grok çizimleri, PARTİ 13.** Kullanıcı (TarikLab) bu proje için Grok Imagine ile üretti (PARTİ 13, üretim tarihi
2026-12-05). Ham dosyalar PR #392'de (`assets/fetret-gorseller-5`, `varlik/ham5/`) durur ve birleştirilmez. 10 dosyanın
8'i denetimden geçti (biri küçük notla). Bunlar `scripts/fetret-ham5-donustur.py` ile çevrildi: kâğıt saydam yapıldı,
kırpıldı, küçültüldü, WebP yapıldı; hükümdar minyatürleri yuvarlak kesildi ve içi opak kâğıt tonuyla dolduruldu. Dosya
başına kaynak SHA-256 `varlik/harita/sus/DONUSUM-ham5.json` ve `varlik/harita/madalyon/DONUSUM.json` içindedir. Dosya
dosya karar ve yeniden çizim cümleleri: `docs/fetret/gorsel/harita-v3/HAM5-DENETIM.md`. Kullanım koşulları ticari
kullanıma izin veriyor mu: **xAI SSS'si ticari kullanıma izin veriyor görünüyor; yazılı doğrulama ve hukukçu görüşü bekliyor; para kazanılmadan önce çözülecek**. Varlık kayıtları A035 (süsler) ve A037
(madalyonlar).

| Dosya | Ne | Kaynak (PR #392) |
|---|---|---|
| `varlik/harita/madalyon/tahtta-1.webp` | Hükümdar madalyonu: sarıklı hükümdar minderde (şehzadeler ve Müslüman beylikler) | `minyatur.tahtta.1` |
| `varlik/harita/madalyon/tahtta-2.webp` | Hükümdar madalyonu: taçlı hükümdar tahtta (Bizans; Sırbistan ve Eflak sürüm 2'de `tahtta-3`'e geçti) | `minyatur.tahtta.2` |
| `varlik/harita/sus/deniz-yilani.webp` | Deniz süsü: deniz yılanı (Karadeniz) | `hayvan.deniz.2` |
| `varlik/harita/sus/kervan.webp` | Kara süsü: kervan | `kervan.deve.1` |
| `varlik/harita/sus/ordugah-1.webp` | Kara süsü: otağ ve çadırlar | `ordugah.cadir.1` |
| `varlik/harita/sus/ordugah-2.webp` | Kara süsü: Türkmen obası | `ordugah.cadir.2` |
| `varlik/harita/sus/serit.webp`, `varlik/harita/sus/serit~sm.webp` | Çerçeve tezhip şeridi (dikey kenarda aynı resim döner) | `cerceve.serit.yatay.1` (`cerceve.serit.dikey.1` onun döndürülmüşü) |

**Grok çizimleri, PARTİ 16.** Kullanıcı (TarikLab) bu proje için Grok Imagine ile üretti (PARTİ 16, üretim tarihi
2026-12-07). Ham dosyalar PR #403'te (`assets/fetret-gorseller-8`, `varlik/ham8/`) durur ve birleştirilmez. 36 dosyanın
14'ü kullanıldı, 9'u geçti ama yedekte kaldı, 13'ü kullanılmaz (4'ü kullanıcı kararı, 9'u denetim). Kullanılanlar
`scripts/fetret-ham8-donustur.py` ile çevrildi: kâğıt saydam yapıldı, kırpıldı, küçültüldü, WebP yapıldı; gemi ve şehir
çizimlerinin içi opak bırakıldı. Dosya başına kaynak SHA-256 ve kesim kutusu `varlik/harita/sus/DONUSUM-ham8.json`
içindedir. Dosya dosya karar: `docs/fetret/gorsel/harita-v3/HAM8-DENETIM.md`. Kullanım koşulları ticari kullanıma izin
veriyor mu: **xAI SSS'si ticari kullanıma izin veriyor görünüyor; yazılı doğrulama ve hukukçu görüşü bekliyor; para kazanılmadan önce çözülecek**. Varlık kaydı A035.

| Dosya | Ne | Kaynak (PR #403) |
|---|---|---|
| `varlik/harita/sus/kadirga.webp` | Kadırga (iki yerde) | `gemi.kadirga.4` |
| `varlik/harita/sus/yelkenli-2.webp` | Koka (Karadeniz) | `gemi.yelkenli.4` |
| `varlik/harita/sus/dag-6.webp` | Dağ damgası (geniş sıradağ) | `dag.kume.6` |
| `varlik/harita/sus/orman-3.webp`, `varlik/harita/sus/orman-4.webp` | Ağaç kümeleri: köknar, yapraklı | `orman.kume.3`, `orman.kume.4` |
| `varlik/harita/sus/kervan-2.webp` | Kara süsü: kervan | `kervan.deve.2` |
| `varlik/harita/sus/ordugah-3.webp`, `varlik/harita/sus/ordugah-4.webp` | Kara süsü: oba, ordugâh | `ordugah.cadir.3`, `ordugah.cadir.4` |
| `varlik/harita/sus/han.webp` | Kara süsü: kervansaray (Sultan Hanı) | `sehir.han.1` |
| `varlik/harita/sus/koy-1.webp`, `varlik/harita/sus/koy-3.webp` | Kara süsü: köy | `sehir.koy.1`, `sehir.koy.3` |
| `varlik/harita/sus/sehir-hisar-3.webp` | Şehir çizimi: Ankara | `sehir.hisar.3` |
| `varlik/harita/sus/sehir-liman-3.webp` | Şehir çizimi: Gelibolu | `sehir.liman.3` |
| `varlik/harita/sus/sehir-kale-6.webp` | Şehir çizimi: Selanik | `sehir.kale.6` |

**Grok çizimleri, PARTİ 14 ve 17 yeniden çizimleri.** Kullanıcı (TarikLab) bu proje için Grok Imagine ile üretti (üretim
tarihi 2026-12-07). Ham dosyalar PR #401'de (`assets/fetret-gorseller-6`, `varlik/ham6/yeniden/`) ve PR #404'te
(`assets/fetret-gorseller-9`, `varlik/ham9/yeniden/`) durur ve birleştirilmez. `scripts/fetret-yeniden-donustur.py` ile,
PARTİ 13 ile aynı yöntemle çevrildi; kaynak SHA-256 `varlik/harita/sus/DONUSUM-yeniden.json` ve
`varlik/harita/madalyon/DONUSUM-yeniden.json` içindedir. Dosya dosya karar:
`docs/fetret/gorsel/surum-2/YENIDEN-DENETIM.md`. Kullanım koşulları ticari kullanıma izin veriyor mu: **xAI SSS'si ticari kullanıma izin veriyor görünüyor; yazılı doğrulama ve hukukçu görüşü bekliyor; para kazanılmadan önce çözülecek**. Varlık kayıtları A035 (süs) ve A037 (madalyon).

| Dosya | Ne | Kaynak |
|---|---|---|
| `varlik/harita/sus/deniz-canavari.webp` | Deniz süsü: pullu deniz canavarı (Akdeniz) | `hayvan.deniz.1` (PR #401, `ham6/yeniden/`) |
| `varlik/harita/madalyon/tahtta-3.webp` | Hükümdar madalyonu: sedirde inci çemberli hükümdar (Sırbistan, Eflak) | `minyatur.tahtta.3` (PR #404, `ham9/yeniden/`) |

**Madalyonlar.** `varlik/harita/madalyon/*.webp`: haritada başkentin yanında duran yuvarlak hükümdar madalyonu. PARTİ 13
minyatürlerinden yukarıdaki tabloda yazıldığı gibi çevrildi; kaynak SHA-256 `varlik/harita/madalyon/DONUSUM.json`
içinde. Üçüncü madalyon PARTİ 17 yeniden çizimindendir (`DONUSUM-yeniden.json`). Portrelerden kesilen geçici madalyonlar
ve onları kesen `scripts/fetret-madalyon.py` kaldırıldı. Varlık kaydı A037.

**Harita yazısı.** Kendi sunucumuzda barındırılır; dışarıdan yazı tipi isteği yapılmaz. Yalnız harita yazıları kullanır.

| Dosya | Yazı tipi | Kaynak dosya, sürüm | Lisans |
|---|---|---|---|
| `varlik/yazi/harita/fetret-harita.woff2` | Fetret Harita: Fondamento'nun (Brian J. Bonislawsky, Astigmatic; © 2011) değiştirilmiş sürümü | google/fonts `ea38d571f5afd617cab890d5e86377c75ced3e99`, `ofl/fondamento/Fondamento-Regular.ttf`, 1.000; kaynak SHA-256 `ee03a7ccb3b7cdf3cd095d0cc34f9e70c16b1779cbc7c466bf9077323a6ea764`; çıktı SHA-256 `adad3228d4dc9d4cc4f72f5c84a5938114963a9603937657f1b9a1e0734cd786` | SIL Open Font License 1.1 (`varlik/yazi/harita/OFL.txt`) |
| `varlik/yazi/harita/OFL.txt` | Lisans metni | `ofl/fondamento/OFL.txt` (bayt bayt kopya) | — |

Lisans metni "Fondamento" adını Ayrılmış Yazı Tipi Adı (Reserved Font Name) olarak bildirir. OFL 1.1'e göre biçim
değiştirmek de "Modified Version" sayılır ve değiştirilmiş sürüm bu adı kullanıcıya gösterilen birincil ad olarak
taşıyamaz (koşul 3). Bu yüzden TTF, WOFF2'ye çevrilirken aile adı **"Fetret Harita"** yapıldı (ad kayıtları 1, 3, 4, 6,
16, 17, 18). Glifler, çizimler ve OpenType özellikleri değişmedi (alt küme yok); yalnız FFTM (FontForge zaman damgası) ve
DSIG (dosya değişince geçersizleşen imza) tabloları düştü. Telif bildirimi (ad kaydı 0, ayrılmış ad bildirimiyle),
tasarımcı ve lisans kayıtları olduğu gibi kaldı; OFL.txt bayt bayt kopyadır. Dosya 33,6 KB'tır (TTF 87 KB idi).
Üretici: `scripts/fetret-harita-yazi-uret.py` (fontTools 4.69.1, brotli 1.2.1; aynı sürümlerle aynı baytlar). Türkçe ve
Lehçe harf denetimi, ad kayıtları ve SHA-256: `scripts/fetret-harita-v3.test.mjs`. Varlık kaydı A036.

## 2. Eklenmesi planlananlar (henüz depoda yok)

Aşağıdakiler karar aşamasındadır; depoya girdiği PR'da sürüm, indirme adresi ve lisans metninin
dosya yolu bu tabloya işlenir. Lisans türleri projelerin kendi beyanlarına göre yazılmıştır ve
eklenme anında lisans dosyası depoya kopyalanarak yeniden doğrulanacaktır.

| Varlık | Kullanım | Lisans | Durum |
|---|---|---|---|
| Portreler (Yol A) | Kodla çizilmiş özgün SVG | Depo lisansı | Aşama 3c |
| Kapak ve og görseli (Yol B) | Kullanıcının kendi aracıyla (Grok) ürettiği kapak | Aracın kullanım koşulları kullanıcı tarafından doğrulanır | Yerinde: `varlik/kapak/` (PARTİ 14 `kapak.3`); kayıt §1.3'te |
| Yeniden istenen görseller (PARTİ 8) | Aynı | Aynı | `docs/fetret/gorsel/DENETIM.md` "Dönüştürülmeyenler" tablosundaki 24 PARTİ 8 dosyası ve Fable'ın tarih denetimini bekleyen `kr.musa_culus` |
| Yeniden istenen görseller (PARTİ 10) | Aynı | Aynı | `docs/fetret/gorsel/DENETIM.md` "PARTİ 9 denetimi": 4 PARTİ 10 dosyası ve Fable'ı bekleyen `sahne.isa_bursa` |

OFL yazı tipleri depoda barındırılırken lisans metni yazı tipinin yanına konur ve
yazı tipinin adı değiştirilmez.

## 3. Tarih kaynakları

Tarih verisi (`data/*.json`) olgulardan oluşur; kaynak metinlerden kopyalanmış paragraf içermez.
Kısa alıntılar (en çok bir cümle) yalnızca kanıt notlarında ve kaynak gösterilerek yer alır.
Kaynak künyeleri: `KAYNAKLAR.md` ve `data/kaynaklar.json`.

Dönem minyatürleri ve sonraki yüzyıllara ait padişah tasvirleri oyunda **kullanılmaz**.

## 4. Kullanılmayacaklar

- Hearts of Iron, Europa Universalis, Crusader Kings ve başka oyunların görseli, simgesi, yazı tipi, sesi, metni, arayüz parçası.
- Lisansı belirsiz harita altlıkları, stok görseller, yazı tipleri.
- Telifli tarih atlaslarından kopyalanmış sınır çizimleri (yalnızca bilgi kaynağı olarak bakılır; çizim özgündür).

## 4a. Filigran kuralı (Grok görselleri)

Grok'un ürettiği görsellerde xAI filigranı olabilir. Filigran kırpılmaz, kapatılmaz, rötuşla silinmez. Filigran izi
taşıyan görsel oyuna alınmaz (çevrilmez, `varlik/` altına girmez); kullanıcıya bildirilir, karar onundur. Bu kural her
ham parti denetiminde ve her çevirici betikte geçerlidir.

## 5. Merkezî varlık kaydı

FETRET'in satırları `docs/ip/ASSET_REGISTER.csv` içindedir: A004 (notu FETRET'in kendi
sunucusundaki yazı tiplerini istisna olarak yazar), A006 (notu harita sürüm 2'nin Natural Earth
verisinden türediğini istisna olarak yazar), A027 (yazı tipleri), A028 (arayüz simgeleri),
A029 (sancak simgeleri ve süsler), A030 (dokular), A031 (Grok ile üretilen boyalı portre ve olay
resimleri), A032 (harita sürüm 2 geometrisi), A033 (Grok ile üretilen menü, sahne ve son
resimleri), A034 (harita sürüm 3 atlas katmanı), A035 (harita sürüm 3
Grok süsleri), A036 (harita yazısı), A037 (hükümdar madalyonları), A038 (düz harita için arazi
döşemeleri, önizleme ve işaret atlası), A041 (kabartma haritasının arazi verisi ve resimleri), A042 (earcut).

Kayıt dosyası IHTILAL arşiv bildiriminde (`docs/ihtilal/ARCHIVE_MANIFEST_2026-10-20.json`) arşiv
üyesi olarak SHA-256 özetiyle durur ve `scripts/ihtilal-archive.test.mjs` bunu denetler. Bildirim ve
arşiv değişmez. Kaydın bugünkü özeti, Racon'daki gibi ayrı bir süreklilik kaydında tutulur:
`docs/fetret/IHTILAL_ARCHIVE_CONTINUITY_2026-10-20.json`. Kayda satır ekleyen ya da satır
değiştiren her PR bu dosyadaki `currentSha256` değerini de günceller.
