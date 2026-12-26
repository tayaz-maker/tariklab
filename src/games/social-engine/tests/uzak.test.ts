// Property away from Daramcık (sim/money/uzak.ts) and whoever sees to it (sim/money/mudur.ts): bought at that district's price, let over the telephone,
// lived in after a lorry; a manager who lets, mends, chases and writes an account, and who may be asked for his books.
import test from "node:test";
import assert from "node:assert/strict";
import { DAY, TPM, dateOf, dayOf, hm, minuteOf } from "../core/time.ts";
import type { World } from "../core/types.ts";
import { createWorld } from "../sim/create.ts";
import { stepMany } from "../sim/engine.ts";
import { gec } from "../sim/gecis.ts";
import { atDeed, costOf, estateMinute, mend, valueOf } from "../sim/money/estate.ts";
import { birak, hesapSor, tut } from "../sim/money/mudur.ts";
import { ilanOf, kapisi, satiliklar } from "../sim/money/uzak.ts";
import { decodeSave, encodeSave } from "../sim/save.ts";
import { parentOf, serviceAct, serviceView } from "../sim/services.ts";
import { momentAct, momentView } from "../sim/work/career.ts";
import { evSemti } from "../sim/yer.ts";
import { semtiGetir } from "../world/areas/index.ts";
import { FIRST, buildingById } from "../world/district.ts";
import { FAULTS } from "../world/money/lease.ts";
import { MUDURLER } from "../world/money/mudur.ts";

await semtiGetir("kadikoy");
const FLAT = "ev.kadikoy.1";
const well = (w: World): void => void Object.assign(w.player, { hunger: 10, energy: 90, thirst: 0 });
function until(w: World, m: number, stop: () => boolean = () => false): void {
  while (minuteOf(w) < m && !w.over && !stop()) {
    if (w.player.career.at) momentAct(w, momentView(w)!.ways[0].id);
    if (!w.player.held) well(w);
    stepMany(w, TPM);
  }
}
/** Tuesday the eighteenth of April at eleven, rich, with one visit to Kadıköy behind one. */
function rich(seed = 5): World {
  const w = createWorld(seed);
  until(w, hm(11));
  w.player.done["semt:kadikoy"] = 1;
  w.player.money = 3_000_000;
  return w;
}
const owned = (w: World) => w.player.props.find((q) => q.id === FLAT)!;
/** Only the clock of the walls, day after day: what a year does to a deed. */
function days(w: World, n: number): void {
  for (let i = 0; i < n * DAY; i++) {
    w.tick += TPM;
    const m = minuteOf(w);
    if (m % 5 === 0) estateMinute(w, m);
  }
}

test("a flat of every size is for sale there, at that district's price, and only for whoever has seen the place", () => {
  const w = rich();
  assert.equal(satiliklar("kadikoy").length, 5);
  assert.equal(satiliklar(FIRST).length, 0, "Daramcık's own are on the agent's table");
  assert.equal(ilanOf(FLAT)!.price, 342000);
  const v = serviceView(w, "emlak");
  assert.ok(v.groups!.some((g) => g.title === "Başka yerler" && g.actions.some((a) => a.id === "go:semtev:kadikoy")));
  assert.equal(parentOf("semtev:kadikoy"), "emlak");
  const g = serviceView(w, "semtev:kadikoy").groups!.find((q) => /satılık/.test(q.title))!;
  assert.equal(g.lines!.length, 5);
  assert.equal(g.actions.length, 10, "for cash or on a loan");
  const n = createWorld(6);
  until(n, hm(11));
  n.player.money = 3_000_000;
  assert.match(String(serviceAct(n, "emlak", `al:${FLAT}`, 0)), /Öyle bir ilan yok/);
  assert.equal(serviceView(n, "semtev:kadikoy").groups!.length, 0);
});

test("bought, let, mended and sold again without ever going there", () => {
  const w = rich(7);
  assert.match(String(serviceAct(w, "semtev:kadikoy", `al:${FLAT}`, 0)), /Tapu senin: Kadıköy · 1\+1 · Menekşe Apartmanı/);
  const q = owned(w);
  assert.equal(q.tier, 1);
  assert.equal(costOf(q, "duvar"), 1100, "the size decides what paint costs, not the district");
  q.faults = [{ k: "musluk", m: minuteOf(w) }];
  assert.match(mend(w, FLAT, "musluk", "kendin"), /arıza orada/);
  assert.match(mend(w, FLAT, "musluk", "usta"), /Kadıköy'de bir usta/);
  assert.equal(atDeed(w, FLAT), false);
  assert.equal(kapisi(w, q), null);
  const back = decodeSave(encodeSave(w));
  assert.deepEqual(back.player.props, w.player.props);
  // before its door, one's own hands will do
  gec(w, "kadikoy");
  const d = buildingById("kad.menekse").door!.out;
  Object.assign(w.player, { x: d[0] + 0.5, y: d[1] + 0.7 });
  assert.ok(atDeed(w, FLAT));
  assert.equal(atDeed(w, "daire1"), false, "a door of Daramcık is not underfoot in Kadıköy");
  const had = w.player.fin.bank,
    worth = valueOf(w, q);
  assert.match(String(serviceAct(w, "emlak", `sat:${FLAT}`, 0)), /satıldı/);
  assert.ok(w.player.fin.bank > had + worth * 0.9);
  assert.equal(w.player.props.length, 0);
});

test("one can live in it: a lorry, no rent, and the way back", () => {
  const w = rich(8);
  serviceAct(w, "emlak", `al:${FLAT}`, 0);
  assert.match(String(serviceAct(w, "emlak", `otur:${FLAT}`, 0)), /Satılmış Usta/);
  until(w, w.player.tasin!.at + 400, () => !w.player.tasin);
  assert.equal(evSemti(w), "kadikoy");
  assert.deepEqual([w.player.home.kind, w.player.home.prop, w.player.home.rent, w.player.home.tier], ["mulk", FLAT, 0, 1]);
  // the bank takes it: one is a tenant in the same quarter, and not suddenly in Daramcık
  w.player.fin.mortgage = { principal: 100000, rate: 0.01, months: 120, paid: 0, instalment: 5000, nextDue: minuteOf(w) + 1, missed: 2, prop: FLAT };
  w.player.money = w.player.fin.bank = 0;
  until(w, minuteOf(w) + 2 * DAY, () => !w.player.fin.mortgage);
  assert.equal(w.player.props.length, 0);
  assert.equal(w.player.home.kind, "kira");
  assert.equal(evSemti(w), "kadikoy");
});

test("a manager lets what is empty, sees to what is broken, chases what is late and writes an account", () => {
  for (const x of MUDURLER) {
    const w = rich(9);
    serviceAct(w, "emlak", `al:${FLAT}`, 0);
    serviceAct(w, "emlak", "al:daire1", 0);
    assert.match(tut(w, x.id), /Yüzde sekiz/);
    assert.ok(w.player.props.every((q) => q.mud));
    const money = w.player.fin.bank;
    days(w, 150);
    assert.ok(w.player.props.every((q) => q.tenant), `${x.ad}: both are let`);
    assert.equal(w.player.career.at, null, "nobody rings the owner");
    const from = w.player.phone.msgs.filter((q) => q.from === "mudur");
    assert.ok(from.length >= 3, `${x.ad}: ${from.length} accounts`);
    assert.ok(from.every((q) => dateOf(q.m).d === 2 && /hesabı\. Kira ₺/.test(q.text) && !/[{}]|undefined|NaN/.test(q.text)), from.map((q) => q.text).join("\n"));
    assert.ok(w.player.fin.bank > money, "it pays");
    assert.ok(w.player.props.every((q) => (q.faults ?? []).filter((f) => !f.by).length <= 2));
    const back = decodeSave(encodeSave(w));
    assert.deepEqual(back.player.mudur, w.player.mudur);
    birak(w);
    assert.ok(!w.player.mudur && w.player.props.every((q) => !q.mud));
  }
});

test("the books: one of them can be caught, the others mind being asked", () => {
  const w = rich(10);
  serviceAct(w, "emlak", `al:${FLAT}`, 0);
  tut(w, "cuneyt");
  owned(w).faults = Object.keys(FAULTS).slice(0, 3).map((k) => ({ k, m: minuteOf(w) }));
  days(w, 30);
  assert.ok(w.player.mudur!.fazla > 0, "his bills are fat");
  w.player.rpg.attr.zihin = 10;
  const had = w.player.fin.bank,
    kept = w.player.mudur!.fazla;
  let said = "";
  for (let i = 0; i < 12 && w.player.mudur!.fazla > 1; i++) {
    said = hesapSor(w);
    if (w.player.mudur!.fazla > 1) w.player.mudur!.sor = -99;
  }
  assert.match(said, /geri yattı/);
  assert.equal(Math.round(w.player.fin.bank - had), Math.round(kept));
  assert.match(hesapSor(w), /Bu ay sordun/);
  const n = rich(11);
  serviceAct(n, "emlak", `al:${FLAT}`, 0);
  tut(n, "nezih");
  for (let i = 0; i < 6 && n.player.mudur; i++) {
    hesapSor(n);
    if (n.player.mudur) n.player.mudur.sor = -99;
  }
  assert.equal(n.player.mudur, undefined, "an honest man asked month after month gives the keys back");
  assert.match(tut(n, "nezih"), /telefonu açmıyor/);
  assert.match(tut(n, "sermin"), /Şermin/);
  assert.ok(dayOf(minuteOf(n)) >= 0);
});
