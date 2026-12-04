# FETRET — Lisanslar ve Kaynak Varlıklar

Kural (brief Bölüm 2.2): oyunda kullanılan her yazı tipi, simge, görsel ve veri açık lisanslı
(OFL, CC0, MIT, kamu malı) ya da özgün olmalıdır. Başka oyunlardan hiçbir varlık alınmaz.
Bu dosya her yeni varlıkla birlikte güncellenir.

## 1. Bugün oyunda bulunanlar (Aşama 0 denetimi, 3 Aralık 2026)

| Varlık | Kaynak | Lisans | Not |
|---|---|---|---|
| Oyun kodu (`public/games/fetret/motor`, `arayuz`, `stil.css`) | TarikLab, özgün | Depo lisansı (`LICENSE`) | Üçüncü taraf kitaplık yok; derleme adımı yok |
| Harita geometrisi (`veri/harita.json`) | Özgün; `scripts/fetret-harita-uret.mjs` içinde elle girilmiş noktalardan üretiliyor | Depo lisansı | Dış veri seti kullanılmıyor |
| Simgeler | Özgün satır içi SVG | Depo lisansı | |
| Yazı tipi | Sistem serif yığını | — | Web yazı tipi yok |
| Olay kartı metinleri, oyun verisi | Özgün | Depo lisansı | |
| Görsel, portre, ses | Yok | — | |

## 2. Eklenmesi planlananlar (henüz depoda yok)

Aşağıdakiler karar aşamasındadır; depoya girdiği PR'da sürüm, indirme adresi ve lisans metninin
dosya yolu bu tabloya işlenir. Lisans türleri projelerin kendi beyanlarına göre yazılmıştır ve
eklenme anında lisans dosyası depoya kopyalanarak yeniden doğrulanacaktır.

| Varlık | Kullanım | Lisans | Durum |
|---|---|---|---|
| Cormorant Garamond (Christian Thalmann, Catharsis Fonts) | Başlık yazı tipi | SIL Open Font License 1.1 | Aday; glif sınaması Aşama 2a |
| Spectral (Production Type) | Gövde yazı tipi | SIL Open Font License 1.1 | Aday; glif sınaması Aşama 2a |
| EB Garamond (Georg Duffner, Octavio Pardo) | Yedek yazı tipi | SIL Open Font License 1.1 | Yedek aday |
| Natural Earth 1:10m kıyı çizgisi | Harita kıyı referansı | Kamu malı | Aşama 2b; sınırlar ve iller elle çizilir |
| Portreler (Yol A) | Kodla çizilmiş özgün SVG | Depo lisansı | Aşama 3c |
| Portreler (Yol B) | Kullanıcının kendi aracıyla ürettiği görseller | Kullanıcıya ait; aracın kullanım koşulları kullanıcı tarafından doğrulanır | İsteğe bağlı |
| Parşömen dokusu | Kodla üretilmiş özgün doku | Depo lisansı | Aşama 2a; hazır doku görseli alınmaz |

OFL yazı tipleri depoda barındırılırken lisans metni (`OFL.txt`) yazı tipinin yanına konur ve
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
