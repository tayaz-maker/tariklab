// What the street gets up to by itself (sim/people/olay.ts): that it stands where one can walk to it and at an hour at which it could happen, that there is never
// more than one of it and never too often, that everybody can do something about it with an empty pocket, that whoever walks past something grave has
// been seen, that whoever runs can be caught and can get away, and that what is said about a heart, a helmet, a smell of gas is what a course says.
import test from "node:test";
import assert from "node:assert/strict";
import type { World } from "../core/types.ts";
import { DAY, TPM, dateOf, dayOf, dowOf, hm, minuteOf, todOf, KOSU, YURU } from "../core/time.ts";
import { momentAct, momentView, ownToAnswer, quietWay } from "../sim/work/career.ts";
import { createWorld } from "../sim/create.ts";
import { disBench, disMinute, disOwn, disTale } from "../sim/play/dis.ts";
import { step } from "../sim/engine.ts";
import { huyOf } from "../sim/body/habit.ts";
import { acil, basla, bilgi, emptySok, hizi, kalpEl, kalpSans, kos, olayBak, olayDef, olayMinute, olayNear, olayTick, sokOf } from "../sim/people/olay.ts";
import { findPath } from "../sim/path.ts";
import { ATTRS } from "../sim/rpg.ts";
import { serviceAct, serviceView } from "../sim/services.ts";
import { matchLookOf } from "../sim/people/yuzsuz.ts";
import type { Way } from "../world/crime/nizam.ts";
import { KART, KONUSAN, KURS, OLAYLAR, TEK_NUMARA } from "../world/people/olay.ts";
import { SPOTS, homeOfTier, homeSpots, isOpen, roomAt } from "../world/map.ts";

const at = (day: number, tod: number): number => day * DAY + tod;
/** A quiet afternoon in June, out of doors, with nothing in the diary. */
function life(seed = 5, m = at(48, hm(14))): World {
  const w = createWorld(seed, "Deniz", undefined, true, {}),
    p = w.player;
  if (p.opening) p.opening.at = "";
  w.tick = (m - 300) * TPM;
  w.weather = { kind: "clear", from: 0, to: 0 };
  Object.assign(p, { money: 600, hunger: 10, energy: 90, x: 60.5, y: 12.2 });
  p.fin.bank = 1000;
  p.rent.due = p.phone.plan = p.career.next = 1e12;
  p.service.st = "yapti";
  if (p.family) p.family.next = 1e12;
  if (p.nizam) p.nizam.adam.next = p.nizam.rica.next = 1e12;
  huyOf(w).f.ilk = 1e9;
  for (const n of w.npcs) n.hidden = n.hidden === "away" ? null : n.hidden;
  return w;
}
const go = (w: World, m: number): void => void (w.tick = (m - 300) * TPM),
  free = (w: World): void => void Object.assign(w.player, { held: null, sleepUntil: 0, energy: 90 }),
  asked = (w: World): ((id: string, what: string, own?: boolean) => void) => (id, what, own = false) => void (w.player.career.at = { k: "dis", id, m: minuteOf(w), what, step: 0, ...(own ? { score: 1 } : {}) }),
  put = (w: World, id: string, x = w.player.x + 1.5, y = w.player.y): NonNullable<World["olay"]> => basla(w, olayDef(id)!, [x, y]);

test("each of them stands where one can walk to it, on ground that is open, and nobody stands inside a wall", () => {
  assert.equal(OLAYLAR.length, 18);
  assert.equal(new Set(OLAYLAR.map((o) => o.id)).size, 18);
  assert.ok(OLAYLAR.filter((o) => o.agir).length >= 6, "six or more where a life may hang on it");
  for (const o of OLAYLAR) {
    assert.ok(o.sik > 0 && o.dk >= 5 && o.dk <= 60 && o.saat[0] !== o.saat[1] && o.gor.length > 40 && o.kendi.length > 40, o.id);
    for (const [x, y] of o.yer) {
      assert.equal(roomAt(Math.floor(x), Math.floor(y)), 0, `${o.id} ${x},${y}: out of doors`);
      assert.ok(isOpen(Math.floor(x), Math.floor(y)), `${o.id} ${x},${y}`);
      assert.ok(findPath(27.5, 18.5, x, y).length > 0, `${o.id} ${x},${y}: there is a way from the square`);
      for (const k of o.sahne) assert.ok(isOpen(Math.floor(x + k.x), Math.floor(y + k.y)), `${o.id} ${x},${y}: ${k.f} stands in a wall`);
    }
    for (const k of o.sahne) assert.ok(matchLookOf(k.f).build >= 0, k.f);
    assert.ok(o.kimin || KONUSAN[o.id], `${o.id}: whoever speaks is called something`);
    // out of nowhere, in every month and at every hour that it can be
    assert.ok(!o.ay || o.ay.every((a) => a >= 1 && a <= 12), o.id);
  }
});

test("every question can be answered by anybody with an empty pocket and no luck, and says how it goes wrong", () => {
  const letters = "amprsthnioeyblH";
  for (const o of OLAYLAR) for (const [i, s] of o.adim.entries()) {
    assert.ok(s.ways.length >= 2 && s.ways.length <= 4, s.id);
    assert.ok(s.ways.some((q: Way) => !q[1] && !/(^| )p-/.test(q[3])), `${s.id}: a way for whoever has nothing`);
    for (const [label, check, ok, fx, no, nofx] of s.ways) {
      assert.ok(label.length <= 60, `${s.id}: ${label}`);
      assert.equal(!!check, no !== undefined, `${s.id}: ${label}`);
      if (check) assert.ok(ATTRS.includes(check[0] as (typeof ATTRS)[number]) && check[1] >= 3 && check[1] <= 7, `${s.id}: ${check}`);
      for (const t of [s.t, ok, ...(no ? [no] : [])]) assert.match(t, /[.!?…"]$/, `${s.id}: ${t.slice(-40)}`);
      for (const q of [fx, ...(nofx ? [nofx] : [])].join(" ").split(" ").filter(Boolean)) assert.ok(q.startsWith("!") || (letters.includes(q[0]) && Number.isFinite(Number(q.slice(1)))), `${s.id}: ${q}`);
    }
    for (const [way, q] of s.ways.entries()) {
      if (/(^| )p-/.test(q[3])) continue; // with an empty pocket that one is not there
      const w = life(way + 3);
      Object.assign(w.player, { money: 0 });
      w.player.fin.bank = 0;
      const e = put(w, o.id);
      if (o.id === "kapkac" && !i) e.yaka = 1;
      asked(w)(`olay:${o.id}:${i}`, "sokak", true);
      const v = momentView(w)!;
      assert.ok(v && v.text.length > 20 && v.title === o.ad && v.who.name && !/[{}]|undefined/.test(v.text + v.ways.map((q) => q.label).join()), `${o.id}: ${v?.text}`);
      assert.ok(ownToAnswer(w.player.career.at!));
      const said = momentAct(w, String(way));
      assert.ok(said.length > 20 && !/[{}]|undefined|NaN/.test(said), `${o.id}: ${said}`);
      assert.equal(w.player.career.at, null, o.id);
      assert.ok(w.olay?.st === "son" && w.olay.until > minuteOf(w), "it does not vanish under one's hands");
      assert.equal(w.player.held, "sokakta");
      assert.equal(w.player.done.karisti, 1);
    }
  }
});

test("what is said where a life hangs on it is what a first-aid course says", () => {
  const way = (id: string, k: number): Way => olayDef(id)!.adim[0].ways[k],
    all = KART.satir.join(" ");
  // the way that helps comes first and teaches; the others are put right by somebody who knows, and nobody dies of them on the page
  for (const o of OLAYLAR.filter((q) => q.agir)) {
    assert.match(o.adim[0].ways[0][3], /!(bildi|kurtuldu)/, o.id);
    for (const q of o.adim[0].ways) assert.match(q[3], /!(bildi|kurtuldu|ogren)/, `${o.id}: ${q[0]}`);
  }
  assert.match(way("kurye", 0)[0], /Kaska dokunma/);
  assert.match(way("kurye", 1)[2], /kask çıkarılmaz/);
  assert.match(way("inme", 1)[2], /yedirilmez/);
  assert.match(way("gaz", 0)[2], /Düğmeye dokunmadınız, zile basmadınız/);
  assert.match(way("duman", 2)[2], /Yangında asansöre binilmez/);
  assert.match(all, /dakikada 100-120, beş santim/);
  assert.match(all, /187/);
  assert.match(all, /kaskı çıkarma/);
  // no card and no question gives anybody a dose or a drug to take
  assert.doesNotMatch(OLAYLAR.map((o) => JSON.stringify(o)).join() + all, /\bmg\b|miligram|aspirin/i);
});

test("one number since the summer of 2021, three before it, and the word that hangs on it goes with it", () => {
  const day = (y: number, mo: number, d: number): number => {
    for (let k = 0; ; k++) {
      const q = dateOf(k * DAY + 720);
      if (q.y === y && q.mo === mo && q.d === d) return k;
    }
  };
  assert.equal(TEK_NUMARA, "2021-07-01");
  const before = day(2021, 6, 30),
    after = day(2021, 7, 1);
  assert.equal(acil(at(before, 720), "155"), "155");
  assert.equal(acil(at(before, 720), "110"), "110");
  assert.equal(acil(at(after, 720), "155"), "112");
  for (const [d, want] of [[before, /155'i ara/], [after, /112'yi ara/]] as const) {
    const w = life(4, at(d, hm(14)));
    const t = disTale(w, { k: "dis", id: "olay:kapkac:0", m: minuteOf(w), what: "sokak", step: 0 })!;
    assert.match(t.ways.map((q) => q[0]).join("|"), want);
    assert.doesNotMatch(JSON.stringify(t), /[{}]110|112'[iu][ "]/);
  }
});

test("it comes by itself: not in the first days, one at a time, some days apart, never the same one twice in a season", () => {
  const seen: { id: string; day: number; tod: number; m: number }[] = [];
  for (let seed = 1; seed <= 4; seed++) {
    const w = life(seed, at(0, hm(9))),
      p = w.player,
      ask = asked(w),
      mine: typeof seen = [];
    let had: string | null = null;
    for (let m = at(0, hm(9)); m < at(260, 0); m += 1) {
      const tod = m % DAY;
      if (tod < hm(8)) {
        m += hm(8) - 1;
        continue;
      }
      go(w, m);
      // up and down the high street all day
      const s = (m * 0.6) % 200;
      Object.assign(p, { x: 10 + (s < 100 ? s : 200 - s), y: 12.2 });
      p.career.at = null;
      olayMinute(w, m, ask);
      if (w.olay?.st === "kac") Object.assign(w.olay, { st: "var", kacti: 1 }); // nobody runs after them here
      const now = w.olay ? `${w.olay.id}${w.olay.m}` : null;
      if (now && now !== had) mine.push({ id: w.olay!.id, day: dayOf(m), tod, m });
      had = now;
    }
    assert.ok(mine.length >= 30 && mine.length <= 75, `${seed}: ${mine.length} in two hundred and sixty days`);
    assert.ok(mine[0].day >= 4, `${seed}: the first on day ${mine[0].day}`);
    mine.forEach((q, i) => {
      const o = olayDef(q.id)!,
        [a, b] = o.saat;
      assert.ok(a <= b ? q.tod >= a && q.tod < b : q.tod >= a || q.tod < b, `${q.id} at ${q.tod}`);
      assert.ok(!o.ay || o.ay.includes(dateOf(q.m).mo), q.id);
      assert.ok(!o.gun || o.gun.includes(dowOf(q.m)), q.id);
      if (i) assert.ok(q.day - mine[i - 1].day >= 3, `${q.day} after ${mine[i - 1].day}`);
      const last = mine.slice(0, i).filter((z) => z.id === q.id).at(-1);
      if (last) assert.ok(q.day - last.day >= 70, `${q.id} again after ${q.day - last.day}`);
    });
    seen.push(...mine);
  }
  assert.ok(new Set(seen.map((q) => q.id)).size >= 14, `of eighteen, ${new Set(seen.map((q) => q.id)).size} in four lives of a spring, a summer and an autumn`);
});

test("nothing begins while one is indoors, asleep, on wheels or in the middle of something", () => {
  const w = life(3, at(48, hm(13))),
    p = w.player,
    ask = asked(w),
    tries = (set: () => void): boolean => {
      w.olay = null;
      Object.assign(p, { x: 60.5, y: 12.2, held: null, sleepUntil: 0 });
      p.phone.gig = null;
      w.convo = null;
      set();
      for (let m = at(48, hm(13)); m < at(48, hm(17)); m += 5) {
        go(w, m);
        Object.assign(sokOf(w), { next: 0, son: {} });
        olayMinute(w, m, ask);
        if (w.olay) return true;
      }
      return false;
    };
  assert.equal(tries(() => undefined), true, "out in the street it does");
  assert.equal(tries(() => Object.assign(p, { sleepUntil: 1e9 })), false);
  assert.equal(tries(() => Object.assign(p, { held: "vardiya" })), false);
  assert.equal(tries(() => void (p.phone.gig = { kind: "paket" } as never)), false);
  assert.equal(tries(() => Object.assign(p, { x: 87.5, y: 7.5 })), false, "indoors");
});

test("whoever walks past something grave has been seen, and takes it home; nobody minds about balloons", () => {
  const past = (id: string): { w: World; moral: number; itibar: number } => {
    const w = life(9),
      p = w.player,
      ask = asked(w),
      was = { moral: p.stats.moral, itibar: p.stats.itibar },
      n = w.npcs.find((q) => q.id === "songul")!;
    Object.assign(n, { hidden: null, x: 62, y: 12.2 });
    put(w, id, 62.5, 11);
    let m = minuteOf(w);
    for (const x of [58, 61, 66, 72, 76]) {
      go(w, ++m);
      p.x = x;
      olayMinute(w, m, ask);
    }
    assert.equal(w.olay!.gor !== undefined && w.olay!.gec, 1, id);
    assert.equal(p.done.gecti, 1);
    return { w, moral: p.stats.moral - was.moral, itibar: p.stats.itibar - was.itibar };
  };
  const grave = past("inme"),
    light = past("balonlar");
  assert.ok(grave.moral < -2 && grave.itibar < -1, JSON.stringify([grave.moral, grave.itibar]));
  assert.ok(grave.w.talk.list.some((r) => /Deniz/.test(r.text)), "and it is told");
  assert.ok(light.itibar > -0.3 && light.moral > -1.5 && !light.w.talk.list.some((r) => /Deniz/.test(r.text)), String(light.itibar));
  // left alone it goes the way it goes, and one reads about it
  const w = life(9),
    o = put(w, "duman", 75, 11),
    n = w.feed.length;
  go(w, o.until + 1);
  olayMinute(w, o.until + 1, asked(w));
  assert.equal(w.olay, null);
  assert.ok(w.feed.length === n + 1 && w.feed.at(-1)!.text === olayDef("duman")!.kendi);
});

test("somebody runs with a bag: whoever runs after them has them as a rule, whoever strolls does not", () => {
  assert.ok(hizi(0) > KOSU && hizi(20) < KOSU && hizi(20) >= YURU, "faster than one runs to begin with, slower in the end");
  const chase = (run: boolean, seed: number): { caught: boolean; secs: number } => {
    const w = life(seed),
      p = w.player,
      ask = asked(w);
    Object.assign(p, { x: 49.5, y: 11.8 });
    const o = put(w, "kapkac", 52.5, 11.4);
    o.gor = minuteOf(w);
    kos(w, o);
    assert.ok(w.olay!.st === "kac" && w.olay!.path!.length > 20);
    for (let t = 0; t < 60 * TPM; t++) {
      w.tick++;
      const q = w.olay!,
        dx = q.kx! - p.x,
        dy = q.ky! - p.y,
        d = Math.hypot(dx, dy) || 1,
        v = (run ? KOSU : YURU) / TPM;
      p.x += (dx / d) * Math.min(v, d);
      p.y += (dy / d) * Math.min(v, d);
      olayTick(w, ask);
      if (p.career.at) {
        assert.equal(p.career.at.id, "olay:kapkac:0");
        assert.ok(w.olay!.yaka && p.done.yakaladi === 1);
        return { caught: true, secs: t / TPM };
      }
      if (w.olay!.kacti) return { caught: false, secs: t / TPM };
    }
    return { caught: false, secs: 60 };
  };
  const ran = [1, 2, 3, 4, 5].map((s) => chase(true, s)),
    strolled = [1, 2, 3, 4, 5].map((s) => chase(false, s));
  assert.ok(ran.every((q) => q.caught && q.secs > 3 && q.secs < 40), JSON.stringify(ran));
  assert.ok(strolled.every((q) => !q.caught), JSON.stringify(strolled));
  // gone: she is still sitting there, and can be sat down beside
  const w = life(2),
    o = put(w, "kapkac");
  Object.assign(o, { kacti: 1, gor: 1 });
  assert.match(olayNear(w)!.label, /^Yaklaş · /);
  olayBak(w, asked(w));
  assert.equal(w.player.career.at!.id, "olay:kapkac:1");
});

test("a heart: one's own two hands are better than the dice, a course is better than a film, and nobody is sure", () => {
  const w = life(6),
    p = w.player;
  assert.equal(bilgi(w), 0);
  const film = kalpSans(w);
  assert.ok(film < 0.5 && kalpEl(w, 0.95) > 0.75 && kalpEl(w, 0.2) < 0.35 && kalpEl(w, 1) < 0.95, JSON.stringify([film, kalpEl(w, 0.95)]));
  put(w, "kalp");
  asked(w)("olay:kalp:0", "sokak", true);
  const v = momentView(w)!;
  assert.ok(v.ways[0].id === "e" && v.ways[0].far, "with one's own hands, first of all");
  const b = disBench(w, "mesai", "e")!;
  assert.equal(b.oyun, "masaj");
  // the count of it is what decides
  const lives = (el: number): number => {
    let ok = 0;
    for (let s = 1; s <= 80; s++) {
      const q = life(s);
      put(q, "kalp");
      asked(q)("olay:kalp:0", "sokak", true);
      disBench(q, "mesai", "e");
      q.player.dis!.f.el = el;
      momentAct(q, "e");
      assert.equal(q.player.career.at, null);
      assert.ok(q.player.dis!.f.el === undefined && q.olay!.arac === "ambulans");
      ok += q.player.done.yardim ? 1 : 0;
    }
    return ok / 80;
  };
  const good = lives(0.95),
    bad = lives(0.2);
  assert.ok(good > 0.68 && bad < 0.42, `${good} ${bad}`);
  // a card the first time somebody comes with a light; a Saturday over a doll
  const c = life(8, at(first(5), hm(13)));
  put(c, "kurye");
  asked(c)("olay:kurye:0", "sokak", true);
  assert.match(momentAct(c, "0"), /kart/);
  assert.ok(c.player.sok!.f.kart === 1 && bilgi(c) === 1);
  free(c);
  const before = kalpSans(c);
  assert.match(serviceAct(c, "saglik", "kurs112", 0), /Kâzım/);
  assert.ok(c.player.done.ilkyardim === 1 && bilgi(c) === 3 && kalpSans(c) > before && c.player.held === "ders");
  assert.ok(serviceView(c, "saglik").groups.some((g) => g.title === KURS.ad && g.actions[0].off === KURS.var));
  const tuesday = life(8, at(first(1), hm(13)));
  assert.ok(serviceView(tuesday, "saglik").groups.find((g) => g.title === KURS.ad)!.actions[0].off, "only on a Saturday");
  void p;
});
/** The first day from the seventh of June on that is this day of the week (0 is a Monday). */
function first(dow: number): number {
  for (let d = 50; ; d++) if (dowOf(d * DAY) === dow) return d;
}

test("some days later somebody stands at the door, once; whoever was not helped does not come", () => {
  for (const [id, way, comes] of [["kurye", "0", true], ["kurye", "1", false], ["cocuk", "0", true]] as const) {
    const w = life(7),
      p = w.player,
      ask = asked(w);
    put(w, id);
    ask(`olay:${id}:0`, "sokak", true);
    momentAct(w, way);
    free(w);
    w.olay = null;
    assert.equal(p.sok!.dost.length, comes ? 1 : 0, `${id} ${way}`);
    if (!comes) continue;
    const due = p.sok!.dost[0].m;
    assert.ok(due > minuteOf(w) + 3 * DAY && due < minuteOf(w) + 14 * DAY);
    // for as long as one is out in the street nobody knocks, a day after the time as well
    for (let m = due - (due % 5) - 60; m < due + DAY; m += 5) {
      go(w, m);
      sokOf(w).next = 1e6;
      olayMinute(w, m, ask);
      assert.ok(!p.career.at, "there is no door in the middle of a street");
    }
    const from = minuteOf(w) - DAY,
      b = SPOTS[homeSpots(homeOfTier(p.home.tier)).bed];
    Object.assign(p, { x: b.x, y: b.y });
    for (let m = from - (from % 5) + 5; m < due + 3 * DAY && !p.career.at; m += 5) {
      go(w, m);
      sokOf(w).next = 1e6;
      olayMinute(w, m, ask);
      if (p.career.at) assert.ok(m >= due && todOf(m) >= hm(10) && todOf(m) < hm(21), String(todOf(m)));
    }
    assert.equal(p.career.at!.id, `dost:${id}`);
    assert.ok(!disOwn(p.career.at!), "a visit may be answered for one");
    const v = momentView(w)!;
    assert.equal(v.who.name, olayDef(id)!.sonra![0]);
    const mood = p.stats.moral;
    momentAct(w, quietWay(w)!);
    assert.ok(p.stats.moral > mood && !p.sok!.dost.length);
  }
});

test("whoever lives by the routine goes and looks, and where a life hangs on it asks first", () => {
  for (const [id, own] of [["duman", true], ["marti", false]] as const) {
    const w = life(5),
      p = w.player;
    p.routine.on = true;
    put(w, id, p.x + 4, p.y);
    disMinute(w, minuteOf(w));
    assert.equal(p.career.at?.id, `olay:${id}:0`);
    assert.equal(ownToAnswer(p.career.at!), own, id);
  }
});

test("a life from before all this has none of it, draws no luck for it, and goes on; a day with one of them in it runs", () => {
  const w = life(5);
  assert.ok(!w.player.sok && !w.olay);
  delete w.player.sok;
  delete w.olay;
  const rng = w.rng2;
  for (let m = at(1, hm(9)); m < at(3, hm(9)); m++) olayMinute(w, m, asked(w));
  assert.equal(w.rng2, rng, "the first days cost nothing");
  const q = JSON.parse(JSON.stringify(life(5))) as World;
  basla(q, olayDef("kurye")!, [64.5, 11.6]);
  for (let i = 0; i < 90 * TPM; i++) step(q);
  assert.equal(q.olay, null, "it has ended by itself");
  assert.deepEqual(Object.keys(emptySok()).sort(), ["dost", "f", "next", "son"]);
});
