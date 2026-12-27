import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const games = read("src/lib/games.ts");
const catalogEntries = [
  ...games.matchAll(/\{\s*slug: "([^"]+)",[\s\S]*?status: "(live|soon|archived)",[\s\S]*?\}/g),
].map((match) => ({ slug: match[1], status: match[2] }));

function catalogBlock(slug) {
  const marker = `slug: "${slug}"`;
  const start = games.indexOf(marker);
  assert.notEqual(start, -1, `${slug} must exist in the catalog`);
  const end = games.indexOf("\n  {", start + marker.length);
  return games.slice(start, end === -1 ? games.length : end);
}

test("Apartman is live on the HTML5 play route", () => {
  const block = catalogBlock("apartman");
  assert.match(block, /status: "live"/);
  assert.match(block, /href: "\/oyna\/apartman"/);
  assert.ok(existsSync(new URL("../public/games/apartman/index.html", import.meta.url)));
  assert.match(games.slice(games.indexOf("export const HTML5_SLUGS"), games.indexOf("] as const")), /"apartman"/);
});

test("İhtilâl is archived on the HTML5 play route and keeps /ihtilal as a redirect", () => {
  assert.equal((games.match(/status: "soon"/g) ?? []).length, 0);
  assert.doesNotMatch(games, /slug: "jitem-derin-ag"/);
  const block = catalogBlock("ihtilal");
  assert.match(block, /status: "archived"/);
  assert.match(block, /href: "\/oyna\/ihtilal"/);
  assert.match(
    games.slice(games.indexOf("export const HTML5_SLUGS"), games.indexOf("] as const")),
    /"ihtilal"/,
  );
  assert.ok(existsSync(new URL("../public/games/ihtilal/index.html", import.meta.url)));
  const portal = read("src/components/portal/portal-home.tsx");
  assert.doesNotMatch(portal, /game\.slug === "ihtilal"/);
  assert.match(read("src/routeTree.gen.ts"), /'\/ihtilal'/);
  const route = read("src/routes/ihtilal.tsx");
  assert.match(route, /redirect/);
  assert.match(route, /ihtilal/);
  assert.doesNotMatch(route, /ALTI OK|KIRAT|Kene Yapım|Tunca Zeki Berkkurt/);
});

test("İhtilâl play runtime is original and not a duel-core reskin", () => {
  const app = read("public/games/ihtilal/app.js");
  const engine = read("public/games/ihtilal/engine.js");
  assert.doesNotMatch(app, /startApp\(/);
  assert.doesNotMatch(engine, /startApp\(/);
  assert.doesNotMatch(app + engine, /duel-core/);
  assert.match(engine, /GAME_ID = "ihtilal"/);
  assert.match(read("public/games/ihtilal/index.html"), /app\.js/);
});

test("the catalogue holds thirteen live games and İhtilâl", () => {
  assert.equal(catalogEntries.length, 14);
  assert.deepEqual(catalogEntries.filter((game) => game.status === "archived").map((game) => game.slug), ["ihtilal"]);
  assert.equal(catalogEntries.filter((game) => game.status === "live").length, 13);
  assert.deepEqual(catalogEntries.filter((game) => game.status === "soon").map((game) => game.slug), []);
});
