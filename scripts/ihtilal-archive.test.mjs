import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import test from "node:test";
import vm from "node:vm";
import { archivedPath } from "./legacy-game-inventory.mjs";

const read = path => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

test("archive removes the live listings in all three resource languages", () => {
  const credits = read("public/credits.html");
  assert.doesNotMatch(credits, /data-game="ihtilal"|href="\/oyna\/ihtilal"/);
  assert.match(credits, /data-live-count="11" data-soon-count="0"/);
  const sandbox = { localStorage: { getItem: () => "en" } };
  vm.runInNewContext(read("public/i18n/tlab-i18n.js"), sandbox);
  for (const key of ["CREDITS_EN", "CREDITS_PL"]) {
    const items = sandbox.tlabI18n[key].sections[0].items;
    assert.equal(items.length, 11);
    assert.ok(items.every(item => !item.includes("/oyna/ihtilal")));
  }
});

test("the archived shell remains routable but is absent from active and soon navigation", () => {
  const games = read("src/lib/games.ts");
  assert.match(games, /slug: "ihtilal",[^}]*status: "archived",[^}]*href: "\/oyna\/ihtilal"/);
  const portal = read("src/components/portal/portal-home.tsx");
  assert.match(portal, /const active = GAMES.filter\(\(g\) => g.status === "live"\)/);
  assert.match(portal, /const soon = GAMES.filter\(\(g\) => g.status === "soon"\)/);
  assert.doesNotMatch(read("public/sitemap.xml"), /\/ihtilal</);
  const shell = read("src/routes/oyna.$slug.tsx");
  assert.match(shell, /data-game-archive/);
  assert.match(shell, /noindex, follow/);
  for (const text of ["Arşiv sürümü.", "Archived version.", "Wersja archiwalna."]) assert.ok(shell.includes(text));
});

test("archive retains original game, card engine, shared assets, localizations and unrelated game bytes", () => {
  const manifest = JSON.parse(read("docs/ihtilal/ARCHIVE_MANIFEST_2026-10-20.json"));
  assert.match(manifest.preRetirementSha, /^[a-f0-9]{40}$/);
  assert.equal(manifest.archiveRef, "archive/ihtilal-pre-retirement-20261020");
  assert.equal(manifest.status, "ARCHIVE_REFERENCE_VERIFIED");
  assert.equal(manifest.archiveReference.verifiedSha, manifest.preRetirementSha);
  assert.equal(manifest.productAcceptance.status, "PASS");
  assert.equal(manifest.productAcceptance.source, manifest.jitem.standaloneSha);
  assert.equal(manifest.productAcceptance.runtimeSha256, manifest.jitem.runtimeSha256);
  for (const origin of ["https://www.tariklab.com", "https://tariklab.tayaz29.workers.dev"]) {
    assert.equal(manifest.productAcceptance.origins[origin].chromiumCases, 72);
    assert.equal(manifest.productAcceptance.origins[origin].manifestFiles, 31);
    assert.ok(Number.isInteger(manifest.productAcceptance.origins[origin].artifact));
  }
  assert.ok(manifest.retainedFiles.some(file => file.path === "public/games/ihtilal/engine.js"));
  assert.ok(manifest.retainedFiles.some(file => file.path === "public/games/ihtilal/solo.js"));
  // Kıyı Eşiği was closed on 2026-12-24; its seven files are in the archive branch now.
  const closed = manifest.retainedFiles.filter(({ path }) => archivedPath(path.replace(/^public/, "")));
  assert.equal(closed.length, 7);
  assert.ok(closed.every(({ path }) => path.startsWith("public/games/esik/")));
  for (const { path, sha256 } of manifest.retainedFiles.filter((file) => !closed.includes(file))) {
    const actual = createHash("sha256").update(readFileSync(new URL(`../${path}`, import.meta.url))).digest("hex");
    let expected = sha256;
    if (path.startsWith("public/games/racon/")) {
      // The unrelated Racon baseline remains in the named archive. Its separately
      // reviewed evolution keeps a strict current hash, file by file, without rewriting
      // that snapshot; a Racon file without a row must still equal the snapshot.
      const continuity = JSON.parse(read("docs/racon/IHTILAL_ARCHIVE_CONTINUITY_2026-10-20.json"));
      assert.equal(continuity.sourceArchiveRef, manifest.archiveRef);
      assert.equal(continuity.sourceArchiveSha, manifest.preRetirementSha);
      assert.equal(continuity.path, "public/games/racon/index.html");
      const row = [continuity, ...(continuity.alsoChanged || [])].find((r) => r.path === path);
      if (row) {
        assert.equal(row.originalSha256, sha256);
        assert.match(row.currentSha256, /^[a-f0-9]{64}$/);
        assert.ok(row.change);
        expected = row.currentSha256;
      }
    }
    if (path === "docs/ip/ASSET_REGISTER.csv") {
      // Same rule as Racon: the archived register stays in the named archive. FETRET's
      // separately reviewed register rows keep a strict current hash without rewriting that snapshot.
      const continuity = JSON.parse(read("docs/fetret/IHTILAL_ARCHIVE_CONTINUITY_2026-10-20.json"));
      assert.equal(continuity.sourceArchiveRef, manifest.archiveRef);
      assert.equal(continuity.sourceArchiveSha, manifest.preRetirementSha);
      assert.equal(continuity.path, path);
      assert.equal(continuity.originalSha256, sha256);
      assert.match(continuity.currentSha256, /^[a-f0-9]{64}$/);
      expected = continuity.currentSha256;
    }
    assert.equal(actual, expected, path);
  }
});
