// What stands behind the stations of the metrobus (src/games/social-engine/render/yol/duraklar.ts), looked at one by one: by day, in the evening and by
// night, on a telephone held upright and on one laid down. Nothing outside /tmp is written.
//   node scripts/social-engine/yol-bak.mjs Edirnekapı "Söğütlüçeşme" …      (without a name: all that are drawn so far) → /tmp/yol/metrobus.png
import { existsSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import playwright from "playwright";

const root = resolve(import.meta.dirname, "../.."), src = `${root}/src/games/social-engine`, esbuild = createRequire(import.meta.url)("esbuild"),
  { outputFiles } = await esbuild.build({
    stdin: { contents: `import { metrobuste } from "${src}/render/yol/metrobus.ts"; import { ARKA } from "${src}/render/yol/duraklar.ts"; import { MB_HAT } from "${src}/world/metrobus.ts"; import { gidilen, hizi } from "${src}/render/yol/kit.ts"; Object.assign(window, { metrobuste, ARKA, MB_HAT, gidilen, hizi });`, resolveDir: root, loader: "ts" },
    bundle: true, write: false, format: "iife",
  }),
  exe = [process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH, playwright.chromium.executablePath()].find((f) => f && existsSync(f)),
  browser = await playwright.chromium.launch({ headless: true, ...(exe ? { executablePath: exe } : {}) }), page = await browser.newPage({ viewport: { width: 1920, height: 900 } }), wrong = [];
page.on("pageerror", (e) => wrong.push(e.message));
await page.setContent("<body style='margin:6px;background:#1a1624;color:#fff;font:600 13px sans-serif'></body>");
await page.addScriptTag({ content: outputFiles[0].text });
wrong.push(...(await page.evaluate((names) => {
  const { metrobuste, ARKA, MB_HAT, gidilen, hizi } = window;
  const L = (i) => ({ skin: i % 4, hair: (i * 3) % 6, style: i % 6, top: (i * 5) % 12, bottom: i % 5, build: i % 3, extra: 0 }), bad = [], son = 2300;
  for (const ad of names.length ? names : Object.keys(ARKA)) {
    if (!MB_HAT.includes(ad)) { bad.push(`"${ad}" world/metrobus.ts içindeki listede yok`); continue; }
    if (!ARKA[ad]) bad.push(`"${ad}" için duraklar.ts içinde çizim yok; arkasında iş hanları görünür`);
    const satir = document.createElement("div");
    satir.innerHTML = `<div style="margin:8px 0 2px">${ad}</div>`;
    document.body.append(satir);
    for (const [W, H] of [[195, 422], [422, 195]]) for (const tod of [780, 1140, 1380]) {
      const cv = Object.assign(document.createElement("canvas"), { width: W, height: H }), t = 0.52;
      cv.style.cssText = `width:${W}px;margin-right:4px;image-rendering:pixelated;vertical-align:top`;
      satir.append(cv);
      const yol = son * gidilen(t);
      metrobuste(cv.getContext("2d"), { tur: "metrobus", t, s: 3, hiz: hizi(t), yol, son, W, H, tod, yagmur: false, bulut: false, kar: false, kis: false, il: "istanbul", tohum: 5, ben: L(2), halk: [1, 3, 4, 5, 6, 7].map(L), nereden: "Söğütlüçeşme", nereye: "Edirnekapı",
        hat: { ad: "METROBÜS", renk: "#c8232f", duraklar: ["", "", ad, "", ""] }, renk: "#c8232f", yon: "Beylikdüzü", dolu: 1, yer: "orta", soz: [] });
    }
  }
  return bad;
}, process.argv.slice(2))));
mkdirSync("/tmp/yol", { recursive: true });
await page.screenshot({ path: "/tmp/yol/metrobus.png", fullPage: true });
await browser.close();
console.log(wrong.length ? wrong.join("\n") : "tamam", "\n/tmp/yol/metrobus.png");
process.exitCode = wrong.length ? 1 : 0;
