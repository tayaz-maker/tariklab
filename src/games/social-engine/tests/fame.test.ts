// Being looked at, knowing something, being owed, being written about, and what comes back after months.
import test from "node:test";
import assert from "node:assert/strict";
import type { World } from "../core/types.ts";
import { DAY, TPM, dayOf, dowOf, hm, minuteOf, todOf } from "../core/time.ts";
import { createWorld } from "../sim/create.ts";
import { feastOn } from "../core/season.ts";
import { hire, momentAct, momentView, ownToAnswer, quietWay } from "../sim/work/career.ts";
import { canHang, fameMinute, gain, goLive, hang, hangable, lookers, pegs, stepOf, unOf } from "../sim/street/fame.ts";
import { knownSecrets, listen, overheard, secretOptions, secretSay, sirOf, tail, tailWhy } from "../sim/people/secret.ts";
import { join, onCard, strike, write } from "../sim/family/match.ts";
import { issue, paperAct, readIt } from "../sim/street/paper.ts";
import { ago, withAgo } from "../sim/people/told.ts";
import { remember } from "../sim/people/memory.ts";
import { priceFor } from "../sim/player.ts";
import { decodeSave, encodeSave } from "../sim/save.ts";
import { BAKAN, CANLI, GOREN, KARELER, LINC, REKLAM, REKLAM_YOL, YORUM } from "../world/street/fame.ts";
import { ANLAT, AGIZ, BILIYOR, DUYDU, ISTE, RICASI, SIRLAR } from "../world/people/secret.ts";
import { EDEBIYAT } from "../world/people.ts";
import { postOf } from "../world/work/jobs.ts";
import { ADAYLAR, KOMSU_YOL, YAKALANDI } from "../world/family/match.ts";
import { FAL, HABERLER, KOSE, MEKTUP, SOKAK } from "../world/street/paper.ts";
import { KOMSU, OLAY } from "../world/people/echo.ts";
import type { Way } from "../world/crime/nizam.ts";

const at = (w: World, day: number, tod: number): void => {
  w.tick = (day * DAY + tod - 300) * TPM;
  minuteOf(w);
};
const life = (seed: number, day = 30): World => {
  const w = createWorld(seed, "Ada", undefined, true, {}),
    p = w.player;
  at(w, day, hm(12));
  Object.assign(p, { held: null, sleepUntil: 0, money: 3000, hunger: 20, energy: 90 });
  p.phone.plan = p.career.next = 1e12;
  p.stats.saglik = 90;
  w.weather = { kind: "clear", from: 0, to: 0 };
  unOf(w).next = 0;
  return w;
};
/** Lets the minutes go by that this package looks at, answering what it asks. */
const days = (w: World, n: number, pick: (w: World, kind: string, id: string) => string = (w) => quietWay(w), each?: (m: number) => void): string[] => {
  const met: string[] = [],
    from = minuteOf(w);
  for (let m = from - (from % 5) + 5; m <= from + n * DAY; m += 5) {
    w.tick = (m - 300) * TPM;
    minuteOf(w);
    each?.(m);
    fameMinute(w, m);
    const a = w.player.career.at;
    if (a?.k === "un") {
      const [kind, id = ""] = a.id.split(":");
      met.push(`${kind}:${id}`);
      const v = momentView(w);
      assert.ok(v && v.ways.length, `${a.id} has a way out`);
      assert.doesNotMatch(v.text + v.title + v.ways.map((q) => q.label).join(), /[{}]|undefined|NaN/, a.id);
      const said = momentAct(w, pick(w, kind, id));
      assert.doesNotMatch(said, /[{}]|undefined|NaN/, a.id);
      assert.ok(said.length > 5 && !w.player.career.at, a.id);
    }
  }
  return met;
};
const ALL: [string, string, Way[]][] = [
  ...CANLI.map((t): [string, string, Way[]] => [`canli ${t.id}`, t.text, t.ways]), ...LINC.map((t): [string, string, Way[]] => [`linc ${t.id}`, t.text, t.ways]), ...GOREN.map((t): [string, string, Way[]] => [`goren ${t.id}`, t.text, t.ways]),
  ["reklam", "", REKLAM_YOL], ...[AGIZ, DUYDU, BILIYOR, ...RICASI].map((t): [string, string, Way[]] => [`sir ${t.id}`, t.text, t.ways]), ...ADAYLAR.map((t): [string, string, Way[]] => [`kibrit ${t.id}`, t.bulus, t.ways]), ["komsu", "", KOMSU_YOL], ["yakalandi", YAKALANDI.text, YAKALANDI.ways],
  ...OLAY.map((t): [string, string, Way[]] => [`yanki ${t.id}`, t.text, t.ways]), ...Object.entries(KOMSU).flatMap(([k, l]) => l.map((t, i): [string, string, Way[]] => [`yanki ${k}${i}`, t.text, t.ways])),
];

test("every one of them can be answered without dice, and nobody in it is a child, a real shop or a real person", () => {
  for (const [id, text, ways] of ALL) {
    assert.ok(ways.length >= 2 && ways.length <= 4, id);
    assert.ok(ways.some((q) => !q[1] && !/(^| )p-/.test(q[3])) || id.startsWith("canli"), `${id}: a way that costs nothing and needs no luck`);
    for (const q of ways) {
      assert.ok(q[0].length >= 3 && q[0].length <= 62, `${id}: ${q[0]}`);
      if (q[1]) assert.ok(q[4] && q[5] !== undefined, `${id}: ${q[0]} can go wrong as well`);
      for (const fx of [q[3], q[5] ?? ""]) for (const e of fx.split(" ")) assert.match(e, /^$|^!\w+(-?\d+)?$|^[msirynthepbHl]-?\d+(\.\d+)?$/, `${id}: ${e}`);
    }
    assert.ok(!text || text.length > 60, id);
  }
  const words = JSON.stringify([ALL, KARELER, YORUM, SIRLAR, HABERLER, SOKAK, MEKTUP, FAL, KOSE, REKLAM, ADAYLAR]);
  assert.doesNotMatch(words, /Instagram|Twitter|Facebook|YouTube|TikTok|Tinder|WhatsApp|Google|Netflix|Migros|BİM\b|Trendyol/i);
  for (const a of ADAYLAR) assert.ok(a.yas >= 24, a.id);
  assert.ok(KARELER.length >= 24 && SIRLAR.length >= 28 && ADAYLAR.length >= 10 && OLAY.length + Object.keys(KOMSU).length >= 24);
  const w = life(1),
    // whoever is there on the first day, and the twelve who come in the weeks after
    ids = new Set([...w.npcs.map((n) => n.id), ...EDEBIYAT]);
  for (const id of [...YORUM.map((y) => y.who), ...SIRLAR.map((s) => s.id), ...ANLAT.map((q) => q.who), ...ISTE.flatMap((q) => q.who)]) assert.ok(ids.has(id), id);
  assert.equal(new Set(SIRLAR.map((s) => s.id)).size, SIRLAR.length);
});

test("only what the day had in it can be hung; the same thing twice is worth little, and two a day is all", () => {
  const w = life(3),
    p = w.player,
    un = unOf(w);
  assert.equal(canHang(w, "cay"), "");
  for (const k of ["dugun", "diploma", "arac", "dukkan", "kavga", "bebek", "kar"]) assert.notEqual(canHang(w, k), "", k);
  assert.match(hang(w, "dugun", 0), /değil/);
  un.olay.sac = minuteOf(w) - 60;
  assert.equal(canHang(w, "sac"), "");
  assert.ok(hangable(w).some((q) => q.id === "sac"));
  hang(w, "cay", 0);
  const first = un.as[0];
  assert.ok(first.n > 0 && first.y.length >= 1 && pegs(first, minuteOf(w)) === 0 && pegs(first, minuteOf(w) + DAY) > first.n * 0.9);
  hang(w, "cay", 0);
  assert.ok(un.as[1].q < first.q, "again, the same day");
  assert.match(hang(w, "sac", 1), /yarın/i);
  // a year of three a week, by somebody who is neither famous nor shy
  const ends: number[] = [];
  for (let s = 1; s <= 12; s++) {
    const v = life(s * 5),
      u = unOf(v);
    v.player.stats.sosyallik = 30;
    days(v, 364, undefined, (m) => {
      if (todOf(m) === hm(18) && [1, 3, 5].includes(dowOf(m))) {
        for (const k of ["giysi", "tabak", "ev", "saha", "kitap"]) if ((dayOf(m) + k.length) % 11 === 0) u.olay[k] = m;
        hang(v, hangable(v)[0].id, dayOf(m) % 3);
      }
    });
    ends.push(lookers(v));
  }
  ends.sort((a, b) => a - b);
  assert.ok(ends[1] > 60 && ends[10] < 2600, `after a year: ${ends.join()}`);
  assert.ok(p.done.kare === 2);
});

test("there is a day on which each of the twenty-five can be hung", () => {
  const w = life(11),
    p = w.player,
    un = unOf(w),
    can = (id: string): void => assert.equal(canHang(w, id), "", id);
  // where one stands, and what the sky does
  Object.assign(p, { x: 25, y: 26.5 });
  at(w, 30, hm(17, 32));
  can("vapur");
  at(w, 30, hm(18));
  can("batim");
  Object.assign(p, { x: w.cats[0].x + 1, y: w.cats[0].y });
  can("kedi");
  at(w, 258, hm(12)); // New Year's Day
  w.weather = { kind: "rain", from: minuteOf(w) - 10, to: minuteOf(w) + 300 };
  can("kar");
  can("yagmur");
  const feast = Array.from({ length: 365 }, (_, d) => d).find((d) => feastOn(d))!;
  at(w, feast, hm(12));
  can("bayram");
  // what the life itself has just had in it: a count goes up, and an hour later it is known
  at(w, 40, hm(10));
  fameMinute(w, 40 * DAY + hm(10));
  p.closet.has.push({ id: 99, k: "ceket", col: 1 });
  p.closet.trim = minuteOf(w);
  p.house.box.push("tv");
  p.school.docs.push("ticaret");
  p.love.stage = 4;
  Object.assign(p.done, { halisaha: 1, kitapPage: 3, cooked: 2, night: 1, kavga: 1 });
  p.fish = 5;
  p.money = 4000;
  p.shop = { kind: "bakkal" } as typeof p.shop;
  p.love.kids.push({} as (typeof p.love.kids)[number]);
  p.huy = { rozet: [1] } as unknown as typeof p.huy;
  p.cars.push({ how: "own" } as (typeof p.cars)[number]);
  hire(w, postOf("lokanta"), 0, false);
  fameMinute(w, 40 * DAY + hm(11));
  for (const id of ["giysi", "sac", "ev", "diploma", "dugun", "saha", "kitap", "tabak", "gece", "kavga", "balik", "para", "dukkan", "bebek", "temiz", "arac", "is", "cay", "ayna"]) can(id);
  assert.ok(un.olay.kavga && KARELER.length === 25);
});

test("being looked at pays, but never what a wage pays; whoever stops is forgotten", () => {
  const pay: number[] = [];
  for (let s = 1; s <= 10; s++) {
    const w = life(s),
      p = w.player,
      un = unOf(w);
    un.bakan = un.top = 9000;
    const had = p.money + p.fin.bank;
    days(w, 180, (w, kind) => (kind === "reklam" ? "0" : quietWay(w)), (m) => {
      if (todOf(m) === hm(18) && dowOf(m) % 2) hang(w, hangable(w)[0].id, 1);
    });
    pay.push((p.money + p.fin.bank - had) / 6);
  }
  const mean = pay.reduce((a, b) => a + b, 0) / pay.length;
  assert.ok(mean > 60 && mean < 900, `₺${mean.toFixed(0)} a month at nine thousand`);
  const w = life(4),
    un = unOf(w);
  un.bakan = un.top = 1000;
  un.f.sonm = minuteOf(w);
  days(w, 60);
  assert.ok(un.bakan < 620 && un.bakan > 380, `${un.bakan}`);
});

test("going out live: once in four days, and it can end up set to music", () => {
  let fool = 0,
    good = 0;
  for (let s = 1; s <= 40; s++) {
    const w = life(s),
      un = unOf(w);
    Object.assign(w.player.rpg.attr, { karizma: 4, zihin: 4, irade: 4, beden: 4, maske: 4 });
    assert.match(goLive(w), /on beş/);
    un.bakan = un.top = 200;
    assert.equal(goLive(w), "");
    assert.ok(ownToAnswer(w.player.career.at!), "nobody goes live for the player");
    const i0 = w.player.stats.itibar,
      v = momentView(w)!,
      roll = v.ways.find((q) => q.check)!;
    momentAct(w, roll.id);
    if (w.player.stats.itibar < i0 - 1) fool++;
    else good++;
    assert.ok(un.bakan > 200, "more look, for whichever reason");
    assert.match(goLive(w), /gün sonra/);
  }
  assert.ok(fool >= 5 && good >= 12, `${fool} made a fool of themselves, ${good} did not`);
});

/** Two of them stand talking beside the player. */
const talking = (w: World, a: string, b: string): void => {
  const p = w.player,
    m = minuteOf(w);
  Object.assign(p, { x: 24.5, y: 20.5, held: null, sleepUntil: 0, seat: null });
  w.npcs.forEach((n) => (n.hidden = "away"));
  for (const [id, x] of [[a, 26.2], [b, 27.2]] as const) Object.assign(w.npcs.find((n) => n.id === id)!, { hidden: null, x, y: 20.5, path: [], pi: 0, act: { type: "chat", until: m + 30 } });
  w.chats = [{ a, b, start: m, until: m + 10, seed: 1, topic: 1 }];
};
test("two halves of a sentence, on two days; or one is seen standing there", () => {
  let known = 0,
    seen = 0;
  for (let s = 1; s <= 24; s++) {
    const w = life(s),
      p = w.player,
      un = unOf(w);
    p.rpg.attr.maske = p.rpg.attr.sokak = 5;
    for (let d = 0; d < 14 && un.sir[0]?.st !== 2; d += 2) {
      at(w, 30 + d, hm(15));
      talking(w, "zeki", "ferhat");
      const q = overheard(w);
      assert.ok(q, "within earshot");
      const rel = q.a.rel.player ?? 0;
      listen(w);
      assert.equal(p.held, "kulak");
      assert.ok((p.house.laf ?? "").length > 20);
      if ((q.a.rel.player ?? 0) < rel) seen++;
      p.held = null;
      p.sleepUntil = 0;
      delete p.house.laf;
    }
    if (un.sir.some((q) => q.st === 2)) known++;
    p.x += 9;
    assert.equal(overheard(w), null, "too far to hear");
  }
  assert.ok(known >= 18, `${known} of 24 knew in a fortnight`);
  assert.ok(seen >= 15, `${seen} times somebody turned round`);
});

test("what is known is kept, said to its owner, sold or handed on, and the owner may find out", () => {
  const know = (seed: number): World => {
    const w = life(seed);
    unOf(w).sir.push({ id: "zeki", m: minuteOf(w), st: 2 });
    return w;
  };
  const w = know(2),
    zeki = w.npcs.find((n) => n.id === "zeki")!;
  zeki.rel.player = 40;
  assert.ok(secretOptions(w, zeki).some((o) => o.id === "sir:sakla:zeki"));
  assert.match(secretSay(w, zeki, "sir:sakla:zeki"), /paket/i);
  assert.ok((zeki.rel.player ?? 0) > 40 && !secretOptions(w, zeki).some((o) => o.id.startsWith("sir:sakla")));
  // something for keeping quiet: money now, and never again a greeting
  const v = know(3),
    z = v.npcs.find((n) => n.id === "zeki")!;
  z.rel.player = 30;
  secretSay(v, z, "sir:iste:zeki");
  assert.ok((z.rel.player ?? 0) <= 0);
  // to whoever collects such things
  let told = 0;
  for (let s = 1; s <= 30; s++) {
    const u = know(s),
      m = u.npcs.find((n) => n.id === "muzeyyen")!;
    assert.ok(secretOptions(u, m).some((o) => o.id === "sir:anlat:zeki"));
    const said = secretSay(u, m, "sir:anlat:zeki");
    assert.doesNotMatch(said, /[{}]|undefined/);
    assert.equal(knownSecrets(u).filter((q) => q.st === 2).length, 2, "one for another");
    assert.ok(u.talk.list.some((r) => r.who === "zeki"));
    if (days(u, 20, () => "0").some((k) => k === "duydu:zeki")) told++;
  }
  assert.ok(told >= 7 && told <= 22, `${told} of 30 found out who it was`);
  for (const s of SIRLAR) assert.ok(sirOf(s.id)!.soz.length > 15 && s.duyul.length > 25 && s.yuz.length > 25);
});

test("nobody walks behind whoever they are fond of; behind anybody else it takes nine good minutes", () => {
  const w = life(6),
    p = w.player,
    un = unOf(w),
    n = w.npcs.find((q) => q.id === "burak")!;
  assert.equal(tailWhy(w, n), "yok");
  un.sir.push({ id: "burak", m: 0, st: 1 });
  assert.equal(tailWhy(w, n), "");
  p.love.who = "burak";
  assert.match(tailWhy(w, n), /Sevdiğinin peşinden gidilmez/);
  p.love.who = null;
  p.love.exes = ["burak"];
  assert.match(tailWhy(w, n), /gidilmez/);
  p.love.exes = [];
  assert.match(tail(w, "burak"), /arkada/);
});

test("a kindness is asked for once in a while, and asked back", () => {
  let back = 0;
  for (let s = 1; s <= 24; s++) {
    const w = life(s),
      p = w.player,
      un = unOf(w),
      n = w.npcs.find((q) => q.id === "hatice")!;
    assert.ok(!secretOptions(w, n).some((o) => o.id.startsWith("sir:rica")), "from somebody who owes nothing nothing is asked");
    remember(w, n, "yardim", 6);
    n.rel.player = 30;
    const o = secretOptions(w, n).find((q) => q.id.startsWith("sir:rica"))!;
    assert.ok(o);
    const ware = n.job!.sells![0],
      price = priceFor(n, ware, p, w);
    secretSay(w, n, o.id);
    if (o.id === "sir:rica:indirim") assert.ok(priceFor(n, ware, p, w) < price && (un.ind.hatice ?? 0) > minuteOf(w));
    assert.ok(!secretOptions(w, n).some((q) => q.id.startsWith("sir:rica")), "not twice");
    if (days(w, 40).some((k) => k === "ricasi:hatice")) back++;
  }
  assert.ok(back >= 9 && back <= 21, `${back} of 24 asked for something in return`);
});

test("a match is struck, two things are written, and it is an evening or it is not", () => {
  const met: Record<string, number> = {};
  for (let s = 1; s <= 24; s++) {
    const w = life(s),
      p = w.player;
    p.stats.sosyallik = 40;
    p.rpg.attr.karizma = p.rpg.attr.zihin = 6;
    join(w);
    assert.ok(onCard(w));
    for (const q of days(w, 120, (w) => quietWay(w), (m) => {
      const b = w.player.un!.kibrit!;
      if (todOf(m) !== hm(13)) return;
      if (b.bu && b.st === 0) strike(w, true);
      else if (b.st === 1) write(w, b.soz.some(([i]) => i === 1) ? 0 : 1);
    })) met[q] = (met[q] ?? 0) + 1;
  }
  const n = Object.entries(met).filter(([k]) => /^(kibrit|komsu)/.test(k));
  assert.ok(n.length >= 7, `different evenings: ${JSON.stringify(met)}`);
  assert.ok(n.some(([k]) => k.startsWith("komsu")), "somebody of the street behind a name");
  // whoever has somebody at home is shown their own picture sooner or later
  let caught = 0;
  for (let s = 1; s <= 16; s++) {
    const w = life(s);
    Object.assign(w.player.love, { who: "songul", stage: 4, huzur: 80 });
    join(w);
    if (days(w, 60).some((q) => q.startsWith("yakalandi"))) caught++;
  }
  assert.ok(caught >= 11, `${caught} of 16`);
});

test("the paper comes out on Saturdays, reads the same twice, gets things wrong and can be asked to put them right", () => {
  let wrong = 0,
    about = 0;
  for (let s = 1; s <= 30; s++) {
    const w = life(s),
      un = unOf(w),
      p = w.player;
    assert.equal(issue(w), null);
    un.olay.arac = minuteOf(w);
    days(w, 7);
    assert.equal(un.posta.n, 1);
    assert.equal(dowOf(un.posta.m), 5);
    assert.match(paperAct(w, "al"), /Emre/);
    const a = JSON.stringify(issue(w));
    assert.equal(a, JSON.stringify(issue(w)));
    assert.doesNotMatch(a, /[{}]{2}|\{\w+\}|undefined|NaN/);
    if (un.posta.ben) about++;
    readIt(w);
    if (issue(w)!.yanlis) {
      wrong++;
      assert.match(paperAct(w, "duzelt"), /Mürettip/);
      assert.equal(issue(w)!.yanlis, "");
      assert.match(issue(w)!.tashih, /TASHİH/);
    }
    const had = p.money + p.fin.bank;
    paperAct(w, "abone");
    days(w, 14);
    assert.ok(p.money + p.fin.bank <= had - 1 && un.posta.al === un.posta.n, "a subscriber finds it under the door");
    p.rpg.attr.zihin = 6;
    assert.match(paperAct(w, "yaz:cukur"), /belediye/);
    assert.match(paperAct(w, "yaz:kedi"), /gün sonra/);
  }
  assert.ok(about >= 24 && wrong >= 4 && wrong <= 18, `${about} about the player, ${wrong} wrong`);
});

test("an evening at the door comes back in two to five months, once, and says where it comes from", () => {
  let came = 0;
  for (let s = 1; s <= 20; s++) {
    const w = life(s),
      un = unOf(w),
      m0 = minuteOf(w);
    w.player.nizam = undefined;
    w.player.career.at = { k: "nizam", id: "rica:", m: m0, what: "kira" };
    momentAct(w, "0");
    assert.equal(un.yan.length, 1);
    let when = 0;
    const got = days(w, 170, () => "0", (m) => {
      if (!when && !un.yan.length) when = (m - m0) / DAY;
    }).filter((q) => q === "yanki:kira");
    assert.ok(got.length <= 1);
    if (got.length) {
      came++;
      assert.ok(when >= 59 && when < 170, `${when}`);
    }
  }
  assert.ok(came >= 16, `${came} of 20`);
  // what a neighbour has in mind
  const w = life(9);
  remember(w, w.npcs.find((n) => n.id === "nuri")!, "yardim", 9);
  let back = 0;
  for (let s = 1; s <= 12; s++) {
    const v = life(s);
    remember(v, v.npcs.find((n) => n.id === "nuri")!, "yardim", 9);
    if (days(v, 200).some((q) => q === "yanki:nuri")) back++;
  }
  assert.ok(back >= 6, `${back} of 12`);
  assert.equal(ago(0, 100 * DAY), "üç ay önce");
  assert.equal(withAgo("Geldi. {zaman} gitmişti.", 0, 200 * DAY), "Geldi. Yedi ay önce gitmişti.");
  assert.equal(withAgo("Kapıda biri, {zaman} gelen.", 0, 40 * DAY), "Kapıda biri, geçen ay gelen.");
});

test("a life without any of it keeps nothing of it; one with all of it survives a save", () => {
  const w = createWorld(5, "Ada", undefined, false);
  assert.equal(w.player.un, undefined);
  assert.ok(!encodeSave(w).includes('"un"'));
  const v = life(8);
  gain(v, 300);
  join(v);
  unOf(v).sir.push({ id: "zeki", m: 5, st: 1 });
  hang(v, "cay", 1);
  days(v, 30);
  const u = decodeSave(encodeSave(v))!;
  assert.equal(JSON.stringify(u.player.un), JSON.stringify(v.player.un));
  assert.equal(stepOf(BAKAN[2][0]), 2);
  // in a cell nobody asks
  const c = life(10);
  c.player.held = "cezaevi";
  c.player.sleepUntil = minuteOf(c) + 60 * DAY;
  unOf(c).bakan = unOf(c).top = 9000;
  assert.deepEqual(days(c, 40), []);
});
