import test from "node:test";
import assert from "node:assert/strict";
import type { World } from "../core/types.ts";
import { DAY, TPM, dayOf, hm, minuteOf, todOf } from "../core/time.ts";
import { momentAct, momentView, quietWay } from "../sim/work/career.ts";
import { createWorld } from "../sim/create.ts";
import { step } from "../sim/engine.ts";
import { daysOff, gate, jailMinute, nearest, wardView } from "../sim/crime/jail.ts";
import { hold } from "../sim/body/vice.ts";
import { DAILY, FIRST, KAPI, WARD } from "../world/crime/jail.ts";

/** Somebody on their way in, on a day of one's choosing. */
function life(days: number, opt: { seed?: number; day?: number; friend?: boolean } = {}): World {
  const w = createWorld(opt.seed ?? 5, "Deniz", undefined, true, {}),
    p = w.player;
  w.tick = ((opt.day ?? 40) * DAY + hm(15) - 300) * TPM;
  Object.assign(p, { money: 500, hunger: 10, energy: 90 });
  p.fin.bank = 5000;
  p.career.next = 1e9;
  if (p.family) p.family.next = 1e9;
  p.rent.due = 1e9;
  p.phone.plan = 1e9;
  for (const n of w.npcs) n.rel.player = 0;
  if (opt.friend) {
    w.npcs.find((n) => n.id === "nuri")!.rel.player = 60;
    p.met.nuri = { n: 1, day: 0, facts: 0, small: 0, news: 0 };
  }
  hold(w, "cezaevi", days * DAY);
  return w;
}
type Pick = (w: World) => string;
/** The days go by, and whatever comes up is answered. */
function serve(w: World, pick: Pick): { ids: string[]; said: string[]; end: number } {
  const p = w.player,
    from = minuteOf(w),
    ids: string[] = [],
    said: string[] = [];
  let m = from;
  while (p.held === "cezaevi" && m < p.sleepUntil) {
    m += 5;
    w.tick = (m - 300) * TPM;
    minuteOf(w);
    jailMinute(w, m);
    if (p.career.at?.k === "icerde") {
      ids.push(p.career.at.what!);
      const v = momentView(w)!;
      assert.ok(v.text.length > 30 && v.ways.length >= 2 && !/[{}]|undefined|NaN/.test(v.text + v.title + v.ways.map((q) => q.label).join()), v.text);
      const t = momentAct(w, pick(w));
      assert.ok(t.length > 10 && !/[{}]|undefined|NaN/.test(t), t);
      said.push(t);
      assert.equal(p.career.at, null);
    }
  }
  return { ids, said, end: m - from };
}
const quiet: Pick = quietWay,
  best: Pick = (w) => [...momentView(w)!.ways].sort((a, b) => (b.chance ?? 0.6) - (a.chance ?? 0.6))[0].id;

test("thirty days inside are not one long night: something comes up every few days, and nothing twice", () => {
  for (let seed = 1; seed <= 12; seed++) for (const friend of [true, false]) {
    const w = life(30, { seed, friend }),
      { ids } = serve(w, seed % 2 ? quiet : best);
    assert.equal(ids[0], "ilk");
    assert.equal(ids[1], "gun", "and on the second morning one is asked what the days are for");
    assert.ok(ids.length >= 6 && ids.length <= 14, `${ids.length} evenings`);
    const once = ids.filter((q) => q !== "gun");
    assert.equal(new Set(once).size, once.length, ids.join());
    assert.equal(ids.includes("adsiz") && ids.includes("ziyaret"), false, "either somebody comes or nobody does");
    if (friend) assert.ok(!ids.includes("adsiz"));
    else assert.ok(!ids.includes("mektup") && !ids.includes("ziyaret"));
  }
});

test("a short stay is a few evenings, a year of them never runs dry", () => {
  const short = serve(life(3), quiet);
  assert.ok(short.ids.length >= 1 && short.ids.length <= 4, short.ids.join());
  const long = serve(life(45, { friend: true, day: 250 }), quiet);
  assert.ok(long.ids.length > 9);
});

test("everything that is written comes up in some stay or other", () => {
  const met = new Set<string>();
  for (let seed = 1; seed <= 60; seed++) {
    const w = life(40, { seed, friend: seed % 2 === 0, day: seed % 3 ? 40 + seed * 7 : 60 + (seed % 5) });
    if (seed % 4 === 0) w.player.rent.owed = 900;
    if (seed % 4 === 1) w.player.shop = { at: "selvi" } as never;
    w.player.law.lawyer = seed % 2 ? 2 : 0;
    for (const id of serve(w, seed % 2 ? quiet : best).ids) met.add(id);
  }
  assert.deepEqual(WARD.map((g) => g.id).filter((id) => !met.has(id)), []);
});

test("whoever behaves goes home sooner, and never by more than a quarter", () => {
  const w = life(40, { friend: true });
  const { end } = serve(w, best),
    s = w.player.kogus!;
  assert.ok(end < 40 * DAY && end >= 30 * DAY - 60, `${(end / DAY).toFixed(1)} days of forty`);
  assert.ok(s.erken! >= 1 && s.erken! <= 10);
  assert.ok(daysOff({ ...s, iyi: 100, days: 40 }) === 10 && daysOff({ ...s, iyi: 0, days: 40 }) === 0);
  const said = gate(w);
  assert.ok(said.startsWith(KAPI.biri.split("{ad}")[0]) && said.includes("gün erken çıktın"), said);
  assert.equal(w.player.kogus, null);
  // whoever has nobody has a minibus going the other way
  const v = life(10);
  serve(v, quiet);
  assert.ok(gate(v).startsWith(KAPI.kimse));
});

test("what the mornings are for is what comes of them", () => {
  const after = (gun: string): World => {
    const w = life(30);
    jailMinute(w, minuteOf(w));
    w.player.kogus!.gun = gun;
    w.player.kogus!.next = 1e9;
    w.player.kogus!.had = ["ilk"];
    for (let d = 1; d <= 20; d++) jailMinute(w, (dayOf(minuteOf(w)) + d) * DAY + hm(16));
    return w;
  };
  const none = after("");
  assert.ok(after("atolye").player.kogus!.kantin === 220 && none.player.kogus!.kantin === 0);
  assert.ok((after("usta").player.career.exp.zanaat ?? 0) >= 3.9, "four weeks of a carpenter's trade");
  assert.ok(after("spor").player.stats.guc > none.player.stats.guc + 4);
  assert.ok(after("volta").player.law.racon > none.player.law.racon);
  const read = after("kitap").player.rpg,
    not = none.player.rpg;
  assert.ok(read.attr.zihin + read.axp.zihin / 100 > not.attr.zihin + not.axp.zihin / 100);
  assert.ok(after("kitap").player.kogus!.iyi > none.player.kogus!.iyi + 30);
  // what was earned is handed over at the gate
  const w = after("atolye"),
    had = w.player.money;
  assert.match(gate(w), /Kantin hesabından ₺220/);
  assert.equal(w.player.money - had, 220);
});

test("the real clock: the door shuts, the evening comes, the gate opens; and nobody's stay is told twice", () => {
  const w = life(2, { friend: true }),
    p = w.player;
  let asked = 0;
  for (let i = 0; i < 3 * DAY * TPM && p.held; i++) {
    step(w);
    if (p.career.at?.k === "icerde") {
      asked++;
      assert.ok(wardView(w)!.title.startsWith("Koğuş 7 · "));
      momentAct(w, quietWay(w));
    }
  }
  assert.equal(p.held, null);
  assert.ok(asked >= 1);
  assert.match(w.toast!.text, /Kapı açıldı/);
  for (let i = 0; i < 2 * TPM; i++) step(w);
  assert.ok(!p.kogus);
  assert.ok(todOf(minuteOf(w)) >= 0);
  assert.equal(nearest(w)!.id, "nuri");
});

test("what is told in there is whole, kind to whoever is in it, and can be reckoned", () => {
  const all = [FIRST, ...WARD];
  assert.equal(new Set(all.map((g) => g.id)).size, all.length);
  const texts = [...all.flatMap((g) => g.text), ...Object.values(DAILY).flatMap((q) => [q.not, q.said]), ...Object.values(KAPI)];
  for (const g of all) {
    assert.ok(g.ways.length >= 2 && g.ways.length <= 3 && g.ways.some((q) => !q[1]), g.id);
    for (const q of g.ways) {
      texts.push(q[2], ...(q[4] ? [q[4]] : []));
      assert.equal(!!q[1], !!q[4], `${g.id}: ${q[0]}`);
      for (const fx of [q[3], q[5] ?? ""]) for (const x of fx.split(" ").filter(Boolean)) assert.match(x, /^[msiaklerd]-?\d+$/, `${g.id}: ${fx}`);
    }
  }
  for (const t of texts) {
    assert.ok(t.length < 260, t);
    assert.doesNotMatch(t.replace(/\{(ad|n|tl)\}/g, "X"), /[{}]|undefined| {2}/, t);
  }
  assert.equal(new Set(texts).size, texts.length);
});
