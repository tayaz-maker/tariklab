import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import test from "node:test";
import { GAMES, PLAY_ALIASES } from "../src/lib/games.ts";
import { SITE, canonical, shareGame, shareMeta } from "../src/lib/share.ts";

const url = (path) => new URL(`../${path}`, import.meta.url);
const live = GAMES.filter((game) => game.status === "live");
const tag = (tags, name) => tags.find((entry) => entry.property === name || entry.name === name)?.content;

/** Width and height as the picture itself states them (JPEG, first frame header). */
function size(file) {
  const bytes = readFileSync(file);
  for (let at = 2; at < bytes.length; at += 2 + bytes.readUInt16BE(at + 2)) {
    const kind = bytes[at + 1];
    if (kind >= 0xc0 && kind <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(kind)) return [bytes.readUInt16BE(at + 7), bytes.readUInt16BE(at + 5)];
  }
  return [];
}

test("a shared link names its game and shows that game's own door", () => {
  for (const game of live) {
    const tags = shareGame(game);
    assert.equal(tag(tags, "og:title"), game.title);
    assert.equal(tag(tags, "og:description"), game.subtitle);
    assert.equal(tag(tags, "og:url"), SITE + game.href);
    assert.equal(tag(tags, "og:image"), `${SITE}/brand/paylas/${game.slug}.jpg`);
    assert.equal(tag(tags, "twitter:card"), "summary_large_image");
  }
  // A game that is not open yet has no door to show.
  const soon = shareGame({ ...live[0], status: "soon", href: null });
  assert.equal(tag(soon, "og:image"), `${SITE}/og.jpg`);
  assert.equal(tag(soon, "og:url"), `${SITE}/`);
});

test("every picture a tag promises is there, in the size it states, and light", () => {
  assert.deepEqual(readdirSync(url("public/brand/paylas/")).sort(), live.map((game) => `${game.slug}.jpg`).sort());
  for (const path of ["public/og.jpg", ...live.map((game) => `public/brand/paylas/${game.slug}.jpg`)]) {
    assert.deepEqual(size(url(path)), [1200, 630], path);
    assert.ok(readFileSync(url(path)).length < 200 * 1024, `${path} is light enough for a chat window`);
  }
});

test("pages write their tags with the shared helper, for one address of the site", () => {
  assert.equal(SITE, "https://www.tariklab.com");
  assert.deepEqual(canonical("/oyna/racon"), { rel: "canonical", href: `${SITE}/oyna/racon` });
  assert.equal(tag(shareMeta({ title: "a", text: "b", path: "/" }), "og:image"), `${SITE}/og.jpg`);
  for (const file of ["index.tsx", "oyna.$slug.tsx", "oyna.social-engine.tsx", "cete-savaslari.tsx"]) {
    const source = readFileSync(url(`src/routes/${file}`), "utf8");
    assert.match(source, /share(Meta|Game)\(/, file);
    assert.match(source, /canonical\(/, file);
    assert.doesNotMatch(source, /og:image|vercel\.app|workers\.dev/, file);
  }
});

test("the site map lists the home page, every live game and Sources, and nothing that forwards", () => {
  // Cloudflare serves credits.html as /credits and forwards the longer address.
  const map = readFileSync(url("public/sitemap.xml"), "utf8");
  const listed = [...map.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, address]) => address);
  assert.deepEqual([...listed].sort(), [`${SITE}/`, `${SITE}/credits`, ...live.map((game) => SITE + game.href)].sort());
  for (const alias of Object.keys(PLAY_ALIASES)) assert.ok(!listed.includes(`${SITE}/oyna/${alias}`) || live.some((game) => game.href === `/oyna/${alias}`), alias);
  assert.match(readFileSync(url("public/robots.txt"), "utf8"), new RegExp(`Sitemap: ${SITE}/sitemap.xml`));
  assert.ok(existsSync(url("public/credits.html")));
});
