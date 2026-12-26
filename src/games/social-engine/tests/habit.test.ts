import test from "node:test";
import assert from "node:assert/strict";
import type { World } from "../core/types.ts";
import { DAY, TPM, dayOf, dowOf, hm, minuteOf, todOf } from "../core/time.ts";
import { agenda } from "../sim/time/agenda.ts";
import { bestWay, momentAct, momentView, ownToAnswer, quietWay } from "../sim/work/career.ts";
import { createWorld } from "../sim/create.ts";
import { gambleMinute } from "../sim/play/gamble.ts";
import { TRUE, down, habitDates, habitLines, habitMinute, halt, huyOf, lead, night, run, stage, take, tellDoctor, used } from "../sim/body/habit.ts";
import { findTarget, talkChoose, talkStart } from "../sim/player.ts";
import { decodeSave, encodeSave } from "../sim/save.ts";
import { serviceAct, serviceView } from "../sim/services.ts";
import { attendMeeting } from "../sim/people/story.ts";
import { DRUGS, STUFF, YOKS, bust, consume, viceMinute, withdrawal, without } from "../sim/body/vice.ts";
import { yearWhy } from "../sim/time/years.ts";
import { BASAMAK, HUYLAR, IZLER, IZ_YOL, KENDI, TEKLIF, karisim, type Kin } from "../world/body/habits.ts";
import { BORC, GUNLER, HALKA, HALKA_YOL, KAYMA, KOMSU, POLI, SABAH, SORAN, SUPHE, TABURCU, TAHLIL, YATIS, YENI, YIL } from "../world/body/mend.ts";
import { ACAN, GECE, HALA, OYALA, SES } from "../world/body/voice.ts";
import type { Tale } from "../world/crime/nizam.ts";

void findTarget;
const KEYS = Object.keys(HUYLAR);
/** Somebody grown up, with work, a roof and a taste for something. */
function life(key = "", dep = 60, seed = 5): World {
  const w = createWorld(seed, "Deniz", undefined, true, {}),
    p = w.player;
  w.tick = (41 * DAY + hm(12) - 300) * TPM;
  w.weather = { kind: "clear", from: 0, to: 0 };
  Object.assign(p, { money: 1500, hunger: 25, energy: 80 });
  p.fin.bank = 3000;
  p.career.next = p.rent.due = p.phone.plan = 1e9;
  if (p.family) p.family.next = 1e9;
  p.rpg.attr.irade = p.rpg.attr.zihin = 4;
  if (key) {
    p.body.dep[key] = dep;
    p.body.last[key] = minuteOf(w) - 14 * 60;
    huyOf(w).k[key] = { n: 60, since: 0, top: dep, days: [], birak: 0, slip: -99 };
    p.huy!.f.ilk = 1e9;
  }
  return w;
}
const go = (w: World, m: number): void => {
  w.tick = (m - 300) * TPM;
  minuteOf(w);
};
type Pick = (w: World, kind: string) => string;
type Opt = { meet?: boolean; moral?: number; wage?: number; seen?: (kind: string, w: World) => void; each?: (m: number) => void };
/** The body, the habit and an ordinary day around them: sleep, food, work, now and then a word with somebody. */
function days(w: World, n: number, pick: Pick, o: Opt = {}): Record<string, number> {
  const p = w.player,
    from = minuteOf(w),
    met: Record<string, number> = {};
  for (let m = from + 1; m <= from + n * DAY && !w.over; m++) {
    go(w, m);
    const tod = todOf(m);
    if (p.sleepUntil && m >= p.sleepUntil) {
      p.sleepUntil = 0;
      p.held = null;
    }
    if (tod === hm(7)) {
      p.energy = Math.max(p.energy, 78);
      p.stats.moral = Math.min(100, p.stats.moral + (o.moral ?? 4));
      p.stats.saglik = Math.min(100, p.stats.saglik + 0.8);
      p.hunger = 25;
      p.done.gig = (p.done.gig ?? 0) + 1;
      p.money += o.wage ?? 47;
    }
    if (tod === hm(12) && dayOf(m) % 2 === 0) (p.met.ferhat ??= { n: 0, day: -1, facts: 0, small: -1, news: -1 }).day = dayOf(m);
    if (tod === hm(18)) {
      p.hunger = dayOf(m) % 5 === 0 ? 60 : 30;
      p.energy = 45;
      p.money = Math.max(0, p.money - 25);
    }
    if (tod === hm(20) && o.meet && dowOf(m) === 3 && !p.held) attendMeeting(w);
    viceMinute(w, m);
    gambleMinute(w, m);
    habitMinute(w, m);
    o.each?.(m);
    for (let i = 0; i < 5 && p.career.at?.k === "huy"; i++) {
      const kind = p.career.at.id.split(":")[0],
        v = momentView(w)!;
      met[kind] = (met[kind] ?? 0) + 1;
      o.seen?.(kind, w);
      assert.ok(v.ways.length >= 1 && v.text.length > 10, `${p.career.at.id} ${p.career.at.what}`);
      assert.doesNotMatch([v.text, v.title, v.who.name, ...v.ways.map((q) => q.label)].join(" "), /[{}]|undefined|NaN/, p.career.at.id);
      const id = pick(w, kind);
      assert.ok(v.ways.some((q) => q.id === id), `${kind}: ${id} of ${v.ways.map((q) => q.id)}`);
      const said = momentAct(w, id);
      assert.doesNotMatch(said, /[{}]|undefined|NaN/, said);
    }
    p.career.at = null;
    w.convo = null;
    if (p.held === "nezaret") {
      p.held = null;
      p.sleepUntil = 0;
    }
  }
  return met;
}
const calm: Pick = (w) => quietWay(w);
/** Rings nobody, goes nowhere, does what they are best at. */
const alone: Pick = (w, kind) => {
  if (kind !== "ses") return quietWay(w);
  const v = momentView(w)!,
    id = bestWay(w),
    roll = v.ways.filter((q) => q.check).sort((a, b) => b.chance! - a.chance!)[0];
  return id !== "t" ? id : w.player.career.at!.step && v.ways.some((q) => q.id === "s") && roll.chance! < 0.7 ? "s" : roll.id;
};
const helped: Pick = (w, kind) => (kind === "poli" ? "0" : kind === "halka" ? "1" : bestWay(w));
const sponsor = (w: World): void => {
  const p = w.player;
  huyOf(w).bilen.ferhat = 1;
  p.story.hasan = { at: "hasan3", wait: 1e12, end: "", f: { sponsor: 1, invited: 1 } };
};

test("the days without each of them go as their own calendar says", () => {
  const at = (k: string, h: number): number => without(k, h * 60, 0),
    peak = (k: string): [number, number] => {
      const hours = Array.from({ length: 1300 }, (_, h) => at(k, h)),
        top = Math.max(...hours);
      return [hours.findIndex((v) => v >= top - 0.02) / 24, (hours.length - 1 - [...hours].reverse().findIndex((v) => v >= top - 0.02)) / 24];
    };
  for (const k of KEYS) assert.ok(YOKS[k] && at(k, 1) === 0 && at(k, 24 * 60) === 0, `${k} begins and ends`);
  // when the worst of it is: from day, to day
  const said: Record<string, [number, number]> = { alkol: [1.9, 3.1], sigara: [2.8, 3.2], esrar: [2, 6.2], bonzai: [0.8, 1.2], amfetamin: [1.2, 1.7], buz: [1, 1.5], kokain: [0.9, 1.1], ekstazi: [1.9, 4.1], ketamin: [1.9, 2.4], eroin: [1.9, 3.1], sakin: [6.7, 14.4], kapsul: [2.4, 2.7], kumar: [1.9, 2.7] };
  for (const [k, [a, b]] of Object.entries(said)) {
    const [from, to] = peak(k);
    assert.ok(from >= a && to <= b, `${k}: worst from day ${from.toFixed(1)} to ${to.toFixed(1)}, said ${a}–${b}`);
  }
  assert.ok(at("eroin", 9) > 0 && at("eroin", 24 * 11) < 0.05, "8–24 hours to begin, ten days to go");
  assert.ok(at("alkol", 24 * 7) < 0.15 && at("sakin", 24 * 25) > 0.2 && at("esrar", 24 * 18) > 0.1, "a week; weeks; sleep for three weeks");
  // whoever is only fond of it feels nothing; a doctor takes two thirds of it
  const w = life("eroin", 20),
    m = minuteOf(w);
  assert.equal(withdrawal(w.player, "eroin", m + 2 * DAY), 0);
  w.player.body.dep.eroin = 80;
  const bare = withdrawal(w.player, "eroin", m + 2 * DAY);
  w.player.huy!.tedavi = { k: "ilac", m, until: m + 60 * DAY, n: 0, miss: 0 };
  assert.ok(bare > 60 && withdrawal(w.player, "eroin", m + 2 * DAY) < bare * 0.4);
});

test("every one of them can be met, felt and slept off, in whole sentences", () => {
  for (const k of KEYS) {
    const q = HUYLAR[k];
    assert.ok(q.sor.length >= 2 && q.an.length >= 2 && q.ertesi.length && q.kriz.length === 4 && q.what.length > 30, k);
    if (k === "kumar") continue;
    const w = life(k, 30),
      p = w.player,
      id = k === "alkol" ? "raki" : k;
    p.inv[id] = 1;
    const said = consume(w, id);
    assert.ok(said.length > 12 && !(p.inv[id] > 0), `${k}: ${said}`);
    assert.equal(p.huy!.k[k].n, 61, "one evening more");
    used(w, k);
    assert.equal(p.huy!.k[k].n, 61, "and only one, however often");
    if (p.held) continue;
    days(w, 1, calm);
    assert.ok(!Object.keys(p.body.high).length, `${k} wears off`);
  }
});

test("nothing tells how, how much or where from; nobody in it is a child; nothing praises it", () => {
  const all: string[] = [],
    walk = (v: unknown): void => {
      if (typeof v === "string") all.push(v);
      else if (Array.isArray(v)) v.forEach(walk);
      else if (v && typeof v === "object") Object.values(v).forEach(walk);
    };
  walk([HUYLAR, BASAMAK, KENDI, TEKLIF, IZLER, IZ_YOL, SES, OYALA, HALA, GECE, ACAN, SUPHE, SORAN, BORC, POLI, YATIS, TABURCU, HALKA, HALKA_YOL, GUNLER, YIL, KAYMA, SABAH, KOMSU, YENI, TAHLIL]);
  for (const a of ["bastiran", "uyaran", "afyon", "koparan", "kenevir", "belirsiz"] as Kin[]) for (const b of ["bastiran", "uyaran", "afyon", "koparan", "kenevir", "belirsiz"] as Kin[]) walk(karisim(a, b)?.text);
  assert.ok(all.length > 700, String(all.length));
  for (const t of all) {
    assert.doesNotMatch(t, /\b\d+\s*(mg|gr|gram|ml|cc|tablet|kapsül|hap|doz|çizgi|fırt)\b|\bdoz\b|miligram|şırınga|iğne yap|damar|folyo|burnun(a|dan) çek|\bçekiş|sar(ıp|dın|mak)|kaşıkta|ateşte ısıt|erit/i, t);
    assert.doesNotMatch(t, /çocuk|\blise|ortaokul|ergen|bebek|öğrenci/i, t);
    assert.doesNotMatch(t, /harika|muhteşem|en iyi kafa|mutlaka dene|pişman olmaz/i, t);
    assert.doesNotMatch(t, /xanax|lyrica|lirika|rivotril|diazem|valium/i, t);
  }
});

test("whatever comes up has a way that is free and not rolled for, and says what it leaves behind", () => {
  const tales: [string, Tale][] = [...Object.entries(TEKLIF), ...Object.values(SUPHE).flat().map((t): [string, Tale] => [t.id, t]), ...SORAN.iyi.concat(SORAN.kaydi).map((t): [string, Tale] => [t.id, t]), ["borc", BORC.yol], ...Object.values(POLI).filter((t): t is Tale => typeof t !== "string").map((t): [string, Tale] => [t.id, t]), ...YATIS.map((q): [string, Tale] => [q.t.id, q.t]),
    ["taburcu", TABURCU], ["yil", YIL], ...YENI.map((t): [string, Tale] => [t.id, t]), ["tahlil", TAHLIL], ...Object.entries(KOMSU).flatMap(([id, c]) => [...c.adim, c.iyi, c.kotu].map((t): [string, Tale] => [`${id}:${t.id}`, t]))];
  for (const [id, t] of tales) {
    assert.ok(t.ways.some((q) => !q[1] && !/(?:^| )p-/.test(q[3]) && !q[3].includes("!ode")), `${id}: a way for whoever has nothing`);
    for (const q of t.ways) assert.ok((q[1] ? !!q[4] : true) && q[0].length > 1 && (q[2].length > 10 || /!gitti|!tahlil|adkondu/.test(q[3])), `${id}: ${q[0]}`);
  }
  for (const [id, q] of Object.entries(SES)) assert.ok(q.soz.length && q.g.length === 3 && q.o.length === 3 && TRUE[id], id);
});

test("the first time nothing happens; the evenings begin to ask later; no is always there", () => {
  const w = life();
  assert.equal(w.player.huy, undefined, "whoever has nothing keeps no book of it");
  go(w, 3 * DAY + hm(12));
  days(w, 6, calm);
  assert.equal(w.player.huy, undefined);
  w.player.inv.esrar = 1;
  consume(w, "esrar");
  assert.equal(stage(w.player, "esrar"), "dene");
  assert.equal(days(w, 8, calm).ses ?? 0, 0, "nobody speaks yet");
  // offered: each of them, and turned down in each case for something
  for (const k of Object.keys(TEKLIF)) for (const [i, q] of TEKLIF[k].ways.entries()) {
    const v = life("", 0, 7),
      p = v.player;
    huyOf(v);
    p.care ??= { ills: [], teeth: 80, talk: null, floor: 0, check: 0, next: 1e12, f: {} };
    p.career.at = { k: "huy", id: `teklif:${k}`, m: minuteOf(v), what: k, step: 0 };
    const was = p.stats.moral,
      said = momentAct(v, String(i));
    assert.ok(said.length > 20, said);
    if (q[3].includes("!basla")) assert.ok(p.huy!.k[k].n === 1 && (p.body.dep[k] ?? 0) > 0, `${k}: it counts`);
    else if (!/kutu/.test(q[3])) assert.ok(!p.huy!.k[k] && p.stats.moral >= was - 1.01, `${k}: no costs nothing`);
  }
  // it comes to everybody sooner or later, and never twice
  const l = life("", 0, 11),
    seen: string[] = [];
  l.player.career.job = null;
  days(l, 260, (x, kind) => {
    if (kind === "teklif") {
      seen.push(x.player.career.at!.what!);
      return String(TEKLIF[x.player.career.at!.what!].ways.findIndex((q) => !q[1] && !/!basla|!kutu/.test(q[3])));
    }
    return quietWay(x);
  });
  assert.ok(seen.length >= 2 && new Set(seen).size === seen.length, seen.join());
  assert.ok(Object.values(l.player.body.dep).every((v) => v < 5), "whoever says no has nothing to put down");
});

test("the strong answer holds when it is true tonight, and only then", () => {
  const evening = (id: string, set: (w: World) => void): World => {
    const w = life("alkol", 60),
      p = w.player,
      m = 50 * DAY + hm(21);
    go(w, m);
    down(w, p.huy!, "alkol", m - 5 * DAY);
    p.body.last.alkol = m - 5 * DAY;
    p.met = {};
    Object.assign(p.huy!, { istek: 60, bu: { gun: 50, is: 0, adim: 0, yer: {} } });
    Object.assign(p, { hunger: 70, energy: 20, money: 900 });
    p.stats.moral = 20;
    p.huy!.k.alkol.birak = m - 1 * DAY;
    p.phone.meets = [{ who: "ferhat", m: 50 * DAY + hm(22), x: 0, y: 0 } as never];
    set(w);
    p.career.at = { k: "huy", id: "ses:alkol", m, what: id, step: 0 };
    return w;
  };
  const day = 50,
    yes: Record<string, (w: World) => void> = {
      sadece: (w) => w.player.huy!.k.alkol.days.push(day - 4), hakettin: (w) => (w.player.huy!.bu.is = 1), batti: (w) => (w.player.huy!.bu.is = 1), berbat: (w) => (w.player.met.ferhat = { n: 1, day, facts: 0, small: 0, news: 0 }), kontrol: (w) => (w.player.huy!.bilen.anne = 1), kimse: (w) => (w.player.huy!.bilen.anne = 1), s7: (w) => (w.player.huy!.bilen.anne = 1),
      anlamaz: (w) => (w.player.huy!.bilen.ferhat = 1), cuma: (w) => (w.player.done.idmanDay = day), para: (w) => (w.player.huy!.k.alkol.birak = 45 * DAY + hm(21)), uyku: (w) => (w.player.huy!.bu.adim = 90), davet: (w) => (w.player.phone.meets = []), hedef: (w) => (w.player.yil = { y: 2017, since: 0, aims: ["para"], from: {}, past: [] } as never),
      hissetme: (w) => ((w.player.stats.moral = 60), (w.player.energy = 60)), s14: (w) => (Object.assign(w.player, { hunger: 5, energy: 80 }), (w.player.stats.moral = 60), (w.player.met.ferhat = { n: 1, day, facts: 0, small: 0, news: 0 })), s21: (w) => w.player.huy!.cevap.push("para", "uyku", "cuma"),
    };
  for (const id of Object.keys(SES)) {
    const bad = evening(id, () => undefined),
      want = bad.player.huy!.istek;
    assert.equal(TRUE[id](bad, bad.player.huy!, minuteOf(bad)), false, `${id} is not true on an empty day`);
    assert.ok(momentAct(bad, "g").length > 10);
    assert.equal(bad.player.career.at?.step, 1, `${id}: said untruly, it is still there`);
    assert.ok(bad.player.huy!.istek > want, "and louder");
    const good = evening(id, yes[id]);
    assert.equal(TRUE[id](good, good.player.huy!, minuteOf(good)), true, `${id} can be true`);
    momentAct(good, "g");
    assert.equal(good.player.career.at, null, `${id}: said truly, the evening is over`);
    assert.equal(good.player.huy!.k.alkol.n, 60, "and nothing was drunk in it");
  }
});

test("a bad night begins the number again, and takes nothing else away", () => {
  const w = life("alkol", 60),
    p = w.player,
    h = p.huy!,
    m = 60 * DAY + hm(21);
  go(w, m);
  down(w, h, "alkol", m - 9 * DAY);
  h.k.alkol.birak = m - 9 * DAY;
  h.kim = "alkol";
  h.cevap = ["para", "uyku"];
  assert.equal(run(h.k.alkol, m), 9);
  p.career.at = { k: "huy", id: "ses:alkol", m, what: "sadece", step: 0 };
  p.hunger = 80;
  assert.ok(momentAct(w, "v").length > 20);
  assert.equal(run(h.k.alkol, m), 0);
  assert.ok(h.en >= 9 && h.cevap.length === 2 && h.k.alkol.birak > m, "the longest run, what has been learnt and the intention are kept");
  const seen: string[] = [];
  days(w, 2, (x, kind) => {
    seen.push(kind);
    if (kind !== "sabah") return quietWay(x);
    const v = momentView(x)!;
    assert.match(v.text, /9 günün vardı/);
    assert.ok(v.ways.some((q) => q.id === "ac"), "it was a hungry evening, and that can be said");
    return "ac";
  });
  assert.ok(seen.includes("sabah"), "in the morning it is talked over");
  assert.equal(h.cevap.length, 3, "and something is learnt from it");
  go(w, m + 3 * DAY);
  assert.ok(run(h.k.alkol, minuteOf(w)) >= 1, "the count goes on from the day after");
});

test("whoever is not alone in it gets through far oftener; nobody gets through because of a button", () => {
  const first = (k: string, pick: Pick, o: Opt, set?: (w: World) => void): number => {
    let ok = 0;
    for (let s = 1; s <= 10; s++) {
      const w = life(k, 65, s * 7);
      down(w, w.player.huy!, k, minuteOf(w));
      set?.(w);
      days(w, 45, pick, o);
      if (w.player.huy!.k[k].slip < 0) ok++;
    }
    return ok * 10;
  };
  for (const k of ["alkol", "kokain", "eroin"]) {
    const a = first(k, alone, {}),
      b = first(k, helped, { meet: true }, (w) => {
        sponsor(w);
        tellDoctor(w);
      });
    assert.ok(a <= 50, `${k}, alone, the first go: ${a} in a hundred`);
    assert.ok(b >= a + 30, `${k}: ${b} with help, ${a} without`);
  }
  const s = first("sigara", alone, {});
  assert.ok(s >= 30, `a cigarette can be put down alone as well: ${s}`);
});

test("going on with it costs a wage and gives no living; what is won at it is lost again", () => {
  for (const k of ["alkol", "kokain", "kumar", "sigara"]) {
    const w = life(k, 45),
      p = w.player;
    p.routine.on = true;
    p.money = 20000;
    p.fin.bank = 0;
    const before = p.money;
    days(w, 90, calm, { wage: 25 });
    const spent = (before - p.money) / 3;
    assert.ok(spent > (k === "sigara" ? 120 : 250), `${k}: ₺${spent.toFixed(0)} a month`);
    assert.ok(p.body.dep[k] > 45, `${k} holds harder than before`);
  }
  // a hundred evenings of slips and coupons
  let sum = 0;
  for (let s = 1; s <= 100; s++) {
    const w = life("kumar", 40, s),
      had = w.player.money + w.player.fin.bank;
    take(w, "kumar");
    sum += w.player.money + w.player.fin.bank - had;
  }
  assert.ok(sum < -2500, `a hundred coupons: ₺${sum.toFixed(0)}`);
});

test("no money: it is written down at the back door, and one evening two men want it back", () => {
  const w = life("kokain", 60),
    p = w.player;
  Object.assign(p, { money: 0 });
  p.fin.bank = 0;
  p.routine.on = true;
  assert.ok(take(w, "kokain").length > 20);
  const h = p.huy!;
  assert.ok(h.borc && h.borc.sum > 50);
  p.routine.on = false;
  h.kim = "";
  p.body.dep.kokain = 5;
  const seen = days(w, 24, (x, kind) => (kind === "borc" ? (momentView(x)!.ways.some((q) => q.label.startsWith("Öde")) ? "0" : "3") : quietWay(x)), { wage: 0 });
  assert.ok(p.phone.msgs.some((q) => q.from === "gizli" && /₺/.test(q.text)), "first in writing");
  assert.ok((seen.borc ?? 0) >= 1, "then in person");
  assert.ok(!h.borc || h.borc.sum < 200, "a beating is half of it");
  // each of the four ways ends it or puts it off
  for (const [i, gone] of [["0", true], ["1", false], ["2", true], ["3", false]] as const) {
    const q = life("kokain", 40);
    q.player.huy!.borc = { sum: 300, since: 0, asked: 1 };
    q.player.career.at = { k: "huy", id: "borc:", m: minuteOf(q), what: "borc", step: 0 };
    momentAct(q, i);
    assert.equal(!q.player.huy!.borc, gone, i);
  }
});

test("they notice; a lie is kept or bursts; whoever is told stands by one", () => {
  const w = life("alkol", 70),
    p = w.player,
    h = p.huy!;
  p.love = { ...p.love, stage: 4, who: "deniz", huzur: 70 };
  p.routine.on = true;
  p.money = 9000;
  let asked = 0;
  days(w, 40, (x, kind) => {
    if (kind === "suphe") {
      asked++;
      return "1";
    }
    return quietWay(x);
  });
  assert.ok(asked >= 1, "an evening comes on which somebody asks");
  assert.ok(Object.keys(h.yalan).length + Object.keys(h.bilen).length > 0);
  const t = life("alkol", 70),
    g = t.player.huy!;
  t.player.love = { ...t.player.love, stage: 4, who: "deniz", huzur: 60 };
  g.suphe.es = 80;
  t.player.career.at = { k: "huy", id: "suphe:es", m: minuteOf(t), what: "es1", step: 0 };
  assert.ok(ownToAnswer(t.player.career.at), "that is nobody else's to answer");
  momentAct(t, "0");
  assert.ok(g.bilen.es && !g.suphe.es);
  // a neighbour can be told as well, face to face
  const n = t.npcs.find((q) => q.id === "ferhat")!;
  n.rel.player = 60;
  Object.assign(n, { hidden: null, x: t.player.x + 0.8, y: t.player.y, path: [], act: { type: "idle", until: 1e12 } });
  g.kim = lead(t.player, minuteOf(t));
  talkStart(t, "ferhat");
  assert.ok(t.convo!.opts.some((q) => q.id === "huy:soyle"), t.convo!.opts.map((q) => q.id).join());
  talkChoose(t, "huy:soyle");
  assert.ok(g.bilen.ferhat && t.convo!.text.length > 40);
});

test("stopped all at once after years of it, a body can answer with a seizure; with a doctor it does not", () => {
  const falls = (care: boolean): number => {
    let n = 0;
    for (let s = 1; s <= 60; s++) {
      const w = life("alkol", 80, s),
        p = w.player,
        m = 45 * DAY + hm(5, 9);
      go(w, m);
      p.huy!.k.alkol.top = 80;
      p.body.last.alkol = m - 40 * 60;
      down(w, p.huy!, "alkol", m - 40 * 60);
      if (care) p.huy!.tedavi = { k: "ilac", m, until: m + 60 * DAY, n: 0, miss: 0 };
      for (const d of [0, 1]) {
        go(w, m + d * DAY + 1);
        habitMinute(w, minuteOf(w));
        if (p.held === "hastane") {
          n++;
          break;
        }
      }
    }
    return n;
  };
  const bare = falls(false);
  assert.ok(bare >= 6 && bare <= 26, `${bare} of 60`);
  assert.equal(falls(true), 0);
});

test("a body that has been without it is not used to it any more: going back to it is what kills", () => {
  const ends = (gone: number): number => {
    let n = 0;
    for (let s = 1; s <= 240; s++) {
      const w = life("eroin", 60, s),
        p = w.player;
      p.body.last.eroin = minuteOf(w) - gone * DAY;
      p.inv.eroin = 1;
      // whoever is told once and presses again has heard it
      if (consume(w, "eroin", true).includes("bir daha bas")) consume(w, "eroin", true);
      if (p.held === "hastane" || p.career.at?.k === "can") n++;
    }
    return n;
  };
  const used_ = ends(0.6),
    back = ends(9);
  assert.ok(back > used_ * 2.5 && back > 20, `${used_} of 240 for whoever never stopped, ${back} for whoever goes back`);
  // and two at once are worse than either
  assert.ok(karisim("afyon", "bastiran")!.x >= 5 && karisim("kenevir", "kenevir") === null === false);
});

test("a desk, a paper folded three times, and three weeks behind a glass door", () => {
  const w = life("eroin", 80),
    p = w.player,
    h = p.huy!,
    seen: string[] = [];
  p.care = { ills: [], teeth: 80, talk: null, floor: 0, check: 0, next: 1e12, f: {} };
  go(w, 42 * DAY + hm(10));
  assert.ok(serviceView(w, "saglik").groups.flatMap((g) => g.actions).some((a) => a.id === "huy" && !a.off));
  assert.match(serviceAct(w, "saglik", "huy", 0), /karşı yaka/);
  p.held = null;
  p.sleepUntil = 0;
  assert.equal(h.tedavi!.k, "randevu");
  assert.ok(agenda(w).some((q) => q.id === "huy:poli"), "it stands in the agenda");
  assert.match(yearWhy(w), /doksan|Tedavin|Bırak/);
  const before = p.body.dep.eroin;
  days(w, 42, (x, kind) => {
    seen.push(`${kind}:${x.player.career.at!.what}`);
    return kind === "poli" ? (x.player.career.at!.what === "oda" ? "1" : "0") : kind === "yatis" ? "0" : kind === "aksam" ? "o" : bestWay(x);
  });
  assert.deepEqual(seen.filter((q) => q.startsWith("yatis:")), YATIS.map((q) => `yatis:${q.t.id}`), `six evenings of it, in their order: ${seen.join(" ")}`);
  assert.equal(h.tedavi!.k, "ilac", "and pills afterwards");
  assert.ok((p.body.dep.eroin ?? 0) < before - 45, `it holds less: ${p.body.dep.eroin}`);
  assert.ok(run(h.k.eroin, minuteOf(w)) >= 20 && h.k.eroin.slip < 0);
  days(w, 66, helped);
  assert.ok(!h.tedavi && h.f.iyilesti, "one day the desk has done its part");
});

test("what it does to a body is felt first, named later, and most of it goes again", () => {
  for (const [a, q] of Object.entries(IZLER)) {
    if (a === "cokuntu") continue;
    const k = Object.entries(q.from).sort((x, y) => y[1] - x[1])[0][0],
      w = life(k, 60),
      h = w.player.huy!;
    h.k[k].n = Math.ceil(q.at / q.from[k]) + 2;
    const m = 45 * DAY + hm(5, 10);
    h.k[k].days = [night(m) - 1];
    go(w, m);
    habitMinute(w, m);
    assert.ok(h.iz[a]?.st > 0 && !h.iz[a].known, `${a} begins, and has no name`);
    h.iz[a].st = 0.9;
    w.player.career.at = { k: "huy", id: `iz:${a}`, m, what: a, step: 0 };
    assert.ok(momentAct(w, "0").length > 20);
    assert.ok(h.iz[a].known, "a doctor has a name for it");
    // and a clean season
    h.k[k].birak = m;
    w.player.body.last[k] = m - 40 * DAY;
    for (let d = 1; d <= 130; d++) {
      go(w, m + d * DAY);
      w.player.sleepUntil = 1;
      habitMinute(w, minuteOf(w));
    }
    assert.equal(!!h.iz[a], q.heal === 0, `${a}: ${q.heal ? "gone" : "stays"}`);
  }
});

test("whoever asked for help first is not dragged through a court for needing it; whoever is out on conditions is looked at once a month", () => {
  const w = life("kokain", 40),
    p = w.player;
  p.inv.kokain = 2;
  bust(w, "üst aramasında");
  assert.equal(p.law.sabika, 1);
  assert.ok(p.law.denetim > minuteOf(w));
  const c = life("kokain", 40),
    q = c.player;
  tellDoctor(c);
  q.inv.kokain = 2;
  assert.match(bust(c, "üst aramasında"), /tedavidesin/);
  assert.ok(q.law.sabika === 0 && !q.law.charges.length && !q.inv.kokain && q.sleepUntil - minuteOf(c) <= 240);
  // the first test
  p.held = null;
  p.sleepUntil = 0;
  const seen = days(w, 40, (x, kind) => (kind === "tahlil" ? "0" : quietWay(x)));
  assert.ok((seen.tahlil ?? 0) >= 1, "the first paper cup");
  assert.equal(p.law.charges.length, 0);
});

test("a name on a list is not served for a year", () => {
  const w = life("kumar", 50),
    p = w.player;
  go(w, 43 * DAY + hm(12));
  assert.ok(!serviceView(w, "ganyan").closed);
  assert.ok(serviceAct(w, "huy", "yasak", 0).length > 40);
  assert.match(serviceView(w, "ganyan").closed ?? "", /listede/);
  assert.match(serviceAct(w, "ganyan", "at:0:0", 20), /listede/);
  assert.equal(p.bets.length, 0);
  assert.equal(take(w, "kumar"), "");
  go(w, 44 * DAY + hm(23));
  assert.match(serviceAct(w, "kumar", "rulet:kirmizi", 20), /listede/);
});

test("three neighbours from whom nobody would have thought it: each can come out of it, and each can fail to", () => {
  for (const id of ["okan", "aylin", "arif"] as const) for (const end of ["iyi", "kotu"] as const) {
    const w = life("sigara", 26, 9),
      h = w.player.huy!;
    h.k.sigara.birak = 0;
    h.komsu[id] = { step: 0, next: night(minuteOf(w)), iyi: 0 };
    const seen: string[] = [];
    days(w, 90, (x, kind) => {
      if (kind !== "komsu") return quietWay(x);
      const what = x.player.career.at!.what!,
        t = KOMSU[id].adim.find((q) => q.id === what);
      seen.push(what);
      if (!t) return "0";
      const v = momentView(x)!.ways.map((q) => Number(q.id)),
        good = v.find((i) => !t.ways[i][1] && t.ways[i][3].includes("!arti")),
        bad = v.find((i) => !t.ways[i][1] && !t.ways[i][3].includes("!arti"));
      return String(end === "iyi" ? (good ?? v.find((i) => t.ways[i][3].includes("!arti")) ?? v[0]) : (bad ?? v[0]));
    });
    assert.equal(seen.length, 4, `${id} ${end}: ${seen}`);
    if (end === "kotu") assert.equal(seen.at(-1), "kotu", id);
    assert.ok(w.npcs.some((n) => n.id === id), "they stay in the street either way");
    assert.equal(h.komsu[id].step, 9);
  }
});

test("a year; and then somebody rings at three in the morning", () => {
  const w = life("alkol", 40),
    p = w.player,
    h = p.huy!,
    m0 = minuteOf(w);
  sponsor(w);
  down(w, h, "alkol", m0);
  h.k.alkol.birak = m0 - 361 * DAY;
  h.kim = "alkol";
  p.body.dep.alkol = 0;
  p.body.last.alkol = m0 - 361 * DAY;
  h.rozet = [1, 7, 30, 90, 180];
  assert.ok(habitDates(w).some((q) => q.id === "yil"));
  const seen = days(w, 90, helped, { meet: true });
  assert.equal(seen.yil, 1);
  assert.equal(seen.yeni, 3, "three times");
  assert.equal(p.done.temizyil, 1);
});

test("an older life picks up where it was; a life saved in the middle goes on the same way", () => {
  const w = life();
  delete w.player.huy;
  w.player.body.dep = { alkol: 44, kumar: 12 };
  w.player.body.last = { alkol: minuteOf(w) - 60 };
  const old = decodeSave(encodeSave(w));
  assert.equal(old.player.huy, undefined);
  days(old, 1, calm);
  assert.ok(old.player.huy!.k.alkol.n > 30 && old.player.huy!.k.kumar);
  assert.ok(habitLines(old).length === 2);
  const a = life("alkol", 60, 8);
  down(a, a.player.huy!, "alkol", minuteOf(a));
  days(a, 4, alone);
  const b = decodeSave(encodeSave(a));
  days(a, 12, alone);
  days(b, 12, alone);
  assert.deepEqual(b.player.huy, a.player.huy);
  assert.equal(b.rng2, a.rng2);
});

test("four things make it louder, corners do once a day, and the page says so in words", () => {
  const w = life("alkol", 60),
    p = w.player,
    m = 47 * DAY + hm(15);
  go(w, m);
  Object.assign(p, { hunger: 80, energy: 10 });
  p.stats.moral = 12;
  p.met = {};
  assert.deepEqual(halt(w, m), ["ac", "kizgin", "yalniz", "yorgun"]);
  p.huy!.kim = "alkol";
  p.huy!.istek = 30;
  Object.assign(p, { x: 54.5, y: 10.4 });
  habitMinute(w, m + 1);
  assert.equal(p.huy!.istek, 37, "the door of the night club");
  habitMinute(w, m + 2);
  assert.equal(p.huy!.istek, 37, "once a day");
  const v = serviceView(w, "huy"),
    all = JSON.stringify(v);
  assert.match(all, /aç, kızgın, yalnız, yorgun/);
  assert.match(all, /112.*115.*191/);
  assert.doesNotMatch(all, /\/100|undefined|NaN|[{}]\w+[}]/);
  assert.ok(v.groups.flatMap((g) => g.actions).some((a) => a.id === "birak:alkol"));
});

test("the street sells what it has that night, and never all of it", () => {
  const nights = Array.from({ length: 40 }, (_, d) => {
    const w = life("", 0, 3);
    go(w, (50 + d) * DAY + hm(22));
    return serviceView(w, "torbaci").groups.flatMap((g) => g.actions.map((a) => a.id.slice(4)));
  }).filter((l) => l.length);
  assert.ok(nights.length > 20 && nights.every((l) => l.length < DRUGS.length));
  assert.equal(new Set(nights.flat()).size, DRUGS.length);
  assert.ok(DRUGS.every((k) => STUFF[k].illegal && HUYLAR[k]));
});
