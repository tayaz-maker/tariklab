// What only a few quarters have (sim/play/semtoyun.ts): haggling in a covered bazaar, the boat up the Bosporus, a home match, the paddock.
import test from "node:test";
import assert from "node:assert/strict";
import { DAY, dateOf, dayOf, dowOf, hm, minuteOf, todOf, TPM } from "../core/time.ts";
import type { World } from "../core/types.ts";
import { createWorld } from "../sim/create.ts";
import { gec, kapiAct, kapiView } from "../sim/gecis.ts";
import { decodeSave, encodeSave } from "../sim/save.ts";
import { fromPurse } from "../sim/money/estate.ts";
import { askFor, worth } from "../sim/money/trade.ts";
import { lodos } from "../sim/body/fate.ts";
import { serviceAct, serviceView } from "../sim/services.ts";
import { macOf, oyunAct, oyunGrup, siradaki, tezgah, tribunAct, tribunGrup, ugur } from "../sim/play/semtoyun.ts";
import { GOODS } from "../world/money/goods.ts";
import { kapilarOf, semtOf, semtiGetir } from "../world/areas/index.ts";
import type { Mekan } from "../world/areas/mekan.ts";
import { AV, CARSI_PL, ESYA_PL, NEON, WISLA } from "../world/play/varsovaoyun.ts";
import { BOGAZ, CARSI, ESYA, HATLAR, MAC, MAHALLELER, PADOK, RAKIPLER, TAKIM, TUR } from "../world/play/semtoyun.ts";

await semtiGetir("buca");
await semtiGetir("balat");
const yer = (tur: Mekan["tur"]): Mekan => ({ id: `den.${tur}`, tur, ad: "Deneme", x: 1, y: 1, yer: "x", saat: [0, 1440], karsila: ["a"], isler: [] });
function hayat(seed = 3, tod = hm(12)): World {
  const w = createWorld(seed);
  while (todOf(minuteOf(w)) !== tod) w.tick += TPM;
  w.player.money = 9000;
  w.player.energy = 90;
  return w;
}
const ids = (w: World, q: Mekan): string[] => oyunGrup(w, q).flatMap((g) => g.actions).filter((a) => !a.off).map((a) => a.id);
const git = (w: World, gun: number, tod: number): void => void (w.tick += (gun * DAY + tod - minuteOf(w)) * TPM);

test("what is said there: nothing twice, nothing too long", () => {
  const l = [...Object.values(ESYA), ...Object.values(CARSI).flat(), ...BOGAZ.avrupa.map((b) => b[1]), ...Object.values(HATLAR).flatMap((h) => [h.not, h.bitti, h.defter, ...h.yer.map((b) => b[1])]), ...BOGAZ.anadolu.map((b) => b[1]), ...Object.values(TUR), ...Object.values(MAC).flat(), ...Object.values(PADOK).flat()];
  assert.equal(new Set(l).size, l.length);
  for (const t of l) assert.ok(t.length >= 18 && t.length <= 190 && !/undefined|"/.test(t), t);
  for (const k in ESYA) assert.ok(GOODS[k], k);
});

test("the bazaar: the first price is a greeting; nobody buys below what it is worth to the man, nor makes a living of it", () => {
  const q = yer("carsi");
  let kar = 0, n = 0;
  for (let seed = 1; seed <= 120; seed++) {
    const w = hayat(seed), t = tezgah(w, q);
    assert.equal(new Set(t.map((m) => m.k)).size, 3);
    for (const m of t) assert.ok(m.ilk > m.dip * 1.3 && m.dip >= worth(m.k, m.cond, m.flaw) * 0.76, `${m.k} ${m.ilk} ${m.dip}`);
    // somebody who does everything right: looks, asks for half as long as it goes, walks away once, then buys
    oyunAct(w, q, "seca", null);
    oyunAct(w, q, "elle", null);
    for (let i = 0; i < 6 && ids(w, q).includes("yari") && (w.player.pazarlik?.sabir ?? 0) > 1; i++) oyunAct(w, q, "yari", null);
    if (ids(w, q).includes("kusur")) oyunAct(w, q, "kusur", null);
    if (!w.player.pazarlik) continue;
    const e = w.player.elden, once = w.player.money + w.player.fin.bank, iste = w.player.pazarlik.iste, m = t[0];
    assert.ok(iste >= m.dip);
    const soz = oyunAct(w, q, "al", null);
    if (soz === CARSI.yer) continue;
    assert.ok(Math.abs(once - w.player.money - w.player.fin.bank - iste) < 0.02);
    const mal = e.items.at(-1)!;
    assert.equal(mal.k, m.k);
    assert.deepEqual(ids(w, q), [], "once a day");
    kar += askFor(mal, 0.85) - iste;
    n++;
  }
  assert.ok(n > 60);
  assert.ok(kar / n < 60, `what a good haggler could make of it: ${(kar / n).toFixed(0)} a day`);
});

test("the bazaar: patience runs out, and whoever walks away is called back once, or not", () => {
  const q = yer("carsi");
  let geri = 0, git_ = 0, kustu = 0;
  for (let seed = 1; seed <= 60; seed++) {
    const w = hayat(seed);
    oyunAct(w, q, "secb", null);
    const a = w.player.pazarlik!.iste, s = oyunAct(w, q, "yuru", null);
    if (w.player.pazarlik) {
      geri++;
      assert.ok(w.player.pazarlik.iste < a && s.includes("₺"));
      oyunAct(w, q, "yuru", null);
      assert.ok(!w.player.pazarlik, "once");
    } else git_++;
    const v = hayat(seed + 500);
    v.player.rpg.attr.karizma = 1;
    oyunAct(v, q, "secc", null);
    for (let i = 0; i < 12 && v.player.pazarlik && ids(v, q).includes("yari"); i++) if (oyunAct(v, q, "yari", null).endsWith(CARSI.kustu)) kustu++;
  }
  assert.ok(geri > 20 && git_ > 5 && kustu > 5, `${geri} ${git_} ${kustu}`);
});

test("up the Bosporus: one more thing to see on every trip, twenty in all, and none when the lodos blows", () => {
  const q = yer("vapurturu"), w = hayat(7);
  let gun = dayOf(minuteOf(w)), gezi = 0;
  for (let i = 0; i < 120 && gezi < 21; i++) {
    git(w, ++gun, hm(12));
    w.player.energy = 90;
    if (lodos(w, gun)) {
      assert.ok(!ids(w, q).includes("avrupa"));
      continue;
    }
    const soz = oyunAct(w, q, gezi % 2 ? "avrupa" : "anadolu", null);
    gezi++;
    if (gezi <= 19) assert.ok([...BOGAZ.avrupa, ...BOGAZ.anadolu].some((b) => soz === `${b[0]}. ${b[1]}`), soz);
    if (gezi === 20) assert.ok(soz.endsWith(TUR.defter));
    if (gezi === 21) assert.equal(soz, TUR.bitti);
    assert.ok(!ids(w, q).includes("avrupa"), "once a day");
  }
  assert.equal(gezi, 21);
});

test("the Golden Horn has a boat of its own, with a book of its own; it is not the one up the Bosporus", () => {
  const q = yer("vapurturu"), w = hayat(8);
  gec(w, "balat");
  let gun = dayOf(minuteOf(w)), gezi = 0;
  for (let i = 0; i < 80 && gezi <= HATLAR.halic.yer.length; i++) {
    git(w, ++gun, hm(12));
    Object.assign(w.player, { energy: 90, held: null, sleepUntil: 0 });
    if (lodos(w, gun)) continue;
    assert.deepEqual(ids(w, q), ["hat"]);
    assert.equal(oyunAct(w, q, "avrupa", null), "");
    const soz = oyunAct(w, q, "hat", null);
    gezi++;
    if (gezi < HATLAR.halic.yer.length) assert.ok(HATLAR.halic.yer.some((b) => soz === `${b[0]}. ${b[1]}`), soz);
    if (gezi === HATLAR.halic.yer.length) assert.ok(soz.endsWith(HATLAR.halic.defter));
    if (gezi > HATLAR.halic.yer.length) assert.equal(soz, HATLAR.halic.bitti);
  }
  assert.equal(gezi, HATLAR.halic.yer.length + 1);
});

test("a home match every other weekend from August to May; it ends as it ends, whoever watches", () => {
  const w = hayat(5), from = dayOf(minuteOf(w));
  let n = 0, g = 0, m = 0;
  for (let i = 0; i < 730; i++) {
    const s = macOf(w, "besiktas", from + i);
    if (!s) continue;
    n++;
    assert.ok([5, 6].includes(dowOf(s.gun * DAY)) && ![6, 7].includes(dateOf(s.gun * DAY).mo));
    assert.deepEqual(macOf(w, "besiktas", from + i), s);
    assert.ok(s.biz >= 0 && s.biz <= 5 && s.onlar >= 0 && s.onlar <= 5);
    if (s.biz > s.onlar) g++;
    if (s.biz < s.onlar) m++;
  }
  assert.ok(n >= 40 && n <= 46, `${n} in two years`);
  assert.ok(g > m && m > 4, `${g} won, ${m} lost of ${n}`);
  assert.equal(macOf(w, "cankaya", from), null);
  assert.ok(RAKIPLER.length >= 8 && MAHALLELER.length >= 6 && Object.keys(TAKIM).length === 4);
});

test("in the stand: a ticket or a seat for the season, a voice, the way out; and a name for luck", () => {
  const w = hayat(5);
  let s = siradaki(w, "besiktas")!, gordu = 0;
  while (gordu < 8) {
    git(w, s.gun, hm(18, 30));
    w.player.energy = 90;
    w.player.money = 5000;
    const acik = tribunGrup(w, "besiktas").flatMap((g) => g.actions).filter((a) => !a.off).map((a) => a.id);
    assert.ok(acik.includes("mac") && acik.includes("kofte"));
    const once = w.player.money, soz = tribunAct(w, "mac", 0.9, "besiktas");
    assert.ok(soz.startsWith(`${s.biz}–${s.onlar}, `));
    assert.ok(once - w.player.money <= 45);
    assert.match(tribunAct(w, "mac", 0.9, "besiktas"), /gördün/);
    assert.ok(tribunAct(w, ["yokus", "bekle", "laf"][gordu % 3], null, "besiktas").length > 20);
    assert.equal(tribunAct(w, "yokus", null, "besiktas"), "");
    gordu++;
    if (gordu === 1) {
      assert.equal(tribunAct(w, "kombine", null, "besiktas"), MAC.kombine);
      assert.ok(tribunGrup(w, "besiktas").every((g) => g.title !== "Gişe"));
    }
    git(w, s.gun + 1, hm(9));
    s = siradaki(w, "besiktas")!;
  }
  assert.equal(w.player.tribun!.besiktas.son.length, 8);
  w.player.tribun!.besiktas.son = "gmmm";
  assert.equal(ugur(w, "besiktas"), -1);
  w.player.tribun!.besiktas.son = "mggg";
  assert.equal(ugur(w, "besiktas"), 1);
  assert.deepEqual(decodeSave(encodeSave(w)).player.tribun, w.player.tribun);
});

test("Daramcık has an eleven of its own, on its pitch, for nothing", () => {
  const w = hayat(5), s = siradaki(w, "daramcik")!;
  git(w, s.gun, hm(18, 40));
  const v = serviceView(w, "halisaha");
  assert.ok(v.groups.some((g) => g.title === "Mahallenin takımı"));
  const once = w.player.money;
  assert.ok(serviceAct(w, "halisaha", "tk:maczar", 0).startsWith(`${s.biz}–${s.onlar}, `));
  assert.equal(w.player.money, once);
});

test("the paddock: whoever knows how to look sees the likeliest one; one's own horse is known by its name", () => {
  const q = yer("hipodrom"), w = hayat(9);
  gec(w, "buca");
  w.player.rpg.attr.zihin = 10;
  assert.ok(ids(w, q).includes("padok") && ids(w, q).includes("go:ganyan"));
  assert.match(oyunAct(w, q, "padok", null), /^🎲 (Tuttu|Tutmadı)\. /);
  assert.ok(!ids(w, q).includes("padok"));
  w.player.ozel = [{ id: "buc.mulk", semt: "buca", al: 0, odendi: 1, hal: 80, usta: 3, kasa: 0, hafta: 0, emek: 0, toplam: 0 }];
  git(w, dayOf(minuteOf(w)), hm(14));
  assert.equal(oyunAct(w, q, "padok", null), PADOK.gec);
  assert.ok(fromPurse(w, 1));
});

test("Daramcık has all of it as well: the boat at its own pier, a blanket of antiques on Sundays, the table in the coffee house", () => {
  const w = hayat(11), gun = (n: number, tod: number): void => {
    let g = dayOf(minuteOf(w)) + 1;
    while (dowOf(g * DAY) !== n) g++;
    git(w, g, tod);
    Object.assign(w.player, { held: null, sleepUntil: 0, energy: 90 });
  };
  gun(6, hm(13));
  assert.ok(serviceView(w, "hurda").groups.flatMap((g) => g.actions.map((a) => a.id)).includes("bit:seca"));
  assert.ok(Object.values(ESYA).includes(serviceAct(w, "hurda", "bit:seca", 0)));
  assert.ok(serviceView(w, "hurda").groups.flatMap((g) => g.actions.map((a) => a.id)).includes("bit:yuru"));
  gun(2, hm(13));
  assert.ok(!serviceView(w, "hurda").groups.some((g) => g.actions.some((a) => a.id.startsWith("bit:"))), "only on Sundays");
  for (let i = 0; i < 9 && lodos(w, dayOf(minuteOf(w))); i++) gun(i % 7, hm(13));
  const k = kapilarOf("daramcik").find((q) => q.tur === "iskele")!;
  Object.assign(w.player, { x: k.x, y: k.y });
  assert.ok(kapiView(w).groups.flatMap((g) => g.actions.map((a) => a.id)).includes("tur:avrupa"));
  const soz = kapiAct(w, "tur:avrupa");
  assert.ok(BOGAZ.avrupa.some((b) => soz.includes(b[1])), soz);
  assert.equal(w.player.held, "semt");
});

test("Warsaw has its own: a yard to haggle in, a boat from May to September, and two neons in every quarter after dark", async () => {
  const l = [...Object.values(ESYA_PL), ...Object.values(CARSI_PL).flat(), WISLA.not, WISLA.bitti, WISLA.defter, ...WISLA.yer.map((b) => b[1]), ...Object.values(NEON).flatMap((q) => q.isik.map((b) => b[1])), ...Object.values(AV).filter((t): t is string => typeof t === "string" && t.length > 20)];
  assert.equal(new Set(l).size, l.length);
  for (const t of l) assert.ok(t.length >= 18 && t.length <= 190 && !/undefined|"/.test(t), t);
  for (const k in ESYA_PL) assert.ok(GOODS[k], k);
  const w = hayat(4), p = w.player;
  p.yol = { ...(p.yol ?? ({} as never)), pas: 1e9, vize: 1e9 } as never;
  const iste = (semt: string, id: string): Mekan => semtOf(semt)!.mekanlar!.find((q) => q.id === id)!;
  for (const s of Object.keys(NEON)) await semtiGetir(s);
  // the neons: none by day, one a night, all fourteen of them in fourteen nights and a word at the end
  let gun = dayOf(minuteOf(w)), son = "";
  for (let tur = 0; tur < 2; tur++) for (const s of Object.keys(NEON)) {
    gec(w, s);
    const q = iste(s, NEON[s].yer);
    assert.ok(q, s);
    git(w, ++gun, hm(12));
    Object.assign(p, { energy: 90, held: null, sleepUntil: 0 });
    assert.ok(!ids(w, q).includes("neon"), "by day it is a pipe");
    git(w, gun, hm(22, 30));
    assert.deepEqual(ids(w, q), ["neon"], s);
    son = oyunAct(w, q, "neon", null);
    assert.ok(NEON[s].isik.some((b) => son.startsWith(`${b[0]}. `)), son);
    assert.ok(!ids(w, q).includes("neon"), "one a night");
  }
  assert.ok(son.endsWith(AV.defter));
  // the boat, and the carriages that are not those of the islands
  gec(w, "staremiasto");
  const gemi = iste("staremiasto", "stm.wisla"), fayton = iste("staremiasto", "stm.gezinti");
  assert.deepEqual(oyunGrup(w, fayton), []);
  let gezi = 0;
  for (let i = 0; i < 370 && gezi <= WISLA.yer.length; i++) {
    git(w, ++gun, hm(12));
    Object.assign(p, { energy: 90, held: null, sleepUntil: 0, money: 9000 });
    const yaz = [5, 6, 7, 8, 9].includes(dateOf(gun * DAY).mo);
    assert.equal(ids(w, gemi).includes("hat"), yaz);
    if (yaz) son = (gezi++, oyunAct(w, gemi, "hat", null));
  }
  assert.equal(son, WISLA.bitti);
  // the yard: other words, the same rules
  gec(w, "praga");
  const avlu = iste("praga", "prg.tezgah");
  Object.assign(p, { held: null, sleepUntil: 0, energy: 90 });
  assert.equal(new Set(tezgah(w, avlu).map((m) => m.k)).size, 3);
  assert.ok(tezgah(w, avlu).every((m) => ESYA_PL[m.k]));
  assert.ok(Object.values(ESYA_PL).includes(oyunAct(w, avlu, "seca", null)));
  assert.match(oyunAct(w, avlu, "al", null), /Elden sayfasında/);
  assert.deepEqual(ids(w, avlu), []);
  assert.deepEqual(decodeSave(encodeSave(w))!.player.done, p.done);
});
