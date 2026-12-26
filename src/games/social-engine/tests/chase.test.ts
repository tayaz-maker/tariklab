import test from "node:test";
import assert from "node:assert/strict";
import type { Wheels, World } from "../core/types.ts";
import { DAY, TPM, dayOf, hm, minuteOf } from "../core/time.ts";
import { createWorld } from "../sim/create.ts";
import { omurOf } from "../sim/body/fate.ts";
import { step } from "../sim/engine.ts";
import { ROADS_OUT, canDuck, chaseNow, duck, duckOdds, pullOver, pursue, sightline } from "../sim/crime/chase.ts";
import { findTarget, interact, talkChoose } from "../sim/player.ts";
import { fits, makeWheels, mount, roadAct } from "../sim/street/wheels.ts";
import { H, W, isOpen, roomAt, venueAt } from "../world/map.ts";
import { AFTER, CAUGHT, GONE, LOOK, WHY } from "../world/crime/chase.ts";

/** A world on an afternoon with the player where they are put, on foot or at the wheel, and nobody about to ask them anything. */
function life(at: [number, number], k = "", opt: { seed?: number; tod?: number; heat?: number; more?: Partial<Wheels>; empty?: boolean } = {}): World {
  const w = createWorld(opt.seed ?? 5, "Deniz", undefined, true, {}),
    p = w.player;
  w.tick = (40 * DAY + (opt.tod ?? hm(15)) - 300) * TPM;
  w.weather = { kind: "clear", from: 0, to: 0 };
  Object.assign(p, { x: at[0], y: at[1], money: 3000, hunger: 10, energy: 90 });
  p.fin.bank = 5000;
  p.law.heat = opt.heat ?? 0;
  p.career.next = 1e9;
  if (p.family) p.family.next = 1e9;
  p.rent.due = 1e9;
  if (opt.empty !== false) w.npcs.forEach((n) => (n.hidden = "away"));
  if (k) {
    p.cars.push(makeWheels(w, k, at[0], at[1], "own", { tax: 1e9, ...opt.more }));
    p.licence = { st: 3, at: 0 };
    Object.assign(omurOf(w).f, { kask: 1, kemer: 1 }); // whoever has neither is asked about it first (fate.test.ts)
    assert.equal(mount(w, p.cars[0].id), "");
  }
  return w;
}
const ticks = (w: World, n: number, each?: () => void): void => {
  for (let i = 0; i < n && w.chase; i++) {
    each?.();
    step(w);
  }
};
/** Put them out of anybody's sight and keep them there. */
const hidden = (w: World): void => {
  for (const u of w.chase!.units) Object.assign(u, { x: 20.5, y: 11.5, v: 0, to: [20.5, 11.5] });
};

test("they come along a road from a street away, and never leave the ground they keep to", () => {
  let cars = 0,
    legs = 0;
  for (let s = 1; s <= 24; s++) {
    const on = s % 2 === 0,
      w = life(s % 3 ? [70, 11.6] : [92, 20], on ? "scooter" : "", { seed: s, heat: 60 });
    assert.ok(pursue(w, "gaz"));
    const u0 = w.chase!.units[0],
      far = Math.hypot(u0.x - w.player.x, u0.y - w.player.y);
    assert.ok(far > 5, `seed ${s}: out of thin air, ${far.toFixed(1)} away`);
    let i = 0;
    ticks(w, 70 * TPM, () => {
      // round and round, faster than they can close in
      const a = (i++ / 60) * Math.PI;
      w.player.mx = Math.cos(a);
      w.player.my = Math.sin(a);
      w.chase!.near = 0;
      for (const u of w.chase!.units) {
        if (u.k === "ekip") cars++;
        else legs++;
        const cx = Math.floor(u.x),
          cy = Math.floor(u.y);
        assert.ok(u.k === "ekip" ? fits("araba", u.x, u.y) || fits("araba", cx + 0.5, cy + 0.5) : isOpen(cx, cy) && roomAt(cx, cy) === 0, `seed ${s}: ${u.k} at ${u.x.toFixed(2)}, ${u.y.toFixed(2)}`);
      }
    });
    if (w.chase) assert.ok(w.chase.units.length <= 5, `seed ${s}: ${w.chase.units.length} of them`);
  }
  assert.ok(cars > 5000 && legs > 500, `${cars} on wheels, ${legs} on foot`);
});

test("whoever stays where they are has a hand on their shoulder; the hand asks, and either answer ends it", () => {
  for (const [k, say] of [["", "yol:teslim"], ["", "yol:masal"], ["araba", "yol:teslim"], ["scooter", "yol:masal"]]) {
    const w = life([70, 11.6], k);
    pursue(w, "gaz", true);
    for (let i = 0; i < 60 * TPM && !w.convo; i++) step(w);
    assert.ok(w.convo, `${k || "on foot"}: nobody came`);
    assert.ok(w.chase, "until something is said it is not over");
    const was = w.player.money + w.player.fin.bank;
    assert.ok(w.convo!.opts.some((o) => o.id === say));
    talkChoose(w, say);
    assert.equal(w.chase, null);
    const paid = was - (w.player.money + w.player.fin.bank);
    assert.ok(paid > 0 || w.player.held, `${k} ${say}: ${paid}`);
    assert.ok(w.player.law.charges.length >= (say === "yol:teslim" ? 1 : 0));
  }
});

test("whoever stops by themselves pays about a third of it and has nothing written down", () => {
  const paid = (stop: boolean): number => {
    const w = life([70, 11.6], "araba"),
      had = w.player.money + w.player.fin.bank;
    pursue(w, "gaz", true);
    if (stop) assert.match(pullOver(w), /Ceza ₺/);
    else {
      for (let i = 0; i < 60 * TPM && !w.convo; i++) step(w);
      talkChoose(w, "yol:teslim");
    }
    assert.equal(w.player.law.charges.length, stop ? 0 : 1);
    assert.equal(!!w.player.cars[0].towed, !stop, "the car is towed from whoever had to be stopped");
    return had - w.player.money - w.player.fin.bank;
  };
  const a = paid(true),
    b = paid(false);
  assert.ok(a > 0 && b > a * 2.4 && b < a * 3.4, `₺${a} against ₺${b}`);
  // with a car that is somebody else's there is no such thing as a fine
  const w = life([70, 11.6], "araba", { more: { how: "stolen" } });
  pursue(w, "gaz");
  pullOver(w);
  assert.ok(w.player.held === "nezaret" || w.player.held === "tutuklu", String(w.player.held));
  assert.equal(w.player.cars.length, 0, "and it goes back to whoever had it");
});

test("out of sight for long enough and one is let be; longer the more they want one", () => {
  const time = (heat: number): number => {
    const w = life([100, 20], "", { heat });
    pursue(w, "gaz");
    let n = 0;
    ticks(w, 60 * TPM, () => {
      hidden(w);
      n++;
    });
    assert.equal(w.chase, null);
    assert.equal(w.player.done.kacti, 1);
    assert.ok(Object.values(GONE).flat().includes(w.toast!.text), w.toast!.text);
    assert.ok(w.player.law.heat > heat, "and is wanted a little more");
    return n / TPM;
  };
  const [calm, warm, hot] = [time(0), time(45), time(85)];
  assert.ok(calm > 9 && calm < 19 && warm > calm + 3 && hot > warm + 2, `${calm}, ${warm}, ${hot} s`);
});

test("behind walls nobody is seen; across an open square everybody is", () => {
  assert.ok(sightline(60, 11.5, 70, 11.5), "along the street");
  assert.ok(!sightline(70, 11.5, 70, 2), "through the houses");
  const w = life([70, 11.6]);
  pursue(w, "gaz");
  Object.assign(w.chase!.units[0], { x: 63, y: 11.5, v: 0 });
  step(w);
  assert.ok(w.chase!.seen);
  Object.assign(w.player, { x: 66.5, y: 3.5 });
  Object.assign(w.chase!.units[0], { x: 60, y: 11.5, v: 0 });
  step(w);
  assert.ok(!w.chase!.seen && chaseNow(w)!.part > 0);
});

test("dark, rain and a crowd each make one harder to see", () => {
  /** How far away one of them has to be before they lose sight of somebody in the street. */
  const reach = (w: World): number => {
    let d = 6; // nearer than that somebody steps out of the car
    for (; d < 14; d += 0.25) {
      Object.assign(w.chase!.units[0], { x: w.player.x - d, y: w.player.y, v: 0, to: null });
      w.chase!.lost = 0;
      step(w);
      if (!w.chase || !w.chase.seen) break;
      w.chase.near = 0;
    }
    return d;
  };
  const at = (tod: number, set?: (w: World) => void): number => {
    const w = life([74, 11.6], "", { tod });
    pursue(w, "gaz");
    set?.(w);
    return reach(w);
  };
  const day = at(hm(13)),
    night = at(hm(23)),
    rain = at(hm(13), (w) => (w.weather = { kind: "rain", from: 0, to: 1e9 })),
    crowd = at(hm(13), (w) => w.npcs.slice(0, 4).forEach((n, i) => Object.assign(n, { hidden: null, x: w.player.x + 0.6 * (i - 1.5), y: w.player.y + 0.8, path: [], pi: 0 })));
  assert.ok(night < day * 0.8 && rain < day * 0.93 && crowd < day * 0.75, `day ${day}, night ${night}, rain ${rain}, crowd ${crowd}`);
});

test("one's own nose is asked once, and only while nobody is looking", () => {
  const w = life([100, 20]);
  pursue(w, "gaz");
  Object.assign(w.chase!.units[0], { x: 95, y: 20, v: 0 });
  step(w);
  assert.ok(!canDuck(w) && duck(w) === "");
  hidden(w);
  for (let i = 0; i < 16; i++) {
    hidden(w);
    step(w);
  }
  assert.ok(canDuck(w));
  const t = findTarget(w);
  assert.equal(t?.id, "dal");
  assert.ok(t!.label.includes(`%${Math.round(duckOdds(w) * 100)}`));
  interact(w);
  assert.ok([LOOK.dal, LOOK.kopek].includes(w.toast!.text), w.toast!.text);
  assert.ok(!canDuck(w) && findTarget(w)?.id !== "dal");
});

test("a door they saw one go through is looked into; one they did not is a door", () => {
  const at = [...Array(W * H).keys()].map((i): [number, number] => [(i % W) + 0.5, Math.floor(i / W) + 0.5]).find(([x, y]) => isOpen(Math.floor(x), Math.floor(y)) && venueAt(x, y)?.name === "Has Fırın")!;
  let asked = 0,
    held = 0;
  for (let s = 1; s <= 30; s++) for (const saw of [true, false]) {
    const w = life(at, "", { seed: s });
    assert.ok(roomAt(Math.floor(w.player.x), Math.floor(w.player.y)) !== 0, "the counter is inside");
    pursue(w, "gaz");
    Object.assign(w.chase!, saw ? { seen: true, lost: 0 } : { seen: false, lost: 100 });
    ticks(w, 40 * TPM, () => {
      if (w.convo) w.chase = null;
    });
    if (!saw) assert.equal(w.convo, null, `seed ${s}: nobody saw that door`);
    else {
      asked++;
      if (w.convo) held++;
    }
  }
  assert.ok(held > 3 && held < asked, `${held} of ${asked} were picked out between the shelves`);
});

test("three roads lead out of it, for whoever has wheels: an hour and a half away and home again", () => {
  for (const r of ROADS_OUT) {
    const cell = [...Array(W * H).keys()].map((i) => [(i % W) + 0.5, Math.floor(i / W) + 0.5]).find(([x, y]) => r.in(x, y) && fits("scooter", x, y));
    assert.ok(cell, `${r.name}: nothing can drive there`);
    const w = life(cell as [number, number], "scooter");
    pursue(w, "gaz");
    hidden(w);
    w.chase!.seen = false;
    const fuel = w.player.cars[0].fuel;
    step(w);
    assert.equal(w.chase, null, r.name);
    assert.equal(w.player.held, "kacis");
    assert.equal(w.toast!.text, AFTER.cikti.replace("{yol}", r.name));
    assert.ok(w.player.cars[0].fuel < fuel);
    for (let i = 0; i < 100 * TPM && w.player.held; i++) step(w);
    assert.equal(w.player.held, null);
    assert.match(w.toast!.text, /Döndün/);
  }
  // on foot it is only the end of the pavement
  const w = life([118.7, 11]);
  pursue(w, "gaz");
  hidden(w);
  step(w);
  assert.ok(w.chase && w.player.held === null);
});

test("a number they have read is a letter in the morning; on somebody else's car it is the car they look for", () => {
  const flee = (more: Partial<Wheels>, read = 40): World => {
    const w = life([100, 20], "scooter", { more });
    pursue(w, "gaz");
    w.chase!.read = read;
    ticks(w, 60 * TPM, () => hidden(w));
    assert.equal(w.chase, null);
    return w;
  };
  const w = flee({});
  assert.ok(w.player.law.plaka);
  const had = w.player.money + w.player.fin.bank,
    day = dayOf(minuteOf(w));
  while (minuteOf(w) < (day + 1) * DAY + hm(10, 30)) {
    if (w.player.career.at) w.player.career.at = null;
    step(w);
  }
  assert.equal(w.player.law.plaka, undefined);
  assert.ok(w.player.phone.msgs.some((q) => q.from === "karakol" && /Plaka tespitiyle/.test(q.text)));
  assert.ok(had - w.player.money - w.player.fin.bank > 100);
  assert.equal(w.player.law.charges.filter((r) => r.k === "kacma").length, 1);
  assert.equal(flee({}, 3).player.law.plaka, undefined, "nobody can read a number at that distance");
  const s = flee({ how: "stolen", iz: 0.2 });
  assert.equal(s.player.law.plaka, undefined);
  assert.equal(s.player.cars[0].iz, 1);
  // the scooter's owner is asked about it, and has nothing to hire out for a while
  const r = flee({ how: "rent", until: 1e9 });
  while (minuteOf(r) < (day + 1) * DAY + hm(10, 30)) {
    if (r.player.career.at) r.player.career.at = null;
    step(r);
  }
  assert.ok(!r.player.cars.some((c) => c.how === "rent"));
  assert.match(roadAct(r, "kiralik", "kirala:scooter"), /Rasim/);
});

test("the same life is chased the same way, also from the middle of a saved one", () => {
  const go = (cut: boolean): string => {
    let w = life([92, 20], "motor", { seed: 11, heat: 50, empty: false });
    pursue(w, "gaz");
    for (let i = 0; i < 40 * TPM; i++) {
      if (cut && i === 300) w = JSON.parse(JSON.stringify(w)) as World;
      w.player.mx = Math.cos(i / 90);
      w.player.my = Math.sin(i / 90);
      if (w.convo) break;
      step(w);
    }
    return JSON.stringify([w.chase, w.player.x, w.player.y, w.rng2, w.player.law.heat]);
  };
  assert.equal(go(false), go(false));
  assert.equal(go(true), go(false));
});

test("nobody is after somebody who is asleep, in a fight, in a cell or in a year that is only told", () => {
  const w = life([70, 11.6]);
  w.player.sleepUntil = minuteOf(w) + 100;
  assert.equal(pursue(w, "gaz"), false);
  w.player.sleepUntil = 0;
  assert.ok(pursue(w, "gaz"));
  assert.equal(pursue(w, "gaz"), false, "one at a time");
  w.player.held = "nezaret";
  step(w);
  assert.equal(w.chase, null);
});

test("what is said about it is whole", () => {
  const all = [...Object.values(WHY), ...Object.values(LOOK), ...Object.values(CAUGHT).flat(), ...Object.values(GONE).flat(), ...Object.values(AFTER).flat()];
  for (const q of all) {
    assert.ok(q.length > 12 && q.length < 210, q);
    assert.doesNotMatch(q.replace(/\{(yer|yol|tl|arac)\}/g, "X"), /[{}]|undefined| {2}/, q);
  }
  assert.equal(new Set(all).size, all.length);
});
