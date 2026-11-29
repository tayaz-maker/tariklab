# TECHNICAL_SPEC

## Klasörler
```
src/games/social-engine-next/
  core/    türler, tohumlu rastgelelik, saat
  world/   harita, kadro, konuşma metinleri
  sim/     simülasyon (yol bulma, mahalleli, vapur, kediler, oyuncu, kayıt)
  render/  çizim (zemin, binalar, eşyalar, insanlar, ışık)
  ui/      sayfa, arayüz, oyun döngüsü
  tests/   kabul testleri
scripts/social-engine-next/   build.mjs, serve.mjs, bot.mjs
scripts/daramcik-rebuild.test.mjs   testleri depo genel test koşusuna bağlar
public/games/social-engine-next/    yayınlanan derleme (commit edilir)
```

## İlkeler
- **Tekrarlanabilir simülasyon.** Dünya tek bir JSON nesnesidir (`World`). Sabit adım:
  saniyede 20 adım, 1 oyun dakikası = 20 adım. Rastgelelik dünyanın içindeki sayaçtan gelir.
  Simülasyonda trigonometri yoktur; aynı tohum her tarayıcıda aynı sonucu verir.
- **Çizim simülasyona dokunmaz.** Çizim yalnız okur; güvercinler, martılar, duman gibi süsler
  çizim tarafındadır ve kayda girmez.
- **Görseller kodla çizilir.** Canvas 2D; resim, ses ya da yazı tipi dosyası yoktur.
  Binalar ve zemin bir kez çizilip önbelleğe alınır; insanlar her karede çizilir.
- **Kayıt.** `localStorage`, anahtar öneki `tariklab.social-engine-next.`; sağlama toplamı
  bozuk kaydı reddeder. Otomatik kayıt saat başıdır, üç elle kayıt yeri vardır.
- **Derleme.** esbuild tek dosya üretir; dosya adında içerik özeti vardır
  (`app-<özet>.js`), böylece portalın servis çalışanı eski ve yeni sürümü karıştıramaz.

## Yayın
Mevcut Cloudflare Worker; yeni Worker yok, Vercel'e dokunulmaz. `main`e birleşince Cloudflare
kendiliğinden yayınlar; ardından `cloudflare-production.yml` `expected_sha` ile elle
tetiklenir.

## Bilinen tuzaklar
- `scripts/social-engine*` kalıbı eski oyunun saatler süren iş akışını tetikler; yeni oyunun
  depo kökündeki dosyalarına bu önekle ad verilmez.
- `public/games/social-engine-next/` ESLint dışındadır (üretilmiş dosya).
- QA kancası `?qa=1` ile açılır (`window.__se`); normal oyuncuya kapalıdır.
