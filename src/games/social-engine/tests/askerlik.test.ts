// A year of military service, lived through minute by minute over many lives: the longest check of school.test.ts, in a file of its own so that it can be
// played beside the rest and not after it.
import test from "node:test";
import assert from "node:assert/strict";
import type { World } from "../core/types.ts";
import { DAY, minuteOf } from "../core/time.ts";
import { createWorld } from "../sim/create.ts";
import { stepMany } from "../sim/engine.ts";
import { beginPass, endPass, passMinute, resumePass } from "../sim/time/pass.ts";
import { BARRACKS } from "../world/work/barracks.ts";
import { postOf } from "../world/work/jobs.ts";
import { hire, momentAct, quietWay } from "../sim/work/career.ts";
import { term } from "../sim/work/service.ts";

const minutes = (w: World, n: number): void => stepMany(w, n * 20);
/** Days lived by the routine, everything answered the quiet way. */
function live(w: World, days: number, each?: () => void): void {
  const g = beginPass(w, minuteOf(w) + days * DAY);
  w.player.routine.quiet = ["selam", "mesaj", "para", "saglik", "is"];
  while (minuteOf(w) < g.to && !w.over) {
    const got = passMinute(w, g);
    each?.();
    if (!got.length) continue;
    w.fight = null;
    if (w.player.career.at) momentAct(w, quietWay(w));
    resumePass(w, g);
  }
  endPass(w);
}
const life = (seed: number, start: Parameters<typeof createWorld>[4] = {}): World => {
  const w = createWorld(seed, "Ada", undefined, undefined, { sex: "k", age: 24, origin: "asker", ...start });
  w.player.routine.invite = "git";
  minutes(w, 120);
  return w;
};
const man = (seed: number, start = {}): World => life(seed, { sex: "e", age: 22, origin: "tasra", ...start });

test("a year away, over many lives: twelve months, something each month, nobody hungry, and what was left behind has gone on sensibly", () => {
  let waited = 0,
    left = 0,
    back = 0;
  const N = Number(process.env.SE_N ?? 6), // a year is lived through minute by minute; SE_N=100 for the whole measurement
    seen = new Set<string>();
  for (let seed = 1; seed <= N; seed++) {
    const w = man(seed),
      p = w.player,
      lover = w.npcs.find((n) => n.id === "songul")!;
    Object.assign(p.love, { who: "songul", stage: 2 });
    lover.rel.player = 30 + ((seed * 7) % 60);
    p.fin.bank = seed % 3 === 0 ? 14000 : 300;
    p.money = 200;
    hire(w, postOf("lokanta"), 0, false);
    Object.assign(p.career.job!, { note: seed % 2 ? 80 : 40, m: minuteOf(w) - 400 * DAY, trial: 0, tried: true });
    p.service.st = "sevk";
    p.service.due = minuteOf(w);
    p.career.at = { k: "asker", id: "", m: minuteOf(w), what: "gidis" };
    const home = ["bosalt", "ode", "birak"][seed % 3 === 0 ? 1 : seed % 3 === 1 ? 0 : 2],
      from = minuteOf(w);
    assert.match(momentAct(w, home), /Kıdemin ödendi/, "a year's service is paid out");
    assert.equal(p.career.job, null);
    assert.equal(term(w, from), 365);
    let hungry = 0;
    const g = beginPass(w, from + 380 * DAY);
    let on = 0;
    while ((p.service.st as string) === "gorevde" && !w.over && on++ < 600000) {
      const got = passMinute(w, g);
      hungry = Math.max(hungry, p.hunger);
      if (got.length) {
        if (p.career.at) {
          seen.add(p.career.at.what!);
          momentAct(w, quietWay(w));
        }
        w.fight = null;
        resumePass(w, g);
      }
    }
    endPass(w);
    assert.equal(w.over, null, `${seed}: came back`);
    const days = (minuteOf(w) - from) / DAY;
    assert.ok(days > 350 && days < 366, `${seed}: ${days} days`);
    assert.ok(p.service.f.n >= 9 && p.service.f.n <= 15, `${seed}: ${p.service.f.n} things came up`);
    assert.ok(hungry < 70, `${seed}: hunger ${hungry}`);
    assert.ok(p.stats.saglik > 30 && p.stats.moral > 20);
    if (home === "bosalt") assert.ok(p.home.rent > 0 && p.rent.owed === 0, `${seed}: the room is there again, and nothing is owed`);
    if (home === "ode") assert.equal(p.rent.owed, 0, `${seed}: the bank paid`);
    if (home === "birak") assert.ok((p.done.evicted ?? 0) > 0 || p.rent.owed > 0 || p.fin.icra, `${seed}: a room left as it was costs`);
    if (p.love.who === "songul") waited++;
    else left++;
    live(w, 5);
    if (p.phone.msgs.some((q) => q.kind === "isteklif" && q.ref === "lokanta")) back++;
    assert.equal(p.service.st, "yapti");
  }
  if (process.env.SE_N) console.log(`${N} yıl: bekleyen ${waited}, ayrılan ${left}, eski işine çağrılan ${back}, görülen an ${seen.size}/${BARRACKS.length}`);
  assert.ok(waited >= Math.max(1, N * 0.2 - 1) && left >= Math.max(1, N * 0.15 - 1), `${waited} waited, ${left} did not`);
  assert.ok(back >= N * 0.3 - 1, `${back} of the half who were thought well of are asked back`);
  assert.ok(seen.size >= BARRACKS.length - 2, `${seen.size} of ${BARRACKS.length} moments seen`);
});
