// Hands against hands (sim/play/ring.ts) and a floor to dance on (sim/play/pist.ts): that a night between ropes is a night with rules, that nobody is taken away
// from it and nobody is charged for it, that a word given in the corner is remembered, that the table by the stove has a ladder and a purse, that a sheet
// of paper is shot at and nothing else, and that a cellar full of music asks something of whoever is in it.
import test from "node:test";
import assert from "node:assert/strict";
import type { World } from "../core/types.ts";
import { DAY, TPM, dateOf, dayOf, dowOf, hm, minuteOf } from "../core/time.ts";
import { sor } from "../sim/play/aksam.ts";
import { agenda } from "../sim/time/agenda.ts";
import { momentAct, momentView } from "../sim/work/career.ts";
import { createWorld } from "../sim/create.ts";
import { stepMany } from "../sim/engine.ts";
import { fightAct, fightMoves, moveWords } from "../sim/crime/fight.ts";
import { govdeOf } from "../sim/body/govde.ts";
import { huyOf } from "../sim/body/habit.ts";
import { BAHIS, bilekGrup, bilekGures, bilekSans, bilekSira, dovusWhy, el_, geceAcik, geceGunu, kol, kupaGunu, poligonAt, poligonGrup, rakip, ringOf, sonrakiGece } from "../sim/play/ring.ts";
import { dansEt, kabinGrup, kabinYap, kapida, karaokeGrup, karaokeSans, karaokeYap } from "../sim/play/pist.ts";
import { serviceAct, serviceView } from "../sim/services.ts";
import { ATTRS } from "../sim/rpg.ts";
import { BILEKCI, DANS_SOZ, ERTESI, GECE, KABIN, KAPIDA, KOSE, PISTTE, POLIGON, RAKIPLER } from "../world/play/ring.ts";
import { KARAOKE } from "../world/play/zanaat.ts";

const at = (day: number, tod: number): number => day * DAY + tod,
  go = (w: World, m: number): void => void (w.tick = (m - 300) * TPM),
  soru = (w: World) => w.player.career.at;
function life(seed = 5, m = at(50, hm(17))): World {
  const w = createWorld(seed, "Deniz", undefined, true, {}),
    p = w.player;
  if (p.opening) p.opening.at = "";
  w.weather = { kind: "clear", from: 0, to: 0 };
  Object.assign(p, { money: 900, hunger: 10, energy: 90, x: 71.4, y: 10.2 });
  p.fin.bank = 1000;
  p.rent.due = p.phone.plan = p.career.next = 1e12;
  p.service.st = "yapti";
  if (p.family) p.family.next = 1e12;
  if (p.nizam) p.nizam.adam.next = p.nizam.rica.next = 1e12;
  huyOf(w).f.ilk = 1e9;
  go(w, m);
  govdeOf(w).uye = 1e12;
  return w;
}
const night = sonrakiGece(at(50, hm(12)));

test("two Saturdays a month and no other night; it stands in the diary of whoever has been there", () => {
  let n = 0;
  for (let day = 0; day < 365; day++) if (geceGunu(day)) {
    n++;
    assert.equal(dowOf(day * DAY), 5);
    const { d } = dateOf(day * DAY);
    assert.ok((d > 7 && d <= 14) || (d > 21 && d <= 28));
    assert.ok(geceAcik(at(day, hm(22))) && !geceAcik(at(day, hm(20))));
  }
  assert.ok(n >= 23 && n <= 25, String(n));
  const w = life(5, night - 5 * DAY);
  assert.ok(!agenda(w).some((q) => q.title === GECE.ad));
  ringOf(w).galip = 1;
  assert.ok(agenda(w).some((q) => q.title === GECE.ad && q.m === night));
  // on any other day the page says when
  assert.match(serviceView(w, "salon").groups.map((g) => g.note ?? "").join(" "), /Sıradaki: \d+ /);
});

test("the words between ropes, at a table, at a door and on a floor: answers for everybody, and how nothing is put into any glass", () => {
  const letters = "amprsthnioeybufl",
    all = [...KOSE, ...KAPIDA, ...PISTTE];
  assert.equal(new Set(all.map((s) => s.id)).size, all.length);
  for (const s of all) for (const [label, check, ok, fx, no, nofx] of s.ways) {
    assert.ok(label.length <= 46, label);
    assert.equal(!!check, no !== undefined, label);
    if (check) assert.ok(ATTRS.includes(check[0] as (typeof ATTRS)[number]));
    for (const t of [s.t, ok, ...(no ? [no] : [])]) assert.match(t, /[.!?…"]$/, t);
    for (const q of [fx, ...(nofx ? [nofx] : [])].join(" ").split(" ").filter(Boolean)) assert.ok(q.startsWith("!") || (letters.includes(q[0]) && Number.isFinite(Number(q.slice(1)))), `${s.id}: ${q}`);
  }
  for (const s of all) assert.ok(s.ways.some((q) => !q[1] && !/(^| )p-/.test(q[3])), s.id);
  const said = [...all.flatMap((s) => [s.t, ...s.ways.flatMap((q) => [q[0], q[2], q[4] ?? ""])]), ...Object.values(DANS_SOZ).flat(), ...ERTESI, ...Object.values(KABIN), ...RAKIPLER.flatMap((r) => [r.soz, r.yenildi, r.yendi])].join(" ");
  assert.doesNotMatch(said, /\{(?!o\}|tl\})/);
  assert.doesNotMatch(said, /\b(hap|toz|damla|ilaç)\b/i, "what was in the glass is nobody's business to learn here");
  // six on a ladder, each harder than the last, and worth more
  for (const [i, r] of RAKIPLER.entries()) if (i) assert.ok(r.guc > RAKIPLER[i - 1].guc && r.can > RAKIPLER[i - 1].can && r.odul > RAKIPLER[i - 1].odul, r.ad);
  for (const [i, b] of BILEKCI.entries()) if (i) assert.ok(b.zor >= BILEKCI[i - 1].zor && b.bahis >= BILEKCI[i - 1].bahis, b.ad);
});

/** One night: down there, a word in the corner, and so many rounds of it. */
function dovus(seed: number, guc: number, how: "vur" | "havlu", step = 0, word = 1): { w: World; won: boolean; rounds: number } {
  const w = life(seed, night),
    p = w.player;
  p.stats.guc = guc;
  p.rpg.attr.beden = 3 + Math.round(guc / 20);
  p.stats.saglik = 90;
  ringOf(w).f.baskin = dayOf(night); // tonight nobody has read the calendar but those who should
  ringOf(w).basamak = step;
  const said = serviceAct(w, "salon", "ring:gir", 0);
  assert.equal(soru(w)?.k, "aks", said);
  const v = momentView(w)!;
  assert.ok(v.ways.length >= 2);
  // nobody takes the envelope here
  momentAct(w, v.ways[Math.min(word, v.ways.length - 1)].id);
  const f = w.fight!;
  assert.equal(f?.why, "ring");
  let rounds = 0;
  assert.deepEqual(fightMoves(w), ["vur", "agir", "savun", "ver"]);
  assert.equal(moveWords(f, "ver")[0], "Havluyu at");
  while (!f.done && rounds < 60) {
    fightAct(w, how === "havlu" && rounds === 1 ? "ver" : p.energy < 18 ? "savun" : "vur");
    rounds++;
  }
  assert.ok(f.done, `${seed}: it ends`);
  return { w, won: f.done === "yendi", rounds };
}

test("a night between ropes: the stronger win more often, a towel ends it, and nobody is carried off, charged or killed", () => {
  const share = (guc: number, step: number): number => {
    let won = 0;
    for (let s = 1; s <= 40; s++) {
      const { w, won: x, rounds } = dovus(s, guc, "vur", step),
        p = w.player;
      if (x) won++;
      assert.ok(rounds >= 2, "nobody falls at the first blow");
      assert.equal(p.law.charges.length, 0);
      assert.equal(p.law.heat, 0);
      assert.ok(!w.over && p.stats.saglik >= 20 && p.held !== "hastane" && p.held !== "nezaret", `${s}: ${p.stats.saglik} ${p.held}`);
      const r = ringOf(w);
      assert.equal(r.galip + r.maglup, 1);
      if (x) assert.ok(r.basamak === step + 1 && p.money + (p.golge?.kirli ?? 0) > 900, "an envelope, and a step up");
      else assert.ok(govdeOf(w).sakat > minuteOf(w), "a few days of quiet for the shoulder");
      assert.equal(dovusWhy(w), "bir gecede bir kere");
    }
    return won / 40;
  };
  // the first of them is there for whoever comes down for the first time, the third asks for a season of evenings, the last for years
  const first = share(25, 0),
    weak = share(25, 2),
    strong = share(80, 2),
    top = share(80, 5);
  assert.ok(first > 0.7 && weak < 0.62 && strong > weak + 0.2 && top < 0.35, `${first} ${weak} ${strong} ${top}`);
  const { w, won, rounds } = dovus(3, 40, "havlu");
  assert.ok(!won && rounds === 2 && w.player.stats.saglik > 60);
  assert.equal(ringOf(w).basamak, 0);
});

test("the ladder: whoever stands on top of it is climbed up to, and whoever took money to fall is not let in again", () => {
  const w = life(5, night),
    r = ringOf(w);
  for (let i = 0; i < RAKIPLER.length; i++) {
    r.basamak = i;
    assert.equal(rakip(w).id, RAKIPLER[i].id);
  }
  r.basamak = RAKIPLER.length;
  assert.ok(rakip(w).guc > RAKIPLER.find((q) => q.id === rakip(w).id)!.guc);
  // an envelope in a towel: taken, and lost on purpose
  let shut = 0,
    paid = 0;
  for (let s = 1; s <= 60; s++) {
    const v = life(s, night),
      p = v.player;
    ringOf(v).f.baskin = dayOf(night);
    p.stats.saglik = 90;
    p.stats.maneviyat = 50;
    sor(v, "ring:koseden", "ring", true);
    const nod = KOSE.find((q) => q.id === "koseden")!.ways.findIndex((q) => /!sike/.test(q[3]));
    momentAct(v, String(nod));
    fightAct(v, "vur");
    if (!v.fight?.done) fightAct(v, "ver");
    if (v.fight!.done === "yendi") continue;
    paid++;
    assert.ok(p.stats.maneviyat < 50);
    if ((ringOf(v).f.yasak ?? 0) > minuteOf(v)) {
      shut++;
      assert.match(dovusWhy(v), /almıyor/);
    }
  }
  assert.ok(paid > 50 && shut / paid > 0.45 && shut / paid < 0.85, `${shut} of ${paid}`);
});

test("to look on, and to bet on it: a bet loses in the end", () => {
  let sum = 0;
  for (let s = 1; s <= 300; s++) {
    const w = life(s, night),
      p = w.player,
      was = p.money + (p.golge?.kirli ?? 0);
    ringOf(w).f.baskin = dayOf(night);
    serviceAct(w, "salon", "ring:bahis", 0);
    sum += p.money + (p.golge?.kirli ?? 0) - was;
    const once = p.money;
    serviceAct(w, "salon", "ring:bahis", 0);
    assert.equal(p.money, once, "one a night");
  }
  assert.ok(sum / 300 < 0 && sum / 300 > -BAHIS * 0.4, String(sum / 300));
});

test("the table by the stove: eight chairs, three tries a day, and what one wins somebody else has lost", () => {
  const w = life(5, at(50, hm(15))),
    p = w.player;
  p.stats.guc = 70;
  p.rpg.attr.beden = 7;
  assert.ok(kol(w) >= 5 && bilekSans(w, 0) > bilekSans(w, 5) + 0.3);
  let day = 50;
  const order: string[] = [];
  for (let guard = 0; bilekSira(w) && guard < 200; guard++) {
    const b = bilekSira(w)!,
      n = w.npcs.find((q) => q.id === b.id)!;
    assert.ok(n, `${b.id} lives here`);
    n.money = 500;
    p.energy = 90;
    const cash = p.money,
      had = n.money;
    const said = bilekGures(w, guard % 4 === 3 ? 0.3 : 0.95);
    assert.doesNotMatch(said, /[{}]|undefined|NaN/, said);
    if (p.money !== cash) assert.equal(Math.round((p.money - cash) * 100), Math.round((had - n.money) * 100), "it goes from one pocket into the other");
    if (!bilekSira(w) || bilekSira(w)!.id !== b.id) order.push(b.id);
    if (/yer yok/.test(said)) go(w, at(++day, hm(15)));
  }
  assert.deepEqual(order, BILEKCI.map((b) => b.id));
  assert.equal(p.done.bilekTepe, 1);
  assert.equal(bilekGrup(w).actions.length, 0);
  // three a day
  const v = life(6, at(50, hm(15)));
  for (let i = 0; i < 3; i++) bilekGures(v, 0.1);
  assert.match(bilekGrup(v).actions[0].off ?? "", /yoruldu/);
});

test("a sheet of paper: once a day, sober, with somebody beside whoever has no licence; practice shows, and a cup once a month", () => {
  const w = life(5, at(50, hm(13))),
    p = w.player;
  assert.match(poligonGrup(w).actions[0].label, /görevliyle/);
  assert.match(`${POLIGON.kural} ${POLIGON.alt}`, /kâğıda ateş edilir/);
  p.body.alkol = 20;
  assert.match(poligonGrup(w).actions[0].off ?? "", /ayık/);
  p.body.alkol = 0;
  const all = (): number => p.money + p.fin.bank,
    cash = all();
  assert.match(poligonAt(w, 0.9), /^54 puan/);
  assert.equal(cash - all(), POLIGON.dersTl);
  assert.match(poligonGrup(w).actions[0].off ?? "", /bugün/);
  assert.equal(ringOf(w).nisan, 54);
  const novice = el_(w);
  ringOf(w).f.saat = 20;
  assert.ok(el_(w) >= novice + 5);
  p.law.ruhsat = 2;
  go(w, at(51, hm(13)));
  const less = all();
  poligonAt(w, 0.5);
  assert.equal(less - all(), POLIGON.tl);
  let cups = 0,
    tries = 0;
  for (let day = 52; day < 52 + 365; day++) if (kupaGunu(at(day, hm(13)))) {
    tries++;
    go(w, at(day, hm(13)));
    Object.assign(p, { money: 900, energy: 90 });
    const was = p.done.kupa ?? 0;
    poligonAt(w, 0.86);
    if ((p.done.kupa ?? 0) > was) cups++;
  }
  assert.ok(tries === 12 && cups >= 3 && cups <= 12, `${cups} of ${tries}`);
});

test("a floor: a man at the door, a turn that is remembered, a box with lamps for whoever keeps time", () => {
  let asked = 0;
  for (let s = 1; s <= 60; s++) {
    const w = life(s, at(51, hm(23)));
    if (!kapida(w)) continue;
    asked++;
    assert.match(momentView(w)!.who.name, /Metin/);
    const v = momentView(w)!;
    momentAct(w, v.ways[0].id);
    assert.ok(!kapida(w), "and not twice in a night");
  }
  assert.ok(asked >= 15 && asked <= 45, `${asked} of 60`);
  const w = life(8, at(51, hm(23))),
    p = w.player;
  p.done.sokGece = 51;
  const moral = (p.stats.moral = 40);
  dansEt(w, 0.9);
  assert.ok(p.stats.moral > moral + 6 && p.held === "dans" && p.energy < 80);
  assert.ok(p.done.dansEn >= 88);
  assert.equal(kabinGrup(w).length, 0, "not yet");
  p.done.dans = 6;
  assert.equal(kabinGrup(w).length, 1);
  Object.assign(p, { held: null, sleepUntil: 0 });
  p.career.at = null;
  const cash = p.money + (p.golge?.kirli ?? 0);
  assert.match(kabinYap(w, 0.9), /₺/);
  assert.ok(p.money + (p.golge?.kirli ?? 0) > cash);
  assert.match(kabinGrup(w)[0].actions[0].off ?? "", /./);
  // everything that can come up between two songs comes up to somebody
  const met = new Set<string>();
  for (let s = 1; s <= 400; s++) {
    const day = 51 + (s % 3) + (s % 29) * 7,
      v = life(s, at(day, hm(23))),
      q = v.player;
    q.done.sokGece = day;
    if (s % 2) {
      Object.assign(v.npcs.find((n) => n.id === "elif")!, { hidden: null });
      q.gezi = { plan: { k: "dans", id: "sokhane", m: minuteOf(v), who: "elif", st: "icinde", adim: 0 }, gordu: {}, kitap: [], okudu: [], bilir: {}, paket: [], verdi: {}, f: { bit: 1e12 } };
      if (s % 4 === 1) Object.assign(q.love, { who: "elif", stage: 2 });
    }
    dansEt(v, s % 5 ? 0.9 : 0.5);
    const a = soru(v);
    if (!a) continue;
    met.add(a.id.split(":")[2]);
    const view = momentView(v)!;
    assert.doesNotMatch([view.text, ...view.ways.map((x) => x.label)].join(" "), /[{}]|undefined|NaN/);
    assert.doesNotMatch(momentAct(v, view.ways[0].id), /[{}]|undefined|NaN/);
  }
  assert.deepEqual([...met].sort(), PISTTE.map((s) => s.id).sort());
  stepMany(w, 20);
});

test("on Thursdays the microphone goes round: once a night, three sorts of song, better for whoever plays something and has had one glass and not four", () => {
  const w = life();
  let day = 60;
  while (dowOf(day * DAY) !== 3) day++;
  const till = (d: number, h: number): void => void (w.tick = (d * DAY + h * 60 - 300) * TPM),
    p = w.player;
  till(day + 1, 23);
  assert.deepEqual(karaokeGrup(w), [], "on Fridays there is somebody who knows how");
  till(day, 23);
  assert.equal(karaokeGrup(w)[0].actions.length, 3);
  p.body.alkol = 0;
  const dry = karaokeSans(w);
  p.body.alkol = 25;
  const one = karaokeSans(w);
  p.body.alkol = 85;
  assert.ok(one > dry && karaokeSans(w) < dry);
  p.body.alkol = 0;
  p.hobi = { k: { muzik: { lv: 4, xp: 0, m: 0, n: 0 } }, saksi: [null, null, null, null], resim: [], sarki: [], kurs: null, f: {} };
  assert.ok(karaokeSans(w) > dry + 0.3);
  const got = new Set<string>();
  for (let i = 0; i < 40; i++) {
    till(day + i * 7, 23);
    Object.assign(p, { held: null, sleepUntil: 0, energy: 90 });
    const mood = p.stats.moral = 50,
      id = KARAOKE.parca[i % 3][0],
      said = karaokeYap(w, id);
    got.add(said);
    assert.ok(said === KARAOKE.kotu || said === KARAOKE.parca[i % 3][2], said);
    assert.ok(p.stats.moral > mood, "it takes some courage, and that is worth something");
    assert.equal(karaokeYap(w, id), "", "once a night");
    assert.ok(karaokeGrup(w)[0].actions.every((a) => a.off));
  }
  assert.equal(got.size, 4);
});
