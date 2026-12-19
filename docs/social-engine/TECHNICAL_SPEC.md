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

## Tek çizici

Simülasyon çizimden habersizdir. Çizici (`render/`, 2B tuval) `World`'ü okur ve `resize()` / `draw(world, view, time, frame)` çiftini sunar; kamera ve ekran-kare eşlemesi `ui/app.ts` içindedir.

18 Aralık 2026'ya kadar bunun yanında kütüphanesiz bir WebGL2 görünümü (`render3d/`) da vardı. Sahibinin bilgisayarında (Apple M2) saniyede 29 kare ve 100 ms'lik takılmalar verdiği için sahibinin onayıyla kaldırıldı; 2B görünüm aynı makinede sabit 60 kare verir. Aynı gün 2B görünüm düz üstten 3/4, piksel sanatı, koyu neon bir stile geçti: karo 40×30 piksel, sahne yarım çözünürlüklü bir sanat tuvaline çizilip yumuşatmasız büyütülür, yazılar tam çözünürlükte üstüne konur (`HANDOFF.md`, 6. bölüm, 10. madde).

Tarayıcı botu bütün oyun oturumunu bu görünümde oynar; ayrıca eski "Görüntü" seçimini saklamış bir oyuncunun oyununun sorunsuz açıldığını denetler.

## RPG katmanı (sürüm 9)

`sim/rpg.ts` oyuncunun `rpg` alanını yönetir: `attr` (altı nitelik, 1–10), `axp` (her niteliğin bir sonraki puana biriktirdiği deneyim), `xp`/`level`/`points` (seviye ve harcanmamış yetenek puanı), `perks` (ağaçta alınan basamaklar), `traits` (iki huy), `canta` (sırt çantası) ve `readDay`. Hepsi düz JSON'dur; kayıt ve testler ekransız çalışır. Diğer modüller niteliği doğrudan okumaz, `rpg.ts`'deki küçük çarpanları sorar (yorulma, alışma, delil, aranma, fiyat, ücret). Sürüm 9 öncesi kayıtlar açılmaz ve oyuncuya düz bir cümleyle söylenir (sahibinin "temiz başlangıç" kararı).

## Hikâyeler, zar, kavga (sürüm 10)

- `sim/story.ts`: sahneler veridir (`SCENES`); bir sahne konuşmada bir "kanca" seçeneği olarak görünür (`storyOptions`), açılınca seçenekleri konuşmanın seçeneklerinin yerine geçer (`storyChoose`). Zar: `chanceOf`, `roll` (dünyanın rastgele akışı). Oyuncuda `story` (zincir başına `{at, wait, end, f}`) ve `dice` (kişi başına son zar günü).
- `sim/fight.ts`: `World.fight` (`Fight` tipi). `startFight`, `fightMoves`, `moveChance`, `fightAct`, `fightClose`, `fightMinute`. Kavga sürerken oyuncu yürüyemez; arayüz paneli kendiliğinden açılır ve oyun durur, turlar `fightAct` ile ilerler.
- `sim/leisure.ts`: kıraathane tezgâhı (`LEISURE`, `leisureView`, `leisureAct`).
- Kayıt: sürüm 9 → 10 ileri taşınır (`decodeSave`); `slotOk` ikisini de açılabilir sayar.

### Son cila (19 Aralık 2026)

- `world/people.ts` `STORY_CAST` ve `world/lines.ts` `STORY_REMARKS`: hikâye kadrosu ve satırları yalnız Social Engine'dedir. `scripts/daramcik-lines-build.mjs` bunları süzer; ortak Daramcık paketi 43 komşuyla, bayt bayt aynı kalır. Kadroya biri eklenirse bu iki listeye de eklenmelidir, yoksa `scripts/daramcik-pack.test.mjs` kırılır.
- `sim/story.ts` `storyLine(w, id)`: defterdeki satır (nerede bulunur, neyi bekliyor). `dueScene` ve `storyLine` kayda dokunmaz (`peek`); hikâye ancak sahne açılınca başlar.
- Ara sahneler: `nuri15` (veresiye defteri, `f.help`) ve `deniz15` (mahalleyi gezdirme). `nuri2`'de `law + people + help >= 2` zarsız kazandırır.
- Hedefler: `story` (Mahalleli) ve `storyEnd` (Ayakta).
- Tabela ve oda panosu yazıları tam çözünürlükte `mc` üstüne yazılır (`roomSignWords`); sprite içine yazı boyanmaz.
- Hastaneden çıkan oyuncu İskele Meydanı'nda (24.5, 18) uyanır.
- Telefon (≤520 px): `#hud` ızgaradır; saat ve karakter kartı tek sıra, hedef altında hap biçiminde; konuşma seçenekleri tek sütun.
