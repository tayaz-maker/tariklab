// Twelve who have read themselves somewhere (world/people/edebiyat.ts), and what they make of a street that is already full: they come one after the other in the first
// weeks, each has a place for each hour, a way of talking, five things they keep of the player and five steps of closeness; two of them who meet talk to each
// other whether anybody is there or not; and each wants something (world/people/edebgorev.ts) that can be done in more ways than one, or left. How it ends goes round:
// in a day to those who are bound to them, in three to those people's friends, twice as fast and a little wrong by Naile; and at night on 97.7, with other names.
// What they keep quiet about is with everybody else's secrets (sim/people/secret.ts), what they remember with everybody else's memories (sim/people/memory.ts).
// It comes after the first screen (core/late.ts).
import type { Career, Chat, ConvoOpt, Edeb, Job, Npc, World } from "../../core/types.ts";
import { DAY, clockText, dateText, dayOf, dowOf, hm, minuteOf, todOf } from "../../core/time.ts";
import { hash, hashStr, rnd2 } from "../../core/rng.ts";
import { tl } from "../../core/money.ts";
import { evdeKal } from "../../core/genelge.ts";
import { GANGWAY, isSheltered, roomAt } from "../../world/district.ts";
import { EDEBIYAT, PEOPLE } from "../../world/people.ts";
import { OWN } from "../../world/lines.ts";
import { BOZUK, IKILI, KARTLAR, NAILE, type Ani, type Kart } from "../../world/people/edebiyat.ts";
import {
  ARAYA, ATASOZU, BULUS, CAGIR, DUYULAN, EDEB, GELIS, GOREVLER, HAK, IZLER, KACTI, KALDIRIM, KAPANDI, KAPILAR, MASAL, RADYO, RADYO_SOZ, SONRA, SOR, SUSTU, YOLDA,
} from "../../world/people/edebgorev.ts";
import type { Tale } from "../../world/crime/nizam.ts";
import type { Sahne } from "../../world/play/oyun.ts";
import { makeNpc } from "../create.ts";
import { unOf } from "../street/fame.ts";
import { kaleciSoz } from "./cakisma.ts";
import { conkOptions, conkRadyo, conkSay } from "./conk.ts";
import type { View as Sheet } from "../money/finance.ts";
import { hear, ogren, rumour } from "./gossip.ts";
import { atHome } from "../family/house.ts";
import { heart, remember } from "./memory.ts";
import { isRaining, moving, postAt, release, say, till, visible } from "./npc.ts";
import { text } from "../phone.ts";
import { train } from "../rpg.ts";
import { sirOf } from "./secret.ts";
import { pocket } from "../crime/shade.ts";
import { bump, unwind } from "../stats.ts";
import { clamp, leave, nightOf, up, who } from "./told.ts";
import { hold } from "../body/vice.ts";

type At = NonNullable<Career["at"]>;
type Kapi = { m: number; x: number; y: number; name: string; label: string };
export const emptyEdeb = (from: number): Edeb => ({ from, k: {}, g: {}, haber: [], gece: 0, dinledi: -9, tekrar: -9, f: {} });
export const edebOf = (w: World): Edeb => (w.player.edeb ??= emptyEdeb(dayOf(minuteOf(w))));
/** The card of one of the twelve; nothing for anybody else, nor for whoever has moved in behind the same bell since. */
export const kart = (n: Npc | undefined): Kart | undefined => (n && !n.gen ? KARTLAR[n.id] : undefined);
const kOf = (e: Edeb, id: string): Edeb["k"][string] => (e.k[id] ??= { son: 0, ara: -9, yer: -1, ani: 0, kat: 0 });
/** How it ended with somebody: "" while it has not. */
export const sonu = (w: World, id: string): string => {
  const s = w.player.edeb?.g[id]?.s ?? "";
  return s.startsWith("son:") ? s.slice(4) : "";
};
const acik = (e: Edeb): number => Object.values(e.g).filter((g) => !g.s.startsWith("son:")).length;
/** No more than this many things of theirs go on at once. */
export const EN_COK = 3;
const bos = (w: World): boolean => {
  const p = w.player;
  return !p.career.at && !p.held && !p.sleepUntil && !w.convo && !w.fight && !w.chase && !p.ride && p.on === null && !p.opening?.at && !w.over && !w.paper && p.gezi?.plan?.st !== "icinde";
};
const sor = (w: World, id: string): void => void (w.player.career.at = { k: "dis", id: `edeb:${id}`, m: minuteOf(w), what: "edeb", step: 0 });
const geldi = (e: Edeb, id: string, d: number): number => d - (e.f[`geldi:${id}`] ?? d);
const near = (w: World, x: number, y: number): number => Math.hypot(w.player.x - x, w.player.y - y);

// ---- they come --------------------------------------------------------------------------------------------------------------------------------------------------------
const VAPURLA = new Set(["kihano", "sadik", "bodrumlu"]);
/** Somebody new, whose luck is their own (sim/engine.ts): nothing that was going to happen to the others changes because they are here. */
export function yerles(w: World, id: string): Npc {
  const keep = w.rng,
    c = KARTLAR[id],
    e = edebOf(w),
    m = minuteOf(w);
  w.rng = Math.floor(hash(w.seed, hashStr(id), 6101) * 4294967295) >>> 0;
  const n = makeNpc(w, PEOPLE.find((q) => q.id === id)!);
  n.rg = w.rng;
  w.rng = keep;
  n.act = till("idle", m + 1);
  if (VAPURLA.has(id)) {
    n.hidden = null;
    [n.x, n.y] = [GANGWAY[0] - (id === "sadik" ? 0.8 : 0), GANGWAY[1]];
  }
  for (const o of w.npcs) if (c.bag.includes(o.id) || kart(o)?.bag.includes(id)) {
    const v = [id, o.id].sort().join("|") === "pertan|rasit" ? -6 : 34 + Math.round(hash(hashStr(id), hashStr(o.id), 6103) * 30);
    n.rel[o.id] = o.rel[id] = v;
  }
  w.npcs.push(n);
  kOf(e, id);
  e.f[`geldi:${id}`] = dayOf(m);
  return n;
}
function gelenler(w: World, e: Edeb, m: number): void {
  let k = 0;
  for (const id of EDEBIYAT) {
    if (k >= 2 || dayOf(m) < e.from + KARTLAR[id].gun || who(w, id)) continue;
    yerles(w, id);
    say(w, m, GELIS[id]);
    k++;
  }
}

// ---- where they are ------------------------------------------------------------------------------------------------------------------------------------------------------
/** Whom the rain does not keep in. */
const ISLAK = new Set(["kihano", "rasit", "sahin"]);
/** Places nobody goes to any more once it is over. */
const BITINCE: Record<string, number> = { rasit: 1, celil: 0, pertan: 1 };
/** A table whose keys are two of them ("a|b"), taken apart once: this is looked through every minute. The number is what a shared place is kept under. */
type Ikili = [key: string, a: string, b: string, i: number];
const ikiser = (t: Record<string, unknown>): Ikili[] => Object.keys(t).map((k, i) => [k, ...(k.split("|") as [string, string]), 101 + i]);
let bulusur: Map<string, Ikili[]> | undefined, konusur: Ikili[] | undefined;
/** Only the appointments somebody can attend, in the same order and with the original numbers. */
function meetings(): Map<string, Ikili[]> {
  const byId = new Map<string, Ikili[]>();
  for (const entry of ikiser(BULUS)) for (const id of [entry[1], entry[2]]) {
    if (!byId.has(id)) byId.set(id, []);
    byId.get(id)!.push(entry);
  }
  return byId;
}
/** Where somebody of the twelve is to be at a minute of the day, if anywhere: which place it is (their own first, then those shared with somebody), until when. */
export function yeri(w: World, id: string, dow: number, tod: number): { i: number; x: number; y: number; from: number; to: number; ne: string } | null {
  bulusur ??= meetings();
  for (const [key, a, b, i] of bulusur.get(id) ?? []) {
    const q = BULUS[key];
    if (!(q[0] & (1 << dow)) || tod >= q[1] + q[2] || tod < q[1] - 50 || !who(w, a) || !who(w, b)) continue;
    return { i, x: q[3] + (b === id ? 0.95 : 0), y: q[4], from: q[1], to: q[1] + q[2], ne: "biriyle konuşuyor" };
  }
  const l = KARTLAR[id].yer;
  for (let j = 0; j < l.length; j++) {
    const [days, from, to, x, y, ne] = l[j],
      gece = from >= DAY && tod < 400,
      t = gece ? tod + DAY : tod;
    if (!(days & (1 << (gece ? (dow + 6) % 7 : dow))) || t >= to || t < from - 50 || (BITINCE[id] === j && sonu(w, id))) continue;
    return { i: j, x, y, from, to, ne };
  }
  return null;
}
function program(w: World, e: Edeb, n: Npc, m: number, tod: number): void {
  if (n.hidden === "away" || moving(n)) return;
  const q = yeri(w, n.id, dowOf(m), tod);
  if (!q) return;
  const k = kOf(e, n.id),
    key = (dayOf(m) - (q.from >= DAY && tod < 400 ? 1 : 0)) * 200 + q.i;
  if (k.yer === key) return;
  const t = q.from >= DAY && tod < 400 ? tod + DAY : tod,
    yol = Math.min(48, (Math.abs(n.x - q.x) + Math.abs(n.y - q.y)) / 1.6 + 2);
  if (t < q.from - yol || t > q.to - 8 || (isRaining(w, m) && !isSheltered(q.x, q.y) && !ISLAK.has(n.id))) return;
  if (postAt(w, n, q.x, q.y, Math.round(q.to - Math.max(t + yol, q.from)))) k.yer = key;
}
/** What somebody is doing there, for whoever asks or rings. */
export function yerSoz(w: World, n: Npc): string {
  const m = minuteOf(w),
    q = kart(n) && n.act.type === "nobet" ? yeri(w, n.id, dowOf(m), todOf(m)) : null;
  return q?.ne ?? "";
}

// ---- two of them -----------------------------------------------------------------------------------------------------------------------------------------------------------
/** Minutes for each line of it (render/renderer.ts). */
export const SATIR = 3.4;
export const ikiliLines = (ch: Chat): string[] => IKILI[`${ch.a}|${ch.b}`]?.[ch.iki ?? 0] ?? [];
function ikililer(w: World, e: Edeb, m: number): void {
  const d = dayOf(m);
  konusur ??= ikiser(IKILI);
  // Build the cast once per round, never retaining anyone across moves or a reload.
  const here = new Map<string, Npc>();
  for (const n of w.npcs) if (visible(n) && !moving(n) && kart(n)) here.set(n.id, n);
  if (here.size < 2) return;
  for (const [key, x, y] of konusur) {
    const a = here.get(x), b = here.get(y);
    if (!a || !b || e.f[`iki:${key}`] === d) continue;
    if ((a.x - b.x) ** 2 + (a.y - b.y) ** 2 > 4.4 || roomAt(Math.floor(a.x), Math.floor(a.y)) !== roomAt(Math.floor(b.x), Math.floor(b.y))) continue;
    if (w.chats.some((c) => a.id === c.a || b.id === c.a || a.id === c.b || b.id === c.b) || w.convo?.npc === a.id || w.convo?.npc === b.id) continue;
    const l = IKILI[key],
      n = (e.f[`ikn:${key}`] = (e.f[`ikn:${key}`] ?? -1) + 1);
    e.f[`iki:${key}`] = d;
    w.chats.push({ a: a.id, b: b.id, start: m, until: m + Math.ceil(l[n % l.length].length * SATIR) + 1, seed: Math.floor(hash(w.seed, m, 6107) * 1e6), topic: 0, iki: n % l.length });
    for (const [p, q] of [[a, b], [b, a]]) {
      const far = Math.hypot(q.x - p.x, q.y - p.y) || 1;
      p.fx = (q.x - p.x) / far;
      p.fy = (q.y - p.y) / far;
    }
  }
}
/** Whom they have just been talking to, where the player stood near enough to say something about it. */
function demin(w: World, n: Npc): { key: string; o: Npc } | null {
  const e = w.player.edeb,
    m = minuteOf(w);
  if (!e || !kart(n)) return null;
  for (const key in IKILI) {
    const [a, b] = key.split("|"),
      o = who(w, a === n.id ? b : a);
    if ((a !== n.id && b !== n.id) || !o || e.f[`iki:${key}`] !== dayOf(m) || e.f[`ara:${key}`] === dayOf(m)) continue;
    if (Math.hypot(o.x - n.x, o.y - n.y) < 3.2 && visible(o)) return { key, o };
  }
  return null;
}

// ---- how they talk ----------------------------------------------------------------------------------------------------------------------------------------------------------
export const basamak = (v: number): number => (v >= 80 ? 4 : v >= 60 ? 3 : v >= 40 ? 2 : v >= 20 ? 1 : 0);
/** One of a few, and never the one that was said last. */
function sec(w: World, e: Edeb, id: string, list: string[]): string {
  const k = kOf(e, id),
    l = list.filter((t) => hashStr(t) !== k.son),
    t = (l.length ? l : list)[Math.floor(rnd2(w) * (l.length || list.length))];
  k.son = hashStr(t);
  return t;
}
/** What one of the twelve says when asked how things are; or what somebody else says of one of them. "" is for the usual. */
export function edebSoz(w: World, n: Npc): string {
  const c = kart(n);
  if (!c) return kaleciSoz(w, n) || baskasi(w, n);
  const e = edebOf(w),
    m = minuteOf(w),
    tod = todOf(m),
    r = n.rel.player ?? 0,
    son = SONRA[`${n.id}:${sonu(w, n.id)}`] ?? [];
  if (r <= -8 || heart(n, m) <= -5) return sec(w, e, n.id, c.kizgin);
  if (n.id === "kihano" && (e.f.kustu ?? -1) >= dayOf(m)) return sec(w, e, n.id, c.kizgin);
  if ((tod >= hm(22) || tod < hm(5)) && rnd2(w) < 0.4 && hashStr(c.gece) !== kOf(e, n.id).son) return sec(w, e, n.id, [c.gece]);
  if (son.length && rnd2(w) < 0.6) return sec(w, e, n.id, son);
  // a changed man does not say what he used to say
  if (n.id === "kihano" && sonu(w, "kihano") === "akil") return sec(w, e, n.id, son);
  return sec(w, e, n.id, r >= 40 && rnd2(w) < 0.4 ? c.guven : OWN[n.id]);
}
let laflar: Record<string, [string, string][]> | null = null;
function baskasi(w: World, n: Npc): string {
  if (!laflar) {
    laflar = {};
    for (const id of EDEBIYAT) for (const [by, t] of KARTLAR[id].hakkinda) (laflar[by] ??= []).push([id, t]);
  }
  const l = (laflar[n.id] ?? []).filter(([id]) => kart(who(w, id)));
  return l.length && !n.gen && rnd2(w) < 0.24 ? l[Math.floor(rnd2(w) * l.length)][1] : "";
}
/** Which of their five words for what they keep goes with which memory (sim/people/memory.ts). */
const ANI: Record<string, Ani> = {
  yardim: "yardim", borc: "yardim", dilek: "yardim", buldu: "yardim", baristirdi: "yardim", tuttu: "yardim", sirt: "yardim", affetti: "yardim", aradigi: "hediye", misafir: "hediye", hediye: "hediye",
  ekti: "tutmadi", odemedi: "tutmadi", cagrilmadi: "tutmadi", kazik: "yalan", dedikodu: "yalan", yalan: "yalan", hayir: "hayir",
};
/** What they begin with: on the first day a sentence of their own; later on the last thing they keep of the player, once; and what has changed between the two. */
export function edebSelam(w: World, n: Npc, first: boolean, text0: string): string {
  const c = kart(n);
  if (!c) return text0;
  const e = edebOf(w),
    k = kOf(e, n.id),
    m = minuteOf(w),
    r = n.rel.player ?? 0;
  if (first) return c.tanis;
  let out = text0;
  const yeni = (n.mem ?? []).filter((q) => q.m > k.ani && dayOf(q.m) < dayOf(m) && ANI[q.k]).sort((a, b) => b.m - a.m)[0];
  if (yeni) {
    k.ani = yeni.m;
    out = `${c.ani[ANI[yeni.k]]}`;
  }
  const kat = basamak(r),
    un = unOf(w);
  if (kat > k.kat && kat >= 2) out += ` (${EDEB.oldu[kat]})`;
  k.kat = kat;
  // what nobody is to know is told by themselves, and only to a confidant
  if (r >= 60 && !un.sir.some((s) => s.id === n.id && s.st === 2) && sirOf(n.id)) {
    un.sir = un.sir.filter((s) => s.id !== n.id);
    un.sir.push({ id: n.id, m, st: 2, bilir: 1 });
    while (un.sir.length > 14) un.sir.shift();
    n.rel.player = clamp(r + 4, -100, 100);
    return `${out} ${EDEB.anlatti} ${sirOf(n.id)!.yuz}`;
  }
  return out;
}
/** Something Naile has heard: sooner than anybody, and a little off. */
export function edebHaber(w: World, n: Npc, said: string): string {
  if (n.id !== "naile" || !kart(n)) return said;
  const [from, to] = BOZUK[Math.floor(rnd2(w) * BOZUK.length)];
  return `${NAILE}${said.replace(from, to)}`;
}
/** With every half loaf a proverb. */
export const edebSatis = (w: World, n: Npc, id: string): string => (id === "kofte" && kart(n) ? ` "${sec(w, edebOf(w), n.id, ATASOZU)}"` : "");

// ---- what can be said to them ----------------------------------------------------------------------------------------------------------------------------------------------
/** What is to be asked of whom just now: which person's matter, which step. */
export function sorulur(w: World, n: Npc): string {
  const e = w.player.edeb,
    m = minuteOf(w),
    tod = todOf(m);
  if (!e || n.gen) return "";
  if (n.id === "meltem") return e.g.merve?.s === "zarf" && m >= e.g.merve.m ? "merve:zarf" : "";
  const g = e.g[n.id],
    s = g?.s ?? "";
  if (!kart(n) || !SOR[`${n.id}:${s}`] || m < g.m || s === "zarf") return "";
  // some of it has an hour of its own
  if (n.id === "bodrumlu" && (dowOf(m) > 4 || tod < hm(17, 45) || tod > hm(18, 45))) return "";
  if (n.id === "pertan" && (tod < hm(19, 20) || tod > hm(20, 55))) return "";
  if (n.id === "celil" && tod < hm(22) && tod > hm(1, 30)) return "";
  return `${n.id}:${s}`;
}
export function edebOptions(w: World, n: Npc): ConvoOpt[] {
  const e = w.player.edeb,
    out: ConvoOpt[] = [],
    m = minuteOf(w),
    d = dayOf(m);
  if (!e) return out;
  const q = sorulur(w, n);
  if (q) out.push({ id: `edeb:sor:${q}`, label: SOR[q] });
  out.push(...conkOptions(w, n));
  if (!kart(n)) return out;
  const iki = demin(w, n);
  if (iki) for (const [k, l] of ARAYA) out.push({ id: `edeb:araya:${k}`, label: l });
  if (n.id === "sehrazat" && e.gece > 0 && e.gece < MASAL.length && e.tekrar !== d && e.dinledi !== nightOf(m) && nightOf(m) - e.dinledi > 1) out.push({ id: "edeb:masal", label: RADYO_SOZ.tekrar });
  if ((n.rel.player ?? 0) >= 40 && heart(n, m) > -4 && d - (e.f[`hak:${n.id}`] ?? -99) >= 21 && !(n.id === "merve" && !kotuLaf(w).length)) out.push({ id: "edeb:hak", label: HAK[n.id][0] });
  return out;
}
const kotuLaf = (w: World): World["talk"]["list"] => w.talk.list.filter((r) => r.who === "sen" && r.v < 0);
export function edebSay(w: World, n: Npc, opt: string): string {
  const e = edebOf(w),
    p = w.player,
    m = minuteOf(w),
    [, k, a, b] = opt.split(":");
  if (k === "sor") {
    // the page of it takes the place of the talk
    w.convo = null;
    sor(w, `${a}:${b}`);
    return "";
  }
  if (k === "conk") return conkSay(w, n, a);
  if (k === "araya") {
    const q = demin(w, n);
    if (!q) return "";
    e.f[`ara:${q.key}`] = dayOf(m);
    const by = (o: Npc, v: number): void => void (o.rel.player = clamp((o.rel.player ?? 0) + v, -100, 100));
    by(n, a === "hak" ? 4 : a === "o" ? -2 : 1);
    by(q.o, a === "hak" ? -3 : a === "o" ? 4 : 1);
    return ARAYA.find((x) => x[0] === a)?.[2] ?? "";
  }
  if (k === "masal") {
    e.tekrar = dayOf(m);
    bump(p, "moral", 3);
    return `${RADYO_SOZ.anlatti} ${MASAL[Math.min(MASAL.length - 1, e.gece++)]}`;
  }
  if (k !== "hak" || !HAK[n.id]) return "";
  e.f[`hak:${n.id}`] = dayOf(m);
  let more = "";
  leave(w, HAK[n.id][2], n, (word) => {
    if (word === "kitap") p.inv.kitap = (p.inv.kitap ?? 0) + 1;
    else if (word === "ders") train(w, "zihin", 14);
    else if (word === "laf") w.talk.list = w.talk.list.filter((r) => !kotuLaf(w).includes(r));
    else if (word === "haber") more = [hear(w, n), hear(w, n)].filter(Boolean).map((t) => ` ${t}`).join("");
  });
  return `${HAK[n.id][1]}${more}`;
}

// ---- the page of what they want (sim/play/dis.ts) -------------------------------------------------------------------------------------------------------------------------------
const parts = (at: At): [string, string] => {
  const [, a = "", b = ""] = at.id.split(":");
  return [a, b];
};
export function edebSahne(w: World, id: string): Sahne | undefined {
  const [a, b] = id.split(":");
  if (id === "pertan:ucuncu" && ["itiraf", "iade", "ihbar", "bekler"].includes(sonu(w, "rasit"))) return KAPANDI;
  return GOREVLER[a]?.adim[b];
}
/** Whose face is beside it: whoever is talking, which is not always whoever it is about. */
export const edebKim = (w: World, at: At): Npc | undefined => {
  const [a, b] = parts(at);
  return who(w, b === "zarf" ? "meltem" : b === "soru" ? "kenan" : b === "tas" ? "" : b === "hesap" ? "celil" : a);
};
/** Somebody close, whom something written in anger was about. */
const yakini = (w: World): string => [...w.npcs].filter((n) => !kart(n) && n.age >= 18 && w.player.met[n.id]).sort((a, b) => (b.rel.player ?? 0) - (a.rel.player ?? 0) || (a.id < b.id ? -1 : 1))[0]?.title ?? "Rıza Usta";
export function edebTale(w: World, at: At): Tale | undefined {
  const [a, b] = parts(at),
    s = edebSahne(w, `${a}:${b}`),
    e = edebOf(w);
  if (!s) return undefined;
  const fill = (t: string): string =>
    t.replaceAll("{ipucu}", IZLER[Math.floor(hash(w.seed, 6111) * IZLER.length)]).replaceAll("{son}", KALDIRIM[(e.g.bodrumlu?.n ?? 0) >= 2 ? "omuz" : "dans"]).replaceAll("{kim}", yakini(w));
  return { id: `${a}:${b}`, text: fill(s.t), ways: s.ways.map((q) => [q[0], q[1], fill(q[2]), q[3], ...(q[4] ? [fill(q[4]), q[5] ?? ""] : [])]) } as Tale;
}
export const edebBaslik = (at: At): string => GOREVLER[parts(at)[0]]?.ad ?? EDEB.baslik;

/** It is over: it goes round, whoever it was about keeps it, and the radio has something to tell. */
function bitir(w: World, id: string, end: string, v: number): void {
  const e = edebOf(w),
    m = minuteOf(w),
    n = who(w, id),
    t = DUYULAN[`${id}:${end}`];
  e.g[id] = { ...(e.g[id] ?? { n: 0, f: [] }), s: `son:${end}`, m };
  if (n) remember(w, n, v > 0 ? "yardim" : v < 0 ? "yalan" : "hayir", v || -2);
  const r = t ? rumour(w, `edeb:${id}:${end}`, id, t, v >= 0 ? 4 : -4, [id]) : null;
  if (r) e.haber.push({ r: r.id, m, k: id });
  w.player.done.edeb = (w.player.done.edeb ?? 0) + 1;
}
const kur = (w: World, id: string, s: string, m = minuteOf(w)): void => {
  const g = (edebOf(w).g[id] ??= { s, m, n: 0, f: [] });
  g.s = s;
  g.m = m;
};
/** The next day that is one of `dows`, at an hour, not before tomorrow. */
function gelecek(m: number, dows: number[], at: number): number {
  let d = dayOf(m) + 1;
  while (!dows.includes(dowOf(d * DAY)) || evdeKal(d * DAY + at)) d++;
  return d * DAY + at;
}
/** Somebody is away for a while, across the water, and comes back by the ferry (sim/street/ferry.ts). */
function gider(w: World, n: Npc | undefined, days: number): void {
  if (!n) return;
  if (w.convo?.npc === n.id) w.convo = null;
  release(w, n);
  w.chats = w.chats.filter((c) => c.a !== n.id && c.b !== n.id);
  Object.assign(n, { hidden: "away", path: [], pi: 0, goal: null, tram: null, act: till("away", minuteOf(w) + days * DAY) });
}
const IS: Record<string, Job> = {
  sahaf: { kind: "hidden", label: "sahaf çırağı", door: [17, 9], place: "sahaf", start: hm(12), end: hm(18), days: 63 },
  hoca: { kind: "hidden", label: "kütüphanede hoca", door: [98, 9], place: "muhtar", start: hm(13), end: hm(18), days: 31 },
  marangoz: { kind: "hidden", label: "marangoz", door: [119, 9], place: "han", start: hm(9), end: hm(17, 30), days: 63 },
};
/** One answer, while what comes of it is being seen to. */
interface Is {
  w: World;
  e: Edeb;
  m: number;
  d: number;
  /** The step it was asked at, whoever it is about, and what is going on with them. */
  b: string;
  n: Npc | undefined;
  g: Edeb["g"][string];
  /** Everything this answer leaves, in the small letters of world/crime/nizam.ts. */
  fx: string;
  more: string;
  next: string;
  hours: number;
}
/** The morning (or another hour) so many days on. */
const sonraki = (z: Is, days: number, at = hm(8)): number => (z.d + days) * DAY + at;
const gun = (m: number): string => ` ${up(dateText(m, false))}, ${clockText(m)}`;
/** What Meltem makes of it: it was her sentence. */
function meltemAna(w: World, v: number): void {
  const h = who(w, "meltem");
  if (!h) return;
  h.rel.player = clamp((h.rel.player ?? 0) + v, -100, 100);
  if (v > 0) remember(w, h, "yardim", 6);
}
/** By whom, by which word: what a word of theirs does. */
const SONUC: Record<string, (z: Is, word: string) => void> = {
  kihano(z, word) {
    if (word === "sus") {
      bitir(z.w, "kihano", "sus", 0);
      z.e.f["sustu:kihano:sus"] = z.d + 5;
    } else if (word === "sefer") {
      kur(z.w, "kihano", "!sefer", gelecek(z.m, [5], 450));
      z.more = `${gun(z.g.m)}, iskele.`;
    } else if (word === "dost" || word === "akil" || word === "oyun") {
      bitir(z.w, "kihano", word, word === "akil" ? 0 : 6);
      z.hours = 5;
    }
  },
  sadik(z, word) {
    if (word === "sus") {
      bitir(z.w, "sadik", "sus", 0);
      z.e.f["sustu:sadik:sus"] = z.d + 2;
    } else if (word === "muhtar") {
      kur(z.w, "sadik", "!dava", gelecek(z.m, [0, 1, 2, 3, 4], hm(11)));
      z.more = `${gun(z.g.m)}, muhtarlık.`;
    } else if (word === "iyi" || word === "orta") {
      kur(z.w, "sadik", "bufe", sonraki(z, 5));
      z.hours = 1;
    } else if (word === "seyyar") bitir(z.w, "sadik", word, -3);
    else if (word === "bufe") {
      bitir(z.w, "sadik", word, 7);
      z.e.f.bufe = 1;
    } else if (word === "kustu") {
      const k = who(z.w, "kihano");
      z.e.f.kustu = z.d + 2;
      if (k) k.rel.player = clamp((k.rel.player ?? 0) - 6, -100, 100);
    }
  },
  sahin(z, word) {
    if (word === "bildin") return;
    if (word === "kapi") {
      kur(z.w, "sahin", "kapi");
      z.next = "sahin:kapi";
      return;
    }
    bitir(z.w, "sahin", word, word === "ikna" ? 7 : word === "delil" ? 5 : 3);
    z.hours = 1;
  },
  vedat(z, word) {
    if (word === "hayir") {
      bitir(z.w, "vedat", word, 0);
      z.e.f["sustu:vedat:hayir"] = z.d + 1;
    } else if (word === "gitti") {
      // until four in the morning, whenever it began
      const tod = todOf(z.m);
      z.hours = Math.max(1, (hm(4) + (tod > hm(12) ? DAY - tod : -tod)) / 60);
      kur(z.w, "vedat", "rapor", sonraki(z, tod > hm(12) ? 1 : 0));
    } else if (word === "biliyor") {
      bitir(z.w, "vedat", "bitti", z.fx.includes("!yayildi") ? 2 : 6);
      tasiAc(z.w, z.m);
    }
  },
  rasit(z, word) {
    if (word === "sakla") kur(z.w, "rasit", "itiraf", sonraki(z, 6));
    else if (word === "konus") kur(z.w, "rasit", "itiraf", sonraki(z, 1));
    else if (word === "iade") bitir(z.w, "rasit", word, 6);
    else if (word === "bekler") {
      z.g.n++;
      if (z.g.n < 2) return kur(z.w, "rasit", "itiraf", sonraki(z, 12));
      // he goes by himself, in the end
      bitir(z.w, "rasit", "bekler", 0);
      z.e.f["sustu:rasit:bekler"] = z.e.f.rasitGider = z.d + 4;
    } else if (word === "itiraf") {
      bitir(z.w, "rasit", word, 8);
      z.e.f.rasitGider = z.d + 1;
      z.hours = 1;
    } else if (word === "ihbar") {
      bitir(z.w, "rasit", word, -9);
      z.e.f.rasitGider = z.d + 1;
    }
  },
  pertan(z, word) {
    if (word.startsWith("puan")) {
      z.g.n += Number(word.slice(4));
      kur(z.w, "pertan", z.b === "birinci" ? "ikinci" : "ucuncu", sonraki(z, 1));
      z.hours = 1;
    } else if (word === "bitti") {
      bitir(z.w, "pertan", z.fx.includes("!yendin") ? "yendin" : "bitti", 4);
      z.hours = 1;
    } else if (word === "ihbar") {
      bitir(z.w, "rasit", "ihbar", -9);
      z.e.f.rasitGider = z.d + 1;
    }
  },
  celasun(z, word) {
    if (word === "bulundu") kur(z.w, "celasun", "sonra", sonraki(z, 2));
    else if (word === "kurtardi") {
      kur(z.w, "celasun", "sonra", sonraki(z, 20));
      const r = rumour(z.w, "edeb:celasun:kurtardi", "celasun", DUYULAN["celasun:kurtardi"], 3, ["celasun"]);
      if (r) z.e.haber.push({ r: r.id, m: z.m, k: "celasun" });
    } else if (word === "borc") {
      if (!z.e.g.merve) kur(z.w, "merve", "!iyilik", sonraki(z, 3, hm(18)));
    } else if (word === "kurs" || word === "marangoz") {
      bitir(z.w, "celasun", word, 6);
      if (z.n) z.n.job = { ...IS[word === "kurs" ? "hoca" : "marangoz"] };
    }
  },
  celil(z, word) {
    if (word === "sus") {
      kur(z.w, "celil", "isik", sonraki(z, 6));
      z.e.f["sustu:celil:sus"] = z.d + 2;
    } else if (word === "gelecek") {
      kur(z.w, "celil", "!parti", gelecek(z.m, [5], hm(21)));
      z.more = `${gun(z.g.m)}, Tepe Apartmanı.`;
    } else if (word === "vazgec") bitir(z.w, "celil", word, 2);
    else if (word === "sordu" || word === "naile") {
      kur(z.w, "celil", "!mektup");
      naileAc(z.w, z.m);
      if (word === "sordu") z.more = ` ${YOLDA.sordu}`;
    } else if (word === "yeni") {
      bitir(z.w, "celil", word, 9);
      z.hours = 2;
    }
  },
  naile(z, word) {
    if (word === "kaldi") {
      bitir(z.w, "naile", word, 0);
      z.e.f["sustu:naile:kaldi"] = z.d + 6;
      if (z.e.g.celil?.s === "!mektup") kur(z.w, "celil", "!bekler", sonraki(z, 12));
    } else if (word === "celile") kur(z.w, "naile", "hesap", sonraki(z, 1));
    else if (word === "gitsin") {
      bitir(z.w, "naile", "gitti", 6);
      z.more = ` ${YOLDA.zarfta}`;
      if (!sonu(z.w, "celil")) kur(z.w, "celil", "!papatya", sonraki(z, 2, hm(19)));
    }
  },
  merve(z, word) {
    if (word === "hayir") {
      bitir(z.w, "merve", word, 0);
      meltemAna(z.w, -6);
    } else if (word === "borc") kur(z.w, "merve", "!iyilik", sonraki(z, 3, hm(18)));
    else if (word === "kurtardi") {
      meltemAna(z.w, 14);
      if (!z.fx.includes("!borc")) bitir(z.w, "merve", word, 3);
    } else if (word === "yakalandi") {
      meltemAna(z.w, 3);
      kur(z.w, "merve", "!goruntu", sonraki(z, 5, hm(20)));
    } else if (word === "dondu") kur(z.w, "merve", "!goruntu", sonraki(z, 2, hm(20)));
    else {
      bitir(z.w, "merve", word, word === "soyledi" ? 4 : word === "ters" ? 2 : 0);
      if (word === "ifsa") for (const o of z.w.npcs) if (o.id !== "merve") o.rel.merve = clamp((o.rel.merve ?? 0) - 20, -100, 100);
    }
  },
  bodrumlu(z, word) {
    if (word === "omuz") z.g.n++;
    else if (word === "gun") kur(z.w, "bodrumlu", z.b === "birinci" ? "ikinci" : "ucuncu", gelecek(z.m, [0, 1, 2, 3, 4], hm(17, 45)));
    else if (word === "bozdu") bitir(z.w, "bodrumlu", word, -4);
    else if (word === "son") bitir(z.w, "bodrumlu", z.g.n >= 2 ? "omuz" : "dans", 6);
  },
  sehrazat(z, word) {
    bitir(z.w, "sehrazat", word, 9);
  },
};
export function edebAct(w: World, at: At, way: number, ok: boolean): string {
  const [a, b] = parts(at),
    e = edebOf(w),
    m = minuteOf(w),
    t = edebTale(w, at)!.ways[way],
    good = ok || !t[4],
    fx = good ? t[3] : (t[5] ?? ""),
    z: Is = { w, e, m, d: dayOf(m), b, n: who(w, a), g: (e.g[a] ??= { s: b, m, n: 0, f: [] }), fx, more: "", next: "", hours: 0 };
  const got = leave(w, fx, z.n, (word) => {
    if (!z.g.f.includes(word)) z.g.f.push(word);
    SONUC[a]?.(z, word);
  });
  if (a === "celil" && b === "isik" && !fx.includes("!")) kur(w, a, "isik", sonraki(z, 1, hm(20))); // not tonight; the light is there tomorrow
  if (a === "celil" && b === "parti") {
    kur(w, a, "isik", sonraki(z, 1, hm(20)));
    e.f.soru = z.d + 4;
    z.hours = 3;
  }
  if (a === "celil" && b === "soru") delete e.f.soru;
  if (z.hours > 0) {
    hold(w, "semt", Math.round(z.hours * 60));
    w.player.house.laf = "";
  }
  if (z.next) sor(w, z.next);
  return `${t[good ? 2 : 4]}${z.more}${got ? ` ${got}` : ""}`;
}
/** Where the ninth stone is; from the night on which somebody talked in his sleep, or from what one knows of him. */
export const TAS: [number, number] = [54.6, 21.4];
function tasiAc(w: World, m: number): void {
  const e = edebOf(w);
  if (e.g.rasit || !kart(who(w, "rasit"))) return;
  kur(w, "rasit", "tas", m);
}
function naileAc(w: World, m: number): void {
  const e = edebOf(w),
    n = who(w, "naile");
  if (e.g.naile) return;
  if (kart(n)) return kur(w, "naile", "mektup", m);
  kur(w, "celil", "!bekler", m + 12 * DAY); // nobody has a basket any more
}

// ---- what is waited for --------------------------------------------------------------------------------------------------------------------------------------------------------
/** In which order they come with it, what it takes, and how it begins. */
const ILK: [string, string, (w: World, e: Edeb, since: number, d: number) => boolean][] = [
  ["kihano", "dev", (w, _e, g) => g >= 1 && !!w.player.met.kihano],
  ["celil", "!davet", (_w, _e, g) => g >= 2],
  ["merve", "zarf", (w, _e, g) => g >= 3 && !who(w, "meltem")?.gen && !!w.player.met.meltem],
  ["bodrumlu", "birinci", (w, _e, g) => g >= 2 && !!w.player.met.bodrumlu && !!who(w, "okan")],
  ["sadik", "muhur", (w, _e, g) => g >= 5 && !!w.player.met.sadik],
  ["vedat", "!nobet", (w, e, g, d) => g >= 1 && !!w.player.met.vedat && !!kart(who(w, "rasit")) && geldi(e, "rasit", d) >= 4 && !e.g.rasit],
  ["sahin", "iz", (w, _e, g) => g >= 2 && !!w.player.met.sahin],
  ["celasun", "portre", (w, e, g) => g >= 4 && !!w.player.met.celasun && !!kart(who(w, "merve")) && !e.g.merve],
  ["pertan", "birinci", (w, _e, g) => g >= 3 && !!w.player.met.pertan && !!kart(who(w, "rasit"))],
];
function sabah(w: World, e: Edeb, m: number): void {
  const d = dayOf(m);
  // whoever has gone for good has taken it along
  for (const id in e.g) if (!e.g[id].s.startsWith("son:") && !kart(who(w, id))) e.g[id].s = "son:gitti";
  // what has been asked for in vain for three weeks and more is not asked for a while
  for (const [id, s] of ILK) if (e.g[id]?.s === s && !s.startsWith("!") && m - e.g[id].m > 24 * DAY) {
    delete e.g[id];
    e.f[`sonra:${id}`] = d + 30;
  }
  for (const [id, s, ok] of ILK) {
    if (e.g[id] || acik(e) >= EN_COK || (e.f[`sonra:${id}`] ?? 0) > d || !kart(who(w, id)) || !ok(w, e, geldi(e, id, d), d)) continue;
    kur(w, id, s, m);
  }
  // two of them do not wait for their turn: what one knows of somebody can be looked for, and what somebody knows can be asked
  const un = w.player.un?.sir ?? [];
  if (!e.g.rasit && un.some((s) => s.id === "rasit" && s.st === 2)) tasiAc(w, m);
  if (!e.g.naile && un.some((s) => s.id === "naile" && s.st === 2) && e.g.celil && !["!davet", "!parti"].includes(e.g.celil.s) && !e.g.celil.s.startsWith("son:")) naileAc(w, m);
  if (!e.g.sehrazat && e.gece >= MASAL.length && kart(who(w, "sehrazat"))) kur(w, "sehrazat", "son", m);
  // what became of a no
  for (const k in e.f) if (k.startsWith("sustu:") && e.f[k] <= d) {
    delete e.f[k];
    say(w, m, SUSTU[k.slice(6)]);
  }
  if (e.f.rasitGider !== undefined && e.f.rasitGider <= d) {
    delete e.f.rasitGider;
    const n = who(w, "rasit"),
      s = sonu(w, "rasit");
    if (kart(n)) {
      gider(w, n, s === "ihbar" ? 240 : s === "bekler" ? 150 : 120);
      if (s !== "ihbar") n!.job = { ...IS.sahaf };
    }
  }
}

// ---- doors with an hour -------------------------------------------------------------------------------------------------------------------------------------------------------------
const RANDEVU: Record<string, string> = { "kihano:!sefer": "sefer", "sadik:!dava": "dava", "celil:!parti": "parti", "celil:!bulusma": "bulusma" };
const randevular = (w: World): { id: string; k: string; m: number }[] => {
  const g = w.player.edeb?.g;
  if (!g) return [];
  const out: { id: string; k: string; m: number }[] = [];
  for (const id of ["kihano", "sadik", "celil"]) {
    const k = g[id] && RANDEVU[`${id}:${g[id].s}`];
    if (k) out.push({ id, k, m: g[id].m });
  }
  return out.sort((a, b) => a.m - b.m);
};
const kapisi = (q: { k: string; m: number }): Kapi => ({ m: q.m, x: KAPILAR[q.k].x, y: KAPILAR[q.k].y, name: KAPILAR[q.k].ad, label: KAPILAR[q.k].label });
export const EDEB_LABELS: ReadonlySet<string> = new Set(["Sefere çık", "Duruşmaya gir", "Partiye çık", "Yukarı çık"]);
export const edebCall = (w: World): Kapi | null => {
  const q = randevular(w)[0];
  return q ? kapisi(q) : null;
};
const simdi = (w: World): { id: string; k: string; m: number } | undefined => {
  const m = minuteOf(w);
  return randevular(w).find((q) => m >= q.m - KAPILAR[q.k].once && m <= q.m + KAPILAR[q.k].sonra);
};
export const edebNow = (w: World): Kapi | null => {
  const q = simdi(w);
  return q ? kapisi(q) : null;
};
export function edebDo(w: World): string {
  const q = simdi(w);
  if (q) sor(w, `${q.id}:${q.k}`);
  return "";
}
export function edebDates(w: World): { id: string; m: number; title: string; note: string }[] {
  return randevular(w).map((q) => ({ id: `edeb:${q.k}`, m: q.m, title: GOREVLER[q.id].ad, note: KAPILAR[q.k].ad }));
}
/** Whoever was waited for did not come. */
function kacan(w: World, e: Edeb, m: number): void {
  for (const q of randevular(w)) {
    if (m <= q.m + KAPILAR[q.k].sonra) continue;
    const g = e.g[q.id],
      n = who(w, q.id);
    if (n) remember(w, n, "ekti", -4);
    if (q.k === "sefer") {
      say(w, m, KACTI[g.n ? "sefer2" : "sefer"]);
      if (g.n++) bitir(w, "kihano", "dost", -2);
      else kur(w, "kihano", "!sefer", gelecek(m, [5], 450));
      continue;
    }
    say(w, m, KACTI[q.k]);
    if (q.k === "dava") kur(w, "sadik", "bufe", m + 5 * DAY);
    else if (q.k === "parti") kur(w, "celil", "isik", m + DAY);
    else bitir(w, "celil", "yeni", 2);
  }
}

// ---- once a minute ---------------------------------------------------------------------------------------------------------------------------------------------------------------------
export function edebMinute(w: World, m: number): void {
  const e = edebOf(w),
    tod = todOf(m),
    d = dayOf(m);
  if (tod === hm(10, 32) && !evdeKal(m)) gelenler(w, e, m);
  if (w.paper) return; // a year that is only told of: they are there, and nothing is asked
  if (!evdeKal(m)) for (const n of w.npcs) if (n.rg !== undefined && kart(n)) program(w, e, n, m, tod);
  if (m % 2 === 0) ikililer(w, e, m);
  if (m % 60 === 0) haberler(w, e, m);
  if (e.f.sus) return; // a life in which nothing is asked (scripts/social-engine/road.mjs)
  if (tod === hm(8)) sabah(w, e, m);
  if (m % 5) return;
  kacan(w, e, m);
  gelen(w, e, m, tod, d);
  cagir(w, e, m, d);
}
/** Whatever comes to the player by itself: under a door, up the stairs, over the telephone, across the street. */
function gelen(w: World, e: Edeb, m: number, tod: number, d: number): void {
  const p = w.player,
    g = e.g;
  // two things that need nobody's leave
  if (g.celil?.s === "!papatya" && m >= g.celil.m) {
    text(w, "papatya", YOLDA.papatya, { kind: "hos" });
    kur(w, "celil", "!bulusma", gelecek(m + DAY, [5], hm(20)));
  }
  if (g.celil?.s === "!bekler" && m >= g.celil.m) bitir(w, "celil", "vazgec", 0);
  if (!bos(w)) return;
  if (g.celil?.s === "!davet" && [2, 3, 4].includes(dowOf(m)) && tod >= hm(17) && tod < hm(22, 30) && atHome(w)) return sor(w, "celil:davet");
  if (g.vedat?.s === "!nobet" && (tod >= hm(23, 15) || tod < hm(0, 40) || (m - g.vedat.m > 8 * DAY && tod >= hm(21, 30))) && kart(who(w, "rasit")) && who(w, "rasit")!.hidden !== "away") return sor(w, "vedat:nobet");
  if (g.merve?.s === "!iyilik" && m >= g.merve.m && tod >= hm(18) && tod < hm(21, 30)) return sor(w, "merve:iyilik");
  if (g.merve?.s === "!goruntu" && m >= g.merve.m && tod >= hm(19) && tod < hm(22, 45)) return sor(w, "merve:goruntu");
  if (e.f.soru !== undefined && e.f.soru <= d && tod >= hm(9) && tod < hm(22)) {
    const k = who(w, "kenan");
    if (!k || k.gen || sonu(w, "celil")) delete e.f.soru;
    else if ((visible(k) && near(w, k.x, k.y) < 7) || (d > e.f.soru + 5 && tod >= hm(18) && atHome(w))) return sor(w, "celil:soru");
  }
  if (g.rasit?.s === "tas" && near(w, TAS[0], TAS[1]) < 1.7) return sor(w, "rasit:tas");
  // from the path one sees that something is not as it was, and once a day one thinks so
  if (g.rasit?.s === "tas" && e.f.tasGun !== d && near(w, TAS[0], TAS[1]) < 8) {
    e.f.tasGun = d;
    w.toast = { text: EDEB.tas, tick: w.tick };
  }
  // a friend with a bag comes up when one has a fever
  if (tod >= hm(18) && tod < hm(21) && (p.body.flu ?? 0) > m + DAY && (who(w, "vedat")?.rel.player ?? 0) >= 40 && kart(who(w, "vedat")) && d - (e.f.vizite ?? -99) > 12 && atHome(w)) {
    e.f.vizite = d;
    p.body.flu = Math.round(m + ((p.body.flu ?? m) - m) * 0.45);
    bump(p, "moral", 3);
    w.toast = { text: YOLDA.vedat, tick: w.tick };
  }
}
/** Called out to, once a day by any of them, by whoever has something to say and sees one pass. */
function cagir(w: World, e: Edeb, m: number, d: number): void {
  if (!bos(w)) return;
  for (const n of w.npcs) {
    if (!visible(n) || moving(n) || near(w, n.x, n.y) > 5.5) continue;
    const q = sorulur(w, n);
    if (!q || kOf(e, n.id).ara === d) continue;
    kOf(e, n.id).ara = d;
    w.soz = { t: w.tick, ben: "", kim: n.id, o: CAGIR[q].split(/(?<=[.!?…]) /)[0] };
    w.toast = { text: `${n.title}: "${CAGIR[q]}"`, tick: w.tick };
    return;
  }
}
/** Whether somebody has something to say to the player: there is a mark over them (render/renderer.ts). */
export const edebVar = (w: World, n: Npc): boolean => !!sorulur(w, n);
/** In a day it is with those who are bound to them, in three with those people's friends; where Naile is one of them it takes half as long. */
function haberler(w: World, e: Edeb, m: number): void {
  for (const h of [...e.haber]) {
    const r = w.talk.list.find((q) => q.id === h.r),
      bag = KARTLAR[h.k].bag,
      hiz = bag.includes("naile") || h.k === "naile" ? 0.5 : 1,
      age = (m - h.m) / DAY;
    if (!r || age > 5) {
      e.haber = e.haber.filter((q) => q !== h);
      continue;
    }
    if (age >= hiz) for (const id of bag) ogren(w, id, r);
    if (age < 3 * hiz) continue;
    for (const n of w.npcs) if (bag.some((id) => (n.rel[id] ?? 0) >= 18)) ogren(w, n.id, r);
    e.haber = e.haber.filter((q) => q !== h);
  }
}

// ---- 97.7 -----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
const yayinda = (m: number): boolean => todOf(m) >= hm(22, 30) || todOf(m) < hm(1, 30);
/** Whether there is anything but a hiss just now. */
export const yayin = (w: World): boolean => yayinda(minuteOf(w)) && !!kart(who(w, "sehrazat"));
/** What has ended among them and has not been told on the air yet: the next night but one. */
function haberi(w: World, e: Edeb, m: number): string {
  for (const id of EDEBIYAT) {
    const g = e.g[id],
      t = RADYO[`${id}:${sonu(w, id)}`];
    if (!t || e.f[`hava:${id}`] || m - g.m < DAY) continue;
    e.f[`hava:${id}`] = 1;
    return t;
  }
  return "";
}
export function radyoWhy(w: World): string {
  const m = minuteOf(w),
    p = w.player;
  return !kart(who(w, "sehrazat")) ? "cızırtı" : !yayinda(m) ? RADYO_SOZ.kapali : p.edeb?.dinledi === nightOf(m) ? RADYO_SOZ.dinledin : !p.seat && !atHome(w) ? RADYO_SOZ.ayakta : "";
}
export function radyoSheet(w: World): Sheet {
  const e = edebOf(w),
    var_ = !!kart(who(w, "sehrazat")),
    son = sonu(w, "sehrazat");
  return {
    title: RADYO_SOZ.ad, sub: RADYO_SOZ.alt, lines: var_ ? [["Dinlediğin gece", son ? `${MASAL.length}/${MASAL.length}` : `${Math.min(e.gece, MASAL.length)}/${MASAL.length}`]] : [],
    groups: [{ title: "Bu gece", ...(var_ ? {} : { note: RADYO_SOZ.yok }), actions: var_ ? [{ id: "dinle", label: RADYO_SOZ.dinle, off: radyoWhy(w) || undefined }] : [] }],
  };
}
export function radyoPress(w: World, id: string): string {
  const why = radyoWhy(w),
    e = edebOf(w),
    p = w.player,
    m = minuteOf(w);
  if (id !== "dinle") return "";
  if (why) return up(`${why}.`);
  e.dinledi = nightOf(m);
  const basa = e.gece >= MASAL.length,
    parca = basa ? MASAL[Math.floor(hash(w.seed, nightOf(m), 6121) * MASAL.length)] : MASAL[e.gece++],
    h = haberi(w, e, m) || conkRadyo(w),
    seat = p.seat;
  if (e.gece >= MASAL.length && !e.g.sehrazat) kur(w, "sehrazat", "son", m);
  bump(p, "moral", 5);
  unwind(p, dayOf(m));
  train(w, "zihin", 3);
  hold(w, "semt", 25);
  p.seat = seat; // whoever sits stays seated
  if (seat) w.spots[seat] = "player";
  p.house.laf = "";
  const n = who(w, "sehrazat");
  if (n) n.rel.player = clamp((n.rel.player ?? 0) + 1, -100, 100);
  return [RADYO_SOZ.acilis[nightOf(m) % RADYO_SOZ.acilis.length], parca, h ? `${RADYO_SOZ.haber} "${h}"` : ""].filter(Boolean).join(" ");
}

// ---- what else it is good for --------------------------------------------------------------------------------------------------------------------------------------------------------------
/** A friend with an umbrella walks past one's door at night: whoever wanted to try it goes on to the next (sim/family/house.ts). */
export const kaleBekler = (w: World): number => ((who(w, "kihano")?.rel.player ?? 0) >= 40 && kart(who(w, "kihano")) && sonu(w, "kihano") !== "akil" ? 0.45 : 1);
export const kaleSoz = (): string => YOLDA.kihano;
/** Something has been carried off: whoever sees everything sees half of it again. */
export function soyuldu(w: World, sum: number): void {
  const n = who(w, "sahin");
  if (!kart(n) || (n!.rel.player ?? 0) < 40 || sum <= 0) return;
  const v = Math.round(sum / 2);
  text(w, "sahin", `${YOLDA.sahin.replace("{tl}", tl(v))}${pocket(w, v) ? "" : ""}`, { kind: "hos" });
}
/** In the middle of something of theirs: nobody moves away, nobody is replaced (sim/people/comers.ts). */
export const edebBagli = (w: World, id: string): boolean => {
  const n = who(w, id);
  return !!kart(n) && !sonu(w, id);
};
/** What there is to tell about it, for the diary (sim/family/life.ts). */
export function edebLines(w: World): [string, string][] {
  const e = w.player.edeb;
  if (!e) return [];
  const out: [string, string][] = [];
  for (const id of EDEBIYAT) {
    const g = e.g[id],
      n = who(w, id);
    if (!g || g.s.startsWith("son:") || !n) continue;
    const s = g.s.replace("!", "");
    if (["davet", "nobet", "goruntu", "bekler"].includes(s)) continue; // nobody knows of that yet
    const kim = id === "merve" && s === "zarf" ? (who(w, "meltem")?.title ?? n.title) : n.title;
    out.push([GOREVLER[id].ad, GOREVLER[id].bekler[s] ?? (s === "mektup" && id === "celil" ? "Naile Hanım'ın sepetinde bir şey var." : `${kim} ile konuş.`)]);
  }
  const bitti = EDEBIYAT.filter((id) => sonu(w, id)).length;
  if (bitti) out.push(["Bitenler", `${bitti}/${EDEBIYAT.length}`]);
  return out;
}
/** Where the player is wanted for it, for the map (ui/citymap.ts): the stone. */
export const edebIz = (w: World): [number, number] | null => (w.player.edeb?.g.rasit?.s === "tas" ? TAS : null);
