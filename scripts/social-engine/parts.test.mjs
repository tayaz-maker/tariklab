// The browser checks are shared out between machines (denetimler.mjs). A check that falls between two of them would be a check nobody runs, and nobody would
// notice: so the parts are put together again here and laid beside the list as it was when one machine did it all.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { PAY, testParcasi } from "./bol.mjs";
import { DENETIMLER, YALNIZ_TUR, bol, payim } from "./denetimler.mjs";

/** What the one machine played on 30 December 2026, scene by scene. Nothing leaves this list. */
const ESKI = `masaustu oturum dokunma slow phone firstDay moments road flat crew elden career school shop estate family kids years heir dues bills days chase caper ward
  fate tani nizam habit fame dama quarter sokak kopek meclis bina kart hal aksam dis yol donem vefa zanaat edeb cakis time share saves vatandas semtler tasinma
  kayip uzak karakol sube interruptions worst eskiGorunum hikaye eskiKayit`.split(/\s+/),
  ids = DENETIMLER.map(([id]) => id),
  here = new URL(".", import.meta.url),
  flow = readFileSync(new URL("../../.github/workflows/social-engine-quality.yml", import.meta.url), "utf8");

test("nothing the one machine looked at has been lost, and nothing is listed twice", () => {
  assert.equal(ESKI.length, 61);
  assert.deepEqual(ESKI.filter((id) => !ids.includes(id)), []);
  assert.equal(new Set(ids).size, ids.length);
  for (const [id, sn, play] of DENETIMLER) assert.ok(Number.isInteger(sn) && sn > 0 && typeof play === "function", id);
});

test("however many machines share it, together they play the whole list, each check once", () => {
  for (let n = 1; n <= 12; n++) {
    const all = Array.from({ length: n }, (_, i) => payim(`${i}/${n}`).map(([id]) => id));
    assert.deepEqual(all.flat().sort(), [...ids].sort(), `${n} parts`);
    assert.ok(all.every((l) => l.length > 0), `${n} parts, none of them empty`);
  }
  assert.deepEqual(payim("").map(([id]) => id), ids, "one machine still plays them all");
  for (const wrong of ["5/5", "-1/5", "a/5", "1"]) assert.throws(() => payim(wrong), wrong);
});

test("the workflow starts exactly the machines the list is cut for, and they are about equally busy", () => {
  const parts = JSON.parse(/part: (\[[\d, ]+\])/.exec(flow)[1]),
    of = Number(/SE_PART: \$\{\{ matrix\.part \}\}\/(\d+)/.exec(flow)[1]);
  assert.deepEqual(parts, Array.from({ length: of }, (_, i) => i));
  assert.match(flow, new RegExp(`browser \\(\\$\\{\\{ matrix\\.part \\}\\} of ${of}\\)`));
  const busy = bol(of).map((q) => q.sn);
  assert.ok(Math.max(...busy) <= Math.max(1.15 * (busy.reduce((a, b) => a + b) / of), ...DENETIMLER.map(([, sn]) => sn)), busy.join(", "));
  // twenty runs of the suite, as before, and each of them is all of it: three parts that share nothing and leave nothing out
  const shards = [...flow.matchAll(/shard: (\[[\d, ]+\])/g)].map((m) => JSON.parse(m[1])),
    pays = [...flow.matchAll(/pay: (\[[\d, ]+\])/g)].map((m) => JSON.parse(m[1])),
    of3 = [...flow.matchAll(/SE_PAY: \$\{\{ matrix\.pay \}\}\/(\d+)/g)].map((m) => Number(m[1])),
    files = readdirSync(new URL("../../src/games/social-engine/tests/", import.meta.url)).filter((f) => f.endsWith(".test.ts")).sort();
  for (const l of shards) assert.deepEqual(l, Array.from({ length: 20 }, (_, i) => i + 1));
  assert.equal(shards.length, pays.length);
  assert.equal(flow.match(/run: node scripts\/social-engine\/takim\.mjs\n/g).length, pays.length);
  assert.ok(files.length > 160);
  assert.deepEqual(of3, pays.map(() => PAY.length));
  assert.deepEqual(pays.flat().sort(), PAY.map((_, i) => i));
  assert.deepEqual(pays.flat().flatMap((i) => testParcasi(files, `${i}/${PAY.length}`).files).sort(), files);
  assert.deepEqual(testParcasi(files, "").files, files);
  const weigh = PAY.map((_, i) => testParcasi(files, `${i}/${PAY.length}`)).map((q, i) => q.files.reduce((t, f) => t + q.long(f), 0) / PAY[i]);
  assert.ok(Math.max(...weigh) < 1.1 * Math.min(...weigh), weigh.join(", "));
  for (const wrong of ["3/3", "x", "1"]) assert.throws(() => testParcasi(files, wrong), /SE_PAY/);
  // and the names that others wait for still wait for everything
  assert.match(flow, /needs: \[repeat, repeat-rest, static, acceptance\]/);
  assert.match(flow, /\n {2}browser:\n(?:.*\n){2} {4}needs: look\n/);
});

test("a new check cannot be written and forgotten: whatever this folder exports to be played is on one of the two lists", () => {
  const played = new Set([...DENETIMLER.map(([, , play]) => play.name), ...YALNIZ_TUR]),
    written = readdirSync(here).filter((f) => f.endsWith(".mjs")).flatMap((f) => [...readFileSync(new URL(f, here), "utf8").matchAll(/^export (?:async function|const) (\w+(?:Checks|Only|Must))\b/gm)].map((m) => [f, m[1]]));
  assert.ok(written.length > 70);
  assert.deepEqual(written.filter(([, name]) => !played.has(name)), []);
  // the tour of three browsers knows them all too
  const tour = readFileSync(new URL("tour.mjs", here), "utf8");
  assert.deepEqual(DENETIMLER.slice(3, -3).filter(([, , play]) => !tour.includes(play.name)).map(([id]) => id), []);
});
