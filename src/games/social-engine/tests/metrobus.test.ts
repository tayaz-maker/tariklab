import test from "node:test";
import assert from "node:assert/strict";
import { DAY, START_MIN, TPM, clockText, hm, minuteOf } from "../core/time.ts";
import type { World } from "../core/types.ts";
import { createWorld } from "../sim/create.ts";
import { stepMany } from "../sim/engine.ts";
import { decodeSave, encodeSave } from "../sim/save.ts";
import { gec, kapiAct, kapiView } from "../sim/gecis.ts";
import { MB_TAM, type MbVerb, iadeVar, mbIadesi, mbKapisi, mbSec, mbSecenek, mbSonraki } from "../sim/street/metrobus.ts";
import { SEMTLER, kapilarOf, kayitOf, semtiGetir } from "../world/areas/index.ts";
import { MB, MB_HAT, mbTarife, mbYolu } from "../world/metrobus.ts";
import { MBLAF, MBSOZ } from "../world/street/metrobus.ts";
import { ilceOf } from "../world/turkiye.ts";
import { ARKA } from "../render/yol/duraklar.ts";
import { burasi } from "../sim/yer.ts";

for (const id of ["kadikoy", "karagumruk", "balat"]) await semtiGetir(id);
/** Standing at the foot of the stairs, at an hour of the second Wednesday. */
function orada(seed: number, semt: string, saat: number, para = 200, gun = 8): World {
  const w = createWorld(seed);
  gec(w, semt);
  w.tick = (gun * DAY + saat - START_MIN) * TPM;
  const k = kapilarOf(semt).find((q) => q.tur === "metrobus")!;
  Object.assign(w.player, { x: k.x, y: k.y, money: para, held: null, sleepUntil: 0, energy: 80, hunger: 10 });
  w.convo = null;
  return w;
}
const dugmeler = (w: World) => (kapiView(w).groups ?? []).flatMap((g) => g.actions);
const git = (w: World, dk: number): void => void stepMany(w, dk * TPM);
/** On to a minute of the ride. */
const kadar = (w: World, m: number): void => { while (w.yolda && minuteOf(w) < m) git(w, 1); };

test("forty-four stations, and only the quarters that lie beside the line have a way up to it", () => {
  assert.equal(MB_HAT.length, 44);
  assert.equal(new Set(MB_HAT).size, 44);
  for (const [id, q] of Object.entries(MB)) {
    assert.ok(MB_HAT.includes(q.durak), q.durak);
    if (kayitOf(id)) assert.equal(ilceOf(kayitOf(id)!.ilce)!.il, "istanbul");
  }
  for (const s of SEMTLER) if (kapilarOf(s.id).length) assert.equal(kapilarOf(s.id).some((k) => k.tur === "metrobus"), !!MB[s.id], s.id);
  for (const ad of Object.keys(ARKA)) assert.ok(MB_HAT.includes(ad), `render/yol/duraklar.ts: "${ad}" is no station`);
});
test("the way of it is the real one: over the bridge between Asia and Europe, the same both ways, and nowhere from a station to itself", () => {
  const y = mbYolu("kadikoy", "karagumruk")!, geri = mbYolu("karagumruk", "kadikoy")!;
  assert.deepEqual([y.d[0], y.d.at(-1), y.n, y.ilk, y.yon], ["Söğütlüçeşme", "Edirnekapı", 15, true, "Beylikdüzü"]);
  assert.deepEqual(geri.d, [...y.d].reverse());
  assert.deepEqual([geri.ilk, geri.yon], [false, "Söğütlüçeşme"]);
  for (const q of [y, geri]) assert.deepEqual([q.d[q.kopru!], q.d[q.kopru! + 1]].sort(), ["15 Temmuz Şehitler Köprüsü", "Zincirlikuyu"]);
  assert.equal(mbYolu("karagumruk", "balat")!.kopru, undefined);
  assert.equal(mbYolu("balat", "eyupsultan"), null);
  assert.equal(mbYolu("daramcik", "kadikoy"), null);
});
test("the gate takes the longest ride, the machine gives back what was not ridden, once and in time", () => {
  assert.ok(mbTarife(1) < 1 && mbTarife(3) === 1 && mbTarife(43) > 1.4);
  for (let n = 2; n <= 43; n++) assert.ok(mbTarife(n) >= mbTarife(n - 1));
  const w = orada(5, "kadikoy", hm(11));
  assert.ok(dugmeler(w).some((a) => a.id === "git:karagumruk:metrobus" && !a.off));
  kapiAct(w, "git:karagumruk:metrobus");
  assert.equal(w.player.money, +(200 - MB_TAM).toFixed(2));
  kadar(w, 1e9);
  assert.equal(burasi(w), "karagumruk");
  const k = kapilarOf("karagumruk").find((q) => q.tur === "metrobus")!, v = mbIadesi(15);
  assert.ok(Math.hypot(w.player.x - k.x, w.player.y - k.y) < 1.6);
  assert.equal(iadeVar(w), v);
  const had = w.player.money, copy = decodeSave(encodeSave(w));
  assert.ok(dugmeler(w)[0].id === "iade");
  assert.match(kapiAct(w, "iade"), /₺/);
  assert.equal(w.player.money, +(had + v).toFixed(2));
  assert.doesNotMatch(kapiAct(w, "iade"), /₺/);
  assert.equal(w.player.money, +(had + v).toFixed(2));
  git(copy, 60);
  assert.equal(iadeVar(copy), 0);
  assert.equal(copy.player.done.mbyandi, v);
  assert.ok(copy.player.money <= had);
});
test("nobody gets on without the whole fare on the card; at three in the morning it still runs", () => {
  const w = orada(9, "karagumruk", hm(13), MB_TAM - 0.1);
  assert.match(dugmeler(w).find((a) => a.id === "git:kadikoy:metrobus")!.off!, /en uzun yol/);
  const g = orada(9, "karagumruk", hm(3));
  assert.ok(!dugmeler(g).find((a) => a.id === "git:kadikoy:metrobus")!.off);
  assert.ok(dugmeler(g).filter((a) => a.id.endsWith(":metro")).length === 0);
  kapiAct(g, "git:kadikoy:metrobus");
  kadar(g, 1e9);
  assert.equal(burasi(g), "kadikoy");
  for (let m = 8 * DAY; m < 9 * DAY; m += 7) { const at = mbSonraki(g, m); assert.ok(at > m && at - m <= (m % DAY < hm(6) ? 15 : 2), clockText(m)); }
});
test("the door stands where it stands, and whoever has seen it once knows", () => {
  let oturan = 0, disarida = 0, hep = 0;
  for (let seed = 1; seed <= 24; seed++) {
    const no = MB_HAT.indexOf("Edirnekapı");
    for (const dogru of [true, false]) {
      const w = orada(seed, "karagumruk", hm(8, 10));
      kapiAct(w, "git:kadikoy:metrobus");
      const q = w.yolda!.bus!.mb!, k = mbKapisi(w, no), v = (["on", "orta", "arka"] as MbVerb[])[dogru ? k : k === 1 ? 0 : 1];
      assert.equal(q.kapi, k);
      assert.ok(MBSOZ.bilmez.some((t) => t.slice(0, 12) === q.soz.slice(0, 12)));
      mbSec(w, v);
      kadar(w, w.yolda!.bus!.kalkis + 1);
      assert.ok(q.yer !== "peron");
      if (dogru) { hep++; if (q.yer === "koltuk" || q.yer === "orta") oturan++; } else if (q.yer !== "koltuk") disarida++;
      kadar(w, 1e9);
      gec(w, "karagumruk");
      const g = kapilarOf("karagumruk").find((x) => x.tur === "metrobus")!;
      Object.assign(w.player, { x: g.x, y: g.y, money: 100, held: null, sleepUntil: 0 });
      kapiAct(w, "git:kadikoy:metrobus");
      assert.match(w.yolda!.bus!.mb!.soz, /hep/);
    }
  }
  assert.equal(oturan, hep, "before the right door nobody is squeezed against the glass");
  assert.ok(disarida >= hep * 0.8, `${disarida} of ${hep}`);
});
test("one can let it go: the next is emptier more often than not, and one comes home later by as much", () => {
  let az = 0, n = 0;
  for (let seed = 1; seed <= 30; seed++) {
    const w = orada(seed, "karagumruk", hm(18, 5));
    kapiAct(w, "git:kadikoy:metrobus");
    const y = w.yolda!, q = y.bus!.mb!, d = q.dolu, at = y.at, k = y.bus!.kalkis;
    if (!d) continue;
    n++;
    assert.ok(mbSecenek(w, y.bus!, minuteOf(w)).includes("bekle"));
    mbSec(w, "bekle");
    assert.equal(y.at - at, y.bus!.kalkis - k);
    assert.equal(w.player.sleepUntil, y.at);
    if (q.dolu < d) az++;
    kadar(w, 1e9);
    assert.equal(burasi(w), "kadikoy");
  }
  assert.ok(n > 20 && az > n * 0.5, `${az} of ${n}`);
});
test("a seat can be given up or slept in, the bridge is looked at once, and whoever is not at the door may be carried on", () => {
  let gecen = 0, uyuyan = 0, yanasan = 0;
  for (let seed = 1; seed <= 40; seed++) {
    const w = orada(seed, "kadikoy", hm(14));
    kapiAct(w, "git:karagumruk:metrobus");
    const y = w.yolda!, t = y.bus!, q = t.mb!;
    mbSec(w, (["on", "orta", "arka"] as MbVerb[])[q.kapi]);
    kadar(w, t.kalkis + 1);
    assert.equal(q.yer, "koltuk", "it starts there, empty");
    if (seed % 2) mbSec(w, "uyu");
    else mbSec(w, "ver");
    assert.equal(q.yer, seed % 2 ? "koltuk" : "verdi");
    kadar(w, q.kopru!);
    const had = w.player.stats.moral;
    assert.ok(mbSecenek(w, t, minuteOf(w)).includes("bak"));
    mbSec(w, "bak");
    assert.ok(w.player.stats.moral >= had);
    assert.ok(!mbSecenek(w, t, minuteOf(w)).includes("bak"));
    if (seed % 4 < 2) { kadar(w, q.in - 3); mbSec(w, "yanas"); assert.ok(q.yanas); yanasan++; }
    const copy = decodeSave(encodeSave(w));
    kadar(w, 1e9);
    kadar(copy, 1e9);
    assert.equal(minuteOf(copy), minuteOf(w), "the same life comes home at the same minute");
    assert.equal(burasi(w), "karagumruk");
    if (q.kacti) { gecen++; assert.ok(seed % 4 >= 2, "whoever stood at the door got out"); if (seed % 2) uyuyan++; }
  }
  assert.ok(yanasan === 20 && gecen >= 3 && gecen <= 16 && uyuyan >= 2, `${gecen}, ${uyuyan}`);
});
test("nobody has to press anything: a year of rides, at every hour, ends where it should", () => {
  const yer: Record<string, number> = {};
  let ariza = 0;
  for (let i = 0; i < 240; i++) {
    const [a, b] = [["kadikoy", "balat"], ["balat", "karagumruk"], ["karagumruk", "kadikoy"], ["balat", "kadikoy"]][i % 4], w = orada(300 + i, a, (i * 53) % DAY, 150, 8 + (i % 7));
    kapiAct(w, `git:${b}:metrobus`);
    assert.ok(w.yolda, `${a} ${clockText((i * 53) % DAY)}`);
    const q = w.yolda!.bus!.mb!, m0 = minuteOf(w);
    while (w.yolda && minuteOf(w) < m0 + 200) {
      git(w, 1);
      if (q.ariza) ariza++;
      assert.ok(q.soz.length > 10 && !/undefined|\{/.test(q.soz), q.soz);
    }
    assert.equal(burasi(w), b);
    assert.equal(w.player.held, null);
    yer[q.yer] = (yer[q.yer] ?? 0) + 1;
  }
  assert.ok(yer.koltuk > 15 && yer.orta > 15 && yer.kapi > 8, JSON.stringify(yer));
  assert.ok(ariza > 0 && ariza < 240);
});
test("what is said there is short enough for a balloon and for the panel", () => {
  for (const [a, b] of MBLAF) for (const t of [a, b]) assert.ok(t.length <= 44, t);
  for (const l of Object.values(MBSOZ)) for (const t of [l].flat()) assert.ok(t.length <= 135 && !/"/.test(t), `${t.length}: ${t}`);
});
