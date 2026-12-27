// The quarters where the street settles its own affairs (sim/crime/racon.ts): what is brought to the table, what it does to the tension between the two
// sides, and that nothing of it is free.
import test from "node:test";
import assert from "node:assert/strict";
import { dayOf, hm, minuteOf, todOf, TPM } from "../core/time.ts";
import type { World } from "../core/types.ts";
import { createWorld } from "../sim/create.ts";
import { gec } from "../sim/gecis.ts";
import { decodeSave, encodeSave } from "../sim/save.ts";
import { gerilim, raconAct, raconGrup, raconKavga, raconMinute, raconu, uzakta } from "../sim/crime/racon.ts";
import { yerkoseAct, yerkoseView } from "../sim/crime/yerkose.ts";
import { serviceAct, serviceView } from "../sim/services.ts";
import { semtOf, semtiGetir } from "../world/areas/index.ts";
import { ALACAK, BORCLU, HABER, HABER_YOL, MESELE, RACON, RAKIP, YOL } from "../world/crime/racon.ts";

for (const id of ["ulus", "mamak", "karabaglar", "cankaya", "kadikoy"]) await semtiGetir(id);
function aksam(seed = 4, semt = "ulus", tod = hm(20, 30)): World {
  const w = createWorld(seed);
  while (todOf(minuteOf(w)) !== tod) w.tick += TPM;
  gec(w, semt);
  w.player.energy = 90;
  w.player.money = 4000;
  return w;
}
const ids = (w: World): string[] => raconGrup(w).flatMap((g) => g.actions).filter((a) => !a.off).map((a) => a.id);
const gunSonra = (w: World, n: number): void => void (w.tick += n * 1440 * TPM);

test("it is said well: no word twice, none too long, nothing that teaches anything", () => {
  const l = [...MESELE.flatMap((s) => [s.soz, ...s.olur]), ...YOL.flatMap((y) => y.olmaz), ...HABER, ...Object.values(HABER_YOL).flatMap((h) => h.soz), ...BORCLU.map((b) => b.soz), ...ALACAK.sure.soz, ...ALACAK.iste.tuttu, ...ALACAK.iste.olmadi, ...ALACAK.ode.soz, ...ALACAK.don.soz, ...RACON.dinle, ...RACON.araya, ...RACON.arayaOlmaz];
  assert.equal(new Set(l).size, l.length);
  for (const t of l) assert.ok(t.length >= 20 && t.length <= 170 && !/undefined|"/.test(t), t);
  assert.ok(MESELE.length >= 12 && new Set(MESELE.map((s) => s.id)).size === MESELE.length);
  for (const id in RAKIP) if (semtOf(id)) assert.notEqual(RAKIP[id].tayfa, semtOf(id)!.kose!.tayfa);
});

test("only where the street is like that, and only as far as one's name goes", () => {
  const w = aksam(4, "cankaya");
  assert.deepEqual(raconGrup(w), []);
  gec(w, "kadikoy");
  assert.deepEqual(raconGrup(w), []);
  gec(w, "daramcik"); // (at home there is everything: its two crews have a table in the coffee house)
  assert.ok(raconGrup(w).length > 0);
  const u = aksam();
  u.player.law.racon = 0;
  assert.ok(ids(u).includes("rc:dinle") && !ids(u).some((k) => k.startsWith("rc:yol")));
  u.player.law.racon = 20;
  assert.ok(ids(u).filter((k) => k.startsWith("rc:yol")).length === 3);
  assert.ok(serviceView(u, "yerkose").groups.some((g) => g.title === "Masadaki mesele"));
  const gunduz = aksam(4, "ulus", hm(11));
  assert.ok(!yerkoseView(gunduz).groups.some((g) => g.title === "Masadaki mesele"));
  assert.match(yerkoseAct(gunduz, "rc:dinle"), /kimse yok/);
});

test("a matter is settled once, and the tension goes the way one has settled it", () => {
  let cay = 0, masa = 0;
  for (let seed = 1; seed <= 30; seed++) for (const [yol, v] of [["cay", 1], ["masa", 0]] as const) {
    const w = aksam(seed), once = (w.player.law.racon = 20, gerilim(w));
    const soz = serviceAct(w, "yerkose", `rc:yol:${yol}`, 0);
    assert.match(soz, /^🎲 (Tuttu|Tutmadı)\. ./);
    const fark = gerilim(w) - once;
    if (v) cay += fark;
    else masa += fark;
    assert.ok(!ids(w).some((k) => k.startsWith("rc:yol")), "not twice over the same");
    gunSonra(w, 2);
    assert.ok(ids(w).some((k) => k.startsWith("rc:yol")), "another by the day after tomorrow");
  }
  assert.ok(cay < masa && cay < 0, "tea does more for the peace than the flat of a hand");
});

test("a word carried as it was, softened, or with something added", () => {
  const son = (v: string): { g: number; isi: number } => {
    let g = 0, isi = 0;
    for (let seed = 1; seed <= 12; seed++) {
      const w = aksam(seed);
      w.player.law.racon = 20;
      const [g0, i0] = [gerilim(w), w.player.law.heat];
      assert.ok(raconAct(w, `rc:haber:${v}`).length > 20);
      g += gerilim(w) - g0;
      isi += w.player.law.heat - i0;
      assert.equal(raconAct(w, `rc:haber:${v}`), "", "one a day");
    }
    return { g, isi };
  };
  const [a, y, s] = ["aynen", "yumusak", "sert"].map(son);
  assert.ok(y.g < a.g && a.g < s.g && y.g < 0 && s.g > 0);
  assert.ok(s.isi > 0 && y.isi === 0);
});

test("what is owed: it can be paid, put off, lied about; asking loud brings the police nearer, and shames whoever has nothing to give", () => {
  let var_ = 0, yok = 0;
  for (let seed = 1; seed <= 40; seed++) {
    const w = aksam(seed);
    w.player.law.racon = 20;
    gunSonra(w, seed);
    const b = BORCLU.find((q) => raconGrup(w).some((g) => g.note?.startsWith(q.ad)))!, p = w.player, [i0, h0, m0] = [p.stats.itibar, p.law.heat, p.money];
    assert.ok(raconAct(w, "rc:alacak:iste").length > 20);
    assert.ok(p.law.heat > h0);
    if (b.var) var_ += p.money - m0;
    else {
      yok++;
      assert.equal(p.money, m0, "nothing comes of nothing");
      assert.ok(p.stats.itibar < i0);
    }
  }
  assert.ok(var_ > 0 && yok > 3);
  const w = aksam(3);
  w.player.law.racon = 20;
  const [c, v] = [w.player.money, w.player.stats.maneviyat];
  assert.ok(raconAct(w, "rc:alacak:ode").length > 20);
  assert.ok(w.player.money < c && w.player.stats.maneviyat > v);
});

test("on the night they mean to meet: in the middle, at somebody's side, or at home with the light out", () => {
  let tuttu = 0;
  for (let seed = 1; seed <= 40; seed++) {
    const w = aksam(seed);
    w.player.law.racon = 45;
    w.player.racon = { ulus: { ger: 80, b: 0, n: 1, gece: dayOf(minuteOf(w)) } };
    assert.ok(ids(w).includes("rc:araya"));
    const s0 = w.player.stats.saglik, soz = raconAct(w, "rc:araya");
    if (soz.startsWith("🎲 Tuttu")) {
      tuttu++;
      assert.ok(gerilim(w) < 50);
    } else assert.ok(w.player.stats.saglik < s0, "it costs a brow");
    assert.ok(!ids(w).includes("rc:araya"));
  }
  assert.ok(tuttu > 4 && tuttu < 36, String(tuttu));
  const w = aksam(6);
  w.player.racon = { ulus: { ger: 80, b: 0, n: 1, gece: dayOf(minuteOf(w)) } };
  raconAct(w, "rc:yan:b");
  assert.ok(w.fight && w.fight.why === "yer" && w.fight.name === semtOf("ulus")!.kose!.reis);
  w.fight = null;
  const h = w.player.law.heat;
  assert.equal(raconKavga(w, "yendi"), RACON.kazandin);
  assert.ok(w.player.law.heat > h && raconu(w)!.b > 0 && w.player.kose!.ulus.rel < 0);
  assert.equal(raconKavga(w, "yendi"), "", "asked once");
});

test("by itself: it drifts, it comes to a head now and then, and it passes; and one can keep out of it", () => {
  const w = aksam(9);
  w.player.law.racon = 20;
  raconAct(w, "rc:yol:cay");
  let gece = 0;
  for (let i = 0; i < 200; i++) for (const t of [hm(12), hm(4)]) {
    while (todOf(minuteOf(w)) !== t) w.tick += TPM;
    raconMinute(w, minuteOf(w));
    if (t === hm(12) && raconu(w)!.gece !== undefined) gece++;
    assert.ok(raconu(w)!.ger >= 0 && raconu(w)!.ger <= 100);
    w.tick += TPM;
  }
  assert.ok(gece >= 0 && gece < 30, `${gece} nights in 200 days`);
  raconu(w)!.n = 5;
  while (todOf(minuteOf(w)) !== hm(21)) w.tick += TPM;
  assert.ok(ids(w).includes("rc:cik"));
  assert.equal(raconAct(w, "rc:cik"), RACON.cik);
  assert.ok(uzakta(w) && ids(w).length === 0);
  gunSonra(w, 31);
  assert.ok(!uzakta(w) && ids(w).length > 0);
  assert.deepEqual(decodeSave(encodeSave(w)).player.racon, w.player.racon);
  assert.ok(!createWorld(1).player.racon);
});

test("Daramcık has a table of its own, in the coffee house of an evening, between the two crews it has always had", () => {
  const w = createWorld(9);
  while (todOf(minuteOf(w)) !== hm(12)) w.tick += TPM;
  Object.assign(w.player, { energy: 90, money: 4000 });
  const kahve = (): string[] => serviceView(w, "kahve").groups.flatMap((g) => g.actions.map((a) => a.id)).filter((id) => id.startsWith("rc:"));
  assert.deepEqual(kahve(), [], "not at noon");
  while (todOf(minuteOf(w)) !== hm(20)) w.tick += TPM;
  assert.ok(kahve().includes("rc:dinle"));
  assert.ok(RACON.dinle.includes(serviceAct(w, "kahve", "rc:dinle", 0)));
  w.player.law.racon = 30;
  Object.assign(w.player, { held: null, sleepUntil: 0 });
  const once = raconu(w)!.n;
  assert.match(serviceAct(w, "kahve", "rc:yol:cay", 0), /^🎲/);
  assert.equal(raconu(w)!.n, once + 1);
  assert.ok(raconGrup(w)[0].lines!.some(([, v]) => v.includes("Ketenciler") && v.includes("Bulutlar")));
});
