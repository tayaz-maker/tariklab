// Writes the pictures a shared link shows: the hall for the site itself, its own door for every game. The mark and
// wordmark are the site's, unchanged; the photographs come from scripts/kapak-studyo, the letters from public/brand/yazi.
// Run after a door or the hall was photographed again, or a game got a new name or line:
// `node scripts/ip/render-original-art.mjs` (needs Playwright + Chromium).
import { chromium } from "playwright";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { GAMES } from "../../src/lib/games.ts";

const url = (path) => new URL(`../../public/${path}`, import.meta.url);
const data = (path, type) => `data:${type};base64,${readFileSync(url(path)).toString("base64")}`;
const mark = readFileSync(url("brand/app-mark.svg"), "utf8");
const letters = readFileSync(url("brand/yazi/yazi.css"), "utf8").replace(/url\("\/(brand\/yazi\/[^"]+)"\)/g, (_, path) => `url(${data(path, "font/woff2")})`);

const WIDTH = 1200;
const HEIGHT = 630;
const page = (style, body) => `<!doctype html><html lang="tr"><head><style>${letters}
  html, body { margin: 0; width: ${WIDTH}px; height: ${HEIGHT}px; overflow: hidden; background: #080706; color: #f4ecd6 }
  div { box-sizing: border-box } .photo, .shade { position: absolute; inset: 0 }
  .logo { display: flex; align-items: center; gap: .3em; font: 600 1em/1 Inter, "Helvetica Neue", "Liberation Sans", Arial, sans-serif; letter-spacing: -.025em; color: #f1e9da }
  .logo svg { width: 1.16em; height: 1.16em }
  p { margin: 0; font: 400 1em/1.24 "EB Garamond", serif; color: #efe5cf; text-wrap: balance }
  ${style}</style></head><body>${body}</body></html>`;
const logo = `<div class="logo">${mark}TARIKLAB</div>`;

const site = () => page(`
  .photo { background: url(${data("brand/salon-genis.webp", "image/webp")}) 50% 30% / cover }
  .shade { background: radial-gradient(70% 62% at 50% 56%, rgba(8, 7, 6, .74), rgba(8, 7, 6, .16) 70%, rgba(8, 7, 6, .5)) }
  .words { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center }
  .logo { font-size: 104px } p { margin-top: 20px; font-size: 40px; text-shadow: 0 2px 18px #000 }`,
  `<div class="photo"></div><div class="shade"></div><div class="words">${logo}<p>On oyun, hepsi tarayıcıda.</p></div>`);

const game = ({ slug, title, subtitle }) => page(`
  .photo { left: 486px; right: auto; top: -78px; width: 726px; height: 726px; background: url(${data(`brand/kapi/${slug}-1440.webp`, "image/webp")}) 0 0 / 100% 100% }
  .shade { background: linear-gradient(90deg, #080706 480px, rgba(8, 7, 6, .8) 560px, rgba(8, 7, 6, 0) 720px) }
  .words { position: absolute; inset: 0; width: 624px; padding: 56px 0 56px 64px; display: flex; flex-direction: column }
  .logo { font-size: 32px } h1 { width: 500px; margin: auto 0 22px; font: 400 76px/1.04 "Tlab Kapi", serif; text-wrap: balance } p { width: 470px; font-size: 34px; margin-bottom: auto }`,
  `<div class="photo"></div><div class="shade"></div><div class="words">${logo}<h1>${title}</h1><p>${subtitle}</p></div>`);

const live = GAMES.filter((entry) => entry.status === "live");
mkdirSync(url("brand/paylas/"), { recursive: true });
const jobs = [["og.jpg", site()], ...live.map((entry) => [`brand/paylas/${entry.slug}.jpg`, game(entry)])];

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined, args: ["--no-sandbox"] });
const tab = await browser.newPage({ viewport: { width: WIDTH, height: HEIGHT } });
for (const [out, html] of jobs) {
  await tab.setContent(html);
  await tab.evaluate(() => document.fonts.ready);
  const spill = await tab.evaluate(() => [...document.querySelectorAll("h1, p")].filter((e) => e.scrollWidth > e.clientWidth + 1 || e.getBoundingClientRect().bottom > innerHeight - 30).map((e) => e.textContent));
  if (spill.length) throw new Error(`${out}: ${spill.join(" / ")} does not fit`);
  const picture = await tab.screenshot({ type: "jpeg", quality: 86 });
  writeFileSync(url(out), picture);
  console.log(out, `${Math.round(picture.length / 1024)} KB`);
}
await browser.close();
