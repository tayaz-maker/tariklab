// Writes the pictures a link to the site shows when it is shared: the hall of the home page, the unchanged mark and
// wordmark over it. Everything in them is TarikLab's own (scripts/kapak-studyo) or an OFL typeface from
// public/brand/yazi. Run after the hall was photographed again: `node scripts/ip/render-original-art.mjs`
// (needs Playwright + Chromium).
import { chromium } from "playwright";
import { readFileSync, writeFileSync } from "node:fs";

const file = (path) => readFileSync(new URL(`../../public/${path}`, import.meta.url));
const data = (path, type) => `data:${type};base64,${file(path).toString("base64")}`;
const mark = file("brand/app-mark.svg").toString("utf8");
const face = (name, path) => `@font-face{font-family:"${name}";src:url(${data(`brand/yazi/${path}.woff2`, "font/woff2")})}`;

const page = ({ w, h, at, scale, body }) => `<!doctype html><html><head><style>
  ${face("Okuma", "garamond-a")}
  html, body { margin: 0; width: ${w}px; height: ${h}px; overflow: hidden; background: #080706; color: #f4ecd6 }
  .hall { position: absolute; inset: 0; background: url(${data("brand/salon-genis.webp", "image/webp")}) ${at} / ${scale} no-repeat }
  .shade { position: absolute; inset: 0; background: radial-gradient(70% 62% at 50% 56%, rgba(8, 7, 6, .74), rgba(8, 7, 6, .16) 70%, rgba(8, 7, 6, .5)) }
  .words { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center }
  .logo { display: flex; align-items: center; gap: .3em; font: 600 96px/1 Inter, "Helvetica Neue", "Liberation Sans", Arial, sans-serif; letter-spacing: -.025em; color: #f1e9da }
  .logo svg { width: 1.16em; height: 1.16em }
  p { margin: .5em 0 0; font: 400 40px/1.2 Okuma, Georgia, serif; color: #efe5cf; text-shadow: 0 2px 18px #000 }
</style></head><body><div class="hall"></div><div class="shade"></div>${body}</body></html>`;

const words = (size, line) =>
  `<div class="words"><div class="logo" style="font-size:${size}px">${mark}TARIKLAB</div>${line ? `<p>${line}</p>` : ""}</div>`;

const jobs = [
  { out: "public/og.jpg", w: 1200, h: 630, at: "50% 30%", scale: "cover", body: words(104, "On oyun, hepsi tarayıcıda.") },
  { out: "public/x-banner.jpg", w: 1200, h: 264, at: "50% 30%", scale: "cover", body: words(84) },
];

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined, args: ["--no-sandbox"] });
for (const job of jobs) {
  const p = await browser.newPage({ viewport: { width: job.w, height: job.h } });
  await p.setContent(page(job));
  await p.evaluate(() => document.fonts.ready);
  writeFileSync(new URL(`../../${job.out}`, import.meta.url), await p.screenshot({ type: "jpeg", quality: 86 }));
  console.log(job.out, `${job.w}x${job.h}`);
  await p.close();
}
await browser.close();
