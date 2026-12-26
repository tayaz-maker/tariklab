// What the years bring by themselves (sim/time/donem.ts, core/genelge.ts): that each day comes on its day and at its hour, once, to whoever is there; that what one
// has done about it beforehand is what one has when it comes; that for two years the doors, the street, a wage and a till are what the letters made of them,
// and that it is over when it was over; that nobody has to be afraid of a page, and that a life from before all this goes on as it was.
import test from "node:test";
import assert from "node:assert/strict";
import type { World } from "../core/types.ts";
import { DAY, TPM, dateOf, dayOf, dowOf, hm, minuteOf, todOf } from "../core/time.ts";
import { DOLU, ekmekSaati, evdeKal, genelge, gunNo, kapaliMi, maasPayi, maskeli, musteriPayi, yasak } from "../core/genelge.ts";
import { agenda } from "../sim/time/agenda.ts";
import { powerOn, waterOn } from "../sim/money/bills.ts";
import { momentAct, momentView, nextCall, ownToAnswer, quietWay } from "../sim/work/career.ts";
import { createWorld } from "../sim/create.ts";
import { asiOlur, bugun, cantaTam, daskTl, donemMinute, donemOf, evdemi, gelir, karanlik, nedeni, salginRiski } from "../sim/time/donem.ts";
import { sorDis } from "../sim/play/dis.ts";
import { rollWeather, step } from "../sim/engine.ts";
import { costNow } from "../sim/money/estate.ts";
import { atHome } from "../sim/family/house.ts";
import { geziOf } from "../sim/play/gezi.ts";
import { huyOf } from "../sim/body/habit.ts";
import { sokOf } from "../sim/people/olay.ts";
import { ring } from "../sim/phone.ts";
import { hevesOf } from "../sim/body/heves.ts";
import { handOver, routineTick } from "../sim/time/routine.ts";
import { decodeSave, encodeSave } from "../sim/save.ts";
import { enrol, schoolCall, schoolMinute } from "../sim/work/school.ts";
import { schoolPage } from "../ui/work/school.ts";
import { serviceAct, serviceView } from "../sim/services.ts";
import { FAULTS } from "../world/money/lease.ts";
import { SERVICES, roomAt } from "../world/map.ts";
import type { Way } from "../world/crime/nizam.ts";
import { ASI_SIRA, CANTA, EVDE, GENELGE, GUNLER, GUNUN } from "../world/time/donem.ts";

const at = (iso: string, tod: number): number => gunNo(iso) * DAY + tod;
/** Inside one's own four walls: the flat every life here begins in. */
const EV = { x: 10.5, y: 5.5 };
const go = (w: World, m: number): void => {
  w.tick = (m - 300) * TPM;
  minuteOf(w);
};
function life(m: number, seed = 5, more: Partial<World["player"]> = {}): World {
  const w = createWorld(seed, "Deniz", undefined, true, {}),
    p = w.player;
  if (p.opening) p.opening.at = "";
  go(w, m);
  w.weather = { kind: "clear", from: 0, to: 0 };
  Object.assign(p, { money: 600, hunger: 20, energy: 90, x: 30.5, y: 18.5, held: null, sleepUntil: 0 }, more);
  p.fin.bank = 3000;
  p.stats.saglik = 85;
  p.rent.due = p.phone.plan = p.career.next = 1e12;
  p.service.st = "yapti";
  if (p.family) p.family.next = 1e12;
  if (p.nizam) p.nizam.adam.next = p.nizam.rica.next = 1e12;
  huyOf(w).f.ilk = 1e9;
  Object.assign(sokOf(w), { next: 1e9 });
  return w;
}
const ask = (w: World) => (id: string, what: string, own = false): void => sorDis(w, id, what, own);
/** Lets the minutes go by that this looks at; answers what is asked, and says what it was. */
function days(w: World, from: number, to: number, pick: (w: World) => string = quietWay): string[] {
  const met: string[] = [];
  for (let m = from; m <= to; m++) {
    go(w, m);
    donemMinute(w, m, ask(w));
    const q = w.player.career.at;
    if (!q) continue;
    met.push(`${q.id.split(":")[1]}@${dayOf(m)}:${todOf(m)}`);
    const v = momentView(w)!;
    assert.doesNotMatch(v.text + v.title + v.who.name + v.ways.map((x) => x.label).join(), /[{}]|undefined|NaN/, q.id);
    const said = momentAct(w, pick(w));
    assert.ok(said.length > 8 && !/[{}]|undefined|NaN/.test(said), `${q.id}: ${said}`);
    assert.equal(w.player.career.at, null);
  }
  return met;
}

test("the days are the days they were, and the letters hang from their first day to their last", () => {
  assert.deepEqual(Object.values(GUNLER).map(([d]) => d), [...Object.values(GUNLER).map(([d]) => d)].sort());
  for (const [k, [iso, tod]] of Object.entries(GUNLER)) {
    const m = at(iso, tod),
      { y, mo, d } = dateOf(m);
    assert.equal(`${y}-${String(mo).padStart(2, "0")}-${String(d).padStart(2, "0")}`, iso, k);
    assert.equal(bugun(m), k);
  }
  // a Thursday, a Thursday, a Friday night, a Monday: as they were
  assert.deepEqual([GUNLER.dolu, GUNLER.sarsinti, GUNLER.kuyruk, GUNLER.subat].map(([d]) => dowOf(at(d, 600))), [3, 3, 4, 0]);
  assert.equal(genelge(at("2020-03-16", 1300)), null);
  assert.equal(genelge(at("2021-07-01", 300)), null);
  let last = -1;
  for (let d = gunNo("2020-03-17"); d <= gunNo("2021-06-30"); d++) {
    const g = genelge(d * DAY)!;
    assert.ok(g && (g.id === last || g.id === last + 1), String(d));
    last = g.id;
  }
  assert.equal(last, GENELGE.length - 1);
  // the first weekend indoors, and the Friday before it; the summer in between; everybody at home in May; the last Sunday
  assert.ok(evdeKal(at("2020-04-11", 720)) && evdeKal(at("2020-04-12", 720)) && !evdeKal(at("2020-04-10", 720)) && !evdeKal(at("2020-04-13", 720)));
  assert.ok(!evdeKal(at("2020-08-15", 1400)) && kapaliMi(at("2020-08-15", 1330)) && !kapaliMi(at("2020-08-15", 1300)));
  assert.ok(evdeKal(at("2020-12-09", 1270)) && !evdeKal(at("2020-12-09", 1200)) && evdeKal(at("2021-05-05", 720)) && evdeKal(at("2021-06-27", 720)) && !evdeKal(at("2021-06-26", 720)));
  assert.ok(!maskeli(at("2020-04-03", 600)) && maskeli(at("2021-01-01", 600)) && !maskeli(at("2022-05-30", 0)));
});

test("everything that is asked can be answered by anybody, says how it goes wrong, and leaves nothing standing open", () => {
  const all = [...GUNUN, ...EVDE];
  assert.ok(all.length >= 23);
  const texts = new Set<string>();
  for (const s of all) {
    if (s.id !== "dolu") assert.ok(!texts.has(s.t), s.id);
    texts.add(s.t);
    assert.ok(s.ways.length >= 2 && s.ways.length <= 4 && s.ways.some((q: Way) => !q[1] && !/p-/.test(q[3])), `${s.id}: one can always get out for nothing`);
    for (const q of s.ways) {
      assert.ok(q[0].length < 46 && q[2].length > 20 && q[2].length < 260, `${s.id}: ${q[0]} (${q[2].length})`);
      assert.equal(!!q[1], q.length > 4, `${s.id}: ${q[0]}`);
      assert.ok(!/covid|korona|pandemi|cumhurbaşkan|bakan(?!lığ|ın|dı|lar)|parti|aşı karşıt/i.test(q[2] + s.t), `${s.id}: nobody is named and nobody is argued with`);
    }
  }
  for (const s of all) for (const luck of [1, 7]) for (const place of [[30.5, 18.5], [EV.x, EV.y]]) {
    const w = life(at("2020-04-20", hm(12)), luck, { money: 0, x: place[0], y: place[1] });
    w.player.fin.bank = 0;
    if (luck === 7) {
      w.player.cars.push({ id: 1, k: "araba", x: 30, y: 12, a: 0, v: 0, fuel: 20, cond: 70, col: 2, how: "own", tax: 1e12 });
      Object.assign(donemOf(w), { canta: CANTA.map((q) => q.id), dask: 1e12 });
      donemOf(w).f.bardak = 1;
    }
    for (const way of [0, 1, 2, 3]) {
      w.player.career.at = { k: "dis", id: `donem:${s.id}`, m: minuteOf(w), what: "donem", step: 0 };
      const v = momentView(w)!;
      if (!v.ways[way] || v.ways[way].far) {
        w.player.career.at = null;
        continue;
      }
      const said = momentAct(w, v.ways[way].id);
      assert.ok(said.length > 15 && !/[{}]|undefined|NaN/.test(said), `${s.id} ${way}: ${said}`);
      assert.ok(w.player.money >= 0 && w.player.stats.saglik >= 0 && !w.over);
      Object.assign(w.player, { held: null, sleepUntil: 0 });
    }
  }
});

test("an evening of hail: a carpet saves a car, a pane is broken in some houses, and whoever sleeps hears of it", () => {
  const [d, t] = GUNLER.dolu,
    m = at(d, t),
    car = (w: World): number => {
      w.player.cars.push({ id: 1, k: "araba", x: 30, y: 12, a: 0, v: 0, fuel: 20, cond: 80, col: 2, how: "own", tax: 1e12 });
      return 0;
    },
    lost = (pick: string, garaj = false): number => {
      const w = life(m - 5);
      car(w);
      if (garaj) w.player.cars[0].garaj = true;
      const met = days(w, m - 5, m + 60, () => pick);
      assert.equal(met.length, 1);
      return 80 - w.player.cars[0].cond;
    };
  assert.ok(lost("0") < 3 && lost("2") > 12 && lost("2", true) === 0, `${lost("0")} ${lost("2")} ${lost("2", true)}`);
  // the weather of that day is known, and of the day after it is not
  const w = life(m - 900);
  rollWeather(w, gunNo(d) * DAY);
  assert.ok(w.weather.kind === "rain" && w.weather.from <= m && w.weather.to > gunNo(d) * DAY + DOLU.e);
  // several flats: some of them lose a pane, and it stands in the list of what is broken
  let panes = 0;
  for (let s = 1; s <= 8; s++) {
    const q = life(m - 1, s);
    for (const id of ["a", "b", "c"]) q.player.props.push({ id: `x${id}`, kind: "daire", label: id, base: 1, paid: 1, let: false });
    Object.assign(q.player, { held: "uyku", sleepUntil: m + 300 });
    assert.deepEqual(days(q, m - 1, m + 20), [], "nobody is woken by it");
    assert.ok(donemOf(q).gor.dolu && q.feed.some((x) => /Dolu/.test(x.text)));
    panes += q.player.props.filter((x) => x.faults?.some((f) => f.k === "cam")).length;
    // a hole in a pane is a fault like any other: it wears the place down and is mended by whoever mends the rest
    for (const x of q.player.props) for (const f of x.faults ?? []) assert.ok(FAULTS[f.k] && costNow(m, f) >= 100, f.k);
  }
  assert.ok(panes > 6 && panes < 18, String(panes));
});

test("fifteen seconds: under the table is the right place, nobody can be rung until ten, and the whole quarter stands on the square", () => {
  const [d, t] = GUNLER.sarsinti,
    m = at(d, t),
    w = life(m - 3);
  const met = days(w, m - 3, m + 60);
  assert.deepEqual(met.map((q) => q.split("@")[0]), ["sarsinti", "meydan"]);
  assert.equal(met[0].split(":")[1], String(hm(13, 59)));
  assert.ok(donemOf(w).f.dogru, "the calm way is the right one");
  assert.match(ring(w, "nuri"), /Hat yok/);
  go(w, m + hm(8, 10));
  assert.doesNotMatch(ring(w, "nuri"), /Hat yok/);
  // down the stairs while it shakes is how one is hurt
  let hurt = 0;
  for (let s = 1; s <= 30; s++) {
    const q = life(m - 1, s, EV),
      had = q.player.stats.saglik;
    q.player.rpg.attr.beden = 4;
    sorDis(q, "donem:sarsinti", "donem", true);
    assert.ok(ownToAnswer(q.player.career.at!));
    momentAct(q, "1");
    if (q.player.stats.saglik < had - 5) hurt++;
  }
  assert.ok(hurt >= 12, `${hurt} of 30 on the stairs`);
  // a bag by the door is opened for everybody, once; a wall that is insured is painted by somebody else
  const [a, b] = [life(m - 3), life(m - 3)];
  Object.assign(donemOf(a), { canta: CANTA.map((q) => q.id) });
  donemOf(a).dask = m + 100 * DAY;
  const ways = (q: World, id: string): string => {
    q.player.career.at = { k: "dis", id: `donem:${id}`, m, what: "donem", step: 0 };
    const l = momentView(q)!.ways.map((x) => x.label).join("|");
    q.player.career.at = null;
    return l;
  };
  assert.ok(cantaTam(a) && /çantayı aç/.test(ways(a, "meydan")) && !/çantayı aç/.test(ways(b, "meydan")));
  assert.ok(/sigortaya yaz/.test(ways(a, "catlak")) && !/sigortaya yaz/.test(ways(b, "catlak")));
  sorDis(a, "donem:meydan", "donem");
  const rel = a.npcs.reduce((s, n) => s + (n.rel.player ?? 0), 0);
  momentAct(a, "0");
  assert.ok(!cantaTam(a) && a.npcs.reduce((s, n) => s + (n.rel.player ?? 0), 0) > rel + 20 && a.player.done.canta === 1);
});

test("two years of it: what is for pleasure is shut, bread is not; the street is empty when it has to be; a wage and a till are smaller; and it ends", () => {
  const shut = (iso: string, tod: number, id: string): boolean => /özledik|kilitli|ışık yanıyor/i.test(serviceView(life(at(iso, tod)), id).closed ?? "");
  for (const id of ["kahve", "hamam", "salon", "jeton", "sokhane", "halisaha", "program"]) assert.ok(shut("2020-04-20", hm(15), id) && !shut("2020-07-20", hm(15), id) && !shut("2021-07-02", hm(15), id) && !shut("2019-04-20", hm(15), id), id);
  assert.ok(shut("2020-03-25", hm(12), "berber") && !shut("2020-12-02", hm(12), "berber") && !shut("2020-04-20", hm(12), "eczane") && !shut("2020-04-20", hm(12), "saglik"));
  const w = life(at("2020-04-20", hm(15)));
  assert.match(serviceAct(w, "hamam", "kese", 0), /özledik|kilitli|ışık yanıyor/i);
  // who is out of doors on a Saturday afternoon, lived a tick at a time
  const out = (iso: string): number => {
    const q = life(at(iso, hm(11)), 3);
    donemOf(q).f.sus = 1;
    for (let i = 0; i < 200 * TPM; i++) step(q);
    const idle = q.npcs.filter((n) => n.act.type === "home" || n.act.type === "rest" || n.hidden);
    return q.npcs.length - idle.length;
  };
  const before = out("2019-04-20"),
    then = out("2020-04-18");
  assert.ok(then < before - 5, `${before} the year before, ${then} that spring`);
  // work and trade
  const day = gunNo("2020-04-20") * DAY;
  assert.ok(maasPayi(day, true) < 0.7 && maasPayi(day, false) === 1 && maasPayi(gunNo("2021-08-01") * DAY, true) === 1);
  assert.ok(musteriPayi(day + 720, true) < 0.4 && musteriPayi(day + 720, false) > 0.6 && musteriPayi(gunNo("2021-08-01") * DAY, true) === 1);
});

test("out of doors when nobody is: a word the first time, a paper the second, and one paper a week at the most", () => {
  const from = at("2020-12-07", hm(20)),
    w = life(from),
    p = w.player,
    money = (): number => p.money + p.fin.bank,
    paid: number[] = [];
  donemOf(w).gor = Object.fromEntries(Object.keys(GUNLER).map((k) => [k, 1]));
  let had = money();
  const first = had;
  for (let d = 0; d < 28; d++) {
    days(w, from + d * DAY, from + d * DAY + 360);
    if (donemOf(w).f.ikaz === 1) assert.equal(money(), first, "the first time it is a word");
    if (money() < had) paid.push(d);
    assert.ok(had - money() < 1000, `${had} → ${money()}`);
    p.money = 600;
    p.fin.bank = 3000;
    had = money();
  }
  assert.ok((donemOf(w).f.ikaz ?? 0) >= 12, `stopped ${donemOf(w).f.ikaz} times in four weeks of evenings on the square`);
  assert.ok(paid.length >= 2 && paid.length <= 4 && paid.every((d, i) => !i || d - paid[i - 1] >= 7), paid.join());
  // indoors nobody asks
  const q = life(from, 5, EV);
  donemOf(q).gor = { ...donemOf(w).gor };
  days(q, from, from + 3 * DAY);
  assert.equal(donemOf(q).f.ikaz, undefined);
});

test("a dog on a lead, a post, a parcel, bread by day and a chemist's are reasons; a bench is not", () => {
  const evening = at("2021-05-04", hm(18)),
    noon = at("2021-05-04", hm(12)),
    gig = { id: 1, kind: "kurye", from: "", what: "", pay: 10, need: "", stops: [], at: 0, mins: 60 } as unknown as World["player"]["phone"]["gig"],
    job = (post: string) => (w: World): void => void (w.player.career.job = { post, rung: 0, day: 0, m: 0, away: 0 } as unknown as World["player"]["career"]["job"]),
    out: [string, number, (w: World) => void, string][] = [
      ["nothing", evening, () => {}, ""],
      ["a parcel", evening, (w) => void (w.player.phone.gig = gig), "emanet"],
      ["on the way back from one", evening, (w) => void (donemOf(w).f.elde = evening - 20), "donus"],
      ["an hour after one", evening, (w) => void (donemOf(w).f.elde = evening - 60), ""],
      ["a cold", evening, (w) => void (w.player.body.flu = evening + DAY), "hasta"],
["a post, an hour after the shutter", evening, job("nalbur"), "is"],
      ["the door of a club, on the way home at half past three", at("2021-05-07", hm(3, 30)), job("pavyon"), "is"],
      ["a post that begins in the morning", evening, job("firin"), ""],
      ["a shop of one's own", evening, (w) => void (w.player.shop = { open: [hm(9), hm(17, 30)] } as unknown as World["player"]["shop"]), "is"],
      ["a dog", evening, (w) => void ((w.player.mah ??= {} as never), Object.assign(w.player.mah!, { kopek: { id: "d1" } }), (w.dogs = [{ id: "d1", x: w.player.x + 1, y: w.player.y }] as unknown as World["dogs"])), "kopek"],
      ["a dog that is somewhere else", evening, (w) => void ((w.player.mah ??= {} as never), Object.assign(w.player.mah!, { kopek: { id: "d1" } }), (w.dogs = [{ id: "d1", x: w.player.x + 20, y: w.player.y }] as unknown as World["dogs"])), ""],
      ["bread", noon, () => {}, "ekmek"],
      ["bread, from behind a wheel", noon, (w) => void (w.player.on = 1), ""],
      ["bread, from a bench", noon, (w) => void (w.player.seat = 3 as never), ""],
    ];
  for (const [what, m, put, why] of out) {
    const w = life(m);
    put(w);
    assert.equal(nedeni(w, m), why, what);
  }
  // and whoever has one is not written up, however long it takes
  const w = life(noon),
    had = w.player.money + w.player.fin.bank;
  donemOf(w).gor = Object.fromEntries(Object.keys(GUNLER).map((k) => [k, 1]));
  for (let d = 0; d < 10; d++) {
    w.player.phone.gig = gig;
    days(w, noon + d * DAY, noon + d * DAY + 600);
  }
  assert.equal(donemOf(w).f.ikaz, undefined);
  assert.equal(w.player.money + w.player.fin.bank, had);
});

test("whoever lets the days go by of themselves is at home when it has to be, and eats there", () => {
  const from = at("2021-04-05", hm(8)),
    w = life(from, 1);
  Object.assign(w.player.routine, { work: { k: "cikar", from: hm(8), to: hm(18), days: 127 }, food: "ucuz", free: "sahil", pays: true });
  w.player.fin.bank = 20000;
  handOver(w, true);
  let out = 0,
    papers = 0,
    hungry = 0;
  for (let i = 0; i < 50 * DAY * TPM; i++) {
    const was = donemOf(w).f.makbuz;
    step(w);
    if (donemOf(w).f.makbuz !== was) papers++;
    const m = minuteOf(w),
      p = w.player;
    if (w.tick % (15 * TPM)) continue;
    if (p.hunger > 96) hungry++;
    if (evdeKal(m) && roomAt(Math.floor(p.x), Math.floor(p.y)) === 0 && !p.held && !p.sleepUntil && !nedeni(w, m)) out++;
  }
  assert.equal(papers, 0);
  assert.ok(out <= 6, `${out} quarters of an hour out of doors for nothing, in fifty days`);
  assert.ok(hungry <= 4, `${hungry} quarters of an hour with nothing in the stomach`);
});

test("the corner of the screen knows when it begins and when it is over", () => {
  const spans: [string, number, [string, number, string, number] | null][] = [
    ["2020-12-09", hm(20), null],
    ["2020-12-09", hm(20, 20), ["2020-12-09", hm(21), "2020-12-10", hm(5)]],
    ["2020-12-10", hm(4, 59), ["2020-12-10", hm(4, 59), "2020-12-10", hm(5)]],
    ["2020-12-10", hm(5), null],
    // a Friday evening goes on until Monday morning
    ["2020-12-11", hm(21), ["2020-12-11", hm(21), "2020-12-14", hm(5)]],
    ["2021-04-29", hm(19), ["2021-04-29", hm(19), "2021-05-17", hm(5)]],
    ["2020-08-15", hm(23), null],
    ["2019-04-11", hm(12), null],
    ["2021-06-30", hm(22), ["2021-06-30", hm(22), "2021-07-01", 0]],
  ];
  for (const [d, t, want] of spans) {
    const got = yasak(at(d, t));
    assert.deepEqual(got && [got.from, got.to], want && [at(want[0], want[1]), at(want[2], want[3])], `${d} ${t}`);
  }
  assert.ok(ekmekSaati(at("2021-05-05", hm(10))) && !ekmekSaati(at("2021-05-05", hm(17))));
});

test("whoever catches it stays in, is brought soup, and is through with it; two needles make it a cold; nobody is well by walking about", () => {
  const m = at("2020-11-10", hm(15)),
    w = life(m),
    d = donemOf(w);
  assert.ok(salginRiski(w, m) > 0.002 && salginRiski(w, m) < 0.01 && salginRiski(w, at("2019-11-10", 600)) === 0 && salginRiski(w, at("2022-06-10", 600)) === 0);
  sorDis(w, "donem:hasta", "donem", true);
  momentAct(w, quietWay(w));
  assert.ok(!atHome(life(m)) && atHome(life(m, 5, EV)));
  assert.ok(evdemi(w) && dayOf(d.cov!.ev) - dayOf(m) === 14 && (w.player.body.flu ?? 0) > m && !w.player.body.fluMed);
  assert.equal(salginRiski(w, m + 60 * DAY), 0, "not again for a while");
  Object.assign(w.player, EV);
  const met = days(w, m + 1, m + 16 * DAY);
  assert.ok(met.some((q) => q.startsWith("iyi@")) && !evdemi(w), met.join());
  const y = w.player.stats.maneviyat,
    v = life(m);
  sorDis(v, "donem:hasta", "donem", true);
  momentAct(v, "2");
  assert.ok(v.player.stats.maneviyat < y - 6 && v.npcs.filter((n) => (n.flu ?? 0) > m).length >= 2, "whoever goes out with it takes it to somebody");
  // the needle: by age, twice, three weeks apart
  for (const [iso, yas] of ASI_SIRA) assert.ok(gunNo(iso) > gunNo("2021-01-01") && yas >= 18);
  const q = life(at("2021-06-19", hm(9)));
  q.player.bio.born = undefined as never;
  q.player.bio.age = 33;
  donemOf(q).gor = Object.fromEntries(Object.keys(GUNLER).map((k) => [k, 1]));
  assert.ok(!asiOlur(q));
  days(q, at("2021-06-20", hm(9)), at("2021-06-20", hm(11)));
  assert.ok(asiOlur(q) && q.player.phone.msgs.some((x) => /Sıra sende/.test(x.text)));
  // on a Sunday a door is a door, whoever's turn it is
  assert.ok(serviceView(q, "saglik").closed && /Kapalı/.test(serviceAct(q, "saglik", "asi", 0)) && donemOf(q).asi === 0);
  go(q, at("2021-06-21", hm(11)));
  assert.match(serviceAct(q, "saglik", "asi", 0), /Birinci doz/);
  assert.ok(!asiOlur(q) && serviceView(q, "saglik").groups.some((g) => g.title === "Aşı"));
  go(q, at("2021-07-12", hm(11)));
  assert.match(serviceAct(q, "saglik", "asi", 0), /İkinci doz/);
  assert.ok(donemOf(q).asi === 2 && salginRiski(q, minuteOf(q)) < salginRiski(life(minuteOf(q)), minuteOf(q)) * 0.5);
  sorDis(q, "donem:hasta", "donem", true);
  momentAct(q, "0");
  assert.equal(q.player.body.fluMed, true);
});

test("a street without current three evenings a year, a tap without water once or twice; both come back by themselves", () => {
  const n: Record<string, number> = { elektrik: 0, su: 0, hafif: 0 };
  for (let s = 1; s <= 20; s++) {
    const w = life(at("2018-01-01", 0), s);
    for (let d = gunNo("2018-01-01"); d < gunNo("2020-01-01"); d++) {
      go(w, d * DAY);
      const k = gelir(w, d);
      if (k) n[k]++;
    }
  }
  assert.ok(n.elektrik / 40 > 2 && n.elektrik / 40 < 5 && n.su / 40 > 0.7 && n.su / 40 < 2.6 && n.hafif / 40 > 0.1 && n.hafif / 40 < 0.8, JSON.stringify(n));
  // one of each, lived
  for (const k of ["elektrik", "su"] as const) {
    let w = life(0),
      d = 0;
    for (let s = 1; s < 9 && !d; s++) for (let q = gunNo("2018-03-01"); q < gunNo("2018-12-01"); q++) {
      w = life(q * DAY + 420, s);
      if (gelir(w, q) === k) {
        d = q;
        break;
      }
    }
    assert.ok(d, k);
    assert.ok(powerOn(w.player) && waterOn(w.player));
    let dark = 0;
    for (let m = d * DAY + 420; m < (d + 1) * DAY + 60; m++) {
      go(w, m);
      donemMinute(w, m, ask(w));
      if (w.player.career.at) momentAct(w, quietWay(w));
      if (k === "elektrik" ? !powerOn(w.player) : !waterOn(w.player)) dark++;
    }
    assert.ok(dark > 90 && dark < 720 && powerOn(w.player) && waterOn(w.player) && !karanlik(w), `${k}: ${dark} minutes`);
    assert.ok(w.player.done.donem === 1, "and it was asked about once");
  }
});

test("the light goes out over a table for two as well, but nobody asks about it between the soup and the bill", () => {
  const w = life(at("2018-03-05", hm(18, 50))),
    p = w.player;
  let d = dayOf(minuteOf(w));
  while (gelir(w, d) !== "elektrik") d++;
  go(w, d * DAY + hm(19));
  geziOf(w).plan = { k: "sofra", id: "sofra", m: d * DAY + hm(19, 30), who: "elif", st: "icinde", adim: 1 };
  let dark = 0;
  for (let m = d * DAY + hm(19); m < d * DAY + hm(21, 30) + 80 && dark < 40; m++) {
    go(w, m);
    donemMinute(w, m, ask(w));
    assert.equal(p.career.at, null, "one is not to be had just now");
    if (karanlik(w)) dark++;
  }
  assert.equal(dark, 40, "it is dark all the same");
  geziOf(w).plan = null;
  go(w, minuteOf(w) + 1);
  donemMinute(w, minuteOf(w), ask(w));
  assert.equal(p.career.at?.id, "donem:elektrik", "on the way home one talks about it");
});

test("a bag by the door and a policy for the walls: bought at a counter, one thing at a time, for what it costs", () => {
  const w = life(at("2018-05-08", hm(11)), 5, { x: 69.5, y: 9.9 }),
    p = w.player,
    had = p.money + p.fin.bank;
  for (const q of CANTA) assert.ok(serviceAct(w, "nalbur", `canta:${q.id}`, 0).length > 10, q.id);
  assert.ok(cantaTam(w) && Math.abs(had - (p.money + p.fin.bank) - CANTA.reduce((s, q) => s + q.tl, 0)) < 0.01);
  assert.equal(serviceAct(w, "nalbur", "canta:su", 0), "", "nothing goes in twice");
  assert.ok(serviceView(life(at("2018-05-06", hm(11))), "nalbur").closed, "shut on a Sunday");
  assert.ok(!serviceView(w, "banka").groups.some((g) => /deprem/.test(g.title)), "whoever owns no wall is not offered it");
  p.props.push({ id: "sq", kind: "daire", label: "Bir daire", base: 1, paid: 1, let: false });
  assert.ok(serviceView(w, "banka").groups.some((g) => /deprem/.test(g.title)) && daskTl(w) > 50 && daskTl(w) < 200);
  assert.match(serviceAct(w, "banka", "dask", 0), /Poliçe/);
  assert.ok(donemOf(w).dask > minuteOf(w) + 360 * DAY);
  assert.match(serviceAct(w, "banka", "dask", 0), /Olmadı/);
});

test("a year that is told has had its days as well; a life from before all this opens as it was; the same life has the same evenings", () => {
  const w = life(at("2020-01-02", hm(8)));
  w.paper = { from: 0 } as never;
  for (let d = gunNo("2020-01-02"); d < gunNo("2021-08-01"); d++) for (let t = 0; t < DAY; t += 60) {
    go(w, d * DAY + t);
    donemMinute(w, d * DAY + t, ask(w));
    assert.equal(w.player.career.at, null);
  }
  assert.ok(donemOf(w).gor.kapandi && donemOf(w).gor.bitti && w.feed.some((q) => /kâğıt/.test(q.text)));
  const old = life(at("2018-06-01", hm(12)));
  delete old.player.donem;
  const luck = JSON.stringify([old.rng, old.rng2]),
    back = decodeSave(encodeSave(old))!;
  assert.equal(back.player.donem, undefined);
  for (let m = at("2018-06-01", hm(12)); m < at("2018-06-04", 0); m++) if (!gelir(back, dayOf(m))) {
    go(back, m);
    donemMinute(back, m, ask(back));
  }
  assert.ok(!back.player.career.at && back.player.donem === undefined && JSON.stringify([back.rng, back.rng2]) === luck);
  const twice = [1, 2].map(() => {
    const q = life(at("2018-06-01", 0), 11),
      l: string[] = [];
    for (let d = gunNo("2018-06-01"); d < gunNo("2019-06-01"); d++) {
      go(q, d * DAY);
      l.push(gelir(q, d));
    }
    return l.join();
  });
  assert.equal(twice[0], twice[1]);
});

for (const [k, door, hour, want] of [
  ["salon", "salon", 11, ""],
  ["mac", "halisaha", 18, ""],
  ["idman", "halisaha", 11, ""],
  ["mac", "halisaha", 18, "saha"],
  ["idman", "halisaha", 11, "idman"],
  ["kutup", "kutup", 11, "odunc"],
  ["kutup", "kutup", 11, "return"],
  ["oyuna", "jeton", 15, "masa"],
  ["oyuna", "jeton", 15, "tenis"],
] as const) {
  test(`a routine keeps clear of a closed door even outside curfew: ${k} (${want || "training"})`, () => {
    for (const [iso, open] of [["2020-07-21", true], ["2020-04-21", false]] as const) {
      const m = at(iso, hm(hour)), w = life(m, 9, EV), r = w.player.routine;
      assert.ok(!evdeKal(m));
      assert.equal(!serviceView(w, door).closed, open);
      r.work.k = "yok";
      r.pays = want === "return";
      r.free = want ? "heves" : "ev";
      r.sport = { k: k === "oyuna" || k === "kutup" || want ? "yok" : k, days: 127 };
      if (want === "return") geziOf(w).kitap.push({ id: "martilar", by: dayOf(m), n: 0 });
      else if (want) hevesOf(w).l.push({ id: want, son: dayOf(m) + 1, b: 0, n: 1 });
      handOver(w, true);
      routineTick(w);
      assert.equal(r.at?.k === k, open, `${iso}: ${r.at?.k}`);
    }
  });
}

test("a gym pass already paid for works in the routine with an empty purse", () => {
  const m = at("2020-07-21", hm(11));
  for (const id of ["uye", "gunluk"]) {
    const w = life(m, 9, EV), p = w.player, r = p.routine;
    serviceAct(w, "salon", id, 0);
    p.money = 0;
    p.fin.bank = -340;
    r.work.k = "yok";
    r.pays = false;
    r.sport = { k: "salon", days: 127 };
    handOver(w, true);
    routineTick(w);
    assert.equal(r.at?.k, "salon");
  }
});

test("a ban from the gym counts for the routine as well", () => {
  const m = at("2020-07-21", hm(11)), w = life(m, 9, EV), p = w.player, r = p.routine;
  serviceAct(w, "salon", "uye", 0);
  p.govde!.f.kov = m + DAY;
  assert.equal(serviceView(w, "salon").groups[0].actions.length, 0);
  r.work.k = "yok";
  r.pays = false;
  r.sport = { k: "salon", days: 127 };
  handOver(w, true);
  routineTick(w);
  assert.notEqual(r.at?.k, "salon");
});

test("a wish for an evening out waits for the box office to open again", () => {
  for (const [iso, open] of [["2020-07-21", true], ["2020-04-21", false]] as const) {
    const m = at(iso, hm(11)), w = life(m, 9, EV), r = w.player.routine;
    r.work.k = "yok";
    r.free = "heves";
    r.pays = false;
    hevesOf(w).l.push({ id: "gece", son: dayOf(m) + 1, b: 0, n: 1 });
    handOver(w, true);
    routineTick(w);
    assert.equal(!!r.f["x:gece"], open);
    assert.equal(!!w.player.gezi?.plan, open);
  }
});

test("the routine cannot train for free if the fee stopped being affordable on the way", () => {
  const m = at("2020-07-21", hm(11)), w = life(m, 9, EV), p = w.player, r = p.routine;
  r.work.k = "yok";
  r.pays = false;
  r.sport = { k: "salon", days: 127 };
  handOver(w, true);
  routineTick(w);
  assert.equal(r.at?.k, "salon");
  const { x, y } = SERVICES.find((s) => s.id === "salon")!;
  Object.assign(p, { x, y, money: 0 });
  p.fin.bank = 0;
  routineTick(w);
  assert.ok(!p.done.salon);
  assert.equal(p.held, null);
});

test("the library stops taking returns when it shuts while the character is on the way", () => {
  const m = at("2020-07-21", hm(18, 59)), w = life(m, 9, EV), p = w.player, r = p.routine;
  r.work.k = "yok";
  r.free = "ev";
  r.pays = true;
  geziOf(w).f.kart = 1;
  geziOf(w).kitap.push({ id: "martilar", by: dayOf(m), n: 0 });
  handOver(w, true);
  routineTick(w);
  assert.equal(r.at?.k, "kutup");
  const { x, y } = SERVICES.find((s) => s.id === "kutup")!;
  Object.assign(p, { x, y });
  go(w, m + 10);
  assert.ok(serviceView(w, "kutup").closed);
  routineTick(w);
  assert.equal(p.gezi?.kitap.length, 1);
});

test("a workout done by hand already counts for the routine", () => {
  const m = at("2020-07-21", hm(11)), w = life(m, 9, EV), p = w.player, r = p.routine;
  serviceAct(w, "halisaha", "idman", 0);
  assert.equal(p.done.idmanDay, dayOf(m));
  go(w, p.sleepUntil);
  Object.assign(p, EV, { held: null, sleepUntil: 0 });
  r.work.k = "yok";
  r.pays = false;
  r.sport = { k: "idman", days: 127 };
  handOver(w, true);
  routineTick(w);
  assert.notEqual(r.at?.k, "idman");
});

for (const k of ["ders", "sinav"] as const) {
  test(`the routine, the agenda and the school page agree on where to sit for a ${k}`, () => {
    for (const [iso, remote] of [["2020-07-21", false], ["2020-04-21", true]] as const) {
      const m = at(iso, hm(19)), w = life(m - DAY, 9, EV), p = w.player;
      assert.match(enrol(w, "saglik"), /kaydın yapıldı/);
      if (k === "sinav") p.school.at!.exam = m;
      go(w, m - 10);
      const call = schoolCall(w)!;
      assert.equal(call.k, k);
      assert.equal(call.name.includes("ekranda"), remote);
      assert.deepEqual(nextCall(w), { m, x: call.x, y: call.y });
      assert.equal(agenda(w).find((e) => e.id === k)!.note.includes("ekranda"), remote);
      const page = schoolPage(w, () => "", (id) => id, (r) => r.flat().join(" "));
      assert.ok(page.includes(`yol:${call.x}:${call.y}`));
      assert.equal(page.includes("ekranda"), remote);
      Object.assign(p, { x: call.x, y: call.y });
      handOver(w, true);
      routineTick(w);
      assert.equal(k === "ders" ? p.held : p.career.at?.k, k);
    }
  });
}

test("a remote course directs the student home on enrolment and in the exam reminder", () => {
  const m = at("2020-04-21", hm(19)), w = life(m - 6 * DAY, 9, EV);
  assert.match(enrol(w, "saglik"), /ekranda/);
  w.player.school.at!.exam = m;
  go(w, at("2020-04-18", hm(9)));
  schoolMinute(w, minuteOf(w));
  assert.ok(w.player.phone.msgs.some((q) => q.from === "okul" && q.text.includes("ekranda")));
});
