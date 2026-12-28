// The people one comes from. They live in their own town and ring of a Sunday evening; what is said to them is remembered
// there, as it is here. One can go to them for a few days, or have them come and sleep in one's bed. They lend without
// interest and ask about it at the feast. What they say is in world/family/kin.ts and world/family/stay.ts.
import type { Family, Kin, Look, World } from "../../core/types.ts";
import { allHere } from "../../core/late.ts";
import { DAY, dateOf, dateText, dayOf, dowOf, hm, minuteOf, todOf } from "../../core/time.ts";
import { hash, hashStr, pick2, rint2, rnd2 } from "../../core/rng.ts";
import { priced, r2, tl } from "../../core/money.ts";
import { able } from "../money/purse.ts";
import { feastFrom } from "../../core/season.ts";
import { AKRABA, RINGS_PL, TOWNS_PL, YERLI_ARAMA } from "../../world/family/pl.ts";
import { plGunu } from "../../world/time/plgun.ts";
import { yurdu } from "../street/sinir.ts";
import { burasi, evSemti, ulkesi } from "../yer.ts";
import { FIRST } from "../../world/district.ts";
import { HOUSES, KIN_NAMES, RINGS, SIBLING_JOBS, TOWNS, houseOf, townOf, type KinWho, type Ring } from "../../world/family/kin.ts";
import { AUNT, BACK, CALLED, LENT, STAY, type Stay } from "../../world/family/stay.ts";
import { AFTER } from "../../world/family/heir.ts";
import { ablative } from "../../core/suffix.ts";
import { bump } from "../stats.ts";
import { carriesIllegal, hold } from "../body/vice.ts";
import { chanceOf } from "../people/story.ts";
import { watch } from "../time/routine.ts";
import { planOn, text } from "../phone.ts";
import { agenda, callOff, whenWord } from "../time/agenda.ts";
import { fromPurse } from "../money/estate.ts";
import { dirtOf } from "../work/orders.ts";
import { atHome, homeComfort } from "./house.ts";
import { priceOf } from "../money/market.ts";
import type { View, WayOut } from "../work/career.ts";
import type { Way } from "../../world/work/moments.ts";

/** Cut in a woman's way (render/folk.ts). */
const LADY = 1 << 20;
const clamp = (v: number): number => Math.max(0, Math.min(100, v));
/** What a quarter coin fetches at the jeweller's. */
export const coinOf = (w: World): number => Math.round(priceOf(w.eco, "altin") * 1.6065);

// ---- who they are ----------------------------------------------------------------------------------------------------------------------
/** The family of a new life: the house and the town that were chosen, or what the dice of its seed say. Nothing is drawn from
 *  the streams of luck, so that a life with a family is otherwise the same life. */
export function makeFamily(w: World, ev = w.player.bio.ev ?? "", town = w.player.bio.town ?? ""): Family {
  const p = w.player,
    b = p.bio,
    own = hashStr(p.name) % 9973,
    // twice over: neighbouring numbers must not give neighbouring faces
    h = (k: number): number => hash(Math.floor(hash(w.seed, own, 4000 + k * 37) * 2147483647), k, 91),
    of = <T>(list: readonly T[], k: number): T => list[Math.floor(h(k) * list.length)],
    house = HOUSES.find((q) => q.id === ev) ?? (b.origin === "memur" && h(1) < 0.6 ? houseOf("memur") : b.origin === "esnaf" && h(1) < 0.6 ? houseOf("esnaf") : of(HOUSES, 2)),
    pl = yurdu(w) === "pl",
    adlar = pl ? AKRABA : KIN_NAMES,
    place = pl ? (TOWNS_PL.find((q) => q.id === town) ?? (b.kok === "pl.londra" && h(3) < 0.5 ? townOf("londra") : of(TOWNS_PL.filter((q) => q.id !== "londra"), 4))) : TOWNS.find((q) => q.id === town) ?? (b.origin === "gurbetci" && h(3) < 0.8 ? townOf("duisburg") : of(TOWNS.filter((q) => q.id !== "duisburg"), 4)),
    ma = Math.min(90, b.age + 18 + Math.floor(h(5) * 15)),
    pa = Math.min(92, ma - 1 + Math.floor(h(6) * 9)),
    split = house.id === "dagilmis",
    grey = (age: number, k: number): number => (age >= 64 ? 6 : age >= 50 ? 5 : p.look.hair < 5 ? p.look.hair : Math.floor(h(k) * 4)),
    skin = (k: number): number => Math.max(0, Math.min(5, p.look.skin + Math.floor(h(k) * 3) - 1)),
    girl = h(8) < 0.5,
    face = (sex: "k" | "e", age: number, k: number): Look =>
      sex === "k"
        ? { skin: skin(k), hair: grey(age, k + 1), style: age >= 40 ? of([6, 6, 3, 2], k + 2) : of([2, 8, 3, 5], k + 2), top: Math.floor(h(k + 3) * 13), bottom: Math.floor(h(k + 4) * 6), build: Math.floor(h(k + 5) * 2.2), extra: LADY | (age >= 40 ? 576 : 0) }
        : { skin: skin(k), hair: grey(age, k + 1), style: of([0, 1, 0, 5], k + 2), top: Math.floor(h(k + 3) * 13), bottom: Math.floor(h(k + 4) * 6), build: Math.floor(h(k + 5) * 3), extra: age >= 40 ? of([1, 65, 64, 5], k + 6) : 0 },
    man = (id: Kin["id"], sex: "k" | "e", age: number, job: string, k: number, rel: number, alive = true): Kin => ({
      id, name: of(id === "kardes" ? adlar[sex] : adlar[id], k + 7), sex, age, job, look: face(sex, age, k), rel: Math.round(rel + h(k + 8) * 20), sag: Math.round(clamp(104 - Math.max(0, age - 42) * 0.85 - h(k + 9) * 14)), alive,
    }),
    sis = Math.max(15, b.age - 2 - Math.floor(h(9) * 9));
  return {
    ev: house.id, town: place.id,
    kin: [
      man("anne", "k", ma, of(house.anne, 10), 20, split ? 56 : 64, ma <= 80 || h(11) < 0.35),
      man("baba", "e", pa, of(house.baba, 12), 40, split ? 34 : 50, pa <= 82 || h(13) < 0.35),
      man("kardes", girl ? "k" : "e", sis, sis < 18 ? SIBLING_JOBS[0][1] : of(SIBLING_JOBS.filter(([from]) => from && from <= sis), 14)[1], 60, 46),
    ],
    next: sunday(START, 4, h(15)), debt: 0, due: 0, gold: 0, visit: null, f: {},
  };
}
const START = hm(7);
/** The first Sunday evening at least so many days away; `k` moves it about within the hour. */
function sunday(m: number, after: number, k: number): number {
  let d = dayOf(m) + after;
  while (dowOf(d * DAY) !== 6) d++;
  return d * DAY + hm(19, 30) + Math.floor(k * 70);
}
export const kinOf = (f: Family, id: KinWho): Kin => f.kin.find((q) => q.id === id)!;
export const ageNow = (w: World, k: Kin): number => k.age + Math.floor(dayOf(minuteOf(w)) / 365);
/** "Annen", "baban", or the name: how one speaks of them. */
export const kinName = (k: Kin): string => (k.id === "anne" ? "Annen" : k.id === "baba" ? "Baban" : k.name);
/** How close they are taken together, of those who are there to be close to. */
export function warmth(f: Family): number {
  const l = f.kin.filter((k) => k.alive);
  return l.length ? l.reduce((s, k) => s + k.rel, 0) / l.length : 0;
}
/** Everything that stands in curly brackets in what they say. */
export function said(w: World, f: Family, t: string, ill = "baba", alone = guestsOf(f)[0]): string {
  const son = w.player.bio.sex !== "k",
    place = townOf(f.town),
    own: Record<string, string> = {
      sen: son ? "oğlum" : "kızım", aday: son ? "kızı" : "oğlu", abi: son ? "abi" : "abla", kar: kinOf(f, "kardes").name, anne: kinOf(f, "anne").name, baba: kinOf(f, "baba").name,
      koli: place.koli, hava: place.hava, yer: place.name, ev: houseOf(f.ev).name.toLocaleLowerCase("tr"), hasta: ill === "anne" ? "annen" : "baban",
      konuk: alone ? kinName(alone).toLocaleLowerCase("tr") : "annen",
      ...(place.tren
        ? { aracla: "trenle", aracta: "trende", gara: "gara", kalkti: "Tren kalktı. Camdan", poset: "Dönüşte annen trene bir poşet verdi. Kondüktör poşete ayrı bilet kesecekti." }
        : place.air
        ? { aracla: "uçakla", aracta: "uçakta", gara: "havaalanına", kalkti: "Kontrol kapısının ardından", poset: "Dönüşte annenin poşeti bavula sığmadı. Montunun ceplerinde üç kilo peynirle uçtun." }
        : { aracla: "otobüsle", aracta: "otobüste", gara: "otogara", kalkti: "Otobüs kalktı. Camdan", poset: "Dönüşte annen otobüse bir poşet verdi. Muavin poşete ayrı bilet kesecekti." }),
    };
  const q = priced(t);
  return q.replace(/\{(\w+)\}/g, (all, k: string, at: number) => (own[k] === undefined ? all : opening(q, at, own[k])));
}
/** Whatever opens a sentence is written with a capital. */
export const opening = (t: string, at: number, q: string): string => (/(^"?|[.!?]"? "?|: ")$/.test(t.slice(0, at)) ? q.charAt(0).toLocaleUpperCase("tr") + q.slice(1) : q);

// ---- when the telephone rings --------------------------------------------------------------------------------------------------------
/** Whether this is something they could ring about just now. */
function fits(w: World, f: Family, r: Ring, day: number): boolean {
  const p = w.player,
    last = f.f[`ara:${r.id}`],
    from = kinOf(f, caller(f, r));
  if (!from.alive || (r.ev && !r.ev.includes(f.ev)) || (last !== undefined && (!r.gap || day - last < r.gap))) return false;
  switch (r.if) {
    case undefined: return true;
    case "bekar": return p.love.stage < 3;
    case "evli": return p.love.stage === 4 && !p.love.kids.length && !p.love.expecting;
    case "issiz": return !p.career.job && !p.shop && !p.biz && !p.career.pension;
    case "isli": return !!p.career.job && !p.career.job.off;
    case "sabikali": return p.law.sabika > 0;
    case "dukkanli": return !!p.shop;
    case "okullu": return !!p.school.at;
    case "hasta": return !!f.f.hasta;
    case "yakin": return from.rel >= 60;
    case "bozdurdu": return !!f.f.bozdurdu;
    case "kuskun": return kinOf(f, "anne").alive && kinOf(f, "anne").rel < 32;
    case "borclu": return f.debt > 0 && minuteOf(w) > f.due;
    case "uzak": return from.rel >= 45;
    case "mulksuz": return !p.props.length;
    case "mulklu": return p.props.length > 0;
    case "bayram": return false; // that one has a day of its own
    case "ikisi": return kinOf(f, "anne").alive && kinOf(f, "baba").alive;
  }
}
/** What one's people ring about: those in Poland have a carp, a wedding that is mended on the second day, and a day for one's name. */
const aramalar = (w: World): Ring[] => (yurdu(w) === "pl" ? [...RINGS.filter((q) => !YERLI_ARAMA.has(q.id)), ...RINGS_PL] : RINGS);
const aramaOf = (id: string | undefined): Ring | undefined => RINGS.find((q) => q.id === id) ?? RINGS_PL.find((q) => q.id === id);
/** Whether the feast everybody goes home for begins on a day. */
const bayramGunu = (w: World, day: number): boolean => (yurdu(w) === "pl" ? ["wigilia", "paskalya"].includes(plGunu(day) || (plGunu(day + 1) === "dyngus" ? "paskalya" : "")) : feastFrom(day).day === day);
/** Whoever is ill does not ring about it: the other one does. */
const illOne = (f: Family): KinWho => (f.f.hasta === 1 ? "anne" : "baba");
const caller = (f: Family, r: Ring): KinWho => (r.if === "hasta" && illOne(f) === "anne" ? (kinOf(f, "baba").alive ? "baba" : "kardes") : r.id === "hasta" && !kinOf(f, "anne").alive ? "kardes" : r.who);
function choose(w: World, f: Family): Ring {
  const day = dayOf(minuteOf(w)),
    arama = aramalar(w),
    list = arama.filter((r) => fits(w, f, r, day)),
    weight = (r: Ring): number => (r.w ?? 1) * (r.id === "evlen" ? houseOf(f.ev).baski : 1);
  if (!list.length) return arama.filter((r) => kinOf(f, r.who).alive && r.if !== "bayram" && r.gap).sort((a, b) => (f.f[`ara:${a.id}`] ?? 0) - (f.f[`ara:${b.id}`] ?? 0))[0] ?? arama[0];
  let at = rnd2(w) * list.reduce((s, r) => s + weight(r), 0);
  return list.find((r) => (at -= weight(r)) < 0) ?? list[0];
}
/** Where nobody can be reached. */
const SHUT = new Set(["cezaevi", "tutuklu", "nezaret", "asker", "hastane", "memleket", "uzak"]);
const busy = (w: World): boolean => {
  const p = w.player;
  return !!(p.held || p.sleepUntil || p.career.at || w.convo || w.fight || w.over);
};
export function familyMinute(w: World, m: number): void {
  const p = w.player,
    tod = todOf(m);
  if (!p.family) {
    // a life from before there was anybody to ring: an aunt tells it where it comes from
    if (tod !== hm(9) || !p.bio.sex || !allHere()) return;
    p.family = makeFamily(w);
    p.family.f.teyze = 1;
    p.family.next = sunday(m, 1, hash(w.seed, 77));
    return;
  }
  const f = p.family;
  if (tod === hm(6)) morning(w, f, m);
  if (f.visit) visiting(w, f, m);
  if (m % 5) return;
  // the eve of a feast has a call of its own
  if (tod === hm(17) && !SHUT.has(p.held ?? "") && !f.visit && kinOf(f, "anne").alive) {
    const day = dayOf(m);
    if (bayramGunu(w, day + 1) && f.f.arife !== day) {
      f.f.arife = day;
      f.f.bayram = m;
    }
  }
  const eve = f.f.bayram ?? 0;
  if (eve && m - eve > 5 * 60) f.f.bayram = 0;
  else if (eve && !busy(w)) {
    f.f.bayram = 0;
    p.career.at = { k: "aile", id: "ara", m, what: yurdu(w) === "pl" ? "swieta" : "bayram" };
    return;
  }
  if (m < f.next) return;
  if (SHUT.has(p.held ?? "") || f.visit) f.next = sunday(m, 6, rnd2(w));
  else if (busy(w)) {
    if (m - f.next > 95) missed(w, f, m);
  } else {
    if (f.f.teyze) {
      p.career.at = { k: "aile", id: "ara", m, what: "teyze" };
      f.f.teyze = 0;
    } else {
      const r = choose(w, f);
      p.career.at = { k: "aile", id: "ara", m, what: r.id };
    }
    f.next = sunday(m, rnd2(w) < 0.45 ? 6 : 13, rnd2(w));
  }
}
const LEFT = ["Aradım açmadın. Müsait olunca ararsın. Müsait ol.", "Bir şey yok. Bir şey olsa söylerdim. Ara.", "Telefonun mu kapalı sen mi kapalısın", "Aradım. Çaldı. Çaldı. Neyse", "yemeğini ye"];
/** It rang and nobody took it up. */
export function missed(w: World, f = w.player.family, m = minuteOf(w)): void {
  if (!f) return;
  const from = kinOf(f, "anne").alive ? "anne" : kinOf(f, "baba").alive ? "baba" : "kardes";
  f.next = (dayOf(m) + 2) * DAY + hm(19, 30) + rint2(w, 0, 60);
  f.f.acmadi = (f.f.acmadi ?? 0) + 1;
  kinOf(f, from).rel = clamp(kinOf(f, from).rel - 2);
  text(w, "memleket", LEFT[Math.floor(hash(w.seed, dayOf(m), 63) * LEFT.length)]);
}

// ---- what has come up, laid out and answered ---------------------------------------------------------------------------------------
const costOf = (fx: string): number => fx.split(" ").reduce((s, q) => s + (q[0] === "p" && Number(q.slice(1)) < 0 ? -Number(q.slice(1)) : 0), 0);
/** What is given without having to think about it. */
const SMALL = 60;
const daysOf = (fx: string): number => Number(/(?:^| )z(\d+)/.exec(fx)?.[1] ?? 0);
export const tripFare = (f: Family): number => townOf(f.town).fare * 2;
/** Which way to go about it, as it stands there: with its price, where it has one and does not say so. */
const wayOut = (w: World, q: Way, i: number, say: (t: string) => string): WayOut => {
  const fx = q[3],
    f = w.player.family,
    cost = costOf(fx),
    days = daysOf(fx),
    note = [cost && !q[0].includes("₺") ? tl(cost) : "", days && f ? `${days} gün, yol ${tl(tripFare(f))}` : ""].filter(Boolean).join(" · ");
  return { id: String(i), label: say(q[0]) + (note ? ` · ${note}` : ""), ...(cost > SMALL || /(?:^| )[zy]\d/.test(fx) ? { far: true } : {}), ...(q[1] ? { check: q[1], chance: chanceOf(w.player, { attr: q[1][0], diff: q[1][1] }) } : {}) };
};
const rich = (w: World): number => able(w.player);
export function familyView(w: World): View | null {
  const p = w.player,
    f = p.family,
    at = p.career.at;
  if (!f || !at) return null;
  if (at.what === "teyze") return { k: "aile", title: `Telefon · ${townOf(f.town).name}`, who: { name: "Teyzen", look: { ...kinOf(f, "anne").look, style: 3, top: 10 } }, text: said(w, f, AUNT), ways: [{ id: "0", label: "\"Unutmadım teyze\"" }, { id: "1", label: "\"Annemin numarasını ver\"" }] };
  if (at.id === "kal") {
    const q = STAY.find((x) => x.id === at.what);
    if (!q) return null;
    const k = q.who === "konuk" ? guestsOf(f)[0] : here(f, q.who);
    return { k: "aile", title: "Evde misafir var", who: { name: kinName(k), look: k.look }, text: said(w, f, q.text), ways: open(w, q.ways, (t) => said(w, f, t)) };
  }
  const r = aramaOf(at.what);
  if (!r) return null;
  const k = kinOf(f, caller(f, r)),
    ill = illOne(f);
  return { k: "aile", title: `Telefon · ${townOf(f.town).name}`, who: { name: kinName(k), look: k.look }, text: said(w, f, r.text, ill), ways: open(w, r.ways, (t) => said(w, f, t, ill)) };
}
/** Whether a border lies between them and a quarter: nobody gets on a coach for that, either way. */
const sinirda = (w: World, semt: string): boolean => ulkesi(semt) !== yurdu(w);
/** The ways that can be gone and paid for; if none can, the last is left standing and takes what there is. */
export function open(w: World, ways: Way[], say: (t: string) => string): WayOut[] {
  const all = ways.map((q, i) => ({ q, o: wayOut(w, q, i, say) })),
    can = all.filter(({ q }) => costOf(q[3]) <= rich(w) && !(daysOf(q[3]) && (sinirda(w, burasi(w)) || ties(w, daysOf(q[3])))) && !(/(?:^| )y\d/.test(q[3]) && sinirda(w, evSemti(w))));
  return (can.length ? can : all.slice(-1)).map((x) => x.o);
}
/** Whoever of the two is here, if the one a thing is about is not. */
const here = (f: Family, who: "anne" | "baba"): Kin => (kinOf(f, who).alive ? kinOf(f, who) : kinOf(f, who === "anne" ? "baba" : "anne"));
export function familyAct(w: World, id: string, ok: boolean): string {
  const p = w.player,
    f = p.family!,
    at = p.career.at!,
    day = dayOf(minuteOf(w));
  p.career.at = null;
  p.done.aile = (p.done.aile ?? 0) + 1;
  if (at.what === "teyze") {
    for (const k of f.kin) k.rel = clamp(k.rel + (id === "1" ? 4 : 1));
    return id === "1" ? "Numarayı iki kere tekrar ettirdi, ikisinde de başka söyledi. İkincisi doğruymuş. Telefonunda artık \"Aile\" var." : "\"Biliyordum,\" dedi. Kapatmadan herkesin yaşını saydı. Telefonunda artık \"Aile\" var.";
  }
  const stay = at.id === "kal" ? STAY.find((x) => x.id === at.what) : undefined,
    ring = stay ? undefined : aramaOf(at.what),
    q = (stay ?? ring)!,
    way = q.ways[Number(id)],
    who = stay ? (stay.who === "konuk" ? guestsOf(f)[0].id : here(f, stay.who).id) : caller(f, ring!),
    ill = illOne(f),
    out = said(w, f, (ok ? way[2] : way[4]) ?? way[2], ill);
  f.f[`${stay ? "kal" : "ara"}:${q.id}`] = day;
  if (ring?.if === "hasta") f.f.hasta = 0;
  if (ring?.id === "ceyrek") f.f.bozdurdu = 0;
  const more = settle(w, f, (ok ? way[3] : way[5]) ?? "", who, ill);
  if (stay) f.f.bugun = day;
  return more ? `${out} ${more}` : out;
}
/** Leave behind what a way out leaves behind; says whatever comes of it besides. */
function settle(w: World, f: Family, fx: string, who: KinWho, ill: KinWho): string {
  const p = w.player,
    other: KinWho = who === "anne" ? "baba" : "anne",
    rel = (id: KinWho, v: number): void => void (kinOf(f, id).alive && (kinOf(f, id).rel = clamp(kinOf(f, id).rel + v)));
  let more = "";
  for (const q of fx.split(" ")) {
    const v = Number(q.slice(1));
    if (!v) continue;
    if (q[0] === "r") rel(who, v);
    else if (q[0] === "a") rel(other, v);
    else if (q[0] === "k") rel("kardes", v);
    else if (q[0] === "m") bump(p, "moral", v);
    else if (q[0] === "i") bump(p, "itibar", v * 0.5);
    else if (q[0] === "e") p.energy = Math.max(4, Math.min(100, p.energy + v));
    else if (q[0] === "p") {
      if (v > 0) {
        p.fin.bank = r2(p.fin.bank + v);
        watch.purse?.("aile", v);
      } else fromPurse(w, Math.min(-v, rich(w)), "aile");
    } else if (q[0] === "d") more = borrow(w, f, v);
    else if (q[0] === "g") f.gold += v;
    else if (q[0] === "f") p.inv.erzak = (p.inv.erzak ?? 0) + v;
    else if (q[0] === "s") kinOf(f, ill).sag = clamp(kinOf(f, ill).sag + v);
    else if (q[0] === "c") p.house.dirt = Math.max(0, dirtOf(p) + v);
    else if (q[0] === "b") share(w, v);
    else if (q[0] === "q") {
      const sum = Math.min(r2((f.debt * v) / 100), rich(w));
      if (sum > 0) more = payHome(w, sum);
    } else if (q[0] === "z") more = depart(w, v);
    else if (q[0] === "y") more = coming(w, f, v);
  }
  return more;
}
/** A plate goes to the neighbours who are nearest to one's heart. */
function share(w: World, n: number): void {
  const list = w.npcs.filter((q) => (q.rel.player ?? 0) > -10).sort((a, b) => (b.rel.player ?? 0) - (a.rel.player ?? 0)).slice(0, n * 2);
  for (let i = 0; i < n && list.length; i++) {
    const q = list.splice(Math.floor(rnd2(w) * list.length), 1)[0];
    q.rel.player = Math.min(100, (q.rel.player ?? 0) + 2.5);
  }
}

// ---- there and here ----------------------------------------------------------------------------------------------------------------------
/** What keeps one here for so many days: a day in court, an exam, a wedding of one's own. Word cannot be sent to those. */
export function ties(w: World, days: number): string {
  const p = w.player,
    f = p.family;
  if (!f?.kin.some((k) => k.alive)) return "Evde kimse kalmadı.";
  if (f.visit) return "Onlar zaten sende.";
  if (p.errand) return "Elinde birinin emaneti var; önce onu götür.";
  const back = backFrom(w, f, days),
    g = p.phone.gig;
  if (g && (g.kind !== "vardiya" || g.start! < back)) return "Elinde bir iş var; önce onu bitir ya da bırak.";
  return clash(w, back);
}
/** Of what cannot be put off, whatever falls before one is back; `from` is when one would set out (sim/play/yol.ts). */
export function clash(w: World, back: number, from = minuteOf(w)): string {
  const e = agenda(w, Math.ceil((back - minuteOf(w)) / DAY) + 1).find((x) => x.m < back && x.m >= from - 60 && STAYS.has(x.id));
  return e ? `${e.title} var: ${whenWord(w, e.m)}.` : "";
}
const STAYS = new Set(["dava", "bosanma", "sevk", "yoklama", "sinav", "gorusme", "dugun", "baskin"]);
/** When somebody who leaves now for so many days is here again. */
const backFrom = (w: World, f: Family, days: number): number => minuteOf(w) + days * DAY + townOf(f.town).hours * 120;
/** Why one cannot go there just now, or "". */
export function tripWhy(w: World, days = 2): string {
  const p = w.player,
    f = p.family;
  if (!f) return "Gidecek yer yok.";
  if (sinirda(w, burasi(w))) return "Arada sınır var; önce uçak.";
  if (p.held || p.sleepUntil || w.convo || w.fight) return "Şimdi olmaz; elin dolu.";
  return ties(w, days) || (rich(w) < tripFare(f) ? `Bilet ${tl(tripFare(f))}.` : "");
}
/** Whoever was promised something in those days, and whoever pays one's wage, is told. The days one has coming are paid, the rest are not. */
export function goneUntil(w: World, back: number): string {
  const p = w.player,
    m = minuteOf(w),
    j = p.career.job,
    // whoever was promised a glass of tea in those days is told, not left sitting there
    told = p.phone.meets.filter((q) => q.m < back);
  for (const q of told) callOff(w, q.who);
  if (j) {
    // the road counts as well: back at work the morning after the coach
    const gone = dayOf(back) - dayOf(m),
      paid = Math.min(j.leave, gone);
    j.leave -= paid;
    j.worked += paid;
    j.away = dayOf(back) + 1;
    j.note = clamp(j.note - 1.5 * (gone - paid));
  }
  return !told.length ? "" : told.length === 1 ? ` ${w.npcs.find((n) => n.id === told[0].who)?.title ?? "Söz verdiğin"} haber aldı; çay dönüşe kaldı.` : ` ${told.length} kişiye "dönünce" yazdın.`;
}
/** Off to the coach station. Whoever has a job asks for the days: the ones they have coming are paid, the rest are not. */
export function depart(w: World, days: number): string {
  const p = w.player,
    f = p.family!,
    m = minuteOf(w),
    t = townOf(f.town),
    fare = tripFare(f);
  let how = "";
  if (!fromPurse(w, fare, "aile")) {
    // a ticket is always found: somebody there pays for it and writes it down
    f.debt = r2(f.debt + fare);
    f.due ||= m + 120 * DAY;
    how = " Bileti baban aldı, deftere de yazdı.";
  }
  const back = backFrom(w, f, days);
  how += goneUntil(w, back);
  f.f.gitti = dayOf(m);
  f.f.kal = days;
  p.done.memleket = (p.done.memleket ?? 0) + 1;
  p.career.f.memleket = 1;
  hold(w, "memleket", back - m);
  return `${t.name}, ${said(w, f, "{aracla}").toLocaleLowerCase("tr")} ${t.hours} saat.${how}`;
}
/** Of one's own accord, from the telephone. */
export function goHome(w: World, days: number): string {
  const f = w.player.family,
    why = tripWhy(w, days);
  if (!f || why) return why;
  const last = f.f.gitti ?? -99,
    since = dayOf(minuteOf(w)) - last,
    k = since < 20 ? 0.25 : since < 45 ? 0.6 : 1;
  for (const q of f.kin) if (q.alive) q.rel = clamp(q.rel + (4 + days * 2) * k);
  return `Haber vermeden gitmedin; verince üç gün önceden sofra kuruluyor. ${depart(w, days)}`;
}
/** A minute of being there: fed, rested, and asked about. */
export function thereMinute(w: World, m: number): void {
  const p = w.player;
  p.hunger += (6 - p.hunger) * 0.02;
  p.energy = Math.min(100, p.energy + 0.12);
  p.cold = 0;
  if (m % 60 === 0) bump(p, "moral", 0.25);
}
/** Off the coach again. */
export function homeAgain(w: World): string {
  const p = w.player,
    f = p.family;
  p.closet.kir = 0;
  if (!f) return "Döndün.";
  const list = [...BACK.hep, ...(BACK[f.ev] ?? [])],
    line = said(w, f, list[Math.floor(hash(w.seed, dayOf(minuteOf(w)), 71) * list.length)]);
  p.inv.erzak = Math.min(12, (p.inv.erzak ?? 0) + 2);
  if (f.f.cenaze !== undefined) {
    delete f.f.cenaze;
    return AFTER;
  }
  // the debt that was not to be hurried is on the table at every meal
  const due = f.debt > 0 && minuteOf(w) > f.due;
  if (due) for (const k of f.kin) if (k.alive && k.id !== "kardes") k.rel = clamp(k.rel - 3);
  return `${line}${due ? ` Sofrada bir de borcun vardı; tuz istenir gibi istendi: ${tl(f.debt)}.` : ""}`;
}
/** They come: when, and for how long. */
function coming(w: World, f: Family, days: number): string {
  const m = minuteOf(w),
    from = (dayOf(m) + 1) * DAY + hm(11, 30);
  if (f.visit) return "";
  f.visit = { from, until: from + days * DAY - hm(1, 30) };
  f.f.geldi = dayOf(m);
  return `${dateText(from, false)} öğlene doğru ${list(f)} kapıda.`;
}
const list = (f: Family): string => {
  const l = guestsOf(f).map((k) => k.id);
  return l.length === 2 ? "annenle baban" : l[0] === "anne" ? "annen" : l[0] === "baba" ? "baban" : "kardeşin";
};
/** Who comes when they come: the two of them, or from a house that fell apart the one who is closer. */
export function guestsOf(f: Family): Kin[] {
  const l = f.kin.filter((k) => k.alive && k.id !== "kardes");
  if (!l.length) return f.kin.filter((k) => k.alive).slice(0, 1);
  return f.ev === "dagilmis" && l.length > 1 ? [l[0].rel >= l[1].rel ? l[0] : l[1]] : l;
}
export function inviteWhy(w: World): string {
  const f = w.player.family;
  if (!f) return "Çağıracak kimse yok.";
  if (sinirda(w, evSemti(w))) return "Arada sınır var; bu yaşta pasaport kuyruğuna girmiyorlar.";
  const day = dayOf(minuteOf(w));
  if (f.visit) return minuteOf(w) < f.visit.from ? "Yoldalar sayılır." : "Zaten sende kalıyorlar.";
  if (!guestsOf(f).length) return "Gelecek kimse kalmadı.";
  if (day - (f.f.geldi ?? -99) < 45) return "Daha yeni geldiler; valiz soğusun.";
  if (Math.max(...guestsOf(f).map((k) => k.rel)) < 38) return "Aranız limoni; önce bir telefon.";
  return "";
}
export function invite(w: World): string {
  const f = w.player.family,
    why = inviteWhy(w);
  return !f || why ? why : `"Zahmet vermeyelim," dedi annen. Arkada fermuar sesi vardı. ${coming(w, f, 5)}`;
}
/** Days with them in the flat. */
function visiting(w: World, f: Family, m: number): void {
  const p = w.player,
    v = f.visit!,
    tod = todOf(m);
  if (m === v.from) {
    if (SHUT.has(p.held ?? "")) {
      // a shut door, a neighbour, and a long way back
      f.visit = null;
      for (const k of guestsOf(f)) k.rel = clamp(k.rel - 6);
      text(w, "memleket", p.held === "cezaevi" || p.held === "tutuklu" || p.held === "nezaret" ? "Geldik evladım. Komşun söyledi nerede olduğunu. Bir şey demeyeceğim. Kıyafet bıraktık." : `Geldik kapıdaydık, yokmuşsun. ${evSemti(w) === FIRST ? "Müzeyyen Hanım" : "Komşun"} çay verdi, döndük. Sağlık olsun.`);
      return;
    }
    const dirt = dirtOf(p),
      nice = homeComfort(p);
    for (const k of guestsOf(f)) k.rel = clamp(k.rel + (dirt > 60 ? -3 : 2) + (nice >= 3 ? 2 : 0));
    const two = guestsOf(f).length > 1;
    w.toast = {
      text: two
        ? `Annenle baban geldi. ${dirt > 60 ? "Kapıdan girdiler, ayakkabılarını çıkarmayı bir süre düşündüler." : nice >= 3 ? "\"Güzelmiş,\" dediler. İkisi de aynı anda; bu ailede bir ilk." : "\"Küçükmüş,\" dediler, \"ama sıcak.\""}`
        : `${kinName(guestsOf(f)[0])} geldi. ${dirt > 60 ? "Kapıda durdu, ayakkabısını çıkarmayı bir süre düşündü." : nice >= 3 ? "Üç kere \"güzelmiş\" dedi; üçü de başka odaya bakarken." : "\"Küçükmüş,\" dedi, \"ama sıcak.\""}`,
      tick: w.tick,
    };
    return;
  }
  if (m < v.from) return;
  if (m >= v.until) {
    f.visit = null;
    text(w, "memleket", "Bindik. Dolaba bir şeyler koydum, üstü kapalı, bugün ye. Paspasın altına da bak", { read: false });
    p.inv.erzak = Math.min(14, (p.inv.erzak ?? 0) + 3);
    if (rnd2(w) < 0.4) {
      p.fin.bank = r2(p.fin.bank + 50);
      watch.purse?.("aile", 50);
    }
    return;
  }
  const day = dayOf(m);
  if (tod === hm(12)) {
    // she cleans, he mends, and there is something on the stove
    p.house.dirt = Math.max(0, dirtOf(p) - 45);
    if ((p.inv.erzak ?? 0) < 6) p.inv.erzak = (p.inv.erzak ?? 0) + 1;
    const mine = p.home.prop ? p.props.find((q) => q.id === p.home.prop)?.faults : p.house.faults;
    if (mine?.length && !mine[0].by && guestsOf(f).some((k) => k.id === "baba")) {
      mine.shift();
      f.f.onardi = day;
    }
  }
  if (tod === hm(19, 30) && atHome(w) && !p.sleepUntil && !p.held) {
    p.hunger = Math.max(0, p.hunger - 60);
    bump(p, "moral", 1.5);
    const mum = guestsOf(f).some((k) => k.id === "anne"),
      dad = guestsOf(f).some((k) => k.id === "baba"),
      l = [...(mum ? ["Sofra kuruldu. Üç çeşit, dördüncüsü \"yolda\".", "Annen tabağını doldurdu. Bitirdin. Yine doldu."] : []), ...(dad ? ["Baban ekmeği böldü, büyük parçayı sana itti. Bu sofrada sevgi böyle ölçülür."] : []), ...(dad && !mum ? ["Baban menemen yaptı. Tarifi: yumurta, domates, susmak."] : [])];
    w.toast = { text: l[day % l.length] ?? "Sofra kuruldu.", tick: w.tick };
  }
  // once an evening something comes up between them
  if (tod >= hm(20, 15) && tod <= hm(23) && tod % 15 === 0 && f.f.bugun !== day && atHome(w) && !busy(w)) {
    const q = chooseStay(w, f, m);
    if (q) p.career.at = { k: "aile", id: "kal", m, what: q.id };
  }
}
function chooseStay(w: World, f: Family, m: number): Stay | undefined {
  const p = w.player,
    v = f.visit!,
    first = dayOf(m) === dayOf(v.from),
    last = v.until - m < DAY,
    day = dayOf(m),
    // what has been said on this visit or the last few is not said again
    fresh = STAY.filter((q) => day - (f.f[`kal:${q.id}`] ?? -999) > 150);
  const l = guestsOf(f),
    two = l.length > 1;
  if (first) return pick2(w, STAY.filter((q) => q.if === (two ? "ilk" : "ilk1")));
  if (last) return STAY.find((q) => q.if === (two ? "son" : "son1"));
  const list = fresh.filter((q) => l.some((k) => k.id === q.who) && (q.if === undefined ? true : q.if === "cekmece" ? carries(w) : q.if === "pis" ? dirtOf(p) > 30 : q.if === "ikisi" ? two : false));
  return list.length ? pick2(w, list) : undefined;
}
/** What a mother should not find. */
const carries = (w: World): boolean => carriesIllegal(w.player) || ["tabanca", "bicak"].some((k) => (w.player.inv[k] ?? 0) > 0);

// ---- rung up, sent to, borrowed from -----------------------------------------------------------------------------------------------
export function ringHome(w: World, id: KinWho): string {
  const p = w.player,
    f = p.family,
    day = dayOf(minuteOf(w)),
    tod = todOf(minuteOf(w));
  if (!f) return "";
  const k = kinOf(f, id);
  if (!k.alive) return "Numarası hâlâ rehberde. Silmedin.";
  if (!planOn(w)) return "Paketin bitmiş; hat kapalı.";
  if (f.visit && minuteOf(w) >= f.visit.from && guestsOf(f).includes(k)) return "Aradın. Telefon yan odada çaldı. \"Efendim?\" dediler, iki yerden.";
  if (tod < hm(8) || tod > hm(22, 30)) return "Bu saatte telefon, haber demektir. Sabah ararsın.";
  if (f.f[`cal:${id}`] === day) return `${kinName(k)} "Daha demin konuştuk," dedi. Yine de on dakika konuştunuz.`;
  const gap = day - (f.f[`cal:${id}`] ?? day - 9);
  f.f[`cal:${id}`] = day;
  k.rel = clamp(k.rel + (gap >= 5 ? 4 : gap >= 2 ? 2 : 0.8));
  bump(p, "moral", gap >= 3 ? 1.5 : 0.4);
  p.done.anneara = (p.done.anneara ?? 0) + 1;
  const l = CALLED[id];
  return l[Math.floor(hash(w.seed, day, hashStr(id)) * l.length)];
}
export function sendHome(w: World, sum: number): string {
  const p = w.player,
    f = p.family,
    m = minuteOf(w);
  if (!f || !f.kin.some((k) => k.alive)) return "Gönderecek kimse yok.";
  if (!fromPurse(w, sum, "aile")) return `Hesabında ${tl(sum)} yok.`;
  // the first hundred of a month says more than the tenth
  const month = Math.floor(dayOf(m) / 30);
  if (f.f.ay !== month) {
    f.f.ay = month;
    f.f.giden = 0;
  }
  const before = f.f.giden ?? 0,
    by = Math.sqrt((before + sum) / 40) - Math.sqrt(before / 40);
  f.f.giden = before + sum;
  for (const k of f.kin) if (k.alive && k.id !== "kardes") k.rel = clamp(k.rel + by * 1.7);
  bump(p, "moral", Math.min(3, by * 0.8));
  return sum >= 300 ? `${tl(sum)} gitti. Annen "Ne gerek vardı," dedi, baban makbuzu saklamış.` : `${tl(sum)} gitti. "Kendine bir şey alsaydın," dedi annen. Kendine almıştın zaten.`;
}
/** What they could spare: it lies between what such houses have, and grows with how the last debt went. */
export const canLend = (w: World, f: Family): number => {
  const [lo, hi] = houseOf(f.ev).can;
  return Math.round((lo + (hi - lo) * (0.4 * hash(w.seed, hashStr(w.player.name), 88) + 0.6 * (warmth(f) / 100))) / 50) * 50 + (f.f.odedi ? 200 : 0);
};
export function borrow(w: World, f: Family, sum: number): string {
  const p = w.player,
    m = minuteOf(w);
  f.debt = r2(f.debt + sum);
  f.due = m + 120 * DAY;
  p.fin.bank = r2(p.fin.bank + sum);
  watch.purse?.("aile", sum);
  return "";
}
export function askHome(w: World): string {
  const f = w.player.family,
    day = dayOf(minuteOf(w));
  if (!f || !f.kin.some((k) => k.alive && k.id !== "kardes")) return "İsteyecek kimse yok.";
  if (f.debt) return LENT.var.replace("{p}", tl(f.debt));
  if (warmth(f) < 34) return LENT.kuskun;
  if (day - (f.f.istedi ?? -99) < 40) return "Daha geçen gün sordun. Cevap da, telefon da aynı yerde duruyor.";
  f.f.istedi = day;
  if (rnd2(w) > 0.25 + warmth(f) / 85) {
    for (const k of f.kin) if (k.id !== "kardes") k.rel = clamp(k.rel - 1);
    return said(w, f, LENT.olmaz[day % LENT.olmaz.length]);
  }
  const sum = canLend(w, f);
  borrow(w, f, sum);
  return `${LENT.olur[day % LENT.olur.length].replace("{p}", tl(sum))} ${ablative(dateText(f.due, false))} önce verirsen kimse hatırlatmaz.`;
}
export function payHome(w: World, sum: number): string {
  const f = w.player.family,
    m = minuteOf(w);
  if (!f?.debt) return "Eve borcun yok.";
  const by = Math.min(sum, f.debt);
  if (!fromPurse(w, by, "aile")) return `Hesabında ${tl(by)} yok.`;
  f.debt = r2(f.debt - by);
  if (f.debt > 0) return `${tl(by)} yolladın. Kalan ${tl(f.debt)}.`;
  const late = m > f.due;
  f.due = 0;
  f.f.odedi = 1;
  for (const k of f.kin) if (k.alive && k.id !== "kardes") k.rel = clamp(k.rel + (late ? 3 : 7));
  return late ? "Borç bitti. \"Unutmuştuk bile,\" dediler. Unutmamışlardı." : "Borç bitti, gününden önce. Baban bunu üç kişiye anlatmış; üçü de senin babanla övünmüş.";
}
/** The coin out of the sock, over the jeweller's counter. */
export function sellCoin(w: World): string {
  const p = w.player,
    f = p.family;
  if (!f?.gold) return "Çorapta çeyrek yok.";
  const got = coinOf(w);
  f.gold--;
  f.f.bozdurdu = 1;
  p.money = r2(p.money + got);
  watch.purse?.("aile", got);
  bump(p, "moral", -2);
  return `Agop çeyreği ışığa tuttu, sonra sana baktı. "Bu bir annenin çeyreği," dedi. ${tl(got)}. Kesesini de geri verdi, boş.`;
}

// ---- once a day ---------------------------------------------------------------------------------------------------------------------------
function morning(w: World, f: Family, m: number): void {
  const p = w.player,
    day = dayOf(m);
  // what is not looked after cools: a little every day, down to where habit holds it
  for (const k of f.kin) if (k.alive && k.rel > 24) k.rel = Math.max(24, k.rel - (k.id === "kardes" ? 0.09 : 0.12));
  if (dowOf(m) === 0) {
    const v = warmth(f);
    if (v >= 65) bump(p, "moral", 1.2);
    else if (v < 30 && f.kin.some((k) => k.alive)) bump(p, "moral", -1.2);
  }
  if (dateOf(m).d === 1) for (const k of f.kin) {
    if (!k.alive || k.id === "kardes") continue;
    const age = k.age + day / 365;
    k.sag = Math.max(14, k.sag - Math.max(0, age - 52) / 70 - (rnd2(w) < 0.07 ? 9 : 0));
    if (k.sag < 52 && !f.f.hasta && day - (f.f["ara:hasta"] ?? -99) > 75 && rnd2(w) < 0.22) {
      f.f.hasta = k.id === "anne" ? 1 : 2;
      f.next = Math.min(f.next, m + DAY + hm(13, 30));
    }
  }
}
/** Whether they are in the flat at this minute. */
export const staying = (w: World): boolean => {
  const v = w.player.family?.visit;
  return !!v && minuteOf(w) >= v.from && minuteOf(w) < v.until;
};
