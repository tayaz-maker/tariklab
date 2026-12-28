import test from "node:test";
import assert from "node:assert/strict";
import type { World } from "../core/types.ts";
import { DAY, START_MIN, TPM, dayOf, hm, minuteOf } from "../core/time.ts";
import { createWorld, DEFAULT_LOOK } from "../sim/create.ts";
import { basvurular, belgeler } from "../sim/money/evatandas.ts";
import { emptyYol, pasaportPress, yolMinute, yolOver } from "../sim/play/yol.ts";
import { decodeSave, encodeSave } from "../sim/save.ts";
import { KISA_GUN, asim, disariVar, gectin, hakki, kalisSatiri, kullanilan, sinirMinute, sinirWhy, sonGun, yasakGunu } from "../sim/street/sinir.ts";
import { ucusDates, ucusMinute } from "../sim/street/ucus.ts";
import { SEMTLER } from "../world/areas/index.ts";
import { SINIR } from "../world/street/ucus.ts";

const gunde = (w: World, g: number, tod = hm(10)): number => ((w.tick = (g * DAY + tod - START_MIN) * TPM), minuteOf(w));
function hayat(seed = 3): World {
  const w = createWorld(seed, "Ada", DEFAULT_LOOK, true, { origin: "esnaf", age: 30, sex: "k" });
  gunde(w, 20);
  w.player.yol = { ...emptyYol(), pas: 4000 * DAY, vize: 3000 * DAY };
  return w;
}

test("one passport and one stamp: what the police and the agency gave is what the border reads", () => {
  const w = createWorld(3, "Ada", DEFAULT_LOOK, true, { origin: "esnaf", age: 30, sex: "k" }), p = w.player;
  let m = gunde(w, 20);
  assert.equal(sinirWhy(w, "tr", "pl", m), "pasaportun yok");
  p.money = 5000;
  pasaportPress(w, "pas:10");
  assert.match(belgeler(w).find((q) => q.id === "pasaport")!.alt, /Basılıyor/);
  m = gunde(w, 27, hm(10));
  yolMinute(w, m, () => undefined);
  assert.equal(sinirWhy(w, "tr", "pl", m), "vizen yok");
  assert.match(belgeler(w).find((q) => q.id === "pasaport")!.alt, /gününe kadar/);
  p.yol!.vize = m + 60 * DAY;
  assert.equal(sinirWhy(w, "tr", "pl", m), "");
  assert.equal(sinirWhy(w, "tr", "pl", m + 61 * DAY), "vizen yok", "for the day one goes, not for the day one asks");
  p.yol!.pas = m + 40 * DAY;
  assert.equal(sinirWhy(w, "tr", "pl", m), "pasaportun bitiyor");
  assert.equal(sinirWhy(w, "pl", "tr", m), "", "home is always open");
  p.yol!.pas = 4000 * DAY;
  p.service.st = "kacak";
  assert.equal(sinirWhy(w, "tr", "pl", m), "önce askerlik şubesi");
  p.service.st = "";
  p.law.trial = {} as never;
  assert.equal(sinirWhy(w, "tr", "pl", m), "çıkış yasağın var");
  assert.equal(sinirWhy(w, "pl", "tr", m), "");
  p.law.trial = null as never;
  p.ucus = { yurt: "pl" };
  assert.equal(sinirWhy(w, "tr", "pl", m), "");
});

test("ninety days in a hundred and eighty, the day of coming and the day of going with them", () => {
  const w = hayat(), p = w.player, bas = 20;
  assert.equal(sonGun(w, bas), bas + KISA_GUN - 1);
  gectin(w, "pl", gunde(w, bas));
  assert.deepEqual(p.ucus!.girdi, { ulke: "pl", g: bas, kisa: true });
  for (const g of [bas, bas + 1, bas + 40, bas + 89]) {
    gunde(w, g);
    assert.equal(kullanilan(w, g), g - bas + 1);
    assert.equal(sonGun(w, g), bas + 89, `the end does not move: ${g}`);
    assert.equal(hakki(w, "pl")!.tur, "kisa");
    assert.equal(asim(w), 0);
  }
  gunde(w, bas + 90);
  assert.equal(hakki(w, "pl"), null);
  assert.equal(asim(w), 1);
  assert.equal(asim(w, (bas + 99) * DAY + hm(12)), 10);
  // forty days, home, and back: fifty are left, and the old ones come free one by one
  const v = hayat(4);
  gectin(v, "pl", gunde(v, 20));
  gectin(v, "tr", gunde(v, 59));
  assert.deepEqual(v.player.ucus!.kal, [[20, 59]]);
  assert.equal(v.player.ucus!.girdi, undefined);
  assert.equal(sonGun(v, 70), 119);
  assert.equal(sonGun(v, 199) - 199 + 1, KISA_GUN, "a hundred and eighty days on, all of them");
  assert.equal(sinirWhy(v, "tr", "pl", 80 * DAY), "");
  v.player.ucus!.kal = [[20, 109]];
  assert.equal(sinirWhy(v, "tr", "pl", 150 * DAY), "90 günün doldu");
  assert.equal(sinirWhy(v, "tr", "pl", 200 * DAY), "");
  // the stamp itself runs out first
  v.player.ucus = {};
  v.player.yol!.vize = 90 * DAY;
  assert.equal(sonGun(v, 80), 89);
});

test("a permit is not counted; staying on is told of, and costs a door on the way out", () => {
  const w = hayat(), p = w.player;
  p.ucus = { izin: { ulke: "pl", id: "pl.ogrenci", bit: 400 * DAY } };
  gectin(w, "pl", gunde(w, 20));
  assert.equal(p.ucus.girdi!.kisa, undefined);
  gunde(w, 300);
  assert.deepEqual([hakki(w, "pl")!.tur, hakki(w, "pl")!.ad, asim(w)], ["izin", "Öğrenci oturumu", 0]);
  gectin(w, "tr", minuteOf(w));
  assert.equal(p.ucus.kal, undefined);
  assert.deepEqual([1, 3, 4, 90, 91].map(yasakGunu), [0, 0, 365, 365, 1095]);

  const v = hayat(5), q = v.player;
  gectin(v, "pl", gunde(v, 20));
  assert.deepEqual(ucusDates(v).map((d) => dayOf(d.m)), [109]);
  const gelen: number[] = [];
  for (let g = 21; g < 125; g++) {
    const n = q.phone.msgs.length;
    ucusMinute(v, gunde(v, g));
    if (q.phone.msgs.length > n) gelen.push(g);
  }
  assert.deepEqual(gelen, [95, 106, 109, 110]);
  assert.ok(q.phone.msgs.filter((t) => t.from === "konsolos").every((t) => !/[{}]/.test(t.text)));
  assert.deepEqual([kalisSatiri(v)!.kotu, belgeler(v).some((b) => b.id === "kalis")], [true, true]);
  assert.equal(ucusDates(v).length, 0);
  q.ucus!.yasak = minuteOf(v) + 365 * DAY;
  gectin(v, "tr", minuteOf(v));
  assert.equal(sinirWhy(v, "tr", "pl", minuteOf(v)), "giriş yasağın var");
  assert.equal(kalisSatiri(v), null);
  // what nobody counts any more is let go of
  for (const g of [400, 401, 520]) sinirMinute(v, gunde(v, g));
  assert.deepEqual(q.ucus, {});
  assert.equal(asim(v), 0);
});

test("the agency's trips count as well, and it all keeps", () => {
  const w = hayat(6), p = w.player;
  p.yol!.at = { yer: "roma", kim: [], ne: "ucak", m: 14 * DAY, until: 20 * DAY, adim: 0, had: [], next: 0, hal: 40, kart: [], anahtar: "" };
  yolOver(w);
  assert.deepEqual(p.ucus!.kal, [[14, 20]]);
  assert.equal(sonGun(w, 21), 21 + 83 - 1);
  p.ucus!.girdi = { ulke: "pl", g: 20, kisa: true };
  assert.deepEqual(decodeSave(encodeSave(w))!.player.ucus, p.ucus);
  assert.ok(basvurular(w));
});

test("nowhere to fly to yet, and nobody is asked for anything; the words are whole", () => {
  assert.equal(disariVar(), false);
  SEMTLER.push({ id: "mokotow", ad: "Mokotów", ilce: "mokotow", havalimani: true });
  assert.equal(disariVar(), true);
  SEMTLER.pop();
  const l = Object.values(SINIR).flat();
  for (const t of l) assert.ok(t.length < 130 && !/ {2}|[—]/.test(t) && /[.”]$/.test(t), t);
});
