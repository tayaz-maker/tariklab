// Whatever is asked can be answered, by whoever owes money as well. A life among two hundred stood still for good on its hundred and thirtieth day:
// thirty pairs of shoes on the stairs, an account in the red, and not one button on the page (sim/crime/nizam.ts, 25 December 2026).
import { dosyalar } from "./kaynak.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import { DAY, TPM, hm, minuteOf } from "../core/time.ts";
import type { World } from "../core/types.ts";
import { momentAct, momentView, quietWay } from "../sim/work/career.ts";
import { createWorld } from "../sim/create.ts";
import { step } from "../sim/engine.ts";
import { nizamOf } from "../sim/crime/nizam.ts";
import { TOREN } from "../world/crime/nizam.ts";
import { YERLER } from "../world/play/yol.ts";

type Way = [string, unknown, string, string?];
type Scene = { id: string; ways: Way[] };
/** What an answer takes out of a pocket. */
const cost = (fx = ""): number => fx.split(" ").reduce((s, q) => s + (/^p-\d/.test(q) ? -Number(q.slice(1)) : 0), 0);
const life = (seed: number): World => {
  const w = createWorld(seed, "Ada", undefined, true, {});
  w.tick = (120 * DAY + hm(19) - 300) * TPM;
  minuteOf(w);
  Object.assign(w.player, { held: null, sleepUntil: 0, hunger: 20, energy: 90, money: 0 });
  w.player.fin.bank = -340;
  return w;
};

test("in the red and with nobody at one's side: every honour can still be answered, and time goes on", () => {
  for (const t of TOREN) {
    const w = life(3),
      z = nizamOf(w);
    z.unvan = 3;
    w.player.crew.hands = [];
    w.player.career.at = { k: "nizam", id: "toren:", m: minuteOf(w), what: t.id, step: 0 };
    const v = momentView(w)!;
    assert.ok(v.ways.length >= 1 && v.ways.every((q) => !/₺/.test(q.label)), `${t.id}: ${v.ways.map((q) => q.label)}`);
    assert.ok(momentAct(w, quietWay(w)).length > 5 && !w.player.career.at, t.id);
  }
});

test("a scene whose every answer costs something has a way out for whoever cannot pay, and it leaves nothing behind", () => {
  const i = YERLER.findIndex((y) => y.sahne.some((s) => s.ways.every((q) => cost(q[3]) > 0)));
  assert.ok(i >= 0, "there is a bridge with two sellers on it");
  const w = life(5),
    t = YERLER[i].sahne.find((s) => s.ways.every((q) => cost(q[3]) > 0))!;
  w.player.career.at = { k: "dis", id: `yol:${YERLER[i].id}:${t.id}`, m: minuteOf(w), what: t.id, step: 0 };
  const v = momentView(w);
  if (v) {
    assert.equal(v.ways.length, 1);
    const purse = [w.player.money, w.player.fin.bank];
    assert.match(momentAct(w, v.ways[0].id), /Cebin yetmedi/);
    assert.deepEqual([w.player.money, w.player.fin.bank], purse);
  }
  // and left alone it is gone in three quarters of an hour, and the clock goes on
  w.player.career.at = { k: "nizam", id: "toren:", m: minuteOf(w), what: "baba", step: 0 };
  for (let k = 0; k < 60 * TPM; k++) step(w);
  assert.ok(w.player.career.at?.id !== "toren:");
});

test("a question that has lost what it was about does not stand in the way for ever", () => {
  for (const at of [{ k: "nizam", id: "toren:", what: "yok" }, { k: "dis", id: "yol:yok:yok", what: "yok" }, { k: "mah", id: "geldi:yok", what: "yok" }]) {
    const w = life(7);
    w.player.career.at = { ...at, m: minuteOf(w), step: 0 } as NonNullable<World["player"]["career"]["at"]>;
    if (momentView(w)) continue;
    for (let k = 0; k < 50 * TPM; k++) step(w);
    assert.notEqual(w.player.career.at?.what, "yok", at.id);
  }
});

test("of all the scenes of the game no more than a handful ask for money whichever way one turns", async () => {
  const dir = new URL("../world/", import.meta.url),
    seen = new Set<unknown>(),
    dear: string[] = [];
  let n = 0;
  const go = (v: unknown, at: string): void => {
    if (!v || typeof v !== "object" || seen.has(v)) return;
    seen.add(v);
    const s = v as Partial<Scene>;
    if (Array.isArray(s.ways) && Array.isArray(s.ways[0])) {
      n++;
      if (!s.ways.some((q) => !cost(q[3]) && !(q[3] ?? "").includes("!adamli"))) dear.push(`${at}:${s.id}`);
    }
    for (const [k, q] of Object.entries(v)) go(q, at || k);
  };
  for (const f of dosyalar("world").filter((q) => q.endsWith(".ts"))) go({ ...(await import(new URL(f, dir).href)) as object }, "");
  assert.ok(n > 1100, `${n} scenes`);
  assert.deepEqual(dear.map((q) => q.split(":")[1]).sort(), ["alti", "carsi", "cesme", "kopru", "masa", "menu"]);
});
