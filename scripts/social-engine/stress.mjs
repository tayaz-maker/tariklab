// Random hands at the controls, starting with the lives in watcher.ts. One process, a separate stream of choices per seed.
//   node --experimental-strip-types scripts/social-engine/stress.mjs [first seed=1] [CPU seconds=7200] [last seed]
// A life in progress finishes even when the budget runs out. To replay just seed 47, use: stress.mjs 47 7200 47
import assert from "node:assert/strict";
import { DAY, TPM, minuteOf } from "../../src/games/social-engine/core/time.ts";
import { steerTo } from "../../src/games/social-engine/sim/time/autopilot.ts";
import { momentAct, momentView } from "../../src/games/social-engine/sim/work/career.ts";
import { makeKid } from "../../src/games/social-engine/sim/family/child.ts";
import { step } from "../../src/games/social-engine/sim/engine.ts";
import { fightAct, fightClose, fightMoves } from "../../src/games/social-engine/sim/crime/fight.ts";
import { beginPass, endPass, passMinute, passTo, resumePass, yearWhy } from "../../src/games/social-engine/sim/time/pass.ts";
import { answer, open } from "../../src/games/social-engine/sim/phone.ts";
import { findTarget, interact, talkChoose, talkEnd, talkStart } from "../../src/games/social-engine/sim/player.ts";
import { decodeSave, encodeSave } from "../../src/games/social-engine/sim/save.ts";
import { serviceAct, serviceView } from "../../src/games/social-engine/sim/services.ts";
import { setUp } from "../../src/games/social-engine/tests/watcher.ts";
import { SERVICES } from "../../src/games/social-engine/world/district.ts";

const first = Number(process.argv[2] ?? 1),
  seconds = Number(process.argv[3] ?? 7200),
  last = Number(process.argv[4] ?? 0xffffffff),
  start = process.cpuUsage(),
  elapsed = () => {
    const { user, system } = process.cpuUsage(start);
    return (user + system) / 1e6;
  };
assert.ok(Number.isInteger(first) && Number.isInteger(last) && first >= 0 && first <= last && last <= 0xffffffff, "invalid seed range");
assert.ok(Number.isFinite(seconds) && seconds > 0, "expected a positive CPU time budget");

const totals = { lives: 0, deaths: 0, minutes: 0, actions: 0, saves: 0, years: 0, prompts: 0, messages: 0, talks: 0, counters: 0, fights: 0, holds: {} };
function prepare(w, kind, seed, m) {
  const p = w.player;
  if (kind === "yasli") p.bio.age = 71 + seed % 22;
  if (kind === "cocuklu") for (const name of ["Ali", "Veli", "Ece"]) {
    const age = p.love.kids.length * 3 + 1;
    p.love.kids.push(makeKid(w, m - age * 365 * DAY, "elif", name));
  }
  if (kind === "borclu") p.fin.icra = { debt: 4000, since: m - 10 * DAY, stage: 1 };
  if (kind === "sakin") p.fin.bank = 44000;
  if (kind === "dostlu") Object.assign(p, { held: "hastane", sleepUntil: m + DAY });
  if (seed % 13 === 0) {
    p.fin.bank = -123;
    p.money = 0;
  }
}

function play(seed, trace) {
  let { w, kind } = setUp(seed);
  const from = minuteOf(w);
  prepare(w, kind, seed, from);
  trace.push([from, kind]);

  let sequence = seed;
  const random = () => (sequence = (Math.imul(sequence, 1664525) + 1013904223) >>> 0) / 2 ** 32,
    pick = (list) => list[Math.floor(random() * list.length)],
    free = () => !w.over && !w.player.sleepUntil && !w.fight && !w.kaza && !w.convo && !w.player.career.at;
  function press(what) {
    if (trace.length >= 20) trace.shift();
    trace.push([minuteOf(w), what]);
    totals.actions++;
  }
  function reload() {
    const pending = () => JSON.stringify([w.tick, w.rng, w.rng2, w.player.held, w.player.sleepUntil, w.convo, w.player.career.at, w.paper, w.fight, w.kaza]);
    const before = pending();
    w = decodeSave(encodeSave(w));
    assert.equal(pending(), before, "a save changed the clock, luck or pending action");
    totals.saves++;
  }

  // Play a forced decision to its end, including any further questions its answer brings up.
  function settle() {
    for (let n = 0; !w.over && (w.fight || w.player.career.at || w.convo || w.kaza); n++) {
      assert.ok(n < 100, "100 consecutive choices without returning control");
      if (w.fight) {
        if (w.fight.done) {
          press("finish fight");
          fightClose(w);
        } else {
          const move = pick(fightMoves(w));
          press("fight " + move);
          assert.ok(move && fightAct(w, move), "no usable move");
          totals.fights++;
        }
      } else if (w.player.career.at) {
        const v = momentView(w);
        assert.ok(v?.ways.length, "unanswerable " + JSON.stringify(w.player.career.at));
        const q = pick(v.ways);
        press(v.title + " " + q.id);
        if (random() < 0.08) reload();
        momentAct(w, q.id);
        totals.prompts++;
      } else if (w.kaza) {
        const choice = pick(serviceView(w, "kaza").groups.flatMap((g) => g.actions));
        assert.ok(choice, "a crash requires an answer");
        press("kaza " + choice.id);
        reload();
        serviceAct(w, "kaza", choice.id, 0);
        assert.ok(!w.kaza, "unresolved accident report");
        totals.prompts++;
      } else if (random() < 0.15 || !w.convo.opts.length) {
        press("bye");
        talkEnd(w);
      } else {
        const q = pick(w.convo.opts);
        press(w.convo.npc + " " + q.id);
        if (random() < 0.03) reload();
        talkChoose(w, q.id);
        totals.talks++;
      }
    }
  }
  function reply() {
    if (w.over) return;
    const q = pick(w.player.phone.msgs.filter((v) => open(w, v) && v.opts.length));
    if (!q) return;
    const opt = pick(q.opts);
    press("reply " + q.from + " " + opt.id);
    answer(w, q.id, opt.id);
    totals.messages++;
  }
  function counter(id) {
    for (let n = 0; n < 6 && free(); n++) {
      const v = serviceView(w, id);
      if (!v?.groups || v.closed) return;
      const q = pick(v.groups.flatMap((g) => g.actions).filter((x) => !x.off && x.id !== "tuval"));
      if (!q) return;
      press(id + " " + q.id);
      totals.counters++;
      if (q.id.startsWith("go:")) id = q.id.slice(3);
      else {
        serviceAct(w, id, q.id, q.amount ? pick([1, 10, 100, 1000]) : 0);
        if (random() < 0.55) return;
      }
    }
  }
  function outing() {
    if (!free() || w.paper) return;
    const p = w.player;
    if (p.seat || p.on !== null) interact(w);
    const person = random() < 0.52 ? pick(w.npcs.filter((n) => !n.hidden)) : null,
      dest = person || pick(SERVICES);
    for (let k = 0; k < 45 * TPM && free(); k++) {
      if (person?.hidden || steerTo(w, dest.x, dest.y)) break;
      step(w);
    }
    p.mx = p.my = 0;
    if (!free()) return;
    if (person && talkStart(w, person.id)) return;
    const t = findTarget(w);
    press("interact " + (t?.id ?? "street"));
    if (t?.kind === "svc") counter(t.id);
    else interact(w);
  }

  // A prison sentence or military service can take months. Check the actual release minute, not how long it lasts.
  let held = null;
  function progress(before) {
    const now = minuteOf(w), p = w.player;
    if (w.over) return;
    if (now <= before) throw Error("clock stopped at " + now);
    if (!Number.isFinite(p.money + p.fin.bank)) throw Error("non-finite balance at " + now);
    if (p.held !== held) {
      held = p.held;
      if (held) totals.holds[held] = (totals.holds[held] ?? 0) + 1;
    }
    if ((held && !p.sleepUntil) || (p.sleepUntil && now - p.sleepUntil > DAY)) throw Error("stuck " + (held ?? "sleep") + " until " + p.sleepUntil + " at " + now);
    if (w.convo && now - w.convo.start > DAY) throw Error("stuck conversation with " + w.convo.npc);
    if (p.career.at && now - p.career.at.m > DAY) throw Error("stuck question " + JSON.stringify(p.career.at));
  }

  let end = from + (seed % 17 === 0 ? 180 : 14 + seed % 13) * DAY;
  while (minuteOf(w) < end && !w.over) {
    settle();
    if (w.over) break;
    const before = minuteOf(w),
      year = before === from && (kind === "sakin" || seed % 7 === 0) && !yearWhy(w),
      to = year ? passTo(w, "yil") : Math.min(end, before + pick([180, 360, 720, DAY, 2 * DAY])),
      pass = beginPass(w, to, year);
    if (year) {
      end = to;
      totals.years++;
    }
    while (minuteOf(w) < to && !w.over) {
      const m = minuteOf(w), stops = passMinute(w, pass);
      progress(m);
      if (!stops.length || w.over) continue;
      settle();
      if (random() < 0.7) reply();
      if (random() < 0.09) reload();
      if (year && w.paper && w.player.money + w.player.fin.bank < 5) break;
      if (!w.over) resumePass(w, pass);
    }
    endPass(w);
    if (w.over) break;
    if (random() < 0.25) reload();
    step(w);
    assert.ok(!w.paper, "street did not wake after a narrated year");
    settle();
    if (random() < 0.8) outing();
    settle();
    if (random() < 0.4) reply();
    progress(before);
  }
  totals.minutes += minuteOf(w) - from;
  totals.lives++;
  if (w.over) totals.deaths++;
}

for (let seed = first; seed <= last; seed++) {
  const trace = [];
  try {
    play(seed, trace);
  } catch (error) {
    console.error(JSON.stringify({ seed, trace }));
    throw error;
  }
  const cpu = elapsed();
  if (seed === first || seed === last || seed % 10 === 0 || cpu >= seconds) console.log(JSON.stringify({ seed, cpu, ...totals }));
  if (cpu >= seconds) break;
}
