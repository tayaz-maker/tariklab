/**
 * The plates of a binding: where the foil goes (white on black) and in which colour, for the front and the spine.
 *   node levha.mjs <slug,slug|all> <folder with the engravings> <folder for the plates>
 * An engraving is two pictures made by boya.py: <slug>.png (the lines) and <slug>-renk.png (their colours).
 */
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { placement } from "./yer.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const books = JSON.parse(readFileSync(join(here, "kitaplar.json"), "utf8"));
const [which = "all", engravings = join(here, "gravur"), out = join(here, "levha")] = process.argv.slice(2);
const typeface = (name) => `data:font/woff2;base64,${readFileSync(join(here, `../../public/brand/yazi/${name}.woff2`)).toString("base64")}`;
const latin = "U+0020-00FF,U+0131,U+2010-2022,U+2026", more = "U+0104-0130,U+0141-017C";
const css = ["Kapi:kapi", "Ysa:ysabeau"].flatMap((one) => {
  const [family, file] = one.split(":");
  return [["a", latin], ["b", more]].map(([part, range]) => `@font-face{font-family:${family};font-weight:1 1000;src:url(${typeface(`${file}-${part}`)});unicode-range:${range}}`);
}).join("");

const W = 152, H = 230, PX = 16, SPINE = 52; // millimetres; the spine's sheet is 52 mm of arc
const BANDS = [30, 62, 160, 192];

/** Every shape once in white, once in its own colour and a little fatter, so that the colour never runs out at an edge. */
function sheet(width, coloured, draw) {
  const ink = (colour) => (coloured ? `fill="${colour}" stroke="${colour}" stroke-width=".5" paint-order="stroke"` : 'fill="#fff"');
  const line = (colour, size) => `fill="none" stroke="${coloured ? colour : "#fff"}" stroke-width="${coloured ? size + 0.7 : size}"`;
  return `<style>*{margin:0}body{background:#000}svg{display:block}${css}</style><svg xmlns="http://www.w3.org/2000/svg" width="${width * PX}" height="${H * PX}" viewBox="0 0 ${width} ${H}">${draw(ink, line)}</svg>`;
}
const fade = (id, colours, box) =>
  `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" ${box}>${colours.map((c, i) => `<stop offset="${i / (colours.length - 1)}" stop-color="#${c}"/>`).join("")}</linearGradient>`;
const rhombs = (y, colours, ink) => {
  const n = 31, w = 116, x0 = W / 2 + 5.2 - w / 2, step = w / n;
  return Array.from({ length: n }, (_, i) => {
    const x = x0 + step * (i + 0.5), r = i % 2 ? 1.05 : 1.75;
    return `<path d="M${x - step * 0.46} ${y}L${x} ${y - r}L${x + step * 0.46} ${y}L${x} ${y + r}Z" ${ink(`#${colours[i % 2 ? 2 : (i / 2) % 2]}`)}/>`;
  }).join("");
};

const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const page = await browser.newPage({ viewport: { width: W * PX, height: H * PX } });
mkdirSync(out, { recursive: true });
for (const slug of which === "all" ? Object.keys(books) : which.split(",")) {
  const book = books[slug], lines = book.baslik, size = book.boy, middle = W / 2 + 5.2;
  const { first, last, under, top, wide, tall, ...place } = placement(book);
  const image = (coloured) => {
    const file = join(engravings, `${slug}${coloured ? "-renk" : ""}.png`);
    if (!existsSync(file)) return "";
    return `<image href="data:image/png;base64,${readFileSync(file).toString("base64")}" x="${middle - wide / 2}" y="${top}" width="${wide}" height="${tall}" preserveAspectRatio="xMidYMax meet"/>`;
  };
  const shots = [
    ["on", W, (coloured) => (ink, line) => {
      const frame = `#${book.cerceve}`, rect = (a, s, r = 0) => `<rect x="${a + 10.4}" y="${a}" width="${W - 2 * a - 10.4}" height="${H - 2 * a}" rx="${r}" ${line(frame, s)}/>`;
      return `<defs>${fade("t", book.yazi, `x1="0" x2="0" y1="${first - size * 0.72}" y2="${last + size * 0.06}"`)}</defs>${image(coloured)}${rect(7.6, 0.62)}${rect(9.5, 0.2)}
        ${lines.map((text, i) => `<text x="${middle}" y="${first + i * size * 0.98}" text-anchor="middle" font-family="Kapi" font-size="${size}" letter-spacing="${0.01 * size}" ${ink("url(#t)")}>${text}</text>`).join("")}
        <text x="${middle}" y="${under}" text-anchor="middle" font-family="Ysa" font-weight="560" font-size="8.2" letter-spacing=".12" ${ink(`#${book.altyazi}`)}>${book.alt}</text>
        ${book.kilim ? rhombs(under + 6.4, book.kilim, ink) : ""}`;
    }],
    ["sirt", SPINE, () => (ink, line) => {
      const frame = `#${book.cerceve}`, rule = (y, s = 0.42) => `<path d="M0 ${y}H${SPINE}" ${line(frame, s)}/>`;
      const name = lines.join(" "), text = book.sirtBoy ?? Math.min(15, 88 / (name.length * 0.62)), y = (BANDS[1] + BANDS[2]) / 2;
      return `<defs>${fade("t", book.yazi, `x1="0" x2="0" y1="${-text * 0.72}" y2="${text * 0.06}"`)}</defs>
        ${BANDS.map((b) => rule(b - 4.1) + rule(b - 3.1, 0.2) + rule(b + 4.1) + rule(b + 3.1, 0.2)).join("")}${rule(7.6, 0.62)}${rule(9.5, 0.2)}${rule(H - 7.6, 0.62)}${rule(H - 9.5, 0.2)}
        <text transform="translate(${SPINE / 2 + 3 + text * 0.34} ${y}) rotate(-90)" text-anchor="middle" font-family="Kapi" font-size="${text}" letter-spacing=".25" ${ink("url(#t)")}>${name}</text>
        <text x="${SPINE / 2 + 3.5}" y="48.2" text-anchor="middle" font-family="Ysa" font-weight="560" font-size="5.2" ${ink(`#${book.altyazi}`)}>${book.alt}</text>
        <text x="${SPINE / 2 + 3.5}" y="${H - 23.5}" text-anchor="middle" font-family="Kapi" font-size="5.4" ${ink(`#${book.yazi.at(-1)}`)}>TarikLab</text>`;
    }],
  ];
  for (const [part, width, draw] of shots) {
    await page.setViewportSize({ width: width * PX, height: H * PX });
    for (const coloured of [false, true]) {
      await page.setContent(sheet(width, coloured, draw(coloured)));
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(150);
      if (!coloured && part === "on") console.log(slug, "title", await page.evaluate(() => [...document.querySelectorAll("text")].map((t) => +t.getBBox().width.toFixed(1))), "mm; engraving at", place.x.toFixed(2), place.y.toFixed(2), "x", place.scale.toFixed(5));
      await page.screenshot({ path: join(out, `${slug}-${part}${coloured ? "-renk" : ""}.png`) });
    }
  }
}
await browser.close();
