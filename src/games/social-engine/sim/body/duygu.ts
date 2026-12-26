// What one feels, kept: a list of reasons, each with a weight and an end; the name with the most weight behind it has the upper hand. Nothing here
// throws dice. A life is looked at every five minutes, what has changed since the last look says what has happened, and world/body/duygu.ts says what that
// feels like. So nothing has to tell this file anything; what nobody could see from outside (a meal that came out well) says so itself, with `duy`.
// What it does: a throw of the dice, learning, sleep, the wheel, the voice of a habit, and one more thing to say to somebody.
import type { Attr, ConvoOpt, Duygu, Npc, Player, World } from "../../core/types.ts";
import { DAY, dateOf, dayOf, dowOf, hm, minuteOf, todOf } from "../../core/time.ts";
import { hash, hashStr } from "../../core/rng.ts";
import { feastOn, isWinter, sunset } from "../../core/season.ts";
import { BAKIM, DERTLER, HALLER, KIBIR, NEDEN, SAKIN, type Hal } from "../../world/body/duygu.ts";
import { BIRAKIR } from "../../world/body/heves.ts";
import { atHome, homeComfort, sumOf } from "../family/house.ts";
import { hasTrait } from "../rpg.ts";
import { isRaining, visible } from "../people/npc.ts";
import { hold } from "./vice.ts";
import { bump } from "../stats.ts";

const clamp = (v: number, a: number, b: number): number => Math.max(a, Math.min(b, v));
export const emptyDuygu = (): Duygu => ({ l: [], s: {}, k: "", m: 0, g: 0, z: {}, o: 1, f: {} });
export const duyOf = (w: World): Duygu => (w.player.duygu ??= emptyDuygu());

/** Not everybody is made of the same: what one's nature does to each of them. */
export function huyuna(p: Player, k: Hal): number {
  let v = 1;
  if (k === "ofke") v *= hasTrait(p, "sabirli") ? 0.65 : hasTrait(p, "kavgaci") ? 1.35 : 1;
  if (k === "nese" && hasTrait(p, "dilbaz")) v *= 1.15;
  if (k === "ilham" && hasTrait(p, "okumus")) v *= 1.3;
  if (k === "utanc" && hasTrait(p, "kurnaz")) v *= 0.65;
  if (k === "korku" && hasTrait(p, "mahalleli")) v *= 0.75;
  if (k === "gurur" && hasTrait(p, "comert")) v *= 1.15;
  if (k === "gergin" && hasTrait(p, "tutumlu")) v *= 1.1;
  // what eight Thursdays have left (sim/body/clinic.ts) lies under the bad ones
  if (HALLER[k].iyi < 0 && (p.care?.floor ?? 0) > 0) v *= 0.85;
  return v;
}
const ozu = (p: Player, id: string): boolean => !!p.heves?.huy.includes(id);
/** How long one of them lasts, in minutes: what one has done for oneself (sim/body/heves.ts) makes the good ones longer and the bad ones shorter. */
export const sure = (p: Player, why: string): number => {
  const n = NEDEN[why];
  return Math.round((n?.h ?? 1) * 60 * (!n || n.h <= 1 ? 1 : HALLER[n.k].iyi > 0 ? (ozu(p, "keyif") ? 1.33 : 1) : ozu(p, "iyimser") ? 0.67 : 1));
};
/** How much is left of one of them now: whole for the first half of its time, then less and less. */
export const kalan = (q: Duygu["l"][number], m: number): number => {
  const whole = (NEDEN[q[1]]?.h ?? 1) * 60;
  return q[2] * clamp((q[3] - m) / (whole * 0.5), 0, 1);
};
/** Counted for whoever has wished for one of them (sim/body/heves.ts). */
const SAYILAN = new Set(["gunbatti", "yagmurda", "uykunaldin", "dans"]);
/** One gets used to things: the same small one day after day is worth less and less, until it has not been there for a while. What is large, and what
 * simply is so, one does not get used to. */
function alisik(d: Duygu, why: string, m: number): number {
  const n = NEDEN[why];
  if (n.h <= 1 || n.g >= 45) return 1;
  const day = m / DAY,
    left = Math.max(0, (d.f[`r:${why}`] ?? 0) - (day - (d.f[`rm:${why}`] ?? day)) / 3);
  d.f[`r:${why}`] = Math.min(3, left + 1);
  d.f[`rm:${why}`] = Math.round(day * 100) / 100;
  return 1 / (1 + 0.3 * left);
}
/** Something has been felt. `ad`: whom or what it is about. */
export function duy(w: World, why: string, ad = "", scale = 1): void {
  const n = NEDEN[why];
  if (!n || (w.paper && n.h < 48)) return; // a year that is only told of is not felt hour by hour
  const p = w.player,
    d = duyOf(w),
    m = minuteOf(w),
    had = d.l.find((q) => q[1] === why),
    g = clamp(n.g * scale * huyuna(p, n.k) * (had ? 1 / (1 + 0.3 * Math.max(0, (d.f[`r:${why}`] ?? 1) - 1)) : alisik(d, why, m)), 4, 90);
  if (had) {
    // the same again does not pile up: it begins anew, and counts for a little more if it is a thing that happens
    had[2] = Math.min(90, Math.max(kalan(had, m), g + (n.h > 1 ? g * 0.12 : 0)));
    had[3] = m + sure(p, why);
    if (ad) had[4] = ad;
  } else d.l.push(ad ? [n.k, why, g, m + sure(p, why), ad] : [n.k, why, g, m + sure(p, why)]);
  if (BIRAKIR[why]) d.f[`b:${why}`] = m; // sim/body/heves.ts looks at it a moment later
  if (SAYILAN.has(why)) d.f[`n:${why}`] = (d.f[`n:${why}`] ?? 0) + 1;
  if (d.l.length > 8) d.l.splice(d.l.reduce((a, q, i) => (kalan(q, m) < kalan(d.l[a], m) ? i : a), 0), 1);
  tart(w, m);
}
/** What lies on the scales, by name. */
export function terazi(w: World, m = minuteOf(w)): [Hal, number][] {
  const sum: Partial<Record<Hal, number>> = {};
  for (const q of w.player.duygu?.l ?? []) sum[q[0] as Hal] = (sum[q[0] as Hal] ?? 0) + kalan(q, m);
  return (Object.entries(sum) as [Hal, number][]).sort((a, b) => b[1] - a[1]);
}
/** Which has the upper hand: the heaviest, if it is heavy at all; whoever has it keeps it until another is clearly heavier. */
function tart(w: World, m: number): void {
  const d = duyOf(w);
  d.l = d.l.filter((q) => q[3] > m);
  const l = terazi(w, m),
    now = l.find(([k]) => k === d.k)?.[1] ?? 0,
    [top, most] = l[0] ?? ["", 0],
    k = now >= 14 && most < now + 6 ? d.k : most >= 20 ? top : "";
  if (k !== d.k) {
    d.k = k;
    d.m = m;
  }
  d.g = Math.round(l.find(([x]) => x === k)?.[1] ?? 0);
  const def = HALLER[k as Hal],
    how = Math.min(1, d.g / 45);
  d.z = {};
  if (def) for (const a of Object.keys(def.zar) as Attr[]) d.z[a] = Math.round(def.zar[a]! * how * 100) / 100;
  d.o = Math.round((def ? 1 + (def.ogren - 1) * how : 1) * (ozu(w.player, "merakli") ? 1.12 : 1) * 100) / 100;
}
export const halOf = (p: Player): Hal | "" => (p.duygu?.k ?? "") as Hal | "";

// ---- looking at a life --------------------------------------------------------------------------------------------------------------------------------------
/** What can be seen of it from outside, as numbers. Every one of them is kept somewhere else already. */
function bak(w: World): Record<string, number> {
  const p = w.player,
    d = p.done,
    v = (k: string): number => d[k] ?? 0;
  return {
    okey: v("okey"), kumar: v("gambleNet"), tavla: v("tavlaN"), para: Math.round(p.money + p.fin.bank), moral: p.stats.moral, saglik: p.stats.saglik, saha: v("halisaha"), misafir: v("guest"), parti: v("parti"), balik: p.fish, deniz: v("deniz"),
    kedi: v("purrs"), maas: v("maas"), dans: v("sokDans"), hareket: v("hareket"), tkm: v("tkmAldi"), kart: p.mah?.kart?.tam ?? 0, terfi: v("terfi"), diploma: v("diploma"), derman: v("wish"), tadilat: v("tadilat"), onar: v("mended"), kar: v("bizProfit"),
    rozet: p.huy?.rozet.length ?? 0, bulusma: p.love.lastFlirt, evre: p.love.stage, eski: p.love.exes.length, sayfa: v("kitapPage"), agac: v("agacN"), dua: v("prayed"), hamam: v("hamam"), gezi: v("gezi"), kavga: v("kavga"), yendi: v("yendi"), ceza: v("tramFine"),
    kovdu: p.career.past.length, kesik: Object.keys(p.bills?.cut ?? {}).length, ust: p.mah?.ust?.ger ?? 0, sabika: p.law.sabika, unuttu: v("missed"), dustu: v("fell"), soyuldu: v("muggedDay"), kovala: v("kovalandi"), belirti: p.omur?.acik?.length ?? 0, uyku: p.sleepUntil > 0 && !p.held ? 1 : 0,
    esya: p.house.items.length, laf: w.convo ? (w.npcs.find((n) => n.id === w.convo!.npc)?.rel.player ?? 0) : 999, borc: owes(w) ? 1 : 0,
    hediyem: v("hediyem"), rezil: v("rezil"), kazik: p.elden.items.filter((i) => i.flaw && i.known).length, elden: p.elden.items.length, veda: (p.mah?.f.veda ?? 0) + (p.mah?.f.kveda ?? 0), cenaze: w.folk?.log.filter((q) => q.k === "cenaze").at(-1)?.m ?? 0,
    kin: p.family?.kin.filter((k) => !k.alive).length ?? 0, kaza: p.phone.f.crash ?? 0, su: p.omur?.acik.some((q) => q.k === "deniz") ? 1 : 0,
  };
}
const owes = (w: World): boolean => w.player.rent.owed > 0 || (w.player.bills?.due ?? []).some((b) => b.by < minuteOf(w)) || Object.keys(w.player.bills?.cut ?? {}).length > 0;
/** Behind another door for days on end: a barracks, a cell, a ward, one's people, a room with a view. One's own walls, one's own evenings and the silence in
 *  them are not there to be tired of. */
const baskaYerde = (p: Player): boolean => ["asker", "cezaevi", "tutuklu", "nezaret", "hastane", "memleket", "uzak"].includes(p.held ?? "");
/** What is so for as long as it is so. */
function surer(w: World, m: number): string[] {
  const p = w.player,
    d = duyOf(w),
    day = dayOf(m),
    out: string[] = [];
  if (baskaYerde(p)) {
    d.f.laf = d.f.dinlen = day; // there is always somebody in the next bed
    return [...(p.law.trial && p.law.trial - m < 5 * DAY ? ["mahkemede"] : []), ...(p.stats.saglik < 38 ? ["hastasin"] : [])];
  }
  if (owes(w)) out.push("borclu");
  if (p.law.heat >= 22) out.push("aranma");
  if (p.law.trial && p.law.trial - m < 5 * DAY) out.push("mahkemede");
  const at = p.school.at;
  if (at && at.exam > m && at.exam - m < 3 * DAY) out.push("sinavvar");
  if (p.energy < 14) out.push("uykusuz");
  if (p.hunger >= 80) out.push("ackaldin");
  if (p.stats.saglik < 38) out.push("hastasin");
  if (p.closet.kir >= 80) out.push("dagin");
  if (day - Math.max(p.done.restDay ?? 0, d.f.dinlen ?? 0) > 3 && day > 6) out.push("aynigun");
  if ((d.f.isgun ?? 0) >= 10) out.push("onislegun");
  if (day - (d.f.laf ?? day) >= 3) out.push("yalnizsin");
  if (day >= 40 && sumOf(p, "zevk") < 3 && (d.f.evde ?? 0) > m - 60) out.push("bosduvar");
  return out;
}
const CHANGES = [
  ["saha", "saha"], ["parti", "parti"], ["balik", "balik"], ["deniz", "denize"], ["kedi", "kedi"],
  ["maas", "maas"], ["dans", "dans"], ["kart", "karti"], ["terfi", "terfi"], ["diploma", "diploma"],
  ["derman", "derman"], ["onar", "onardin"], ["kar", "dolukepenk"], ["rozet", "temizgun"], ["dua", "duada"],
  ["hamam", "hamamda"], ["agac", "agaci"], ["ceza", "ceza"], ["kesik", "kesinti"], ["sabika", "yakalandin"],
  ["unuttu", "unuttun"], ["dustu", "dustun"], ["soyuldu", "saldirdilar"], ["kovala", "kovaladi"], ["belirti", "belirti"],
] as const;
/** Every five minutes: what has happened, what still is, and which of them it comes to. */
export function duyguMinute(w: World, m: number): void {
  if (m % 5) return;
  const p = w.player;
  if (!p.duygu) {
    if (dayOf(m) < 1 || w.paper) return;
    duyOf(w).s = bak(w);
    Object.assign(p.duygu!, { f: { laf: dayOf(m), isgun: 0 } });
    return;
  }
  const d = p.duygu,
    was = d.s,
    now = bak(w),
    tod = todOf(m),
    day = dayOf(m);
  d.s = now;
  if (w.paper) {
    d.l = d.l.filter((q) => q[3] > m);
    return;
  }
  const up = (k: string, by = 1): boolean => was[k] !== undefined && now[k] >= was[k] + by,
    down = (k: string, by = 1): boolean => was[k] !== undefined && now[k] <= was[k] - by,
    love = (): string => w.npcs.find((n) => n.id === p.love.who)?.title ?? "O";
  if (w.convo) d.f.laf = day;
  // ---- what has happened
  if (up("okey")) duy(w, "kahvede");
  if (up("kumar", 5) || (up("tavla") && up("moral", 1.5)) || up("tkm")) duy(w, up("tkm") ? "oyun" : "kazandin");
  else if (down("kumar", 5) || (up("tavla") && down("moral", 0.5))) duy(w, "kaybettin");
  for (const [k, why] of CHANGES) if (up(k)) duy(w, why);
  if (up("misafir") && !up("parti")) duy(w, "misafir");
  if (up("tadilat")) duy(w, "eserin", "ev, boyasıyla");
  if (up("yendi")) duy(w, "yendin");
  if (up("kavga")) duy(w, "kavgaettin");
  if (up("bulusma")) duy(w, p.love.stage >= 2 ? "bulusma" : "yakinlik", love());
  if (up("evre")) duy(w, now.evre >= 4 ? "dugun" : "bulusma", love());
  if (up("eski")) duy(w, "ayrildin");
  if (up("kovdu") && p.career.past.at(-1)?.why === "kovuldu") duy(w, "kovuldun");
  if (up("ust", 5)) duy(w, "gurultu");
  if (down("esya") && !p.house.box.length && p.held !== "evis" && down("moral", 3)) duy(w, "calindi");
  if (down("borc")) duy(w, "borcsuz");
  if (up("gezi") && p.nizam?.yan === undefined) duy(w, "dost", "Arkadaşın");
  if (up("kaza") && down("saglik", 5)) duy(w, "kaza");
  else if (up("su")) duy(w, "bogulma");
  else if (down("saglik", 12)) duy(w, "yaralandin");
  if (up("hediyem")) duy(w, "hediye");
  if (up("rezil")) duy(w, "rezil");
  if (up("kazik") && !up("elden")) duy(w, "kazik");
  if (up("veda")) duy(w, "gitti");
  if (up("cenaze") && (w.folk?.now?.rel ?? 0) >= 18) duy(w, "oldu", w.folk!.now!.was.split(" ")[0]);
  if (up("kin")) duy(w, "oldu", p.family!.kin.filter((k) => !k.alive).at(-1)!.name ?? "Annen");
  if (now.laf !== 999 && was.laf !== 999 && down("laf", 4)) duy(w, "lafyedin", w.npcs.find((n) => n.id === w.convo!.npc)!.title);
  if (up("sayfa") && now.sayfa % 3 === 0) duy(w, "okudun");
  // ---- a night, and what it left
  if (was.uyku === 1 && now.uyku === 0) {
    if (d.k === "gergin") p.energy = clamp(p.energy - 8, 4, 100);
    else if (d.k === "huzur") p.energy = clamp(p.energy + 5, 4, 100);
    if (ozu(p, "erkenci") && tod < hm(9)) p.energy = clamp(p.energy + 6, 4, 100);
    if (p.energy >= 88) duy(w, "uykunaldin");
    if (sumOf(p, "zevk") >= 12 && homeComfort(p) >= 2 && p.closet.kir < 60) duy(w, "evin");
    d.f.isgun = (p.done.mesai ?? 0) > (d.f.mesai ?? 0) ? (d.f.isgun ?? 0) + 1 : 0;
    d.f.mesai = p.done.mesai ?? 0;
  }
  // ---- where one is, and what is overhead
  const outside = !p.held && !p.sleepUntil && !p.on;
  if (outside && p.seat && !p.seat.includes(".")) {
    d.f.bank = (d.f.bank ?? 0) + 5;
    if (d.f.bank === 15) duy(w, Math.abs(tod - sunset(day)) <= 30 && w.weather.kind === "clear" ? "gunbatti" : "bankta");
  } else if (d.f.bank) delete d.f.bank;
  if (outside && p.moving && !p.run && isRaining(w, m) && !isWinter(m)) {
    d.f.yag = (d.f.yag ?? 0) + 1;
    if (d.f.yag === 2) duy(w, "yagmurda");
  } else if (d.f.yag) delete d.f.yag;
  if (p.held === "deniz" && was.deniz === now.deniz && (d.f.vapur ?? -1) !== day) {
    d.f.vapur = day;
    duy(w, "vapurda");
  }
  // near enough to the busker to hear the words, for long enough to know the next one
  const ozan = outside && !p.moving ? w.npcs.find((n) => n.act.type === "busk" && !n.hidden && Math.hypot(n.x - p.x, n.y - p.y) < 5) : undefined;
  if (ozan) {
    d.f.ozan = (d.f.ozan ?? 0) + 5;
    if (d.f.ozan === 15) duy(w, "sarki");
  } else if (d.f.ozan) delete d.f.ozan;
  if (tod === hm(21) && p.family && p.held !== "memleket" && day - (d.f.sesleri ?? -99) > 25 && hash(w.seed, day, 9703) < 0.05) {
    d.f.sesleri = day;
    duy(w, "sesleri");
  }
  if (isWinter(m) && isRaining(w, m) && (d.f.kar ?? 0) !== dateOf(m).y + (dateOf(m).mo > 6 ? 1 : 0)) {
    d.f.kar = dateOf(m).y + (dateOf(m).mo > 6 ? 1 : 0);
    duy(w, "ilkkar");
  }
  if (tod === hm(9) && feastOn(day)) duy(w, "bayram");
  if (tod === hm(19) && dowOf(m) === 6 && p.career.job && hash(w.seed, day, 9701) < 0.45) duy(w, "pazaraksami");
  if (atHome(w)) d.f.evde = m;
  // ---- what still is
  for (const why of surer(w, m)) duy(w, why);
  tart(w, m);
  // it shows, and others catch it: once a day each
  if (d.k === "nese" && w.convo && d.f[`g:${w.convo.npc}`] !== day) {
    d.f[`g:${w.convo.npc}`] = day;
    const n = w.npcs.find((q) => q.id === w.convo!.npc);
    if (n && (n.rel.player ?? 0) > -30) n.rel.player = clamp((n.rel.player ?? 0) + 1, -100, 100);
  }
  // among people whoever has made a fool of himself goes on being one, and whoever is afraid is less so
  if ((d.k === "utanc" || d.k === "korku") && outside) {
    const near = w.npcs.filter((n) => visible(n) && Math.hypot(n.x - p.x, n.y - p.y) < 6).length;
    if (near >= 5) for (const q of d.l) {
      if (q[0] === "utanc") q[3] += 3;
      else if (q[0] === "korku" && q[1] !== "fobi") q[2] *= 0.96;
    }
  }
  // whoever grieves does not feel like eating; whoever has had enough does not feel like anything
  if (d.k === "keder" && p.hunger > 12) p.hunger = Math.max(12, p.hunger - 0.12);
  // as far down as gladness goes up: it is a weight, not a pit
  if (d.k === "biktim" && tod % 60 === 0 && p.stats.moral > 28) bump(p, "moral", -0.35);
  if (d.k === "nese" && tod % 60 === 0 && p.stats.moral < 72) bump(p, "moral", 0.35);
}

// ---- the page ----------------------------------------------------------------------------------------------------------------------------------------------
/** Why, in sentences: the heaviest first. */
export function nedenler(w: World, m = minuteOf(w)): { k: Hal; ad: string; t: string; g: number; saat: number }[] {
  return [...(w.player.duygu?.l ?? [])].map((q) => ({ k: q[0] as Hal, ad: HALLER[q[0] as Hal].ad, t: NEDEN[q[1]].t.replaceAll("{ad}", q[4] ?? "Biri").replaceAll("{ne}", q[4] ?? "bir şey"), g: Math.round(kalan(q, m)), saat: Math.max(0, (q[3] - m) / 60) })).sort((a, b) => b.g - a.g);
}
export const halAdi = (p: Player): string => HALLER[halOf(p) as Hal]?.ad ?? SAKIN.ad;
/** What can be done about it just now, and why not. */
export function bakimlar(w: World): { id: string; label: string; not: string; off?: string }[] {
  const p = w.player,
    d = duyOf(w),
    m = minuteOf(w),
    home = atHome(w),
    felt = new Set(terazi(w, m).filter(([, g]) => g >= 8).map(([k]) => k));
  return BAKIM.filter((b) => (Object.keys(b.kalan) as Hal[]).some((k) => felt.has(k))).map((b) => ({
    id: `bak:${b.id}`, label: b.label, not: b.not,
    ...((d.f[`bak:${b.id}`] ?? -1e9) > m - 180 ? { off: "az önce yaptın" } : b.evde && !home ? { off: "evde olur" } : p.held || p.sleepUntil ? { off: "şimdi olmaz" } : {}),
  }));
}
/** One of them, done. */
export function bakimAct(w: World, id: string): string {
  const b = BAKIM.find((q) => q.id === id),
    m = minuteOf(w);
  if (!b || bakimlar(w).find((q) => q.id === `bak:${id}`)?.off) return "Şimdi olmaz.";
  const d = duyOf(w);
  d.f[`bak:${id}`] = m;
  d.f.bakim = (d.f.bakim ?? 0) + 1;
  for (const q of d.l) q[2] *= b.kalan[q[0] as Hal] ?? 1;
  if (id === "nefes" && !d.l.some((q) => q[0] === "huzur")) duy(w, "nefeste");
  tart(w, m);
  hold(w, "bakim", b.dk);
  w.player.done.restDay = dayOf(m);
  return b.said[Math.floor(hash(w.seed, m, hashStr(id)) * b.said.length)];
}

// ---- one more thing to say ----------------------------------------------------------------------------------------------------------------------------------
/** What can be said about it to this one. */
export function duyguOptions(w: World, n: Npc): ConvoOpt[] {
  const p = w.player,
    d = p.duygu;
  if (!d?.k || d.g < 22 || (d.f.dert ?? -1e9) > minuteOf(w) - 150) return [];
  return DERTLER.flatMap((t, i) => (t.k === d.k && (n.rel.player ?? 0) >= t.need ? [{ id: `duy:${i}`, label: t.label }] : [])).slice(0, 2);
}
export function duyguSay(w: World, n: Npc, opt: string): string {
  const t = DERTLER[Number(opt.slice(4))],
    p = w.player,
    d = duyOf(w),
    m = minuteOf(w);
  if (!t || d.k !== t.k) return "\"Neyse\" dedin. Neyse.";
  d.f.dert = m;
  p.done.dert = (p.done.dert ?? 0) + 1;
  // told once it is news; told twice it is something else
  if (t.k === "gurur" && d.f.ovdu === d.m) {
    n.rel.player = clamp((n.rel.player ?? 0) - 1.5, -100, 100);
    for (const q of d.l) if (q[0] === "gurur") q[2] *= 0.6;
    tart(w, m);
    return KIBIR.replaceAll("{ad}", n.title);
  }
  if (t.k === "gurur") d.f.ovdu = d.m;
  for (const q of d.l) if (q[0] === t.k) q[2] = Math.min(90, q[2] * t.kalan);
  n.rel.player = clamp((n.rel.player ?? 0) + t.rel, -100, 100);
  if (t.rel < 0) bump(p, "maneviyat", -1);
  else {
    bump(p, "moral", 1.5);
    p.done.restDay = dayOf(m);
  }
  tart(w, m);
  return t.t[Math.floor(hash(w.seed, hashStr(n.id), m) * t.t.length)].replaceAll("{ad}", n.title);
}
