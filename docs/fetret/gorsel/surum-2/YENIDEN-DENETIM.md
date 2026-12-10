# FETRET sürüm 2: "yeniden" çizimlerin denetimi (ham6 ve ham9 `yeniden/`)

Tarih: 8 Aralık 2026. Kapsam: PR #401 (`assets/fetret-gorseller-6`, `varlik/ham6/yeniden/`, 8 dosya, PARTİ 14) ve PR #404
(`assets/fetret-gorseller-9`, `varlik/ham9/yeniden/`, 2 dosya, PARTİ 17). Ham dosyalar depoya girmez; PR'lar birleştirilmez.
Geçenler `scripts/fetret-yeniden-donustur.py` ile çevrildi. Denetim ölçütleri öncekilerle aynıdır
(`docs/fetret/gorsel/DENETIM.md`, `harita-v3/HAM5-DENETIM.md`): yazı, imza, filigran yok; ateşli silah, Gotik yapı, Batı
arması, klasik dönem kubbe ve minaresi yok; portrede göz çizgisi çıktının üçte birine yakın, baş üstü kesilmez.

## Karar tablosu

| Dosya | Parti | Karar | Gerekçe | Çıktı |
|---|---|---|---|---|
| `kapak.3` | ham6 | **Geçti, kullanılıyor** (kullanıcı seçimi) | Gün batımında dört sırtta dört süvari kolu, ortada surlu şehir, alt solda boş otağ. Yazı, imza, filigran yok. Ateşli silah yok; flamalar düz, arma yok. Uzaktaki şehirde tek kubbe ve ince bir kule seçiliyor: külliye ya da klasik dönem camisi olarak okunmuyor, kapak ölçüsünde ayrıntı yok | `varlik/kapak/kapak.webp`, `kapak@sm.webp`, `og.webp` |
| `kapak.1` | ham6 | Kullanılmadı | Kullanıcı `kapak.3`'ü seçti | yok |
| `kapak.2` | ham6 | Kullanılmadı | Aynı | yok |
| `kapak.2` | ham9 | Kullanılmadı | Aynı (ham6 `kapak.2`'nin yeni çizimi) | yok |
| `tip.alim.1` | ham6 | **Geçti** | Önceki iki red nedeni giderildi: göz çizgisi %36,5 (önce %41 ve %45), zemin düz lacivert (çatlak ağı yok). Beyaz sarık ve beyaz cübbe; sarığın üstünde boşluk var | `varlik/portre/tip.alim.1{,@sm,@xs}.webp` |
| `tip.sirp.2` | ham6 | **Geçti** | İstenen miğfer kalktı: başı açık, kır saçlı, kürk yakalı yaşlı soylu; zemin düz lacivert. Göz çizgisi %30 | `varlik/portre/tip.sirp.2{,@sm,@xs}.webp` |
| `tip.yeniceri.2` | ham6 | **Ret** | Börk kadraja sığmış, göz çizgisi düzelmiş; ama kıyafet çağ dışı: börkün yanında sarkan sırma püskül ve lacivert bant, sırma işlemeli cepken, kırmızı yelek ve sivri yakalı gömlek 19. yüzyıl kıyafetini andırıyor. Takımın öbür iki yeniçerisi (`tip.yeniceri.1`, `.3`) düz ak börk ve zırhla çizilmiş; bu dosya onlarla da uyuşmuyor | yok |
| `hayvan.deniz.1` | ham6 | **Geçti, kullanılıyor** | İstenen oldu: pullu, yüzgeçli, dişli ortaçağ deniz canavarı; çevresinde yıldız parıltısı ve süs çizgisi yok; zemin düz parşömen | `varlik/harita/sus/deniz-canavari.webp` |
| `minyatur.tahtta.3` | ham6 | **Ret** | Tam boy ve tahtta, ama pelerin ve entari zambak (fleur-de-lis) desenli, asanın ucu haçlı: Fransız kral armasına benzeyen Batı arması. Kural gereği kullanılmaz | yok |
| `minyatur.tahtta.3` | ham9 | **Geçti, kullanılıyor** (kullanıcı tercihi) | Tam boy, sedirde oturur; inci dizili altın çember, kırmızı-altın kumaş entari; arma, haç, yazı yok. Düz boya, çapraz tarama yok | `varlik/harita/madalyon/tahtta-3.webp` |

Sayım: 10 dosya; 5'i geçti (4'ü kullanılıyor, `tip.sirp.2` ve `tip.alim.1` portre takımına girdi), 2'si ret, 3'ü
kullanıcının kapak seçimi nedeniyle kullanılmadı.

## Nerede kullanılıyor

- **Kapak.** Açılış ekranının üstünde geniş bir şerit (`arayuz/v2/secim.js`, `v2-ek.css`). Oyunun adı resmin ÜST
  gökyüzünde canlı metindir; alt solda otağ olduğu için oraya yazı konmaz (kullanıcı kararı). Telefonda 800x450 boy
  istenir (47 KB), geniş ekranda 1600x900 (219 KB). Yatay telefonda şerit gizlidir ve resim hiç istenmez
  (`loading="lazy"`). Resim gelmeden ve gelmezse gün batımı tonlarında bir yer tutucu görünür; ad yine okunur.
- **og görseli.** Kapaktan ortadan kırpılır (1200x630); üst gökyüzüne oyunun kendi yazı tipiyle (Cormorant Garamond, OFL)
  yalnız "FETRET" ve "1402-1413" yazılır. Yıl satırı ufuktaki şehrin üstünde biter. Oyunun kendi sayfası
  (`public/games/fetret/index.html`) `og:image` olarak bunu gösterir. Portalın sayfasına dokunulmadı.
- **Portreler.** `tip.alim.1` ve `tip.sirp.2` tip takımını üçer çeşide tamamlar. Kişi → portre eşlemesi veri kolunun
  dosyasındadır (`docs/fetret/data/portre_esleme.json`, `veri/tarih_verisi.json`); bu işte değiştirilmedi. `tip.sirp.2`
  yaşlı bir soyludur; 1402-1413'te Sırp kişilerin hiçbiri yaşlı olmadığı için şimdilik kimseye verilmedi.
- **Deniz canavarı.** Haritada Akdeniz'deki (Kıbrıs'ın kuzeyi) ikinci deniz yılanının yerine geçti; Karadeniz'deki deniz
  yılanı kaldı (çeşit). Süsün ayrılmış alanı aynı tutuldu (`sanat.sus.hayvanlar[1].alan`): dalgalar, rumbalar ve yazı
  yerleri oynamadı, 164 döşemenin yalnız üçü yeniden pişti (`0/1-1`, `1/3-3`, `2/7-7`) ve önizleme.
- **Üçüncü madalyon.** Sırbistan ve Eflak başkentlerinde `tahtta-3` (sedirde inci çemberli hükümdar); Bizans `tahtta-2`'de
  (tahtta taçlı) kaldı, şehzadeler ve beylikler `tahtta-1`'de (sarıklı). Üç Hristiyan başkent artık tek resmi paylaşmıyor.

## Grok'a tek satır (istenirse)

```
tip.yeniceri.2.png: Aynı kadraj ve göz hizası; kıyafet 15. yüzyıl başı: düz ak keçe börk (püskül, bant, sırma yok), koyu sade kaftan ya da zincir zırh; işlemeli cepken, kırmızı yelek ve sivri yakalı gömlek olmasın; zemin düz lacivert.
```

`minyatur.tahtta.3` için yeni çizim gerekmez: ham9'daki kullanılıyor.

## Tarih notu (Fable'a soru olarak kalır)

`docs/fetret/gorsel/DENETIM.md` içindeki yeniçeri börkü sorusu (yatırtmasız düz külah 1402-1413 için uygun mu) açık
duruyor; bu denetim o soruyu kapatmaz. `tip.yeniceri.2` kıyafet nedeniyle reddedildi, börk biçimi nedeniyle değil.

**Sonradan (10 Aralık, PARTİ 20, ham12, PR #410):** `tip.yeniceri.2` yeniden çizildi (düz ak keçe börk, koyu sade kaftan; püskül, sırma ve cepken yok), denetimden geçti ve portre takımına girdi (`scripts/fetret-ham12-donustur.py`); `portre_esleme.json` `donusmeyen` listesi boş.
