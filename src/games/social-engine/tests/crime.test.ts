import test from "node:test";
import assert from "node:assert/strict";
import type { World } from "../core/types.ts";
import { DAY, TPM, hm, minuteOf, todOf, START_MIN } from "../core/time.ts";
import { hashStr } from "../core/rng.ts";
import { createWorld, SAVE_VERSION } from "../sim/create.ts";
import { stepMany } from "../sim/engine.ts";
import { decodeSave, encodeSave } from "../sim/save.ts";
import { serviceAct, serviceView } from "../sim/services.ts";
import { CRIMES, MAX_DAYS, arrest, crimeAct, heatStars, heatWord, mark, verdict } from "../sim/crime.ts";
import { BUILDINGS } from "../world/map.ts";

/** A world at mid-morning with the player standing next to somebody on the street. */
function beside(seed: number, pred: (w: World, id: string) => boolean = () => true): World {
  const w = createWorld(seed);
  stepMany(w, 4 * 60 * TPM);
  const n = w.npcs.find((q) => q.hidden === null && pred(w, q.id));
  assert.ok(n, "somebody is out");
  w.player.x = n.x + 0.6;
  w.player.y = n.y;
  return w;
}
const keeper = (w: World, id: string): boolean => {
  const n = w.npcs.find((q) => q.id === id)!;
  return n.act.type === "work" && n.pi >= n.path.length && !!n.job?.sells?.length;
};

test("picking a pocket pays when it works and costs a name, a file and heat when it does not", () => {
  let won = 0,
    lost = 0;
  for (let seed = 1; seed <= 60; seed++) {
    const w = beside(seed),
      n = mark(w)!,
      money = w.player.money,
      rel = n.rel.player ?? 0;
    const text = crimeAct(w, "suc", "yankesici");
    if (w.player.money > money) {
      won++;
      assert.match(text, /fark etmedi/);
      assert.ok(w.player.money - money <= 400);
    } else {
      lost++;
      assert.match(text, /Hırsız var/);
      assert.ok((n.rel.player ?? 0) < rel, "the victim remembers");
      assert.equal(w.player.law.charges.at(-1)?.k, "yankesici");
      assert.ok(w.player.law.heat >= 14);
    }
  }
  assert.ok(won >= 10 && lost >= 10, `both outcomes happen (${won} / ${lost})`);
});

test("a robbery needs a weapon, always reaches the police and is a heavy charge", () => {
  const w = beside(3);
  assert.match(crimeAct(w, "suc", "gasp"), /gösterecek bir şey/);
  w.player.inv.bicak = 1;
  const money = w.player.money,
    victim = mark(w)!;
  assert.match(crimeAct(w, "suc", "gasp"), /polise gidecek/);
  assert.ok(w.player.money > money);
  assert.ok(w.player.law.heat >= 20);
  assert.equal(w.player.law.charges[0].k, "gasp");
  assert.ok((victim.rel.player ?? 0) <= -60);
  assert.ok(CRIMES.gasp.weight >= 3);
});

test("an arrest seizes what is forbidden, holds a heavy case on remand and sets a hearing; the verdict clears the file", () => {
  let convicted = 0,
    freed = 0;
  for (let seed = 1; seed <= 40; seed++) {
    const w = beside(seed);
    w.player.inv.bicak = 1;
    w.player.inv.tabanca = 1;
    w.player.inv.levye = 1;
    crimeAct(w, "suc", "gasp");
    const text = arrest(w, "Bir ekip otosu durdu.");
    assert.match(text, /duruşmaya kadar içeridesin/);
    assert.equal(w.player.held, "tutuklu");
    assert.equal(w.player.inv.tabanca, undefined, "the unlicensed gun is taken");
    assert.equal(w.player.inv.levye, undefined);
    assert.equal(w.player.inv.bicak, 1, "a pocket knife is not");
    assert.ok(w.player.law.charges.some((c) => c.k === "silah"));
    assert.equal(w.player.law.heat, 0);
    assert.equal(todOf(w.player.law.trial), hm(10));
    const record = w.player.law.sabika;
    stepMany(w, (w.player.law.trial - minuteOf(w) + 2) * TPM);
    assert.equal(w.player.law.trial, 0);
    assert.deepEqual(w.player.law.charges, []);
    if (w.player.law.sabika > record) {
      convicted++;
      if (w.player.held) {
        assert.equal(w.player.held, "cezaevi");
        const days = (w.player.sleepUntil - minuteOf(w)) / DAY;
        assert.ok(days > 0 && days <= MAX_DAYS, `sentence within the cap (${days})`);
        stepMany(w, (w.player.sleepUntil - minuteOf(w) + 2) * TPM);
        assert.equal(w.player.held, null, "released when the time is served");
        assert.equal(w.player.sleepUntil, 0);
      }
    } else {
      freed++;
      assert.equal(w.player.held, null);
    }
  }
  assert.ok(convicted >= 20, `strong cases mostly convict (${convicted})`);
  assert.ok(convicted + freed === 40);
});

test("a paid lawyer wins more often than no lawyer on the same files", () => {
  const run = (lawyer: 0 | 2): number => {
    let guilty = 0;
    for (let seed = 1; seed <= 150; seed++) {
      const w = createWorld(seed);
      w.player.law.charges = [{ k: "yankesici", m: 0, proof: 0.6 }];
      w.player.law.trial = 1;
      w.player.law.lawyer = lawyer;
      if (!/beraat/.test(verdict(w))) guilty++;
    }
    return guilty;
  };
  const alone = run(0),
    defended = run(2);
  assert.ok(defended < alone - 15, `defended ${defended} vs alone ${alone}`);
});

test("a first small offence ends in a fine and probation, not a cell; an unpaid fine is served", () => {
  const w = createWorld(9);
  w.player.money = 5000;
  w.player.law.charges = [{ k: "tezgah", m: 0, proof: 1 }];
  w.player.law.trial = 1;
  // proof is clamped below certainty when recorded; here it is forced, with no friends in high places
  w.player.stats.nufuz = 0;
  const text = verdict(w);
  assert.match(text, /adli para cezası/);
  assert.equal(w.player.held, null);
  assert.equal(w.player.money, 5000 - CRIMES.tezgah.fine);
  assert.equal(w.player.law.sabika, 1);
  assert.ok(w.player.law.denetim > 0);
  const poor = createWorld(9);
  poor.player.money = 0;
  poor.player.stats.nufuz = 0;
  poor.player.law.charges = [{ k: "tezgah", m: 0, proof: 1 }];
  poor.player.law.trial = 1;
  verdict(poor);
  assert.equal(poor.player.held, "cezaevi");
  assert.equal((poor.player.sleepUntil - minuteOf(poor)) / DAY, CRIMES.tezgah.fine / 100);
});

test("heat cools on quiet days, and a wanted player is picked up sooner or later", () => {
  const cool = createWorld(4);
  cool.player.law.heat = 20;
  stepMany(cool, 3 * DAY * TPM);
  assert.ok(cool.player.law.heat < 20 && cool.player.law.heat > 0, `cooling (${cool.player.law.heat})`);
  let taken = 0;
  for (let seed = 1; seed <= 12; seed++) {
    const w = createWorld(seed);
    w.player.law.heat = 80;
    w.player.law.charges = [{ k: "darp", m: 0, proof: 0.8 }];
    // out on the square all day
    w.player.x = 20.5;
    w.player.y = 16.5;
    stepMany(w, 2 * DAY * TPM);
    if (w.player.law.arrests > 0) taken++;
  }
  assert.ok(taken >= 9, `the police find a wanted face on the square (${taken}/12)`);
  assert.equal(heatWord(0), "temiz");
  assert.equal(heatStars(75), "★★★");
});

test("a racket is won by standing, pays weekly, and the envelope is not due twice", () => {
  const w = beside(6, keeper);
  const n = mark(w)!;
  w.player.law.racon = 100;
  w.player.stats.guc = 100;
  w.player.inv.bicak = 1;
  assert.match(crimeAct(w, "suc", "harac"), /koruman altında/);
  assert.ok(w.player.law.rackets[n.id] !== undefined);
  const money = w.player.money;
  assert.match(crimeAct(w, "suc", "topla"), /zarfı uzattı/);
  assert.ok(w.player.money > money);
  if (w.player.law.rackets[n.id]) {
    assert.match(crimeAct(w, "suc", "topla"), /bu haftayı ödedi/);
    assert.equal(w.player.law.rackets[n.id], minuteOf(w) + 7 * DAY);
  }
  assert.match(crimeAct(w, "suc", "harac"), /zaten sana ödüyor|iş başında/);
});

test("a shop is only broken into at night, at its closed door, with a crowbar", () => {
  const w = createWorld(8);
  const shop = BUILDINGS.find((b) => b.id === "bakkal")!;
  w.player.x = shop.door!.out[0] + 0.5;
  w.player.y = shop.door!.out[1] + 0.5;
  w.player.inv.levye = 1;
  assert.match(crimeAct(w, "suc", "soygun"), /Gece yarısından sonra/, "not in the morning");
  stepMany(w, (DAY + hm(2) - START_MIN) * TPM); // two in the morning
  w.player.sleepUntil = 0;
  w.player.x = shop.door!.out[0] + 0.5;
  w.player.y = shop.door!.out[1] + 0.5;
  delete w.player.inv.levye;
  assert.match(crimeAct(w, "suc", "soygun"), /levyen yok/);
  w.player.inv.levye = 1;
  const text = crimeAct(w, "suc", "soygun");
  assert.match(text, /Kasadan|alarm|suçüstü/);
  assert.ok(w.player.law.charges.some((c) => c.k === "soygun"), "a break-in always opens a file");
});

test("the counters describe themselves, and the lawyer's office works through the arcade", () => {
  const w = beside(2);
  const v = serviceView(w, "suc");
  assert.equal(v.title, "Karanlık işler");
  assert.equal(v.groups.length, 5);
  assert.ok(v.groups.flatMap((g) => g.actions).every((a) => a.label.length > 0));
  assert.match(serviceAct(w, "avukat", "baro", 0), /Açık bir davan yok/);
  w.player.law.charges = [{ k: "darp", m: 0, proof: 0.8 }];
  w.player.law.trial = minuteOf(w) + DAY;
  assert.match(serviceAct(w, "avukat", "tut", 0), /Vekâlet ücreti/);
  w.player.money = 9000;
  assert.match(serviceAct(w, "avukat", "tut", 0), /dosyayı aldı/);
  assert.equal(w.player.law.lawyer, 2);
  assert.equal(w.player.money, 9000 - 2500);
  assert.match(serviceView(w, "avukat").lines.map((l) => l.join(" ")).join("|"), /Kasten yaralama/);
});

test("a save from before the justice system opens with a clean file", () => {
  const w = createWorld(5);
  const old = JSON.parse(JSON.stringify(w)) as World;
  old.v = 6;
  for (const k of ["heat", "charges", "trial", "remand", "lawyer", "surrendered", "racon", "rackets", "arrests", "served", "sold"]) delete (old.player.law as Record<string, unknown>)[k];
  old.player.law.sabika = 2;
  const body = JSON.stringify(old);
  const back = decodeSave(JSON.stringify({ game: "social-engine", v: 6, sum: hashStr(body), body }));
  assert.equal(back.v, SAVE_VERSION);
  assert.equal(back.player.law.sabika, 2, "the record is kept");
  assert.equal(back.player.law.heat, 0);
  assert.deepEqual(back.player.law.charges, []);
  assert.deepEqual(back.player.law.rackets, {});
  assert.equal(back.player.home.tier, w.player.home.tier, "and nothing else is reset");
  assert.equal(decodeSave(encodeSave(w)).player.law.racon, 0);
});
