// A cat that moves in, rooms one belongs to, a seal, a shelf, an evening at home, three chairs on a pavement, and what is said without a word.
import test from "node:test";
import assert from "node:assert/strict";
import type { World } from "../core/types.ts";
import { DAY, TPM, dateOf, dateText, dayOf, dowOf, hm, minuteOf, todOf } from "../core/time.ts";
import { createWorld } from "../sim/create.ts";
import { step } from "../sim/engine.ts";
import { momentAct, momentView, nextCall, ownToAnswer, quietWay, workDo, workStop } from "../sim/work/career.ts";
import { emptyQuarter, mahOf, quarterCall, quarterDates, quarterMinute, quarterStop, quarterYear } from "../sim/street/quarter.ts";
import { afterPet, companion, petDo, petOf, petSheet, stroked } from "../sim/people/pet.ts";
import { MOST, PLACE, clubCall, clubDo, clubNow, clubPress, clubSheet, found, foundWhy, join, joinWhy } from "../sim/play/club.ts";
import { VOTERS, backSomeone, headman, keepWord, promise, stand, standWhy, strength, voteDay, voteSheet } from "../sim/street/vote.ts";
import { boxWhy, clueOf, digUp, earned, haveOf, margin, nearClue, openBox, shelfMinute, shore, shoreOpen, take } from "../sim/play/shelf.ts";
import { FEW, MANY, billOf, evenings, here, invite, partyPress, partySheet, partyWhy, sayYes, verdict } from "../sim/family/party.ts";
import { saidToday, sayStreet, streetWave, wave } from "../sim/people/wave.ts";
import { halt } from "../sim/body/habit.ts";
import { clash } from "../sim/time/agenda.ts";
import { serviceAct, serviceView } from "../sim/services.ts";
import { handOver, routineTick } from "../sim/time/routine.ts";
import { yearWhy } from "../sim/time/years.ts";
import { answer } from "../sim/phone.ts";
import { talkChoose, talkStart } from "../sim/player.ts";
import { decodeSave, encodeSave } from "../sim/save.ts";
import { findPath } from "../sim/path.ts";
import { GELDI, HALLER, KAPI, NAZLI, OYUN, VEDA } from "../world/people/pet.ts";
import { KENDI, KULUPLER, KUR } from "../world/play/club.ts";
import { ADAY, HESAP, KAMPANYA, MAAS, MUHUR, SANDIK, SOZLER } from "../world/street/vote.ts";
import { HARITA, ROZETLER, TAKIMLAR } from "../world/play/shelf.ts";
import { ANLAR, JURI, MUZIK, SOFRA, TEMA } from "../world/family/party.ts";
import { HAREKETLER, SOKAKTA } from "../world/people/wave.ts";
import { homeOfTier, isOpen, venueAt } from "../world/map.ts";
import type { Tale, Way } from "../world/crime/nizam.ts";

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
  return w;
};
const like = (w: World, v: number, n = 99): void => w.npcs.slice(0, n).forEach((q) => void (q.rel.player = v));
/** Lets the minutes go by that this package looks at, answering what it asks. */
const days = (w: World, n: number, pick: (w: World, id: string) => string = (x) => quietWay(x), each?: (m: number) => void): string[] => {
  const met: string[] = [],
    from = minuteOf(w);
  for (let m = from - (from % 5) + 5; m <= from + n * DAY; m += 5) {
    w.tick = (m - 300) * TPM;
    minuteOf(w);
    if (w.player.held && ["kulup", "parti"].includes(w.player.held) && m >= w.player.sleepUntil) Object.assign(w.player, { held: null, sleepUntil: 0 });
    each?.(m);
    quarterMinute(w, m);
    met.push(...settleAll(w, pick));
  }
  return met;
};
const settleAll = (w: World, pick: (w: World, id: string) => string = (x) => quietWay(x)): string[] => {
  const a = w.player.career.at;
  if (a?.k !== "mah") return [];
  const v = momentView(w);
  assert.ok(v && v.ways.length, `${a.id} has a way out`);
  assert.doesNotMatch(v.text + v.title + v.who.name + v.ways.map((q) => q.label).join(), /[{}]|undefined|NaN/, a.id);
  const said = momentAct(w, pick(w, a.id));
  assert.doesNotMatch(said, /[{}]|undefined|NaN/, a.id);
  assert.ok(said.length > 5 && !w.player.career.at, a.id);
  return [a.id];
};

test("the words: every way has an ending, every letter is known, one can always get out for nothing", () => {
  const all: [string, Tale][] = [
    ["geldi", GELDI], ["veda", VEDA], ...HALLER.map((t): [string, Tale] => [`hal ${t.id}`, t]), ...KULUPLER.flatMap((k) => k.sahne.map((t): [string, Tale] => [`${k.id} ${t.id}`, t])), ...KENDI.map((t): [string, Tale] => [`kendi ${t.id}`, t]),
    ...KAMPANYA.map((t): [string, Tale] => [`kampanya ${t.id}`, t]), ["sandik", { id: "sandik", text: "x", ways: SANDIK }], ...MUHUR.map((t): [string, Tale] => [`muhur ${t.id}`, t]), ["hesap", HESAP], ...ANLAR.map((t): [string, Tale] => [`parti ${t.id}`, t]),
  ];
  assert.ok(all.length >= 65, `${all.length} things that can come up`);
  const seen = new Set<string>(),
    dear: string[] = [];
  for (const [name, t] of all) {
    assert.ok(t.text.length > 0 && t.text.length < 330, `${name}: ${t.text.length}`);
    assert.ok(t.ways.length >= 2 || name === "sandik", name);
    assert.ok(!seen.has(t.text) || name === "sandik", `${name} is told once`);
    seen.add(t.text);
    for (const x of t.ways as Way[]) {
      assert.ok(x[0].length > 2 && x[0].length < 60, `${name}: ${x[0]}`);
      assert.ok(x[2].length > 10 && x[2].length < 300, `${name}: ${x[2].length}`);
      if (x[1]) assert.ok(x[4] && x[4].length > 10, `${name}: a roll can fail`);
      for (const fx of [x[3], x[5]]) if (fx) for (const q of fx.split(" ")) assert.match(q, /^(?:[mseiyrnthHplkbouvg]-?\d+|!\w+)$/, `${name}: ${q}`);
    }
    if (!t.ways.some((y) => !/(?:^| )[ps]-/.test(`${y[3] ?? ""} ${y[5] ?? ""}`))) dear.push(name);
  }
  assert.deepEqual(dear, [], "everywhere there is a way that costs neither money nor health, whichever way the die falls");
  assert.equal(new Set(ROZETLER.map(([id]) => id)).size, 29);
  assert.ok(TAKIMLAR.length === 4 && TAKIMLAR.every((t) => t.parca.length === 8));
  assert.ok(HAREKETLER.every((h) => h.donus.length >= 2) && KAPI.az.length && OYUN.length && NAZLI.asi.length && SOFRA.length === 4 && MUZIK.length === 4 && JURI.length === 3 && SOKAKTA.ozan.soz.length);
  assert.ok(ADAY.length === 3 && SOZLER.length === 8);
});

test("nobody asks and nothing is drawn: a life that wants none of it spends no luck on it", () => {
  const w = life(5, 3);
  days(w, 1);
  // whoever lives upstairs is there without having been wished for (bina.test.ts); for a while they are quiet
  w.player.mah!.ust!.next = 1e12;
  const luck = JSON.stringify([w.rng, w.rng2]);
  days(w, 200);
  assert.equal(JSON.stringify([w.rng, w.rng2]), luck);
  assert.equal(w.player.done.mah, undefined);
  // and when they are not, it is only they who ring
  const v = life(5, 3),
    met = days(v, 200);
  assert.ok(met.length >= 3 && met.every((id) => id.startsWith("ust:")), met.join());
  // and what was saved before there was any of it goes on
  const old = life(6);
  delete old.player.mah;
  const back = decodeSave(encodeSave(old));
  assert.ok(back && !back.player.mah);
  assert.equal(quarterCall(old), null);
  assert.deepEqual(quarterDates(old), []);
  assert.equal(companion(old), false);
  for (const id of ["kedi", "kulup", "parti", "secim"]) assert.ok(serviceView(old, id).title);
});

test("a cat is not taken home; it comes: five days in a fortnight, and it sits on the mat", () => {
  const w = life(11),
    p = w.player,
    c = w.cats[2];
  for (let d = 0; d < 4; d++) {
    at(w, 30 + d * 2, hm(12));
    stroked(w, c);
    stroked(w, c);
  }
  assert.equal(mahOf(w).okus[c.id].length, 4, "twice in a day is once");
  days(w, 1);
  assert.equal(p.mah!.kedi, null);
  at(w, 38, hm(12));
  stroked(w, c);
  let asked = "";
  days(w, 1, (x, id) => {
    asked = id;
    assert.equal(ownToAnswer(x.player.career.at!), true, "who comes to live in one's house is one's own to say");
    return momentView(x)!.ways.find((q) => /!girdi/.test(GELDI.ways[Number(q.id)][3]))!.id;
  });
  assert.equal(asked, `geldi:${c.id}`);
  assert.equal(petOf(w)?.id, c.id);
  assert.equal(venueAt(c.x, c.y)?.id, homeOfTier(p.home.tier), "it is in the flat");
  const k = p.mah!.kedi!;
  k.next = 1e12;
  // looked after it grows fond of one; the bowl is filled, the box is changed
  assert.match(petDo(w, "mama:iyi") || petDo(w, `mama:${k.tur}`), /./);
  const fond = k.sev;
  Object.assign(p, { x: c.x, y: c.y });
  for (let d = 0; d < 12; d++) {
    if (k.mama < 2) petDo(w, `mama:${k.tur}`);
    if (k.kum > 50) petDo(w, "kum");
    petDo(w, "oyna");
    days(w, 1);
  }
  assert.ok(k.sev > fond + 20, `${fond} → ${k.sev}`);
  assert.equal(companion(w), true);
  assert.ok(!halt(w, minuteOf(w)).includes("yalniz"), "an evening with it is not an evening alone");
  // not fed and not looked at
  const well = k.iyi;
  k.mama = 0;
  p.routine.on = false;
  p.money = p.fin.bank = 0;
  days(w, 8);
  assert.ok(k.iyi < well - 25 && k.ac === 100, `${well} → ${k.iyi}`);
  assert.match(petSheet(w).lines.flat().join(" "), /boş/);
});

test("while one is inside somebody else has the key; it may not come back; and one evening is the last", () => {
  const w = life(12),
    p = w.player,
    q = mahOf(w),
    c = w.cats[0],
    keep = (): NonNullable<typeof q.kedi> => (q.kedi = { id: c.id, m: minuteOf(w), yas: 900, sev: 60, iyi: 80, ac: 10, kum: 10, mama: 5, tur: "ucuz", oyun: 0, asi: 30, had: {}, next: 1e12 });
  keep();
  Object.assign(p, { held: "cezaevi", sleepUntil: 1e12 });
  days(w, 60);
  assert.ok(q.kedi!.emanet, "Müzeyyen Teyze has it");
  assert.ok(q.kedi!.iyi > 70, "and feeds it");
  Object.assign(p, { held: null, sleepUntil: 0 });
  days(w, 1);
  assert.equal(q.kedi!.emanet, undefined);
  // after half a year with somebody who hardly knew it
  q.kedi!.sev = 30;
  Object.assign(p, { held: "cezaevi", sleepUntil: 1e12 });
  days(w, 170);
  Object.assign(p, { held: null, sleepUntil: 0 });
  days(w, 1);
  assert.equal(q.kedi, null);
  // the last evening
  keep().yas = 18 * 365;
  let own = false;
  const met = days(w, 2, (x, id) => {
    if (id !== "veda:") return quietWay(x); // somebody from upstairs, on the same evening
    own = ownToAnswer(x.player.career.at!);
    return "0";
  });
  assert.ok(met.includes("veda:") && own);
  assert.equal(q.kedi, null);
  assert.ok(!w.cats.some((x) => x.id === c.id), "it is not in the street either");
  const m = minuteOf(w);
  at(w, dayOf(m) + 7, hm(20));
  w.toast = null;
  afterPet(w, minuteOf(w) - (dayOf(m) + 7 - (q.f.veda + 7)) * DAY);
  assert.ok(w.toast);
});

test("three rooms and no more; the hour stands in the agenda, the chair is kept for whoever comes and given away when nobody does", () => {
  const w = life(21, 34),
    p = w.player;
  for (const k of KULUPLER) {
    const [x, y] = PLACE[k.yer];
    assert.ok(isOpen(Math.floor(x), Math.floor(y)), k.yer);
    assert.ok(findPath(11.5, 10.5, x, y).length, `one can walk to ${k.yer}`);
    assert.ok(k.uyeler.every((id) => w.npcs.some((n) => n.id === id)) && w.npcs.some((n) => n.id === k.bas), `${k.id}: they all live here`);
  }
  for (const id of ["kitap", "tavla", "koro"]) assert.ok(join(w, id).length > 20, id);
  assert.equal(joinWhy(w, "olta"), "haftada üç kapı yeter");
  assert.equal(join(w, "olta"), "");
  assert.equal(Object.keys(p.mah!.kulup).length, MOST);
  assert.equal(quarterDates(w).length, 3);
  // the next of them: on its own day, at its own hour, and one is walked there
  const c = clubCall(w)!;
  assert.deepEqual(nextCall(w) && [nextCall(w)!.x, nextCall(w)!.y], [c.x, c.y]);
  const k = KULUPLER.find((q) => q.id === c.id)!;
  assert.equal(dowOf(c.m), k.gun);
  assert.equal(todOf(c.m), k.saat);
  at(w, dayOf(c.m), k.saat);
  Object.assign(p, { x: c.x, y: c.y });
  assert.equal(workStop(w)?.label, "Toplantıya gir");
  assert.equal(workDo(w), "");
  assert.equal(p.career.at?.id, `kulup:${c.id}`);
  const bond = p.mah!.kulup[c.id].bag;
  settleAll(w);
  assert.equal(p.held, "kulup", "and then the evening goes by");
  assert.ok(p.mah!.kulup[c.id].bag > bond && p.mah!.kulup[c.id].n === 1);
  assert.equal(quarterStop(w), null, "one is there once a week");
  Object.assign(p, { held: null, sleepUntil: 0 });
  // five weeks without a word
  const gone = Object.keys(p.mah!.kulup).filter((id) => id !== c.id)[0];
  days(w, 40);
  assert.equal(p.mah!.kulup[gone], undefined, "the chair has been given to somebody");
  assert.equal(joinWhy(w, gone), "yeni ayrıldın");
  assert.ok(p.phone.msgs.some((q) => /Sandalye/.test(q.text)));
  // what one leaves oneself says something, and may be come back to after a month
  const left = Object.keys(p.mah!.kulup)[0];
  if (left) assert.ok(clubPress(w, `cik:${left}`).length > 5);
  at(w, dayOf(minuteOf(w)) + 40, hm(12));
  assert.equal(joinWhy(w, gone), "");
});

test("a year of Wednesdays: every scene of a room comes before one comes twice, and the one who leads it may be the player", () => {
  const w = life(22, 34),
    p = w.player;
  p.rpg.attr = { beden: 8, zihin: 8, karizma: 8, sokak: 8, irade: 8, maske: 8 } as typeof p.rpg.attr;
  join(w, "kitap");
  const met: string[] = [],
    b = p.mah!.kulup.kitap,
    was = w.npcs.find((n) => n.id === "nurettin")!.rel.player ?? 0;
  for (let n = 0; n < 5; n++) {
    const c = clubCall(w)!;
    at(w, dayOf(c.m), todOf(c.m));
    clubDo(w);
    met.push(p.career.at!.what!);
    settleAll(w);
    Object.assign(p, { held: null, sleepUntil: 0 });
  }
  assert.equal(new Set(met).size, 5, met.join());
  assert.ok(b.bag > 20, `${b.bag}`);
  assert.ok(w.npcs.find((n) => n.id === "nurettin")!.rel.player! > was, `${was} → ${w.npcs.find((n) => n.id === "nurettin")!.rel.player}`);
  // one's own
  assert.match(foundWhy(w), /üç dostun olsun/);
  like(w, 40, 5);
  p.stats.itibar = 30;
  assert.match(found(w, KUR[0].id), /Kurucular/);
  assert.equal(p.mah!.kur!.uye.length, 3);
  assert.match(clubSheet(w).groups[0].title, new RegExp(KUR[0].ad));
  at(w, dayOf(minuteOf(w)) + ((KUR[0].gun - dowOf(minuteOf(w)) + 7) % 7 || 7), hm(20));
  assert.equal(clubNow(w)?.id === "kur" || clubCall(w)?.id === "kur" || clubCall(w)?.id === "kitap", true);
  while (clubCall(w)!.id !== "kur") at(w, dayOf(clubCall(w)!.m), todOf(clubCall(w)!.m) + 40);
  at(w, dayOf(clubCall(w)!.m), hm(20));
  clubDo(w);
  assert.equal(p.career.at?.id, "kur:");
  settleAll(w);
  Object.assign(p, { held: null, sleepUntil: 0 });
  days(w, 30);
  assert.equal(p.mah!.kur, null, "whoever does not open the door has no club");
});

test("the day of the vote is the last Sunday of March, every fifth year", () => {
  const start = 0;
  for (const y of [2019, 2024, 2029, 2034]) {
    const d = voteDay(y, start),
      on = dateOf(d * DAY);
    assert.deepEqual([on.y, on.mo, dowOf(d * DAY)], [y, 3, 6]);
    assert.ok(on.d >= 25, dateText(d * DAY));
  }
  assert.equal(dateText(voteDay(2019, 0) * DAY, false), "31 Mart");
  assert.equal(voteDay(2020, 0), 0);
});

/** To the first of February of a year with a vote in it. */
const february = (w: World): number => {
  const d = voteDay(2019, 0);
  let x = d - 70;
  while (dateOf(x * DAY).mo !== 1 || dateOf(x * DAY).d !== 31) x++;
  at(w, x, hm(23, 30));
  return d;
};
test("one stands, promises three things, goes from door to door, and hears one's own name read out", () => {
  const w = life(31),
    p = w.player,
    day = february(w);
  assert.match(voteSheet(w).sub ?? "", /2019/);
  days(w, 1);
  assert.equal(p.mah!.secim?.st, 1);
  assert.ok(p.phone.msgs.some((q) => /31 Mart/.test(q.text)));
  // nobody votes for whom nobody knows
  p.stats.itibar = 5;
  assert.ok(standWhy(w));
  assert.equal(stand(w), "");
  p.bio.age = 40;
  p.stats.itibar = 72;
  p.stats.nufuz = 40;
  like(w, 48);
  assert.equal(standWhy(w), "");
  assert.ok(stand(w).length > 40);
  for (const s of SOZLER.slice(0, 4)) promise(w, s.id);
  assert.equal(p.mah!.secim!.soz.length, 3);
  assert.match(promise(w, SOZLER[5].id), /yalan/);
  assert.match(quarterYear(w), /aday/);
  assert.match(yearWhy(w), /aday/);
  const met = days(w, day - dayOf(minuteOf(w)) + 1, (x, id) => (id.startsWith("sayim") ? "0" : quietWay(x)));
  assert.ok(met.filter((x) => x.startsWith("kampanya")).length >= 6, met.join(" "));
  assert.ok(met.includes("kampanya:son") && met.includes("sandik:") && met.includes("sayim:"));
  assert.equal(p.mah!.secim!.kazanan, "sen", `with ${p.mah!.secim!.oy}`);
  assert.ok(p.mah!.muhur && p.mah!.muhur.soz.length === 3);
  assert.equal(headman(w), "sen");
  assert.match(quarterYear(w), /Mühür/);
  // the wage, on the fifteenth of each month
  const bank = p.fin.bank;
  days(w, 32);
  // (in the lira of 2017, like every sum; and on the fifth the building has had its dues)
  assert.ok(Math.abs(p.fin.bank - bank - MAAS) <= 60, `${bank} → ${p.fin.bank}`);
  // one promise is kept, by feet and by its bill; the others are asked after
  const x = p.mah!.muhur!.soz[0];
  p.money = 5000;
  p.energy = 100;
  while (!x.st && x.emek > 0) {
    assert.ok(keepWord(w, x.id, "ayak"));
    p.energy = 100;
    at(w, dayOf(minuteOf(w)) + 1, hm(12));
  }
  keepWord(w, x.id, "para");
  assert.equal(x.st, 1);
  const name = p.stats.itibar;
  days(w, 160);
  assert.ok(p.mah!.muhur!.soz.slice(1).every((s) => s.st === 2) && p.stats.itibar < name, "a promise not kept is remembered");
  const later = days(w, 200);
  assert.ok(later.includes("hesap:"), "after a year somebody counts");
  assert.ok(later.filter((z) => z.startsWith("muhur")).length >= 5);
});

test("whoever nobody knows loses; whoever stands beside somebody hears another name; and it is over after five years", () => {
  const w = life(32),
    p = w.player,
    day = february(w);
  days(w, 1);
  p.bio.age = 40;
  p.stats.itibar = 19;
  like(w, 9);
  assert.ok(stand(w));
  days(w, day - dayOf(minuteOf(w)) + 1);
  assert.notEqual(p.mah!.secim!.kazanan, "sen");
  assert.ok(p.mah!.secim!.oy < 45 && !p.mah!.muhur, `${p.mah!.secim!.oy} of a hundred`);
  assert.notEqual(headman(w), "sen");
  assert.ok(VOTERS > 100 && strength(w, { ...p.mah!.secim!, oy: 0, soz: [] }) < 45, "without a campaign there is not much there");
  const v = life(33);
  february(v);
  days(v, 1);
  assert.ok(backSomeone(v, "sedat").length > 20);
  const met = days(v, day - dayOf(minuteOf(v)) + 1);
  assert.ok(met.includes("sayim:") && met.some((x) => x.startsWith("kampanya")) && !met.includes("kampanya:afis"), "one's own poster is not somebody else's");
  assert.ok(ADAY.some((a) => a.id === v.player.mah!.secim!.kazanan));
  // the term ends
  p.mah!.muhur = { m: minuteOf(w), until: (dayOf(minuteOf(w)) + 2) * DAY, oy: 50, soz: [], next: 1e12, had: [], hesap: 1 };
  days(w, 3);
  assert.equal(p.mah!.muhur, null);
});

test("nothing stands on the shelf that has not happened, and everything on it can happen", () => {
  const w = life(41, 2),
    p = w.player,
    q = mahOf(w);
  days(w, 1);
  assert.notEqual(q.f.raf, undefined);
  for (const [id] of ROZETLER) assert.equal(earned(w, id), false, `${id} on the third day`);
  days(w, 20);
  assert.deepEqual(Object.keys(q.rozet), []);
  // each of them, by the thing itself
  Object.assign(p.done, { fishSold: 3, seher: 1, kulup: 10, muhtar: 1, yanki: 1 });
  for (let i = 0; i < 7; i++) p.done[`durak${i}`] = 1;
  p.fish = 8;
  p.home.kind = "mulk";
  p.shop = { kind: "bakkal" } as typeof p.shop;
  for (let i = 0; i < 30; i++) p.met[w.npcs[i].id] = {} as (typeof p.met)[string];
  like(w, 60, 6);
  for (const c of w.cats) stroked(w, c);
  p.love.stage = 4;
  p.love.kids.push({} as (typeof p.love.kids)[number]);
  p.done.diploma = 1;
  p.service.st = "yapti";
  p.huy = { en: 400 } as typeof p.huy;
  Object.assign(q.f, { kar: 1, safak: 1, vapur: 20, leke: -800 });
  p.un = { sir: [1, 2, 3, 4, 5], top: 300 } as unknown as typeof p.un;
  p.acik = { d: { yelken: { n: 5, bit: 9 }, kurek: { n: 4, bit: 12 }, golf: { n: 3, bit: 15 } }, zirve: [], kamp: 0 };
  q.kedi = { id: "x" } as typeof q.kedi;
  q.parca.cam = 255;
  p.career.job = { post: "lokanta", rung: 2, since: -400, day: 0 } as typeof p.career.job;
  for (const [id] of ROZETLER) assert.equal(earned(w, id), true, id);
  // a life that has already been lived finds them there when the shelf is put up
  delete q.f.raf;
  q.kedi = null;
  p.un = undefined;
  shelfMinute(w, dayOf(minuteOf(w)) * DAY + hm(13));
  assert.ok(Object.keys(q.rozet).length >= 25);
  assert.ok(p.phone.msgs.some((x) => /raf/.test(x.text)));
});

test("four sets of eight come from where they are said to come from, none twice", () => {
  const w = life(42),
    p = w.player,
    q = mahOf(w);
  // the box on Saturday, once a week, for six lira
  const purse = p.money + p.fin.bank;
  assert.equal(boxWhy(w), "");
  assert.ok(openBox(w).length > 10);
  assert.ok(p.money + p.fin.bank < purse);
  assert.equal(boxWhy(w), "haftaya dolar");
  assert.equal(openBox(w), "");
  let weeks = 0;
  while (boxWhy(w) !== "kutuda sana yeni bir şey kalmadı" && weeks++ < 90) {
    at(w, dayOf(minuteOf(w)) + 7, hm(12));
    p.money = 500;
    openBox(w);
  }
  assert.ok(weeks > 24 && weeks < 60, `${weeks} weeks for three sets`);
  for (const id of ["plak", "kart", "para"]) assert.equal(haveOf(q, id), 8);
  assert.ok(p.house.box.includes("pikap"), "somebody has lent something to play them on");
  assert.equal(take(w, "plak"), "");
  // and the strip below the quay, after rain and only then
  Object.assign(p, { x: 30.5, y: 25.5 });
  assert.equal(shoreOpen(w), false);
  const d = dayOf(minuteOf(w));
  w.weather = { kind: "rain", from: d * DAY + hm(12), to: d * DAY + hm(14) };
  for (let m = d * DAY + hm(12); m <= d * DAY + hm(15); m += 5) {
    w.tick = (m - 300) * TPM;
    minuteOf(w);
    quarterMinute(w, m);
    if (m < w.weather.to) assert.equal(shoreOpen(w), false, "not in it");
  }
  assert.equal(shoreOpen(w), true);
  assert.ok(shore(w).length > 10 && shore(w).length > 10);
  assert.equal(shoreOpen(w), false, "twice");
  Object.assign(p, { x: 60, y: 10 });
  assert.equal(shoreOpen(w), false);
});

test("a line in the margin of the first book leads to four places one can walk to, and to a tin", () => {
  const w = life(43),
    p = w.player;
  assert.equal(clueOf(w), null);
  assert.match(margin(w), /kurşun kalem/);
  assert.equal(margin(w), "", "only in the first");
  const was = w.npcs.find((n) => n.id === "ismet")!.rel.player ?? 0;
  for (let i = 0; i < 4; i++) {
    const c = clueOf(w)!;
    assert.equal(c, HARITA[i]);
    assert.ok(isOpen(...c.at) && findPath(11.5, 10.5, c.at[0] + 0.5, c.at[1] + 0.5).length, c.yer);
    Object.assign(p, { x: 11.5, y: 10.5 });
    assert.equal(nearClue(w), false);
    assert.equal(digUp(w), "");
    Object.assign(p, { x: c.at[0] + 0.5, y: c.at[1] + 0.5 });
    assert.ok(digUp(w).startsWith(c.buldu));
  }
  assert.equal(clueOf(w), null);
  assert.ok((w.npcs.find((n) => n.id === "ismet")!.rel.player ?? 0) > was + 10);
});

test("an evening at home: three to eight, paid beforehand, four things happen, and the stairs talk about it", () => {
  const w = life(51, 32),
    p = w.player,
    q = mahOf(w);
  assert.match(partyWhy(w), /ahbabın/);
  assert.match(partySheet(w).sub ?? "", /ahbabın/);
  like(w, 45, 12);
  assert.equal(partyWhy(w), "");
  const l = partySheet(w).groups[0].actions.map((a) => a.id);
  for (const id of l.slice(0, 10)) partyPress(w, id);
  assert.equal(q.parti!.kim.length, MANY, "the flat holds so many");
  for (const id of l.slice(0, 8)) partyPress(w, id);
  assert.equal(q.parti!.kim.length, 0);
  assert.ok(partySheet(w).groups.at(-1)!.actions.every((a) => a.off));
  for (const id of l.slice(0, 5)) partyPress(w, id);
  partyPress(w, "sofra:ismarlama");
  partyPress(w, "muzik:hoparlor");
  const bill = billOf(q.parti!),
    purse = p.money + p.fin.bank,
    e = evenings(w).find((x) => x.id === "0")!;
  assert.ok(FEW === 3 && invite(w, e.m).length > 20);
  assert.ok(Math.abs(purse - bill - p.money - p.fin.bank) < 0.01, `${bill}`);
  assert.match(quarterYear(w), /misafir/);
  assert.match(clash(w, e.m + 30), /misafir/);
  assert.ok(quarterDates(w).some((x) => x.id === "parti" && x.heavy));
  assert.deepEqual([quarterCall(w)!.label, venueAt(quarterCall(w)!.x, quarterCall(w)!.y)?.id], ["Misafirleri karşıla", homeOfTier(p.home.tier)], "one is walked home for it");
  // everybody is free that evening
  for (const n of w.npcs) Object.assign(n, { x: 11.5, y: 10.5, act: { type: "idle", until: 0 }, goal: null, tram: null, hidden: null, path: [], pi: 0, flu: 0, hurt: 0 });
  at(w, dayOf(e.m), hm(19, 55));
  Object.assign(p, { x: quarterCall(w)!.x, y: quarterCall(w)!.y });
  const met = days(w, 0.3, undefined, (m) => {
    // those who have been asked walk over; here they are simply there
    for (const n of w.npcs) if (n.goal?.type === "visit" && n.path.length) Object.assign(n, { x: n.path.at(-2)!, y: n.path.at(-1)!, path: [], pi: 0, act: { type: "visit", until: m + 200 }, goal: null });
    if (m === e.m + 10) assert.ok(here(w).length >= 3, `${here(w).length} came`);
  });
  assert.equal(met.length, 4, met.join(" "));
  assert.equal(met.at(-1), "parti:son");
  assert.ok(met.includes("parti:polis"), "a loudspeaker is heard downstairs");
  assert.equal(q.parti, null);
  assert.equal(p.done.parti, 1);
  assert.ok(w.talk.list.some((x) => /misafir|parti|toplanılmış/.test(x.text)));
  assert.match(partyWhy(w), /dinlensin/);
});

test("whoever asks people round and is not there has asked them to a dark window", () => {
  const w = life(52, 32),
    p = w.player,
    q = mahOf(w);
  like(w, 45, 6);
  for (const a of partySheet(w).groups[0].actions.slice(0, 3)) partyPress(w, a.id);
  const e = evenings(w)[0],
    who = q.parti!.kim[0];
  invite(w, e.m);
  Object.assign(p, { x: 60, y: 10 });
  const met = days(w, 1);
  assert.deepEqual(met, []);
  assert.equal(q.parti, null);
  assert.ok((w.npcs.find((n) => n.id === who)!.rel.player ?? 0) < 45);
  // and one can say in time that it is off
  at(w, dayOf(minuteOf(w)) + 12, hm(12));
  for (const a of partySheet(w).groups[0].actions.slice(0, 3)) partyPress(w, a.id);
  invite(w, evenings(w)[0].m);
  assert.match(partyPress(w, "vazgec"), /Vazgeçtin/);
  assert.equal(q.parti, null);
});

test("three chairs once in six weeks: a tailor, somebody who draws, somebody who rolls out dough", () => {
  const w = life(53, 60),
    p = w.player,
    q = mahOf(w);
  days(w, 8);
  assert.ok(q.tarz && dowOf(q.tarz.m) === 6, "of a Sunday");
  const msg = p.phone.msgs.filter((x) => x.kind === "yaris").at(-1)!;
  assert.ok(msg);
  answer(w, msg.id, "tarz");
  assert.equal(q.tarz!.kat, 1);
  const c = quarterCall(w)!;
  assert.ok(isOpen(Math.floor(c.x), Math.floor(c.y)) && findPath(11.5, 10.5, c.x, c.y).length);
  at(w, dayOf(c.m), hm(15));
  Object.assign(p, { x: c.x, y: c.y });
  assert.equal(workStop(w)?.label, "Yürü");
  workDo(w);
  assert.match(p.career.at!.id, /^tarz:/);
  const said = momentAct(w, "0");
  assert.match(said, /Arif Usta|Tekir|Birinci|Sonuncu/);
  assert.equal(q.tarz, null);
  // what one has on decides it, and no roll alone
  const t = TEMA.find((x) => x.id === "dugun")!;
  p.closet.kir = 80;
  p.stats.moral = 30;
  assert.equal(verdict(w, t.id, false, false).place, 2);
  p.closet.kir = 5;
  p.stats.moral = 80;
  p.closet.has.push({ id: 900, k: "ceket", col: 3 });
  p.closet.on.dis = 900;
  assert.equal(verdict(w, t.id, false, true).place, 0);
  assert.equal(verdict(w, "yagmur", false, true).fits, false, "a jacket is no raincoat");
  // whoever says yes and stays away
  const v = life(54, 60);
  days(v, 8);
  sayYes(v);
  days(v, 5);
  assert.equal(v.player.mah!.tarz, null);
  assert.ok(v.player.phone.msgs.some((x) => /Sandalyen boş/.test(x.text)));
});

test("without a word: a hand is waved back at, arms are only for those who are fond of one, each once a day", () => {
  const w = life(61),
    n = w.npcs.find((x) => x.id === "zeki")!;
  mahOf(w);
  n.rel.player = 70;
  for (const h of HAREKETLER) assert.ok(wave(w, n, h.id).length > 10);
  assert.equal(saidToday(w, n), 15);
  const up = n.rel.player!;
  assert.ok(up > 74);
  assert.match(wave(w, n, "saril"), /bugün bunu gördü/);
  assert.equal(n.rel.player, up, "twice is not twice as much");
  const s = w.npcs.find((x) => x.id === "derya")!;
  s.rel.player = 0;
  wave(w, s, "saril");
  assert.ok(s.rel.player! < 0, "a step back");
  wave(w, s, "salla");
  assert.ok(s.rel.player! < 0 && s.rel.player! > -5);
  // in the talk window it does not use up what can be said
  Object.assign(w.player, { x: n.x + 0.6, y: n.y });
  Object.assign(n, { hidden: null, act: { type: "idle", until: minuteOf(w) + 60 }, path: [], pi: 0, goal: null });
  assert.ok(talkStart(w, "zeki"));
  const opts = JSON.stringify(w.convo!.opts);
  at(w, 31, hm(12));
  assert.ok(talkChoose(w, "hal:salla"));
  assert.equal(JSON.stringify(w.convo!.opts), opts);
  // and to the street: the busker, the boat
  w.convo = null;
  const o = w.npcs.find((x) => x.id === "ozan")!;
  Object.assign(o, { hidden: null, x: 24, y: 20, act: { type: "busk", until: minuteOf(w) + 60 }, path: [], pi: 0 });
  Object.assign(w.player, { x: 26.5, y: 20 });
  assert.equal(streetWave(w)?.id, "ozan");
  assert.ok(sayStreet(w));
  assert.equal(streetWave(w)?.id, "oyna");
  assert.ok(sayStreet(w));
  assert.equal(streetWave(w), null);
});

test("a fortnight of its own: whoever has joined is walked there by the routine, and asked something", () => {
  const w = life(71, 34),
    p = w.player;
  p.fin.bank = 4000;
  join(w, "tavla");
  join(w, "kitap");
  handOver(w, true);
  // an evening is counted where it is answered, not where this loop happens to see it: when the question comes in the minute
  // in which the routine answers for him, it has come and gone before the loop looks again
  const before = p.done.kulup ?? 0;
  let sat = 0;
  const to = w.tick + 15 * DAY * TPM;
  while (w.tick < to) {
    if (p.career.at) momentAct(w, quietWay(w));
    if (w.fight) w.fight = null;
    routineTick(w);
    step(w);
    if (p.held === "kulup" && w.tick % TPM === 0) sat++;
  }
  const asked = (p.done.kulup ?? 0) - before;
  assert.ok(asked >= 3, `${asked} evenings of four`);
  assert.equal(p.mah!.kulup.tavla.had.length + p.mah!.kulup.kitap.had.length, asked, "every one of them asked something, and never the same twice");
  assert.ok(sat > 120, `${sat} minutes on a chair`);
  assert.ok(emptyQuarter().f && p.mah!.kulup.tavla && p.mah!.kulup.kitap, "and the chairs are still kept");
  assert.ok(serviceAct(w, "kulup", "cik:tavla", 0).length > 5);
});
