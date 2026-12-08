// FETRET arayüz v2 tarayıcı testi: oyun haritayla birlikte ilk mevsimin ötesine ve sonuna kadar oynanır.
// Sürüm 1'in ilk yayını (K-121): Selanik Gelibolu Antlaşması'yla Bizans'a geçince parşömen harita her güncellemede
// çöktü, Mehmed, Musa ve İsa oyunları 1 Aralık 1402'de durdu. Açılış durumuyla sınanan testler bunu görmedi.
//
// 1) Mehmed ile Tarihî senaryo, görünür düğmelerle gün gün (gelen kararlar ilk seçenekle verilir) 1 Aralık 1402'yi
//    geçene dek oynanır: tarih ilerlemeye devam eder, Selanik Bizans'tadır ve ipucu bunu söyler, sayfa hatası yoktur.
// 2) Dört şehzade, üç akış sırayla: gözlemci bot (motorun botAdimi) oyunu sonuna kadar oynar; her mevsimin durumu
//    arayüze yazılır (harita, üst çubuk ve panel her adımda yenilenir), sonunda oyun sonu penceresi açılır.
// Kullanım: node scripts/fetret-arayuz-v2-browser.mjs [--serve public] [--shots <klasör>]
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { chromium } from "playwright";
import { createStaticGameServer } from "./static-game-server.mjs";

const arg = (ad, varsayilan) => {
  const i = process.argv.indexOf(`--${ad}`);
  return i > 0 ? process.argv[i + 1] : varsayilan;
};
const kok = resolve(arg("serve", "public"));
const cikti = arg("shots", null);
if (cikti) mkdirSync(cikti, { recursive: true });

const sunucu = createStaticGameServer(kok);
await new Promise((tamam) => sunucu.listen(0, "127.0.0.1", tamam));
const adres = `http://127.0.0.1:${sunucu.address().port}/games/fetret/arayuz/v2/index.html`;
const tarayici = await chromium.launch({
  headless: true,
  executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined,
  args: ["--no-sandbox"],
});

async function oyunAc(sorgu, gorunum = { width: 1440, height: 900 }) {
  const baglam = await tarayici.newContext({ viewport: gorunum, deviceScaleFactor: 1, hasTouch: gorunum.width < 900 });
  const sayfa = await baglam.newPage();
  const hatalar = [];
  sayfa.on("pageerror", (h) => hatalar.push(`sayfa: ${h.message}`));
  sayfa.on("console", (m) => m.type() === "error" && hatalar.push(`konsol: ${m.text()}`));
  sayfa.on("response", (y) => y.status() >= 400 && hatalar.push(`yanıt ${y.status()}: ${y.url()}`));
  await sayfa.goto(`${adres}?${sorgu}`, { waitUntil: "load" });
  await sayfa.waitForSelector('[data-is="harita"][data-hazir]', { timeout: 30000 });
  return { baglam, sayfa, hatalar };
}

const pencereAcik = (sayfa) => sayfa.locator('[data-is="olay-penceresi"]').isVisible().catch(() => false);
async function kararlariVer(sayfa, sinir = 8) {
  for (let i = 0; i < sinir && (await pencereAcik(sayfa)); i++) {
    await sayfa.locator('[data-is="olay-penceresi"] .v2-secenek:not([disabled])').first().click();
    await sayfa.waitForTimeout(60);
  }
}
const gunSayisi = (sayfa) => sayfa.evaluate(() => window.__fetretV2.A.hamSaat()?.gun ?? null);
const tarih = async (sayfa) => (await sayfa.locator('[data-is="tarih"]').innerText()).replace(/\s+/g, " ");

try {
  // 1) Görünür düğmelerle ilk mevsimin ötesine.
  {
    const { baglam, sayfa, hatalar } = await oyunAc("sehzade=mehmed&mod=tarihi&tohum=v2-tarayici");
    let onceki = await gunSayisi(sayfa);
    assert.equal(typeof onceki, "number", "saat gün sayısı okunur");
    let aralikGecti = false;
    for (let i = 0; i < 140 && !aralikGecti; i++) {
      await kararlariVer(sayfa);
      await sayfa.locator('[data-is="ilerle"]:not([disabled])').click();
      await sayfa.waitForFunction((g) => window.__fetretV2.A.hamSaat().gun > g || document.querySelector('[data-is="olay-penceresi"]'), onceki, { timeout: 5000 });
      const simdi = await gunSayisi(sayfa);
      assert.deepEqual(hatalar, [], `gün ${simdi} (${await tarih(sayfa)}): sayfa hatası olmamalı`);
      onceki = simdi;
      aralikGecti = /Aralık 1402/.test(await tarih(sayfa)) && !/^1 Aralık/.test(await tarih(sayfa));
    }
    assert.ok(aralikGecti, `1 Aralık 1402 geçilmeli (şimdi ${await tarih(sayfa)})`);
    const selanik = await sayfa.evaluate(() => window.__fetretV2.A.hamDurum().bolgeler.selanik.sahip);
    assert.equal(selanik, "bizans", "Gelibolu Antlaşması: Selanik Bizans'a geçer");
    await sayfa.locator('[data-is="harita"] [data-il="selanik"]').dispatchEvent("click");
    const ipucu = sayfa.locator(".v2-ipucu").first();
    await ipucu.waitFor({ state: "visible" });
    assert.match(await ipucu.innerText(), /Bizans/, "Selanik ipucu sahibini söyler");
    if (cikti) await sayfa.screenshot({ path: resolve(cikti, "1-selanik-bizans.png") });
    assert.deepEqual(hatalar, [], "ilk mevsim: sayfa hatası olmamalı");
    console.log(`İlk mevsimin ötesi: ${await tarih(sayfa)}, Selanik Bizans'ta, hata yok.`);
    await baglam.close();
  }

  // 2) Dört şehzade, üç akış: bot oyunu sonuna kadar, her mevsim arayüze yazılır.
  const MODLAR = ["tarihi", "esnek", "alternatif"];
  const sonuclar = [];
  for (const [i, sehzade] of ["mehmed", "musa", "isa", "suleyman"].entries()) {
    const mod = MODLAR[i % MODLAR.length];
    const gorunum = i % 2 ? { width: 390, height: 844 } : { width: 1440, height: 900 };
    const { baglam, sayfa, hatalar } = await oyunAc(`sehzade=${sehzade}&mod=${mod}&tohum=v2-bot-${sehzade}`, gorunum);
    const r = await sayfa.evaluate(async () => {
      const M = await import("/games/fetret/motor/index.js");
      const { A } = window.__fetretV2;
      let d = A.hamDurum();
      let adim = 0;
      for (; !d.sonuc && adim < 200; adim++) {
        d = M.botAdimi(d, A.hamVeri());
        A.durumYaz(d);
        await new Promise((t) => requestAnimationFrame(() => t()));
      }
      A.kararGoster();
      return { adim, sonuc: d.sonuc?.durum ?? null, tur: d.sonuc?.tur ?? null };
    });
    await sayfa.waitForSelector('[data-is="olay-penceresi"]', { timeout: 10000 });
    const son = (await sayfa.locator('[data-is="olay-penceresi"]').innerText()).replace(/\s+/g, " ");
    assert.ok(r.sonuc, `${sehzade}/${mod}: oyun bitmeli`);
    assert.match(son, /Oyun bitti/, `${sehzade}/${mod}: oyun sonu penceresi`);
    assert.equal(await sayfa.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, `${sehzade}: yatay taşma`);
    assert.deepEqual(hatalar, [], `${sehzade}/${mod}: sayfa hatası olmamalı`);
    if (cikti) await sayfa.screenshot({ path: resolve(cikti, `2-son-${sehzade}-${gorunum.width}.png`) });
    sonuclar.push(`${sehzade}/${mod} ${gorunum.width}px: ${r.sonuc} (tur ${r.tur}, ${r.adim} mevsim)`);
    await baglam.close();
  }
  console.log(`Bot oyunları: ${sonuclar.join("; ")}.`);

  // 3) Sürüm 2 oyun ekranı: işler görünür düğmelerle yapılır, kişi penceresi açılır, oyun kaydedilip yüklenir.
  for (const gorunum of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
    const { baglam, sayfa, hatalar } = await oyunAc("sehzade=mehmed&mod=esnek&tohum=v2-isler", gorunum);
    const ad = `${gorunum.width}px`;
    const kapat = sayfa.getByRole("button", { name: /haritaya bak/i });
    if (await kapat.count()) await kapat.first().click();
    const sekme = async (id) => {
      // Oyuncunun yolu: masaüstünde yan sekme; telefonda alt gezinti, orada yoksa "Daha fazla" listesi.
      // Telefonda açık panelin düğmesine yeniden basmak çekmeceyi kapatır: panel zaten açıksa dokunulmaz.
      const acik = await sayfa.evaluate((id) => document.querySelector('[data-is="panel-govde"]').dataset.panel === id && (!document.querySelector('[data-is="alt-gezinti"]').getClientRects().length || document.querySelector('[data-is="panel"]').dataset.cekmece !== "kapali"), id);
      if (!acik) {
        if (!(await sayfa.locator('[data-is="alt-gezinti"]').isVisible())) await sayfa.locator(`.v2-sekme[data-sekme="${id}"]`).click();
        else if (await sayfa.locator(`.v2-alt-dugme[data-sekme="${id}"]`).count()) await sayfa.locator(`.v2-alt-dugme[data-sekme="${id}"]`).click();
        else {
          if (!(await sayfa.locator(`.v2-daha-dugme[data-sekme="${id}"]`).isVisible().catch(() => false))) await sayfa.locator('.v2-alt-dugme[data-sekme="daha"]').click();
          await sayfa.locator(`.v2-daha-dugme[data-sekme="${id}"]`).click();
        }
      }
      await sayfa.waitForFunction((id) => document.querySelector('[data-is="panel-govde"]').dataset.panel === id && (!document.querySelector('[data-is="alt-gezinti"]').getClientRects().length || document.querySelector('[data-is="panel"]').dataset.cekmece !== "kapali"), id, { timeout: 5000 });
      await sayfa.waitForTimeout(350);
    };
    // Bekleyen karar varken işler kapalıdır: panel bunu söyler ve "Kararı aç" düğmesi pencereyi açar.
    if (await sayfa.evaluate(() => !!window.__fetretV2.A.bekleyenKarar())) {
      await sekme("divan");
      await sayfa.locator('[data-is="panel-govde"] .v2-uyari-kutu .dgm').click();
      await sayfa.locator('[data-is="olay-penceresi"]').waitFor({ state: "visible" });
      for (let n = 0; n < 10 && (await sayfa.evaluate(() => !!window.__fetretV2.A.bekleyenKarar())); n++) {
        await kararlariVer(sayfa);
        if (await sayfa.evaluate(() => !!window.__fetretV2.A.bekleyenKarar()) && !(await pencereAcik(sayfa))) await sayfa.locator('[data-is="karar-cip"]').click();
      }
    }
    const ozet = () => sayfa.evaluate(() => { const u = window.__fetretV2.A.ustCubuk(); return { asker: u.ordu.asker, ep: u.divan.ep, akce: u.hazine.akce }; });
    // Zaman Çarkı ekranın altında, üst çubuk üstünde; menü düğmesi görünür.
    const yer = await sayfa.evaluate(() => { const c = document.querySelector('[data-is="zaman-carki"]').getBoundingClientRect(); const u = document.querySelector('[data-is="ust-cubuk"]').getBoundingClientRect(); return { cark: c.top, ust: u.bottom, boy: innerHeight, alt: c.bottom }; });
    assert.ok(yer.cark > yer.ust && yer.cark > yer.boy / 2 && yer.alt <= yer.boy + 1, `${ad}: Zaman Çarkı altta olmalı (${JSON.stringify(yer)})`);
    // Divan: "Asker yaz" bir Divan Gücü harcar, asker artar.
    await sekme("divan");
    const once = await ozet();
    const askerYaz = sayfa.locator('[data-is="panel-govde"] [data-is="eylem"][data-tip="asker"]').first();
    await askerYaz.scrollIntoViewIfNeeded();
    await askerYaz.click();
    const sonra = await ozet();
    assert.ok(sonra.asker > once.asker && sonra.ep === once.ep - 1, `${ad}: asker yazılınca asker artar, Divan Gücü düşer (${JSON.stringify([once, sonra])})`);
    assert.match(await sayfa.locator('[data-is="divan-gucu"]').innerText(), new RegExp(`Divan Gücü ${sonra.ep}/`), `${ad}: Divan Gücü kutusu güncel`);
    // Her panel açılır ve içi doludur; yatay taşma yoktur.
    for (const id of ["iller", "saray", "aile", "ordu", "diplomasi", "entrika", "defter"]) {
      await sekme(id);
      const g = await sayfa.evaluate(() => { const g = document.querySelector('[data-is="panel-govde"]'); return { cocuk: g.children.length, yazi: g.innerText.trim().length, tasma: g.scrollWidth - g.clientWidth }; });
      assert.ok(g.cocuk > 0 && g.yazi > 40, `${ad}: ${id} paneli boş (${JSON.stringify(g)})`);
      assert.ok(g.tasma <= 1, `${ad}: ${id} paneli yatay taşıyor (${g.tasma})`);
    }
    // Saray: kişiye dokununca kişi penceresi sadakat dökümüyle açılır; Escape kapatır.
    await sekme("saray");
    const kisi = sayfa.locator('[data-is="panel-govde"] [data-kisi]').first();
    await kisi.scrollIntoViewIfNeeded();
    await kisi.click();
    await sayfa.locator('[data-is="pencere"][data-tur="kisi"]').waitFor({ state: "visible" });
    assert.match(await sayfa.locator('[data-is="pencere"]').innerText(), /Sadakat \d+\/100[\s\S]*Neden böyle\?/, `${ad}: kişi penceresinde sadakat ve dökümü`);
    await sayfa.keyboard.press("Escape");
    await sayfa.locator('[data-is="pencere"]').waitFor({ state: "hidden" });
    // Menü → kaydet; sonra durum değişir; yükleyince kaydedilen duruma dönülür.
    await sayfa.locator('[data-is="menu"]').click();
    await sayfa.locator('[data-menu="kayit"]').click();
    await sayfa.locator('[data-yuva="1"] [data-is="kaydet"]').click();
    await sayfa.locator('[data-yuva="1"] [data-is="yukle"]').waitFor({ state: "visible" });
    await sayfa.keyboard.press("Escape");
    const kayitli = { ...(await ozet()), gun: await gunSayisi(sayfa) };
    await sayfa.locator('[data-is="ilerle"]:not([disabled])').click();
    await sayfa.waitForFunction((g) => window.__fetretV2.A.hamSaat().gun > g, kayitli.gun, { timeout: 5000 });
    await sayfa.locator('[data-is="menu"]').click();
    await sayfa.locator('[data-menu="kayit"]').click();
    await sayfa.locator('[data-yuva="1"] [data-is="yukle"]').click();
    await sayfa.locator('[data-is="pencere"]').waitFor({ state: "hidden" });
    assert.deepEqual({ ...(await ozet()), gun: await gunSayisi(sayfa) }, kayitli, `${ad}: yükleyince kaydedilen duruma dönülür`);
    assert.equal(await sayfa.locator('[data-is="harita"][data-hazir]').count(), 1, `${ad}: yüklemeden sonra harita yerinde`);
    // Nasıl oynanır ve vakayiname pencereleri açılır.
    for (const tur of ["nasil", "vakayiname", "ayarlar"]) {
      await sayfa.locator('[data-is="menu"]').click();
      await sayfa.locator(`[data-menu="${tur}"]`).click();
      await sayfa.locator(`[data-is="pencere"][data-tur="${tur}"]`).waitFor({ state: "visible" });
      assert.ok((await sayfa.locator('[data-is="pencere"] .v2-pencere-govde').innerText()).trim().length > 30, `${ad}: ${tur} penceresi boş`);
      await sayfa.locator('[data-is="pencere-kapat"]').click();
    }
    assert.equal(await sayfa.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, `${ad}: yatay taşma`);
    assert.deepEqual(hatalar, [], `${ad}: sürüm 2 oyun ekranı, sayfa hatası olmamalı`);
    if (cikti) await sayfa.screenshot({ path: resolve(cikti, `3-isler-${gorunum.width}.png`) });
    await baglam.close();
  }
  console.log("Sürüm 2 oyun ekranı: iş düğmesi, sekiz panel, kişi penceresi, kaydet-yükle, menü pencereleri (1440 ve 390 px) geçti.");
  console.log("FETRET arayüz v2 tarayıcı testi geçti.");
} finally {
  await tarayici.close();
  sunucu.close();
}
