// Twelve who have read themselves somewhere (sim/people/edebiyat.ts): that they come one after the other and change nothing for those who were there before, that each
// is where their day puts them, says at least fifteen things and never the same twice running, keeps what the player did until the next day, tells what nobody
// is to know only to a confidant; that each of them wants something that can be done in more ways than one with more than one end, or left; that no more than
// three such things go on at once and nobody calls out twice in a day; that how it ends goes round in one day and in three, by Naile sooner and a little
// wrong, and on 97.7 with other names; and that they live in this game only.
import test from "node:test";
import assert from "node:assert/strict";
import type { Npc, World } from "../core/types.ts";
import { DAY, TPM, dayOf, dowOf, hm, minuteOf, todOf } from "../core/time.ts";
import { momentAct, momentView, quietWay } from "../sim/work/career.ts";
import { createWorld } from "../sim/create.ts";
import {
  EN_COK, SATIR, TAS, edebAct, edebDates, edebDo, edebLines, edebMinute, edebNow, edebOf, edebOptions, edebTale, ikiliLines, kaleBekler, radyoPress, radyoSheet, radyoWhy, sonu, sorulur, soyuldu, yeri, yerles, yerSoz,
} from "../sim/people/edebiyat.ts";
import { step } from "../sim/engine.ts";
import { zevkler } from "../sim/play/gezi.ts";
import { burglarOdds, houseMinute } from "../sim/family/house.ts";
import { knows } from "../sim/people/gossip.ts";
import { bondWord, remember } from "../sim/people/memory.ts";
import { tied } from "../sim/people/comers.ts";
import { talkChoose, talkStart } from "../sim/player.ts";
import { decodeSave, encodeSave } from "../sim/save.ts";
import { sirOf } from "../sim/people/secret.ts";
import { serviceView } from "../sim/services.ts";
import { ARAYA, ATASOZU, BULUS, CAGIR, DUYULAN, GELIS, GOREVLER, HAK, IZLER, KACTI, KALDIRIM, KAPANDI, KAPILAR, MASAL, RADYO, RADYO_SOZ, SONRA, SOR, SUSTU, YOLDA } from "../world/people/edebgorev.ts";
import { BOZUK, IKILI, KARTLAR, NAILE } from "../world/people/edebiyat.ts";
import { EDEBIYAT, ITEMS, PEOPLE, WOMEN } from "../world/people.ts";
import { BIO, OWN } from "../world/lines.ts";
import { SIRLAR } from "../world/people/secret.ts";
import { SPOTS, buildingById, isOpen, roomAt } from "../world/map.ts";

const go = (w: World, m: number): void => {
  w.tick = (m - 300) * TPM;
  minuteOf(w);
};
const by = (w: World, id: string): Npc => w.npcs.find((n) => n.id === id)!;
/** A life in which all twelve have been here for a while, and nobody wants anything yet. */
function life(day = 40, tod = hm(12), seed = 5, all = true): World {
  const w = createWorld(seed, "Ekin", undefined, true, { origin: "ogrenci", sex: "k", age: 30 }),
    p = w.player;
  if (p.opening) p.opening.at = "";
  go(w, day * DAY + tod);
  Object.assign(p, { money: 900, hunger: 20, energy: 90, held: null, sleepUntil: 0, x: 27.5, y: 21.5 });
  p.fin.bank = 3000;
  p.stats.itibar = 45;
  p.rent.due = p.phone.plan = p.career.next = 1e12;
  p.service.st = "muaf";
  if (p.family) p.family.next = 1e12;
  if (all) {
    edebOf(w).from = -60;
    for (const id of EDEBIYAT) {
      yerles(w, id);
      edebOf(w).f[`geldi:${id}`] = day - 30;
    }
  }
  for (const n of w.npcs) p.met[n.id] = { n: 1, day: 0, facts: 0, small: 0, news: 0 };
  return w;
}
const lost = (t: string): boolean => /[{}]|undefined|NaN/.test(t);
const free = (w: World): void => void Object.assign(w.player, { held: null, sleepUntil: 0 });
/** Something is asked of the player, and answered by the way that begins so. */
function answer(w: World, begin = "", ok = true): string {
  const at = w.player.career.at!,
    v = momentView(w)!;
  assert.ok(!lost(v.title + v.text + v.who.name + v.ways.map((x) => x.label).join()), `${at.id}: ${v.text}`);
  const id = begin ? v.ways.find((x) => x.label.replace(/^"/, "").startsWith(begin))?.id : quietWay(w);
  assert.ok(id !== undefined, `${at.id} has a way "${begin}": ${v.ways.map((x) => x.label).join(" / ")}`);
  w.player.career.at = null;
  const said = edebAct(w, at, Number(id), ok);
  assert.ok(said.length > 8 && !lost(said), `${at.id}: ${said}`);
  free(w);
  return said;
}
/** What is being asked, if anything. */
const asked = (w: World): string => w.player.career.at?.id ?? "";
const ask = (w: World, id: string): void => void (w.player.career.at = { k: "dis", id: `edeb:${id}`, m: minuteOf(w), what: "edeb", step: 0 });
const talk = (w: World, id: string): string => {
  const n = by(w, id);
  Object.assign(n, { hidden: null, path: [], pi: 0, x: w.player.x + 1, y: w.player.y, act: { type: "idle", until: minuteOf(w) + 600 } });
  w.convo = null;
  assert.ok(talkStart(w, id), `${id} talks`);
  return w.convo!.text;
};

test("every card holds what was asked for: grown up, fifteen sentences, five things kept, a place for three hours, others who speak of them, a book printed before 1929", () => {
  assert.equal(EDEBIYAT.length, 12);
  assert.deepEqual(Object.keys(KARTLAR).sort(), [...EDEBIYAT].sort());
  const seen = new Set<string>();
  for (const id of EDEBIYAT) {
    const c = KARTLAR[id],
      p = PEOPLE.find((q) => q.id === id)!,
      all = [c.tanis, ...BIO[id], ...OWN[id], ...c.guven, ...c.kizgin, c.gece, ...Object.values(c.ani)];
    assert.ok(p.age >= 18, `${id} is grown up`);
    assert.ok(all.length >= 15, `${id} has ${all.length} sentences`);
    for (const t of all) {
      assert.ok(t.length >= 12 && t.length <= 190 && !lost(t), `${id}: ${t}`);
      assert.ok(!seen.has(t), `said by one only: ${t}`);
      seen.add(t);
    }
    assert.equal(Object.keys(c.ani).length, 5);
    assert.ok(c.hakkinda.length >= 3 && c.hakkinda.every(([who]) => PEOPLE.some((q) => q.id === who) && who !== id), `others speak of ${id}`);
    assert.ok(c.bag.length >= 3 && c.bag.every((q) => PEOPLE.some((x) => x.id === q) && q !== id), `${id} is bound to somebody`);
    const year = Number(/\((\d{4})\)/.exec(c.esin)?.[1] ?? 0);
    assert.ok(year < 1929 && (year > 0 || c.esin === "Binbir Gece Masalları"), `${c.esin} is anybody's`);
    // a flat of their own with a door, and something to do or a book to read
    assert.ok(buildingById(p.home), `${id} lives somewhere`);
    if (p.job?.spot) assert.ok(SPOTS[p.job.spot]);
    assert.ok(c.gun >= 1 && c.gun <= 24);
    for (const [days, from, to, x, y, ne] of c.yer) {
      assert.ok(days > 0 && days < 128 && from < to && to - from <= 180, `${id}: ${ne}`);
      assert.ok(isOpen(Math.floor(x), Math.floor(y)) && roomAt(Math.floor(x), Math.floor(y)) !== undefined, `${id} can stand at ${x}, ${y}`);
      assert.ok(ne.length > 10 && !lost(ne));
    }
    // who they were before, for whoever has read it, and nowhere else: never by the name in the book
    assert.ok(!/Quij|Quix|Holmes|Watson|Gatsby|Sorel|Merteuil|Raskol|Porfir|Şehrazad|Scheher|Nelly/i.test(all.join(" ") + p.name + p.title), `${id} goes by the name of this street`);
  }
  assert.deepEqual([...WOMEN].filter((q) => EDEBIYAT.includes(q)).sort(), ["merve", "naile", "sehrazat"]);
});

test("nothing they want or say goes where nothing may go", () => {
  // the name of a book stands on one line of a card, for whoever turns it over, and nowhere else
  const all = JSON.stringify([Object.values(KARTLAR).map((c) => ({ ...c, esin: "" })), GOREVLER, IKILI, SONRA, RADYO, DUYULAN, HAK, SUSTU, GELIS, CAGIR, KACTI, KAPANDI, IZLER, KALDIRIM, MASAL, YOLDA, ATASOZU, RADYO_SOZ, ARAYA, SIRLAR.slice(30)]).toLocaleLowerCase("tr");
  for (const bad of [/intihar/, /canına kıy/, /kendini öldür/, /miligram|\d+ ?mg\b/, /eroin|kokain|esrar|afyon/, /çocuk (?:gelin|yaşta)/, /çıplak|sevişti|yatağa girdi/, /çingene|gavur|zenci/, /(?<!\p{L})(?:deli|sakat|topal)(?!\p{L})/u]) assert.ok(!bad.test(all), String(bad));
  // and nobody real is meant: no book's own name of anybody stands in a sentence
  for (const bad of ["don kişot", "sancho", "holmes", "watson", "gatsby", "daisy", "raskolnikov", "porfiri", "julien", "heathcliff", "nelly", "merteuil", "dulcinea"]) assert.ok(!all.includes(bad), bad);
});

test("they come on their days, by half past ten; until then nothing is different, and the same seed brings the same", () => {
  const run = (days: number, seed = 11): World => {
    const w = createWorld(seed, "Ekin");
    if (w.player.opening) w.player.opening.at = "";
    for (let i = 0; i < days * DAY * TPM; i++) {
      step(w);
      if (w.tick % TPM === 0) {
        Object.assign(w.player, { hunger: 10, energy: 90 });
        w.player.career.at = null;
        w.player.stats.saglik = 90;
      }
    }
    return w;
  };
  const a = createWorld(11, "Ekin");
  assert.equal(a.npcs.length, PEOPLE.length - EDEBIYAT.length);
  assert.ok(!a.npcs.some((n) => EDEBIYAT.includes(n.id)));
  const w = run(7);
  // three days in, two of them have stepped off the ferry; the others are on their way
  const due = EDEBIYAT.filter((id) => KARTLAR[id].gun < 7);
  assert.deepEqual(w.npcs.filter((n) => EDEBIYAT.includes(n.id)).map((n) => n.id).sort(), [...due].sort());
  for (const id of due) {
    assert.equal(w.player.edeb!.f[`geldi:${id}`], KARTLAR[id].gun);
    assert.ok(by(w, id).rg !== undefined, "their luck is their own");
  }
  const b = run(7);
  assert.equal(JSON.stringify(w.npcs), JSON.stringify(b.npcs), "the same seed brings the same");
  // each arrival is told of once, in words of its own
  assert.equal(new Set(Object.values(GELIS)).size, 12);
});

test("an older life gets them in the weeks after, and loses nobody", () => {
  const w = life(200, hm(9), 3, false);
  delete w.player.edeb;
  const had = w.npcs.length,
    back = decodeSave(encodeSave(w));
  assert.equal(back.npcs.length, had);
  Object.assign(back.player, { held: "semt", sleepUntil: 1e12 }); // nothing is asked meanwhile
  for (let d = 200; d < 226; d++) for (const t of [hm(8), hm(10, 32)]) {
    go(back, d * DAY + t);
    edebMinute(back, minuteOf(back));
  }
  assert.equal(back.npcs.length, had + 12);
  assert.equal(back.player.edeb!.from, 200);
  for (const id of EDEBIYAT) assert.equal(back.player.edeb!.f[`geldi:${id}`], 200 + KARTLAR[id].gun, id);
  // and it is written down and read again with them in it
  const again = decodeSave(encodeSave(back));
  assert.equal(again.npcs.length, had + 12);
  assert.deepEqual(again.player.edeb, back.player.edeb);
});

test("each of them is where their day puts them, most days", { timeout: 600000 }, () => {
  const w = life(40, hm(5), 9),
    want = new Map<string, number>(),
    there = new Map<string, number>();
  Object.assign(w.player, { held: "semt", sleepUntil: 1e12 });
  for (let i = 0; i < 8 * DAY * TPM; i++) {
    step(w);
    if (w.tick % (TPM * 5)) continue;
    const m = minuteOf(w);
    w.weather = { kind: "clear", from: 0, to: 0 };
    Object.assign(w.player, { hunger: 10, energy: 90, held: "semt", sleepUntil: 1e12 });
    w.player.stats.saglik = 90;
    w.player.career.at = null;
    for (const id of EDEBIYAT) {
      const q = yeri(w, id, dowOf(m), todOf(m)),
        n = by(w, id);
      if (!q) continue;
      const t = q.from >= DAY && todOf(m) < 400 ? todOf(m) + DAY : todOf(m),
        half = Math.round((q.from + q.to) / 2);
      if (Math.abs(t - half) > 2) continue;
      const key = `${id}:${q.i}`;
      want.set(key, (want.get(key) ?? 0) + 1);
      if (!n.hidden && Math.hypot(n.x - q.x, n.y - q.y) < 1.8) there.set(key, (there.get(key) ?? 0) + 1);
    }
  }
  let all = 0,
    ok = 0;
  for (const [key, n] of want) {
    all += n;
    ok += there.get(key) ?? 0;
    if (Number(key.split(":")[1]) < 100) assert.ok((there.get(key) ?? 0) >= n * 0.4, `${key}: ${there.get(key) ?? 0} of ${n}`);
  }
  assert.ok(want.size >= 24 && ok / all >= 0.72, `${ok} of ${all}`);
  const n = by(w, "pertan");
  Object.assign(n, { act: { type: "nobet", until: 1e12 } });
  go(w, dayOf(minuteOf(w)) * DAY + hm(20));
  assert.match(yerSoz(w, n), /satranç|konuşuyor/);
});

test("a first sentence of their own; never the same twice running; and on the next day what the player did", () => {
  for (const id of EDEBIYAT) {
    const w = life(40, hm(12), 5),
      c = KARTLAR[id],
      n = by(w, id);
    delete w.player.met[id];
    assert.equal(talk(w, id), c.tanis, `${id} begins with a sentence of their own`);
    const said: string[] = [];
    for (let k = 0; k < 40; k++) {
      talk(w, id);
      w.convo!.asked = [];
      assert.ok(talkChoose(w, "small"));
      said.push(w.convo!.text);
      n.rel.player = [0, 12, 45, 70][k % 4];
    }
    for (let k = 1; k < said.length; k++) assert.notEqual(said[k], said[k - 1], `${id}: ${said[k]}`);
    assert.ok(new Set(said).size >= 6, `${id} has more than ${new Set(said).size} things to say`);
    // three about themselves, one after the other, to whoever they know a little
    w.player.met[id].facts = 0;
    n.rel.player = 30;
    for (const t of BIO[id]) {
      talk(w, id);
      assert.ok(talkChoose(w, "about"));
      assert.equal(w.convo!.text, t);
    }
    // what is kept
    for (const [k, kind] of [["yardim", "yardim"], ["ekti", "tutmadi"], ["yalan", "yalan"], ["hayir", "hayir"], ["aradigi", "hediye"]] as const) {
      const v = life(40, hm(12), 5),
        o = by(v, id);
      o.rel.player = 10;
      remember(v, o, k, k === "yardim" || k === "aradigi" ? 5 : -5);
      go(v, 41 * DAY + hm(12));
      const t = talk(v, id);
      assert.ok(t.startsWith(c.ani[kind]), `${id} keeps it until the next day: ${t}`);
      go(v, 42 * DAY + hm(12));
      assert.ok(!talk(v, id).startsWith(c.ani[kind]), "and says it once");
    }
    for (let k = 0; k < 9; k++) remember(w, n, `x${k}`, k);
    assert.equal(n.mem!.length, 5, "five things, no more");
  }
});

test("five steps, twenty apart; what nobody is to know is told to a confidant, or found out before by whoever stands near", () => {
  for (const id of EDEBIYAT) {
    const w = life(40, hm(12), 5),
      n = by(w, id);
    assert.deepEqual([0, 19, 20, 39, 40, 59, 60, 79, 80, 100].map((v) => bondWord(v, n)), ["yabancı", "yabancı", "tanıdık", "tanıdık", "dost", "dost", "sırdaş", "sırdaş", "yoldaş", "yoldaş"]);
    const s = sirOf(id)!;
    assert.ok(s && s.duyul.length > 20 && s.yuz.startsWith('"'), `${id} keeps something quiet`);
    n.rel.player = 59;
    assert.ok(!talk(w, id).includes(s.yuz));
    assert.ok(!w.player.un?.sir.some((q) => q.id === id));
    n.rel.player = 61;
    const t = talk(w, id);
    assert.ok(t.includes(s.yuz), `${id} tells it: ${t}`);
    assert.ok(w.player.un!.sir.some((q) => q.id === id && q.st === 2 && q.bilir === 1));
    assert.ok(!talk(w, id).includes(s.yuz), "once");
  }
  assert.equal(bondWord(45, by(life(), "riza")), "dost");
  assert.equal(bondWord(25, by(life(), "riza")), "ahbap", "with everybody else it is as it was");
});

test("two of them who meet talk to each other in words of their own, line by line, and whoever stands there can say something", () => {
  const w = life(40, hm(9), 5);
  for (const key in IKILI) {
    const [a, b] = key.split("|"),
      q = BULUS[key];
    assert.ok(by(w, a) && by(w, b) && q, `${key} have a place and an hour`);
    assert.ok(isOpen(Math.floor(q[3]), Math.floor(q[4])) && isOpen(Math.floor(q[3] + 0.95), Math.floor(q[4])), `${key} can stand there`);
    w.chats = [];
    for (const [k, id] of [a, b].entries()) Object.assign(by(w, id), { hidden: null, x: q[3] + k * 0.95, y: q[4], path: [], pi: 0, act: { type: "nobet", until: 1e12 } });
    edebMinute(w, minuteOf(w));
    const ch = w.chats.find((c) => c.a === a && c.b === b)!;
    assert.ok(ch && ch.iki !== undefined, `${key} talk`);
    assert.deepEqual(ikiliLines(ch), IKILI[key][ch.iki!]);
    assert.ok(ch.until - ch.start >= ikiliLines(ch).length * SATIR);
    for (const t of IKILI[key].flat()) assert.ok(t.length <= 44 && !lost(t), t);
    // the player steps in: one is pleased, the other is not
    Object.assign(w.player, { x: q[3] + 0.4, y: q[4] + 1 });
    const [n, o] = [by(w, a), by(w, b)];
    n.rel.player = o.rel.player = 20;
    w.convo = null;
    assert.ok(talkStart(w, a));
    assert.ok(w.convo!.opts.some((x) => x.id === "edeb:araya:hak"));
    assert.ok(talkChoose(w, "edeb:araya:hak"));
    assert.ok(n.rel.player! > 20 && o.rel.player! < 20, `${key}: ${n.rel.player} ${o.rel.player}`);
    assert.ok(!edebOptions(w, n).some((x) => x.id.startsWith("edeb:araya")), "once");
    w.convo = null;
    w.chats = [];
    edebMinute(w, minuteOf(w));
    assert.ok(!w.chats.some((c) => c.a === a && c.b === b), "once a day");
    for (const id of [a, b]) Object.assign(by(w, id), { hidden: by(w, id).home, act: { type: "sleep", until: 1e12 } });
  }
});

test("every question has a way that costs nothing, every way says what came of it, and no two ways of one question leave the same", () => {
  let n = 0;
  for (const [id, g] of Object.entries(GOREVLER)) {
    for (const [k, s] of Object.entries(g.adim)) {
      n++;
      assert.ok(s.ways.length >= 2 && s.t.length > 50 && s.t.length < 330, `${id}:${k} ${s.t.length}`);
      assert.ok(s.ways.some((q) => !q[1] && !/p-\d/.test(q[3])), `${id}:${k} can be left`);
      assert.equal(new Set(s.ways.map((q) => q[3])).size, s.ways.length, `${id}:${k}`);
      for (const q of s.ways) {
        assert.ok(q[0].length <= 44, `${id}:${k}: ${q[0]}`);
        assert.ok(q[2] === "{son}" || (q[2].length > 30 && q[2].length < 300), `${id}:${k}: ${q[2]}`);
        assert.equal(!!q[1], !!q[4] , `${id}:${k}: "${q[0]}" has two ends if it has odds`);
        if (q[1]) assert.ok(q[1][1] >= 3 && q[1][1] <= 6);
      }
    }
  }
  assert.ok(n >= 28);
  for (const q of Object.keys(SOR)) {
    const [a, b] = q.split(":");
    assert.ok(GOREVLER[a]?.adim[b] && CAGIR[q], q);
  }
});

/** Every way of a question, with luck and without, each in a life of its own: how it stands with them afterwards. */
function ways(id: string, step_: string, ready?: (w: World) => void): { way: string; ok: boolean; s: string; w: World; said: string }[] {
  const out: { way: string; ok: boolean; s: string; w: World; said: string }[] = [];
  const count = edebTaleOf(life(), id, step_, ready).ways.length;
  for (let k = 0; k < count; k++) for (const ok of [true, false]) {
    const w = life(40, hm(20), 5);
    edebOf(w).g[id] = { s: step_, m: minuteOf(w), n: 0, f: [] };
    ready?.(w);
    ask(w, `${id}:${step_}`);
    const at = w.player.career.at!,
      t = edebTale(w, at)!;
    if (!ok && !t.ways[k][4]) continue;
    w.player.career.at = null;
    const said = edebAct(w, at, k, ok);
    assert.ok(!lost(said) && said.length > 12, said);
    out.push({ way: t.ways[k][0], ok, s: edebOf(w).g[id].s, w, said });
  }
  return out;
}
function edebTaleOf(w: World, id: string, step_: string, ready?: (w: World) => void): NonNullable<ReturnType<typeof edebTale>> {
  edebOf(w).g[id] = { s: step_, m: minuteOf(w), n: 0, f: [] };
  ready?.(w);
  ask(w, `${id}:${step_}`);
  return edebTale(w, w.player.career.at!)!;
}

test("Kihano: a giant can be visited, talked away, or beaten; and a Saturday nobody keeps is a Saturday he remembers", () => {
  const end = Object.fromEntries(ways("kihano", "sefer").map((q) => [`${q.way}${q.ok ? "" : "!"}`, q.s]));
  assert.deepEqual(new Set(Object.values(end)), new Set(["son:dost", "son:akil", "son:oyun"]));
  const w = life(40, hm(17), 5);
  edebOf(w).g.kihano = { s: "dev", m: 0, n: 0, f: [] };
  ask(w, "kihano:dev");
  answer(w, "Ne zaman");
  const g = edebOf(w).g.kihano;
  assert.equal(g.s, "!sefer");
  assert.equal(dowOf(g.m), 5, "a Saturday");
  assert.equal(todOf(g.m), 450, "by the first ferry");
  assert.equal(edebDates(w).length, 1);
  assert.equal(edebNow(w), null);
  go(w, g.m - 20);
  assert.equal(edebNow(w)!.label, KAPILAR.sefer.label);
  const late = structuredClone(w);
  edebDo(w);
  assert.equal(asked(w), "edeb:kihano:sefer");
  assert.match(answer(w, "Yanında dur"), /Titriyor/);
  assert.equal(sonu(w, "kihano"), "dost");
  // nobody came: a week later once more, and then the two of them go alone
  go(late, g.m + 10);
  edebMinute(late, minuteOf(late));
  assert.equal(edebOf(late).g.kihano.s, "!sefer");
  assert.ok(edebOf(late).g.kihano.m > g.m + 5 * DAY);
  assert.ok(by(late, "kihano").mem!.some((q) => q.k === "ekti"));
  go(late, edebOf(late).g.kihano.m + 10);
  edebMinute(late, minuteOf(late));
  assert.equal(sonu(late, "kihano"), "dost");
  // a no is an answer as well, and something comes of it
  const no = life(40, hm(17), 5);
  edebOf(no).g.kihano = { s: "dev", m: 0, n: 0, f: [] };
  ask(no, "kihano:dev");
  answer(no, "O bir rüzgâr");
  assert.equal(sonu(no, "kihano"), "sus");
  go(no, 46 * DAY + hm(8));
  edebMinute(no, minuteOf(no));
  assert.ok(no.feed.some((f) => f.text === SUSTU["kihano:sus"]));
});

test("Sadık: a seal for a day, a case with an umbrella, and a cart that is given a roof or keeps its wheels", () => {
  const w = life(40, hm(12), 5),
    e = edebOf(w);
  e.g.sadik = { s: "muhur", m: 0, n: 0, f: [] };
  ask(w, "sadik:muhur");
  answer(w, "Ben otururum");
  assert.equal(e.g.sadik.s, "!dava");
  assert.ok(dowOf(e.g.sadik.m) < 5 && todOf(e.g.sadik.m) === hm(11), "on a working day at eleven");
  go(w, e.g.sadik.m);
  assert.equal(edebNow(w)!.label, KAPILAR.dava.label);
  edebDo(w);
  answer(w, "Karışma");
  assert.equal(e.g.sadik.s, "bufe");
  assert.equal(sorulur(w, by(w, "sadik")), "", "five days it takes");
  go(w, e.g.sadik.m + 60);
  assert.equal(sorulur(w, by(w, "sadik")), "sadik:bufe");
  assert.deepEqual(new Set(ways("sadik", "bufe").map((q) => q.s)), new Set(["son:bufe", "son:seyyar"]));
  const given = ways("sadik", "bufe").filter((q) => q.s === "son:bufe");
  assert.ok(given.every((q) => edebOf(q.w).f.bufe === 1), "and it stands on the square");
  assert.ok(given.some((q) => edebOf(q.w).f.kustu) && given.some((q) => !edebOf(q.w).f.kustu), "with or without the stone");
  // bread with a proverb in it
  const s = life(40, hm(12, 30), 5),
    n = by(s, "sadik");
  Object.assign(s.player, { hunger: 80, money: 100 });
  talk(s, "sadik");
  Object.assign(n, { act: { type: "work", until: 1e12, spot: "w.kofte" } });
  s.convo = null;
  Object.assign(n, { x: s.player.x + 1, y: s.player.y });
  assert.ok(talkStart(s, "sadik"));
  assert.ok(s.convo!.opts.some((o) => o.id === "buy:kofte"), s.convo!.opts.map((o) => o.id).join());
  assert.ok(talkChoose(s, "buy:kofte"));
  assert.ok(ATASOZU.some((t) => s.convo!.text.includes(t)), s.convo!.text);
  assert.ok(s.player.hunger <= 24 && s.player.money < 100);
  assert.equal(ITEMS.kofte.done, "ate");
});

test("Şahin: three shoes are one man, who can be left alone, helped or reported", () => {
  assert.equal(IZLER.length, 3);
  const first = ways("sahin", "iz");
  assert.ok(first.every((q) => q.s === "kapi" && asked(q.w) === "edeb:sahin:kapi"), "whatever is said, the door is knocked at");
  assert.deepEqual(new Set(ways("sahin", "kapi").map((q) => q.s)), new Set(["son:sustu", "son:ikna", "son:cikti", "son:delil"]));
  // a friend of his gets half of it back
  const w = life(40, hm(12), 5);
  by(w, "sahin").rel.player = 30;
  const had = w.player.phone.msgs.length;
  soyuldu(w, 400);
  assert.equal(w.player.phone.msgs.length, had);
  by(w, "sahin").rel.player = 45;
  const money = w.player.money + w.player.fin.bank;
  soyuldu(w, 400);
  assert.equal(w.player.phone.msgs.length, had + 1);
  assert.equal(Math.round(w.player.money + w.player.fin.bank - money), 200);
});

test("a night with a lamp, three words in a fever, a stone, a purse: a robbery can be hidden, given back, told or owned up to, and is paid for", () => {
  const w = life(40, hm(23, 20), 5),
    e = edebOf(w);
  e.g.vedat = { s: "!nobet", m: 0, n: 0, f: [] };
  edebMinute(w, minuteOf(w) - (minuteOf(w) % 5));
  assert.equal(asked(w), "edeb:vedat:nobet");
  const at = w.player.career.at!;
  w.player.career.at = null;
  edebAct(w, at, 1, true);
  assert.equal(w.player.held, "semt", "until the morning");
  assert.equal(todOf(w.player.sleepUntil), hm(4));
  free(w);
  assert.equal(e.g.vedat.s, "rapor");
  go(w, 41 * DAY + hm(20, 40));
  assert.equal(sorulur(w, by(w, "vedat")), "vedat:rapor");
  ask(w, "vedat:rapor");
  answer(w, "Siz de duydunuz");
  assert.equal(sonu(w, "vedat"), "bitti");
  assert.equal(e.g.rasit.s, "tas");
  assert.ok(isOpen(Math.floor(TAS[0]), Math.floor(TAS[1]) + 1));
  Object.assign(w.player, { x: TAS[0], y: TAS[1] + 1 });
  go(w, 41 * DAY + hm(21));
  edebMinute(w, minuteOf(w));
  assert.equal(asked(w), "edeb:rasit:tas", "whoever comes by it sees it");
  const stone = Object.fromEntries(ways("rasit", "tas").map((q) => [`${q.way}${q.ok ? "" : "!"}`, q.s]));
  assert.deepEqual(new Set(Object.values(stone)), new Set(["itiraf", "son:iade", "son:ihbar"]));
  // told on, or gone by himself: he is away, and comes back
  for (const [q, days] of [["ihbar", 240], ["itiraf", 120]] as const) {
    const v = life(40, hm(12), 5);
    edebOf(v).g.rasit = { s: q === "ihbar" ? "tas" : "itiraf", m: 0, n: 0, f: [] };
    ask(v, `rasit:${q === "ihbar" ? "tas" : "itiraf"}`);
    answer(v, q === "ihbar" ? "Karakola" : "Kapıya kadar");
    assert.equal(sonu(v, "rasit"), q);
    go(v, 42 * DAY + hm(8));
    edebMinute(v, minuteOf(v));
    const n = by(v, "rasit");
    assert.equal(n.hidden, "away");
    assert.equal(dayOf(n.act.until), 42 + days);
    if (q === "itiraf") assert.equal(n.job!.place, "sahaf", "and there is work for him afterwards");
  }
  // twice "whenever you like": he goes without anybody
  const v = life(40, hm(12), 5);
  edebOf(v).g.rasit = { s: "itiraf", m: 0, n: 0, f: [] };
  ask(v, "rasit:itiraf");
  answer(v, "Ne zaman istersen");
  assert.equal(edebOf(v).g.rasit.s, "itiraf");
  ask(v, "rasit:itiraf");
  answer(v, "Ne zaman istersen");
  assert.equal(sonu(v, "rasit"), "bekler");
});

test("Pertan: three evenings over a board, won, drawn or betrayed; and when the matter is closed they play for nothing", () => {
  const w = life(40, hm(20), 5),
    e = edebOf(w);
  e.g.pertan = { s: "birinci", m: 0, n: 0, f: [] };
  assert.equal(sorulur(w, by(w, "pertan")), "pertan:birinci");
  go(w, 40 * DAY + hm(12));
  assert.equal(sorulur(w, by(w, "pertan")), "", "only over the board");
  go(w, 40 * DAY + hm(20));
  ask(w, "pertan:birinci");
  answer(w, "Kimi");
  assert.equal(e.g.pertan.s, "ikinci");
  assert.equal(dayOf(e.g.pertan.m), 41);
  assert.equal(e.g.pertan.n, 2);
  const last = ways("pertan", "ucuncu");
  assert.deepEqual(new Set(last.map((q) => q.s)), new Set(["son:bitti", "son:yendin"]));
  assert.equal(last.filter((q) => sonu(q.w, "rasit") === "ihbar").length, 1, "whoever tells, tells on somebody");
  const closed = ways("pertan", "ucuncu", (v) => void (edebOf(v).g.rasit = { s: "son:itiraf", m: 0, n: 0, f: [] }));
  assert.ok(closed.some((q) => q.way === KAPANDI.ways[1][0]) && closed.every((q) => sonu(q.w, "rasit") === "itiraf"));
});

test("Celâsun, Merve: a portrait is saved or found, a favour is owed, asked for, refused; and an envelope with the player's own hour on it", () => {
  const portrait = ways("celasun", "portre");
  assert.ok(portrait.every((q) => q.s === "sonra"));
  assert.ok(portrait.some((q) => edebOf(q.w).g.merve?.s === "!iyilik"), "one of the ways is a debt");
  const after = ways("celasun", "sonra");
  assert.deepEqual(new Set(after.map((q) => q.s)), new Set(["son:kurs", "son:marangoz"]));
  assert.deepEqual(new Set(after.map((q) => by(q.w, "celasun").job!.label)), new Set(["kütüphanede hoca", "marangoz"]));
  // Meltem's sentence is asked about at Meltem's
  const w = life(40, hm(12), 5);
  edebOf(w).g.merve = { s: "zarf", m: 0, n: 0, f: [] };
  assert.equal(sorulur(w, by(w, "meltem")), "merve:zarf");
  assert.equal(sorulur(w, by(w, "merve")), "");
  const zarf = ways("merve", "zarf");
  assert.deepEqual(new Set(zarf.map((q) => q.s)), new Set(["son:hayir", "!iyilik", "son:kurtardi", "!goruntu"]));
  assert.deepEqual(new Set(ways("merve", "iyilik").map((q) => q.s)), new Set(["!goruntu", "son:soyledi", "son:ters"]));
  assert.deepEqual(new Set(ways("merve", "goruntu").map((q) => q.s)), new Set(["son:ozur", "son:mert", "son:ifsa"]));
  // she comes back for it by herself, in the evening
  const v = life(40, hm(18, 30), 5);
  edebOf(v).g.merve = { s: "!iyilik", m: 0, n: 0, f: [] };
  edebMinute(v, minuteOf(v));
  assert.equal(asked(v), "edeb:merve:iyilik");
});

test("Celil, Naile: an invitation, forty people, a light; a letter that has lain in a basket for five years, and two chairs", () => {
  const w = life(43, hm(19), 5),
    e = edebOf(w);
  while (![2, 3, 4].includes(dowOf(minuteOf(w)))) go(w, minuteOf(w) + DAY);
  e.g.celil = { s: "!davet", m: 0, n: 0, f: [] };
  // at home, under the door
  Object.assign(w.player, { x: 10.5, y: 5.5 });
  edebMinute(w, minuteOf(w));
  assert.equal(asked(w), "edeb:celil:davet");
  answer(w, "Cumartesiyi");
  assert.equal(e.g.celil.s, "!parti");
  assert.equal(dowOf(e.g.celil.m), 5);
  go(w, e.g.celil.m + 30);
  edebDo(w);
  assert.equal(asked(w), "edeb:celil:parti");
  answer(w, "Pencerenin");
  assert.equal(e.g.celil.s, "isik");
  assert.ok(e.f.soru, "and somebody asks where the bottles came from");
  const light = ways("celil", "isik");
  assert.deepEqual(new Set(light.map((q) => q.s)), new Set(["son:vazgec", "!mektup", "isik"]));
  assert.ok(light.filter((q) => q.s === "!mektup").every((q) => edebOf(q.w).g.naile.s === "mektup"), "then there is a basket to be asked about");
  const basket = ways("naile", "mektup", (v) => void (edebOf(v).g.celil = { s: "!mektup", m: 0, n: 0, f: [] }));
  assert.deepEqual(new Set(basket.map((q) => q.s)), new Set(["son:kaldi", "son:gitti", "hesap"]));
  assert.ok(ways("naile", "hesap").every((q) => q.s === "son:gitti"));
  // the letter has gone: she telephones, she comes
  const v = basket.find((q) => q.s === "son:gitti")!.w,
    f = edebOf(v);
  free(v);
  assert.equal(f.g.celil.s, "!papatya");
  go(v, f.g.celil.m + 5);
  edebMinute(v, minuteOf(v));
  assert.equal(f.g.celil.s, "!bulusma");
  assert.ok(v.player.phone.msgs.some((q) => q.from === "papatya"));
  go(v, f.g.celil.m);
  assert.equal(edebNow(v)!.label, KAPILAR.bulusma.label);
  edebDo(v);
  assert.match(answer(v, "Bir de adını"), /Celal Katık/);
  assert.equal(sonu(v, "celil"), "yeni");
  // it stays where it is: after a while he draws his curtains
  const k = basket.find((q) => q.s === "son:kaldi")!.w;
  assert.equal(edebOf(k).g.celil.s, "!bekler");
  go(k, edebOf(k).g.celil.m + 5);
  edebMinute(k, minuteOf(k));
  assert.equal(sonu(k, "celil"), "vazgec");
});

test("Bodrumlu: three evenings on a pavement end with a shoulder or with a dance, unless somebody has told the other one", () => {
  const run = (a: string, b: string, c: string, ok = true): World => {
    const w = life(40, hm(18), 5),
      e = edebOf(w);
    while (dowOf(minuteOf(w)) > 1) go(w, minuteOf(w) + DAY);
    e.g.bodrumlu = { s: "birinci", m: 0, n: 0, f: [] };
    for (const [k, q] of [a, b, c].entries()) {
      if (sonu(w, "bodrumlu")) break;
      const s = ["birinci", "ikinci", "ucuncu"][k];
      assert.equal(sorulur(w, by(w, "bodrumlu")), `bodrumlu:${s}`);
      ask(w, `bodrumlu:${s}`);
      answer(w, q, ok);
      go(w, e.g.bodrumlu.m + 15);
    }
    return w;
  };
  assert.equal(sonu(run("Yanında", "Kâğıdı", "Olacağı"), "bodrumlu"), "omuz");
  assert.equal(sonu(run("Karşıdan", "Dört", "Hiçbir"), "bodrumlu"), "dans");
  assert.equal(sonu(run("Karşıdan", "Okan", ""), "bodrumlu"), "bozdu");
  const w = life(40, hm(12), 5);
  edebOf(w).g.bodrumlu = { s: "birinci", m: 0, n: 0, f: [] };
  assert.equal(sorulur(w, by(w, "bodrumlu")), "", "five past six, not before");
});

test("forty nights on 97.7: one a night, one more for whoever asks her, the news of the quarter under other names, and an end the player gives", () => {
  assert.equal(MASAL.length, 40);
  assert.equal(new Set(MASAL).size, 40);
  for (const t of MASAL) assert.ok(t.length > 80 && t.length < 260 && /[….]$/.test(t.replace(/"$/, "")), t);
  const w = life(40, hm(23), 5),
    p = w.player,
    e = edebOf(w);
  assert.equal(radyoWhy(w), RADYO_SOZ.ayakta, "not standing in the street");
  Object.assign(p, { x: 10.5, y: 5.5 });
  assert.equal(radyoWhy(w), "");
  assert.ok(serviceView(w, "radyo").groups[0].actions.length === 1);
  const moral = p.stats.moral;
  assert.ok(radyoPress(w, "dinle").includes(MASAL[0]));
  assert.ok(p.stats.moral > moral && p.held === "semt" && p.sleepUntil === minuteOf(w) + 25);
  free(w);
  assert.equal(radyoWhy(w), RADYO_SOZ.dinledin);
  go(w, 41 * DAY + hm(12));
  assert.equal(radyoWhy(w), RADYO_SOZ.kapali);
  // whoever has missed one is told it over a glass of tea
  go(w, 44 * DAY + hm(16));
  talk(w, "sehrazat");
  assert.ok(w.convo!.opts.some((o) => o.id === "edeb:masal"));
  assert.ok(talkChoose(w, "edeb:masal"));
  assert.ok(w.convo!.text.includes(MASAL[1]));
  assert.ok(!w.convo!.opts.some((o) => o.id === "edeb:masal"), "once a day");
  // what has happened is told there, with other names
  Object.assign(p, { x: 10.5, y: 5.5 });
  w.convo = null;
  e.g.kihano = { s: "son:akil", m: 40 * DAY, n: 0, f: [] };
  go(w, 44 * DAY + hm(23));
  assert.ok(radyoPress(w, "dinle").includes(RADYO["kihano:akil"]));
  free(w);
  for (const t of Object.values(RADYO)) for (const id of EDEBIYAT) assert.ok(!t.includes(by(w, id).title), `nobody is named: ${t}`);
  e.gece = 39;
  go(w, 46 * DAY + hm(23));
  assert.ok(radyoPress(w, "dinle").includes(MASAL[39]));
  free(w);
  assert.equal(sorulur(w, by(w, "sehrazat")), "sehrazat:son");
  assert.deepEqual(new Set(ways("sehrazat", "son").map((q) => q.s)), new Set(["son:basa", "son:dinleyen", "son:herkes"]));
  assert.match(radyoSheet(life(40, hm(12), 5)).lines[0][1], /^0\/40$/);
  // nobody has come to that microphone yet
  const none = life(40, hm(23), 5, false);
  assert.equal(serviceView(none, "radyo").groups[0].actions.length, 0);
});

test("how it ends is with those who are bound to them in a day and with their friends in three; by Naile in half of that, and a little wrong", () => {
  const w = life(40, hm(10), 5),
    e = edebOf(w);
  for (const n of w.npcs) n.knows = [];
  w.talk.list = [];
  ask(w, "kihano:sefer");
  e.g.kihano = { s: "!sefer", m: 0, n: 0, f: [] };
  answer(w, "Yanında");
  const r = w.talk.list.find((q) => q.text === DUYULAN["kihano:dost"])!,
    start = minuteOf(w),
    tell = (m: number): void => {
      go(w, m - (m % 60));
      Object.assign(w.player, { held: "semt", sleepUntil: 1e12 });
      edebMinute(w, minuteOf(w));
    };
  assert.ok(r);
  tell(start + 8 * 60);
  assert.ok(!knows(by(w, "nurettin"), r));
  tell(start + 14 * 60);
  // Naile is one of his: half a day
  for (const id of KARTLAR.kihano.bag) assert.ok(knows(by(w, id), r), id);
  const far = (): number => w.npcs.filter((n) => knows(n, r)).length;
  const few = far();
  tell(start + 1.6 * DAY);
  assert.ok(far() > few, `their friends know as well: ${far()} after ${few}`);
  // and where she is not, a day and three
  const v = life(40, hm(10), 5),
    f = edebOf(v);
  for (const n of v.npcs) n.knows = [];
  v.talk.list = [];
  f.g.sahin = { s: "kapi", m: 0, n: 0, f: [] };
  ask(v, "sahin:kapi");
  answer(v, "Biz bir şey");
  const q = v.talk.list.find((x) => x.text === DUYULAN["sahin:sustu"])!,
    s0 = minuteOf(v),
    tellV = (m: number): void => {
      go(v, m - (m % 60));
      Object.assign(v.player, { held: "semt", sleepUntil: 1e12 });
      edebMinute(v, minuteOf(v));
    };
  tellV(s0 + 14 * 60);
  assert.ok(!knows(by(v, "kenan"), q));
  tellV(s0 + 25 * 60);
  assert.ok(KARTLAR.sahin.bag.every((id) => knows(by(v, id), q)));
  const n1 = v.npcs.filter((n) => knows(n, q)).length;
  tellV(s0 + 2 * DAY);
  assert.equal(v.npcs.filter((n) => knows(n, q)).length, n1);
  tellV(s0 + 3 * DAY + 60);
  assert.ok(v.npcs.filter((n) => knows(n, q)).length >= n1);
  assert.equal(f.haber.length, 0);
  // she has it a little wrong
  free(w);
  go(w, start + 2 * DAY);
  by(w, "naile").knows = [r.id];
  w.talk.heard = [];
  talk(w, "naile");
  assert.ok(talkChoose(w, "news"));
  assert.ok(w.convo!.text.includes(NAILE), w.convo!.text);
  assert.ok(BOZUK.length >= 5);
  // a neighbour who was here before has something to say about one of them, too
  const said = new Set<string>();
  for (let k = 0; k < 120; k++) {
    talk(w, "gulsum");
    w.convo!.asked = [];
    talkChoose(w, "small");
    said.add(w.convo!.text);
  }
  assert.ok(KARTLAR.naile.hakkinda.some(([who, t]) => who === "gulsum" && said.has(t)), "Gülsüm speaks of Naile");
});

test("no more than three at once, nobody calls out twice in a day, and what is not asked after is let go", { timeout: 600000 }, () => {
  const w = life(40, hm(7), 21),
    p = w.player,
    e = edebOf(w),
    calls = new Map<string, number>();
  let most = 0;
  for (let i = 0; i < 30 * DAY; i += 5) {
    const m = 40 * DAY + hm(7) + i;
    go(w, m);
    // the player walks past each of them in turn
    const n = by(w, EDEBIYAT[(i / 5) % 12]);
    if (n.hidden === "away") continue;
    Object.assign(n, { hidden: null, path: [], pi: 0 });
    Object.assign(p, { x: n.x, y: n.y + 1, held: null, sleepUntil: 0 });
    p.career.at = null;
    w.convo = null;
    w.toast = null;
    edebMinute(w, m);
    const said = w.toast as { text: string } | null;
    if (said && Object.values(CAGIR).some((t) => said.text.includes(t))) {
      const key = `${said.text.split(":")[0]}:${dayOf(m)}`;
      calls.set(key, (calls.get(key) ?? 0) + 1);
    }
    most = Math.max(most, Object.values(e.g).filter((g) => !g.s.startsWith("son:")).length);
  }
  assert.ok(most >= 2 && most <= EN_COK, `${most} at once`);
  assert.ok(calls.size >= 6 && [...calls.values()].every((v) => v === 1), JSON.stringify([...calls]));
  assert.ok(Object.keys(e.f).some((k) => k.startsWith("sonra:")), "somebody has given up asking for a while");
});

test("each does something for a friend, once in three weeks; and a friend with an umbrella walks past the door at night", () => {
  for (const id of EDEBIYAT) {
    const w = life(40, hm(12), 5),
      n = by(w, id);
    if (id === "merve") w.talk.list.push({ id: 900, k: "x", who: "sen", text: "Kötü bir laf.", m: minuteOf(w), v: -5 });
    n.rel.player = 39;
    assert.ok(!edebOptions(w, n).some((o) => o.id === "edeb:hak"));
    n.rel.player = 41;
    const before = JSON.stringify([w.player.stats, w.player.inv, w.player.hunger, w.player.law.heat, w.player.rpg, w.talk]);
    w.player.law.heat = 30;
    talk(w, id);
    assert.ok(talkChoose(w, "edeb:hak"), id);
    assert.ok(w.convo!.text.startsWith(HAK[id][1].slice(0, 30)));
    assert.notEqual(JSON.stringify([w.player.stats, w.player.inv, w.player.hunger, w.player.law.heat, w.player.rpg, w.talk]), before, `${id} does something`);
    assert.ok(!edebOptions(w, n).some((o) => o.id === "edeb:hak"), "not every day");
    go(w, 62 * DAY + hm(12));
    if (id !== "merve") assert.ok(edebOptions(w, n).some((o) => o.id === "edeb:hak"));
  }
  assert.ok(!w0().talk.list.some((r) => r.who === "sen" && r.v < 0), "and there is nothing bad to be heard after Merve has turned her telephone");
  const w = life(40, hm(3), 5);
  by(w, "kihano").rel.player = 10;
  assert.equal(kaleBekler(w), 1);
  w.player.house.items = [{ id: 1, k: "tv", x: 0, y: 0 }] as unknown as World["player"]["house"]["items"];
  const odds = burglarOdds(w);
  by(w, "kihano").rel.player = 50;
  assert.ok(odds > 0 && burglarOdds(w) < odds * 0.5);
  // now and then somebody would have come, and has met with an umbrella instead
  let kale = 0,
    girdi = 0;
  for (let k = 0; k < 4000; k++) {
    w.player.house.items = [{ id: 1, k: "tv", x: 0, y: 0 }, { id: 2, k: "bilgisayar", x: 2, y: 0 }] as unknown as World["player"]["house"]["items"];
    const had = w.player.done.kale ?? 0;
    houseMinute(w, (40 + k) * DAY + hm(3, 40));
    if ((w.player.done.kale ?? 0) > had) {
      kale++;
      assert.equal(w.player.phone.msgs.at(-1)!.text, YOLDA.kihano);
      assert.equal(w.player.house.items.length, 2, "nothing is missing");
    } else if (w.player.house.items.length < 2) girdi++;
  }
  assert.ok(kale > 5 && kale < 200 && girdi > 3, `${kale} kept away, ${girdi} got in`);
});
test("what they are glad to be given is on their cards; and a stone that has been moved is noticed from the path, once a day", () => {
  const w = life();
  for (const id of EDEBIYAT) assert.equal(zevkler(by(w, id)).iyi[0], KARTLAR[id].sever, id);
  const e = edebOf(w);
  e.g.rasit = { s: "tas", m: 0, n: 0, f: [] };
  Object.assign(w.player, { x: TAS[0] + 5, y: TAS[1] });
  let n = 0;
  for (let k = 0; k < 40; k++) {
    w.toast = null;
    go(w, minuteOf(w) + 5);
    edebMinute(w, minuteOf(w));
    if (/Dokuzuncu/.test((w.toast as { text: string } | null)?.text ?? "")) n++;
  }
  assert.equal(n, 1);
});
/** After a word from Merve. */
function w0(): World {
  const w = life(40, hm(12), 5);
  w.talk.list.push({ id: 900, k: "x", who: "sen", text: "Kötü bir laf.", m: minuteOf(w), v: -5 });
  by(w, "merve").rel.player = 41;
  talk(w, "merve");
  talkChoose(w, "edeb:hak");
  return w;
}

test("whoever is in the middle of something of theirs does not move away; whoever comes after them behind the same bell is somebody else", () => {
  const w = life(40, hm(12), 5);
  assert.ok(tied(w, "kihano"));
  edebOf(w).g.kihano = { s: "son:dost", m: 0, n: 0, f: [] };
  assert.ok(!tied(w, "kihano"));
  // somebody else has the name on the bell now
  const n = by(w, "sadik");
  edebOf(w).g.sadik = { s: "bufe", m: 0, n: 0, f: [] };
  n.gen = 1;
  go(w, 41 * DAY + hm(8));
  edebMinute(w, minuteOf(w));
  assert.equal(sonu(w, "sadik"), "gitti");
  assert.equal(sorulur(w, n), "");
  talk(w, "sadik");
  for (const o of ["small", "about", "news"]) {
    assert.ok(talkChoose(w, o));
    assert.ok(w.convo!.text.length > 3 && !lost(w.convo!.text), "and has something to say all the same");
  }
  assert.deepEqual(edebLines(w).filter(([k]) => k === "Bitenler"), [["Bitenler", "2/12"]]);
});

test("a question of theirs is on the page of questions, with a face, and can be left without a word", () => {
  for (const [id, g] of Object.entries(GOREVLER)) for (const k of Object.keys(g.adim)) {
    const w = life(40, hm(20), 5);
    edebOf(w).g[id] = { s: k, m: 0, n: 0, f: [] };
    ask(w, `${id}:${k}`);
    const v = momentView(w)!;
    assert.ok(v && v.ways.length >= 2 && v.who.name && !lost(v.text + v.title), `${id}:${k}`);
    const way = quietWay(w)!,
      q = GOREVLER[id].adim[k].ways[Number(way)];
    assert.ok(!q[1] && !/p-\d/.test(q[3]), `${id}:${k} the quiet way is quiet`);
    const said = momentAct(w, way);
    assert.ok(said.length > 12 && !lost(said), said);
  }
});
