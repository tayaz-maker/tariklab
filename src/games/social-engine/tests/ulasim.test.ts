// The rails: only lines that exist, every station joined to its line, none ridden before the day it was opened; and the journeys on them, asked for at a
// gate like any other. The picture of a journey (ui/street/gecit.ts) is looked at in the page checks: scripts/social-engine/gecit.mjs.
import test from "node:test";
import assert from "node:assert/strict";
import { DAY, TPM, dayOf, hm, minuteOf } from "../core/time.ts";
import type { World } from "../core/types.ts";
import { createWorld } from "../sim/create.ts";
import { step } from "../sim/engine.ts";
import { gec, kapiAct, kapiView, seferler } from "../sim/gecis.ts";
import { decodeSave, encodeSave } from "../sim/save.ts";
import { FIRST } from "../world/district.ts";
import { SEMTLER, kapilarOf, kayitOf, rayGunu, semtiGetir } from "../world/areas/index.ts";
import { HATLAR, durakAdi, ilkGun, istasyonVar, rayla } from "../world/ulasim.ts";
import { ilceOf } from "../world/turkiye.ts";

const life = (seed: number, at = hm(12)): World => {
  const w = createWorld(seed);
  w.tick += (at - minuteOf(w)) * TPM;
  Object.assign(w.player, { x: 42.5, y: 9.5, money: 50 });
  return w;
};
const buttons = (w: World) => kapiView(w).groups.flatMap((g) => g.actions);
const gate = (id: string, tur: string) => kapilarOf(id).find((k) => k.tur === tur)!;
const there = (w: World): void => {
  for (let i = 0; i < 90 * TPM && w.yolda; i++) step(w);
};

test("each line is written once, from end to end, and its stretches hang together", () => {
  assert.equal(new Set(HATLAR.map((h) => `${h.il} ${h.ad}`)).size, HATLAR.length);
  for (const h of HATLAR) {
    const seen = new Set<string>();
    for (const [i, k] of h.kisim.entries()) {
      const d = k.duraklar.split("|");
      assert.ok(d.length > 1 && new Set(d).size === d.length, `${h.ad}: a station twice`);
      if (i) assert.equal(d.filter((s) => seen.has(s)).length, 1, `${h.ad}: a stretch that hangs on nothing`);
      for (const s of d) seen.add(s);
      assert.ok(d.every((s) => durakAdi(s) && !/[@|]/.test(durakAdi(s))));
    }
    assert.match(h.renk, /^#[0-9a-f]{6}$/);
  }
});
test("the way is the shortest one, a change of trains takes its time, and nobody rides what is not open", () => {
  const near = rayla("istanbul", "Ayrılık Çeşmesi", "Kadıköy", 0)!;
  assert.deepEqual([near.bin, near.duraklar, near.hatlar.map((h) => h.ad)], [1, ["Ayrılık Çeşmesi", "Kadıköy"], ["M4"]]);
  const change = rayla("istanbul", "Taksim", "Sultanahmet", 0)!;
  assert.deepEqual(change.hatlar.map((h) => h.ad), ["M2", "M1A", "T1"]);
  assert.ok(change.dk > (change.duraklar.length - 1) * 2 + 12);
  // the line under the Bosporus is a suburban one: the two sides are not joined by what is written here
  assert.equal(rayla("istanbul", "Kadıköy", "Taksim", 1e6), null);
  // Üsküdar was reached in December 2017, two hundred and forty-one days after the first morning
  const m5 = ilkGun("istanbul", "Üsküdar", "Ümraniye")!;
  assert.equal(m5, dayOf(0) + (Date.UTC(2017, 11, 15) - Date.UTC(2017, 3, 18)) / 86400000);
  assert.equal(rayla("istanbul", "Üsküdar", "Ümraniye", m5 - 1), null);
  assert.ok(rayla("istanbul", "Üsküdar", "Ümraniye", m5));
  assert.equal(rayla("ankara", "Kızılay", "Kadıköy", 0), null);
});
test("every place that names a station names one that is there, and none has steps down to trains that do not come", async () => {
  for (const s of SEMTLER) {
    if (s.getir) await semtiGetir(s.id);
    const il = ilceOf(s.ilce)!.il;
    if (s.istasyon) assert.ok(istasyonVar(il, s.istasyon), `${s.ad}: ${s.istasyon}`);
    if (kapilarOf(s.id).some((k) => k.tur === "metro")) assert.ok(s.istasyon, `${s.ad} has a way down to the trains, and no station`);
  }
  assert.ok(kayitOf(FIRST)!.istasyon);
  assert.equal(rayGunu("kadikoy", "cankaya"), null, "no train goes from one city to another");
});
test("one takes the M4 from the street of the first day, gets off at the station of the other quarter, and comes back by it", async () => {
  await semtiGetir("kadikoy");
  const w = life(5), b = buttons(w), go = b.find((a) => a.id === "git:kadikoy:metro")!;
  assert.match(go.label, /^Kadıköy · metroyla \(M4\) · \d+ dk · ₺2,30/);
  kapiAct(w, go.id);
  assert.equal(w.player.money, 47.7);
  assert.deepEqual([w.yolda!.how, w.yolda!.nerden, w.yolda!.ray], ["metro", FIRST, { hat: "M4", renk: "#e0407f", d: ["Ayrılık Çeşmesi", "Kadıköy"] }]);
  const kept = decodeSave(encodeSave(w));
  assert.deepEqual(kept.yolda, w.yolda);
  there(w);
  const down = gate("kadikoy", "metro");
  assert.deepEqual([w.place, w.player.x, w.player.y], ["kadikoy", down.x, down.y]);
  there(kept);
  assert.equal(encodeSave(kept), encodeSave(w));
  // there is a way down here, so that is where one asks: not at the stop as well
  assert.ok(seferler(w, down).some((s) => s.to === FIRST && s.tur === "metro"));
  assert.ok(!seferler(w, gate("kadikoy", "durak")).some((s) => s.ray));
  Object.assign(w.player, { held: null, sleepUntil: 0, energy: 90, hunger: 5 });
  w.convo = null;
  w.player.career.at = null;
  kapiAct(w, `git:${FIRST}:metro`);
  assert.deepEqual(w.yolda!.ray!.d, ["Kadıköy", "Ayrılık Çeşmesi"]);
  there(w);
  assert.deepEqual([w.place, w.player.x, w.player.y], [undefined, 42.5, 9.5], "and is set down at the stop, where there is no station on the map");
});
test("the trains sleep at night, and are not free of charge", async () => {
  await semtiGetir("kadikoy");
  const night = life(5, 5 * DAY + hm(3)), poor = life(5);
  assert.match(String(buttons(night).find((a) => a.id === "git:kadikoy:metro")!.off), /sefer bitti/);
  poor.player.money = 1;
  assert.match(String(buttons(poor).find((a) => a.id === "git:kadikoy:metro")!.off), /paran yetmiyor/);
});
test("a line that is still being built tells its day, and is ridden from that day on", async (t) => {
  await semtiGetir("kadikoy");
  const was = { ...kayitOf(FIRST)! }, other = { ...kayitOf("kadikoy")! };
  t.after(() => (Object.assign(kayitOf(FIRST)!, was), Object.assign(kayitOf("kadikoy")!, other)));
  Object.assign(kayitOf(FIRST)!, { istasyon: "Üsküdar" });
  Object.assign(kayitOf("kadikoy")!, { istasyon: "Ümraniye" });
  const before = life(5), after = life(5, 241 * DAY + hm(12));
  assert.match(String(buttons(before).find((a) => a.id === "git:kadikoy:metro")!.off), /15 Aralık 2017 günü açılıyor/);
  assert.equal(kapiAct(before, "git:kadikoy:metro").startsWith("Olmaz"), true);
  assert.equal(buttons(after).find((a) => a.id === "git:kadikoy:metro")!.off, undefined);
});
test("whoever comes for the first time is set down where one's vehicle stops, whether or not the quarter was known on setting out", async () => {
  await semtiGetir("kadikoy");
  for (const [how, tur] of [["durak", "durak"], ["dolmus", "durak"], ["metro", "metro"]] as const) {
    const w = life(8);
    kapiAct(w, `git:kadikoy:${how}`);
    w.yolda!.kapi = 0; // as it was put down while the quarter had not yet come over the line
    for (let i = 0; i < 90 * TPM && w.yolda; i++) step(w);
    const k = gate("kadikoy", tur);
    assert.deepEqual([w.player.x, w.player.y], [k.x, k.y], how);
    assert.ok(minuteOf(w) > hm(12));
  }
  const by = life(9);
  gec(by, "kadikoy");
  assert.equal(by.place, "kadikoy");
});
