import test from "node:test";
import assert from "node:assert/strict";
import type { World } from "../core/types.ts";
import { DAY, TPM, hm, minuteOf, todOf, START_MIN } from "../core/time.ts";
import { hashStr } from "../core/rng.ts";
import { createWorld, SAVE_VERSION } from "../sim/create.ts";
import { stepMany } from "../sim/engine.ts";
import { decodeSave, encodeSave } from "../sim/save.ts";
import { serviceAct, serviceView } from "../sim/services.ts";
import { CRIMES, MAX_DAYS, WARY, arrest, crimeAct, heatStars, heatWord, mark, verdict } from "../sim/crime/crime.ts";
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
  for (let seed = 1; seed <= 6; seed++) {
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
        // the time is served, or a quarter of it at most is let off for how one behaved (sim/crime/jail.ts)
        const from = minuteOf(w),
          until = w.player.sleepUntil;
        while (w.player.held && minuteOf(w) < until + 2) stepMany(w, 1);
        assert.equal(w.player.held, null, "released when the time is served");
        assert.ok(minuteOf(w) - from >= days * DAY * 0.74, `not before (${((minuteOf(w) - from) / DAY).toFixed(1)} of ${days.toFixed(1)} days)`);
        assert.equal(w.player.sleepUntil, 0);
      }
    } else {
      freed++;
      assert.equal(w.player.held, null);
    }
  }
  assert.ok(convicted >= 4, `strong cases mostly convict (${convicted})`);
  assert.ok(convicted + freed === 6);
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
  assert.deepEqual(v.groups.map((g) => g.title), ["Yüzün ve kameralar", "Üstündekiler", "El çabukluğu", "Zor kullanmak", "Haraç", "Mal satmak", "Tekerlek", "Gece işi", "Büyük iş"]);
  assert.ok(v.groups.flatMap((g) => g.actions).every((a) => a.label.length > 0));
  assert.match(serviceAct(w, "avukat", "baro", 0), /Açık bir davan yok/);
  w.player.law.charges = [{ k: "darp", m: 0, proof: 0.8 }];
  w.player.law.trial = minuteOf(w) + DAY;
  w.player.money = 100; // the background is drawn at random; a short purse is what this line tests
  assert.match(serviceAct(w, "avukat", "tut", 0), /Vekâlet ücreti/);
  w.player.money = 9000;
  assert.match(serviceAct(w, "avukat", "tut", 0), /dosyayı aldı/);
  assert.equal(w.player.law.lawyer, 2);
  assert.equal(w.player.money, 9000 - 2500);
  assert.match(serviceView(w, "avukat").lines.map((l) => l.join(" ")).join("|"), /Kasten yaralama/);
});

test("a save from before the character update is refused with a clear word; a current one keeps a clean file", () => {
  const w = createWorld(5);
  const old = JSON.parse(JSON.stringify(w)) as World;
  old.v = 6;
  const body = JSON.stringify(old);
  // the owner chose a clean start for the role-playing update: older lives are not carried over
  assert.throws(() => decodeSave(JSON.stringify({ game: "social-engine", v: 6, sum: hashStr(body), body })), /karakter güncellemesinden önceki/);
  assert.equal(SAVE_VERSION, 11);
  const back = decodeSave(encodeSave(w));
  assert.equal(back.player.law.racon, 0);
  assert.deepEqual(back.player.law.charges, []);
  assert.equal(back.player.home.tier, w.player.home.tier);
});

/** At a shop's shut door, two in the morning, crowbar in hand, `days` after the start. */
function atDoor(w: World, shop: string, day: number): void {
  const b = BUILDINGS.find((q) => q.id === shop)!,
    p = w.player;
  while (minuteOf(w) < day * DAY + hm(2)) {
    stepMany(w, 30 * TPM);
    Object.assign(p, { hunger: 20, energy: 80, sleepUntil: 0, held: null });
    p.law.heat = 0;
    w.convo = null;
    if (w.fight) w.fight = null;
  }
  p.x = b.door!.out[0] + 0.5;
  p.y = b.door!.out[1] + 0.5;
  p.inv.levye = 1;
  for (const n of w.npcs) if (n.job?.route) n.x = 2; // the watchman is at the far end of the street
}
test("a shop learns from one night: the second time there is a new lock and small change", () => {
  let first = 0,
    second = 0,
    open1 = 0,
    open2 = 0;
  const base = createWorld(8);
  atDoor(base, "bakkal", 1);
  for (let i = 0; i < 60; i++) {
    const w = structuredClone(base),
      p = w.player;
    w.rng = (w.rng + i * 7919) >>> 0;
    let had = p.money;
    crimeAct(w, "suc", "soygun");
    if (p.law.arrests) continue;
    first += p.money - had;
    if (p.money > had) open1++;
    assert.match(serviceView(w, "suc").groups.flatMap((g) => g.actions).find((a) => a.id === "soygun")!.label, /yeni kilit, boş kasa/);
    had = p.money;
    const thin = p.law.charges[0].proof;
    crimeAct(w, "suc", "soygun");
    second += p.money - had;
    if (p.money > had) open2++;
    // (a break-in that fails leaves more behind than one that works; the one with company on file, more than the one without)
    if (p.law.charges.length === 2) assert.ok(p.law.charges[1].proof > (p.money > had ? thin : 0.5) || thin >= 0.5, `the same marks twice are easier to read: ${thin} → ${p.law.charges[1].proof}`);
  }
  assert.ok(open1 > open2 + 5, `the new lock holds more often (${open1} / ${open2})`);
  assert.ok(first > 0 && second < first * 0.2, `₺${first} the first time, ₺${second} the second`);
  // and forgets in time
  const later = structuredClone(base);
  later.player.law.shops = { bakkal: minuteOf(later) - (WARY + 1) * DAY };
  assert.doesNotMatch(serviceView(later, "suc").groups.flatMap((g) => g.actions).find((a) => a.id === "soygun")!.label, /yeni kilit/);
});

test("a thick file is read again and brings the police closer; a thin one is shelved in time", () => {
  const run = (charges: { k: string; m: number; proof: number }[], days: number, calm = false): World => {
    const w = createWorld(12);
    w.player.law.charges = charges;
    w.player.sleepUntil = minuteOf(w) + days * DAY; // out of the way; only the clock runs
    let top = 0;
    for (let d = 0; d < days * 24; d++) {
      stepMany(w, 60 * TPM);
      top = Math.max(top, w.player.law.heat);
      if (calm) w.player.law.heat = 0; // nobody comes for them: only the files are looked at
    }
    w.player.done.top = top;
    return w;
  };
  const m = minuteOf(createWorld(12)),
    many = Array.from({ length: 5 }, () => ({ k: "soygun", m, proof: 0.4 }));
  assert.ok(run(many, 40).player.done.top >= 16, "five break-ins side by side make somebody ask");
  const one = run([{ k: "soygun", m, proof: 0.3 }], 80).player;
  assert.equal(one.done.top, 0, "one that nobody can prove does not");
  assert.equal(one.law.charges.length, 0, "and is shelved after two and a half months");
  const sure = [{ k: "gasp", m, proof: 0.9 }];
  assert.equal(run(structuredClone(sure), 80, true).player.law.charges.length, 1, "a sure one is not");
  const found = run(structuredClone(sure), 80).player.law;
  assert.ok(found.charges.length === 1 || found.arrests > 0, "it is answered for, or still waiting");
});

test("a buyer pays from their own pocket and does not buy again the same week", () => {
  const w = createWorld(3);
  stepMany(w, 5 * 60 * TPM);
  let sold = 0;
  for (const n of w.npcs) {
    if (n.hidden !== null || n.act.type === "work") continue;
    const p = w.player;
    Object.assign(p, { x: n.x + 0.3, y: n.y, money: 0 });
    if (mark(w) !== n) continue;
    p.inv.esrar = 5;
    n.money = 500;
    crimeAct(w, "suc", "sat:esrar");
    if (!p.money) continue;
    sold++;
    assert.equal(n.money, 500 - p.money, "out of their pocket");
    const had = p.money;
    assert.match(crimeAct(w, "suc", "sat:esrar"), /Bende daha var/);
    assert.equal(p.money, had);
    p.law.buyers![n.id] = minuteOf(w) - 5 * DAY;
    n.money = 10;
    assert.match(crimeAct(w, "suc", "sat:esrar"), /o kadar parası yok/);
  }
  assert.ok(sold >= 2, `${sold} buyers`);
});
