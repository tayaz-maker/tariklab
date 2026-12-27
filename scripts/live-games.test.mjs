/** What every playable game owes its player: a way out, a guide, and texts without holes. */
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";
import { GAMES, HTML5_SLUGS } from "../src/lib/games.ts";

test("every playable game ships a visible way out of itself", () => {
  // Read the live HTML5 list so a rename or new game cannot silently escape this gate.
  assert.equal(HTML5_SLUGS.length, 12, "all current HTML5 games must be checked");
  for (const slug of HTML5_SLUGS) {
    const sources = [`public/games/${slug}/index.html`, ...extraSources(slug)].filter((file) => existsSync(file));
    // Either a plain link home, or one the game writes itself.
    const found = sources.some((file) => /href=["'`]\/["'`]|href: ["'`]\/["'`]/.test(readFileSync(file, "utf8")));
    assert.ok(found, `${slug}: no link back out of the game`);
  }
});

test("legacy HANEDAN runtime and redirect keep a way back to the portal", () => {
  for (const file of ["public/games/hanedan/legacy.html", "public/games/hanedan/index.html"]) {
    const body = readFileSync(file, "utf8");
    assert.match(body, /href=["'`]\/["'`]|href: ["'`]\/["'`]/, `${file}: no portal exit`);
  }
});

function extraSources(slug) {
  // Games that build their chrome in script rather than in the page.
  return {
    // TC SIM draws its opening screen, with the way out, in its own module.
    "tc-sim": ["public/games/tc-sim/js/app.js", "public/games/tc-sim/ekran/acilis.js"],
    "tc-sim-boardworld": ["public/games/tc-sim-boardworld/app.mjs"],
    "son-kasaba": ["public/games/son-kasaba/app.js"],
    apartman: ["public/games/apartman/app.js"],
    ihtilal: ["public/games/ihtilal/app.js"],
    fetret: ["public/games/fetret/arayuz/uygulama.js"],
    "son-100-gun": ["public/games/son-100-gun/uygulama.js"],
    irrevocable: ["public/games/irrevocable/oyun.js"],
    clocked: ["public/games/clocked/index.html"],
  }[slug] || [];
}

test("every playable catalog game ships teaching content", () => {
  const slugs = GAMES.filter((game) => game.status === "live").map((game) => game.slug);
  assert.ok(slugs.length === 13, `catalog holds ${slugs.length} live games`);

  // Where each game's player-facing teaching content lives.
  const sources = {
    "social-engine": ["src/games/social-engine/ui/app.ts"],
    "cete-savaslari": ["src/components/game/help-panel.tsx"],
    hanedanian: ["public/games/hanedanian/text-tr.js"],
    racon: ["public/games/racon/index.html"],
    "tc-sim": ["public/games/tc-sim/js/help.js"],
    "tc-sim-boardworld": ["public/games/tc-sim-boardworld/app.mjs"],
    apartman: ["public/games/apartman/help.js"],
    "son-kasaba": ["public/games/son-kasaba/help.js"],
    ihtilal: ["public/games/ihtilal/copy.js"],
    fetret: ["public/games/fetret/arayuz/pencereler.js"],
    addicted: ["public/games/addicted/index.html"],
    "son-100-gun": ["public/games/son-100-gun/dil.js"],
    irrevocable: ["public/games/irrevocable/oyun.js"],
    clocked: ["public/games/clocked/nasil.js"],
  };

  for (const slug of slugs) {
    const candidates = sources[slug];
    assert.ok(candidates, `${slug}: no teaching content is mapped for this live game`);
    const found = candidates.find((path) => existsSync(path));
    assert.ok(found, `${slug}: none of ${candidates.join(", ")} exists`);
    const body = readFileSync(found, "utf8");
    assert.match(
      body,
      slug === "social-engine" ? /<h2>Nasıl oynanır<\/h2>[\s\S]*<h3>Hareket<\/h3>[\s\S]*<h3>Geçim<\/h3>[\s\S]*<h3>Komşuluk<\/h3>/ : slug === "tc-sim-boardworld" ? /help: `[\s\S]*class="help-steps"[\s\S]*Şehri tanı[\s\S]*Bir iş bul[\s\S]*Kendine bak/ : /Nasıl oynanır|Nasıl Oynanır|NASIL OYNANIR|How to play|How to Play|How it plays|HELP_SECTIONS|Amaç/,
      `${slug}: ${found} has no how-to-play surface`,
    );
    assert.doesNotMatch(body, />\s*(undefined|null)\s*</, `${slug}: placeholder copy in ${found}`);
  }
});

test("structured help sections carry no placeholder copy", async () => {
  for (const path of ["public/games/apartman/help.js", "public/games/son-kasaba/help.js"]) {
    const { HELP_SECTIONS } = await import(`../${path}`);
    assert.ok(HELP_SECTIONS.length >= 5, `${path}: only ${HELP_SECTIONS.length} sections`);
    for (const section of HELP_SECTIONS) {
      assert.equal(section.h.length, 2, `${path}: heading must be [tr, en]`);
      for (const row of [...(section.p || []), ...(section.list || [])]) {
        assert.equal(row.length, 2, `${path}: copy must be [tr, en]`);
        for (const value of row) assert.ok(value?.trim(), `${path}: empty copy in ${section.h[0]}`);
      }
    }
  }
});
