// The parts of a flight (src/games/social-engine/render/yol/ucak.ts), looked at one by one, on a telephone held upright and on one laid down. Nothing outside
// /tmp is written.
//   node scripts/social-engine/ucak-bak.mjs salon pasaport …      (without a name: all of them) → /tmp/yol/ucak.png
import { existsSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import playwright from "playwright";

const root = resolve(import.meta.dirname, "../.."), src = `${root}/src/games/social-engine`, esbuild = createRequire(import.meta.url)("esbuild"),
  { outputFiles } = await esbuild.build({
    stdin: { contents: `import { ucakta } from "${src}/render/yol/ucak.ts"; import { ALANLAR, HAVALAR } from "${src}/world/havalimani.ts"; Object.assign(window, { ucakta, ALANLAR, HAVALAR });`, resolveDir: root, loader: "ts" },
    bundle: true, write: false, format: "iife",
  }),
  exe = [process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH, playwright.chromium.executablePath()].find((f) => f && existsSync(f)),
  browser = await playwright.chromium.launch({ headless: true, ...(exe ? { executablePath: exe } : {}) }), page = await browser.newPage({ viewport: { width: 1980, height: 900 } }), wrong = [];
page.on("pageerror", (e) => wrong.push(e.message));
await page.setContent("<body style='margin:6px;background:#1a1624;color:#fff;font:600 13px sans-serif'></body>");
await page.addScriptTag({ content: outputFiles[0].text });
await page.evaluate((istenen) => {
  const { ucakta, HAVALAR, ALANLAR } = window, h = (id) => ({ hava: HAVALAR[id].ad, renk: HAVALAR[id].renk }), L = (i) => ({ skin: i % 4, hair: (i * 3) % 6, style: i % 6, top: (i * 5) % 12, bottom: i % 5, build: i % 3, extra: 0 }),
    o = { a: "SAW", b: "ESB", no: "DA 214", kalkis: "14.20", yap: [], cam: true, uyku: false, sarsinti: false, pl: false },
    HAL = {
      yol: { ...o, ...h("daramcik"), adim: "yol", p: 0.5, hat: ALANLAR[1].hat }, servis: { ...o, ...h("daramcik"), adim: "yol", p: 0.5 },
      salon: { ...o, ...h("daramcik"), adim: "salon", p: 0.5, yap: ["bavul"], bavul: "mavi" }, guvenlik: { ...o, ...h("daliyarak"), adim: "guvenlik", p: 0.5, yap: ["su"] }, ottu: { ...o, ...h("daliyarak"), adim: "guvenlik", p: 0.5, yap: ["su", "ottu"] },
      pasaport: { ...o, ...h("sikkale"), adim: "pasaport", p: 0.4, gise: { ister: "pas", dm: 0 } }, damga: { ...o, ...h("sikkale"), adim: "pasaport", p: 0.8, gise: { damga: "gecti", dm: 0.36 } }, gecti: { ...o, ...h("sikkale"), adim: "pasaport", p: 0.8, gise: { damga: "gecti", dm: 1.2 } },
      polonya: { ...o, ...h("domalan"), adim: "giris", p: 0.8, pl: true, gise: { damga: "ret", dm: 1.2 } },
      kapi: { ...o, ...h("daramcik"), adim: "kapi", p: 0.4, rotar: 35 }, uyku: { ...o, ...h("domalan"), adim: "kapi", p: 0.6, uyku: true },
      kalkis: { ...o, ...h("daliyarak"), adim: "ucus", p: 0.05 }, ucus: { ...o, ...h("daramcik"), adim: "ucus", p: 0.5, yap: ["ikram"] }, sarsinti: { ...o, ...h("sikkale"), adim: "ucus", p: 0.6, sarsinti: true, uyku: true }, inis: { ...o, ...h("sikkale"), adim: "ucus", p: 0.93 },
      bant: { ...o, ...h("daramcik"), adim: "bant", p: 0.6, yap: ["geldi"], bavul: "mavi" }, aldi: { ...o, ...h("daramcik"), adim: "bant", p: 0.9, yap: ["geldi", "aldi"], bavul: "mavi" },
    };
  for (const ad of istenen.length ? istenen : Object.keys(HAL)) {
    const satir = document.createElement("div");
    satir.style.cssText = "display:inline-block;margin:0 8px 8px 0;vertical-align:top";
    satir.innerHTML = `<div style="margin:4px 0 2px">${ad}</div>`;
    document.body.append(satir);
    for (const [W, H, tod] of istenen.length ? [[195, 422, 780], [422, 195, 780], [195, 422, 1320], [422, 195, 1140]] : [[195, 422, 780], [240, 195, 1320]]) {
      const cv = Object.assign(document.createElement("canvas"), { width: W, height: H });
      cv.style.cssText = `width:${W}px;margin-right:4px;image-rendering:pixelated;vertical-align:top`;
      satir.append(cv);
      ucakta(cv.getContext("2d"), { tur: "ucak", t: 0.5, s: 3.3, hiz: 0.5, yol: 900, son: 2600, W, H, tod, yagmur: false, bulut: false, kar: false, kis: false, il: "istanbul", tohum: 5, ben: L(2), halk: [1, 3, 4, 5, 6, 7].map(L), nereden: "Sabiha Gökçen Havalimanı", nereye: "Esenboğa Havalimanı", soz: [], uc: HAL[ad] });
    }
  }
}, process.argv.slice(2));
mkdirSync("/tmp/yol", { recursive: true });
await page.screenshot({ path: "/tmp/yol/ucak.png", fullPage: true });
await browser.close();
console.log(wrong.length ? wrong.join("\n") : "tamam", "\n/tmp/yol/ucak.png");
process.exitCode = wrong.length ? 1 : 0;
