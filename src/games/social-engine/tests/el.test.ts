// What is done with one's own hands (sim/play/el.ts): that whoever knows can win every one of them, that doing nothing is not enough, that it does not
// matter how a machine cuts up the seconds, and that a slow finger, an ordinary one and a quick one are told apart.
import test from "node:test";
import assert from "node:assert/strict";
import { DEMIR, NISAN, PIST, demirHiz, halka, itis, salinim, solukta, type Bilek, type Dans, type Demir, type Nisan } from "../sim/play/el2.ts";
import { BILARDO, enIyi, type Bilardo } from "../sim/play/el3.ts";
import { MASAJ, degeri, type Masaj } from "../sim/play/el5.ts";
import { ILMEK, KARE, RAKET, gecis, kareDeger, type Ilmek, type Kare, type Raket } from "../sim/play/el6.ts";
import { YELKEN, cekis, saha, type Golf, type Yelken } from "../sim/play/el7.ts";
import { ONDA, YETER } from "../sim/play/oyun.ts";
import { hash } from "../core/rng.ts";
import { ATES, KABLO, TEL, TEZGAH, elsiz, istek, kabloY, kasikta, oyna, yolu, type Ates, type Giris, type Kablo, type OyunId, type Tel, type Tezgah } from "../sim/play/el.ts";

/** The eight of a cellar, a hoop, a road, the water and a green table (sim/play/el3.ts, sim/play/el4.ts, sim/play/el6.ts) are asked the same things further down, against what it takes to win them. */
const DIS = ["bilardo", "basket", "yaris", "kulac", "kurek", "vapur", "tirtil", "raket", "golf", "kanat", "yelken"] as const satisfies readonly OyunId[],
  ALL = (Object.keys(TEZGAH) as OyunId[]).filter((id): id is Exclude<OyunId, (typeof DIS)[number]> => !(DIS as readonly string[]).includes(id)),
  HARD = [0, 1, 2, 3, 4, 5],
  mean = (l: number[]): number => l.reduce((a, b) => a + b, 0) / l.length,
  own = (id: OyunId): ((s: never) => Giris) => (TEZGAH[id] as unknown as Tezgah<never>).kendi,
  /** What the bench is told: how hard, and how much the hand helps (for the strings it is how long). */
  hand = (id: OyunId, z: number): number => (id === "tel" ? (z % 3) * 4 : z);

/** Somebody at it: sees what is there `late` seconds after, is `off` seconds beside the beat. */
function somebody(seed: number, late: number, off: number): Record<(typeof ALL)[number], (s: never) => Giris> {
  let r = seed;
  const u = (): number => (r = (Math.imul(r, 1103515245) + 12345) & 0x7fffffff) / 0x7fffffff,
    n = (): number => Math.sqrt(-2 * Math.log(u() + 1e-9)) * Math.cos(6.283 * u()),
    seen: number[][] = [],
    plan = new Map<number, number>(),
    spoon = new Map<number, number>();
  let held = false,
    look = 0,
    turn = "",
    at = -1;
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
    // sees where the bar was a moment ago and which way it went, and judges when it will be there: what goes wrong is the time
    demir: ((s: Demir): Giris => {
      seen.push([s.t, s.h, s.v]);
      const then = seen.filter((q) => q[0] <= s.t - late).at(-1) ?? seen[0],
        now = `${s.n}${s.yukari}`,
        will = then[1] + then[2] * late;
      if (now !== turn) {
        turn = now;
        at = n() * off * 1.2; // too soon or too late, this once
      }
      if (s.n >= DEMIR.tekrar) held = false;
      else if (s.yukari) held = will < DEMIR.ust + 0.08 + at * demirHiz(s)[0];
      else held = then[2] <= 0 && will <= DEMIR.alt * 0.62 + at * demirHiz(s)[1];
      return { tut: [held], vur: [] };
    }) as (s: never) => Giris,
    dans: ((s: Dans): Giris => {
      const v = [false, false, false, false];
      s.adimlar.forEach((q, i) => {
        if (!plan.has(i)) plan.set(i, q[0] + n() * off);
        if (s.t < plan.get(i)!) return;
        plan.set(i, 1e9);
        v[u() < 0.02 + off * 0.25 ? Math.floor(u() * 4) : q[1]] = true;
      });
      return { tut: [], vur: v };
    }) as (s: never) => Giris,
    bilek: ((s: Bilek): Giris => {
      const k = solukta(s);
      let v = false;
      if (k >= 0 && k !== at) {
        at = k;
        look = s.t + late + 0.1 + Math.abs(n()) * off * 1.6;
      }
      if (look && s.t >= look) {
        v = true;
        look = 0;
      }
      if (!look && u() < off * 0.012) v = true;
      return { tut: [itis(s) > 0.08 && s.guc > 0.3 && k < 0], vur: [false, v] };
    }) as (s: never) => Giris,
    nisan: ((s: Nisan): Giris => {
      seen.push([s.t, s.x, s.y]);
      const then = seen.filter((q) => q[0] <= s.t - late).at(-1) ?? seen[0],
        since = s.t - s.son,
        tut = since > 0.6 && (s.nefes > 0 ? s.nefes < 2.2 + off * 4 : s.ciger > 0.7);
      return { tut: [tut], vur: [false, tut && s.nefes > 0.5 && since > 1 && Math.hypot(then[1], then[2]) < 3.5 + off * 40] };
    }) as (s: never) => Giris,
    // two hands that know the beat and keep it as well as they can: a push too short or too long, a breath between two of them
    masaj: ((s: Masaj): Giris => {
      if (s.t >= look) {
        held = !held;
        look = s.t + Math.max(0.07, (held ? 0.24 : MASAJ.vurus - 0.24) + n() * off * 0.9);
      }
      return { tut: [held], vur: [] };
    }) as (s: never) => Giris,
    // reads the stitch while the one before it is still slipping off, and now and then reads it wrong
    ilmek: ((s: Ilmek): Giris => {
      if (s.n !== at) {
        at = s.n;
        look = Math.max(s.t, s.bekle) + 0.24 + late * 0.9 + Math.abs(n()) * 0.06;
      }
      if (s.t < look || s.n >= s.sira.length) return elsiz();
      const v = u() < 0.015 + off * 0.5 ? 1 - s.sira[s.n] : s.sira[s.n];
      return { tut: [], vur: [v === 0, v === 1] };
    }) as (s: never) => Giris,
    // knows when it would have been best, and presses a little after; or before
    kare: ((s: Kare): Giris => {
      const k = s.gecen.findIndex((g) => s.t >= g.t && s.t < g.t + g.sure);
      if (k >= 0 && !plan.has(k)) {
        const g = s.gecen[k];
        let best = g.t,
          v = 0;
        for (let t = g.t; t < g.t + g.sure; t += 0.05) if (kareDeger(s, t) > v) [best, v] = [t, kareDeger(s, t)];
        plan.set(k, best + late * 0.55 + n() * off * 2);
      }
      const hit = k >= 0 && s.t >= plan.get(k)!;
      if (hit) plan.set(k, 1e9);
      return { tut: [], vur: [hit] };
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

test("a bar is as heavy as one is strong, and it is only as good as its two turns", () => {
  const t = TEZGAH.demir as unknown as Tezgah<Demir>;
  // heavier: it goes up more slowly; stronger: faster again; and slower with every one of the eight
  const up = (zor: number, el: number, n: number): number => demirHiz({ ...t.kur(9, zor, el), n })[0];
  assert.ok(up(5, 0, 0) < up(0, 0, 0) * 0.8 && up(5, 5, 0) > up(5, 0, 0) * 1.15 && up(3, 3, 7) < up(3, 3, 0) * 0.85);
  // let go half way up, eight times: it has been lifted eight times and is worth next to nothing
  assert.ok(oyna("demir", 5, 2, 2, ((s: Demir): Giris => ({ tut: [s.yukari ? s.h < 0.45 : s.h < 0.05], vur: [] })) as (s: never) => Giris) < 0.45);
  // held at the top it tires
  assert.ok(oyna("demir", 5, 2, 2, ((s: Demir): Giris => ({ tut: [s.yukari ? s.durdu < 1.4 : s.h < 0.12], vur: [] })) as (s: never) => Giris) < 0.75);
});

test("a floor can be danced on: four tiles, a breath now and then, faster for whoever has been here before, and the tile under a finger is the right one", () => {
  const t = TEZGAH.dans as unknown as Tezgah<Dans>;
  let last = 9;
  for (const z of HARD) {
    for (let seed = 1; seed <= 40; seed++) {
      const s = t.kur(seed * 17, z, 0);
      assert.ok(s.adimlar[0][0] >= 1.8 && s.adimlar.length >= 12, `${z} ${seed}: ${s.adimlar.length}`);
      s.adimlar.forEach((q, i) => i && assert.ok(q[0] - s.adimlar[i - 1][0] >= 0.23, `${z} ${seed}`));
      assert.equal(new Set(s.adimlar.map((q) => q[1])).size, 4, `${z} ${seed}: every tile has its turn`);
      assert.ok(s.sure < 24, "nobody's thumb is kept longer than that");
    }
    const beat = t.kur(1, z, 0).vurus;
    assert.ok(beat < last);
    last = beat;
  }
  const s = t.kur(1, 0, 0);
  PIST.yon.forEach(([dx, dy], d) => assert.equal(t.nokta(s, PIST.orta[0] + dx * PIST.ara[0], PIST.orta[1] + dy * PIST.ara[1]), d));
});

test("an arm gives way to whoever waits for the breath, and nobody wins by pushing all the time", () => {
  const t = TEZGAH.bilek as unknown as Tezgah<Bilek>;
  const push = (z: number, el: number): number => oyna("bilek", 11, z, el, ((s: Bilek): Giris => ({ tut: [false], vur: [false, Math.floor(s.t * 5) !== Math.floor((s.t - 1 / 60) * 5)] })) as (s: never) => Giris);
  for (const z of HARD) assert.ok(push(z, 0) < 0.8, `${z}: hammering away wins nothing (${push(z, 0).toFixed(2)})`);
  // pushing back and never pushing: the evening is lost slowly, but it is lost, or it is nobody's
  for (const z of HARD) assert.ok(oyna("bilek", 11, z, 0, ((s: Bilek): Giris => ({ tut: [s.guc > 0.3], vur: [] })) as (s: never) => Giris) < 0.5);
  // he breathes often enough for anybody, and never so shortly that it cannot be seen
  for (let seed = 1; seed <= 40; seed++) for (const z of HARD) {
    const s = t.kur(seed * 23, z, 0);
    assert.ok(s.soluk.length >= 6 && s.soluk.every(([, d]) => d >= 0.5), `${z} ${seed}: ${s.soluk.length}`);
  }
  // a strong arm asks for fewer of them
  const ends = (el: number): number => {
    const s = t.kur(77, 4, el);
    while (!t.bitti(s)) t.adim(s, 1 / 60, t.kendi(s));
    return s.t;
  };
  assert.ok(ends(8) <= ends(0));
});

test("a breath held steadies a hand and held too long unsteadies it; ten is in the middle of the paper and nought beside it", () => {
  const t = TEZGAH.nisan as unknown as Tezgah<Nisan>,
    s = t.kur(3, 3, 0),
    wide = (nefes: number): number => salinim({ ...s, nefes });
  assert.ok(wide(1.5) < wide(0) * 0.55 && wide(2.4) < wide(1) && wide(3.6) > wide(2.4) * 2);
  assert.ok(salinim({ ...s, el: 8 }) < salinim(s) * 0.8, "practice");
  assert.deepEqual([halka([0, 0]), halka([0, 2.9]), halka([0, 29]), halka([0, 31])], [10, 10, 1, 0]);
  let last = 11;
  for (let d = 0; d <= NISAN.r + 2; d += 0.5) {
    assert.ok(halka([d, 0]) <= last);
    last = halka([d, 0]);
  }
  // both thumbs have a half of the picture of their own
  assert.deepEqual([t.nokta(s, 20, 40), t.nokta(s, 120, 40)], [0, 1]);
});

// ---- a cellar, a hoop, a road, the water -------------------------------------------------------------------------------------------------------------------------
/** What it takes to have won, as the rules have it (sim/play/oyun.ts, sim/play/su.ts); a boat and two machines are not won, they are done well. */
const CIZGI: Record<(typeof DIS)[number], (z: number) => number> = { bilardo: (z) => YETER[z], basket: (z) => ONDA[z], yaris: () => 0.62, kulac: () => 0.62, kurek: () => 0.7, vapur: () => 0.6, tirtil: () => 0.6, raket: () => 0.55, golf: () => 0.6, kanat: () => 0.6, yelken: () => 0.6 };
test("a heart is kept going by pushes that are deep enough, quick enough and let go of: too soft, too slow or never quite up is worth less each", () => {
  // what is in front of whoever presses is what a course says: 100 to 120 a minute, and green is five to six centimetres of seven and a half
  assert.ok(60 / MASAJ.vurus >= 100 && 60 / MASAJ.vurus <= 120 && MASAJ.adet === 30);
  assert.ok(MASAJ.bant[0] * 7.5 >= 4.6 && MASAJ.bant[1] * 7.5 <= 6.3, "between them five and six");
  const hands = (hold: number, every: number, share = 1): number => oyna("masaj", 7, 1, 1, ((q: Masaj): Giris => {
    const last = q.basi.at(-1)?.[0] ?? -9;
    return { tut: [q.tut ? q.t - last < hold : q.t - last >= every && q.basi.length < 30 * share], vur: [] };
  }) as (s: never) => Giris);
  const good = hands(0.24, 0.545);
  assert.ok(good > 0.97, String(good));
  for (const [name, v] of [["too soft", hands(0.09, 0.545)], ["too slow", hands(0.24, 0.95)], ["far too fast", hands(0.12, 0.2)], ["never up", hands(0.5, 0.545)], ["half of them", hands(0.24, 0.545, 0.5)]] as const) assert.ok(v < good - 0.12, `${name}: ${v}`);
  // a hundred and a hundred and twenty are both right
  for (const every of [0.6, 0.5]) assert.ok(hands(0.24, every) > 0.95, String(hands(0.24, every)));
  const s = TEZGAH.masaj.kur(1, 1, 0);
  TEZGAH.masaj.adim(s, 1 / 60, { tut: [true], vur: [] });
  assert.equal(s.basi.length, 1);
  assert.ok(degeri(s, 0) < 0.6, "one that has only begun is worth little");
});

test("the eight out of the house: whoever knows wins them as a rule, however hard; whoever does nothing or leans on a button never does", () => {
  for (const id of DIS) for (const z of HARD) {
    const got = Array.from({ length: 12 }, (_, s) => oyna(id, (s + 1) * 7919, z, z, own(id)));
    // (what a race is worth is the lead, and nobody leads the last of them by much)
    assert.ok(got.filter((v) => v >= CIZGI[id](z)).length >= 8 && mean(got) >= (id === "yaris" ? 0.7 : 0.82), `${id} ${z}: ${got.map((v) => v.toFixed(2)).join(" ")}`);
    for (const s of [1, 2, 3]) {
      assert.ok(oyna(id, s * 7919, z, z, () => elsiz()) <= 0.16, `${id} ${z}: nothing`);
      assert.ok(oyna(id, s * 7919, z, z, () => ({ tut: [true, true, true, true, true], vur: [] })) <= 0.16, `${id} ${z}: leaning`);
    }
  }
});

test("the eight out of the house: the same seed is the same evening; and a machine that shows fewer pictures is neither better nor worse to play on", () => {
  for (const id of DIS) {
    assert.equal(oyna(id, 4242, 3, 3, own(id)), oyna(id, 4242, 3, 3, own(id)), id);
    // a ball that is a hair's breadth off is another evening: it is the evenings together that must come to the same
    const at = (dt: number): number => mean([1, 3].flatMap((z) => Array.from({ length: 20 }, (_, s) => oyna(id, (s + 1) * 101, z, z, own(id), dt))));
    const [a, b, c] = [1 / 60, 1 / 30, 1 / 120].map(at);
    assert.ok(Math.abs(a - b) < 0.06 && Math.abs(a - c) < 0.06, `${id}: ${a.toFixed(3)} at sixty, ${b.toFixed(3)} at thirty, ${c.toFixed(3)} at a hundred and twenty`);
  }
});

test("the eight out of the house: a hand that is late and lets go now and then does worse, and beats the first of them all the same", () => {
  const play = (id: OyunId, seed: number, z: number, late: number, slip: number): number => {
    const g = TEZGAH[id] as unknown as Tezgah<object>,
      s = g.kur(seed, z, z),
      was: Giris[] = [];
    for (let i = 0; i < 100 * 60 && !g.bitti(s); i++) {
      was.push(g.kendi(s));
      const u = was[Math.max(0, was.length - 1 - Math.round(late * 60))],
        gone = slip > 0 && hash(seed, Math.floor(i / 12), 9987) < slip;
      g.adim(s, 1 / 60, { tut: gone ? [] : [...u.tut], vur: gone ? [] : [...u.vur], yer: u.yer ?? null });
    }
    return g.puan(s);
  };
  for (const id of ["basket", "yaris", "kulac", "vapur", "tirtil", "raket"] as const) {
    const got = ([[0.02, 0], [0.07, 0.02], [0.14, 0.08]] as const).map(([late, slip]) => mean([0, 3, 5].flatMap((z) => Array.from({ length: 12 }, (_, s) => play(id, (s + 1) * 7919, z, late, slip)))));
    assert.ok(got[0] > got[1] - 0.03 && got[1] > got[2] + 0.06, `${id}: ${got.map((v) => v.toFixed(2)).join(" ")}`);
    if (id !== "tirtil") assert.ok(Array.from({ length: 12 }, (_, s) => play(id, (s + 1) * 7919, 0, 0.14, 0.08)).filter((v) => v >= CIZGI[id](0)).length >= 8, id);
  }
  // the boat forgives everybody; it is an hour on the water
  for (const z of [0, 5]) assert.ok(play("kurek", 7919, z, 0.14, 0.08) >= 0.75);
});

test("a wing tells a quick eye from a slow one; a sail is not worked up into the wind by whoever points at the buoy, nor a ball round a wall by whoever points at the flag", () => {
  const gec = (z: number, late: number, slip: number): number => mean(Array.from({ length: 12 }, (_, q) => {
    const s = TEZGAH.kanat.kur((q + 1) * 7919, z, z), was: Giris[] = [];
    for (let i = 0; i < 100 * 60 && !TEZGAH.kanat.bitti(s); i++) {
      was.push(TEZGAH.kanat.kendi(s));
      TEZGAH.kanat.adim(s, 1 / 60, hash(q, Math.floor(i / 12), 9987) < slip ? elsiz() : was[Math.max(0, was.length - 1 - Math.round(late * 60))]);
    }
    return TEZGAH.kanat.puan(s);
  }));
  for (const z of [0, 3, 5]) assert.ok(gec(z, 0.07, 0.02) > gec(z, 0.22, 0.12) && gec(z, 0.22, 0.12) > gec(z, 0.3, 0.15) + 0.05, String(z));
  assert.ok(gec(0, 0.3, 0.15) >= 0.6, "the first flight is for everybody");
  const duz = (id: "yelken" | "golf", z: number): number => mean(Array.from({ length: 12 }, (_, q) => oyna(id, (q + 1) * 7919, z, z, (id === "yelken"
    ? ((s: Yelken): Giris => { const [x, y] = s.samandira[Math.min(s.n, YELKEN.samandira - 1)], off = Math.atan2(Math.sin(Math.atan2(y - s.y, x - s.x) - s.a), Math.cos(Math.atan2(y - s.y, x - s.x) - s.a)); return { tut: Math.abs(off) < 0.05 ? [] : [off < 0, off > 0], vur: [] }; })
    : ((s: Golf): Giris => ({ tut: [false, !s.yuruyor && s.guc < 0.55, false], vur: [], yer: saha(s, Math.min(2, s.tur)).delik }))) as (s: never) => Giris)));
  for (const z of [0, 2, 5]) {
    assert.ok(duz("yelken", z) < 0.75, `sail ${z}: ${duz("yelken", z)}`);
    assert.ok(duz("golf", z) < 0.75, `ball ${z}: ${duz("golf", z)}`);
  }
  // it draws nothing into the wind, and best across it
  assert.ok(cekis(0) === 0 && cekis(0.5) === 0 && cekis(1.7) > cekis(0.8) && cekis(1.7) > cekis(3.1));
});

test("a green table with a finger on it: a steady hand beats all eight of them, a shaky one the first three, and nobody the owner without luck", () => {
  const bell = (a: number, b: number, c: number): number => Math.sqrt(-2 * Math.log(hash(a, b, c) + 1e-9)) * Math.cos(6.283 * hash(a, b, c + 50)),
    // somebody who sees the right stroke and is `deg` degrees and `pw` of the strength beside it
    evening = (e: number, z: number, deg: number, pw: number): number => {
      const g = TEZGAH.bilardo as unknown as Tezgah<Bilardo>,
        s = g.kur(e * 7919, z, Math.min(6, z));
      let shot = 0,
        want = 0,
        ready = false;
      for (let i = 0; i < BILARDO.sure * 60 && !g.bitti(s); i++) {
        if (s.yuruyor) {
          ready = false;
          g.adim(s, 1 / 60, elsiz());
          continue;
        }
        if (!ready) {
          const q = enIyi(s),
            aim = q.aci + (bell(e, ++shot, 1) * deg * Math.PI) / 180;
          want = Math.max(0.12, Math.min(0.98, q.guc * (1 + bell(e, shot, 2) * pw)));
          ready = true;
          g.adim(s, 1 / 60, { tut: [], vur: [], yer: [s.top[0].x + Math.cos(aim) * 30, s.top[0].y + Math.sin(aim) * 30] });
        }
        g.adim(s, 1 / 60, { tut: [false, s.guc < want && !(s.gerili && s.yon < 0)], vur: [], yer: null });
      }
      return g.puan(s);
    },
    won = (z: number, deg: number, pw: number): number => mean(Array.from({ length: 40 }, (_, e) => (evening(e + 1, z, deg, pw) >= YETER[z] ? 1 : 0)));
  const steady = HARD.map((z) => won(z, 0.7, 0.05)),
    usual = HARD.map((z) => won(z, 1.4, 0.1)),
    shaky = HARD.map((z) => won(z, 2.8, 0.18)),
    all = [steady, usual, shaky].map((l) => l.map((v) => v.toFixed(2)).join(" ")).join(" | ");
  assert.ok(steady[0] >= 0.95 && steady[5] >= 0.35, all);
  assert.ok(usual[0] >= 0.85 && usual[5] >= 0.1 && usual[5] <= 0.6, all);
  assert.ok(shaky[0] >= 0.7 && shaky[2] >= 0.4 && shaky[5] <= 0.3, all);
  assert.ok(mean(steady) > mean(usual) + 0.05 && mean(usual) > mean(shaky) + 0.05, all);
});

test("two needles: the row is a border and not a riddle, a wrong stitch costs time and not the work, and nobody is asked for more than a thumb can do", () => {
  const t = TEZGAH.ilmek as unknown as Tezgah<Ilmek>;
  for (const z of HARD) for (let seed = 1; seed <= 40; seed++) {
    const s = t.kur(seed * 29, z, 0);
    assert.equal(s.sira.length, ILMEK.en * 4);
    assert.ok(ILMEK.tam < s.sira.length && ILMEK.tam / ILMEK.sure < 2.6, "less than three in a second");
    // every row of it comes back to itself: what one has read once one knows
    const first = s.sira.slice(0, ILMEK.en).join("");
    assert.ok([2, 3, 4, 5, 6, 7, 8, 10].some((p) => [...first].every((c, i) => i < p || c === first[i - p])) || new Set(first).size === 2, first);
    assert.ok(s.sira.includes(0) && s.sira.includes(1));
  }
  // always the same button is a scarf of sorts and worth little; every stitch wrong is worth nothing
  assert.ok(oyna("ilmek", 7, 2, 2, () => ({ tut: [], vur: [true] })) < 0.35);
  assert.equal(oyna("ilmek", 7, 2, 2, ((s: Ilmek): Giris => ({ tut: [], vur: [s.sira[s.n] === 1, s.sira[s.n] === 0] })) as (s: never) => Giris), 0);
});

test("a finder: somebody always goes by, more often than there is film; whoever presses before they are there has a picture of a wall", () => {
  const t = TEZGAH.kare as unknown as Tezgah<Kare>;
  for (const z of HARD) for (let seed = 1; seed <= 40; seed++) {
    const s = t.kur(seed * 31, z, 0);
    assert.ok(s.gecen.length > KARE.film && s.gecen.every((g, i) => g.t + g.sure < KARE.sure && (!i || g.t > s.gecen[i - 1].t + s.gecen[i - 1].sure)), `${z} ${seed}: one after another`);
    for (const g of s.gecen) {
      const mid = gecis(s, g.t + g.sure / 2)!;
      assert.ok(mid.x > KARE.x0 && mid.x < KARE.x1 && mid.y > KARE.y0 && mid.y < KARE.y1, `${z} ${seed}: through the middle of it`);
    }
    assert.ok(kareDeger(s, 0) < 0.1, "nobody is there yet");
  }
  assert.ok(oyna("kare", 5, 2, 2, () => ({ tut: [], vur: [true] })) < 0.35, "three frames in the first second");
});

test("a green table with a net: the edge of the bat sends it into a corner, a rally ends, and nobody serves for ever", () => {
  const t = TEZGAH.raket as unknown as Tezgah<Raket>;
  for (const z of [0, 2, 5]) for (let seed = 1; seed <= 12; seed++) {
    const s = t.kur(seed * 37, z, 0);
    let who = "",
      last = 0;
    while (!t.bitti(s)) {
      const before = s.sayi[0] + s.sayi[1];
      t.adim(s, 1 / 60, t.kendi(s));
      if (s.sayi[0] + s.sayi[1] !== before) {
        who += s.servis;
        last = s.t;
      }
      assert.ok(s.ben >= RAKET.y0 && s.ben <= RAKET.y1 && s.o >= RAKET.y0 && s.o <= RAKET.y1);
      assert.ok(!s.top || (s.top.x > RAKET.x0 - 12 && s.top.x < RAKET.x1 + 12), "it stays in the picture");
    }
    assert.ok(Math.max(...s.sayi) <= RAKET.sayi && s.t < RAKET.sure + 1 && last > 0, `${z} ${seed}: ${s.sayi}`);
    if (who.length > 4) assert.ok(who.includes("0") && who.includes("1"), "service goes round");
  }
});
