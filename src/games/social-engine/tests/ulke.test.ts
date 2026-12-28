import test from "node:test";
import assert from "node:assert/strict";
import { DAY, minuteOf, START_MIN } from "../core/time.ts";
import { paraSec, priced, tl } from "../core/money.ts";
import { KUR, plDuzey, zl, zloty, zlotyde, zlotyKuru } from "../core/para.ts";
import { createWorld } from "../sim/create.ts";
import { rollWeather } from "../sim/engine.ts";
import { alinabilir, eksikler, izinGerek, suresi, izinOf } from "../sim/oturum.ts";
import { varsovasiz } from "./fixtures/varsova.ts";
import { SEMTLER, gider, kapilarOf, kayitOf } from "../world/areas/index.ts";
import { IZINLER } from "../world/oturum.ts";
import { ILCELER, yolu } from "../world/turkiye.ts";
import { IKLIM, ULKELER, iklim, ulkeOf, yurtdisi } from "../world/ulke.ts";

const gun = (y: number, mo = 7): number => Math.round((Date.UTC(y, mo - 1, 1) - Date.UTC(2017, 3, 18)) / 864e5) * DAY + START_MIN;

test("every district is in a country; without a street in Warsaw nothing flies, and with one only the aeroplane goes there", () => {
  for (const d of ILCELER) assert.equal(ulkeOf(d.id), d.il === "varsova" ? "pl" : "tr");
  const disari = SEMTLER.filter((s) => ulkeOf(s.ilce) === "pl").map((s) => s.id);
  assert.ok(disari.includes("srodmiescie") && disari.includes("mokotow"));
  varsovasiz(() => {
    assert.ok(SEMTLER.every((s) => ulkeOf(s.ilce) === "tr"));
    for (const s of SEMTLER) for (const q of SEMTLER) assert.ok(!yurtdisi(q.ilce, s.ilce));
  });
  // no gate of any quarter goes over the border but by air (sim/street/ucus.ts), whatever the map calls it
  for (const s of SEMTLER) for (const k of kapilarOf(s.id)) {
    assert.notEqual(k.tur, "havalimani");
    for (const q of SEMTLER) if (yurtdisi(q.ilce, s.ilce)) assert.ok(!gider(s.id, k, q), `${s.id} ${k.tur} ${q.id}`);
  }
  assert.equal(yolu("kadikoy", "cankaya").dk, 360);
  // with a city of another country on the list, the coach does not go there and the aeroplane does
  {
    const orada = { id: "deneme", ad: "Mokotów", ilce: "mokotow", otogar: true as const, havalimani: true as const };
    assert.ok(yurtdisi("mokotow", "kadikoy") && !yurtdisi("cankaya", "kadikoy"));
    assert.equal(yolu("kadikoy", "mokotow").dk, 390);
    const git = (tur: "otogar" | "havalimani", to: Parameters<typeof gider>[2]): boolean => gider("daramcik", { tur, ad: "", x: 1, y: 1 }, to);
    assert.ok(git("havalimani", orada) && !git("otogar", orada));
    assert.ok(git("otogar", kayitOf("cankaya")!) && !git("havalimani", kayitOf("cankaya")!));
    assert.deepEqual(iklim("mokotow"), IKLIM.varsova);
  }
  assert.ok(ULKELER.pl.para === "PLN" && ULKELER.tr.para === "TRY");
});

test("a sum is said in the money of the place: near par in 2017, and by the rate of the day after that", () => {
  const w = createWorld(1);
  minuteOf(w);
  assert.equal(tl(100), "₺100");
  const m = gun(2017);
  paraSec((n) => zloty(n * zlotyde(m)));
  try {
    assert.equal(tl(966), "1\u00a0000\u00a0zł");
    assert.equal(priced("Bilet ₺4,25"), "Bilet 4,40\u00a0zł");
    assert.equal(tl(-50), "−52\u00a0zł");
  } finally {
    paraSec(null);
  }
  assert.equal(tl(100), "₺100");
  // two tables of the bank of Poland: 25 March 2022, 0.2907, and 20 June 2025, 0.0933; a yearly average lies within a sixth of them
  for (const [y, k] of [[2022, 0.2907], [2025, 0.0933]] as const) assert.ok(Math.abs(zlotyKuru(gun(y)) * k - 1) < 0.17, `${y}: ${zlotyKuru(gun(y))}`);
  // a loaf of 2017 costs what loaves cost there, whatever the lira does
  for (const y of [2017, 2021, 2024, 2030, 2040]) {
    const t = gun(y), v = zl(3, t) * zlotyde(t);
    assert.ok(Math.abs(v - 3 * plDuzey(t)) < 1e-9 && v >= 3 && v < 9, `${y}: ${v}`);
    assert.ok(zlotyKuru(t) >= KUR[0]);
  }
});

test("Daramcik's sky is dealt as it always was; it rains less in Izmir", () => {
  const say = (yer?: string): number => {
    const w = createWorld(7, "Ada", undefined, false);
    if (yer) w.place = yer;
    let n = 0;
    for (let d = 1; d < 900; d++) {
      rollWeather(w, d * DAY);
      if (w.weather.kind === "rain") n++;
    }
    return n;
  };
  assert.deepEqual(IKLIM.istanbul, [0.58, 0.82]);
  const ist = say(), ank = say("cankaya"), izm = say("konak");
  assert.ok(izm < ank && ank < ist, `${izm} ${ank} ${ist}`);
});

test("papers as the law has them: a student's, a spouse's, a firm's; no Polish passport for money, a Turkish one for a million dollars", () => {
  const turk = { yurttas: ["tr" as const], sigorta: true, gelir: true, temiz: true }, d = 20171001;
  assert.ok(izinGerek(turk, "pl") && !izinGerek(turk, "tr"));
  assert.deepEqual(eksikler("pl.vize", turk, d), ["bir okuldan kabul yazısı"]);
  assert.deepEqual(eksikler("pl.vize", { ...turk, kabul: true }, d), []);
  assert.equal(alinabilir({ ...turk, kayitli: true }, "pl", d)[0].id, "pl.ogrenci");
  assert.deepEqual([suresi(izinOf("pl.ogrenci")!, true), suresi(izinOf("pl.ogrenci")!, false)], [456, 1095]);
  // years at a desk count by half
  assert.deepEqual(eksikler("pl.ab", { ...turk, yil: 6, ogrenciYili: 3 }, d), ["5 yıl kesintisiz oturum"]);
  assert.deepEqual(eksikler("pl.ab", { ...turk, yil: 7, ogrenciYili: 3 }, d), []);
  assert.deepEqual(eksikler("pl.yurttas.es", { ...turk, evli: 3, surekli: 1, dil: true }, d), ["2 yıl sürekli oturum"]);
  assert.deepEqual(eksikler("pl.yurttas.es", { ...turk, evli: 3, surekli: 2, dil: true }, d), []);
  assert.deepEqual(eksikler("pl.sirket", { ...turk, calisan: 2 }, d), []);
  assert.ok(!IZINLER.some((q) => q.ulke === "pl" && q.tur === "yurttas" && q.sart.includes("yatirim")));
  const polak = { yurttas: ["pl" as const], temiz: true };
  assert.deepEqual(eksikler("tr.yurttas.yatirim", { ...polak, mulkUsd: 999_999 }, d), ["yatırım belgesi"]);
  assert.deepEqual(eksikler("tr.yurttas.yatirim", { ...polak, mulkUsd: 1_000_000 }, d), []);
  assert.deepEqual(eksikler("tr.yurttas.yatirim", { ...polak, mulkUsd: 250_000 }, 20180919), []);
  assert.deepEqual(eksikler("tr.yurttas.yatirim", { ...polak, mulkUsd: 250_000 }, 20220701), ["yatırım belgesi"]);
  assert.deepEqual(eksikler("tr.yurttas.es", { ...polak, evli: 3 }, d), []);
  assert.deepEqual(eksikler("pl.ogrenci", polak, d), ["zaten vatandaşısın"]);
  for (const q of IZINLER) assert.ok(q.id.startsWith(`${q.ulke}.`) && q.sart.length && q.not.length < 110, q.id);
});
