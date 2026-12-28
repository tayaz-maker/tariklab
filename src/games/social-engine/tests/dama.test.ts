import test from "node:test";
import assert from "node:assert/strict";
import type { World } from "../core/types.ts";
import { DAY, TPM, dayOf, hm, minuteOf } from "../core/time.ts";
import { tl } from "../core/money.ts";
import { momentAct, momentView, ownToAnswer } from "../sim/work/career.ts";
import { createWorld } from "../sim/create.ts";
import { bekleme, binTaksi, cagir, damaPaper, damaWhy, durak, kareliAl, kareliBirak, kareliNear, kareliOf, kareliler, saati, soforOf, ucret, vazgec, yerler } from "../sim/street/dama.ts";
import { step, stepMany } from "../sim/engine.ts";
import { findTarget, interact } from "../sim/player.ts";
import { dismount, fits } from "../sim/street/wheels.ts";
import { DAMA, KARELI, SOFORLER, SOFORLER_PL, TARIFE, YOLLUK, YOLLUK_PL } from "../world/street/dama.ts";

function life(seed = 3, x = 60.5, y = 12.6, day = 20, tod = hm(11)): World {
  const w = createWorld(seed, "Deniz", undefined, true, {}),
    p = w.player;
  if (p.opening) p.opening.at = "";
  w.tick = (day * DAY + tod - 300) * TPM;
  minuteOf(w);
  w.weather = { kind: "clear", from: 0, to: 0 };
  Object.assign(p, { money: 400, x, y, hunger: 10, energy: 90 });
  p.fin.bank = 500;
  p.rent.due = p.phone.plan = p.career.next = 1e12;
  if (p.family) p.family.next = 1e12;
  stepMany(w, TPM);
  return w;
}
/** One is called until somebody comes: now and then nobody does. */
function call(w: World, id: string): string {
  let said = "";
  for (let i = 0; i < 20 && !w.taksi; i++) said = cagir(w, id);
  assert.ok(w.taksi, said);
  return said;
}
const until = (w: World, ok: () => boolean, minutes = 90): boolean => {
  for (let i = 0; i < minutes * TPM && !ok(); i++) {
    step(w);
    if (w.player.career.at && !w.player.career.at.id.startsWith("taksi:")) w.player.career.at = null;
  }
  return ok();
};

test("the fare is the one that was printed: 8,75, then 10, then 13, and after that it goes with everything else", () => {
  const at = (d: number): string => {
    const w = life(3, 60.5, 12.6, 20);
    w.tick = (d * DAY + hm(12) - 300) * TPM;
    return tl(ucret(minuteOf(w)));
  };
  assert.equal(at(5), "₺8,75");
  assert.equal(at(141), "₺8,75");
  assert.equal(at(143), "₺10");
  assert.equal(at(700), "₺10");
  assert.equal(at(863), "₺13");
  assert.ok(Number(at(2500).replace(/[₺.]/g, "").replace(",", ".")) > 60, at(2500));
  assert.deepEqual(TARIFE.map(([d]) => d), [0, 142, 862]);
});

test("a car is called, comes down the hill by itself, is got into and gets there, and the fare is all it takes", () => {
  for (const [seed, x, y, to] of [[3, 60.5, 12.6, "d1"], [4, 100, 24.4, "d0"], [5, 20, 26, "karakol"], [6, 112, 12.6, "ev"]] as const) {
    const w = life(seed, x, y),
      p = w.player,
      said = call(w, to);
    assert.match(said, /34 DMA \d\d/);
    const t = w.taksi!;
    assert.ok(until(w, () => w.taksi?.st === "bekler"), `${seed}: it comes`);
    assert.ok(minuteOf(w) <= t.son + 14, "about when it said");
    assert.ok(fits("araba", t.c.x, t.c.y), "at the kerb, not in a wall");
    assert.ok(w.toast?.text.includes(soforOf(t).plaka));
    // it is walked up to and there is a hand on the door
    Object.assign(p, { x: t.c.x, y: t.c.y + (y > 20 ? -1 : 1.1) });
    if (findTarget(w)?.id !== "taksi") Object.assign(p, { x: t.c.x, y: t.c.y + (y > 20 ? 1 : -1.1) });
    assert.equal(findTarget(w)?.id, "taksi", `${seed}: ${findTarget(w)?.label}`);
    const had = p.money;
    interact(w);
    if (p.career.at) momentAct(w, momentView(w)!.ways[0].id); // he has an opinion about the distance
    assert.equal(p.held, "taksi");
    t.oldu = 1; // nothing comes up on the way this time
    const from = p.x;
    assert.ok(until(w, () => p.held !== "taksi", 60), `${seed}: it arrives`);
    assert.ok(Math.abs(p.x - from) > 8 && Math.hypot(p.x - t.to[0], p.y - t.to[1]) < 4, `${seed}: there ${p.x.toFixed(1)},${p.y.toFixed(1)} for ${t.to}`);
    assert.ok(p.money <= had - ucret(minuteOf(w)) + 0.001 && p.energy > 80);
    assert.equal(p.dama!.n, 1);
    // and it goes home
    assert.ok(until(w, () => !w.taksi, 60), `${seed}: it is gone`);
  }
});

test("whoever calls and does not come is remembered; three times and nobody comes till tomorrow; whoever says so in time is not", () => {
  const w = life(),
    p = w.player;
  call(w, "d1");
  assert.equal(damaWhy(w), "bir tanesi zaten yolda");
  p.x = 20;
  assert.ok(until(w, () => w.taksi?.st === "bekler"));
  assert.ok(until(w, () => w.taksi?.st !== "bekler", 10), "six minutes, and it goes");
  assert.ok(p.dama!.puan < 4.4 && w.toast!.text.startsWith(soforOf(w.taksi!).ad));
  const poor = bekleme(w);
  for (let i = 0; i < 2; i++) {
    delete w.taksi;
    call(w, "d6");
    assert.ok(until(w, () => w.taksi?.st === "bekler"));
    assert.ok(until(w, () => w.taksi?.st !== "bekler", 10));
  }
  delete w.taksi;
  assert.match(damaWhy(w), /küs/);
  assert.ok(bekleme(w) >= poor);
  const v = life(7);
  call(v, "d1");
  assert.ok(vazgec(v).includes("Vazgeçtin"));
  assert.ok(v.player.dama!.puan > 4.3);
  assert.ok(until(v, () => !v.taksi, 45));
  // nowhere to go, no money, no line
  assert.match(cagir(v, "d3"), /Orası burası/);
  v.player.money = v.player.fin.bank = 0;
  assert.equal(damaWhy(v), "paran yetmiyor");
  v.player.phone.plan = 0;
  assert.equal(damaWhy(v), "hattın kapalı");
});

test("the hour, the rain and the evening are waited for", () => {
  const w = life(),
    at = (day: number, tod: number, rain = false): number => {
      w.tick = (day * DAY + tod - 300) * TPM;
      const m = minuteOf(w);
      w.weather = rain ? { kind: "rain", from: m - 60, to: m + 600 } : { kind: "clear", from: 0, to: 0 };
      return bekleme(w, m);
    };
  const quiet = at(21, hm(14));
  assert.ok(at(21, hm(18)) > quiet && at(21, hm(14), true) > quiet && at(24, hm(22)) > at(21, hm(22)));
});

/** Somebody in the back seat, with this come up. */
function riding(id: string, seed = 3): World {
  const w = life(seed, 60.5, 12.6, 20, id === "uyku" ? hm(23) : hm(14));
  call(w, "d1");
  assert.ok(until(w, () => w.taksi?.st === "bekler"));
  const t = w.taksi!;
  Object.assign(w.player, { x: t.c.x, y: t.c.y + 1 });
  if (id !== "kisa") {
    t.sordu = 1;
    binTaksi(w);
    assert.equal(w.player.held, "taksi");
    t.laf = 0;
  }
  w.player.career.at = { k: "un", id: `taksi:${id}`, m: minuteOf(w), what: id, step: 0, score: 1 };
  return w;
}
test("every one of the things that come up can be answered in every way, and each way leaves something", () => {
  for (const q of YOLLUK) for (let i = 0; i < q.ways.length; i++) {
    const w = riding(q.id, 3 + i),
      p = w.player,
      v = momentView(w)!;
    assert.ok(ownToAnswer(p.career.at!), "a driver waits for nobody but the passenger");
    assert.doesNotMatch([v.text, ...v.ways.map((x) => x.label)].join(" "), /[{}]|undefined/, q.id);
    assert.equal(v.ways.length, q.ways.length, `${q.id}: all of them can be afforded with four hundred`);
    const was = JSON.stringify([p.stats, p.money, p.dama!.puan, p.law, p.hunger, p.energy]),
      said = momentAct(w, String(i));
    assert.ok(said.length > 20 && !/[{}]|undefined/.test(said), said);
    assert.notEqual(JSON.stringify([p.stats, p.money, p.dama!.puan, p.law, p.hunger, p.energy]), was, `${q.id}/${i} leaves nothing`);
    assert.ok(!p.career.at);
    const out = /!indir/.test(q.ways[i][3]);
    if (out) assert.equal(p.held, null, `${q.id}/${i}: one gets out`);
    // whatever was said, nobody is left in a car that does not move
    assert.ok(until(w, () => p.held !== "taksi", 60), q.id);
    assert.ok(until(w, () => !w.taksi, 60), q.id);
  }
});
test("no cash in the pocket is asked after, and so is somebody the radio has described; the rest comes up in a third of the rides, once in two months", () => {
  const w = life();
  call(w, "d1");
  assert.ok(until(w, () => w.taksi?.st === "bekler"));
  Object.assign(w.player, { x: w.taksi!.c.x, y: w.taksi!.c.y + 1, money: 0 });
  w.taksi!.sordu = w.taksi!.oldu = 1;
  w.player.law.heat = 0;
  binTaksi(w);
  assert.ok(until(w, () => !!w.player.career.at, 60));
  assert.equal(w.player.career.at!.id, "taksi:kart");
  momentAct(w, "0");
  assert.ok(w.player.fin.bank < 500 && w.player.money >= 0);
  const seen: Record<string, number> = {};
  for (let s = 1; s <= 24; s++) {
    const v = life(s);
    v.player.fin.bank = 5000;
    for (let k = 0; k < 6; k++) {
      delete v.taksi;
      Object.assign(v.player, { x: 60.5, y: 12.6, held: null, sleepUntil: 0, money: 500 });
      v.player.law.heat = 0;
      call(v, "d5");
      until(v, () => v.taksi?.st === "bekler");
      Object.assign(v.player, { x: v.taksi!.c.x, y: v.taksi!.c.y + 1 });
      binTaksi(v);
      for (let i = 0; i < 60 * TPM && (v.player.held === "taksi" || v.player.career.at); i++) {
        const at = v.player.career.at;
        if (at?.id.startsWith("taksi:")) {
          seen[at.what!] = (seen[at.what!] ?? 0) + 1;
          momentAct(v, momentView(v)!.ways[0].id);
        } else if (at) v.player.career.at = null;
        step(v);
      }
      for (const q of YOLLUK) assert.ok((v.player.dama!.had[q.id] ?? 0) >= 0);
    }
  }
  const all = Object.values(seen).reduce((a, b) => a + b, 0);
  assert.ok(all > 144 * 0.15 && all < 144 * 0.6, `${all} in 144 rides: ${JSON.stringify(seen)}`);
  assert.ok(Object.keys(seen).length >= 4, JSON.stringify(seen));
});

test("a moped by the minute: the clock runs while it is out, stops when it is left, and somebody fetches the one that is forgotten", () => {
  const w = life(),
    p = w.player,
    q = kareliler(w)[2];
  assert.equal(kareliler(w).length, 4);
  for (const x of kareliler(w)) assert.ok(fits("scooter", x.x, x.y), `${x.x},${x.y}`);
  Object.assign(p, { x: q.x, y: q.y + 0.8 });
  assert.equal(kareliNear(w)?.id, q.id);
  const said = kareliAl(w, q.id);
  assert.ok(said.length > 20 && p.on !== null && kareliOf(w)!.id === p.on);
  p.career.at = null; // about the helmet
  assert.equal(kareliNear(w), null, "one at a time");
  stepMany(w, 12 * TPM);
  const { n, sum } = saati(w);
  assert.ok(n >= 12 && Math.abs(sum - (KARELI.acilis + n * KARELI.dakika)) < 0.2);
  assert.equal(kareliBirak(w), "Önce in.");
  dismount(w, true);
  const had = p.money;
  assert.match(kareliBirak(w), /dakika/);
  assert.ok(had - p.money >= sum - 0.01 && had - p.money < sum + 1.5);
  assert.equal(p.cars.length, 0);
  assert.equal(kareliler(w).filter((x) => x.var).length, 4, "and it is there for the next");
  // forgotten in the road
  Object.assign(p, { x: q.x, y: q.y + 0.8 });
  kareliAl(w, q.id);
  p.career.at = null;
  dismount(w, true);
  const before = p.money;
  for (let i = 0; i < 60 * TPM && kareliOf(w); i++) step(w);
  assert.ok(!kareliOf(w) && before - p.money > KARELI.ceza, "he fetches it, and that is not free");
  assert.ok(p.phone.msgs.some((x) => x.text.includes("Rasim")));
  // and in years that are only told nobody stands waiting
  const v = life(9);
  call(v, "d1");
  kareliler(v);
  Object.assign(v.player, { x: q.x, y: q.y + 0.8 });
  kareliAl(v, q.id);
  damaPaper(v);
  assert.ok(!v.taksi && !kareliOf(v));
});

test("the same life has the same rides, and one that is saved in the back seat goes on from there", () => {
  const go = (cut: boolean): string => {
    let w = life(11);
    call(w, "d6");
    until(w, () => w.taksi?.st === "bekler");
    Object.assign(w.player, { x: w.taksi!.c.x, y: w.taksi!.c.y + 1 });
    w.taksi!.sordu = 1;
    binTaksi(w);
    for (let i = 0; i < 40 * TPM; i++) {
      if (cut && i === 70) w = JSON.parse(JSON.stringify(w)) as World;
      if (w.player.career.at) momentAct(w, momentView(w)!.ways[0].id);
      step(w);
    }
    return JSON.stringify([w.player.x.toFixed(2), w.player.y.toFixed(2), w.player.money, w.player.dama, w.toast?.text, dayOf(minuteOf(w))]);
  };
  assert.equal(go(false), go(false));
  assert.equal(go(true), go(false));
});

test("every place it goes to can be driven to, and the words are whole", () => {
  const w = life();
  for (const q of yerler(w)) {
    const [x, y] = durak(q.at[0], q.at[1]);
    assert.ok(fits("araba", x, y) && Math.hypot(x - q.at[0], y - q.at[1]) < 9, `${q.id} ${x},${y}`);
  }
  const all = [...[...SOFORLER, ...SOFORLER_PL].flatMap((s) => [s.gel, ...s.yol, s.son, s.plaka, s.ad]), ...[...YOLLUK, ...YOLLUK_PL].flatMap((t) => [t.text, ...t.ways.flatMap((q) => [q[0], q[2], q[4] ?? ""])]), DAMA.slogan, DAMA.sloganPl, ...DAMA.yokPl, ...DAMA.geliyorPl, ...DAMA.yok, ...DAMA.geliyor, DAMA.gitti, DAMA.vazgec, DAMA.bin, ...KARELI.al, ...KARELI.birak, KARELI.unuttun, KARELI.uzak].filter(Boolean);
  assert.equal(new Set(all).size, all.length);
  for (const s of all) assert.ok(s.length < 260 && !/undefined| {2}/.test(s), s);
});

test("in another city it has that city's number, and in Warsaw another car with somebody else at the wheel", async () => {
  const { semtiGetir } = await import("../world/areas/index.ts"), { gec } = await import("../sim/gecis.ts");
  for (const [semt, no] of [["cankaya", /06 DMA \d\d/], ["konak", /35 DMA \d\d/], ["kadikoy", /34 DMA \d\d/], ["srodmiescie", /WA \d\d[A-Z]\d/]] as const) {
    await semtiGetir(semt);
    const w = life(8), p = w.player;
    p.done[`semt:${semt}`] = 1;
    gec(w, semt);
    const y = yerler(w).at(-1)!, said = call(w, y.id);
    assert.match(said, no, semt);
    assert.equal(w.taksi!.who >= 100, semt === "srodmiescie");
    assert.ok(until(w, () => w.taksi?.st === "bekler"), semt);
    assert.match(w.toast!.text, no);
  }
  // what comes up on the way there is of that place too, and each of its ways leads somewhere
  const w = life(8), p = w.player;
  p.done["semt:srodmiescie"] = 1;
  gec(w, "srodmiescie");
  call(w, yerler(w).at(-1)!.id);
  for (const q of YOLLUK_PL) for (const [i, way] of q.ways.entries()) {
    p.career.at = { k: "un", id: `taksi:${q.id}`, m: minuteOf(w), what: q.id, step: 0, score: 1 };
    const v = momentView(w)!, taksi = structuredClone(w.taksi);
    assert.ok(!/[{}]|undefined/.test(v.title + v.text + v.ways.map((x) => x.label).join()), v.text);
    assert.ok(momentAct(w, v.ways[i].id).length > 10, way[0]);
    Object.assign(p, { held: null, sleepUntil: 0 });
    w.taksi = taksi;
  }
});
