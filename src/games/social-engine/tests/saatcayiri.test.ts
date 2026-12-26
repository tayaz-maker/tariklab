// What a quarter has besides its streets (world/areas/semt.ts): posts that can be had there and reached from home, stories told there, a day of its
// own, and the way there on foot. Tried on the first of them, Saatçayırı.
import test from "node:test";
import assert from "node:assert/strict";
import { DAY, TPM, dateOf, dayOf, hm, minuteOf } from "../core/time.ts";
import type { World } from "../core/types.ts";
import { createWorld } from "../sim/create.ts";
import { stepMany } from "../sim/engine.ts";
import { gec, kapiAct, kapiView } from "../sim/gecis.ts";
import { findTarget, interact } from "../sim/reach.ts";
import { decodeSave, encodeSave } from "../sim/save.ts";
import { epilogue, storyChoose, storyLine, storyOptions, tellers } from "../sim/people/story.ts";
import { apply, bestWay, hire, momentAct, momentView, nerede, nextShift, postAt, vacancies, vacant, workDo, workStop } from "../sim/work/career.ts";
import { semtiGetir } from "../world/areas/index.ts";
import { semt } from "../world/areas/istanbul/kadikoy/saatcayiri.ts";
import { FIRST, lay } from "../world/district.ts";
import { POSTS, isOf, postFrom, postOf } from "../world/work/jobs.ts";

await semtiGetir("saatcayiri");
const well = (w: World): void => void Object.assign(w.player, { hunger: 10, energy: 90, thirst: 0 });
/** On until this minute, fed, rested and never held up by a question. */
function until(w: World, m: number): void {
  while (minuteOf(w) < m && !w.over) {
    if (w.player.career.at) momentAct(w, bestWay(w));
    if (w.player.held !== "mesai") well(w);
    stepMany(w, Math.max(1, Math.min(TPM * 5, (m - minuteOf(w)) * TPM - (w.tick % TPM))));
  }
}
const there = (seed = 5): World => {
  const w = createWorld(seed);
  stepMany(w, TPM);
  gec(w, "saatcayiri");
  w.player.done["semt:saatcayiri"] = 1;
  return w;
};

test("its posts hang where one is or has been, and nowhere before that", () => {
  const w = createWorld(5);
  assert.ok(vacancies(w).every((q) => !q.semt), "nobody has heard of it yet");
  assert.equal(JSON.stringify(POSTS.filter((q) => vacant(w, q))), JSON.stringify(vacancies(w)));
  let seen = 0;
  for (let seed = 1; seed < 12; seed++) {
    const v = there(seed);
    seen += vacancies(v).filter((q) => q.semt === "saatcayiri").length;
    for (const q of semt.isler!) if (typeof q.boss === "string") assert.equal(postAt(v, q.boss)?.id, vacant(v, isOf(q.id)!) ? q.id : undefined);
    gec(v, FIRST);
    assert.ok(vacancies(v).some((q) => q.semt) || vacancies(v).length, "and at home as well");
  }
  assert.ok(seen >= 10, `${seen} cards in eleven weeks`);
});

test("a post is at its own door there, and at the stop from anywhere else in the city", () => {
  lay(FIRST);
  const far = postOf("sc.pasaj"),
    own = postFrom("saatcayiri", "sc.pasaj");
  assert.deepEqual([own.x, own.y, own.from, own.to], [14.5, 9.6, hm(11), hm(20)]);
  assert.deepEqual([far.x, far.y, far.from, far.to, far.yol], [42.5, 9.5, hm(10, 48), hm(20, 12), "otobüsle"]);
  assert.equal(nerede("sc.pasaj"), "Saatçayırı, otobüsle");
  const back = postFrom("saatcayiri", "lokanta");
  assert.deepEqual([back.x, back.from, back.to, back.yol], [99.5, hm(10, 48), hm(18, 42), "otobüsle"]);
  assert.equal(postFrom(FIRST, "lokanta").x, 35.5);
  assert.ok(postOf("yok.is").uzakta, "one whose quarter never came is far away, and breaks nothing");
});

test("a month of working there and living at home: the bus, the day, the wage", () => {
  const w = there(9);
  hire(w, postOf("sc.pasaj"), 0, false);
  assert.equal(w.player.routine.work.from, hm(10, 48), "the day is reckoned from home");
  gec(w, FIRST);
  let days = 0;
  for (let i = 0; i < 24; i++) {
    const at = nextShift(w);
    until(w, at - 10);
    const stop = workStop(w)!;
    assert.match(stop.label, /Otobüse bin/);
    Object.assign(w.player, { x: stop.x, y: stop.y + 0.4 });
    assert.equal(findTarget(w)?.id, "kariyer");
    assert.notEqual(workDo(w), "");
    assert.equal(w.player.held, "mesai");
    until(w, at + 9 * 60 + 40);
    assert.equal(w.player.held, null, `day ${i}: home again`);
    days++;
  }
  const c = w.player.career;
  assert.equal(c.job?.post, "sc.pasaj");
  assert.equal(c.job!.miss, 0);
  assert.ok(c.job!.note > 50 && days === 24, `the boss thinks ${c.job!.note} of a hundred`);
  assert.ok((c.exp.market ?? 0) > 3.5);
  const again = decodeSave(encodeSave(w));
  assert.equal(again.player.career.job!.post, "sc.pasaj");
});

test("Daramcık's own posts are reached from there by the same bus", () => {
  const w = createWorld(12);
  hire(w, postOf("lokanta"), 0, false);
  until(w, nextShift(w) - 3 * 60);
  gec(w, "saatcayiri");
  until(w, nextShift(w) - 10);
  const s = workStop(w)!;
  assert.deepEqual([s.x, s.y], [99.5, 10.5]);
  Object.assign(w.player, { x: s.x, y: s.y + 0.4 });
  assert.equal(findTarget(w)?.id, "kariyer");
  workDo(w);
  assert.equal(w.player.held, "mesai");
});

test("an interview is asked for there and gone to from home", () => {
  for (let seed = 1; seed < 30; seed++) {
    const w = there(seed),
      post = vacancies(w).find((q) => q.semt && !q.rungs[0].need);
    if (!post) continue;
    assert.match(apply(w, post.id), /bekliyor/);
    gec(w, FIRST);
    until(w, w.player.career.seek!.m - 5);
    const s = workStop(w)!;
    assert.match(s.label, /görüşmeye git/);
    Object.assign(w.player, { x: s.x, y: s.y + 0.4 });
    workDo(w);
    assert.equal(momentView(w)?.k, "gorusme");
    return;
  }
  assert.fail("no card in thirty weeks");
});

test("everything that comes up in its posts can be answered in every way", () => {
  for (const q of semt.isler!) for (const a of q.anlar) for (let i = 0; i < a.ways.length; i++) {
    const w = there(3);
    hire(w, postOf(q.id), 0, false);
    w.player.career.at = { k: "an", id: q.id, what: a.id, m: minuteOf(w) };
    const v = momentView(w)!;
    assert.ok(v.text.length > 10 && v.ways.length === a.ways.length, a.id);
    assert.ok(momentAct(w, v.ways[i].id).length > 10, `${a.id}, ${i}`);
  }
});

/** The clock put to a minute, and nothing of what would have happened meanwhile. */
const jump = (w: World, m: number): void => void (w.tick += Math.round((m - minuteOf(w)) * TPM));
/** Every way through a story: what was pressed, and how it ended. */
function walk(who: string, w0: World, path: string[], ends: Record<string, number>): void {
  const h = semt.hikayeler!.find((q) => q.kim === who)!,
    t = w0.player.story[who],
    s = h.sahneler.find((q) => q.id === (t?.at || h.sahneler[0].id))!;
  const n = w0.npcs.find((q) => q.id === who)!;
  n.rel.player = Math.max(n.rel.player ?? 0, 30);
  jump(w0, (dayOf(Math.max(minuteOf(w0), t?.wait ?? 0)) + 1) * DAY + (s.saat?.[0] ?? hm(12)) + 30);
  w0.player.money = 5000;
  w0.convo = { npc: who, text: "", opts: [], turns: 0 } as unknown as World["convo"];
  const opt = storyOptions(w0, n).find((o) => o.id.startsWith("story:"));
  assert.ok(opt, `${who} has something to tell after ${path.join(", ") || "nothing"}`);
  storyChoose(w0, opt.id);
  const ways = w0.convo!.opts.map((o) => o.id);
  assert.ok(ways.length >= 1, path.join());
  for (const id of ways) {
    const w = structuredClone(w0);
    storyChoose(w, id);
    assert.ok(w.convo!.text.length > 10);
    const now = w.player.story[who];
    if (now.end) ends[now.end] = (ends[now.end] ?? 0) + 1;
    else walk(who, w, [...path, id], ends);
  }
}
test("its stories: every way through them comes to an end, and every end is come to", () => {
  for (const h of semt.hikayeler!) {
    const ends: Record<string, number> = {};
    // with every roll lost and with every roll won, as near as dice go
    for (const [seed, attr] of [[4, 1], [4, 10], [5, 10], [6, 10]]) {
      const w = there(seed);
      for (const k in w.player.rpg.attr) w.player.rpg.attr[k as "zihin"] = attr;
      assert.ok(tellers(w).includes(h.kim));
      assert.ok(storyLine(w, h.kim).head.length > 3);
      walk(h.kim, w, [], ends);
    }
    assert.deepEqual(Object.keys(ends).sort(), Object.keys(h.sonlar).sort(), h.ad);
  }
  const w = there(4);
  w.player.story["sc.muammer"] = { at: "", wait: 0, end: "kurdu", f: {} };
  assert.equal(storyLine(w, "sc.muammer").head, "Bitti.");
  assert.deepEqual(epilogue(w.player), [["Yedi buçuk", semt.hikayeler![0].sonlar.kurdu]]);
});

test("the third of June: they come down to the meadow, and whoever is there at half past seven was there", () => {
  const w = there(6);
  let d = dayOf(minuteOf(w));
  while (dateOf(d * DAY + 600).mo !== 6 || dateOf(d * DAY + 600).d !== 3) d++;
  jump(w, d * DAY + hm(17, 50));
  for (const n of w.npcs) if (n.area) Object.assign(n, { hidden: n.home, act: { type: "rest", until: d * DAY + hm(18) }, goal: null, path: [], hunger: 10, mealDay: -1, mealMask: 0 });
  Object.assign(w.player, { x: 60.5, y: 18.6 });
  until(w, d * DAY + hm(19, 31));
  const round = w.npcs.filter((n) => n.area && !n.hidden && Math.hypot(n.x - 60.5, n.y - 18.6) < 8).length;
  assert.ok(round >= 6, `${round} of them sit there`);
  Object.assign(w.player, { x: 60.5, y: 18.6, seat: null });
  const before = w.player.stats.moral;
  assert.equal(findTarget(w)?.id, "gun");
  interact(w);
  assert.match(w.toast!.text, /Yedi buçuk/);
  assert.ok(w.player.stats.moral > before);
  assert.notEqual(findTarget(w)?.id, "gun", "once a year");
});

test("on foot: along the shore and up the hill, for nothing but breath", () => {
  const w = createWorld(8);
  stepMany(w, TPM);
  Object.assign(w.player, { x: 1.5, y: 25.5, money: 0, energy: 80 });
  const page = kapiView(w);
  assert.equal(page.groups[0].actions.length, 1);
  assert.match(kapiAct(w, page.groups[0].actions[0].id), /Saatçayırı'na gidiyorsun/);
  assert.ok(w.player.energy < 80);
  stepMany(w, 20 * TPM);
  assert.equal(w.place, "saatcayiri");
  assert.deepEqual([w.player.x, w.player.y], [3.5, 23.5]);
  assert.equal(w.player.money, 0);
});
