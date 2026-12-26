import test from "node:test";
import assert from "node:assert/strict";
import type { Npc, World } from "../core/types.ts";
import { DAY, START_MIN, TPM, dowOf, hm, minuteOf } from "../core/time.ts";
import { createWorld } from "../sim/create.ts";
import { step, stepMany } from "../sim/engine.ts";
import { serviceAct, serviceView } from "../sim/services.ts";
import { findTarget, interact, talkChoose, talkEnd, talkStart } from "../sim/player.ts";
import { AID, BATH, COOKED, GROCERY_MAX, GROCERY_MEALS, GROCERY_PRICE, MARKET_HAND, PITCH, canHelpAtMarket, marketOpen } from "../sim/street/selvili.ts";
import { GAS_BILL, catchFlu, hasFlu, usesStove } from "../sim/time/winter.ts";
import { walkTo } from "../sim/time/autopilot.ts";
import { nextRide, TRAM_STOPS } from "../sim/street/tram.ts";
import { BUILDINGS, SERVICES, SPOTS, T, areaName, comfortOf, homeOfTier, homeSpots, isOpen, tileAt, venueAt } from "../world/map.ts";
import { PEOPLE } from "../world/people.ts";
import { BIO, OWN } from "../world/lines.ts";
import { FLOORS, STYLES, WALLS } from "../render/buildings.ts";

const setClock = (w: World, day: number, tod: number): void => {
  w.tick = (day * DAY + tod - START_MIN) * TPM;
};
// Day 7 of the game is Tuesday 25 April 2017, day 8 a Wednesday, day 272 15 January 2018 (a Monday).
const TUE = 7,
  WED = 8,
  JAN_15 = 272;
const NEW = ["kadir", "gulsum", "necdet", "bayram", "zeliha", "kamil", "erkan", "feride", "baris"];
const npc = (w: World, id: string): Npc => w.npcs.find((n) => n.id === id)!;
const settled = (n: Npc): boolean => !n.hidden && n.pi >= n.path.length;

test("Selvili on the map: its buildings, painted façades and rooms, its places, its people", () => {
  for (const id of ["firin", "hamam", "muhtar", "lale", "selvi", "cinar", "han"]) {
    const b = BUILDINGS.find((q) => q.id === id)!;
    assert.ok(b && b.x0 >= 84, `${id} stands past the mosque`);
    assert.ok(STYLES[id], `${id} has a façade of its own`);
  }
  // every room has its floor and walls, or the 3D view cannot be built (it fell back to 2D once for want of these)
  for (const b of BUILDINGS.filter((q) => q.venue)) assert.ok(FLOORS[b.id] && WALLS[b.id], `${b.id} has floor and wall colours`);
  assert.equal(venueAt(86.5, 5.5)?.id, "firin", "the bakery can be walked into");
  assert.equal(areaName(95, 17), "Selvili Pazaryeri");
  assert.equal(areaName(112, 18), "Selvili Halı Saha");
  assert.equal(areaName(100, 11), "Pazar Caddesi");
  assert.equal(areaName(84, 5), "Selvi Yokuşu");
  assert.equal(areaName(100, 25), "Selvili Rıhtımı");
  assert.equal(tileAt(112, 18), T.GRASS);
  for (const id of ["hamam", "muhtar", "halisaha"]) assert.ok(SERVICES.some((s) => s.id === id), `${id} counter`);
  assert.equal(Object.values(SPOTS).filter((s) => s.t === "pazar").length, 9);
  assert.equal(Object.values(SPOTS).filter((s) => s.t === "pitch").length, 8);
  for (const id of ["home.cook", "fener.cook", "poyraz.cook"]) assert.ok(isOpen(SPOTS[id].cx, SPOTS[id].cy), `${id} by the stove`);
  for (const id of NEW) {
    const p = PEOPLE.find((q) => q.id === id)!;
    assert.ok(p, id);
    assert.equal(BIO[id].length, 3);
    assert.equal(OWN[id].length, 3);
  }
  // the tram runs on to Selvili
  assert.deepEqual(TRAM_STOPS.slice(-2).map((s) => s.name), ["Pazaryeri", "Selvili"]);
  const r = nextRide(TUE * DAY + hm(10), 0, TRAM_STOPS.length - 1)!;
  assert.ok(r.m1 - r.m0 > 25 && r.m1 - r.m0 < 45, `Martı to Selvili takes ${r.m1 - r.m0} minutes`);
});

test("the Tuesday market: the traders are at their stalls on Tuesday and nowhere near them on Wednesday", () => {
  const atStalls = (day: number): string[] => {
    const w = createWorld(71);
    setClock(w, day, hm(6));
    stepMany(w, 5 * 60 * TPM);
    return ["bayram", "zeliha", "kamil"].filter((id) => npc(w, id).act.type === "work" && settled(npc(w, id)));
  };
  assert.equal(dowOf(TUE * DAY), 1);
  assert.ok(marketOpen(TUE * DAY + hm(11)) && !marketOpen(WED * DAY + hm(11)) && !marketOpen(TUE * DAY + hm(19)));
  assert.deepEqual(atStalls(TUE), ["bayram", "zeliha", "kamil"]);
  assert.deepEqual(atStalls(WED), []);
  // the market draws shoppers who spend at it, and the street is told when it sets up
  // (one Tuesday is luck: whoever turns left at a corner buys fish; eight of them are a market)
  const took = [70, 71, 72, 73, 74, 75, 76, 77].map((seed) => {
    const w = createWorld(seed);
    setClock(w, TUE, hm(7));
    stepMany(w, 8 * 60 * TPM);
    assert.ok(w.feed.some((f) => /Salı pazarı kuruldu/.test(f.text)));
    return w.tills.pazar ?? 0;
  });
  assert.ok(took.every((v) => v > 0) && took.reduce((s, v) => s + v, 0) / took.length > 45, `the stalls took ₺${took.join(", ₺")}`);
});

test("groceries from the market or the corner shop, cooked at home: a week's meals for less than two at the lokanta", () => {
  const w = createWorld(73);
  const p = w.player;
  setClock(w, TUE, hm(6));
  stepMany(w, 5 * 60 * TPM);
  const bayram = npc(w, "bayram");
  [p.x, p.y] = [bayram.x, bayram.y + 1];
  assert.ok(talkStart(w, "bayram"));
  const opt = w.convo!.opts.find((o) => o.id === "erzak")!;
  assert.match(opt.label, /pazar erzakı/);
  p.money = 100;
  assert.ok(talkChoose(w, "erzak"));
  assert.equal(p.money, 100 - GROCERY_PRICE.pazar);
  assert.equal(p.inv.erzak, GROCERY_MEALS);
  // the cupboard holds three weeks at most
  assert.ok(talkChoose(w, "erzak") && talkChoose(w, "erzak"));
  assert.equal(p.inv.erzak, GROCERY_MAX);
  assert.ok(talkChoose(w, "erzak"));
  assert.equal(p.inv.erzak, GROCERY_MAX);
  assert.match(w.convo!.text, /Dolabın dolu/);
  talkEnd(w);
  assert.ok(GROCERY_PRICE.pazar < GROCERY_PRICE.bakkal && GROCERY_PRICE.bakkal / GROCERY_MEALS < 14 / 2, "cheaper than the lokanta's dish");
  // home, to the stove
  const cook = SPOTS[homeSpots("marti").cook];
  [p.x, p.y] = [cook.x, cook.y];
  p.hunger = 80;
  assert.equal(findTarget(w)?.kind, "cook");
  assert.match(findTarget(w)!.label, /21 öğünlük/);
  assert.ok(interact(w));
  assert.equal(p.hunger, 80 + COOKED.hunger);
  assert.equal(p.inv.erzak, GROCERY_MAX - 1);
  assert.equal(p.held, "yemek");
  stepMany(w, (COOKED.minutes + 1) * TPM);
  assert.equal(p.held, null);
  // nothing to cook with: no prompt at the stove
  p.inv.erzak = 0;
  delete p.inv.erzak;
  assert.notEqual(findTarget(w)?.kind, "cook");
  // the corner shop sells the same any day, dearer
  const shop = createWorld(74);
  setClock(shop, WED, hm(7));
  stepMany(shop, 90 * TPM);
  const hatice = npc(shop, "hatice");
  // she opens at half past seven; give her the few minutes the walk over may take
  for (let i = 0; i < 60 && hatice.act.type !== "work"; i++) stepMany(shop, TPM);
  assert.equal(hatice.act.type, "work");
  [shop.player.x, shop.player.y] = [hatice.x, hatice.y + 1];
  assert.ok(talkStart(shop, "hatice"));
  shop.player.money = 50;
  assert.ok(talkChoose(shop, "erzak"));
  assert.equal(shop.player.money, 50 - GROCERY_PRICE.bakkal);
});

test("the bath-house warms you through, lifts you, and sweats a flu out a day sooner", () => {
  const w = createWorld(75);
  const p = w.player;
  setClock(w, JAN_15, hm(7));
  assert.match(serviceAct(w, "hamam", "yikan", 0), /kapalı/);
  setClock(w, JAN_15, hm(10));
  p.money = 100;
  p.cold = 70;
  const mood = p.stats.moral,
    m = minuteOf(w);
  catchFlu(w, m, "Test.");
  const flu = p.body.flu!;
  assert.match(serviceAct(w, "hamam", "kese", 0), /keseyi/);
  assert.equal(p.money, 100 - BATH.kese.price);
  assert.equal(p.cold, 0);
  assert.ok(p.stats.moral >= mood + BATH.kese.moral - 0.01);
  assert.equal(p.body.flu, flu - DAY);
  assert.equal(p.held, "hamam");
  stepMany(w, (BATH.kese.minutes + 1) * TPM);
  assert.equal(p.held, null);
  assert.ok(hasFlu(p, minuteOf(w)), "a day sooner, not cured outright");
  p.money = 10;
  assert.match(serviceAct(w, "hamam", "yikan", 0), /paran yetmiyor/);
  assert.equal(serviceView(w, "hamam").groups[0].actions[0].off, "paran yetmiyor");
});

test("the headman: a weekly word over tea, cash help for the hard-up once a month, coal once a winter for a cold stove", () => {
  const w = createWorld(76);
  const p = w.player;
  setClock(w, TUE, hm(8));
  assert.match(serviceAct(w, "muhtar", "cay", 0), /09:00/);
  setClock(w, TUE, hm(10));
  const pull = p.stats.nufuz;
  assert.match(serviceAct(w, "muhtar", "cay", 0), /iki çay/);
  assert.ok(p.stats.nufuz > pull);
  assert.match(serviceAct(w, "muhtar", "cay", 0), /Bu hafta/);
  // help goes to those who need it
  p.money = 850;
  assert.match(serviceAct(w, "muhtar", "yardim", 0), /eli dar/);
  p.money = 120;
  p.fin.bank = 0;
  assert.match(serviceAct(w, "muhtar", "yardim", 0), /nakit yardım/);
  assert.equal(p.money, 120 + AID.cash);
  p.money = 120;
  assert.match(serviceAct(w, "muhtar", "yardim", 0), /bu ayın/i);
  assert.equal(p.money, 120);
  setClock(w, TUE + 28, hm(10)); // the Tuesday four weeks on falls in May
  assert.match(serviceAct(w, "muhtar", "yardim", 0), /nakit yardım/);
  // coal: in the heating season, for a stove, for the poor, once a winter
  assert.match(serviceAct(w, "muhtar", "komur", 0), /kasımla/);
  setClock(w, JAN_15, hm(10));
  p.coal = 0;
  p.money = 100;
  assert.match(serviceAct(w, "muhtar", "komur", 0), /kömür yardımı listesine/);
  assert.equal(p.coal, AID.coal);
  assert.match(serviceAct(w, "muhtar", "komur", 0), /Bu kışın/);
  assert.equal(p.coal, AID.coal);
  p.home.tier = 2;
  setClock(w, JAN_15 + 365, hm(10));
  assert.match(serviceAct(w, "muhtar", "komur", 0), /sobalı/);
});

test("five-a-side under the floodlights: evenings only, not on snow, tiring and good for you; neighbours play too", () => {
  const w = createWorld(77);
  const p = w.player;
  setClock(w, TUE, hm(15));
  assert.match(serviceAct(w, "halisaha", "mac", 0), /akşam/);
  setClock(w, TUE, hm(19));
  p.money = 50;
  p.energy = 20;
  assert.match(serviceAct(w, "halisaha", "mac", 0), /dinlen/);
  p.energy = 90;
  const strength = p.stats.guc,
    mood = p.stats.moral;
  assert.match(serviceAct(w, "halisaha", "mac", 0), /koştun|kaleye/);
  assert.equal(p.money, 50 - PITCH.price);
  assert.equal(p.energy, 90 - PITCH.energy);
  assert.ok(p.stats.guc > strength && p.stats.moral > mood);
  assert.equal(p.held, "halisaha");
  assert.equal(areaName(p.x, p.y), "Selvili Halı Saha", "out on the pitch");
  const coming = w.npcs.filter((n) => n.act.type === "play" || n.goal?.type === "play"),
    busy = ["sleep", "work", "workHidden", "eat", "homeMeal", "waitFerry", "waitTram", "ride"],
    about = w.npcs.filter((n) => n.hobbies.includes("halisaha") && n.hidden !== "away" && (coming.includes(n) || (!busy.includes(n.act.type) && !busy.includes(n.goal?.type ?? ""))));
  assert.ok(coming.length >= Math.min(2, about.length) && coming.length >= 1, `the regulars who are about come over (${coming.map((n) => n.id).join(", ")} of ${about.map((n) => n.id).join(", ")})`);
  assert.ok(coming.every((n) => n.hobbies.includes("halisaha")));
  stepMany(w, (PITCH.minutes + 1) * TPM);
  assert.equal(p.held, null);
  // snow on the pitch
  setClock(w, JAN_15, hm(19));
  w.weather = { kind: "rain", from: 0, to: JAN_15 * DAY + DAY };
  assert.match(serviceAct(w, "halisaha", "mac", 0), /karla/);
  // a week of evenings: the young men with the habit turn up and run about
  const town = createWorld(78);
  const seen = new Set<string>();
  let moved = 0;
  const last: Record<string, [number, number]> = {};
  for (let i = 0; i < 7 * DAY; i += 5) {
    stepMany(town, 5 * TPM);
    for (const n of town.npcs)
      // (someone still walking over, round the netting from the flats to the south, is not on the pitch yet)
      if (n.act.type === "play" || (n.goal?.type === "play" && n.x > 106 && n.y > 14 && n.y < 21.5)) {
        seen.add(n.id);
        assert.ok(n.x >= 105 && n.x <= 119 && n.y >= 13 && n.y <= 23, `${n.id} plays on the pitch (${n.x.toFixed(1)}, ${n.y.toFixed(1)})`);
        if (last[n.id] && Math.hypot(n.x - last[n.id][0], n.y - last[n.id][1]) > 0.5) moved++;
        last[n.id] = [n.x, n.y];
      }
  }
  assert.ok(seen.size >= 3, `players over a week: ${[...seen].join(", ")}`);
  assert.ok(moved > 10, "and they run about rather than stand");
  assert.ok((town.tills.saha ?? 0) >= 15 * 3);
});

test("the new neighbours keep their days: the baker bakes at dawn, the headman keeps office hours, the courier walks his round", () => {
  const w = createWorld(79);
  setClock(w, WED, hm(4));
  const seen: Record<string, Set<string>> = {};
  for (let i = 0; i < DAY; i += 5) {
    stepMany(w, 5 * TPM);
    const tod = (minuteOf(w) % DAY) / 60;
    for (const id of ["kadir", "necdet", "baris", "gulsum"]) {
      const n = npc(w, id);
      (seen[id] ??= new Set()).add(n.act.type);
      if (id === "kadir" && tod >= 7 && tod < 13 && n.act.type === "work") assert.ok(venueAt(n.x, n.y)?.id === "firin", "the baker at his counter");
      if (id === "necdet" && n.act.type === "work") assert.ok(tod >= 9 && tod < 17.5, `the headman works office hours (${tod})`);
    }
  }
  assert.ok(seen.kadir.has("work") && seen.necdet.has("work") && seen.gulsum.has("work"));
  assert.ok(seen.baris.has("patrol"), "the courier on his round");
  // and nobody new wanders into the sea or a wall
  for (const n of w.npcs.filter((q) => NEW.includes(q.id) && !q.hidden)) assert.ok(tileAt(Math.floor(n.x), Math.floor(n.y)) !== T.SEA);
  for (let i = 0; i < 10; i++) step(w);
});

test("a flat in Selvili: rented at the estate agent's, a real door in Lale Apartmanı, your own bed and stove, a gas bill", () => {
  const w = createWorld(85);
  const p = w.player;
  p.money = 20000;
  stepMany(w, (hm(10) - START_MIN) * TPM); // Tuesday 18 April, the agent is open
  const offer = serviceView(w, "emlak").groups.find((g) => g.title === "Kiralık")!;
  assert.ok(offer.actions.some((a) => a.id === "tasin:4" && /Lale/.test(a.label)));
  assert.match(serviceAct(w, "emlak", "tasin:4", 0), /Lale Apartmanı/);
  assert.equal(p.home.rent, 1450);
  assert.equal(homeOfTier(p.home.tier), "lale");
  assert.equal(comfortOf(p.home.tier), comfortOf(2), "as comfortable as the sea-view 2+1");
  const lale = BUILDINGS.find((b) => b.id === "lale")!;
  // a long walk east, then in at the door; the bed and the stove are yours
  p.x = lale.door!.out[0] + 0.5;
  p.y = lale.door!.out[1] + 1.5;
  assert.ok(walkTo(w, lale.door!.in[0] + 0.5, lale.door!.in[1] - 0.5, 600), "the new flat opens");
  assert.equal(venueAt(p.x, p.y)?.id, "lale");
  const bed = SPOTS[homeSpots("lale").bed];
  assert.ok(walkTo(w, bed.x + 0.6, bed.y + 1.0, 800));
  assert.equal(findTarget(w)?.id, "lale.bed");
  p.inv.erzak = 7;
  const stove = SPOTS[homeSpots("lale").cook];
  assert.ok(walkTo(w, stove.x, stove.y, 800));
  assert.equal(findTarget(w)?.kind, "cook");
  // the old flat in Martı no longer lets you in
  const marti = BUILDINGS.find((b) => b.id === "marti")!;
  p.x = marti.door!.out[0] + 0.5;
  p.y = marti.door!.out[1] + 1.5;
  assert.ok(!walkTo(w, marti.door!.in[0] + 0.5, marti.door!.in[1] - 0.5, 400), "the old flat is locked");
  // a gas boiler, billed like the 2+1's
  assert.ok(!usesStove(p));
  p.fin.bank = 1000;
  setClock(w, 227, hm(8, 58)); // 1 December 2017
  stepMany(w, 3 * TPM);
  assert.equal(p.fin.bank, 1000 - GAS_BILL[2]);
});

test("a morning's work at the Tuesday market: a trader takes on a hand before ten, once a day, for forty lira", () => {
  const w = createWorld(86);
  const p = w.player;
  setClock(w, TUE, hm(6));
  for (let i = 0; i < 4 * 60 && !(npc(w, "bayram").act.type === "work" && settled(npc(w, "bayram"))); i++) stepMany(w, TPM);
  const bayram = npc(w, "bayram");
  assert.equal(bayram.act.type, "work");
  assert.ok(minuteOf(w) % DAY < hm(10), "the trader is set up before ten");
  [p.x, p.y] = [bayram.x, bayram.y + 1];
  assert.ok(talkStart(w, "bayram"));
  assert.ok(w.convo!.opts.some((o) => o.id === "pazarIs"));
  const money = p.money,
    m = minuteOf(w);
  p.energy = 80;
  assert.ok(talkChoose(w, "pazarIs"));
  assert.equal(p.held, "pazar");
  assert.equal(p.sleepUntil, m + MARKET_HAND.minutes);
  assert.equal(p.money, money + MARKET_HAND.pay);
  assert.equal(p.energy, 80 - MARKET_HAND.energy);
  assert.ok(w.feed.some((f) => /Salı pazarında/.test(f.text)));
  stepMany(w, (MARKET_HAND.minutes + 1) * TPM);
  assert.equal(p.held, null);
  // not twice in a day, and not on a Wednesday
  [p.x, p.y] = [bayram.x, bayram.y + 1];
  if (talkStart(w, "bayram")) assert.ok(!w.convo!.opts.some((o) => o.id === "pazarIs"));
  talkEnd(w);
  assert.ok(!canHelpAtMarket(bayram, WED * DAY + hm(8)) && !canHelpAtMarket(bayram, TUE * DAY + hm(11)) && canHelpAtMarket(bayram, TUE * DAY + hm(8)));
});
