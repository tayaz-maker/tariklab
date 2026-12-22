// FETRET: oyunu telefondan bilgisayara taşıma, gerçek tarayıcıda baştan sona. Telefonda oyun başlar, karar verilir, kod
// kopyalanır; başka bir tarayıcı profilinde (boş "bilgisayar") yapıştırılır ve aynı oyun açılır. Dosya yolu, bozuk kod,
// Kaydet penceresinden getirme ve dokunma hedefleri de sınanır.
// Kullanım: node scripts/fetret-kayit-tasi-browser.mjs [--serve public] [--motor chromium|webkit] [--shots <klasör>]
// fetret-browser.mjs (CI) aynı sınamayı Chromium'da çağırır.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import * as playwright from "playwright";
import { createStaticGameServer } from "./static-game-server.mjs";

export async function tasimaSinamasi(tarayici, kokAdres, { motor = "chromium", cikti = null } = {}) {
  const adres = `${kokAdres}/games/fetret/arayuz/v2/index.html`;
  const cihaz = async (telefon) => {
    const baglam = await tarayici.newContext({ viewport: telefon ? { width: 390, height: 765 } : { width: 1366, height: 820 }, deviceScaleFactor: telefon ? 3 : 1, isMobile: telefon, hasTouch: telefon, locale: "tr-TR", acceptDownloads: true, ...(motor === "chromium" ? { permissions: ["clipboard-read", "clipboard-write"] } : {}) });
    const sayfa = await baglam.newPage();
    const hatalar = [];
    sayfa.on("pageerror", (h) => hatalar.push(h.message));
    sayfa.on("console", (x) => x.type() === "error" && hatalar.push(x.text()));
    return { baglam, sayfa, hatalar };
  };
  const ozet = (sayfa) => sayfa.evaluate(() => {
    const { A } = window.__fetretV2;
    return { gun: A.hamSaat().gun, sehzade: A.ustCubuk().sehzade.id, akce: A.ustCubuk().hazine.akce, asker: A.ustCubuk().ordu.asker, tohum: A.hamDurum().tohum };
  });
  const cek = async (sayfa, ad) => cikti && (await sayfa.screenshot({ path: resolve(cikti, `tasi-${motor}-${ad}.png`) }));
  /** Bölümdeki düğme ve özetler en az 44 piksel, hiçbiri yana taşmıyor. */
  const hedefler = async (sayfa, secici, ad) => {
    const r = await sayfa.evaluate((s) => [...document.querySelectorAll(s)].filter((e) => e.getClientRects().length).map((e) => ({ boy: e.getBoundingClientRect().height, sag: e.getBoundingClientRect().right, en: innerWidth, ad: e.textContent.trim().slice(0, 30) })), secici);
    assert.ok(r.length, `${ad}: bölüm görünmüyor`);
    for (const x of r) assert.ok(x.boy >= 43.5 && x.sag <= x.en + 0.5, `${ad}: ${JSON.stringify(x)}`);
  };

  // Telefon: oyun başlar, bekleyen kararlar verilir, bir gün ilerler.
  const tel = await cihaz(true);
  await tel.sayfa.goto(`${adres}?sehzade=mehmed&mod=esnek&zorluk=sehzade&tohum=tasima`, { waitUntil: "load" });
  await tel.sayfa.waitForSelector('[data-is="harita"][data-hazir="1"]', { timeout: 60000 });
  await tel.sayfa.evaluate(() => {
    const { A } = window.__fetretV2;
    while (A.bekleyenKarar()) A.kararVer(A.bekleyenKarar().secenekler[0].id);
    A.ilerle();
    while (A.bekleyenKarar()) A.kararVer(A.bekleyenKarar().secenekler[0].id);
  });
  const telOzet = await ozet(tel.sayfa);
  await tel.sayfa.locator('[data-is="menu"]').click();
  await tel.sayfa.locator('[data-menu="kayit"]').click();
  await tel.sayfa.locator('[data-is="kod-kopyala"]:not([disabled])').waitFor({ timeout: 10000 });
  await hedefler(tel.sayfa, ".v2-tasi button:not(.v2-gizli)", "telefon");
  await tel.sayfa.locator('[data-is="tasi-gonder"]').scrollIntoViewIfNeeded();
  await tel.sayfa.locator('[data-is="kod-kopyala"]').click();
  await tel.sayfa.waitForFunction(() => /kopyalandı/.test(document.querySelector(".v2-tasi-durum").textContent), null, { timeout: 5000 });
  await cek(tel.sayfa, "telefon");
  // Kod panodan okunur (Chromium); WebKit başsızken pano okunamaz: aynı modülden yeniden kurulur.
  const kod = await tel.sayfa.evaluate(async (panodan) => {
    if (panodan) return navigator.clipboard.readText();
    const { koduKur } = await import("/games/fetret/arayuz/v2/kayit-tasi.js");
    return koduKur(window.__fetretV2.A.disaAktar().metin);
  }, motor === "chromium");
  assert.match(kod, /^FETRET[01]:[\w-]{500,}$/);
  // Dosya yolu: paylaşım yoksa dosya iner ve içinde aynı kod vardır.
  await tel.sayfa.evaluate(() => Object.defineProperty(navigator, "canShare", { value: undefined, configurable: true }));
  const [indirme] = await Promise.all([tel.sayfa.waitForEvent("download", { timeout: 10000 }), tel.sayfa.locator('[data-is="kod-dosya"]').click()]);
  assert.match(indirme.suggestedFilename(), /^fetret-mehmed-14\d\d\.txt$/);
  const dosya = await indirme.path();
  assert.equal(readFileSync(dosya, "utf8"), kod, "dosyada aynı kod");

  // Bilgisayar 1: boş tarayıcı, açılış ekranında kod yapıştırılır.
  const pc = await cihaz(false);
  await pc.sayfa.goto(adres, { waitUntil: "load" });
  const getir = pc.sayfa.locator('[data-is="secim-getir"]');
  await getir.locator("summary").click();
  await hedefler(pc.sayfa, '[data-is="secim-getir"] :is(summary, button)', "bilgisayar");
  await getir.locator('[data-is="kod-alani"]').fill("FETRET1:bozuk");
  await getir.locator('[data-is="kod-getir"]').click();
  await getir.locator(".v2-tasi-hata:not([hidden])").waitFor({ timeout: 5000 });
  assert.match(await getir.locator(".v2-tasi-hata").innerText(), /okunamadı/);
  const yer = await pc.sayfa.evaluate(() => {
    const k = (s) => document.querySelector(s).getBoundingClientRect();
    return { hata: k(".v2-tasi-hata").bottom, boy: innerHeight, bolum: [k('[data-is="secim-getir"]').left, k('[data-is="secim-getir"]').right], kartlar: [k(".v2-senaryolar").left, k(".v2-senaryolar").right] };
  });
  assert.ok(yer.hata <= yer.boy + 0.5, `hata yazısı ekranda: ${JSON.stringify(yer)}`);
  assert.ok(yer.bolum.every((x, i) => Math.abs(x - yer.kartlar[i]) < 1.5), `bölüm kartlarla hizalı: ${JSON.stringify(yer)}`);
  await cek(pc.sayfa, "bilgisayar-hata");
  await getir.locator('[data-is="kod-alani"]').fill(`Oyunum:\n${kod}\n`);
  await getir.locator('[data-is="kod-getir"]').click();
  await pc.sayfa.waitForSelector('[data-is="harita"][data-hazir="1"]', { timeout: 60000 });
  assert.deepEqual(await ozet(pc.sayfa), telOzet, "bilgisayarda telefondaki oyun açılır");
  await cek(pc.sayfa, "bilgisayar");
  // Sayfa yenilenince oyun durur (otomatik kayıt). Harita otursun: WebKit yarım kalan resim yüklemesini hata diye yazar.
  await pc.sayfa.waitForFunction(() => ["bosta", "doseme"].every((x) => document.querySelector(".harita-tuval")?.dataset[x] === "1"), null, { timeout: 60000 });
  await pc.sayfa.goto(adres, { waitUntil: "load" });
  await pc.sayfa.locator('[data-yuva="otomatik"] [data-is="kayit-yukle"]').click();
  await pc.sayfa.waitForSelector('[data-is="harita"][data-hazir="1"]', { timeout: 60000 });
  assert.deepEqual(await ozet(pc.sayfa), telOzet);

  // Bilgisayar 2: başka oyun sürerken Kaydet penceresinden dosyayla getirilir; eski oyun "Önceki oyun" olur.
  const pc2 = await cihaz(false);
  await pc2.sayfa.goto(`${adres}?sehzade=isa&mod=esnek&tohum=eski`, { waitUntil: "load" });
  await pc2.sayfa.waitForSelector('[data-is="harita"][data-hazir="1"]', { timeout: 60000 });
  await pc2.sayfa.evaluate(() => {
    const { A } = window.__fetretV2;
    while (A.bekleyenKarar()) A.kararVer(A.bekleyenKarar().secenekler[0].id);
  });
  await pc2.sayfa.locator('[data-is="menu"]').click();
  await pc2.sayfa.locator('[data-menu="kayit"]').click();
  await cek(pc2.sayfa, "pencere");
  await pc2.sayfa.locator('[data-is="tasi-getir"] [data-is="kod-dosya-sec"]').setInputFiles(dosya);
  await pc2.sayfa.waitForFunction(() => window.__fetretV2.A.ustCubuk().sehzade.id === "mehmed", null, { timeout: 10000 });
  await pc2.sayfa.locator('[data-is="pencere"]').waitFor({ state: "hidden" });
  assert.deepEqual(await ozet(pc2.sayfa), telOzet);
  assert.equal(await pc2.sayfa.evaluate(() => window.__fetretV2.A.oncekiKayit()?.sehzade), "isa", "bu cihazdaki oyun silinmez");
  for (const c of [tel, pc, pc2]) {
    assert.deepEqual(c.hatalar, [], "tarayıcı hatası olmamalı");
    await c.baglam.close();
  }
  console.log(`Oyunu taşıma (${motor}): kod ${kod.length} harf; kopyala-yapıştır, dosya, bozuk kod, yenileme ve "Önceki oyun" geçti.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const arg = (ad, v) => {
    const i = process.argv.indexOf(`--${ad}`);
    return i > 0 ? process.argv[i + 1] : v;
  };
  const motor = arg("motor", "chromium");
  const sunucu = createStaticGameServer(resolve(arg("serve", "public")));
  await new Promise((t) => sunucu.listen(0, "127.0.0.1", t));
  const tarayici = await playwright[motor].launch({ headless: true, ...(motor === "chromium" ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined, args: ["--no-sandbox"] } : {}) });
  try {
    await tasimaSinamasi(tarayici, `http://127.0.0.1:${sunucu.address().port}`, { motor, cikti: arg("shots", null) });
  } finally {
    await tarayici.close();
    sunucu.close();
  }
}
