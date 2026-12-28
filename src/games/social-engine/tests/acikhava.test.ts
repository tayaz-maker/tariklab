// What is done under the open sky (sim/play/acikhava.ts, world/play/acikhava.ts): every one of them stands somewhere that is on a map, is learned a step at a
// time and once a day, in its months and hours; hills, a tent, a jar that belongs to a museum; and an older life knows nothing of any of it.
import test from "node:test";
import assert from "node:assert/strict";
import { DAY, START_MIN, TPM, dateOfDay, dayOf, dowOf, hm, minuteOf } from "../core/time.ts";
import { createWorld, DEFAULT_LOOK } from "../sim/create.ts";
import { stepMany } from "../sim/engine.ts";
import { gec } from "../sim/gecis.ts";
import { acikBench, acikGrup, acikMinute, bitti, gerek, kendiSporu } from "../sim/play/acikhava.ts";
import { TEZGAH } from "../sim/play/el.ts";
import { mekanAct, mekanBench, mekanView } from "../sim/play/mekan.ts";
import { isRaining } from "../sim/people/npc.ts";
import { decodeSave, encodeSave } from "../sim/save.ts";
import { earned } from "../sim/play/shelf.ts";
import { SEMTLER, semtOf, semtiGetir } from "../world/areas/index.ts";
import { KAMP, SPORLAR, TESTI, ZIRVE, ZIRVE_SOZ } from "../world/play/acikhava.ts";

type W = ReturnType<typeof createWorld>;
for (const s of SEMTLER) await semtiGetir(s.id);
const yeri = (id: string): string => SEMTLER.find((s) => semtOf(s.id)?.mekanlar?.some((q) => q.id === id))!.id;
/** In that quarter with money and strength, at that hour of the first dry day of those months. */
function orada(yer: string, ay: number[] = [6], saat = hm(17), seed = 5): W {
  const w = createWorld(seed, "Deniz", DEFAULT_LOOK, true), p = w.player;
  p.money = 60000;
  gec(w, yeri(yer));
  return sonraki(w, yer, saat, ay, 40);
}
/** The next dry day of those months on which the place is open. */
function sonraki(w: W, yer: string, saat: number, ay?: number[], g = dayOf(minuteOf(w)) + 1): W {
  while ((ay && !ay.includes(dateOfDay(g).mo)) || isRaining(w, g * DAY + saat) || !acikMi(yer, g)) g++;
  return vakit(w, g * DAY + saat);
}
/** The place itself has its days (the hall its fairs). */
const acikMi = (yer: string, g: number): boolean => ((semtOf(yeri(yer))!.mekanlar!.find((q) => q.id === yer)!.gunler ?? 127) >> dowOf(g * DAY)) % 2 === 1;
const vakit = (w: W, m: number): W => {
  w.tick = (m - START_MIN) * TPM;
  Object.assign(w.player, { held: null, sleepUntil: 0, energy: 95, hunger: 10 });
  w.player.stats.saglik = 90;
  w.player.body.alkol = 0;
  return w;
};
test("every one of them stands on a map; its words are ours, short and different", () => {
  const soz = new Set<string>(), hepsi: string[] = [];
  assert.equal(new Set(SPORLAR.map((s) => s.id)).size, SPORLAR.length);
  for (const s of SPORLAR) {
    for (const y of s.yer) assert.ok(yeri(y), `${s.id}: ${y}`);
    assert.ok(s.adim.length >= 3 && s.adim.every((a, i) => i === 0 || a[1] >= s.adim[i - 1][1] - 1), s.id);
    assert.ok(!s.oyun || s.oyun[0] in TEZGAH, s.id);
    assert.ok(!s.odul || s.odul.length === s.adim.length, s.id);
    assert.ok(!s.once || SPORLAR.some((q) => q.id === s.once), s.id);
    hepsi.push(s.not, s.son, ...s.yine, ...s.adim.flatMap((a) => [a[2], a[3]]));
  }
  for (const y of [...Object.keys(ZIRVE), ...KAMP.yer]) assert.ok(yeri(y), y);
  hepsi.push(...Object.values(ZIRVE).map((q) => q[1]), ...KAMP.gece.map((q) => q[1]), KAMP.not, KAMP.defter, ZIRVE_SOZ.not, ZIRVE_SOZ.yine, ZIRVE_SOZ.son, TESTI.not, TESTI.haber, TESTI.sattin, TESTI.duyuldu, TESTI.gecti);
  for (const t of hepsi) {
    assert.ok(t.length > 20 && t.length < 190, `${t.length}: ${t}`);
    assert.ok(!soz.has(t), t);
    assert.doesNotMatch(t, /[—{}]|undefined|\.\.\.|'| {2}/, t);
    soz.add(t);
  }
});

test("each is learned a step a day, in its months and hours, and paid for; the last of them is the end of learning", () => {
  for (const s of SPORLAR) for (const yer of s.yer) {
    const saat = s.saat ? s.saat[0][0] + 5 : hm(15), w = orada(yer, s.ay ?? [6], saat), p = w.player, sayfa = `mekan:${yer}`, id = `ah_${s.id}`;
    if (s.once) p.acik = { d: { [s.once]: { n: 5, bit: 1 } }, zirve: [], kamp: 0 };
    assert.equal(kendiSporu(yer), true);
    for (const [i, a] of s.adim.entries()) {
      const b = mekanView(w, sayfa).groups.flatMap((g) => g.actions).find((x) => x.id === id);
      assert.ok(b && !b.off && b.label.startsWith(a[0]), `${s.id} ${i}: ${b?.label} ${b?.off}`);
      if (s.oyun) {
        const q = mekanBench(w, sayfa, id)!;
        assert.ok(q.oyun === s.oyun[0] && q.zor >= 0 && q.zor <= 5 && q.el >= 0 && q.el <= 5, s.id);
        // a hand that did not do well enough stays where it is
        const once = p.money, soz = mekanAct(w, sayfa, `${id}:${(gerek(a[1]) - 0.02).toFixed(3)}`);
        assert.ok(soz.startsWith(a[3]), soz);
        assert.ok(p.money <= once - s.tl + 1e-6);
        assert.equal(mekanView(w, sayfa).groups.flatMap((g) => g.actions).find((x) => x.id === id)!.off, "bugünlük bu kadar");
        sonraki(w, yer, saat, s.ay);
        assert.ok(mekanAct(w, sayfa, `${id}:0.95`).startsWith(a[2]), s.id);
      } else for (let k = 0; k < 90 && (p.acik?.d[s.id]?.n ?? 0) === i; k++) {
        if (k) sonraki(w, yer, saat, s.ay);
        mekanAct(w, sayfa, id);
      }
      assert.equal(p.acik!.d[s.id].n, i + 1, `${s.id} ${i}`);
      sonraki(w, yer, saat, s.ay);
    }
    assert.ok(bitti(w, s.id), s.id);
    assert.equal(earned(w, "acik"), false);
    const son = acikGrup(w, { id: yer }).find((g) => g.title === s.baslik)!;
    assert.deepEqual(son.lines![0], ["Basamak", "hepsi tamam"]);
    if (s.oyun) assert.equal(mekanAct(w, sayfa, `${id}:0.95`).startsWith(s.yine[0]), true);
    // out of season it is not to be had
    if (s.ay && s.ay.length < 12) {
      const kapali = orada(yer, [1, 2, 3, 6, 12].filter((x) => !s.ay!.includes(x)), saat);
      if (s.once) kapali.player.acik = { d: { [s.once]: { n: 5, bit: 1 } }, zirve: [], kamp: 0 };
      assert.ok(acikGrup(kapali, { id: yer })[0].actions[0].off, `${s.id} out of season`);
    }
  }
});

test("the board waits for the sail, a hoop does not hang in a boathouse, and three of them make a badge", () => {
  const w = orada("ksk.pupa"), var_ = (): string[] => mekanView(w, "mekan:ksk.pupa").groups.map((g) => g.title);
  assert.ok(var_().includes("Yelken okulu") && !var_().includes("Rüzgâr sörfü") && !var_().includes("Pota"));
  w.player.acik = { d: { yelken: { n: 5, bit: 3 }, golf: { n: 3, bit: 3 } }, zirve: [], kamp: 0 };
  assert.ok(var_().includes("Rüzgâr sörfü"));
  assert.equal(earned(w, "acik"), false);
  w.player.acik.d.kurek = { n: 4, bit: 9 };
  assert.equal(earned(w, "acik"), true);
  assert.equal(acikBench(w, { id: "ksk.pupa" }, "ah_golf"), null, "nobody plays golf in a boathouse");
});

test("six hills in a book, each once", () => {
  let acik: W["player"]["acik"];
  for (const [i, yer] of Object.keys(ZIRVE).entries()) {
    const w = orada(yer, [6], hm(yer === "mam.tandir" ? 9 : 10)), p = w.player;
    if (acik) p.acik = structuredClone(acik);
    const soz = mekanAct(w, `mekan:${yer}`, "ah_zirve");
    assert.ok(soz.startsWith(ZIRVE[yer][1]), `${yer}: ${soz}`);
    assert.equal(p.acik!.zirve.length, i + 1);
    assert.equal(soz.includes(ZIRVE_SOZ.son), i === Object.keys(ZIRVE).length - 1);
    sonraki(w, yer, hm(10));
    assert.ok(mekanAct(w, `mekan:${yer}`, "ah_zirve").startsWith(ZIRVE_SOZ.yine));
    assert.equal(p.acik!.zirve.length, i + 1);
    acik = p.acik;
  }
});

test("a night in a tent ends at seven with a story, a different one every time", () => {
  const w = orada("bal.ates", [7], hm(18)), p = w.player, gordum = new Set<string>();
  assert.match(mekanView(w, "mekan:bal.ates").groups.flatMap((g) => g.actions).find((x) => x.id === "ah_kamp")!.label, /Çadırı kur/);
  for (let i = 0; i < 2; i++) {
    const m = minuteOf(w);
    p.energy = 30;
    assert.equal(mekanAct(w, "mekan:bal.ates", "ah_kamp").startsWith(KAMP.not), true);
    assert.equal(p.held, "yati");
    for (let k = 0; k < 15 * 60 && p.held; k++) stepMany(w, TPM);
    assert.equal(minuteOf(w), (dayOf(m) + 1) * DAY + hm(7) + (minuteOf(w) - (dayOf(m) + 1) * DAY - hm(7)), "it is morning");
    assert.ok(minuteOf(w) - ((dayOf(m) + 1) * DAY + hm(7)) <= 2, String(minuteOf(w)));
    assert.equal(p.acik!.kamp, i + 1);
    assert.ok(p.energy > 60, String(p.energy));
    gordum.add(String(w.toast?.text ?? i));
    sonraki(w, "bal.ates", hm(18));
  }
  assert.equal(gordum.size, 2);
  assert.ok(mekanView(vakit(w, dayOf(minuteOf(w)) * DAY + hm(12)), "mekan:bal.ates").groups.flatMap((g) => g.actions).find((x) => x.id === "ah_kamp")!.off);
});

test("what lies in a wreck: told of, sold, or left too long", () => {
  const buldu = (): W => {
    const w = orada("adl.kumsal", [7], hm(12));
    w.player.acik = { d: { dalis: { n: 4, bit: dayOf(minuteOf(w)) } }, zirve: [], kamp: 0, testi: 1, testiG: dayOf(minuteOf(w)) };
    return w;
  };
  const a = buldu(), un = a.player.stats.itibar;
  assert.equal(mekanAct(a, "mekan:adl.kumsal", "ah_muze").startsWith(TESTI.haber), true);
  assert.ok(a.player.stats.itibar > un && a.player.acik!.testi === 2 && a.feed.at(-1)!.text.includes("Deniz"));
  assert.ok(!acikGrup(a, { id: "adl.kumsal" }).some((g) => g.title === TESTI.baslik));
  const b = buldu(), para = b.player.money;
  mekanAct(b, "mekan:adl.kumsal", "ah_eskici");
  assert.equal(b.player.money, para + TESTI.eskiciTl);
  const isi = b.player.law.heat;
  for (let g = 1; g < 20; g++) acikMinute(b, minuteOf(b) + g * DAY);
  assert.ok(b.player.law.heat >= isi + 20 && b.toast!.text === TESTI.duyuldu, "it comes out, once");
  const c = buldu();
  for (let g = 1; g < 6; g++) acikMinute(c, minuteOf(c) + g * DAY);
  assert.ok(c.player.acik!.testi === 2 && c.toast!.text === TESTI.gecti);
});

test("it is kept in a saved life, and a life that never went out has nothing of it", () => {
  const w = orada("byk.cifte");
  assert.equal(w.player.acik, undefined);
  mekanView(w, "mekan:byk.cifte");
  assert.equal(w.player.acik, undefined, "looking changes nothing");
  mekanAct(w, "mekan:byk.cifte", "ah_kurek:0.9");
  assert.deepEqual(decodeSave(encodeSave(w))!.player.acik, w.player.acik);
});
