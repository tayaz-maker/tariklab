// The four that go from one to another (sim/body/bulas.ts): how often a condom keeps them off, how long each stays silent and how often for good, that
// they are found only by whoever looks, what a week does and what it does not, the one at home, and lives from when there was only one word for it.
import test from "node:test";
import assert from "node:assert/strict";
import type { World } from "../core/types.ts";
import { DAY, TPM, dayOf, hm, minuteOf } from "../core/time.ts";
import { createWorld } from "../sim/create.ts";
import { step } from "../sim/engine.ts";
import { bulasMinute, gece, kap, sonucVar, tasir } from "../sim/body/bulas.ts";
import { clinicAct, clinicView, errandThere, newCare } from "../sim/body/clinic.ts";
import { nightAct, nightView } from "../sim/play/night.ts";
import { semtAct, semtView } from "../sim/street/semt.ts";
import { serviceAct, serviceView } from "../sim/services.ts";
import { decodeSave, encodeSave } from "../sim/save.ts";
import { BULAS, SOZ, type Bulas } from "../world/body/bulas.ts";

const KEYS = Object.keys(BULAS) as Bulas[];
function life(seed = 5, sex: "k" | "e" = "k", day = 60, tod = hm(12)): World {
  const w = createWorld(seed, "Deniz", undefined, true, { origin: "ogrenci", sex, age: 30, ev: "isci", town: "van" }),
    p = w.player;
  w.tick = (day * DAY + tod - 300) * TPM;
  p.opening = undefined;
  p.service.st = "muaf";
  p.care = newCare(w);
  p.money = 4000;
  p.fin.bank = 9000;
  return w;
}
const mornings = (w: World, n: number, each: (day: number) => void = () => {}): void => {
  for (let i = 0; i < n; i++) {
    w.tick = ((dayOf(minuteOf(w)) + 1) * DAY + hm(6, 20) - 300) * TPM;
    bulasMinute(w, minuteOf(w));
    each(dayOf(minuteOf(w)));
  }
};
const desk = (w: World): void => {
  let d = dayOf(minuteOf(w));
  do w.tick = (d++ * DAY + hm(10) - 300) * TPM;
  while (clinicView(w).closed);
};

test("a condom takes off what the health services say it does, and never all of it; without one it is what the place is worth", () => {
  const n = 24000,
    count = (kondom: boolean): Record<string, number> => {
      const w = life(7),
        out: Record<string, number> = { belso: 0, klamidya: 0, frengi: 0, ucuk: 0 };
      for (let i = 0; i < n; i++) {
        const k = gece(w, 0.5, kondom);
        if (k) out[k]++;
        w.player.bulas = [];
      }
      return out;
    },
    bare = count(false),
    safe = count(true);
  assert.ok(Math.abs(Object.values(bare).reduce((s, v) => s + v, 0) / n - 0.5) < 0.015);
  assert.ok(Math.abs(KEYS.reduce((s, k) => s + BULAS[k].pay, 0) - 1) < 1e-9);
  for (const k of KEYS) {
    assert.ok(Math.abs(bare[k] / n - 0.5 * BULAS[k].pay) < 0.012, `${k}: ${bare[k]}`);
    assert.ok(Math.abs(safe[k] / bare[k] - (1 - BULAS[k].koruma)) < 0.07, `${k}: ${safe[k]} of ${bare[k]}`);
    assert.ok(safe[k] > 0, `${k} still happens`);
  }
});

test("each shows itself in its own time, or never: the shares and the days that are written beside the table", () => {
  for (const sex of ["k", "e"] as const) for (const k of KEYS) {
    let never = 0,
      sum = 0,
      n = 0;
    const [lo, mid, hi] = BULAS[k].kulucka;
    for (let i = 0; i < 400; i++) {
      const w = life(1, sex);
      kap(w, k, (i + 0.5) / 400);
      const q = tasir(w, k)!;
      if (!q.bas) {
        never++;
        continue;
      }
      const wait = q.bas - q.gun;
      assert.ok(wait >= lo && wait <= hi, `${k} after ${wait} days`);
      sum += wait;
      n++;
    }
    assert.ok(Math.abs(never / 400 - BULAS[k].sessiz[sex]) < 0.01, `${k} ${sex}: ${never / 400}`);
    assert.ok(Math.abs(sum / n - mid) < (hi - lo) * 0.12, `${k}: ${(sum / n).toFixed(1)} days on average, ${mid} as a rule`);
  }
});

test("felt, tested, named, treated, over in a week: and the test sees nothing in the first weeks of the one that hides", () => {
  for (const k of KEYS) {
    const w = life(11),
      p = w.player;
    kap(w, k, 0.86); // one of those who notice, on about the usual day
    const q = tasir(w, k)!;
    mornings(w, q.bas - q.gun);
    assert.equal(w.toast!.text, BULAS[k].belirti);
    assert.equal(p.body.ill, true);
    // the chemist sends one on
    assert.match(serviceAct(w, "eczane", "cure", 0), /Köşe Han|kapalı/i);
    desk(w);
    assert.equal(errandThere(w, minuteOf(w)), "tahlil");
    assert.equal(clinicAct(w, "tahlil"), SOZ.verdin);
    assert.ok(!sonucVar(w));
    mornings(w, 2);
    assert.ok(p.phone.msgs.some((m) => m.from === "kosehan" && m.text === SOZ.mesaj && !/belso|klamidya|frengi|uçuk/i.test(m.text)));
    desk(w);
    assert.equal(errandThere(w, minuteOf(w)), "sonuc");
    assert.equal(clinicAct(w, "sonuc"), BULAS[k].soz);
    assert.equal(errandThere(w, minuteOf(w)), `sag:${k}`);
    const had = p.money + p.fin.bank;
    assert.ok(clinicAct(w, `sag:${k}`).startsWith(BULAS[k].tedavi));
    assert.equal(had - p.money - p.fin.bank, BULAS[k].bedel);
    assert.equal(p.body.ill, false);
    mornings(w, 8);
    assert.equal(!!tasir(w, k), k === "ucuk", `${k} a week later`);
  }
  const early = life(12);
  kap(early, "frengi", 0.99);
  mornings(early, 4);
  desk(early);
  clinicAct(early, "tahlil");
  mornings(early, 2);
  desk(early);
  const said = clinicAct(early, "sonuc");
  assert.ok(said.startsWith(SOZ.temiz) && said.endsWith(SOZ.erken), said);
  assert.ok(!tasir(early, "frengi")!.ad);
});

test("the silent ones are found by a yearly check and by nothing else, and half a year of them leaves something behind", () => {
  const w = life(13),
    p = w.player;
  kap(w, "klamidya", 0.1);
  assert.equal(tasir(w, "klamidya")!.bas, 0);
  mornings(w, 200, () => assert.equal(p.body.ill, false));
  assert.equal(p.done.bulasIz, 1);
  desk(w);
  assert.equal(errandThere(w, minuteOf(w)).startsWith("sag"), false);
  assert.match(clinicAct(w, "yillik"), /Klamidya/);
  assert.equal(tasir(w, "klamidya")!.ad, 1);
});

test("a sore that closes by itself has not gone: it comes back as something else; and the fourth comes back when it likes, less often every year", () => {
  const w = life(14);
  kap(w, "frengi", 0.7);
  const said: string[] = [];
  let last = "";
  mornings(w, 220, () => {
    if (w.toast && w.toast.text !== last) said.push((last = w.toast.text));
  });
  assert.deepEqual(said.filter((t) => [BULAS.frengi.belirti, SOZ.kapandi, BULAS.frengi.sonra].includes(t)).slice(0, 3), [BULAS.frengi.belirti, SOZ.kapandi, BULAS.frengi.sonra]);
  const times = (treated: boolean): number[] => {
    const v = life(15),
      out: number[] = [0, 0, 0, 0];
    kap(v, "ucuk", 0.9);
    const from = dayOf(minuteOf(v)),
      q = tasir(v, "ucuk")!;
    if (treated) Object.assign(q, { ad: 1, ted: minuteOf(v) });
    let n = 0;
    mornings(v, 4 * 365, (day) => {
      if ((q.hal ?? 0) > n) {
        n = q.hal!;
        out[Math.min(3, Math.floor((day - from) / 365))]++;
      }
    });
    return out;
  };
  const bare = times(false),
    kept = times(true);
  assert.ok(bare[0] >= 4 && bare[0] <= 7, `${bare} in four years`);
  assert.ok(bare[3] < bare[0] && bare[3] >= 1);
  assert.ok(kept[0] < bare[0] && kept.reduce((s, v) => s + v, 0) < bare.reduce((s, v) => s + v, 0), `${kept} with the box`);
});

test("whoever is at home gets it too: told, they are treated and it is over; not told, it comes back, or they come and ask", () => {
  const married = (seed: number): World => {
    const w = life(seed);
    Object.assign(w.player.love, { who: "elif", stage: 4, huzur: 80, since: 0 });
    return w;
  };
  let back = 0,
    asked = 0,
    over = 0;
  for (let seed = 1; seed <= 30; seed++) {
    const w = married(seed),
      p = w.player;
    kap(w, "klamidya", 0.1);
    for (let i = 0; i < 1500 && !tasir(w, "klamidya")!.es; i++) mornings(w, 1);
    const q = tasir(w, "klamidya")!;
    assert.ok(q.es, "in the end it goes to them");
    q.ad = 1;
    desk(w);
    const ids = clinicView(w).groups.flatMap((g) => g.actions).map((a) => a.id);
    assert.ok(ids.includes("soyle") && ids.includes("sus"));
    const had = p.love.huzur;
    if (seed % 2) {
      clinicAct(w, "soyle");
      assert.ok(p.love.huzur < had - 10);
      clinicAct(w, "sag:klamidya");
      mornings(w, 9);
      if (!tasir(w, "klamidya")) over++;
    } else {
      clinicAct(w, "sus");
      assert.ok(p.love.huzur > had - 5);
      clinicAct(w, "sag:klamidya");
      mornings(w, 9);
      if (tasir(w, "klamidya")) back++;
    }
  }
  assert.deepEqual([over, back], [15, 15]);
  for (let seed = 40; seed < 70; seed++) {
    const w = married(seed);
    kap(w, "belso", 0.1);
    Object.assign(tasir(w, "belso")!, { es: minuteOf(w) });
    mornings(w, 30);
    if (w.player.love.caught) asked++;
  }
  assert.ok(asked > 6 && asked < 24, `${asked} of 30 came home from the doctor with a question`);
});

test("the nights that can bring one: the back room, the house with a rule, the cellar; the rule is kept by the house", () => {
  const w = life(16, "e", 63, hm(23)),
    p = w.player;
  assert.match(JSON.stringify(nightView(w, "gece")), /Amhane'ye git/);
  delete p.inv.kondom;
  const had = p.money + p.fin.bank;
  assert.match(semtAct(w, "amhane", "gece"), /Geceyi orada geçirdin|Kapı kırıldı/);
  assert.ok(had - p.money - p.fin.bank >= 403, "the night, and one of those");
  assert.equal(p.inv.kondom, undefined);
  // the same rules by whichever way one comes to that door: one of those always, and the doctor before anything
  const other = life(17, "e", 63, hm(23)),
    o = other.player,
    bank = o.money;
  delete o.inv.kondom;
  nightAct(other, "gece", "gece:daire", 0);
  assert.ok(bank - o.money >= 403 || o.held === "nezaret", `${bank - o.money}`);
  for (const [q, off] of [[{ sus: 99 }, true], [{ ad: 1 }, true], [{ ad: 1, ted: minuteOf(w) - 2 * DAY }, true], [{ ad: 1, ted: minuteOf(w) - 9 * DAY }, false], [{}, false]] as [object, boolean][]) {
    const v = life(18, "e", 63, hm(23));
    v.player.bulas = [{ k: "ucuk", gun: 20, bas: 0, ...q }];
    const act = semtView(v, "amhane").groups[0].actions[0],
      had = v.player.money;
    assert.equal(/Önce doktor/.test(act.off ?? ""), off, JSON.stringify(q));
    assert.equal(/Önce doktor/.test(nightAct(v, "gece", "gece:daire", 0)), off, JSON.stringify(q));
    if (off) assert.equal(v.player.money, had, "nobody pays for being sent to a doctor");
  }
  let bare = 0,
    kept = 0;
  for (let seed = 1; seed <= 700; seed++) {
    const a = life(seed, "e", 63, hm(23)),
      b = life(seed, "e", 63, hm(23));
    b.player.inv.kondom = 3;
    nightAct(a, "gece", "gece:pavyon", 0);
    nightAct(b, "gece", "gece:pavyon", 0);
    bare += a.player.bulas?.length ?? 0;
    kept += b.player.bulas?.length ?? 0;
  }
  assert.ok(bare > 30 && kept < bare * 0.6, `${bare} without, ${kept} with`);
});

test("a life from when there was one word for all of it: what could be felt gets a name at the desk, and nothing is lost", () => {
  const w = life(17);
  w.player.body.ill = true;
  delete w.player.bulas;
  const back = decodeSave(encodeSave(w))!;
  back.player.held = null;
  step(back);
  for (let i = 0; i < TPM; i++) step(back);
  assert.deepEqual(back.player.bulas!.map((q) => q.k), ["belso"]);
  mornings(back, 3);
  assert.equal(back.player.body.ill, true);
  desk(back);
  assert.equal(clinicAct(back, "tahlil"), SOZ.verdin);
  mornings(back, 2);
  desk(back);
  assert.match(clinicAct(back, "sonuc"), /Belsoğukluğu/);
  assert.equal(over(back), null);
  function over(x: World): string | null {
    return x.over;
  }
  assert.ok(serviceView(back, "saglik").groups.some((g) => g.actions.some((a) => a.id === "sag:belso")));
});
