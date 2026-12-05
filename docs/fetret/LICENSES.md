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
| Harita sürüm 2 geometrisi (`veri/harita-v2.json`, `?v2=1` bayrağıyla) | Kıyı, ada, göl, nehir ve sıradağ alanları: [Natural Earth](https://www.naturalearthdata.com/) 1:10m fiziksel vektörleri (`nvkelso/natural-earth-vector@ca96624a`); il ve ülke bölüşümü `veri/harita.json`'dan. Üretici: `scripts/fetret-harita-v2-uret.py` | Natural Earth: kamu malı; türetilen dosya depo lisansı | İzdüşürüldü, sadeleştirildi, boğazlar okunurluk için genişletildi; iç sınırlar elle çizim görünümü için hafifçe kıvrıldı. Varlık kaydı A032 (`docs/ip/ASSET_REGISTER.csv`, §5) |
| Harita sürüm 3 atlas katmanı (`veri/harita-v3.json`, `varlik/harita/zemin*.webp`, `arayuz/harita-v3-sus.js`; `?harita=v3` bayrağıyla) | Kıyı, göl ve nehirler: Natural Earth 1:10m (A032 ile aynı kopya) ve `veri/harita-v2.json`'un oyun alanları; sıradağ, orman, ek göl ve nehir yatakları üreticide elle yerleştirildi; parşömen ve suluboya deniz tohumlu gürültüden; rüzgâr gülü, gemiler, kartuş, çerçeve ve şehir vinyetleri kodla çizildi. Üretici: `scripts/fetret-harita-v3-uret.py` | Natural Earth: kamu malı; çizim ve raster depo lisansı | Portolan geleneğinden esinli özgün çizim; hiçbir tarihî harita, oyun görseli ya da yazı tipi kopyalanmadı veya izlenmedi. Parşömen geçicidir (Grok raster'ı gelince değişir). Varlık kaydı A033 (§5) |
| Eski arayüz simgeleri (`arayuz/parcalar.js` içinde) | Özgün satır içi SVG | Depo lisansı | Aşama 3a'da yeni simge kümesine geçilir |
| Olay kartı metinleri, oyun verisi | Özgün | Depo lisansı | |

### 1.1 Yazı tipleri (Aşama 2a)

Kendi sunucumuzda barındırılır (`varlik/yazi/`); dışarıdan yazı tipi isteği yapılmaz. Kaynak: google/fonts deposu,
işleme `ea38d571f5afd617cab890d5e86377c75ced3e99`. Dosyalar Latin ve Latin Genişletilmiş-A alt kümesine daraltıldı,
ipuçları (hinting) çıkarıldı; bu yüzden **değiştirilmiş sürümlerdir**. İki lisans metninde de Ayrılmış Yazı Tipi Adı
(Reserved Font Name) bildirimi yoktur; yazı tiplerinin adı değiştirilmedi. Yeniden üretim: `scripts/fetret-yazi-uret.py`
(kaynak adresleri ve SHA-256 değerleri betiğin içinde). Türkçe ve Lehçe harf denetimi: `scripts/fetret-tasarim.test.mjs`.

| Dosya | Yazı tipi | Kaynak dosya, sürüm | Lisans |
|---|---|---|---|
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
| `tasarim/desen.js` | Şehzade desenleri (renk körlüğü için tarama) | Özgün, bu proje için üretildi (elle yazıldı) |
| `tasarim/ikon.js` | Simge, sancak ve süs yardımcıları | Özgün, bu proje için üretildi (elle yazıldı) |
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
karşılaştırıldı ve **hiçbiri kullanılmadı**; gerekçeler `docs/fetret/gorsel/secim.json` dosyasında (K-105).
Karşılaştırma sayfaları (`docs/fetret/gorsel/kontak/`) Grok'un ham dosyalarının görüntüsünü yalnız inceleme için içerir;
oyunda servis edilmez.

## 2. Eklenmesi planlananlar (henüz depoda yok)

Aşağıdakiler karar aşamasındadır; depoya girdiği PR'da sürüm, indirme adresi ve lisans metninin
dosya yolu bu tabloya işlenir. Lisans türleri projelerin kendi beyanlarına göre yazılmıştır ve
eklenme anında lisans dosyası depoya kopyalanarak yeniden doğrulanacaktır.

| Varlık | Kullanım | Lisans | Durum |
|---|---|---|---|
| Portreler (Yol A) | Kodla çizilmiş özgün SVG | Depo lisansı | Aşama 3c |
| Portreler, olay resimleri, kapak (Yol B) | Kullanıcının kendi aracıyla (Grok) ürettiği görseller | Kullanıcıya ait; aracın kullanım koşulları kullanıcı tarafından doğrulanır | Ham dosyalar ayrı dalda; denetlenip WebP'ye çevrilenler ayrı PR ile gelir |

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

## 5. Merkezî varlık kaydı

FETRET'in satırları `docs/ip/ASSET_REGISTER.csv` içindedir: A004 (notu FETRET'in kendi
sunucusundaki yazı tiplerini istisna olarak yazar), A006 (notu harita sürüm 2'nin Natural Earth
verisinden türediğini istisna olarak yazar), A027 (yazı tipleri), A028 (arayüz simgeleri),
A029 (sancak simgeleri ve süsler), A030 (dokular), A032 (harita sürüm 2 geometrisi), A033 (harita sürüm 3
atlas katmanı).

Kayıt dosyası IHTILAL arşiv bildiriminde (`docs/ihtilal/ARCHIVE_MANIFEST_2026-10-20.json`) arşiv
üyesi olarak SHA-256 özetiyle durur ve `scripts/ihtilal-archive.test.mjs` bunu denetler. Bildirim ve
arşiv değişmez. Kaydın bugünkü özeti, Racon'daki gibi ayrı bir süreklilik kaydında tutulur:
`docs/fetret/IHTILAL_ARCHIVE_CONTINUITY_2026-10-20.json`. Kayda satır ekleyen ya da satır
değiştiren her PR bu dosyadaki `currentSha256` değerini de günceller.
