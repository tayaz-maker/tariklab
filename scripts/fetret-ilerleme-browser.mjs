// FETRET ilerleme tarayıcı testi (K-155): oyuncu her an "ne oldu, ne işe yarar, şimdi ne yapmalı" sorusunun yanıtını
// ekranda bulur.
//   1) karar verilince pencere sonuç sayfasına döner: değişen sayılar üst çubukla aynı, "Devam et" hep ekranda, odak onda;
//   2) Taht yolu şeridi nerede olunduğunu ve sıradaki işi söyler; iki düğmesi de yerine götürür;
//   3) savaşta kısa sahne oynar (tuşla geçilir), rapor neyin değiştiğini yazar, kapanınca harita alınan ile kayar ve
//      şerit açılır; sıra hep budur;
//   4) mevsim kapanınca özet açılır, "Zamanı akıt" saati yürütür; Ayarlar'dan kapatılınca saat durmadan akar;
//   5) az hareket tercihinde sahne oynamaz, rapor doğrudan açılır;
//   6) kabartma haritada alınan ilin boyası rapor kapandıktan sonra, görünür yerde yayılır ve sonunda durur;
//   7) şeride yazılabilecek her söz (en uzun il adıyla) her boyda ve üç dilde sığar, şeridin boyu değişmez;
//   8) hiçbir boyda yatay taşma, ekrandan çıkan düğme ya da kesilen yazı yoktur (TR, EN, PL).
// Kullanım: node scripts/fetret-ilerleme-browser.mjs [--serve public] [--shots <klasör>]
import assert from "node:assert/strict";
import { mkdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { chromium } from "playwright";
import { createStaticGameServer } from "./static-game-server.mjs";

const arg = (ad, varsayilan) => {
  const i = process.argv.indexOf(`--${ad}`);
  return i > 0 ? process.argv[i + 1] : varsayilan;
};
const cikti = arg("shots", null);
if (cikti) mkdirSync(cikti, { recursive: true });
const sunucu = createStaticGameServer(resolve(arg("serve", "public")));
await new Promise((tamam) => sunucu.listen(0, "127.0.0.1", tamam));
const kok = `http://127.0.0.1:${sunucu.address().port}/games/fetret/arayuz/v2/index.html`;
const tarayici = await chromium.launch({ headless: true, executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined, args: ["--no-sandbox"] });

const ILK = "[data-is=olay-penceresi]";
/** Görünür bölgenin dışına çıkan ya da yazısı kesilen öğeler (yalnız verilen kapların içi). */
const tasanlar = (p, kaplar) =>
  p.evaluate((kaplar) => {
    const l = [];
    if (document.documentElement.scrollWidth > innerWidth) l.push("sayfa yatay taşıyor");
    for (const kap of document.querySelectorAll(kaplar)) {
      if (!kap.getClientRects().length) continue;
      for (const el of kap.querySelectorAll("button, strong, span, p, h2, h3")) {
        const r = el.getBoundingClientRect();
        if (!r.width || !r.height) continue;
        if (r.left < -1 || r.right > innerWidth + 1) l.push(`${el.className || el.tagName}: ${Math.round(r.left)}-${Math.round(r.right)} (${el.textContent.trim().slice(0, 40)})`);
        if (el.childElementCount === 0 && el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).overflow !== "visible") l.push(`kesik yazı: ${el.textContent.trim().slice(0, 60)}`);
      }
    }
    return l;
  }, kaplar);
const kapali = (p, sec) => p.waitForFunction((s) => !document.querySelector(s)?.getClientRects().length, sec, { timeout: 15000 });

async function oyunAc({ en, boy, dil, azalt = false }) {
  const dar = en < 1000;
  const baglam = await tarayici.newContext({ viewport: { width: en, height: boy }, isMobile: dar, hasTouch: dar, locale: "tr-TR", reducedMotion: azalt ? "reduce" : "no-preference" });
  const p = await baglam.newPage();
  const hatalar = [];
  p.on("console", (m) => m.type() === "error" && hatalar.push(m.text()));
  p.on("pageerror", (h) => hatalar.push(h.message));
  await p.goto(`${kok}?sehzade=mehmed&mod=tarihi&tohum=a1&dil=${dil}`);
  await p.waitForSelector('[data-is="harita"][data-hazir="1"]', { timeout: 60000 });
  return { baglam, p, hatalar };
}

const boylar = [
  { en: 390, boy: 844, dil: "tr" },
  { en: 390, boy: 632, dil: "en" },
  { en: 320, boy: 568, dil: "pl" },
  { en: 844, boy: 390, dil: "tr" },
  { en: 600, boy: 900, dil: "en" },
  { en: 568, boy: 320, dil: "pl" },
  { en: 1440, boy: 900, dil: "en" },
];

for (const b of boylar) {
  const ad = `${b.en}x${b.boy} ${b.dil}`;
  const { baglam, p, hatalar } = await oyunAc(b);
  const cek = (n) => (cikti ? p.screenshot({ path: resolve(cikti, `${b.en}x${b.boy}-${b.dil}-${n}.png`) }) : null);
  const ust = () => p.evaluate(() => Object.fromEntries([...document.querySelectorAll("[data-kaynak=hazine] .v2-kaynak-deger, [data-kaynak=asker] .v2-kaynak-deger, [data-mesruiyet] .v2-mes-deger")].map((x) => [x.closest("[data-mesruiyet]")?.dataset.mesruiyet ?? { hazine: "akce", asker: "asker" }[x.closest("[data-kaynak]").dataset.kaynak], x.textContent])));

  // 1) Kararın sonucu.
  assert.equal(await p.locator(`${ILK}[data-hal="kart"] .v2-etki-ne`).count() > 0, true, `${ad}: seçenek, desteğin ne işe yaradığını söyler`);
  const once = await ust();
  await p.locator(`${ILK} .v2-secenek`).first().click();
  await p.locator(`${ILK}[data-hal="sonuc"]`).waitFor();
  await p.waitForTimeout(700);
  const sonra = await ust();
  const satirlar = await p.locator(`${ILK} [data-kalem]`).evaluateAll((l) => l.map((x) => ({ id: x.dataset.kalem, once: x.querySelector(".v2-kalem-once")?.firstChild.textContent ?? null, sonra: x.querySelector(".v2-kalem-deger > strong").textContent, ne: x.querySelector(".v2-kalem-ne").textContent })));
  assert.ok(satirlar.length >= 1, `${ad}: değişen kalem yazılır`);
  for (const s of satirlar) {
    if (s.id !== "il") assert.deepEqual([s.once, s.sonra], [once[s.id], sonra[s.id]], `${ad}: ${s.id} üst çubukla aynı`);
    assert.ok(s.ne.length > 8, `${ad}: ${s.id} ne işe yaradığını söyler`);
  }
  for (const [id, n] of Object.entries(sonra)) if (n !== once[id]) assert.ok(satirlar.some((s) => s.id === id), `${ad}: üst çubukta değişen ${id} sonuçta da yazar`);
  const devam = await p.locator('[data-is="sonuc-devam"]').evaluate((d) => ({ odak: document.activeElement === d, alt: d.getBoundingClientRect().bottom, ust: d.getBoundingClientRect().top, boy: innerHeight, en: d.getBoundingClientRect().height }));
  assert.ok(devam.odak && devam.ust > 0 && devam.alt <= devam.boy && devam.en >= 43.5, `${ad}: "Devam et" kaydırmadan ekranda ve odakta (${JSON.stringify(devam)})`);
  assert.deepEqual(await tasanlar(p, ILK), [], `${ad}: sonuç sayfası`);
  await cek("sonuc");
  for (let i = 0; i < 20 && (await p.locator(ILK).count()); i++) {
    const d = p.locator('[data-is="sonuc-devam"]');
    await ((await d.count()) ? d : p.locator(`${ILK} .v2-secenek`).first()).click();
    await p.waitForTimeout(80);
  }

  // 2) Taht yolu şeridi.
  const yol = await p.evaluate(() => window.__fetretV2.A.yol());
  const serit = p.locator('[data-is="yol-seridi"]');
  assert.equal(await serit.isVisible(), true, `${ad}: şerit haritanın üstünde`);
  assert.match(await serit.locator(".v2-yol-sayi").innerText(), new RegExp(`^${yol.il}/${yol.gereken}`), `${ad}: tuttuğun il / tahtın istediği`);
  for (const d of await serit.locator("button").all()) assert.ok((await d.boundingBox()).height >= 44, `${ad}: şeridin düğmeleri dokunulacak boyda`);
  assert.deepEqual(await tasanlar(p, '[data-is="yol-seridi"]'), [], `${ad}: şerit`);
  await cek("serit");
  await p.locator('[data-is="yol-hedef"]').click();
  await p.locator('[data-is="pencere"][data-tur="yol"]').waitFor();
  assert.equal(await p.locator('[data-is="pencere"] [data-kalem]').count(), 7, `${ad}: başladığından beri yedi kalem`);
  assert.deepEqual(await tasanlar(p, '[data-is="pencere"]'), [], `${ad}: Taht yolu penceresi`);
  await cek("yol");
  await p.locator('[data-is="yol-haritada"]').click();
  await p.waitForFunction(() => document.querySelector(".harita-tuval")?.dataset.mod === "fetih", null, { timeout: 5000 });
  // Destek kartı ve Divan kartı: ne işe yaradığı ve düşünce ne olacağı.
  for (const sec of ['[data-mesruiyet="halk"]', '[data-kaynak="divan"]']) {
    await p.locator(sec).click();
    await p.locator(".v2-ipucu").first().waitFor();
    assert.ok((await p.locator(".v2-ipucu").first().innerText()).length > 120, `${ad}: ${sec} açıklaması`);
    assert.deepEqual(await tasanlar(p, ".v2-ipucu"), [], `${ad}: ${sec}`);
    await p.keyboard.press("Escape");
    await kapali(p, ".v2-ipucu");
  }
  // Sıradaki iş önerinin yerine götürür: ilk mevsimde Ankara seferi (haritada kartı açılır).
  assert.equal(await p.evaluate(() => window.__fetretV2.A.oneriler()[0].il), "ankara");
  await p.locator('[data-is="yol-is"]').click();
  await p.locator('[data-is="harita-emir"][data-tip="sefer"]').first().waitFor();
  await p.locator('[data-is="harita-emir"][data-tip="sefer"]').first().click();

  // 3) Savaş: sahne → rapor → harita ve şerit.
  const ilerle = () =>
    p.evaluate(() => {
      const { A } = window.__fetretV2;
      const gorunur = (s) => Boolean(document.querySelector(s)?.getClientRects().length);
      for (let i = 0; i < 40; i++) {
        for (let k = 0; A.bekleyenKarar() && k < 9; k++) A.kararVer(A.bekleyenKarar().secenekler[0].id);
        A.ilerle();
        if (gorunur('[data-is="gecis"]') || gorunur('[data-is="ek-katman"]') || gorunur('[data-is="mujde"]')) return true;
      }
      return false;
    });
  assert.equal(await ilerle(), true);
  const sahne = p.locator('[data-is="gecis"]');
  assert.equal(await sahne.isVisible(), true, `${ad}: savaş sahnesi oynar`);
  assert.equal(await p.locator('[data-is="ek-katman"]').isVisible(), false, `${ad}: rapor sahne bitmeden açılmaz`);
  await p.waitForTimeout(1700);
  assert.deepEqual(await tasanlar(p, '[data-is="gecis"]'), [], `${ad}: sahne`);
  await cek("sahne");
  await p.keyboard.press("Enter");
  await kapali(p, '[data-is="gecis"]');
  await p.locator('[data-is="pencere"][data-tur="savas"]').waitFor();
  assert.ok((await p.locator('[data-is="savas-degisen"] [data-kalem="il"]').count()) === 1, `${ad}: rapor alınan ili yazar`);
  assert.equal(await p.locator('[data-is="mujde"]').isVisible(), false, `${ad}: şerit raporu bekler`);
  await p.waitForTimeout(700);
  assert.deepEqual(await tasanlar(p, '[data-is="pencere"]'), [], `${ad}: savaş raporu`);
  await cek("rapor");
  await p.locator('[data-is="savas-devam"]').click();
  await p.locator('[data-is="mujde"]').waitFor();
  const parlayan = await p.evaluate(() => {
    const s = document.querySelector(".harita-tuval").__sahne();
    return { efekt: s.canli.efekt, cerceve: s.kabartma ? s.kabartma.cerceveler.filter((c) => c.tur === "secili").map((c) => c.bolge) : ["ankara"] };
  });
  assert.ok(parlayan.efekt.includes("fetih:ankara") && parlayan.cerceve.includes("ankara"), `${ad}: harita alınan ili gösterir (${JSON.stringify(parlayan)})`);
  await p.waitForTimeout(700);
  assert.match(await p.locator('[data-is="mujde"]').innerText(), /Ankara/, `${ad}: şerit ili söyler`);
  assert.deepEqual(await tasanlar(p, '[data-is="mujde"]'), [], `${ad}: şerit`);
  const [sahneK, mujdeK] = await p.evaluate(() => [document.querySelector(".v2-harita-sahne"), document.querySelector('[data-is="mujde"]')].map((x) => (({ top, bottom, height }) => ({ top, bottom, height }))(x.getBoundingClientRect())));
  assert.ok(mujdeK.top >= sahneK.top - 1 && mujdeK.bottom <= sahneK.bottom && mujdeK.height < sahneK.height * 0.62, `${ad}: şerit haritanın içinde kalır ve onu örtmez (${JSON.stringify([sahneK, mujdeK])})`);
  await cek("fetih");
  await p.locator('[data-is="mujde"]').click();
  await kapali(p, '[data-is="mujde"]');
  assert.match(await serit.locator(".v2-yol-fark").innerText(), /^\+\d/, `${ad}: şerit başından beri kazanılanı yazar`);

  // 4) Mevsim özeti.
  for (let i = 0; i < 12 && !(await p.locator('[data-is="pencere"][data-tur="mevsim"]').isVisible()); i++) {
    await ilerle();
    if (await sahne.isVisible()) await p.keyboard.press("Enter");
    await p.waitForTimeout(150);
    if (await p.locator('[data-is="savas-devam"]').isVisible()) await p.locator('[data-is="savas-devam"]').click();
    if (await p.locator('[data-is="mujde"]').isVisible()) await p.locator('[data-is="mujde"]').click();
    await p.waitForTimeout(100);
  }
  await p.locator('[data-is="pencere"][data-tur="mevsim"]').waitFor();
  await p.waitForTimeout(700);
  assert.ok((await p.locator('[data-is="pencere"] [data-kalem]').count()) >= 2, `${ad}: mevsimde değişenler`);
  assert.deepEqual(await tasanlar(p, '[data-is="pencere"]'), [], `${ad}: mevsim özeti`);
  const mevsimDevam = await p.locator('[data-is="mevsim-devam"]').evaluate((d) => [document.activeElement === d, d.getBoundingClientRect().bottom <= innerHeight]);
  assert.deepEqual(mevsimDevam, [true, true], `${ad}: "Zamanı akıt" ekranda ve odakta`);
  await cek("mevsim");
  await p.locator('[data-is="mevsim-devam"]').click();
  await p.waitForFunction(() => window.__fetretV2.A.saatDurumu().calisiyor, null, { timeout: 3000 });
  await p.evaluate(() => window.__fetretV2.A.oynatDuraklat());
  assert.deepEqual(hatalar, [], `${ad}: sayfa hatası olmamalı`);
  await baglam.close();
  console.log(`${ad}: karar sonucu, Taht yolu, savaş sahnesi, fetih şeridi ve mevsim özeti geçti.`);
}

// 4b) Özet kapalıyken saat mevsim sonunda durmaz; yalnız şerit çıkar. 5) Az hareket: sahne yok, rapor doğrudan.
{
  const { baglam, p, hatalar } = await oyunAc({ en: 390, boy: 844, dil: "tr", azalt: true });
  await p.evaluate(() => {
    const { A } = window.__fetretV2;
    for (let i = 0; A.bekleyenKarar() && i < 9; i++) A.kararVer(A.bekleyenKarar().secenekler[0].id);
    A.oyna(A.ilEmirleri("ankara")[0].ham);
    window.__sahne = 0;
    new MutationObserver(() => (window.__sahne += document.querySelector('[data-is="gecis"]').hidden ? 0 : 1)).observe(document.querySelector('[data-is="gecis"]'), { attributes: true });
    for (let i = 0; i < 12 && !document.querySelector('[data-is="ek-katman"]').getClientRects().length; i++) {
      for (let k = 0; A.bekleyenKarar() && k < 9; k++) A.kararVer(A.bekleyenKarar().secenekler[0].id);
      A.ilerle();
    }
  });
  await p.locator('[data-is="pencere"][data-tur="savas"]').waitFor({ timeout: 3000 });
  assert.equal(await p.evaluate(() => window.__sahne), 0, "az harekette sahne oynamaz");
  await p.locator('[data-is="savas-devam"]').click();
  await p.locator('[data-is="mujde"]').waitFor();
  assert.equal(await p.evaluate(() => getComputedStyle(document.querySelector(".v2-mujde-zemin")).animationName), "none", "şerit kıpırdamadan durur");
  await p.locator('[data-is="mujde"]').click();
  await p.locator('[data-is="menu"]').click();
  await p.locator('[data-menu="ayarlar"]').click();
  await p.locator('[data-is="ayar-mevsim"]').click();
  await p.locator('[data-is="pencere-kapat"]').click();
  const gecti = await p.evaluate(async () => {
    const { A } = window.__fetretV2;
    A.hizAyarla(5);
    const tur = A.ustCubuk().tarih.turNo;
    const son = performance.now() + 60000;
    while (A.ustCubuk().tarih.turNo === tur && performance.now() < son) {
      for (let k = 0; A.bekleyenKarar() && k < 9; k++) A.kararVer(A.bekleyenKarar().secenekler[0].id);
      document.querySelector('[data-is="ek-katman"]:not([hidden]) [data-is="pencere-kapat"]')?.click();
      if (!A.saatDurumu().calisiyor) document.querySelector('[data-is="oynat"]').click();
      await new Promise((t) => requestAnimationFrame(t));
    }
    return { yeni: A.ustCubuk().tarih.turNo > tur, neden: A.saatDurumu().durmaNedeni };
  });
  assert.ok(gecti.yeni && gecti.neden !== "mevsim_ozeti", `özet kapalıyken saat mevsim sonunda durmaz (${JSON.stringify(gecti)})`);
  assert.equal(await p.locator('[data-is="pencere"][data-tur="mevsim"]').isVisible(), false);
  assert.deepEqual(hatalar, []);
  await baglam.close();
  console.log("Az hareket ve kapalı özet: sahne yok, rapor doğrudan, saat mevsim sonunda durmuyor.");
}
// 7) Şeridin bütün sözleri: sözlükteki her kısa öneri ve duruş nedeni, o dildeki en uzun il adıyla.
for (const dil of ["tr", "en", "pl"]) {
  const oku = (yol) => JSON.parse(readFileSync(resolve(arg("serve", "public"), "games/fetret", yol), "utf8"));
  const [sozluk, oyun] = [oku(`dil/${dil}.json`), oku("veri/oyun_verisi.json")];
  const ceviri = dil === "tr" ? {} : oku(`veri/ceviri/${dil}.json`).oyun.bolgeler;
  const enUzun = oyun.bolgeler.map((b) => ceviri[b.id]?.kisa ?? b.kisa ?? b.ad).sort((x, y) => y.length - x.length)[0];
  const sozler = (kalip) => Object.entries(sozluk).flatMap(([k, v]) => (kalip.test(k) ? (typeof v === "string" ? [v] : Object.values(v)) : [])).map((x) => x.replace("{il}", enUzun).replace("{n}", "88"));
  const [isler, ustler] = [sozler(/^v2\.simdi\.(kisa\.|karar$)/), sozler(/^v2\.(durdu\.|simdi\.(sirada|akiyor)$)/)];
  assert.ok(isler.length >= 12 && ustler.length >= 6, `${dil}: şeridin sözleri okunur (${isler.length}, ${ustler.length})`);
  const { baglam, p, hatalar } = await oyunAc({ en: 390, boy: 844, dil });
  for (const [en, boy] of [[320, 568], [360, 640], [375, 667], [390, 844], [412, 915], [600, 900], [700, 900], [768, 1024], [1024, 768], [1440, 900], [844, 390], [667, 375], [640, 360], [568, 320], [480, 320]]) {
    await p.setViewportSize({ width: en, height: boy });
    await p.waitForTimeout(150);
    const sorun = await p.evaluate(async ({ isler, ustler }) => {
      const serit = document.querySelector('[data-is="yol-seridi"]');
      const bul = (s) => serit.querySelector(s);
      const [metin, ust, sayi, fark] = [bul(".v2-yol-metin"), bul(".v2-yol-is .v2-yol-ust"), bul(".v2-yol-sayi strong > span"), bul(".v2-yol-fark")];
      const l = [];
      const ilkBoy = serit.getBoundingClientRect().height;
      const bak = (el) => {
        if (!el.getClientRects().length) return;
        const [r, d] = [el.getBoundingClientRect(), el.closest("button").getBoundingClientRect()];
        if (el.scrollWidth > el.clientWidth && getComputedStyle(el).display !== "inline") l.push(`kesik: ${el.textContent} (${el.scrollWidth} > ${el.clientWidth})`);
        if (getComputedStyle(el).overflowY === "hidden" && el.scrollHeight > el.clientHeight + 1) l.push(`alttan kesik: ${el.textContent} (${el.scrollHeight} > ${el.clientHeight})`);
        if (r.right > d.right - 6 || r.top < d.top - 1 || r.bottom > d.bottom + 1) l.push(`düğmeden taşıyor: ${el.textContent}`);
        if (serit.getBoundingClientRect().height !== ilkBoy) l.push(`şeridin boyu değişti: ${el.textContent} (${ilkBoy} → ${serit.getBoundingClientRect().height})`);
      };
      sayi.textContent = sayi.textContent.replace("5/", "36/");
      fark.textContent = "+31";
      for (const el of [sayi.parentElement, fark, bul(".v2-yol-hedef .v2-yol-ust")]) bak(el);
      for (const [i, x] of isler.entries()) {
        metin.textContent = x;
        serit.style.width = `${serit.parentElement.clientWidth - (i % 2)}px`; // en değişince şerit sözü yeniden ölçer
        for (let k = 0; k < 2; k++) await new Promise((t) => requestAnimationFrame(() => setTimeout(t, 0)));
        bak(metin);
      }
      metin.textContent = isler.at(-1);
      serit.style.width = "";
      for (let k = 0; k < 2; k++) await new Promise((t) => requestAnimationFrame(() => setTimeout(t, 0)));
      for (const x of ustler) {
        ust.textContent = x;
        bak(ust);
      }
      fark.textContent = "";
      sayi.textContent = sayi.textContent.replace("36/", "5/");
      return l;
    }, { isler, ustler });
    assert.deepEqual(sorun, [], `${en}x${boy} ${dil}: şeridin sözleri`);
  }
  assert.deepEqual(hatalar, []);
  await baglam.close();
  console.log(`Şerit (${dil}): ${isler.length} iş ve ${ustler.length} üst söz, en uzun adla ("${enUzun}"), on beş boyda sığıyor.`);
}
await tarayici.close();

// 6) Kabartma harita: fetih boyası raporun altında geçip gitmez; pencere kapanınca eski sahibinin renginden başlayıp yayılır.
{
  const gl = await chromium.launch({ headless: true, executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined, args: ["--no-sandbox", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  const p = await gl.newPage({ viewport: { width: 1024, height: 768 }, locale: "tr-TR" });
  const hatalar = [];
  p.on("console", (m) => m.type() === "error" && hatalar.push(m.text()));
  p.on("pageerror", (h) => hatalar.push(h.message));
  await p.addInitScript(() => localStorage.setItem("fetret.harita.gorunum", JSON.stringify({ su: false })));
  await p.goto(`${kok}?sehzade=mehmed&mod=tarihi&tohum=a1&dil=tr&harita=gl`);
  await p.waitForFunction(() => document.querySelector(".harita-tuval")?.dataset.cizim === "kabartma", null, { timeout: 90000 });
  await p.evaluate(() => {
    const { A } = window.__fetretV2;
    for (let i = 0; A.bekleyenKarar() && i < 9; i++) A.kararVer(A.bekleyenKarar().secenekler[0].id);
    A.oyna(A.ilEmirleri("ankara")[0].ham);
    for (let i = 0; i < 40 && !document.querySelector('[data-is="gecis"]').getClientRects().length; i++) {
      for (let k = 0; A.bekleyenKarar() && k < 9; k++) A.kararVer(A.bekleyenKarar().secenekler[0].id);
      A.ilerle();
    }
  });
  await p.keyboard.press("Enter");
  await p.locator('[data-is="pencere"][data-tur="savas"]').waitFor();
  const fetih = () => document.querySelector(".harita-tuval").__sahne().kabartma.fetih;
  await p.waitForFunction(`!(${fetih})().length`, null, { timeout: 60000 }); // raporun altında geçen ilk yayılma bitti
  await p.locator('[data-is="savas-devam"]').click();
  const paylar = await p.evaluate(async (oku) => {
    const fetih = new Function(`return (${oku})()`);
    const l = [];
    const son = performance.now() + 60000;
    while (performance.now() < son) {
      const f = fetih().find((x) => x.id === "ankara");
      if (f) l.push(f.pay);
      else if (l.length) return l;
      await new Promise((t) => requestAnimationFrame(t));
    }
    return null;
  }, String(fetih));
  assert.ok(paylar?.length >= 2, `pencere kapanınca Ankara'nın boyası yayılır ve biter (${paylar})`);
  assert.ok(paylar[0] < 0.35 && paylar.every((x, i) => !i || x >= paylar[i - 1]), `boya baştan başlar ve geri gitmez (${paylar.map((x) => x.toFixed(2))})`);
  if (cikti) await p.screenshot({ path: resolve(cikti, "1024x768-tr-kabartma.png") });
  assert.deepEqual(hatalar, []);
  await gl.close();
  console.log(`Kabartma: Ankara'nın boyası rapor kapanınca yayıldı (${paylar.length} kare).`);
}
sunucu.close();
console.log("FETRET ilerleme tarayıcı testi geçti.");
