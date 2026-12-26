// Small work at the two ends of a day (sim/work/ufak.ts): eight doors before it is light and a cart from bin to bin after dark. That both can be done from the
// first press to the last, that neither feeds anybody better than a wage, that rain, lateness and a full sack cost what they should, that whatever comes
// up at a door or beside a bin can be answered by anybody, and that nobody is left with a cart in their hands for ever.
import test from "node:test";
import assert from "node:assert/strict";
import type { World } from "../core/types.ts";
import { DAY, TPM, dayOf, hm, minuteOf, todOf } from "../core/time.ts";
import { momentAct, momentView } from "../sim/work/career.ts";
import { createWorld } from "../sim/create.ts";
import { vardir } from "../sim/play/dis.ts";
import { step } from "../sim/engine.ts";
import { huyOf } from "../sim/body/habit.ts";
import { sokOf } from "../sim/people/olay.ts";
import { findPath } from "../sim/path.ts";
import { gigDo, phoneMinute } from "../sim/phone.ts";
import { findTarget, interact, playerTick } from "../sim/player.ts";
import { ATTRS } from "../sim/rpg.ts";
import { serviceAct, serviceView } from "../sim/services.ts";
import { cekHiz, copNear, kapilar, ufakMinute, yuk } from "../sim/work/ufak.ts";
import type { Way } from "../world/crime/nizam.ts";
import { BINS, blockAt, isOpen } from "../world/map.ts";
import { CEKCEK, COPTE, DESTE, KAPIDA, KILO } from "../world/work/ufak.ts";

const at = (day: number, tod: number): number => day * DAY + tod;
function life(seed = 5, m = at(48, hm(5, 5))): World {
  const w = createWorld(seed, "Deniz", undefined, true, {}),
    p = w.player;
  if (p.opening) p.opening.at = "";
  w.tick = (m - 300) * TPM;
  w.weather = { kind: "clear", from: 0, to: 0 };
  Object.assign(p, { money: 60, hunger: 10, energy: 90, x: 19.3, y: 9.9 });
  p.fin.bank = 0;
  p.rent.due = p.phone.plan = p.career.next = 1e12;
  p.service.st = "yapti";
  if (p.family) p.family.next = 1e12;
  if (p.nizam) p.nizam.adam.next = p.nizam.rica.next = 1e12;
  huyOf(w).f.ilk = 1e9;
  Object.assign(sokOf(w), { next: 1e6 });
  for (const n of w.npcs) n.hidden = n.home;
  return w;
}
const go = (w: World, m: number): void => void (w.tick = (m - 300) * TPM),
  free = (w: World): void => void Object.assign(w.player, { held: null, sleepUntil: 0 }),
  ids = (w: World, id: string): string[] => serviceView(w, id).groups.flatMap((g) => g.actions).filter((a) => !a.off).map((a) => a.id);
/** One morning of it: `pace` minutes from door to door. */
function morning(w: World, day: number, yaka: 0 | 1, pace: number): { got: number; tod: number; said: string } {
  const p = w.player,
    had = p.money;
  let m = at(day, hm(5, 10)),
    said = "";
  go(w, m);
  p.energy = 90;
  serviceAct(w, "deste", `al:${yaka}`, 0);
  assert.equal(p.phone.gig?.kind, "gazete");
  while (p.phone.gig) {
    m += pace;
    go(w, m);
    if (m > p.phone.gig.due) {
      phoneMinute(w, m);
      said = w.toast?.text ?? "";
      break;
    }
    const q = p.phone.gig.stops[p.phone.gig.at];
    Object.assign(p, { x: q.x, y: q.y });
    said = gigDo(w);
    if (p.career.at) momentAct(w, momentView(w)!.ways[0].id);
    free(w);
  }
  return { got: p.money - had, tod: todOf(m), said };
}

test("eight doors on either side, each of which can be walked to; the bundle lies there from five until twenty to seven", () => {
  for (const y of [0, 1] as const) {
    const l = kapilar(y);
    assert.equal(l.length, 8);
    assert.equal(new Set(l.map((q) => q.name)).size, 8);
    for (const q of l) assert.ok(findPath(19.3, 10.2, q.x, q.y).length > 0 || Math.hypot(q.x - 19.3, q.y - 10.2) < 2, q.name);
  }
  assert.ok(!vardir("deste", at(48, hm(4, 59))) && vardir("deste", at(48, hm(5))) && vardir("deste", at(48, hm(6, 39))) && !vardir("deste", at(48, hm(6, 41))));
  const w = life();
  assert.equal(findTarget(w)?.id, "deste");
  assert.deepEqual(ids(w, "deste"), ["al:0"], "the far side is for whoever has shown that they come");
  go(w, at(48, hm(8)));
  assert.ok(serviceView(w, "deste").closed);
  assert.match(serviceAct(w, "deste", "al:0", 0), /./);
  assert.equal(w.player.phone.gig, null);
});

test("a morning of it: paid at the eighth door, a little more for whoever is early, a string's worth for six in a row", () => {
  const w = life(5),
    p = w.player,
    one = morning(w, 48, 0, 8);
  assert.ok(one.got >= DESTE.tl * 0.8 && one.got <= DESTE.tl + 3, String(one.got));
  assert.match(one.said, /Sekiz kapı, sekiz gazete/);
  assert.ok(one.tod < hm(7, 30) && p.done.gazete === 1 && p.sok!.f.gazArd === 1 && !p.sok!.deste);
  assert.ok(serviceView(w, "deste").closed || !ids(w, "deste").length, "one bundle a morning");
  let sum = one.got;
  for (let d = 49; d < 54; d++) sum += morning(w, d, 0, 8).got;
  assert.equal(Number(p.sok!.f.gazArd), 6);
  assert.ok(sum > 6 * DESTE.tl * 0.8 + 5, `with the string: ${sum}`);
  go(w, at(54, hm(5, 10)));
  assert.ok(ids(w, "deste").includes("al:1"), "and now the other bank");
  const far = morning(w, 54, 1, 8);
  assert.ok(far.got > one.got, `${far.got} there, ${one.got} here`);
  // whoever strolls drinks their tea with the rest of it
  const late = life(6),
    r = morning(late, 48, 0, 22);
  assert.ok(late.player.phone.gig === null && r.got < DESTE.tl * 0.6 && late.player.sok!.f.gazArd === 0, JSON.stringify(r));
  assert.match(r.said, /yedi buçuğu geçti/);
});

test("nobody gets rich before breakfast: an hour of it is worth less than an hour of a wage", () => {
  const w = life(7),
    p = w.player,
    from = p.money;
  let mins = 0;
  for (let d = 48; d < 78; d++) mins += morning(w, d, d > 54 ? 1 : 0, 9).tod - hm(5);
  const hour = ((p.money - from) / mins) * 60,
    // the least that may be paid for an hour in 2017: 1.404 lira for 225 hours
    least = 1404 / 225;
  assert.ok(hour > 2.5 && hour < least * 1.6, `${hour.toFixed(2)} an hour beside ${least.toFixed(2)}`);
});

test("whatever comes up at a door or beside a bin can be answered by anybody, and says how it goes wrong", () => {
  const letters = "amprsthnioeyblz";
  assert.ok(KAPIDA.length >= 8 && COPTE.length >= 5);
  for (const [k, list] of [["kapida", KAPIDA], ["copte", COPTE]] as const) for (const s of list) {
    assert.ok(s.ways.length >= 2 && s.ways.length <= 4, s.id);
    assert.ok(s.ways.some((q: Way) => !q[1] && !/(^| )p-/.test(q[3])), `${s.id}: a way for whoever has nothing`);
    for (const [label, check, ok, fx, no, nofx] of s.ways) {
      assert.ok(label.length <= 60, `${s.id}: ${label}`);
      assert.equal(!!check, no !== undefined, `${s.id}: ${label}`);
      if (check) assert.ok(ATTRS.includes(check[0] as (typeof ATTRS)[number]) && check[1] >= 3 && check[1] <= 7, `${s.id}: ${check}`);
      for (const t of [s.t, ok, ...(no ? [no] : [])]) assert.match(t, /[.!?…"]$/, `${s.id}: ${t.slice(-40)}`);
      for (const q of [fx, ...(nofx ? [nofx] : [])].join(" ").split(" ").filter(Boolean)) assert.ok(q.startsWith("!") || (letters.includes(q[0]) && Number.isFinite(Number(q.slice(1)))), `${s.id}: ${q}`);
    }
    for (const [way] of s.ways.entries()) for (const luck of [3, 8]) {
      const w = life(luck),
        p = w.player;
      sokOf(w).cek = { m: minuteOf(w), kg: { kagit: 12, teneke: 1 }, had: [], bul: [] };
      p.career.at = { k: "dis", id: `${k}:${s.id}:${s.need === "biri" || s.need === "yasli" ? "nuri" : ""}`, m: minuteOf(w), what: k, step: 0 };
      const v = momentView(w)!;
      assert.ok(v.text.length > 20 && v.ways.length === s.ways.length, s.id);
      const said = momentAct(w, String(way));
      assert.ok(said.length > 12 && !/[{}]|undefined|NaN/.test(said) && !p.career.at, `${s.id}: ${said}`);
      assert.ok(yuk(w) >= 0 && yuk(w) <= 90, `${s.id}: ${yuk(w)} kilos`);
    }
  }
});

test("ten bins, each on open ground that can be walked to, none of them in a doorway", () => {
  assert.equal(BINS.length, 10);
  for (const [x, y] of BINS) {
    assert.ok(isOpen(Math.floor(x), Math.floor(y)) || blockAt(Math.floor(x), Math.floor(y)), `${x},${y}`);
    // and somebody with a cart can stand beside it
    assert.ok([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([u, v]) => isOpen(Math.floor(x + u), Math.floor(y + v)) && findPath(27.5, 18.5, x + u, y + v).length > 0), `${x},${y}: nobody can get at it`);
  }
});

test("a cart: a press for it, ten lids, a scale; it gets heavy, and it pays like what it is", () => {
  let hours = 0,
    lira = 0,
    kilos = 0;
  for (let seed = 1; seed <= 12; seed++) {
    const w = life(seed, at(48, hm(19))),
      p = w.player;
    Object.assign(p, { x: 66.5, y: 3.9 });
    assert.equal(findTarget(w)?.id, "hurda");
    assert.ok(cekHiz(w) === 1);
    serviceAct(w, "hurda", "al", 0);
    assert.ok(p.sok!.cek && !ids(w, "hurda").includes("tart"), "an empty sack is not weighed");
    let m = at(48, hm(19));
    for (const [x, y] of BINS) {
      go(w, (m += 11));
      Object.assign(p, { x: x + 0.6, y });
      const q = copNear(w)!;
      assert.match(q.label, /./);
      interact(w); // through the button
      assert.ok(p.sok!.cek!.had.length, "a lid has been lifted");
      if (p.career.at) momentAct(w, momentView(w)!.ways.at(-1)!.id);
      free(w);
      if (!p.sok!.cek) break;
      assert.equal(copNear(w), null, "a lid is lifted once an evening");
    }
    assert.ok(yuk(w) <= 80 && cekHiz(w) < 1 && cekHiz(w) >= 0.66, `${yuk(w)}`);
    const kg = yuk(w),
      had = p.money;
    go(w, (m += 12));
    if (p.sok!.cek && kg > 1) {
      serviceAct(w, "hurda", "tart", 0);
      lira += p.money - had;
      kilos += kg;
      hours += (m - at(48, hm(19))) / 60;
      assert.ok(!p.sok!.cek && p.done.cekcek === 1 && p.sok!.f.kilo === Math.round(kg));
    }
    assert.ok(!ids(w, "hurda").includes("al"), "one of an evening");
  }
  const hour = lira / hours;
  assert.ok(hour > 2.5 && hour < 11, `${hour.toFixed(2)} an hour, ${(kilos / 12).toFixed(0)} kilos of an evening`);
  // what a kilo is worth: a tin is worth more than a newspaper, glass next to nothing
  assert.ok(KILO.teneke.tl > KILO.plastik.tl && KILO.plastik.tl > KILO.kagit.tl && KILO.kagit.tl > KILO.cam.tl);
});

test("whoever does not bring it back finds it brought back at eleven; nobody drives with it, and nobody takes other work on", () => {
  const w = life(5, at(48, hm(19))),
    p = w.player;
  Object.assign(p, { x: 66.5, y: 3.9 });
  serviceAct(w, "hurda", "al", 0);
  p.sok!.cek!.kg = { kagit: 30 };
  assert.ok(serviceView(w, "deste").groups.length === 0);
  const had = p.money;
  for (let m = at(48, hm(22)); m <= at(48, hm(23)); m++) {
    go(w, m);
    ufakMinute(w, m);
  }
  assert.ok(!p.sok!.cek && p.money > had, "weighed all the same");
  assert.ok(CEKCEK.gecti && w.toast!.text.startsWith(CEKCEK.gecti.split("{")[0].slice(0, 12)));
  // slower with it than without
  const far = (kg: number): number => {
    const q = life(5, at(48, hm(19)));
    Object.assign(q.player, { x: 52, y: 12.2, mx: 1, my: 0, run: true });
    if (kg) sokOf(q).cek = { m: minuteOf(q), kg: { kagit: kg }, had: [], bul: [] };
    for (let i = 0; i < 5 * TPM; i++) playerTick(q);
    return q.player.x - 52;
  };
  assert.ok(far(75) < far(0) * 0.75 && far(75) > far(0) * 0.6, `${far(75)} ${far(0)}`);
});

test("a life from before all this has none of it; an evening with a cart in it runs, and can be written down and read again", () => {
  const w = life(5, at(48, hm(21)));
  delete w.player.sok;
  assert.equal(copNear(w), null);
  assert.ok(ids(w, "hurda").includes("al"));
  serviceAct(w, "hurda", "al", 0);
  const q = JSON.parse(JSON.stringify(w)) as World;
  for (let i = 0; i < 150 * TPM; i++) step(q);
  assert.ok(!q.player.sok!.cek && dayOf(minuteOf(q)) === 48);
});
