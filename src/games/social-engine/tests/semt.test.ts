// The twelve names of the district that are not houses to live in (world/street/semt.ts, sim/street/semt.ts): that each is a real place on the ground, with a
// board, an address, a name on the map and in somebody's mouth; that one can walk there; that each takes something and leaves something in more
// than one other corner of a life; and that none of the old places has gone.
import test from "node:test";
import assert from "node:assert/strict";
import type { World } from "../core/types.ts";
import { DAY, TPM, dayOf, hm, minuteOf } from "../core/time.ts";
import { momentAct, momentView, quietWay } from "../sim/work/career.ts";
import { createWorld } from "../sim/create.ts";
import { step } from "../sim/engine.ts";
import { findPath } from "../sim/path.ts";
import { findTarget, interact, talkChoose } from "../sim/player.ts";
import { serviceAct, serviceView } from "../sim/services.ts";
import { UCRET, semtSoz } from "../sim/street/semt.ts";
import { saatOf, takili } from "../sim/body/saat.ts";
import { ADRES, AGIZ, SOZ } from "../world/street/semt.ts";
import { LEVHA } from "../render/yer.ts";
import { STYLES } from "../render/buildings.ts";
import { PEOPLE } from "../world/people.ts";
import { BUILDINGS, REAR, SERVICES, areaName, blockAt, isOpen } from "../world/map.ts";

/** The owner's twelve, the way they are written on a board. */
const ADLAR = ["Amhane", "Sokhane", "Sokkum", "Amvere", "Amcıklı", "Amağacı", "Amgülü", "Amıvar", "Amısulu", "Ampınar", "Sikkale", "Kangele"];
const DOORS = ["sokhane", "amhane", "cicekci", "cesme", "agac", "amivar", "sikkale", "kangele", "motor"];
/** Where one stands on ground that has a name but no door. */
const GROUND: Record<string, [number, number]> = { "Sokkum Sokak": [43.5, 6.5], "Amvere Çıkmazı": [49.5, 6.5], "Amcıklı Yokuşu": [119, 18.5], "Amısulu Parkı": [53.5, 22.5], "Amağacı Çay Bahçesi": [110.5, 23.5], "Kangele İskelesi": [99, 30.5], Sikkale: [114, 30.5] };

function life(seed = 5, day = 66, tod = hm(12)): World {
  const w = createWorld(seed, "Deniz", undefined, true, { origin: "ogrenci", sex: "k", age: 30, ev: "isci", town: "van" }),
    p = w.player;
  w.tick = (day * DAY + tod - 300) * TPM;
  p.opening = undefined;
  p.service.st = "muaf";
  p.money = 4000;
  p.fin.bank = 9000;
  w.weather = { kind: "clear", from: 0, to: 0 };
  Object.assign(p, { hunger: 40, energy: 80 });
  Object.assign(p.stats, { moral: 50 });
  for (const n of w.npcs) p.met[n.id] = { n: 1, day: 0, facts: 0, small: 0, news: 0 };
  return w;
}
const stand = (w: World, x: number, y: number): void => void Object.assign(w.player, { x, y });
/** An hour at which that door is open, from now on. */
function openAt(w: World, id: string, tod: number): void {
  for (let d = dayOf(minuteOf(w)); d < 120; d++) {
    w.tick = (d * DAY + tod - 300) * TPM;
    if (!serviceView(w, id).closed) return;
  }
  assert.fail(`${id} never opens`);
}

test("all twelve are there: on a board, on the ground or over a door, on the map, and in somebody's mouth; and the seven houses still are", () => {
  const boards = [...LEVHA.map((l) => l.join(" ")), ...Object.values(STYLES).map((s) => s.sign?.[0] ?? ""), "AMGÜLÜ", "AMPINAR", "AMIVAR TEKEL", "SİKKALE"].join(" · "),
    placed = [...Object.values(ADRES).map((a) => `${a.ad} ${a.alt}`), ...Object.keys(GROUND)].join(" · "),
    said = Object.values(AGIZ).flat().join(" · ");
  for (const ad of ADLAR) {
    assert.ok(boards.includes(ad.toLocaleUpperCase("tr")), `${ad} on a board`);
    assert.ok(placed.includes(ad), `${ad} on the ground`);
    assert.ok(said.includes(ad), `${ad} in somebody's mouth`);
  }
  assert.equal(Object.keys(REAR).length, 7);
  for (const id of Object.keys(AGIZ)) assert.ok(PEOPLE.some((p) => p.id === id), id);
  // nothing that was there is called something else now
  for (const [name, [x, y]] of Object.entries({ "Daramcık İskelesi": [25, 30], "Keten Sokak": [15, 6], "Tulumba Sokak": [67, 6], "Selvi Yokuşu": [84, 6], "Değirmen Parkı": [64, 21], "Karabatak Çay Bahçesi": [12, 18], "Selvili Halı Saha": [112, 18], "Selvili Pazaryeri": [95, 17], "Kanal Boyu": [49, 16], Rıhtım: [43, 16], "Çarşı Köprüsü": [46, 11], "Rıhtım Köprüsü": [46, 25], "Selvili Rıhtımı": [100, 25], "Karakol Meydanı": [58, 22], "İskele Meydanı": [30, 17] } as Record<string, [number, number]>)) assert.equal(areaName(x + 0.5, y + 0.5), name);
  for (const [name, [x, y]] of Object.entries(GROUND)) assert.equal(areaName(x, y), name);
  for (const id of ["sokhane", "amhane"]) assert.ok(BUILDINGS.some((b) => b.id === id));
});

test("one can walk to every one of them from the pier, and is offered what is there", () => {
  const w = life();
  for (const s of SERVICES.filter((q) => DOORS.includes(q.id))) {
    assert.ok(isOpen(Math.floor(s.x), Math.floor(s.y)) && !blockAt(Math.floor(s.x), Math.floor(s.y)), `${s.id} stands in something`);
    assert.ok(findPath(25, 28, Math.floor(s.x), Math.floor(s.y)).length, `no way to ${s.id}`);
    w.npcs.forEach((n) => (n.hidden = "away"));
    stand(w, s.x, s.y);
    assert.equal(findTarget(w)?.id, s.id, s.label);
  }
  for (const [name, [x, y]] of Object.entries(GROUND)) assert.ok(findPath(25, 28, Math.floor(x), Math.floor(y)).length, name);
});

test("each keeps its hours: the cellar three nights a week, the house every night, the tower by day and not in the wind", () => {
  const w = life();
  let nights = 0;
  for (let d = 70; d < 77; d++) {
    w.tick = (d * DAY + hm(23) - 300) * TPM;
    if (!serviceView(w, "sokhane").closed) nights++;
    assert.equal(serviceView(w, "amhane").closed, undefined);
    assert.ok(serviceView(w, "sikkale").closed && serviceView(w, "cicekci").closed && serviceView(w, "amivar").closed);
    w.tick = (d * DAY + hm(12) - 300) * TPM;
    assert.ok(serviceView(w, "sokhane").closed && serviceView(w, "amhane").closed);
    assert.equal(serviceView(w, "cesme").closed, undefined);
  }
  assert.equal(nights, 3);
  openAt(w, "sikkale", hm(12));
  w.weather = { kind: "rain", from: minuteOf(w) - 10, to: minuteOf(w) + 90 };
  assert.match(serviceView(w, "sikkale").closed!, /Rüzgâr/);
});

test("every one of them asks for something and leaves something behind in at least two other corners", () => {
  const tried: [string, string, number, (w: World) => void][] = [
    ["sokhane", "gir", hm(23), () => {}], ["sokhane", "dans", hm(23), (w) => void serviceAct(w, "sokhane", "gir", 0)], ["sokhane", "bira", hm(23), (w) => void serviceAct(w, "sokhane", "gir", 0)],
    ["amhane", "kahve", hm(23), () => {}], ["amhane", "gece", hm(23), () => {}], ["cicekci", "vazo", hm(12), () => {}], ["cesme", "ic", hm(12), (w) => void (saatOf(w).su = 10)], ["cesme", "dilek", hm(12), () => {}],
    ["agac", "cay", hm(12), () => {}], ["agac", "gozleme", hm(12), () => {}], ["agac", "golge", hm(12), (w) => void (w.player.energy = 40)], ["amivar", "al:bira", hm(12), () => {}], ["amivar", "su", hm(12), (w) => void (saatOf(w).su = 10)], ["amivar", "dondurma", hm(12), () => {}],
    ["sikkale", "cik", hm(12), () => {}], ["kangele", "otur", hm(12), () => {}], ["kangele", "bin", hm(12), () => {}], ["motor", "bin", hm(12), () => {}],
  ];
  for (const [id, act, tod, before] of tried) {
    const w = life(9);
    openAt(w, id, tod);
    before(w);
    w.player.held = null;
    w.player.sleepUntil = 0;
    const p = w.player,
      eye = (): Record<string, unknown> => ({ para: Math.round((p.money + p.fin.bank) * 100), moral: p.stats.moral, guc: p.energy, ac: p.hunger, su: saatOf(w).su, zaman: p.sleepUntil, yer: `${p.x},${p.y}`, canta: JSON.stringify(p.inv), kan: p.body.alkol, dost: p.stats.sosyallik, huy: JSON.stringify(p.rpg.attr) + JSON.stringify(p.rpg), inanc: p.stats.maneviyat, soluk: p.done.restDay, not: JSON.stringify(p.done) }),
      a = eye(),
      told = serviceAct(w, id, act, 0),
      // where something is asked on the way (halfway up the tower), what it is about stands in the question
      said = told || (p.career.at ? momentView(w)!.text : "");
    if (!told && p.career.at) momentAct(w, quietWay(w));
    const b = eye(),
      moved = Object.keys(a).filter((k) => a[k] !== b[k]);
    assert.ok(said && !/undefined|\{|Yetmiyor/.test(said), `${id} ${act}: ${said}`);
    assert.ok(moved.length >= 2, `${id} ${act} moves only ${moved.join(", ")}`);
  }
});

test("flowers: the one at home, a friend, somebody who is cross; a second bunch in the same week is only a second bunch", () => {
  const w = life(6);
  openAt(w, "cicekci", hm(12));
  const p = w.player;
  Object.assign(p.love, { who: "elif", stage: 4, huzur: 50 });
  for (const n of w.npcs) n.rel.player = n.id === "songul" ? 40 : n.id === "nurettin" ? -40 : 0;
  const ids = serviceView(w, "cicekci").groups[0].actions.map((a) => a.id);
  assert.deepEqual(ids, ["ver:elif", "ver:songul", "ver:nurettin"]);
  const rel = (id: string): number => w.npcs.find((n) => n.id === id)!.rel.player ?? 0,
    had = p.money + p.fin.bank;
  assert.match(serviceAct(w, "cicekci", "ver:elif", 0), /çiçe|vazo/i);
  assert.equal(had - p.money - p.fin.bank, UCRET.buket);
  assert.equal(p.love.huzur, 57);
  serviceAct(w, "cicekci", "ver:nurettin", 0);
  assert.equal(rel("nurettin"), -31);
  serviceAct(w, "cicekci", "ver:songul", 0);
  assert.equal(rel("songul"), 45);
  serviceAct(w, "cicekci", "ver:songul", 0);
  assert.equal(rel("songul"), 46);
  assert.equal(serviceAct(w, "cicekci", "ver:halil", 0), "");
});

test("the boat between the two piers takes ten minutes, not the walk; and not in the dark", () => {
  const w = life(5, 66, hm(12)),
    p = w.player;
  openAt(w, "motor", hm(12));
  while (serviceView(w, "motor").groups[0].actions[0].off) w.tick += DAY * TPM;
  stand(w, 22.4, 26.3);
  serviceAct(w, "motor", "bin", 0);
  assert.equal(areaName(p.x, p.y), "Kangele İskelesi");
  for (let i = 0; i < 12 * TPM && p.held; i++) step(w);
  assert.equal(p.held, null);
  serviceAct(w, "kangele", "bin", 0);
  assert.ok(p.x < 30);
  w.tick = (90 * DAY + hm(22) - 300) * TPM;
  assert.equal(serviceView(w, "motor").groups[0].actions[0].off, "sabahı bekle");
});

test("an evening in the cellar: paid once a night, danced off, and what comes of it stays behind a door; at home it is not nothing", () => {
  let met = 0,
    asked = 0;
  for (let seed = 1; seed <= 40; seed++) {
    const w = life(seed);
    openAt(w, "sokhane", hm(23));
    const p = w.player;
    p.bio.age = 26;
    serviceAct(w, "sokhane", "gir", 0);
    if (p.career.at) {
      // now and then Metin has something to say first; he says it once a night, and whoever answers him quietly and still wants to go in pays and does
      asked++;
      assert.match(p.career.at.id, /^sok:kapi:/);
      assert.ok(serviceView(w, "sokhane").groups.some((g) => g.actions.some((a) => a.id === "gir")), "nobody has paid yet");
      momentAct(w, quietWay(w));
      Object.assign(p, { held: null, sleepUntil: 0 });
      if (serviceView(w, "sokhane").groups.some((g) => g.actions.some((a) => a.id === "gir"))) assert.match(serviceAct(w, "sokhane", "gir", 0), /Merdivenden indin/);
      assert.equal(p.career.at, null, "and not a second time");
    }
    assert.ok(!serviceView(w, "sokhane").groups.some((g) => g.actions.some((a) => a.id === "gir")));
    serviceAct(w, "sokhane", "dans", 0);
    assert.equal(p.held, "dans");
    if (seed === 1) {
      saatOf(w).sarj = 100;
      for (let i = 0; i < 30 * TPM; i++) step(w);
      assert.ok(takili(w) && saatOf(w).efor > 50, "a heart notices");
    }
    p.held = null;
    p.sleepUntil = 0;
    if (/tuttu/.test(serviceAct(w, "sokhane", "yaklas", 0))) {
      met++;
      Object.assign(p.love, { who: "elif", stage: 4, huzur: 60 });
      const said = serviceAct(w, "sokhane", "gece", 0);
      assert.match(said, /Gerisi kapının arkasında kaldı/);
      assert.ok(p.love.huzur < 60);
      assert.equal(p.held, "gece");
    }
  }
  assert.ok(met > 12 && met < 34, `${met} of 40`);
  assert.ok(asked > 8 && asked < 28, `${asked} of 40 were spoken to at the door`);
});

test("people say these names as they would any other, about once in five, and what is said is whole", () => {
  const w = life(8);
  let named = 0;
  const n = w.npcs.find((q) => q.id === "halil")!;
  for (let i = 0; i < 400; i++) if (semtSoz(w, n)) named++;
  assert.ok(named > 60 && named < 120, `${named} of 400`);
  for (const l of [...Object.values(SOZ).flat(), ...Object.values(AGIZ).flat(), ...Object.values(ADRES).map((a) => a.alt)]) assert.ok(/[.!?"”]$/.test(l) && !/ {2}|—/.test(l), l);
  // and it does come up in a real conversation
  let heard = false;
  for (let seed = 1; seed <= 60 && !heard; seed++) {
    const v = life(seed, 66, hm(11)),
      h = v.npcs.find((q) => q.id === "halil")!;
    Object.assign(h, { hidden: null, x: 30.5, y: 20.5, path: [], pi: 0 });
    h.act = { type: "bench", until: minuteOf(v) + 60 } as typeof h.act;
    stand(v, 30.5, 21.3);
    if (!interact(v) || v.convo?.npc !== "halil") continue;
    talkChoose(v, "small");
    heard = AGIZ.halil.some((l) => v.convo!.text.includes(l));
  }
  assert.ok(heard);
});
