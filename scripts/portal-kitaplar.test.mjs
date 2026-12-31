/** The home page: a bookcase with thirteen books, how one takes them out and how one goes into them. */
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import test from "node:test";
import { BOOKS, BOOK_RATIO, bookFront, bookPhoto, bookSpine, gateOnFront, onFront } from "../src/components/portal/books.ts";
import { GAME_CATEGORIES, GAMES } from "../src/lib/games.ts";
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

test("every live game has a book of its own in all its photographs, and no book stands without a game", () => {
  assert.deepEqual(Object.keys(BOOKS).sort(), live);
  assert.deepEqual(Object.keys(bindings).sort(), live, "the studio binds the same thirteen");
  for (const slug of live) for (const path of [bookPhoto(slug, 480), bookPhoto(slug, 740), bookSpine(slug), bookFront(slug)]) assert.ok(kb(`public${path}`) > 12, path);
  assert.equal(readdirSync(url("public/brand/kitap/")).length, live.length * 4 + 4, "nothing left over");
  const weigh = (photo) => live.reduce((sum, slug) => sum + kb(`public${photo(slug)}`), 0);
  // 50 KB for a spine and 79 for a cover, however many books there are
  assert.ok(weigh(bookSpine) < live.length * 50, `the spines weigh ${Math.round(weigh(bookSpine))} KB`);
  assert.ok(weigh((slug) => bookPhoto(slug, 480)) < live.length * 79, "the covers at once");
  for (const slug of live) {
    assert.ok(kb(`public${bookPhoto(slug, 740)}`) < 230, `${slug}: sharp on a phone and still light`);
    assert.ok(kb(`public${bookFront(slug)}`) < 330, `${slug}: the photograph from the front is there in time`);
  }
  assert.ok(kb("public/brand/kitap/raf.webp") < 330, "the cabinet");
  for (const part of ["plaka", "tac", "cekmece"]) assert.ok(kb(`public/brand/kitap/${part}.webp`) < 60, part);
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
  close(rule(/--book: calc\(var\(--cm\) \* ([\d.]+)\)/), field * BOOK_RATIO, "the picture of a cover");
  close(rule(/perspective: calc\(var\(--cm\) \* ([\d.]+)\)/), near, "distance");
  close(rule(/perspective-origin: 50% ([\d.]+)%/), 50 - (1.2 / field) * 100, "height of the eye");
  close(rule(/\.life \{[^}]*left: calc\(50% - var\(--cm\) \* ([\d.]+)\)/), middle - x0, "left");
  close(rule(/\.life \{[^}]*top: calc\([\d.]+% - var\(--cm\) \* ([\d.]+)\)/), H - eye, "top");
  close(rule(/translateZ\(calc\(var\(--cm\) \* ([\d.]+)\)\)/), -(y0 + 1.5), "depth");
  close(rule(/\.life \{[^}]*rotateY\(([\d.]+)deg\)/), turn, "turn");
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
  const wide = Number(/:is\(\.book\[data-open\] \.book-link:is\(:hover, :focus-visible\), \.book-photo\[data-near\]\) \.life-pupil \{\s*transform: scale\(([\d.]+)\)/.exec(lifeCss)[1]);
  assert.ok(wide > 1.4 && r * wide < iris, `it widens to ${Math.round(r * wide)} of ${Math.round(iris)} pixels`);
});

test("home and Sources share the cabinet, the letters and the golden T", () => {
  for (const [name, source] of [["home", portalCss], ["sources", credits]]) assert.match(source, /url\("\/brand\/kitap\/raf\.webp"\)/, name);
  for (const [name, source] of [["home", portal], ["sources", credits]]) {
    // the T alone: the full cut on a desk, the sturdier one on a phone, and a name for whoever does not see it
    assert.match(source, /<a class(?:Name)?="(?:home-)?logo" href="\/" aria-label="TarikLab">\s*<picture>\s*<source media="\(max-width: 560px\)" src[sS]et="\/brand\/mark-small\.svg" \/>\s*<img src="\/brand\/mark\.svg" alt=""/, name);
    assert.doesNotMatch(source, /app-mark|>\s*TARIKLAB\s*</, `${name}: neither the old box nor the word beside it`);
  }
  for (const source of [portalCss, read("public/brand/yazi/yazi.css")]) for (const [, file] of source.matchAll(/url\("(\/brand\/yazi\/[^"]+)"\)/g)) assert.ok(kb(`public${file}`) < 40, file);
  assert.match(credits, /href="\/brand\/yazi\/yazi\.css"/);
  // The catalogue on Sources shows the same books, in every language.
  assert.match(credits, /face\.src = "\/brand\/kitap\/" \+ \(BOOKS\[slug\] \|\| slug\) \+ "-480\.webp"/);
  for (const source of [portalCss, credits]) assert.match(source, /url\("\/brand\/kitap\/tac\.webp"\)/, "the bar is the crown of the cabinet");
  assert.match(credits, /\{ "son-koy-manager": "son-kasaba" \}/);
  assert.match(credits, /door\.href = link\.getAttribute\("href"\);\s+door\.className = "face-link";\s+door\.tabIndex = -1;\s+door\.setAttribute\("aria-hidden", "true"\);/, "a cover opens its game; the keyboard meets it once, by name");
});

test("the books walk from the home page to the shelf of Sources and back", () => {
  const css = read("public/brand/gecis.css");
  const row = /<div id="raf">(.*?)<\/div>/s.exec(credits)[1];
  // All stand there in the order of the two shelves, so that no book has to cross another's way.
  const order = GAME_CATEGORIES.flatMap(({ slugs }) => slugs.filter((slug) => live.includes(slug)));
  assert.deepEqual([...order].sort(), live);
  assert.deepEqual([...row.matchAll(/<img src="([^"]+)" alt="" width="167" height="1100" style="--kitap: kitap-([^"]+)" \/>/g)].map(([, src, slug]) => [src, slug]), order.map((slug) => [bookSpine(slug), slug]));
  assert.match(portal, /"--kitap": `kitap-\$\{game\.slug\}`/, "the same book has the same name on both pages");
  // Side by side on the narrowest phone too, without being squeezed: a spine takes 4 cm less 0.1 on each side.
  const across = Number(/--cm: min\(100vw \/ ([\d.]+),/.exec(credits)[1]);
  assert.ok(across >= live.length * 3.8 + 0.2, `${live.length} spines need ${live.length * 3.8 + 0.2} cm, the page gives ${across}`);
  assert.match(credits, /<link rel="stylesheet" href="\/brand\/gecis\.css" \/>/);
  assert.match(read("src/routes/index.tsx"), /\{ rel: "stylesheet", href: "\/brand\/gecis\.css" \}/);
  // Whoever asked for less motion gets the new page at once, and nobody waits longer than a second.
  const calm = css.indexOf("@media (prefers-reduced-motion: no-preference) {"), end = css.indexOf("\n}\n", calm);
  assert.ok(calm > 0 && [...css.matchAll(/@view-transition|animation:|view-transition-name/g)].every(({ index }) => index > calm && index < end));
  for (const [, time] of css.matchAll(/([\d.]+)s\b/g)) assert.ok(Number(time) < 0.8, `${time}s`);
  for (const [, slug] of css.matchAll(/group\(kitap-([a-z-]+)\)/g)) assert.ok(live.includes(slug), slug);
  assert.match(credits, /pathname !== "\/"\) event\.viewTransition\.skipTransition\(\)/, "nothing of this lies over a game");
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
  for (const key of ["home.title", "home.count", "home.last", "home.play", "portal.category.strategy", "portal.category.life"]) assert.equal(i18n.split(`"${key}":`).length - 1, 2, `${key}: EN and PL`);
});

test("all thirteen books stand in one or two rows, and none is hidden behind an edge", () => {
  const rule = (pattern, css = portalCss) => Number(pattern.exec(css)[1]);
  const upright = portalCss.slice(portalCss.indexOf("@media (orientation: portrait)"));
  const spine = rule(/--spine: ([\d.]+);/), cover = rule(/--cover: ([\d.]+);/), bay = 39.1;
  const studio = read("scripts/kapak-studyo/kitap.py");
  const [, , T] = /^W, H, T = ([\d.]+), ([\d.]+), ([\d.]+)/m.exec(studio).slice(1).map(Number);
  assert.ok(spine > T && spine < T + 0.5, "the spines stand close together and do not cut into each other");
  assert.equal(GAME_CATEGORIES.map(({ slugs }) => slugs.filter((slug) => live.includes(slug)).length).filter(Boolean).length, 2, "two shelves");
  const widest = Math.max(...GAME_CATEGORIES.map(({ slugs }) => slugs.filter((slug) => live.includes(slug)).length));
  const wide = (widest - 1) * spine + cover;
  assert.ok(wide < bay, "a shelf fits into its bay of the cabinet");
  assert.ok(2 * wide + (bay - wide) <= rule(/--cm: min\(\(100vw - 24px\) \/ ([\d.]+),/), "side by side both fit the page");
  assert.ok(wide <= rule(/--cm: min\(100vw \/ ([\d.]+),/, upright), "above each other each fits the page");
  // Seven books on a shelf: below 390 pixels the one that is out leans over its neighbour, so that the spines stay wide enough for a finger.
  const small = /@media \(orientation: portrait\) and \(max-width: (\d+)px\) \{([\s\S]*?)\n\}/.exec(portalCss), edge = Number(small[1]) + 1;
  const tight = rule(/--cm: min\(100vw \/ ([\d.]+),/, small[2]), leaning = rule(/--cover: ([\d.]+);/, small[2]);
  assert.ok((widest - 1) * spine + leaning <= tight, "on the smallest phone the shelf fits the page too");
  assert.ok(cover - leaning < spine * 0.7, "and the neighbour can still be seen and touched");
  // 38 pixels on every phone sold in the last years (360 and up); a seventh book leaves 34 on the oldest ones, still well over the 24 of WCAG 2.2, and the whole height of the shelf answers.
  const narrow = (width) => (width / tight) * spine;
  assert.ok(narrow(360) > 38 && (edge / rule(/--cm: min\(100vw \/ ([\d.]+),/, upright)) * spine > 38, "a spine is wide enough for a finger on a phone");
  assert.ok(narrow(320) > 34, `and on the smallest one: ${narrow(320).toFixed(1)}`);
  for (const css of [portalCss, upright]) assert.doesNotMatch(css, /overflow-x: (auto|scroll)|scroll-snap/, "nothing has to be scrolled sideways to be found");
  assert.match(/\.home \{[^}]*\}/.exec(portalCss)[0], /overflow-x: clip;/);
});

test("a book is taken out first and opened then: by hand, by finger and by keyboard", () => {
  assert.match(portal, /if \(event\.detail > 0 && !ready\.current\) return;/, "the first touch only takes it out; the keyboard opens at once");
  assert.match(portal, /ready\.current = open \|\| event\.pointerType === "mouse";/);
  assert.match(portal, /onFocus: \(\) => \{[^}]*pick\(game\.slug\);/s, "whoever comes with the keyboard sees the cover too");
  assert.match(portal, /onPointerMove=\{slide\}/, "a sliding finger takes out one after the other");
  assert.match(/\.shelf \{[^}]*\}/.exec(portalCss)[0], /touch-action: pan-y;/, "and the page still scrolls under it");
  assert.match(portal, /useState\(games\[0\]\.slug\)/, "one book of every shelf is always out");
  assert.match(portal, /"aria-label": label/);
  assert.match(portal, /void cover\(slug\)\.then\(/, "a book comes out when its cover can be drawn, never empty");
  assert.match(portal, /drawn=\{all \|\| index === place\}/, "the server's page asks for two covers, the others follow when it has settled");
  assert.match(portal, /near=\{near && index === place\}/, "without a mouse the book that is out comes to life");
  // The link has the size and the place of its book: for a screen reader, a voice and a robot as for the eye.
  assert.match(/\.book-link \{[^}]*\}/.exec(portalCss)[0], /width: calc\(var\(--cm\) \* var\(--spine\)\);\s*height: calc\(var\(--cm\) \* 26\.4\);/);
  assert.match(portalCss, /\.book\[data-open\] \.book-link \{[^}]*width: calc\(var\(--cm\) \* var\(--cover\)\);/);
  // The way out of the shelf is a movement of the compositor alone.
  for (const [, moved] of portalCss.matchAll(/transition: ([^;]+);/g)) assert.doesNotMatch(moved, /\b(left|top|width|height|margin|filter|all)\b/, moved);
});

test("the foot of the page is a formal imprint, and Sources is found there", () => {
  const bar = /<header className="home-bar">.*?<\/header>/s.exec(portal)[0], foot = /<footer className="home-foot">.*?<\/footer>/s.exec(portal)[0];
  assert.match(bar, /className="home-logo".*<LanguageToggle/s);
  assert.doesNotMatch(bar, /credits\.html|<nav/, "the bar carries the mark and the languages only");
  assert.match(foot, /© 2026 TarikLab\. Tüm hakları saklıdır\./);
  assert.match(foot, /Oyun Laboratuvarı/);
  assert.match(foot, /yazılı izin alınmadan kopyalanamaz.*Üçüncü taraf bileşenler kendi lisanslarına tabidir\./s);
  assert.match(foot, /<a href="\/credits\.html">/);
  assert.equal(portal.split("/credits.html").length - 1, 1, "one way to Sources, at the very end");
  for (const key of ["footer.rights", "footer.terms", "portal.sources"]) assert.equal(i18n.split(`"${key}":`).length - 1, 2, `${key}: EN and PL`);
});

test("whoever asked for less motion gets none", () => {
  const reduced = (css) => css.slice(css.indexOf("@media (prefers-reduced-motion: reduce)"));
  assert.match(reduced(portalCss), /:is\(\.book-link, \.book-spine, \.book-photo, \.book-say\) \{\s*transition: none !important;\s*\}\s*\.book-link \.book-glint \{\s*display: none !important/);
  assert.match(reduced(lifeCss), /\.life-room \* \{\s*animation: none !important;\s*transition: none !important/);
  assert.match(credits, /@media \(prefers-reduced-motion: reduce\)/);
});

test("nothing lies over the games any more: no film grain, no dark edge", () => {
  assert.doesNotMatch(read("src/styles.css"), /body[^{,]*::(?:before|after)/);
  assert.match(read("src/routes/__root.tsx"), /<body>/);
  assert.doesNotMatch(read("src/components/game/cete.css"), /body::(?:before|after)/);
});
