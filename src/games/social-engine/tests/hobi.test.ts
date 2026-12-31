// What one's own hands are for (sim/play/hobi.ts): that an hour at it teaches something and the third in a day hardly anything, that it does not pay like work,
// that a picture is a picture of what was seen, that four pots want a month and some water, that six evenings with somebody who knows are worth the money
// and that every answer in them is an answer, and that a room full of people is there on the last Friday of the month and on no other.
import test from "node:test";
import assert from "node:assert/strict";
import type { World } from "../core/types.ts";
import { DAY, TPM, dateOf, dayOf, dowOf, hm, minuteOf } from "../core/time.ts";
import { momentAct, momentView, ownToAnswer, workDo, workStop } from "../sim/work/career.ts";
import { createWorld } from "../sim/create.ts";
import { step, stepMany } from "../sim/engine.ts";
import { mutfakOf } from "../sim/family/ev.ts";
import { FURN, thingNear } from "../sim/family/house.ts";
import {
  BOYALAR, TUVAL, akildan, aletVar, ayinda, boy, calis, calisWhy, deger, ek, hobiDates, hobiMinute, hobiOf, hobiOptions, hobiSay, hobiSheet, kac, kursYaz, mikCal, mikNow, mikYaz, resimAct, resimWhy, resimYap, salon, sokakCal, sokakHali, sokakWhy, sonCuma, sula, topla, tuvale, yolu,
} from "../sim/play/hobi.ts";
import { belgePay } from "../sim/street/meclis.ts";
import { serviceAct, serviceView } from "../sim/services.ts";
import { adaylar, cek, zanOf } from "../sim/play/zanaat.ts";
import { duy } from "../sim/body/duygu.ts";
import { BITKILER, HOBILER, KURSLAR, MIKROFON, SOKAKTA, VERDI, type HobiId } from "../world/play/hobi.ts";

const HOME: [number, number] = [12.4, 4.6],
  STREET: [number, number] = [30.5, 15.5],
  IDS = Object.keys(HOBILER) as HobiId[];
function life(seed = 5, day = 60, tod = hm(15), at = HOME): World {
  const w = createWorld(seed, "Deniz", undefined, true, {}),
    p = w.player;
  if (p.opening) p.opening.at = "";
  stepMany(w, TPM);
  w.tick = (day * DAY + tod - 300) * TPM;
  w.weather = { kind: "clear", from: 0, to: 0 };
  Object.assign(p, { money: 600, hunger: 10, energy: 90, x: at[0], y: at[1], held: null, sleepUntil: 0 });
  Object.assign(p.stats, { saglik: 85, moral: 60 });
  p.fin.bank = 3000;
  p.rent.due = p.phone.plan = p.career.next = 1e12;
  p.service.st = "yapti";
  p.career.at = null;
  if (p.family) p.family.next = 1e12;
  p.house.items = [["saz", 8, 5], ["boya", 11, 8], ["saksi", 12, 8], ["tezgahcik", 8, 8]].map(([k, x, y], i) => ({ id: 901 + i, k: k as string, x: x as number, y: y as number }));
  return w;
}
const now = (w: World): number => minuteOf(w),
  to = (w: World, day: number, tod: number): void => void (w.tick = (day * DAY + tod - 300) * TPM),
  free = (w: World): void => void Object.assign(w.player, { held: null, sleepUntil: 0, energy: 90 }),
  mean = (l: number[]): number => l.reduce((a, b) => a + b, 0) / l.length,
  crowd = (w: World, n: number): void => w.npcs.forEach((q, i) => Object.assign(q, i < n ? { x: w.player.x + 1 + (i % 4) * 0.6, y: w.player.y + (i >> 2) * 0.6, hidden: null, act: { type: "idle", until: 1e12 } } : { x: 90, hidden: "x" }));

test("seven of them, five steps each: a week to begin, a season to be good, and nobody buys the skill", () => {
  assert.equal(IDS.length, 7);
  /** The three of the second shelf (sim/play/zanaat.ts), an evening each: a sentence, an hour of a sweater, a photograph of the square. */
  const shelf: Partial<Record<HobiId, (w: World) => void>> = {
    yazi: (w) => void serviceAct(w, "zanaat", `cum:${adaylar(w)[1]}`, 0),
    orgu: (w) => {
      if (!zanOf(w).sis) serviceAct(w, "zanaat", "sis:kazak", 0);
      serviceAct(w, "zanaat", "elle:orgu:0.60", 0);
    },
    foto: (w) => {
      Object.assign(w.player, { x: 30, y: 18.5 });
      cek(w, 0.6);
    },
  };
  for (const id of IDS) {
    const d = HOBILER[id];
    assert.ok(d.basamak.length === 6 && new Set(d.basamak).size === 6 && d.acemi.length >= 4 && d.usta.length >= 4 && d.alet in FURN, id);
    if (id === "resim" || id === "bahce") continue;
    const w = life(),
      steps: number[] = [];
    if (shelf[id]) w.player.house.items.push(...["daktilo", "orgu", "foto"].map((k, i) => ({ id: 950 + i, k, x: 8 + i, y: 4 })));
    for (let i = 1; kac(w.player, id) < 5; i++) {
      const lv = kac(w.player, id);
      Object.assign(w.player, { money: 600, energy: 90 });
      if (shelf[id]) shelf[id](w);
      else assert.equal(calis(w, id, 0.6), d.is);
      assert.equal(w.player.held, "hobi");
      assert.ok((w.player.house.laf ?? "").length > 15);
      free(w);
      w.tick += DAY * TPM;
      if (kac(w.player, id) > lv) steps.push(i);
      assert.ok(i < 90, `${id}: never`);
    }
    assert.ok(steps[0] <= 3 && steps[1] <= 8 && steps[4] >= 22 && steps[4] <= 48, `${id}: ${steps}`);
  }
  assert.equal(yolu(life().player, "muzik"), 0);
});

test("an hour at it: the first in a day is worth the most, a clear head more, and how it went under the fingers counts", () => {
  const xp = (n: number, el: number | null, feel = ""): number => {
    const w = life();
    if (feel) duy(w, feel, "", 1.6);
    let was = 0;
    for (let i = 0; i < n; i++) {
      was = w.player.hobi?.k.muzik?.xp ?? 0;
      calis(w, "muzik", el);
      free(w);
      w.tick += 60 * TPM;
    }
    return w.player.hobi!.k.muzik!.xp - was;
  };
  assert.ok(xp(2, 0.5) < xp(1, 0.5) * 0.7 && xp(3, 0.5) < xp(1, 0.5) * 0.4);
  assert.ok(xp(1, 1) > xp(1, null) && xp(1, null) > xp(1, 0));
  assert.ok(xp(1, 0.5, "okudun") > xp(1, 0.5) * 1.6, "twice as far on a day with something in the air");
  // why not
  const w = life();
  assert.equal(calisWhy(w, "muzik"), "");
  to(w, 60, hm(23, 30));
  assert.match(calisWhy(w, "muzik"), /üst kat/);
  assert.equal(calisWhy(w, "tamir"), "", "a screwdriver wakes nobody");
  const v = life(5, 60, hm(15), STREET);
  assert.equal(calisWhy(v, "muzik"), "evde");
  v.player.house.items = [];
  assert.match(calisWhy(v, "muzik"), /ister/);
  assert.ok(!aletVar(v.player, "resim"));
});

test("a tune of one's own comes to whoever is good at it, a radio goes for a little money, and neither pays like work", () => {
  const w = life(),
    p = w.player;
  hobiOf(w).k.muzik = { lv: 3, xp: 200, m: 0, n: 0 };
  hobiOf(w).k.tamir = { lv: 2, xp: 100, m: 0, n: 0 };
  const cash = p.money;
  for (let i = 0; i < 90; i++) {
    calis(w, i % 2 ? "muzik" : "tamir", 0.7);
    free(w);
    w.tick += DAY * TPM;
  }
  const s = p.hobi!.sarki;
  assert.ok(s.length >= 1 && s.length <= 2 && s.every((t) => /^\S.*\S$/.test(t) && !/undefined/.test(t)), s.join(" | "));
  const got = p.money - cash;
  assert.ok(got > 100 && got / 90 < 12, `₺${got} in three months`);
  assert.ok((p.hobi!.f.eser ?? 0) >= 6);
});

test("in the street: where somebody is, by day, dry, and once in three hours; it brings a handful of coins", () => {
  const w = life(5, 60, hm(15), STREET),
    p = w.player;
  crowd(w, 6);
  assert.match(sokakWhy(w), /önce evde/);
  hobiOf(w).k.muzik = { lv: 2, xp: 90, m: 0, n: 0 };
  assert.equal(sokakWhy(w), "");
  w.weather = { kind: "rain", from: 0, to: 1e12 };
  assert.match(sokakWhy(w), /ıslanır/);
  w.weather = { kind: "clear", from: 0, to: 0 };
  crowd(w, 1);
  assert.match(sokakWhy(w), /kimse yok/);
  crowd(w, 6);
  sokakCal(w, 0.7);
  free(w);
  assert.match(sokakWhy(w), /dinlensin/);
  to(w, 60, hm(23));
  assert.match(sokakWhy(w), /bu saatte/);
  // what a quarter of an hour's worth of listeners leaves
  const purse = (lv: number, el: number | null): number => mean(Array.from({ length: 60 }, (_, i) => {
    const v = life(i + 1, 60, hm(16), STREET);
    v.rng2 = i * 7919;
    crowd(v, 7);
    hobiOf(v).k.muzik = { lv, xp: 100, m: 0, n: 0 };
    const was = v.player.money;
    sokakCal(v, el);
    assert.ok(!/[{}]|undefined/.test(v.player.house.laf!), v.player.house.laf!);
    return v.player.money - was;
  }));
  const [poor, good] = [purse(1, 0.3), purse(5, 0.95)];
  assert.ok(good > poor * 2.5 && good < 45 && poor > 0, `${poor.toFixed(1)} and ${good.toFixed(1)}`);
  assert.ok(SOKAKTA.zabita.length === 2);
  void p;
});

test("a picture is a picture of what was seen: the same place looks the same, a better hand has more colours and puts them where they are", () => {
  assert.equal(new Set(BOYALAR).size, 24);
  const { en, boy: high } = TUVAL,
    // red on the left, sea on the right, and a yellow sun in the middle of the sky
    seen = Array.from({ length: en * high }, (_, i) => (Math.hypot((i % en) - 12, Math.floor(i / en) - 4) < 3 ? [255, 210, 60] : i % en < 12 ? [224, 90, 106] : [60, 130, 150])).flat();
  assert.equal(tuvale(seen, 3, 7), tuvale(seen, 3, 7));
  let last = 1e12;
  for (let lv = 0; lv <= 5; lv++) {
    const d = tuvale(seen, lv, 7);
    assert.ok(d.length === en * high && /^[0-9a-n]+$/.test(d));
    // how far it is from what was there
    const off = [...d].reduce((s, c, i) => {
      const h = BOYALAR[parseInt(c, 36)];
      return s + [1, 3, 5].reduce((q, k, j) => q + Math.abs(parseInt(h.slice(k, k + 2), 16) - seen[i * 3 + j]), 0);
    }, 0);
    assert.ok(off <= last, `step ${lv}: ${off} against ${last}`);
    last = off;
  }
  assert.ok(new Set(tuvale(seen, 0, 7)).size <= 4);
  // painted, hung, sold, given
  const w = life(),
    p = w.player,
    h = hobiOf(w);
  assert.equal(serviceAct(w, "hobi", "tuval", 0).length > 10, true);
  assert.equal(h.resim[0].d.length, en * high);
  assert.match(h.resim[0].ad, /./);
  assert.ok(!/[{}]/.test(h.resim[0].ad));
  free(w);
  for (let i = 0; i < 7; i++) {
    resimYap(w, akildan(w));
    free(w);
    w.tick += 300 * TPM;
  }
  assert.match(resimWhy(w), /doldu/);
  const goz = w.player.house.items.length;
  for (const i of [0, 1, 2]) assert.match(resimAct(w, "as", i), /Astın/);
  assert.match(resimAct(w, "as", 3), /üçü de dolu/);
  assert.equal(w.player.house.items.length, goz);
  resimAct(w, "as", 0);
  assert.equal(h.resim.filter((r) => r.as).length, 2);
  h.resim[4].q = 0.9;
  const cash = p.money;
  assert.match(resimAct(w, "sat", 4), /Cansu/);
  assert.equal(p.money - cash, deger(0.9));
  h.resim[4].q = 0.9;
  assert.match(resimAct(w, "sat", 4), /bu hafta/);
  assert.ok(deger(0.3) < 25 && deger(1) <= 160 && deger(1) >= 100);
  const n = w.npcs.find((q) => q.id === "cansu")!;
  n.rel.player = 30;
  assert.ok(hobiOptions(w, n).some((o) => o.id === "hob:resim"));
  const said = hobiSay(w, n, "hob:resim");
  assert.ok(VERDI.map((t) => t.replaceAll("{ad}", n.title)).includes(said) && n.rel.player > 32);
  assert.ok(!hobiOptions(w, n).some((o) => o.id === "hob:resim"), "one a season to the same wall");
});

test("four pots: sown in its month, watered, picked; dry for four days it is no more, and frost takes what is not hardy", () => {
  assert.equal(BITKILER.length, 8);
  for (const b of BITKILER) {
    const mo = b.ay[0],
      // the first day of its month, next year
      day = Array.from({ length: 700 }, (_, i) => 260 + i).find((d) => dateOf(d * DAY).mo === mo && dateOf(d * DAY).d === 2)!,
      w = life(5, day, hm(9)),
      h = hobiOf(w);
    assert.ok(ayinda(b, now(w)), b.id);
    assert.match(ek(w, 0, b.id), /ektin/);
    assert.equal(boy(h.saksi[0]!, now(w)), 0);
    assert.match(topla(w, 0), /Daha değil/);
    for (let d = day + 1; d <= day + b.gun; d++) {
      to(w, d, hm(6, 5));
      hobiMinute(w, now(w));
      to(w, d, hm(9));
      assert.equal(sula(w), "Suladın…");
      free(w);
    }
    assert.ok(boy(h.saksi[0]!, now(w)) >= 1, `${b.id}: ${boy(h.saksi[0]!, now(w))}`);
    assert.ok(topla(w, 0).startsWith(b.t));
    if (b.cicek) {
      assert.equal(h.f.cicek, 1);
      const n = w.npcs.find((q) => q.id === "riza")!;
      n.rel.player = 5;
      assert.ok(hobiOptions(w, n).some((o) => o.id === "hob:cicek"));
      hobiSay(w, n, "hob:cicek");
      assert.ok(n.rel.player >= 9 && !h.f.cicek);
    } else assert.ok((h.f[`h:${b.id === "sogan" ? "biber" : b.id}`] ?? 0) >= 3, b.id);
    assert.equal(!!h.saksi[0], !!(b.kis || b.cicek), "some of them begin again");
  }
  // nobody waters it
  const w = life(5, 60, hm(9)),
    h = hobiOf(w);
  ek(w, 0, "feslegen");
  let gone = 0;
  for (let d = 61; d < 75 && !gone; d++) {
    to(w, d, hm(6, 5));
    hobiMinute(w, now(w));
    if (!h.saksi[0]) gone = d - 60;
  }
  assert.ok(gone >= 6 && gone <= 9, `after ${gone} days`);
  // a tomato in January
  const jan = Array.from({ length: 400 }, (_, i) => 200 + i).find((d) => dateOf(d * DAY).mo === 1 && dateOf(d * DAY).d === 3)!,
    lost = (id: string): number => {
      let n = 0;
      for (let seed = 1; seed <= 20; seed++) {
        const v = life(seed, jan, hm(9));
        hobiOf(v).saksi[0] = { id, m: now(v), su: jan, kuru: 0 };
        for (let d = jan + 1; d < jan + 25 && hobiOf(v).saksi[0]; d++) {
          to(v, d, hm(6, 5));
          hobiOf(v).saksi[0]!.su = d;
          hobiMinute(v, now(v));
        }
        if (!hobiOf(v).saksi[0]) n++;
      }
      return n;
    };
  assert.ok(lost("domates") >= 14 && lost("nane") === 0, `${lost("domates")} of 20`);
  // whoever lives by the routine does not forget
  const u = life(5, 60, hm(7, 55));
  ek(u, 0, "nane");
  u.player.routine.on = true;
  to(u, 62, hm(7, 55));
  hobiMinute(u, now(u));
  assert.equal(hobiOf(u).saksi[0]!.su, 62);
});

test("five courses of six evenings: on their own evening, at their own door, with the same neighbour in the same row; every answer is an answer", () => {
  assert.equal(KURSLAR.length, 5);
  for (const k of KURSLAR) {
    assert.equal(k.ders.length, 6);
    assert.ok(life().npcs.some((n) => n.id === k.hoca), k.hoca);
    const w = life(5, 60, hm(9)),
      p = w.player,
      money = p.money + p.fin.bank;
    assert.match(serviceAct(w, "hobi", `kurs:${k.id}`, 0), /Yazıldın/);
    assert.equal(money - p.money - p.fin.bank, k.para);
    assert.match(kursYaz(w, "saz"), /ikisi birden|yazılısın/);
    const teacher = w.npcs.find((n) => n.id === k.hoca)!.rel.player ?? 0;
    let mate = "";
    for (let i = 0; i < 6; i++) {
      const c = p.hobi!.kurs!;
      assert.deepEqual([dowOf(c.next), c.next % DAY, c.n], [k.gun, k.saat, i]);
      assert.equal(hobiDates(w)[0].m, c.next);
      Object.assign(p, { x: k.at[0], y: k.at[1] });
      w.tick = (c.next - 60 - 300) * TPM;
      assert.notEqual(workStop(w)?.label, "Derse gir", "an hour early the door is shut");
      w.tick = (c.next - 300) * TPM;
      assert.equal(workStop(w)?.label, "Derse gir");
      workDo(w);
      const at = p.career.at!;
      assert.ok(at.k === "hal" && ownToAnswer(at));
      mate ||= at.id.split(":")[2];
      assert.equal(at.id.split(":")[2], mate, "the same one, all six evenings");
      const v = momentView(w)!;
      assert.equal(v.who.name, w.npcs.find((n) => n.id === k.hoca)!.title);
      const got = new Set<string>();
      for (const way of v.ways) {
        const t = structuredClone(w),
          said = momentAct(t, way.id);
        assert.ok(said.length > 15 && !/[{}]|undefined/.test(said), said);
        got.add(JSON.stringify([Math.round(t.player.stats.moral * 10), Math.round((t.player.hobi?.k[k.hobi]?.xp ?? t.player.mutfak?.xp ?? 0) * 10), t.player.stats.maneviyat, t.player.stats.itibar, t.player.stats.sosyallik]));
      }
      assert.equal(got.size, v.ways.length, `${k.id} ${i}: two answers that are the same`);
      momentAct(w, v.ways[0].id);
      free(w);
      p.career.at = null;
    }
    assert.equal(p.hobi!.kurs, null);
    assert.ok((w.npcs.find((n) => n.id === k.hoca)!.rel.player ?? 0) > teacher + 7);
    assert.ok((k.hobi === "yemek" ? mutfakOf(w).lv : kac(p, k.hobi)) >= 2, `${k.id}: ${k.hobi === "yemek" ? mutfakOf(w).lv : kac(p, k.hobi)}`);
    assert.equal(p.hobi!.f.belge, 1, `${k.id}: a paper with a stamp`);
    assert.ok(belgePay(w) >= 1, "and it is worth something across a desk");
    assert.match(kursYaz(w, k.id), /Yeni bitirdin/);
  }
});

test("whoever stays away three times running is no longer on the list", () => {
  const w = life(5, 60, hm(9));
  kursYaz(w, "saz");
  for (let i = 0; i < 3; i++) {
    assert.ok(w.player.hobi!.kurs, String(i));
    w.tick = (w.player.hobi!.kurs!.next + 40 - 300) * TPM;
    hobiMinute(w, now(w));
  }
  assert.equal(w.player.hobi!.kurs, null);
});

test("the last Friday of the month, half past eight, and on no other evening; how it goes is up to one's hands", () => {
  for (let d = 20; d < 420; d += 7) {
    const f = sonCuma(d * DAY + hm(12)),
      day = dayOf(f);
    assert.equal(dowOf(f), 4);
    assert.equal(f % DAY, hm(20, 30));
    assert.notEqual(dateOf((day + 7) * DAY).mo, dateOf(day * DAY).mo, "the last of its month");
    assert.ok(f > d * DAY + hm(12) + 30 && f < (d + 40) * DAY);
  }
  const w = life(5, 60, hm(12)),
    p = w.player;
  assert.match(mikYaz(w), /İkinci basamakta gel/);
  hobiOf(w).k.muzik = { lv: 2, xp: 90, m: 0, n: 0 };
  assert.match(mikYaz(w), /Karabatak/);
  assert.match(mikYaz(w), /Adın listede/);
  const at = p.hobi!.f.mik;
  assert.ok(hobiDates(w).some((q) => q.id === "mikrofon" && q.m === at));
  assert.equal(mikNow(w), null);
  const night = (el: number | null, seed = 5, lv = 3): World => {
    const v = life(seed, 60, hm(12));
    hobiOf(v).k.muzik = { lv, xp: 200, m: 0, n: 0 };
    mikYaz(v);
    v.tick = (v.player.hobi!.f.mik - 300) * TPM;
    Object.assign(v.player, { x: MIKROFON.at[0], y: MIKROFON.at[1] });
    assert.equal(workStop(v)?.label, "Mikrofona çık");
    assert.match(mikCal(v, el), /Işık/);
    assert.ok(!/[{}]|undefined/.test(v.player.house.laf!), v.player.house.laf!);
    return v;
  };
  const good = night(0.95),
    bad = night(0.05, 5, 2);
  assert.ok(good.player.stats.moral > 65 && bad.player.stats.moral < 60, `${good.player.stats.moral} ${bad.player.stats.moral}`);
  assert.ok((good.player.hobi!.f.alkis ?? 0) >= 20 && !bad.player.hobi!.f.alkis);
  assert.ok(bad.player.duygu!.l.some((q) => q[1] === "rezil") && good.player.duygu!.l.some((q) => q[1] === "eserin"));
  assert.ok(salon(night(0.5, 5, 5)) > salon(night(0.5, 5, 2)));
  // not there when one is called: the name is crossed out, no more
  w.tick = (at + 50 - 300) * TPM;
  hobiMinute(w, now(w));
  assert.equal(p.hobi!.f.mik, undefined);
});

test("the page says all of it; what stands at home is reached for with the button, and whoever lives by the routine plays, paints and waters", () => {
  const w = life();
  const v = serviceView(w, "hobi");
  for (const id of ["elle:muzik", "elle:tamir", "tuval", "sula", "sec:0", "kurs:saz", "mik"]) assert.ok(v.groups.some((g) => g.actions.some((a) => a.id === id)), id);
  assert.match(serviceAct(w, "hobi", "sec:2", 0), /Aşağıdan seç/);
  assert.ok(hobiSheet(w).groups.some((g) => g.title === "3. saksıya ne ekilsin?"));
  serviceAct(w, "hobi", "ek:2:nane", 0);
  assert.equal(hobiOf(w).saksi[2]?.id, "nane");
  Object.assign(w.player, { x: 9.4, y: 5.4 });
  assert.ok(["Saza uzan", "Tezgâha otur"].includes(thingNear(w)?.label ?? "") || thingNear(w), thingNear(w)?.label);
  const u = life(8, 60, hm(17));
  Object.assign(u.player.routine, { on: true, food: "disari", free: "ev", work: { k: "yok", from: 540, to: 1080, days: 0 }, quiet: ["selam", "is", "mesaj", "aile", "para", "takvim", "saglik"] });
  u.player.fin.bank = 6000;
  ek(u, 0, "nane");
  for (let i = 0; i < 6 * DAY * TPM && !u.over; i++) {
    step(u);
    if (u.player.career.at && u.tick % 60 === 0) {
      const q = momentView(u);
      if (q) momentAct(u, q.ways.at(-1)!.id);
      else u.player.career.at = null;
    }
  }
  const h = u.player.hobi!;
  assert.ok((h.k.muzik?.xp ?? 0) > 0 && h.resim.length > 0, JSON.stringify([h.k, h.resim.length]));
  assert.ok(h.saksi[0], "and the mint is alive");
});

test("what the street gives runs out where it is asked too often, and one can read why before a string is touched", () => {
  const w = life(9, 60, hm(18), STREET),
    p = w.player,
    f = hobiOf(w).f;
  crowd(w, 8);
  hobiOf(w).k.muzik = { lv: 5, xp: 500, m: 0, n: 0 };
  const fresh = sokakHali(w);
  assert.equal(fresh.taze, 1);
  assert.match(fresh.neden.join(), /köşe taze.*iş çıkışı/);
  assert.match(JSON.stringify(hobiSheet(w)), /Köşe taze, iş çıkışı kalabalığı\./, "on the button, before it is pressed");
  sokakCal(w, 0.7);
  free(w);
  const again = sokakHali(w).taze;
  assert.ok(again < 0.7, `the same faces: ${again}`);
  assert.equal(sokakHali(w, p.x + 30, p.y).taze, 1, "another corner has not heard it");
  assert.equal(f.sokakN, 1);
  assert.ok(p.energy < 100, "it takes something out of one");
  // half of it is forgotten by the next evening, all of it within the week, and nothing is kept in mind for ever
  to(w, 61, hm(18));
  assert.ok(sokakHali(w).taze > again && sokakHali(w).taze < 1);
  to(w, 72, hm(18));
  assert.ok(sokakHali(w).taze > 0.99);
  p.x += 30;
  crowd(w, 8);
  sokakCal(w, 0.7);
  free(w);
  assert.equal(Object.keys(f).filter((k) => k.startsWith("kose:")).length, 2, "one corner and its day");
});

test("the hour, a wet pavement, the third set and a day of carrying boxes all count; mastery is not a matter of a week", () => {
  const w = life(11, 60, hm(18), STREET),
    p = w.player,
    f = hobiOf(w).f;
  hobiOf(w).k.muzik = { lv: 3, xp: 200, m: 0, n: 0 };
  const evening = sokakHali(w).saat;
  to(w, 60, hm(10, 30));
  assert.ok(sokakHali(w).saat < evening * 0.7);
  const m = minuteOf(w);
  w.weather = { kind: "rain", from: m - 60, to: m - 5 };
  assert.ok(sokakHali(w).hava < 1);
  assert.match(sokakHali(w).neden.join(), /yağmur yeni dindi/);
  w.weather = { kind: "clear", from: 0, to: 0 };
  assert.equal(sokakHali(w).yorgun, 0);
  f.is0 = 4;
  p.done.gig = 7;
  assert.ok(sokakHali(w).yorgun >= 0.17, "three jobs since morning");
  assert.match(sokakHali(w).neden.join(), /ellerin ağır/);
  p.done.gig = 4;
  Object.assign(f, { sokakGun: dayOf(m), sokakN: 3 });
  assert.ok(sokakHali(w).yorgun >= 0.13, "the fourth set of the day");
  // who plays three times every day and practises once is no master within two weeks
  const v = life(12, 60, hm(12), STREET);
  hobiOf(v).k.muzik = { lv: 1, xp: 28, m: 0, n: 0 };
  let day = 60;
  while (kac(v.player, "muzik") < 5 && day < 160) {
    for (const h of [12, 16, 19]) {
      to(v, day, hm(h));
      crowd(v, 7);
      v.weather = { kind: "clear", from: 0, to: 0 };
      sokakCal(v, 0.6);
      free(v);
    }
    day++;
  }
  assert.ok(day - 60 >= 14 && day - 60 <= 60, `${day - 60} days`);
});

test("a life saved before the street kept count opens as it was, and is paid as anybody is", () => {
  const w = life(13, 60, hm(17), STREET),
    p = w.player;
  hobiOf(w).k.muzik = { lv: 5, xp: 700, m: 0, n: 0 };
  hobiOf(w).f = { sokak: 240, sokakta: minuteOf(w) - DAY };
  p.done.gig = 90;
  crowd(w, 8);
  const cash = p.money;
  assert.equal(sokakHali(w).yorgun, 0, "ninety jobs of the past are not today's");
  assert.equal(sokakWhy(w), "");
  sokakCal(w, 0.8);
  assert.ok(p.money > cash + 5 && p.money < cash + 45, `₺${p.money - cash}`);
  assert.equal(hobiOf(w).f.sokak, 241);
  assert.equal(kac(p, "muzik"), 5, "nobody unlearns");
});
