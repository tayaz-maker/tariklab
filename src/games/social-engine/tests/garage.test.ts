import test from "node:test";
import assert from "node:assert/strict";
import type { Wheels, World } from "../core/types.ts";
import { DAY, TPM, dateOf, dayOf, dowOf, hm, minuteOf, todOf } from "../core/time.ts";
import { agenda } from "../sim/time/agenda.ts";
import { createWorld } from "../sim/create.ts";
import { omurOf } from "../sim/body/fate.ts";
import { step } from "../sim/engine.ts";
import { DOOR_RENT, PLATE, ROOM, SHELF, garageAct, garageView, meetDay, meetNow, partsPrice } from "../sim/street/garage.ts";
import { pursue } from "../sim/crime/chase.ts";
import { findTarget } from "../sim/player.ts";
import { BIG } from "../sim/crime/shade.ts";
import { KINDS, MODS, dismount, faults, makeWheels, mount, reclaim, showOf, spec, worthOf } from "../sim/street/wheels.ts";
import { SERVICES } from "../world/map.ts";
import { COLOURS, DOORS, MEET, NOISE, RIDE, SHOP, SHOWN, STANDERS, TURNS, WORK } from "../world/street/garage.ts";

const SHOPDOOR: [number, number] = [67, 7.4],
  HILL: [number, number] = [84, 7.4];
/** A world with something of the player's by one of the doors. */
function life(at: [number, number], k = "araba", more: Partial<Wheels> = {}, opt: { seed?: number; tod?: number; day?: number } = {}): [World, Wheels] {
  const w = createWorld(opt.seed ?? 5, "Deniz", undefined, true, {}),
    p = w.player;
  w.tick = ((opt.day ?? 40) * DAY + (opt.tod ?? hm(11)) - 300) * TPM;
  w.weather = { kind: "clear", from: 0, to: 0 };
  Object.assign(p, { x: at[0], y: at[1], money: 9000, hunger: 10, energy: 90 });
  p.career.next = 1e9;
  if (p.family) p.family.next = 1e9;
  p.rent.due = 1e9;
  p.phone.plan = 1e9;
  p.licence = { st: 3, at: 0 };
  Object.assign(omurOf(w).f, { kask: 1, kemer: 1 }); // whoever has neither is asked about it first (fate.test.ts)
  const c = makeWheels(w, k, at[0], at[1], "own", { tax: 1e9, col: 3, cond: 90, ...more });
  p.cars.push(c);
  return [w, c];
}
const run = (w: World, minutes: number): void => {
  for (let i = 0; i < minutes * TPM; i++) {
    if (w.player.career.at) w.player.career.at = null;
    if (w.convo) w.convo = null;
    Object.assign(w.player, { hunger: 10, energy: 90 });
    step(w);
  }
};
const acts = (w: World, svc: string): { id: string; label: string; off?: string }[] => garageView(w, svc).groups.flatMap((g) => g.actions);

test("a colour takes five hours: the car is with the master meanwhile, and nobody else's business", () => {
  const [w, c] = life(SHOPDOOR);
  mount(w, c.id);
  assert.equal(acts(w, "kaporta").find((a) => a.id === "boya:3")!.off, "zaten bu renk");
  const had = w.player.money;
  assert.match(garageAct(w, "kaporta", "boya:5"), /Selami Usta anahtarı aldı/);
  assert.ok(w.player.money < had);
  assert.equal(w.player.on, null, "the player is on foot");
  assert.ok(c.usta && c.towed && c.col === 3);
  assert.match(reclaim(w), /^Yediemin/, "it is not at the station");
  assert.ok(agenda(w, 7).some((q) => q.id === `usta:${c.id}`));
  run(w, 5 * 60 + 6);
  assert.ok(!c.usta && !c.towed);
  assert.equal(c.col, 5);
  assert.ok(Math.hypot(c.x - SHOPDOOR[0], c.y - SHOPDOOR[1]) < 6, "and it stands by his door");
  assert.ok(w.player.phone.msgs.some((q) => q.from === "usta" && /Mor/.test(q.text)));
  // brought at closing time it is ready the next morning
  const [v, d] = life(SHOPDOOR, "araba", {}, { tod: hm(21) });
  garageAct(v, "kaporta", "boya:1");
  assert.equal(todOf(d.usta!.until), hm(10));
  assert.equal(dayOf(d.usta!.until), 41);
});

test("everything that can be put on a machine does what it says, once, and only on what it fits", () => {
  for (const k of Object.keys(KINDS)) {
    const two = !!KINDS[k].two;
    for (const [id, q] of Object.entries(MODS)) {
      const [w, c] = life(SHOPDOOR, k),
        may = two ? !!q.two : !!q.four,
        was = { ...spec(c) },
        show = showOf(c),
        offered = acts(w, "kaporta").find((a) => a.id === `tak:${id}`);
      assert.equal(!!offered, may, `${id} on ${k}`);
      if (!may) {
        assert.equal(garageAct(w, "kaporta", `tak:${id}`), "Bu ona takılmıyor.");
        continue;
      }
      garageAct(w, "kaporta", `tak:${id}`);
      run(w, 3 * 60 + 6);
      assert.ok(c.mod?.includes(id), `${id} on ${k}`);
      const now = spec(c);
      assert.equal(showOf(c), show + q.show);
      for (const what of ["top", "acc", "turn"] as const) assert.ok(q[what] ? now[what] > was[what] : now[what] === was[what], `${id}: ${what}`);
      assert.ok(now.top <= was.top * 1.1 && now.acc <= was.acc * 1.2, "a workshop is not a rocket base");
      assert.equal(garageAct(w, "kaporta", `tak:${id}`), "Takılı zaten.");
      assert.ok(WORK[id].bitti && w.player.phone.msgs.some((m) => m.from === "usta" && m.text.includes(WORK[id].bitti)), id);
    }
  }
  assert.deepEqual(Object.keys(WORK).sort(), Object.keys(MODS).sort());
  assert.deepEqual({ ...KINDS.araba }, { ...spec(life(SHOPDOOR)[1]) }, "what leaves the works is what it was");
});

test("a car of somebody else's: a colour and a plate cool it down, a shelf takes it apart; there is no living in it", () => {
  const [w, c] = life(SHOPDOOR, "araba", { how: "stolen" });
  mount(w, c.id);
  assert.ok(faults(w, c).includes("calinti"));
  const hot = partsPrice(c);
  assert.ok(acts(w, "kaporta").some((a) => a.id === "plaka"));
  garageAct(w, "kaporta", "plaka");
  assert.ok((c.iz ?? 1) < 0.5 && !faults(w, c).includes("calinti"), "nobody at the roadside knows it by its number any more");
  const cool = partsPrice(c);
  assert.ok(cool > hot && cool <= worthOf(c) * 0.13 && hot > worthOf(c) * 0.06, `₺${hot} then ₺${cool} of ₺${worthOf(c)}`);
  assert.ok(cool - hot < PLATE, "a plate does not pay for itself on the shelf");
  const had = w.player.money;
  garageAct(w, "kaporta", "parca");
  // a small sum is money, a large one goes into the tin (sim/crime/shade.ts)
  assert.equal(w.player.money - had + (w.player.golge?.kirli ?? 0), cool);
  assert.equal(w.player.golge?.kirli ?? 0, cool > BIG ? cool : 0);
  assert.equal(w.player.cars.length, 0);
  assert.equal(w.player.on, null);
  // one a fortnight
  w.player.cars.push(makeWheels(w, "motor", SHOPDOOR[0], SHOPDOOR[1], "stolen", { cond: 80 }));
  assert.equal(garageAct(w, "kaporta", "parca"), SHOP.dolu);
  assert.ok(acts(w, "kaporta").find((a) => a.id === "parca")!.off);
  w.tick += SHELF * TPM;
  assert.match(garageAct(w, "kaporta", "parca"), /₺/);
  // one's own is not taken apart, and a stranger gets no plate
  const [v] = life(SHOPDOOR);
  v.player.law.racon = 0;
  assert.match(garageAct(v, "kaporta", "parca"), /Kendi arabanı mı/);
  assert.equal(garageAct(v, "kaporta", "plaka"), SHOP.plakaYok);
  assert.equal(v.player.cars.length, 1);
  // with time alone it is forgotten too, only slowly
  const [t, d] = life(HILL, "araba", { how: "stolen", garaj: true, towed: true });
  t.player.garaj = { until: 1e9 };
  run(t, DAY * 2);
  assert.ok(d.iz! < 1 && d.iz! > 0.95);
});

test("a hired scooter, a shut door and an empty pocket get nothing done", () => {
  const [w] = life(SHOPDOOR, "scooter", { how: "rent", until: 1e9 });
  assert.equal(garageAct(w, "kaporta", "boya:1"), SHOP.kirala);
  assert.equal(acts(w, "kaporta").length, 0);
  const [n] = life(SHOPDOOR, "araba", {}, { tod: hm(23) });
  assert.equal(garageAct(n, "kaporta", "boya:1"), SHOP.kapali);
  assert.equal(garageView(n, "kaporta").closed, SHOP.kapali);
  const [e, c] = life(SHOPDOOR);
  e.player.money = 5;
  e.player.fin.bank = 0;
  for (const id of ["boya:1", "tak:neon"]) garageAct(e, "kaporta", id);
  assert.ok(!c.usta && e.player.money === 5);
  const [f] = life([20, 11.6]);
  Object.assign(f.player, { x: SHOPDOOR[0], y: SHOPDOOR[1] });
  assert.equal(garageAct(f, "kaporta", "boya:1"), SHOP.bos, "the car is at the other end of the district");
});

test("a door on the hill: three inside, by the month; whoever stops paying finds them in the street", () => {
  const [w, c] = life(HILL),
    p = w.player;
  assert.equal(garageAct(w, "garaj", "sok"), "Kapı kilitli.");
  const had = p.money;
  assert.equal(garageAct(w, "garaj", "tut"), DOORS.tut);
  assert.equal(had - p.money, DOOR_RENT);
  mount(w, c.id);
  assert.equal(findTarget(w)?.id, "garaj");
  assert.equal(garageAct(w, "garaj", "sok"), DOORS.girdi);
  assert.ok(c.garaj && c.towed && p.on === null);
  for (let i = 0; i < ROOM; i++) p.cars.push(makeWheels(w, "scooter", HILL[0], HILL[1], "own", { tax: 1e9 }));
  assert.deepEqual([garageAct(w, "garaj", "sok"), garageAct(w, "garaj", "sok"), garageAct(w, "garaj", "sok")], [DOORS.girdi, DOORS.girdi, DOORS.dolu]);
  assert.match(garageAct(w, "garaj", "birak"), /Önce/);
  assert.match(reclaim(w), /^Yediemin/);
  assert.match(garageAct(w, "garaj", `cikar:${c.id}`), /güneşe çıktı/);
  assert.ok(!c.garaj && !c.towed && Math.hypot(c.x - HILL[0], c.y - HILL[1]) < 6);
  assert.equal(mount(w, c.id), "");
  dismount(w, true);
  // the month is up and there is nothing to take it from
  p.money = 0;
  p.fin.bank = 0;
  p.garaj!.until = minuteOf(w);
  run(w, DAY);
  assert.equal(p.garaj, null);
  assert.ok(p.cars.every((q) => !q.garaj && !q.towed));
  assert.ok(p.phone.msgs.some((q) => q.from === "garaj" && q.text === DOORS.attilar));
});

test("a shutter pulled down ends a pursuit, unless they are looking at it", () => {
  const [w, c] = life(HILL);
  w.player.garaj = { until: 1e9 };
  mount(w, c.id);
  pursue(w, "gaz");
  w.chase!.seen = true;
  assert.equal(garageAct(w, "garaj", "sok"), DOORS.goruyorlar);
  assert.ok(w.chase);
  w.chase!.seen = false;
  for (const u of w.chase!.units) Object.assign(u, { x: 20.5, y: 11.5, v: 0 });
  assert.equal(garageAct(w, "garaj", "sok"), DOORS.girdiSiren);
  step(w);
  assert.equal(w.chase, null);
  assert.ok(c.garaj);
});

test("the last Saturday of the month, every month, from ten until one", () => {
  const seen = new Map<string, number>();
  for (let d = 0; d < 365 * 9; d++) if (meetDay(d)) {
    assert.equal(dowOf(d * DAY), 5);
    const q = dateOf(d * DAY);
    seen.set(`${q.y}-${q.mo}`, (seen.get(`${q.y}-${q.mo}`) ?? 0) + 1);
    assert.deepEqual([hm(21, 59), hm(22), hm(23, 59), DAY, DAY + hm(0, 59), DAY + hm(1)].map((m) => meetNow(d * DAY + m)), [false, true, true, true, true, false]);
  }
  assert.ok(seen.size >= 107 && [...seen.values()].every((n) => n === 1), `${seen.size} months`);
});

test("the night on the quay: everything once, to whoever has what it asks for", () => {
  let day = 40;
  while (!meetDay(day)) day++;
  const quay = SERVICES.find((s) => s.id === "bulusma")!,
    full: Partial<Wheels> = { mod: ["jant", "ses", "egzoz", "neon"] };
  let won = 0,
    lost = 0;
  for (let s = 1; s <= 24; s++) {
    const [w] = life([quay.x, quay.y], "araba", full, { seed: s, day, tod: hm(22, 30) }),
      p = w.player,
      had = [p.money, p.stats.moral, p.stats.itibar];
    assert.equal(findTarget(w)?.kind === "svc" || findTarget(w)?.kind === "wheels", true);
    for (const q of TURNS) {
      const said = garageAct(w, "bulusma", `gece:${q.id}`);
      assert.ok(said.includes(q.way[2]) || said.includes(q.way[4] ?? "—"), said);
      if (q.way[1] && said.includes("Tutmadı")) lost++;
      else if (q.way[1]) won++;
      assert.match(garageAct(w, "bulusma", `gece:${q.id}`), /Bu gece oldu/);
    }
    assert.ok(acts(w, "bulusma").every((a) => a.off));
    assert.ok(had[0] - p.money <= 15 && p.stats.moral - had[1] <= 30 && Math.abs(p.stats.itibar - had[2]) <= 6, "a good night, not a fortune");
  }
  assert.ok(won > 15 && lost > 15, `${won} against ${lost}`);
  // on foot there is company and tea, and on any other night there is nobody
  const [w] = life([quay.x, quay.y], "araba", {}, { day, tod: hm(22, 30) });
  w.player.cars = [];
  assert.deepEqual(acts(w, "bulusma").filter((a) => !a.off).map((a) => a.id), ["gece:muhabbet", "gece:cay"]);
  const [n] = life([quay.x, quay.y], "araba", full, { day: day + 1, tod: hm(22, 30) });
  assert.equal(garageAct(n, "bulusma", "gece:cay"), "");
  assert.notEqual(findTarget(n)?.id, "bulusma");
  assert.ok(garageView(n, "bulusma").closed);
});

test("whoever has a car is told of the night, and has it in the agenda; whoever has none hears it in the street", () => {
  let day = 40;
  while (!meetDay(day)) day++;
  for (const own of [true, false]) {
    const [w] = life([30, 20], "scooter", {}, { day, tod: hm(17, 50) });
    if (!own) w.player.cars = [];
    assert.equal(agenda(w, 14).some((q) => q.id === "bulusma"), own);
    run(w, 20);
    assert.ok(w.feed.some((q) => q.text === MEET.duyuru));
    assert.equal(w.player.phone.msgs.some((q) => q.from === "baris" && q.text === MEET.davet), own);
  }
});

test("what people turn round for gets one known, and asked out; what they hear at night costs a little, once a night", () => {
  const drive = (mod: string[], tod: number, until: number): World => {
    const [w, c] = life([20, 11.6], "araba", { mod }, { tod });
    mount(w, c.id);
    w.npcs.forEach((n) => (n.hidden = "away"));
    while (todOf(minuteOf(w)) !== until) {
      if (w.player.career.at) w.player.career.at = null;
      if (w.convo) w.convo = null;
      Object.assign(c, { x: 20, y: 11.6, a: 0, v: 3, fuel: 1 });
      Object.assign(w.player, { mx: 1, my: 0, x: 20, y: 11.6 });
      step(w);
    }
    return w;
  };
  const known = (mod: string[]): number => drive(mod, hm(20, 40), hm(21, 10)).player.stats.taninirlik;
  assert.ok(known(["jant", "neon"]) > known([]) + 0.2 && known(["jant", "neon"]) < known([]) + 1);
  const name = (mod: string[]): number => drive(mod, hm(23, 30), hm(0, 40)).player.stats.itibar;
  assert.ok(name([]) - name(["egzoz", "ses"]) > 1 && name([]) - name(["egzoz", "ses"]) < 1.5, "once, however long one drives");
  assert.ok(NOISE.includes(drive(["egzoz"], hm(23, 30), hm(23, 36)).toast!.text));
  // the young ones ask after it
  const asked = (mod: string[], lives: number): number => {
    let n = 0;
    for (let s = 1; s <= lives; s++) {
      const [w] = life([20, 11.6], "araba", { mod }, { seed: s, tod: hm(9) });
      for (const id of ["deniz", "baris", "cansu", "aylin"]) {
        w.npcs.find((q) => q.id === id)!.rel.player = 40;
        w.player.phone.who.push(id);
      }
      for (let d = 0; d < 3 && !n; d++) run(w, DAY);
      n += w.player.phone.msgs.filter((q) => q.kind === "davet" && RIDE.some((r) => q.text.startsWith(r.slice(0, 12)))).length;
    }
    return n;
  };
  assert.equal(asked([], 3), 0);
  assert.ok(asked(["jant", "neon"], 30) > 0);
});

test("what is said about it is whole, and what stands on the quay stands on the quay", () => {
  const all = [...Object.values(SHOP).flat(), ...Object.values(DOORS), ...Object.values(MEET), ...NOISE, ...RIDE, ...Object.values(WORK).flatMap((q) => [q.not, q.bitti]), ...TURNS.flatMap((q) => [q.label, q.not, q.way[2], q.way[4] ?? ""].filter(Boolean))];
  for (const q of all) {
    assert.ok(q.length > 5 && q.length < 200, q);
    assert.doesNotMatch(q.replace(/\{(renk|saat|arac|tl|a)\}/g, "X"), /[{}]|undefined| {2}/, q);
  }
  assert.equal(new Set(all).size, all.length);
  assert.equal(COLOURS.length, 6);
  for (const q of [...SHOWN, ...STANDERS]) assert.ok(q.x > 100 && q.x < 119 && q.y > 23 && q.y < 27);
});
