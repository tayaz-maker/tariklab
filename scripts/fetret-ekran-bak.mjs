// FETRET: yeni arayüzün ekran görüntülerini alır (gözle denetim için; test değildir).
// Kullanım: node scripts/fetret-ekran-bak.mjs --cikti <klasör> [--sorgu "sehzade=mehmed&mod=esnek&tohum=bak"]
//           [--boy 390x844,768x1024,1440x900] [--adim <js dosyası>]
// --adim: varsayılan dışa aktarımı async (sayfa, cek, boyAdi) => {} olan modül; cek(ad) görüntü alır.
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright";
import { createStaticGameServer } from "./static-game-server.mjs";

const arg = (ad, v) => {
  const i = process.argv.indexOf(`--${ad}`);
  return i > 0 ? process.argv[i + 1] : v;
};
const cikti = resolve(arg("cikti", "work/screenshots/fetret/bak"));
mkdirSync(cikti, { recursive: true });
const sorgu = arg("sorgu", "sehzade=mehmed&mod=esnek&tohum=bak");
const boylar = arg("boy", "390x844,768x1024,1440x900").split(",").map((b) => b.split("x").map(Number));
const adimYolu = arg("adim", null);
const adim = adimYolu ? (await import(pathToFileURL(resolve(adimYolu)).href)).default : null;
const sunucu = createStaticGameServer(resolve(arg("serve", "public")));
await new Promise((t) => sunucu.listen(0, "127.0.0.1", t));
const adres = `http://127.0.0.1:${sunucu.address().port}/games/fetret/arayuz/v2/index.html`;
const tarayici = await chromium.launch({ headless: true, args: ["--no-sandbox"] });
try {
  for (const [width, height] of boylar) {
    const dokunmatik = width < 900;
    const baglam = await tarayici.newContext({ viewport: { width, height }, deviceScaleFactor: dokunmatik ? 2 : 1, hasTouch: dokunmatik, isMobile: dokunmatik, locale: "tr-TR" });
    const sayfa = await baglam.newPage();
    sayfa.on("pageerror", (h) => console.log(`[${width}] sayfa hatası: ${h.message}`));
    sayfa.on("console", (m) => m.type() === "error" && console.log(`[${width}] konsol: ${m.text()}`));
    const boyAdi = `${width}x${height}`;
    const cek = async (ad, secenek = {}) => {
      await sayfa.waitForTimeout(350);
      await sayfa.screenshot({ path: `${cikti}/${boyAdi}-${ad}.png`, ...secenek });
    };
    await sayfa.goto(`${adres}?${sorgu}`, { waitUntil: "load" });
    await sayfa.waitForSelector('[data-is="harita"][data-hazir="1"]', { timeout: 30000 });
    await sayfa.waitForFunction(() => document.querySelector(".harita-tuval")?.dataset.bosta === "1", null, { timeout: 20000 }).catch(() => {});
    if (adim) await adim(sayfa, cek, boyAdi);
    else {
      await cek("01-acilis");
      const kapat = sayfa.getByRole("button", { name: /haritaya bak/i });
      if (await kapat.count()) await kapat.first().click();
      await cek("02-harita");
    }
    await baglam.close();
  }
} finally {
  await tarayici.close();
  sunucu.close();
}
