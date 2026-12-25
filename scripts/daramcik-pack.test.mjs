import test from "node:test";
import assert from "node:assert/strict";
import * as P from "../src/games/daramcik-pack/daramcik-pack.mjs";
import { syncDaramcikPack } from "./daramcik-pack-sync.mjs";
import { render as renderLocale } from "./daramcik-locale-apply.mjs";
import { renderLines, OUTPUT as LINES_OUTPUT } from "./daramcik-lines-build.mjs";
import { readFileSync } from "node:fs";
import * as NEIGHBOURHOOD from "../src/games/daramcik-pack/daramcik-lines.mjs";

const DAY = P.DAY;
function fakeHost(over = {}) {
  let seed = over.seed ?? 11;
  const st = { cash: 100000, stress: 30, health: 80, energy: 80, hunger: 30, now: 120 * DAY + 22 * 60, dead: "", held: [], ...over.st };
  const h = {
    timeless: false,
    now: () => st.now,
    tod: () => st.now % DAY,
    dow: () => Math.floor(st.now / DAY) % 7,
    date: () => over.date ?? { y: 2027, mo: 1, d: 10 },
    rand: () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    },
    px: (b) => Math.max(1, Math.round(b * 15)),
    fmt: (n) => `${Math.round(n).toLocaleString("tr-TR")} TL`,
    cash: () => st.cash,
    pay: (n) => (n <= st.cash ? ((st.cash -= n), true) : false),
    gain: (n) => {
      st.cash += n;
    },
    mood: (d) => {
      st.stress = Math.max(0, Math.min(100, st.stress - d));
    },
    health: (d) => {
      st.health = Math.max(0, Math.min(100, st.health + d));
    },
    energy: (d) => {
      st.energy = Math.max(0, Math.min(100, st.energy + d));
    },
    appetite: (d) => {
      st.hunger += d;
    },
    healthValue: () => st.health,
    energyValue: () => st.energy,
    age: () => over.age ?? 30,
    hold: (why, m) => st.held.push([why, m]),
    die: (t) => {
      st.dead = t;
    },
    news: () => {},
    crowd: () => over.crowd ?? 2,
    patrol: () => over.patrol ?? false,
    outdoors: () => over.outdoors ?? true,
    atHome: () => over.home ?? false,
    stove: () => over.stove ?? true,
    snowy: () => false,
    investments: true,
    lines: NEIGHBOURHOOD,
    playerName: () => "Deniz",
    ...over.h,
  };
  return { h, st };
}

test("the neighbourhood data is generated from Social Engine's own people and lines", async () => {
  assert.equal(readFileSync(new URL(`../${LINES_OUTPUT}`, import.meta.url), "utf8"), await renderLines());
  // the forty-three there were, and twelve out of books printed before 1929 (owner's rule of 25 December 2026: one life in three games)
  assert.equal(NEIGHBOURHOOD.RESIDENTS.length, 55);
  assert.equal(new Set(NEIGHBOURHOOD.RESIDENTS.map((r) => r.id)).size, 55);
  assert.ok(NEIGHBOURHOOD.LINES.BIO.riza.length === 3);
  for (const id of ["kihano", "sadik", "bodrumlu", "naile", "sehrazat", "rasit", "sahin", "vedat", "pertan", "celasun", "merve", "celil"]) {
    assert.equal(NEIGHBOURHOOD.LINES.BIO[id].length, 3, id);
    assert.ok(NEIGHBOURHOOD.LINES.OWN[id].length >= 3, id);
    assert.ok(NEIGHBOURHOOD.RESIDENTS.find((r) => r.id === id).job?.label, `${id} can say what they are`);
  }
  // whoever sells something has a price, a word at work and something to send out
  for (const r of NEIGHBOURHOOD.RESIDENTS) for (const k of r.job?.sells ?? []) assert.ok(NEIGHBOURHOOD.ITEMS[k]?.price > 0, `${r.id}: ${k}`);
  assert.ok(NEIGHBOURHOOD.LINES.SMALL.work_kofte.length >= 2 && NEIGHBOURHOOD.LINES.PARCEL.kofte);
});

test("the canonical pack, its game copies and the Boardworld catalogue are in sync", async () => {
  assert.deepEqual(await syncDaramcikPack({ check: true }), []);
  for (const [file, next, current] of await renderLocale()) assert.equal(next, current, file);
});

test("every Social Engine counter is on the menu with its hours, prices and age limits", () => {
  const pk = P.createPack();
  const night = fakeHost();
  const ids = P.packMenu(pk, night.h).map((s) => s.id);
  for (const id of ["canta", "tekel", "eczane", "av", "ganyan", "torbaci", "silah", "gece", "kumar", "suc", "karakol", "avukat", "pazar", "hamam", "muhtar", "saha", "soba", "ibadet", "daire", "kedi", "tramvay", "sarraf", "borsa"])
    assert.ok(ids.includes(id), id);
  const minor = fakeHost({ age: 16 });
  const minorIds = P.packMenu(pk, minor.h).map((s) => s.id);
  for (const id of ["torbaci", "silah", "gece", "kumar", "suc"]) assert.ok(!minorIds.includes(id), id);
  assert.match(P.packAct(pk, minor.h, "gece:otel"), /on sekiz/);
  assert.match(P.packAct(pk, minor.h, "buy:raki"), /On sekiz/);
  // the off-licence closes at 22:00, the back door opens at 21:00
  assert.match(P.packAct(pk, night.h, "buy:raki"), /22:00/);
  assert.match(P.packAct(pk, night.h, "buy:tabanca"), /Kaçak tabanca aldın/);
  assert.equal(P.has(pk, "tabanca"), 1);
  assert.equal(P.armed(pk), 3);
});

test("drink, smoke and drugs follow Social Engine's dependence, withdrawal and overdose rules", () => {
  const pk = P.createPack();
  const { h, st } = fakeHost({ st: { now: 120 * DAY + 12 * 60 } });
  assert.match(P.packAct(pk, h, "buy:raki"), /aldın/);
  for (let i = 0; i < 4; i++) P.packAct(pk, h, "use:raki");
  assert.ok(pk.body.alkol >= 75);
  assert.equal(P.drunkWord(pk.body.alkol), "zil zurna");
  assert.ok(pk.body.dep.alkol > 0);
  // the alcohol wears off at 0.22 a minute and the hangover is paid when it does
  const notes = P.elapse(pk, h, st.now, st.now + 8 * 60);
  st.now += 8 * 60;
  assert.equal(pk.body.alkol, 0);
  assert.ok(notes.some((n) => /Dün gecenin hesabı/.test(n)));
  // heroin: strong habit, a withdrawal that eats mood and health
  pk.inv.eroin = 40;
  pk.body.dep.eroin = 0;
  for (let i = 0; i < 30 && !st.dead; i++) {
    P.packAct(pk, h, "use:eroin");
    st.now += 300;
    P.elapse(pk, h, st.now - 300, st.now);
    st.health = 80;
  }
  assert.ok(pk.body.dep.eroin >= 25);
  const stress = st.stress;
  pk.body.last.eroin = st.now;
  P.elapse(pk, h, st.now, st.now + 2 * DAY);
  assert.ok(st.stress > stress, "withdrawal raises stress");
  assert.match(P.bodyLine(pk, { ...h, now: () => st.now + 2 * DAY }), /eroin krizi/);
  // stacking on a weak body is what kills
  const od = P.createPack();
  const weak = fakeHost({ st: { health: 3 }, seed: 5 });
  od.inv.eroin = 400;
  od.inv.kokain = 400;
  let out = "";
  for (let i = 0; i < 400 && !weak.st.dead; i++) out = P.packAct(od, weak.h, i % 2 ? "use:eroin" : "use:kokain");
  assert.ok(weak.st.dead, out);
  assert.equal(P.packAct(od, weak.h, "use:eroin"), "Bu hayat burada bitti.");
});

test("the house wins in the long run on every table and the tote keeps its cut", () => {
  for (const [game, play] of [
    ["rulet", (pk, h) => P.roulette(pk, h, "kirmizi", 0)],
    ["bj", (pk, h) => (P.blackjack(pk, h, "deal", 0), pk.gm.bj ? P.blackjack(pk, h, "stand") : "")],
    ["poker", (pk, h) => (P.poker(pk, h, "deal", 0), P.poker(pk, h, "draw"))],
  ]) {
    const pk = P.createPack();
    const { h, st } = fakeHost({ seed: 99, st: { cash: 10_000_000 } });
    for (let i = 0; i < 3000; i++) play(pk, h);
    assert.ok(st.cash < 10_000_000, `${game} ${st.cash}`);
    assert.equal(pk.gm.net, st.cash - 10_000_000, game);
    assert.ok(pk.body.dep.kumar > 0);
  }
  const day = 500;
  assert.deepEqual(P.racesOf(day), P.racesOf(day));
  for (const race of P.racesOf(day)) {
    assert.ok(race.horses.length >= 6 && race.horses.length <= 8);
    // a lira on any horse returns about seventy-two kuruş on average
    for (const horse of race.horses) assert.ok(horse.p * horse.odds < 0.85, `${horse.name} ${horse.p * horse.odds}`);
    const mean = race.horses.reduce((s, x) => s + x.p * x.odds, 0) / race.horses.length;
    assert.ok(mean > 0.65 && mean < 0.78, `mean return ${mean}`);
  }
  assert.deepEqual(P.pokerRank([12, 11, 10, 9, 8]).slice(0, 1), [8]);
  assert.equal(P.handValue([1, 13]), 21);
  assert.equal(P.handValue([1, 1, 9]), 21);
});

test("a crime leaves a trail: heat, arrest, remand, a hearing and a sentence", () => {
  const pk = P.createPack();
  const { h, st } = fakeHost({ crowd: 4, seed: 3 });
  P.packAct(pk, h, "buy:bicak");
  assert.match(P.packAct(pk, h, "suc:gasp"), /uzattı/);
  assert.ok(pk.law.heat >= 20);
  assert.equal(pk.law.charges[0].k, "gasp");
  // turn yourself in: good conduct, a remand for a weight-4 charge and a hearing three days on
  assert.match(P.packAct(pk, h, "law:teslim"), /iyi hal/);
  assert.equal(pk.law.surrendered, true);
  assert.equal(pk.law.remand, true);
  assert.ok(P.isHeld(pk, st.now));
  assert.equal(pk.held.why, "tutuklu");
  assert.match(P.packAct(pk, h, "law:baro"), /İçeridesin/);
  pk.held = null;
  assert.match(P.packAct(pk, h, "law:baro"), /Barodan/);
  pk.held = { why: "tutuklu", until: pk.law.trial };
  const notes = P.elapse(pk, h, st.now, pk.law.trial + 60);
  assert.ok(notes.some((n) => /^Mahkeme/.test(n)), notes.join(" | "));
  assert.equal(pk.law.trial, 0);
  assert.equal(pk.law.charges.length, 0);
  assert.ok(P.validatePack(pk));
});

test("bribes, record certificates, licences and the office envelope keep their odds and gates", () => {
  const pk = P.createPack();
  const day = fakeHost({ st: { now: 121 * DAY + 11 * 60 } });
  assert.match(P.packAct(pk, day.h, "law:belge"), /YOKTUR/);
  assert.match(P.packAct(pk, day.h, "ruhsat"), /dosyan verildi/);
  assert.equal(pk.law.ruhsat, 1);
  P.elapse(pk, day.h, day.st.now, pk.law.ruhsatAt + DAY);
  assert.equal(pk.law.ruhsat, 2);
  assert.match(P.packAct(pk, day.h, "daire:uyelik"), /kaydoldun/);
  assert.match(P.packAct(pk, day.h, "daire:uyelik"), /aidatını ödedin/);
  pk.law.charges = [{ k: "yankesici", m: 0, proof: 0.5 }];
  const cost = P.fixCost(pk) * 15;
  const before = day.st.cash;
  P.packAct(pk, day.h, "law:kapat");
  assert.equal(day.st.cash, before - cost);
});

test("winter: coal burns at midnight, a cold flat costs sleep and can bring the flu", () => {
  const pk = P.createPack();
  const { h, st } = fakeHost({ st: { now: 200 * DAY + 10 * 60 }, date: { y: 2027, mo: 1, d: 12 }, outdoors: false });
  assert.match(P.packAct(pk, h, "komur:50"), /50 kg/);
  P.elapse(pk, h, st.now, st.now + 5 * DAY);
  assert.equal(pk.coal, 0);
  assert.ok(pk.done.coldDue >= 1);
  let flu = 0;
  for (let i = 0; i < 40; i++) if (/grip/.test(P.coldNight(pk, h))) flu++;
  assert.ok(flu >= 1);
  assert.equal(pk.done.coldDue, 0);
  assert.match(P.packAct(pk, { ...h, tod: () => 10 * 60, dow: () => 2 }, "grip"), /iki güne|İlacını|Grip değilsin/);
  const summer = fakeHost({ date: { y: 2027, mo: 7, d: 1 } });
  assert.equal(P.coldNight(P.createPack(), summer.h), "");
});

test("Selvili, the tram, the cats and faith follow their rules", () => {
  const pk = P.createPack();
  const tuesday = fakeHost({ st: { now: (7 * 30 + 1) * DAY + 9 * 60 + 30 }, home: true });
  assert.equal(tuesday.h.dow(), 1);
  assert.match(P.packAct(pk, tuesday.h, "erzak:pazar"), /7 öğünlük/);
  assert.match(P.packAct(pk, tuesday.h, "pisir"), /pişirdin/);
  assert.match(P.packAct(pk, tuesday.h, "pazarci"), /önlüğü/);
  assert.match(P.packAct(pk, tuesday.h, "pazarci"), /zaten/);
  assert.match(P.packAct(pk, tuesday.h, "hamam:kese"), /keseyi/);
  assert.match(P.packAct(pk, tuesday.h, "muhtar:cay"), /Necdet/);
  tuesday.st.cash = 100;
  assert.match(P.packAct(pk, tuesday.h, "muhtar:yardim"), /nakit yardım/);
  assert.match(P.packAct(pk, tuesday.h, "muhtar:yardim"), /Bu ayın/);
  tuesday.st.cash = 10000;
  assert.match(P.packAct(pk, tuesday.h, "kedi"), /mamayı/);
  assert.match(P.packAct(pk, tuesday.h, "kedi"), /doydu/);
  assert.match(P.packAct(pk, tuesday.h, "tram:abonman"), /otuz gün/);
  assert.match(P.packAct(pk, tuesday.h, "tram:bilet"), /Abonmanını/);
  assert.match(P.packAct(pk, tuesday.h, "din:din:sunni"), /yazıldı/);
  assert.match(P.packAct(pk, tuesday.h, "din:din:alevi"), /anılacaksın/);
  assert.match(P.packAct(pk, tuesday.h, "din:din:sunni"), /bir kez/);
  assert.ok(P.validatePack(pk));
});

test("stalls, the quay, errands, snow and neighbours follow Social Engine", () => {
  const pk = P.createPack();
  const morning = fakeHost({ st: { now: (7 * 30 + 1) * DAY + 9 * 60 + 30 }, date: { y: 2027, mo: 1, d: 12 } });
  const ids = P.packMenu(pk, morning.h).map((x) => x.id);
  for (const id of ["carsi", "rihtim", "komsu"]) assert.ok(ids.includes(id), id);
  assert.match(P.packAct(pk, morning.h, "al:riza:cay"), /Bir çay aldın/);
  assert.match(P.packAct(pk, morning.h, "al:riza:salep"), /salep aldın/);
  assert.match(P.packAct(pk, morning.h, "al:zeki:yemek"), /tezgâhın başında değil/);
  // a job from the tea stall, delivered in time, pays a tip
  let offer = "";
  for (let i = 0; i < 10 && !pk.errand; i++) offer = P.packAct(pk, morning.h, "is:riza");
  assert.ok(pk.errand, offer);
  const before = morning.st.cash;
  assert.match(P.packAct(pk, morning.h, "teslim"), /“/);
  assert.ok(morning.st.cash > before);
  // a late parcel is given to someone else
  for (let i = 0; i < 10 && !pk.errand; i++) P.packAct(pk, morning.h, "is:riza");
  if (pk.errand) {
    const notes = P.elapse(pk, morning.h, morning.st.now, morning.st.now + 180);
    assert.ok(notes.some((n) => /Geç kaldın/.test(n)));
  }
  assert.match(P.packAct(pk, morning.h, "kurek:hatice"), /küreği uzattı/);
  assert.match(P.packAct(pk, morning.h, "kurek:hatice"), /zaten/);
  let fish = "";
  for (let i = 0; i < 6 && pk.fish < 1; i++) fish = P.packAct(pk, morning.h, "olta");
  assert.ok(pk.fish > 0, fish);
  assert.match(P.packAct(pk, morning.h, "balik"), /Kaptan Sami/);
  assert.equal(pk.fish, 0);
  const [n] = P.neighboursNow(morning.h);
  assert.match(P.packAct(pk, morning.h, `komsu:hal:${n.id}`), new RegExp(n.title));
  assert.ok(pk.met[n.id].known);
  assert.match(P.packAct(pk, morning.h, `komsu:bio:${n.id}`), /“/);
  assert.match(P.packAct(pk, morning.h, `komsu:cay:${n.id}`), /“/);
  assert.equal(pk.met[n.id].treat, Math.floor(morning.st.now / DAY));
  assert.ok(P.validatePack(pk));
  assert.equal(P.dative("Rıza Usta"), "Rıza Usta'ya");
  assert.equal(P.genitive("Songül"), "Songül'ün");
});

test("winter chestnuts from the simit cart and the pitch regulars follow Social Engine", () => {
  const pk = P.createPack();
  const january = fakeHost({ st: { now: (7 * 30 + 1) * DAY + 9 * 60 + 30 }, date: { y: 2027, mo: 1, d: 12 } });
  assert.match(P.packAct(pk, january.h, "al:ilyas:kestane"), /kestane \(külah\) aldın/);
  const may = fakeHost({ st: { now: (7 * 30 + 1) * DAY + 9 * 60 + 30 }, date: { y: 2027, mo: 5, d: 12 } });
  assert.match(P.packAct(pk, may.h, "al:ilyas:kestane"), /yalnız soğuk aylarda/);
  // an evening game calls over the regulars who are off work; the pitch keeper is at his post
  const evening = fakeHost({ st: { now: (7 * 30 + 1) * DAY + 19 * 60, energy: 90 }, date: { y: 2027, mo: 5, d: 12 } });
  const out = P.packAct(pk, evening.h, "saha");
  assert.match(out, /müdavimlerinden \d kişi de vardı/);
  assert.ok((pk.rel.burak ?? 0) >= 3, JSON.stringify(pk.rel));
  assert.equal(pk.rel.erkan ?? 0, 0);
  assert.ok(P.validatePack(pk));
});

test("weekly games run the same rules without hours", () => {
  const pk = P.createPack();
  const { h } = fakeHost({ h: { timeless: true, tod: () => 22 * 60, dow: () => 1 } });
  assert.match(P.packAct(pk, h, "buy:raki"), /aldın/);
  assert.match(P.packAct(pk, h, "hamam:yikan"), /kurnanın|Kurnanın/i);
  assert.match(P.packAct(pk, h, "at:0:0:0"), /koşuyu/);
  assert.equal(pk.gm.bets.length, 0);
});

test("malformed saves are rejected", () => {
  const pk = P.createPack();
  assert.ok(P.validatePack(pk));
  for (const broken of [
    { ...pk, v: 2 },
    { ...pk, inv: { roket: 1 } },
    { ...pk, law: { ...pk.law, heat: 400 } },
    { ...pk, law: { ...pk.law, charges: [{ k: "uydurma", m: 0, proof: 1 }] } },
    { ...pk, faith: "pagan" },
    { ...pk, coal: -5 },
  ])
    assert.equal(P.validatePack(broken), false);
});
