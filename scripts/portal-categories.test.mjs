import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { GAME_CATEGORIES, GAMES } from "../src/lib/games.ts";

test("portal categories retain all 22 routes and partition the ten live games once", () => {
  const live = GAMES.filter((game) => game.status === "live");
  const listed = GAME_CATEGORIES.flatMap((category) => category.slugs);

  assert.deepEqual(live.map((game) => game.slug).sort(), [
    "addicted", "apartman", "cete-savaslari", "fetret", "hanedanian", "racon", "social-engine", "son-kasaba", "tc-sim", "tc-sim-boardworld",
  ]);
  assert.equal(GAMES.filter(game => game.status === "archived").length, 12);
  assert.equal(GAME_CATEGORIES.length, 4);
  assert.equal(listed.length, 22);
  assert.equal(new Set(listed).size, 22);
  assert.deepEqual(new Set(listed), new Set(GAMES.map((game) => game.slug)));
  assert.deepEqual(new Set(listed.filter(slug => live.some(game => game.slug === slug))), new Set(live.map(game => game.slug)));
});

test("portal category headings have TR fallbacks and EN/PL catalogue translations", () => {
  const source = readFileSync(new URL("../src/lib/i18n.ts", import.meta.url), "utf8");
  const portal = readFileSync(new URL("../src/components/portal/portal-home.tsx", import.meta.url), "utf8");
  for (const id of GAME_CATEGORIES.map((category) => category.id)) {
    assert.equal(source.match(new RegExp(`"portal\\.category\\.${id}":`, "g"))?.length, 2, `${id}: EN and PL`);
    assert.match(portal, new RegExp(`\\b${id}: "`), `${id}: TR fallback`);
  }
  assert.match(portal, /Strateji & Yönetim/);
  assert.match(source, /Strategy & Management/);
  assert.match(source, /Strategia i zarządzanie/);
});

test("portal categories stay balanced: at most 4, none a catch-all", () => {
  const sizes = GAME_CATEGORIES.map((category) => category.slugs.length);
  assert.ok(GAME_CATEGORIES.length <= 4);
  assert.ok(Math.min(...sizes) >= 2, `every shelf has at least 2 retained games (${sizes})`);
  assert.ok(Math.max(...sizes) <= 7, `no shelf holds more than 7 games (${sizes})`);
  const live = new Set(GAMES.filter((game) => game.status === "live").map((game) => game.slug));
  assert.deepEqual(GAME_CATEGORIES.map((category) => category.slugs.filter((slug) => live.has(slug)).length), [5, 5, 0, 0], "five books on each shelf that is shown: they stand under the lamps, and none is alone in its row");
  assert.ok(Math.max(...sizes) < 9, "the old 9-game strategy pile-up is gone");
});

test("site theme colour, manifest colours and small icons agree", () => {
  const root = readFileSync(new URL("../src/routes/__root.tsx", import.meta.url), "utf8");
  const css = readFileSync(new URL("../src/styles.css", import.meta.url), "utf8");
  const manifest = JSON.parse(readFileSync(new URL("../public/manifest.webmanifest", import.meta.url), "utf8"));
  const bg = css.match(/--color-bg:\s*(#[0-9a-f]{6})/i)[1].toLowerCase();
  assert.equal(root.match(/name: "theme-color", content: "(#[0-9a-f]{6})"/i)[1].toLowerCase(), bg);
  assert.equal(manifest.theme_color.toLowerCase(), bg);
  assert.equal(manifest.background_color.toLowerCase(), bg);
  assert.match(root, /href: "\/favicon\.ico"/);
  const ico = readFileSync(new URL("../public/favicon.ico", import.meta.url));
  assert.deepEqual([...ico.subarray(0, 4)], [0, 0, 1, 0], "favicon.ico is an ICO file");
  assert.ok(ico.readUInt16LE(4) >= 2, "favicon.ico carries at least two sizes");
});
