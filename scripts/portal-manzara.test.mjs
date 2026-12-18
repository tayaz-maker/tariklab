import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const manzara = read("public/brand/manzara.js");
const portal = read("src/components/portal/portal-home.tsx");
const credits = read("public/credits.html");
const styles = read("src/styles.css");
const i18n = read("src/lib/i18n.ts");

test("living landscape is presentation only", () => {
  assert.doesNotMatch(
    manzara,
    /Math\.random\(/,
    "own random stream; the page's Math.random stays untouched",
  );
  assert.doesNotMatch(
    manzara,
    /localStorage|sessionStorage|fetch\(|XMLHttpRequest|sendBeacon|AudioContext|new Audio/,
  );
  assert.doesNotMatch(manzara, /\.innerHTML\s*\+?=|insertAdjacentHTML|textContent\s*=(?!\s*CSS;)/);
  assert.match(manzara, /setAttribute\("aria-hidden", "true"\)/);
  assert.match(manzara, /pointer-events:none/);
  assert.match(manzara, /prefers-reduced-motion/);
  assert.match(manzara, /saveData/);
  assert.match(manzara, /visibilitychange/);
  assert.match(manzara, /\.menu-land/, "the React home reuses its own cover");
});

test("home and Sources both load the living landscape", () => {
  assert.match(portal, /\/brand\/manzara\.js/);
  assert.match(portal, /TarikManzara\?\.unmount\(\)/, "leaving the home page removes the layer");
  assert.match(portal, /className="menu-land"/, "the still cover stays underneath");
  assert.match(credits, /<script src="\/brand\/manzara\.js" data-auto="1" defer><\/script>/);
});

test("the right-now line has every game in TR, EN and PL", () => {
  const slugs = [...portal.matchAll(/^\s+"?([a-z-]+)"?: "[^"]+",$/gm)].map((m) => m[1]);
  const lines = slugs.filter((slug) => !["strategy", "life", "dossier", "tabletop"].includes(slug));
  assert.equal(lines.length, 9);
  for (const slug of lines) {
    assert.equal(i18n.split(`"portal.now.${slug}":`).length - 1, 2, `${slug}: EN and PL`);
  }
  assert.equal(i18n.split('"portal.now":').length - 1, 2);
  assert.match(portal, /Şu an/);
});

test("portal motion keeps the layout and respects reduced motion", () => {
  assert.match(styles, /white-space: nowrap;/, "the rotating line never wraps and moves the page");
  const reduced = styles.slice(styles.indexOf(".portal-now-text.is-out"));
  assert.match(reduced, /@media \(prefers-reduced-motion: reduce\)/);
  assert.match(reduced, /\.portal-card,[\s\S]*animation: none/);
  assert.match(credits, /@media \(prefers-reduced-motion: reduce\)/);
});
