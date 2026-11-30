# SOCIAL ENGINE (DARAMCIK)

Eski SOCIAL ENGINE "donuk" kaldığı için oyun Kasım 2026'da sıfırdan kuruldu ve 30 Kasım 2026'da
eskisinin yerine geçti: `/oyna/social-engine` adresi bu oyunu açar, dosyaları
`/games/social-engine/` altındadır. Eski oyunun kaynağı, testleri ve belgeleri depodan kaldırıldı.

| Belge | İçerik |
|---|---|
| [GAME_DESIGN.md](GAME_DESIGN.md) | Oyunun ne olduğu, dünya, oyuncu ne yapar |
| [SOCIETY_ENGINE.md](SOCIETY_ENGINE.md) | Mahallelinin nasıl yaşadığı |
| [TECHNICAL_SPEC.md](TECHNICAL_SPEC.md) | Klasörler, derleme, test, yayın |
| [ACCEPTANCE_TESTS.md](ACCEPTANCE_TESTS.md) | Aşamalar ve ölçülebilir kabul kriterleri |

## Sahibinin verdiği kararlar (29 Kasım 2026)
- Yeni oyun eski kayıtları açmaz; kendi kayıt alanını kullanır.
- 30 Kasım 2026: eski oyun kaldırıldı, yeni oyun onun adına ve adresine geçti; ayrı bir adres kullanılmaz.
- Daramcık'ın kurgusu Kadıköy'den esinlenir; "Kıyıyaka" adı hiçbir yerde kullanılmaz.
- Telifli hiçbir varlık yok: bütün görseller kodla çizilir, oyunda tek bir resim dosyası bulunmaz.
- Ses kapalıdır (proje kuralı).

## Hızlı komutlar
```
node --test scripts/social-engine-core.test.mjs      # simülasyon ve oyuncu testleri
node scripts/social-engine/build.mjs          # public/games/social-engine/ üret
node scripts/social-engine/build.mjs --check  # yayındaki dosyalar kaynakla aynı mı
node scripts/social-engine/serve.mjs          # http://127.0.0.1:8098/games/social-engine/
node scripts/social-engine/bot.mjs            # tarayıcıda otomatik oyuncu
```
Kaynakta bir şey değişince `build.mjs` çalıştırılıp çıkan dosyalar da commit edilir.
