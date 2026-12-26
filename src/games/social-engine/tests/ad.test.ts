import test from "node:test";
import assert from "node:assert/strict";
import type { Hand, World } from "../core/types.ts";
import { DAY, TPM, dayOf, dowOf, hm, minuteOf } from "../core/time.ts";
import { adMinute, adSelam, aletler, araOptions, araci, bakis, cezaPay, cumaDur, cumaNow, haracGuc, kapiAra, kavgaLaf, neyle, sansEk, sogur, sokakAdi, tamAd, tanikPay, tarz, tarzYaz, zirh, AVLU } from "../sim/crime/ad.ts";
import { momentAct, momentView, ownToAnswer } from "../sim/work/career.ts";
import { pursue } from "../sim/crime/chase.ts";
import { createWorld } from "../sim/create.ts";
import { arrest, crimeMinute, record } from "../sim/crime/crime.ts";
import { fightAct, moveChance, startFight } from "../sim/crime/fight.ts";
import { sansOf } from "../sim/body/fate.ts";
import { legendOf } from "../sim/time/legend.ts";
import { remember } from "../sim/people/memory.ts";
import { nizamDates, nizamMinute, nizamOf } from "../sim/crime/nizam.ts";
import { findTarget, homeId, interact, talkChoose, talkStart } from "../sim/player.ts";
import { decodeSave, encodeSave } from "../sim/save.ts";
import { serviceAct, serviceView } from "../sim/services.ts";
import { aranan, taniRate } from "../sim/crime/tani.ts";
import { STUFF } from "../sim/body/vice.ts";
import { makeWheels } from "../sim/street/wheels.ts";
import { chance } from "../sim/crime/witness.ts";
import { yearWhy } from "../sim/time/years.ts";
import { ADSOZ, AD_SELAM, ARA, ARACI, CUMA, SOKAK_ADI, TARZ, UST, YELEK_LAF } from "../world/crime/ad.ts";
import { isOpen, venueAt } from "../world/map.ts";

const at = (day: number, tod: number): number => day * DAY + tod;
const hand = (id: string, more: Partial<Hand> = {}): Hand => ({ id, sadik: 60, ucret: 120, job: "bos", turf: "carsi", since: 0, usta: 2, out: 0, why: "", borc: 0, goz: 0, ...more });
function life(seed = 5, m = at(60, hm(12))): World {
  const w = createWorld(seed, "Deniz", undefined, true, {}),
    p = w.player;
  w.tick = (m - 300) * TPM;
  w.weather = { kind: "clear", from: 0, to: 0 };
  Object.assign(p, { money: 3000, hunger: 10, energy: 90, x: 30, y: 16 });
  p.fin.bank = 3000;
  p.career.next = 1e9;
  if (p.family) p.family.next = 1e9;
  p.rent.due = 1e9;
  p.phone.plan = 1e9;
  return w;
}
const go = (w: World, m: number): void => {
  w.tick = (m - 300) * TPM;
  minuteOf(w);
};
const known = (w: World, l: [number, number, number]): World => {
  w.player.law.tarz = l;
  return w;
};

test("the way one goes about it is known by what is done, and forgotten when nothing is", () => {
  const w = life(),
    p = w.player;
  assert.equal(tarz(p), "", "nobody knows anything of somebody who has done nothing");
  for (let i = 0; i < 4; i++) record(w, "yankesici", 0.2, 0);
  assert.equal(tarz(p), "sessiz", "four purses and nobody saw a face");
  for (let i = 0; i < 4; i++) record(w, "harac", 0.8, 0);
  assert.equal(tarz(p), "sert");
  for (let i = 0; i < 4; i++) tarzYaz(w, "kanli", 3);
  assert.equal(tarz(p), "kanli");
  // being caught with a hand in a pocket is not a quiet hand
  const loud = life();
  for (let i = 0; i < 6; i++) record(loud, "yankesici", 0.95, 0);
  assert.equal(tarz(loud.player), "");
  // the station thinks about it before dawn, and says so once
  for (let d = 61; d < 64; d++) {
    go(w, at(d, hm(4, 25)));
    adMinute(w, minuteOf(w));
  }
  assert.equal(p.law.tarzNe, "kanli");
  assert.equal(w.feed.filter((f) => f.text === TARZ.kanli.dendi).length, 1);
  let days = 0;
  while (tarz(p) && days < 400) {
    days++;
    go(w, at(64 + days, hm(4, 25)));
    adMinute(w, minuteOf(w));
  }
  assert.ok(days > 40 && days < 200, `forgotten after ${days} days`);
});

test("quiet, hard and bloody are three different files and three different streets", () => {
  const none = life(),
    q = known(life(), [9, 0, 0]),
    h = known(life(), [0, 9, 0]),
    b = known(life(), [0, 0, 9]),
    lives = [none, q, h, b],
    of = (f: (w: World) => number): number[] => lives.map(f);
  assert.deepEqual(of((w) => sogur(w.player)), [1, 1.15, 1, 0.8]);
  assert.deepEqual(of((w) => bakis(w.player)), [1, 0.85, 1, 1.2]);
  assert.deepEqual(of((w) => cezaPay(w.player)), [1, 0.95, 1, 1.15]);
  assert.deepEqual(of((w) => haracGuc(w.player)), [0, -6, 8, 6]);
  assert.ok(kapiAra(b.player) > kapiAra(h.player) && kapiAra(q.player) === 1);
  // the same day at home cools a quiet file faster and a bloody one slower
  const left = lives.map((w) => {
    Object.assign(w.player.law, { heat: 50, charges: [] });
    for (let i = 0; i < 600; i++) crimeMinute(w, minuteOf(w) + 1);
    return w.player.law.heat;
  });
  assert.ok(left[1] < left[0] && left[0] < left[3], left.join(" "));
  // whoever saw something: a word helps the quiet, a look helps the others
  const n = none.npcs.find((x) => x.id === "ismet")!;
  assert.ok(chance(q, n, "rica") > chance(none, n, "rica") && chance(b, n, "rica") < chance(none, n, "rica"));
  assert.ok(chance(b, n, "korku") > chance(h, n, "korku") && chance(h, n, "korku") > chance(none, n, "korku"));
  assert.equal(tanikPay(q.player, "borc"), 0);
  // a quarrel is talked down the sooner, and they come two at a time
  for (const w of [none, b]) startFight(w, { name: "Biri", skill: 5 }, "darp", false);
  assert.ok(moveChance(b, "konus")! > moveChance(none, "konus")! && kavgaLaf(q.player) === 0);
  for (const w of [none, b]) {
    w.fight = null;
    w.player.law.heat = 45;
    assert.ok(pursue(w, "gaz"));
  }
  assert.equal(none.chase!.units.length, 1);
  assert.equal(b.chase!.units.length, 2);
});

test("a name in the street comes from what one is known for, honest or not, and can be refused once", () => {
  const w = life(),
    p = w.player;
  assert.equal(neyle(w), "hic", "somebody nobody can place is called that");
  p.done.gig = 60;
  assert.equal(neyle(w), "kurye");
  p.done.fishSold = 300;
  assert.equal(neyle(w), "balik");
  p.stats.taninirlik = 30;
  // it comes up of itself, of an evening, on the same evening for the same life
  const when = (s: number): number => {
    const v = life(s, at(40, hm(12)));
    v.player.stats.taninirlik = 30;
    v.player.done.fishSold = 300;
    for (let m = minuteOf(v); m < at(160, 0); m += 5) {
      go(v, m);
      nizamMinute(v, m);
      if (v.player.career.at) return dayOf(m);
    }
    return 0;
  };
  const days = [1, 2, 3, 4, 5, 6].map(when);
  assert.ok(days.every((d) => d >= 40), days.join(" "));
  assert.deepEqual(days, [1, 2, 3, 4, 5, 6].map(when));
  assert.ok(new Set(days).size > 2);
  // the three answers
  for (const [i, ok, has] of [[0, true, true], [1, true, true], [2, true, false], [2, false, true]] as [number, boolean, boolean][]) {
    const v = structuredClone(w);
    v.player.career.at = { k: "nizam", id: "ad:balik", m: minuteOf(v), what: "lakap" };
    const page = momentView(v)!;
    assert.equal(page.title, "Sokaktaki adın");
    assert.match(page.text, /Rıhtımda senin bir yerin varmış/);
    assert.ok(SOKAK_ADI.balik.ad.some((s) => page.text.includes(`"${s}"`)), page.text);
    if (i === 2) v.player.rpg.attr.karizma = ok ? 12 : -9;
    // luck is luck: tried until it is the answer that is looked at
    let said = "";
    for (let k = 0; k < 60; k++) {
      const u = structuredClone(v);
      u.rng2 = (u.rng2 + k * 7919) >>> 0;
      said = momentAct(u, String(i));
      if (!!sokakAdi(u.player) === has) {
        v.player = u.player;
        break;
      }
    }
    assert.ok(said.length > 5 && !/[{}]|undefined/.test(said), said);
    assert.equal(!!sokakAdi(v.player), has, `${i} ${ok}`);
    if (!has) {
      assert.ok(v.player.nizam!.f.adyok > minuteOf(v) + 200 * DAY, "and nobody brings it up again this year");
      assert.equal(tamAd(v.player), "Deniz");
    } else assert.match(tamAd(v.player), /^Deniz “.+”$/);
  }
});

test("by that name one is greeted, remembered and, if it is that sort of a name, looked for", () => {
  const w = life(),
    p = w.player,
    n = w.npcs.find((x) => x.id === "ismet")!;
  nizamOf(w).ad = { s: "Terlik", k: "sessiz", m: 0 };
  known(w, [9, 0, 0]);
  n.rel.player = 20;
  let heard = 0;
  for (let i = 0; i < 400; i++) {
    go(w, at(60, hm(9)) + i);
    const s = adSelam(w, n);
    if (s) {
      heard++;
      assert.match(s, /Terlik/);
    }
  }
  assert.ok(heard > 60 && heard < 190, `${heard} of 400`);
  n.rel.player = 0;
  assert.equal(adSelam(w, n), null, "whoever hardly knows one uses the other name");
  assert.match(JSON.stringify(legendOf(w)), /Terlik/, "and it is on the card of that life");
  // a deed without a face, in that manner: they have a word to look for, and it helps them a little
  p.law.charges = [{ k: "tezgah", m: minuteOf(w), proof: 0.3, iz: { ort: 1 } }];
  assert.equal(aranan(w), "“Terlik” diye birini arıyorlar");
  const withName = taniRate(w);
  delete p.nizam!.ad;
  assert.doesNotMatch(aranan(w), /Terlik/);
  assert.ok(withName > taniRate(w));
});

test("two tools at most on one: the third is left at home or in the boot, and an older life is put right in its sleep", () => {
  const w = life(5, at(60, hm(22, 30))),
    p = w.player;
  p.inv = { bicak: 1, levye: 1 };
  assert.match(serviceAct(w, "silah", "buy:tabanca", 0), new RegExp(UST.dolu.slice(0, 20)));
  assert.equal(p.inv.tabanca, undefined);
  // behind the cupboard, but only there
  assert.ok(serviceView(w, "zula").groups.every((g) => g.actions.every((a) => a.off)), "nothing can be put away in the middle of the street");
  assert.equal(serviceAct(w, "zula", "koy:ev:levye", 0), "");
  const b = homeId(w);
  for (let y = 0; y < 36 && venueAt(p.x, p.y)?.id !== b; y++) for (let x = 0; x < 120; x++) if (venueAt(x + 0.5, y + 0.5)?.id === b && isOpen(x, y)) Object.assign(p, { x: x + 0.5, y: y + 0.5 });
  assert.equal(venueAt(p.x, p.y)?.id, b);
  assert.match(serviceAct(w, "zula", "koy:ev:levye", 0), /Levye yerinde/);
  assert.deepEqual(p.zula?.ev, { levye: 1 });
  assert.deepEqual(aletler(p), ["bicak"]);
  p.inv.tabanca = 1;
  assert.equal(serviceAct(w, "zula", "al:ev:levye", 0), UST.dolu, "and there is no third on the way out either");
  serviceAct(w, "zula", "koy:ev:tabanca", 0);
  assert.match(serviceAct(w, "zula", "al:ev:levye", 0), /üstünde/);
  assert.deepEqual(p.zula?.ev, { tabanca: 1 });
  // a boot: only of a car of one's own, and only beside it
  const car = { ...makeWheels(w, "araba", p.x + 1, p.y, "own", {}), id: 71 };
  p.cars.push(car);
  assert.match(serviceAct(w, "zula", "koy:car:bicak", 0), /halının altında/);
  assert.deepEqual(p.zula?.car, { 71: { bicak: 1 } });
  car.x += 30;
  assert.equal(serviceAct(w, "zula", "al:car:bicak", 0), "");
  // whoever had three when there was no rule about it
  const old = life(6, at(80, hm(4, 24))),
    q = old.player;
  q.inv = { bicak: 1, levye: 1, tabanca: 1 };
  Object.assign(q, { x: p.x, y: p.y });
  go(old, at(80, hm(4, 25)));
  adMinute(old, minuteOf(old));
  assert.equal(aletler(q).length, 2);
  assert.equal(Object.values(q.zula!.ev!).length, 1, "nothing is lost of it");
  assert.match(old.feed.at(-1)!.text, /dolabın arkasına/);
  // and all of it is still there after the page has been closed
  const back = decodeSave(encodeSave(w));
  assert.deepEqual(back.player.zula, p.zula);
});

test("what is on one is found on one; what is in the boot, if the car is there; what is at home, when the file is heavy", () => {
  const taken = (more: (w: World) => void, seed = 5): World => {
    const w = life(seed, at(60, hm(15)));
    more(w);
    arrest(w, "Kimlik!");
    return w;
  };
  const clean = taken((w) => {
    w.player.zula = { ev: { tabanca: 1 } };
  });
  assert.ok(!clean.player.law.charges.some((c) => c.k === "silah"), "a light file: nobody goes to look at a cupboard");
  assert.deepEqual(clean.player.zula?.ev, { tabanca: 1 });
  const boot = taken((w) => {
    w.player.cars.push({ ...makeWheels(w, "araba", w.player.x + 1, w.player.y, "own", {}), id: 71 });
    w.player.zula = { car: { 71: { tabanca: 1, yardim: 3 } } };
  });
  assert.ok(boot.player.law.charges.some((c) => c.k === "silah" && c.proof >= 0.9));
  assert.deepEqual(boot.player.zula?.car, { 71: { yardim: 3 } }, "a box of plasters is nobody's business");
  let home = 0;
  for (let s = 1; s <= 24; s++) {
    const w = taken((q) => {
      q.player.law.sabika = 2;
      q.player.zula = { ev: { tabanca: 1 } };
    }, s);
    if (w.player.law.charges.some((c) => c.k === "silah")) home++;
  }
  assert.ok(home > 4 && home < 20, `${home} of 24 cupboards`);
});

test("a vest takes half of a blade and is worn with the shoulders; the box with a cross is used up", () => {
  const w = life(5, at(60, hm(22))),
    p = w.player;
  assert.equal(zirh(p, 2), 1);
  assert.match(serviceAct(w, "silah", "buy:celik", 0), /Çelik yelek/);
  assert.ok(zirh(p, 2) < 0.6 && zirh(p, 0) > 0.8);
  assert.match(serviceAct(w, "silah", "buy:celik", 0), /Zaten/);
  const hurt = (vest: boolean): number => {
    let sum = 0;
    for (let s = 1; s <= 30; s++) {
      const v = life(s);
      if (vest) v.player.inv.celik = 1;
      v.player.stats.saglik = 100;
      startFight(v, { name: "Biri", skill: 5, armed: 2, hp: 400 }, "darp", false);
      for (let i = 0; i < 4 && v.fight && !v.fight.done; i++) fightAct(v, "savun");
      sum += 100 - v.player.stats.saglik;
    }
    return sum / 30;
  };
  const bare = hurt(false),
    worn = hurt(true);
  assert.ok(worn < bare * 0.7, `${worn} against ${bare}`);
  assert.ok(sansEk(w, "bicak") >= 0.12 && sansEk(w, "kalp") === 0);
  const plain = life(5, at(60, hm(22)));
  assert.ok(sansOf(w, "bicak", 0) > sansOf(plain, "bicak", 0));
  p.x = 30;
  const e = p.energy;
  for (let m = at(60, hm(12)); m < at(60, hm(17)); m++) adMinute(w, m);
  assert.ok(p.energy < e, "it is heavy");
  // the box
  go(w, at(60, hm(12)));
  assert.match(serviceAct(w, "eczane", "buy:yardim", 0), /İlk yardım/);
  assert.equal(p.inv.yardim, 3);
  p.stats.saglik = 90;
  assert.equal(serviceAct(w, "zula", "sar", 0), UST.sargidolu);
  p.stats.saglik = 50;
  assert.equal(serviceAct(w, "zula", "sar", 0), UST.sargi);
  assert.ok(p.stats.saglik > 56);
  assert.equal(p.inv.yardim as number, 2);
  assert.equal(serviceAct(w, "zula", "sar", 0), UST.sargidolu, "one bandage a day; the rest is sleep");
  assert.ok(sansEk(w, "dusme") > 0);
});

test("an old man stands between two people on a Friday, and a hundred others hear it", () => {
  const setUp = (rival: boolean, seed = 5): World => {
    const w = life(seed, at(60, hm(12))),
      p = w.player,
      z = nizamOf(w);
    for (const id of ARACI) w.npcs.find((n) => n.id === id)!.rel.player = 30;
    if (rival) w.rivals.keten.kin = 70;
    else {
      z.husum.push({ who: "ferhat", yon: "sen", next: minuteOf(w) + DAY, n: 1, hot: true });
      w.npcs.find((n) => n.id === "ferhat")!.rel.player = -60;
    }
    p.law.racon = 20;
    return w;
  };
  for (const rival of [false, true]) {
    const w = setUp(rival),
      p = w.player,
      z = p.nizam!,
      who = araci(w),
      old = w.npcs.find((n) => n.id === who)!;
    assert.equal(who, "halil");
    old.hidden = null;
    Object.assign(old, { x: p.x + 1, y: p.y, path: [], pi: 0, act: { type: "idle", until: 1e9 } });
    assert.ok(araOptions(w, old).length === 1);
    assert.ok(talkStart(w, who));
    assert.ok(w.convo!.opts.some((o) => o.id === "ara:gir"));
    assert.ok(talkChoose(w, "ara:gir"));
    assert.match(w.convo!.text, /Cuma çıkışı/);
    w.convo = null;
    const q = z.cuma!;
    assert.equal(dowOf(q.m), 4);
    assert.equal(q.k, rival ? "rakip" : "husum");
    assert.equal(araOptions(w, old).length, 0, "one Friday at a time");
    assert.ok(nizamDates(w).some((d) => d.id === "cuma" && d.m === q.m));
    assert.match(yearWhy(w) ?? "", /Cuma/);
    // he says so in the morning as well
    go(w, q.m - 115);
    adMinute(w, minuteOf(w));
    assert.equal(p.phone.msgs.at(-1)!.from, who);
    Object.assign(p, AVLU);
    assert.equal(cumaNow(w), null, "and not before they come out");
    go(w, q.m);
    assert.equal(findTarget(w)?.id, "cuma");
    interact(w);
    const at0 = p.career.at!;
    assert.equal(at0.k, "nizam");
    assert.ok(ownToAnswer(at0), "nobody says this for one");
    const v = momentView(w)!;
    assert.match(v.text, /Halil Amca/);
    assert.doesNotMatch([v.text, ...v.ways.map((x) => x.label)].join(" "), /[{}]|undefined/);
    const said = momentAct(w, "0");
    assert.match(said, /Sıktınız/);
    if (rival) {
      assert.equal(z.soz.keten.cuma, 1);
      assert.ok(z.soz.keten.until > minuteOf(w) + 100 * DAY);
      // going back on it afterwards is heard by everybody who was there
      const i = p.stats.itibar;
      w.rivals.keten.sulh = 0;
      for (let m = minuteOf(w) + 1; m < minuteOf(w) + 12; m++) nizamMinute(w, m);
      assert.ok(p.stats.itibar < i - 8, "a word of the yard costs more than one of the back room");
      assert.ok(w.feed.some((f) => f.text === ARA.bozdu));
      assert.equal(araOptions(w, old).length === 0 || z.f.arasoz > minuteOf(w), true);
    } else {
      assert.equal(z.husum.length, 0);
      assert.ok(w.npcs.find((n) => n.id === "ferhat")!.rel.player >= -10);
      const n = w.npcs.find((x) => x.id === "ferhat")!,
        r = old.rel.player;
      go(w, at(dayOf(minuteOf(w)) + 20, hm(23)));
      remember(w, n, "dovdu", -7);
      go(w, at(dayOf(minuteOf(w)) + 1, hm(4, 20)));
      nizamMinute(w, minuteOf(w));
      assert.ok(w.feed.some((f) => f.text === ARA.bozdu));
      assert.ok(old.rel.player < r - 20, "and he stood there");
    }
  }
  // not turning up, and turning up with one's hands in one's pockets
  const w = setUp(false),
    z = w.player.nizam!;
  z.cuma = { by: "halil", k: "husum", id: "ferhat", m: at(66, hm(13, 25)) };
  go(w, at(66, hm(14, 11)));
  adMinute(w, minuteOf(w));
  assert.equal(z.cuma, null);
  assert.match(w.feed.at(-1)!.text, /bir saat beklemiş/);
  assert.ok(z.f.arasoz > minuteOf(w));
  const v = setUp(false);
  Object.assign(v.player, AVLU);
  v.player.nizam!.cuma = { by: "halil", k: "husum", id: "ferhat", m: minuteOf(v) };
  cumaDur(v);
  const had = v.npcs.find((n) => n.id === "halil")!.rel.player;
  momentAct(v, "2");
  assert.ok(v.player.nizam!.husum[0].hot && v.npcs.find((n) => n.id === "halil")!.rel.player < had);
});

test("the words are whole, and none of them says how anything is done", () => {
  const all = [
    ...Object.values(TARZ).flatMap((t) => [t.polis, t.sokak, t.dendi]), ...Object.values(SOKAK_ADI).flatMap((s) => [...s.ad, s.niye]), ...AD_SELAM, ...Object.values(ARA), ...Object.values(UST), ...YELEK_LAF,
    ...[ADSOZ, ...Object.values(CUMA)].flatMap((t) => [t.text, ...t.ways.flatMap((q) => [q[2], q[4] ?? ""])]),
  ].filter(Boolean);
  assert.equal(new Set(all).size, all.length, "nothing is said twice; only the buttons of the two Fridays may be alike");
  for (const s of all) assert.ok(!/undefined| {2}/.test(s) && s.length < 260, s);
  for (const t of [ADSOZ, ...Object.values(CUMA)]) for (const q of t.ways) assert.ok(q[0].length <= 40, q[0]);
  for (const s of Object.values(SOKAK_ADI)) for (const a of s.ad) assert.ok(a.length <= 13, a);
  assert.ok(STUFF.celik && STUFF.yardim);
});

test("a life that wants none of it is not touched by it", () => {
  const w = life(11, at(20, hm(12))),
    before = [w.rng, w.rng2];
  for (let m = minuteOf(w); m < at(24, 0); m++) adMinute(w, m);
  assert.deepEqual([w.rng, w.rng2], before);
  assert.equal(w.player.law.tarz, undefined);
  assert.equal(w.player.zula, undefined);
  assert.ok(hand("baris").id === "baris");
});
