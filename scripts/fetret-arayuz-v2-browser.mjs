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
import { kipSec, paneleGit } from "./fetret-sekme-yardimci.mjs";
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
/**
 * Açılış ekranındaki her yazının, arkasındaki GERÇEK piksellere karşı kontrastı (WCAG oranı): yazılar kapak resminin
 * üstünde durur, zemin rengi hesabı burada bir şey söylemez. Yazı ve logo saydamlaştırılıp ekran görüntüsü alınır;
 * "enKotu" yazının kutusundaki en olumsuz piksele karşı orandır. Büyük yazı (≥ 24 px ya da kalın ≥ 18,66 px) için eşik
 * 3, öbürleri için 4,5. Logonun rengi altın geçişinin en koyu ucudur.
 */
async function kapakYaziKontrasti(sayfa) {
  // Kapalı duran gelişmiş ayarlar da okunur olmalı: ölçmeden önce açılır.
  await sayfa.evaluate(() => document.querySelector('[data-is="gelismis-ayarlar"]')?.setAttribute("open", ""));
  await sayfa.evaluate(() => document.fonts.ready);
  const yazilar = await sayfa.evaluate(() => {
    const kok = document.querySelector('[data-is="secim"]');
    const l = [];
    const gezgin = document.createTreeWalker(kok, NodeFilter.SHOW_TEXT);
    const ekle = (metin, renk, buyuk, r) => {
      const k = [Math.max(0, r.left), Math.max(0, r.top), Math.min(innerWidth, r.right), Math.min(innerHeight, r.bottom)];
      if (k[2] - k[0] > 2 && k[3] - k[1] > 2) l.push({ metin, renk, buyuk, k });
    };
    while (gezgin.nextNode()) {
      const n = gezgin.currentNode;
      const e = n.parentElement;
      const stil = getComputedStyle(e);
      if (!n.textContent.trim() || e.closest(".v2-gizli") || stil.visibility === "hidden" || !e.getClientRects().length) continue;
      const boy = parseFloat(stil.fontSize);
      const aralik = document.createRange();
      aralik.selectNodeContents(n);
      for (const r of aralik.getClientRects()) ekle(n.textContent.trim().slice(0, 40), stil.color.match(/[\d.]+/g).slice(0, 3).map(Number), boy >= 24 || (boy >= 18.66 && Number(stil.fontWeight) >= 700), r);
    }
    const logo = kok.querySelector(".v2-logo")?.getBoundingClientRect();
    if (logo?.width) ekle("(logo)", [207, 159, 74], true, logo);
    return l;
  });
  const gizle = await sayfa.addStyleTag({ content: '[data-is="secim"] * { color: transparent !important; text-shadow: none !important; border-color: transparent !important; text-decoration-color: transparent !important; transition: none !important; } .v2-logo { background: none !important; } [data-is="secim"] :is(.ikon, .pikon) { opacity: 0 !important; }' });
  await sayfa.waitForTimeout(150);
  const png = (await sayfa.screenshot()).toString("base64");
  await gizle.evaluate((e) => e.remove());
  const olculen = await sayfa.evaluate(async ({ png, yazilar }) => {
    const resim = await createImageBitmap(await (await fetch(`data:image/png;base64,${png}`)).blob());
    const cizim = new OffscreenCanvas(resim.width, resim.height).getContext("2d");
    cizim.drawImage(resim, 0, 0);
    const parlaklik = (r, g, b) =>
      [r, g, b]
        .map((v) => {
          const s = v / 255;
          return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
        })
        .reduce((t, v, i) => t + v * [0.2126, 0.7152, 0.0722][i], 0);
    return yazilar.map(({ metin, renk, buyuk, k }) => {
      const [x0, y0, x1, y1] = k.map(Math.round);
      const veri = cizim.getImageData(x0, y0, Math.max(1, x1 - x0), Math.max(1, y1 - y0)).data;
      const yazi = parlaklik(...renk);
      let enKotu = 21;
      for (let i = 0; i < veri.length; i += 4) {
        const zemin = parlaklik(veri[i], veri[i + 1], veri[i + 2]);
        enKotu = Math.min(enKotu, (Math.max(yazi, zemin) + 0.05) / (Math.min(yazi, zemin) + 0.05));
      }
      return { metin, buyuk, enKotu: +enKotu.toFixed(2) };
    });
  }, { png, yazilar });
  return {
    sayi: olculen.length,
    enKotu: Math.min(...olculen.map((o) => o.enKotu)),
    dusuk: olculen.filter((o) => o.enKotu < (o.buyuk ? 3 : 4.5)),
  };
}

/**
 * Oyuncu gibi geçer: kararı verir, sonuç sayfasında "Devam et"e basar; geçiş sahnesi, savaş raporu ve mevsim özeti
 * çıktıysa onları da kapatır. Önünde bir şey kalmayınca ya da `sinir` kadar karar verilip sonucu geçilince döner.
 */
async function kararlariVer(sayfa, sinir = 8) {
  let verilen = 0;
  for (let i = 0; i < 40; i++) {
    const ne = await sayfa.evaluate(() => {
      const gorunur = (x) => Boolean(x?.getClientRects().length);
      if (gorunur(document.querySelector('[data-is="gecis"]'))) return "gecis";
      if (gorunur(document.querySelector('[data-is="ek-katman"] [data-is="pencere-kapat"]'))) return "pencere";
      const olay = document.querySelector('[data-is="olay-penceresi"]');
      return gorunur(olay) ? (olay.dataset.hal === "sonuc" ? "sonuc" : olay.dataset.hal === "son" ? null : "karar") : null;
    });
    if (!ne || (ne === "karar" && verilen >= sinir)) return;
    if (ne === "karar") verilen++;
    if (ne === "gecis") await sayfa.keyboard.press("Enter");
    else if (ne === "pencere") await sayfa.locator('[data-is="ek-katman"] [data-is="pencere-kapat"]').click();
    else if (ne === "sonuc") await sayfa.locator('[data-is="sonuc-devam"]').click();
    else await sayfa.locator('[data-is="olay-penceresi"] .v2-secenek:not([disabled])').first().click();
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

  // 1b) Klavyeyle: Enter'la verilen son kararın, Escape'le kapanan menünün ardından odak düğmesine döner ama o düğmenin
  //     ipucu açılıp haritanın köşesini örtmez.
  {
    const { baglam, sayfa, hatalar } = await oyunAc("sehzade=mehmed&mod=esnek&tohum=klavye");
    const odak = () => sayfa.evaluate(() => ({ is: document.activeElement?.dataset.is ?? null, klavye: document.activeElement?.matches(":focus-visible"), ipucu: document.querySelectorAll(".v2-ipucu").length }));
    // Farenin sanal imleci sol üstte, kimliğin üstünde başlar: yeni Chromium pencere kapanınca oraya "üzerine gelme" yollar.
    await sayfa.mouse.move(1160, 100); // panelin başlık resmi: ipucusu yoktur
    for (let i = 0; i < 16 && (await pencereAcik(sayfa)); i++) {
      // Karardan sonra pencere sonuç sayfasına döner ve odak "Devam et"tedir: ikinci Enter sürdürür.
      if ((await sayfa.locator('[data-is="olay-penceresi"]').getAttribute("data-hal")) === "sonuc") assert.equal((await odak()).is, "sonuc-devam", "sonuç sayfasında odak Devam et'tedir");
      else await sayfa.locator('[data-is="olay-penceresi"] .v2-secenek:not([disabled])').first().focus();
      await sayfa.keyboard.press("Enter");
      await sayfa.waitForTimeout(120);
    }
    await sayfa.waitForTimeout(300);
    assert.deepEqual(await odak(), { is: "kimlik", klavye: true, ipucu: 0 }, "son karardan sonra odak kimliktedir, ipucu kapalıdır");
    await sayfa.locator('[data-is="menu"]').focus();
    await sayfa.keyboard.press("Enter");
    await sayfa.locator('[data-is="pencere"]').waitFor({ state: "visible" });
    await sayfa.keyboard.press("Escape");
    await sayfa.waitForTimeout(300);
    assert.deepEqual(await odak(), { is: "menu", klavye: true, ipucu: 0 }, "menü kapanınca odak menü düğmesindedir, ipucu kapalıdır");
    assert.deepEqual(hatalar, [], "klavyeyle karar: sayfa hatası olmamalı");
    console.log("Klavyeyle karar ve menü: odak yerine döndü, ipucu açılmadı.");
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
    // Bitiş ekranı yalnız "oyun bitti" demez: özet cümlesi, sayılar, dört kardeşin sonu ve tarihle karşılaştırma.
    const dokum = await sayfa.evaluate(() => {
      const kok = document.querySelector('[data-is="son-dokum"]');
      const say = (q) => kok?.querySelectorAll(q).length ?? 0;
      const yeni = document.querySelector('[data-is="yeni-oyun"]').getBoundingClientRect();
      return {
        ozet: document.querySelector('[data-is="son-ozet"]')?.textContent ?? "",
        sayi: say('[data-is="son-sayilar"] li'),
        kardes: say('[data-is="son-kardesler"] li'),
        sen: say('[data-is="son-kardesler"] li .v2-cip'),
        uygunluk: kok?.querySelector('[data-is="son-uygunluk"]')?.textContent ?? "",
        epilog: say('[data-is="son-epilog"] li'),
        ham: /\{\w+\}|undefined|null|NaN/.test(kok?.textContent ?? "ham"),
        yeniBoy: Math.round(Math.min(yeni.width, yeni.height)),
      };
    });
    assert.ok(dokum.ozet.length > 20, `${sehzade}/${mod}: özet cümlesi`);
    assert.ok(dokum.sayi >= 5, `${sehzade}/${mod}: oyunun sayıları`);
    assert.equal(dokum.kardes, 4, `${sehzade}/${mod}: dört kardeşin sonu`);
    assert.equal(dokum.sen, 1, `${sehzade}/${mod}: oyuncu işaretli`);
    assert.match(dokum.uygunluk, /%\d+/, `${sehzade}/${mod}: tarihe uygunluk`);
    assert.ok(dokum.epilog > 0, `${sehzade}/${mod}: epilog`);
    assert.equal(dokum.ham, false, `${sehzade}/${mod}: dökümde doldurulmamış yer kalmamalı`);
    assert.ok(dokum.yeniBoy >= 44, `${sehzade}/${mod}: "Yeni oyun" dokunma hedefi`);
    await sayfa.locator('[data-is="yeni-oyun"]').scrollIntoViewIfNeeded();
    assert.equal(await sayfa.evaluate(() => { const r = document.querySelector('[data-is="yeni-oyun"]').getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; }), true, `${sehzade}/${mod}: "Yeni oyun" düğmesine kaydırılabilir`);
    assert.equal(await sayfa.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, `${sehzade}: yatay taşma`);
    assert.deepEqual(hatalar, [], `${sehzade}/${mod}: sayfa hatası olmamalı`);
    if (cikti) await sayfa.screenshot({ path: resolve(cikti, `2-son-${sehzade}-${gorunum.width}.png`) });
    sonuclar.push(`${sehzade}/${mod} ${gorunum.width}px: ${r.sonuc} (tur ${r.tur}, ${r.adim} mevsim)`);
    await baglam.close();
  }
  console.log(`Bot oyunları: ${sonuclar.join("; ")}.`);

  // 2b) Varis: oyuncunun şehzadesi öldürülünce oğlu davayı sürdürür; oyun bitmez, koltuk onun adını taşır.
  for (const gorunum of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
    const { baglam, sayfa, hatalar } = await oyunAc("sehzade=suleyman&mod=alternatif&tohum=v2-varis", gorunum);
    const once = await sayfa.locator(".v2-kimlik-ad").innerText();
    const r = await sayfa.evaluate(async () => {
      const K = await import("/games/fetret/motor/kardes.js");
      const { A } = window.__fetretV2;
      const d = structuredClone(A.hamDurum());
      const sonuc = K.kardesKani(d, A.hamVeri(), "musa", "suleyman", "suikast");
      A.durumYaz(d);
      await new Promise((t) => requestAnimationFrame(() => t()));
      const u = A.ustCubuk().sehzade;
      const haber = d.gunluk.findLast((g) => g.tip === "varis")?.metin ?? "";
      return { varis: sonuc.varis, ad: u.ad, babaAd: u.babaAd, hayatta: u.hayatta, son: A.oyunSonu(), haber };
    });
    assert.equal(r.varis, "orhan", "Süleyman'ın varisi Orhan");
    assert.equal(r.son, null, "varis varken oyun bitmez");
    assert.equal(r.hayatta, true);
    assert.equal(r.ad, "Orhan Çelebi");
    assert.equal(r.babaAd, once, "babanın adı saklanır");
    await sayfa.waitForFunction(() => document.querySelector(".v2-kimlik-ad")?.textContent === "Orhan Çelebi");
    // Haritanın Güçler listesi de (açıksa) varisin adını yazar.
    await sayfa.waitForFunction(() => { const e = document.querySelector('.h3-guc-dugme[data-guc="suleyman"] .h3-guc-ad'); return !e || e.textContent === "Orhan Çelebi"; });
    // Portre de varisindir (kendi resmi var); resim yüklenir.
    await sayfa.waitForFunction(() => { const i = document.querySelector('.v2-kimlik .v2-portre-resim'); return i?.currentSrc.includes("kisi.orhan") && i.complete && i.naturalWidth > 0; });
    assert.equal(await sayfa.locator('[data-is="yeni-oyun"], [data-is="son-dokum"]').count(), 0, `${gorunum.width}px: oyun sonu penceresi açılmaz`);
    assert.match(r.haber, /Orhan Çelebi/, "günlük varisi anar");
    assert.equal(await sayfa.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, `${gorunum.width}px varis: yatay taşma`);
    assert.deepEqual(hatalar, [], `${gorunum.width}px varis: sayfa hatası olmamalı`);
    if (cikti) await sayfa.screenshot({ path: resolve(cikti, `2b-varis-${gorunum.width}.png`) });
    await baglam.close();
  }
  console.log("Varis: Süleyman öldürülünce koltuk Orhan Çelebi adıyla sürer, oyun bitmez (1440 ve 390 px).");

  // 3) Sürüm 2 oyun ekranı: işler görünür düğmelerle yapılır, kişi penceresi açılır, oyun kaydedilip yüklenir.
  for (const gorunum of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
    const { baglam, sayfa, hatalar } = await oyunAc("sehzade=mehmed&mod=esnek&tohum=v2-isler", gorunum);
    const ad = `${gorunum.width}px`;
    const kapat = sayfa.getByRole("button", { name: /haritaya bak/i });
    if (await kapat.count()) await kapat.first().click();
    // Harita: sahipsiz (bej) illerin lejant satırı; ülke adı oyun metniyle aynı yazılır; Gelir kipinde sahibin tonu kalır.
    {
      const sahne = () => sayfa.evaluate(() => document.querySelector(".harita-tuval").__sahne());
      const s0 = await sahne();
      const ulkeAdlari = s0.yazilar.filter((y) => y.tur === "ulke").map((y) => y.metin);
      assert.ok(ulkeAdlari.includes("DULKADIR") && !ulkeAdlari.includes("DULKADİR"), `${ad}: haritada "Dulkadır" yazılır (${ulkeAdlari.join(", ")})`);
      const sahipsiz = s0.isaretler.filter((i) => i.il && i.kale !== null && i.guc === "").length;
      assert.ok(sahipsiz > 0, `${ad}: açılışta sahipsiz il vardır`);
      await sayfa.evaluate(() => {
        const g = document.querySelector(".h3-gucler");
        if (!g.open) g.querySelector("summary").click();
      });
      await sayfa.waitForSelector('[data-is="sahipsiz-lejant"]', { state: "attached", timeout: 3000 });
      const lejant = await sayfa.evaluate(() => {
        const el = document.querySelector('[data-is="sahipsiz-lejant"]');
        return el ? { gizli: el.hidden, metin: el.textContent, ornek: Boolean(el.querySelector(".ht-lejant-bos")) } : null;
      });
      assert.ok(lejant && !lejant.gizli && lejant.ornek && lejant.metin.includes(String(sahipsiz)), `${ad}: Güçler listesinde "Sahipsiz" satırı il sayısıyla durur (${JSON.stringify(lejant)}, beklenen ${sahipsiz})`);
      await kipSec(sayfa, "gelir");
      await sayfa.waitForFunction(() => document.querySelector(".harita-tuval").__sahne().mod === "gelir");
      const g = await sahne();
      const iller = new Set(g.isaretler.filter((i) => i.il).map((i) => i.il));
      assert.ok(g.sinirlar.some((x) => (x.bant[0] && iller.has(x.a)) || (x.bant[1] && iller.has(x.b))), `${ad}: Gelir kipinde il sınırlarında sahibin renk bandı kalır`);
      await kipSec(sayfa, "sadakat");
      await sayfa.waitForFunction(() => document.querySelector(".harita-tuval").__sahne().mod === "sadakat");
      assert.ok((await sahne()).sinirlar.every((x) => !x.bant[0] && !x.bant[1]), `${ad}: öteki ısı kiplerinde sahip bandı yoktur`);
      await kipSec(sayfa, "siyasi");
      await sayfa.waitForFunction(() => document.querySelector(".harita-tuval").__sahne().mod === "siyasi");
      if (gorunum.width < 900) await sayfa.evaluate(() => document.querySelector(".h3-gucler").removeAttribute("open"));
    }
    const sekme = async (id) => {
      await paneleGit(sayfa, id);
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
    // Zaman Çarkı: geniş ekranda üst çubuğun satırında, sayılar ile menünün arasında; dar ekranda ekranın altında.
    const yer = await sayfa.evaluate(() => {
      const k = (sec) => document.querySelector(sec).getBoundingClientRect();
      const [c, u, m] = [k('[data-is="zaman-carki"]'), k('[data-is="ust-cubuk"]'), k('[data-is="menu"]')];
      const sayilar = [...document.querySelectorAll(".v2-kaynak, .v2-mes")].filter((e) => e.getClientRects().length).map((e) => e.getBoundingClientRect().right);
      return { cark: c.top, alt: c.bottom, sol: c.left, sag: c.right, ust: u.bottom, boy: innerHeight, menuSol: m.left, menuSag: m.right, en: innerWidth, sayiSag: Math.max(...sayilar) };
    });
    assert.ok(yer.menuSol >= 0 && yer.menuSag <= yer.en + 0.5, `${ad}: menü düğmesi ekranda (${JSON.stringify(yer)})`);
    if (gorunum.width >= 1024) assert.ok(yer.cark <= 1 && yer.alt <= yer.ust + 1 && yer.sol >= yer.sayiSag - 0.5 && yer.sag <= yer.menuSol + 0.5, `${ad}: Zaman Çarkı üst satırda, sayılara ve menüye binmez (${JSON.stringify(yer)})`);
    else assert.ok(yer.cark > yer.ust && yer.cark > yer.boy / 2 && yer.alt <= yer.boy + 1, `${ad}: Zaman Çarkı altta olmalı (${JSON.stringify(yer)})`);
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

  // 4) Bildirim balonları pencereyi örtmez: pencerenin dışındaki boş yerde durur; yer yoksa kuyruğa girer ve pencere
  //    kapanınca gösterilir (telefonda pencere tam ekrandır).
  const BALONLAR = ["Deneme 1: Edirne'den gelen ulak, uç beylerinin sancak açtığını haber verdi.", "Deneme 2: hazine sayımı bitti."];
  const yerler = [];
  for (const gorunum of [{ width: 1920, height: 1080 }, { width: 1440, height: 900 }, { width: 1024, height: 768 }, { width: 768, height: 1024 }, { width: 390, height: 844 }]) {
    const { baglam, sayfa, hatalar } = await oyunAc("sehzade=mehmed&mod=esnek&tohum=v2-bildirim", gorunum);
    const ad = `${gorunum.width}x${gorunum.height}`;
    assert.ok(await pencereAcik(sayfa), `${ad}: oyun karar penceresiyle açılır`);
    const durum = () =>
      sayfa.evaluate(() => {
        const kutu = (el) => {
          const r = el.getBoundingClientRect();
          return { sol: r.left, sag: r.right, ust: r.top, alt: r.bottom };
        };
        const alan = document.querySelector('[data-is="bildirimler"]');
        return {
          yer: alan.dataset.yer,
          balonlar: [...alan.children].filter((b) => b.getClientRects().length).map((b) => ({ ...kutu(b), metin: b.textContent })),
          pencereler: [...document.querySelectorAll('.v2-pencere-katmani [role="dialog"]')].filter((p) => p.getClientRects().length).map(kutu),
          ustCubukAlt: document.querySelector('[data-is="ust-cubuk"]').getBoundingClientRect().bottom,
          harita: kutu(document.querySelector('[data-is="harita"]')),
          en: innerWidth,
          boy: innerHeight,
        };
      });
    const kesisir = (x, y) => x.sol < y.sag - 0.5 && x.sag > y.sol + 0.5 && x.ust < y.alt - 0.5 && x.alt > y.ust + 0.5;
    const serbest = (d, ne) => {
      for (const b of d.balonlar) {
        for (const p of d.pencereler) assert.ok(!kesisir(b, p), `${ad}: ${ne}: balon pencereyi örtüyor ${JSON.stringify({ b, p })}`);
        assert.ok(b.sol >= -0.5 && b.sag <= d.en + 0.5 && b.alt <= d.boy + 0.5 && b.ust >= d.ustCubukAlt - 0.5, `${ad}: ${ne}: balon ekranın ya da üst çubuğun üstüne taşıyor ${JSON.stringify(b)}`);
      }
    };
    const pencereBekle = (acik) => sayfa.waitForFunction((a) => document.documentElement.dataset.pencere === a, acik ? "1" : "0");
    // Aynı ana yığılan balonlar zamana yayılır (kabuk.js BILDIRIM_ARALIK): sıradaki balon bir aralık sonra görünür.
    const balonBekle = (n) =>
      sayfa
        .waitForFunction((n) => [...document.querySelector('[data-is="bildirimler"]').children].filter((b) => b.getClientRects().length).length >= n, n, { timeout: 5000 })
        .catch(() => {});
    // Telefonda balonlar tek tek görünür (kabuk.js BILDIRIM_EN_COK_DAR = 1): önce ilki, süresi dolunca sıradaki.
    const gorunen = gorunum.width < 600 ? BALONLAR.slice(0, 1) : BALONLAR;
    await sayfa.evaluate((l) => l.forEach((m, i) => window.__fetretV2.bildir(m, i ? "uyari" : "notr")), BALONLAR);
    if (gorunum.width >= 1900) await balonBekle(BALONLAR.length);
    else await sayfa.waitForTimeout(1200);
    const acik = await durum();
    assert.equal(acik.pencereler.length, 1, `${ad}: karar penceresi açık`);
    serbest(acik, "karar penceresi açık");
    // Sahneli karar penceresi geniştir (iki sütun, 72rem): yanında balona yer ancak çok geniş ekranda kalır. 1440 px'te
    // balon pencerenin altındaki ya da üstündeki boşluğa sığdığı kadar görünür, sığmayan kuyrukta bekler.
    if (gorunum.width >= 1900) {
      assert.equal(acik.yer, "yan", `${ad}: çok geniş ekranda balonlar pencerenin yanında durur`);
      assert.equal(acik.balonlar.length, 2, `${ad}: pencerenin yanında iki balon da görünür`);
    } else if (gorunum.width >= 1200) {
      assert.notEqual(acik.yer, "yan", `${ad}: pencerenin yanında balona yer yok`);
    }
    if (cikti && gorunum.width >= 1200) await sayfa.screenshot({ path: resolve(cikti, `4-bildirim-${gorunum.width}-pencere.png`) });
    if (gorunum.width < 600) {
      assert.equal(acik.yer, "yok", `${ad}: telefonda pencerenin dışında yer yok`);
      assert.equal(acik.balonlar.length, 0, `${ad}: telefonda pencere açıkken balon görünmez (kuyrukta bekler)`);
    }
    yerler.push(`${ad}: ${acik.yer} (${acik.balonlar.length} görünür)`);
    // Pencere kapanınca bekleyenler sırayla gösterilir; görünenler olağan yerine döner.
    await sayfa.getByRole("button", { name: /haritaya bak/i }).first().click();
    await pencereBekle(false);
    await balonBekle(gorunen.length);
    const kapali = await durum();
    // Pencere yokken balonlar haritanın kenarında durur (harita ekranı doldurmuyorsa); telefonda olağan yerinde.
    assert.equal(kapali.yer, gorunum.width >= 1200 ? "kenar" : kapali.yer === "kenar" ? "kenar" : "olagan", `${ad}: pencere kapanınca balonlar haritanın kenarında (telefonda olağan yerinde)`);
    if (kapali.yer === "kenar")
      for (const b of kapali.balonlar)
        assert.ok(b.sol >= kapali.harita.sol - 0.5 && b.sag <= kapali.harita.sag + 0.5 && b.ust >= kapali.harita.ust - 0.5 && b.alt <= kapali.harita.alt + 0.5, `${ad}: balon haritanın içinde, kenarında durur ${JSON.stringify({ b, harita: kapali.harita })}`);
    assert.deepEqual(kapali.balonlar.map((b) => b.metin), gorunen, `${ad}: pencere kapanınca bütün balonlar sırayla görünür`);
    serbest(kapali, "pencere kapalı");
    if (cikti && gorunum.width < 600) await sayfa.screenshot({ path: resolve(cikti, `4-bildirim-${gorunum.width}-kapaninca.png`) });
    // Pencere yeniden açılınca görünen balonlar yine pencereyi örtmez (yer yoksa kuyruğa döner), kapanınca geri gelir.
    await sayfa.locator('[data-is="karar-cip"]').click();
    await pencereBekle(true);
    await balonBekle(acik.balonlar.length);
    const yine = await durum();
    serbest(yine, "pencere yeniden açık");
    assert.equal(yine.yer, acik.yer, `${ad}: pencere yeniden açılınca yer aynı`);
    assert.equal(yine.balonlar.length, acik.balonlar.length, `${ad}: pencere yeniden açılınca görünen balon sayısı aynı`);
    await sayfa.getByRole("button", { name: /haritaya bak/i }).first().click();
    await pencereBekle(false);
    await balonBekle(gorunen.length);
    assert.deepEqual((await durum()).balonlar.map((b) => b.metin), gorunen, `${ad}: ikinci kapanışta balonlar yine görünür`);
    if (gorunen.length < BALONLAR.length) {
      await sayfa.waitForFunction((m) => [...document.querySelector('[data-is="bildirimler"]').children].map((b) => b.textContent).join() === m, BALONLAR[1], { timeout: 6000 });
      serbest(await durum(), "sıradaki balon");
    }
    // Oyuncunun açtığı pencere (menü) için de aynı kural.
    await sayfa.locator('[data-is="menu"]').click();
    await pencereBekle(true);
    serbest(await durum(), "menü penceresi açık");
    await sayfa.locator('[data-is="pencere-kapat"]').click();
    await pencereBekle(false);
    assert.deepEqual(hatalar, [], `${ad}: bildirim kuralı, sayfa hatası olmamalı`);
    await baglam.close();
  }
  console.log(`Bildirim balonları pencereyi örtmüyor; yer yoksa kuyrukta bekleyip pencere kapanınca görünüyor. ${yerler.join("; ")}.`);

  // 4b) Yatay telefon (tarayıcı çubukları açık iPhone, haritaya 240 px kalır): haber balonları tek tek çıkar, il ipucu
  //     kırpılmadan açılır ve dokunulan yeri örtmez.
  {
    const { baglam, sayfa, hatalar } = await oyunAc("sehzade=mehmed&mod=esnek&tohum=yatay", { width: 750, height: 342 });
    await kararlariVer(sayfa);
    // Kararın ne değiştirdiğini sonuç sayfası yazar: kapanınca aynı söz bir de balon olmaz.
    await sayfa.waitForTimeout(300);
    assert.equal(await sayfa.locator('[data-is="bildirimler"] > *').count(), 0, "karar sonrası balon çıkmaz (sonuç sayfası söyledi)");
    await sayfa.evaluate((l) => l.forEach((x) => window.__fetretV2.bildir(x)), [...BALONLAR, "Deneme 3: üçüncü haber de sırasını bekler."]);
    let enCok = 0;
    for (let i = 0; i < 12; i++) {
      enCok = Math.max(enCok, await sayfa.locator('[data-is="bildirimler"] > *').count());
      await sayfa.waitForTimeout(150);
    }
    assert.equal(enCok, 1, `yatay telefonda aynı anda tek balon görünmeli (${enCok})`);
    const nokta = await sayfa.evaluate(() => {
      const harita = document.querySelector(".harita-tuval");
      const r = harita.getBoundingClientRect();
      const [x, y] = harita.__yer(1075, 560); // Sivas
      return [r.left + x, r.top + y];
    });
    await sayfa.waitForFunction(() => !document.querySelector('[data-is="bildirimler"] > *'), null, { timeout: 30000 });
    await sayfa.touchscreen.tap(...nokta);
    await sayfa.locator(".v2-ipucu").first().waitFor({ state: "visible" });
    const ipucu = await sayfa.locator(".v2-ipucu").first().evaluate((el, [x, y]) => {
      const k = el.getBoundingClientRect();
      return { yazi: el.innerText.trim().slice(0, 30), kirpik: el.scrollHeight - el.clientHeight, ekranda: k.top >= 0 && k.left >= 0 && k.right <= innerWidth && k.bottom <= innerHeight, ortuyor: x > k.left && x < k.right && y > k.top && y < k.bottom };
    }, nokta);
    assert.match(ipucu.yazi, /Sivas/, `dokunulan ilin ipucu açılmalı: ${ipucu.yazi}`);
    assert.ok(ipucu.kirpik <= 1 && ipucu.ekranda && !ipucu.ortuyor, `yatay telefonda il ipucu bütün görünmeli ve ili örtmemeli: ${JSON.stringify(ipucu)}`);
    assert.deepEqual(hatalar, [], "yatay telefon: sayfa hatası olmamalı");
    console.log("Yatay telefon (750x342): balonlar tek tek, il ipucu kırpılmadan ve ili örtmeden.");
    await baglam.close();
  }

  // Back reuses the paused cover. Starting the game must release it without another animation frame.
  {
    const page = await tarayici.newPage({ viewport: { width: 390, height: 632 }, hasTouch: true });
    await page.goto(`${adres}?canli=1`);
    const cover = page.locator(".v2-kapak-canli:not([hidden])");
    await cover.waitFor();
    const context = await cover.evaluateHandle((canvas) => canvas.getContext("webgl"));
    const scenario = page.locator('[data-is="senaryo-tarihi"]');
    await scenario.click();
    await page.locator('[data-is="secim-geri"]').click();
    await cover.waitFor();
    assert.equal(await context.evaluate((gl) => gl.isContextLost()), false, "Back keeps the live cover");
    await scenario.click();
    await page.locator('[data-is="basla"]').click();
    await page.locator('[data-is="oyun"]').waitFor();
    assert.equal(await context.evaluate((gl) => gl.canvas.isConnected), false, "The cover leaves the document");
    assert.equal(await context.evaluate((gl) => gl.isContextLost()), true, "Starting the game releases the paused cover");
    await page.close();
  }

  // 5) Kayıtlı oyun açılış ekranından açılır: otomatik kayıt ("kaldığın yerden sürdür") ve oyuncunun doldurduğu yuva.
  const kapakOlcumleri = [];
  for (const gorunum of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
    const { baglam, sayfa, hatalar } = await oyunAc("sehzade=musa&mod=esnek&tohum=v2-acilis", gorunum);
    const ad = `${gorunum.width}px`;
    const ozet = () => sayfa.evaluate(() => ({ gun: window.__fetretV2.A.hamSaat()?.gun ?? null, sehzade: window.__fetretV2.A.ustCubuk().sehzade.id, akce: window.__fetretV2.A.ustCubuk().hazine.akce }));
    const acilisaDon = async () => {
      await sayfa.goto(adres, { waitUntil: "load" });
      await sayfa.waitForSelector('[data-is="secim"]', { timeout: 30000 });
    };
    // Karar verilmeden otomatik kayıt yazılmaz: açılış ekranında kayıt bölümü çıkmaz.
    await acilisaDon();
    assert.equal(await sayfa.locator('[data-is="secim-kayitlar"]').count(), 0, `${ad}: kayıt yokken açılışta kayıt bölümü olmamalı`);
    // Kapak: resim ekranı doldurur (dik telefonda yüksekliği dolduran büyük boy iner); oyunun adı üstte, gökyüzündedir; iki senaryo ilk ekranda,
    // kaydırmadan görünür.
    await sayfa.waitForFunction(() => document.querySelector(".v2-secim-kapak-resim")?.naturalWidth > 0, null, { timeout: 15000 });
    const kapak = await sayfa.evaluate(() => {
      const kutu = (s) => document.querySelector(s).getBoundingClientRect();
      const [k, a] = [kutu('[data-is="kapak"]'), kutu(".v2-secim-oyun")];
      const senaryolar = [...document.querySelectorAll(".v2-senaryo")].map((e) => e.getBoundingClientRect());
      const r = document.querySelector(".v2-secim-kapak-resim");
      return { ust: k.top, alt: k.bottom, sol: k.left, sag: k.right, en: innerWidth, boy: innerHeight, adAlt: a.bottom, adUst: a.top, adSol: a.left, adSag: a.right, senaryoSayisi: senaryolar.length, senaryoAlt: Math.max(...senaryolar.map((x) => x.bottom)), kaynak: r.currentSrc.split("/").pop(), alternatif: r.alt, ad: document.querySelector(".v2-secim-oyun").textContent };
    });
    assert.equal(kapak.kaynak, "kapak.webp", `${ad}: kapak ekranı dolduracak boyda (küçük boy 844 px yükseklikte bulanır)`);
    assert.equal(kapak.alternatif, "", `${ad}: kapak resmi süstür, ad canlı metindir`);
    assert.match(kapak.ad, /FETRET 1402/, `${ad}: açılışta oyunun adı metin olarak durur`);
    assert.ok(kapak.ust <= 0 && kapak.sol <= 0 && kapak.sag >= kapak.en && kapak.alt >= kapak.boy, `${ad}: kapak ekranı doldurur (${JSON.stringify(kapak)})`);
    assert.ok(kapak.adUst >= 0 && kapak.adAlt <= kapak.boy / 4 && kapak.adSol >= 0 && kapak.adSag <= kapak.en, `${ad}: ad ekranın üst dörtte birinde, taşmadan (${JSON.stringify(kapak)})`);
    assert.ok(kapak.senaryoSayisi === 2 && kapak.senaryoAlt <= kapak.boy, `${ad}: iki senaryo da ilk ekranda (${JSON.stringify(kapak)})`);
    await sayfa.evaluate(() => document.querySelector(".v2-secim-kapak-resim").decode());
    const resimde = await kapakYaziKontrasti(sayfa);
    assert.ok(resimde.sayi >= 8 && resimde.dusuk.length === 0, `${ad}: açılıştaki her yazı resmin en açık yerinde de okunur (${JSON.stringify(resimde)})`);
    if (cikti) await sayfa.screenshot({ path: resolve(cikti, `5-acilis-kapak-${gorunum.width}.png`) });
    await sayfa.locator(".v2-senaryo").first().click();
    await sayfa.waitForSelector('.v2-secim[data-adim="sehzade"]', { timeout: 10000 });
    await sayfa.waitForFunction(() => [...document.querySelectorAll(".v2-kart-gorsel img")].every((r) => r.complete && r.naturalWidth > 0), null, { timeout: 15000 });
    await sayfa.waitForTimeout(500);
    const ikinciAdimda = await kapakYaziKontrasti(sayfa);
    assert.ok(ikinciAdimda.sayi >= 12 && ikinciAdimda.dusuk.length === 0, `${ad}: şehzade adımında portrelerin üstündeki yazılar da okunur (${JSON.stringify(ikinciAdimda)})`);
    // Resim hiç gelmezse yer tutucu (gün batımı geçişi) görünür ve yazılar yine okunur. Ayrı sayfada: yarıda kesilen istek konsola hata yazar,
    // asıl sayfanın hata listesine karışmasın.
    const resimsiz = await baglam.newPage();
    await resimsiz.route("**/varlik/kapak/**", (istek) => istek.abort());
    await resimsiz.goto(adres, { waitUntil: "load" });
    await resimsiz.waitForSelector(".v2-secim-kapak-yok", { timeout: 15000 });
    const yerTutucuda = await kapakYaziKontrasti(resimsiz);
    assert.deepEqual(yerTutucuda.dusuk, [], `${ad}: resim yokken yer tutucuda yazılar okunur (${JSON.stringify(yerTutucuda)})`);
    await resimsiz.close();
    kapakOlcumleri.push(`${ad} resim ${resimde.enKotu}, şehzade adımı ${ikinciAdimda.enKotu}, yer tutucu ${yerTutucuda.enKotu}`);
    // Oyun: iki karar (otomatik kayıt), sonra 2. yuvaya kayıt, sonra bir karar daha (otomatik kayıt ilerler).
    await sayfa.goto(`${adres}?sehzade=musa&mod=esnek&tohum=v2-acilis`, { waitUntil: "load" });
    await sayfa.waitForSelector('[data-is="harita"][data-hazir]', { timeout: 30000 });
    await kararlariVer(sayfa, 1);
    const yuvadaki = await ozet();
    if (await pencereAcik(sayfa)) await sayfa.getByRole("button", { name: /haritaya bak/i }).first().click();
    await sayfa.locator('[data-is="menu"]').click();
    await sayfa.locator('[data-menu="kayit"]').click();
    await sayfa.locator('[data-yuva="2"] [data-is="kaydet"]').click();
    await sayfa.locator('[data-is="pencere-kapat"]').click();
    if (!(await pencereAcik(sayfa)) && (await sayfa.locator('[data-is="karar-cip"]:not([hidden])').count())) await sayfa.locator('[data-is="karar-cip"]').click();
    await kararlariVer(sayfa, 1);
    const otomatikteki = await ozet();
    // Sayfa yeniden açılır: açılış ekranında iki kayıt da durur.
    await acilisaDon();
    const bolum = sayfa.locator('[data-is="secim-kayitlar"]');
    await bolum.waitFor({ state: "visible" });
    assert.deepEqual(await bolum.locator("[data-yuva]").evaluateAll((l) => l.map((x) => x.dataset.yuva)), ["otomatik", "2"], `${ad}: açılışta otomatik kayıt ve dolu yuva listelenir`);
    assert.match(await bolum.locator('[data-yuva="otomatik"]').innerText(), /Musa/, `${ad}: otomatik kaydın satırında şehzade adı yazar`);
    assert.equal(await sayfa.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, `${ad}: açılış ekranında yatay taşma`);
    // Tek büyük düğme kaldığın yerden sürdürür; öbür kayıtlar kapalı durur, istenince açılır.
    assert.equal(await bolum.locator('[data-yuva="otomatik"] [data-is="kayit-yukle"]').isVisible(), true, `${ad}: "kaldığın yerden sürdür" görünür`);
    assert.equal(await bolum.locator('[data-yuva="2"] [data-is="kayit-yukle"]').isVisible(), false, `${ad}: öbür kayıtlar kapalı açılır`);
    if (cikti) await sayfa.screenshot({ path: resolve(cikti, `5-acilis-kayit-${gorunum.width}.png`) });
    await bolum.locator('[data-yuva="otomatik"] [data-is="kayit-yukle"]').click();
    await sayfa.waitForSelector('[data-is="harita"][data-hazir]', { timeout: 30000 });
    assert.deepEqual(await ozet(), otomatikteki, `${ad}: "kaldığın yerden sürdür" son karardan sonraki duruma döner`);
    // Yuvadan yükleme (açılış ekranından).
    await acilisaDon();
    await sayfa.locator('[data-is="oteki-kayitlar"] > summary').click();
    await sayfa.locator('[data-is="secim-kayitlar"] [data-yuva="2"] [data-is="kayit-yukle"]').click();
    await sayfa.waitForSelector('[data-is="harita"][data-hazir]', { timeout: 30000 });
    assert.deepEqual(await ozet(), yuvadaki, `${ad}: açılıştan yuva yüklenince kaydedilen duruma dönülür`);
    assert.deepEqual(hatalar, [], `${ad}: açılıştan yükleme, sayfa hatası olmamalı`);
    await baglam.close();
  }
  console.log("Açılış ekranı: kapak yükleniyor, ad üst gökyüzünde; otomatik kayıt ve dolu yuva listeleniyor, ikisi de yükleniyor (1440 ve 390 px).");
  console.log(`Açılıştaki yazıların gerçek piksellere karşı en düşük kontrastı (eşik: büyük yazı 3, küçük yazı 4,5): ${kapakOlcumleri.join("; ")}.`);

  // 6) Olay sahnesi: karar penceresinde 16:9 ve kırpılmadan; sahne gelmezse aynı boyda yer tutucu (tema simgesi)
  //    görünür, pencere zıplamaz ve karar yine verilebilir.
  const sahneOlcumleri = [];
  for (const gorunum of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
    const ad = `${gorunum.width}px`;
    const baglam = await tarayici.newContext({ viewport: gorunum, deviceScaleFactor: 1, hasTouch: gorunum.width < 900 });
    const olc = (sayfa) =>
      sayfa.evaluate(() => {
        const pencere = document.querySelector('[data-is="olay-penceresi"]');
        const bant = pencere.querySelector(".v2-olay-bant-sahne");
        const kutu = (e) => e.getBoundingClientRect();
        const [b, bekle, simge, ilk] = [kutu(bant.querySelector("picture")), kutu(bant.querySelector(".v2-olay-bant-bekle")), kutu(bant.querySelector(".v2-olay-bant-bekle svg")), kutu(pencere.querySelector(".v2-secenek"))];
        const resim = bant.querySelector("img");
        return { yok: bant.classList.contains("v2-olay-bant-yok"), resimGorunur: getComputedStyle(bant.querySelector("picture")).display !== "none", dogal: resim.naturalWidth, resimOran: b.width ? b.width / b.height : 0, bekleOran: bekle.width / bekle.height, bantBoy: Math.round(bekle.height), simge: Math.round(simge.width), ilkUst: Math.round(ilk.top) };
      });
    const sahneli = await baglam.newPage();
    await sahneli.goto(`${adres}?sehzade=isa&mod=tarihi&tohum=v2-sahne`, { waitUntil: "load" });
    await sahneli.waitForSelector('[data-is="olay-penceresi"] .v2-olay-bant-sahne img', { timeout: 30000 });
    await sahneli.waitForFunction(() => document.querySelector('[data-is="olay-penceresi"] .v2-olay-bant-sahne img').naturalWidth > 0, null, { timeout: 15000 });
    const tam = await olc(sahneli);
    assert.ok(!tam.yok && tam.resimGorunur && tam.dogal > 0, `${ad}: sahne yüklenir (${JSON.stringify(tam)})`);
    assert.ok(Math.abs(tam.resimOran - 16 / 9) <= 0.01, `${ad}: sahne 16:9, kırpılmaz (${JSON.stringify(tam)})`);
    if (cikti) await sahneli.screenshot({ path: resolve(cikti, `6-karar-sahne-${gorunum.width}.png`) });
    // Mühür: resmi iner, künyede durur, yazının ve sahnenin üstüne binmez (başlık çok uzun olsa da). Kalın çerçeve yok
    // (K-142); telefonda pencere tam ekran sayfadır.
    const susler = await sahneli.evaluate(async () => {
      const pencere = document.querySelector('[data-is="olay-penceresi"]');
      const muhur = pencere.querySelector(".v2-olay-muhur");
      const baslik = pencere.querySelector(".v2-olay-baslik");
      const kesisir = (a, b) => a.left < b.right - 0.5 && b.left < a.right - 0.5 && a.top < b.bottom - 0.5 && b.top < a.bottom - 0.5;
      const yaziKutulari = (oge) => {
        const aralik = document.createRange();
        aralik.selectNodeContents(oge);
        return [...aralik.getClientRects()];
      };
      const olc = () => {
        const m = muhur.getBoundingClientRect();
        const p = pencere.getBoundingClientRect();
        return {
          boy: Math.round(m.width),
          kare: Math.abs(m.width - m.height) < 0.5,
          icinde: m.left >= p.left && m.right <= p.right && m.top >= p.top,
          yaziyaBiner: [baslik, pencere.querySelector(".v2-olay-ust")].some((o) => yaziKutulari(o).some((k) => kesisir(m, k))),
          sahneyeBiner: kesisir(m, pencere.querySelector(".v2-olay-bant").getBoundingClientRect()),
        };
      };
      const kisa = olc();
      const asil = baslik.textContent;
      baslik.textContent = "Rumeli beylerinin Edirne'de toplanan divanına gönderilen uzun ahitnamenin okunması ve mühürlenmesi";
      const uzun = olc();
      baslik.textContent = asil;
      const resim = new Image();
      resim.src = getComputedStyle(muhur).backgroundImage.replace(/^url\("?|"?\)$/g, "");
      await resim.decode().catch(() => {});
      const stil = getComputedStyle(pencere);
      return { kisa, uzun, muhurResmi: resim.naturalWidth, gizli: muhur.getAttribute("aria-hidden"), kenar: parseFloat(stil.borderTopWidth), kutu: pencere.getBoundingClientRect().toJSON() };
    });
    assert.equal(susler.muhurResmi, 192, `${ad}: mühür resmi iner (${JSON.stringify(susler)})`);
    assert.equal(susler.gizli, "true", `${ad}: mühür süstür, yardımcı teknolojiye okunmaz`);
    for (const [durum, o] of [["kısa başlık", susler.kisa], ["uzun başlık", susler.uzun]]) {
      assert.ok(o.kare && o.boy >= 36 && o.icinde, `${ad}, ${durum}: mühür en az 36 px, kare ve pencerenin içinde (${JSON.stringify(o)})`);
      assert.ok(!o.yaziyaBiner && !o.sahneyeBiner, `${ad}, ${durum}: mühür yazının ve sahnenin üstüne binmez (${JSON.stringify(o)})`);
    }
    assert.equal(susler.kenar, 0, `${ad}: pencerede kalın çerçeve yok (${JSON.stringify(susler)})`);
    if (gorunum.width < 600) assert.ok(susler.kutu.left === 0 && susler.kutu.width === gorunum.width && Math.abs(susler.kutu.bottom - gorunum.height) <= 1, `${ad}: telefonda pencere tam ekran sayfa (${JSON.stringify(susler)})`);
    sahneOlcumleri.push(`${ad} mühür ${susler.kisa.boy} px`);
    await sahneli.close();

    const sahnesiz = await baglam.newPage();
    await sahnesiz.route("**/varlik/olay/**", (istek) => istek.abort());
    await sahnesiz.goto(`${adres}?sehzade=isa&mod=tarihi&tohum=v2-sahne`, { waitUntil: "load" });
    await sahnesiz.waitForSelector('[data-is="olay-penceresi"] .v2-olay-bant-yok', { timeout: 30000 });
    const bos = await olc(sahnesiz);
    assert.ok(bos.yok && !bos.resimGorunur, `${ad}: sahne gelmeyince resim gizlenir (${JSON.stringify(bos)})`);
    assert.ok(Math.abs(bos.bekleOran - 16 / 9) <= 0.01 && bos.bantBoy === tam.bantBoy, `${ad}: yer tutucu sahneyle aynı boyda, pencere zıplamaz (${JSON.stringify({ bos, tam })})`);
    assert.ok(bos.simge >= 24, `${ad}: yer tutucuda tema simgesi görünür (${JSON.stringify(bos)})`);
    assert.equal(bos.ilkUst, tam.ilkUst, `${ad}: seçenekler sahne gelmese de aynı yerde`);
    if (cikti) await sahnesiz.screenshot({ path: resolve(cikti, `6-karar-yer-tutucu-${gorunum.width}.png`) });
    await sahnesiz.locator('[data-is="olay-penceresi"] .v2-secenek:not([disabled])').first().click();
    await sahnesiz.waitForFunction(() => !document.querySelector('[data-is="olay-penceresi"] .v2-olay-bant-yok') || document.querySelector('[data-is="olay-penceresi"]') === null, null, { timeout: 10000 }).catch(() => {});
    sahneOlcumleri.push(`${ad} sahne ${tam.bantBoy} px (oran ${tam.resimOran.toFixed(3)})`);
    await baglam.close();
  }
  console.log(`Olay sahnesi kırpılmıyor (16:9), gelmezse aynı boyda yer tutucu; mühür yazıya ve sahneye binmiyor: ${sahneOlcumleri.join("; ")}.`);
  // Canlılık: duraklamış saatte Oynat parlar; akan saatte haritanın canlı katmanı yürüyen orduyu kendi ilinde değil
  // yolda çizer, il düşünce ya da savaşta efekt patlar; karar verilince saat kendiliğinden sürer.
  {
    const { baglam, sayfa, hatalar } = await oyunAc("sehzade=mehmed&mod=esnek&tohum=canli");
    await kararlariVer(sayfa);
    assert.equal(await sayfa.locator('[data-is="oynat"]').getAttribute("data-bekliyor"), "true", "duraklamış saatte Oynat bekler (parlar)");
    await sayfa.evaluate(() => window.__fetretV2.A.hizAyarla(4));
    await sayfa.locator('[data-is="oynat"]').click();
    assert.equal(await sayfa.locator('[data-is="oynat"]').getAttribute("data-bekliyor"), "false", "akan saatte Oynat parlamaz");
    const anlik = () =>
      sayfa.evaluate(() => {
        const s = document.querySelector(".harita-tuval").__sahne();
        const { A } = window.__fetretV2;
        return { canli: s.canli, ordular: s.ordular, calisiyor: A.saatDurumu().calisiyor, karar: Boolean(A.bekleyenKarar()), gun: A.zamanAkisi().gun };
      });
    let yol = null;
    let efekt = null;
    let kararSonrasi = 0;
    let kararSurdu = 0;
    const bitis = Date.now() + 45000;
    while (Date.now() < bitis && (!yol || !efekt || !kararSurdu)) {
      await sayfa.waitForTimeout(120);
      const c = await anlik();
      if (!yol && c.canli.yuruyus.length) yol = c;
      if (!efekt && c.canli.efekt.length) efekt = c.canli.efekt;
      if (c.calisiyor) continue;
      if (c.karar && (await pencereAcik(sayfa))) {
        await kararlariVer(sayfa);
        kararSonrasi++;
        await sayfa.waitForTimeout(1300);
        if (await sayfa.evaluate(() => window.__fetretV2.A.saatDurumu().calisiyor)) {
          kararSurdu++;
          continue;
        }
      }
      // Savaş raporu, mevsim özeti, sınırda düşman: pencere kapanır, gerekirse oyuncu Oynat'a basar.
      await sayfa.keyboard.press("Escape");
      await sayfa.waitForTimeout(900);
      const akiyor = await sayfa.evaluate(() => window.__fetretV2.A.saatDurumu().calisiyor);
      if (!akiyor && !(await pencereAcik(sayfa))) await sayfa.locator('[data-is="oynat"]').click().catch(() => {});
    }
    assert.ok(yol, "akan saatte en az bir yürüyüş canlı katmana düşmeli");
    for (const y of yol.canli.yuruyus) {
      const o = yol.ordular.find((x) => x.tur === "ordu" && x.p === y.p);
      if (o) assert.ok(o.yolda, `${y.p}: yürüyen ordu üst katmanda kendi ilinde çizilmez (${JSON.stringify(o)})`);
      assert.ok(y.varis > y.cikis, `${y.p}: yürüyüşün çıkış ve varış günü var (${JSON.stringify(y)})`);
    }
    assert.ok(efekt, "il düşünce ya da savaşta canlı katmanda efekt patlamalı");
    assert.ok(kararSonrasi > 0 && kararSurdu === kararSonrasi, `karar verilince saat kendiliğinden sürer (${kararSurdu}/${kararSonrasi})`);
    const son = await anlik();
    const kutu = await sayfa.locator(".harita-tuval").boundingBox();
    const [tw, th] = son.canli.tuval;
    assert.ok(Math.abs(tw - Math.round(kutu.width)) <= 2 && Math.abs(th - Math.round(kutu.height)) <= 2, `canlı tuval harita boyunda (${JSON.stringify({ tuval: son.canli.tuval, kutu })})`);
    // Yeri olan haber balonu: dokununca harita o ile kayar.
    const balon = sayfa.locator(".v2-bildirim-yer").first();
    if (await balon.count()) {
      const gorunum = () => sayfa.evaluate(() => document.querySelector(".harita-tuval").__sahne().gorunum);
      const once = await gorunum();
      await balon.click();
      await sayfa.waitForTimeout(700);
      const sonra = await gorunum();
      assert.ok(sonra.x !== once.x || sonra.y !== once.y || sonra.w !== once.w, "yeri olan habere dokununca harita kayar");
    }
    if (cikti) await sayfa.screenshot({ path: resolve(cikti, "7-canli-harita.png") });
    assert.deepEqual(hatalar.filter((h) => !/api\/ai\/fetret/.test(h)), [], "canlılık: sayfa hatası olmamalı");
    console.log(`Canlılık: yürüyüş ${yol.canli.yuruyus.map((y) => y.p).join(",")} (gün ${Math.round(yol.gun)}), efekt ${efekt.join(",")}, karardan sonra ${kararSurdu}/${kararSonrasi} kez kendiliğinden sürdü.`);
    await baglam.close();
  }
  // Telefonda açılış: oyuncunun ülkesi (bütün illeri) haritanın içinde açılır; doğudaki Mehmed'in illeri kesilmez.
  for (const sehzade of ["mehmed", "suleyman", "isa"]) {
    const { baglam, sayfa } = await oyunAc(`sehzade=${sehzade}&mod=tarihi&tohum=acilis`, { width: 390, height: 844 });
    await kararlariVer(sayfa); // telefonda açılış kararı haritayı örter; harita karar bitince görünür
    await sayfa.waitForFunction(() => document.querySelectorAll(".harita-tuval .ht-capa[data-il]").length > 20, null, { timeout: 15000 });
    const disaridakiler = () => {
      const kok = document.querySelector(".harita-tuval");
      const kr = kok.getBoundingClientRect();
      const d = window.__fetretV2.A.hamDurum();
      return Object.keys(d.bolgeler)
        .filter((id) => d.bolgeler[id].sahip === d.oyuncu)
        .filter((id) => {
          const r = kok.querySelector(`.ht-capa[data-il="${id}"]`)?.getBoundingClientRect();
          if (!r) return true;
          const [x, y] = [r.x + r.width / 2, r.y + r.height / 2];
          return x < kr.left + 6 || x > kr.right - 6 || y < kr.top + 6 || y > kr.bottom - 6;
        });
    };
    // İl çapaları harita boşa çıkınca (data-bosta) yerine konur: sabit bekleme yüklü makinede yetmiyordu, koşul beklenir.
    await sayfa.waitForSelector('.harita-tuval[data-bosta="1"]', { timeout: 20000 }).catch(() => {});
    await sayfa.waitForFunction(`(${disaridakiler})().length === 0`, null, { timeout: 15000 }).catch(() => {});
    await sayfa.waitForTimeout(300); // görünüm yerinde kalıyor mu
    assert.deepEqual(await sayfa.evaluate(disaridakiler), [], `${sehzade}: telefonda açılışta ülkenin bütün illeri görünmeli`);
    await baglam.close();
  }

  // İlk oyun (seçim ekranından): açılış kararları bitince ilk adımlar rehberi açılır ve oyuncunun kendi işiyle ilerler.
  // İl kutusu haber balonlarının üstündedir. Koltuğu varis devraldıysa il kartı sahibi varisin adıyla yazar.
  {
    const baglam = await tarayici.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
    const sayfa = await baglam.newPage();
    const hatalar = [];
    sayfa.on("pageerror", (h) => hatalar.push(`sayfa: ${h.message}`));
    await sayfa.goto(adres, { waitUntil: "load" });
    await sayfa.locator('[data-is="senaryo-tarihi"]').click();
    await sayfa.locator('[data-is="sec-mehmed"]').click();
    await sayfa.locator('[data-is="basla"]').click();
    await sayfa.waitForSelector('[data-is="harita"][data-hazir]', { timeout: 30000 });
    assert.equal(await sayfa.locator('[data-is="rehber"]').isVisible(), false, "rehber, açılış kararı beklerken çıkmaz");
    await kararlariVer(sayfa);
    const rehber = sayfa.locator('[data-is="rehber"]');
    await rehber.waitFor({ timeout: 15000 });
    const adim = () => rehber.getAttribute("data-adim");
    assert.equal(await adim(), "il");
    // Balonlar rehberin satırını örtmez.
    await sayfa.evaluate(() => window.__fetretV2.bildir("sınama"));
    await sayfa.waitForTimeout(200);
    const [balonAlt, rehberUst] = await sayfa.evaluate(() => [Math.max(...[...document.querySelectorAll(".v2-bildirim")].map((x) => x.getBoundingClientRect().bottom)), document.querySelector('[data-is="rehber"]').getBoundingClientRect().top]);
    assert.ok(balonAlt <= rehberUst, `balon rehberi örtüyor (${balonAlt} > ${rehberUst})`);
    // "Göster" ili açar: adım ilerler, kartta sefer düğmesi vardır; sefer emri verilince sıradaki adım gelir.
    await sayfa.locator('[data-is="rehber-goster"]').click();
    await sayfa.waitForFunction(() => document.querySelector('[data-is="rehber"]').dataset.adim === "sefer", null, { timeout: 5000 });
    await sayfa.locator('[data-is="harita-emir"][data-tip="sefer"]').first().click();
    await sayfa.waitForFunction(() => document.querySelector('[data-is="rehber"]').dataset.adim === "is", null, { timeout: 5000 });
    await sayfa.locator('[data-is="rehber-goster"]').click();
    await sayfa.locator('[data-is="panel-govde"] .v2-is[data-is="eylem"]:has(.v2-is-bedel)').first().click();
    await sayfa.waitForFunction(() => document.querySelector('[data-is="rehber"]').dataset.adim === "zaman", null, { timeout: 5000 });
    // Hedefler'e önceden bakmak da sayılır; saat başlayınca rehber biter ve kapanınca bir daha çıkmaz.
    await paneleGit(sayfa, "hedefler");
    assert.equal(await sayfa.locator('[data-is="zafer-yolu"]').isVisible(), true, "Hedefler nasıl kazanılacağını söyler");
    await sayfa.locator('[data-is="oynat"]').click();
    await sayfa.waitForFunction(() => document.querySelector('[data-is="rehber"]').dataset.adim === "bitti", null, { timeout: 5000 });
    assert.equal(await sayfa.evaluate(() => localStorage.getItem("tariklab.fetret.v2.rehber")), null);
    await sayfa.evaluate(() => window.__fetretV2.A.saatDurumu().calisiyor && window.__fetretV2.A.oynatDuraklat());
    await kararlariVer(sayfa);
    await sayfa.locator('[data-is="rehber-kapat"]').click();
    assert.equal(await rehber.isVisible(), false);
    assert.equal(await sayfa.evaluate(() => localStorage.getItem("tariklab.fetret.v2.rehber")), "1");
    const [zIpucu, zBalon] = await sayfa.evaluate(() => [".v2-ipucu-katmani", ".v2-bildirimler"].map((sec) => Number(getComputedStyle(document.querySelector(sec)).zIndex)));
    assert.ok(zIpucu > zBalon, `il kutusu katmanı balonların üstünde (${zIpucu} > ${zBalon})`);
    // "Nasıl oynanır" penceresi rehberi yeniden açar.
    await sayfa.locator('[data-is="menu"]').click();
    await sayfa.locator('[data-menu="nasil"]').click();
    await sayfa.locator('[data-is="rehber-ac"]').click();
    assert.equal(await rehber.isVisible(), true, "rehber yeniden açılır");
    await sayfa.locator('[data-is="rehber-gec"]').click();
    // Varis: koltuğu oğul devraldı; il kartı "Sahip" satırında babanın adını yazmaz.
    await sayfa.evaluate(() => {
      const { A } = window.__fetretV2;
      if (A.saatDurumu()?.calisiyor) A.oynatDuraklat(); // akan saat karar penceresi açıp haritayı örtmesin
      const d = structuredClone(A.hamDurum());
      d.bekleyen = [];
      d.sehzadeler.suleyman.varis = { uye: "orhan", ad: "Orhan Çelebi", baba: "Emir Süleyman", tur: d.tur, olum: null };
      A.durumYaz(d);
    });
    // İl çapaları harita boşa çıkınca (data-bosta) yerine konur; ondan önce çapanın yeri eskidir (yüklü makinede
    // tıklama boşa gidiyordu). Kart açılana dek de denenir.
    let kart = "";
    for (let deneme = 0; deneme < 4 && !kart.trim(); deneme++) {
      await sayfa.waitForTimeout(300);
      await sayfa.waitForSelector('.harita-tuval[data-bosta="1"]', { timeout: 20000 }).catch(() => {});
      const edirne = await sayfa.evaluate(() => {
        const r = document.querySelector('.harita-tuval .ht-capa[data-il="edirne"]').getBoundingClientRect();
        return [r.x + r.width / 2, r.y + r.height / 2];
      });
      await sayfa.mouse.click(edirne[0], edirne[1]);
      await sayfa.waitForFunction(() => document.querySelector(".h3-il-kart")?.textContent.trim(), null, { timeout: 3000 }).catch(() => {});
      kart = await sayfa.locator(".h3-il-kart").evaluate((el) => [el.querySelector("strong"), ...el.querySelectorAll("dd")].map((x) => x?.textContent ?? "").join("\n")).catch(() => "");
    }
    const ustte = await sayfa.evaluate(() => {
      const r = document.querySelector('.harita-tuval .ht-capa[data-il="edirne"]').getBoundingClientRect();
      const el = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
      return `${el?.tagName}.${el?.className} gün ${Math.round(window.__fetretV2.A.hamSaat()?.gun ?? -1)} karar ${Boolean(window.__fetretV2.A.bekleyenKarar())} nokta ${Math.round(r.x)},${Math.round(r.y)}`;
    });
    assert.ok(kart.includes("Orhan Çelebi") && !kart.includes("Emir Süleyman"), `il kartı sahibi varisin adıyla yazar: ${kart.replaceAll("\n", " | ")} (tıklanan yerde: ${ustte})`);
    assert.deepEqual(hatalar, [], "ilk oyun: sayfa hatası olmamalı");
    await baglam.close();
  }
  // Adresten hızlı başlatılan oyunda rehber çıkmaz.
  {
    const { baglam, sayfa } = await oyunAc("sehzade=isa&mod=tarihi&tohum=rehbersiz");
    await kararlariVer(sayfa);
    await sayfa.waitForTimeout(2500);
    assert.equal(await sayfa.locator('[data-is="rehber"]').isVisible(), false, "hızlı başlatmada rehber yok");
    assert.equal(await sayfa.evaluate(() => localStorage.getItem("tariklab.fetret.v2.rehber")), null);
    await baglam.close();
  }
  console.log("FETRET arayüz v2 tarayıcı testi geçti.");
} finally {
  await tarayici.close();
  sunucu.close();
}
