// Photographs the things of urunler.js: node scripts/tc-sim-resim/resim.mjs [name ...]
// Writes public/games/tc-sim/assets/urun/<name>.webp (320 x 240). Needs Playwright and Python with Pillow.
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { createStaticGameServer } from "../static-game-server.mjs";
const root = fileURLToPath(new URL("../../", import.meta.url)), out = join(root, "public/games/tc-sim/assets/urun"), tmp = mkdtempSync(join(tmpdir(), "tc-sim-resim-"));
mkdirSync(out, { recursive: true });
const server = createStaticGameServer(root); await new Promise((done) => server.listen(0, "127.0.0.1", done));
const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined, args: ["--no-sandbox", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const page = await browser.newPage({ viewport: { width: 500, height: 380 } });
page.on("pageerror", (error) => console.error(error.message));
await page.goto(`http://127.0.0.1:${server.address().port}/scripts/tc-sim-resim/index.html`);
await page.waitForFunction(() => window.hazir, null, { timeout: 60000 });
const only = process.argv.slice(2), names = (await page.evaluate(() => window.adlar)).filter((name) => !only.length || only.includes(name));
for (const name of names) writeFileSync(join(tmp, `${name}.png`), Buffer.from((await page.evaluate((n) => window.cek(n), name)).split(",")[1], "base64"));
await browser.close(); server.close();
execFileSync("python3", ["-c", `
import glob, os, sys
from PIL import Image
src, out = sys.argv[1:3]
for f in sorted(glob.glob(src + "/*.png")):
    Image.open(f).convert("RGB").resize((320, 240), Image.LANCZOS).save(os.path.join(out, os.path.basename(f)[:-4] + ".webp"), "WEBP", quality=80, method=6)
print(len(glob.glob(out + "/*.webp")), "pictures,", sum(os.path.getsize(f) for f in glob.glob(out + "/*.webp")) // 1024, "KB")
`, tmp, out], { stdio: "inherit" });
