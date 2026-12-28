// What a month lived in Warsaw brought to light (Astra's audit, #589): each of them once, so that it does not come back.
import test from "node:test";
import assert from "node:assert/strict";
import { DAY, START_MIN, TPM, dateOfDay, hm, minuteOf } from "../core/time.ts";
import { amountOf, birim, tl, typed } from "../core/money.ts";
import { yerden } from "../core/suffix.ts";
import { createWorld, DEFAULT_LOOK } from "../sim/create.ts";
import { step } from "../sim/engine.ts";
import { gec, seferler } from "../sim/gecis.ts";
import { durak } from "../sim/street/dama.ts";
import { orali } from "../sim/yer.ts";
import { daysMinute } from "../sim/time/days.ts";
import { handOver } from "../sim/time/routine.ts";
import { momentAct, momentView } from "../sim/work/career.ts";
import { BUILDINGS, SPOTS } from "../world/map.ts";
import { ITEMS } from "../world/people.ts";
import { SEMTLER, semtOf, semtiGetir } from "../world/areas/index.ts";

const VARSOVA = ["srodmiescie", "mokotow", "staremiasto", "praga", "wola", "zoliborz", "wilanow"];
for (const s of SEMTLER) if (s.getir) await semtiGetir(s.id);
type W = ReturnType<typeof createWorld>;
const at = (w: W, m: number): W => ((w.tick = (m - START_MIN) * TPM), w);

test("in every quarter there is something warm to eat on a Sunday, and a grocer by day", () => {
  for (const s of SEMTLER.filter((q) => q.getir)) {
    const l = semtOf(s.id)!.kisiler.filter((n) => n.job?.sells),
      acik = (n: (typeof l)[number], saat: number): boolean => ((n.job!.days >> 6) & 1) === 1 && (n.job!.start < n.job!.end ? saat >= n.job!.start && saat < n.job!.end : saat >= n.job!.start || saat < n.job!.end);
    assert.ok(l.some((n) => acik(n, hm(13)) && n.job!.sells!.some((i) => ITEMS[i].hunger <= -30)), `${s.id}: pazar günü yemek yok`);
    assert.ok(l.some((n) => /^w\.bakkal/.test(n.job!.spot ?? "") && acik(n, hm(11))), `${s.id}: pazar günü bakkal yok`);
    for (const n of l) for (const i of n.job!.sells!) assert.ok(ITEMS[i], `${n.id}: ${i}`);
  }
});

test("no shop of Warsaw stands open with nobody behind the counter", () => {
  for (const id of VARSOVA) {
    const w = createWorld(3);
    gec(w, id);
    const dolu = new Set(semtOf(id)!.kisiler.map((n) => n.job?.spot));
    // (a branch to let waits for whoever rents it, and a baker stands before the door of his own oven)
    for (const spot of Object.keys(SPOTS)) if (/^w\.[a-z]+$/.test(spot)) {
      const q = SPOTS[spot], b = BUILDINGS.find((h) => q.x >= h.x0 && q.x < h.x1 && q.y >= h.y0 && q.y < h.y1);
      if (b && !/sube/.test(spot)) assert.ok(dolu.has(spot), `${id}: ${b.name} (${spot}) boş`);
    }
  }
});

test("a life there feeds itself: three weeks by its own routine, and nobody falls down", () => {
  const w = createWorld(5, "Iga", DEFAULT_LOOK, true, { kok: "pl.londra", age: 30, sex: "k", faith: "hristiyan" }), p = w.player;
  if (p.opening) p.opening.at = "";
  w.convo = null;
  handOver(w, true);
  let ac = 0;
  for (let i = 0; i < 21 * DAY; i++) {
    for (let k = 0; k < TPM; k++) step(w);
    if (p.career.at) { const o = momentView(w)?.ways[0]; if (o) momentAct(w, o.id); }
    ac = Math.max(ac, p.hunger);
    if (!p.routine.on && !p.held && !p.sleepUntil) handOver(w, true);
  }
  assert.ok(ac < 95, `en aç anı ${ac.toFixed(0)}`);
});

test("money: what is typed in Warsaw is złoty, and somebody's own money stays theirs", () => {
  const w = createWorld(3);
  assert.equal(typed(1200), 1200);
  gec(w, "srodmiescie");
  assert.equal(birim(), "zł");
  assert.equal(tl(typed(1200)).replace(/[^\d]/g, ""), "1200");
  assert.equal(amountOf("1.200 zł"), amountOf("1200"));
  assert.match(orali(w, "wola", 40), /zł/);
  assert.match(orali(w, "daramcik", 40), /₺|TL/);
  gec(w, "kadikoy");
  assert.equal(birim(), "TL");
  assert.match(orali(w, "wola", 40), /zł/);
});

test("nobody waits for a dolmuş in Warsaw; in İstanbul one does", () => {
  const w = createWorld(3), dolmus = (id: string): number => (gec(w, id), semtOf(id)!.kapilar.flatMap((k) => seferler(w, k)).filter((s) => s.tur === "dolmus").length);
  for (const id of VARSOVA) assert.equal(dolmus(id), 0, id);
  assert.ok(dolmus("mecidiyekoy") > 0);
});

test("a called taxi stops a step away from whoever waits, before every door of every quarter", () => {
  const w = createWorld(3);
  let n = 0;
  for (const s of SEMTLER.filter((q) => q.getir)) {
    gec(w, s.id);
    for (const b of BUILDINGS) {
      const o = b.door?.out ?? b.res;
      if (!o) continue;
      const x = Math.floor(o[0]) + 0.5, y = Math.floor(o[1]) + 0.5, [tx, ty] = durak(x, y);
      assert.ok((Math.abs(ty - y) >= 1.6 || Math.abs(tx - x) >= 2.9) && Math.hypot(tx - x, ty - y) < 6, `${s.id} ${b.id}: ${tx},${ty}`);
      n++;
    }
  }
  assert.ok(n > 900);
});

test("from a shop: the n that stands in between", () => {
  assert.equal(yerden("Çarşı Bakkalı"), "Çarşı Bakkalı'ndan");
  assert.equal(yerden("Keten Sokak"), "Keten Sokak'tan");
});

test("Mother's Day comes where the mother lives: the second Sunday of May, in Poland the twenty-sixth", () => {
  const gunu = (kok: string): string[] => {
    const w = createWorld(5, "Iga", DEFAULT_LOOK, true, kok ? { kok, age: 30 } : { origin: "tasra", age: 30 }), out: string[] = [];
    let g = 0;
    while (((q) => q.mo !== 5 || q.d !== 1)(dateOfDay(g))) g++;
    for (let d = g; d < g + 31; d++) {
      for (let u = hm(10); u <= hm(12); u += 10) {
        at(w, d * DAY + u);
        Object.assign(w.player, { held: null, sleepUntil: 0 });
        Object.assign(w.player.career, { at: null });
        daysMinute(w, minuteOf(w));
        if (w.player.career.at?.id === "anne") out.push(`${dateOfDay(d).d}`);
      }
    }
    return out;
  };
  assert.deepEqual(gunu("pl.londra"), ["26"]);
  assert.deepEqual(gunu(""), ["14"]);
});
