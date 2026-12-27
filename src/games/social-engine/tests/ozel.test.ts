// The one property of a quarter that is no flat (sim/money/ozel.ts): each is written as it should be, and what it costs, brings and loses adds up.
import test from "node:test";
import assert from "node:assert/strict";
import { DAY, dayOf, hm, minuteOf, TPM } from "../core/time.ts";
import type { World } from "../core/types.ts";
import { createWorld } from "../sim/create.ts";
import { step } from "../sim/engine.ts";
import { gec } from "../sim/gecis.ts";
import { decodeSave, encodeSave } from "../sim/save.ts";
import { netWorth } from "../sim/money/finance.ts";
import { benimki, degeri, fiyati, haftalik, mulkOf, ozelAct, ozelMinute, ozelSatirlari, ozelServeti, ozelView, tamirTl } from "../sim/money/ozel.ts";
import { bagliSemtler } from "../sim/yer.ts";
import { FIRST, SERVICES, isHere, spotsOf } from "../world/district.ts";
import { SEMTLER, semtOf, semtiGetir } from "../world/areas/index.ts";
import { PEOPLE } from "../world/people.ts";
import { DARAMCIK } from "../world/money/ozel.ts";
import { HERE, BUILDINGS, blockAt, inMap } from "../world/map.ts";
import { mulkHatalari } from "./semt-kurallari.ts";

for (const s of SEMTLER) await semtiGetir(s.id).catch(() => undefined);
const HEPSI = SEMTLER.map((s) => s.id).filter((id) => mulkOf(id)), zengin = (seed: number): World => {
  const w = createWorld(seed);
  w.player.money = 5e6;
  return w;
};
/** Eight in the morning, day after day, with nothing else going on. */
function gunler(w: World, n: number, her?: (gun: number) => void): void {
  const from = dayOf(minuteOf(w));
  for (let i = 1; i <= n; i++) {
    w.tick = ((from + i) * DAY + hm(8) - 0) * TPM - (minuteOf(w) * TPM - w.tick);
    while (minuteOf(w) % DAY !== hm(8)) w.tick += TPM;
    ozelMinute(w, minuteOf(w));
    her?.(i);
  }
}
const kapida = (w: World, semt: string): string => {
  if ((w.place ?? FIRST) !== semt) gec(w, semt);
  return `ozel:${mulkOf(semt)!.id}`;
};
/** Buys it and has all three things done to it, one after the other. */
function hazir(w: World, semt: string): string {
  const id = kapida(w, semt), q = mulkOf(semt)!;
  ozelAct(w, id, "al");
  for (const t of q.tamir) {
    ozelAct(w, id, "onar");
    gunler(w, t.gun + 1);
    delete benimki(w, q.id)!.dert;
  }
  return id;
}

test("every quarter has one, and it is written by the rules; Daramcık's as well", () => {
  assert.equal(HEPSI.length, SEMTLER.length);
  const plan = { buildings: BUILDINGS, services: SERVICES.filter((v) => !v.id.startsWith("ozel:")), look: undefined! };
  assert.deepEqual(mulkHatalari(DARAMCIK, "dar.", new Set(PEOPLE.map((n) => n.id)), plan, []), []);
  const adlar = HEPSI.map((id) => mulkOf(id)!);
  assert.equal(new Set(adlar.map((q) => q.kisa)).size, adlar.length, "no two of a kind");
  assert.equal(new Set(adlar.flatMap((q) => [...q.satilik, ...q.hafta, ...q.isler.flatMap((e) => e.olur)])).size, adlar.reduce((v, q) => v + q.satilik.length + q.hafta.length + q.isler.reduce((k, e) => k + e.olur.length, 0), 0), "nothing is told twice");
});

test("its door stands in the open, and one can walk up to it", () => {
  const w = createWorld(3);
  for (const semt of HEPSI) {
    if ((w.place ?? FIRST) !== semt) gec(w, semt);
    const q = mulkOf(semt)!, v = SERVICES.find((s) => s.id === `ozel:${q.id}`);
    assert.ok(v && isHere(v), `${semt} has the door`);
    assert.deepEqual([v!.x, v!.y], [q.x, q.y]);
    assert.ok(inMap(Math.floor(q.x), Math.floor(q.y)) && !blockAt(Math.floor(q.x), Math.floor(q.y)), `${semt}: the door is in a wall`);
    assert.equal(HERE.id, semt);
    assert.ok(ozelView(w, v!.id).groups[0].actions.some((a) => a.id === "al"));
  }
});

test("bought, mended three times, it earns; and it is always sold for less than went into it", () => {
  for (const semt of [FIRST, "ulus", "karsiyaka", "buca"]) {
    const w = zengin(11), q = mulkOf(semt)!, id = kapida(w, semt), once = w.player.money + w.player.fin.bank;
    assert.equal(ozelAct(w, id, "topla"), "", "not one's own yet");
    assert.match(ozelAct(w, id, "al"), /senin/);
    const x = benimki(w, q.id)!;
    assert.equal(once - w.player.money - w.player.fin.bank, fiyati(q, semt));
    gunler(w, 15);
    assert.equal(x.toplam, 0, "nothing before the first thing is done");
    let geldi = 0;
    for (const [i, t] of q.tamir.entries()) {
      const p0 = w.player.money + w.player.fin.bank;
      assert.ok(ozelAct(w, id, "onar").includes(t.ad));
      assert.ok(Math.abs(p0 - w.player.money - w.player.fin.bank - tamirTl(q, semt, i)) < 1);
      assert.equal(ozelAct(w, id, "onar"), "", "one thing at a time");
      assert.equal(ozelAct(w, id, "sat"), "", "nor sold with the builders in");
      gunler(w, t.gun + 1);
      assert.equal(x.usta, i + 1);
      assert.ok(w.player.phone.msgs.some((k) => k.from === "mulk" && k.text.includes(t.oldu)));
      const now = haftalik(q, x, minuteOf(w)) / (q.aylar?.[new Date(Date.UTC(2017, 3, 18) + dayOf(minuteOf(w)) * 864e5).getUTCMonth()] ?? 1);
      assert.ok(now > geldi);
      geldi = now;
    }
    gunler(w, 30);
    assert.ok(x.toplam > 0 && x.kasa > 0);
    const cep = w.player.money, kasa = x.kasa;
    ozelAct(w, id, "topla");
    assert.ok(Math.abs(w.player.money - cep - kasa) < 0.02 && x.kasa === 0);
    delete x.dert;
    x.hal = 100;
    const konan = fiyati(q, semt) + q.tamir.reduce((v, _, i) => v + tamirTl(q, semt, i), 0);
    assert.ok(degeri(q, x) < konan * 0.97 && degeri(q, x) > konan * 0.6);
    assert.match(ozelAct(w, id, "sat"), /sahiden/);
    const banka = w.player.fin.bank;
    assert.ok(ozelAct(w, id, "sat").length > 20);
    assert.ok(w.player.fin.bank > banka && !w.player.ozel);
    if (w.place) gec(w, FIRST);
  }
});

test("a year of it brings back between a twentieth and a sixth, whichever it is", () => {
  for (const semt of HEPSI) {
    const oran: number[] = [];
    for (const seed of [1, 2, 3, 4]) {
      const w = zengin(seed), q = mulkOf(semt)!, id = hazir(w, semt), x = benimki(w, q.id)!, once = x.toplam, konan = fiyati(q, semt) + q.tamir.reduce((v, _, i) => v + tamirTl(q, semt, i), 0);
      let masraf = 0;
      gunler(w, 364, (i) => {
        // whoever looks in once a fortnight: sees to what is wrong, and has it done up when it looks tired
        if (i % 14) return;
        const c = w.player.money + w.player.fin.bank;
        if (x.dert) ozelAct(w, id, "care");
        if (x.hal < 60) ozelAct(w, id, "bakim");
        masraf += c - w.player.money - w.player.fin.bank;
      });
      oran.push((x.toplam - once - masraf) / konan);
      if (w.place) gec(w, FIRST);
    }
    const orta = oran.reduce((a, b) => a + b, 0) / oran.length;
    assert.ok(orta > 0.05 && orta < 0.17, `${semt}: ${(orta * 100).toFixed(1)} in a hundred`);
  }
});

test("left to itself it goes to seed: troubles stay, the state falls, the money with it", () => {
  const w = zengin(5), id = hazir(w, "mamak"), q = mulkOf("mamak")!, x = benimki(w, q.id)!;
  gunler(w, 300);
  assert.ok(x.dert && x.hal < 30);
  const v = ozelView(w, id);
  assert.equal(v.groups[0].title, "Dert");
  assert.ok(w.player.phone.msgs.length <= 60, "it does not fill the telephone");
  assert.ok(ozelAct(w, id, "care").length > 10 && !x.dert);
  gec(w, FIRST);
});

test("in parts: twelve of them, and lost with half of it back after six weeks without paying", () => {
  const w = zengin(8), id = kapida(w, "bornova"), q = mulkOf("bornova")!;
  ozelAct(w, id, "taksit");
  const x = benimki(w, q.id)!, ilk = x.odendi;
  assert.ok(x.borc && ilk < fiyati(q, "bornova") / 2);
  assert.equal(ozelAct(w, id, "sat"), "");
  gunler(w, 361);
  assert.ok(!x.borc && x.odendi > fiyati(q, "bornova") * 1.05, "dearer in the end");
  const f = zengin(9), id2 = kapida(f, "bornova");
  ozelAct(f, id2, "taksit");
  f.player.money = 0;
  f.player.fin.bank = 0;
  gunler(f, 80);
  assert.ok(!f.player.ozel, "gone");
  assert.ok(f.player.fin.bank > ilk * 0.45 && f.player.fin.bank < ilk * 0.55);
  assert.ok(f.player.phone.msgs.some((k) => /eski sahibine/.test(k.text)));
  for (const k of [w, f]) if (k.place) gec(k, FIRST);
});

test("what one does there oneself: once a day each, and it counts for the week", () => {
  const w = zengin(12), id = hazir(w, FIRST), q = mulkOf(FIRST)!, x = benimki(w, q.id)!;
  while (minuteOf(w) % DAY !== hm(12)) w.tick += TPM;
  const v = ozelView(w, id), is = v.groups.find((g) => g.title === "Burada")!.actions;
  assert.equal(is.length, q.isler.length);
  x.emek = 0;
  w.player.energy = 90;
  assert.ok(ozelAct(w, id, "is:isik").length > 10);
  assert.equal(x.emek, 1);
  assert.equal(ozelAct(w, id, "is:isik"), "", "once a day");
  assert.equal(ozelAct(w, id, "is:yok"), "");
});

test("a save remembers it, the map of its quarter is asked for, and it counts among what one is worth", () => {
  const w = zengin(14), bos = netWorth(w);
  hazir(w, "sincan");
  gec(w, FIRST);
  const w2 = decodeSave(encodeSave(w));
  assert.deepEqual(w2.player.ozel, w.player.ozel);
  assert.ok(ozelServeti(w2) > 10000 && netWorth(w2) < bos);
  assert.ok(!bagliSemtler(w2).is.includes("sincan"), "it is here already");
  assert.equal(ozelSatirlari(w2).length, 1);
  assert.ok(!createWorld(14).player.ozel, "nobody begins with one");
  assert.ok(semtOf("sincan") && spotsOf("sincan"));
});

test("whoever has none is not touched by any of it", () => {
  const a = createWorld(21), b = createWorld(21);
  for (let i = 0; i < TPM * 600; i++) step(a);
  for (let i = 0; i < TPM * 600; i++) step(b);
  assert.equal(encodeSave(a), encodeSave(b));
  assert.ok(!("ozel" in a.player));
});
