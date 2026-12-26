// What is on the wrist (sim/body/saat.ts): that every figure is worked out from the life and none is drawn; that it follows what one does; that it is
// the first to say so and never says what it is; that the dearest of the three makes a fall easier to come through; that it runs flat, is
// forgotten, stolen and sold; that it was there when one did what one should not have; and that every page of it can be read on each of them.
import test from "node:test";
import assert from "node:assert/strict";
import type { World } from "../core/types.ts";
import { DAY, TPM, dayOf, hm, minuteOf } from "../core/time.ts";
import { createWorld } from "../sim/create.ts";
import { step } from "../sim/engine.ts";
import { serviceAct, serviceView } from "../sim/services.ts";
import { baslat, fateDates, fateMinute, omurOf, sansOf } from "../sim/body/fate.ts";
import { newCare, clinicAct, errandThere } from "../sim/body/clinic.ts";
import { record } from "../sim/crime/crime.ts";
import { answer, open } from "../sim/phone.ts";
import { agenda } from "../sim/time/agenda.ts";
import { askFor, putUp } from "../sim/money/trade.ts";
import { hold } from "../sim/body/vice.ts";
import { decodeSave, encodeSave } from "../sim/save.ts";
import { KAYIS, KAYISLAR, SAATLER, SAYFALAR, arar, calinir, evdenGider, icti, kademeOf, iyiGelir, olc, saatAct, saatMinute, saatOf, sessiz, takili, type Kol } from "../sim/body/saat.ts";
import { kol, kolDugme, kolPage, kolPress } from "../ui/body/saat.ts";
import { VENUES, homeOfTier } from "../world/map.ts";
import { GOODS } from "../world/money/goods.ts";
import { OLUM } from "../world/body/fate.ts";

function life(seed = 5, day = 60, tod = hm(12), k: Kol = "usta"): World {
  const w = createWorld(seed, "Deniz", undefined, true, { origin: "ogrenci", sex: "k", age: 30, ev: "isci", town: "van" }),
    p = w.player;
  w.tick = (day * DAY + tod - 300) * TPM;
  p.opening = undefined;
  p.service.st = "muaf";
  p.care = newCare(w);
  p.money = 4000;
  p.fin.bank = 9000;
  Object.assign(p.stats, { moral: 70, saglik: 85, guc: 50 });
  Object.assign(p, { hunger: 20, energy: 80 });
  w.npcs.forEach((n) => (n.hidden = "away"));
  Object.assign(saatOf(w), { k, sarj: 90, yer: "bilek" });
  omurOf(w).f.koru = 0;
  return w;
}
// a page is only words here; the small pictures on it are drawn by the browser
(globalThis as Record<string, unknown>).document ??= {
  createElement: () => ({ getContext: () => ({ createImageData: (w: number, h: number) => ({ data: new Uint8ClampedArray(w * h * 4) }), putImageData() {}, drawImage() {}, fillRect() {}, clearRect() {} }), toDataURL: () => "data:," }),
};
const home = (w: World): void => {
  const b = VENUES.find((v) => v.id === homeOfTier(w.player.home.tier))!;
  Object.assign(w.player, { x: b.door!.in[0] + 0.5, y: b.door!.in[1] + 0.5 });
};
/** Minutes on the wrist alone, with the body made to do something in each. */
const minutes = (w: World, n: number, each: (i: number) => void = () => {}): void => {
  for (let i = 0; i < n; i++) {
    w.tick += TPM;
    each(i);
    saatMinute(w, minuteOf(w));
  }
};
const walk = (w: World, cells: number, run = false) => (i: number): void => {
  w.player.run = run;
  w.player.x = 60 + (i % 2) * cells;
};

test("the doctor's words come first; a thirsty patient still gets the reminder four minutes later", () => {
  const w = life(75, 1, hm(10), "bant"),
    p = w.player,
    s = saatOf(w);
  Object.assign(p, { x: 8.5, y: 10.1 });
  p.care!.ills = [{ k: "seker", st: 0.6, known: false, pill: false, since: 0, seen: 0 }];
  s.su = 0;
  const said = clinicAct(w, "muayene");
  assert.match(said, /ayda ₺32 ilaç/);
  const due = DAY + hm(10, 40);
  assert.equal(p.sleepUntil, due);
  while (minuteOf(w) < due + 4) {
    step(w);
    if (minuteOf(w) >= due && minuteOf(w) < due + 4) assert.equal(w.toast?.text, said);
  }
  assert.match(w.toast?.text ?? "", /Dilin damağına/);
  assert.equal(s.f.susuz, 1);
});

test("everybody begins with the plain one; in a life from before there was one it turns up in a drawer, and nothing else changes", () => {
  const w = createWorld(3, "Ada");
  for (let i = 0; i < 40 * TPM; i++) step(w);
  assert.equal(w.player.saat!.k, "bant");
  assert.equal(w.player.saat!.yer, "bilek");
  assert.deepEqual(w.player.saat!.log, []);
  assert.deepEqual(w.player.saat!.uyku, [], "the end of the night one arrives on is no night");
  const old = life(4, 400);
  delete old.player.saat;
  const back = decodeSave(encodeSave(old))!;
  assert.equal(back.player.saat, undefined);
  // the same hour of the same life with one already on: it costs nothing and moves nothing
  const twin = decodeSave(encodeSave(old))!;
  saatOf(twin);
  for (let i = 0; i < 3 * TPM; i++) for (const q of [back, twin]) step(q);
  assert.equal(back.player.saat!.k, "bant");
  assert.match(back.player.saat!.log[0].text, /Çekmecenin dibinden/);
  assert.equal(back.player.money + back.player.fin.bank, twin.player.money + twin.player.fin.bank);
  assert.deepEqual([back.rng, back.rng2, back.over], [twin.rng, twin.rng2, null]);
});

test("worked out, never drawn: reading it or wearing it moves neither of the two dice, and the same minute says the same", () => {
  const w = life();
  const dice = [w.rng, w.rng2];
  assert.deepEqual(olc(w), olc(w));
  minutes(w, 900, walk(w, 3));
  for (const q of ["tak", "cikar", "tak", "gece", "nefes", "idman", "idman", "kayis:neon"]) saatAct(w, q);
  assert.deepEqual([w.rng, w.rng2], dice);
  const a = life(9),
    b = life(9);
  minutes(a, 300, walk(a, 4));
  minutes(b, 300, walk(b, 4));
  assert.deepEqual(a.player.saat, b.player.saat);
  assert.deepEqual(olc(a), olc(b));
});

test("a pulse follows what one does: lying, sitting, walking, running, being chased, afraid, drunk, high, ill, breathing slowly", () => {
  const w = life(),
    p = w.player,
    at = (): number => olc(w).nabiz;
  const rest = at();
  assert.ok(rest >= 50 && rest <= 95, `at rest ${rest}`);
  minutes(w, 12, walk(w, 2));
  const walking = at();
  assert.ok(walking > rest + 8, `walking ${walking} against ${rest}`);
  minutes(w, 12, walk(w, 4, true));
  const running = at();
  assert.ok(running > walking + 25 && running <= olc(w).tavan, `running ${running}`);
  p.run = false;
  minutes(w, 60);
  assert.ok(Math.abs(at() - rest) <= 4, `and back to ${at()} in an hour`);
  assert.ok(olc(w).enYuksek >= running - 2);
  const with_ = (f: () => void, undo: () => void): number => {
    f();
    const v = at();
    undo();
    return v;
  };
  const body = structuredClone(p.body),
    reset = (): void => void (p.body = structuredClone(body));
  assert.ok(with_(() => (w.chase = { units: [] } as never), () => (w.chase = null)) > rest + 15, "somebody behind one");
  assert.ok(with_(() => (p.career.at = { k: "can", id: "kalp", m: 0 } as never), () => (p.career.at = null)) > rest + 12, "a word about one's life");
  assert.ok(with_(() => (p.body.alkol = 70), reset) > rest + 6);
  const each = Object.fromEntries(["kokain", "amfetamin", "esrar", "sigara", "eroin"].map((k) => [k, with_(() => (p.body.high[k] = 60), reset)]));
  assert.ok(each.kokain > each.amfetamin && each.amfetamin > each.esrar && each.esrar > each.sigara && each.sigara > rest && each.eroin < rest, JSON.stringify(each));
  assert.ok(with_(() => { p.body.dep.eroin = 80; p.body.last.eroin = minuteOf(w) - 2 * DAY; }, reset) > rest + 8, "the second day without it");
  assert.ok(with_(() => (p.body.flu = minuteOf(w) + DAY), reset) > rest + 8 && olc(w).ates < 37, "a fever, while it lasts");
  const lying = with_(() => (p.sleepUntil = minuteOf(w) + 300), () => (p.sleepUntil = 0));
  assert.ok(lying < rest - 5, `asleep ${lying}`);
  // and it says what it is that drives it, by name, the strongest first; at rest it is nothing in particular
  const why = (f: () => void, undo: () => void): string[] => {
    f();
    const v = olc(w).neden;
    undo();
    return v;
  };
  assert.deepEqual(olc(w).neden, []);
  assert.deepEqual(why(() => (p.body.high.kokain = 60), reset).slice(0, 1), ["kokain"]);
  assert.deepEqual(why(() => (p.body.high.sigara = 60), reset), ["sigara"]);
  assert.ok(why(() => (p.body.alkol = 70), reset).includes("içki"));
  assert.ok(why(() => { p.body.dep.eroin = 80; p.body.last.eroin = minuteOf(w) - 2 * DAY; }, reset).includes("yoksunluk"));
  assert.deepEqual(why(() => { w.chase = { units: [] } as never; p.body.alkol = 90; p.hunger = 90; }, () => { w.chase = null; p.hunger = 10; reset(); }), ["korku", "içki"]);
  // what would do one good, the most pressing thing first
  const good = (f: () => void, undo: () => void): string => {
    f();
    const v = iyiGelir(w, olc(w));
    undo();
    return v;
  };
  const energy = p.energy,
    hunger = p.hunger;
  assert.equal(iyiGelir(w, olc(w)), "");
  assert.match(good(() => (p.energy = 8), () => (p.energy = energy)), /uyku/);
  assert.match(good(() => { p.energy = 8; p.hunger = 90; }, () => { p.energy = energy; p.hunger = hunger; }), /tabak/);
  assert.match(good(() => (p.body.flu = minuteOf(w) + DAY), reset), /çorba/);
  saatAct(w, "nefes");
  assert.ok(at() < rest - 5, `breathing slowly ${at()}`);
  assert.ok(olc(w).neden.includes("nefesin"));
  // and a body that is older, heavier, smokes and never moves beats faster at rest than one that runs
  const a = life(),
    b = life();
  Object.assign(omurOf(a), { kilo: 33 });
  Object.assign(omurOf(a).a, { s: 1, h: 0 });
  Object.assign(omurOf(b), { kilo: 22 });
  Object.assign(omurOf(b).a, { s: 0, h: 1 });
  assert.ok(olc(a).dinlenik > olc(b).dinlenik + 15, `${olc(a).dinlenik} against ${olc(b).dinlenik}`);
  assert.ok(olc(a).oksijen < olc(b).oksijen);
});

test("steps are for whoever walks; the day begins again at midnight, a night is counted, and so is what one drinks", () => {
  const w = life(5, 60, hm(20)),
    p = w.player,
    s = saatOf(w);
  minutes(w, 60, walk(w, 3));
  assert.ok(s.adim > 1500 && s.adim < 2600, `${s.adim} steps in an hour`);
  const had = s.adim;
  p.on = 1;
  minutes(w, 20, walk(w, 6));
  p.on = null;
  minutes(w, 1, () => (p.x = 5));
  assert.equal(s.adim, had, "neither wheels nor a tram are walking");
  s.gece = false; // on the wrist through the night
  minutes(w, 150);
  p.sleepUntil = minuteOf(w) + 1e6;
  minutes(w, 432);
  p.sleepUntil = 0;
  minutes(w, 1);
  assert.equal(s.adim, 0);
  assert.deepEqual(s.uyku, [432]);
  assert.equal(olc(w).uyku, 432);
  s.su = 30;
  icti(w, "su");
  assert.equal(s.su, 75);
  icti(w, "sigara");
  assert.equal(s.su, 75);
  // out in the street all day with nothing to drink one feels it
  Object.assign(p, { x: 60, y: 11.5 });
  minutes(w, 1500);
  assert.ok(s.su < 30, `${s.su}`);
});

test("it runs flat in about as many days as is written on the box, goes to the charger by itself at night, and is left there by whoever is in a hurry", () => {
  for (const k of Object.keys(SAATLER) as Kol[]) {
    const w = life(6, 60, hm(9), k),
      s = saatOf(w);
    Object.assign(s, { sarj: 100, gece: false });
    let n = 0;
    while (s.sarj > 0 && n < 12 * DAY) minutes(w, 1, () => n++);
    assert.ok(Math.abs(n / DAY - SAATLER[k].gun) < 0.05, `${k}: ${n / DAY} days`);
    assert.match(sessiz(w), /Şarjı bitti/);
    assert.ok(!takili(w) && !kolDugme(w).nabiz && s.log.some((q) => /Şarj bitti/.test(q.text)));
    s.sarj = 0.001;
  }
  const w = life(6, 60, hm(23), "kosu"),
    s = saatOf(w);
  home(w);
  s.sarj = 30;
  w.player.sleepUntil = minuteOf(w) + 460;
  minutes(w, 200);
  assert.ok(s.yer === "ev" && s.sarj === 100, `${s.yer} ${s.sarj}`);
  w.player.sleepUntil = 0;
  // out of the door before it is on again
  Object.assign(w.player, { x: 60, y: 11.5 });
  // not over something that has only just been said
  w.toast = { text: "Başka bir şey.", tick: w.tick };
  minutes(w, 2);
  assert.equal(w.toast.text, "Başka bir şey.");
  minutes(w, 5);
  assert.match(w.toast!.text, /Saat şarjda kaldı/);
  assert.ok(!takili(w));
  assert.equal(saatAct(w, "tak"), "Evde duruyor.");
  home(w);
  minutes(w, 2);
  assert.ok(takili(w), "and on again at home");
});

test("it is the first to say so: before the body does, never by its name, and a doctor who is shown it finds it every time", () => {
  let found = 0,
    plain = 0;
  for (let seed = 1; seed <= 24; seed++) {
    const w = life(seed, 61, hm(9), seed % 2 ? "kosu" : "usta"),
      p = w.player,
      m = minuteOf(w);
    baslat(w, seed % 3 ? "kalp" : "felc", m + 20 * DAY);
    assert.equal(olc(w).ritim, "düzensiz");
    minutes(w, 2 * DAY + 200, () => fateMinute(w, minuteOf(w)));
    const q = p.phone.msgs.filter((x) => x.kind === "saat");
    assert.equal(q.length, 1, `seed ${seed}`);
    assert.ok(q[0].m < omurOf(w).acik[0].at - 10 * DAY, "days before the first sign");
    assert.match(q[0].text, /teşhis koyamam; bir doktora görünün/);
    assert.doesNotMatch(q[0].text, /kalp|kriz|felç|inme|tansiyon/i);
    assert.ok(open(w, q[0]));
    assert.match(answer(w, q[0].id, "git"), /Köşe Han/);
    assert.ok(fateDates(w).some((d) => d.id === "saathekim") && agenda(w, 9).some((d) => d.id === "saathekim"));
    // a weekday morning at the clinic; the routine would have gone by itself
    let d = dayOf(minuteOf(w)) + 1;
    while (serviceView(Object.assign(w, { tick: (d * DAY + hm(10) - 300) * TPM }), "saglik").closed) d++;
    assert.equal(errandThere(w, minuteOf(w)), "muayene");
    if (/saatin kaydını/.test(clinicAct(w, "muayene"))) found++;
    assert.equal(omurOf(w).acik.length, 0);
    assert.ok(p.care!.ills.some((x) => x.known && x.pill));
    assert.ok(!fateDates(w).length && errandThere(w, minuteOf(w)) !== "muayene");
    // the plain one has not a word to say about it
    const b = life(seed, 61, hm(9), "bant");
    baslat(b, "kalp", minuteOf(b) + 20 * DAY);
    minutes(b, 3 * DAY, () => fateMinute(b, minuteOf(b)));
    plain += b.player.phone.msgs.filter((x) => x.kind === "saat").length;
  }
  assert.deepEqual([found, plain], [24, 0]);
});

test("the dearest rings by itself when it feels a fall: a better chance, the more so for whoever is alone, and none of it for one in a pocket", () => {
  const w = life(8);
  let better = 0;
  for (const k of Object.keys(OLUM) as (keyof typeof OLUM)[]) {
    saatOf(w).k = "bant";
    const without = sansOf(w, k, 0.2);
    saatOf(w).k = "usta";
    const own = sansOf(w, k, 0.2);
    if (arar(w, k)) {
      assert.ok(own > without || without >= 0.95, k);
      better++;
    } else assert.equal(own, without, k);
    saatOf(w).yer = "cep";
    assert.equal(sansOf(w, k, 0.2), without, k);
    saatOf(w).yer = "bilek";
  }
  assert.ok(better >= 20);
  const alone = (w: World): number => sansOf(w, "kalp", 0) - (saatOf(w).k = "bant", sansOf(w, "kalp", 0));
  const lone = alone(w);
  saatOf(w).k = "usta";
  Object.assign(w.npcs[0], { hidden: null, x: w.player.x + 1, y: w.player.y });
  const seen = alone(w);
  assert.ok(lone > seen && seen > 0, `${lone} alone, ${seen} among people`);
});

test("it was there when one did what one should not have: surer on paper, with a pulse beside it; at home or switched off it saw nothing", () => {
  const at = (yer: "bilek" | "cep" | "ev", k: Kol): { proof: number; saat?: number } => {
    const w = life(11, 60, hm(23), k);
    saatOf(w).yer = yer;
    record(w, "soygun", 0.5, 10);
    return w.player.law.charges.at(-1)!;
  };
  const off = at("cep", "usta");
  assert.equal(off.saat, undefined);
  assert.equal(at("ev", "usta").proof, off.proof);
  const on = at("bilek", "usta"),
    plain = at("bilek", "bant");
  assert.ok(on.saat! > 40 && on.proof > plain.proof && plain.proof > off.proof, JSON.stringify([on, plain, off]));
  const w = life(11, 60, hm(23));
  record(w, "soygun", 0.5, 10);
  assert.ok(serviceView(w, "karakol") && JSON.stringify(serviceView(w, "suc")).includes("saatin de oradaymış"));
  // behind a locked door it lies in an envelope at the gate
  hold(w, "cezaevi", 3 * DAY);
  assert.ok(!takili(w));
  assert.match(sessiz(w), /Emanette/);
});

test("taken with a wallet, or off the charger at night; the plain one is as often left alone", () => {
  let left = 0;
  for (let seed = 1; seed <= 40; seed++) {
    const w = life(seed, 60, hm(1), "bant");
    if (!calinir(w)) left++;
    else assert.equal(saatOf(w).k, "");
  }
  assert.ok(left > 8 && left < 32, `${left} of 40`);
  const w = life(2);
  assert.match(calinir(w), /Çark Usta da bileğinden gitti/);
  assert.equal(sessiz(w), "Bileğin boş.");
  assert.equal(calinir(w), "");
  assert.match(kolPage(w, null), /Saatçi Nubar/);
  const h = life(2);
  saatOf(h).yer = "ev";
  assert.equal(calinir(h), "");
  assert.equal(evdenGider(h), "Çark Usta");
  assert.equal(saatOf(h).k, "");
});

test("the bench under the stairs: three to choose from, six straps, shut on Sundays; the old one goes in the drawer and up on Elden, never at a profit", () => {
  const w = life(5, 62, hm(11), "bant"),
    p = w.player,
    s = saatOf(w);
  let shut = 0;
  for (let d = 62; d < 69; d++) {
    w.tick = (d * DAY + hm(11) - 300) * TPM;
    if (serviceView(w, "saatci").closed) shut++;
  }
  assert.equal(shut, 1);
  while (serviceView(w, "saatci").closed) w.tick += DAY * TPM;
  const v = serviceView(w, "saatci"),
    ids = v.groups.flatMap((g) => g.actions);
  assert.equal(ids.length, 9);
  assert.equal(ids.find((a) => a.id === "al:bant")!.off, "bileğinde");
  const had = p.money + p.fin.bank;
  assert.match(serviceAct(w, "saatci", "al:usta", 0), /sizin nabzınız/);
  assert.equal(had - p.money - p.fin.bank, SAATLER.usta.fiyat);
  assert.deepEqual([s.k, s.sarj, s.cekmece], ["usta", 100, ["bant"]]);
  assert.match(serviceAct(w, "saatci", "kayis:neon", 0), /Neon pembe/);
  assert.equal(had - p.money - p.fin.bank, SAATLER.usta.fiyat + KAYIS);
  assert.equal(s.kayis, "neon");
  Object.assign(p, { x: 60, y: 11.5 });
  assert.equal(saatAct(w, "elden:0"), "Çekmece evde.");
  home(w);
  assert.match(saatAct(w, "elden:0"), /Elden'deki/);
  assert.deepEqual(s.cekmece, []);
  const i = p.elden.items.at(-1)!;
  assert.equal(i.k, "kolbant");
  p.phone.plan = 1e9;
  putUp(w, i.id, 1);
  assert.ok(i.ask > 0);
  // whatever is asked for it, it fetches less than a new one costs
  for (const k of Object.keys(SAATLER) as Kol[]) assert.ok(askFor({ k: `kol${k}`, cond: 97 } as never, 1.2) < SAATLER[k].fiyat * 0.8 && GOODS[`kol${k}`].own, k);
  // and nobody else puts one up
  (s.cekmece as string[]).push("kosu");
  assert.match(saatAct(w, "degis:0"), /Çark Koşu bileğinde/);
  assert.deepEqual([s.k, s.cekmece], ["kosu", ["usta"]]);
});

test("a run that is timed does one good when the heart was where it should be, once a day; a few slow breaths three times", () => {
  const w = life(5, 60, hm(9)),
    p = w.player;
  saatAct(w, "idman");
  minutes(w, 30, walk(w, 4, true));
  const had = p.stats.guc;
  assert.match(saatAct(w, "idman"), /işe yarayan yerde/);
  assert.ok(p.stats.guc > had);
  p.run = false;
  minutes(w, 60);
  saatAct(w, "idman");
  minutes(w, 10);
  assert.match(saatAct(w, "idman"), /yerini bulmadı/);
  const mood = (p.stats.moral = 40);
  for (let i = 0; i < 9; i++) {
    saatAct(w, "nefes");
    minutes(w, 45);
  }
  assert.ok(p.stats.moral > mood && p.stats.moral < mood + 6, `${p.stats.moral}`);
});

test("every page of it can be read, on each of the three, by whoever has nothing and by whoever has everything", () => {
  const read = (w: World, why: string): void => {
    for (const q of ["yuz", ...SAYFALAR.map((x) => x.id)]) {
      kolPress(w, `sayfa:${q}`);
      const html = kolPage(w, { at: [100, 20], text: "Bir yere" });
      assert.ok(!/undefined|NaN|\[object|null/.test(html), `${why} ${q}`);
      const lvl = SAYFALAR.find((x) => x.id === q)?.kademe ?? 1;
      if (takili(w)) assert.equal(/Bu saat bunu ölçmez/.test(html), lvl > kademeOf(saatOf(w)), `${why} ${q}`);
    }
    assert.ok(!/undefined|NaN/.test(JSON.stringify(kolDugme(w))));
  };
  for (const k of Object.keys(SAATLER) as Kol[]) {
    const w = life(5, 60, hm(12), k);
    read(w, k);
    Object.assign(saatOf(w), { uyku: [300, 420, 500], log: [{ m: minuteOf(w), text: "Bir şey." }], cekmece: ["bant", "usta"], kayis: "deri" });
    for (const q of Object.keys(KAYISLAR)) saatOf(w).kayis = q;
    baslat(w, "kalp", minuteOf(w) + 9 * DAY);
    w.player.body.flu = minuteOf(w) + DAY;
    home(w);
    read(w, `${k} dolu`);
  }
  for (const f of [(w: World) => (saatOf(w).sarj = 0), (w: World) => (saatOf(w).yer = "cep"), (w: World) => (saatOf(w).yer = "ev"), (w: World) => (saatOf(w).k = ""), (w: World) => hold(w, "nezaret", 60)]) {
    const w = life();
    f(w);
    read(w, sessiz(w));
    assert.ok(sessiz(w));
  }
  assert.equal(kolPress(life(), "telefon"), "phone");
  kol.sayfa = "yuz";
});
