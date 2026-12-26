// The dogs of the street, and the one that comes home. Three of them lie about the quarter with a number in the ear; fed, one walks along for a while, and
// nobody in a hood stops whoever has a dog beside them. Fed on enough days, it sits before the door one evening. At home it wants out twenty minutes a day,
// keeps burglars and the postman away, wakes whoever sleeps beside a stove that does not draw, and is looked after by Ozan while one is gone.
// The words are in world/people/kopek.ts. Where they stroll is worked out and not drawn by lot. It comes after the first screen (core/late.ts).
import type { Dog, Quarter, World } from "../../core/types.ts";
import { DAY, TPM, dateOf, dayOf, hm, minuteOf, todOf } from "../../core/time.ts";
import { r2, tl } from "../../core/money.ts";
import { hash, hashStr, rnd2 } from "../../core/rng.ts";
import type { Tale } from "../../world/crime/nizam.ts";
import {
  BEKCI, BESLE, CEP, DONUS, EVDE_KALDI, HALLER_K, HAV, KAPIDA, KAPI_K, KMAMA, KNAZLI, KOPEKLER, KUPE, KVEDA, KVEDA_SONRA, OZANDA, PENCERE, SEV, SOBA, TASMA, YANINDA,
} from "../../world/people/kopek.ts";
import { SPOTS, homeOfTier, homeSpots, isOpen, roomAt } from "../../world/district.ts";
import type { Face } from "../work/career.ts";
import type { View as Sheet } from "../money/finance.ts";
import { fromPurse } from "../money/estate.ts";
import { unQuiet } from "../street/fame.ts";
import { lodos } from "../body/fate.ts";
import { atHome } from "../family/house.ts";
import { findPath } from "../path.ts";
import { petOf } from "./pet.ts";
import { text } from "../phone.ts";
import { ask, mahOf, partsOf, type At } from "../street/quarter.ts";
import { street } from "../work/shop.ts";
import { bump } from "../stats.ts";
import { clamp, leave, who } from "./told.ts";
import { usesStove } from "../time/winter.ts";

type Kopek = NonNullable<Quarter["kopek"]>;
/** Minutes in the street that a dog needs in a day; and how long one that has been fed walks along. */
export const YURU = 20;
const YAN = 25,
  GAP = 1.2,
  STEP = 0.45,
  WALK = 3.1 / TPM,
  RUN = 5.6 / TPM;
const one = <T>(w: World, l: readonly T[]): T => l[Math.floor(rnd2(w) * l.length)];
export const kopekOf = (w: World): Dog | null => w.dogs?.find((c) => c.id === w.player.mah?.kopek?.id) ?? null;
const ad = (w: World): string => kopekOf(w)?.name ?? "Köpek";
const said = (t: string, k: string): string => t.replaceAll("{k}", k);
const ageDays = (k: Kopek, m: number): number => k.yas + (m - k.m) / DAY;
/** Eleven to fourteen years. */
const span = (w: World, k: Kopek): number => (11 + hash(w.seed, hashStr(k.id), 9601) * 3) * 365;
const away = (w: World): boolean => ["cezaevi", "tutuklu", "asker", "memleket", "hastane", "nezaret"].includes(w.player.held ?? "");

// ---- on four legs ----------------------------------------------------------------------------------------------------------------------------------------
/** Over the same cells as the player, a step or two behind; and at the door of a shop it waits. */
function trail(w: World, c: Dog): void {
  const p = w.player,
    iz = (c.iz ??= []);
  if (p.on !== null || (roomAt(Math.floor(p.x), Math.floor(p.y)) !== 0 && !atHome(w))) return;
  const l = iz.length,
    lx = l ? iz[l - 2] : c.x,
    ly = l ? iz[l - 1] : c.y;
  if (Math.hypot(p.x - lx, p.y - ly) >= STEP) iz.push(p.x, p.y);
  const gap = Math.hypot(p.x - c.x, p.y - c.y);
  if (gap > 9 || iz.length > 90) return void (c.iz = []);
  if (gap < GAP) return;
  let left = gap > 2.6 ? RUN : WALK;
  while (left > 0 && iz.length) {
    const dx = iz[0] - c.x,
      dy = iz[1] - c.y,
      d = Math.hypot(dx, dy);
    if (Math.abs(dx) > 0.02) c.fx = dx > 0 ? 1 : -1;
    if (d <= left) {
      c.x = iz[0];
      c.y = iz[1];
      iz.splice(0, 2);
      left -= d;
      if (Math.hypot(p.x - c.x, p.y - c.y) < GAP) break;
    } else {
      c.x += (dx / d) * left;
      c.y += (dy / d) * left;
      left = 0;
    }
  }
}
/** Whether it is on its legs just now, for the picture. */
export const kosar = (c: Dog): boolean => (c.act === "yan" ? !!c.iz?.length : c.pi < c.path.length);
export function dogTick(w: World): void {
  for (const c of w.dogs!) {
    if (c.act === "yan") trail(w, c);
    else if (c.pi < c.path.length) {
      const dx = c.path[c.pi] - c.x,
        dy = c.path[c.pi + 1] - c.y,
        d = Math.hypot(dx, dy),
        step = 1.9 / TPM;
      if (Math.abs(dx) > 0.02) c.fx = dx > 0 ? 1 : -1;
      if (d <= step) {
        c.x = c.path[c.pi];
        c.y = c.path[c.pi + 1];
        c.pi += 2;
      } else {
        c.x += (dx / d) * step;
        c.y += (dy / d) * step;
      }
    }
  }
}
const send = (c: Dog, x: number, y: number, act: string, until: number): boolean => {
  const path = findPath(c.x, c.y, x, y);
  if (!path.length || path.length > 70) return false;
  Object.assign(c, { path, pi: 0, act, until });
  return true;
};
/** Into the flat with it: before the door, where else. */
function yerles(w: World, c: Dog, m: number): void {
  const s = SPOTS[homeSpots(homeOfTier(w.player.home.tier)).seat];
  Object.assign(c, { x: s.x + 0.4, y: s.y + 0.7, path: [], pi: 0, act: "nap", until: m + 40, iz: [] });
}
function evde(w: World, c: Dog, m: number): void {
  if (c.pi < c.path.length || m < c.until) return;
  const s = homeSpots(homeOfTier(w.player.home.tier)),
    l = [SPOTS[s.seat], SPOTS[s.bed], SPOTS[s.cook]],
    q = l[Math.floor(hash(w.seed, hashStr(c.id), m) * 3)];
  if (Math.hypot(c.x - l[0].x, c.y - l[0].y) > 14) return yerles(w, c, m);
  if (!send(c, q.x + 0.4, q.y + 0.7, hash(w.seed, hashStr(c.id) + 1, m) < 0.6 ? "nap" : "sit", m + 30 + Math.floor(hash(w.seed, hashStr(c.id) + 2, m) * 90))) c.until = m + 20;
}
/** Once a minute, each of them: along with somebody, about the flat, or about the street. */
export function dogMinute(w: World, m: number): void {
  w.dogs ??= KOPEKLER.map(([id, name, coat, x, y]) => ({ id, name, coat, hx: x, hy: y, x, y, fx: 1, path: [], pi: 0, act: "nap", until: m + 5 }));
  const k = w.player.mah?.kopek,
    p = w.player,
    tod = todOf(m);
  for (const c of w.dogs) {
    const mine = k?.id === c.id && !k.emanet,
      far = Math.hypot(c.x - p.x, c.y - p.y);
    if (c.act === "yan") {
      if (mine) {
        if (atHome(w)) {
          // Taking the lead and coming home both happen indoors. Allow time to reach the door,
          // even if some of today's walk was done earlier.
          if (m < c.until) continue;
          if (k.yuru >= YURU) w.toast = { text: said(one(w, DONUS), c.name).replaceAll("{dk}", String(k.yuru)), tick: w.tick };
          delete k.bek;
          yerles(w, c, m);
          continue;
        }
        c.until = 0; // once outside, the next visit home ends this outing
        if (far > 9 || away(w)) {
          k.bek ??= m;
          if (m - k.bek > YAN || away(w)) {
            delete k.bek;
            yerles(w, c, m);
            if (!away(w)) w.toast = { text: said(EVDE_KALDI, c.name), tick: w.tick };
          }
        } else {
          delete k.bek;
          if (roomAt(Math.floor(p.x), Math.floor(p.y)) === 0 && p.on === null) {
            k.yuru++;
            if (k.yuru % 10 === 0) bump(p, "moral", 0.4);
          }
        }
      } else if (m >= c.until || far > 9) Object.assign(c, { act: "sit", until: m + 12, iz: [] });
      continue;
    }
    if (mine) {
      evde(w, c, m);
      continue;
    }
    if (c.pi < c.path.length || m < c.until) continue;
    const r = (i: number): number => hash(w.seed, hashStr(c.id) + i, m),
      night = tod >= hm(23) || tod < hm(5);
    // in the heat of the day they lie where they are; early, late and at night they do their rounds
    if (!night && r(3) < 0.55) {
      Object.assign(c, { act: "nap", until: m + 30 + Math.floor(r(4) * 80) });
      continue;
    }
    const x = Math.floor(c.hx + (r(5) - 0.5) * (night ? 22 : 12)),
      y = Math.floor(c.hy + (r(6) - 0.5) * 8);
    if (!isOpen(x, y) || roomAt(x, y) !== 0 || !send(c, x + 0.5, y + 0.5, r(7) < 0.5 ? "sit" : "nap", m + 8 + Math.floor(r(8) * 30))) c.until = m + 4;
  }
}
/** A dog beside the player, their own or one that has been fed: then nobody in a hood has a question. */
export const yanimda = (w: World): Dog | null => w.dogs?.find((c) => c.act === "yan" && Math.hypot(c.x - w.player.x, c.y - w.player.y) < 4) ?? null;
/** What a dog at home, or one that sleeps before the door, makes of a burglar's odds. */
export const bekci = (w: World): number => (w.player.mah?.kopek && !w.player.mah.kopek.emanet && kopekOf(w)?.act !== "yan" ? 0.25 : w.player.mah?.f.bekci ? 0.6 : 1);
export const kapusonlu = (w: World): string => said(YANINDA, yanimda(w)?.name ?? "köpek");
/** Under a stove that does not draw: how much of the danger is left when somebody is there who does not sleep like the dead. */
export const sobada = (w: World): number => ((w.player.mah?.kopek?.sev ?? 0) >= 20 && kopekOf(w)?.act !== "yan" && !w.player.mah!.kopek!.emanet ? 0.25 : 1);
/** Somebody at a window at night. One that does not know them barks; one that does wags its tail. What is said, and how much louder it makes the work. */
export function pencerede(w: World, x: number, y: number): { t: string; v: number } | null {
  const c = w.dogs?.find((z) => z.act !== "yan" && z.id !== w.player.mah?.kopek?.id && Math.hypot(z.x - x, z.y - y) < 10);
  if (!c) return null;
  const knows = (w.player.mah?.besle?.[c.id]?.length ?? 0) >= 2;
  return { t: said(knows ? PENCERE.kuyruk : PENCERE.hav, c.name), v: knows ? 0 : 14 };
}
/** What stands over its head just now, for the picture. */
export function havlar(w: World, c: Dog): string {
  const tod = todOf(minuteOf(w)),
    p = w.player;
  if ((tod < hm(23) && tod >= hm(5)) || c.act === "yan" || c.id === p.mah?.kopek?.id || (p.mah?.besle?.[c.id]?.length ?? 0) >= 2 || Math.hypot(c.x - p.x, c.y - p.y) > 6) return "";
  const slot = Math.floor(w.tick / (TPM * 3));
  return w.tick / (TPM * 3) - slot < 0.3 && hash(slot, hashStr(c.id)) < 0.5 ? HAV[slot % HAV.length] : "";
}

// ---- a hand on its head ----------------------------------------------------------------------------------------------------------------------------------
/** What the button says beside one of them; nothing for the one that is walking along already. */
export function dogLabel(w: World, c: Dog): string {
  const p = w.player,
    k = p.mah?.kopek,
    d = dayOf(minuteOf(w));
  if (c.act === "yan") return "";
  if (k?.id === c.id) return k.yuru < YURU ? `${c.name} · gezmeye çıkar` : `${c.name} · köpeği sev`;
  return ((p.inv.mama ?? 0) > 0 || p.fish > 0) && p.mah?.besle?.[c.id]?.at(-1) !== d ? `${c.name} · ${(p.inv.mama ?? 0) > 0 ? "mama" : "balık"} ver` : `${c.name} · köpeği sev`;
}
/** A bag of it from whoever sells groceries, once one has had a hand on one of them. */
export const MAMA_N = 5;
export const dogKnown = (w: World): boolean => !!w.player.mah?.besle && (w.player.inv.mama ?? 0) < 20;
export const mamaPrice = (w: World): number => r2(6 * street(w, "gida"));
export function buyMama(w: World): string {
  const p = w.player,
    v = mamaPrice(w);
  if (p.money < v) return `${tl(v)}. Mahallenin köpeğine veresiye yazmıyorum; köpek öder de sen ödemezsin.`;
  p.money = r2(p.money - v);
  p.inv.mama = (p.inv.mama ?? 0) + MAMA_N;
  w.tills.bakkal = (w.tills.bakkal ?? 0) + v;
  return "Kime alıyorsun? Söyleme, kuyruğundan bilirim.";
}
export function dogTouch(w: World, id: string): string {
  const c = w.dogs?.find((z) => z.id === id),
    p = w.player,
    q = mahOf(w),
    m = minuteOf(w),
    d = dayOf(m);
  if (!c || c.act === "yan") return "";
  const k = q.kopek;
  p.done.kopek = (p.done.kopek ?? 0) + 1;
  if (k?.id === id) {
    if (k.yuru < YURU) {
      Object.assign(c, { act: "yan", iz: [], path: [], pi: 0, until: m + YAN });
      return said(one(w, TASMA), c.name);
    }
    if (k.had.oksa !== d) {
      k.had.oksa = d;
      k.sev = clamp(k.sev + 1.5, 0, 100);
      bump(p, "moral", 1);
    }
    return said(one(w, SEV), c.name);
  }
  const l = ((q.besle ??= {})[id] ??= []),
    food = l.at(-1) === d ? "" : (p.inv.mama ?? 0) > 0 ? "mama" : p.fish > 0 ? "balik" : "";
  if (food) {
    if (food === "balik") p.fish--;
    else if (--p.inv.mama! <= 0) delete p.inv.mama;
    l.push(d);
    while (l.length > 8) l.shift();
    bump(p, "moral", 2);
    bump(p, "maneviyat", 0.6);
    Object.assign(c, { act: "yan", iz: [], path: [], pi: 0, until: m + YAN });
    return said(one(w, BESLE), c.name);
  }
  if (q.f[`ks:${id}`] !== d) {
    q.f[`ks:${id}`] = d;
    bump(p, "moral", 1);
  }
  Object.assign(c, { act: "sit", until: m + 4, path: [], pi: 0 });
  return said(l.at(-1) === d || (d + id.length) % 2 ? one(w, SEV) : CEP, c.name);
}

// ---- something comes up ----------------------------------------------------------------------------------------------------------------------------------
export const dogTale = (_w: World, at: At): Tale | undefined => {
  const [k, a] = partsOf(at);
  return k === "kapida" ? KAPIDA : k === "kveda" ? KVEDA : HALLER_K.find((t) => t.id === a);
};
export function dogFace(w: World, at: At): Face {
  const [k, a] = partsOf(at),
    n = who(w, k === "kveda" ? "ozan" : a === "korkan" ? "feride" : ""),
    p = w.player;
  return n ? { name: n.title, look: n.look } : { name: p.name, look: p.look };
}
export const dogFill = (w: World, at: At, t: string): string => {
  const [k, a] = partsOf(at),
    id = k === "kapida" ? a : (w.player.mah?.kopek?.id ?? "");
  return t.replaceAll("{kedi}", petOf(w)?.name ?? "Kedi").replaceAll("{k}", w.dogs?.find((c) => c.id === id)?.name ?? "Köpek").replaceAll("{sen}", w.player.name);
};
export function dogAct(w: World, at: At, way: number, ok: boolean): string {
  const p = w.player,
    q = mahOf(w),
    m = minuteOf(w),
    [k, a] = partsOf(at),
    t = dogTale(w, at),
    x = t?.ways[way],
    dog = q.kopek;
  if (!t || !x) return "";
  const line = dogFill(w, at, ok ? x[2] : (x[4] ?? x[2]));
  p.career.at = null;
  if (k === "kapida") q.f.kgeldi = dayOf(m);
  const out = leave(w, (ok ? x[3] : x[5]) ?? "", undefined, (word) => {
    const n = who(w, word);
    if (word === "girdi") {
      const c = w.dogs?.find((z) => z.id === a);
      if (!c) return;
      q.kopek = { id: a, m, yas: 500 + Math.floor(hash(w.seed, hashStr(a), 9602) * 1100), sev: 40, iyi: 80, mama: 3, tur: "ucuz", yuru: YURU, asi: -999, had: {}, next: m + 6 * DAY };
      delete q.besle?.[a];
      delete q.f.bekci;
      yerles(w, c, m);
    } else if (word === "bekci") q.f.bekci = 1;
    else if (word === "kveda") {
      w.dogs = w.dogs!.filter((z) => z.id !== q.kopek?.id);
      q.kopek = null;
      q.f.kveda = dayOf(m);
    } else if (word === "kedi") {
      if (q.kedi) q.kedi.sev = clamp(q.kedi.sev + 4, 0, 100);
    } else if (word === "komsu") {
      const l = w.npcs.filter((z) => (z.rel.player ?? 0) < 40 && (z.rel.player ?? 0) > -30);
      if (l.length) {
        const z = one(w, l);
        z.rel.player = clamp((z.rel.player ?? 0) + 7, -100, 100);
      }
    } else if (n) n.rel.player = clamp((n.rel.player ?? 0) + 6, -100, 100);
  }, (letter, v) => {
    if (!dog) return;
    if (letter === "v") dog.sev = clamp(dog.sev + v, 0, 100);
    else if (letter === "g") dog.iyi = clamp(dog.iyi + v, 0, 100);
  });
  return [line, out].filter(Boolean).join(" ");
}

// ---- days --------------------------------------------------------------------------------------------------------------------------------------------------
function food(w: World, id: string): string {
  const k = w.player.mah?.kopek,
    q = KMAMA.find(([x]) => x === id);
  if (!k || !q) return "";
  if (!fromPurse(w, q[2], "köpek")) return `${q[1]} ${tl(q[2])}. Cebin boş; ${ad(w)} önce cebine, sonra sana baktı.`;
  k.tur = id;
  k.mama = Math.min(60, k.mama + q[4]);
  if (id === "kemik") k.sev = clamp(k.sev + 3, 0, 100);
  return id === "kemik" ? "Kemik. Üç günlük mama, bir haftalık iş." : "On beş kilo. Taşıyan sendin, sevinen o.";
}
function morning(w: World, q: Quarter, k: Kopek, m: number): void {
  const p = w.player,
    c = kopekOf(w);
  if (away(w)) {
    if (!k.emanet) {
      k.emanet = m;
      if (c) Object.assign(c, { x: c.hx, y: c.hy, path: [], pi: 0, act: "sit", until: m, iz: [] });
    }
    k.sev = clamp(k.sev - 0.25, 0, 100);
    return;
  }
  if (k.emanet) {
    const gone = (m - k.emanet) / DAY;
    delete k.emanet;
    if (gone > 200 && k.sev < 40) {
      w.toast = { text: said(OZANDA.kaldi, ad(w)), tick: w.tick };
      q.kopek = null;
      bump(p, "moral", -5);
      return;
    }
    if (c) yerles(w, c, m);
    if (gone > 2) w.toast = { text: said(OZANDA.iyi, ad(w)), tick: w.tick };
    k.yuru = YURU;
  }
  if (k.mama < 1 && p.routine.on && p.routine.pays) food(w, k.tur);
  if (k.mama >= 1) {
    k.mama--;
    k.iyi = clamp(k.iyi + ((KMAMA.find(([id]) => id === k.tur)?.[3] ?? 0.6) - 0.55) * 1.6, 0, 100);
  } else {
    k.iyi = clamp(k.iyi - 5, 0, 100);
    k.sev = clamp(k.sev - 4, 0, 100);
    text(w, "not", `${ad(w)} boş kabı ağzında getirdi, ayağının dibine bıraktı. Söylenecek başka bir şey kalmamış.`, { kind: "bilgi" });
  }
  // yesterday's walk: whoever lets the days go by takes it round the block morning and evening
  if (p.routine.on && k.yuru < YURU) {
    k.yuru = YURU;
    p.energy = clamp(p.energy - 3, 4, 100);
    bump(p, "saglik", 0.12);
  }
  if (k.yuru < YURU) {
    k.iyi = clamp(k.iyi - 2.5, 0, 100);
    k.sev = clamp(k.sev - 1.5, 0, 100);
    p.closet.kir = clamp(p.closet.kir + 4, 0, 100);
    q.f.havla = (q.f.havla ?? 0) + 1;
  } else {
    k.iyi = clamp(k.iyi + 0.8, 0, 100);
    k.sev = clamp(k.sev + 0.4, 0, 100);
    bump(p, "saglik", 0.1);
    q.f.havla = Math.max(0, (q.f.havla ?? 0) - 1);
  }
  k.yuru = 0;
  if (dayOf(m) - k.asi > 365) k.iyi = clamp(k.iyi - 0.25, 0, 100);
  p.closet.kir = clamp(p.closet.kir + 1, 0, 100);
}
export function kopekMinute(w: World, q: Quarter, m: number): void {
  const p = w.player,
    tod = todOf(m),
    d = dayOf(m),
    k = q.kopek;
  if (!k) {
    if (tod !== hm(19, 10) || w.paper || !unQuiet(w) || d - (q.f.kgeldi ?? -99) < 30 || d - (q.f.kveda ?? -999) < 60) return;
    const id = Object.keys(q.besle ?? {}).find((x) => q.besle![x].filter((z) => d - z <= 14).length >= 5 && w.dogs?.some((c) => c.id === x));
    if (id) ask(w, `kapida:${id}`, "kapida", m, true);
    return;
  }
  if (tod === hm(6, 20)) morning(w, q, k, m);
  if (!q.kopek || w.paper) return;
  const evdeyiz = atHome(w) && !away(w) && !k.emanet;
  // a stove that does not draw: it does not smell of anything, and the dog knows all the same
  if (tod === hm(5, 30) && evdeyiz && sobada(w) < 1 && usesStove(p) && (p.coal ?? 0) > 0 && lodos(w, d - 1) && hash(w.seed, d, 9603) < 0.06) {
    p.sleepUntil = 0;
    bump(p, "saglik", -2);
    k.sev = clamp(k.sev + 8, 0, 100);
    w.toast = { text: said(SOBA, ad(w)), tick: w.tick };
    return;
  }
  if (tod === hm(21, 30) && evdeyiz) {
    k.sev = clamp(k.sev + 0.5, 0, 100);
    bump(p, "moral", 0.5 + k.sev / 60);
    if (d % 8 === 0 && !p.sleepUntil) w.toast = { text: said(one(w, k.sev < 35 ? KAPI_K.az : k.sev < 70 ? KAPI_K.orta : KAPI_K.cok), ad(w)), tick: w.tick };
  }
  if (tod !== hm(20, 35) || k.emanet || !unQuiet(w)) return;
  const age = ageDays(k, m);
  if (age > span(w, k) || (k.iyi <= 0 && age > 2500)) return ask(w, "kveda:", "kveda", m, true);
  if (m < k.next) return;
  k.next = m + (9 + Math.floor(rnd2(w) * 10)) * DAY;
  const mo = dateOf(m).mo,
    fits = (id: string): boolean => (id === "havlama" ? (q.f.havla ?? 0) >= 2 || rnd2(w) < 0.25 : id === "hasta" ? k.iyi < 55 || rnd2(w) < 0.08 : id === "ikisi" ? !!q.kedi && !q.kedi.emanet : id === "basamak" ? age > 3200 : id === "kacti" ? mo === 5 || mo === 12 || mo === 1 || rnd2(w) < 0.2 : true),
    l = HALLER_K.filter((t) => d - (k.had[t.id] ?? -999) > 160 && fits(t.id));
  if (!l.length) return;
  const t = l.find((z) => z.id === "hasta" && k.iyi < 40) ?? one(w, l);
  k.had[t.id] = d;
  ask(w, `kopek:${t.id}`, t.id, m);
}
/** Somebody at the door at night, and gone again (sim/family/house.ts: burglar). */
export const kovdu = (w: World): string => said(BEKCI, kopekOf(w)?.name ?? w.dogs?.[0]?.name ?? "Köpek");

// ---- the page ----------------------------------------------------------------------------------------------------------------------------------------------
export const DOGS = new Set(["kopek"]);
const VET = { asi: 60, bakim: 45 };
const word = (v: number, l: [number, string][]): string => l.find(([at]) => v < at)![1];
export function dogSheet(w: World): Sheet {
  const q = mahOf(w),
    k = q.kopek,
    c = kopekOf(w),
    m = minuteOf(w),
    d = dayOf(m);
  if (!k || !c) {
    const near = Object.entries(q.besle ?? {}).map(([id, l]) => [w.dogs?.find((z) => z.id === id)?.name ?? "", l.filter((z) => d - z <= 14).length] as const).filter(([n, v]) => n && v > 0).sort((a, b) => b[1] - a[1]);
    return {
      title: "Köpek", sub: "Mahallenin üç köpeği var; küpeleri belediyeden, mamaları mahalleden. Aynısını iki haftada beş ayrı gün doyurana bir akşam kapıya gelir. Mama bakkalda.",
      lines: [...near.map(([n, v]): [string, string] => [n, `${v} gün doyurdun`]), ...(q.f.bekci ? [["Kapının önü", "bekçisi var"] as [string, string]] : []), ...((w.player.inv.mama ?? 0) ? [["Cebinde", `${w.player.inv.mama} öğün mama`] as [string, string]] : [])], groups: [],
    };
  }
  const age = ageDays(k, m) / 365;
  return {
    title: c.name, sub: k.emanet ? "Ozan'da. Tasma da onda." : word(k.sev, [[25, "Evde bir köpek var. Köpek de aynı şeyi düşünüyor: evde bir insan var."], [55, "Aranız iyi. Terliğin tekini saklıyor; ötekini sana bırakıyor."], [80, "Kapıdaki sesini tanıyor, merdivendekini de, sokak başındakini de."], [101, "Nereye gidersen orası ev."]]),
    lines: [["Yaşı", `${Math.max(1, Math.floor(age))}`], ["Küpe", KUPE[c.id] ?? "—"], ["Hâli", word(k.iyi, [[25, "kötü"], [50, "keyifsiz"], [75, "iyi"], [101, "turp gibi"]])], ["Kap", k.mama >= 1 ? `${Math.floor(k.mama)} gün yeter` : "boş"], ["Bugün", k.yuru >= YURU ? "gezdi" : `${k.yuru} / ${YURU} dakika gezdi`], ["Aşı", d - k.asi <= 365 ? "tam" : "yok"]],
    groups: [
      { title: "Bakım", note: "Evde yanına gidip gezmeye çıkarırsın; günlük düzen açıkken sabah akşam kendin çıkarmış sayılırsın.", actions: [{ id: "asi", label: `Aşı, küpe, karne · ${tl(VET.asi)}`, off: d - k.asi <= 330 ? "tam" : undefined }, { id: "bakim", label: `Nazlı'da bakım · ${tl(VET.bakim)}`, off: d - (k.had.bakim ?? -999) < 30 ? "daha yeni" : undefined }] },
      { title: "Mama", note: "Günlük düzen açıkken bittikçe aynı cinsten alınır.", actions: KMAMA.map(([id, name, price]) => ({ id: `mama:${id}`, label: `${name} · ${tl(price)}` })) },
    ],
  };
}
export function dogDo(w: World, id: string): string {
  const k = w.player.mah?.kopek,
    d = dayOf(minuteOf(w));
  if (!k) return "";
  if (id.startsWith("mama:")) return food(w, id.slice(5));
  if (id !== "asi" && id !== "bakim") return "";
  if (!fromPurse(w, VET[id], "köpek")) return `${tl(VET[id])} lazım. Nazlı "sonra verirsin" dedi; ${ad(w)} da başını salladı.`;
  if (id === "asi") k.asi = d;
  else k.had.bakim = d;
  k.iyi = clamp(k.iyi + (id === "asi" ? 12 : 8), 0, 100);
  const n = who(w, "nazli");
  if (n) n.rel.player = clamp((n.rel.player ?? 0) + 3, -100, 100);
  return said(one(w, KNAZLI[id]), ad(w));
}
export const dogDates = (w: World): { id: string; m: number; title: string; note: string }[] => {
  const k = w.player.mah?.kopek,
    d = dayOf(minuteOf(w));
  return k && k.asi > 0 && k.asi + 365 - d <= 8 && k.asi + 365 >= d ? [{ id: "kasi", m: (k.asi + 365) * DAY + hm(12, 30), title: `${ad(w)}: aşı günü`, note: "Nazlı'nın cebinde bisküvi var; söyleme" }] : [];
};
export function afterDog(w: World, m: number): void {
  const q = w.player.mah;
  if (q?.f.kveda !== undefined && dayOf(m) - q.f.kveda === 7 && todOf(m) === hm(20, 5)) w.toast = { text: KVEDA_SONRA, tick: w.tick };
}
export const dogFriend = (w: World): boolean => (w.player.mah?.kopek?.sev ?? 0) >= 40 && !w.player.mah?.kopek?.emanet;
