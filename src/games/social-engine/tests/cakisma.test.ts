// Two things at one hour (sim/people/cakisma.ts) and a notebook for sentences that are somebody else's (sim/people/conk.ts): that each of the eighteen comes up where and when
// it should and nowhere else, one in three days at the most and the same one not twice in a season; that each answer leaves what it says in the systems that
// were there before (the rent, the promised evening, the shift, the round of papers, the paper in the post, the boss, somebody's opinion); that hard words are
// said only where they are wanted; that each of the fifteen sentences can be found, stands as it was printed, before 1929, and does something once five, ten
// and all of them are in the notebook.
import test from "node:test";
import assert from "node:assert/strict";
import type { Npc, Sok, World } from "../core/types.ts";
import { DAY, TPM, dateOf, dayOf, dowOf, hm, minuteOf } from "../core/time.ts";
import { ARA_GUN, TEKRAR, cakisAct, cakisMinute, cakisTale, filmdenSonra, hemen, kaleciSoz, korktu, kulvar, vizeOlmadi } from "../sim/people/cakisma.ts";
import { momentView, quietWay } from "../sim/work/career.ts";
import { YERI, conkOptions, conkPress, conkRadyo, conkSay, conkSheet, conkVar, dize, yazili } from "../sim/people/conk.ts";
import { createWorld } from "../sim/create.ts";
import { disAct, disView } from "../sim/play/dis.ts";
import { duy, duyguMinute, halOf } from "../sim/body/duygu.ts";
import { edebOf, edebOptions, edebSay, radyoPress, yerles } from "../sim/people/edebiyat.ts";
import { geziOf } from "../sim/play/gezi.ts";
import { hobiOf, resimAct } from "../sim/play/hobi.ts";
import { atHome } from "../sim/family/house.ts";
import { decodeSave, encodeSave } from "../sim/save.ts";
import { semtAct } from "../sim/street/semt.ts";
import { serviceAct, serviceView } from "../sim/services.ts";
import { setHarsh } from "../sim/people/story.ts";
import { karPress } from "../sim/play/su.ts";
import { pasaportPress, yolOf } from "../sim/play/yol.ts";
import { CAKISMA, KORKTU, SONRADAN } from "../world/people/cakisma.ts";
import { CONK, CONK_SOZ, DINLER } from "../world/people/conk.ts";
import { FILMLER } from "../world/play/gezi.ts";
import { SERVICES, SPOTS, homeOfTier, homeSpots } from "../world/map.ts";
import { EDEBIYAT } from "../world/people.ts";
import { YERLER } from "../world/play/yol.ts";

const go = (w: World, m: number): void => {
  w.tick = (m - 300) * TPM;
  minuteOf(w);
};
const by = (w: World, id: string): Npc => w.npcs.find((n) => n.id === id)!;
const kapida = (id: string): [number, number] => {
  const s = SERVICES.find((q) => q.id === id)!;
  return [s.x, s.y];
};
/** A quiet life on a given day, with nobody near and nothing owed. */
function life(day = 60, tod = hm(12), seed = 7, oniki = false): World {
  const w = createWorld(seed, "Ekin", undefined, true, { origin: "ogrenci", sex: "k", age: 30 }),
    p = w.player;
  if (p.opening) p.opening.at = "";
  go(w, day * DAY + tod);
  Object.assign(p, { money: 900, hunger: 20, energy: 90, held: null, sleepUntil: 0, x: 27.5, y: 21.5 });
  p.fin.bank = 3000;
  p.rent.due = p.phone.plan = p.career.next = 1e12;
  p.service.st = "muaf";
  if (p.family) p.family.next = 1e12;
  edebOf(w).from = 1e6;
  if (oniki) for (const id of EDEBIYAT) yerles(w, id);
  for (const n of w.npcs) {
    p.met[n.id] = { n: 3, day: 0, facts: 0, small: 0, news: 0 };
    Object.assign(n, { hidden: n.home, path: [], goal: null });
  }
  w.weather = { kind: "clear", from: 0, to: 1e12 };
  return w;
}
/** Somebody stands so far from the player. */
const koy = (w: World, id: string, dx = 1.4, dy = 0): Npc => {
  const n = by(w, id);
  Object.assign(n, { hidden: null, x: w.player.x + dx, y: w.player.y + dy, path: [], goal: null, act: { type: "idle", until: minuteOf(w) + 200 } });
  return n;
};
const asked = (w: World): string => w.player.career.at?.id ?? "";
/** It may take its time within the hour; `false` if nothing has come by then. */
function gelir(w: World, scene: string, minutes = 60): boolean {
  const m0 = minuteOf(w);
  for (let m = m0; m <= m0 + minutes; m++) {
    go(w, m);
    cakisMinute(w, m);
    if (asked(w)) return asked(w).startsWith(`cakis:${scene}`);
  }
  return false;
}
const lost = (t: string): boolean => /[{}]|undefined|NaN/.test(t);
const free = (w: World): void => void Object.assign(w.player, { held: null, sleepUntil: 0 });
function answer(w: World, begin: string, ok = true): string {
  const v = momentView(w)!,
    at = w.player.career.at!;
  assert.ok(!lost(v.title + v.text + v.who.name + v.ways.map((x) => x.label).join()), `${at.id}: ${v.text}`);
  const id = begin ? v.ways.find((x) => x.label.replace(/^"/, "").startsWith(begin))?.id : quietWay(w);
  assert.ok(id !== undefined, `${at.id} has a way "${begin}": ${v.ways.map((x) => x.label).join(" / ")}`);
  const said = disAct(w, String(id), ok);
  assert.ok(said.length > 4 && !lost(said), `${at.id}: ${said}`);
  return said;
}
/** At home, wherever that is. */
function evde(w: World): void {
  const b = SPOTS[homeSpots(homeOfTier(w.player.home.tier)).bed];
  Object.assign(w.player, { x: b.x, y: b.y });
  assert.ok(atHome(w), "at home");
}
const plan = (w: World, m: number, who = "elif"): void => void (geziOf(w).plan = { k: "sinema", id: FILMLER[0][0], m, who, st: "soz", adim: 0 });
const sokta = (w: World, more: Partial<Sok>): void => void (w.player.sok = { next: 1e12, son: {}, dost: [], deste: null, cek: null, f: {}, ...more });
/** What has to be so for each of them, and nothing more than that. */
const KUR: Record<string, (seed?: number) => World> = {
  kira(seed) {
    // the first of July: at eight she is at the door
    const w = life(74, hm(18, 40), seed),
      due = 74 * DAY + hm(20);
    w.player.home = { kind: "kira", tier: 1, rent: 400, prop: null, since: 0 } as World["player"]["home"];
    w.player.rent = { ...w.player.rent, due, owed: 0 };
    plan(w, due + 30);
    evde(w);
    return w;
  },
  paca(seed) {
    const w = life(60, hm(18, 45), seed);
    plan(w, 60 * DAY + hm(20, 30));
    koy(w, "arif");
    return w;
  },
  saka(seed) {
    const w = life(60, hm(20), seed);
    Object.assign(w.player, { x: 5.5, y: 16.5 });
    return w;
  },
  pogaca(seed) {
    const w = life(60, hm(8), seed);
    Object.assign(w.player, { x: 87.5, y: 10.5 });
    return w;
  },
  tabure(seed) {
    const w = life(60, hm(19), seed);
    koy(w, "ozan");
    return w;
  },
  safak(seed) {
    const w = life(60, hm(5, 20), seed),
      p = w.player,
      by_ = 60 * DAY + hm(7);
    Object.assign(p, { x: 80.5, y: 11.5 });
    p.phone.gig = { id: 1, kind: "gazete", from: "nurettin", what: "", pay: 10, need: "", stops: [], at: 0, mins: 90, until: by_, due: by_ };
    sokta(w, { deste: { kapi: [1], at: 0, m: 0, by: by_, islak: 0 } });
    return w;
  },
  cuval(seed) {
    const w = life(60, hm(21), seed);
    sokta(w, { cek: { m: 0, kg: { kagit: 4 }, had: [], bul: [] } });
    koy(w, "derya", 3);
    return w;
  },
  persembe(seed) {
    const w = life(60, hm(11), seed);
    let d = 59;
    while (dowOf(d * DAY) !== 4) d--; // back on a Friday, after two nights away
    yolOf(w).gitti = { [YERLER.find((y) => y.gece >= 1)!.id]: d * DAY + hm(18) };
    koy(w, "hasan");
    return w;
  },
  su(seed) {
    const w = life(90, hm(13), seed);
    koy(w, "halil");
    return w;
  },
  kaleci(seed) {
    const w = life(60, hm(19), seed),
      p = w.player;
    if (!p.phone.who.includes("erkan")) p.phone.who.push("erkan");
    p.career.seek = { post: "lokanta", m: 60 * DAY + hm(20, 10), ref: "" };
    return w;
  },
};

test("every scene has a name, a way that costs nothing and asks for no throw, and only words that somebody sees to", () => {
  const WORDS = /^!(k:[a-z]+:-?\d+|dur:\d+|not:-?\d+|conk:[a-z]+|kiraver|sozboz|yarin|sonra|gecik|hizli|hobi|gec|kaleci|ofke|sok)$/,
    w = life();
  assert.equal(CAKISMA.length, 18);
  assert.equal(new Set(CAKISMA.map((q) => q.id)).size, 18);
  for (const q of CAKISMA) {
    assert.ok(q.ad.length > 2 && q.t.length > 60 && q.t.length < 330, `${q.id}: ${q.t.length}`);
    assert.ok(q.ways.length === 3, q.id);
    assert.ok(q.ways.some((x) => !x[1] && !/\bp-\d/.test(x[3])), `${q.id} can be answered by anybody`);
    assert.equal(new Set(q.ways.map((x) => x[3])).size, 3, `${q.id}: three ways, three ends`);
    for (const x of q.ways) {
      assert.ok(x[0].length < 44, `${q.id}: ${x[0]}`);
      for (const t of [x[3], x[5] ?? ""]) for (const z of t.split(" ").filter(Boolean)) {
        assert.match(z, z[0] === "!" ? WORDS : /^[mshreynHtpli]-?\d+(\.\d+)?$/, `${q.id}: ${z}`);
        const who = /^!k:([a-z]+)/.exec(z)?.[1];
        if (who) assert.ok(by(w, who), `${q.id}: ${who}`);
      }
      if (x[1]) assert.ok(x[4] && x[5] !== undefined, `${q.id}: what if it does not come off`);
    }
  }
  // none of the people the pack had made up, and nothing it was not sure of
  const all = JSON.stringify([CAKISMA, KORKTU, SONRADAN, CONK, CONK_SOZ, DINLER]);
  assert.ok(!/Haydar|Sabahattin|Namık Kemal|Cahit Sıtkı|To be, or not/.test(all));
  assert.ok(!/intihar|canına kıy|(?<!k)atla(dı|mak|yacak)|\bmg\b|\bdoz/i.test(all));
});

test("each comes up where it belongs, and nowhere else", () => {
  for (const [id, set] of Object.entries(KUR)) {
    assert.ok(gelir(set(), id), `${id} comes`);
    // two days earlier or later, in the middle of the street, nothing of it
    const w = life(61, hm(15));
    assert.ok(!gelir(w, id, 40), `${id} does not come to somebody in the middle of the street`);
  }
  // in every scene somebody has a face; and it is the right one
  const yuz: Record<string, string> = { kira: "sukran", paca: "arif", pogaca: "songul", tabure: "ozan", safak: "kadir", cuval: "derya", persembe: "hasan", su: "halil", kaleci: "erkan" };
  for (const [id, set] of Object.entries(KUR)) {
    const w = set();
    gelir(w, id);
    const v = disView(w)!;
    assert.ok(!lost(v.text + v.title) && v.ways.length >= 2, id);
    if (yuz[id]) assert.equal(v.who.name, by(w, yuz[id]).title, id);
    else assert.equal(v.who.name, "Kaşığı tutan");
  }
});

test("one in three days at the most, the same one not twice in a season, never in a life in which nothing is asked, and none about somebody who has moved away", () => {
  const w = KUR.saka();
  assert.ok(gelir(w, "saka"));
  answer(w, "");
  free(w);
  const d = dayOf(minuteOf(w));
  for (let k = 1; k < TEKRAR; k += 7) {
    go(w, (d + k) * DAY + hm(20));
    Object.assign(w.player, { x: 5.5, y: 16.5 });
    assert.ok(!gelir(w, "saka", 30) && !asked(w), `not after ${k} days`);
  }
  go(w, (d + TEKRAR) * DAY + hm(20));
  assert.ok(gelir(w, "saka"), "in the next season again");
  // another one has to wait as well
  const v = KUR.tabure();
  edebOf(v).f.cakGun = dayOf(minuteOf(v)) - ARA_GUN + 1;
  assert.ok(!gelir(v, "tabure") && !asked(v));
  edebOf(v).f.cakGun = dayOf(minuteOf(v)) - ARA_GUN;
  assert.ok(gelir(v, "tabure"));
  const u = KUR.su();
  edebOf(u).f.sus = 1;
  assert.ok(!gelir(u, "su") && !asked(u));
  const g = KUR.su();
  by(g, "halil").gen = 1;
  assert.ok(!gelir(g, "su") && !asked(g), "somebody else lives there now");
  // the same life meets the same thing at the same minute
  const at = (seed: number): string => {
    const q = KUR.pogaca(seed);
    gelir(q, "pogaca");
    return `${asked(q)} ${minuteOf(q)}`;
  };
  assert.equal(at(3), at(3));
});

test("the rent and the promised evening: one is kept, or the other, or both by whoever is quick with an envelope", () => {
  const bir = KUR.kira(),
    p = bir.player,
    lord = by(bir, "sukran"),
    elif = by(bir, "elif");
  assert.ok(gelir(bir, "kira"));
  assert.ok(disView(bir)!.text.includes("Elif"), "who is waiting is named");
  const cash = p.money + p.fin.bank,
    r0 = elif.rel.player ?? 0;
  answer(bir, "Bekle");
  assert.equal(p.money + p.fin.bank, cash - 400);
  assert.ok(p.rent.due > minuteOf(bir) + 20 * DAY && !p.rent.owed && dateOf(p.rent.due).d === 1, "until the first of the month after");
  assert.equal(p.gezi!.plan, null, "the evening is off");
  assert.ok((elif.rel.player ?? 0) < r0);
  const iki = KUR.kira(),
    due = iki.player.rent.due;
  gelir(iki, "kira");
  const l0 = by(iki, "sukran").rel.player ?? 0;
  answer(iki, "Çık");
  assert.ok(iki.player.gezi!.plan && iki.player.rent.due === due, "the evening stands, the rent falls due as it does");
  assert.equal(by(iki, "sukran").rel.player, l0 - 8);
  const uc = KUR.kira();
  gelir(uc, "kira");
  answer(uc, "Zarfı", true);
  assert.ok(uc.player.gezi!.plan && uc.player.rent.due > due, "both");
  const dort = KUR.kira();
  gelir(dort, "kira");
  answer(dort, "Zarfı", false);
  assert.ok(dort.player.gezi!.plan && dort.player.rent.due === due, "only the evening");
  void lord;
});

test("what somebody else makes of it, what it costs, and how long it takes", () => {
  const ne = (id: string, begin: string, ok = true): { w: World; said: string; rel: (k: string) => number; held: number } => {
    const w = KUR[id]();
    assert.ok(gelir(w, id), id);
    const had = Object.fromEntries(w.npcs.map((n) => [n.id, n.rel.player ?? 0])),
      m = minuteOf(w),
      said = answer(w, begin, ok);
    return { w, said, rel: (k) => Math.round(((by(w, k).rel.player ?? 0) - had[k]) * 10) / 10, held: w.player.held ? w.player.sleepUntil - m : 0 };
  };
  assert.equal(ne("saka", "Gül").rel("necdet"), -6);
  assert.equal(ne("saka", "Çayına").rel("necdet"), 3);
  assert.equal(ne("pogaca", "Yarın").rel("halil"), 7);
  assert.equal(ne("pogaca", "Bugün").rel("halil"), -3);
  const t = ne("tabure", "Tabureyi");
  assert.equal(t.rel("emre"), 9);
  const o = ne("tabure", "Otur");
  assert.ok((o.w.player.hobi?.k.muzik?.xp ?? 0) > 0, "a chord more");
  assert.equal(o.rel("emre"), -5);
  const s = ne("su", "Suyu");
  assert.equal(s.rel("halil"), 10);
  assert.equal(s.held, 25);
  assert.equal(ne("su", "Yetişemem").rel("halil"), -9);
  const f = ne("safak", "Önlüğü");
  assert.equal(f.held, 30, "the round of papers waits for half an hour");
  assert.equal(ne("safak", "Gazete").held, 0);
  const c = ne("cuval", "Sus");
  assert.ok(c.w.player.law.heat >= 4);
  // the pitch, the shift and a week with another name
  const k = ne("kaleci", "Sahaya");
  assert.equal(k.held, 70);
  assert.ok(k.w.talk.list.some((r) => r.who === "sen" && /dört kurtarış/.test(r.text)));
  let duyuldu = 0;
  for (let q = 0; q < 200; q++) {
    go(k.w, minuteOf(k.w) + 13);
    if (/[Kk]aleci/.test(kaleciSoz(k.w, by(k.w, "hatice")))) duyuldu++;
  }
  assert.ok(duyuldu > 15 && duyuldu < 90, `${duyuldu} of 200`);
  go(k.w, minuteOf(k.w) + 9 * DAY);
  for (let q = 0; q < 60; q++) {
    go(k.w, minuteOf(k.w) + 13);
    assert.equal(kaleciSoz(k.w, by(k.w, "hatice")), "");
  }
  assert.equal(ne("kaleci", "İşim").held, 0);
  // a day run by itself goes to work, and does not break its word where it can keep it
  const auto = KUR.kaleci();
  gelir(auto, "kaleci");
  assert.equal(momentView(auto)!.ways.find((x) => x.id === quietWay(auto))!.label, "\"İşim var\"");
});

test("what the player has just done brings some of them along: a paper, a nail, a man of snow, a stair, a shot, a cinema, a refusal, a full room", () => {
  // the passport
  const pas = (): World => {
    const w = life(60, hm(10));
    pasaportPress(w, "pas:10");
    assert.equal(asked(w), "cakis:sira");
    return w;
  };
  const a = pas(),
    m0 = a.player.yol!.bas!.m;
  assert.match(answer(a, "Kitabı kapat"), /Bir haftaya kapınızda/);
  assert.equal(a.player.yol!.bas!.m, m0);
  const b = pas();
  answer(b, "Kitabı al");
  assert.equal(b.player.yol!.bas!.m, m0 + DAY);
  const c = pas();
  answer(c, "Benim bir", true);
  assert.equal(c.player.yol!.bas!.m, m0 - 2 * DAY);
  // a nail in a wall that is somebody's; in one's own there is nobody at the door
  const civi = (own: boolean): World => {
    const w = life(60, hm(20));
    w.player.home = { ...w.player.home, kind: own ? "mal" : "kira", prop: own ? "x" : null } as World["player"]["home"];
    hobiOf(w).resim = [{ ad: "Rıhtım", x: 20, y: 24, m: 0, q: 0.7 }] as unknown as ReturnType<typeof hobiOf>["resim"];
    evde(w);
    resimAct(w, "as", 0);
    return w;
  };
  assert.equal(asked(civi(true)), "");
  const d = civi(false);
  assert.equal(asked(d), "cakis:civi:sukran");
  answer(d, "Sök");
  assert.ok(!hobiOf(d).resim[0].as, "down again");
  const e = civi(false);
  answer(e, "Çivi kalsın");
  assert.ok(hobiOf(e).resim[0].as);
  // snow
  const kar = life(270, hm(14));
  Object.assign(kar.player, { x: 30, y: 15 });
  karPress(kar, "adam", () => undefined);
  assert.equal(asked(kar), "cakis:adam");
  answer(kar, "Halı sahanın");
  // the tower: slowly, at a run, or down again
  const kule = (): World => {
    const w = life(60, hm(17));
    semtAct(w, "sikkale", "cik");
    assert.equal(asked(w), "cakis:basamak");
    return w;
  };
  const f = kule();
  answer(f, "Ağır");
  assert.equal(f.player.done.kule, 60);
  assert.ok(f.player.held);
  const g = kule();
  answer(g, "Koş", false);
  assert.ok(g.player.energy < 70);
  const h = kule();
  answer(h, "İn");
  assert.equal(h.player.done.kule, undefined, "whoever goes down again has not been up");
  go(f, 70 * DAY + hm(17));
  free(f);
  assert.ok(semtAct(f, "sikkale", "cik").length > 10 && !asked(f), "not every time");
  // the range, on some days
  let n = 0;
  for (let q = 0; q < 30; q++) {
    const w = life(60 + q, hm(14));
    kulvar(w);
    if (gelir(w, "dursun", 60)) n++;
  }
  assert.ok(n > 3 && n < 20, `${n} of 30`);
  // out of the cinema, when there is a boat to catch
  const s = life(60, hm(22, 30));
  while (dowOf(minuteOf(s)) > 3) go(s, minuteOf(s) + DAY);
  filmdenSonra(s, by(s, "elif"));
  assert.ok(gelir(s, "vapur", 20));
  answer(s, "Bir çay");
  const msgs = s.player.phone.msgs.length;
  go(s, (dayOf(minuteOf(s)) + 1) * DAY + hm(9, 25));
  free(s);
  cakisMinute(s, minuteOf(s));
  assert.equal(s.player.phone.msgs.length, msgs + 1, "in the morning");
  assert.match(s.player.phone.msgs.at(-1)!.text, /dokuz vapuru/);
  // no stamp
  const v = life(60, hm(11));
  if (!v.player.phone.who.includes("elif")) v.player.phone.who.push("elif");
  by(v, "elif").rel.player = 60;
  vizeOlmadi(v);
  assert.ok(gelir(v, "olmadi", 60));
  answer(v, "Ertelediler", true);
  go(v, minuteOf(v) + 7 * DAY + 5);
  free(v);
  cakisMinute(v, minuteOf(v));
  assert.match(v.player.phone.msgs.at(-1)!.text, /konsolosluğu aramış/);
  // a hall full of guests, and somebody who counts to ten
  const o = life(60, hm(20));
  o.player.career.job = { post: "lokanta", rung: 0, m: 0, up: 0, trial: 0, note: 50, off: false, pay: 1400, day: 0, in: minuteOf(o), miss: 0, worked: 0, since: 0, leave: 0, away: 0 };
  Object.assign(o.player, { held: "mesai", sleepUntil: minuteOf(o) + 300 });
  assert.ok(!gelir(o, "ofke", 30) && !asked(o), "not while nothing is the matter");
  for (let k = 0; k < 4; k++) for (const why of ["kavga", "haksiz", "sinir", "kazik", "dayak", "ceza"]) duy(o, why);
  o.player.duygu!.k = "ofke";
  o.player.duygu!.l = [["ofke", "kavga", 60, minuteOf(o) + 600]];
  assert.equal(halOf(o.player), "ofke");
  assert.ok(gelir(o, "ofke", 30));
  answer(o, "Herkes kendi");
  assert.equal(o.player.career.job.note, 45);
  duyguMinute(o, minuteOf(o) + 5);
  assert.notEqual(halOf(o.player), "ofke", "it is out");
});

test("behind the back of whoever gets up from the green table, in the words that are wanted", () => {
  setHarsh(false);
  assert.ok(!/lan/.test(korktu()) && korktu() === KORKTU[1]);
  setHarsh(true);
  assert.equal(korktu(), KORKTU[0]);
  setHarsh(false);
  assert.ok(!CAKISMA.some((q) => /\blan\b/.test(JSON.stringify(q))), "nowhere else without having been asked for");
});

test("fifteen sentences, in the language and at the length in which they were printed, none of them after 1928", () => {
  assert.equal(CONK.length, 15);
  assert.equal(new Set(CONK.map((q) => q.soz)).size, 15);
  const w = life(60, hm(12), 7, true);
  for (const q of CONK) {
    assert.ok(Number(/(\d{4})\)$/.exec(q.eser)?.[1]) < 1929, q.eser);
    assert.ok(q.soz.length >= 16 && !/\.\.\.|\[|\(…\)/.test(q.soz), `${q.id}: nothing is left out of it`);
    assert.ok(!q.kim || by(w, q.kim), `${q.id}: ${q.kim}`);
    assert.ok(q.t.length > 40 && q.ozet.length > 12 && q.dk >= 10 && q.dk <= 60, q.id);
    assert.ok(YERI[q.id], `${q.id} has a place`);
    // what it comes to is nobody's translation: said by somebody, about something else
    assert.ok(!/imkânlara sahip|hizmet etmek|erkenden yattım|coşkulu gelece/.test(q.ozet), q.id);
  }
  assert.deepEqual(CONK.filter((q) => q.dil === "fr").map((q) => q.id), ["erken", "ani", "ayna", "camur"]);
  assert.deepEqual(CONK.filter((q) => q.dil === "tr").map((q) => q.id), ["merdiven"]);
  const soz = (id: string): string => dize(id)!.soz;
  assert.equal(soz("merdiven").split("\n").length, 13);
  assert.ok(soz("merdiven").startsWith("Ağır, ağır çıkacaksın bu merdivenlerden,"));
  assert.match(soz("saltanat"), /Hell, than serve in Heav’n\.$/);
  assert.match(soz("yer"), /Heav’n of Hell, a Hell of Heav’n\.$/);
  assert.match(soz("yesil"), /orgastic future/);
  assert.match(soz("camur"), /^Eh, monsieur, /);
});

/** Somebody with the notebook, where a sentence is to be found. */
const BUL: Record<string, (w: World) => void> = {
  merdiven: (w) => yer(w, hm(18), kapida("sikkale")),
  akinti(w) {
    go(w, 62 * DAY + hm(11)); // a Monday
    yer(w, hm(11), kapida("muhtar"));
  },
  icerde: (w) => yer(w, hm(18), [19.5, 10.5], "nurettin"),
  yesil: (w) => yer(w, hm(22), [27, 25], "celil"),
  elestir: (w) => yer(w, hm(10), [27, 21], "kihano"),
  cimen: (w) => yer(w, hm(10), [43, 23], "yusuf"),
  saltanat: (w) => yer(w, hm(21), kapida("salon")),
  yer(w) {
    yer(w, hm(23), [0, 0]);
    evde(w);
    w.player.stats.moral = 30;
  },
  ucus: (w) => yer(w, hm(12), [27, 21], "rasit"),
  gok(w) {
    yer(w, hm(12), [27, 21], "kihano");
    koy(w, "sadik", -1.4);
  },
  erken(w) {
    yer(w, hm(20, 40), [0, 0]);
    evde(w);
    w.player.stats.moral = 80;
    w.player.home.tier = 2;
    evde(w);
  },
  ani: (w) => yer(w, hm(16), [27, 21], "muzeyyen"),
  ayna: (w) => yer(w, hm(12), [27, 21], "celasun"),
  camur(w) {
    yer(w, hm(12), [27, 21], "celasun");
    if (!yazili(w).includes("ayna")) edebOf(w).conk!.l.push("ayna");
  },
  azinlik(w) {
    yer(w, hm(12), [27, 21], "nurettin");
    edebOf(w).conk!.l = CONK.filter((q) => q.id !== "azinlik").map((q) => q.id);
  },
};
function yer(w: World, tod: number, at: [number, number], who = ""): void {
  go(w, dayOf(minuteOf(w)) * DAY + tod);
  for (const n of w.npcs) n.hidden = n.home;
  Object.assign(w.player, { x: at[0], y: at[1], held: null, sleepUntil: 0 });
  if (who) koy(w, who);
}
const defterli = (day = 60): World => {
  const w = life(day, hm(12), 7, true),
    n = by(w, "nurettin");
  n.rel.player = 20;
  edebSay(w, n, "edeb:conk:al");
  assert.ok(conkVar(w));
  return w;
};

test("the notebook is asked for at the bookseller's, and each sentence is found in its place, by whoever carries it", () => {
  const w = life(60, hm(12), 7, true),
    n = by(w, "nurettin");
  n.rel.player = 0;
  assert.ok(!edebOptions(w, n).some((o) => o.id === "edeb:conk:al"), "not on the first day");
  n.rel.player = 20;
  assert.match(edebOptions(w, n).find((o) => o.id === "edeb:conk:al")!.label, /₺12/);
  assert.ok(!conkOptions(w, by(w, "hatice")).length);
  const cash = w.player.money + w.player.fin.bank;
  Object.assign(w.player, { money: 3 });
  w.player.fin.bank = 0;
  assert.equal(conkSay(w, n, "al"), CONK_SOZ.para);
  w.player.money = cash;
  assert.equal(edebSay(w, n, "edeb:conk:al"), CONK_SOZ.aldi);
  assert.equal(w.player.money, cash - 12);
  assert.ok(!edebOptions(w, n).some((o) => o.id === "edeb:conk:al"), "one is enough");
  for (const q of CONK) {
    const v = defterli();
    BUL[q.id](v);
    edebOf(v).f.cakGun = 1e6; // nothing else, just now
    assert.ok(gelir(v, `conk:${q.id}`, 15), `${q.id}: ${asked(v) || "nothing"}`);
    const s = disView(v)!;
    assert.equal(s.soz!.t, q.soz);
    assert.equal(s.soz!.dil, q.dil);
    assert.ok(!s.text.includes(q.soz), "on a line of its own");
    const m = minuteOf(v),
      said = answer(v, CONK_SOZ.yaz);
    assert.ok(yazili(v).includes(q.id) && said.includes(q.ozet), q.id);
    assert.equal(v.player.sleepUntil - m, q.dk, `${q.id}: it takes its time`);
    // without the notebook there is nothing
    const u = life(60, hm(12), 7, true);
    edebOf(u).conk = undefined;
    if (q.id !== "azinlik" && q.id !== "camur") {
      BUL[q.id](u);
      edebOf(u).f.cakGun = 1e6;
      assert.ok(!gelir(u, "conk", 15) && !asked(u), `${q.id} without a notebook`);
    }
  }
});

test("one a day; a closed page stays closed for a while; and a day that is run by itself does not miss a shift over one", () => {
  const w = defterli();
  edebOf(w).f.cakGun = 1e6;
  BUL.ucus(w);
  assert.ok(gelir(w, "conk:ucus", 10));
  assert.equal(answer(w, CONK_SOZ.kapa), CONK_SOZ.kapadi);
  assert.deepEqual(yazili(w), []);
  BUL.elestir(w);
  assert.ok(!gelir(w, "conk", 20) && !asked(w), "not a second one on the same day");
  go(w, 61 * DAY + hm(12));
  BUL.ucus(w);
  assert.ok(!gelir(w, "conk", 20) && !asked(w), "closed yesterday");
  go(w, 67 * DAY + hm(12));
  BUL.ucus(w);
  assert.ok(gelir(w, "conk:ucus", 10), "a week later it is there again");
  const v = defterli();
  edebOf(v).f.cakGun = 1e6;
  BUL.ucus(v);
  v.player.routine.on = true;
  v.player.career.seek = { post: "lokanta", m: minuteOf(v) + 40, ref: "" };
  assert.ok(!gelir(v, "conk", 10) && !asked(v));
  v.player.routine.on = false;
  assert.ok(gelir(v, "conk:ucus", 10), "whoever walks there on their own feet may be late");
});

test("on a stair and in a queue the sentence is part of the scene, for whoever has a notebook", () => {
  const w = defterli();
  yer(w, hm(17), [30, 15]);
  semtAct(w, "sikkale", "cik");
  assert.match(disView(w)!.ways[0].label, /^Otur, yarıda oku/);
  answer(w, "Otur");
  assert.deepEqual(yazili(w), ["merdiven"]);
  const v = defterli();
  yer(v, hm(10), [30, 15]);
  pasaportPress(v, "pas:10");
  answer(v, "Kitabı al");
  assert.deepEqual(yazili(v), ["akinti"]);
  const u = life(60, hm(10));
  pasaportPress(u, "pas:10");
  answer(u, "Kitabı al");
  assert.equal(edebOf(u).conk, undefined);
});

test("five, ten and all of them do something; one can be read to somebody, one a day to oneself, and one goes out on 97.7", () => {
  const w = defterli(),
    p = w.player,
    nur = by(w, "nurettin"),
    yaz = (id: string): string => {
      free(w);
      go(w, minuteOf(w) + DAY);
      p.career.at = { k: "dis", id: `cakis:conk:${id}`, m: minuteOf(w), what: "cakis", step: 0 };
      return answer(w, CONK_SOZ.yaz);
    },
    ids = CONK.map((q) => q.id);
  assert.ok(conkSheet(w).groups[0].note === CONK_SOZ.bos);
  for (const id of ids.slice(0, 4)) yaz(id);
  const r = nur.rel.player ?? 0;
  assert.ok(yaz(ids[4]).includes(CONK_SOZ.bes));
  assert.ok((nur.rel.player ?? 0) >= r + 8);
  // read to somebody: one of them finishes it, one asks for it again, one asks what it means
  for (const [id, k] of [["celil", "edeb"], ["meltem", "okur"], ["ferhat", "okumaz"]] as const) {
    const n = by(w, id);
    n.rel.player = 30;
    assert.ok(edebOptions(w, n).some((o) => o.id === "edeb:conk:oku"), id);
    const said = edebSay(w, n, "edeb:conk:oku");
    assert.ok(DINLER[k].some((t) => said.endsWith(t)), `${id}: ${said}`);
    assert.ok(!edebOptions(w, n).some((o) => o.id === "edeb:conk:oku"), "not again so soon");
  }
  for (const id of ids.slice(5, 9)) yaz(id);
  assert.equal(conkRadyo(w), "");
  assert.ok(yaz(ids[9]).includes(CONK_SOZ.on));
  free(w);
  evde(w);
  go(w, dayOf(minuteOf(w)) * DAY + hm(23));
  assert.ok(radyoPress(w, "dinle").includes(CONK_SOZ.radyo), "on the air, without a name");
  assert.equal(conkRadyo(w), "", "once");
  for (const id of ids.slice(10, 14)) yaz(id);
  const y = p.stats.maneviyat;
  assert.ok(yaz("azinlik").includes(CONK_SOZ.hepsi));
  assert.ok(p.stats.maneviyat > y);
  assert.equal(p.done.conk, 15);
  // the page of it: everything, newest first, in its own language
  const v = serviceView(w, "conk");
  assert.equal(v.groups.length, 16);
  assert.equal(v.groups[1].soz!.t, "TO THE HAPPY FEW");
  assert.ok(v.groups.slice(1).every((g) => g.soz && g.note && !lost(g.note)));
  free(w);
  evde(w);
  assert.ok(serviceAct(w, "conk", "ac", 0).startsWith(CONK_SOZ.acildi));
  assert.equal(conkPress(w, "ac"), "", "one a day");
  // and all of it is still there tomorrow
  const s = decodeSave(encodeSave(w))!;
  assert.deepEqual(s.player.edeb!.conk, w.player.edeb!.conk);
});

test("a life that knows nothing of it opens, and is asked nothing out of nowhere", () => {
  const w = life();
  w.player.edeb = undefined;
  const s = decodeSave(encodeSave(w))!;
  cakisMinute(s, minuteOf(s));
  assert.ok(!asked(s));
  assert.equal(hemen(s, "adam"), true);
  assert.ok(cakisTale(s, s.player.career.at!));
  assert.ok(cakisAct(s, s.player.career.at!, 2, true).length > 10);
});
