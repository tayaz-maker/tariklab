// The end of a long life, and whoever has the keys after it. Nobody goes of their years alone before seventy-four; after that it depends on
// how a body has been looked after, and there is a season's notice. What is left is written down to the last kuruş: a quarter to whoever
// was married to them, the rest to the children in equal parts, and to the state what the state is owed. It can be taken as it stands, sold
// and shared, or refused. The street goes on: half of what was thought of the parent is thought of the child, and all of what was held
// against them.
import type { Ancestor, Family, Kid, Kin, Look, Npc, Player, Property, World } from "../../core/types.ts";
import { DAY, TPM, dateOf, dateText, dayOf, hm, minuteOf, todOf } from "../../core/time.ts";
import { hash, hashStr } from "../../core/rng.ts";
import { r2, tl } from "../../core/money.ts";
import { level } from "../../core/prices.ts";
import { CHOSE, GREET, HAND, HOUSE, LAST_LINE, LOSS, SEASON, WAIT, type Leaf } from "../../world/family/heir.ts";
import type { View, WayOut } from "../work/career.ts";
import { ageOf } from "../work/career.ts";
import { ageOf as kidAge, kidLook, kidsOf, nameOfKid } from "./child.ts";
import { emanetci, okunan, vasiyetPay } from "./vefa.ts";
import { emptyQuarter } from "../street/quarter.ts";
import { VASIYET } from "../../world/family/vefa.ts";
import { replace, yearsGoBy } from "../people/comers.ts";
import { baslat, lastOdds, ol, omurOf, tabloOdds } from "../body/fate.ts";
import { blankPlayer, rentDueAfter } from "../create.ts";
import { fromPurse, valueOf } from "../money/estate.ts";
import { ozelAdi, ozelDegeri } from "../money/ozel.ts";
import { ageNow, depart, makeFamily } from "./family.ts";
import { emptyYol } from "../play/yol.ts";
import { HEP } from "../street/daire.ts";
import { yurdu } from "../street/sinir.ts";
import { gec } from "../gecis.ts";
import { kirasi } from "./tasinma.ts";
import { burasi, evSemti, ulkesi, yerles } from "../yer.ts";
import { FIRST, SPOTS, homeOfTier, homeSpots, isKnown } from "../../world/district.ts";
import { loanLeft, mortgageLeft } from "../money/finance.ts";
import { knownHere } from "../time/goals.ts";
import { priceOf } from "../money/market.ts";
import { makeRpg } from "../rpg.ts";
import { schoolingOf } from "../work/school.ts";
import { serviceAtStart } from "../work/service.ts";
import { shopName, shopWorth } from "../work/shop.ts";
import { bump } from "../stats.ts";
import { TRADES } from "./life.ts";
import { ATTRS } from "../rpg.ts";
import { topHealth } from "../body/age.ts";
import { VEHICLES, worthOf } from "../street/wheels.ts";
import { postOf } from "../../world/work/jobs.ts";
import { besWorth, coinWorth } from "../money/nest.ts";
import { owedOnCard } from "../money/purse.ts";

const clamp = (v: number, lo = 0, hi = 100): number => Math.max(lo, Math.min(hi, v));
const YEAR = 365 * DAY;
const busy = (w: World): boolean => {
  const p = w.player;
  return !!(p.held || p.sleepUntil || p.career.at || w.convo || w.fight || w.over);
};
const of = <T>(w: World, l: readonly T[], k: number): T => l[Math.floor(hash(hash(w.seed, dayOf(minuteOf(w)), 7201) * 1e9, k, 3) * l.length)];
const born = (w: World): number => w.player.bio.born ?? -w.player.bio.age * YEAR;

// ---- how long ----------------------------------------------------------------------------------------------------------------------------------
/** How likely a year is to be the last one stands in sim/body/fate.ts. Once a morning; and of an evening in that last season, what is still to be said. */
export function heirMinute(w: World, m: number): void {
  const p = w.player,
    c = p.care,
    tod = todOf(m);
  if (tod === hm(8, 20) && dateOf(m).d === 2) kinMonth(w, m);
  if (p.family?.f.haber !== undefined && tod >= hm(7) && tod < hm(22, 30) && tod % 10 === 0 && !busy(w)) return news(w, m);
  if (!c) return;
  if (tod === hm(5, 50)) {
    const age = (m - born(w)) / YEAR;
    if (!c.son && age >= 74 && hash(hash(w.seed, dayOf(m), 7101) * 1e9, 3, 5) < lastOdds(w, age) / 365) c.son = m + (48 + Math.floor(hash(w.seed, dayOf(m), 7103) * 50)) * DAY;
    if (c.son && !c.mevsim) {
      // who and what it will be about is settled on the first morning of it
      c.kim = darkest(w)?.id;
      // whoever has opened an envelope has had the doctor's paper already
      c.mevsim = SEASON.filter((q) => (q.id !== "kagit" || p.omur?.son !== "kanser") && (!q.if || (q.if === "cocuk" ? kidsOf(w).length > 0 : q.if === "yalniz" ? !kidsOf(w).length : !!c.kim))).map((q) => q.id);
    }
    if (c.son && m >= c.son) return close(w, m);
  }
  // the evening before is asked about: nobody goes in a night they have not been told of
  if (c.son && tod === hm(19, 30) && m >= c.son - DAY && !omurOf(w).f.veda) {
    omurOf(w).f.veda = dayOf(m);
    baslat(w, "yas", m);
  }
  if (c.son && c.mevsim?.length && tod >= hm(18, 40) && tod <= hm(21) && tod % 10 === 0 && m >= c.son - c.mevsim.length * 10 * DAY && !busy(w)) p.career.at = { k: "aile", id: "son", m, what: `son:${c.mevsim.shift()}` };
}
/** Whoever there has been no greeting with, the worst of them. */
const darkest = (w: World): Npc | undefined => [...w.npcs].filter((n) => (n.rel.player ?? 0) <= -12).sort((a, b) => (a.rel.player ?? 0) - (b.rel.player ?? 0))[0];
const foeOf = (w: World): Npc | undefined => w.npcs.find((n) => n.id === w.player.care?.kim);
/** The last line. */
function close(w: World, m: number): void {
  const p = w.player,
    at = p.held === "hastane" ? "hastane" : ((p.care?.yer ?? "ev") as keyof typeof LAST_LINE);
  if (p.omur?.son === "kanser") return void ol(w, "kanser");
  omurOf(w).oldu = { k: "yas", m };
  w.over = LAST_LINE[at].replace("{gun}", dateText(m)).replace("{yas}", String(ageOf(w)));
  w.convo = null;
  p.career.at = null;
}

// ---- the ones one comes from ----------------------------------------------------------------------------------------------------------------------
/** What the house there would fetch, by whose it was: a small town's prices. */
const HOME: Record<string, number> = { memur: 96000, esnaf: 118000, ciftci: 84000, isci: 66000, dagilmis: 48000 };
function kinMonth(w: World, m: number): void {
  const f = w.player.family;
  if (!f) return;
  for (const id of ["anne", "baba"] as const) {
    const k = f.kin.find((q) => q.id === id)!,
      // by the table, and by how they are; the first year is left alone, there is enough new in it
      yearly = tabloOdds(ageNow(w, k), id === "anne" ? "k" : "e") * clamp(1 + (74 - k.sag) / 26, 0.6, 3);
    if (!k.alive || m < 365 * DAY || hash(hash(w.seed, dayOf(m), hashStr(id + k.name)) * 1e9, 3, 7) >= yearly / 12) continue;
    k.alive = false;
    f.f[`yas:${id}`] = f.f.haber = dayOf(m);
    f.f.kim = id === "anne" ? 1 : 2;
    const last = w.nesil?.at(-1);
    if (last && !last.died && last.name === k.name) last.died = m;
    if (f.f.hasta) delete f.f.hasta;
    if (f.visit) f.visit = null;
    return;
  }
  // a month after the second of them, somebody asks about the house
  const gone = Math.max(f.f["yas:anne"] ?? 0, f.f["yas:baba"] ?? 0);
  if (gone && !f.f.ev && dayOf(m) - gone >= 25 && !f.kin.some((q) => q.alive && q.id !== "kardes")) {
    f.f.ev = dayOf(m);
    f.f.haber = dayOf(m);
    f.f.kim = 3;
  }
}
/** The telephone, as soon as there is a hand free to answer it. */
function news(w: World, m: number): void {
  const f = w.player.family!,
    id = (["anne", "baba"] as const)[f.f.kim - 1];
  delete f.f.haber;
  delete f.f.kim;
  w.player.career.at = { k: "aile", id: "yas", m, what: id ? `yas:${id}:${of(w, LOSS[id], 5).id}` : "yas:ev:evde" };
}
const homePrice = (w: World, f: Family): number => f.f.tereke !== undefined ? Math.max(0, f.f.tereke) : Math.round(((HOME[f.ev] ?? 70000) * (0.8 + hash(w.seed, hashStr(f.town), 7211) * 0.4) * w.eco.emlak) / 1000) * 1000;
const sibling = (f: Family | null | undefined): Kin | undefined => f?.kin.find((q) => q.id === "kardes" && q.alive);

// ---- asked and answered ---------------------------------------------------------------------------------------------------------------------------------
function leafOf(w: World): Leaf | undefined {
  const [list, a, b] = (w.player.career.at?.what ?? "").split(":");
  return list === "son" ? SEASON.find((q) => q.id === a) : a === "ev" ? HOUSE : LOSS[a as "anne" | "baba"]?.find((q) => q.id === b);
}
const fill = (w: World, t: string): string => t.replace(/\{k\}/g, sibling(w.player.family)?.name ?? "Teyzen").replace(/\{d\}/g, foeOf(w)?.title ?? "Biri");
export function heirView(w: World): View | null {
  const p = w.player,
    q = leafOf(w),
    f = p.family,
    what = p.career.at?.what ?? "",
    son = what.startsWith("son"),
    who = sibling(f),
    lone = what === "yas:ev:evde" && !who;
  if (!q) return null;
  const ways: WayOut[] = q.ways.map(([label, , , fx], i) => ({ id: String(i), label: `${fill(w, label)}${/(^| )e1/.test(fx) && f ? ` · ${tl(homePrice(w, f) * (who ? 0.5 : 1))}` : ""}`, ...(/(^| )g3/.test(fx) ? { far: true } : {}) }));
  return { k: "aile", title: son ? "Bir mevsim" : what.startsWith("yas:ev") ? "Memleketteki ev" : "Telefon", who: son || !who ? { name: p.name, look: p.look } : { name: who.name, look: who.look }, text: fill(w, q.text), ways: lone ? ways.slice(0, 2) : ways };
}
export function heirAct(w: World, id: string): string {
  const p = w.player,
    q = leafOf(w)!,
    f = p.family,
    way = q.ways[Number(id)],
    m = minuteOf(w),
    foe = foeOf(w);
  let said = fill(w, way[2]);
  p.career.at = null;
  for (const x of (way[3] ?? "").split(" ")) {
    const v = Number(x.slice(1));
    if (!v) continue;
    if (x[0] === "m") bump(p, "moral", v);
    else if (x[0] === "i") bump(p, "itibar", v * 0.5);
    else if (x[0] === "h") p.love.huzur = clamp(p.love.huzur + v);
    else if (x[0] === "c") for (const k of kidsOf(w)) k.rel = clamp(k.rel + v);
    else if (x[0] === "d" && foe) foe.rel.player = clamp((foe.rel.player ?? 0) + v, -100, 60);
    else if (x[0] === "k") for (const k of f?.kin ?? []) k.rel = k.alive ? clamp(k.rel + v) : k.rel;
    else if (x[0] === "p") fromPurse(w, Math.min(-v, r2(p.money + p.fin.bank)), "aile");
    else if (x[0] === "g" && f) {
      f.f.cenaze = dayOf(m);
      said += ` ${depart(w, v)}`;
    } else if (x[0] === "e" && f) {
      const sum = Math.round(homePrice(w, f) * (sibling(f) ? 0.5 : 1)),
        tax = taxOn(sum);
      p.fin.bank = r2(p.fin.bank + sum - tax);
      said += ` Payına ${tl(sum)} düştü${tax ? `, ${tl(tax)} veraset vergisi gitti` : ""}.`;
    }
  }
  if (q.id === "yer") p.care!.yer = (["rihtim", "ev", "kahve"] as const)[Number(id)];
  return said;
}
// ---- what is left ------------------------------------------------------------------------------------------------------------------------------------------------
export type Good = { id: string; what: string; v: number };
export type Estate = { goods: Good[]; debts: Good[]; sum: number; owed: number; net: number; mate: boolean; kids: number };
/** A child who came with a bag and a stone is one of the heirs from the day a judge has said so. */
const mirasci = (k: Kid): boolean => !k.f.yuva || !!k.f.evlat;
/** Everything there is and everything that is owed, at today's prices. */
export function estateOf(w: World): Estate {
  const p = w.player,
    f = p.fin,
    eco = w.eco,
    goods: Good[] = [],
    debts: Good[] = [],
    good = (id: string, what: string, v: number): void => void (v > 0.004 && goods.push({ id, what, v: r2(v) })),
    debt = (id: string, what: string, v: number): void => void (v > 0.004 && debts.push({ id, what, v: r2(v) }));
  good("para", "Nakit ve banka", p.money + f.bank + (f.deposit?.amount ?? 0));
  if (f.bes) good("bes", "Bireysel emeklilik", besWorth(w).all); // death is the one way out of it with all of the state's share
  if (f.coin) good("mangir", "Mangır", coinWorth(w));
  good("birikim", "Döviz, altın, kâğıt", f.usd * eco.usd + f.eur * eco.eur + f.altin * priceOf(eco, "altin") + Object.keys(f.stocks).reduce((s, k) => s + f.stocks[k] * eco.stocks[k], 0) + f.bonds.reduce((s, b) => s + b.amount, 0));
  for (const x of p.props) good(`mulk:${x.id}`, x.label, valueOf(w, x));
  for (const x of p.ozel ?? []) good(`ozel:${x.id}`, ozelAdi(x), ozelDegeri(x));
  for (const c of p.cars) if (c.how === "own") good(`arac:${c.id}`, VEHICLES[c.k].label, worthOf(c));
  if (p.shop) {
    const v = shopWorth(w);
    good("dukkan", shopName(p.shop), v);
    debt("dukkan", `${shopName(p.shop)}, borcu`, -v);
  }
  if (p.biz) good("is", TRADES[p.biz.kind].label, TRADES[p.biz.kind].cost * 0.55 + p.biz.cash);
  for (const q of p.phone.ious) if (q.v > 0) good("alacak", "Komşudan alacak", q.v);
  debt("kredi", "Banka kredisi", loanLeft(f));
  debt("konut", "Konut kredisi", mortgageLeft(f));
  debt("icra", "İcra dosyası", f.icra?.debt ?? 0);
  debt("kart", "Kredi kartı", owedOnCard(p));
  debt("senet", "Senetler", (p.vefa?.senet ?? []).reduce((s, q) => s + q.ay * q.kalan, 0));
  debt("fatura", "Ödenmemiş fatura", (p.bills?.due ?? []).reduce((s, q) => s + q.sum, 0));
  debt("kira", "Birikmiş kira", p.rent.owed);
  debt("aile", "Memlekete borç", p.family?.debt ?? 0);
  debt("komsu", "Komşuya borç", -p.phone.ious.reduce((s, q) => s + Math.min(0, q.v), 0));
  const sum = r2(goods.reduce((s, q) => s + q.v, 0)),
    owed = r2(debts.reduce((s, q) => s + q.v, 0));
  return { goods, debts, sum, owed, net: r2(sum - owed), mate: p.love.stage === 4, kids: kidsOf(w).filter(mirasci).length };
}
/** Inheritance tax for a child, by the table of 2017: nothing up to the exemption, then a little of each slice. */
export function taxOn(share: number): number {
  let left = Math.max(0, share - 176600),
    tax = 0;
  for (const [slice, rate] of [[210000, 0.01], [500000, 0.03], [1110000, 0.05], [2000000, 0.07], [Infinity, 0.1]] as const) {
    const part = Math.min(left, slice);
    tax += part * rate;
    left -= part;
  }
  return r2(tax);
}
/** The same given by hand while still alive: next to nothing is let off, and the rates are half of what a stranger would pay. */
export function giftTax(share: number): number {
  let left = Math.max(0, share - 4068),
    tax = 0;
  for (const [slice, rate] of [[210000, 0.05], [500000, 0.075], [1110000, 0.1], [2000000, 0.125], [Infinity, 0.15]] as const) {
    const part = Math.min(left, slice);
    tax += part * rate;
    left -= part;
  }
  return r2(tax);
}
/** Taken as it stands, sold and shared, refused; or handed over by whoever still could. */
export type Way3 = "kalsin" | "satilsin" | "ret" | "devir";
export type Share = { part: number; share: number; tax: number; take: string[]; cash: number };
/** What one child has of it: which things, how much in lira. Whatever does not fit into the share is sold and divided. For somebody who is
 *  not grown yet only walls are kept: a shutter or an engine does not wait for years. */
/** `i`: which of the children, for a sheet of paper that names one (sim/family/vefa.ts). */
export function shareOf(w: World, how: Way3, e = estateOf(w), young = false, i = -1): Share {
  const part = how === "devir" ? (e.mate ? 0.75 : 1) / Math.max(1, e.kids) : vasiyetPay(w, i, (e.mate ? 0.75 : 1) / Math.max(1, e.kids), i < 0 ? 0 : e.kids),
    share = r2(e.net * part),
    tax = share > 0 ? (how === "devir" ? giftTax : taxOn)(share) : 0,
    take: string[] = [];
  if (how === "ret") return { part, share: 0, tax: 0, take, cash: 0 };
  let left = r2(share - tax);
  if (how === "kalsin" || how === "devir") {
    const home = w.player.home.prop ? `mulk:${w.player.home.prop}` : "";
    for (const q of [...e.goods].filter((x) => (young ? /^mulk/ : /^(mulk|arac|dukkan)/).test(x.id)).sort((a, b) => Number(b.id === home) - Number(a.id === home) || b.v - a.v)) if (q.v <= left) {
      take.push(q.id);
      left = r2(left - q.v);
    }
  }
  return { part, share, tax, take, cash: left };
}

// ---- the next one -------------------------------------------------------------------------------------------------------------------------------------------------------
/** The children, with how long it would be until each could have the keys. */
export const heirs = (w: World): { i: number; name: string; age: number; wait: number; what: string }[] => {
  const m = minuteOf(w);
  return kidsOf(w).flatMap((k, i) => (!mirasci(k) ? [] : [{ i, name: nameOfKid(k), age: Math.floor(kidAge(k, m)), wait: Math.max(0, Math.ceil(18 - kidAge(k, m))), what: k.f.yol === 1 ? "üniversitede" : k.f.okudu ? "okulunu bitirmiş" : k.f.yol ? "çalışıyor" : kidAge(k, m) < 6 ? "daha küçük" : "okula gidiyor" }]));
};
const jobWord = (p: Player): string => (p.shop ? shopName(p.shop) : p.career.job ? postOf(p.career.job.post).name : p.career.pension ? "emekli" : p.career.past.length ? postOf(p.career.past.at(-1)!.post).name : "bin bir iş");
/** What became of the other parent: still in the street, somewhere else, or gone before. */
function otherOf(w: World, k: Kid): { name: string; look: Look; age: number; alive: boolean; here: boolean } {
  const n = w.npcs.find((q) => q.id === k.other),
    log = (w.folk?.log ?? []).filter((q) => q.a === k.other && q.m > k.born && (q.k === "cenaze" || q.k === "veda")),
    first = log[0];
  if (first || !n) return { name: (first?.n ?? n?.name ?? "").split(" ")[0] || "Annen", look: n?.look ?? k.look, age: 70, alive: first?.k === "veda", here: false };
  return { name: n.name.split(" ")[0], look: { ...n.look }, age: n.age, alive: true, here: true };
}
/** Why the keys cannot change hands just now, or "". */
export function handWhy(w: World, i: number): string {
  const p = w.player,
    k = kidsOf(w)[i],
    m = minuteOf(w);
  if (!k || kidAge(k, m) < 18 || !k.f.yol) return "Daha değil. On sekizini doldurup yolunu seçsin.";
  if (ageOf(w) < 50) return "Senin daha işin var. Ellisinden sonra konuşulur.";
  if (p.held || w.convo || w.fight || p.career.at) return "Şimdi olmaz; elin dolu.";
  if (p.law.trial || p.law.charges.length) return "Dosyan açıkken anahtar verilmez; o da seninle gelir.";
  if (p.fin.icra) return "Kapıda icra var. Bunu ona bırakma.";
  if (estateOf(w).net < 0) return "Borcun malından çok. Önce onu azalt.";
  return "";
}
export const handText = (w: World, i: number): string => HAND.replace("{c}", nameOfKid(kidsOf(w)[i]));
/** Whoever takes over, with whatever they are given. The street is the same street; forty days have gone by, or as many years as they were short of eighteen. */
export function inherit(w: World, i: number, how: Way3): string {
  const old = w.player,
    m0 = minuteOf(w),
    k = kidsOf(w)[i],
    e = estateOf(w),
    s = shareOf(w, how, e, kidAge(k, m0) < 18, i),
    emanet = emanetci(w),
    son = okunan(w),
    other = otherOf(w, k),
    alive = how === "devir",
    short = Math.max(0, 18 * YEAR - (m0 - k.born)),
    day = dayOf(m0 + Math.max(short, (alive ? 6 : 40) * DAY)) + 1,
    to = day * DAY + hm(7),
    she = k.sex === "k",
    look: Look = { ...kidLook(k, to), extra: she ? 1 << 20 : 0 },
    parent: Ancestor = {
      name: old.name, sex: old.bio.sex ?? "k", look: { ...old.look }, born: born(w), died: alive ? 0 : m0, how: w.over ?? "", left: alive ? s.share : e.net, job: jobWord(old), mate: old.love.who ? (w.npcs.find((n) => n.id === old.love.who)?.name ?? "") : other.name,
      kids: kidsOf(w).map(nameOfKid), town: old.family?.town ?? "",
    };
  // the years nobody is at the wheel for: the street has them all the same
  w.tick += Math.max(1, to - m0) * TPM;
  w.tick -= w.tick % TPM;
  // what waited for a child was kept as a judge has it kept, and is worth what it was worth
  minuteOf(w);
  if (short && w.eco.lev !== undefined) w.eco.lev = level();
  yearsGoBy(w, dateOf(to).y);
  if (other.here && w.npcs.some((n) => n.id === k.other)) replace(w, k.other, "veda");
  const age = Math.floor((to - k.born) / YEAR),
    origin = old.shop || old.biz ? "esnaf" : old.career.job && postOf(old.career.job.post).way === "kamu" ? "memur" : "isci",
    p = blankPlayer(nameOfKid(k), look, day),
    work = Math.max(0, age - (k.f.okudu ? 23 : k.f.yol === 1 ? age : 18)),
    traits = [k.huy.a >= 60 ? "mahalleli" : "", k.huy.k >= 62 ? "merakli" : ""].filter(Boolean);
  p.bio = { age, origin: origin === "isci" ? "tasra" : origin, faith: old.bio.faith, converted: false, sex: k.sex, born: k.born };
  // whose country it is goes by whose child one is; so does the language that was spoken at the table
  if (old.bio.kok) p.bio.kok = old.bio.kok;
  if (old.ucus?.yurt || old.ucus?.cifte) p.ucus = { ...(old.ucus.yurt ? { yurt: old.ucus.yurt } : {}), ...(old.ucus.cifte ? { cifte: old.ucus.cifte } : {}) };
  if (old.dil) p.dil = structuredClone(old.dil);
  p.rpg = makeRpg(p.bio.origin, traits, {});
  for (const a of ATTRS) p.rpg.attr[a] = Math.round(clamp(Math.max(k.attr[a] ?? 2, (k.gen[a] ?? 4) * Math.min(1, 0.7 + work * 0.02)), 1, 9));
  p.rpg.level = 1 + Math.min(24, Math.floor(work * 0.9));
  p.rpg.points = Math.min(6, Math.floor(p.rpg.level / 3));
  Object.assign(p.stats, {
    itibar: Math.round(12 + old.stats.itibar * 0.5), taninirlik: Math.round(8 + old.stats.taninirlik * 0.5), nufuz: Math.round(old.stats.nufuz * 0.3), sosyallik: Math.round(18 + k.huy.a * 0.35),
    moral: 52, saglik: Math.round(Math.min(96, topHealth(age))), guc: Math.round(30 + p.rpg.attr.beden * 5),
  });
  Object.assign(p.school, schoolingOf(""), { level: k.f.okudu ? 3 : 1, docs: ["lise"] });
  Object.assign(p.career, { days: Math.round(work * 236), first: work ? to - work * YEAR : 0 });
  p.money = 180 + Math.min(9, work) * 20;
  p.fin.bank = r2(Math.min(24000, work * 900) + Math.max(0, s.cash));
  if (s.cash < 0 && how !== "ret") p.fin.icra = { debt: -s.cash, since: to, stage: 1 };
  // things that are taken as they stand
  const has = (id: string): boolean => s.take.includes(id);
  p.props = old.props.filter((x) => has(`mulk:${x.id}`)).map((x): Property => ({ ...structuredClone(x), ...(short ? { let: false, tenant: null, ask: undefined, offers: [], work: null } : {}) }));
  const ozel = (old.ozel ?? []).filter((x) => has(`ozel:${x.id}`));
  if (ozel.length) p.ozel = structuredClone(ozel);
  p.cars = old.cars.filter((c) => c.how === "own" && has(`arac:${c.id}`)).map((c) => structuredClone(c));
  if (has("dukkan") && old.shop) {
    // The same paper was on every door while the family waited. Keep each till, with no backdated sales or wages.
    p.shop = { ...structuredClone(old.shop), tab: 0, owe: 0, last: day };
    for (const b of p.shop.subeler ?? []) b.ready = to;
  }
  // the same rooms, with what is in them, unless they were given up
  const stays = how !== "ret" && ((old.home.kind === "kira" && !short) || p.props.some((x) => x.id === old.home.prop));
  if (stays) {
    p.home = { ...old.home };
    p.house = { ...structuredClone(old.house), folk: undefined, yan: undefined, el: undefined, laf: undefined, sokak: undefined, guest: null, doing: null, orders: [], call: undefined };
    for (const q of ["folk", "yan", "el", "laf", "sokak", "call"] as const) delete p.house[q];
  } else if (old.home.semt && ulkesi(old.home.semt) !== "tr") p.home = { kind: "kira", tier: 0, rent: kirasi(w, 0, old.home.semt), prop: null, since: to, semt: old.home.semt }; // a room of one's own in the same quarter, not a flat in another country
  p.rent = { due: rentDueAfter(day), owed: 0, since: 0 };
  w.player = p;
  // an animal does not wait for papers: whoever it says on the sheet, or whoever has the keys, or the neighbour below
  const can = old.mah?.kedi || old.mah?.kopek;
  if (can && emanet) {
    emanet.rel.player = clamp((emanet.rel.player ?? 0) + 6, -100, 100);
    w.feed.push({ m: to, text: VASIYET.hayvana.replace("{n}", emanet.title) });
  } else if (can && stays && !short) p.mah = { ...emptyQuarter(), kedi: old.mah!.kedi && { ...old.mah!.kedi, emanet: undefined, next: to + 9 * DAY }, ...(old.mah!.kopek ? { kopek: { ...old.mah!.kopek, emanet: undefined, next: to + 9 * DAY } } : {}) };
  else if (can) w.feed.push({ m: to, text: VASIYET.alt });
  if (son && !alive) w.feed.push({ m: to, text: son });
  // the years of the body begin again; what hangs on the wall and what has been chosen for every life stay
  const om = omurOf(w);
  if (old.omur?.ayar) om.ayar = old.omur.ayar;
  if (stays) for (const q of ["alarm", "duman", "kol", "baca"]) if (old.omur?.f[q]) om.f[q] = old.omur.f[q];
  p.family = familyOf(w, old, k, other, i, to, alive);
  // what stayed with whoever went back there is what there will be one day to share
  const stayed = alive ? r2(e.net - s.share) : e.mate && how !== "ret" ? r2(e.net * 0.25) : 0;
  if (alive || (stayed > 0 && other.alive)) p.family.f.tereke = stayed;
  Object.assign(p.bio, { ev: p.family.ev, town: p.family.town });
  p.done = { zaman: 1, adim: 1, miras: day };
  knownHere(p);
  yurdunaYerles(w);
  if (yurdu(w) !== "tr" && p.ucus?.cifte !== "tr") p.service.st = "muaf";
  else if (k.sex === "e" && age >= 22) p.service.st = "yapti";
  else serviceAtStart(w);
  // half of what was thought of the one before, and all of what was held against them
  for (const n of w.npcs) {
    const v = n.rel.player ?? 0;
    n.rel.player = r2(v > 0 ? v * 0.5 : v);
    n.mem = [];
    if (old.met[n.id]) p.met[n.id] = { n: 2, day, facts: Math.min(2, old.met[n.id].facts), small: 0, news: 0 };
    if ((n.rel.player ?? 0) >= 18 && !p.phone.who.includes(n.id) && p.phone.who.length < 14) p.phone.who.push(n.id);
  }
  for (const [id, q] of Object.entries(old.story)) if (q.end) p.story[id] = structuredClone(q);
  for (const t of Object.values(w.turf)) if (t.who === "sen") Object.assign(t, { who: "", grip: 0 });
  w.talk.list = w.talk.list.filter((r) => r.who !== "sen");
  (w.nesil ??= []).push(parent);
  Object.assign(w, { over: null, fight: null, convo: null, chats: [], spots: {}, paper: to });
  const said = `${short ? `${WAIT.replace("{c}", p.name).replace("{kim}", other.alive ? (she || other.name ? `${other.name}` : "ailesi") : "teyzesinin")} ` : ""}${CHOSE[how]}`;
  w.feed.push({ m: to, text: `${p.name}, ${age}. ${of(w, GREET, 9)}` });
  w.toast = { text: of(w, GREET, 9), tick: w.tick };
  return said;
}
/** Whoever has taken over is at home, wherever the one before them was last; and has grown up there, if that is another country. */
function yurdunaYerles(w: World): void {
  const p = w.player, ev = evSemti(w), ulke = ulkesi(ev);
  if (ulke !== yurdu(w) && p.ucus?.cifte !== ulke) {
    (p.ucus ??= {}).izin = { ulke, id: ulke === "pl" ? "pl.ab" : "tr.uzun", bit: HEP * DAY };
    p.yol = { ...emptyYol(), pas: minuteOf(w) + 3650 * DAY };
  }
  const yol = ev !== burasi(w) && isKnown(ev);
  if (yol) gec(w, ev);
  yerles(w);
  const s = ev === FIRST && !yol ? undefined : SPOTS[homeSpots(homeOfTier(p.home.tier)).bed];
  if (s) Object.assign(p, { x: s.x, y: s.y });
}
/** The family of whoever has taken over: one of the two is gone, the other went back to where the telephone has always rung from. */
function familyOf(w: World, old: Player, k: Kid, other: ReturnType<typeof otherOf>, i: number, m: number, alive: boolean): Family {
  const f = makeFamily(w, old.love.exes.includes(k.other) ? "dagilmis" : old.shop || old.biz ? "esnaf" : old.career.job && postOf(old.career.job.post).way === "kamu" ? "memur" : "isci", old.family?.town ?? ""),
    years = Math.floor(dayOf(m) / 365),
    mother = old.bio.sex !== "e",
    sib = old.love.kids.find((_, j) => j !== i);
  for (const q of f.kin) {
    if (q.id === "kardes") {
      if (!sib) Object.assign(q, { alive: false, yok: true });
      else {
        const age = Math.floor((m - sib.born) / YEAR);
        Object.assign(q, { name: nameOfKid(sib), sex: sib.sex, age: age - years, look: { ...kidLook(sib, m), extra: sib.sex === "k" ? 1 << 20 : 0 }, job: age < 18 ? "öğrenci" : sib.f.yol === 1 ? "üniversitede" : "çalışıyor", rel: Math.round(55 + (hash(w.seed, sib.born, 7301) - 0.3) * 40), sag: 96, alive: true });
      }
    } else if ((q.id === "anne") === mother) Object.assign(q, { name: old.name, age: Math.floor((m - (old.bio.born ?? -old.bio.age * YEAR)) / YEAR) - years, look: { ...old.look }, alive, rel: Math.round(k.rel), sag: Math.round(clamp(old.stats.saglik * 0.95, 20, 96)) });
    else Object.assign(q, { name: other.name, age: other.age - years, look: other.look, alive: other.alive, rel: 74, sag: Math.round(clamp(104 - Math.max(0, other.age - 42) * 0.85, 30, 96)) });
  }
  f.next = m + 9 * DAY;
  // nobody asks for a house there: it is not theirs
  if (!f.kin.some((q) => q.alive && q.id !== "kardes")) f.f.ev = 1;
  return f;
}
/** The line one comes from, for the page on one's own life. */
export const lineage = (w: World): [string, string][] => (w.nesil ?? []).map((q) => [q.name, `${dateOf(q.born).y}–${q.died ? dateOf(q.died).y : ""} · ${q.job} · ${q.left >= 0 ? `${tl(Math.round(q.left))} ${q.died ? "bıraktı" : "verdi"}` : `${tl(Math.round(-q.left))} borç bıraktı`}`]);
