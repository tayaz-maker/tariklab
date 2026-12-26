// An evening out (sim/play/gezi.ts): that what is on is on whoever asks, that every question of it can be answered by anybody, that whoever is asked comes on
// their own feet and is hurt if nobody opens, that a whole evening goes from the poster to the pavement, what a library and somebody's pencil do, and that
// a thing chosen for one person is worth more than a thing.
import test from "node:test";
import assert from "node:assert/strict";
import type { Npc, World } from "../core/types.ts";
import { DAY, TPM, dateOf, dayOf, dowOf, hm, minuteOf } from "../core/time.ts";
import { agenda } from "../sim/time/agenda.ts";
import { momentAct, momentView, quietWay } from "../sim/work/career.ts";
import { createWorld } from "../sim/create.ts";
import { verdict } from "../sim/crime/crime.ts";
import { birthday } from "../sim/time/days.ts";
import { donemOf } from "../sim/time/donem.ts";
import { step, stepMany } from "../sim/engine.ts";
import {
  FIYAT, MASA, PLANLI, SAAT, davet, davetSans, davetWhy, emptyGezi, film, gelecek, geziCall, geziDates, geziMinute, geziNow, geziOf, geziOptions, geziSay, kapi, kutupPress, kutupSheet, olayAd, program, programPress,
  programSheet, raftaki, sahneler, sevdi, tekBilet, vazgec, ver, vitrin, yazlik, zevkTur, zevkler, type Olay, type Tur_,
} from "../sim/play/gezi.ts";
import { huyOf } from "../sim/body/habit.ts";
import { emptyHeves } from "../sim/body/heves.ts";
import { talkChoose, talkStart } from "../sim/player.ts";
import { serviceAct, serviceView } from "../sim/services.ts";
import { ATTRS } from "../sim/rpg.ts";
import { aksDo, sor } from "../sim/play/aksam.ts";
import { ARMAGAN, CIKIS, FILMLER, GRUPLAR, KENAR, KOMIKLER, OYUNLAR, PERDE, RAF, SOFRA, TUR, ZEVK, type Zevk } from "../world/play/gezi.ts";
import { SPOTS } from "../world/map.ts";
import type { Way } from "../world/crime/nizam.ts";

const at = (day: number, tod: number): number => day * DAY + tod;
function life(seed = 5, m = at(48, hm(17))): World {
  const w = createWorld(seed, "Deniz", undefined, true, {}),
    p = w.player;
  if (p.opening) p.opening.at = "";
  w.tick = (m - 300) * TPM;
  w.weather = { kind: "clear", from: 0, to: 0 };
  Object.assign(p, { money: 600, hunger: 10, energy: 90, x: 30.5, y: 15.5 });
  p.fin.bank = 1000;
  p.rent.due = p.phone.plan = p.career.next = 1e12;
  p.service.st = "yapti";
  if (p.family) p.family.next = 1e12;
  if (p.nizam) p.nizam.adam.next = p.nizam.rica.next = 1e12;
  huyOf(w).f.ilk = 1e9; // and nobody offers anything of another kind
  return w;
}
const go = (w: World, m: number): void => void (w.tick = (m - 300) * TPM),
  npc = (w: World, id: string): Npc => w.npcs.find((n) => n.id === id)!,
  text = (l: readonly { t: string; ways: Way[] }[]): string => l.map((s) => [s.t, ...s.ways.flatMap((q) => [q[0], q[2], q[4] ?? ""])].join(" ")).join(" "),
  every = Object.values(PERDE).flatMap((q) => [...q.once, ...q.icinde]).concat(SOFRA.flat());

test("what is on is made up, said of by whoever liked it and whoever did not, and nothing of it twice", () => {
  const all = [...FILMLER, ...OYUNLAR];
  assert.ok(FILMLER.length >= 24 && OYUNLAR.length >= 8 && KOMIKLER.length >= 6 && GRUPLAR.length >= 6);
  for (const l of [all.map((f) => f[0]), all.map((f) => f[1]), KOMIKLER.map((f) => f[0]), GRUPLAR.map((f) => f[0]), RAF.map((f) => f[0]), RAF.map((f) => f[1]), ARMAGAN.map((f) => f[0])]) assert.equal(new Set(l).size, l.length, String(l));
  for (const [id, ad, tur, konu, iyi, seven, sevmeyen] of all) {
    assert.ok(tur in TUR && iyi >= 0 && iyi <= 4, id);
    for (const t of [konu, seven, sevmeyen]) assert.match(t, /[.!?…"]$/, `${ad}: ${t}`);
    assert.ok(konu.length < 100 && seven.length < 90 && sevmeyen.length < 90, id);
  }
  // every kind of film there is a taste for is made
  for (const t of Object.keys(TUR)) assert.ok(all.some((f) => f[2] === t), t);
  // good ones and bad ones: whoever goes blindly is not always lucky
  assert.ok(new Set(FILMLER.map((f) => f[4])).size >= 3);
});

test("every question of an evening can be answered by anybody: one way without dice and without money, and words for how it goes wrong", () => {
  const letters = "amprsthnioeybul";
  for (const s of [...every, { id: "kenar", t: KENAR.bul, ways: KENAR.ways }]) {
    assert.ok(s.ways.length >= 2 && s.ways.length <= 3, s.id);
    assert.ok(s.ways.some((q) => !q[1] && !/(^| )p-/.test(q[3])) || (SOFRA[0].includes(s as never) && s.ways.every((q) => Number(/(?:^| )p-(\d+)/.exec(q[3])?.[1] ?? 0) <= MASA)), `${s.id}: a way that asks for nothing, or a table nobody sits down at without the money`);
    for (const [label, check, ok, fx, no, nofx] of s.ways) {
      assert.ok(label.length <= 46, `${s.id}: ${label}`);
      assert.equal(!!check, no !== undefined, `${s.id}: ${label}`);
      if (check) assert.ok(ATTRS.includes(check[0] as (typeof ATTRS)[number]) && check[1] >= 3 && check[1] <= 7, `${s.id}: ${check}`);
      for (const t of [s.t, ok, ...(no ? [no] : [])]) assert.match(t, /[.!?…"]$/, `${s.id}: ${t}`);
      for (const q of [fx, ...(nofx ? [nofx] : [])].join(" ").split(" ").filter(Boolean)) assert.ok(q.startsWith("!") || (letters.includes(q[0]) && Number.isFinite(Number(q.slice(1)))), `${s.id}: ${q}`);
    }
  }
  assert.doesNotMatch(text(every), /\{(?!o\}|ad\}|n\}|kim\})/);
  for (const l of Object.values(CIKIS)) for (const t of l) assert.match(t, /[.!?…"]$/, t);
});

test("what is on follows from the date: the same for whoever asks twice, another film every week, a garden in summer, a band on the first Sunday", () => {
  const w = life(9),
    v = life(9);
  const seen = new Set<string>();
  let last = "";
  for (let day = 0; day < 2 * 365; day++) {
    const l = program(w, day),
      m = day * DAY,
      { d, mo } = dateOf(m);
    assert.deepEqual(l, program(v, day));
    assert.ok(l.length <= 2);
    for (const o of l) {
      seen.add(`${o.k}:${o.id}`);
      assert.equal(o.m, m + SAAT[o.k]);
      assert.ok(olayAd(o).length > 3);
    }
    const k = l.map((o) => o.k);
    if (dowOf(m) === 6 && d <= 7 && mo >= 4 && mo <= 10) assert.deepEqual(k, ["konser"]);
    else if ([2, 4, 6].includes(dowOf(m))) assert.ok(k.includes("sinema"), `${day}`);
    if (dowOf(m) === 5) assert.ok(k.includes("sinema") !== k.includes("tiyatro"), "one hall: a film or a play");
    if (dowOf(m) === 0 || dowOf(m) === 1) assert.deepEqual(k, []);
    if (k.includes("tiyatro")) assert.ok(!yazlik(m), "nobody plays in an oven");
    if (dowOf(m) === 2 && k.includes("sinema")) {
      const id = l.find((o) => o.k === "sinema")!.id;
      assert.notEqual(id, last, "another one than last week");
      last = id;
    }
    if (k.includes("sinema")) assert.equal(/bahçe/.test(kapi(l.find((o) => o.k === "sinema")!).name), yazlik(m));
  }
  for (const f of FILMLER) assert.ok(seen.has(`sinema:${f[0]}`), `${f[1]} is shown some time`);
  for (const f of OYUNLAR) assert.ok(seen.has(`tiyatro:${f[0]}`), f[1]);
  for (const f of KOMIKLER) assert.ok(seen.has(`gulme:${f[0]}`), f[1]);
  for (const f of GRUPLAR) assert.ok(seen.has(`konser:${f[0]}`), f[1]);
  // on the page one film stands once, with its evenings under it
  const page = programSheet(w).groups;
  assert.equal(new Set(page.map((g) => g.title)).size, page.length);
  assert.ok(page.flatMap((g) => g.actions).length >= 4);
});

test("whoever is asked says yes or no: the odds can be read, a taste and a heart count, and one promise is enough", () => {
  const w = life(3),
    n = npc(w, "elif"),
    o = gelecek(w).find((q) => q.k === "sinema")!;
  n.rel.player = 0;
  assert.match(davetWhy(w, n, o), /tanışmıyor/);
  n.rel.player = 20;
  const some = davetSans(w, n, o);
  n.rel.player = 80;
  assert.ok(davetSans(w, n, o) > some + 0.15 && some >= 0.08 && davetSans(w, n, o) <= 0.98);
  Object.assign(w.player.love, { who: "elif", stage: 2 });
  assert.ok(davetSans(w, n, o) > 0.9);
  Object.assign(w.player.love, { who: "", stage: 0 });
  // two hundred times: as often as was said
  let yes = 0;
  n.rel.player = 40;
  const p = davetSans(w, n, o);
  for (let i = 0; i < 300; i++) {
    const g = geziOf(w);
    delete g.f["d:elif"];
    g.plan = null;
    davet(w, n, o);
    if (geziOf(w).plan) yes++;
  }
  assert.ok(Math.abs(yes / 300 - p) < 0.09, `${yes / 300} against ${p}`);
  geziOf(w).plan = { k: "sinema", id: o.id, m: o.m, who: "elif", st: "soz", adim: 0 };
  assert.equal(davetWhy(w, npc(w, "riza"), o), PLANLI);
  // it stands in the diary, with the door and whoever comes
  assert.ok(agenda(w).some((q) => q.title === olayAd(o) && q.m === o.m), JSON.stringify(agenda(w).map((q) => q.title)));
  // told in time it costs little, and at the last minute more
  const rel = n.rel.player!;
  vazgec(w);
  const early = rel - n.rel.player!;
  geziOf(w).plan = { k: "sinema", id: o.id, m: o.m, who: "elif", st: "soz", adim: 0 };
  go(w, o.m - 60);
  const before = n.rel.player!;
  vazgec(w);
  assert.ok(early > 0 && before - n.rel.player! > early * 2);
  assert.equal(geziOf(w).plan, null);
});

/** The evening as it is lived: to the door, in, two questions, out, a word on the pavement. */
function aksam(seed: number, k: Tur_, who: string, pick: (w: World) => string = quietWay): { w: World; asked: string[]; o: Olay } {
  const w = life(seed, at(k === "konser" ? 68 : 160, hm(12))),
    o: Olay = k === "sofra" ? { k, id: "sofra", m: at(161, SAAT.sofra) } : gelecek(w, 40).find((q) => q.k === k)!,
    d = kapi(o),
    n = who ? npc(w, who) : undefined,
    asked: string[] = [];
  if (n) n.rel.player = 45;
  geziOf(w).plan = { k: o.k, id: o.id, m: o.m, who, st: "soz", adim: 0 };
  go(w, o.m - 70);
  Object.assign(w.player, { x: d.x, y: d.y + 0.6, money: 400, energy: 95, hunger: 5 });
  w.player.rent.owed = 0;
  donemOf(w).f.sus = 1; // what the calendar brings afterwards is another evening's story (donem.test.ts)
  for (let i = 0; i < 90 * TPM && !(geziNow(w) && (!who || Math.hypot(n!.x - d.x, n!.y - d.y) < 4) && !n?.hidden); i++) {
    step(w);
    if (w.player.career.at && w.player.career.at.k !== "aks") momentAct(w, quietWay(w));
    w.convo = w.fight = null;
  }
  assert.ok(geziNow(w), `${k}: the door is open`);
  if (who) assert.equal(geziNow(w)!.label, "İçeri girin", `${k}: ${n!.title} has come by foot (${n!.x.toFixed(1)}, ${n!.y.toFixed(1)}, ${n!.hidden})`);
  const cash = w.player.money + w.player.fin.bank;
  enter(w);
  assert.equal(geziOf(w).plan?.st, "icinde");
  if (FIYAT[k]) assert.equal(cash - w.player.money - w.player.fin.bank, FIYAT[k] * (who ? 2 : 1));
  for (let i = 0; i < 6 * 60 * TPM && (geziOf(w).plan || w.player.career.at || w.player.held === "gezi"); i++) {
    if (w.player.career.at) {
      const v = momentView(w)!;
      assert.doesNotMatch([v.title, v.text, v.who.name, ...v.ways.map((q) => q.label)].join(" "), /[{}]|undefined|NaN/);
      asked.push(w.player.career.at.id);
      const said = momentAct(w, pick(w));
      assert.doesNotMatch(said, /[{}]|undefined|NaN/, said);
      assert.ok(said.length > 10, `${asked.at(-1)}: ${said}`);
    }
    step(w);
    w.convo = w.fight = null;
  }
  return { w, asked, o };
}
/** In by the door that has an hour, the way the button does it. */
function enter(w: World): void {
  const said = aksDo(w);
  assert.doesNotMatch(said, /Bilet/, said);
}

test("a whole evening of each kind, with somebody and alone: from the door to the last word on the pavement", () => {
  for (const [k, who] of [["sinema", "elif"], ["sinema", ""], ["tiyatro", "elif"], ["gulme", "elif"], ["gulme", ""], ["konser", "elif"], ["sofra", "elif"]] as [Tur_, string][]) {
    const { w, asked, o } = aksam(11, k, who),
      p = w.player;
    assert.equal(geziOf(w).plan, null, k);
    if (k === "sofra") assert.deepEqual(asked.map((q) => q.split(":").slice(0, 3).join(":")), SOFRA.map((_, i) => `gez:sofra:${i}`), asked.join());
    else {
      assert.equal(asked.at(-1), "gez:cikis", asked.join());
      assert.equal(asked.length, 3, `${k}: ${asked.join()}`);
      assert.ok(o.id in geziOf(w).gordu);
    }
    if (who) {
      const n = npc(w, who);
      assert.ok(n.rel.player! > 45 && !n.hidden, `${k}: ${n.rel.player}, ${n.hidden}`);
      assert.ok(Math.hypot(n.x - p.x, n.y - p.y) < 3, "they come out together");
    }
    assert.ok(minuteOf(w) >= o.m + 40, `${k}: it takes an evening`);
    assert.equal(p.held, null);
  }
});

test("nobody at the door: whoever waited says so, and it is remembered", () => {
  const w = life(7, at(160, hm(12))),
    o = gelecek(w).find((q) => q.k === "sinema")!,
    n = npc(w, "elif"),
    p = w.player;
  n.rel.player = 50;
  p.phone.who.push("elif");
  p.phone.plan = 1e12;
  geziOf(w).plan = { k: "sinema", id: o.id, m: o.m, who: "elif", st: "soz", adim: 0 };
  geziOf(w).f.yola = 1;
  go(w, o.m + 19 - ((o.m + 19) % 5) + 5);
  geziMinute(w, minuteOf(w), () => undefined);
  assert.equal(geziOf(w).plan, null);
  assert.ok(n.rel.player! <= 41.5, String(n.rel.player));
  assert.ok(p.phone.msgs.some((q) => q.from === "elif" && /bekledim/.test(q.text)), JSON.stringify(p.phone.msgs.at(-1)));
});

test("a taste is somebody's own and for life; what two people thought of it is talked of for weeks", () => {
  const w = life(2);
  for (const n of w.npcs) {
    const [a, b] = zevkTur(n);
    assert.ok(a !== b && a in TUR && b in TUR);
    assert.deepEqual(zevkTur(n), [a, b]);
  }
  // somebody who likes a kind likes more of it
  const love = (n: Npc, k: number): number => {
    const l = [...FILMLER, ...OYUNLAR].filter((f) => f[2] === zevkTur(n)[k]);
    return l.filter((f) => sevdi(n, f[0])).length / l.length;
  };
  const mean = (k: number): number => w.npcs.reduce((s, n) => s + love(n, k), 0) / w.npcs.length;
  assert.ok(mean(0) > mean(1) + 0.35, `${mean(0)} against ${mean(1)}`);
  geziOf(w).gordu.dolmus = 1;
  geziOf(w).f["gun:dolmus"] = dayOf(minuteOf(w));
  const n = npc(w, "riza");
  n.rel.player = 10;
  const ask = geziOptions(w, n).find((q) => q.id === "gez:film:dolmus")!;
  assert.match(ask.label, /Son Dolmuş/);
  assert.ok(geziSay(w, n, ask.id).text.length > 20);
  assert.ok(!geziOptions(w, n).some((q) => q.id === "gez:film:dolmus"), "once");
  assert.ok(n.rel.player! > 10);
});

test("a library: a card for nothing, two books at a time, sittings, a pencil in the margins, and a Thursday by the window", () => {
  const w = life(4, at(60, hm(11))),
    p = w.player,
    g = geziOf(w);
  assert.equal(dowOf(minuteOf(w)) !== 0, true);
  assert.ok(!kutupSheet(w).groups.some((q) => q.actions.some((a) => a.id.startsWith("al:"))), "a card first");
  kutupPress(w, "kart");
  const table = raftaki(w);
  assert.equal(table.length, 6);
  for (const k of table.slice(0, 3)) kutupPress(w, `al:${k[0]}`);
  assert.equal(g.kitap.length, 2, "no more than two");
  const cash = p.money;
  // read to the end: as many sittings as it has, at the most two a day
  let days = 0;
  const id = g.kitap[0].id,
    long = RAF.find((k) => k[0] === id)![3];
  while (g.kitap[0].n < long) {
    let n = 0;
    for (let i = 0; i < 4; i++) {
      const was = g.kitap[0].n;
      Object.assign(p, { held: null, sleepUntil: 0, energy: 90 });
      kutupPress(w, `oku:${id}`);
      n += g.kitap[0].n - was;
    }
    assert.ok(n <= 2, `${n} in a day`);
    go(w, minuteOf(w) + DAY);
    days++;
  }
  assert.ok(g.okudu.includes(id) && days >= Math.ceil(long / 2));
  assert.equal(p.money, cash, "nothing of it costs anything");
  // given back in time, and given back late
  assert.equal(kutupPress(w, `geri:${id}`).length > 5, true);
  assert.equal(p.money, cash);
  g.kitap[0].by = dayOf(minuteOf(w)) - 8;
  kutupPress(w, `geri:${g.kitap[0].id}`);
  assert.ok(p.money + p.fin.bank < cash + 1000, "eight days late are eight days late");
  // the pencil: one note a book, and after the last of them somebody sits by the window on a Thursday
  g.okudu = [];
  g.f.kenar = 0;
  const heard: string[] = [];
  for (const k of RAF.slice(0, KENAR.notlar.length)) {
    g.kitap = [{ id: k[0], by: 1e6, n: k[3] - 1 }];
    Object.assign(p, { held: null, sleepUntil: 0, energy: 90 });
    go(w, minuteOf(w) + DAY);
    heard.push(kutupPress(w, `oku:${k[0]}`));
  }
  KENAR.notlar.forEach((t, i) => assert.ok(heard[i].includes(t), `${i}: ${heard[i]}`));
  assert.equal(dowOf(g.f.persembe * DAY), 3);
  go(w, g.f.persembe * DAY + hm(14));
  Object.assign(p, { held: null, sleepUntil: 0, x: 99.6, y: 10 });
  p.career.at = null;
  let met = "";
  geziMinute(w, minuteOf(w), (x, what, own) => {
    met = x;
    sor(w, x, what, own);
  });
  assert.equal(met, "kenar:1");
  const v = momentView(w)!;
  assert.ok(KENAR.eller.some((q) => npc(w, q)?.title === v.who.name), v.who.name);
  assert.doesNotMatch(v.text, /[{}]/);
  momentAct(w, "1");
  assert.equal(p.done.kenar, 1);
  assert.ok(!g.f.persembe);
});

test("every book leaves something behind, and something else than the one beside it", () => {
  for (const k of RAF) {
    const w = life(6, at(60, hm(11))),
      p = w.player,
      g = geziOf(w);
    Object.assign(p.love, { who: "elif", stage: 2, huzur: 50 });
    g.kitap = [{ id: k[0], by: 1e6, n: k[3] - 1 }];
    p.energy = 50;
    const was = JSON.stringify([p.rpg, p.stats, p.hobi, p.mutfak, p.fin.sicil, p.love.huzur, p.done.balikKitap, g.f.hukuk]);
    const said = kutupPress(w, `oku:${k[0]}`);
    assert.ok(said.includes(k[5]) && !/undefined|NaN/.test(said), said);
    assert.notEqual(JSON.stringify([p.rpg, p.stats, p.hobi, p.mutfak, p.fin.sicil, p.love.huzur, p.done.balikKitap, g.f.hukuk]), was, k[1]);
    assert.ok(k[3] >= 1 && k[3] <= 6, `${k[1]}: ${k[3]} sittings`);
  }
});

test("a thing chosen for one person: what they are glad of can be asked, and the right one is worth more than any other", () => {
  const w = life(8),
    all = ARMAGAN.map((q) => q[0]);
  // everything in the window comes round, and there is something for every heart in every window
  const seen = new Set<string>();
  for (let day = 20; day < 260; day += 14) {
    go(w, at(day, hm(12)));
    const l = vitrin(w);
    assert.equal(l.length, 9);
    for (const q of l) seen.add(q[0]);
  }
  assert.equal(seen.size, all.length);
  for (const z of Object.keys(ZEVK) as Zevk[]) assert.ok(ARMAGAN.filter((q) => q[4].includes(z)).length >= 2, z);
  go(w, at(48, hm(17)));
  const worth = (n: Npc, id: string): number => {
    const was = (n.rel.player = 10);
    geziOf(w).paket = [{ id, m: 0 }];
    delete geziOf(w).verdi[n.id];
    const said = ver(w, n, id);
    assert.doesNotMatch(said, /[{}]|undefined|NaN/, said);
    assert.match(said, /^[A-ZÇĞİÖŞÜ"0-9(]/, said);
    return n.rel.player! - was;
  };
  for (const n of w.npcs.filter((q) => q.age >= 16)) {
    const z = zevkler(n);
    assert.equal(z.iyi.length, 2);
    assert.ok(!z.iyi.includes(z.kotu));
    const right = ARMAGAN.find((q) => q[4].some((t) => z.iyi.includes(t)))!,
      wrong = ARMAGAN.find((q) => q[4].every((t) => t === z.kotu));
    assert.ok(worth(n, right[0]) >= 12, n.title);
    if (wrong) assert.ok(worth(n, wrong[0]) <= 2, n.title);
  }
  // the same thing a second time is the same thing a second time
  const n = npc(w, "riza"),
    id = ARMAGAN.find((q) => q[4].some((t) => zevkler(n).iyi.includes(t)))![0];
  n.rel.player = 10;
  geziOf(w).paket = [{ id, m: 0 }, { id, m: 0 }];
  delete geziOf(w).verdi.riza;
  ver(w, n, id);
  const first = n.rel.player! - 10;
  ver(w, n, id);
  assert.ok(n.rel.player! - 10 - first < 2);
  // and on the one day of the year it counts for more
  const [mo, d] = birthday(w.seed, `${n.id}${n.gen ?? ""}`);
  let day = 60;
  while (dateOf(day * DAY).mo !== mo || dateOf(day * DAY).d !== d) day++;
  go(w, at(day, hm(12)));
  assert.ok(worth(n, id) > first * 1.4);
  // asked, they say one of the two
  const a = npc(w, "hatice");
  geziOf(w).bilir = {};
  const said = geziSay(w, a, "gez:sever").text;
  assert.ok(said.includes(ZEVK[zevkler(a).iyi[0]][0]), said);
  assert.deepEqual(geziOf(w).bilir.hatice, [zevkler(a).iyi[0]]);
});

test("the poster and the telephone: a film, whoever would come, a ticket for one", () => {
  const w = life(12),
    p = w.player,
    n = npc(w, "elif");
  p.phone.who.push("elif");
  n.rel.player = 90;
  assert.ok(!programSheet(w).groups.some((g) => /kiminle/.test(g.title)));
  serviceAct(w, "program", "sec:1", 0);
  const who = serviceView(w, "program").groups.find((g) => /kiminle/.test(g.title))!;
  assert.match(who.actions.find((q) => q.id === "davet:1:elif")!.label, /%\d+/);
  programPress(w, "bilet:1");
  assert.ok(geziOf(w).plan && geziOf(w).plan!.who === "");
  assert.match(geziDates(w)[0].note, /Köşk|köşk|Martı|Meydan/i);
  assert.ok(geziCall(w), "and there is a way to it");
  serviceAct(w, "program", "vazgec", 0);
  assert.equal(geziOf(w).plan, null);
  // in the street: asked there, with the next evenings to choose from
  Object.assign(n, { hidden: null, x: p.x + 0.9, y: p.y });
  p.met.elif = { n: 3 } as World["player"]["met"][string];
  talkStart(w, "elif");
  if (w.convo) {
    const has = (): string[] => w.convo?.opts.map((q) => q.id) ?? [];
    if (has().includes("gez:cagir")) {
      talkChoose(w, "gez:cagir");
      assert.ok(has().some((q) => q.startsWith("gez:yer:")), has().join());
    }
  }
  assert.equal(JSON.stringify(emptyGezi()).length > 20, true);
  assert.equal(tekBilet(w, gelecek(w)[0]).length > 10, true);
  // nobody promises two evenings at once
  assert.match(tekBilet(w, gelecek(w)[1]), new RegExp(PLANLI));
  assert.ok(sahneler(w, { k: "sinema", id: film("dolmus")![0], m: minuteOf(w), who: "", st: "icinde", adim: 0 }, 0).every((s) => s.need !== "iki" && s.need !== "sevgili"));
  stepMany(w, 10);
});

test("a table for two is paid out of a pocket, and nobody sits down at it who could not", () => {
  const w = life(5, at(160, hm(19, 20))),
    p = w.player;
  const sit = (cash: number, bank: number): string => {
    Object.assign(p, { money: cash, held: null, sleepUntil: 0 });
    p.fin.bank = bank;
    p.career.at = null;
    geziOf(w).plan = { k: "sofra", id: "sofra", m: at(160, SAAT.sofra), who: "elif", st: "soz", adim: 0 };
    Object.assign(npc(w, "elif"), { hidden: null, x: kapi(geziOf(w).plan!).x, y: kapi(geziOf(w).plan!).y });
    return aksDo(w);
  };
  assert.match(sit(20, 30), /Garson/);
  assert.equal(geziOf(w).plan!.st, "soz");
  sit(10, 500);
  assert.equal(geziOf(w).plan!.st, "icinde");
  assert.ok(p.money >= MASA && p.money + p.fin.bank === 510);
  assert.ok(momentView(w)!.ways.length >= 2);
});

test("whoever lives by their routine and would like an evening out has one: a ticket, no shift on top of it, a book read and brought back in time", () => {
  let gone = 0,
    read = 0;
  for (const seed of [1, 3]) {
    const w = life(seed * 77, at(2, hm(8))),
      p = w.player;
    p.fin.bank = 3000;
    p.routine.on = true;
    p.routine.free = "heves";
    p.heves = emptyHeves();
    p.heves.next = 1e12;
    const day = dayOf(minuteOf(w));
    for (const id of ["gece", "odunc"]) p.heves.l.push({ id, son: day + 9, b: 0, n: 1 });
    let plan: World["player"]["gezi"] | undefined;
    while (dayOf(minuteOf(w)) < day + 22) {
      step(w);
      if (p.career.at && w.tick % 200 === 0) {
        const q = quietWay(w);
        if (q) momentAct(w, q);
        else p.career.at = null;
      }
      const q = p.gezi?.plan;
      if (q?.st === "soz") {
        plan = p.gezi;
        const g = p.phone.gig;
        assert.ok(!(g?.kind === "vardiya" && g.start! < q.m + 60 && g.start! + g.mins > q.m - 30), "nobody carries plates while the film begins");
      }
      // nothing of what was borrowed is late by more than the day it is brought back on
      for (const k of p.gezi?.kitap ?? []) assert.ok(dayOf(minuteOf(w)) <= k.by + 1, `${k.id} is late`);
    }
    assert.ok(plan, "a ticket was bought");
    gone += p.done.gezi ?? 0;
    read += p.done.okudu ?? 0;
  }
  assert.ok(gone >= 2, `${gone} evenings`);
  assert.ok(read >= 1, `${read} books`);
});

test("two of the books are of use outside: one in court and one at the rail", () => {
  const terms = (hukuk: number): number => {
    let guilty = 0;
    for (let seed = 1; seed <= 160; seed++) {
      const w = life(seed);
      if (hukuk) geziOf(w).f.hukuk = 1;
      w.player.law.charges = [{ k: "gasp", m: minuteOf(w), proof: 0.62 }] as World["player"]["law"]["charges"];
      verdict(w);
      guilty += w.player.law.sabika;
    }
    return guilty;
  };
  assert.ok(terms(1) < terms(0));
  // the same minute at the rail, with and without: what bites for the one bites for the other, and now and then for the reader alone
  let w = life(9, at(48, hm(9)));
  const id = Object.keys(SPOTS).find((k) => SPOTS[k].t === "fish")!;
  let plain = 0,
    more = 0;
  for (let i = 0; i < 300; i++) {
    Object.assign(w.player, { seat: id, x: SPOTS[id].x, y: SPOTS[id].y, fish: 0, energy: 90, hunger: 5, held: null, sleepUntil: 0 });
    w.spots[id] = "player";
    w.player.career.at = null;
    const r = structuredClone(w);
    r.player.done.balikKitap = 1;
    stepMany(w, TPM);
    stepMany(r, TPM);
    plain += w.player.fish;
    more += r.player.fish;
    assert.ok(r.player.fish >= w.player.fish);
    if (i % 100 === 99) w = life(9 + i, at(48, hm(9)));
  }
  assert.ok(plain > 5 && more > plain, `${plain} and ${more}`);
});
