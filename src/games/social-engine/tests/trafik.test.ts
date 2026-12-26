// What the road sends to whoever drives (sim/street/trafik.ts): that a fine is for how one drove and never for one's luck, that it costs what the law says on the day
// one pays it, that a car somebody still owes for is not sold, that a car is looked at once in two years, and that a hired one goes back as it came or costs
// what it does not.
import test from "node:test";
import assert from "node:assert/strict";
import type { Wheels, World } from "../core/types.ts";
import { DAY, TPM, dayOf, hm, minuteOf } from "../core/time.ts";
import { createWorld } from "../sim/create.ts";
import { decodeSave, encodeSave } from "../sim/save.ts";
import { serviceAct, serviceView } from "../sim/services.ts";
import { DEPOZITO, HIZ, MUAYENE_TL, cezaOde, cezaSatir, cezaTl, cezaVar, cezalar, dolu, muayeneSon, trafikMinute, trafikOf } from "../sim/street/trafik.ts";
import { KINDS, advertise, faults, makeWheels, wheelsMinute } from "../sim/street/wheels.ts";
import { CEZA, GUNLUK, KUTU, KUTULAR, MUAYENE } from "../world/street/trafik.ts";

const go = (w: World, m: number): void => void (w.tick = (m - 300) * TPM);
const lost = (t: string): boolean => /[{}]|undefined|NaN/.test(t);
function driver(day = 60, tod = hm(12), how: Wheels["how"] = "own", k = "araba", seed = 5): [World, Wheels] {
  const w = createWorld(seed, "Ekin", undefined, true, { origin: "ogrenci", sex: "k", age: 30 }),
    p = w.player;
  if (p.opening) p.opening.at = "";
  go(w, day * DAY + tod);
  Object.assign(p, { money: 900, energy: 95, licence: { st: 3, at: 0 }, x: 60, y: 11.4 });
  p.fin.bank = 3000;
  for (const n of w.npcs) n.hidden = n.home;
  const c = makeWheels(w, k, 60, 11.4, how, { cond: 80, fuel: 1, tax: minuteOf(w) + 400 * DAY });
  p.cars = [c];
  p.on = c.id;
  return [w, c];
}
/** Past one of the two boxes, so fast. */
function past(w: World, c: Wheels, box: number, v: number): void {
  const k = KUTULAR[box];
  for (const dx of [-5, 5]) {
    Object.assign(c, { x: k.x + dx, y: k.y, v });
    trafikMinute(w, minuteOf(w));
    go(w, minuteOf(w) + 1);
  }
}
const written = (w: World): number => w.player.trafik?.ceza.length ?? 0;

test("one of the two boxes is empty, which one changes with the months, and whoever keeps to what is allowed is never written down", () => {
  const seen = new Set<number>();
  for (let d = 0; d < 400; d += 30) {
    const [w, c] = driver(d + 20);
    seen.add(dolu(w, minuteOf(w)));
    for (const box of [0, 1]) past(w, c, box, HIZ[0] - 0.05);
    assert.equal(written(w), 0);
    const full = dolu(w, minuteOf(w));
    past(w, c, 1 - full, 8.3);
    assert.equal(written(w), 0, "there is a sparrow in it");
    assert.equal(w.player.done.kutu, 1);
    past(w, c, full, 7.4);
    assert.equal(written(w), 1);
    assert.equal(w.player.trafik!.ceza[0].ne, "hiz");
    past(w, c, full, 8.3);
    assert.equal(written(w), 1, "once a day is enough");
    go(w, minuteOf(w) + DAY);
    if (dolu(w, minuteOf(w)) === full) {
      past(w, c, full, 8.3);
      assert.equal(w.player.trafik!.ceza[1].ne, "cok");
    }
  }
  assert.equal(seen.size, 2);
  // walking past it, or standing under it, is nothing
  const [w, c] = driver();
  w.player.on = null;
  c.v = 9;
  past(w, c, dolu(w, minuteOf(w)), 9);
  assert.equal(written(w), 0);
});

test("the letter comes within days, and costs three quarters for a fortnight, all of it for a month, and a twentieth more with every month after, up to twice as much", () => {
  const [w, c] = driver();
  past(w, c, dolu(w, minuteOf(w)), 7.4);
  w.player.on = null;
  const at = dayOf(minuteOf(w));
  assert.deepEqual(cezaSatir(w), [], "nothing has come yet");
  let d = 1;
  for (; d < 9 && !cezalar(w).length; d++) {
    go(w, (at + d) * DAY + hm(10, 20));
    trafikMinute(w, minuteOf(w));
  }
  assert.ok(d >= 3 && d <= 6, String(d));
  const q = cezalar(w)[0],
    came = q.son! - 15 * DAY,
    sms = w.player.phone.msgs.at(-1)!;
  assert.ok(sms.from === "trafik" && !lost(sms.text) && /çarşı içinde hız/i.test(sms.text), sms.text);
  const sum = CEZA.hiz.tl;
  for (const [after, want] of [[0, 0.75], [14, 0.75], [16, 1], [29, 1], [31, 1.05], [59, 1.05], [61, 1.1], [3650, 2]] as const) assert.equal(cezaTl(q, came + after * DAY), Math.round(sum * want), `${after} days after`);
  assert.equal(cezaSatir(w).length, 1);
  assert.ok(!lost(JSON.stringify(cezaSatir(w)).replace(/[{}]/g, "")));
  // paid, and gone; not paid twice
  const purse = w.player.money + w.player.fin.bank;
  assert.ok(!lost(cezaOde(w, q.id)));
  assert.equal(Math.round(purse - w.player.money - w.player.fin.bank), Math.round(sum * 0.75));
  assert.equal(cezaOde(w, q.id), "");
  assert.equal(cezalar(w).length, 0);
});

test("whoever does not pay has it taken from the account one morning, and whoever has nothing there is waited for", () => {
  for (const rich of [true, false]) {
    const [w, c] = driver();
    past(w, c, dolu(w, minuteOf(w)), 8.3);
    w.player.on = null;
    w.player.fin.bank = rich ? 5000 : 3;
    w.player.fin.sicil = 60;
    const at = dayOf(minuteOf(w));
    for (let d = 1; d < 160; d++) {
      go(w, (at + d) * DAY + hm(10, 20));
      trafikMinute(w, minuteOf(w));
    }
    const said = w.player.phone.msgs.filter((q) => q.from === "trafik").map((q) => q.text);
    assert.equal(said.length, 3, said.join(" | "));
    assert.ok(said.every((t) => !lost(t)) && w.player.fin.sicil < 60);
    if (rich) assert.ok(cezalar(w).length === 0 && w.player.fin.bank < 5000 - CEZA.cok.tl && w.player.fin.bank > 5000 - CEZA.cok.tl * 1.3);
    else assert.ok(cezalar(w).length === 1 && w.player.fin.bank === 3);
  }
  // on a day that goes by itself it is seen to at once
  const [w, c] = driver();
  Object.assign(w.player.routine, { on: true, pays: true });
  past(w, c, dolu(w, minuteOf(w)), 8.3);
  w.player.on = null;
  const at = dayOf(minuteOf(w));
  for (let d = 1; d < 9; d++) {
    go(w, (at + d) * DAY + hm(10, 20));
    trafikMinute(w, minuteOf(w));
  }
  assert.ok(w.player.done.ceza === 1 && cezalar(w).length === 0);
});

test("a car somebody owes for is neither sold nor advertised; a stolen one gets no letter but is looked for; for a hired one the letter comes to whoever hired it out", () => {
  const [w, c] = driver();
  past(w, c, dolu(w, minuteOf(w)), 8.3);
  go(w, (dayOf(minuteOf(w)) + 6) * DAY + hm(10, 20));
  trafikMinute(w, minuteOf(w));
  w.player.on = null;
  assert.ok(cezaVar(w, c));
  assert.equal(advertise(w, c.id, 1), KUTU.noter);
  Object.assign(w.player, { x: 117.5, y: 11 });
  Object.assign(c, { x: 116, y: 12.3, v: 0 });
  go(w, dayOf(minuteOf(w)) * DAY + hm(12));
  assert.equal(serviceAct(w, "galeri", "ver", 0), KUTU.noter);
  assert.equal(w.player.cars.length, 1);
  cezaOde(w, cezalar(w)[0].id);
  assert.notEqual(advertise(w, c.id, 1), KUTU.noter);
  // somebody else's
  const [s, k] = driver(60, hm(12), "stolen");
  k.iz = 0.4;
  past(s, k, dolu(s, minuteOf(s)), 8.3);
  assert.ok(written(s) === 0 && k.iz! > 0.5);
  const [h, r] = driver(60, hm(12), "rent", "scooter");
  past(h, r, dolu(h, minuteOf(h)), 7.4);
  go(h, (dayOf(minuteOf(h)) + 6) * DAY + hm(10, 20));
  trafikMinute(h, minuteOf(h));
  assert.equal(h.player.phone.msgs.at(-1)!.from, "kiralik");
  assert.ok(!lost(h.player.phone.msgs.at(-1)!.text));
});

test("a car is looked at once in two years: one is told ten days before, a policeman reads it off the window, and a tired one has a month to be mended", () => {
  const [w, c] = driver(),
    p = w.player,
    till = muayeneSon(w, c);
  assert.ok(till - minuteOf(w) >= 90 * DAY && till - minuteOf(w) <= 590 * DAY);
  assert.equal(muayeneSon(w, c), till, "said once");
  assert.ok(!faults(w, c).includes("muayene"));
  p.on = null;
  const said: number[] = [];
  for (let d = dayOf(minuteOf(w)); d <= dayOf(till) + 3; d++) {
    const n = p.phone.msgs.length;
    go(w, d * DAY + hm(9, 10));
    trafikMinute(w, minuteOf(w));
    if (p.phone.msgs.length > n) said.push(d);
  }
  assert.equal(said.length, 2, said.join());
  assert.ok(said[1] - said[0] === 10 && p.phone.msgs.slice(-2).every((q) => !lost(q.text)));
  go(w, till + 60);
  assert.ok(faults(w, c).includes("muayene"));
  // two wheels are left alone here
  const [s, k] = driver(60, hm(12), "own", "motor");
  k.mua = 5;
  assert.ok(!faults(s, k).includes("muayene"));
  // at the lot: good for two years, or for a month
  for (const cond of [80, 40]) {
    go(w, (dayOf(till) + 1) * DAY + hm(12));
    Object.assign(c, { x: 116, y: 12.3, cond, mua: till });
    Object.assign(p, { x: 117.5, y: 11, held: null, sleepUntil: 0, money: 900 });
    const group = serviceView(w, "galeri").groups.find((g) => g.title === MUAYENE.baslik)!;
    assert.ok(group && !group.actions[0].off);
    assert.ok(!lost(serviceAct(w, "galeri", "muayene", 0)));
    assert.equal(Math.round(900 - p.money), MUAYENE_TL);
    assert.equal(Math.round((c.mua! - minuteOf(w)) / DAY), cond === 80 ? 730 : 30);
  }
});

test("a hatchback for a day: a licence and a deposit; back as it was it costs the day, with a new scratch a little more, and whoever is still in it pays for another", () => {
  const at = (w: World): void => void Object.assign(w.player, { x: 117.5, y: 11, on: null, held: null, sleepUntil: 0 });
  const [w] = driver(),
    p = w.player;
  p.cars = [];
  at(w);
  p.licence.st = 0;
  assert.equal(serviceAct(w, "galeri", "arabakira", 0), GUNLUK.ehliyet);
  p.licence.st = 3;
  const purse = p.money + p.fin.bank;
  assert.ok(!lost(serviceAct(w, "galeri", "arabakira", 0)));
  const c = p.cars[0];
  assert.ok(c.how === "rent" && c.k === "araba" && c.until === minuteOf(w) + DAY);
  assert.equal(Math.round(purse - p.money - p.fin.bank), KINDS.araba.hire + DEPOZITO);
  assert.ok(serviceView(w, "galeri").groups.some((g) => g.actions.some((a) => a.id === "arabageri" && !a.off)));
  const copy = encodeSave(w);
  assert.ok(!lost(serviceAct(w, "galeri", "arabageri", 0)));
  assert.equal(Math.round(purse - p.money - p.fin.bank), KINDS.araba.hire, "the deposit is back");
  assert.equal(p.cars.length, 0);
  // scratched, more scratched, ruined: never cheaper
  let last = 0;
  for (const cond of [75, 60, 45, 20, 5]) {
    const q = decodeSave(copy)!;
    q.player.cars[0].cond = cond;
    const before = q.player.money + q.player.fin.bank;
    assert.ok(!lost(serviceAct(q, "galeri", "arabageri", 0)));
    const cost = DEPOZITO - (q.player.money + q.player.fin.bank - before);
    assert.ok(cost >= last && (cond < 70 || cost === 0), `${cond}: ${cost}`);
    last = cost;
  }
  assert.ok(last > DEPOZITO, "a ruin costs more than what was left for it");
  // the day is over: on the road one more is written down, otherwise he takes it
  for (const riding of [true, false]) {
    const q = decodeSave(copy)!,
      k = q.player.cars[0];
    q.player.on = riding ? k.id : null;
    q.player.money = 500;
    go(q, k.until! + 1);
    wheelsMinute(q, minuteOf(q));
    if (riding) assert.ok(q.player.cars.length === 1 && q.player.cars[0].until! > minuteOf(q) && q.player.money === 500 - KINDS.araba.hire);
    else assert.ok(q.player.cars.length === 0 && q.player.money === 500 + DEPOZITO);
    assert.ok(!lost(q.player.phone.msgs.at(-1)!.text) && q.player.phone.msgs.at(-1)!.from === "galeri");
  }
});

test("nothing that is said has a hole in it, and an older life opens with nothing written against it", () => {
  const all: string[] = [];
  const walk = (v: unknown): void => {
    if (typeof v === "string") all.push(v);
    else if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === "object") Object.values(v).forEach(walk);
  };
  walk([KUTU, MUAYENE, GUNLUK, CEZA, KUTULAR]);
  assert.equal(new Set(all.filter((t) => t.length > 20)).size, all.filter((t) => t.length > 20).length);
  for (const t of all) for (const [, k] of t.matchAll(/\{(\w+)\}/g)) assert.ok(["gun", "yer", "ne", "tl", "arac", "foto", "dep", "ek"].includes(k), t);
  const [w, c] = driver();
  past(w, c, dolu(w, minuteOf(w)), 8.3);
  const q = decodeSave(encodeSave(w))!;
  assert.deepEqual(q.player.trafik, w.player.trafik);
  delete q.player.trafik;
  delete q.player.cars[0].mua;
  const old = decodeSave(encodeSave(q))!;
  go(old, 61 * DAY + hm(9, 10));
  trafikMinute(old, minuteOf(old));
  assert.ok(old.player.cars[0].mua! > minuteOf(old) + 80 * DAY && trafikOf(old).ceza.length === 0);
});
