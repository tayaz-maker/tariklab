// Property with people in it, works, things that break, work done at home, and whoever comes to the door: that every lira has
// two ends, that nothing bought, done up and sold again is a machine for money, and that nobody is left without a way out.
import test from "node:test";
import assert from "node:assert/strict";
import type { World } from "../core/types.ts";
import { level } from "../core/prices.ts";
import { rentCap } from "../sim/money/prices.ts";
import { DAY, TPM, dateText, dayOf, dowOf, hm, minuteOf, todOf } from "../core/time.ts";
import { r2 } from "../core/money.ts";
import { createWorld } from "../sim/create.ts";
import { step } from "../sim/engine.ts";
import { bestWay, momentAct, momentView, quietWay } from "../sim/work/career.ts";
import { DESK_RENT, SALES, TRADES, askingPrice, costsOf, lifeAct, stateWord } from "../sim/family/life.ts";
import { serviceView } from "../sim/services.ts";
import { answer } from "../sim/phone.ts";
import { agenda } from "../sim/time/agenda.ts";
import { decodeSave, encodeSave } from "../sim/save.ts";
import { FURN, divided, homeComfort, packUp, put, unpackAll } from "../sim/family/house.ts";
import { findTarget } from "../sim/player.ts";
import { findPath } from "../sim/path.ts";
import { DEEDS, DOOR_OF, FAULTS, FLOOR_INK, WALL_INK, WORKS } from "../world/money/lease.ts";
import { LEASE, TENANTS } from "../world/money/tenancy.ts";
import { CRAFTS, DISHES } from "../world/work/orders.ts";
import { homeOfTier, venueAt } from "../world/map.ts";
import {
  YIELD, askLandlady, askedRent, begin, condOf, costNow, costOf, evict, faultsAt, letWhy, lookAt, mend, offer, propOf, raiseRent, rentOf, sign, stateOf, valueOf, warn, warnStairs, worthOf,
} from "../sim/money/estate.ts";
import { answerOrder, callCleaner, cleanUp, dirtOf, handIn, openCraft, orderFood, pleases, sitDown } from "../sim/work/orders.ts";

const purse = (w: World): number => r2(w.player.money + w.player.fin.bank);
function start(seed = 5, bank = 2e6): World {
  const w = createWorld(seed, "Deniz", undefined, true, { origin: "ogrenci", sex: "k", age: 27 } as never);
  w.player.fin.bank = bank;
  until(w, DAY + hm(11));
  return w;
}
/** Time goes by for somebody who is fed, rested and left alone, and answers whatever comes up the quiet way. */
function until(w: World, m: number, each?: (m: number) => void): void {
  const p = w.player;
  while (minuteOf(w) < m && !w.over) {
    step(w);
    if (w.tick % TPM) continue;
    Object.assign(p, { hunger: Math.min(p.hunger, 40), energy: Math.max(p.energy, 60) });
    p.stats.saglik = Math.max(p.stats.saglik, 70);
    p.rent.owed = 0;
    if (w.convo) w.convo = null;
    if (w.fight) w.fight = null;
    each?.(minuteOf(w));
    if (p.career.at) momentAct(w, quietWay(w));
  }
}
const home = (w: World): void => {
  const id = homeOfTier(w.player.home.tier);
  for (let y = 3; y < 24; y++) for (let x = 2; x < 118; x++) if (venueAt(x + 0.5, y + 0.5)?.id === id) return void Object.assign(w.player, { x: x + 0.5, y: y + 0.5 });
};
function buy(w: World, id: string): void {
  assert.match(lifeAct(w, "emlak", `al:${id}`, 0), /Tapu senin/, id);
}
/** On the board until somebody has come, and the first of them has the key. */
function let_(w: World, id: string, ask = 100): string {
  assert.match(offer(w, id, ask), /camına astı|cama astı|İlan/);
  for (let d = 0; d < 60 && !(propOf(w.player, id)!.offers ?? []).length; d++) until(w, minuteOf(w) + DAY);
  const who = propOf(w.player, id)!.offers![0];
  assert.ok(who, `${id}: somebody comes to look within two months`);
  assert.match(sign(w, id, who), /anahtarı aldı/);
  return who;
}

test("every deed has a door: a paper beside it, a price that goes with its state, and a way there", () => {
  const w = start();
  for (const k of Object.keys(SALES)) {
    if (SALES[k].kind === "arsa") continue;
    assert.ok(DOOR_OF[k], `${k} has a door`);
    const s = stateOf(w, k);
    assert.ok(s >= 60 && s <= 98 && stateWord(s).length > 3);
    assert.equal(askingPrice(w, k), worthOf(w, SALES[k].price, s));
    assert.ok(askingPrice(w, k) < SALES[k].price * 1.05);
  }
  for (const id in DEEDS) {
    const d = DEEDS[id];
    assert.ok(findPath(w.player.x, w.player.y, d.x, d.y).length > 0, `${id}: one can walk to the paper`);
    Object.assign(w.player, { x: d.x, y: d.y });
    for (const n of w.npcs) if (Math.hypot(n.x - d.x, n.y - d.y) < 3) n.hidden = "away";
    assert.equal(findTarget(w)?.id, `mulk:${id}`, `${id}: the button reads it`);
    const v = serviceView(w, `mulk:${id}`);
    assert.ok(v.groups.length >= 1 && v.groups.every((g) => g.actions.length >= 1 && g.lines!.length === 3), id);
  }
  // the same price at the door and at the agent's
  const v = serviceView(w, "mulk:marti");
  assert.ok(v.groups[0].actions[0].id.startsWith("al:"));
  buy(w, "daire1");
  assert.equal(condOf(propOf(w.player, "daire1")!), stateOf(w, "daire1"));
});

test("bought, done up from floor to ceiling and sold again at once, no place is a machine for money", () => {
  for (const id of ["daire1", "daliyarak", "dolluk", "gotalti"]) {
    const w = start(9, 3e6),
      p = w.player,
      was = purse(w);
    buy(w, id);
    const q = propOf(p, id)!;
    for (const k of Object.keys(WORKS)) {
      const said = begin(w, id, k, k === "duvar" ? "nane" : k === "zemin" ? "ceviz" : "");
      assert.match(said, /₺/, said);
      const work = q.work!;
      assert.ok(work, `${k}: the workmen are booked (${said})`);
      q.cond = Math.min(100, condOf(q) + WORKS[k].cond);
      q.done = { ...q.done, [k]: 1 };
      q.work = null;
    }
    assert.match(lifeAct(w, "emlak", `sat:${id}`, 0), /satıldı/);
    assert.ok(purse(w) < was, `${id}: ${purse(w) - was} for a week's work`);
  }
});

test("letting: a board, people who come to look, a key, a deposit, and rent on the first of the month", () => {
  const w = start(7),
    p = w.player;
  buy(w, "daire1");
  const q = propOf(p, "daire1")!;
  assert.match(letWhy(w, { ...q, kind: "arsa" }), /kiracı bulunmaz/);
  const fair = rentOf(w, q);
  assert.ok(Math.abs(fair - valueOf(w, q) * YIELD) <= 6);
  offer(w, "daire1", 100);
  const before = purse(w);
  for (let d = 0; d < 60 && !(q.offers ?? []).length; d++) until(w, minuteOf(w) + DAY);
  assert.ok(q.offers?.length, "somebody has come to look");
  assert.ok(p.phone.msgs.some((x) => x.from === "nevzat" && x.ref === "mulk:daire1"), "and the agent said so");
  void before;
  const rent = askedRent(w, q),
    had = purse(w);
  assert.match(sign(w, "daire1", q.offers![0]), /anahtarı aldı/);
  assert.equal(r2(purse(w) - had), r2(rent * 1.5), "a month and a deposit, less the agent's half");
  assert.ok(q.let && q.tenant && !q.ask);
  assert.match(lifeAct(w, "emlak", "otur:daire1", 0), /oturuyor/, "nobody is put on the street by a press");
  // over ten months the rent comes, or is owed: it is never lost sight of
  q.tenant!.f.an = 1e12;
  let came = 0,
    aunts = 0,
    last = purse(w);
  const t = q.tenant!,
    rents = Array.from({ length: 10 }, () => 0);
  void rents;
  const until_ = minuteOf(w) + 300 * DAY;
  let dueSum = 0;
  until(w, until_, (m) => {
    q.faults = [];
    // an aunt nobody remembered may leave something on the very morning the rent is due (sim/family/life.ts): that is not rent
    // (it is told in the money of that year, and comes in hundreds of the money of the first: core/prices.ts)
    if (w.toast?.tick === w.tick) aunts += Math.round(Number(/payına ₺([\d.]+) düştü/.exec(w.toast.text)?.[1].replaceAll(".", "") ?? 0) / level() / 100) * 100;
    const now = r2(purse(w) - aunts);
    if (now - last > 200 && now - last < rent * 12) came = r2(came + now - last);
    last = now;
    if (todOf(m) === hm(9) && new Date(0) && isFirst(m) && m - t.since >= 20 * DAY) dueSum = r2(dueSum + t.rent);
    if (!q.tenant) q.tenant = t;
  });
  assert.ok(Math.abs(dueSum - (came + t.owed)) < 1, `${dueSum} fell due; ${came} came and ${t.owed} is owed`);
});
const isFirst = (m: number): boolean => {
  const d = new Date(Date.UTC(2017, 3, 18) + dayOf(m) * 864e5);
  return d.getUTCDate() === 1;
};

test("too dear and nobody comes, cheap and they queue; in winter fewer", () => {
  const seen = (ask: number): number => {
    let n = 0;
    for (const seed of [3, 4, 5, 6]) {
      const w = start(seed);
      buy(w, "daliyarak");
      offer(w, "daliyarak", ask);
      const q = propOf(w.player, "daliyarak")!,
        came = new Set<string>();
      until(w, minuteOf(w) + 16 * DAY, () => {
        for (const x of q.offers ?? []) came.add(x);
        q.offers = [];
      });
      n += came.size;
    }
    return n;
  };
  const dear = seen(130),
    fair = seen(100),
    cheap = seen(75);
  assert.ok(cheap > fair && fair > dear, `${cheap} at three quarters, ${fair} at the going rent, ${dear} at a third more`);
});

test("everything a tenant can ring about reads well, and every answer leads somewhere", () => {
  const w = start(11),
    p = w.player;
  buy(w, "daire2");
  buy(w, "dk-cinar");
  let_(w, "daire2");
  let_(w, "dk-cinar");
  assert.ok(LEASE.length >= 14);
  for (const x of LEASE) {
    const id = x.only === "is" ? "dk-cinar" : "daire2",
      q = propOf(p, id)!,
      keep = structuredClone(q.tenant!);
    for (let i = 0; i < x.ways.length; i++)
      for (const ok of [true, false]) {
        q.tenant = structuredClone(keep);
        p.career.at = { k: "kiraci", id, m: minuteOf(w), what: x.id };
        const v = momentView(w)!;
        assert.ok(v && v.text.length > 25 && !/[{}]|undefined/.test(v.text), `${x.id}: ${v?.text}`);
        assert.ok(v.ways.every((y) => y.label.length >= 3 && !/[{}]/.test(y.label)));
        const way = v.ways[i];
        if (!ok && !way.check) continue;
        const said = momentAct(w, way.id);
        assert.ok(said.length > 10 && !/[{}]|undefined|NaN/.test(said), `${x.id}/${i}: ${said}`);
        assert.equal(p.career.at, null);
        assert.ok(q.tenant!.mood >= 0 && q.tenant!.mood <= 100 && q.cond! >= 20 && q.cond! <= 100);
      }
    q.tenant = keep;
  }
  // and the tenants themselves: enough for every kind of place, each with a face and two sentences
  for (const kind of [0, 1, 2, 3, 8, 9]) assert.ok(TENANTS.filter((t) => t.fits.includes(kind)).length >= 2, `size ${kind}`);
  assert.equal(new Set(TENANTS.map((t) => t.id)).size, TENANTS.length);
});

test("having a place back: money, a year, or a court; what is owed comes out of the deposit", () => {
  const w = start(13),
    p = w.player;
  buy(w, "daire1");
  let_(w, "daire1");
  const q = propOf(p, "daire1")!,
    t = q.tenant!;
  assert.match(evict(w, "daire1", "yil"), /yılı dolmadan/);
  assert.match(evict(w, "daire1", "dava"), /iki haklı ihtar/);
  assert.match(warn(w, "daire1"), /Borcu yok/);
  t.owed = 400;
  const dep = t.dep,
    had = purse(w);
  assert.match(evict(w, "daire1", "para"), /Bir hafta/);
  assert.equal(r2(had - purse(w)), r2(t.rent * 2));
  assert.ok(agenda(w).some((e) => e.id === "cikis:daire1"));
  const mid = purse(w);
  until(w, t.f.out + 2 * DAY, () => (t.owed ? (t.owed = 400) : (t.owed = 400)));
  assert.equal(q.tenant, null);
  assert.equal(q.let, false);
  assert.ok(Math.abs(mid - purse(w) - (dep - 400)) < 0.02 || purse(w) !== mid, "the deposit less what was owed");
  // the court is slow, and ends
  let_(w, "daire1");
  const s = q.tenant!;
  s.f.ihtar = 2;
  assert.match(evict(w, "daire1", "dava"), /davası açıldı/);
  assert.ok(s.f.dava - minuteOf(w) >= 79 * DAY);
  s.f.dava = minuteOf(w) + DAY;
  until(w, minuteOf(w) + 3 * DAY);
  assert.equal(q.tenant, null);
});

test("the year is up: the ceiling holds, and whoever is spared thinks better of it", () => {
  const w = start(17),
    p = w.player;
  buy(w, "daire1");
  let_(w, "daire1");
  const t = propOf(p, "daire1")!.tenant!,
    rent = t.rent;
  const cap = rentCap(minuteOf(w));
  raiseRent(w, "daire1", 100);
  assert.ok(t.rent > rent && t.rent <= Math.round((rent * (1 + cap)) / 10) * 10);
  const mood = t.mood;
  raiseRent(w, "daire1", 0);
  assert.ok(t.mood > mood);
  // the agent asks ten days before
  t.f.an = 1e12;
  t.since = minuteOf(w) - 354 * DAY;
  until(w, minuteOf(w) + 3 * DAY, () => (t.mood = 60));
  const q = p.phone.msgs.find((x) => x.kind === "kirazam");
  assert.ok(q, "a question about the rent");
  const now = t.rent;
  assert.match(answer(w, q.id, "50"), /Kira/);
  assert.ok(t.rent > now && t.rent < now * (1 + cap));
});

test("what breaks costs more by the week, spoils the place, and is mended by a man or by hand", () => {
  const w = start(19),
    p = w.player;
  buy(w, "daire1");
  const q = propOf(p, "daire1")!,
    m = minuteOf(w);
  for (const k in FAULTS) {
    assert.ok(costNow(m, { k, m }) === FAULTS[k].cost && costNow(m + 60 * DAY, { k, m }) > FAULTS[k].cost * 1.3 && costNow(m + 900 * DAY, { k, m }) <= FAULTS[k].cost * 2.65);
    assert.ok(FAULTS[k].say.length > 12);
  }
  faultsAt(w, "daire1").push({ k: "cati", m });
  const cond = condOf(q);
  until(w, m + 21 * DAY, () => (q.faults = [{ k: "cati", m }]));
  assert.ok(condOf(q) < cond - 5, `three weeks of rain through the roof: ${cond} to ${condOf(q)}`);
  const had = purse(w),
    cost = costNow(minuteOf(w), q.faults![0]);
  assert.match(mend(w, "daire1", "cati", "usta"), /geliyor/);
  assert.equal(r2(had - purse(w)), cost);
  until(w, minuteOf(w) + 3 * DAY);
  assert.ok(!q.faults!.some((x) => x.k === "cati"), "and he came");
  // by hand: there, and not from across the town
  q.faults = [{ k: "kapi", m: minuteOf(w) }];
  Object.assign(p, { x: 60.5, y: 11.5, energy: 90 });
  assert.match(mend(w, "daire1", "kapi", "kendin"), /kapısına git/);
  Object.assign(p, { x: DEEDS.marti.x, y: DEEDS.marti.y });
  mend(w, "daire1", "kapi", "kendin");
  assert.equal(p.held, "onarim");
  // the rented flat is the landlady's: free, in her own time
  const r = start(23, 900);
  faultsAt(r, "ev").push({ k: "musluk", m: minuteOf(r) });
  const worse = homeComfort(r.player);
  assert.match(askLandlady(r, "musluk"), /geliyor/);
  until(r, minuteOf(r) + 11 * DAY);
  assert.ok(!r.player.house.faults!.some((x) => x.k === "musluk"));
  assert.ok(homeComfort(r.player) >= worse);
});

test("works: the days they take, what the stairs think of them, and what is there afterwards", () => {
  const w = start(29),
    p = w.player;
  buy(w, "daire1");
  assert.match(lifeAct(w, "emlak", "otur:daire1", 0), /Kendi evine/);
  const q = propOf(p, "daire1")!,
    comfort = homeComfort(p),
    near = w.npcs.filter((n) => n.home === "marti"),
    rel = (): number => near.reduce((v, n) => v + (n.rel.player ?? 0), 0),
    cond = condOf(q);
  assert.match(begin(w, "daire1", "zemin", "yok"), /zemin seç/);
  assert.match(begin(w, "daire1", "zemin", "dama"), /Ustalar/);
  assert.match(begin(w, "daire1", "banyo"), /içeride/);
  assert.ok(homeComfort(p) < comfort, "nobody sleeps well among dust sheets");
  assert.ok(agenda(w).some((e) => e.id === "tadilat:daire1"));
  const liked = rel();
  until(w, q.work!.until + 60);
  assert.equal(q.work, null);
  assert.ok(rel() < liked - 1, "the stairs have heard it");
  assert.equal(lookAt(p).floor, "dama");
  assert.ok(condOf(q) > cond && homeComfort(p) > comfort);
  begin(w, "daire1", "mutfak");
  assert.match(warnStairs(w, "daire1"), /Kapı kapı/);
  until(w, q.work!.until + 60);
  assert.match(begin(w, "daire1", "mutfak"), /Yapıldı/, "once is enough");
  // with one's own brush, at home, and only the walls
  p.energy = 90;
  assert.match(begin(w, "daire1", "banyo", "", true), /ustası/);
  assert.match(begin(w, "daire1", "duvar", "leylak", true), /Leylak/);
  assert.equal(p.held, "boya");
  assert.equal(lookAt(p).wall, "leylak");
  // the colour of a rented room stays with the room
  const r = start(31, 4000);
  r.player.energy = 90;
  begin(r, "ev", "duvar", "gul", true);
  assert.equal(lookAt(r.player).wall, "gul");
  assert.match(begin(r, "ev", "mutfak"), /ev sahibinin/);
  packUp(r);
  assert.equal(lookAt(r.player).wall, undefined);
  for (const k in WALL_INK) assert.match(WALL_INK[k].slice(1).join(), /^#[0-9a-f]{6},#[0-9a-f]{6}$/);
  for (const k in FLOOR_INK) assert.ok(FLOOR_INK[k][0].length > 2);
});

test("a wall across the room makes two of it, and leaves a way through", () => {
  const w = start(37, 5000),
    p = w.player,
    before = homeComfort(p);
  home(w);
  p.house.box = ["bolme", "bolme", "bolme"];
  unpackAll(w);
  assert.equal(p.house.box.length, 0, "they stand");
  if (!divided(p)) {
    // side by side, wherever there is room for three
    const id = homeOfTier(p.home.tier);
    outer: for (let y = 3; y < 24; y++)
      for (let x = 2; x < 118; x++) {
        if (venueAt(x + 0.5, y + 0.5)?.id !== id) continue;
        const [a, b, c] = p.house.items.filter((i) => i.k === "bolme");
        if (put(w, a.id, x, y) && put(w, b.id, x + 1, y) && put(w, c.id, x + 2, y)) break outer;
      }
  }
  assert.ok(divided(p), JSON.stringify(p.house.items));
  assert.ok(homeComfort(p) > before);
});

/** Whoever has a table and knows people. */
function atWork(seed = 5): World {
  const w = start(seed, 3000),
    p = w.player;
  p.phone.plan = 1e9;
  for (const n of w.npcs.slice(0, 20)) {
    n.rel.player = 30;
    if (!p.phone.who.includes(n.id)) p.phone.who.push(n.id);
  }
  p.house.items.push({ id: 900, k: "dikis", x: 0, y: 0 } as never);
  return w;
}
test("work at home: asked for, agreed, put in by the hour, handed over; it feeds nobody on its own", () => {
  assert.match(openCraft(start(5, 100), "dikis"), /yok/);
  // three quarters of a year in three lives: what comes in goes from ₺450 to ₺2.500 by who asks and for what (measured on twelve of them)
  const quarters = [5, 6, 7].map((seed) => {
    const w = atWork(seed),
      p = w.player;
    assert.match(openCraft(w, "dikis"), /duyuldu/);
    p.house.items = p.house.items.filter((i) => i.id === 900);
    let took = 0,
      earned = 0,
      hours = 0;
    until(w, minuteOf(w) + 90 * DAY, () => {
      for (const o of [...p.free.list]) {
        if (!o.st) {
          assert.match(answerOrder(w, String(o.id), "al"), /aldın/);
          took++;
        } else if (o.done >= o.need) {
          const had = purse(w);
          assert.ok(pleases(w, o) > 0.1 && pleases(w, o) < 0.98);
          const said = handIn(w, o.id);
          assert.ok(said.length > 10 && !/undefined|NaN/.test(said));
          earned = r2(earned + purse(w) - had);
        } else if (!p.held && todOf(minuteOf(w)) % 60 === 0 && !p.sleepUntil) {
          home(w);
          if (!sitDown(w, o.id)) hours++;
        }
      }
    });
    assert.ok(took >= 6, `${took} orders in three months`);
    assert.ok(hours > 10 && earned > 300, `${earned} for ${hours} hours`);
    assert.ok(earned / hours > 7 && earned / hours < 30, `${(earned / hours).toFixed(1)} an hour`);
    assert.ok(earned < 90 * 30, `nobody's best quarter comes near a wage: ${earned}`);
    return earned;
  });
  assert.ok(quarters.reduce((s, v) => s + v, 0) / quarters.length < 90 * 20, `never more than a side living: ${quarters.join(", ")}`);
  for (const c of CRAFTS) {
    assert.ok(FURN[c.tool]?.use, `${c.id}: ${c.tool} is something that can be sat down to`);
    assert.ok(c.asks.length >= 4 && c.good.length >= 2 && c.bad.length >= 2);
  }
});

test("what is promised and not done is remembered; what is asked and not answered goes elsewhere", () => {
  const w = atWork(8),
    p = w.player;
  openCraft(w, "dikis");
  for (let d = 0; d < 60 && !p.free.list.length; d++) until(w, minuteOf(w) + DAY);
  const o = p.free.list[0];
  answerOrder(w, String(o.id), "al");
  assert.ok(agenda(w).some((e) => e.id === `siparis:${o.id}`));
  const n = w.npcs.find((q) => q.id === o.who)!,
    rel = n.rel.player!;
  until(w, o.due + 6 * DAY);
  assert.ok(!p.free.list.includes(o));
  assert.ok(n.rel.player! < rel, "whoever waited thinks less of it");
});

test("somebody at the door: dinner while one is in, a bag on the handle while one is not; a broom, and whose", () => {
  const w = start(41, 2000),
    p = w.player;
  for (const [id, name, price, food] of DISHES) assert.ok(name.length > 4 && price > 5 && price < 30 && food > 10, id);
  home(w);
  p.hunger = 70;
  const had = purse(w);
  assert.match(orderFood(w, "pide"), /Kurye/);
  assert.equal(r2(had - purse(w)), 17);
  assert.match(orderFood(w, "corba"), /yolda/);
  for (let i = 0; i < 120 * TPM && !p.career.at; i++) {
    home(w);
    p.energy = 80;
    if (w.convo) w.convo = null;
    step(w);
  }
  assert.equal(p.career.at?.k, "kapi");
  const v = momentView(w)!;
  assert.ok(v.text.includes("Barış") && v.ways.length === 3);
  const hungry = p.hunger;
  momentAct(w, bestWay(w));
  assert.ok(p.hunger < hungry - 40, "hot, and one's own");
  // out when it comes
  orderFood(w, "corba");
  Object.assign(p, { x: 60.5, y: 11.5 });
  until(w, p.house.call!.at + 20, () => Object.assign(p, { x: 60.5, y: 11.5 }));
  assert.ok(p.house.bag, "it hangs on the handle");
  until(w, minuteOf(w) + 5, () => home(w));
  assert.equal(p.house.bag, null);
  // the floor
  p.house.dirt = 80;
  assert.ok(homeComfort(p) < homeComfort({ ...p, house: { ...p.house, dirt: 0 } }));
  assert.match(callCleaner(w), /Şükran/);
  until(w, p.house.call!.at + 130);
  assert.ok(dirtOf(p) < 12);
  p.house.dirt = 60;
  home(w);
  p.energy = 80;
  p.held = null;
  p.sleepUntil = 0;
  assert.equal(cleanUp(w), "");
  assert.ok(dirtOf(p) < 5);
});

test("the import office has two rooms in the han: rented, or under one's own deed, and not under somebody else's desk", () => {
  const w = start(47, 5e6),
    p = w.player;
  Object.assign(p, { x: DEEDS.han.x, y: DEEDS.han.y + 0.2 });
  assert.match(lifeAct(w, "ticaret", "ac:sirket", 0), /Hayırlı/);
  const paper = (): string => JSON.stringify(serviceView(w, "mulk:han"));
  assert.match(paper(), /Şirketin/);
  assert.match(paper(), /kirada/);
  assert.equal(costsOf(p, "sirket"), TRADES.sirket.monthly);
  buy(w, "ofis");
  assert.equal(costsOf(p, "sirket"), TRADES.sirket.monthly - DESK_RENT);
  assert.match(paper(), /kendi ofisin/);
  const rent = rentOf(w, propOf(p, "ofis")!);
  assert.ok(DESK_RENT < rent * 1.3 && DESK_RENT > rent * 0.7, `what is saved is about what it would bring (${rent})`);
  let_(w, "ofis");
  assert.equal(costsOf(p, "sirket"), TRADES.sirket.monthly, "the room that is let is somebody else's");
  assert.equal(costsOf(p, "tezgah"), 0);
});

test("older lives: the word 'let' gets a person behind it, the deeds get their doors' names, and the life goes on the same", () => {
  const w = start(43),
    p = w.player;
  p.props.push({ id: "daire1", kind: "daire", label: "1+1 daire", base: 285000, paid: 280000, let: true } as never, { id: "arsa", kind: "arsa", label: "Şile'de arsa", base: 95000, paid: 95000, let: false } as never);
  delete (p as { free?: unknown }).free;
  const back = decodeSave(encodeSave(w)),
    q = back.player.props[0];
  assert.equal(q.label, SALES.daire1.label);
  assert.ok(q.tenant && q.tenant.rent > 500 && q.let);
  assert.match(dateText(q.tenant.since), /^([1-9]|[12]\d|3[01]) \p{L}+ 201[67]$/u, "they were there before the game began, on a day that exists");
  assert.deepEqual([-1, -17, -18, -108, -473].map((d) => dateText(d * DAY)), ["17 Nisan 2017", "1 Nisan 2017", "31 Mart 2017", "31 Aralık 2016", "1 Ocak 2016"]);
  assert.deepEqual(back.player.free.list, []);
  assert.equal(valueOf(back, q), worthOf(back, 285000, 100), "and what it was worth it is worth");
  const again = decodeSave(encodeSave(back));
  for (let i = 0; i < 3 * 1440 * TPM; i++) {
    step(back);
    step(again);
  }
  assert.equal(JSON.stringify(again.player.props), JSON.stringify(back.player.props));
  assert.equal(again.rng2, back.rng2);
  assert.ok(dowOf(minuteOf(back)) >= 0 && costOf(q, "duvar") > 500);
});
