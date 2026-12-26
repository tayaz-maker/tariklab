import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import type { World } from "../core/types.ts";
import { DAY, TPM, dayOf, hm, minuteOf, todOf } from "../core/time.ts";
import { hash } from "../core/rng.ts";
import { createWorld } from "../sim/create.ts";
import { step, stepMany } from "../sim/engine.ts";
import { findPath } from "../sim/path.ts";
import { H, W, canCross, isGround, setFurniture, solid } from "../world/map.ts";
import { doorOfName, emptyRoutine, handOver, setAlarm, watch } from "../sim/time/routine.ts";
import { beginPass, endPass, passMinute, passTo, passWhy, resumePass, type Pass, type Stop } from "../sim/time/pass.ts";
import { tell } from "../sim/time/diary.ts";
import { agenda, callOff, cannot, clash, laterTimes, promise, putOff, slots, stoodUp, wordOf } from "../sim/time/agenda.ts";
import { answer, text } from "../sim/phone.ts";
import { decodeSave } from "../sim/save.ts";
import { unpackAll } from "../sim/family/house.ts";
import { KINDS, watchOver } from "./watcher.ts";

/** The world without the routine's own notes, which are the one thing a hand at the wheel does not leave behind. */
const plain = (w: World): string => {
  const q = JSON.parse(JSON.stringify(w)) as World;
  delete (q.player as Partial<World["player"]>).routine;
  return JSON.stringify(q);
};
const friends = (w: World, ids = ["songul", "halil", "deniz", "ilyas"]): World => {
  for (const id of ids) {
    w.player.phone.who.push(id);
    w.npcs.find((n) => n.id === id)!.rel.player = 26;
  }
  return w;
};
/** Let time go by to a minute, going on after every stop. */
function pass(w: World, to: number, each?: (stops: Stop[], p: Pass) => void): { p: Pass; stops: Stop[] } {
  const p = beginPass(w, to),
    all: Stop[] = [];
  while (minuteOf(w) < to && !w.over) {
    const got = passMinute(w, p);
    if (!got.length) continue;
    all.push(...got);
    each?.(got, p);
    if (w.fight) w.fight = null;
    resumePass(w, p);
  }
  endPass(w);
  return { p, stops: all };
}

test("the way found is a way, and no way is shorter", () => {
  createWorld(1);
  // the plainest search there is, over the same ground: every cell in the order of its distance from the start
  const open = (x: number, y: number): boolean => x >= 0 && y >= 0 && x < W && y < H && isGround(x, y) && !solid[y * W + x],
    stepTo = (x: number, y: number, dx: number, dy: number, gx: number, gy: number): boolean => {
      const nx = x + dx,
        ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= W || ny >= H || !isGround(nx, ny) || (solid[ny * W + nx] && (nx !== gx || ny !== gy))) return false;
      if (!dx || !dy) return canCross(x, y, nx, ny);
      return open(nx, y) && open(x, ny) && canCross(x, y, nx, y) && canCross(x, y, x, ny) && canCross(nx, y, nx, ny) && canCross(x, ny, nx, ny);
    },
    least = (sx: number, sy: number, gx: number, gy: number): number => {
      const far = new Map([[sy * W + sx, 0]]),
        done = new Set<number>();
      for (;;) {
        let at = -1,
          best = Infinity;
        for (const [c, v] of far) if (!done.has(c) && v < best) [at, best] = [c, v];
        if (at < 0) return Infinity;
        if (at === gy * W + gx) return best;
        done.add(at);
        const x = at % W,
          y = (at - x) / W;
        for (let dy = -1; dy <= 1; dy++)
          for (let dx = -1; dx <= 1; dx++)
            if ((dx || dy) && stepTo(x, y, dx, dy, gx, gy)) {
              const n = (y + dy) * W + x + dx,
                v = best + (dx && dy ? 1.4142 : 1);
              if (v < (far.get(n) ?? Infinity) - 1e-9) far.set(n, v);
            }
      }
    };
  let tried = 0;
  for (let i = 0; tried < 60; i++) {
    const [ax, ay, bx, by] = [0, 1, 2, 3].map((k) => Math.floor(hash(i, k, 5) * (k % 2 ? H : W)));
    if (!isGround(ax, ay) || !isGround(bx, by) || (ax === bx && ay === by) || Math.abs(ax - bx) > 45) continue;
    tried++;
    const way = findPath(ax + 0.5, ay + 0.5, bx + 0.5, by + 0.5),
      least_ = least(ax, ay, bx, by);
    let [x, y, long] = [ax, ay, 0];
    for (let k = 0; k < way.length; k += 2) {
      const [nx, ny] = [Math.floor(way[k]), Math.floor(way[k + 1])];
      assert.ok(Math.abs(nx - x) <= 1 && Math.abs(ny - y) <= 1 && stepTo(x, y, nx - x, ny - y, bx, by), `a step nobody could take on the way ${ax},${ay} → ${bx},${by}`);
      long += nx !== x && ny !== y ? 1.4142 : 1;
      [x, y] = [nx, ny];
    }
    if (least_ === Infinity) assert.equal(way.length, 0);
    else assert.ok(x === bx && y === by && Math.abs(long - least_) < 1e-3, `${ax},${ay} → ${bx},${by}: ${long} where ${least_} will do`);
  }
});

test("a moved chair blocks the corner but can still be reached, and the shorter way returns when it is gone", () => {
  assert.ok(W * H <= 8192, "the heap and each step reserve thirteen bits for the cell");
  const diagonal = [23.5, 13.5],
    around = [22.5, 13.5, 23.5, 13.5];
  assert.deepEqual(findPath(22, 12, 23, 13), diagonal);
  try {
    setFurniture([12 * W + 23], "path-test");
    // A car asks before anyone on foot has had a chance to update the paths.
    assert.deepEqual(findPath(22, 12, 23, 13, () => false), around);
    assert.deepEqual(findPath(22, 12, 23, 13), around);
    assert.deepEqual(findPath(22, 12, 23, 12), [23.5, 12.5]);
    assert.deepEqual(findPath(22, 12, 24, 12), [22.5, 11.5, 23.5, 11.5, 24.5, 11.5, 24.5, 12.5], "the north route wins the tie");
  } finally {
    setFurniture([], "path-test");
  }
  assert.deepEqual(findPath(22, 12, 23, 13), diagonal);
  assert.deepEqual(findPath(22, 12, 23, 13, (x, y) => x === 23 && y === 12), around);
  assert.deepEqual(findPath(22, 12, 23, 13), diagonal);
});

test("a week lived by the routine can be lived again by hand, press for press, and comes out the same", () => {
  // the third works at home as well: a computer on the table, two things promised, and a flat with somebody in it
  const athome = (w: World): World => {
    const p = w.player,
      m = minuteOf(w);
    p.house.box.push("bilgisayar");
    unpackAll(w);
    Object.assign(p.free, { on: ["tasarim"], next: 9, list: [{ id: 1, craft: "tasarim", who: "nuri", what: 0, pay: 95, need: 120, done: 0, due: m + 4 * DAY, st: 1, polish: 0, back: 0 }, { id: 2, craft: "tasarim", who: "songul", what: 1, pay: 60, need: 60, done: 0, due: m + 6 * DAY, st: 1, polish: 0, back: 0 }] });
    p.props.push({ id: "daire1", kind: "daire", label: "Martı Apartmanı · 1+1", base: 285000, paid: 280000, let: true, cond: 70, tenant: { id: "serkan", rent: 1100, since: m - 90 * DAY, dep: 1100, mood: 60, owed: 0, f: { an: m + 2 * DAY } } });
    return w;
  };
  for (const [seed, sport, more] of [[5, "kosu", null], [12, "yok", null], [17, "yok", athome]] as const) {
    const a = friends(createWorld(seed, "Ada")),
      b = friends(createWorld(seed, "Ada")),
      // what was pressed in each tick, and which way the stick was held after it
      hands: { doors: [string, unknown[]][]; mx: number; my: number; run: boolean }[] = [];
    Object.assign(a.player.routine, { sport: { k: sport, days: 127 } });
    if (more) for (const w of [a, b]) more(w);
    let doors: [string, unknown[]][] = [];
    watch.door = (_w, k, args) => void doors.push([k, structuredClone(args)]);
    handOver(a, true);
    for (let i = 0; i < 7 * DAY * TPM; i++) {
      doors = [];
      // the stick is read as it stands when the step begins to move: before anybody else has touched it
      const p = a.player,
        moved = Object.getOwnPropertyDescriptor(p, "moving")!;
      let held = { mx: 0, my: 0, run: false };
      Object.defineProperty(p, "moving", { configurable: true, enumerable: true, get: () => moved.value as boolean, set(v: boolean) {
        held = { mx: p.mx, my: p.my, run: p.run };
        moved.value = v;
        Object.defineProperty(p, "moving", { ...moved, value: v });
      } });
      step(a);
      Object.defineProperty(p, "moving", { ...moved, value: p.moving });
      hands.push({ doors, ...held });
    }
    watch.door = null;
    for (const h of hands) {
      for (const [k, args] of h.doors) doorOfName(k)(b, ...args);
      b.player.mx = h.mx;
      b.player.my = h.my;
      b.player.run = h.run;
      step(b);
    }
    Object.assign(b.player, { mx: a.player.mx, my: a.player.my, run: a.player.run }); // the stick as it was last left
    assert.equal(plain(b), plain(a), `seed ${seed}: the same street, the same purse, the same friends`);
    assert.ok(hands.reduce((s, h) => s + h.doors.length, 0) > 150, "and plenty was done in it");
    const used = new Set(hands.flatMap((h) => h.doors.map(([k]) => k)));
    if (more) assert.ok(used.has("sitDown") && used.has("handIn") && used.has("momentAct"), `sat down to, handed over, and the tenant answered (${[...used].join(", ")})`);
  }
});

test("letting time go by adds nothing to it and takes nothing away", () => {
  const a = friends(createWorld(31, "Ada")),
    b = friends(createWorld(31, "Ada"));
  handOver(a, true);
  stepMany(a, 5 * DAY * TPM);
  const p = beginPass(b, minuteOf(b) + 5 * DAY);
  while (minuteOf(b) < p.to) passMinute(b, p);
  assert.equal(JSON.stringify(b), JSON.stringify(a));
});

test("the same seed goes by in the same way, whoever looks on", () => {
  const go = (): string => {
    const w = friends(createWorld(8, "Ada")),
      { p, stops } = pass(w, passTo(w, "hafta"));
    return JSON.stringify([w, stops, tell(w, p)]);
  };
  assert.equal(go(), go());
});

test("the first day is lived by hand; after it, time goes to the morning the alarm rings", () => {
  const w = createWorld(3, "Ada", undefined, true);
  w.player.opening = { at: null, seen: {}, f: {} } as unknown as World["player"]["opening"];
  assert.match(passWhy(w)!, /ilk gün/);
  while (dayOf(minuteOf(w)) < 1) step(w);
  assert.equal(passWhy(w), null);
  setAlarm(w, hm(8, 30));
  const m = minuteOf(w);
  assert.equal(passTo(w, "yarin"), DAY + hm(8, 30), "a little after midnight the next morning is this one");
  assert.equal(passTo(w, "hafta") - passTo(w, "yarin"), 6 * DAY);
  assert.equal(passTo(w, "ay") - passTo(w, "yarin"), 29 * DAY);
  pass(w, passTo(w, "yarin"));
  assert.ok(minuteOf(w) > m && todOf(minuteOf(w)) === hm(8, 30));
  assert.equal(w.player.routine.on, false, "and the wheel is the player's again");
});

test("the alarm wakes whoever set it, at the hour it was set to, also if it is changed in the night", () => {
  for (const [first, then] of [[hm(6), hm(6)], [hm(7), hm(9, 30)], [hm(10), hm(5, 30)]]) {
    const w = createWorld(4, "Ada");
    w.player.routine = emptyRoutine();
    setAlarm(w, first);
    handOver(w, true);
    while (!(w.player.sleepUntil && !w.player.held && todOf(minuteOf(w)) === hm(2))) step(w);
    setAlarm(w, then);
    while (w.player.sleepUntil) step(w);
    assert.equal(todOf(minuteOf(w)), then);
    assert.equal(w.player.done.slept, 1, "it was a night, not a nap");
  }
});

test("each kind of day is lived as it was set", () => {
  const spent = (r: object, days = 6): Record<string, number> => {
    const w = createWorld(17, "Ada"),
      at: Record<string, number> = {};
    Object.assign(w.player.routine, r);
    handOver(w, true);
    for (let i = 0; i < days * DAY * TPM; i++) {
      step(w);
      if (w.tick % TPM) continue;
      const p = w.player,
        k = p.held ?? (p.sleepUntil ? "uyku" : (p.routine.at?.k ?? "-"));
      at[k] = (at[k] ?? 0) + 1 / 60 / days;
    }
    assert.ok(!w.over && w.player.stats.saglik > 60 && w.player.hunger < 90, "and nobody goes to ruin by it");
    return at;
  };
  const worker = spent({ work: { k: "cikar", from: hm(8), to: hm(18), days: 127 }, sport: { k: "yok", days: 0 }, free: "ev" }),
    idler = spent({ work: { k: "yok", from: hm(9), to: hm(17), days: 0 }, sport: { k: "kosu", days: 127 }, free: "sahil" }),
    angler = spent({ work: { k: "balik", from: hm(9), to: hm(17), days: 127 }, sport: { k: "idman", days: 127 }, free: "kahve" }),
    work = (q: Record<string, number>): number => ["is", "sor", "teslim", "olta", "sat", "pazar", "vardiya"].reduce((s, k) => s + (q[k] ?? 0), 0);
  for (const q of [worker, idler, angler]) assert.ok(q.uyku > 6 && q.uyku < 9.5, `a night's sleep: ${q.uyku.toFixed(1)} hours`);
  assert.ok(work(worker) > 5.5, `works ${work(worker).toFixed(1)} hours a day`);
  assert.equal(work(idler), 0, "does not work who has said so");
  assert.ok(idler.kosu > 0.2, "runs");
  assert.ok((angler.olta ?? 0) > 3 && !angler.sor && !angler.teslim, "fishes and nothing else");
  assert.ok(angler.idman > 0.4, "trains");
});

test("nothing that has been taken on is left undone: no shift missed, no parcel late, no promise broken", () => {
  for (const seed of [11, 12, 13, 14]) {
    const w = friends(createWorld(seed, "Ada"));
    w.player.routine.invite = "git";
    pass(w, minuteOf(w) + 21 * DAY);
    assert.ok(!w.player.phone.msgs.some((q) => /Gelmedin, yerine|Süre doldu/.test(q.text)), `seed ${seed}: a job was let down`);
    assert.equal(w.player.done.missed ?? 0, 0, `seed ${seed}: somebody was left waiting`);
  }
});

test("a promise put off, called off or broken costs what it should, and one kept is remembered", () => {
  const fresh = (seed = 23): World => {
    const w = friends(createWorld(seed, "Ada"));
    while (todOf(minuteOf(w)) !== hm(11)) step(w);
    return w;
  };
  const rel = (w: World): number => w.npcs.find((n) => n.id === "songul")!.rel.player!,
    n = (w: World) => w.npcs.find((q) => q.id === "songul")!;
  // kept, unless it is she who writes that she cannot come after all
  let w = fresh(),
    came = 0;
  const at = slots(w, n(w), minuteOf(w) + 120, 1)[0],
    before = rel(w);
  for (let seed = 23; seed < 29; seed++) {
    w = fresh(seed);
    promise(w, n(w), at);
    assert.ok(agenda(w).some((e) => e.who === "songul" && e.m === at), "it stands in the agenda");
    handOver(w, true);
    while (minuteOf(w) < at + 120) step(w);
    if (w.player.phone.msgs.some((q) => q.from === "songul" && /Çıkamıyorum|Yetişemedim/.test(q.text))) continue;
    came++;
    assert.equal(w.player.done.kept, 1, `seed ${seed}`);
    assert.ok(rel(w) > before && wordOf(w.player) > 0);
  }
  assert.ok(came >= 3, `she came ${came} times out of 6`);
  // not kept, by somebody at the far end of the street; now and then it is she who writes that she cannot come after all
  for (let seed = 23; seed < 33; seed++) {
    w = fresh(seed);
    promise(w, n(w), at);
    Object.assign(w.player, { x: 110.5, y: 11.5 });
    while (minuteOf(w) < at + 150) step(w);
    if (!w.player.phone.msgs.some((q) => q.from === "songul" && /Çıkamıyorum|gelemi|kusura/i.test(q.text))) break;
  }
  assert.equal(w.player.done.missed, 1);
  assert.ok(rel(w) < before - 3 && wordOf(w.player) < 0);
  assert.ok(stoodUp(n(w), minuteOf(w)), "and there is no asking them again tomorrow");
  // called off in good time costs less than at the door, and less than not coming
  const off = (lead: number): number => {
    const v = fresh();
    promise(v, n(v), minuteOf(v) + lead);
    const was = rel(v);
    callOff(v, "songul");
    assert.equal(v.player.phone.meets.length, 0);
    return was - rel(v);
  };
  assert.ok(off(9 * 60) < off(60) && off(60) < 8);
  // put off: once is nothing much, again and again is
  w = fresh();
  const t = promise(w, n(w), minuteOf(w) + 5 * 60),
    times = laterTimes(w, t);
  assert.ok(times.length >= 2 && times.every((q) => q > t.m));
  let cost = rel(w);
  putOff(w, "songul", times.at(-1)!);
  const once = cost - rel(w);
  cost = rel(w);
  for (let k = 0; k < 4; k++) {
    const q = w.player.phone.meets.find((x) => x.who === "songul") ?? promise(w, n(w), minuteOf(w) + 5 * 60 + k * 30, false, k + 1);
    putOff(w, "songul", laterTimes(w, q).at(-1)!);
  }
  assert.ok(once <= 1.5 && cost - rel(w) > once * 3, `once ${once}, then ${cost - rel(w)}`);
});

test("another time can be asked for, and whoever is at work then says so and names one of their own", () => {
  const w = friends(createWorld(29, "Ada"));
  while (todOf(minuteOf(w)) !== hm(10)) step(w);
  const n = w.npcs.find((q) => q.id === "songul")!,
    m = minuteOf(w);
  text(w, "songul", "Yarın çay?", { kind: "davet", n: m + DAY, opts: [{ id: "gel", label: "Olur" }, { id: "karsi", label: "Başka zaman?" }, { id: "yok", label: "Kalsın" }], until: m + 600 });
  answer(w, w.player.phone.msgs.at(-1)!.id, "karsi");
  const ask = w.player.phone.msgs.at(-1)!;
  assert.equal(ask.kind, "zaman");
  const free = ask.opts!.map((o) => o.id).filter((id) => id.startsWith("t:"));
  assert.ok(free.length >= 2, "there are times to choose from");
  answer(w, ask.id, free[0]);
  const meet = w.player.phone.meets.find((t) => t.who === "songul"),
    back = w.player.phone.msgs.at(-1)!;
  assert.ok(meet ? !cannot(n, meet.m) : back.kind === "davet" && !cannot(n, back.n!), "either it is settled or a time comes back that suits them");
});

test("whoever has said they eat at home does the shopping for it, and cooks", () => {
  for (const seed of [2, 6]) {
    const w = createWorld(seed),
      p = w.player;
    Object.assign(p.routine, { food: "ev", work: { k: "yok", from: hm(9), to: hm(17), days: 0 } });
    p.money = 400;
    let cooked = 0,
      bought = 0,
      was = 0,
      had = p.inv.erzak ?? 0;
    handOver(w, true);
    for (let i = 0; i < 7 * DAY * TPM; i++) {
      step(w);
      const now = p.inv.erzak ?? 0;
      if (now > had) bought += now - had;
      had = now;
      if ((p.done.cooked ?? 0) > was) cooked++;
      was = p.done.cooked ?? 0;
    }
    assert.ok(bought >= 5, `seed ${seed}: brought home ${bought} meals in a week`);
    assert.ok(cooked >= 4, `seed ${seed}: cooked ${cooked} times in a week`);
  }
});

test("nobody goes hungry with money in the bank", () => {
  for (const seed of [2, 6]) {
    const w = createWorld(seed),
      p = w.player;
    p.routine.work.k = "yok";
    p.fin.bank = 900;
    p.money = 3;
    let worst = 0;
    pass(w, passTo(w, "hafta"), () => void (worst = Math.max(worst, p.hunger)));
    assert.ok(worst < 93 && p.hunger < 90, `seed ${seed}: hunger ${worst}`);
    assert.ok(p.fin.bank < 900 && p.fin.bank + p.money > 500, "some of it was drawn, and not all of it spent");
  }
});
test("the agenda says when an hour is spoken for; whoever minds it lets time go by and breaks no promise", () => {
  let said = 0,
    kept = 0;
  // a month each, until enough of them have shown an hour that is spoken for: four lives as a rule, and never more than a dozen
  for (let seed = 1; seed <= 12 && (seed <= 4 || said < 3 || kept < 20); seed++) {
    const w = createWorld(seed),
      p = w.player,
      g = beginPass(w, passTo(w, "ay"));
    p.routine.invite = "sor";
    Object.assign(p.routine.work, { k: "kapi", to: hm(20) }); // shifts and parcels all day, so that hours do get in each other's way
    while (minuteOf(w) < g.to && !w.over) {
      if (!passMinute(w, g).length) continue;
      for (const q of [...p.phone.msgs]) {
        if (q.mine || !q.opts || (q.until ?? 0) <= minuteOf(w)) continue;
        if (q.kind === "davet") {
          const why = clash(w, q.n!, q.from);
          if (why) said++;
          answer(w, q.id, why ? "yok" : "gel");
        }
      }
      w.fight = null;
      resumePass(w, g);
    }
    endPass(w);
    assert.equal(p.done.missed ?? 0, 0, `seed ${seed}`);
    kept += p.done.kept ?? 0;
  }
  assert.ok(said >= 3, `${said} clashes told`);
  assert.ok(kept >= 20, `${kept} promises kept`);
  // each kind of thing in the way is named
  const w = createWorld(3),
    p = w.player,
    at = (dayOf(minuteOf(w)) + 1) * DAY + hm(19);
  assert.equal(clash(w, at), "");
  promise(w, w.npcs.find((n) => n.id === "riza")!, at);
  assert.match(clash(w, at + 45), /Rıza Usta ile sözün var: yarın 19:00/);
  assert.equal(clash(w, at, "riza"), "");
  assert.equal(clash(w, at + 90), "");
  p.held = "vardiya";
  p.sleepUntil = minuteOf(w) + 180;
  assert.match(clash(w, minuteOf(w) + 60), /hâlâ vardiyadasın; 1\d:\d\d'[dt][ae] boşsun/);
  assert.equal(clash(w, minuteOf(w) + 240), "");
});
test("a second pair of eyes finds nothing that time went past without a word", () => {
  for (let seed = 1; seed <= KINDS.length; seed++) {
    const r = watchOver(seed, 8);
    assert.deepEqual(r.missed, [], `life ${seed} (${r.kind})`);
    assert.ok(r.stops <= r.seen * 2 + 6, `life ${seed} (${r.kind}): ${r.stops} stops for ${r.seen} things`);
  }
});

test("money that comes to an end in the middle of the night is told in the middle of the night", () => {
  // asleep where they stood, and somebody has been through their pockets
  const w = createWorld(16),
    p = w.player,
    at = 6 * DAY + hm(21);
  while (minuteOf(w) < at) {
    stepMany(w, 60 * TPM);
    Object.assign(p, { hunger: 20, energy: 80, sleepUntil: 0, seat: null, held: null });
    p.career.at = null;
    w.convo = w.fight = null;
  }
  Object.assign(p, { x: 20.5, y: 14.5, energy: 0, hunger: 20, money: 30, held: "kaldirim", sleepUntil: at + 300 });
  p.fin.bank = 0;
  const pass = beginPass(w, at + 11 * 60),
    stops: Stop[] = [];
  let gone = 0;
  while (minuteOf(w) < pass.to) {
    const had = p.money;
    const now = passMinute(w, pass);
    // whatever it is they wake up without
    if (!gone && !p.held) {
      gone = minuteOf(w);
      p.money = 3;
    } else if (gone && !stops.some((s) => /^Paran bitti/.test(s.text))) assert.ok(minuteOf(w) <= gone + 1 || now.some((s) => /^Paran bitti/.test(s.text)), `${had}: nothing was said at ${todOf(minuteOf(w))}`);
    stops.push(...now);
    if (now.length) resumePass(w, pass);
  }
  assert.ok(gone && todOf(gone) < hm(7), String(todOf(gone)));
  const said = stops.find((s) => /^Paran bitti/.test(s.text));
  assert.ok(said && said.k === "hal" && said.m <= gone + 1, JSON.stringify([gone, said]));
});

test("the story tells of what happened, in a few sentences, and of nothing else", () => {
  for (const seed of [2, 6, 19]) {
    const w = friends(createWorld(seed, "Ada")),
      money = w.player.money + w.player.fin.bank,
      { p } = pass(w, passTo(w, "hafta")),
      said = tell(w, p),
      now = w.player.money + w.player.fin.bank,
      came = Object.values(p.purse).reduce((s, v) => s + v, 0);
    assert.ok(said.length >= 2 && said.length <= 8, `${said.length} sentences`);
    for (const s of said) assert.ok(s.length < 260 && /[.!?"”]$/.test(s) && !/undefined|NaN|null/.test(s), s);
    assert.ok(Math.abs(now - money - came) < 0.02, `every lira is accounted for: ${now - money} against ${came}`);
    assert.match(said[0], /^Bir hafta geçti/);
  }
});

test("lives saved before there was a routine open, get one, and let time go by", () => {
  for (const v of [9, 10, 11]) {
    const w = decodeSave(readFileSync(new URL(`fixtures/life-v${v}.json`, import.meta.url), "utf8"));
    assert.deepEqual(w.player.routine, emptyRoutine(), `version ${v}`);
    if (w.fight || w.over) continue;
    const m = minuteOf(w);
    pass(w, passTo(w, "hafta"));
    assert.ok(w.over || minuteOf(w) >= m + 6 * DAY - 60);
  }
});
