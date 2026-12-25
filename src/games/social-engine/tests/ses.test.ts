// What is said all day long (sim/ses.ts, world/ses.ts): enough of it, by the right mouths, and not the same thing again at once.
import { test } from "node:test";
import assert from "node:assert/strict";
import { DAY, TPM, dayOf, hm, minuteOf, todOf } from "../core/time.ts";
import type { Npc, World } from "../core/types.ts";
import { createWorld } from "../sim/create.ts";
import { momentAct, quietWay } from "../sim/career.ts";
import { step } from "../sim/engine.ts";
import { remark, talkChoose, talkStart } from "../sim/player.ts";
import { decodeSave, encodeSave } from "../sim/save.ts";
import { selam, soz } from "../sim/ses.ts";
import * as L from "../world/lines.ts";
import { PEOPLE } from "../world/people.ts";
import { EK, SELAM } from "../world/ses.ts";

const bare = (t: string): string => t.replace(/^[<>]/, "");
/** What may stand in braces, by the pool: whoever fills it in knows no other (sim/player.ts). */
const HOLES: Record<string, string[]> = { INTRO: ["t", "n", "job"], INTRO_FREE: ["t", "n"], GIVE_OK: ["p", "from"], FISH_SOLD: ["pay"], RENT_ASK: ["p", "owed"], ISINDI: ["t"], SOGUDU: ["t"], ANLATTIN: ["t"], BEN_MI: ["t"], FAZLA: ["t"], NUMARA: [] };
const life = (seed: number, day = 12, tod = hm(13)): World => {
  const w = createWorld(seed, "Ada", undefined, true, {});
  w.tick = (day * DAY + tod - 300) * TPM;
  minuteOf(w);
  Object.assign(w.player, { held: null, sleepUntil: 0, money: 3000, hunger: 20, energy: 90 });
  return w;
};
const beside = (w: World, id: string): Npc => {
  const n = w.npcs.find((q) => q.id === id)!;
  Object.assign(n, { hidden: null, x: 20.5, y: 20.5, path: [], pi: 0 });
  Object.assign(w.player, { x: 20.5, y: 21.4 });
  return n;
};

test("every line is a sentence, said once, and has only the gaps that somebody fills", () => {
  const seen = new Map<string, string>(),
    lists: [string, string[]][] = [...Object.entries(EK), ...Object.entries(SELAM).map(([k, v]): [string, string[]] => [`SELAM.${k}`, v])];
  assert.ok(Object.values(EK).flat().length >= 480, `${Object.values(EK).flat().length} lines`);
  for (const [key, l] of lists)
    for (const t of l) {
      const s = bare(t);
      assert.match(s, key === "NEWS_LEAD" ? /[:?] $/ : /[.!?…"”]$/, `${key}: ${s}`);
      assert.ok(s.length >= 4 && s.length <= 150, `${key}, ${s.length} letters: ${s}`);
      assert.doesNotMatch(s, /\{p\}['’]/, `a name of any length and ending takes no suffix: ${s}`);
      for (const [, hole] of s.matchAll(/\{(\w+)\}/g)) assert.ok((HOLES[key] ?? ["p"]).includes(hole), `${key} knows no {${hole}}: ${s}`);
      if (key === "RENT_ASK") assert.ok(s.includes("{owed}"), s);
      if (key === "FISH_SOLD") assert.ok(s.includes("{pay}"), s);
      if (!key.startsWith("SELAM")) {
        assert.ok(!seen.has(s), `${key} and ${seen.get(s)}: ${s}`);
        seen.set(s, key);
      }
    }
  // and none of them is one of the first few again
  const first = new Set(JSON.stringify(L).match(/"(?:[^"\\]|\\.)*"/g)!.map((q) => JSON.parse(q) as string));
  for (const [s, key] of seen) assert.ok(!first.has(s), `${key}: ${s}`);
});

test("every pool belongs to one that is drawn from, and none is left with two or three", () => {
  const lines = L as unknown as Record<string, string[] | Record<string, string[]>>;
  for (const key in EK) {
    const [a, b] = key.split(".");
    if (["ISINDI", "SOGUDU", "ANLATTIN", "BEN_MI", "FAZLA", "NUMARA"].includes(a) || (a === "BYE" && b)) continue;
    const base = a === "SEASON" ? L.SEASON_TALK[b] : b ? (lines[a] as Record<string, string[]>)?.[b] : lines[a];
    assert.ok(Array.isArray(base), key);
  }
  for (const k in L.SMALL) assert.ok(L.SMALL[k].length + (EK[`SMALL.${k}`] ?? []).length >= 5, `SMALL.${k}`);
  for (const k in L.SEASON_TALK) assert.ok(EK[`SEASON.${k}`].length >= 5, `SEASON.${k}`);
  for (const k in L.GREET_KNOWN) assert.ok(EK[`GREET_KNOWN.${k}`].length >= 6, `GREET_KNOWN.${k}`);
});

test("the same goodbye is not heard again before many others, whoever says it", () => {
  const w = life(3),
    heard: string[] = [];
  for (let i = 0; i < 60; i++) {
    const n = beside(w, w.npcs[(i * 7) % w.npcs.length].id);
    n.rel.player = 20;
    talkStart(w, n.id);
    talkChoose(w, "bye");
    heard.push(w.toast!.text.replace(/^[^:]*: /, ""));
    n.hidden = n.home;
  }
  heard.forEach((t, i) => assert.ok(!heard.slice(Math.max(0, i - 10), i).includes(t), `${t} after ${i - heard.lastIndexOf(t, i - 1)}`));
  assert.ok(new Set(heard).size >= 22, `${new Set(heard).size} of 60`);
});

test("the young and the old each have their own; whoever is twenty-seven has not retired; a cold shoulder says little", () => {
  const young = Object.values(EK).flat().filter((t) => t[0] === "<").map(bare),
    old = Object.values(EK).flat().filter((t) => t[0] === ">").map(bare);
  assert.ok(young.length >= 20 && old.length >= 20);
  const said = (id: string, age: number, rel: number): Set<string> => {
    const w = life(5),
      out = new Set<string>();
    for (let i = 0; i < 90; i++) {
      const n = beside(w, id);
      n.age = age;
      n.rel.player = rel;
      talkStart(w, id);
      talkChoose(w, "bye");
      out.add(w.toast!.text.replace(/^[^:]*: /, "").replaceAll("Ada", "{p}"));
    }
    return out;
  };
  const boy = said("cansu", 24, 20),
    man = said("halil", 74, 20);
  assert.ok([...boy].some((t) => young.includes(t)) && ![...boy].some((t) => old.includes(t)));
  assert.ok([...man].some((t) => old.includes(t)) && ![...man].some((t) => young.includes(t)));
  for (const t of said("nuri", 69, -30)) assert.ok(EK["BYE.soguk"].includes(t), t);
  for (const p of PEOPLE.filter((q) => !q.job && q.age < 55)) for (let s = 0; s < 12; s++) {
    const w = life(20 + s);
    if (!w.npcs.some((n) => n.id === p.id)) continue;
    beside(w, p.id);
    delete w.player.met[p.id];
    talkStart(w, p.id);
    assert.doesNotMatch(w.convo!.text, /Emekli|Eski derler/, `${p.title}, ${p.age}`);
  }
});

test("what the street says of one is said once in some days by the same mouth; what can be seen, every time", () => {
  const w = life(8);
  w.player.stats.taninirlik = 80;
  w.player.stats.itibar = 30;
  const n = beside(w, "riza"),
    famous = [...L.REMARK.famous, ...EK["REMARK.famous"]].map((t) => t.replaceAll("{p}", "Ada"));
  n.rel.player = 20;
  w.player.met.riza = { n: 3, day: 1, facts: 0, small: -1, news: -1 };
  const about = (): number => {
    beside(w, "riza");
    talkStart(w, "riza");
    const text = w.convo!.text;
    talkChoose(w, "bye");
    return famous.filter((t) => text.includes(t.slice(0, 20))).length;
  };
  let times = 0;
  for (let i = 0; i < 40; i++) times += about();
  assert.equal(times, 1);
  w.player.done.freedAt = minuteOf(w) - 60;
  assert.ok([...L.REMARK.freed, ...EK["REMARK.freed"]].includes(remark(w, n, minuteOf(w))!));
});

test("three weeks of talking to everybody: no line comes back more often than in one talk out of twelve", () => {
  const w = life(5, 1, hm(9)),
    p = w.player,
    n = new Map<string, number>();
  let talks = 0,
    k = 0;
  const hear = (t: string): void => {
    for (const q of w.npcs) t = t.replaceAll(q.title, "{t}");
    for (const s of t.split(/(?<=[.!?…"”])\s+(?=[A-ZÇĞİÖŞÜ"“])/)) if (s.length > 12) n.set(s, (n.get(s) ?? 0) + 1);
  };
  const end = dayOf(minuteOf(w)) + 21;
  while (dayOf(minuteOf(w)) < end) {
    step(w);
    if (p.career.at) momentAct(w, quietWay(w));
    w.fight = null;
    if (w.tick % TPM) continue;
    Object.assign(p, { hunger: 20, energy: 90, sleepUntil: 0, held: null });
    const m = minuteOf(w);
    if (todOf(m) < 480 || todOf(m) > 1380 || m % 25) continue;
    const near = w.npcs.filter((x) => !x.hidden && x.act.type !== "sleep"),
      o = near[(k++ * 7) % Math.max(1, near.length)];
    if (!o) continue;
    Object.assign(p, { x: o.x, y: o.y + 0.8 });
    if (!talkStart(w, o.id)) continue;
    talks++;
    const now = (): World["convo"] => w.convo;
    hear(now()?.text ?? "");
    for (const id of ["small", "news"]) if (now()?.opts.some((q) => q.id === id) && talkChoose(w, id)) hear(now()?.text ?? "");
    if (p.career.at) momentAct(w, quietWay(w));
    if (now()) talkChoose(w, "bye");
    hear((w.toast?.text ?? "").replace(/^[^:]*: /, ""));
    w.convo = null;
  }
  const [line, times] = [...n].sort((a, b) => b[1] - a[1])[0];
  assert.ok(talks > 500, `${talks} talks`);
  assert.ok(times <= talks / 12, `${times} of ${talks}: ${line}`);
});

test("the wave from across the street: one word a day from the same one, and more than one kind of it in a street", () => {
  const w = life(4),
    of = (part: "sabah" | "gun" | "aksam", day: number): string[] => w.npcs.map((n) => selam(n, day, part, "Ada"));
  for (const part of ["sabah", "gun", "aksam"] as const) {
    assert.deepEqual(of(part, 9), of(part, 9));
    assert.ok(new Set(of(part, 9)).size >= 6);
    assert.ok(of(part, 9).some((t, i) => t !== of(part, 10)[i]));
    for (const t of of(part, 9)) assert.doesNotMatch(t, /[<>{}]/);
  }
});

test("a life from before opens, and the same seed says the same", () => {
  const w = life(6);
  delete w.player.duyulan;
  const old = decodeSave(encodeSave(w));
  assert.ok(!old.player.duyulan);
  assert.ok(soz(old, 0.5, L.BYE, "BYE").length > 5 && old.player.duyulan!.length === 1);
  const say = (): string[] => {
    const v = life(6);
    return Array.from({ length: 30 }, (_, i) => soz(v, ((i * 37) % 100) / 100, L.BYE, "BYE"));
  };
  assert.deepEqual(say(), say());
  assert.ok(new Set(say()).size >= 20);
});
