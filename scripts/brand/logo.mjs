// The mark of TarikLab: a T cut from gold. The owner's drawing of 24 December 2026, used as it is; do not redraw it.
// `node scripts/brand/logo.mjs` writes every file that carries it (needs Playwright + Chromium, CHROMIUM=path).
//
// Two cuts: the full one above 24 pixels, and a sturdier one for the telephone's menu and the browser's tab.
// Icons stand on black; on the pages and in shared pictures the T stands free.
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const line = (id, box, stops) =>
  `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" ${box}>${stops.map((colour, i) => `<stop${i ? ` offset="${i === stops.length - 1 ? 1 : ".5"}"` : ""} stop-color="${colour}"/>`).join("")}</linearGradient>`;
const across = (from, to) => `x1="${from}" y1="0" x2="${to}" y2="0"`;
const down = (from, to) => `x1="0" y1="${from}" x2="0" y2="${to}"`;

/** The gold. `id` keeps two drawings on one page apart. */
const gold = (id) =>
  line(`${id}1`, across(400, 1010), ["#f7d9a5", "#e1c08b", "#b69562"]) +
  line(`${id}2`, down(480, 1030), ["#e1c08b", "#b6915c", "#96703f"]) +
  line(`${id}3`, down(484, 999), ["#f0d29e", "#dab983", "#b8915a"]) +
  line(`${id}4`, down(484, 999), ["#e6c991", "#cba76d", "#9a743f"]) +
  line(`${id}5`, across(636, 772), ["#9a7541", "#c39c65"]);
const paths = (id, list) => list.map(([fill, d]) => `<path fill="url(#${id}${fill})" d="${d}"/>`).join("");
const FULL = [
  [5, "M636 960H772V1012L704 1081L636 1012Z"],
  [3, "M636 484L674 522V1000L636 963Z"],
  [4, "M772 484L734 522V1000L772 963Z"],
  [2, "M673 480H735V999L704 1030L673 999Z"],
  [1, "M380 347H1028L934 442H780L735 487H673L629 442H474Z"],
];
const SMALL = [
  [3, "M614 528L664 578V1041L614 991Z"],
  [4, "M794 528L744 578V1041L794 991Z"],
  [2, "M663 480H745V1040L704 1081L663 1040Z"],
  [1, "M380 347H1028L920 458H792L745 505H663L616 458H488Z"],
];
const svg = (box, inside) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}">${inside}</svg>`;
const T = "376 343 656 742", PLATE = "0 0 1408 1408";

/** The T alone. */
export const mark = (id = "t") => svg(T, `<defs>${gold(id)}</defs>${paths(id, FULL)}`);
export const smallMark = (id = "s") => svg(T, `<defs>${gold(id).replace(/<linearGradient id="\w5".*?<\/linearGradient>/, "")}</defs>${paths(id, SMALL)}`);
/** On black; `round` false where the system cuts the corners itself. */
const plate = (id, inside, round) =>
  svg(PLATE, `<defs>${gold(id)}<linearGradient id="${id}0" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#1a1b1b"/><stop offset="1" stop-color="#040404"/></linearGradient></defs><rect width="1408" height="1408"${round ? ' rx="225"' : ""} fill="url(#${id}0)"/>${inside}`);
export const appIcon = (round = true) => plate("a", paths("a", FULL), round);
export const tabIcon = () => plate("f", `<g transform="translate(704 704) scale(1.5) translate(-704 -714)">${paths("f", SMALL)}</g>`, true);

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { chromium } = await import("playwright");
  const at = (path) => new URL(`../../${path}`, import.meta.url);
  const text = { "public/brand/mark.svg": mark(), "public/brand/mark-small.svg": smallMark(), "public/brand/app-mark.svg": appIcon(), "public/favicon.svg": tabIcon(), "docs/brand/mark.svg": appIcon(), "docs/brand/maskable.svg": appIcon(false) };
  for (const [path, drawing] of Object.entries(text)) writeFileSync(at(path), drawing + "\n");

  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined, args: ["--no-sandbox"] });
  const tab = await browser.newPage();
  const png = async (drawing, size) => {
    await tab.setViewportSize({ width: size, height: size });
    await tab.setContent(`<style>*{margin:0}html{background:transparent}svg{display:block;width:${size}px;height:${size}px}</style>${drawing}`);
    return tab.screenshot({ omitBackground: true });
  };
  for (const [path, drawing, size] of [["public/brand/app-192.png", appIcon(), 192], ["public/brand/app-512.png", appIcon(), 512], ["public/brand/app-maskable-512.png", appIcon(false), 512], ["public/brand/apple-touch-icon.png", appIcon(false), 180]])
    writeFileSync(at(path), await png(drawing, size));

  // favicon.ico: a small directory in front of three PNG pictures
  const sizes = [16, 32, 48], pictures = [];
  for (const size of sizes) pictures.push(await png(tabIcon(), size));
  const head = Buffer.alloc(6 + 16 * sizes.length);
  head.writeUInt16LE(1, 2);
  head.writeUInt16LE(sizes.length, 4);
  let start = head.length;
  sizes.forEach((size, i) => {
    const o = 6 + 16 * i;
    head[o] = head[o + 1] = size;
    head.writeUInt16LE(1, o + 4);
    head.writeUInt16LE(32, o + 6);
    head.writeUInt32LE(pictures[i].length, o + 8);
    head.writeUInt32LE(start, o + 12);
    start += pictures[i].length;
  });
  writeFileSync(at("public/favicon.ico"), Buffer.concat([head, ...pictures]));
  await browser.close();
  for (const path of [...Object.keys(text), "public/brand/app-192.png", "public/brand/app-512.png", "public/brand/app-maskable-512.png", "public/brand/apple-touch-icon.png", "public/favicon.ico"]) console.log(path, readFileSync(at(path)).length);
}
