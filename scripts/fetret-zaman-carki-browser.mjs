// Zaman Çarkı önizleme sayfasını başsız tarayıcıda sınar.
// Kullanım: node scripts/fetret-zaman-carki-browser.mjs [ekran-görüntüsü-klasörü]
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { chromium } from "playwright";
import { createStaticGameServer } from "./static-game-server.mjs";

const cikti = process.argv[2] ?? null;
if (cikti) await mkdir(cikti, { recursive: true });

const sunucu = createStaticGameServer("public/games/fetret");
await new Promise((tamam) => sunucu.listen(0, "127.0.0.1", tamam));
const adres = `http://127.0.0.1:${sunucu.address().port}/onizleme/zaman-carki.html`;
const tarayici = await chromium.launch({
  headless: true,
  executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined,
  args: ["--no-sandbox"],
});
const hatalar = [];

async function sayfaAc(gorunum) {
  const baglam = await tarayici.newContext({ viewport: gorunum });
  const sayfa = await baglam.newPage();
  sayfa.on("pageerror", (h) => hatalar.push(String(h)));
  sayfa.on("console", (m) => m.type() === "error" && hatalar.push(m.text()));
  await sayfa.goto(adres);
  await sayfa.waitForSelector(".zc-ana");
  return sayfa;
}
const gun = (sayfa) => sayfa.evaluate(() => window.fetretSaat.gun);
const cek = async (sayfa, ad) => cikti && sayfa.screenshot({ path: join(cikti, `${ad}.png`) });

try {
  const s = await sayfaAc({ width: 1100, height: 700 });
  assert.equal(await s.textContent(".zc-gun"), "1 Ağustos 1402");
  assert.equal(await s.getAttribute("#cark", "data-durum"), "duruyor", "oyun duraklamış açılır");
  await cek(s, "1-masaustu-acilis");

  // Adım: bir gün, bir hafta.
  await s.click('[data-adim="gun"]');
  await s.waitForFunction(() => window.fetretSaat.gun === 1 && !window.fetretSaat.calisiyor);
  await s.click('[data-adim="hafta"]');
  await s.waitForFunction(() => window.fetretSaat.gun === 8 && !window.fetretSaat.calisiyor);
  assert.equal(await s.textContent(".zc-gun"), "9 Ağustos 1402");

  // Akan zaman: hız 5'te ilerler, boşluk duraklatır.
  await s.keyboard.press("5");
  await s.keyboard.press("Space");
  assert.equal(await s.getAttribute("#cark", "data-durum"), "akiyor");
  await s.waitForFunction(() => window.fetretSaat.gun >= 14);
  await s.keyboard.press("Space");
  assert.equal(await s.getAttribute("#cark", "data-durum"), "duruyor");
  const durdugu = await gun(s);
  await s.waitForTimeout(250);
  assert.equal(await gun(s), durdugu, "duraklatınca gün ilerlemez");
  assert.match(await s.textContent(".zc-durum"), /Sen duraklattın/);

  // Mevsim sonu adımı, mevsim kapanışını işleyip güzün ilk gününde özetle durur.
  await s.click('[data-adim="mevsim"]');
  await s.waitForFunction(() => !window.fetretSaat.calisiyor);
  assert.equal(await s.textContent(".zc-gun"), "1 Eylül 1402");
  assert.match(await s.textContent(".zc-durum"), /Mevsim kapandı/);

  // "Sonraki olay": mevsim özetlerini atlamaz, Bayezid'in vefatında (9 Mart 1403) durmalı.
  await s.uncheck("#mevsimDur");
  await s.click('[data-adim="olay"]');
  await s.waitForFunction(() => !window.fetretSaat.calisiyor, null, { timeout: 30000 });
  assert.equal(await s.textContent(".zc-gun"), "9 Mart 1403");
  assert.match(await s.textContent(".zc-durum"), /kişi hakkında/);
  await cek(s, "2-masaustu-olayda-durdu");

  // Tehlike: hız 2 ile sınırlanır ve uyarı görünür.
  await s.check("#tehlike");
  assert.equal(await s.isVisible(".zc-uyari"), true);
  assert.equal(await s.getAttribute('[data-hiz="5"]', "data-kisik"), "evet");
  await s.uncheck("#tehlike");

  // Tur tur: hız basamakları gizlenir, saat kendiliğinden akmaz, ana düğme mevsimi bitirir.
  await s.click('[data-bicim="tur"]');
  assert.equal(await s.isHidden(".zc-hizlar"), true);
  assert.equal(await s.getAttribute(".zc-ana", "aria-label"), "Mevsimi bitir");
  const once = await gun(s);
  await s.waitForTimeout(250);
  assert.equal(await gun(s), once);
  await s.click(".zc-ana");
  await s.waitForFunction(() => !window.fetretSaat.calisiyor);
  assert.equal(await s.textContent(".zc-gun"), "1 Haziran 1403");
  await cek(s, "3-masaustu-tur-tur");

  // Kayıt: yenileyince gün ve biçim korunur, saat duraklamış açılır.
  await s.reload();
  await s.waitForSelector(".zc-ana");
  assert.equal(await s.textContent(".zc-gun"), "1 Haziran 1403");
  assert.equal(await s.getAttribute("#cark", "data-bicim"), "tur");
  assert.equal(await s.getAttribute("#cark", "data-durum"), "duruyor");

  // Dil.
  await s.selectOption("#dil", "en");
  assert.equal(await s.textContent(".zc-gun"), "1 June 1403");
  assert.equal(await s.getAttribute(".zc-ana", "aria-label"), "End season");
  await s.selectOption("#dil", "pl");
  assert.equal(await s.textContent(".zc-gun"), "1 czerwca 1403");

  // Telefon: çark alta sabitlenir, yatay taşma olmaz, dokunma hedefleri yeterince büyüktür.
  const m = await sayfaAc({ width: 375, height: 812 });
  const olcu = await m.evaluate(() => {
    const c = document.getElementById("cark").getBoundingClientRect();
    const kucuk = [...document.querySelectorAll("#cark button")]
      .filter((b) => b.offsetParent)
      .map((b) => b.getBoundingClientRect())
      .filter((r) => r.height < 40);
    return {
      alt: Math.round(c.bottom),
      genislik: Math.round(c.width),
      tasma: document.documentElement.scrollWidth > innerWidth,
      kucuk: kucuk.length,
    };
  });
  assert.deepEqual(olcu, { alt: 812, genislik: 375, tasma: false, kucuk: 0 });
  await cek(m, "4-telefon-acilis");

  assert.deepEqual(hatalar, [], "konsol hatası olmamalı");
  console.log("Zaman Çarkı tarayıcı sınaması geçti.");
} finally {
  await tarayici.close();
  sunucu.close();
}
