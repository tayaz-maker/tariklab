/** Closed games: every old address leads home, nothing of them ships, and the archive page says where they are. */
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";
import legacyGamesArchive from "../server/middleware/legacy-games-b.ts";
import { GAMES, GAME_CATEGORIES, HTML5_SLUGS, PLAY_ALIASES } from "../src/lib/games.ts";
import { archivedGameSlugs, archivedPath } from "./legacy-game-inventory.mjs";

const read = (file) => readFileSync(file, "utf8");
const origin = "https://www.tariklab.com";

test("ten games are closed and out of every list", () => {
  assert.deepEqual([...archivedGameSlugs].sort(), [
    "amiral-batti", "bukucu", "esik", "gett-oh", "kayip-telefon", "labirent", "peg-solitaire", "satranc", "tc-sim-devlet", "veto-h",
  ]);
  assert.deepEqual(GAMES.filter((game) => game.status === "live").map((game) => game.slug), [
    "social-engine", "cete-savaslari", "hanedanian", "racon", "fetret", "addicted", "son-100-gun", "irrevocable", "clocked", "tc-sim", "tc-sim-boardworld", "apartman", "son-kasaba",
  ]);
  const listed = new Set([...GAMES.map((game) => game.slug), ...HTML5_SLUGS, ...GAME_CATEGORIES.flatMap((shelf) => shelf.slugs), ...Object.values(PLAY_ALIASES)]);
  const site = { localStorage: { getItem: () => "en" } };
  vm.runInNewContext(read("public/i18n/tlab-i18n.js"), site);
  for (const slug of archivedGameSlugs) {
    assert.ok(!listed.has(slug), slug);
    for (const file of ["public/credits.html", "public/sitemap.xml", "public/i18n/tlab-i18n.js", "src/components/portal/portal-home.tsx"])
      assert.ok(!read(file).includes(`/oyna/${slug}`) && !read(file).includes(`/games/${slug}`), `${file}: ${slug}`);
    for (const catalog of ["CATALOG_EN", "CATALOG_PL"]) assert.equal(site.tlabI18n[catalog][slug], undefined, `${catalog}: ${slug}`);
  }
});

test("their folders and dictionaries are gone from the tree", () => {
  for (const slug of archivedGameSlugs) {
    assert.ok(!existsSync(`public/games/${slug}`), slug);
    assert.ok(!existsSync(`public/i18n/pl/${slug}.json`), slug);
  }
  assert.ok(!existsSync("public/games/duel-core"));
  assert.deepEqual(readdirSync("public/games/next-wave").sort(), ["apartman-chains.js", "apartman-data.js", "shared"]);
});

test("the server sends every old address home and lets every other one through", () => {
  const ask = (path) => legacyGamesArchive({ url: new URL(path, origin), req: new Request(new URL(path, origin)) }, () => "next");
  for (const slug of archivedGameSlugs) {
    for (const path of [`/oyna/${slug}`, `/oyna/${slug}/`, `/oyna/${slug}?next=https://example.org`, `/games/${slug}`, `/games/${slug}/`, `/games/${slug}/index.html`]) {
      const answer = ask(path);
      assert.equal(answer.status, 302, path);
      assert.equal(answer.headers.get("location"), "/", path);
      assert.equal(answer.headers.get("cache-control"), "no-store", path);
    }
    assert.equal(ask(`/games/${slug}/app.js`).status, 410, "no old script is served as a page");
  }
  for (const path of ["/", "/oyna/tc-sim", "/oyna/ihtilal", "/oyna/son-100-gun", "/games/son-100-gun/index.html", "/games/son-100-gun/motor.js", "/oyna/tc-sim-devlet-new", "/games/hanedanian/app.js", "/games/shared/outcome-runtime.js", "/api/ai/line"]) {
    assert.equal(ask(path), "next", path);
    assert.ok(!archivedPath(path), path);
  }
  assert.match(read("src/routes/oyna.$slug.tsx"), /if \(archivedGameSlugs\.includes\(canonical\)\) throw redirect\(\{ to: "\/", replace: true \}\)/, "a link inside the site goes home too");
});

test("the offline copy forgets the closed games and never touches a save", async () => {
  const listeners = {}, deleted = [];
  const cache = {
    keys: async () => archivedGameSlugs.map((slug) => ({ url: `https://test.local/games/${slug}/app.js` })).concat([{ url: "https://test.local/games/tc-sim/app.js" }]),
    delete: async (request) => deleted.push(request.url),
  };
  const context = {
    URL, Response,
    caches: { keys: async () => ["cete-offline-v7"], open: async () => cache },
    self: { location: { origin: "https://test.local" }, addEventListener: (name, handler) => (listeners[name] = handler), clients: { claim: async () => {} } },
  };
  for (const name of ["localStorage", "indexedDB"]) Object.defineProperty(context, name, { get: () => assert.fail("saves must not be touched") });
  vm.runInNewContext(read("public/sw.js"), context);
  let pending;
  listeners.activate({ waitUntil: (promise) => (pending = promise) });
  await pending;
  assert.equal(deleted.length, archivedGameSlugs.length);
  assert.ok(!deleted.some((url) => url.includes("/tc-sim/")));
  for (const slug of archivedGameSlugs) {
    let response;
    listeners.fetch({ request: { url: `https://test.local/oyna/${slug}?next=https://example.org`, method: "GET", mode: "navigate" }, respondWith: (value) => (response = value) });
    assert.equal((await response).headers.get("location"), "https://test.local/", slug);
  }
});

test("the built site keeps one small page home at each old address", () => {
  if (!existsSync(".output/public")) return;
  for (const slug of archivedGameSlugs) {
    assert.deepEqual(readdirSync(`.output/public/games/${slug}`), ["index.html"]);
    assert.match(read(`.output/public/games/${slug}/index.html`), /http-equiv="refresh" content="0;url=\/"/);
  }
});

test("the archive page names every closed game, its package and the package's fingerprint", () => {
  const page = read("docs/archive/README.md");
  assert.match(page, /archive\/closed-game-packages/);
  for (const slug of [...archivedGameSlugs, "jitem-derin-ag"]) assert.ok(page.includes(`\`${slug}\``), slug);
  assert.equal(new Set(page.match(/`[0-9a-f]{64}`/g)).size, 3, "three packages");
});
