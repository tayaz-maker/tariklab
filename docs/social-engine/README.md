# SOCIAL ENGINE (DARAMCIK)

Eski SOCIAL ENGINE "donuk" kaldığı için oyun Kasım 2026'da sıfırdan kuruldu ve 30 Kasım 2026'da
eskisinin yerine geçti: `/oyna/social-engine` adresi bu oyunu açar, dosyaları
`/games/social-engine/` altındadır. Eski oyunun kaynağı, testleri ve belgeleri depodan kaldırıldı.

| Belge | İçerik |
|---|---|
| **[YOL_HARITASI.md](YOL_HARITASI.md)** | **Önce bunu oku:** oyunun yönü, bugün ne var, ne eksik, sıradaki iş |
| [GAME_DESIGN.md](GAME_DESIGN.md) | Oyunun ne olduğu, dünya, oyuncu ne yapar |
| [SOCIETY_ENGINE.md](SOCIETY_ENGINE.md) | Mahallelinin nasıl yaşadığı |
| [TECHNICAL_SPEC.md](TECHNICAL_SPEC.md) | Klasörler, derleme, test, yayın |
| [ACCEPTANCE_TESTS.md](ACCEPTANCE_TESTS.md) | Aşamalar ve ölçülebilir kabul kriterleri |
| [HANDOFF.md](HANDOFF.md) | Devir notu: kurallar, çalışma döngüsü, bilinen sınırlar, sıradaki işler |

## Sahibinin verdiği kararlar (29 Kasım 2026)
- Yeni oyun eski kayıtları açmaz; kendi kayıt alanını kullanır.
- 30 Kasım 2026: eski oyun kaldırıldı, yeni oyun onun adına ve adresine geçti; ayrı bir adres kullanılmaz.
- Daramcık'ın kurgusu Kadıköy'den esinlenir; "Kıyıyaka" adı hiçbir yerde kullanılmaz.
- Telifli hiçbir varlık yok: bütün görseller kodla çizilir, oyunda tek bir resim dosyası bulunmaz.
- Ses kapalıdır (proje kuralı).

## Aralık 2026 itibarıyla oyunda olanlar (kısa liste)
- **Tramvay:** Çarşı Sokağı boyunca beş durak; bilet ₺2,30, yolculuk birkaç oyun dakikası sürer, gece yarısı–06:00 arası sefer yok (`sim/tram.ts`).
- **Mevsimler:** takvimden hesaplanır (`core/season.ts`). Erguvan, sonbahar yaprağı, çıplak dal ve kar olarak görünür; kışın sokakta kalan oyuncu üşür.
- **Fotoğraf modu:** mola menüsünden; oyun durur, saat/hava/mevsim seçilir, kare PNG olarak kaydedilir. Dünyayı değiştirmez.
- **Karakter:** yaratıcıda isim, geçmiş, iki huy ve nitelik puanları; altı nitelik (İrade, Beden, Zihin, Karizma, Sokak, Maske) yaptığın işle büyür; seviye atladıkça yetenek ağacında bir basamak açılır (**K**); çanta Bedenin kadar taşır.
- **Hikâyeler:** altı kişinin zinciri (Nuri amca, Kaan, Deniz, Cemo, Hasan abi, Sedat Reis); seçeneklerde nitelik zarı ve şansı; sonları mahalle hatırlar.
- **Kavga:** tur tur, hamle hamle; gece arka sokakta soygun; bıçak hayatı bitirebilir.
- **Yeni yerler:** Değirmen Kıraathanesi (çay, tavla, okey, söylenti), halı sahada gündüz idman, perşembe toplantısı.
- **Sert dil (18+):** Mola menüsünden açılıp kapanır; varsayılan kapalı.
- **Görünüm:** düz üstten 3/4, piksel sanatı, koyu neon gece; cam HUD; mekâna girince çatı yavaşça kaybolur ve içerisi üstten görünür (3D görünüm 18 Aralık 2026'da kaldırıldı). Yakınlaştırma: +/− tuşları, haritanın yanındaki düğmeler, tekerlek ve trackpad.
- **Sınama anahtarları (yalnızca `?qa=1`):** `__se.season(ay, gün)`, `__se.portraits()`, `__se.zoom()`.
- **Boyut:** oyunun betiği ~0,34 MB; resim, ses ya da font dosyası yok. Derleme JS'i ve CSS'i küçültür.

## Hızlı komutlar
```
node --test scripts/social-engine-core.test.mjs      # simülasyon ve oyuncu testleri
node scripts/social-engine/build.mjs          # public/games/social-engine/ üret
node scripts/social-engine/build.mjs --check  # yayındaki dosyalar kaynakla aynı mı
node scripts/social-engine/serve.mjs          # http://127.0.0.1:8098/games/social-engine/
node scripts/social-engine/bot.mjs            # tarayıcıda otomatik oyuncu
```
Kaynakta bir şey değişince `build.mjs` çalıştırılıp çıkan dosyalar da commit edilir.
