// The water, the grass, the fair and the snow (sim/play/su.ts, sim/play/gezi.ts): that each of them is there in its own weeks and nowhere else, that one swims
// further a step at a time, that the sun and a dive can cost something, that a ring finds whose it was, that two on the grass and two in a boat come to
// the end of their hour, that children and somebody dear are what a fair is for, and that a man of snow stands until he does not.
import test from "node:test";
import assert from "node:assert/strict";
import type { Npc, World } from "../core/types.ts";
import { DAY, TPM, dateOf, dayOf, dowOf, hm, minuteOf } from "../core/time.ts";
import { isWinter } from "../core/season.ts";
import { momentAct, momentView, ownToAnswer, quietWay } from "../sim/work/career.ts";
import { makeKid } from "../sim/family/child.ts";
import { createWorld } from "../sim/create.ts";
import { disBench, disDates, disMinute, sorDis, vardir } from "../sim/play/dis.ts";
import { davet, davetSans, disOlay, geziCall, geziOf, geziSay, piknikGunu, sandalAyi } from "../sim/play/gezi.ts";
import { aksDo, aksMinute } from "../sim/play/aksam.ts";
import { huyOf } from "../sim/body/habit.ts";
import { hevesOf } from "../sim/body/heves.ts";
import { disOf } from "../sim/play/oyun.ts";
import { ATTRS } from "../sim/rpg.ts";
import { inSeason } from "../sim/play/sea.ts";
import { serviceAct, serviceView } from "../sim/services.ts";
import { bulunan, dalisTale, lunaCocuk, lunaGunu, suGrup, suSans, yuzSans, yuzucu } from "../sim/play/su.ts";
import type { Way } from "../world/crime/nizam.ts";
import { SERVICES, isOpen } from "../world/map.ts";
import { BULUNAN, CIMENDE, DALIS, HAVLU, KAR, LUNA, SANDAL, SANDALDA, YUZUK, YUZUS, YUZ_SOZ } from "../world/play/su.ts";

/** The first day from `from` on that is a date in month `mo`. */
const tarih = (mo: number, d: number, from = 0): number => {
  let day = from;
  while (dateOf(day * DAY).mo !== mo || dateOf(day * DAY).d !== d) day++;
  return day;
};
function life(day: number, tod: number, seed = 5): World {
  const w = createWorld(seed, "Deniz", undefined, true, {}),
    p = w.player;
  if (p.opening) p.opening.at = "";
  go(w, day * DAY + tod);
  Object.assign(p, { money: 600, hunger: 40, energy: 95 });
  p.fin.bank = 1000;
  p.rent.due = p.phone.plan = p.career.next = 1e12;
  p.service.st = "yapti";
  if (p.family) p.family.next = 1e12;
  if (p.nizam) p.nizam.adam.next = p.nizam.rica.next = 1e12;
  huyOf(w).f.ilk = 1e9;
  for (const n of w.npcs) n.hidden = n.hidden === "away" ? null : n.hidden;
  return w;
}
const go = (w: World, m: number): void => {
    w.tick = (m - 300) * TPM;
    w.weather = { kind: "clear", from: 0, to: 0 };
  },
  npc = (w: World, id: string): Npc => w.npcs.find((n) => n.id === id)!,
  free = (w: World): void => void Object.assign(w.player, { held: null, sleepUntil: 0, energy: 95, hunger: 40 }),
  purse = (w: World): number => w.player.money + w.player.fin.bank,
  acts = (w: World, id: string): { id: string; off?: string }[] => serviceView(w, id).groups.flatMap((g) => g.actions),
  open = (w: World, id: string): string[] => acts(w, id).filter((a) => !a.off).map((a) => a.id),
  // a calm sea, whatever the wind has settled for that day
  durgun = (w: World, id: string): World => {
    for (let k = 0; k < 40 && acts(w, id).some((a) => a.off === "dalga var") ; k++) go(w, minuteOf(w) + DAY);
    return w;
  };

test("everything has its weeks: the steps, the boats, the grass, the lamps and the snow; and each of them can be walked to", () => {
  const w = life(tarih(6, 10), hm(12));
  const seen = { deniz: 0, sandal: 0, luna: 0, kar: 0, piknik: 0 };
  for (let d = 0; d < 365; d++) {
    const m = d * DAY + hm(12),
      { mo } = dateOf(m),
      there: [keyof typeof seen, boolean, boolean][] = [
        ["luna", vardir("luna", m), mo === 7 || mo === 8], ["kar", vardir("kar", m), isWinter(m)], ["sandal", sandalAyi(m), mo >= 4 && mo <= 10], ["piknik", piknikGunu(m), dowOf(m) === 6 && mo >= 5 && mo <= 9], ["deniz", inSeason(m), mo >= 6 && mo <= 9],
      ];
    for (const [k, is, may] of there) {
      if (is) seen[k]++;
      assert.ok(!is || may, `${k} on day ${d}`);
    }
  }
  assert.ok(seen.luna === 17 && seen.kar > 40 && seen.kar < 80 && seen.sandal > 200 && seen.piknik >= 20 && seen.deniz > 60, JSON.stringify(seen));
  for (const id of ["jeton", "pota", "sandal", "luna", "kar"]) {
    const s = SERVICES.find((q) => q.id === id)!;
    assert.ok(isOpen(Math.floor(s.x), Math.floor(s.y)), `${id} stands on ground`);
    // by foot, from the middle of the square
    const seenAt = new Set<string>(["24,18"]),
      row = [[24, 18]];
    let there = false;
    while (row.length && !there) {
      const [x, y] = row.shift()!;
      there = x === Math.floor(s.x) && y === Math.floor(s.y);
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const k = `${x + a},${y + b}`;
        if (seenAt.has(k) || !isOpen(x + a, y + b)) continue;
        seenAt.add(k);
        row.push([x + a, y + b]);
      }
    }
    assert.ok(there, `${id} can be reached`);
  }
  assert.ok(serviceView(w, "luna").closed && serviceView(w, "kar").closed && !serviceView(w, "sandal").closed);
  const winter = life(tarih(1, 20), hm(12));
  assert.ok(serviceView(winter, "sandal").closed && !suGrup(winter).length && !serviceView(winter, "kar").closed);
  // the lamps are spoken of a fortnight before
  go(w, tarih(7, 8) * DAY + hm(12));
  assert.ok(disDates(w).some((q) => q.title === LUNA.ad && dateOf(q.m).d === 20));
});

test("every question of it can be answered by anybody, and says how it goes wrong", () => {
  const letters = "amprsthnioeybul",
    all = [...CIMENDE.flat(), ...SANDALDA.flat(), SANDAL.firtina, LUNA.carpan, KAR.top];
  assert.equal(new Set(all.map((s) => s.id)).size, all.length);
  for (const s of all) {
    assert.ok(s.ways.length >= 2 && s.ways.length <= 3, s.id);
    assert.ok(s.ways.some((q: Way) => !q[1] && !/(^| )p-/.test(q[3])), `${s.id}: a way for whoever has nothing`);
    for (const [label, check, ok, fx, no, nofx] of s.ways) {
      assert.ok(label.length <= 46, `${s.id}: ${label}`);
      assert.equal(!!check, no !== undefined, `${s.id}: ${label}`);
      if (check) assert.ok(ATTRS.includes(check[0] as (typeof ATTRS)[number]) && check[1] >= 3 && check[1] <= 7, `${s.id}: ${check}`);
      for (const t of [s.t, ok, ...(no ? [no] : [])]) assert.match(t, /[.!?…"]$/, `${s.id}: ${t}`);
      for (const q of [fx, ...(nofx ? [nofx] : [])].join(" ").split(" ").filter(Boolean)) assert.ok(q.startsWith("!") || (letters.includes(q[0]) && Number.isFinite(Number(q.slice(1)))), `${s.id}: ${q}`);
    }
  }
  for (const b of BULUNAN) assert.ok(b.id === "yuzuk" || /[.!?…"]$/.test(b.t), b.id);
  // nobody is told how long a breath can be held, and everybody is told when to come up
  for (const t of [DALIS.not, DALIS.kural, ...DALIS.soru, DALIS.cekti]) assert.ok(!/saniye|dakika tut|\d+ ?sn/.test(t), t);
  assert.match(DALIS.kural, /çık/);
});

test("five distances, one after the other, by one's own arms or by the dice; arms learn, waves and a glass keep one ashore", () => {
  const w = durgun(life(tarih(7, 2), hm(11)), "deniz"),
    p = w.player;
  assert.ok(open(w, "deniz").includes("kulac") && disBench(w, "deniz", "kulac")?.oyun === "kulac");
  const weak = yuzSans(w, 3);
  p.done.deniz = 12;
  assert.ok(yuzucu(w) >= 4 && yuzSans(w, 3) > weak + 0.2);
  p.body.alkol = 20;
  assert.ok(!open(w, "deniz").includes("kulac"));
  p.body.alkol = 0;
  for (const q of YUZUS) {
    free(w);
    durgun(w, "deniz");
    const at0 = p.dis?.yuz ?? 0;
    assert.ok(YUZ_SOZ.olmadi.includes(serviceAct(w, "deniz", "kulac:0.40", 0)) && (p.dis?.yuz ?? 0) === at0, "half-way is not there");
    assert.equal(acts(w, "deniz").find((a) => a.id === "kulac")!.off, "bugün yüzdün");
    go(w, minuteOf(w) + DAY);
    free(w);
    durgun(w, "deniz");
    assert.ok(serviceAct(w, "deniz", "kulac:0.70", 0).startsWith(q.oldu), q.ad);
    go(w, minuteOf(w) + DAY);
  }
  assert.ok(p.dis!.yuz === YUZUS.length && p.duygu!.l.some((q) => q[1] === "denizde"));
});

test("a towel: an hour is an hour; the second one without cream is a night on one's stomach, with cream it is not", () => {
  const w = life(tarih(7, 12), hm(12)),
    p = w.player;
  let blood = p.stats.saglik;
  serviceAct(w, "deniz", "krem", 0);
  free(w);
  assert.equal(serviceAct(w, "deniz", "krem", 0), HAVLU.kremli);
  assert.ok(p.stats.saglik >= blood && p.dis!.f.krem === 3 && !((p.dis!.f.yanik ?? 0) > minuteOf(w)));
  free(w);
  assert.ok(!open(w, "deniz").includes("krem") && !open(w, "deniz").includes("havlu"), "two of them a day");
  go(w, minuteOf(w) + DAY);
  blood = p.stats.saglik;
  serviceAct(w, "deniz", "havlu", 0);
  free(w);
  const said = `${p.dis!.f.yanik ?? 0}` === "0" ? serviceAct(w, "deniz", "havlu", 0) : HAVLU.yandi;
  assert.ok(said.startsWith(HAVLU.yandi) && p.stats.saglik < blood && p.duygu!.l.some((q) => q[1] === "yandin"));
  // and it is felt the next day, before noon
  go(w, (dayOf(minuteOf(w)) + 1) * DAY + hm(11, 30));
  free(w);
  disMinute(w, minuteOf(w));
  assert.ok(HAVLU.aci.includes(w.toast!.text));
  go(w, tarih(7, 20) * DAY + hm(8));
  assert.ok(!open(w, "deniz").includes("havlu"), "no sun, no towel");
});

test("under the tower: deeper or up again, asked every time; what is there, whose ring it was, and who pulls the rope", () => {
  const found = new Map<string, number>();
  let up = 0,
    ring = 0;
  for (let s = 1; s <= 60; s++) {
    const w = durgun(life(tarih(8, 10), hm(12), s), "sikkale"),
      p = w.player;
    Object.assign(p.rpg.attr, { beden: 7, irade: 8 });
    assert.ok(open(w, "sikkale").includes("dalis"));
    serviceAct(w, "sikkale", "dalis", 0);
    let deep = 0;
    for (let k = 0; k < 5 && p.career.at?.id.startsWith("dalis"); k++) {
      const v = momentView(w)!;
      assert.ok(v.ways.length === 2 && ownToAnswer(p.career.at) && v.title === DALIS.ad && v.text === DALIS.soru[deep]);
      assert.ok(Math.abs(v.ways[0].chance! - suSans(w, "dalis", deep, 0)!) < 1e-9);
      momentAct(w, s % 3 === 0 && deep ? "1" : "0");
      deep++;
    }
    if (p.career.at?.id.startsWith("yuzuk")) {
      ring++;
      const n = npc(w, p.career.at.id.split(":")[1]),
        rel = n.rel.player ?? 0,
        v = momentView(w)!;
      assert.ok(v.text.includes(n.title) && v.ways.length === YUZUK.yol.length);
      momentAct(w, "0");
      assert.ok((n.rel.player ?? 0) >= rel + 15, "it is hers again");
    }
    assert.ok(!p.career.at && p.held === "deniz" && p.done.denizDay === dayOf(minuteOf(w)));
    if (p.done.dalis) for (const b of BULUNAN) found.set(b.id, (found.get(b.id) ?? 0) + (p.done[`bul_${b.id}`] ?? 0));
    else up++;
    free(w);
    assert.equal(acts(w, "sikkale").find((a) => a.id === "dalis")?.off, "bugün daldın");
  }
  assert.ok(up >= 4 && up <= 45 && ring >= 1 && [...found.values()].filter(Boolean).length >= 5, `${up} ${ring} ${JSON.stringify([...found])}`);
  // the deeper, the rarer; a stone, a watch and a ring are there once
  const w = life(tarih(8, 10), hm(12));
  disOf(w);
  Object.assign(w.player.done, { bul_yuzuk: 1, bul_saat: 1, bul_tas: 1 });
  for (let k = 0; k < 300; k++) {
    go(w, minuteOf(w) + 7);
    assert.ok(BULUNAN.find((b) => b.id === bulunan(w, 0).id)!.en === 0 && bulunan(w, 2).en < 2);
  }
  assert.equal(dalisTale(2).ways[0][0], "Elini uzat, al");
});

test("a rowing boat: an hour of it a day, fish for a bucket, and a wind that turns now and then", () => {
  let storm = 0;
  for (let s = 1; s <= 40; s++) {
    const w = durgun(life(tarih(6, 12), hm(11), s), "sandal"),
      p = w.player,
      cash = purse(w);
    if (serviceView(w, "sandal").closed) continue;
    p.fish = 0;
    serviceAct(w, "sandal", "acik", 0);
    assert.ok(Math.abs(cash - purse(w) - SANDAL.tl) < 0.01);
    const n = p.fish;
    assert.ok(n >= 3);
    if (p.career.at) {
      storm++;
      assert.ok(momentView(w)!.text === SANDAL.firtina.t);
      momentAct(w, quietWay(w)!);
      assert.equal(p.fish, 0, "whoever lets go of the bucket keeps the boat");
    } else assert.equal(p.held, "deniz");
    free(w);
    assert.equal(acts(w, "sandal").find((a) => a.id === "kurek")!.off, "bugün çıktın");
  }
  assert.ok(storm >= 2 && storm <= 14, String(storm));
  const w = durgun(life(tarih(6, 12), hm(11)), "sandal"),
    strong = w.player.stats.guc;
  assert.equal(disBench(w, "sandal", "kurek")?.oyun, "kurek");
  assert.ok(serviceAct(w, "sandal", "kurek:0.90", 0).includes(SANDAL.iyi) && w.player.stats.guc > strong);
});

test("two on the grass and two in a boat: asked, waited for, and the whole hour of it to the end", () => {
  for (const k of ["piknik", "sandal"] as const) {
    let done = 0;
    for (let s = 1; s <= 6; s++) {
      const w = life(tarih(6, 14), hm(13), s),
        p = w.player,
        n = npc(w, "elif");
      n.rel.player = 70;
      const o = disOlay(w, k)!;
      assert.ok(o && davetSans(w, n, o) > 0.3);
      assert.ok(geziSay(w, n, "gez:cagir").opts!.some((q) => q.id === `gez:yer:${k}`), k);
      for (let i = 0; i < 12 && !geziOf(w).plan; i++) {
        delete geziOf(w).f["d:elif"];
        davet(w, n, o);
      }
      assert.ok(geziOf(w).plan, `${k} ${s}`);
      go(w, o.m);
      const at = geziCall(w)!;
      Object.assign(p, { x: at.x, y: at.y });
      Object.assign(n, { hidden: null, x: at.x + 1, y: at.y });
      const rel = n.rel.player,
        moral = (p.stats.moral = 40);
      aksDo(w);
      for (let i = 0; i < 40 * 5 && geziOf(w).plan; i++) {
        if (p.career.at) {
          const v = momentView(w)!;
          assert.ok(v.who.name === n.title || v.text.length > 20);
          momentAct(w, quietWay(w)!);
        }
        p.held = null;
        p.sleepUntil = 0;
        go(w, minuteOf(w) + 5);
        aksMinute(w, minuteOf(w));
      }
      if (!geziOf(w).plan) {
        done++;
        assert.ok(n.rel.player! > rel && p.stats.moral > moral && p.done[`gez_${k}`] === 1 && n.hidden !== n.home, `${k} ${s}`);
      }
    }
    assert.equal(done, 6, k);
  }
});

test("the fair: two weeks, lamps from six, everything on it once a night; a child and somebody dear are what it is for", () => {
  const w = life(tarih(7, 25), hm(20)),
    p = w.player,
    s = SERVICES.find((q) => q.id === "luna")!;
  Object.assign(p, { x: s.x, y: s.y });
  for (const n of w.npcs) Object.assign(n, { x: 20, y: 15 });
  assert.ok(lunaGunu(minuteOf(w)) && open(w, "luna").length >= 5 && !lunaCocuk(w));
  assert.ok(LUNA.donme.includes(serviceAct(w, "luna", "donme", 0)));
  assert.ok(!open(w, "luna").includes("donme"));
  // somebody dear beside one
  const n = npc(w, "elif");
  Object.assign(n, { x: s.x + 1, y: s.y, hidden: null });
  Object.assign(p.love, { who: "elif", stage: 2, huzur: 50 });
  n.rel.player = 40;
  assert.ok(serviceAct(w, "luna", "tunel", 0).includes(n.title) && p.love.huzur > 50 && n.rel.player! > 42);
  serviceAct(w, "luna", "carpisan", 0);
  assert.ok(p.career.at?.id === "carpan:elif" && momentView(w)!.text.includes(n.title));
  momentAct(w, quietWay(w)!);
  assert.equal(disBench(w, "luna", "balon")?.oyun, "nisan");
  assert.ok(serviceAct(w, "luna", "balon:0.85", 0).startsWith(LUNA.odul[2][1]));
  p.love.kids = [makeKid(w, minuteOf(w) - 7 * 365 * DAY, "elif", "Ada")];
  const joy = p.love.kids[0].nese;
  assert.equal(lunaCocuk(w)?.name, p.love.kids[0].name);
  assert.ok(serviceAct(w, "luna", "cocuk", 0).includes(p.love.kids[0].name) && p.love.kids[0].nese > joy);
  go(w, tarih(7, 25) * DAY + hm(14));
  assert.equal(serviceView(w, "luna").closed, LUNA.kapali);
  go(w, tarih(8, 6) * DAY + hm(20));
  assert.ok(serviceView(w, "luna").closed);
});

test("snow: a man of it who stands a week or so, a ball at somebody, a washing-up bowl down the slope", () => {
  const w = life(tarih(1, 14), hm(13)),
    p = w.player,
    s = SERVICES.find((q) => q.id === "kar")!;
  Object.assign(p, { x: s.x, y: s.y });
  for (const n of w.npcs) Object.assign(n, { x: 90, y: 15 });
  assert.ok(open(w, "kar").includes("adam") && !open(w, "kar").includes("topu"), "nobody there to throw at");
  // the first of a winter leaves some snow over, and that is asked about; what was made is said then too
  assert.ok(KAR.adam.includes(serviceAct(w, "kar", "adam", 0) || p.house.laf!) && p.dis!.kar && p.held === "kar");
  if (p.career.at) {
    assert.equal(p.career.at.id, "cakis:adam");
    momentAct(w, quietWay(w));
  }
  free(w);
  assert.ok(!open(w, "kar").includes("adam") && KAR.kizak.includes(serviceAct(w, "kar", "kizak", 0)));
  free(w);
  const n = npc(w, "riza");
  Object.assign(n, { x: s.x + 2, y: s.y, hidden: null });
  serviceAct(w, "kar", "topu", 0);
  assert.ok(p.career.at?.id === "top:riza" && momentView(w)!.text.includes(n.title));
  momentAct(w, quietWay(w)!);
  assert.ok(!p.career.at && p.held === "kar");
  let days = 0;
  const lines = w.feed.length;
  while (p.dis!.kar && days < 60) {
    go(w, minuteOf(w) + DAY);
    disMinute(w, Math.floor(minuteOf(w) / 5) * 5);
    days++;
  }
  assert.ok(days >= 4 && days <= 12 && w.feed.length > lines, String(days));
  assert.ok([...KAR.bozuk, KAR.eridi].some((t) => w.feed.some((q) => q.text === t)));
  hevesOf(w);
  sorDis(w, "top:riza", "kar", true);
  assert.equal(momentView(w)!.k, "dis");
});
