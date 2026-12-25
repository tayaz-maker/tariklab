// What is done with one's own hands (sim/el.ts): that whoever knows can win every one of them, that doing nothing is not enough, that it does not
// matter how a machine cuts up the seconds, and that a slow finger, an ordinary one and a quick one are told apart.
import test from "node:test";
import assert from "node:assert/strict";
import { ATES, KABLO, TEL, TEZGAH, elsiz, istek, kabloY, kasikta, oyna, yolu, type Ates, type Giris, type Kablo, type OyunId, type Tel, type Tezgah } from "../sim/el.ts";

const ALL = Object.keys(TEZGAH) as OyunId[],
  HARD = [0, 1, 2, 3, 4, 5],
  mean = (l: number[]): number => l.reduce((a, b) => a + b, 0) / l.length,
  own = (id: OyunId): ((s: never) => Giris) => (TEZGAH[id] as unknown as Tezgah<never>).kendi,
  /** What the bench is told: how hard, and how much the hand helps (for the strings it is how long). */
  hand = (id: OyunId, z: number): number => (id === "tel" ? (z % 3) * 4 : z);

/** Somebody at it: sees what is there `late` seconds after, is `off` seconds beside the beat. */
function somebody(seed: number, late: number, off: number): Record<OyunId, (s: never) => Giris> {
  let r = seed;
  const u = (): number => (r = (Math.imul(r, 1103515245) + 12345) & 0x7fffffff) / 0x7fffffff,
    n = (): number => Math.sqrt(-2 * Math.log(u() + 1e-9)) * Math.cos(6.283 * u()),
    seen: number[][] = [],
    plan = new Map<number, number>(),
    spoon = new Map<number, number>();
  let held = false,
    look = 0,
    turn = "",
    at = 0;
  return {
    ates: ((s: Ates): Giris => {
      seen.push([s.t, s.isi, s.v]);
      const then = seen.filter((q) => q[0] <= s.t - late).at(-1) ?? seen[0];
      if (s.t >= look) {
        look = s.t + 0.12 + u() * 0.08;
        held = then[1] + then[2] * 0.3 < istek(s);
      }
      const k = kasikta(s);
      if (k >= 0 && !spoon.has(k)) spoon.set(k, s.kasik[k][0] + late + 0.15 + Math.abs(n()) * 0.15);
      const hit = k >= 0 && s.t >= spoon.get(k)!;
      if (hit) spoon.set(k, 1e9);
      return { tut: [false, held], vur: [hit] };
    }) as (s: never) => Giris,
    tel: ((s: Tel): Giris => {
      const v = [false, false, false];
      s.nota.forEach((q, i) => {
        if (!plan.has(i)) plan.set(i, q[0] + n() * off);
        if (s.t < plan.get(i)!) return;
        plan.set(i, 1e9);
        v[q[1]] = true;
      });
      return { tut: [], vur: v };
    }) as (s: never) => Giris,
    kablo: ((s: Kablo): Giris => {
      const now = `${s.tur}:${s.yanlis.length}`;
      if (now !== turn) {
        turn = now;
        at = s.t + 1.2 + s.takas.length * (0.45 + late) + Math.abs(n()) * 0.8;
      }
      const v: boolean[] = [];
      if (s.t >= at && !s.oldu) {
        at = 1e9;
        const wrong = u() < 0.06 + off * 1.2 ? [0, 1, 2, 3, 4].find((k) => k < s.n && k !== s.son && !s.yanlis.includes(k)) : undefined;
        v[wrong ?? s.son] = true;
      }
      return { tut: [], vur: v };
    }) as (s: never) => Giris,
  };
}

test("whoever knows wins every one of them, however hard it is; doing nothing, or leaning on a button, is not enough", () => {
  for (const id of ALL) for (const z of HARD) for (let s = 1; s <= 30; s++) {
    const seed = s * 7919;
    assert.ok(oyna(id, seed, z, hand(id, z), own(id)) >= 0.94, `${id} ${z} ${seed}`);
    assert.ok(oyna(id, seed, z, hand(id, z), () => elsiz()) <= 0.3, `${id} ${z} ${seed}: nothing`);
    assert.ok(oyna(id, seed, z, hand(id, z), () => ({ tut: [true, true, true, true, true], vur: [] })) <= 0.3, `${id} ${z} ${seed}: leaning`);
  }
});

test("the same seed is the same evening, and it does not matter how the seconds are cut up", () => {
  for (const id of ALL) for (let s = 1; s <= 12; s++) {
    const a = oyna(id, s * 101, 3, hand(id, 3), own(id)),
      b = oyna(id, s * 101, 3, hand(id, 3), own(id)),
      c = oyna(id, s * 101, 3, hand(id, 3), own(id), 1 / 30);
    assert.equal(a, b, id);
    assert.ok(Math.abs(a - c) < 0.06, `${id}: ${a} at sixty, ${c} at thirty`);
  }
});

test("a quick hand, an ordinary one and a slow one are told apart, and none of the three is hopeless", () => {
  for (const id of ALL) {
    const got = [[0.12, 0.045], [0.22, 0.085], [0.34, 0.15]].map(([late, off]) => mean([1, 3, 5].flatMap((z) => Array.from({ length: 40 }, (_, s) => oyna(id, (s + 1) * 7919, z, hand(id, z), somebody(s + 1, late, off)[id])))));
    assert.ok(got[0] > got[1] + 0.02 && got[1] > got[2] + 0.06, `${id}: ${got.map((v) => v.toFixed(2)).join(" ")}`);
    assert.ok(got[2] > 0.45 && got[0] < 0.995, `${id}: ${got.map((v) => v.toFixed(2)).join(" ")}`);
  }
});

test("a pot never asks for the same heat twice running, and a practised hand is given more room", () => {
  const t = TEZGAH.ates as unknown as Tezgah<Ates>;
  for (let seed = 1; seed <= 60; seed++) for (const z of HARD) {
    const s = t.kur(seed, z, 0);
    assert.equal(s.faz[0][2], 0);
    for (let i = 1; i < s.faz.length; i++) {
      assert.ok(Math.abs(s.faz[i][1] - s.faz[i - 1][1]) >= 0.18, `${seed}: ${s.faz.map((f) => f[0])}`);
      assert.ok(s.faz[i][2] - s.faz[i - 1][2] >= 1.6, `${seed}: time to turn it`);
    }
    assert.ok(s.kasik.every(([m], i) => m > 1.4 && m + ATES.karis < ATES.sure && (!i || m - s.kasik[i - 1][0] > 2.4)));
  }
  assert.ok(t.kur(5, 3, 5).bant > t.kur(5, 3, 0).bant && t.kur(5, 0, 0).bant > t.kur(5, 5, 0).bant);
  // a head that is not clear holds a flame less well
  const with_ = (titre: number): number => mean(Array.from({ length: 30 }, (_, i) => {
    const s = t.kur((i + 1) * 31, 3, 1),
      who = somebody(i + 1, 0.22, 0.08).ates as unknown as (s: Ates) => Giris;
    s.titre = titre;
    while (!t.bitti(s)) t.adim(s, 1 / 60, who(s));
    return t.puan(s);
  }));
  assert.ok(with_(1.1) < with_(0) - 0.02, `${with_(1.1)} against ${with_(0)}`);
});

test("a tune can be followed with a finger: beads keep their distance, begin after a breath, and come faster to whoever is better", () => {
  const t = TEZGAH.tel as unknown as Tezgah<Tel>;
  let last = 0;
  for (const z of HARD) {
    const many: number[] = [];
    for (let seed = 1; seed <= 40; seed++) {
      const s = t.kur(seed * 13, z, 0);
      assert.ok(s.nota[0][0] >= 2.4 && s.nota.length >= 10, `${z}: ${s.nota.length}`);
      s.nota.forEach((q, i) => i && assert.ok(q[0] - s.nota[i - 1][0] >= 0.24, `${z} ${seed}: ${(q[0] - s.nota[i - 1][0]).toFixed(2)} s`));
      assert.ok(new Set(s.nota.map((q) => q[1])).size >= 2, "more than one string");
      many.push(s.nota.length / s.sure);
    }
    assert.ok(mean(many) > last, `${z}: ${mean(many)} a second`);
    last = mean(many);
  }
  assert.ok(t.kur(5, 2, 8).sure > t.kur(5, 2, 0).sure + 5, "a room full of people hears more of it");
  // struck at the wrong moment it costs a little, and there is no profit in striking all the time
  assert.ok(oyna("tel", 77, 2, 0, () => ({ tut: [], vur: [true, true, true] })) < 0.2);
  assert.ok(TEL.tam < TEL.ol);
});

test("a wire comes out at one end and no other, is never there and back again, and lies on the page", () => {
  const t = TEZGAH.kablo as unknown as Tezgah<Kablo>;
  for (let seed = 1; seed <= 80; seed++) for (const z of HARD) {
    const s = t.kur(seed * 17, z, 0);
    for (let turn = 0; turn < KABLO.tur; turn++) {
      assert.equal(s.tur, turn);
      const ends = Array.from({ length: s.n }, (_, i) => yolu(s, i).at(-1)!);
      assert.deepEqual([...ends].sort(), Array.from({ length: s.n }, (_, i) => i), "every end has one");
      assert.equal(ends[s.bas], s.son);
      s.takas.forEach((a, i) => i && assert.notEqual(a, s.takas[i - 1]));
      for (let i = 0; i < s.n; i++) {
        assert.ok(kabloY(s.n, i) >= 13 && kabloY(s.n, i) <= 99);
        assert.equal(t.nokta(s, 157, kabloY(s.n, i)), i, "a finger on an end is that end");
      }
      while (!s.oldu) t.adim(s, 1 / 60, t.kendi(s));
      while (s.tur === turn && !t.bitti(s)) t.adim(s, 1 / 60, elsiz());
    }
    assert.ok(t.bitti(s) && t.puan(s) > 0.94);
  }
  // guessed at the third try it is worth next to nothing, and it still goes on
  const s = t.kur(5, 5, 0);
  for (let turn = 0; turn < KABLO.tur; turn++) {
    for (let i = 0; i < s.n && s.tur === turn && !s.oldu; i++) t.adim(s, 1 / 60, { tut: [], vur: Array.from({ length: s.n }, (_, k) => k === i) });
    while (s.tur === turn && !t.bitti(s)) t.adim(s, 1 / 60, elsiz());
  }
  assert.ok(t.puan(s) < 0.75, String(t.puan(s)));
});
