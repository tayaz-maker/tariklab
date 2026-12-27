import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { GAME_CATEGORIES, GAMES } from "../src/lib/games.ts";

test("portal shelves partition the thirteen live games once; the one archived game stands on none", () => {
  const live = GAMES.filter((game) => game.status === "live");
  const listed = GAME_CATEGORIES.flatMap((category) => category.slugs);

  assert.deepEqual(live.map((game) => game.slug).sort(), [
    "addicted", "apartman", "cete-savaslari", "clocked", "fetret", "hanedanian", "irrevocable", "racon", "social-engine", "son-100-gun", "son-kasaba", "tc-sim", "tc-sim-boardworld",
  ]);
  assert.deepEqual(GAMES.filter(game => game.status !== "live").map((game) => [game.slug, game.status]), [["ihtilal", "archived"]]);
  assert.deepEqual(GAME_CATEGORIES.map((category) => category.id), ["strategy", "life"]);
  assert.equal(listed.length, 13);
  assert.equal(new Set(listed).size, 13);
  assert.deepEqual(new Set(listed), new Set(live.map((game) => game.slug)));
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

test("portal shelves stay balanced: none a catch-all", () => {
  const sizes = GAME_CATEGORIES.map((category) => category.slugs.length);
  assert.ok(Math.min(...sizes) >= 4, `every shelf has at least 4 games (${sizes})`);
  assert.ok(Math.max(...sizes) <= 7, `no shelf holds more than 7 games (${sizes})`);
  const live = new Set(GAMES.filter((game) => game.status === "live").map((game) => game.slug));
  assert.deepEqual(GAME_CATEGORIES.map((category) => category.slugs.filter((slug) => live.has(slug)).length), [6, 7], "six and seven books: they stand under the lamps, and none is alone in its row");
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
