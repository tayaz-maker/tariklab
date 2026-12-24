// Writes the pictures a shared link shows: the bookcase of the home page for the site itself, its own book for every game. The mark
// and wordmark are the site's, unchanged; cabinet and bindings come from scripts/kapak-studyo, the letters from public/brand/yazi.
// Run after a book was bound again, or a game got a new name or line:
// `node scripts/ip/render-original-art.mjs` (needs Playwright + Chromium).
import { chromium } from "playwright";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { GAME_CATEGORIES, GAMES } from "../../src/lib/games.ts";

const url = (path) => new URL(`../../public/${path}`, import.meta.url);
const data = (path, type) => `data:${type};base64,${readFileSync(url(path)).toString("base64")}`;
const live = GAMES.filter((entry) => entry.status === "live");
const mark = readFileSync(url("brand/app-mark.svg"), "utf8");
const letters = readFileSync(url("brand/yazi/yazi.css"), "utf8").replace(/url\("\/(brand\/yazi\/[^"]+)"\)/g, (_, path) => `url(${data(path, "font/woff2")})`);

const WIDTH = 1200;
const HEIGHT = 630;
const page = (style, body) => `<!doctype html><html lang="tr"><head><style>${letters}
  html, body { margin: 0; width: ${WIDTH}px; height: ${HEIGHT}px; overflow: hidden; background: #0b0705; color: #f6ecd2 }
  div { box-sizing: border-box } .photo, .shade { position: absolute; inset: 0 }
  .logo { display: flex; align-items: center; gap: .3em; font: 600 1em/1 Inter, "Helvetica Neue", "Liberation Sans", Arial, sans-serif; letter-spacing: -.025em; color: #f1e9da }
  .logo svg { width: 1.16em; height: 1.16em }
  p { margin: 0; font: 400 1em/1.24 "EB Garamond", serif; color: #efe5cf; text-wrap: balance }
  ${style}</style></head><body>${body}</body></html>`;
const logo = `<div class="logo">${mark}TARIKLAB</div>`;

/** One centimetre of the photographs in pixels; board and books meet as in src/components/portal/portal.css. */
const cabinet = (cm, top) => `
  .case { position: absolute; left: 0; right: 0; top: ${top}px; height: ${44.9 * cm}px; background: url(${data("brand/kitap/raf.webp", "image/webp")}) var(--lamp, 50%) 0 / ${39.1 * cm}px auto repeat-x }
  .case img { position: absolute; top: ${11.2 * cm}px; width: ${17.95 * cm}px; height: ${26.4 * cm}px }`;
const book = (slug, left) => `<img src="${data(`brand/kitap/${slug}-740.webp`, "image/webp")}" style="left: ${left}px">`;
const spine = (slug, left, cm) => `<img src="${data(`brand/kitap/${slug}-sirt.webp`, "image/webp")}" style="left: ${left - 0.1 * cm}px; width: ${4 * cm}px">`;

/** The two shelves with one book out on each; places as in portal.css. */
const OUT = ["fetret", "addicted"];
const site = () => {
  const cm = 16.4, books = [];
  GAME_CATEGORIES.map(({ slugs }) => slugs.filter((slug) => live.some((entry) => entry.slug === slug))).filter((slugs) => slugs.length).forEach((slugs, shelf) => {
    let left = WIDTH / 2 + (shelf - 0.5) * 34.2 * cm - (((slugs.length - 1) * 3.8 + 15.1) / 2) * cm;
    for (const slug of slugs) {
      const out = OUT.includes(slug);
      books.push(out ? book(slug, left - 1.43 * cm) : spine(slug, left, cm));
      left += (out ? 15.1 : 3.8) * cm;
    }
  });
  return page(`${cabinet(cm, 2)}
    .case { background-position-x: calc(50% + ${19.55 * cm}px) }
    .top { position: absolute; inset: 0 0 auto; height: 176px; background: linear-gradient(#0b0705 72%, rgba(11, 7, 5, 0)); display: flex; flex-direction: column; align-items: center; justify-content: center }
    .logo { font-size: 78px } p { margin-top: 8px; font-size: 30px }`,
    `<div class="case">${books.join("")}</div><div class="top">${logo}<p>On oyun, hepsi tarayıcıda.</p></div>`);
};

const game = ({ slug, title, subtitle }) => {
  const cm = 17.6, middle = 905;
  return page(`${cabinet(cm, -62)}
    .case { background-position-x: ${middle - 39.1 * cm / 2}px }
    .shade { background: linear-gradient(90deg, rgba(11, 7, 5, .97) 420px, rgba(11, 7, 5, .82) 560px, rgba(11, 7, 5, 0) 760px) }
    .words { position: absolute; inset: 0; width: 660px; padding: 56px 0 56px 64px; display: flex; flex-direction: column }
    .logo { font-size: 32px } h1 { width: 560px; margin: auto 0 22px; font: 400 76px/1.04 "Tlab Kapi", serif; text-wrap: balance } p { width: 520px; font-size: 34px; margin-bottom: auto }`,
    `<div class="case">${book(slug, middle - 17.95 * cm / 2)}</div><div class="shade"></div><div class="words">${logo}<h1>${title}</h1><p>${subtitle}</p></div>`);
};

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
