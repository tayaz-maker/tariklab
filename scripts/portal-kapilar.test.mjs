import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import test from "node:test";
import { DOORS, LEAVES, doorPhoto } from "../src/components/portal/doors.ts";
import { HALL_DOORS } from "../src/components/portal/hall.ts";
import { GAMES } from "../src/lib/games.ts";

const url = (path) => new URL(`../${path}`, import.meta.url);
const read = (path) => readFileSync(url(path), "utf8");
const portal = read("src/components/portal/portal-home.tsx");
const portalCss = read("src/components/portal/portal.css");
const opening = read("src/components/portal/opening.tsx");
const openingCss = read("src/components/portal/opening.css");
const credits = read("public/credits.html");
const styles = read("src/styles.css");
const i18n = read("src/lib/i18n.ts");
const live = GAMES.filter((game) => game.status === "live").map((game) => game.slug).sort();
const kb = (path) => statSync(url(path)).size / 1024;

test("the doors are presentation only", () => {
  for (const [name, source] of [["opening", opening], ["doors", read("src/components/portal/doors.ts")], ["hall", read("src/components/portal/hall.ts")]]) {
    assert.doesNotMatch(source, /Math\.random\(/, `${name}: the page's random stream stays untouched`);
    assert.doesNotMatch(source, /localStorage|sessionStorage|fetch\(|XMLHttpRequest|sendBeacon|AudioContext|new Audio/, name);
    assert.doesNotMatch(source, /\.innerHTML\s*\+?=|insertAdjacentHTML|dangerouslySetInnerHTML/, name);
  }
  // The hall repeats the links of the shelf for the hand alone; for everyone else it is a picture.
  assert.match(portal, /className="hall-doors" aria-hidden="true"/);
  assert.match(portal, /className="hall-dust" aria-hidden="true"/);
  assert.match(portalCss, /\.hall-shade \{[^}]*pointer-events: none/);
  // Nothing that lies over the hall takes a press away from the doors, except what can be pressed itself.
  assert.match(portalCss, /\.hall-words \{[^}]*pointer-events: none/);
  assert.match(portalCss, /\.hall-dust i \{[^}]*pointer-events: none/);
  assert.match(portalCss, /\.hall-words :is\(a, button\) \{\s*pointer-events: auto/);
});

test("every live game has a door of its own, in two sizes, and no door stands without a game", () => {
  assert.deepEqual(Object.keys(DOORS).sort(), live);
  for (const size of [640, 1440]) for (const slug of live) assert.ok(kb(`public${doorPhoto(slug, size)}`) > 8, `${slug}-${size}`);
  assert.equal(readdirSync(url("public/brand/kapi/")).length, live.length * 2, "nothing left over");
  const shelf = live.reduce((sum, slug) => sum + kb(`public${doorPhoto(slug, 640)}`), 0);
  assert.ok(shelf < 520, `ten doors on the shelf weigh ${Math.round(shelf)} KB`);
  for (const slug of live) assert.ok(kb(`public${doorPhoto(slug, 1440)}`) < 330, `${slug}: the large photograph is there in time`);
  for (const hall of ["salon-genis", "salon-dik"]) assert.ok(kb(`public/brand/${hall}.webp`) < 330, hall);
});

test("a door opens where it stands in its photograph, and its leaves cover the whole opening", () => {
  for (const [slug, door] of Object.entries(DOORS)) {
    assert.ok(door.left > 0 && door.top > 0 && door.left + door.width < 1 && door.top + door.height < 1, slug);
    assert.ok(Math.abs(door.left + door.width / 2 - 0.5) < 1e-9, `${slug} stands in the middle`);
    assert.match(door.light, /^#[0-9a-f]{6}$/);
    let end = 0;
    for (const [x, width] of LEAVES[door.kind]) {
      assert.equal(x, end, `${slug}: no gap between the leaves`);
      end = x + width;
    }
    assert.equal(end, door.kind === "eye" ? 0 : 1, slug);
    assert.match(opening, new RegExp(`"${door.kind}"`), `${door.kind} has its own movement`);
  }
});

test("the hall holds the ten doors once each, inside its picture", () => {
  assert.deepEqual(HALL_DOORS.map(({ slug }) => slug).sort(), live);
  for (const { slug, box } of HALL_DOORS) {
    const [left, top, width, height] = [box.left, box.top, box.width, box.height].map(Number.parseFloat);
    assert.ok(width > 0.5 && height > 5, `${slug} can be hit`);
    assert.ok(left > -12 && left + width < 112 && top > -40 && top + height < 140, slug);
  }
});

test("on a phone the doors one can see from the middle of the hall open too", () => {
  const near = HALL_DOORS.filter(({ tall }) => tall).map(({ slug, tall }) => ({ slug, ...Object.fromEntries(Object.entries(tall).map(([side, value]) => [side, Number.parseFloat(value)])) }));
  assert.deepEqual(near.map(({ slug }) => slug), ["fetret", "cete-savaslari", "tc-sim", "racon", "apartman", "social-engine"]);
  // On the narrowest phone (320 px) the picture is at least 300 px wide: every reach stays wide enough for a finger's tip.
  for (const { slug, left, top, width, height } of near) assert.ok(left >= 0 && left + width <= 100.01 && width >= 8 && top > 30 && top + height < 70, slug);
  const strips = [...near].sort((a, b) => a.left - b.left);
  strips.slice(1).forEach((door, i) => assert.ok(door.left >= strips[i].left + strips[i].width - 0.02, `${door.slug} and ${strips[i].slug} do not lie over each other`));
  const upright = /@media \(max-aspect-ratio: 4\/5\) \{([\s\S]*?)\n\}/.exec(portalCss)[1];
  assert.match(upright, /\.hall-doors button \{[^}]*left: var\(--tall-left\)/);
  assert.match(upright, /\.hall-doors button\[data-far\] \{\s*display: none/);
  assert.match(portal, /data-far=\{tall \? undefined : ""\}/);
});

test("home and Sources share the hall, the letters and the unchanged mark", () => {
  for (const [name, source] of [["home", portal], ["sources", credits]]) {
    assert.match(source, /\/brand\/salon-genis\.webp/, name);
    assert.match(source, /\/brand\/salon-dik\.webp/, name);
    assert.match(source, /\/brand\/app-mark\.svg/, name);
    assert.match(source, />\s*TARIKLAB\s*</, name);
  }
  for (const source of [portalCss, read("public/brand/yazi/yazi.css")]) for (const [, file] of source.matchAll(/url\("(\/brand\/yazi\/[^"]+)"\)/g)) assert.ok(kb(`public${file}`) < 40, file);
  assert.match(credits, /href="\/brand\/yazi\/yazi\.css"/);
  // The catalogue on Sources shows the same doors, in every language.
  assert.match(credits, /"\/brand\/kapi\/" \+ \(DOORS\[slug\] \|\| slug\) \+ "-640\.webp"/);
  assert.match(credits, /\{ "son-koy-manager": "son-kasaba" \}/);
});

test("an opening door keeps nobody waiting", () => {
  assert.match(opening, /prefers-reduced-motion/);
  assert.match(opening, /saveData/);
  assert.match(opening, /event\.key === "Escape"/);
  assert.match(opening, /onPointerDown=\{hurry\}/);
  const patience = [...opening.matchAll(/gameStands\(opening\.href\), (\d+)/g)].map((m) => Number(m[1]));
  assert.equal(patience.length, 1);
  assert.ok(patience[0] <= 7000, "a game that never answers does not keep the door shut");
  assert.ok(Number(/LIGHTS_OUT = (\d+)/.exec(opening)[1]) <= 200, "the page changes at once");
  assert.match(openingCss, /\.stage \{\s*position: fixed;/, "it lies over the page and never moves it");
  assert.match(read("src/routes/__root.tsx"), /<OpeningStage \/>/);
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
  assert.match(/\.portal-now-text \{[^}]*\}/.exec(portalCss)[0], /white-space: nowrap;/, "the rotating line never wraps and moves the page");
  assert.match(portalCss, /@media \(max-width: 560px\) \{\s*\.portal-now-text \{[^}]*height: 2\.75rem;[^}]*white-space: normal;/, "on a phone it has two lines in a place of fixed height");
  const reduced = portalCss.slice(portalCss.indexOf("@media (prefers-reduced-motion: reduce)"));
  assert.match(reduced, /\.portal-now-dot,\s*\.hall-dust i \{\s*animation: none/);
  assert.match(reduced, /\.hall-plane,[\s\S]*\.door-leaf,[\s\S]*transition: none/);
  assert.match(credits, /@media \(prefers-reduced-motion: reduce\)/);
});

test("nothing lies over the games any more: no film grain, no dark edge", () => {
  assert.doesNotMatch(styles, /body[^{,]*::(?:before|after)/);
  assert.match(read("src/routes/__root.tsx"), /<body>/);
  assert.doesNotMatch(read("src/components/game/cete.css"), /body::(?:before|after)/);
});
