// Two things at one hour (world/people/cakisma.ts): who comes up with them, when, and what each answer leaves. Most come by themselves, one in three days at the most
// and the same one not twice in a season; a few belong to something the player has just done (a paper handed in, a nail, a man of snow, a stair, a shot).
// What is chosen has its price in the systems that are there already: the rent, the evening that was promised, the shift, the round of papers, the boss.
// It comes after the first screen (core/late.ts).
import type { Career, Edeb, Npc, World } from "../../core/types.ts";
import { DAY, dateOf, dayOf, dowOf, hm, minuteOf, nextMonthStart, todOf } from "../../core/time.ts";
import { hash } from "../../core/rng.ts";
import { evdeKal } from "../../core/genelge.ts";
import { isSheltered, venueAt, buildingById } from "../../world/district.ts";
import type { Tale } from "../../world/crime/nizam.ts";
import { CAKISMA, KORKTU, SONRADAN, type Cakis } from "../../world/people/cakisma.ts";
import { PASAPORT } from "../../world/play/yol.ts";
import { nextCall } from "../work/career.ts";
import { conkBaslik, conkGoster, conkKim, conkTale, conkVar, conkYaz } from "./conk.ts";
import { duyOf, halOf } from "../body/duygu.ts";
import { edebOf } from "./edebiyat.ts";
import { fromPurse } from "../money/estate.ts";
import { rumour } from "./gossip.ts";
import { vazgec } from "../play/gezi.ts";
import { hobiOf, ilerle } from "../play/hobi.ts";
import { atHome } from "../family/house.ts";
import { isRaining, visible } from "./npc.ts";
import { hasNumber, text } from "../phone.ts";
import { LANDLORD } from "../player.ts";
import { pitchOpen } from "../street/selvili.ts";
import { kuleCik } from "../street/semt.ts";
import { isHarsh } from "./story.ts";
import { clamp, leave, who } from "./told.ts";
import { hold } from "../body/vice.ts";
import { yerOf } from "../play/yol.ts";

type At = NonNullable<Career["at"]>;
/** Days between two that come by themselves; before the same one comes again. */
export const ARA_GUN = 3;
export const TEKRAR = 75;
const gorulen = (e: Edeb): Record<string, number> => (e.cak ??= {});
const parts = (at: At): [string, string] => {
  const [, a = "", b = ""] = at.id.split(":");
  return [a, b];
};
const sahne = (id: string): Cakis | undefined => CAKISMA.find((q) => q.id === id);
const sor = (w: World, id: string): void => void (w.player.career.at = { k: "dis", id: `cakis:${id}`, m: minuteOf(w), what: "cakis", step: 0 });
const bos = (w: World): boolean => {
  const p = w.player;
  return !p.career.at && !p.held && !p.sleepUntil && !w.convo && !w.fight && !w.chase && !p.ride && p.on === null && !p.opening?.at && !w.over && !w.paper && p.gezi?.plan?.st !== "icinde";
};
/** Somebody who is still who they were when the scene was written. */
const kim = (w: World, id: string): Npc | undefined => {
  const n = who(w, id);
  return n && !n.gen && n.hidden !== "away" ? n : undefined;
};
const yanda = (w: World, id: string, r = 5): Npc | undefined => {
  const n = kim(w, id);
  return n && visible(n) && Math.hypot(n.x - w.player.x, n.y - w.player.y) < r ? n : undefined;
};
const kapida = (w: World, id: string, r: number): boolean => {
  const o = buildingById(id)?.door?.out;
  return !!o && Math.hypot(o[0] + 0.5 - w.player.x, o[1] + 1 - w.player.y) < r;
};
const taze = (e: Edeb, id: string, d: number, ara = TEKRAR): boolean => d - (gorulen(e)[id] ?? -999) >= ara;
/** Whoever an evening has been promised to. */
const sozlu = (w: World): Npc | undefined => who(w, w.player.gezi?.plan?.who ?? "");
/** Whoever would ask how it went with the consulate. */
const enYakin = (w: World): Npc | undefined => {
  const l = w.player.love;
  return (l.who && l.stage >= 2 ? who(w, l.who) : undefined) ?? [...w.npcs].filter((n) => n.age >= 18 && hasNumber(w, n.id) && (n.rel.player ?? 0) >= 15).sort((a, b) => (b.rel.player ?? 0) - (a.rel.player ?? 0) || (a.id < b.id ? -1 : 1))[0];
};
/** Whether one was away on a Thursday, not a week ago. */
function persembeYok(w: World, m: number): boolean {
  const g = w.player.yol?.gitti ?? {};
  for (const id in g) {
    const back = dayOf(g[id]),
      n = yerOf(id)?.gece ?? 0;
    if (dayOf(m) - back > 7) continue;
    for (let d = back - n; d < back; d++) if (dowOf(d * DAY) === 3) return true;
  }
  return false;
}

// ---- when ------------------------------------------------------------------------------------------------------------------------------------------------------------
/** Those that come by themselves: whose face it has, or nothing when it is not the hour for it. */
const GELIR: Record<string, (w: World, m: number, tod: number, dow: number) => string> = {
  kira(w, m) {
    const p = w.player,
      left = p.rent.due - m,
      q = p.gezi?.plan;
    return p.home.rent > 0 && !p.home.prop && !p.home.semt && !p.rent.owed && left >= 36 && left <= 76 && !!q?.who && Math.abs(q.m - p.rent.due) <= 100 && p.money + p.fin.bank >= p.home.rent && atHome(w) && kim(w, LANDLORD) ? LANDLORD : "";
  },
  paca(w, m) {
    const q = w.player.gezi?.plan;
    return q?.who && q.st === "soz" && q.m - m >= 28 && q.m - m <= 130 && yanda(w, "arif", 6) ? "arif" : "";
  },
  saka: (w, _m, tod) => (tod >= hm(18, 30) && tod < hm(23) && venueAt(w.player.x, w.player.y)?.id === "cay" && kim(w, "necdet") ? "faceless" : ""),
  pogaca: (w, _m, tod) => (tod >= hm(6, 30) && tod < hm(11) && kapida(w, "firin", 5) && kim(w, "halil") && kim(w, "songul") && kim(w, "kadir") ? "songul" : ""),
  tabure: (w, m, tod) => (tod >= hm(17) && tod < hm(22, 30) && !isRaining(w, m) && kim(w, "emre") && yanda(w, "ozan", 6) && !isSheltered(w.player.x, w.player.y) ? "ozan" : ""),
  safak: (w, _m, tod) => (tod >= hm(5) && tod < hm(6, 50) && w.player.phone.gig?.kind === "gazete" && !!w.player.sok?.deste && kapida(w, "firin", 14) && kim(w, "kadir") ? "kadir" : ""),
  cuval: (w) => (w.player.sok?.cek && yanda(w, "derya", 8) ? "derya" : ""),
  persembe: (w, m) => (persembeYok(w, m) && (w.player.met.hasan?.n ?? 0) > 1 && yanda(w, "hasan", 6) ? "hasan" : ""),
  su: (w, m, tod) => (dateOf(m).mo >= 6 && dateOf(m).mo <= 8 && tod >= hm(11, 30) && tod < hm(16, 30) && !isRaining(w, m) && yanda(w, "halil", 6) && !isSheltered(w.player.x, w.player.y) ? "halil" : ""),
  kaleci(w, m, tod) {
    if (tod < hm(17, 30) || tod >= hm(22) || w.player.energy < 34 || !hasNumber(w, "erkan") || !kim(w, "erkan") || !pitchOpen(w, m + 30)) return "";
    const c = nextCall(w);
    return c && c.m - m >= 12 && c.m - m <= 80 ? "erkan" : "";
  },
};
/** In the middle of a shift: a hall full of guests, and somebody who is counting to ten. */
const ofkeli = (w: World): boolean => w.player.held === "mesai" && w.player.career.job?.post === "lokanta" && halOf(w.player) === "ofke" && !w.player.career.at;

/** Something is put on the calendar of it: it comes in a while, when there is room for it. */
export function sonraGel(w: World, id: string, in_: number): void {
  const e = edebOf(w);
  if (!e.f.sus && taze(e, id.split(":")[0], dayOf(minuteOf(w)))) e.cakSira = { id, m: minuteOf(w) + in_ };
}
/** Something the player has just done brings it along at once. */
export function hemen(w: World, id: string, ara = TEKRAR): boolean {
  const e = edebOf(w),
    d = dayOf(minuteOf(w)),
    [k] = id.split(":");
  if (e.f.sus || w.paper || w.player.career.at || !taze(e, k, d, ara)) return false;
  gorulen(e)[k] = d;
  sor(w, id);
  return true;
}
/** Out of a cinema at night, with somebody who has the nine o'clock boat. */
export function filmdenSonra(w: World, n: Npc): void {
  const m = minuteOf(w),
    yarin = dowOf(m) < 4 || dowOf(m) === 6;
  if (yarin && todOf(m) >= hm(21, 30) && (n.id === "elif" || (n.job && n.job.start <= hm(10)))) sonraGel(w, `vapur:${n.id}`, 2);
}
/** Something comes under one's roof at the range, or does not. */
export function kulvar(w: World): void {
  if (hash(w.seed, dayOf(minuteOf(w)), 6131) < 0.34) sonraGel(w, "dursun:faceless", 36);
}
export const vizeOlmadi = (w: World): void => {
  const n = enYakin(w);
  if (n) sonraGel(w, `olmadi:${n.id}`, 15);
};
/** On the stairs of the tower, before one is up (sim/street/semt.ts). */
export const kuleYari = (w: World): boolean => hemen(w, "basamak", 24);

export function cakisMinute(w: World, m: number): void {
  const e = edebOf(w),
    d = dayOf(m),
    tod = todOf(m);
  if (w.paper || evdeKal(m)) return;
  // what comes of it later
  if (e.cakPost && m >= e.cakPost.m) {
    const n = who(w, e.cakPost.id.split(":")[1]);
    if (n) {
      text(w, n.id, SONRADAN[e.cakPost.id.split(":")[0] as keyof typeof SONRADAN].replace("{ad}", n.title), { kind: "kotu" });
      n.rel.player = clamp((n.rel.player ?? 0) - 4, -100, 100);
    }
    e.cakPost = null;
  }
  if (e.f.sus || m % 5) return;
  if (ofkeli(w) && taze(e, "ofke", d, 30)) return void hemen(w, "ofke", 30);
  if (!bos(w)) return;
  const s = e.cakSira;
  if (s && m >= s.m) {
    if (m > s.m + 2 * DAY) e.cakSira = null;
    else if (tod >= hm(9) || tod < hm(1)) {
      e.cakSira = null;
      return void hemen(w, s.id);
    }
  }
  if (conkVar(w) && conkGoster(w, m)) return;
  if (d - (e.f.cakGun ?? -9) < ARA_GUN) return;
  for (const id in GELIR) {
    if (!taze(e, id, d)) continue;
    const k = GELIR[id](w, m, tod, dowOf(m));
    if (!k || hash(w.seed, m, 6133) > 0.5) continue;
    if (hemen(w, `${id}:${k}`)) e.f.cakGun = d;
    return;
  }
}

// ---- the page of it ----------------------------------------------------------------------------------------------------------------------------------------------------------
/** Whose face is beside it; "faceless": somebody at another table; "": the player's own. */
export const cakisKim = (w: World, at: At): Npc | undefined => {
  const [a, b] = parts(at);
  return a === "conk" ? conkKim(w, b) : who(w, b);
};
export const cakisYuzsuz = (at: At): boolean => parts(at)[1] === "faceless";
export function cakisTale(w: World, at: At): Tale | undefined {
  const [a, b] = parts(at);
  if (a === "conk") return conkTale(b);
  const s = sahne(a);
  if (!s) return undefined;
  const fill = (t: string): string =>
    t.replaceAll("{sozlu}", sozlu(w)?.title ?? "Birisi").replaceAll("{ad}", who(w, b)?.title ?? "Birisi").replaceAll("{agir}", conkVar(w) ? "Otur, yarıda oku; sonra ağır ağır çık" : "Ağır ağır çık");
  return { id: a, text: fill(s.t), ways: s.ways.map((q) => [fill(q[0]), q[1], fill(q[2]), q[3], ...(q[4] ? [fill(q[4]), q[5] ?? ""] : [])]) } as Tale;
}
export const cakisBaslik = (at: At): string => (parts(at)[0] === "conk" ? conkBaslik() : sahne(parts(at)[0])?.ad ?? "Aynı saat");
/** Paid this evening instead of on the first of the month at eight. */
function kiraVer(w: World): void {
  const p = w.player,
    lord = who(w, LANDLORD);
  if (!p.home.rent || p.rent.owed || !fromPurse(w, p.home.rent, "kira")) return;
  p.rent.due = nextMonthStart(dayOf(p.rent.due)) * DAY + hm(20);
  p.done.rent = (p.done.rent ?? 0) + 1;
  if (lord) lord.money += p.home.rent;
}
export function cakisAct(w: World, at: At, way: number, ok: boolean): string {
  const [a, b] = parts(at),
    p = w.player,
    e = edebOf(w),
    m = minuteOf(w);
  if (a === "conk") return conkYaz(w, b, way === 0);
  const t = cakisTale(w, at)!.ways[way],
    good = ok || !t[4],
    fx = good ? t[3] : (t[5] ?? ""),
    n = cakisKim(w, at);
  let dur = 0,
    more = "";
  const got = leave(w, fx, n, (word) => {
    const [k, x = "", y = ""] = word.split(":");
    if (k === "k") {
      const o = kim(w, x);
      if (o) o.rel.player = clamp((o.rel.player ?? 0) + Number(y), -100, 100);
    } else if (k === "dur") dur = Number(x);
    else if (k === "not") {
      if (p.career.job) p.career.job.note = clamp(p.career.job.note + Number(x), 0, 100);
    } else if (k === "conk") {
      if (conkVar(w)) more = ` ${conkYaz(w, x, true)}`;
    } else if (k === "kiraver") kiraVer(w);
    else if (k === "sozboz") vazgec(w);
    else if (k === "hobi") more = ilerle(w, "muzik", 9);
    else if (k === "gec") dur = 30;
    else if (k === "yarin" || k === "sonra") e.cakPost = { id: `${k}:${b}`, m: k === "yarin" ? (dayOf(m) + (todOf(m) < hm(5) ? 0 : 1)) * DAY + hm(9, 20) : m + 7 * DAY };
    else if (k === "gecik" || k === "hizli") {
      const q = p.yol?.bas;
      if (q) q.m += (k === "gecik" ? 1 : -2) * DAY;
    } else if (k === "kaleci") {
      e.f.kaleci = dayOf(m) + 7;
      rumour(w, "kaleci", "sen", `${p.name.split(" ")[0]} dün gece kaleye geçmiş; dört kurtarış, bir direk. Direk de ondanmış.`, 3, ["erkan"]);
    } else if (k === "ofke") {
      const q = duyOf(w);
      q.l = q.l.filter((r) => r[0] !== "ofke");
    } else if (k === "sok") {
      const r = hobiOf(w).resim.filter((q) => q.as).at(-1);
      if (r) r.as = false;
    }
  });
  if (a === "sira") more = ` ${PASAPORT.verdi}`;
  if (a === "basamak" && way < 2) {
    // up there is what is always up there (sim/street/semt.ts); whoever has run does not see all of it
    const tepe = kuleCik(w);
    if (good) more += ` ${tepe}`;
    dur = 0;
  }
  if (dur) {
    hold(w, "semt", dur);
    p.house.laf = "";
  }
  return `${t[good ? 2 : 4]}${more}${got ? ` ${got}` : ""}`;
}

// ---- in somebody's mouth ----------------------------------------------------------------------------------------------------------------------------------------------------------------
/** For a week after four saves one has another name. */
export function kaleciSoz(w: World, n: Npc): string {
  const e = w.player.edeb,
    m = minuteOf(w);
  return e?.f.kaleci !== undefined && dayOf(m) <= e.f.kaleci && n.age >= 10 && hash(w.seed + n.age, m, 6135) < 0.22 ? ["Kaleci! Bugün kaç?", "Geçen akşamı anlattılar kaleci. Direği de anlattılar.", "Kaleci geldi, kapıyı kapatın."][m % 3] : "";
}
/** Behind the back of whoever gets up from the green table. */
export const korktu = (): string => KORKTU[isHarsh() ? 0 : 1];
