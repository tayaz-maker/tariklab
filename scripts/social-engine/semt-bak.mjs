// One command for whoever writes a place: is it whole, is it in the format, and what does it look like. Nothing outside /tmp is written.
//   node --experimental-strip-types --no-warnings scripts/social-engine/semt-bak.mjs cankaya [out=/tmp/semt/cankaya] [--yalniz-denetim] [--resim=8-odalar,9-mekanlar]
// It says what is missing (tests/semt-kurallari.ts), which files were touched that are not the place's own and what breaks when it is lived in
// (tests/semtler.test.ts), and leaves these pictures: the landmarks by
// day and by night, the place in the morning, in the evening, at night and in the snow, on a telephone, on the map, and every room from inside.
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, rmSync } from "node:fs";
import { relative, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const root = resolve(import.meta.dirname, "../.."),
  game = `${root}/src/games/social-engine`,
  [id, given] = process.argv.slice(2).filter((a) => !a.startsWith("--")),
  only = process.argv.includes("--yalniz-denetim"),
  // --resim=2-sabah,8-odalar: only these sheets, for a second look at one thing
  sec = process.argv.find((a) => a.startsWith("--resim="))?.slice(8).split(",");
const { dosyaOf, semtHatalari } = await import(pathToFileURL(`${game}/tests/semt-kurallari.ts`).href),
  { SEMTLER, kayitOf } = await import(pathToFileURL(`${game}/world/areas/index.ts`).href),
  file = id && dosyaOf(id);
if (!file) {
  console.error(`Kullanım: … semt-bak.mjs <kimlik>. Listede olanlar: ${SEMTLER.filter((s) => s.getir).map((s) => s.id).join(", ")}`);
  process.exit(1);
}
const kayit = kayitOf(id),
  { semt } = await kayit.getir();
let bad = 0;

// ---- 1. whole? ----
const wrong = semtHatalari(id, kayit.ilce, semt, file);
bad += wrong.length;
console.log(wrong.length ? `1. DENETİM: ${wrong.length} eksik\n${wrong.map((t) => `   - ${t}`).join("\n")}` : `1. DENETİM: tamam (${semt.plan.buildings.length} bina, ${semt.kisiler.length} komşu, ${(semt.isler ?? []).length} iş, ${(semt.hikayeler ?? []).length} hikâye)`);

// ---- 2. nothing but its own files? ----
const git = (...a) => execFileSync("git", a, { cwd: root, encoding: "utf8" }).split("\n").filter(Boolean);
let since = "HEAD";
try {
  // a package that was begun on another branch than main says which: SE_TABAN=origin/<branch>
  since = git("merge-base", "HEAD", process.env.SE_TABAN || "origin/main")[0];
} catch {
  console.log("   (origin/main bulunamadı; son kayıttan bu yana bakılıyor)");
}
const own = relative(root, resolve(file, "..")).replaceAll("\\", "/"),
  list = "src/games/social-engine/world/areas/index.ts",
  touched = [...new Set([...git("diff", "--name-only", since), ...git("ls-files", "--others", "--exclude-standard")])].filter((f) => f !== "node_modules"),
  // several new places may be written in one go: a folder that main does not have yet is somebody's own as well
  fresh = (f) => f.startsWith("src/games/social-engine/world/areas/") && !git("ls-tree", "--name-only", since, `${f.slice(0, f.lastIndexOf("/"))}/`).length,
  alien = touched.filter((f) => !f.startsWith(`${own}/`) && !fresh(f) && f !== list && !/world\/areas\/[a-z]+\/evler\.yapilar\.ts$|render\/doku\.ts$/.test(f) && !f.startsWith("public/games/social-engine/")),
  lost = git("diff", "--unified=0", since, "--", list).filter((l) => /^-(?!--)/.test(l));
if (alien.length || lost.length) {
  bad++;
  console.log(`2. BİÇİM: kendi dosyaların dışına çıkılmış\n${[...alien.slice(0, 12).map((f) => `   - ${f}`), ...(alien.length > 12 ? [`   - … ve ${alien.length - 12} dosya daha`] : []), ...lost.map((l) => `   - listeden satır silinmiş: ${l.slice(1).trim()}`)].join("\n")}\n   (Bir semt yazan yalnız ${own}/ içindekileri ve listedeki kendi satırını değiştirir. Eksik olan altyapıysa PR'a yaz.)`);
} else console.log("2. BİÇİM: yalnız kendi dosyaların");
if (wrong.some((t) => t.startsWith("hata:"))) process.exit(1);

// ---- 3. lived in for two days ----
const lived = spawnSync(process.execPath, ["--test", "--experimental-strip-types", "--no-warnings", `${game}/tests/semtler.test.ts`], { cwd: root, env: { ...process.env, SE_YER: id }, encoding: "utf8" });
if (lived.status) {
  bad++;
  console.log(`3. HAYAT: işler, hikâyeler ya da sohbet takılıyor\n${lived.stdout.split("\n").filter((l) => /not ok|error:|^\s+[+-] /.test(l)).slice(0, 24).join("\n")}`);
} else console.log("3. HAYAT: tamam (işlerin anları, hikâyelerin bütün yolları, iki gün sohbet, her tezgâh)");
if (only) process.exit(bad ? 1 : 0);

// ---- 4. what it looks like ----
const out = resolve(given ?? `/tmp/semt/${id}`),
  site = `/tmp/semt/.site-${process.pid}`;
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
const built = spawnSync(process.execPath, [`${root}/scripts/social-engine/build.mjs`], { cwd: root, env: { ...process.env, SE_OUT_DIR: site }, encoding: "utf8" });
if (built.status) {
  console.log(`4. DERLEME olmadı:\n${built.stderr.slice(0, 2000)}`);
  process.exit(1);
}
process.env.SE_ROOT = site;
const { chromium } = await import("playwright"),
  { serve } = await import("./serve.mjs"),
  { life } = await import("./road.mjs"),
  { resim } = await import(pathToFileURL(`${game}/render/resim.ts`).href);
const server = await serve(),
  chrome = [process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH, chromium.executablePath(), "/usr/bin/google-chrome", "/usr/bin/chromium"].find((f) => f && existsSync(f)),
  browser = await chromium.launch({ executablePath: chrome }),
  base = `http://127.0.0.1:${server.address().port}/games/social-engine/index.html`;
/** Several pictures on one sheet, each with a word under it. */
async function sheet(name, pics, cols, width) {
  const page = await browser.newPage({ viewport: { width: cols * (width + 8) + 8, height: 400 } });
  await page.setContent(`<body style="margin:8px;background:#1a1624;color:#fff;font:600 13px sans-serif;display:flex;flex-wrap:wrap;gap:8px;align-items:flex-end">${pics.map(([t, src]) => `<figure style="margin:0;width:${width}px"><img src="data:image/png;base64,${src}" style="width:${width}px;display:block;image-rendering:pixelated"><figcaption style="padding:4px 0">${t}</figcaption></figure>`).join("")}`);
  await page.waitForTimeout(150);
  await page.screenshot({ path: `${out}/${name}.png`, fullPage: true });
  await page.close();
}
// the landmarks, three times as large, by day and lit
if (!sec || sec.some((k) => "1-yapilar".includes(k))) {
  const page = await browser.newPage(),
    pics = [];
  for (const [k, q] of Object.entries(semt.plan.look.resimler ?? {})) {
    const t = resim(q);
    for (const [how, g] of [["", t.g], [" · gece", t.lit]]) if (g) {
      const src = await page.evaluate(({ w, h, d }) => {
        const cv = document.createElement("canvas"), c = cv.getContext("2d");
        cv.width = 280;
        cv.height = 200;
        c.fillStyle = "#5a78aa";
        c.fillRect(0, 0, 280, 200);
        const x0 = Math.floor((280 - w) / 2), y0 = 200 - h;
        d.forEach((v, i) => {
          if (v < 0) return;
          c.fillStyle = `#${v.toString(16).padStart(6, "0")}`;
          c.fillRect(x0 + (i % w), y0 + Math.floor(i / w), 1, 1);
        });
        return cv.toDataURL("image/png").split(",")[1];
      }, { w: g.w, h: g.h, d: [...g.d] });
      pics.push([`${k}${how}`, src]);
    }
  }
  await page.close();
  await sheet("1-yapilar", pics, 4, 420);
}
// where to look: before every landmark, at every way in, and in the middle of every named stretch
const q = semt.plan,
  want = [...q.buildings.filter((b) => q.look.houses[b.id]?.anit).map((b) => [b.name, (b.x0 + b.x1) / 2, b.y1 + 2]), ...q.look.decor.filter((d) => (q.look.resimler?.[d.k]?.w ?? 0) >= 90).map((d) => [d.k, d.x + q.look.resimler[d.k].w / 40, Math.min(25.5, d.y - 1)]), ...semt.kapilar.map((k) => [k.ad, k.x, k.y]), ...q.names.slice(0, -1).map(([x0, y0, x1, y1, t]) => [t, (x0 + x1) / 2, (y0 + y1) / 2])],
  spots = [];
for (const [t, x, y] of want) if (spots.length < 12 && !spots.some(([, a, b]) => Math.hypot(a - x, b - y) < 8)) spots.push([t, Math.max(3, Math.min(117, x)), y]);
// and inside every room with a door, by its opening hours
const rooms = q.buildings.filter((b) => b.venue && b.door).map((b) => [b.name, b.door.in[0] + 0.5, b.door.in[1] + 0.2]);
const HIDE = "#hud,#prompt,#soz,.soz-ler,#toast,#area,#way,#panel,#pall,#die,.scene,[class^=cl-]{visibility:hidden !important}";
async function walk(name, viewport, all, clean, phone, where = spots) {
  const times = all.filter(([t]) => !sec || sec.some((k) => t.includes(k)));
  if (!times.length) return;
  const ctx = await browser.newContext({ viewport, ...(phone ? { deviceScaleFactor: 2, hasTouch: true, isMobile: true } : {}) }),
    { page, errs, se } = await life(ctx, base, phone);
  await se((k) => window.__se.git(k), id);
  if (clean) await page.addStyleTag({ content: HIDE });
  for (const [sheetName, tod, mo] of times) {
    await se(() => { const p = window.__se.world().player; Object.assign(p, { hunger: 10, energy: 95, thirst: 0, held: null, sleepUntil: 0, money: 900 }); });
    await se((t) => window.__se.skipTo(t), tod);
    await se((m) => window.__se.season(m, 15), mo);
    const pics = [];
    for (const [t, x, y] of phone ? where.slice(0, 8) : where) {
      await se(([x, y]) => {
        const s = window.__se, w = s.world();
        for (let r = 0; r < 8; r += 0.5) for (let a = 0; a < 6.28; a += 0.4) {
          const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
          if (!s.free(px, py)) continue;
          Object.assign(w.player, { x: px, y: py, hunger: 10, energy: 95, thirst: 0, held: null, sleepUntil: 0, seat: null });
          w.toast = null;
          return;
        }
      }, [x, y]);
      await page.waitForTimeout(650);
      pics.push([t, (await page.screenshot()).toString("base64")]);
    }
    await sheet(sheetName, pics, phone ? 4 : 3, phone ? 390 : 760);
  }
  if (phone) {
    await page.keyboard.press("Escape");
    await se(() => window.__se.open("map"));
    await page.waitForTimeout(500);
    await page.screenshot({ path: `${out}/7-harita-telefon.png` });
  }
  if (errs.length) {
    bad++;
    console.log(`   ${name}: sayfa hata verdi: ${errs.slice(0, 3).join(" | ")}`);
  }
  await ctx.close();
}
await walk("masaüstü", { width: 1140, height: 640 }, [["2-sabah", 600, 5], ["3-aksam", 1130, 9], ["4-gece", 1300, 9], ["5-kar", 640, 1]], true, false);
await walk("telefon", { width: 390, height: 700 }, [["6-telefon", 1080, 5]], false, true);
await walk("odalar", { width: 1140, height: 640 }, [["8-odalar", 780, 5]], true, false, rooms);
const doors = (semt.mekanlar ?? []).map((m) => [`${m.ad} · ${m.tur}`, m.x, m.y]);
if (doors.length) await walk("mekânlar", { width: 1140, height: 640 }, [["9-mekanlar", 1290, 9]], true, false, doors);
await browser.close();
server.close();
rmSync(site, { recursive: true, force: true });
console.log(`4. RESİMLER: ${out}
   Hepsine bak: yapılar tanınıyor mu, sokakta boş ya da bozuk yer var mı, tabelalar okunuyor mu, gece ışığı doğru mu, telefonda ne görünüyor?`);
process.exit(bad ? 1 : 0);
