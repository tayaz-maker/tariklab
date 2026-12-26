// What is felt, wanted and feared (sim/body/duygu.ts, sim/body/heves.ts): that nothing is felt without a reason and nothing for ever, that every promise a feeling
// makes is kept somewhere in the game, that a wish can come about however it comes about, that a large thing can be reached step by step, and that a fear
// has a day it was born on and an evening it goes.
import { dosyalar } from "./kaynak.ts";
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import type { Heves, World } from "../core/types.ts";
import { DAY, TPM, dayOf, hm, minuteOf, todOf } from "../core/time.ts";
import { sunset } from "../core/season.ts";
import { momentAct, momentView, ownToAnswer } from "../sim/work/career.ts";
import { createWorld } from "../sim/create.ts";
import { bakimAct, bakimlar, duy, duyguMinute, duyguOptions, duyguSay, emptyDuygu, halAdi, halOf, huyuna, kalan, nedenler, sure, terazi } from "../sim/body/duygu.ts";
import { step, stepMany } from "../sim/engine.ts";
import { halt, pull } from "../sim/body/habit.ts";
import { halSheets } from "../sim/body/hal.ts";
import { amacAdim, amacSec, emptyHeves, hevesMinute, hevesOf, huySec, huyVar, istekSoz, istekYol, korkut, uygunlar } from "../sim/body/heves.ts";
import { talkChoose, talkStart } from "../sim/player.ts";
import { chanceOf } from "../sim/people/story.ts";
import { quick } from "../sim/rpg.ts";
import { olc } from "../sim/body/saat.ts";
import { serviceAct, serviceView } from "../sim/services.ts";
import { BAKIM, DERTLER, HALLER, NEDEN, SAKIN, type Hal } from "../world/body/duygu.ts";
import { AMACLAR, BIRAKIR, HUYLAR, ISTEKLER, KORKULAR, OLDU } from "../world/body/heves.ts";

const SRC = new URL("..", import.meta.url).pathname,
  KINDS = Object.keys(HALLER) as Hal[];
function life(seed = 5, day = 12, tod = hm(14)): World {
  const w = createWorld(seed, "Deniz", undefined, true, {}),
    p = w.player;
  if (p.opening) p.opening.at = "";
  w.tick = (day * DAY + tod - 300) * TPM;
  w.weather = { kind: "clear", from: 0, to: 0 };
  Object.assign(p, { money: 400, hunger: 10, energy: 90, x: 30.5, y: 15.5 });
  p.fin.bank = 900;
  p.rent.due = p.phone.plan = p.career.next = 1e12;
  p.service.st = "yapti";
  if (p.family) p.family.next = 1e12;
  p.met = {};
  stepMany(w, TPM);
  w.tick = (day * DAY + tod - 300) * TPM; // on the full hour: only at every fifth minute does anybody look
  quiet(w);
  return w;
}
/** Nothing presses, nothing is owed, nobody is far away: a day on which one could be calm. */
function quiet(w: World): void {
  const p = w.player,
    day = dayOf(minuteOf(w));
  Object.assign(p.stats, { saglik: 90, moral: 55 });
  p.rent.owed = 0;
  p.closet.kir = 0;
  p.done.restDay = day;
  p.law.heat = 0;
  if (p.bills) p.bills.due = [];
  p.duygu = Object.assign(emptyDuygu(), { f: { laf: day, isgun: 0 } });
  p.heves = Object.assign(emptyHeves(), { next: 1e12 });
}
const to = (w: World, day: number, tod: number): void => void (w.tick = (day * DAY + tod - 300) * TPM),
  now = (w: World): number => minuteOf(w),
  /** The clock of feelings alone, five minutes at a time. */
  pass = (w: World, minutes: number, each?: (m: number) => void): void => {
    for (let i = 0; i < minutes; i += 5) {
      w.tick += 5 * TPM;
      Object.assign(w.player, { hunger: 10, energy: 90 });
      w.player.done.restDay = dayOf(now(w));
      w.player.duygu!.f.laf = dayOf(now(w));
      each?.(now(w));
      duyguMinute(w, now(w));
    }
  };

test("eleven of them, a reason for each, and every reason is one that somebody gives", () => {
  assert.equal(KINDS.length, 11);
  const code = dosyalar("sim").map((f) => readFileSync(`${SRC}sim/${f}`, "utf8")).join("\n"),
    said = new Set<string>();
  for (const [id, n] of Object.entries(NEDEN)) {
    assert.ok(n.k in HALLER && n.g >= 15 && n.g <= 70 && n.h >= 1 && n.h <= 96, id);
    assert.ok(n.t.length > 12 && n.t.length < 110 && !said.has(n.t), `${id}: ${n.t}`);
    said.add(n.t);
    assert.ok(new RegExp(`"${id}"`).test(code), `${id}: nobody ever feels this`);
  }
  for (const k of KINDS) {
    assert.ok(Object.values(NEDEN).filter((n) => n.k === k).length >= 3, k);
    assert.ok(DERTLER.some((d) => d.k === k), `${k}: something can be said about it`);
    assert.ok(Object.keys(HALLER[k].zar).length >= 1 && HALLER[k].soz && HALLER[k].baska && HALLER[k].iyigelen, k);
  }
  for (const b of BAKIM) for (const k of Object.keys(b.kalan)) assert.ok(k in HALLER, `${b.id}: ${k}`);
});

test("nothing is felt without a reason; the heaviest has the upper hand, and keeps it until another is clearly heavier", () => {
  const w = life(),
    p = w.player;
  assert.equal(halOf(p), "");
  assert.equal(halAdi(p), SAKIN.ad);
  duy(w, "balik");
  assert.equal(halOf(p), "nese");
  duy(w, "ceza"); // 28 against 26: not enough to turn it
  assert.equal(halOf(p), "nese");
  duy(w, "calindi");
  assert.equal(halOf(p), "ofke");
  assert.deepEqual(terazi(w).map(([k]) => k), ["ofke", "nese"]);
  assert.ok(nedenler(w)[0].t === NEDEN.calindi.t && nedenler(w)[0].saat > 17);
  // the same again does not pile up
  const g = p.duygu!.l.length;
  duy(w, "ceza");
  assert.equal(p.duygu!.l.length, g);
  // and there is never room for more than eight
  for (const why of ["kahvede", "kazandin", "saha", "misafir", "parti", "terfi", "ders", "okudun", "maas", "duada"]) duy(w, why);
  assert.ok(p.duygu!.l.length <= 8);
});

test("it goes by itself: whole for half of its time, then less and less, then nothing", () => {
  const w = life(),
    p = w.player;
  duy(w, "saha"); // five hours
  const q = p.duygu!.l[0],
    m = now(w);
  assert.equal(kalan(q, m), q[2]);
  assert.equal(kalan(q, m + 140), q[2]);
  assert.ok(kalan(q, m + 230) < q[2] * 0.6 && kalan(q, m + 230) > 0);
  assert.equal(kalan(q, m + 300), 0);
  pass(w, 310);
  assert.equal(halOf(p), "");
  assert.deepEqual([p.duygu!.o, Object.keys(p.duygu!.z).length], [1, 0]);
});

test("every one of the eleven changes the dice, how quickly one learns, and one thing more", () => {
  for (const k of KINDS) {
    const w = life(),
      p = w.player,
      why = Object.entries(NEDEN).filter(([, n]) => n.k === k && n.h > 1).sort((a, b) => b[1].g - a[1].g)[0][0];
    const was = Object.keys(HALLER[k].zar).map((a) => chanceOf(p, { attr: a as "irade", diff: p.rpg.attr[a as "irade"] })),
      learnt = quick(p);
    duy(w, why, "", 1.6);
    assert.equal(halOf(p), k);
    Object.entries(HALLER[k].zar).forEach(([a, v], i) => {
      const by = chanceOf(p, { attr: a as "irade", diff: p.rpg.attr[a as "irade"] }) - was[i];
      assert.ok(Math.sign(by) === Math.sign(v!) && Math.abs(by) <= Math.abs(v!) + 1e-9 && Math.abs(by) > 0.005, `${k} ${a}: ${by}`);
    });
    assert.ok(Math.sign(quick(p) - learnt) === Math.sign(HALLER[k].ogren - 1), `${k}: learning`);
  }
  // the heart
  const beat = (why: string): number => {
    const w = life();
    if (why) duy(w, why, "", 1.6);
    return olc(w).nabiz;
  };
  assert.ok(beat("calindi") > beat("") && beat("saldirdilar") > beat("") && beat("duada") < beat(""));
  // the voice of a habit: angry is one of the four, and whoever is at peace hears it less
  const voice = (why: string): [boolean, number] => {
    const w = life(5, 40, hm(21)),
      p = w.player;
    p.body.dep.alkol = 30;
    p.body.last.alkol = now(w) - 300;
    p.huy = { kim: "alkol", k: { alkol: { m: 0, slip: -99 } }, bu: { yer: {}, adim: 0, is: 0 }, bilen: {}, f: {}, istek: 0, rozet: [], iz: {} } as never;
    if (why) duy(w, why, "", 1.6);
    return [halt(w, now(w)).includes("kizgin"), pull(w, p.huy!, now(w))];
  };
  assert.deepEqual([voice("")[0], voice("calindi")[0]], [false, true]);
  assert.ok(voice("calindi")[1] > voice("")[1] && voice("duada")[1] < voice("")[1]);
  // a night: half of it for whoever cannot let go, deeper for whoever is at peace
  const night = (why: string): number => {
    const w = life(5, 12, hm(23)),
      p = w.player;
    if (why) duy(w, why, "", 1.8);
    p.sleepUntil = now(w) + 60;
    w.tick += 5 * TPM;
    duyguMinute(w, now(w));
    p.energy = 70;
    p.sleepUntil = 0;
    w.tick += 5 * TPM;
    duyguMinute(w, now(w));
    return p.energy;
  };
  assert.ok(night("ocaktamiydi") < night("") && night("duada") > night(""), `${night("ocaktamiydi")} ${night("")} ${night("duada")}`);
  // whoever grieves does not feel like eating
  const table = (why: string): number => {
    const w = life();
    if (why) duy(w, why, "Biri");
    const p = w.player;
    for (let i = 0; i < 24; i++) {
      p.hunger = Math.max(p.hunger, 0);
      w.tick += 5 * TPM;
      if (!i) p.hunger = 50;
      duyguMinute(w, now(w));
    }
    return p.hunger;
  };
  assert.ok(table("oldu") < table(""));
});

test("being fed up is a weight and not a pit: a month of it, and a year behind another door", () => {
  // nobody spoken to, no evening of one's own, no picture on the wall: a month of that, five minutes at a time
  const alone = (held: string | null): World => {
    const w = life(7, 60);
    w.player.held = held as World["player"]["held"];
    if (held) w.player.sleepUntil = now(w) + 40 * DAY;
    w.player.duygu!.f = { laf: 40, isgun: 0 };
    w.player.done.restDay = 40;
    for (let i = 0; i < 30 * DAY; i += 5) {
      w.tick += 5 * TPM;
      Object.assign(w.player, { hunger: 10, energy: 90 });
      duyguMinute(w, now(w));
    }
    return w;
  };
  const home = alone(null);
  assert.equal(halOf(home.player), "biktim");
  assert.ok(home.player.stats.moral > 27 && home.player.stats.moral < 34, `${home.player.stats.moral.toFixed(1)}: it goes as far down as gladness goes up, and stays there`);
  // in a barracks, a cell or a room with a view there is somebody in the next bed, and those are not one's own walls
  for (const where of ["asker", "cezaevi", "uzak", "memleket"]) {
    const w = alone(where);
    assert.ok(!w.player.duygu!.l.some((q) => ["aynigun", "yalnizsin", "bosduvar", "onislegun"].includes(q[1])), where);
    assert.ok(w.player.stats.moral > 50, `${where}: ${w.player.stats.moral.toFixed(1)}`);
    // and on the first day back nobody is told that he has not rested for a month
    Object.assign(w.player, { held: null, sleepUntil: 0 });
    w.tick += 5 * TPM;
    duyguMinute(w, now(w));
    assert.ok(!w.player.duygu!.l.some((q) => q[1] === "aynigun" || q[1] === "yalnizsin"), `${where}: the first day`);
  }
});

test("not everybody is made of the same", () => {
  const w = life(),
    p = w.player;
  p.rpg.traits = [];
  const plain = huyuna(p, "ofke");
  p.rpg.traits = ["sabirli"];
  assert.ok(huyuna(p, "ofke") < plain);
  p.rpg.traits = ["kavgaci"];
  assert.ok(huyuna(p, "ofke") > plain);
  p.rpg.traits = ["okumus"];
  assert.ok(huyuna(p, "ilham") > 1 && huyuna(p, "nese") === 1);
});

test("a life is looked at every five minutes, and what has happened in it is felt without anybody saying so", () => {
  const did: [string, (w: World) => void, Hal][] = [
    ["an evening at the café", (w) => void (w.player.done.okey = 1), "nese"], ["a good hand", (w) => void (w.player.done.gambleNet = 40), "nese"], ["a bad one", (w) => void (w.player.done.gambleNet = -40), "ofke"],
    ["wages", (w) => void (w.player.done.maas = 1), "nese"], ["a step up", (w) => void (w.player.done.terfi = 1), "gurur"], ["a fine on the tram", (w) => void (w.player.done.tramFine = 1), "ofke"],
    ["mugged", (w) => void (w.player.done.muggedDay = 12), "korku"], ["a promise forgotten", (w) => void (w.player.done.missed = 1), "utanc"], ["a prayer", (w) => void (w.player.done.prayed = 1), "huzur"],
    ["a parcel for oneself", (w) => void (w.player.done.hediyem = 1), "nese"], ["seen by everybody", (w) => void (w.player.done.rezil = 1), "utanc"], ["a wound", (w) => void (w.player.stats.saglik = 60), "korku"],
    ["a crash", (w) => void ((w.player.phone.f.crash = 9), (w.player.stats.saglik = 82)), "korku"], ["a bowl without anybody", (w) => void (w.player.mah = { ...(w.player.mah ?? {}), f: { ...(w.player.mah?.f ?? {}), veda: 12 } } as never), "keder"],
  ];
  for (const [name, does, k] of did) {
    const w = life();
    pass(w, 5);
    does(w);
    pass(w, 5);
    assert.equal(halOf(w.player), k, name);
  }
  // somebody close is no more; somebody one hardly knew is read about
  for (const [rel, k] of [[45, "keder"], [4, ""]] as const) {
    const w = life();
    pass(w, 5);
    w.folk = { y: 2017, plan: [], pairs: {}, log: [{ m: now(w), k: "cenaze", a: "riza", n: "Rıza Usta" }], now: { text: "", was: "Rıza Usta", look: w.player.look, rel, friends: [] } };
    pass(w, 5);
    assert.equal(halOf(w.player), k, `closeness ${rel}`);
    if (k) assert.match(nedenler(w)[0].t, /^Rıza artık yok/);
  }
  // near enough to the busker for a quarter of an hour
  const w = life(),
    ozan = w.npcs.find((n) => n.id === "ozan")!;
  Object.assign(ozan, { x: 31, y: 16, hidden: null, act: { type: "busk", until: 1e12 } });
  pass(w, 20);
  assert.equal(halOf(w.player), "ilham");
  // and what is so for as long as it is so: a debt, an empty stomach, three days without a word
  const v = life();
  v.player.rent.owed = 200;
  pass(v, 60);
  assert.equal(halOf(v.player), "gergin");
  v.player.rent.owed = 0;
  pass(v, 90);
  assert.equal(halOf(v.player), "huzur", "and then it is paid");
});

test("a sunset on a bench, and rain on somebody who does not run", () => {
  const w = life(5, 60),
    p = w.player;
  to(w, 60, Math.floor((sunset(60) - 20) / 5) * 5);
  p.seat = "iskele";
  pass(w, 20);
  assert.equal(halOf(p), "ilham");
  assert.equal(p.duygu!.f["n:gunbatti"], 1);
  const v = life(5, 30);
  v.weather = { kind: "rain", from: 0, to: 1e12 };
  v.player.moving = true;
  pass(v, 10);
  assert.equal(halOf(v.player), "ilham");
});

test("something can be done about it, not twice within three hours, and some of it only at home", () => {
  for (const b of BAKIM) {
    const k = Object.keys(b.kalan)[0] as Hal,
      w = life(),
      p = w.player,
      why = Object.entries(NEDEN).find(([, n]) => n.k === k && n.h > 2 && n.g >= 24)![0];
    duy(w, why);
    const row = bakimlar(w).find((q) => q.id === `bak:${b.id}`)!;
    assert.ok(row, b.id);
    if (b.evde) assert.equal(row.off, "evde olur");
    const s = life();
    Object.assign(s.player, { x: 12.4, y: 4.6 });
    duy(s, why);
    const g = terazi(s).find(([q]) => q === k)![1],
      said = bakimAct(s, b.id);
    assert.ok(said.length > 10 && !/[{}]/.test(said), `${b.id}: ${said}`);
    assert.ok((terazi(s).find(([q]) => q === k)?.[1] ?? 0) < g, b.id);
    s.player.held = null;
    assert.equal(bakimlar(s).find((q) => q.id === `bak:${b.id}`)?.off ?? "az önce yaptın", "az önce yaptın");
    assert.equal(bakimAct(s, b.id), "Şimdi olmaz.");
    void p;
  }
  // the page has all of it, in words
  const w = life();
  duy(w, "ayrildin");
  const v = serviceView(w, "hal");
  assert.equal(v.title, HALLER.keder.ad);
  assert.ok(v.lines.some(([a]) => a === NEDEN.ayrildin.t) && v.groups.some((g) => g.title === "İyi gelen"));
  assert.match(serviceAct(w, "hal", "bak:nefes", 0) || "Şimdi olmaz", /./);
});

test("it can be said to somebody: to whoever is close enough, once in a while, and pride only once", () => {
  for (const d of DERTLER) {
    const w = life(),
      n = w.npcs.find((q) => q.id === "riza")!,
      why = Object.entries(NEDEN).filter(([, x]) => x.k === d.k && x.h > 1).sort((a, b) => b[1].g - a[1].g)[0][0];
    duy(w, why, "Biri", 1.5);
    n.rel.player = Math.max(-40, d.need - 1);
    if (d.need > -100) assert.ok(!duyguOptions(w, n).some((o) => o.label === d.label), `${d.label} needs ${d.need}`);
    n.rel.player = Math.max(0, d.need);
    const o = duyguOptions(w, n).find((q) => q.label === d.label)!;
    assert.ok(o, d.label);
    const rel = n.rel.player,
      g = w.player.duygu!.g,
      said = duyguSay(w, n, o.id);
    assert.ok(said.includes(n.title) || !d.t.every((t) => t.includes("{ad}")), said);
    assert.ok(!/[{}]/.test(said), said);
    assert.equal(Math.sign(n.rel.player - rel), Math.sign(d.rel), d.label);
    assert.ok(d.kalan >= 1 ? w.player.duygu!.g >= g : w.player.duygu!.g < g, d.label);
    assert.deepEqual(duyguOptions(w, n), [], "not again at once");
  }
  // through the very door a player uses
  const w = life(),
    n = w.npcs.find((q) => q.id === "riza")!;
  Object.assign(n, { x: 30.9, y: 15.5, hidden: null, act: { type: "idle", until: 1e12 } });
  n.rel.player = 40;
  duy(w, "terfi");
  assert.ok(talkStart(w, "riza"));
  const id = w.convo!.opts.find((q) => q.label.includes("anlatayım mı"))?.id;
  assert.ok(id, w.convo!.opts.map((q) => q.label).join(" | "));
  assert.ok(talkChoose(w, id!));
  // told once it is news
  const v = life(),
    k = v.npcs.find((q) => q.id === "riza")!;
  k.rel.player = 40;
  duy(v, "terfi");
  duyguSay(v, k, duyguOptions(v, k)[0].id);
  const after = k.rel.player;
  pass(v, 200);
  duyguSay(v, k, duyguOptions(v, k)[0].id);
  assert.ok(k.rel.player < after, "told twice it is something else");
});

test("a year that is only told of is not felt hour by hour, and a life from before has nothing to feel yet", () => {
  const w = life();
  w.paper = now(w);
  duy(w, "balik");
  assert.equal(w.player.duygu!.l.length, 0);
  duy(w, "oldu", "Biri");
  assert.equal(w.player.duygu!.l.length, 1, "a grief is longer than a day");
  const v = createWorld(3, "Ece", undefined, true, {});
  Object.assign(v.player, { duygu: undefined, heves: undefined });
  if (v.player.opening) v.player.opening.at = "";
  v.tick = (5 * DAY + hm(12) - 300) * TPM;
  stepMany(v, 40 * TPM);
  assert.ok(v.player.duygu && v.player.heves);
  assert.deepEqual(v.player.duygu!.l.filter((q) => !["borclu", "yalnizsin", "aynigun", "uykusuz", "ackaldin", "dagin", "hastasin"].includes(q[1])), [], "nothing that has not happened");
});

// ---- wishes --------------------------------------------------------------------------------------------------------------------------------------------------
/** How each of them comes about, in the numbers a life is counted by. */
const COMES: Record<string, (w: World, ad: string) => void> = {
  cay: (w) => void (w.player.done.treat = (w.player.done.treat ?? 0) + 1), balik: (w) => void (w.player.fish = 1), deniz: (w) => void (w.player.done.deniz = 1), bank: (w) => duy(w, "gunbatti"), sayfa: (w) => void (w.player.done.kitapPage = (w.player.done.kitapPage ?? 0) + 3),
  tavla: (w) => Object.assign(w.player.done, { tavlaDay: dayOf(now(w)), tavlaN: 1 }), saha: (w) => void (w.player.done.halisaha = 1), hamam: (w) => void (w.player.done.hamam = 1), kedi: (w) => void (w.player.done.purrs = 1), kopek: (w) => void (w.player.done.kopek = 1),
  laf: (w, ad) => void (w.player.met[ad] = { ...w.player.met[ad], n: w.player.met[ad].n + 1 }), anne: (w) => void (w.player.done.anneara = 1), misafir: (w) => void (w.player.done.guest = 1), pisir: (w) => void (w.player.done.cooked = 1),
  disari: (w) => void (hevesOf(w).f.disari = 1), giysi: (w) => void (w.player.done.clothes = 1), esya: (w) => void (w.player.done.furnished = 1), tramvay: (w) => void (w.player.done.bindi = 1), bolluk: (w) => void (w.player.fin.bank += 5000), idman: (w) => void (w.player.done.idman = 1),
  sinirli: (w) => void (w.player.done.yendi = 1), dua: (w) => void (w.player.done.prayed = 1), berber: (w) => void (w.player.look.style = (w.player.look.style + 1) % 6), yagmur: (w) => duy(w, "yagmurda"), agac: (w) => Object.assign(w.player.done, { agacDay: dayOf(now(w)), agacN: 1 }),
  hediye: (w) => void (w.player.done.hediye = 1), dans: (w) => duy(w, "dans"), hobi: (w) => void (w.player.hobi!.f.saat = 1), tabak: (w, ad) => void (w.player.mutfak!.f[`t:${ad}`] = 1), derman: (w) => void (w.player.done.wish = 1), bulus: (w, ad) => void (w.player.met[ad].n += 3),
  ozur: (w, ad) => void (w.npcs.find((n) => n.id === ad)!.rel.player = 6), uyku: (w) => duy(w, "uykunaldin"), kule: (w) => void (w.player.done.kule = 5), motor: (w) => void (hevesOf(w).f.motor = 1), sus: (w) => void (hevesOf(w).f.borcsuz = (hevesOf(w).f.borcsuz ?? 0) + 1),
  gece: (w) => void (w.player.done.gezi = 1), odunc: (w) => void (w.player.done.odunc = 1), elden: (w) => void (w.player.done.elden = 1), bilek: (w) => void (w.player.done.bilek = 1),
  masa: (w) => void (w.player.done.bilardo = 1), pota: (w) => void (w.player.done.sut = 1), tenis: (w) => void (w.player.done.tenis = 1), kare: (w) => void (w.player.done.kare = 1), cumle: (w) => void (w.player.hobi!.f["t:yazi"] = 1), kus: (w) => void (w.player.done.kus = 1), kar: (w) => void (w.player.done.kardan = 1), luna: (w) => void (w.player.done.luna = 1), cimen: (w) => void (w.player.done.piknik = 1),
  yol: (w) => void (w.player.done.yol = 1), deste: (w) => void (w.player.done.gazete = 1), cekcek: (w) => void (w.player.done.cekcek = 1), el: (w) => void (w.player.done.yardim = 1),
};
/** Two of them have their weeks: when it has snowed, and while the lamps are up on the market place. */
const GUNU: Record<string, number> = { kar: 271, luna: 98 };
const wish = (w: World, id: string): Heves => {
  const h = hevesOf(w);
  // whatever it takes for it to come up is there; then only this one is new
  for (const i of ISTEKLER) h.f[`i:${i.id}`] = i.id === id ? -99 : dayOf(now(w));
  return h;
};
/** A life in which any of them could come up. */
function full(day = 80, tod = hm(15)): World {
  const w = life(5, day, tod),
    p = w.player;
  p.house.items.push(...["daktilo", "orgu", "foto", "durbun"].map((k, i) => ({ id: 700 + i, k, x: 8 + i, y: 4 })));
  p.met = Object.fromEntries(w.npcs.map((n) => [n.id, { day: day - 1, n: 2, facts: 0, small: -1, news: -1 }]));
  w.npcs.forEach((n, i) => (n.rel.player = i === 3 ? -20 : 20 + (i % 9) * 5));
  p.phone.who = w.npcs.map((n) => n.id);
  p.hobi = { k: { muzik: { lv: 1, xp: 30, m: 0, n: 0 } }, saksi: [null, null, null, null], resim: [], sarki: [], kurs: null, f: {} };
  p.mutfak = { lv: 1, xp: 30, bil: ["makarna"], n: {}, dolap: [], tabak: null, geri: [], f: {} };
  duy(w, "calindi");
  return w;
}

test("fifty-three wishes: each can come up, says whom and how much, and comes about however it comes about", () => {
  assert.equal(ISTEKLER.length, 53);
  assert.equal(new Set(ISTEKLER.map((i) => i.t)).size, 53);
  for (const i of ISTEKLER) {
    const w = full(GUNU[i.id]),
      h: Heves = wish(w, i.id);
    h.next = 0;
    hevesMinute(w, now(w), () => undefined);
    assert.deepEqual(h.l.map((q) => q.id), [i.id], i.id);
    const q = h.l[0],
      said = istekSoz(w, q);
    assert.ok(!/[{}]|undefined/.test(said), said);
    assert.ok(q.son - dayOf(now(w)) === i.gun);
    assert.ok(istekYol(w, q) < 1, `${i.id}: not yet`);
    h.next = 1e12;
    COMES[i.id](w, q.ad ?? "");
    const moral = w.player.stats.moral;
    for (let k = 0; k < 2; k++) {
      w.tick += 5 * TPM;
      hevesMinute(w, now(w), () => undefined);
    }
    assert.deepEqual(h.l, [], `${i.id}: ${said}`);
    assert.equal(h.n, 1, i.id);
    assert.ok(w.player.stats.moral > moral && w.player.duygu!.l.some((d) => d[1] === "istek"), i.id);
    assert.ok(w.toast?.text.includes(said), w.toast?.text);
  }
});

test("they come one after another, never more than three, not the same within twelve days, and an old one is forgotten without a word", () => {
  const seen = new Map<string, number>();
  for (let seed = 1; seed <= 6; seed++) {
    const w = life(seed, 10),
      h: Heves = hevesOf(w),
      moral = w.player.stats.moral;
    h.next = 0;
    let had: string[] = [];
    const last: Record<string, number> = {};
    for (let m = 10 * DAY; m < 70 * DAY; m += 5) {
      w.tick = (m - 300) * TPM;
      hevesMinute(w, m, () => undefined);
      assert.ok(h.l.length <= 3);
      for (const q of h.l) if (!had.includes(`${q.id}${q.son}`)) {
        assert.ok(dayOf(m) - (last[q.id] ?? -99) >= 12, q.id);
        last[q.id] = dayOf(m);
        seen.set(q.id, (seen.get(q.id) ?? 0) + 1);
      }
      had = h.l.map((q) => `${q.id}${q.son}`);
    }
    assert.ok(Object.keys(last).length >= 9, `${seed}: ${Object.keys(last).length} different ones in sixty days`);
    assert.ok(w.player.stats.moral >= moral - 1e-6, "what does not come about costs nothing");
  }
  assert.ok(seen.size >= 20, `${seen.size} of them in six lives`);
  assert.ok(OLDU.length >= 6);
});

test("every eighth of them is worth a kindness to oneself, and each of the nine does what it says", () => {
  const w = full(),
    h: Heves = hevesOf(w);
  h.n = 7;
  h.l = [{ id: "cay", son: 99, b: 0, n: 1 }];
  w.player.done.treat = 1;
  w.tick += 5 * TPM;
  hevesMinute(w, now(w), () => undefined);
  assert.equal(h.hak, 1);
  assert.match(w.toast!.text, /Hâlin/);
  assert.equal(halSheets(w, "hal").groups.find((g) => g.title === "Kendine bir iyilik")!.actions.length, 9);
  assert.match(serviceAct(w, "hal", "huy:keyif", 0), /üçte bir daha uzun/);
  assert.ok(huyVar(w.player, "keyif"));
  assert.deepEqual([h.hak, h.huy], [0, ["keyif"]]);
  assert.equal(huySec(w, "iyimser"), "Şimdi olmaz.");
  const with_ = (id: string): World => {
    const v = life();
    hevesOf(v).huy = [id];
    return v;
  };
  assert.ok(sure(with_("keyif").player, "saha") > sure(life().player, "saha") && sure(with_("keyif").player, "ceza") === sure(life().player, "ceza"));
  assert.ok(sure(with_("iyimser").player, "ceza") < sure(life().player, "ceza") && sure(with_("iyimser").player, "borclu") === 60, "a debt is a debt");
  const m = with_("merakli");
  duy(m, "balik");
  assert.ok(m.player.duygu!.o > 1.15);
  const morning = (v: World): number => {
    to(v, 13, hm(6, 30));
    v.player.sleepUntil = now(v) + 5;
    duyguMinute(v, now(v));
    v.tick += 5 * TPM;
    v.player.sleepUntil = 0;
    v.player.energy = 60;
    duyguMinute(v, now(v));
    return v.player.energy;
  };
  assert.ok(morning(with_("erkenci")) > morning(life()));
  const hungry = (v: World): number => {
    v.player.hunger = 40;
    for (let i = 0; i < 60; i++) {
      v.tick += 5 * TPM;
      hevesMinute(v, now(v), () => undefined);
    }
    return v.player.hunger;
  };
  assert.ok(hungry(with_("tokgoz")) < hungry(life()));
  assert.equal(HUYLAR.length, 9);
});

// ---- the large one -------------------------------------------------------------------------------------------------------------------------------------------
test("one large thing out of ten: three that suit are offered, and it moves on an evening when the next step is there", () => {
  assert.equal(AMACLAR.length, 10);
  for (const a of AMACLAR) assert.ok(a.adim.length === 4 && a.adim.every(([x, y]) => x.length > 4 && y.length > 15) && a.soz && a.son, a.id);
  const w = life(5, 20, hm(20, 20));
  assert.equal(uygunlar(w).length, 3);
  const asked: [string, string][] = [];
  hevesOf(w).next = 1e12;
  to(w, 20, hm(20, 25));
  hevesMinute(w, now(w), (id, what) => void asked.push([id, what]));
  assert.deepEqual(asked, [["amac:", "sec"]]);
  w.player.career.at = { k: "hal", id: "amac:", m: now(w), what: "sec", step: 0, score: 1 };
  const v = momentView(w)!;
  assert.equal(v.ways.length, 4);
  assert.ok(ownToAnswer(w.player.career.at!), "nobody else says what one wants");
  momentAct(w, "0");
  assert.equal(amacAdim(w)!.st, 0);
  // what suits is what this life has been about
  const racon = life(5, 200),
    p = racon.player;
  p.law.racon = 40;
  p.rpg.attr.sokak = 8;
  p.rpg.traits = ["kavgaci"];
  p.crew.hands = [{}, {}, {}] as never;
  assert.equal(uygunlar(racon)[0].id, "masabasi");
});

/** What a life has to be like for each step of each of them. */
const THERE: Record<string, ((w: World) => void)[]> = {
  kepenk: [(w) => void (w.player.done.errand = 12), (w) => void (w.player.fin.bank = 5000), (w) => void (w.player.done.bizOpened = 1), (w) => void (w.player.done.bizProfit = 3)],
  sofra: [(w) => w.npcs.slice(0, 5).forEach((n) => (n.rel.player = 30)), (w) => void (w.player.love.stage = 2), (w) => void (w.player.love.stage = 4), (w) => void (w.player.done.guest = 3)],
  agabey: [(w) => void (w.player.stats.itibar = 30), (w) => void (w.player.done.wish = 3), (w) => w.npcs.slice(0, 12).forEach((n) => (n.rel.player = 30)), (w) => void (w.player.stats.itibar = 70)],
  alkis: [(w) => void (w.player.hobi!.k.muzik = { lv: 2, xp: 80, m: 0, n: 0 }), (w) => void (w.player.hobi!.f.sokak = 10), (w) => void (w.player.hobi!.f.sarki = 1), (w) => void (w.player.hobi!.f.alkis = 50)],
  sakin: [(w) => void (hevesOf(w).f.temiz = 30), (w) => void (w.player.fin.bank = 2500), (w) => void (hevesOf(w).f.dinlen = 40), (w) => void (hevesOf(w).f.sabah = 90)],
  deniz: [(w) => void (w.player.done.furnished = 3), (w) => void (w.player.fin.bank = 15000), (w) => void (w.player.home.tier = 2), (w) => void (w.player.home.kind = "mulk")],
  usta: [(w) => void (w.player.hobi!.k.tamir = { lv: 2, xp: 80, m: 0, n: 0 }), (w) => void (w.player.hobi!.f.eser = 5), (w) => void (w.player.hobi!.k.tamir!.lv = 4), (w) => void (w.player.hobi!.f.belge = 1)],
  kitap: [(w) => void (w.player.done.kitap = 3), (w) => void (w.player.school.docs = ["lise", "x"]), (w) => void (w.player.done.kitap = 10), (w) => void (w.player.done.diploma = 1)],
  masabasi: [(w) => void (w.player.law.racon = 28), (w) => void (w.player.crew.hands = [{}, {}, {}] as never), (w) => Object.values(w.turf).slice(0, 2).forEach((t) => (t.who = "sen")), (w) => void (w.player.law.racon = 70)],
  yanisici: [(w) => void (w.player.done.treat = 10), (w) => void (w.player.mah = { ...w.player.mah, emek: { corba: { n: 6 } } } as never), (w) => void (w.player.done.wish = 5), (w) => void (w.player.mah = { ...w.player.mah, emek: { corba: { n: 20 } } } as never)],
};

test("each of the ten can be walked from end to end, and something of it stays for good", () => {
  for (const a of AMACLAR) {
    const w = life(5, 100),
      p = w.player,
      h = hevesOf(w);
    p.done = { restDay: 100 };
    p.fin.bank = 100;
    p.money = 50;
    p.hobi = { k: {}, saksi: [null, null, null, null], resim: [], sarki: [], kurs: null, f: {} };
    p.school.docs = ["lise"];
    w.npcs.forEach((n) => (n.rel.player = 0));
    assert.match(amacSec(w, a.id), new RegExp(a.ad));
    const attr = p.rpg.attr[a.attr];
    for (let st = 0; st < 4; st++) {
      let asked = "";
      to(w, 100 + st * 3, hm(20, 25));
      hevesMinute(w, now(w), (id, what) => void (asked = `${id} ${what}`));
      assert.equal(asked, "", `${a.id} ${st}: not there yet`);
      THERE[a.id][st](w);
      to(w, 101 + st * 3, hm(20, 25));
      hevesMinute(w, now(w), (id, what) => void (asked = `${id} ${what}`));
      assert.equal(asked, `amac:${a.id} adim`, `${a.id} ${st}: ${a.adim[st][0]}`);
      p.career.at = { k: "hal", id: `amac:${a.id}`, m: now(w), what: "adim", step: 0 };
      assert.equal(momentView(w)!.text, a.adim[st][1]);
      const said = momentAct(w, String(st % 3));
      assert.ok(!/[{}]|undefined/.test(said), said);
      if (st < 3) assert.ok(said.includes("Sırada"), said);
      else assert.ok(said.includes(a.son), said);
    }
    assert.deepEqual(h.bitti, [a.id]);
    assert.ok(p.rpg.attr[a.attr] > attr, `${a.id}: ${attr} before, ${p.rpg.attr[a.attr]} after`);
    assert.ok(!uygunlar(w).some((q) => q.id === a.id), "done is done");
  }
});

test("one does not change one's mind every week", () => {
  const w = life(5, 100);
  amacSec(w, "usta");
  assert.match(amacSec(w, "kitap"), /Okumuş insan/, "the first time is free");
  assert.match(amacSec(w, "deniz"), /altmış günde bir/);
  to(w, 161, hm(12));
  assert.match(amacSec(w, "deniz"), /Denize bakan ev/);
});

// ---- fears ------------------------------------------------------------------------------------------------------------------------------------------------------
/** To stand in front of each of them. */
const FACES: Record<string, (w: World) => void> = {
  karanlik: (w) => (to(w, 20, hm(23)), w.npcs.forEach((n) => (n.x = 90)), void Object.assign(w.player, { x: 30.5, y: 15.5 })),
  bicak: (w) => void (w.fight = { foe: "x" } as never), deniz: (w) => void Object.assign(w.player, { x: 75.5, y: 26.55 }), direksiyon: (w) => void (w.player.on = 1), ates: (w) => void (w.player.held = "mutfak"),
  elektrik: (w) => void (w.player.ev = { boz: [], f: { priz: now(w) } }), doktor: (w) => void (w.player.held = "hekim"), kalabalik: (w) => w.npcs.slice(0, 8).forEach((n, i) => Object.assign(n, { x: 30 + i * 0.3, y: 15, hidden: null })),
  yalniz: (w) => (to(w, 20, hm(21)), void Object.assign(w.player, { x: 12.4, y: 4.6 })),
};
test("nine fears: each is felt where it lives and nowhere else, shrinks by being stood beside, and is walked up to on an evening", () => {
  assert.deepEqual(KORKULAR.map((k) => k.id).sort(), Object.keys(FACES).sort());
  for (const k of KORKULAR) {
    const w = life(5, 20),
      p = w.player,
      h = hevesOf(w);
    w.npcs.forEach((n) => (n.x = 90));
    h.kork = { [k.id]: { g: 60, n: 0, d: -1, m: 0 } };
    w.tick += 5 * TPM;
    hevesMinute(w, now(w), () => undefined);
    assert.ok(!p.duygu!.l.some((q) => q[1] === "fobi"), `${k.id}: at two in the afternoon, in the street`);
    for (let day = 20; day < 23; day++) {
      // away from it, and then before it for half an hour
      Object.assign(p, { held: null, on: null, ev: undefined, x: 30.5, y: 15.5 });
      w.fight = null;
      w.npcs.forEach((n) => (n.x = 90));
      to(w, day, hm(14));
      hevesMinute(w, now(w), () => undefined);
      FACES[k.id](w);
      to(w, day, todOf(now(w)));
      for (let i = 0; i < 6; i++) {
        w.tick += 5 * TPM;
        if (k.id === "elektrik") p.ev!.f.priz = now(w);
        hevesMinute(w, now(w), () => undefined);
      }
    }
    assert.ok(p.duygu!.l.some((q) => q[1] === "fobi" && q[4] === k.ne), `${k.id}: it is felt`);
    assert.equal(h.kork[k.id].n, 3, `${k.id}: a quarter of an hour, once a day`);
    assert.ok(h.kork[k.id].g < 60);
    Object.assign(p, { held: null, on: null });
    w.fight = null;
    let asked = "";
    to(w, 26, hm(18, 45));
    hevesMinute(w, now(w), (id) => void (asked = id));
    assert.equal(asked, `kork:${k.id}`);
    for (const [way, ok] of [["0", true], ["1", false], ["3", true]] as const) {
      const v = structuredClone(w);
      v.player.career.at = { k: "hal", id: `kork:${k.id}`, m: now(v), what: "sor", step: 0, score: 1 };
      const view = momentView(v)!;
      assert.equal(view.ways.length, 4);
      assert.ok(view.ways.slice(0, 3).every((q) => q.check && q.chance! > 0.04) && !view.ways[3].check);
      // until the dice say what is looked for
      let said = "";
      for (let i = 0; i < 80 && !said; i++) {
        const t = structuredClone(v);
        t.rng2 = (t.rng2 + i * 7919) >>> 0;
        const out = momentAct(t, way);
        if (way === "3" || (out.includes("tuttu.") && ok) || (out.includes("tutmadı.") && !ok)) {
          said = out;
          assert.equal(!!t.player.heves!.kork[k.id], way === "3" || !ok, `${k.id} ${way}`);
          assert.ok(way === "3" || out.includes(ok ? k.gitti : k.kaldi), out);
          if (way === "0") assert.ok(t.player.duygu!.l.some((q) => q[1] === "korktun"));
        }
      }
      assert.ok(said, `${k.id} ${way}`);
    }
  }
});

test("a fear is born on a day that hurt, not on every one, never more than three of them; and left alone it goes in half a year", () => {
  for (const [why, [id]] of Object.entries(BIRAKIR)) {
    assert.ok(why in NEDEN && KORKULAR.some((k) => k.id === id), why);
    let born = 0;
    for (let seed = 1; seed <= 60; seed++) {
      const w = life(seed);
      duy(w, why, "Biri");
      // only at a full five minutes does anybody look
      w.player.duygu!.f[`b:${why}`] = now(w) + 5 - (now(w) % 5);
      w.tick += (5 - (now(w) % 5)) * TPM;
      hevesMinute(w, now(w), () => undefined);
      if (w.player.heves!.kork[id]) born++;
    }
    assert.ok(born > 15 && born < 52, `${why}: ${born} of 60`);
  }
  const w = life(5);
  for (const k of KORKULAR) for (let d = 0; d < 12 && !w.player.heves!.kork[k.id]; d++) {
    to(w, 20 + d, hm(12));
    korkut(w, k.id);
  }
  assert.equal(Object.keys(w.player.heves!.kork).length, 3);
  for (let d = 40; d < 230; d++) {
    to(w, d, hm(5, 25));
    w.npcs.forEach((n) => (n.x = 90));
    hevesMinute(w, now(w), () => undefined);
  }
  assert.deepEqual(w.player.heves!.kork, {});
});

test("a month by one's own wishes: more of them come about than for whoever has decided on the café, and nobody is unhappier for it", () => {
  const lived = (free: "heves" | "ev", seed: number): [number, number] => {
    const w = life(seed, 9, hm(9)),
      p = w.player;
    p.heves!.next = 0;
    p.met = Object.fromEntries(w.npcs.slice(0, 14).map((n) => [n.id, { day: 0, n: 2, facts: 0, small: -1, news: -1 }]));
    w.npcs.slice(0, 14).forEach((n) => (n.rel.player = 22));
    Object.assign(p, { money: 600 });
    p.fin.bank = 4000;
    Object.assign(p.routine, { on: true, free, work: { k: "yok", from: 540, to: 1080, days: 0 }, food: "disari", quiet: ["selam", "is", "mesaj", "aile", "para", "takvim", "saglik"] });
    let sum = 0,
      n = 0;
    const until = now(w) + 16 * DAY;
    while (now(w) < until && !w.over) {
      step(w);
      if (p.career.at && w.tick % 40 === 0) {
        const v = momentView(w);
        if (v) momentAct(w, v.ways.find((q) => !q.far && !q.check)?.id ?? v.ways.at(-1)!.id);
        else p.career.at = null;
      }
      if (w.tick % (60 * TPM) === 0) {
        sum += p.stats.moral;
        n++;
      }
    }
    return [p.heves!.n, sum / n];
  };
  let own = 0,
    home = 0,
    glad = 0,
    flat = 0;
  for (let seed = 1; seed <= 4; seed++) {
    const [a, b] = lived("heves", seed),
      [c, d] = lived("ev", seed);
    own += a;
    home += c;
    glad += b / 4;
    flat += d / 4;
  }
  assert.ok(own > home, `${own} wishes against ${home}`);
  assert.ok(glad > flat - 3, `${glad.toFixed(1)} against ${flat.toFixed(1)}`);
});
