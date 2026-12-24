// FETRET tuval harita: yayın kapısının "sahip türleri" bölümü (sürüm 2).
// Ders: sürüm 1'in ilk yayını canlıda bozuldu; şehzade olmayan bir sahip (Selanik Bizans'a geçince) haritayı çökertti.
// Bu test haritayı, olabilecek bütün sahiplerle ve bütün oyun akışlarıyla sonuna kadar çalıştırır:
//  1) illeri sırayla her güce verir (dört şehzade, dokuz saray gücü, tanımsız bir güç, sahipsiz, isyancı); beş kipte
//     çizer, her ilin ipucusunu ve kartını açar; sayfa hatası olmamalı.
//  2) her akış × her şehzade (12 oyun): bot oyunu sonuna kadar; harita her mevsim güncellenir ve düzenli aralıkla
//     durulması beklenir; sayfa hatası, yatay taşma olmamalı; oyun sırasında görülen sahipler raporlanır.
// Kullanım: node scripts/fetret-harita-sahip-browser.mjs [--serve public] [--shots <klasör>] [--hizli]
import assert from "node:assert/strict";
import { mkdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { chromium } from "playwright";
import { kipSec } from "./fetret-sekme-yardimci.mjs";
import { createStaticGameServer } from "./static-game-server.mjs";

// İl sayısı oyun verisinden okunur (harita genişledikçe değişir).
const OYUN_IL_SAYISI = JSON.parse(readFileSync(resolve("public/games/fetret/veri/oyun_verisi.json"), "utf8")).bolgeler.length;

const arg = (ad, v) => {
  const i = process.argv.indexOf(`--${ad}`);
  return i > 0 ? process.argv[i + 1] : v;
};
const kok = resolve(arg("serve", "public"));
const cikti = arg("shots", null);
const HIZLI = process.argv.includes("--hizli");
if (cikti) mkdirSync(cikti, { recursive: true });
const sunucu = createStaticGameServer(kok);
await new Promise((t) => sunucu.listen(0, "127.0.0.1", t));
const adres = `http://127.0.0.1:${sunucu.address().port}/games/fetret/arayuz/v2/index.html`;
const tarayici = await chromium.launch({ headless: true, executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined, args: ["--no-sandbox"] });

async function ac(sorgu, gorunum) {
  const dokunmatik = gorunum.width < 900;
  const baglam = await tarayici.newContext({ viewport: gorunum, deviceScaleFactor: dokunmatik ? 2 : 1, hasTouch: dokunmatik, isMobile: dokunmatik, locale: "tr-TR" });
  const sayfa = await baglam.newPage();
  const hatalar = [];
  sayfa.on("pageerror", (h) => hatalar.push(`sayfa: ${h.message}`));
  sayfa.on("console", (m) => m.type() === "error" && hatalar.push(`konsol: ${m.text()}`));
  sayfa.on("response", (y) => y.status() >= 400 && hatalar.push(`yanıt ${y.status()}: ${y.url()}`));
  await sayfa.goto(`${adres}?${sorgu}`, { waitUntil: "load" });
  await sayfa.waitForSelector('[data-is="harita"][data-hazir="1"]', { timeout: 30000 });
  return { baglam, sayfa, hatalar };
}
/** Harita durulana (çizim bitene, döşemeler inene) kadar bekler. */
const durul = (sayfa) =>
  sayfa.waitForFunction(
    () => {
      const k = document.querySelector(".harita-tuval");
      return k?.dataset.bosta === "1" && k.dataset.doseme === "1";
    },
    null,
    { timeout: 20000 },
  );

try {
  // ---------------------------------------------------------------- 1) bütün sahip türleri
  for (const gorunum of [{ width: 390, height: 844 }, { width: 1440, height: 900 }]) {
    const { baglam, sayfa, hatalar } = await ac("sehzade=musa&mod=esnek&tohum=sahip", gorunum);
    const kapat = sayfa.getByRole("button", { name: /haritaya bak/i });
    if (await kapat.count()) await kapat.first().click();
    await durul(sayfa);
    const verilen = await sayfa.evaluate(() => {
      const { A } = window.__fetretV2;
      const d = structuredClone(A.hamDurum());
      const iller = Object.keys(d.bolgeler);
      const sahipler = ["bizans", "sirbistan", "eflak", "germiyan", "candar", "karaman", "aydin", "saruhan", "mentese", "dulkadir", "suleyman", "mehmed", "musa", "isa", null, "bilinmeyen_guc"];
      const sonuc = {};
      iller.forEach((id, i) => {
        d.bolgeler[id].sahip = sahipler[i % sahipler.length];
        d.bolgeler[id].asi = null;
        sonuc[id] = d.bolgeler[id].sahip;
      });
      // Bir il isyancıların elinde.
      d.bolgeler[iller[15]].sahip = "mehmed";
      d.bolgeler[iller[15]].asi = { ad: "Sınama isyanı", guc: 10 };
      sonuc[iller[15]] = "isyan";
      A.durumYaz(d);
      return sonuc;
    });
    await durul(sayfa);
    for (const kip of ["sadakat", "gelir", "kale", "arazi", "siyasi"]) {
      await kipSec(sayfa, kip);
      await durul(sayfa);
    }
    // Her ilin ipucusu ve kartı hatasız üretilir (ilk yayındaki çöküş buradaydı).
    for (const id of Object.keys(verilen)) {
      await sayfa.locator(`[data-is="harita"] [data-il="${id}"]`).focus();
      await sayfa.keyboard.press("Enter");
      await sayfa.waitForTimeout(60);
      await sayfa.keyboard.press("Escape");
    }
    await durul(sayfa);
    const s = await sayfa.evaluate(() => document.querySelector(".harita-tuval").__sahne());
    assert.equal(Object.keys(s.iller).length, OYUN_IL_SAYISI, `${OYUN_IL_SAYISI} il çizim modelinde`);
    if (cikti) await sayfa.screenshot({ path: resolve(cikti, `sahip-turleri-${gorunum.width}.png`) });
    assert.deepEqual(hatalar, [], `sahip türleri ${gorunum.width}: hata yok`);
    console.log(`Sahip türleri ${gorunum.width}x${gorunum.height}: ${new Set(Object.values(verilen)).size} ayrı sahip (sahipsiz, tanımsız güç ve isyan dahil), beş kip, 18 il kartı, hata yok.`);
    await baglam.close();
  }

  // ---------------------------------------------------------------- 2) her akış × her şehzade: bot oyunu sonuna kadar
  const sonuclar = [];
  const butunSahipler = new Set();
  const oyunlar = [];
  for (const mod of ["tarihi", "esnek", "alternatif"]) for (const sehzade of ["suleyman", "mehmed", "musa", "isa"]) oyunlar.push([mod, sehzade]);
  for (const [i, [mod, sehzade]] of (HIZLI ? oyunlar.slice(0, 3) : oyunlar).entries()) {
    const gorunum = [{ width: 390, height: 844 }, { width: 1440, height: 900 }, { width: 768, height: 1024 }][i % 3];
    const { baglam, sayfa, hatalar } = await ac(`sehzade=${sehzade}&mod=${mod}&tohum=sahip-bot-${mod}-${sehzade}`, gorunum);
    const r = await sayfa.evaluate(async () => {
      const M = await import("/games/fetret/motor/index.js");
      const { A } = window.__fetretV2;
      const k = document.querySelector(".harita-tuval");
      const kare = () => new Promise((t) => requestAnimationFrame(() => t()));
      let d = A.hamDurum();
      let adim = 0;
      let durulma = 0;
      const sahipler = new Set();
      for (; !d.sonuc && adim < 200; adim++) {
        d = M.botAdimi(d, A.hamVeri());
        A.durumYaz(d);
        for (const b of Object.values(d.bolgeler)) sahipler.add(b.asi ? "isyan" : (b.sahip ?? "sahipsiz"));
        await kare();
        // Her dört mevsimde bir haritanın durulması beklenir (çizim gerçekten tamamlanır).
        if (adim % 4 === 0) {
          for (let n = 0; n < 240 && !(k.dataset.bosta === "1"); n++) await kare();
          if (k.dataset.bosta === "1") durulma++;
        }
      }
      A.kararGoster();
      return { adim, durulma, sonuc: d.sonuc?.durum ?? null, sahipler: [...sahipler].sort() };
    });
    await sayfa.waitForSelector('[data-is="olay-penceresi"]', { timeout: 10000 });
    assert.ok(r.sonuc, `${mod}/${sehzade}: oyun bitmeli`);
    assert.ok(r.durulma >= Math.floor(r.adim / 4), `${mod}/${sehzade}: harita her denetimde duruldu (${r.durulma}/${Math.ceil(r.adim / 4)})`);
    assert.equal(await sayfa.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, `${mod}/${sehzade}: yatay taşma yok`);
    assert.deepEqual(hatalar, [], `${mod}/${sehzade}: hata yok`);
    if (cikti) await sayfa.screenshot({ path: resolve(cikti, `son-${mod}-${sehzade}-${gorunum.width}.png`) });
    for (const x of r.sahipler) butunSahipler.add(x);
    sonuclar.push(`${mod}/${sehzade} ${gorunum.width}px: ${r.sonuc} (${r.adim} mevsim)`);
    await baglam.close();
  }
  console.log(`Bot oyunları (${sonuclar.length}): ${sonuclar.join("; ")}.`);
  console.log(`Oyunlarda görülen sahipler: ${[...butunSahipler].sort().join(", ")}.`);
  console.log("FETRET tuval harita sahip türleri testi geçti.");
} finally {
  await tarayici.close();
  sunucu.close();
}
