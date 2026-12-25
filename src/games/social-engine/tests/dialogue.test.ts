import test from "node:test";
import assert from "node:assert/strict";
import type { Npc, World } from "../core/types.ts";
import { DAY, START_MIN, TPM, hm } from "../core/time.ts";
import { createWorld } from "../sim/create.ts";
import { stepMany } from "../sim/engine.ts";
import { remark, seasonKey, talkChoose, talkEnd, talkStart } from "../sim/player.ts";
import { EDEBIYAT, PEOPLE } from "../world/people.ts";
import { KARTLAR } from "../world/edebiyat.ts";
import { BIO, OWN, REMARK, SEASON_TALK, SMALL } from "../world/lines.ts";

const setClock = (w: World, day: number, tod: number): void => {
  w.tick = (day * DAY + tod - START_MIN) * TPM;
};
const JAN_15 = 272,
  JUL_15 = 88,
  OCT_15 = 180;
const all = (o: Record<string, string[]>): Set<string> => new Set(Object.values(o).flat());

/** Someone out in the street and not walking: easiest to talk to again and again. */
function someone(w: World, not: string[] = []): Npc {
  for (let i = 0; i < 240; i++) {
    const n = w.npcs.find((q) => !q.hidden && q.pi >= q.path.length && !q.tram && !not.includes(q.id) && q.job?.kind !== "commute");
    if (n) return n;
    stepMany(w, TPM);
  }
  throw new Error("nobody about");
}
function chat(w: World, n: Npc, times: number): string[] {
  const out: string[] = [];
  for (let i = 0; i < times; i++) {
    [w.player.x, w.player.y] = [n.x + 0.5, n.y];
    assert.ok(talkStart(w, n.id), `talk to ${n.id}`);
    assert.ok(talkChoose(w, "small"));
    out.push(w.convo!.text);
    talkEnd(w);
  }
  return out;
}
function greetings(w: World, n: Npc, times: number): string[] {
  const out: string[] = [];
  for (let i = 0; i < times; i++) {
    [w.player.x, w.player.y] = [n.x + 0.5, n.y];
    assert.ok(talkStart(w, n.id));
    out.push(w.convo!.text);
    talkEnd(w);
  }
  return out;
}

test("every neighbour has things of their own to say, and nobody repeats another", () => {
  assert.equal(Object.keys(OWN).length + EDEBIYAT.length, PEOPLE.length);
  const seen = new Set<string>();
  for (const p of PEOPLE) {
    // the twelve have theirs on their cards
    const own = OWN[p.id] ?? KARTLAR[p.id].own,
      bio = BIO[p.id] ?? KARTLAR[p.id].bio;
    assert.ok(own.length >= 3, `${p.id} has small talk of their own`);
    for (const line of own) {
      assert.ok(line.length > 15 && /[.!?]$/.test(line), `${p.id}: "${line}"`);
      assert.ok(!seen.has(line), `"${line}" said only once`);
      assert.ok(!bio.includes(line), "and not the same as what they tell about themselves");
      seen.add(line);
    }
  }
  assert.deepEqual(Object.keys(SEASON_TALK).sort(), ["autumn", "cold", "snow", "spring", "summer", "winter"]);
  assert.equal(seasonKey(JAN_15 * DAY), "winter");
  assert.equal(seasonKey(JUL_15 * DAY), "summer");
  assert.equal(seasonKey(OCT_15 * DAY), "autumn");
  assert.equal(seasonKey(30 * DAY), "spring");
  assert.equal(seasonKey((JAN_15 - 50) * DAY), "cold", "late November: cold, not yet snow");
});

test("small talk follows the season: snow and salep in January, heat and the sea in July, never the other way", () => {
  const talkIn = (day: number): string[] => {
    const w = createWorld(61);
    setClock(w, day, hm(11));
    stepMany(w, 30 * TPM);
    w.weather = { kind: "clear", from: 0, to: 0 };
    return chat(w, someone(w), 40);
  };
  const jan = talkIn(JAN_15),
    jul = talkIn(JUL_15);
  const winter = new Set([...SEASON_TALK.winter, ...SEASON_TALK.cold, ...SEASON_TALK.snow]),
    summer = new Set(SEASON_TALK.summer);
  assert.ok(jan.some((t) => winter.has(t)), "winter comes up in January");
  assert.ok(!jan.some((t) => summer.has(t)), "summer does not");
  assert.ok(jul.some((t) => summer.has(t)), "the heat comes up in July");
  assert.ok(!jul.some((t) => winter.has(t)), "the snow does not");
  // it is talk, not only weather: the usual lines still come up
  const usual = all(SMALL);
  assert.ok(jan.some((t) => usual.has(t)) && jul.some((t) => usual.has(t)));
  // snowing: the rain lines turn to snow
  const w = createWorld(62);
  setClock(w, JAN_15, hm(11));
  stepMany(w, 30 * TPM);
  const n = someone(w);
  w.weather = { kind: "rain", from: 0, to: JAN_15 * DAY + DAY };
  const said = chat(w, n, 10);
  assert.ok(!said.some((t) => SMALL.rain.includes(t)), "no talk of rain in the snow");
});

test("people talk about themselves once you are on nodding terms, and not before", () => {
  const w = createWorld(63);
  stepMany(w, 4 * 60 * TPM);
  const n = someone(w);
  chat(w, n, 1); // first meeting
  // every chat warms them a little: keep them a stranger throughout
  const strangers: string[] = [];
  for (let i = 0; i < 25; i++) {
    n.rel.player = 0;
    strangers.push(...chat(w, n, 1));
  }
  assert.ok(!strangers.some((t) => OWN[n.id].includes(t)), "a stranger hears nothing personal");
  n.rel.player = 12;
  const known = chat(w, n, 25);
  assert.ok(known.some((t) => OWN[n.id].includes(t)), `${n.id} opens up`);
});

test("the street remarks on the life the player leads: a record, a fever, a constable's eye; a clean newcomer hears none of it", () => {
  const w = createWorld(64);
  stepMany(w, 4 * 60 * TPM);
  const n = someone(w);
  greetings(w, n, 1);
  const records = new Set([...REMARK.record, ...REMARK.recordCop]);
  const clean = greetings(w, n, 30);
  assert.ok(!clean.some((t) => [...records].some((r) => t.includes(r))), "nothing to say about a clean record");
  assert.equal(remark(w, n, 400), null, "nor anything else, for a newcomer with nothing going on");
  w.player.law.sabika = 1;
  n.rel.player = 5;
  const after = greetings(w, n, 30);
  assert.ok(after.some((t) => REMARK.record.some((r) => t.includes(r))), "a record gets talked about");
  // a friend keeps quiet about it
  n.rel.player = 40;
  assert.ok(!greetings(w, n, 20).some((t) => REMARK.record.some((r) => t.includes(r))));
  // a constable always has it in mind
  const cop = w.npcs.find((q) => q.job?.route === "devriye")!;
  assert.ok(REMARK.recordCop.includes(remark(w, cop, 400)!));
  // what is plain to see comes first
  w.player.body.flu = 10 ** 9;
  assert.ok(REMARK.flu.includes(remark(w, n, 400)!));
  w.player.cold = 60;
  assert.ok(REMARK.frozen.includes(remark(w, n, 400)!));
  // a business and a good name are talked about too
  w.player.cold = 0;
  w.player.body.flu = 0;
  w.player.law.sabika = 0;
  w.player.biz = { kind: "tezgah", since: 0, cash: 0, month: 0, red: 0, total: 0 };
  w.player.stats.itibar = 70;
  const heard = new Set<string>();
  for (let i = 0; i < 40; i++) heard.add(remark(w, n, 400)!);
  assert.ok([...heard].some((t) => REMARK.biz.includes(t)) && [...heard].some((t) => REMARK.respected.includes(t)));
});

test("a friend is not made by asking the same thing all morning, nor by the glass", () => {
  const w = createWorld(5),
    p = w.player,
    n = someone(w),
    rel = (): number => n.rel.player ?? 0,
    ids = (): string[] => w.convo!.opts.map((o) => o.id);
  n.rel.player = 0;
  p.money = 500;
  [p.x, p.y] = [n.x + 0.5, n.y];
  assert.ok(talkStart(w, n.id));
  assert.ok(talkChoose(w, "small"));
  const once = rel();
  assert.ok(once >= 3);
  assert.ok(!ids().includes("small"), "asked and answered");
  assert.equal(talkChoose(w, "small"), false);
  for (let i = 0; i < 40 && ids().includes("news"); i++) talkChoose(w, "news");
  assert.ok(!ids().includes("news"), "nothing more to tell");
  for (let i = 0; i < 40 && ids().includes("about"); i++) talkChoose(w, "about");
  assert.ok(!ids().includes("about"), "and no more about themselves for now");
  const said = rel();
  talkEnd(w);
  // going away and coming back twenty times over
  for (let i = 0; i < 20; i++) {
    assert.ok(talkStart(w, n.id));
    for (const q of ["small", "news", "about"]) if (ids().includes(q)) talkChoose(w, q);
    talkEnd(w);
  }
  assert.ok(rel() <= said + 6, `${rel()} after a morning of it, ${said} after the first talk`);
  assert.ok(rel() < 20, "that is an acquaintance, not a friend");
  // twenty glasses over one counter
  const v = createWorld(3);
  stepMany(v, 2 * 60 * TPM);
  const riza = v.npcs.find((q) => q.id === "riza")!;
  [v.player.x, v.player.y] = [riza.x + 0.9, riza.y];
  v.player.money = 500;
  assert.ok(talkStart(v, "riza"));
  const before = riza.rel.player ?? 0,
    tea = v.convo!.opts.find((o) => o.id.startsWith("buy:"))!.id;
  assert.ok(talkChoose(v, tea));
  assert.ok((riza.rel.player ?? 0) > before + 0.9, "the first glass is a kindness, on the very first day too");
  for (let i = 0; i < 19; i++) assert.ok(talkChoose(v, tea));
  assert.ok((riza.rel.player ?? 0) <= before + 6, `${before} then ${riza.rel.player}`);
});
