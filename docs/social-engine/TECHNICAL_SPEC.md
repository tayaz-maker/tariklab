# TECHNICAL_SPEC

## Klasörler
```
src/games/social-engine/
  core/    türler, tohumlu rastgelelik, saat
  world/   harita, kadro, konuşma metinleri
  sim/     simülasyon (yol bulma, mahalleli, vapur, kediler, oyuncu, kayıt)
  render/  çizim (zemin, binalar, eşyalar, insanlar, ışık)
  ui/      sayfa, arayüz, oyun döngüsü
  tests/   kabul testleri
scripts/social-engine/   build.mjs, serve.mjs, bot.mjs
scripts/social-engine-core.test.mjs   testleri depo genel test koşusuna bağlar
public/games/social-engine/    yayınlanan derleme (commit edilir)
```

## İlkeler
- **Tekrarlanabilir simülasyon.** Dünya tek bir JSON nesnesidir (`World`). Sabit adım:
  saniyede 20 adım, 1 oyun dakikası = 20 adım. Rastgelelik dünyanın içindeki sayaçtan gelir.
  Simülasyonda trigonometri yoktur; aynı tohum her tarayıcıda aynı sonucu verir.
- **Çizim simülasyona dokunmaz.** Çizim yalnız okur; güvercinler, martılar, duman gibi süsler
  çizim tarafındadır ve kayda girmez.
- **Görseller kodla çizilir.** Canvas 2D; resim, ses ya da yazı tipi dosyası yoktur.
  Binalar ve zemin bir kez çizilip önbelleğe alınır; insanlar her karede çizilir.
- **Kayıt.** `localStorage`, anahtar öneki `tariklab.social-engine.`; sağlama toplamı
  bozuk kaydı reddeder. Otomatik kayıt saat başıdır, üç elle kayıt yeri vardır.
- **Derleme.** esbuild tek dosya üretir; dosya adında içerik özeti vardır
  (`app-<özet>.js`), böylece portalın servis çalışanı eski ve yeni sürümü karıştıramaz.

## Yayın
Mevcut Cloudflare Worker; yeni Worker yok, Vercel'e dokunulmaz. `main`e birleşince Cloudflare
kendiliğinden yayınlar; ardından `cloudflare-production.yml` `expected_sha` ile elle
tetiklenir.

## Bilinen tuzaklar
- `scripts/social-engine-core.test.mjs` genel birim testlerinden ayrı, tek başına koşan iştir ve
  içeriği `scripts/ci-optimization.test.mjs` içinde özetle sabitlenmiştir: değiştirirsen özeti de güncelle.
- `public/games/social-engine/` ESLint dışındadır (üretilmiş dosya).
- QA kancası `?qa=1` ile açılır (`window.__se`); normal oyuncuya kapalıdır.

## İki çizici, tek oyun

Simülasyon çizimden habersizdir. İki çizici aynı `World`'ü okur ve aynı `resize()` / `draw(world, view, time, frame)` çiftini sunar; kamera ve ekran-kare eşlemesi de aynıdır, bu yüzden girdi ve oynanış ikisi arasında değişmez.

- `render/` — 2B tuval üzerinde boyanmış izometrik görünüm. Her zaman kullanılabilir.
- `render3d/` — kütüphanesiz, WebGL2 üzerinde ışıklı görünüm: `geo.ts` köşe verisini üretir (düz ve yumuşak gölgeli şekiller), `gl.ts` motordur (gölge haritalı güneş, gök ve zemin ışığı, 24'e kadar nokta ışık, derinlikten ortam gölgesi, parlama, filmik ton eğrisi, gren), `city.ts` duran her şeyi kurar (cephe ve zemin dokuları 2B boyacılardan gelir; çatılar ve tenteler onlardan ağ olarak yakalanır), `props3d.ts` ve `actors.ts` elle kurulmuş modelleri tutar, `renderer3d.ts` kareyi birleştirir ve konuşma ile işaretleri sahnenin üstündeki saydam tuvale çizer.

Hangisi çalışır: tarayıcı donanımsal WebGL2 sunuyorsa 3B; yazılımsal grafikte ya da `?r=2d` ile 2B; `?r=3d` 3B'yi zorlar. 3B görünüm çizim hedeflerini kuramazsa, bağlamını kaybederse ya da çizerken hata verirse oyun aynı karede 2B görünüme geçer ve sürer. 3B görünüm kareler uzadığında iç çözünürlüğünü kendisi düşürür.

Tarayıcı botu ikisini de kapsar: bütün oyun oturumu 2B görünümde, ardından 3B görünümde bir başlangıç (gerçek bir resim çiziliyor, hata yok) ve zorla bozma (oyun 2B'de sürüyor).
