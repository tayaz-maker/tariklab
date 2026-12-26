// How long lives are, by the way they are led: node --experimental-strip-types src/games/social-engine/tests/omur.ts [seeds] [path] [--years]
// Whole lives of sixty years do not fit into an afternoon minute by minute, so what is not asked here is not walked: every day of a life goes
// through the game's own rules for the body, for illness and for danger (sim/body/clinic.ts, sim/body/fate.ts, sim/family/heir.ts, sim/body/vice.ts, sim/crime/fight.ts), and
// every question is put and answered through the same two functions as a button. How somebody lives (what they smoke, what they earn it with,
// how often they come to blows) is written down here per path, and is what the full engine's lives have shown (tests/lives.ts).
import { createWorld } from "../sim/create.ts";
import { DAY, TPM, dayOf, hm, minuteOf } from "../core/time.ts";
import { hash } from "../core/rng.ts";
import type { World } from "../core/types.ts";
import { ageOf, momentAct, momentView } from "../sim/work/career.ts";
import { topHealth, topStrength } from "../sim/body/age.ts";
import { careMinute, clinicAct } from "../sim/body/clinic.ts";
import { heirMinute } from "../sim/family/heir.ts";
import { carpan, fateMinute, kalan, lodos, nedenAd, omurOf, tabloOdds } from "../sim/body/fate.ts";
import { consume } from "../sim/body/vice.ts";
import { fightAct, fightClose, fightMoves, startFight } from "../sim/crime/fight.ts";
import { OLUM, type Cause } from "../world/body/fate.ts";

export const YOLLAR = ["dikkatli", "siradan", "bagimli", "suclu"] as const;
export type Yolu = (typeof YOLLAR)[number];
type Hal = { sig: number; alk: number; moral: number; guc: number; sag: number; akil: number; job: string; soba: number; hekim: boolean };
export type Sonuc = { yas: number; k: string; g: string; asked: number; an: number; warned: boolean; sex: "k" | "e"; m: number };

/** How somebody on that path is, by the seed: not two of them are alike. */
function hal(yol: Yolu, seed: number): Hal {
  const h = (k: number): number => hash(seed, k, 8801),
    jobs = ["depo", "nalbur", "firin", "kamu", "buro", "bakkal", "cagri", "lokanta"];
  if (yol === "dikkatli") return { sig: 0, alk: h(1) < 0.5 ? 0 : 8, moral: 66 + h(2) * 14, guc: 0.62 + h(3) * 0.2, sag: 5, akil: 0.97, job: ["buro", "cagri", "eczane", "bakkal"][Math.floor(h(4) * 4)], soba: 3, hekim: true };
  // one in three smokes, as in the country; one in ten drinks more than is good for them
  if (yol === "siradan") return { sig: h(1) < 0.3 ? 72 : 0, alk: h(5) < 0.1 ? 62 : 14, moral: 46 + h(2) * 22, guc: 0.4 + h(3) * 0.3, sag: 12, akil: 0.6, job: jobs[Math.floor(h(4) * jobs.length)], soba: 8, hekim: false };
  if (yol === "bagimli") return { sig: 85, alk: 30 + h(1) * 30, moral: 24 + h(2) * 12, guc: 0.3 + h(3) * 0.15, sag: 34, akil: 0.45, job: "", soba: 20, hekim: false };
  return { sig: h(1) < 0.6 ? 75 : 0, alk: 25 + h(5) * 35, moral: 42 + h(2) * 16, guc: 0.55 + h(3) * 0.25, sag: 16, akil: 0.5, job: "", soba: 5, hekim: false };
}
const at = (w: World, day: number, tod: number): number => {
  w.tick = Math.max(w.tick, (day * DAY + tod - 300) * TPM);
  return minuteOf(w);
};
export function omur(seed: number, yol: Yolu, start = 25): Sonuc {
  const w = createWorld(seed),
    p = w.player,
    q = hal(yol, seed),
    h = (day: number, k: number): number => hash(hash(seed, day, 8803) * 1e9, k, 3);
  p.bio.age = start;
  p.bio.sex = seed % 2 ? "k" : "e";
  p.look.build = 1;
  p.opening = undefined;
  p.money = 5000;
  p.fin.bank = 2e6;
  p.home.tier = q.soba ? 1 : 2;
  p.met = {};
  if (q.job) p.career.job = { post: q.job, rung: 0, note: 60, pay: 1600, day: 0, in: 0, miss: 0, worked: 0, since: 0, leave: 14, away: 0 } as never;
  let asked = 0,
    an = 0,
    warned = false,
    busyUntil = 0;
  const answer = (day: number): void => {
    for (let i = 0; i < 6 && p.career.at && !w.over; i++) {
      const v = momentView(w),
        a = p.career.at;
      if (!v) {
        p.career.at = null;
        return;
      }
      asked++;
      if (a.k === "can" && (a.what === "an" || a.what === "zarf")) {
        an++;
        // said beforehand: by a sign, by a threat, by the first time, or by a knife that could be seen
        warned = dayOf(minuteOf(w)) - (p.omur?.f[`haber:${a.id}`] ?? -9999) < 400 || ["kanser", "bicak", "silah", "doz", "karisim", "ara", "kovalamaca"].includes(a.id);
      }
      // the wise way stands first; whoever is not wise that day takes one of the others
      const wise = h(day * 10 + i, a.k === "can" ? 11 : 12) < (a.what === "an" ? Math.max(0.8, q.akil) : q.akil),
        way = wise ? v.ways[0] : v.ways[1 + Math.floor(h(day * 10 + i, 13) * (v.ways.length - 1))] ?? v.ways[0];
      momentAct(w, way.id);
    }
  };
  const rest = (): void => {
    if (p.held || p.sleepUntil) {
      busyUntil = Math.max(busyUntil, p.sleepUntil);
      p.held = null;
      p.sleepUntil = 0;
    }
  };
  let sum = 0,
    n = 0;
  for (let day = 1; day < 100 * 365; day++) {
    if (day % 365 === 100 && ageOf(w) < 74) {
      sum += carpan(w);
      n++;
    }
    const age = ageOf(w),
      top = topHealth(age),
      o = omurOf(w);
    // how it goes with them
    p.body.dep.sigara = q.sig;
    p.body.dep.alkol = Math.max(yol === "bagimli" ? 20 : 0, q.alk);
    p.body.last.alkol = minuteOf(w);
    p.stats.moral = q.moral;
    p.stats.guc = q.guc * topStrength(age);
    p.stats.saglik = Math.min(p.stats.saglik + 0.6, top - q.sag);
    p.energy = 60;
    p.done.hang = q.alk > 40 && h(day, 1) < 0.3 ? 12 : 0;
    p.coal = 500;
    p.home.tier = (day / 365) < q.soba ? 1 : 2;
    if (p.career.job) p.career.job.day = age < 63 ? day : -99;
    if (yol === "suclu") {
      for (const id of ["carsi", "rihtim"]) w.turf[id].who = age < 58 ? "sen" : "";
      for (const r of Object.values(w.rivals)) Object.assign(r, { men: 5, kin: Math.max(10, Math.min(100, r.kin + (h(day, 5) < 0.02 ? 12 : (45 - r.kin) * 0.006))), sulh: r.sulh });
      const foes = ["cemo", "kamil"];
      for (const id of foes) if (h(day, 6) < 0.004) w.npcs.find((n) => n.id === id)!.rel.player = -70;
    }
    w.fight = null;
    if (minuteOf(w) >= busyUntil) {
      // the body at twenty to six, the danger at ten to six, the end of a season after it
      careMinute(w, at(w, day, hm(5, 40)));
      fateMinute(w, at(w, day, hm(5, 50)));
      heirMinute(w, minuteOf(w));
      if (w.over) break;
      careMinute(w, at(w, day, hm(9, 25)));
      if (yol === "bagimli" && age < 70) for (let i = 0; i < 1 + (h(day, 2) < 0.5 ? 1 : 0) && !p.held && !p.career.at && !w.over; i++) {
        at(w, day, hm(10 + i * 7));
        p.body.high = {};
        // a clean month now and then, and back
        if (Math.floor(day / 240) % 4 === 3 && day % 240 < 30) continue;
        p.inv.eroin = 5;
        p.body.dep.eroin = Math.max(p.body.dep.eroin ?? 60, 60);
        const n = p.inv.eroin;
        consume(w, "eroin");
        if (p.inv.eroin === n) consume(w, "eroin");
        answer(day);
        rest();
      }
      if (yol === "suclu" && age < 58 && h(day, 3) < 4 / 365) {
        at(w, day, hm(22, 30));
        const r = h(day, 4);
        startFight(w, { name: "Biri", skill: 3 + Math.floor(h(day, 7) * 4), armed: r < 0.04 ? 3 : r < 0.3 ? 2 : r < 0.5 ? 1 : 0 }, "kose", false);
        for (let i = 0; i < 40 && w.fight && !(w.fight as { done: string }).done; i++) {
          const mv = fightMoves(w),
            f = w.fight as NonNullable<World["fight"]>;
          fightAct(w, (p.stats.saglik < 34 || h(day, 8) < 0.7) && f.armed >= 2 ? (h(day, 20 + i) < 0.7 ? "kac" : "konus") : i % 3 === 2 ? "savun" : mv.includes("vur") ? "vur" : mv[0]);
        }
        fightClose(w);
        answer(day);
        rest();
        if (w.over) break;
      }
      const due = o.acik.length || p.care?.son;
      for (let t = hm(7, 10); t <= hm(22, 30) && !w.over && (due || o.acik.length); t += 10) {
        const m = at(w, day, t);
        fateMinute(w, m);
        if (!p.career.at && p.care?.son) heirMinute(w, m);
        if (p.career.at) answer(day);
        rest();
      }
      if (p.career.at) answer(day);
      if (q.hekim && day % 360 === 200 && !p.held && p.care) {
        const x = Math.floor(day / 7) * 7 + 2; // a weekday
        void x;
        at(w, day, hm(16));
        clinicAct(w, "yillik");
        answer(day);
        rest();
      }
      // boxes are taken by whoever takes them
      for (const x of p.care?.ills ?? []) {
        if (x.known && (q.hekim || h(day, 30) < 0.02)) Object.assign(x, { pill: true, seen: minuteOf(w) });
        else if (x.known && !q.hekim && h(day, 31) < (1 - q.akil) / 120) x.pill = false;
      }
    } else {
      at(w, day, hm(23));
      fateMinute(w, at(w, day + 1, 0));
    }
    if (w.over) break;
  }
  const k = p.omur?.oldu?.k ?? "";
  return { yas: ageOf(w), k, g: OLUM[k as Cause]?.g ?? "", asked, an, warned: k === "yas" || k === "kanser" || warned, sex: p.bio.sex!, m: sum / Math.max(1, n) };
}
export const ozet = (l: number[]): { ort: number; p10: number; p50: number; p90: number } => {
  const s = [...l].sort((a, b) => a - b),
    at = (q: number): number => s[Math.min(s.length - 1, Math.floor(q * s.length))];
  return { ort: Math.round((l.reduce((a, b) => a + b, 0) / l.length) * 10) / 10, p10: at(0.1), p50: at(0.5), p90: at(0.9) };
};
/** What the table alone gives from an age on: the mean age at death of anybody who has reached it. */
export function tablo(start: number, sex: "k" | "e"): number {
  let left = 1,
    sum = 0;
  for (let a = start; a < 101; a++) {
    const q = tabloOdds(a, sex);
    sum += left * (1 - q / 2);
    left *= 1 - q;
  }
  return Math.round((start + sum) * 10) / 10;
}

if (process.argv[1]?.endsWith("omur.ts")) {
  const n = Number(process.argv[2] ?? 40),
    only = process.argv[3] as Yolu | undefined;
  console.log("tablo, 25'ten:", "K", tablo(25, "k"), "E", tablo(25, "e"), "ort", Math.round((tablo(25, "k") + tablo(25, "e")) * 5) / 10);
  for (const yol of YOLLAR) {
    if (only && only !== yol) continue;
    const t0 = performance.now(),
      l = Array.from({ length: n }, (_, i) => omur(i + 1, yol)),
      by: Record<string, number> = {},
      gr: Record<string, number> = {};
    for (const q of l) {
      by[q.k] = (by[q.k] ?? 0) + 1;
      gr[q.g] = (gr[q.g] ?? 0) + 1;
    }
    console.log(yol, JSON.stringify(ozet(l.map((q) => q.yas))), "soru/ömür", Math.round(l.reduce((s, q) => s + q.asked, 0) / n), "an/ömür", Math.round((l.reduce((s, q) => s + q.an, 0) / n) * 10) / 10,
      "habersiz %", Math.round((l.filter((q) => !q.warned).length / n) * 100), "çarpan", Math.round((l.reduce((s, q) => s + q.m, 0) / n) * 100) / 100, `${Math.round((performance.now() - t0) / n)} ms`);
    console.log("   ", Object.entries(gr).sort((a, b) => b[1] - a[1]).map(([a, b]) => `${a} ${b}`).join(", "), "·", Object.entries(by).sort((a, b) => b[1] - a[1]).map(([a, b]) => `${nedenAd(a) || a} ${b}`).join(", "));
  }
  void [kalan, lodos, dayOf];
}
