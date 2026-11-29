# SOCIAL ENGINE — yeniden kurulum (DARAMCIK)

Eski SOCIAL ENGINE "donuk" kaldığı için oyun sıfırdan kuruluyor. Yeni sürüm hazır olana kadar
eski oyun `/oyna/social-engine` adresinde durur; yeni sürüm katalogda görünmeyen
`/games/social-engine-next/` adresinde yayınlanır. 3. aşama bitince yer değiştirirler.

| Belge | İçerik |
|---|---|
| [GAME_DESIGN.md](GAME_DESIGN.md) | Oyunun ne olduğu, dünya, oyuncu ne yapar |
| [SOCIETY_ENGINE.md](SOCIETY_ENGINE.md) | Mahallelinin nasıl yaşadığı |
| [TECHNICAL_SPEC.md](TECHNICAL_SPEC.md) | Klasörler, derleme, test, yayın |
| [ACCEPTANCE_TESTS.md](ACCEPTANCE_TESTS.md) | Aşamalar ve ölçülebilir kabul kriterleri |

## Sahibinin verdiği kararlar (29 Kasım 2026)
- Yeni oyun eski kayıtları açmaz; kendi kayıt alanını kullanır.
- Yeni sürüm hazır olana kadar ayrı adreste yayınlanır, eski oyun yerinde kalır.
- Daramcık'ın kurgusu Kadıköy'den esinlenir; "Kıyıyaka" adı hiçbir yerde kullanılmaz.
- Telifli hiçbir varlık yok: bütün görseller kodla çizilir, oyunda tek bir resim dosyası bulunmaz.
- Ses kapalıdır (proje kuralı).

## Hızlı komutlar
```
node --test scripts/daramcik-rebuild.test.mjs      # simülasyon ve oyuncu testleri
node scripts/social-engine-next/build.mjs          # public/games/social-engine-next/ üret
node scripts/social-engine-next/build.mjs --check  # yayındaki dosyalar kaynakla aynı mı
node scripts/social-engine-next/serve.mjs          # http://127.0.0.1:8098/games/social-engine-next/
node scripts/social-engine-next/bot.mjs            # tarayıcıda otomatik oyuncu
```
Kaynakta bir şey değişince `build.mjs` çalıştırılıp çıkan dosyalar da commit edilir.
