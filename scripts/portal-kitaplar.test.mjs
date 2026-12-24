/** The home page: two shelves, ten books, and how one goes into them. */
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import test from "node:test";
import { BOOKS, BOOK_RATIO, bookFront, bookPhoto, gateOnFront, onFront } from "../src/components/portal/books.ts";
import { GAMES } from "../src/lib/games.ts";
import { COVER, ENGRAVING, placement } from "./kapak-studyo/yer.mjs";

const url = (path) => new URL(`../${path}`, import.meta.url);
const read = (path) => readFileSync(url(path), "utf8");
const portal = read("src/components/portal/portal-home.tsx");
const portalCss = read("src/components/portal/portal.css");
const life = read("src/components/portal/life.tsx");
const lifeCss = read("src/components/portal/life.css");
const opening = read("src/components/portal/opening.tsx");
const openingCss = read("src/components/portal/opening.css");
const credits = read("public/credits.html");
const i18n = read("src/lib/i18n.ts");
const bindings = JSON.parse(read("scripts/kapak-studyo/kitaplar.json"));
const live = GAMES.filter((game) => game.status === "live").map((game) => game.slug).sort();
const kb = (path) => statSync(url(path)).size / 1024;

test("the books are presentation only", () => {
  for (const [name, source] of [["opening", opening], ["books", read("src/components/portal/books.ts")], ["life", life]]) {
    assert.doesNotMatch(source, /Math\.random\(/, `${name}: the page's random stream stays untouched`);
    assert.doesNotMatch(source, /localStorage|sessionStorage|fetch\(|XMLHttpRequest|sendBeacon|AudioContext|new Audio/, name);
    assert.doesNotMatch(source, /\.innerHTML\s*\+?=|insertAdjacentHTML|dangerouslySetInnerHTML/, name);
  }
  // Whatever lies over a cover takes no press away from the link under it and is not read out.
  assert.match(life, /className="life-room" data-kind=\{book\.kind\} aria-hidden="true"/);
  assert.match(portalCss, /\.life-room \{[^}]*pointer-events: none/);
  assert.match(portalCss, /\.book-glint \{[^}]*pointer-events: none/);
});

test("every live game has a book of its own in three photographs, and no book stands without a game", () => {
  assert.deepEqual(Object.keys(BOOKS).sort(), live);
  assert.deepEqual(Object.keys(bindings).sort(), live, "the studio binds the same ten");
  for (const slug of live) for (const path of [bookPhoto(slug, 480), bookPhoto(slug, 960), bookFront(slug)]) assert.ok(kb(`public${path}`) > 12, path);
  assert.equal(readdirSync(url("public/brand/kitap/")).length, live.length * 3 + 2, "nothing left over");
  const shelf = live.reduce((sum, slug) => sum + kb(`public${bookPhoto(slug, 480)}`), 0);
  assert.ok(shelf < 700, `ten books on the shelf weigh ${Math.round(shelf)} KB`);
  for (const slug of live) {
    assert.ok(kb(`public${bookPhoto(slug, 960)}`) < 260, `${slug}: sharp on a phone and still light`);
    assert.ok(kb(`public${bookFront(slug)}`) < 330, `${slug}: the photograph from the front is there in time`);
  }
  assert.ok(kb("public/brand/kitap/raf.webp") < 330, "the cabinet");
  assert.ok(kb("public/brand/kitap/plaka.webp") < 60, "the brass plate");
});

test("the page knows where the studio put every engraving", () => {
  for (const [slug, book] of Object.entries(BOOKS)) {
    const { x, y, scale } = placement(bindings[slug]);
    assert.ok(Math.abs(book.engraving.x - x) < 0.02 && Math.abs(book.engraving.y - y) < 0.02 && Math.abs(book.engraving.scale - scale) < 0.0001, `${slug}: ${x} ${y} ${scale}`);
  }
});

test("a gate lies in the picture of its cover and is large enough to go through", () => {
  const [left, top] = onFront(0, 0), [right, bottom] = onFront(COVER.wide, COVER.tall);
  assert.ok(left > 0.05 && top > 0.04 && right < 0.95 && bottom < 0.96, "the whole cover is in the photograph");
  for (const [slug, book] of Object.entries(BOOKS)) {
    assert.match(book.light, /^#[0-9a-f]{6}$/);
    assert.ok(book.gate.length >= 4, slug);
    for (const [x, y] of book.gate) assert.ok(x >= 0 && y >= 0 && x <= ENGRAVING.wide && y <= ENGRAVING.tall, `${slug}: ${x} ${y}`);
    const points = gateOnFront(book);
    for (const [x, y] of points) assert.ok(x > left && x < right && y > top && y < bottom, slug);
    const size = (axis) => Math.max(...points.map((p) => p[axis])) - Math.min(...points.map((p) => p[axis]));
    assert.ok(size(0) > 0.04 && size(1) > 0.03, `${slug}: ${size(0).toFixed(3)} x ${size(1).toFixed(3)}`);
  }
});

test("the layer on a cover is turned by the same camera as the photograph", () => {
  const studio = read("scripts/kapak-studyo/kitap.py");
  const number = (pattern) => Number(pattern.exec(studio)[1]);
  const [W, H, T] = /^W, H, T = ([\d.]+), ([\d.]+), ([\d.]+)/m.exec(studio).slice(1).map(Number);
  const [turn, far] = /^TURN, FAR = ([\d.]+), ([\d.]+)/m.exec(studio).slice(1).map(Number);
  const field = number(/^FIELD = ([\d.]+)/m);
  assert.deepEqual([W, H, T, turn, far, field], [15.2, 23, 3.5, 26, 86, 26.4]);
  assert.equal(COVER.wide, W * 10);
  assert.equal(COVER.tall, H * 10);
  const a = (turn * Math.PI) / 180, near = far - 1.5, eye = H / 2 + 1.2;
  // the edge of the board and the middle the camera looks at (kitap.py: book)
  const x0 = (T / 2) * Math.sin(a), y0 = (-T / 2) * Math.cos(a);
  const middle = (W / 2) * Math.cos(a) + (T / 2) * Math.sin(a) - 0.75;
  const rule = (pattern) => Number(pattern.exec(portalCss)[1]);
  const close = (value, wanted, name) => assert.ok(Math.abs(value - wanted) < 0.001 * Math.max(1, Math.abs(wanted)), `${name}: ${value} ${wanted}`);
  close(rule(/--cm: calc\(var\(--book\) \* ([\d.]+)\)/), 1 / BOOK_RATIO / field, "a centimetre");
  close(rule(/perspective: calc\(var\(--cm\) \* ([\d.]+)\)/), near, "distance");
  close(rule(/perspective-origin: 50% ([\d.]+)%/), 50 - (1.2 / field) * 100, "height of the eye");
  close(rule(/\.life \{[^}]*left: calc\(50% - var\(--cm\) \* ([\d.]+)\)/), middle - x0, "left");
  close(rule(/\.life \{[^}]*top: calc\([\d.]+% - var\(--cm\) \* ([\d.]+)\)/), H - eye, "top");
  close(rule(/translateZ\(calc\(var\(--cm\) \* ([\d.]+)\)\)/), -(y0 + 1.5), "depth");
  close(rule(/rotateY\(([\d.]+)deg\)/), turn, "turn");
  assert.match(opening, new RegExp(`const TURN = ${turn};`));
});

test("the picture of every cover comes to life under a hand, and ADDICTED's pupil widens", () => {
  const scenes = life.slice(life.indexOf("const SCENES"));
  for (const slug of live) assert.match(scenes, new RegExp(`^  "?${slug}"?: \\(`, "m"), slug);
  const used = new Set([...life.matchAll(/className="(life-[a-z]+)"/g), ...life.matchAll(/name="([a-z]+)"/g)].map(([, name]) => (name.startsWith("life-") ? name : `life-${name}`)));
  used.delete("life-room");
  for (const name of used) assert.match(lifeCss, new RegExp(`\\.${name}\\b`), `${name} has a rule`);
  for (const [, name] of lifeCss.matchAll(/animation: (life-[a-z]+) /g)) assert.match(lifeCss, new RegExp(`@keyframes ${name} \\{`), name);
  const eyes = Object.entries(BOOKS).filter(([, book]) => book.kind === "eye");
  assert.deepEqual(eyes.map(([slug]) => slug), ["addicted"], "one eye");
  const [, x, y, r] = /className="life-pupil" cx=\{(\d+)\} cy=\{(\d+)\} r=\{(\d+)\}/.exec(life).map(Number);
  const gate = eyes[0][1].gate;
  const iris = (Math.max(...gate.map((p) => p[0])) - Math.min(...gate.map((p) => p[0]))) / 2;
  const centre = [0, 1].map((axis) => (Math.max(...gate.map((p) => p[axis])) + Math.min(...gate.map((p) => p[axis]))) / 2);
  assert.ok(Math.hypot(centre[0] - x, centre[1] - y) < 1, "the pupil stands in the middle of the iris");
  const wide = Number(/:is\(\.book-link:hover, \.book-link:focus-visible, \.book-photo\[data-near\]\) \.life-pupil \{\s*transform: scale\(([\d.]+)\)/.exec(lifeCss)[1]);
  assert.ok(wide > 1.4 && r * wide < iris, `it widens to ${Math.round(r * wide)} of ${Math.round(iris)} pixels`);
});

test("home and Sources share the cabinet, the letters and the unchanged mark", () => {
  for (const [name, source] of [["home", portalCss], ["sources", credits]]) assert.match(source, /url\("\/brand\/kitap\/raf\.webp"\)/, name);
  for (const [name, source] of [["home", portal], ["sources", credits]]) {
    assert.match(source, /\/brand\/app-mark\.svg/, name);
    assert.match(source, />\s*TARIKLAB\s*</, name);
  }
  for (const source of [portalCss, read("public/brand/yazi/yazi.css")]) for (const [, file] of source.matchAll(/url\("(\/brand\/yazi\/[^"]+)"\)/g)) assert.ok(kb(`public${file}`) < 40, file);
  assert.match(credits, /href="\/brand\/yazi\/yazi\.css"/);
  // The catalogue on Sources shows the same books, in every language.
  assert.match(credits, /"\/brand\/kitap\/" \+ \(BOOKS\[slug\] \|\| slug\) \+ "-480\.webp"/);
  assert.match(credits, /\{ "son-koy-manager": "son-kasaba" \}/);
});

test("a book on its way keeps nobody waiting", () => {
  assert.match(opening, /prefers-reduced-motion/);
  assert.match(opening, /saveData/);
  assert.match(opening, /event\.key === "Escape"/);
  assert.match(opening, /onPointerDown=\{hurry\}/);
  const patience = [...opening.matchAll(/gameStands\(opening\.href\), (\d+)/g)].map((m) => Number(m[1]));
  assert.equal(patience.length, 1);
  assert.ok(patience[0] <= 7000, "a game that never answers does not keep the book shut");
  assert.ok(Number(/LIGHTS_OUT = (\d+)/.exec(opening)[1]) <= 200, "the page changes at once");
  assert.match(openingCss, /\.stage \{\s*position: fixed;/, "it lies over the page and never moves it");
  assert.match(read("src/routes/__root.tsx"), /<OpeningStage \/>/);
});

test("the shelves stand at the top of the page: no question, no hall before them", () => {
  assert.doesNotMatch(portal + i18n, /Ne oynasam|What to play|W co zagrać/);
  assert.doesNotMatch(portal, /className="hall|RightNow|Math\.random/);
  assert.match(portal, /<h1 className="home-say">/, "a heading for search and for whoever listens to the page");
  for (const key of ["home.title", "home.count", "home.last", "portal.category.strategy", "portal.category.life"]) assert.equal(i18n.split(`"${key}":`).length - 1, 2, `${key}: EN and PL`);
});

test("on a phone the shelf is drawn past the lamp, and the page itself never moves sideways", () => {
  const narrow = portalCss.slice(portalCss.indexOf("@media (max-width: 1100px)"));
  assert.match(narrow, /\.shelf \{[^}]*overflow-x: auto;[^}]*scroll-snap-type: x mandatory;/);
  assert.match(narrow, /\.book \{\s*scroll-snap-align: center;/);
  assert.match(/\.home \{[^}]*\}/.exec(portalCss)[0], /overflow-x: clip;/);
  assert.match(portal, /toggleAttribute\("data-near", entry\.isIntersecting\)/, "without a mouse the book under the lamp comes to life");
});

test("whoever asked for less motion gets none", () => {
  const reduced = (css) => css.slice(css.indexOf("@media (prefers-reduced-motion: reduce)"));
  assert.match(reduced(portalCss), /\.book-photo \{\s*transition: none !important;\s*\}\s*\.book-link \.book-glint \{\s*display: none !important/);
  assert.match(reduced(lifeCss), /\.life-room \* \{\s*animation: none !important;\s*transition: none !important/);
  assert.match(credits, /@media \(prefers-reduced-motion: reduce\)/);
});

test("nothing lies over the games any more: no film grain, no dark edge", () => {
  assert.doesNotMatch(read("src/styles.css"), /body[^{,]*::(?:before|after)/);
  assert.match(read("src/routes/__root.tsx"), /<body>/);
  assert.doesNotMatch(read("src/components/game/cete.css"), /body::(?:before|after)/);
});
