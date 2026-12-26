// A rent has a year of its own: that it is spoken of once a year and never in 2017, that every answer does what it says, that the law's
// number is the most anybody has to pay, that nobody ends up in the street, and that the owner's side of it works the same way.
import test from "node:test";
import assert from "node:assert/strict";
import type { World } from "../core/types.ts";
import { DAY, TPM, dateOf, dayOf, hm, minuteOf } from "../core/time.ts";
import { at, level, unit } from "../core/prices.ts";
import { tl } from "../core/money.ts";
import { COURT_SAID, FALLING, NEED_IT, RENT_SAID, RENT_TALK } from "../world/money/dues.ts";
import { contractLines, duesAct, duesMinute, duesView, rentTalk, roofDates } from "../sim/money/dues.ts";
import { pricesMinute, rentCap, walls } from "../sim/money/prices.ts";
import { createWorld } from "../sim/create.ts";
import { step } from "../sim/engine.ts";
import { momentAct, momentView, ownToAnswer, quietWay } from "../sim/work/career.ts";
import { rentalNow } from "../sim/family/life.ts";
import { agenda } from "../sim/time/agenda.ts";
import { LANDLORD, homeId } from "../sim/player.ts";
import { offer, propOf, raiseRent, rentOf, sign, sueForRent, yearRent } from "../sim/money/estate.ts";
import { answer } from "../sim/phone.ts";
import { decodeSave, encodeSave } from "../sim/save.ts";
import { beginPass, passMinute, passTo } from "../sim/time/pass.ts";
import { venueAt } from "../world/map.ts";

/** Noon of the first day of a month. */
const on = (y: number, mo: number, d = 1, tod = hm(12)): number => {
  let day = Math.round((y - 2017) * 365.25 + (mo - 4) * 30.44) - 20;
  while (dateOf(day * DAY).y < y || (dateOf(day * DAY).y === y && dateOf(day * DAY).mo < mo) || dateOf(day * DAY).d !== d) day++;
  return day * DAY + tod;
};
/** Somebody in a rented flat on some day of some year, with the prices of it and nothing else going on. */
const tenant = (m: number, since: number, rent: number, seed = 5, years = 0): World => {
  const w = createWorld(seed, "Deniz", undefined, true, { sex: "k", age: 26 });
  w.tick = (m - 300) * TPM;
  at(minuteOf(w));
  w.eco.lev = level();
  w.eco.emlak = walls(m);
  w.player.home = { kind: "kira", tier: 1, rent, prop: null, since, ...(years ? { f: { yil: years - 1 } } : {}) };
  w.player.rent = { ...w.player.rent, due: 1e9, owed: 0 };
  w.player.service.st = "muaf";
  w.player.fin.bank = 9000;
  w.convo = null;
  return w;
};
const lady = (w: World): World["npcs"][number] => w.npcs.find((n) => n.id === LANDLORD)!;
/** The day the year is spoken of, ten days before it is up. */
const talkDay = (since: number, years: number): number => Math.ceil((since + years * 365.25 * DAY - 10 * DAY) / DAY) * DAY + hm(12);
/** Asked now: the page as the player would read it. */
const ask = (w: World): NonNullable<ReturnType<typeof momentView>> => {
  duesMinute(w, minuteOf(w));
  assert.equal(w.player.career.at?.k, "para");
  return momentView(w)!;
};
const clean = (t: string): void => assert.doesNotMatch(t, /[{}]|undefined|NaN|null| {2}/, t);

test("nothing is said about a rent in the first year, and then once a year, ten days before it is up", () => {
  const w = createWorld(5, "Deniz", undefined, true, { sex: "k", age: 26 });
  w.player.service.st = "muaf";
  w.player.fin.bank = 20000;
  assert.deepEqual([roofDates(w), contractLines(w, minuteOf(w))], [[], []]);
  const asked: string[] = [];
  for (let d = 0; d < 1500; d++) {
    w.tick = (d * DAY + hm(12) - 300) * TPM;
    w.convo = null;
    w.player.held = null;
    w.player.sleepUntil = 0;
    pricesMinute(w, minuteOf(w));
    w.eco.emlak = walls(minuteOf(w));
    duesMinute(w, minuteOf(w));
    if (w.player.career.at?.id === "kira") {
      const q = dateOf(minuteOf(w));
      asked.push(`${q.y}-${q.mo}-${q.d}`);
      clean(momentAct(w, quietWay(w)));
    } else if (w.player.career.at) momentAct(w, quietWay(w));
  }
  assert.deepEqual(asked, ["2018-4-8", "2019-4-8", "2020-4-8", "2021-4-8"].slice(0, asked.length));
  assert.ok(asked.length >= 3, asked.join());
});

test("every way she can say it is readable, with the sums in the lira of the day, and every answer keeps its word", () => {
  const seen = new Set<string>();
  for (const [y, rent] of [[2018, 1100], [2019, 900], [2022, 700], [2024, 1300]] as const) for (const rel of [-30, 0, 60]) for (let k = 0; k < 6; k++) {
    const since = on(y - 1, 5) + k * DAY,
      make = (): World => {
        const w = tenant(talkDay(since, 1), since, rent, 5 + k, 1);
        lady(w).rel.player = rel;
        return w;
      },
      w = make(),
      t = rentTalk(w),
      v = ask(w);
    clean(v.text);
    seen.add(w.player.career.at!.what!.split(":")[0]);
    assert.ok(t.ask >= t.was, "she never asks for less than it was");
    assert.equal(t.over, v.ways.some((q) => q.id === "kanun"), "the law is named when she asks for more than it allows");
    if (t.over) assert.ok(t.ask > t.law);
    else assert.ok(t.ask <= t.law);
    assert.ok(v.text.includes(tl(t.ask)), `${v.text} names ${tl(t.ask)}`);
    for (const q of v.ways) {
      const c = make(),
        view = ask(c),
        way = view.ways.find((x) => x.id === q.id)!;
      clean(way.label);
      const said = duesAct(c, way.id, true),
        after = c.player.home.rent;
      clean(said);
      assert.equal(c.player.career.at, null);
      assert.ok(after >= t.was - 0.01 && after <= t.ask + 0.01, `${way.id}: ${t.was} → ${after}, asked ${t.ask}`);
      if (way.id === "kanun") assert.equal(after, t.law);
      if (way.id === "tamam") assert.equal(after, t.ask);
      if (way.id === "pazarlik" && t.ask > t.was + 10) assert.ok(after < t.ask, "talked down");
      // a refusal costs what the law says and not a lira more
      const d = make();
      ask(d);
      duesAct(d, way.id, false);
      assert.ok(d.player.home.rent <= (way.id === "tamam" ? t.ask : t.law) + 0.01);
    }
  }
  assert.deepEqual([...seen].sort(), RENT_TALK.map((q) => q.id).sort(), "all six of them come up");
});

test("left to the character, nobody is made to pay above the law, and what is one's own to decide is never decided for one", () => {
  const w = tenant(talkDay(on(2021, 6), 1), on(2021, 6), 800, 5, 1);
  lady(w).rel.player = 0;
  const v = ask(w);
  assert.ok(v.ways.find((q) => q.id === "tamam")!.far);
  const law = rentTalk(w).law;
  momentAct(w, quietWay(w));
  assert.ok(w.player.home.rent <= law + 0.01);
  w.player.career.at = { k: "para", id: "ihtiyac", m: minuteOf(w), what: "0" };
  assert.ok(ownToAnswer(w.player.career.at), "whether to leave a home is asked of the player");
  assert.ok(momentView(w)!.ways.find((q) => q.id === "para")!.far);
});

test("held to the law while everything around it is let for twice as much: somebody's nephew, a court, and always a roof at the end", () => {
  const ends = { peki: 0, ihtiyac: 0, tespit: 0 };
  for (let seed = 1; seed <= 60; seed++) {
    const since = on(2020, 3),
      years = seed % 2 ? 2 : 5,
      w = tenant(talkDay(since, years), since, 420, seed);
    w.player.home.f = { yil: years - 1 };
    lady(w).rel.player = -5;
    ask(w);
    momentAct(w, "kanun");
    const f = w.player.home.f!;
    ends[f.tespit ? "tespit" : f.ihtiyac ? "ihtiyac" : "peki"]++;
    if (years < 5) assert.ok(!f.tespit, "a judge is asked after five years, not before");
    if (f.ihtiyac) assert.ok(f.ihtiyac > minuteOf(w) + 20 * DAY);
  }
  assert.ok(ends.ihtiyac > 5 && ends.tespit > 5 && ends.peki > 5, JSON.stringify(ends));
});

test("\"I need it myself\": a middle way, money for the boxes, or a court that takes most of a year; the flat is only ever lost by the clock", () => {
  const start = (seed: number): World => {
    const w = tenant(on(2022, 11), on(2020, 3), 420, seed);
    w.player.home.f = { yil: 2, ihtiyac: on(2022, 11) - DAY };
    ask(w);
    assert.equal(w.player.career.at!.id, "ihtiyac");
    return w;
  };
  for (let k = 0; k < NEED_IT.text.length; k++) {
    const w = start(3);
    w.player.career.at!.what = String(k);
    const v = duesView(w)!;
    clean(v.text);
    v.ways.forEach((q) => clean(q.label));
  }
  const a = start(3),
    t = rentTalk(a);
  clean(momentAct(a, "anlas"));
  assert.equal(a.player.home.rent, t.ask);
  assert.ok(!a.player.home.f!.cik && !a.player.home.f!.dava);
  // paid to go: three months of what it is let for now, and forty-five days
  const b = start(4),
    had = b.player.fin.bank,
    three = rentTalk(b).market * 3;
  clean(momentAct(b, "para"));
  assert.ok(Math.abs(b.player.fin.bank - had - three) < 0.02);
  assert.equal(b.player.home.f!.cik, minuteOf(b) + 45 * DAY);
  assert.ok(agenda(b, 60).some((q) => q.id === "bosalt" && q.heavy));
  // the day comes and nothing is packed
  b.tick = (b.player.home.f!.cik! + 5 - 300) * TPM;
  b.tick -= b.tick % (10 * TPM);
  b.tick += 10 * TPM;
  b.eco.lev = level();
  duesMinute(b, minuteOf(b));
  assert.equal(b.player.home.kind, "kira");
  assert.equal(b.player.home.tier, 0, "the cheapest there is");
  assert.ok(b.player.home.rent > 0 && b.player.home.rent <= rentalNow(b, 0) + 0.01);
  assert.ok(!b.player.home.f?.cik);
  clean(b.toast!.text);
  // the court: both ends of it
  const ends = { cik: 0, kal: 0 };
  for (let seed = 1; seed <= 40; seed++) {
    const c = start(seed);
    clean(momentAct(c, "dava"));
    const day = c.player.home.f!.dava!;
    assert.ok(day >= minuteOf(c) + 279 * DAY && day <= minuteOf(c) + 481 * DAY);
    c.tick = (Math.ceil(day / 10) * 10 + 10 - 300) * TPM;
    c.eco.lev = level();
    const n = c.player.phone.msgs.length;
    duesMinute(c, minuteOf(c));
    const said = c.player.phone.msgs.slice(n).map((q) => q.text);
    assert.equal(said.length, 1);
    clean(said[0]);
    ends[c.player.home.f!.cik ? "cik" : "kal"]++;
    if (c.player.home.f!.cik) assert.ok(c.player.home.f!.cik! >= minuteOf(c) + 29 * DAY);
  }
  assert.ok(ends.cik > 8 && ends.kal > 8, JSON.stringify(ends));
});

test("the day the flat has to be empty stops the clock and is told for what it is, and nobody is left standing in somebody else's room", () => {
  const w = tenant(on(2022, 11, 4, hm(6)), on(2020, 3), 420, 9);
  w.player.home.f = { yil: 2, cik: on(2022, 11, 5, hm(4)) };
  w.player.house.box = ["tv", "bitki"];
  const pass = beginPass(w, passTo(w, "hafta"));
  let said = "";
  while (minuteOf(w) < pass.to && !said) said = passMinute(w, pass).find((q) => q.k === "ev")?.text ?? "";
  assert.match(said, /Gün doldu\./);
  assert.doesNotMatch(said, /Banka/);
  assert.equal(w.player.home.tier, 0);
  const room = venueAt(w.player.x, w.player.y)?.id;
  assert.ok(!room || room === homeId(w), `standing in ${room}`);
  assert.deepEqual([...w.player.house.box].sort(), ["bitki", "tv"], "what one has came along");
});

test("a judge sets the rent below what the street pays, never below what is paid, and for five years nobody may ask again", () => {
  const w = tenant(on(2023, 9), on(2018, 3), 420);
  w.player.home.f = { yil: 5, tespit: minuteOf(w) - DAY };
  duesMinute(w, minuteOf(w));
  const rent = w.player.home.rent;
  assert.ok(rent > 420 && rent < rentalNow(w, 1), `${rent} against ${rentalNow(w, 1)}`);
  assert.equal(w.player.home.f!.tespit, 0);
  assert.equal(w.player.home.f!.son, 5);
  clean(w.player.phone.msgs.at(-1)!.text);
  // a year later, held to the law, there is no judge in it any more
  for (let seed = 1; seed <= 30; seed++) {
    const v = tenant(talkDay(on(2018, 3), 6), on(2018, 3), 420, seed);
    v.player.home.f = { yil: 5, son: 5 };
    ask(v);
    momentAct(v, "kanun");
    assert.ok(!v.player.home.f!.tespit);
  }
});

test("the summer of 2018 comes to one door only, and every answer can be read and paid for", () => {
  const w = tenant(on(2018, 8, 14, hm(17, 30)), on(2017, 4, 18), 1100);
  w.player.home.f = { yil: 1 };
  for (const id of ["hasan", "zeki", "kadir", "cemil"]) w.player.met[id] = { n: 1, day: 0, facts: 0, small: 0, news: 0 } as World["player"]["met"][string];
  const v = ask(w);
  assert.equal(w.player.career.at!.id, "kur");
  clean(v.text);
  assert.equal(FALLING.ways.length, 4);
  for (const q of v.ways) for (const ok of q.check ? [true, false] : [true]) {
    const c = structuredClone(w),
      money = c.player.money + c.player.fin.bank,
      who = c.player.career.at!.what!;
    clean(q.label);
    clean(duesAct(c, q.id, ok));
    const paid = money - c.player.money - c.player.fin.bank,
      named = /₺([\d.]+)/.exec(q.label);
    if (named) assert.ok(Math.abs(paid * unit() - Number(named[1].replace(/\./g, ""))) <= 1, `${q.label} took ${tl(paid)}`);
    assert.ok(c.npcs.some((n) => n.id === who));
    assert.equal(c.player.career.at, null);
    // it does not come twice
    duesMinute(c, minuteOf(c));
    assert.equal(c.player.career.at, null);
  }
  // with an empty pocket there is still something to say
  const poor = structuredClone(w);
  poor.player.money = poor.player.fin.bank = 0;
  assert.ok(momentView(poor)!.ways.some((q) => !/₺/.test(q.label)));
});

test("the owner's side of it: up to the law, half of it, not at all, what the street pays, or a judge after five years", () => {
  const make = (y: number, since: number): World => {
    const w = tenant(on(y, 9), on(2017, 4, 18), 1100, 7);
    w.player.props = [{ id: "daire1", label: "Martı Apartmanı · 1+1", kind: "daire", base: 142000, paid: 142000, cond: 80, let: false } as World["player"]["props"][number]];
    offer(w, "daire1", 100);
    propOf(w.player, "daire1")!.offers = ["rana"];
    sign(w, "daire1", "rana");
    const t = propOf(w.player, "daire1")!.tenant!;
    t.since = since;
    t.rent = 380;
    return w;
  };
  const w = make(2022, on(2017, 9)),
    q = propOf(w.player, "daire1")!,
    { law, market } = yearRent(w, q);
  assert.ok(Math.abs(law / 380 - 1 - rentCap(minuteOf(w))) < 0.02, "a home has the flat quarter");
  assert.ok(market > law * 1.2);
  assert.equal(market, rentOf(w, q));
  for (const [by, want] of [[100, law], [50, 380 * (1 + rentCap(minuteOf(w)) / 2)], [0, 380]] as const) {
    const c = structuredClone(w);
    clean(raiseRent(c, "daire1", by));
    const rent = propOf(c.player, "daire1")!.tenant!.rent;
    assert.ok(Math.abs(rent / want - 1) < 0.015, `${by}: ${rent} against ${want}`);
  }
  // asked for what the street pays: a yes above the law, or the law read out loud
  const got = new Set<string>();
  for (let k = 0; k < 40; k++) {
    const c = structuredClone(w);
    c.rng2 = (c.rng2 + k * 7919) >>> 0;
    clean(raiseRent(c, "daire1", 150));
    const rent = propOf(c.player, "daire1")!.tenant!.rent;
    assert.ok(rent >= law && rent < market);
    got.add(rent > law * 1.01 ? "evet" : "kanun");
  }
  assert.deepEqual([...got].sort(), ["evet", "kanun"]);
  const c = structuredClone(w);
  clean(sueForRent(c, "daire1"));
  assert.ok(propOf(c.player, "daire1")!.tenant!.f.tespit! > minuteOf(c) + 100 * DAY);
  assert.equal(sueForRent(c, "daire1"), "Dosya bilirkişide.");
  // and it is asked on the telephone, ten days before the year is up
  const d = make(2023, 0),
    t = propOf(d.player, "daire1")!.tenant!;
  t.since = minuteOf(d) - 354 * DAY;
  t.mood = 90;
  t.f = { an: 1e9 };
  d.player.phone.plan = 1e12;
  for (let i = 0; i < 2 * DAY * TPM && !d.player.phone.msgs.some((x) => x.kind === "kirazam"); i++) step(d);
  const msg = d.player.phone.msgs.find((x) => x.kind === "kirazam")!;
  assert.ok(msg, "Nevzat writes");
  clean(msg.text);
  msg.opts!.forEach((o) => clean(o.label));
  assert.ok(msg.opts!.some((o) => o.id === "150"));
  clean(answer(d, msg.id, "100"));
  assert.ok(propOf(d.player, "daire1")!.tenant!.rent > 380);
});

test("a contract from a save that knew nothing of years begins to count from where it is, and says so on the page", () => {
  const w = tenant(on(2019, 11), 0, 1100);
  delete (w.player.home as { since?: number }).since;
  const back = decodeSave(encodeSave(w));
  duesMinute(back, minuteOf(back));
  assert.equal(back.player.career.at, null, "nobody asks for the years that went by unasked");
  assert.equal(back.player.home.f!.yil, 2);
  const lines = contractLines(back, minuteOf(back));
  assert.match(lines[0].join(" "), /Sözleşme yılı .*2020/);
  back.tick = (on(2020, 4, 1) - 300) * TPM;
  assert.ok(agenda(back).some((q) => q.id === "yil" && dayOf(q.m) === dayOf(on(2020, 4, 7))), agenda(back).map((q) => q.id).join());
  // moved into something one owns: nothing left to be asked
  back.player.home = { kind: "mulk", tier: 1, rent: 0, prop: "daire1" };
  assert.deepEqual([roofDates(back), contractLines(back, minuteOf(back))], [[], []]);
});

test("the words themselves: quotation marks that close, nothing left over", () => {
  const all = [...RENT_TALK.map((q) => q.text), ...Object.values(RENT_SAID).flat(), ...NEED_IT.text, NEED_IT.anlas, NEED_IT.para, NEED_IT.dava, ...Object.values(COURT_SAID), ...FALLING.text, ...FALLING.ways.flatMap((q) => [q[0], q[2], q[4] ?? ""])];
  for (const t of all) {
    assert.equal((t.match(/"/g) ?? []).length % 2, 0, t);
    assert.doesNotMatch(t, / {2}/);
    assert.deepEqual([...t.matchAll(/\{(\w+)\}/g)].map((q) => q[1]).filter((q) => !["n", "a", "eski", "yeni", "kanun", "tavan", "son", "para", "ev"].includes(q)), [], t);
  }
});
