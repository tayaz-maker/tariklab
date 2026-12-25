// Hands against hands: two Saturdays a month there are ropes in the cellar of the gym, with a bell and somebody who says stop; on the table by the stove
// of the coffee house there are two hollows worn by elbows; behind the gun shop there is a strip of sand and a sheet of paper. Each has a ladder or a
// score of its own, and each of them costs something. What is done on the street with the same hands stays another matter (sim/fight.ts): nobody is
// charged here, and nobody is carried off. Its words are in world/ring.ts. It comes after the first screen (core/late.ts).
import type { Career, Fight, Npc, Ring, World } from "../core/types.ts";
import { DAY, dateOf, dateText, dayOf, dowOf, hm, minuteOf, todOf } from "../core/time.ts";
import { hash, rint2, rnd2 } from "../core/rng.ts";
import { tl } from "../core/money.ts";
import type { Tale } from "../world/nizam.ts";
import { BILEKCI, BILEK_YER, GECE, KOSE, POLIGON, RAKIPLER, type Rakip } from "../world/ring.ts";
import type { Action, Group, View as Sheet } from "./finance.ts";
import { duy } from "./duygu.ts";
import { fromPurse } from "./estate.ts";
import { startFight } from "./fight.ts";
import { govdeOf } from "./govde.ts";
import { used } from "./habit.ts";
import { train } from "./rpg.ts";
import { hush, pocket, quietMoney } from "./shade.ts";
import { bump, unwind } from "./stats.ts";
import { clamp, leave, up, who } from "./told.ts";
import { hold } from "./vice.ts";
import { visible } from "./npc.ts";

type At = NonNullable<Career["at"]>;
type Ask = (id: string, what: string, own?: boolean) => void;
const one = <T>(w: World, l: readonly T[], k: number): T => l[Math.floor(hash(w.seed, minuteOf(w), k) * l.length)];
export const emptyRing = (): Ring => ({ basamak: 0, galip: 0, maglup: 0, bilek: [], nisan: 0, f: {} });
export const ringOf = (w: World): Ring => (w.player.ring ??= emptyRing());

// ---- a cellar with ropes ------------------------------------------------------------------------------------------------------------------------------------
/** The second and the fourth Saturday of a month. */
export const geceGunu = (day: number): boolean => {
  const { d } = dateOf(day * DAY);
  return dowOf(day * DAY) === 5 && ((d > 7 && d <= 14) || (d > 21 && d <= 28));
};
export const geceAcik = (m: number): boolean => geceGunu(dayOf(m)) && todOf(m) >= hm(21, 30);
export function sonrakiGece(m: number): number {
  let day = dayOf(m);
  while (!geceGunu(day) || day * DAY + hm(23, 30) < m) day++;
  return day * DAY + hm(22);
}
/** Who is next: up the ladder, and once one stands on top of it, whoever has come up behind. */
export function rakip(w: World): Rakip {
  const r = ringOf(w),
    k = r.basamak < RAKIPLER.length ? r.basamak : 1 + Math.floor(hash(w.seed, dayOf(minuteOf(w)), 9821) * (RAKIPLER.length - 2)),
    q = RAKIPLER[k];
  return r.basamak < RAKIPLER.length ? q : { ...q, guc: q.guc + 2, can: q.can + 14 };
}
export const SEYIR = 15,
  BAHIS = 20;
export function dovusWhy(w: World): string {
  const p = w.player,
    r = ringOf(w),
    g = govdeOf(w),
    m = minuteOf(w);
  if ((r.f.yasak ?? 0) > m) return "Remzi seni ipe almıyor";
  if (r.f.gece === dayOf(m)) return "bir gecede bir kere";
  if (g.sakat > m) return "sakatsın";
  if (p.body.alkol >= 12) return "ayık gel";
  if (p.stats.saglik < 45) return "bu hâlde olmaz";
  if (p.energy < 30) return "yorgunsun";
  return "";
}
/** The group on the page of the gym. */
export function geceGrup(w: World): Group {
  const r = ringOf(w),
    m = minuteOf(w),
    p = w.player,
    now = geceAcik(m),
    q = rakip(w),
    why = dovusWhy(w);
  if (!now) return { title: `Alt kat: ${GECE.ad.toLocaleLowerCase("tr")}`, note: `${GECE.kural} Sıradaki: ${dateText(sonrakiGece(m), false)}.`, lines: r.galip + r.maglup ? [["Defterin", `${r.galip} galibiyet, ${r.maglup} mağlubiyet`]] : [], actions: [] };
  return {
    title: GECE.ad, note: r.basamak < RAKIPLER.length ? `${r.basamak + 1}. basamak: ${q.ad}, lakabı ${q.lakap}.` : "Merdivenin tepesindesin; aşağıdan gelen var.",
    lines: r.galip + r.maglup ? [["Defterin", `${r.galip} galibiyet, ${r.maglup} mağlubiyet`]] : [],
    actions: [
      { id: "ring:gir", label: `İpin arasına gir: ${q.ad} · ₺${q.odul}`, ...(why ? { off: why } : {}) },
      { id: "ring:seyir", label: `Kenardan izle · ${tl(SEYIR)}`, ...(r.f.seyir === dayOf(m) ? { off: "izledin" } : quietMoney(p) < SEYIR ? { off: "yetmiyor" } : {}) },
      { id: "ring:bahis", label: `Kırmızı köşeye bahis · ${tl(BAHIS)}`, ...(r.f.bahis === dayOf(m) ? { off: "bir gecede bir bahis" } : quietMoney(p) < BAHIS ? { off: "yetmiyor" } : {}) },
    ],
  };
}
export function ringPress(w: World, id: string, ask: Ask): string {
  const p = w.player,
    r = ringOf(w),
    m = minuteOf(w),
    day = dayOf(m),
    [, verb] = id.split(":");
  if (!geceAcik(m)) return GECE.yok;
  // now and then somebody else has read the calendar too
  if (r.f.baskin !== day && hash(w.seed, day, 9823) < 0.06 && verb === "gir") {
    r.f.baskin = r.f.gece = day;
    p.law.heat = clamp(p.law.heat + 7, 0, 100);
    bump(p, "moral", -4);
    p.energy = Math.max(4, p.energy - 12);
    return `${GECE.baskin} Çamaşırhanenin penceresinden çıktın. Adını yazan oldu, soyadını yazamadı.`;
  }
  if (verb === "gir") {
    if (dovusWhy(w)) return `${up(dovusWhy(w))}.`;
    r.f.gece = day;
    r.f.taktik = 0;
    const l = KOSE.filter((s) => !s.need || p.stats.saglik < 62);
    // before the bell there is a word, whoever has it
    ask(`ring:${l[Math.floor(hash(w.seed, day, 9825) * l.length)].id}`, "ring", true);
    return "";
  }
  if (verb === "seyir") {
    if (!hush(w, SEYIR, "bilet")) return "Yetmiyor.";
    r.f.seyir = day;
    p.done.seyir = (p.done.seyir ?? 0) + 1;
    bump(p, "moral", 2.5);
    bump(p, "sosyallik", 1);
    train(w, "beden", 2);
    unwind(p, day);
    hold(w, "ring", 45);
    return one(w, GECE.seyir, 9827);
  }
  if (verb === "bahis") {
    if (r.f.bahis === day || !hush(w, BAHIS, "bahis")) return "Yetmiyor.";
    r.f.bahis = day;
    used(w, "kumar");
    const won = rnd2(w) < 0.47;
    if (won) pocket(w, BAHIS * 1.95);
    bump(p, "moral", won ? 3 : -2);
    duy(w, won ? "kazandin" : "kaybettin", "", 0.6);
    return won ? `${GECE.bahisTuttu} ${tl(BAHIS * 1.95)}.` : GECE.bahisYatti;
  }
  return "";
}
export function ringTale(at: At): Tale | undefined {
  const [k, a] = at.id.split(":");
  if (k !== "ring") return undefined;
  const s = KOSE.find((q) => q.id === a);
  return s ? ({ id: s.id, text: s.t, ways: s.ways } as Tale) : undefined;
}
/** The word in the corner is over; the bell. */
export function ringAct(w: World, at: At, way: number, ok: boolean): string {
  const p = w.player,
    r = ringOf(w),
    q = ringTale(at)!.ways[way],
    good = ok || !q[4],
    e = rakip(w);
  let out = false;
  leave(w, good ? q[3] : (q[5] ?? ""), undefined, (word) => {
    if (word === "savun") r.f.taktik = 1;
    else if (word === "sert") r.f.taktik = 2;
    else if (word === "sike") r.f.taktik = 3;
    else if (word === "birak") out = true;
  });
  const said = good ? q[2] : q[4]!;
  if (out) return said;
  startFight(w, { name: e.ad, skill: Math.max(1, e.guc - 1), hp: Math.round(e.can * (r.f.taktik === 2 ? 0.92 : 1)) }, "ring", false);
  const f = w.fight!;
  f.with = undefined;
  f.guard = r.f.taktik === 1;
  f.bas = p.stats.saglik;
  f.log = [`${GECE.gir.split(". ")[0]}.`, e.soz];
  return said;
}
/** The bell again: what the evening leaves behind. Read by sim/fight.ts, which has just stopped it. */
export function ringBitti(w: World, f: Fight, how: string): string[] {
  const p = w.player,
    r = ringOf(w),
    m = minuteOf(w),
    e = RAKIPLER.find((q) => q.ad === f.name) ?? RAKIPLER[0],
    won = how === "yendi",
    first = won && r.basamak < RAKIPLER.length && RAKIPLER[r.basamak].id === e.id,
    out: string[] = [];
  train(w, "beden", won ? 12 : 7);
  unwind(p, dayOf(m));
  p.energy = Math.max(4, p.energy - 10);
  if (won) {
    r.galip++;
    if (first) r.basamak++;
    pocket(w, e.odul);
    p.law.racon = clamp(p.law.racon + 1.5, 0, 100);
    bump(p, "taninirlik", 1.5);
    bump(p, "guc", 0.8);
    bump(p, "moral", 8);
    duy(w, "ringde");
    p.done.ring = r.galip;
    if (r.basamak === RAKIPLER.length && first) p.done.ringTepe = 1;
    out.push(e.yenildi, `Zarfta ${tl(e.odul)}.`);
    if (r.f.taktik === 3) {
      // one had nodded, and then did not
      p.law.racon = clamp(p.law.racon + 1, 0, 100);
      out.push("Havludaki adam sana uzun uzun baktı, sonra havluyu katlayıp gitti.");
    }
  } else {
    r.maglup++;
    bump(p, "moral", how === "havlu" ? -2 : -4);
    duy(w, "yerdekaldin", "", how === "havlu" ? 0.6 : 1);
    govdeOf(w).sakat = Math.max(govdeOf(w).sakat, m + (how === "havlu" ? 1 : 3) * DAY);
    out.push(how === "havlu" ? "Havluyu attın. Remzi başını salladı; doğru zamanı bilmek de bir yumruktur." : e.yendi);
    if (r.f.taktik === 3) {
      pocket(w, 200);
      bump(p, "maneviyat", -6);
      out.push(`Havlunun içinden ${tl(200)} çıktı.`);
      if (hash(w.seed, m, 9829) < 0.65) {
        r.f.yasak = m + 60 * DAY;
        p.law.racon = clamp(p.law.racon - 4, 0, 100);
        bump(p, "itibar", -3);
        out.push("Remzi yanına geldi, eldivenleri eline aldı. \"Bunları giyme artık,\" dedi. Kapıyı kendisi açtı.");
      }
    }
  }
  r.f.taktik = 0;
  // what it leaves is looked after in the corner; nobody is carried off from here
  p.stats.saglik = Math.max(p.stats.saglik, Math.min(f.bas ?? 60, p.stats.saglik + 9));
  p.closet.kir = Math.min(100, p.closet.kir + 14);
  return out;
}

// ---- an elbow on a table --------------------------------------------------------------------------------------------------------------------------------------
/** How strong an arm is, as the small game wants to know it: from nought to eight. */
export const kol = (w: World): number => Math.round(clamp((w.player.stats.guc - 26) / 11 + (w.player.rpg.attr.beden - 4) * 0.45, 0, 8));
export function bilekSira(w: World): (typeof BILEKCI)[number] | undefined {
  const r = w.player.ring;
  return BILEKCI.find((b) => !r?.bilek.includes(b.id));
}
export const bilekSans = (w: World, zor: number): number => clamp(0.5 + (kol(w) - zor * 1.25) * 0.085, 0.06, 0.94);
export function bilekGrup(w: World): Group {
  const p = w.player,
    r = p.ring,
    b = bilekSira(w),
    day = dayOf(minuteOf(w)),
    n = r?.f.bilekGun === day ? (r.f.bilekN ?? 0) : 0,
    q = b ? who(w, b.id) : undefined,
    off = !b ? "" : n >= 3 ? "kolun yoruldu" : p.energy < 12 ? "yorgunsun" : p.money < b.bahis ? "paran yetmiyor" : (q?.hurt ?? 0) > minuteOf(w) || q?.hidden === "away" ? "bugün yok" : "";
  return {
    title: BILEK_YER.ad, note: b ? `${BILEK_YER.not} ${(r?.bilek.length ?? 0) + 1}. sandalye: ${q?.title ?? b.ad}.` : BILEK_YER.sampiyon,
    actions: b ? [
      { id: "bilek", label: `Kolunu koy: ${q?.title ?? b.ad} · ${tl(b.bahis)}`, ...(off ? { off } : {}) },
      { id: "bilekzar", label: `Bakmadan yüklen · 🎲 %${Math.round(bilekSans(w, b.zor) * 100)}`, ...(off ? { off } : {}) },
    ] : [],
  };
}
/** `el`: how it went under one's own hand, or null for whoever leaves it to the dice. */
export function bilekGures(w: World, el: number | null): string {
  const p = w.player,
    r = ringOf(w),
    b = bilekSira(w),
    m = minuteOf(w),
    day = dayOf(m);
  if (!b || p.money < b.bahis || p.energy < 12 || (r.f.bilekGun === day && (r.f.bilekN ?? 0) >= 3)) return "Masada yer yok.";
  const n: Npc | undefined = who(w, b.id),
    won = el === null ? rnd2(w) < bilekSans(w, b.zor) : el >= 0.8;
  r.f.bilekN = r.f.bilekGun === day ? (r.f.bilekN ?? 0) + 1 : 1;
  r.f.bilekGun = day;
  p.energy = Math.max(4, p.energy - 6);
  p.money = Math.round((p.money + (won ? b.bahis : -b.bahis)) * 100) / 100;
  if (n) {
    n.rel.player = clamp((n.rel.player ?? 0) + (won ? 2.5 : 1.5), -100, 100);
    n.money = Math.max(0, n.money + (won ? -b.bahis : b.bahis));
  }
  train(w, "beden", won ? 6 : 4);
  bump(p, "guc", 0.25);
  bump(p, "sosyallik", 0.6);
  unwind(p, day);
  p.done.bilek = (p.done.bilek ?? 0) + (won ? 1 : 0);
  if (!won) {
    bump(p, "moral", -1);
    return `${b.soz} ${b.olmadi} ${tl(b.bahis)} gitti.`;
  }
  r.bilek.push(b.id);
  bump(p, "moral", 3);
  p.law.racon = clamp(p.law.racon + 0.6, 0, 100);
  duy(w, "kazandin", "", 0.7);
  if (r.bilek.length === BILEKCI.length) {
    p.done.bilekTepe = 1;
    bump(p, "taninirlik", 4);
    bump(p, "itibar", 2);
    duy(w, "ringde");
    return `${b.soz} ${b.oldu} ${BILEK_YER.sampiyon}`;
  }
  return `${b.soz} ${b.oldu} ${tl(b.bahis)} senin.`;
}

// ---- a sheet of paper --------------------------------------------------------------------------------------------------------------------------------------------
/** How steady the hand has become: from nought to eight, an hour at a time. */
export const el_ = (w: World): number => clamp(Math.floor((w.player.ring?.f.saat ?? 0) / 3), 0, 6) + (w.player.rpg.attr.irade >= 7 ? 1 : 0);
export const kupaGunu = (m: number): boolean => dowOf(m) === 6 && dateOf(m).d <= 7 && todOf(m) >= hm(12) && todOf(m) < hm(17);
export function poligonGrup(w: World): Group {
  const p = w.player,
    r = p.ring,
    m = minuteOf(w),
    own = p.law.ruhsat === 2,
    price = own ? POLIGON.tl : POLIGON.dersTl,
    off = r?.f.poligon === dayOf(m) ? "bugün atış yaptın" : p.body.alkol >= 6 ? "ayık gel" : p.law.heat >= 40 ? "görevli başını salladı" : p.money + p.fin.bank < price ? "yetmiyor" : "";
  return {
    title: POLIGON.ad, note: `${POLIGON.alt} ${POLIGON.kural}${kupaGunu(m) ? " Bugün ayın kupası var." : ""}`,
    lines: r?.nisan ? [["En iyi kâğıdın", `${r.nisan} / 60`]] : [],
    actions: [{ id: "poligon", label: `Altı atış · ${own ? "" : "görevliyle · "}${tl(price)}`, ...(off ? { off } : {}) }, { id: "poligonzar", label: "Görevli saysın, sen bakma", ...(off ? { off } : {}) }],
  };
}
export function poligonAt(w: World, el: number | null): string {
  const p = w.player,
    r = ringOf(w),
    m = minuteOf(w),
    day = dayOf(m),
    price = p.law.ruhsat === 2 ? POLIGON.tl : POLIGON.dersTl;
  if (r.f.poligon === day || p.body.alkol >= 6 || p.law.heat >= 40) return "Bugün olmaz.";
  if (!fromPurse(w, price, "spor")) return `Altı atış ${tl(price)}.`;
  const s = clamp(el ?? 0.3 + rnd2(w) * 0.42 + el_(w) * 0.03, 0, 1),
    n = Math.round(s * 60);
  r.f.poligon = day;
  r.f.saat = (r.f.saat ?? 0) + 1;
  p.done.poligon = (p.done.poligon ?? 0) + 1;
  train(w, "irade", 5 + s * 3);
  p.energy = Math.max(4, p.energy - 5);
  unwind(p, day);
  hold(w, "poligon", 35);
  const best = n > r.nisan;
  if (best) r.nisan = n;
  p.done.nisan = r.nisan;
  if (n >= 50) duy(w, "tam12");
  bump(p, "moral", n >= 42 ? 3 : 1);
  let kupa = "";
  if (kupaGunu(m) && r.f.kupa !== day) {
    r.f.kupa = day;
    if (n > 40 + rint2(w, 2, 14)) {
      p.done.kupa = (p.done.kupa ?? 0) + 1;
      bump(p, "taninirlik", 1.5);
      bump(p, "itibar", 1);
      kupa = ` ${POLIGON.kupa}`;
    } else kupa = " Kupa bu ay yandaki adama gitti. Elini sıktı; eli hiç titremiyordu.";
  }
  return `${n} puan. ${POLIGON.laf.find(([v]) => n >= v)![1]}${best && r.f.saat > 1 ? " En iyi kâğıdın bu." : ""}${kupa}`;
}

// ---- what lies ahead ------------------------------------------------------------------------------------------------------------------------------------------------
export const ringDates = (w: World): { id: string; m: number; title: string; note: string }[] => {
  const r = w.player.ring,
    m = minuteOf(w);
  return r && r.galip + r.maglup && !((r.f.yasak ?? 0) > m) ? [{ id: "ring", m: sonrakiGece(m), title: GECE.ad, note: "salonun alt katı" }] : [];
};
export function salonAlt(w: World): Sheet["groups"] {
  return [geceGrup(w)];
}
/** Whoever of the eight is standing about, for the picture of the table. */
export const seyirci = (w: World): Npc[] => w.npcs.filter((n) => visible(n) && Math.hypot(n.x - w.player.x, n.y - w.player.y) < 9).slice(0, 5);
export type RingAction = Action;
