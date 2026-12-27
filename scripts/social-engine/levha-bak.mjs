// Can every street sign be read? Each one is looked at on the real page at noon, a few times, so that whoever walks by does not count; what is
// left covered is covered by a tree, a lamp or a stall for good, and has to move.
//   node --experimental-strip-types --no-warnings scripts/social-engine/levha-bak.mjs ulus,kecioren      (all places if left out)
// SE_ROOT is a build to look at (SE_OUT_DIR=/tmp/mk node scripts/social-engine/build.mjs).
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const game = resolve(import.meta.dirname, "../../src/games/social-engine"),
  { SEMTLER } = await import(pathToFileURL(`${game}/world/areas/index.ts`).href),
  { write, wordWidth } = await import(pathToFileURL(`${game}/render/font.ts`).href),
  { Pix } = await import(pathToFileURL(`${game}/render/pix.ts`).href),
  { chromium } = await import("playwright"),
  { serve } = await import("./serve.mjs"),
  { life } = await import("./road.mjs"),
  only = (process.argv[2] ?? "").split(",").filter(Boolean),
  // every single letter has to be there; a string of bulbs across it is no harm
  EN_AZ = 0.6;
/** The letters of a plate and the enamel round them, as the street draws them (render/yer.ts, levha). */
const harfler = ([up, down]) => {
  const w = Math.max(wordWidth(up), wordWidth(down)) + 8, g = new Pix(w + 2, 42), ink = [], zemin = [];
  write(g, 1 + Math.round((w - wordWidth(up)) / 2), 3, up, 0xffffff);
  write(g, 1 + Math.round((w - wordWidth(down)) / 2), 12, down, 0xffffff);
  for (let y = 3; y < 22; y++) for (let x = 3; x < w - 3; x++) (g.d[y * g.w + x] >= 0 ? ink : zemin).push([x, y]);
  // the letters one by one: a column without ink parts them
  const harf = [];
  for (const [y0, y1] of [[2, 12], [12, 22]]) {
    let l = null;
    for (let x = 1; x < w; x++) {
      const col = ink.filter(([a, b]) => a === x && b >= y0 && b < y1);
      if (col.length) (l ??= []).push(...col);
      else if (l) { harf.push(l); l = null; }
    }
    if (l) harf.push(l);
  }
  // (the tail of a Ş or a Ç hangs into the line below)
  return { w, zemin, harf: harf.filter((l) => l.length > 5) };
};
const server = await serve(),
  chrome = [process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH, chromium.executablePath(), "/usr/bin/google-chrome", "/usr/bin/chromium"].find((f) => f && existsSync(f)),
  browser = await chromium.launch({ executablePath: chrome }),
  ctx = await browser.newContext({ viewport: { width: 760, height: 520 } }),
  { page, se } = await life(ctx, `http://127.0.0.1:${server.address().port}/games/social-engine/index.html`, false);
await page.addStyleTag({ content: "#hud,#prompt,#soz,.soz-ler,#toast,#area,#way,#panel,#pall,#die,.scene,[class^=cl-]{visibility:hidden !important}" });
let bad = 0;
for (const s of SEMTLER.filter((q) => q.getir && (!only.length || only.includes(q.id)))) {
  const { semt } = await s.getir(), look = semt.plan.look, levhalar = look.decor.filter((d) => d.k === "levha");
  await se((k) => window.__se.git(k), s.id);
  await se(() => window.__se.season(5, 15));
  const satir = [];
  for (const d of levhalar) {
    const soz = look.levhalar[d.a ?? 0], h = harfler(soz);
    let en = 0;
    for (let i = 0; i < 4 && en < 0.98; i++) {
      await se(([x, y, i, ev]) => {
        const s = window.__se, w = s.world();
        s.skipTo(690 + i * 23);
        w.weather = { ...w.weather, kind: "clear" };
        // stand a little way off, so that one does not cover it oneself
        for (let r = 4; r < 9; r += 0.5) for (let a = 0; a < 6.28; a += 0.4) {
          const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
          if ((Math.abs(px - x) < 2.6 && py > y - 1) || ev.some(([x0, y0, x1, y1]) => px >= x0 && px < x1 && py >= y0 && py < y1) || !s.free(px, py)) continue;
          Object.assign(w.player, { x: px, y: py, hunger: 10, energy: 95, thirst: 0, held: null, sleepUntil: 0, seat: null });
          w.toast = null;
          return;
        }
      }, [d.x, d.y, i, semt.plan.buildings.map((b) => [b.x0, b.y0, b.x1, b.y1])]);
      await page.waitForTimeout(600);
      const at = await se(([x, y]) => { const s = window.__se, a = s.toScreen(x, y), b = s.toScreen(x + 5, y + 5); return { x: a.x ?? a[0], y: a.y ?? a[1], px: ((b.x ?? b[0]) - (a.x ?? a[0])) / 100 }; }, [d.x, d.y]),
        shot = (await page.screenshot()).toString("base64");
      en = Math.max(en, await page.evaluate(async ({ shot, at, h }) => {
        const im = new Image();
        im.src = `data:image/png;base64,${shot}`;
        await im.decode();
        const cv = document.createElement("canvas"), c = cv.getContext("2d");
        cv.width = im.width; cv.height = im.height;
        c.drawImage(im, 0, 0);
        const z = c.getImageData(0, 0, cv.width, cv.height), red = (x, y) => (x < 0 || y < 0 || x >= cv.width || y >= cv.height ? -1 : z.data[4 * (Math.floor(y) * cv.width + Math.floor(x))]);
        let best = 0;
        for (let oy = -6; oy <= 6; oy++) for (let ox = -5; ox <= 5; ox++) {
          const X = at.x + (ox - (h.w >> 1)) * at.px, Y = at.y + (oy - 40) * at.px, say = (l, ok) => l.filter(([x, y]) => ok(red(X + (x + 0.5) * at.px, Y + (y + 0.5) * at.px))).length / l.length;
          if (say(h.harf[0].concat(...h.harf.slice(1)), (r) => r > 140) > 0.4) best = Math.max(best, Math.min(say(h.zemin, (r) => r >= 0 && r < 110) / 1.2, ...h.harf.map((l) => say(l, (r) => r > 140))));
        }
        return best;
      }, { shot, at, h }));
    }
    if (en < EN_AZ) satir.push(`   - "${soz.join(" ")}" (${d.x},${d.y}): en kötü harfin yüzde ${Math.round(en * 100)}'i görünüyor`);
  }
  bad += satir.length;
  console.log(`${s.id}: ${levhalar.length} levha, ${satir.length ? `${satir.length} tanesi örtülü\n${satir.join("\n")}` : "hepsi okunuyor"}`);
}
await browser.close();
server.close();
process.exit(bad ? 1 : 0);
