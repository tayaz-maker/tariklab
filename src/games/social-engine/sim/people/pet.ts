// A cat of the street that has been stroked on enough days sits on the mat one evening. Let in, it lives in the flat: it eats what is in the bowl, uses the
// box, grows fond of whoever is there of an evening, scratches the chair, falls ill, is looked after by Müzeyyen Teyze while one is away, grows old, and
// one evening it is the last. The words are in world/people/pet.ts. It comes after the first screen (core/late.ts).
import type { Cat, Quarter, World } from "../../core/types.ts";
import { DAY, dateOf, dayOf, hm, minuteOf, todOf } from "../../core/time.ts";
import { tl } from "../../core/money.ts";
import { hash, hashStr, rint2, rnd2 } from "../../core/rng.ts";
import { DONDU, GELDI, HALLER, KAPI, MAMA, NAZLI, OYUN, VEDA, VEDA_SONRA } from "../../world/people/pet.ts";
import type { Tale } from "../../world/crime/nizam.ts";
import { SPOTS, homeOfTier, homeSpots } from "../../world/district.ts";
import type { Face } from "../work/career.ts";
import type { View as Sheet } from "../money/finance.ts";
import { unQuiet } from "../street/fame.ts";
import { atHome } from "../family/house.ts";
import { findPath } from "../path.ts";
import { dogFriend } from "./kopek.ts";
import { text } from "../phone.ts";
import { fromPurse } from "../money/estate.ts";
import { ask, mahOf, partsOf, type At } from "../street/quarter.ts";
import { bump } from "../stats.ts";
import { clamp, leave, who } from "./told.ts";

export const petOf = (w: World): Cat | null => w.cats.find((c) => c.id === w.player.mah?.kedi?.id) ?? null;
type Kedi = NonNullable<Quarter["kedi"]>;
const one = <T>(w: World, l: readonly T[]): T => l[Math.floor(rnd2(w) * l.length)];
const ageDays = (k: Kedi, m: number): number => k.yas + (m - k.m) / DAY;
/** How long this one lives: fourteen to seventeen years. */
const span = (w: World, k: Kedi): number => (14 + hash(w.seed, hashStr(k.id), 9501) * 3) * 365;

/** One of them has been stroked: on which days is what it goes by (sim/player.ts: pet). */
export function stroked(w: World, c: Cat): void {
  const q = mahOf(w),
    d = dayOf(minuteOf(w));
  q.f[`kedi:${c.id}`] = 1; // for the shelf: which of them know one's hand
  if (q.kedi?.id === c.id) {
    if (q.kedi.had.oksa !== d) {
      q.kedi.had.oksa = d;
      q.kedi.sev = clamp(q.kedi.sev + 1.5, 0, 100);
    }
    return;
  }
  const l = (q.okus[c.id] ??= []);
  if (l.at(-1) !== d) l.push(d);
  while (l.length > 8 || (l.length && d - l[0] > 16)) l.shift();
}
/** Into the flat with it: somewhere between the bed, the chair and the stove. */
export function settle(w: World, c: Cat): void {
  const s = homeSpots(homeOfTier(w.player.home.tier)),
    at = SPOTS[s.seat];
  Object.assign(c, { x: at.x, y: at.y + 0.6, path: [], pi: 0, act: "nap", until: minuteOf(w) + 30 });
}
/** What it does with its hours, indoors. */
export function homeCat(w: World, c: Cat, m: number): void {
  if (c.pi < c.path.length || m < c.until) return;
  const s = homeSpots(homeOfTier(w.player.home.tier)),
    l = [SPOTS[s.seat], SPOTS[s.bed], SPOTS[s.cook]],
    q = l[rint2(w, 0, 2)],
    x = q.x + (rint2(w, 0, 2) - 1) * 0.6,
    y = q.y + 0.7;
  if (Math.hypot(c.x - SPOTS[s.seat].x, c.y - SPOTS[s.seat].y) > 14) return settle(w, c);
  const path = findPath(c.x, c.y, x, y);
  c.act = rint2(w, 0, 2) ? "nap" : "sit";
  c.until = m + rint2(w, 25, 110);
  if (path.length) {
    c.path = path;
    c.pi = 0;
  }
}
const away = (w: World): boolean => ["cezaevi", "tutuklu", "asker", "memleket", "hastane", "nezaret"].includes(w.player.held ?? "");

// ---- something comes up --------------------------------------------------------------------------------------------------------------------------------
export const petTale = (_w: World, at: At): Tale | undefined => {
  const [k, a] = partsOf(at);
  return k === "geldi" ? GELDI : k === "veda" ? VEDA : HALLER.find((t) => t.id === a);
};
export function petFace(w: World, at: At): Face {
  const [k] = partsOf(at),
    n = who(w, "muzeyyen"),
    p = w.player;
  return k === "veda" && n ? { name: "Müzeyyen Teyze", look: n.look } : { name: p.name, look: p.look };
}
export const petFill = (w: World, at: At, t: string): string => {
  const [k, a] = partsOf(at),
    id = k === "geldi" ? a : (w.player.mah?.kedi?.id ?? "");
  return t.replaceAll("{k}", w.cats.find((c) => c.id === id)?.name ?? "Kedi").replaceAll("{sen}", w.player.name);
};
export function petAct(w: World, at: At, way: number, ok: boolean): string {
  const p = w.player,
    q = mahOf(w),
    m = minuteOf(w),
    [k, a] = partsOf(at),
    t = petTale(w, at),
    x = t?.ways[way],
    pet = q.kedi;
  if (!t || !x) return "";
  const said = petFill(w, at, ok ? x[2] : (x[4] ?? x[2]));
  p.career.at = null;
  if (k === "geldi") q.f.geldi = dayOf(m);
  const out = leave(w, (ok ? x[3] : x[5]) ?? "", undefined, (word) => {
    const n = who(w, word);
    if (word === "girdi") {
      const c = w.cats.find((z) => z.id === a);
      if (!c) return;
      q.kedi = { id: a, m, yas: 400 + Math.floor(hash(w.seed, hashStr(a), 9502) * 900), sev: 34, iyi: 78, ac: 20, kum: 10, mama: 2, tur: "ucuz", oyun: 0, asi: -999, had: {}, next: m + 6 * DAY };
      delete q.okus[a];
      settle(w, c);
    } else if (word === "veda") {
      const c = petOf(w);
      if (c) w.cats = w.cats.filter((z) => z !== c);
      q.kedi = null;
      q.f.veda = dayOf(m);
    } else if (word === "komsu") {
      const l = w.npcs.filter((z) => Math.abs(z.rel.player ?? 0) < 24);
      if (l.length) one(w, l).rel.player = 26;
    } else if (n) n.rel.player = clamp((n.rel.player ?? 0) + 6, -100, 100);
  }, (letter, v) => {
    if (!pet) return;
    if (letter === "v") pet.sev = clamp(pet.sev + v, 0, 100);
    else if (letter === "g") pet.iyi = clamp(pet.iyi + v, 0, 100);
  });
  return [said, out].filter(Boolean).join(" ");
}

// ---- days -----------------------------------------------------------------------------------------------------------------------------------------------
function morning(w: World, q: Quarter, k: Kedi, m: number): void {
  const p = w.player,
    d = dayOf(m),
    c = petOf(w);
  if (away(w)) {
    // Müzeyyen Teyze has the key
    if (!k.emanet) {
      k.emanet = m;
      if (c) Object.assign(c, { x: c.hx, y: c.hy, path: [], pi: 0, until: m });
    }
    k.sev = clamp(k.sev - 0.35, 0, 100);
    return;
  }
  if (k.emanet) {
    const gone = (m - k.emanet) / DAY;
    delete k.emanet;
    if (gone > 150 && k.sev < 45) {
      w.toast = { text: DONDU.kaldi.replaceAll("{k}", c?.name ?? "Kedi"), tick: w.tick };
      q.kedi = null;
      bump(p, "moral", -5);
      return;
    }
    if (c) settle(w, c);
    if (gone > 2) w.toast = { text: (gone > 20 ? DONDU.kustu : DONDU.iyi).replaceAll("{k}", c?.name ?? "Kedi"), tick: w.tick };
  }
  // twice a day out of the bowl; whoever lets the days go by keeps it filled
  if (k.mama < 1 && p.routine.on && p.routine.pays) buyFood(w, k.tur);
  if (k.mama >= 1) {
    k.mama--;
    k.ac = clamp(k.ac - 60, 0, 100);
    const good = MAMA.find(([id]) => id === k.tur)?.[3] ?? 0.6;
    k.iyi = clamp(k.iyi + (good - 0.55) * 1.6, 0, 100);
  } else {
    k.ac = 100;
    k.iyi = clamp(k.iyi - 5, 0, 100);
    k.sev = clamp(k.sev - 5, 0, 100);
    text(w, "not", `${c?.name ?? "Kedi"} boş kabın başında oturuyor. Kap da ona bakıyor.`, { kind: "bilgi" });
  }
  k.kum = clamp(k.kum + 17, 0, 100);
  if (k.kum > 60 && p.routine.on) k.kum = 8;
  if (k.kum > 80) {
    bump(p, "moral", -1.2);
    k.sev = clamp(k.sev - 1, 0, 100);
  }
  if (d - k.asi > 365) k.iyi = clamp(k.iyi - 0.25, 0, 100);
  p.closet.kir = clamp(p.closet.kir + 0.8, 0, 100);
}
export function petMinute(w: World, q: Quarter, m: number): void {
  const p = w.player,
    tod = todOf(m),
    d = dayOf(m),
    k = q.kedi;
  if (!k) {
    if (tod !== hm(18, 30) || w.paper || !unQuiet(w) || d - (q.f.geldi ?? -99) < 30 || d - (q.f.veda ?? -999) < 60) return;
    const id = Object.keys(q.okus).find((x) => q.okus[x].filter((z) => d - z <= 14).length >= 5);
    if (id) ask(w, `geldi:${id}`, "geldi", m, true);
    return;
  }
  if (tod === hm(6, 10)) morning(w, q, k, m);
  if (!q.kedi || w.paper) return;
  if (tod === hm(21, 40) && !away(w) && atHome(w)) {
    // somebody was there when the key turned
    k.sev = clamp(k.sev + 0.55, 0, 100);
    bump(p, "moral", 0.4 + k.sev / 60);
    if (d % 9 === 0 && !p.sleepUntil) w.toast = { text: one(w, k.sev < 35 ? KAPI.az : k.sev < 70 ? KAPI.orta : KAPI.cok).replaceAll("{k}", petOf(w)?.name ?? "Kedi"), tick: w.tick };
  }
  if (tod !== hm(20, 50) || k.emanet || !unQuiet(w)) return;
  const age = ageDays(k, m);
  if (age > span(w, k) || (k.iyi <= 0 && age > 3000)) return ask(w, "veda:", "veda", m, true);
  if (m < k.next) return;
  k.next = m + (8 + Math.floor(rnd2(w) * 9)) * DAY;
  const mo = dateOf(m).mo,
    fits = (id: string): boolean => (id === "hasta" ? k.iyi < 55 || rnd2(w) < 0.08 : id === "misafir" ? !!p.house.guest || rnd2(w) < 0.3 : id === "bayram" ? mo === 1 || mo === 5 || mo === 8 : id === "klavye" ? p.house.items.some((i) => i.k === "bilgisayar" || i.k === "dizustu") : id === "yas" ? age > 3300 : id === "tarti" ? k.iyi > 60 && k.mama > 3 : id === "koltuk" ? p.house.items.length > 0 : id === "kayip" ? k.sev > 20 : true),
    l = HALLER.filter((t) => d - (k.had[t.id] ?? -999) > 160 && fits(t.id));
  if (!l.length) return;
  const sick = l.find((t) => t.id === "hasta" && k.iyi < 40) ?? one(w, l);
  k.had[sick.id] = d;
  ask(w, `hal:${sick.id}`, sick.id, m);
}

// ---- the page -------------------------------------------------------------------------------------------------------------------------------------------
export const PETS = new Set(["kedi"]);
const VET = { asi: 45, bakim: 38 };
function buyFood(w: World, id: string): string {
  const k = w.player.mah?.kedi,
    q = MAMA.find(([x]) => x === id);
  if (!k || !q) return "";
  if (!fromPurse(w, q[2], "kedi")) return `${q[1]} ${tl(q[2])}. Cebin boş; kedi bunu anlamaz, anlamak da istemez.`;
  k.tur = id;
  k.mama = Math.min(40, k.mama + (id === "ciger" ? 3 : 14));
  if (id === "ciger") k.sev = clamp(k.sev + 3, 0, 100);
  return id === "ciger" ? "Ciğer. Bir haftalık sevgi, üç günlük mama." : "Paketi dolaba koydun. Dolabın önünde oturuyor artık.";
}
const word = (v: number, l: [number, string][]): string => l.find(([at]) => v < at)![1];
export function petSheet(w: World): Sheet {
  const q = mahOf(w),
    k = q.kedi,
    c = petOf(w),
    m = minuteOf(w),
    d = dayOf(m);
  if (!k || !c) {
    const near = Object.entries(q.okus).map(([id, l]) => [w.cats.find((z) => z.id === id)?.name ?? "", l.filter((z) => d - z <= 14).length] as const).filter(([n, v]) => n && v > 1).sort((a, b) => b[1] - a[1]);
    return { title: "Kedi", sub: "Sahiplenilmez; sahiplenir. Aynı kediyi iki haftada beş ayrı gün sevene bir akşam kapıya gelir.", lines: near.map(([n, v]): [string, string] => [n, `${v} gün sevdin`]), groups: [] };
  }
  const age = ageDays(k, m) / 365;
  return {
    title: c.name, sub: k.emanet ? "Müzeyyen Teyze'de. Anahtar da onda." : word(k.sev, [[20, "Seninle aynı evde oturuyor; aynı cümlede değil."], [45, "Aranız iyi. O öyle demiyor ama aynı odada uyuyor."], [75, "Seni bekliyor. Bekler gibi yapmadan."], [101, "Seni kendi kedisi sanıyor."]]),
    lines: [["Yaşı", `${Math.max(1, Math.floor(age))}`], ["Hâli", word(k.iyi, [[25, "kötü"], [50, "keyifsiz"], [75, "iyi"], [101, "turp gibi"]])], ["Kap", k.mama >= 1 ? `${Math.floor(k.mama)} gün yeter` : "boş"], ["Kum", word(k.kum, [[35, "temiz"], [70, "idare eder"], [101, "konuşuyor"]])], ["Aşı", d - k.asi > 365 ? "günü geçti" : "tamam"]],
    groups: [
      { title: "Bakım", actions: [{ id: "oyna", label: "Oyna · yarım saat", off: k.oyun === d ? "bugün oynadınız" : !atHome(w) ? "evde" : undefined }, { id: "kum", label: "Kumu değiştir", off: k.kum < 12 ? "temiz" : undefined }, { id: "asi", label: `Nazlı'yı çağır, aşı · ${tl(VET.asi)}`, off: d - k.asi <= 365 ? "tamam" : undefined }, { id: "bakim", label: `Tırnak, kulak, diş · ${tl(VET.bakim)}`, off: d - (k.had.bakim ?? -99) < 60 ? "yakında oldu" : undefined }] },
      { title: "Mama", note: "Günlük düzen açıkken bittikçe aynı cinsten alınır, kum da değişir.", actions: MAMA.map(([id, ad, fiyat]) => ({ id: `mama:${id}`, label: `${ad} · ${tl(fiyat)}` })) },
    ],
  };
}
export function petDo(w: World, id: string): string {
  const p = w.player,
    k = p.mah?.kedi,
    m = minuteOf(w),
    d = dayOf(m),
    name = petOf(w)?.name ?? "Kedi";
  if (!k) return "";
  if (id.startsWith("mama:")) return buyFood(w, id.slice(5));
  if (id === "kum") {
    k.kum = 4;
    k.sev = clamp(k.sev + 1, 0, 100);
    return `Kumu değiştirdin. ${name} iki saniye sonra ilk imzayı attı.`;
  }
  if (id === "oyna") {
    if (k.oyun === d || !atHome(w)) return "";
    k.oyun = d;
    k.sev = clamp(k.sev + 4, 0, 100);
    k.iyi = clamp(k.iyi + 1.2, 0, 100);
    p.energy = clamp(p.energy - 3, 4, 100);
    bump(p, "moral", 3);
    return one(w, OYUN);
  }
  if (id === "asi" || id === "bakim") {
    if (!fromPurse(w, VET[id], "kedi")) return `${tl(VET[id])} lazım. Nazlı "sonra verirsin" dedi, sen "sonra çağırırım" dedin.`;
    if (id === "asi") k.asi = d;
    else k.had.bakim = d;
    k.iyi = clamp(k.iyi + (id === "asi" ? 12 : 8), 0, 100);
    k.sev = clamp(k.sev - 2, 0, 100);
    const n = who(w, "nazli");
    if (n) n.rel.player = clamp((n.rel.player ?? 0) + 3, -100, 100);
    return one(w, NAZLI[id]).replaceAll("{k}", name);
  }
  return "";
}
export const petDates = (w: World): { id: string; m: number; title: string; note: string }[] => {
  const k = w.player.mah?.kedi,
    d = dayOf(minuteOf(w));
  return k && k.asi > 0 && k.asi + 365 - d <= 8 && k.asi + 365 >= d ? [{ id: "asi", m: (k.asi + 365) * DAY + hm(12), title: `${petOf(w)?.name ?? "Kedi"}: aşı günü`, note: "Nazlı'ya haber ver; ona değil" }] : [];
};
/** Said a week after the last evening. */
export function afterPet(w: World, m: number): void {
  const q = w.player.mah;
  if (q?.f.veda !== undefined && dayOf(m) - q.f.veda === 7 && todOf(m) === hm(20)) w.toast = { text: VEDA_SONRA, tick: w.tick };
}
/** Whether there is somebody at home who is glad of one: then an evening alone is not one (sim/body/habit.ts: halt). */
export const companion = (w: World): boolean => ((w.player.mah?.kedi?.sev ?? 0) >= 40 && !w.player.mah?.kedi?.emanet) || dogFriend(w);
