// Every place on the list (world/areas/index.ts), whoever wrote it: what can come up in its posts, every way through its stories, and what its people say
// when they are asked anything at all. That its tables are whole is semt-kurallari.ts; how it looks is scripts/social-engine/semt-bak.mjs.
//   SE_YER=cankaya node --test … src/games/social-engine/tests/semtler.test.ts      (only that one)
import test from "node:test";
import assert from "node:assert/strict";
import { DAY, TPM, dayOf, hm, minuteOf } from "../core/time.ts";
import type { World } from "../core/types.ts";
import { createWorld } from "../sim/create.ts";
import { step, stepMany } from "../sim/engine.ts";
import { gec } from "../sim/gecis.ts";
import { visible } from "../sim/people/npc.ts";
import { talkChoose } from "../sim/people/reply.ts";
import { storyChoose, storyLine, storyOptions, tellers } from "../sim/people/story.ts";
import { talkEnd, talkStart } from "../sim/people/talk.ts";
import { decodeSave, encodeSave } from "../sim/save.ts";
import { serviceAct, serviceView } from "../sim/services.ts";
import { hire, momentAct, momentView } from "../sim/work/career.ts";
import { SEMTLER, semtiGetir } from "../world/areas/index.ts";
import type { Semt } from "../world/areas/semt.ts";
import { FIRST, isOpen } from "../world/district.ts";
import { postOf } from "../world/work/jobs.ts";

const only = process.env.SE_YER;
for (const { id, ad, getir } of SEMTLER) {
  if (!getir || (only && only !== id)) continue;
  await semtiGetir(id);
  const { semt } = (await getir()) as { semt: Semt };
  const there = (seed = 5): World => {
    const w = createWorld(seed);
    stepMany(w, TPM);
    gec(w, id);
    w.player.done[`semt:${id}`] = 1;
    return w;
  };

  test(`${ad}: everything that comes up in its posts can be answered in every way`, () => {
    for (const q of semt.isler ?? []) for (const a of q.anlar) for (let i = 0; i < a.ways.length; i++) {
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
  test(`${ad}: every way through its stories comes to an end, and every end is come to`, () => {
    for (const h of semt.hikayeler ?? []) {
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
  });

  test(`${ad}: two days among its people, asked whatever can be asked, and every counter tried`, () => {
    let r = 7;
    const rnd = (n: number): number => (r = (r * 1103515245 + 12345) & 0x7fffffff) % n,
      wrong: string[] = [],
      w = there(11),
      p = w.player;
    let talks = 0;
    for (let i = 0; i < 2 * DAY * TPM && w.place && !w.over; i++) {
      step(w);
      if (i % (240 * TPM) === 0) Object.assign(p, { hunger: 20, energy: 90 });
      if (i % (15 * TPM)) continue;
      // a brawl or a page that nobody answers would stand there for the rest of the two days: it is put away, and the next one is asked
      w.fight = null;
      p.career.at = null;
      if (p.held || p.sleepUntil) continue;
      const about = w.npcs.filter((n) => n.area && visible(n)),
        n = about.length ? about[rnd(about.length)] : undefined,
        at = n && [[0.8, 0], [-0.8, 0], [0, 0.8], [0, -0.8]].map(([a, b]) => [n.x + a, n.y + b]).find(([x, y]) => isOpen(Math.floor(x), Math.floor(y)));
      if (!n || !at) continue;
      Object.assign(p, { x: at[0], y: at[1], seat: null });
      if (!talkStart(w, n.id)) continue;
      talks++;
      for (let k = 0; k < 6 && w.convo?.opts.length; k++) {
        const o = w.convo.opts[rnd(w.convo.opts.length)];
        talkChoose(w, o.id);
        const t = w.convo?.text ?? "";
        if (/undefined|NaN|\{[a-z]/.test(t)) wrong.push(`${n.id}, ${o.id}: ${t}`);
      }
      talkEnd(w);
    }
    assert.deepEqual(wrong, []);
    assert.ok(talks >= 60, `${talks} talks in two days`);
    if (!w.place) return;
    Object.assign(w, { convo: null, fight: null });
    Object.assign(p, { held: null, sleepUntil: 0, money: 900 });
    p.career.at = null;
    const text = encodeSave(w);
    for (const v of new Set([...semt.plan.services.map((q) => q.id), "emlak"])) for (const a of (serviceView(w, v).groups ?? []).flatMap((g) => g.actions)) {
      if (a.off || a.id.startsWith("go:")) continue;
      const c = decodeSave(text);
      serviceAct(c, v, a.id, a.amount ? 100 : 0);
      stepMany(c, 2 * TPM);
      assert.equal(c.place, id, `${v}:${a.id} took the player away`);
    }
    gec(w, FIRST);
    stepMany(w, hm(1) * TPM);
    assert.ok(!w.place);
  });
}
