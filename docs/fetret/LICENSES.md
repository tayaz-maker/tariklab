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

### 1.3 Boyalı görseller: portre, olay, kapak (Yol B, Grok ile üretildi)

Kullanıcı (TarikLab) bu proje için Grok Imagine ile üretti; ham dosyalar PR #367'de (`assets/fetret-gorseller`) durur
ve o PR birleşmez. Buradakiler denetimden geçen ham dosyaların kırpılıp WebP'ye çevrilmiş hâlidir
(`scripts/fetret-gorsel-donustur.py`). Her dosyanın ham kaynağı, SHA-256 özeti, kırpma kutusu ve kalitesi
`varlik/gorsel-kaynak.json` dosyasındadır. Denetim: `docs/fetret/gorsel/DENETIM.md`.

| Dosya | İçerik | Kaynak ve kullanım koşulu |
|---|---|---|
| `varlik/portre/*.webp` | 67 portre, her biri üç boyda (768x960, `@sm` 384x480, `@xs` 192x240), 4:5 | Grok ile üretildi (Grok Imagine), üretim tarihi 2026-12-04. Kullanım koşulları ticari kullanıma izin veriyor mu: **doğrulanmadı, kullanıcı kontrol edecek** |
| `varlik/olay/*.webp` | 25 olay resmi, iki boyda (1280x720, `@sm` 640x360), 16:9 | Grok ile üretildi (Grok Imagine), üretim tarihi 2026-12-04. Kullanım koşulları ticari kullanıma izin veriyor mu: **doğrulanmadı, kullanıcı kontrol edecek** |
| `varlik/kapak/*.webp` | Kapak (1600x900, `@sm` 800x450) ve kapaktan kırpılan og görseli (1200x630) | Henüz yok: kapak PARTİ 7'de yeniden isteniyor. Gelince aynı kayıt: Grok ile üretildi, üretim tarihi, ticari kullanım **doğrulanmadı, kullanıcı kontrol edecek** |
| `varlik/gorsel-kaynak.json` | Dönüştürülen her görselin kaynak kaydı | Özgün, araç çıktısı |

Grok dalındaki not (`varlik/ham/LISANS.md`) "ticari kullanım xAI'nin güncel Grok Imagine koşullarına bağlıdır" der;
bu depo o koşulları okumadı ve doğrulamadı. Görseller tarihî belge değildir: kişilerin gerçek görünüşünü yansıttığı
iddia edilmez. Varlık kaydı: A031 (REVIEW; bekliyor, §5).

## 2. Eklenmesi planlananlar (henüz depoda yok)

Aşağıdakiler karar aşamasındadır; depoya girdiği PR'da sürüm, indirme adresi ve lisans metninin
dosya yolu bu tabloya işlenir. Lisans türleri projelerin kendi beyanlarına göre yazılmıştır ve
eklenme anında lisans dosyası depoya kopyalanarak yeniden doğrulanacaktır.

| Varlık | Kullanım | Lisans | Durum |
|---|---|---|---|
| Natural Earth 1:10m kıyı çizgisi | Harita kıyı referansı | Kamu malı | Aşama 2b; sınırlar ve iller elle çizilir |
| Portreler (Yol A) | Kodla çizilmiş özgün SVG | Depo lisansı | Aşama 3c |
| Kapak ve og görseli (Yol B) | Kullanıcının kendi aracıyla (Grok) ürettiği kapak | Aracın kullanım koşulları kullanıcı tarafından doğrulanır | PARTİ 7'den dönünce `varlik/kapak/` altına; portre ve olaylar §1.3'te |
| Yeniden istenen görseller (PARTİ 7, PARTİ 8) | Aynı | Aynı | `docs/fetret/gorsel/DENETIM.md` "Dönüştürülmeyenler" tablosundaki 34 dosya |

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

## 5. Merkezî varlık kaydına girecek satırlar (bekliyor)

`docs/ip/ASSET_REGISTER.csv` bugün bayt bayt sabittir: IHTILAL arşiv bildirimi
(`docs/ihtilal/ARCHIVE_MANIFEST_2026-10-20.json`) dosyanın SHA-256 özetini tutar ve
`scripts/ihtilal-archive.test.mjs` bunu denetler. FETRET bu dosyayı ve başka oyunun testini
değiştirmez. Aşağıdaki satırlar, proje sahibi kaydın değişmesine izin verince (Racon'daki gibi
ayrı bir süreklilik kaydıyla) merkezî kayda aynen taşınır. O zamana dek bu dosyadaki kimlikler
(A0xx) bu bölümdeki satırları gösterir. A004 satırı bugünkü satırın yerine geçecek hâlidir.

```csv
id,path,title,kind,count,creator,created,source_type,license,commercial_use,modification,evidence,status,note
A004,(none),All titles,font,0,,,,,,,"grep of public/ and src/ for @font-face, woff, ttf, otf and Google Fonts on 2026-09-23: none",CLEARED,"Only system font stacks are named (Barlow, Georgia, Segoe UI, system-ui…); no font file is shipped or loaded. A named font renders only if the visitor already has it installed. Exception since 2026-12-04: FETRET 1402-1413 ships self-hosted OFL fonts (A027)."
A027,public/games/fetret/varlik/yazi/*,FETRET 1402-1413 typefaces (Spectral; Cormorant Garamond),font,5,"Production Type (Spectral); Christian Thalmann, Catharsis Fonts (Cormorant Garamond)",upstream 2017 / 2015; subset 2026-12-04,google/fonts @ ea38d571f5afd617cab890d5e86377c75ced3e99; subset to Latin + Latin Extended-A and unhinted by scripts/fetret-yazi-uret.py,SIL Open Font License 1.1,yes (OFL 1.1; license text shipped next to the files),subset (modified version; no Reserved Font Name declared; family names kept),public/games/fetret/varlik/yazi/OFL-Spectral.txt; public/games/fetret/varlik/yazi/OFL-CormorantGaramond.txt; docs/fetret/LICENSES.md §1.1; source SHA-256 values in scripts/fetret-yazi-uret.py,CLEARED,Served from our own origin; no third-party font request. Turkish and Polish glyph coverage is tested in scripts/fetret-tasarim.test.mjs.
A028,public/games/fetret/varlik/ikon/*,FETRET 1402-1413 interface icons,icon (code-drawn),89,TarikLab (Claude implementation session),2026-12-04,hand-written SVG paths on a 24-unit grid; one stroke width; no icon library opened,All Rights Reserved,owner,original,docs/fetret/LICENSES.md §1.2; scripts/fetret-tasarim.test.mjs; TR/EN/PL names in varlik/ikon/ikonlar.json,CLEARED,"No icon set, icon font or game interface was copied or traced."
A029,public/games/fetret/varlik/simge/*; public/games/fetret/varlik/sus/*,FETRET 1402-1413 banner emblems and ornaments,icon (code-drawn),25,TarikLab (Claude implementation session),2026-12-04,"hand-written single-colour SVG silhouettes (21 emblems, 4 ornaments)",All Rights Reserved,owner,original,docs/fetret/LICENSES.md §1.2; scripts/fetret-tasarim.test.mjs,CLEARED,"Game-specific marks; no historical coat-of-arms claim and no real heraldry traced (no crosses, eagles, lions or national symbols)."
A030,public/games/fetret/varlik/doku/*,FETRET 1402-1413 parchment and sea textures,raster image (code-rendered),4,TarikLab (Claude implementation session),2026-12-04,seeded periodic noise rendered by scripts/fetret-doku-uret.mjs; no photo or scanned paper,All Rights Reserved,owner,original,scripts/fetret-doku-uret.mjs (deterministic seeds); docs/fetret/LICENSES.md §1.2,CLEARED,512x512 seamless WebP; mean colour equals the design token.
A031,public/games/fetret/varlik/portre/*.webp; public/games/fetret/varlik/olay/*.webp; public/games/fetret/varlik/gorsel-kaynak.json,FETRET 1402-1413 painted portraits and event scenes,illustration (AI-generated),252,TarikLab using Grok Imagine (xAI),2026-12-04,"text prompts only (recorded per file in DOKUM.json on the assets/fetret-gorseller branch, PR #367); no image reference recorded",See applicable xAI Grok Imagine terms; no public-domain or copyright-free claim,not independently verified (user to check),"cropped (portraits 3:4 to 4:5), resized, re-encoded to WebP; metadata stripped",docs/fetret/LICENSES.md §1.3; docs/fetret/gorsel/DENETIM.md; per-file source SHA-256 in public/games/fetret/varlik/gorsel-kaynak.json,REVIEW,"67 portraits x3 sizes and 25 event scenes x2 sizes (251 images) plus the source record. Fictional painted figures; no claim to show real likenesses. Raw files stay on PR #367, which is not merged. Commercial-term record pending (user)."
```
