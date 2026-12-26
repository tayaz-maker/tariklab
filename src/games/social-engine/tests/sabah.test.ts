import test from "node:test";
import assert from "node:assert/strict";
import type { World } from "../core/types.ts";
import { DAY, TPM, dayOf, hm, minuteOf } from "../core/time.ts";
import { momentAct, momentView, ownToAnswer } from "../sim/work/career.ts";
import { createWorld } from "../sim/create.ts";
import { arrest } from "../sim/crime/crime.ts";
import { TRUE, evening, habitAct, habitMinute, habitView, halt, huyOf, night, pull } from "../sim/body/habit.ts";
import { FURN } from "../sim/family/house.ts";
import { dipten, dogrular, egri, egriSoz, gotur, goturulen, koru, nedenLines, nedenYaz, niyetAct, niyetOf, niyetVakti, niyetler, nobetVar } from "../sim/body/sabah.ts";
import { SOKAK, pay, puan, serit, yuzAdim, yuzBasla, type Yuz } from "../sim/body/yuzles.ts";
import { DIP, DOGRU, KORUMA, NEDEN, NIYET, NIYET_AYNI, NIYET_HATIRLAT, NOBET, NOBET_SON, SATIS, YUZLES } from "../world/body/sabah.ts";

const at = (day: number, tod: number): number => day * DAY + tod;
/** Somebody with a hold on them, put down `gone` days ago or not at all. */
function life(key = "alkol", dep = 60, seed = 5, gone = 4, m = at(60, hm(8, 30))): World {
  const w = createWorld(seed, "Deniz", undefined, true, {}),
    p = w.player;
  w.tick = (m - 300) * TPM;
  minuteOf(w);
  w.weather = { kind: "clear", from: 0, to: 0 };
  Object.assign(p, { money: 900, hunger: 20, energy: 80 });
  p.fin.bank = 500;
  p.body.dep[key] = dep;
  p.body.last[key] = m - Math.max(0.3, gone) * DAY;
  p.rent.due = 1e9;
  p.phone.plan = 1e9;
  p.career.next = 1e9;
  if (p.family) p.family.next = 1e9;
  const h = huyOf(w);
  h.k[key] = { n: 30, since: m - 200 * DAY, top: dep, days: [], birak: gone ? m - gone * DAY : 0, slip: -99 };
  h.kim = key;
  h.istek = 50;
  h.bu = { gun: night(m), is: 0, adim: 0, yer: {} };
  h.f.ilk = 1e6;
  for (const n of w.npcs.slice(0, 3)) n.rel.player = 40;
  return w;
}
const go = (w: World, m: number): void => {
  w.tick = (m - 300) * TPM;
  minuteOf(w);
};

test("of a morning there are three things to mean, always the same three, and one of them is worth something at ten at night", () => {
  const w = life(),
    h = w.player.huy!,
    l = niyetler(w);
  assert.equal(l.length, 3);
  assert.deepEqual(l, niyetler(structuredClone(w)));
  assert.ok(niyetVakti(w));
  assert.ok(!l.includes("sil"), "a coupon is nothing to somebody who has none");
  assert.ok(niyetler(life("kumar")).includes("sil"));
  const late = at(60, hm(22)),
    before = pull(w, h, late);
  // each of them, by itself
  for (const id of Object.keys(NIYET)) {
    const v = life(id === "sil" ? "kumar" : "alkol"),
      q = v.player.huy!;
    if (id === "dok") v.player.inv.raki = 5;
    for (let s = 5; !niyetler(v).includes(id) && s < 400; s++) v.seed = s;
    const was = pull(v, q, late),
      p = v.player,
      money = p.money + p.fin.bank;
    q.bu.yer = { arka: 1, meyhane: 1 };
    const wasYer = pull(v, q, late);
    q.bu.yer = {};
    assert.ok(habitView(v).groups[0].actions.some((a) => a.id === `niyet:${id}`), id);
    const said = habitAct(v, `niyet:${id}`);
    assert.ok(said.length > 20 && !/[{}]|undefined/.test(said), said);
    assert.equal(niyetOf(q, minuteOf(v)), id);
    assert.ok(!niyetVakti(v) && niyetAct(v, id) === "", "one a morning");
    if (id === "yol") {
      q.bu.yer = { arka: 1, meyhane: 1 };
      assert.ok(pull(v, q, late) < wasYer - 10, "no corner calls today");
    } else assert.ok(pull(v, q, late) < was, `${id}: ${pull(v, q, late)} against ${was}`);
    if (id === "kahvalti") assert.ok(p.hunger < 10 && p.money + p.fin.bank < money);
    if (id === "cuzdan") assert.ok(evening(p, "alkol") > evening(life().player, "alkol") * 1.3);
    if (id === "dok") assert.equal(p.inv.raki, undefined);
    if (id === "gunaydin") assert.ok(!halt(v, late).includes("yalniz"));
    if (id === "yuru") assert.ok(TRUE.uyku(v, q, late), "and a body that has walked is an answer in itself");
  }
  // the same every morning wears thin
  h.niyet = { gun: night(at(59, hm(9))), id: l[0], n: 2 };
  const said = niyetAct(w, l[0]);
  assert.ok(said.endsWith(NIYET_AYNI));
  assert.ok(pull(w, h, late) > before - 6);
  // nobody who has nothing to get through is asked
  const none = life("alkol", 8, 5, 0);
  assert.ok(!niyetVakti(none) && habitView(none).groups.every((g) => g.title !== "Bugünün niyeti"));
  // and the first two mornings say so by themselves
  const told = life("alkol", 60, 5, 1, at(60, hm(7, 50))),
    heard: string[] = [];
  told.player.routine.on = false;
  for (let d = 60; d < 64; d++) for (let q = at(d, hm(8)); q <= at(d, hm(9)); q += 10) {
    go(told, q);
    told.toast = null;
    told.player.career.at = null;
    habitMinute(told, q);
    const t = (told as World).toast as { text: string } | null;
    if (t) heard.push(t.text);
  }
  assert.deepEqual(heard.filter((t) => NIYET_HATIRLAT.includes(t)), NIYET_HATIRLAT);
  const noon = life("alkol", 60, 5, 4, at(60, hm(12, 30)));
  assert.ok(!niyetVakti(noon), "a morning is over at noon");
});

test("a day has a shape that can be looked at beforehand, and what it has been so far is written down as it was", () => {
  const w = life(),
    h = w.player.huy!,
    l = egri(w);
  assert.equal(l.length, 24);
  assert.ok(l.every((q) => q.v >= 0 && q.v <= 100));
  const evening_ = Math.max(...l.slice(13, 19).map((q) => q.v)),
    morning = Math.max(...l.slice(0, 5).map((q) => q.v));
  assert.ok(evening_ > morning + 10, `${evening_} against ${morning}`);
  assert.match(egriSoz(w), /^Tepesi (19|2[0-3]|0[01]):00 civarı\./);
  for (let m = at(60, hm(8, 31)); m <= at(60, hm(15)); m++) {
    go(w, m);
    habitMinute(w, m);
    w.player.career.at = null;
  }
  assert.ok(h.bu.e![4] >= 0 && h.bu.e![9] >= 0);
  const now = egri(w);
  assert.ok(now[5].oldu && !now[15].oldu);
  assert.equal(now[5].v, h.bu.e![5]);
  // whoever has nothing: a flat sea
  const none = life("alkol", 6, 5, 0);
  none.player.huy!.istek = 0;
  none.player.body.last.alkol = minuteOf(none);
  assert.match(egriSoz(none), /kıpırtı yok/);
});

test("a night that was lost can be read the morning after: what was so, and what still stands", () => {
  const w = life("alkol", 60, 5, 6, at(60, hm(21))),
    p = w.player,
    h = p.huy!;
  Object.assign(p, { hunger: 70, energy: 12, money: 800 });
  h.bu.yer = { arka: 1 };
  h.istek = 72;
  p.career.at = { k: "huy", id: "ses:alkol", m: minuteOf(w), what: "kontrol" };
  const v = momentView(w)!;
  assert.ok(v.ways.some((q) => q.id === "v") && v.ways.some((q) => q.id === "d" && q.oyun));
  const said = momentAct(w, "v");
  assert.ok(said.length > 10);
  assert.equal(h.neden!.gun, 60);
  assert.deepEqual(h.neden!.l.filter((k) => ["ac", "yorgun", "yer", "cevap", "niyet", "kimse", "para"].includes(k)), ["ac", "yorgun", "yer", "cevap", "niyet", "kimse", "para"]);
  go(w, at(61, hm(9)));
  const [g] = nedenLines(w);
  assert.equal(g.title, "Neden kaydın?");
  assert.match(g.note!, /O akşam açtın/);
  assert.match(g.note!, /72 idi/);
  assert.match(g.note!, /Dayandığın 6 gece duruyor/);
  assert.doesNotMatch(g.note!, /[{}]|undefined/);
  go(w, at(70, hm(9)));
  assert.equal(nedenLines(w).length, 0, "and after a week nobody asks any more");
  // on one of its own nights it says so
  const s = life("alkol", 60, 5, 6, at(60, hm(21)));
  nedenYaz(s, s.player.huy!, minuteOf(s), "s7");
  assert.ok(s.player.huy!.neden!.l.includes("sinav:7"));
});

test("when there is nothing in the pocket something goes out of the door; after the third there is a floor to stand on", () => {
  const w = life("eroin", 78, 5, 0, at(60, hm(21))),
    p = w.player,
    h = p.huy!;
  Object.assign(p, { money: 0 });
  p.fin.bank = 0;
  p.house.items = [{ id: 1, k: "tv", x: 1, y: 1 }, { id: 2, k: "hali", x: 1, y: 1 }, { id: 3, k: "berjer", x: 1, y: 1 }, { id: 4, k: "buzdolabi", x: 1, y: 1 }].filter((i) => FURN[i.k]) as typeof p.house.items;
  const n0 = p.house.items.length,
    q = goturulen(w)!;
  assert.equal(q.name, FURN.tv.name, "the dearest first");
  assert.ok(q.sum < FURN.tv.price * 0.3, "for a quarter of what it cost");
  p.career.at = { k: "huy", id: "aksam:eroin", m: minuteOf(w), what: "eroin" };
  const way = momentView(w)!.ways.find((x) => x.id === "m")!;
  assert.match(way.label, /Evden bir şey çıkar: televizyon/);
  const said = momentAct(w, "m");
  assert.match(said, /Televizyon/);
  assert.equal(p.house.items.length, n0 - 1);
  while (goturulen(w)) gotur(w);
  h.f.satti = Math.max(3, h.f.satti);
  h.f.dip ??= 61;
  assert.equal(gotur(w), "", "nothing is left to carry");
  // the morning of it
  p.held = null;
  p.sleepUntil = 0;
  p.career.at = null;
  h.nobet = null;
  h.f.od = 0;
  h.f.sabah = 0;
  go(w, at(62, hm(8, 40)));
  habitMinute(w, minuteOf(w));
  assert.equal(p.career.at!.id, "dip:");
  assert.ok(ownToAnswer(p.career.at!));
  assert.match(momentView(w)!.text, /Ev senden önce boşalmış/);
  const u = structuredClone(w);
  momentAct(u, "0");
  assert.ok(Object.keys(u.player.huy!.bilen).length >= 1 && u.player.huy!.k.eroin.birak > 0, "said aloud, and put down with it");
  const v = structuredClone(w);
  v.player.law.charges = [{ k: "madde", m: 0, proof: 0.9 }];
  const out = momentAct(v, "1");
  assert.equal(v.player.huy!.tedavi!.k, "randevu");
  assert.ok(out.includes(KORUMA) && v.player.law.charges.length === 0);
  assert.equal(dipten(v.player.huy!, minuteOf(v)), -1);
  assert.equal(dipten(v.player.huy!, minuteOf(v) + 61 * DAY), 0);
});

test("whoever asks for help before anybody asks them is not charged with needing it; whoever sells is", () => {
  const w = life("eroin", 60);
  w.player.law.charges = [{ k: "madde", m: 0, proof: 0.9 }, { k: "ticaret", m: 0, proof: 0.9 }];
  assert.ok(koru(w).includes(KORUMA));
  assert.deepEqual(w.player.law.charges.map((c) => c.k), ["ticaret"]);
  assert.equal(koru(w), "", "said once");
  const late = life("eroin", 60);
  late.player.law.charges = [{ k: "madde", m: 0, proof: 0.9 }];
  late.player.law.heat = 60;
  assert.equal(koru(late), "", "they had begun to ask already");
  // and somebody in care who is searched with a little of it on them
  for (const care of [true, false]) {
    const v = life("eroin", 60);
    v.player.inv = { eroin: 1 };
    if (care) v.player.huy!.tedavi = { k: "ilac", m: 0, until: 1e9, n: 0, miss: 0 };
    arrest(v, "Kimlik!");
    assert.equal(v.player.law.charges.some((c) => c.k === "madde"), !care);
  }
});

test("a telephone at twenty past one: whoever goes sits in a corridor until it is light, and hears the other one less for a week", () => {
  const w = life("alkol", 60, 5, 20, at(60, hm(1, 19))),
    p = w.player,
    h = p.huy!,
    kaan = w.npcs.find((n) => n.id === "kaan")!;
  kaan.rel.player = 40;
  p.phone.who.push("kaan");
  let day = 0;
  for (let d = 45; d < 400 && !day; d++) if (nobetVar(w, at(d, hm(1, 20)))) day = d;
  assert.ok(day > 0, "it comes in the end");
  go(w, at(day, hm(1, 20)));
  p.sleepUntil = minuteOf(w) + 300;
  h.son = night(minuteOf(w));
  habitMinute(w, minuteOf(w));
  assert.equal(p.career.at!.id, "nobet:kaan");
  assert.equal(p.sleepUntil, 0, "it wakes one");
  assert.match(momentView(w)!.text, /Kaan için arıyorum/);
  const v = structuredClone(w);
  h.istek = 70;
  const seen: string[] = [];
  momentAct(w, "0");
  for (let i = 0; i < 6 && h.nobet; i++) {
    assert.equal(p.held, "nobet");
    go(w, p.sleepUntil);
    p.held = null;
    p.sleepUntil = 0;
    for (let k = 0; k < 11 && !p.career.at; k++) {
      go(w, minuteOf(w) + 1);
      habitMinute(w, minuteOf(w));
    }
    const at_ = p.career.at!;
    seen.push(at_.what!);
    const page = momentView(w)!;
    assert.doesNotMatch([page.text, ...page.ways.map((q) => q.label)].join(" "), /[{}]|undefined/);
    momentAct(w, "0");
    h.k.alkol.birak = minuteOf(w) - 20 * DAY;
    h.son = night(minuteOf(w));
  }
  assert.deepEqual(seen, ["koridor", "otomat", "doktor", "sabah"]);
  assert.ok(minuteOf(w) % DAY > hm(5) && minuteOf(w) % DAY < hm(8), "and it is morning");
  assert.ok(kaan.rel.player! > 50 && h.istek < 50 && h.f.ayna > minuteOf(w) + 6 * DAY);
  // four days on there is a word
  for (let m = minuteOf(w); m < minuteOf(w) + 1; m++);
  go(w, h.f.aynasoz + 600);
  habitMinute(w, minuteOf(w));
  assert.ok(p.phone.msgs.some((q) => q.from === "kaan" && NOBET_SON.includes(q.text)));
  assert.equal(nobetVar(w, at(day + 100, hm(1, 20))), null, "not twice in a year");
  // the telephone face down
  const r = v.npcs.find((n) => n.id === "kaan")!.rel.player!;
  momentAct(v, "2");
  assert.ok(!v.player.huy!.nobet && v.npcs.find((n) => n.id === "kaan")!.rel.player! < r - 10);
  assert.equal(v.player.held, null);
});

/** Plays it: looks two seconds ahead, moves in good time, and thinks no more than seven times a second. */
type Hand = (s: Yuz) => number;
const careful: Hand = (s) => {
    const D = 0.07,
      N = 28,
      v = s.hiz * (0.86 + 0.3 * Math.sin(Math.PI * Math.min(1, s.t / SOKAK.sure))),
      step = Math.max(1, Math.round(14 / 92 / s.agir / D)),
      bad = (l: number, k: number): number => {
        let c = 0;
        for (const q of s.gelen) {
          if (q.al || q.l !== l || q.k !== "soz") continue;
          const x = q.x - v * k * D;
          if (x > SOKAK.ben && x < SOKAK.ben + v * 0.7) c += 0.12;
          if (x <= SOKAK.ben + 5 + v * D * 0.5 && x + q.w >= SOKAK.ben - 5 - v * D * 0.5) c += 10;
        }
        return c;
      },
      good = (l: number, k: number): number => {
        const q = s.gelen.find((x) => !x.al && x.l === l && x.k !== "soz" && x.x - v * k * D <= SOKAK.ben + 2 && x.x - v * k * D > SOKAK.ben + 2 - v * D);
        return q ? (q.k === "dogru" ? 2 : 1) : 0;
      },
      best = Array.from({ length: N + step + 2 }, () => [0, 0, 0, 0, 0]);
    let first = 0;
    for (let k = N; k >= 0; k--) for (let l = 0; l < 5; l++) {
      let b = Infinity,
        to = 0;
      for (const d of [0, -1, 1]) {
        if (l + d < 0 || l + d > 4) continue;
        let c = d ? 0.05 + best[Math.min(N + 1, k + step)][l + d] : bad(l, k) - good(l, k) + best[k + 1][l];
        if (d) for (let i = 0; i < step; i++) c += Math.max(i <= step / 2 ? bad(l, k + i) : 0, i >= step / 2 - 1 ? bad(l + d, k + i) : 0);
        if (c < b - 1e-9) [b, to] = [c, d];
      }
      best[k][l] = b;
      if (!k && l === s.hedef) first = to;
    }
    return Math.abs(s.y - serit(s.hedef)) > 3 ? 0 : first;
  },
  asleep: Hand = () => 0;
const play = (hand: Hand, seed: number, istek = 55, more = {}): number => {
  const s = yuzBasla({ seed, laf: "Yalnız bu akşam. Yarından tezi yok, yarın bırakırsın.", gercek: ["Bugün çalıştın", "Karnın tok", "4 gün oldu"], istek, ...more });
  let k = 0;
  while (!s.bitti) yuzAdim(s, 1 / 60, k++ % 9 ? 0 : hand(s));
  return puan(s);
};
const mean = (l: number[]): number => l.reduce((a, b) => a + b, 0) / l.length;

test("it can be had out: whoever looks gets through, whoever stands there does not, and the same evening is the same street", () => {
  const seeds = Array.from({ length: 60 }, (_, i) => i * 977 + 3),
    random = (seed: number): Hand => {
      let n = seed;
      return () => ((n = (n * 1103515245 + 12345) & 0x7fffffff), [-1, 0, 1][n % 3]);
    },
    good = seeds.map((s) => play(careful, s)),
    none = seeds.map((s) => play(asleep, s)),
    blind = seeds.map((s) => play(random(s), s));
  assert.deepEqual(good, seeds.map((s) => play(careful, s)));
  assert.ok(mean(good) > 0.8, `looking: ${mean(good).toFixed(2)}`);
  assert.ok(mean(none) < 0.25, `standing there: ${mean(none).toFixed(2)}`);
  assert.ok(mean(blind) < 0.25, `anyhow: ${mean(blind).toFixed(2)}`);
  // a loud evening has more of it, faster, and with hunger and no sleep in one's legs; it can still be walked through, and there is more light in it
  const all = { ac: true, kizgin: true, yalniz: true, yorgun: true },
    loud = seeds.map((s) => yuzBasla({ seed: s, laf: "Bir tane", gercek: [], istek: 98, ...all })),
    calm = seeds.map((s) => yuzBasla({ seed: s, laf: "Bir tane", gercek: [], istek: 20 }));
  for (const s of [...loud, ...calm]) while (!s.bitti) yuzAdim(s, 1 / 60);
  assert.ok(mean(loud.map((s) => s.sira)) > mean(calm.map((s) => s.sira)) + 3 && loud[0].hiz > calm[0].hiz * 1.4 && loud[0].agir < 0.7 && loud[0].los);
  assert.ok(mean(seeds.map((s) => play(careful, s, 98, all))) > 0.75);
  // it does not matter how the seconds are cut up
  const slow = yuzBasla({ seed: 9, laf: "Bir tane", gercek: [], istek: 50 }),
    fast = yuzBasla({ seed: 9, laf: "Bir tane", gercek: [], istek: 50 });
  for (let i = 0; i < 30 * 16; i++) yuzAdim(slow, 1 / 30);
  for (let i = 0; i < 120 * 16; i++) yuzAdim(fast, 1 / 120);
  assert.equal(slow.sira, fast.sira);
  assert.equal(slow.carpan, fast.carpan);
});
test("there is always a way through, on the loudest evening too: walked out step by step, not taken on trust", () => {
  // everywhere somebody who has not been touched yet can be, from one sixtieth of a second to the next
  const through = (seed: number, istek: number, more = {}): boolean => {
    const s = yuzBasla({ seed, laf: "Cebinde para var. Cepte duran para küser. Yarın bırakırsın.", gercek: ["Karnın tok"], istek, ...more }),
      by = (92 * s.agir) / 60;
    let at = new Map([[`${serit(2)}|2`, { y: serit(2), h: 2 }]]);
    for (let f = 0; !s.bitti; f++) {
      s.y = -500; // nobody is there: the street by itself
      yuzAdim(s, 1 / 60);
      const near = s.gelen.filter((q) => q.k === "soz" && q.x <= SOKAK.ben + 5 && q.x + q.w >= SOKAK.ben - 5),
        next: typeof at = new Map();
      for (const a of at.values()) for (const h of f % 5 ? [a.h] : [a.h, a.h - 1, a.h + 1]) {
        if (h < 0 || h > 4) continue;
        const y = a.y + Math.max(-by, Math.min(by, serit(h) - a.y));
        if (!near.some((q) => Math.abs(y - serit(q.l)) <= 7.5)) next.set(`${y.toFixed(1)}|${h}`, { y, h });
      }
      at = next;
      if (!at.size) return false;
    }
    return s.sira >= 8 && s.sira <= 20;
  };
  for (let seed = 1; seed <= 24; seed++) assert.ok(through(seed, 20) && through(seed, 60) && through(seed, 100, { ac: true, kizgin: true, yalniz: true, yorgun: true }), `seed ${seed}`);
  assert.ok(serit(0) > 5 && serit(4) < SOKAK.boy - 5);
});

test("what came of it moves the odds that were there, and never makes them certain", () => {
  const w = life("alkol", 60, 5, 4, at(60, hm(21))),
    h = w.player.huy!,
    odds = (duel?: number): number => {
      w.player.career.at = { k: "huy", id: "ses:alkol", m: minuteOf(w), what: "sadece" };
      if (duel === undefined) delete h.f.duel;
      else h.f.duel = duel;
      return momentView(w)!.ways.find((q) => q.id === "d")!.chance!;
    };
  const plain = odds();
  assert.ok(odds(1) > plain + 0.2 && odds(0) < plain - 0.15 && odds(1) <= 0.97 && odds(0) >= 0.05);
  assert.equal(pay(0.5), 0);
  odds(0.9);
  const said = momentAct(w, "d");
  assert.ok([YUZLES.temiz, YUZLES.iyi, YUZLES.inat, YUZLES.kotu].some((t) => said.endsWith(t)), said);
  assert.equal(h.f.duel, undefined);
  // what is true of today, four things at the most
  w.player.hunger = 10;
  h.bu.is = 1;
  h.bilen.nuri = 1;
  const l = dogrular(w);
  assert.ok(l.includes(DOGRU.is) && l.includes(DOGRU.tok) && l.length <= 4 && l.every((t) => t.length <= 22 && !/[{}]/.test(t)));
});

test("the words of it are whole, and say neither how much nor how nor where from", () => {
  const tales = [DIP, ...Object.values(NOBET)],
    all = [...Object.values(NIYET).flatMap((q) => [q.ad, q.ne, q.oldu]), ...Object.values(NEDEN), ...NIYET_HATIRLAT, ...SATIS, ...NOBET_SON, KORUMA, ...Object.values(YUZLES), ...tales.flatMap((t) => [t.text, ...t.ways.flatMap((q) => [q[0], q[2], q[4] ?? ""])])].filter(Boolean);
  assert.equal(new Set(all).size, all.length);
  for (const s of all) {
    assert.ok(s.length < 260 && !/undefined| {2}/.test(s), s);
    assert.doesNotMatch(s, /gram|miligram|doz\b|iğne|damar|satıcı|torbacı/i, s);
  }
  assert.ok(dayOf(minuteOf(life())) === 60);
});
