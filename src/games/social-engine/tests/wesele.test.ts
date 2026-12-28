// Two days of a wedding in Warsaw (sim/family/wesele.ts): a room and a Saturday, four things asked at night and one on the Sunday, envelopes that pay for
// about as much as it has cost, and what it is not to have been there.
import test from "node:test";
import assert from "node:assert/strict";
import { DAY, START_MIN, TPM, dayOf, dowOf, hm, minuteOf } from "../core/time.ts";
import { createWorld, DEFAULT_LOOK } from "../sim/create.ts";
import { stepMany } from "../sim/engine.ts";
import { decodeSave, encodeSave } from "../sim/save.ts";
import { disAct, disDates, disView } from "../sim/play/dis.ts";
import { SURE, weseleGrup } from "../sim/family/wesele.ts";
import { nikahAl, nikahGrup } from "../sim/family/wedding.ts";
import { evSemti, ulkesi } from "../sim/yer.ts";
import { semtiGetir } from "../world/areas/index.ts";
import { SAHNE, SALON, WESELE } from "../world/family/wesele.ts";

type W = ReturnType<typeof createWorld>;
await semtiGetir("mokotow");
await semtiGetir("srodmiescie");
const saatte = (w: W, m: number): W => ((w.tick = (m - START_MIN) * TPM), Object.assign(w.player, { held: null, sleepUntil: 0, energy: 90, hunger: 10, hygiene: 90 }), w);
/** Born there, and married today at a counter. */
function evli(seed = 3): W {
  const w = createWorld(seed, "Hania", DEFAULT_LOOK, true, { kok: "pl.lodz", age: 29, sex: "k", faith: "hristiyan" }), p = w.player;
  saatte(w, 40 * DAY + hm(11));
  if (p.opening) p.opening.at = "";
  w.convo = null;
  p.money = 60000;
  const n = w.npcs.find((q) => q.area && !q.gen)!;
  p.met[n.id] = { n: 9, day: 1, facts: 0, small: -1, news: -1 };
  n.rel.player = 80;
  Object.assign(p.love, { stage: 3, who: n.id, since: minuteOf(w) - 90 * DAY });
  p.inv.yuzuk = 1;
  nikahAl(w, "evet");
  return saatte(w, 40 * DAY + hm(13));
}
const secenek = (w: W) => disView(w)!.ways;

test("the words: short, ours, and an end to every way", () => {
  const l = [...SAHNE.flatMap((s) => [s.text, ...s.ways.flatMap((y) => [y[2], y[4]].filter((t): t is string => !!t))]), ...SALON.map((s) => s.soz), WESELE.not, WESELE.kacti, WESELE.gece, WESELE.son];
  assert.equal(new Set(l).size, l.length);
  for (const t of l) assert.ok(t.length > 20 && t.length < 260 && !/undefined|"|[—]|\.\.\./.test(t), t);
  for (const s of SAHNE) assert.ok(s.ways.length === 3 && s.ways.every((y) => (y[1] ? y[4] && y[5] : !y[4])), s.id);
});

test("a room is taken for a Saturday, once, by whoever lives there and has just been married", () => {
  const w = evli(), p = w.player, para = p.money;
  assert.equal(p.love.stage, 4);
  assert.equal(ulkesi(evSemti(w)), "pl");
  assert.deepEqual(nikahGrup(w).map((g) => g.title), [WESELE.baslik]);
  assert.equal(weseleGrup(w)[0].actions.length, 3);
  assert.ok(nikahAl(w, "w0").includes("cumartesi"));
  assert.ok(p.money < para && dowOf(p.wesele!.g * DAY) === 5 && p.wesele!.g > dayOf(minuteOf(w)) + 8);
  assert.deepEqual(nikahGrup(w), []);
  assert.ok(disDates(w).some((q) => q.id === "wesele" && q.m === p.wesele!.g * DAY + hm(17)));
  const gec = evli();
  assert.deepEqual(weseleGrup(saatte(gec, minuteOf(gec) + (SURE + 2) * DAY)), [], "it is thought of in the first months or not at all");
  const yok = evli();
  Object.assign(yok.player, { money: 10 });
  yok.player.fin.bank = 0;
  assert.ok(weseleGrup(yok)[0].actions.every((a) => a.off));
});

test("the two days: four things on the Saturday, one on the Sunday, and the envelopes", () => {
  for (const [seed, yol] of [[3, 0], [4, 1], [5, 2]] as const) {
    const w = evli(seed), p = w.player, sorulan: string[] = [];
    nikahAl(w, `w${yol}`);
    const g = p.wesele!.g, once = p.love.huzur;
    saatte(w, g * DAY + hm(16, 50));
    p.love.huzur = 50;
    let para = 0;
    for (let i = 0; i < 40 && sorulan.length < 4; i++) {
      stepMany(w, TPM * 2);
      while (p.career.at?.id.startsWith("wesele")) {
        const v = disView(w)!;
        assert.ok(v.title === "Wesele" && secenek(w).length === 3 && !/[{}]/.test(v.text));
        sorulan.push(p.career.at.id);
        para = p.money;
        assert.ok(disAct(w, String(yol), i % 2 === 0).length > 20);
      }
    }
    assert.deepEqual(sorulan, ["wesele:0", "wesele:1", "wesele:2", "wesele:3"]);
    assert.ok(p.money > para * 0.9 && p.money - para > -200, "envelopes");
    assert.equal(p.held, "dugun");
    for (let i = 0; i < 12 * 60 && p.held === "dugun"; i++) stepMany(w, TPM);
    assert.equal(dayOf(minuteOf(w)), g + 1);
    saatte(w, (g + 1) * DAY + hm(13, 55));
    for (let i = 0; i < 10 && !p.career.at; i++) stepMany(w, TPM * 2);
    assert.equal(p.career.at?.id, "wesele:4");
    const haber = w.feed.length;
    disAct(w, String(yol), true);
    assert.ok(p.wesele!.bitti && w.feed.length > haber && p.love.huzur > 50 && once >= 0);
    assert.deepEqual(disDates(w).filter((q) => q.id === "wesele"), []);
    assert.deepEqual(decodeSave(encodeSave(w))!.player.wesele, p.wesele);
  }
});

test("whoever does not come has not been there", () => {
  const w = evli(), p = w.player;
  nikahAl(w, "w1");
  saatte(w, p.wesele!.g * DAY + hm(16));
  p.love.huzur = 70;
  Object.assign(p, { held: "is", sleepUntil: p.wesele!.g * DAY + hm(23) });
  for (let i = 0; i < 5 * 60 && !p.wesele!.bitti; i++) stepMany(w, TPM);
  assert.ok(p.wesele!.bitti && p.love.huzur < 50);
  assert.ok(w.toast!.text.startsWith("Orkestra çaldı"));
});
