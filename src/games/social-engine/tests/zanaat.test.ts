// The second shelf (sim/play/zanaat.ts): that five evenings are a story and four stories a book, that what comes off two needles is worth its hours to whoever gets
// it and little to whoever buys it, that each of the twelve photographs and each of the twelve birds is somewhere on some day and nowhere else, that a pantry
// is filled in its month, that the twelve boards are what Nuri Amca says they are, that a day on a set is a day; and that nobody is asked for any of it twice.
import test from "node:test";
import assert from "node:assert/strict";
import type { Npc, World, Zanaat } from "../core/types.ts";
import { DAY, TPM, dateOf, dayOf, dowOf, hm, minuteOf, todOf } from "../core/time.ts";
import { momentAct, momentView, quietWay } from "../sim/work/career.ts";
import { createWorld } from "../sim/create.ts";
import { FURN } from "../sim/family/house.ts";
import { talkChoose, talkStart } from "../sim/player.ts";
import { handOver } from "../sim/time/routine.ts";
import { step } from "../sim/engine.ts";
import { decodeSave, encodeSave } from "../sim/save.ts";
import { serviceAct, serviceView } from "../sim/services.ts";
import { KADRAJ, KITAP_TL, SET_TL, adaylar, albume, cek, cekWhy, dolunay, emptyZanaat, kabulSans, kareNow, kurWhy, kusBak, kusNow, matSira, matVar, oku, orguDeger, zanCall, zanDates, zanDo, zanLines, zanMinute, zanNow, zanOf } from "../sim/play/zanaat.ts";
import { TAHTALAR, hamleAdi, tasta } from "../world/play/tahta.ts";
import { DERGI, DIZI, FOTO, KARAOKE, KARELER, KISLIK, KISLIKLAR, KITAP, KUS, KUSLAR, ORGU, ORGULER, SATRANC, SERGI, SERGI_SOZ, SET, SET_SOZ, YAZI, YAZI_ADI, YAZI_BAS, YAZI_OLDU, YAZI_SOR } from "../world/play/zanaat.ts";
import { mate, moves, play, read } from "./satranc.ts";

const EV = { x: 10.5, y: 5.5 },
  ALET = ["daktilo", "orgu", "foto", "durbun"];
const go = (w: World, m: number): void => void (w.tick = (m - 300) * TPM);
const by = (w: World, id: string): Npc => w.npcs.find((n) => n.id === id)!;
const lost = (t: string): boolean => /[{}]|undefined|NaN/.test(t);
/** An ordinary life with the four tools at home, and nothing else going on. */
function life(day = 60, tod = hm(12), seed = 5, at = EV): World {
  const w = createWorld(seed, "Ekin", undefined, true, { origin: "ogrenci", sex: "k", age: 30 }),
    p = w.player;
  if (p.opening) p.opening.at = "";
  go(w, day * DAY + tod);
  Object.assign(p, { money: 900, hunger: 20, energy: 95, held: null, sleepUntil: 0, ...at });
  p.fin.bank = 3000;
  p.stats.itibar = 45;
  p.rent.due = p.phone.plan = p.career.next = 1e12;
  p.service.st = "muaf";
  if (p.family) p.family.next = 1e12;
  p.house.items.push(...ALET.map((k, i) => ({ id: 700 + i, k, x: 8 + i, y: 4 })));
  w.weather = { kind: "clear", from: 0, to: 0 };
  for (const n of w.npcs) p.met[n.id] = { n: 1, day: 0, facts: 0, small: 0, news: 0 };
  return w;
}
const press = (w: World, svc: string, id: string): string => serviceAct(w, svc, id, 0);
const free = (w: World): void => void Object.assign(w.player, { held: null, sleepUntil: 0, energy: 95 });
const page = (w: World): ReturnType<typeof serviceView> => serviceView(w, "zanaat");
const labels = (w: World): string[] => page(w).groups.flatMap((g) => g.actions.map((a) => a.id));
/** An evening later, at the same hour. */
const next = (w: World, days = 1): void => {
  go(w, minuteOf(w) + days * DAY);
  free(w);
};
/** What is being asked, answered by the way that begins so, or by whoever wants nothing. */
function answer(w: World, begin = ""): string {
  const at = w.player.career.at!,
    v = momentView(w)!;
  assert.ok(!lost(v.title + v.text + v.who.name + v.ways.map((x) => x.label).join()), `${at.id}: ${v.text}`);
  const id = begin ? v.ways.find((x) => x.label.startsWith(begin))?.id : quietWay(w);
  assert.ok(id !== undefined, `${at.id}: "${begin}" of ${v.ways.map((x) => x.label).join(" / ")}`);
  const said = momentAct(w, id!);
  assert.ok(said.length > 5 && !lost(said), `${at.id}: ${said}`);
  return said;
}
/** Five evenings at the machine. */
function story(w: World, pick = 0): Zanaat["oyku"][number] {
  for (let i = 0; i < 5; i++) {
    press(w, "zanaat", `cum:${adaylar(w)[pick]}`);
    next(w);
  }
  return zanOf(w).oyku.at(-1)!;
}

test("five evenings, a sentence each, and it is a story: it has a sound, a name and a worth, and no evening gives two", () => {
  const w = life(),
    z = zanOf(w);
  for (let i = 0; i < 5; i++) {
    const three = adaylar(w);
    assert.deepEqual(three.map((k) => YAZI[i][k][0]), ["h", "k", "t"], "one of each sort");
    assert.ok(page(w).groups.some((g) => g.title === YAZI_SOR[i] && g.actions.length === 3 && g.actions.every((a) => !a.off)));
    press(w, "zanaat", `cum:${three[0]}`);
    assert.ok(w.player.house.laf && !lost(w.player.house.laf));
    free(w);
    // not again tonight, by the page or by the back door
    assert.ok(page(w).groups.flatMap((g) => g.actions).filter((a) => a.id.startsWith("cum:")).every((a) => a.off));
    const was = JSON.stringify(z);
    press(w, "zanaat", `cum:${adaylar(w)[0]}`);
    assert.equal(JSON.stringify(z), was);
    next(w);
  }
  const o = z.oyku[0];
  assert.equal(o.ton, "h");
  assert.ok(YAZI_ADI.h.includes(o.ad) && o.q > 0 && o.q <= 1 && z.yaz.length === 0);
  assert.equal(oku(o), o.c.map((i, n) => YAZI[n][i][1]).join(" "));
  assert.equal(w.player.done.oyku, 1);
  // the next one is another: no sentence of the last is offered again
  assert.ok(adaylar(w).every((k) => k !== o.c[0]));
  // whoever keeps to one sound writes a better one than whoever goes from one to another
  const mean = (picks: number[]): number => [1, 2, 3, 4, 5, 6, 7, 8].reduce((s, seed) => {
    const q = life(60, hm(20), seed);
    for (let i = 0; i < 5; i++) {
      press(q, "zanaat", `cum:${adaylar(q)[picks[i]]}`);
      next(q);
    }
    return s + zanOf(q).oyku[0].q / 8;
  }, 0);
  assert.ok(mean([1, 1, 1, 1, 1]) > mean([0, 1, 2, 0, 1]) + 0.15);
});

test("a magazine answers in weeks, prints the better ones, and says no kindly; one envelope at a time", () => {
  let last = 0;
  for (let q = 0; q <= 1.001; q += 0.1) {
    assert.ok(kabulSans(q, 0) >= last);
    last = kabulSans(q, 0);
  }
  assert.ok(kabulSans(0.3, 0) < 0.1 && kabulSans(0.8, 0) > 0.55 && kabulSans(0.6, 3) > kabulSans(0.6, 0));
  const got = { kabul: 0, ret: 0 },
    weak = { kabul: 0, ret: 0 };
  for (let seed = 1; seed <= 24; seed++) {
    const w = life(60, hm(20), seed),
      z = zanOf(w);
    story(w, 1);
    z.oyku[0].q = seed % 2 ? 0.85 : 0.35;
    z.oyku.push({ ...z.oyku[0], ad: "Öteki" });
    const purse = w.player.money + w.player.fin.bank;
    assert.ok(!lost(press(w, "zanaat", "yolla:0")) && z.oyku[0].st === "zarf");
    assert.ok(w.player.money + w.player.fin.bank < purse, "a stamp");
    press(w, "zanaat", "yolla:1");
    assert.equal(z.oyku[1].st, undefined, "one at a time");
    const m = z.oyku[0].gel!,
      bank = w.player.fin.bank,
      known = w.player.stats.taninirlik;
    assert.ok(dayOf(m) - dayOf(minuteOf(w)) >= 18 && dayOf(m) - dayOf(minuteOf(w)) <= 56);
    go(w, m - DAY);
    zanMinute(w, minuteOf(w));
    assert.equal(z.oyku[0].st, "zarf");
    go(w, m);
    zanMinute(w, m);
    const st = z.oyku[0].st as "kabul" | "ret";
    (seed % 2 ? got : weak)[st]++;
    const sms = w.player.phone.msgs.at(-1)!;
    assert.ok(sms.from === "dergi" && !lost(sms.text), sms.text);
    if (st === "kabul") assert.ok(w.player.fin.bank > bank && w.player.stats.taninirlik > known && w.player.done.dergi === 1);
    else assert.equal(w.player.fin.bank, bank);
  }
  assert.ok(got.kabul >= 5 && weak.kabul <= 3 && got.kabul >= weak.kabul + 4, `${JSON.stringify(got)} against ${JSON.stringify(weak)}`);
});

test("four stories, one of them in print, and there is a book: a Saturday at a table, a hundred copies and not one more", () => {
  const w = life(60, hm(11)),
    z = zanOf(w),
    p = w.player;
  assert.ok(!labels(w).includes("kitap"));
  z.oyku = [0, 1, 2, 3].map((i) => ({ ad: YAZI_ADI.t[i], ton: "t" as const, c: [6, 7, 8, 6, 7], q: 0.5 + i * 0.1, m: 0 }));
  assert.ok(!labels(w).includes("kitap"), "nobody prints what nobody has printed");
  p.done.dergi = 1;
  assert.ok(labels(w).includes("kitap"));
  p.money = 0;
  p.fin.bank = KITAP_TL - 1;
  assert.ok(page(w).groups.flatMap((g) => g.actions).find((a) => a.id === "kitap")!.off);
  p.fin.bank = 3000;
  assert.ok(!lost(press(w, "zanaat", "kitap")) && p.fin.bank === 3000 - KITAP_TL);
  const at = z.kitap!.imza!;
  assert.equal(z.kitap!.ad, YAZI_ADI.t[3], "it is called after the best of them");
  assert.ok(dowOf(at) === 5 && todOf(at) === hm(15) && dayOf(at) >= 80);
  assert.ok(zanDates(w).some((d) => d.m === at && !lost(d.title + d.note)) && zanCall(w)!.m === at && !zanNow(w));
  // on the day: whoever is known is met by more
  for (const known of [5, 80]) {
    const q = decodeSave(encodeSave(w))!;
    q.player.stats.taninirlik = known;
    go(q, at);
    Object.assign(q.player, { x: zanNow(q)!.x, y: zanNow(q)!.y });
    zanDo(q);
    const purse = q.player.money;
    answer(q);
    assert.ok(q.player.money > purse && !zanOf(q).kitap!.imza);
    assert.ok(known === 5 ? zanOf(q).kitap!.kac < 15 : zanOf(q).kitap!.kac > 18, `${known}: ${zanOf(q).kitap!.kac}`);
    free(q);
    // and the rest go slowly, and never more than there are
    let left = zanOf(q).kitap!.kalan;
    for (let d = 1; d < 900; d++) {
      go(q, (dayOf(at) + d) * DAY + hm(11));
      zanMinute(q, minuteOf(q));
      assert.ok(zanOf(q).kitap!.kalan <= left && zanOf(q).kitap!.kalan >= 0);
      left = zanOf(q).kitap!.kalan;
    }
    assert.ok(left < 60, String(left));
  }
  // nobody sat there
  go(w, (dayOf(at) + 1) * DAY + hm(11));
  zanMinute(w, minuteOf(w));
  assert.ok(!z.kitap!.imza && z.kitap!.kalan < 100 && z.kitap!.kalan > 80);
});

test("each thing on two needles takes its hours, is worth more to whoever gets it than to whoever buys it, and is no wage", () => {
  for (const o of ORGULER) {
    const w = life(60, hm(19)),
      z = zanOf(w),
      p = w.player,
      purse = p.money + p.fin.bank;
    assert.ok(!lost(press(w, "zanaat", `sis:${o.id}`)), o.id);
    assert.equal(p.money + p.fin.bank, purse - o.yun, "wool");
    assert.ok(!labels(w).some((q) => q.startsWith("sis:")), "one thing at a time");
    for (let i = 0; i < o.saat; i++) {
      assert.equal(z.sis!.n, i);
      press(w, "zanaat", `elle:orgu:${(0.5 + (i % 3) * 0.2).toFixed(2)}`);
      assert.ok(!lost(p.house.laf!));
      next(w);
    }
    assert.ok(!z.sis && z.orulen.length === 1 && z.orulen[0].id === o.id && p.done.orgu === 1);
    // sold it pays for the wool and a tea or two an evening
    const v = orguDeger(z.orulen[0]);
    assert.ok(v > o.yun && (v - o.yun) / o.saat < 9, `${o.id}: ${v} for ${o.saat} hours`);
    // given it is remembered
    const n = by(w, "hatice");
    n.rel.player = 20;
    Object.assign(n, { x: p.x + 1, y: p.y, hidden: null });
    talkStart(w, "hatice", true);
    assert.ok(w.convo!.opts.some((q) => q.id === "zan:orgu" && !lost(q.label)), o.id);
    talkChoose(w, "zan:orgu");
    assert.ok(n.rel.player! > 23 && !(z.orulen as object[]).length && !lost(w.convo?.text ?? ""), `${o.id}: ${n.rel.player}`);
  }
  // sold at most one a week; what is worn is worn
  const w = life(60, hm(12)),
    z = zanOf(w);
  z.orulen = ["kazak", "corap", "corap", "bere"].map((id) => ({ id, q: 0.6 }));
  const wool = w.player.closet.has.length;
  press(w, "zanaat", "giy:0");
  assert.ok(w.player.closet.has.length === wool + 1 && w.player.closet.on.ust === w.player.closet.has.at(-1)!.id);
  press(w, "zanaat", "giy:0");
  assert.equal(w.player.hobi!.f.corap, 1);
  assert.equal(z.orulen.length as number, 2);
  press(w, "zanaat", "giy:0");
  assert.equal(z.orulen.length as number, 2, "one pair of feet");
  press(w, "zanaat", "orsat:0");
  press(w, "zanaat", "orsat:0");
  assert.equal(z.orulen.length as number, 1, "one a week");
});

/** Where to stand and when for each of the twelve, and what the sky has to do with it. */
const YERI: Record<string, { at: [number, number]; sky?: "cloudy" | "rain"; cat?: true; alone?: true }> = {
  sabah: { at: [114.4, 31.6] }, sis: { at: [40, 25.4], sky: "cloudy" }, kar: { at: [30, 18.5] }, yagmur: { at: [60, 11.5], sky: "rain" }, marti: { at: [24.5, 28] }, pazar: { at: [96, 18] },
  neon: { at: [30, 18.5], sky: "rain" }, kedi: { at: [30, 18.5], cat: true }, cinar: { at: [110.5, 24.4] }, balik: { at: [30, 25.6] }, ay: { at: [114.4, 31.6] }, bos: { at: [70, 12.6], alone: true },
};
test("twelve photographs: each waits at its own place at its own hour, some day of the year, and is not everywhere", () => {
  assert.deepEqual(Object.keys(YERI).sort(), KARELER.map((k) => k.id).sort());
  for (const k of KARELER) {
    const w = life(1, hm(12), 7),
      y = YERI[k.id],
      met: number[] = [];
    if (y.alone) for (const n of w.npcs) n.hidden = n.home;
    Object.assign(w.player, { x: y.at[0], y: y.at[1] });
    let looked = 0;
    for (let d = 2; d < 368; d += 1) for (let t = 0; t < 1440; t += 20) {
      const m = d * DAY + t;
      go(w, m);
      w.weather = { kind: y.sky ?? "clear", from: m - 60, to: m + 600 };
      if (y.cat) Object.assign(w.cats[0], { x: y.at[0] + 1, y: y.at[1] });
      looked++;
      if (kareNow(w).includes(k.id)) met.push(m);
    }
    assert.ok(met.length >= 4, `${k.id}: ${met.length}`);
    // (a sky that is made for the asking is an occasion of its own: without it there is none)
    if (!y.sky) assert.ok(met.length < looked * 0.55, `${k.id}: ${((met.length / looked) * 100).toFixed(0)} %, that is no occasion`);
    else {
      go(w, met[0]);
      w.weather = { kind: "clear", from: met[0] - 60, to: met[0] + 600 };
      assert.ok(!kareNow(w).includes(k.id), `${k.id} under a clear sky`);
    }
    // and at home, or in the middle of nowhere in particular, it is not
    go(w, met[0]);
    Object.assign(w.player, { x: 62.5, y: 5 });
    if (!["bos", "kar"].includes(k.id)) assert.ok(!kareNow(w).includes(k.id) || k.id === "kedi", k.id);
  }
});

test("the moon is round when it was", () => {
  // full moons, by the almanac: 11 April, 10 May, 9 June, 9 July 2017; 31 January 2018; 21 January 2019; 8 April 2020; 26 May 2021
  const day0 = Date.UTC(2017, 3, 18) / 864e5;
  for (const [y, mo, d] of [[2017, 5, 10], [2017, 6, 9], [2017, 7, 9], [2018, 1, 31], [2019, 1, 21], [2020, 4, 8], [2021, 5, 26]]) {
    const day = Date.UTC(y, mo - 1, d) / 864e5 - day0;
    assert.ok([day - 1, day, day + 1].some(dolunay), `${y}-${mo}-${d}`);
    assert.ok(!dolunay(day + 7) && !dolunay(day - 7) && !dolunay(day + 14), `${y}-${mo}-${d}: not a fortnight later`);
  }
  let n = 0;
  for (let d = 0; d < 2953; d++) if (dolunay(d)) n++;
  assert.ok(n >= 280 && n <= 320, `${n} of 2953 nights`);
});

test("a photograph is taken of the place where one stands: a steadier hand has a better one, a better one stays, and eight of them bring Cansu", () => {
  const w = life(190, hm(15), 5, { x: 110.5, y: 24.4 }),
    z = zanOf(w),
    p = w.player;
  assert.ok(kareNow(w).includes("cinar"));
  assert.equal(cekWhy(w), "");
  const purse = p.money + p.fin.bank;
  cek(w, 0.4);
  assert.ok(z.kare.cinar.q > 0 && p.money + p.fin.bank < purse);
  // the page looks at what was before one, and it is kept as letters
  albume(w, new Uint8ClampedArray(36 * 6 * 24 * 6 * 4).fill(120));
  assert.equal(z.kare.cinar.d!.length, KADRAJ.en * KADRAJ.boy);
  free(w);
  assert.equal(cekWhy(w), "film sarılıyor");
  go(w, minuteOf(w) + 30);
  const was = z.kare.cinar.q;
  cek(w, 0.95);
  assert.ok(z.kare.cinar.q > was && z.kare.cinar.d, "a better one, on the old paper until it is looked at");
  free(w);
  go(w, minuteOf(w) + 30);
  const best = z.kare.cinar.q;
  cek(w, 0.1);
  assert.equal(z.kare.cinar.q, best, "a worse one goes into the drawer");
  // at home, on a scooter, in one's sleep there is none
  free(w);
  Object.assign(p, EV);
  assert.ok(cekWhy(w));
  // eight, and she has seen them
  for (const k of KARELER.slice(0, 7)) z.kare[k.id] = { q: 0.6, m: 1 };
  Object.assign(p, { x: 110.5, y: 24.4 });
  go(w, minuteOf(w) + 60);
  cek(w, 0.9);
  assert.ok(z.sira.some((q) => q.id === "sergi:0"));
  free(w);
  go(w, (dayOf(minuteOf(w)) + 1) * DAY + hm(12));
  zanMinute(w, minuteOf(w));
  assert.equal(w.player.career.at?.id, "zan:sergi:0");
  answer(w, '"Asalım"');
  const at = z.f.sergi;
  assert.ok(dowOf(at) === 4 && at > minuteOf(w));
  go(w, at);
  free(w);
  zanDo(w);
  const before = p.money;
  answer(w, "Köşede dur");
  assert.ok(p.money >= before && p.done.sergi === 1 && !z.f.sergi);
  // asked once in a life
  free(w);
  z.sira = [];
  go(w, minuteOf(w) + 5 * DAY);
  cek(w, 0.9);
  assert.equal(z.sira.length, 0);
});

test("twelve birds: each has its months, its hours and its place, and a notebook can be filled within a year", () => {
  const w = life(1, hm(12), 9),
    met: Record<string, number> = {},
    months: Record<string, Set<number>> = {},
    spots: [number, number][] = [[30, 25.6], [90, 25.6], [110.5, 24.4], [70, 12.6]];
  for (let d = 0; d < 365; d += 3) for (let t = 0; t < 1440; t += 30) for (const [x, y] of spots) {
    go(w, d * DAY + t);
    Object.assign(w.player, { x, y });
    for (const id of kusNow(w)) {
      met[id] = (met[id] ?? 0) + 1;
      (months[id] ??= new Set()).add(dateOf(minuteOf(w)).mo);
    }
  }
  assert.deepEqual(Object.keys(met).sort(), KUSLAR.map((k) => k.id).sort());
  assert.ok(!months.leylek.has(1) && !months.kirlangic.has(12) && !months.ebabil.has(3) && !months.yalicapkini.has(7) && !months.sigircik.has(6), "the ones that go away are away");
  assert.ok(months.serce.size === 12 && months.karga.size === 12 && months.baykus.size === 12 && months.marti.size === 12, "and those that stay stay");
  // whoever looks sees what is there, and what is new first
  const q = life(130, hm(16), 5, { x: 110.5, y: 24.4 }),
    z = zanOf(q);
  for (let i = 0; i < 60; i++) {
    const here = kusNow(q),
      had = Object.keys(z.kus);
    kusBak(q);
    const fresh = Object.keys(z.kus).filter((k) => !had.includes(k));
    assert.ok(fresh.length <= 1 && fresh.every((k) => here.includes(k)) && !lost(q.player.house.laf!));
    go(q, minuteOf(q) + 21);
    free(q);
  }
  assert.ok(Object.keys(z.kus).length >= 3);
  z.kus = Object.fromEntries(KUSLAR.slice(1).map((k) => [k.id, 1]));
  Object.assign(q.player, { x: 30, y: 25.6 });
  go(q, 131 * DAY + hm(13));
  for (let i = 0; i < 12 && !z.kus.marti; i++) {
    kusBak(q);
    go(q, minuteOf(q) + 21);
    free(q);
  }
  assert.ok(z.kus.marti && q.player.done.kus === 12);
});

test("a pantry is filled in its month, with whoever has a knife and likes one, and is worth it in January", () => {
  for (const k of KISLIKLAR) {
    let open = 0;
    for (let mo = 0; mo < 12; mo++) {
      const w = life(mo * 30 + 20, hm(11));
      if (!kurWhy(w, k.id)) {
        open++;
        assert.ok(k.ay.includes(dateOf(minuteOf(w)).mo), k.id);
      }
    }
    assert.equal(open >= k.ay.length - 1 && open <= k.ay.length, true, `${k.id}: ${open}`);
  }
  const w = life(500, hm(11)), // the end of August of the second year
    z = zanOf(w),
    p = w.player,
    day = minuteOf(w);
  assert.equal(kurWhy(w, "salca"), "");
  for (const n of w.npcs) n.rel.player = 0;
  press(w, "mutfak", "kur:salca");
  assert.equal(z.kavanoz[0].n, KISLIKLAR[0].n, "alone");
  const alone = (p.held === "mutfak" ? p.sleepUntil : 0) - day;
  free(w);
  go(w, day + DAY);
  Object.assign(by(w, "hatice").rel, { player: 40 });
  Object.assign(by(w, "sukran").rel, { player: 30 });
  press(w, "mutfak", "kur:salca");
  assert.equal(z.kavanoz[1].n, KISLIKLAR[0].n + 2, "four hands more");
  assert.ok(by(w, "hatice").rel.player! > 40 && /Hatice[\s\S]*Şükran/.test(p.house.laf!) && !lost(p.house.laf!));
  assert.ok((p.held === "mutfak" ? p.sleepUntil : 0) - minuteOf(w) < alone, "and sooner done");
  free(w);
  // a shelf has an end
  z.kavanoz = [{ id: "salca", n: 24, m: 0 }];
  assert.equal(kurWhy(w, "eriste"), "rafta yer kalmadı");
  // opened: noodles fill, the paste makes the next three pots the better
  z.kavanoz = [{ id: "eriste", n: 1, m: 0 }, { id: "salca", n: 2, m: 0 }];
  p.hunger = 60;
  assert.ok(!lost(press(w, "mutfak", "kac:0")) && p.hunger < 40 && z.kavanoz.length === 1);
  press(w, "mutfak", "kac:0");
  assert.ok(p.mutfak!.f.salca === 3 && z.kavanoz[0].n === 1);
  // given away it comes back with something else in it, or at least it is remembered
  const n = by(w, "muzeyyen");
  n.rel.player = 10;
  Object.assign(n, { x: p.x + 1, y: p.y, hidden: null });
  talkStart(w, "muzeyyen", true);
  assert.ok(w.convo!.opts.some((q) => q.id === "zan:kavanoz"));
  talkChoose(w, "zan:kavanoz");
  assert.ok(n.rel.player! >= 13 && !z.kavanoz.length);
});

test("twelve boards: on each of them one move is mate and it is the first of the three, the other two are moves and no more", () => {
  assert.equal(TAHTALAR.length, 12);
  assert.equal(new Set(TAHTALAR.map((t) => t.fen)).size, 12);
  for (const [i, t] of TAHTALAR.entries()) {
    const b = read(t.fen),
      all = moves(b, true),
      mates = all.filter((k) => mate(play(b, k), false));
    assert.deepEqual(mates, [t.kod[0]], `board ${i + 1}: ${mates}`);
    for (const k of t.kod) assert.ok(all.includes(k), `board ${i + 1}: ${k} is a move`);
    assert.equal(new Set(t.kod).size, 3);
    assert.ok(!lost(t.t) && new Set([0, 1, 2].map((k) => hamleAdi(t, k))).size === 3, [0, 1, 2].map((k) => hamleAdi(t, k)).join(" / "));
    for (let y = 1; y <= 8; y++) for (let x = 0; x < 8; x++) assert.equal(tasta(t.fen, String.fromCharCode(97 + x) + y), b[y - 1][x]);
  }
  // the mate does not always lie in the same place
  const w = life();
  assert.ok(new Set(TAHTALAR.map((_, i) => matSira(w, i).indexOf(0))).size === 3);
});

test("Nuri Amca turns the board round: one a day, the same again until it is seen, and the box is yours after the twelfth", () => {
  const w = life(70, hm(15), 5, { x: 110.5, y: 24.4 }),
    p = w.player,
    z = zanOf(w),
    n = by(w, "nuri");
  n.rel.player = 3;
  assert.ok(!matVar(w, n), "not with somebody he hardly knows");
  n.rel.player = 12;
  for (let i = 0; i < 12; i++) {
    Object.assign(n, { x: p.x + 1, y: p.y, hidden: null });
    talkStart(w, "nuri", true);
    assert.ok(w.convo!.opts.some((q) => q.id === "zan:mat"), `board ${i + 1}`);
    talkChoose(w, "zan:mat");
    assert.equal(p.career.at?.id, `zan:mat:${i}`);
    if (i === 4) {
      // not seen
      answer(w, hamleAdi(TAHTALAR[i], 1));
      assert.equal(z.mat, 4);
      assert.ok(!matVar(w, n), "tomorrow");
      next(w);
      Object.assign(n, { x: p.x + 1, y: p.y, hidden: null });
      talkStart(w, "nuri", true);
      talkChoose(w, "zan:mat");
      assert.equal(p.career.at?.id, "zan:mat:4");
    }
    const said = answer(w, hamleAdi(TAHTALAR[i], 0));
    assert.equal(z.mat, i + 1);
    if (i === 11) assert.ok(said.includes(SATRANC.son));
    next(w);
  }
  assert.ok(!matVar(w, n) && n.rel.player! > 40 && zanLines(w).length > 0);
});

test("a series is made in the quarter: a paper on a pole, a coat, three hours of waiting, a sentence perhaps, and one evening everybody looks at a screen", () => {
  // it comes by itself, once in a year or two, and not in the first hundred days
  let days = 0,
    n = 0;
  for (let seed = 1; seed <= 6; seed++) {
    const w = life(1, hm(12), seed, { x: 30, y: 18.5 });
    for (let d = 1; d < 1460; d++) {
      go(w, d * DAY + hm(12));
      zanMinute(w, minuteOf(w));
      if (!w.player.career.at) continue;
      assert.equal(w.player.career.at.id, "zan:set:ilan");
      assert.ok(d >= 100);
      n++;
      answer(w); // no, thank you: and that is that
      assert.equal(zanOf(w).set, null);
    }
    days += 1459;
  }
  assert.ok(n >= 8 && n <= 15, `${n} papers in ${(days / 365).toFixed(0)} years`);
  // taken: the whole of it
  const w = life(200, hm(12), 5, { x: 30, y: 18.5 }),
    p = w.player,
    z = zanOf(w);
  p.career.at = { k: "dis", id: "zan:set:ilan", m: minuteOf(w), what: "zanaat", step: 0 };
  answer(w, "Bir numara");
  const at = z.set!.m;
  assert.equal(z.set!.st as string, "yazili");
  assert.ok(todOf(at) === hm(6, 30) && dayOf(at) === 201 && zanCall(w)!.m === at);
  go(w, at);
  const name = zanDates(w)[0].title;
  zanDo(w);
  let purse = p.money;
  answer(w, "Montu giy");
  assert.equal(p.career.at!.id, "zan:set:bekle");
  answer(w, "Onu dinle");
  z.set!.goz = 1;
  answer(w, "Söyleneni");
  assert.equal(p.career.at!.id, "zan:set:cumle", "noticed");
  answer(w, '"Saat kaç?"');
  assert.equal(z.set!.st as string, "cekildi");
  assert.ok(p.money === purse + SET_TL + 40 && p.done.figuran === 1);
  assert.ok(DIZI.adlar.some((d) => name.includes(d)));
  // the lorries have gone, and a fortnight later there one is; and it is the same series
  go(w, (dayOf(at) + 1) * DAY + hm(11));
  free(w);
  zanMinute(w, minuteOf(w));
  assert.ok(p.phone.msgs.some((q) => q.from === "gazete" && name.includes(q.text.split(" ekibi")[0])));
  go(w, z.set!.m);
  free(w);
  zanMinute(w, minuteOf(w));
  assert.equal(p.career.at?.id, "zan:set:yayin");
  assert.ok(name.includes(momentView(w)!.title), `${name} / ${momentView(w)!.title}`);
  purse = p.money;
  answer(w, "Sessizce");
  assert.equal(z.set, null);
  // whoever oversleeps is not waited for
  p.career.at = { k: "dis", id: "zan:set:ilan", m: minuteOf(w), what: "zanaat", step: 0 };
  answer(w, "Bir numara");
  go(w, (dayOf(z.set!.m) + 1) * DAY + hm(11));
  zanMinute(w, minuteOf(w));
  assert.equal(z.set, null);
});

test("every way of every one of them can be taken, costs what it says, and one of them costs nothing", () => {
  const ids = ["imza", "sergi:0", "sergi:1", ...Object.keys(SET).map((k) => `set:${k}`), ...TAHTALAR.map((_, i) => `mat:${i}`)];
  for (const id of ids) {
    const fresh = (): World => {
      const w = life(210, hm(16), 5, { x: 30, y: 18.5 }),
        z = zanOf(w);
      z.kitap = { ad: "Fazla Tabak", q: 0.6, kalan: 100, imza: minuteOf(w), kac: 0 };
      z.kare = Object.fromEntries(KARELER.map((k, i) => [k.id, { q: 0.5, m: i }]));
      z.f.sergi = minuteOf(w);
      z.set = { no: 1, st: "yazili", m: minuteOf(w) };
      if (id.startsWith("mat:")) z.mat = Number(id.slice(4));
      w.player.career.at = { k: "dis", id: `zan:${id}`, m: minuteOf(w), what: "zanaat", step: 0, score: 1 };
      return w;
    };
    const v = momentView(fresh())!;
    assert.ok(v.text.length > 40 && v.ways.length === 3 && !lost(v.title + v.text), id);
    for (const q of v.ways) for (const luck of [1, 2, 3, 4]) {
      const w = fresh();
      w.rng2 = luck * 7777777;
      const purse = w.player.money,
        said = momentAct(w, q.id);
      assert.ok(said.length > 8 && !lost(said), `${id} / ${q.label}: ${said}`);
      if (!/₺/.test(q.label)) assert.ok(w.player.money >= purse, `${id} / ${q.label}: nothing is taken that was not said`);
    }
    const w = fresh();
    assert.ok(quietWay(w) !== undefined);
  }
});

test("a day that goes by itself writes a sentence and knits an hour, and buys no wool on its own", () => {
  const w = life(60, hm(10), 5),
    p = w.player,
    z = zanOf(w);
  p.house.items = p.house.items.filter((i) => i.k === "daktilo" || i.k === "orgu" || i.k === "yatak");
  z.sis = { id: "atki", n: 0, q: 0 };
  handOver(w, true);
  Object.assign(p.routine, { free: "ev", quiet: ["selam", "mesaj", "para", "saglik", "is", "aile"], invite: "git" });
  p.routine.work.k = "yok";
  p.routine.sport.k = "yok";
  const days = 6;
  for (let i = 0; i < days * DAY * TPM; i++) {
    step(w);
    if (p.career.at) momentAct(w, quietWay(w));
    w.fight = null;
    p.hunger = Math.min(p.hunger, 40);
  }
  const had = [z.yaz.length + z.oyku.length * 5, z.sis?.n ?? 99];
  assert.ok(had[0] >= 1 && had[1] >= 1, `${had[0]} sentences and ${had[1]} hours in ${days} days`);
  assert.ok(had[0] <= days + 1, `one an evening: ${had[0]}`);
  // a work that is finished is finished: the next is for the player to choose
  z.sis = null;
  for (let i = 0; i < 2 * DAY * TPM; i++) {
    step(w);
    if (p.career.at) momentAct(w, quietWay(w));
    w.fight = null;
  }
  assert.equal(z.sis, null);
});

test("the four tools are ordered from the page itself, with what is known of them; without them there is nothing to press but that", () => {
  const w = life();
  w.player.house.items = w.player.house.items.filter((i) => !ALET.includes(i.k));
  assert.deepEqual(labels(w), ALET.map((k) => `getir:${k}`));
  for (const k of ALET) {
    const purse = w.player.money + w.player.fin.bank;
    assert.ok(!lost(press(w, "zanaat", `getir:${k}`)));
    assert.ok(w.player.house.orders.some((o) => o.k === k) && w.player.money + w.player.fin.bank <= purse - FURN[k].price);
  }
  assert.ok(page(w).groups.flatMap((g) => g.actions).every((a) => a.off), "on their way");
});

test("nothing that is said has a hole in it, nothing is said twice, and an older life opens with an empty shelf", () => {
  const all: string[] = [];
  const walk = (v: unknown): void => {
    if (typeof v === "string") all.push(v);
    else if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === "object") Object.values(v).forEach(walk);
  };
  walk([YAZI, YAZI_ADI, YAZI_BAS, YAZI_OLDU, YAZI_SOR, DERGI, KITAP, ORGU, ORGULER, FOTO, KARELER, KUS, KUSLAR, KISLIK, KISLIKLAR, SATRANC, TAHTALAR.map((t) => t.t), SERGI, SERGI_SOZ, SET, SET_SOZ, KARAOKE]);
  const long = all.filter((t) => t.length > 24);
  assert.ok(long.length > 220, String(long.length));
  assert.equal(new Set(long).size, long.length, long.filter((t, i) => long.indexOf(t) !== i).join(" | "));
  for (const t of all) {
    assert.ok(!/ {2}|\s$|^\s(?!.)|undefined/.test(t), `"${t}"`);
    for (const [, k] of t.matchAll(/\{(\w+)\}/g)) assert.ok(["ad", "tl", "n", "i", "k", "a", "b", "dizi", "yildiz"].includes(k), t);
  }
  const w = life(),
    q = decodeSave(encodeSave(w))!;
  delete q.player.zanaat;
  const old = decodeSave(encodeSave(q))!;
  assert.equal(old.player.zanaat, undefined);
  zanMinute(old, minuteOf(old));
  assert.deepEqual(zanLines(old), []);
  assert.ok(page(old).groups.length >= 4);
  assert.deepEqual({ ...zanOf(old), f: {} }, { ...emptyZanaat(), f: {} });
  // and what is on it is put away and found again, to the last dot
  const z = zanOf(w);
  Object.assign(z, { yaz: [1, 4], kare: { kar: { q: 0.5, m: 3, d: "a".repeat(864) } }, kus: { marti: 5 }, kavanoz: [{ id: "salca", n: 3, m: 9 }], mat: 4 });
  assert.deepEqual(decodeSave(encodeSave(w))!.player.zanaat, z);
});
