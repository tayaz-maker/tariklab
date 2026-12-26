// What one owes to others and what others owe to one: a name under somebody else's loan and somebody's under one's own; six notes for a wardrobe; an afternoon
// under a plane tree that is nobody's idea; a mother or a father who moves in, or does not; a child who comes with a bag and a stone; a sheet on which it says
// who gets what; and the birthdays that end in a nought. Most of it takes months, and all of it can be declined. What comes up waits until one has a hand
// free; it is asked on the page of sim/play/dis.ts ("vefa"); the words are in world/family/vefa.ts. It comes after the first screen (core/late.ts).
import type { Career, Kid, Kin, Look, Npc, Vefa, World } from "../../core/types.ts";
import { DAY, clockText, dateOf, dateText, dayOf, dowOf, hm, minuteOf, todOf } from "../../core/time.ts";
import { hash, hashStr, rnd2 } from "../../core/rng.ts";
import { dative } from "../../core/suffix.ts";
import { r2, tl } from "../../core/money.ts";
import { evdeKal, kapaliMi } from "../../core/genelge.ts";
import { WOMEN } from "../../world/people.ts";
import type { Tale } from "../../world/crime/nizam.ts";
import type { Sahne } from "../../world/play/oyun.ts";
import {
  BAKIM_AD, BAKIM_EV, BAKIM_IYI, BAKIM_SON, BAKIM_TL, BAKIM_UZAK, DUSTU, GORUCU, KEFIL, KEFIL_GEC, KEFIL_SOR, LISE, SENET, SENET_GUN, VASIYET, YAS65, YASLAR, YUVA, YUVA_ADI, YUVA_AN, type Bakim,
} from "../../world/family/vefa.ts";
import { ageOf } from "../work/career.ts";
import { SIZE, ageOf as kidAge, kidsOf, makeKid, nameOfKid, uygunBakim } from "./child.ts";
import { fromPurse } from "../money/estate.ts";
import { ageNow, kinName, kinOf } from "./family.ts";
import { instalmentOf, loanRate, type Group } from "../money/finance.ts";
import { BETTER, FURN, atHome, homeComfort, order, shopOpen, takeUp } from "./house.ts";
import { SINGLES } from "./life.ts";
import { say, visible } from "../people/npc.ts";
import { hasNumber, text } from "../phone.ts";
import { watch } from "../time/routine.ts";
import { train } from "../rpg.ts";
import { bump } from "../stats.ts";
import { clamp, leave, up, who } from "../people/told.ts";
import { hold } from "../body/vice.ts";

type At = NonNullable<Career["at"]>;
export const emptyVefa = (): Vefa => ({ sira: [], kefil: null, kefilim: null, senet: [], cay: null, bakim: null, yuva: null, kagit: null, f: {} });
export const vefaOf = (w: World): Vefa => (w.player.vefa ??= emptyVefa());
const SHUT = new Set(["cezaevi", "tutuklu", "nezaret", "asker", "hastane", "memleket", "uzak"]);
const bos = (w: World): boolean => {
  const p = w.player;
  return !p.career.at && !p.held && !p.sleepUntil && !w.convo && !w.fight && !w.chase && !p.ride && !p.opening?.at && !w.over && p.gezi?.plan?.st !== "icinde";
};
const one = <T>(w: World, l: readonly T[], k: number): T => l[Math.floor(hash(w.seed, dayOf(minuteOf(w)), k) * l.length)];
const month = (m: number): number => dateOf(m).y * 12 + dateOf(m).mo;
/** Something comes up. `own`: nobody else can answer for this one. */
const sor = (w: World, id: string, own: boolean): void => void (w.player.career.at = { k: "dis", id: `vefa:${id}`, m: minuteOf(w), what: "vefa", step: 0, ...(own ? { score: 1 } : {}) });
/** It waits its turn: until one has a hand free, but not for ever. */
const sirala = (w: World, id: string, days: number, own = false): void => {
  const v = vefaOf(w);
  if (!v.sira.some((q) => q.id === id)) v.sira.push({ id, until: dayOf(minuteOf(w)) + days, ...(own ? { own: 1 as const } : {}) });
};

// ---- a name under somebody else's loan --------------------------------------------------------------------------------------------------------------------------------
/** Who might stand there with a form: somebody who thinks well of one and has not much. */
const soranlar = (w: World): Npc[] => w.npcs.filter((n) => (n.rel.player ?? 0) >= 26 && n.age >= 24 && n.age <= 66 && n.hidden !== "away" && n.id !== w.player.love.who && n.money < 1200 && w.player.met[n.id]);
/** How much it is this time: between two and six thousand, in hundreds. */
const tutar = (w: World, id: string): number => 2000 + Math.round(hash(w.seed, hashStr(id), 4303) * 40) * 100;
/** Whether they pay on a day: nearly always; less often with an empty purse, a fever or a bad year. */
export const oderMi = (w: World, n: Npc | undefined, day: number): boolean => !!n && hash(w.seed ^ hashStr(n.id), day, 4307) < 0.95 - (n.money < 120 ? 0.1 : 0) - ((n.flu ?? 0) > day * DAY || (n.hurt ?? 0) > day * DAY ? 0.1 : 0) - (hash(hashStr(n.id), 4309) < 0.2 ? 0.08 : 0);
function kefilGunu(w: World, m: number): void {
  const v = vefaOf(w),
    k = v.kefil!,
    p = w.player,
    n = who(w, k.id);
  if (m < k.next) return;
  k.next += 30 * DAY;
  if (oderMi(w, n, dayOf(m))) return taksit(w);
  k.gec++;
  if (k.gec < 2) {
    text(w, "banka", "Kefili olduğunuz kredinin taksidi ödenmedi. Bilginize.", { kind: "fatura" });
    return sirala(w, "gec", 6);
  }
  // twice, and the bank takes it from whoever has signed
  const sum = r2(Math.min(Math.max(0, p.fin.bank), k.ay * 2.2));
  p.fin.bank = r2(p.fin.bank - sum);
  p.fin.sicil = clamp(p.fin.sicil - (sum < k.ay * 2 ? 18 : 6), 0, 100);
  text(w, "banka", KEFIL.cekti, { kind: "fatura" });
  if (n) n.rel.player = clamp((n.rel.player ?? 0) - 14, -100, 100);
  k.gec = 0;
  taksit(w);
  if (v.kefil) taksit(w);
}
/** One instalment less; and when there is none left, a name is crossed out. */
function taksit(w: World): void {
  const v = vefaOf(w),
    k = v.kefil!;
  if (--k.kalan > 0) return;
  const n = who(w, k.id);
  v.kefil = null;
  w.player.done.kefil = (w.player.done.kefil ?? 0) + 1;
  w.player.fin.sicil = clamp(w.player.fin.sicil + 6, 0, 100);
  bump(w.player, "itibar", 1);
  if (!n) return;
  n.rel.player = clamp((n.rel.player ?? 0) + 18, -100, 100);
  text(w, n.id, KEFIL.bitti, { kind: "hos" });
}
/** Whoever could sign for the player: the three who are closest. How likely each is to say yes can be read off. */
const imzacilar = (w: World): Npc[] => w.npcs.filter((n) => (n.rel.player ?? 0) >= 42 && n.age >= 24 && n.hidden !== "away").sort((a, b) => (b.rel.player ?? 0) - (a.rel.player ?? 0)).slice(0, 3);
export const imzaSans = (w: World, n: Npc): number => clamp(0.24 + ((n.rel.player ?? 0) - 42) / 80 + (w.player.stats.itibar - 40) / 220 - (w.player.fin.icra ? 0.4 : 0), 0.05, 0.92);
export function kefilGrup(w: World): Group[] {
  const v = w.player.vefa,
    m = minuteOf(w);
  if (w.player.fin.loan || w.player.fin.icra) return v?.kefilim ? [{ title: KEFIL.grup, note: `Kefilin: ${who(w, v.kefilim.id)?.title ?? "biri"}. ${KEFIL.not}`, actions: [] }] : [];
  if (v?.kefilim) return [{ title: KEFIL.grup, note: `${who(w, v.kefilim.id)?.title ?? "Biri"} senin için imza verdi: yukarıdaki limit onunla.`, actions: [] }];
  const l = imzacilar(w);
  return [{
    title: KEFIL.grup, note: l.length ? KEFIL.not : `${KEFIL.not} Bunun için önce birine yeterince yakın olmak gerek.`,
    actions: l.map((n) => ({ id: `kefil:${n.id}`, label: `${dative(n.title)} sor · %${Math.round(imzaSans(w, n) * 100)}`, ...((v?.f[`ks:${n.id}`] ?? -99) > dayOf(m) - 20 ? { off: "daha yeni sordun" } : {}) })),
  }];
}
export function kefilPress(w: World, id: string): string {
  const v = vefaOf(w),
    n = imzacilar(w).find((q) => q.id === id),
    m = minuteOf(w);
  if (!n || v.kefilim || w.player.fin.loan || (v.f[`ks:${id}`] ?? -99) > dayOf(m) - 20) return "Olmadı.";
  v.f[`ks:${id}`] = dayOf(m);
  if (rnd2(w) >= imzaSans(w, n)) {
    n.rel.player = clamp((n.rel.player ?? 0) - 2, -100, 100);
    return KEFIL.olmaz.replace("{n}", n.title);
  }
  v.kefilim = { id, m };
  train(w, "karizma", 5);
  return KEFIL.olur.replace("{n}", n.title);
}
/** Somebody who has signed for one is rung when one has not paid: they pay, and one owes it to them. */
function kefilimGunu(w: World, m: number): void {
  const v = vefaOf(w),
    k = v.kefilim!,
    f = w.player.fin,
    n = who(w, k.id);
  if (f.loan) {
    v.f.alindi = 1;
    if (f.loan.missed > (v.f.kacti ?? 0) && n) {
      f.loan.missed = v.f.kacti ?? 0;
      f.loan.paid++;
      f.sicil = clamp(f.sicil + 15, 0, 100);
      n.rel.player = clamp((n.rel.player ?? 0) - 22, -100, 100);
      w.player.phone.ious.push({ who: n.id, v: -f.loan.instalment, due: m + 21 * DAY });
      text(w, n.id, KEFIL.odedi, { kind: "sitem" });
    } else v.f.kacti = f.loan.missed;
    return;
  }
  if (!v.f.alindi && dayOf(m) - dayOf(k.m) < 45) return;
  if (v.f.alindi && n && !f.icra) {
    n.rel.player = clamp((n.rel.player ?? 0) + 7, -100, 100);
    text(w, n.id, KEFIL.iyi.replace("{n}", n.title), { kind: "hos" });
  }
  v.kefilim = null;
  delete v.f.alindi;
  delete v.f.kacti;
}

// ---- six notes for a wardrobe ------------------------------------------------------------------------------------------------------------------------------------------
const FARK = 1.12;
const esya = (k: string): { name: string; price: number } | undefined => FURN[k] ?? BETTER[k];
export const senetAy = (price: number): number => Math.ceil((price * FARK) / 6);
export function senetGrup(w: World): Group[] {
  const p = w.player,
    v = p.vefa,
    open = (v?.senet.length ?? 0) >= 2 ? "iki defterin açık" : (v?.f.protesto ?? -999) > dayOf(minuteOf(w)) - 365 ? "protestolu senedin var" : p.stats.itibar < 18 ? "tanıdık değilsin henüz" : "";
  if (!shopOpen(minuteOf(w))) return [];
  const all = p.money + p.fin.bank,
    list = [...Object.keys(FURN), ...Object.keys(BETTER).filter((k) => !p.house.up[k] && !p.house.orders.some((o) => o.k === k))].filter((k) => esya(k)!.price >= 280).sort((a, b) => esya(a)!.price - esya(b)!.price),
    // what cannot be paid for at once comes first; it is what a notebook is for
    pick = [...list.filter((k) => esya(k)!.price > all), ...list.filter((k) => esya(k)!.price <= all).reverse()].slice(0, 6);
  return [{ title: SENET.grup, note: SENET.not, actions: pick.map((k) => ({ id: `senet:${k}`, label: `${esya(k)!.name} · 6 × ${tl(senetAy(esya(k)!.price))}`, ...(open ? { off: open } : {}) })) }];
}
export function senetPress(w: World, k: string): string {
  const v = vefaOf(w),
    m = minuteOf(w),
    q = senetGrup(w)[0]?.actions.find((a) => a.id === `senet:${k}`),
    e = esya(k);
  if (!q || q.off || !e) return "Olmadı.";
  const had = w.player.house.orders.length,
    said = order(w, k, true);
  if (w.player.house.orders.length === had) return said;
  const next = (dayOf(m) + 30) * DAY + hm(11);
  v.senet.push({ id: (v.f.no = (v.f.no ?? 0) + 1), k, ad: e.name, ay: senetAy(e.price), kalan: 6, next, gec: 0 });
  return SENET.aldi.replace("{t}", dateText(next, false));
}
function senetGunu(w: World, m: number): void {
  const v = vefaOf(w);
  for (const s of v.senet) if (m >= s.next && !v.sira.some((q) => q.id.startsWith(`senet:${s.id}:`))) {
    if (s.gec >= 3) return protesto(w, s);
    s.next = m + 3 * DAY; // if nobody is found at home either
    sirala(w, `senet:${s.id}:${Math.floor(hash(w.seed, dayOf(m), 4321) * SENET_GUN.length)}`, 3);
    s.gec++;
  }
}
function senetOde(w: World, s: Vefa["senet"][number], half = false): boolean {
  const v = vefaOf(w);
  if (!fromPurse(w, half ? r2(s.ay / 2) : s.ay, "ev")) return false;
  s.kalan--;
  s.gec = 0;
  s.next = (dayOf(minuteOf(w)) + 30) * DAY + hm(11);
  if (s.kalan <= 0) {
    v.senet = v.senet.filter((q) => q !== s);
    w.player.done.senet = (w.player.done.senet ?? 0) + 1;
    bump(w.player, "itibar", 1);
    text(w, "mobilya", SENET.bitti, { kind: "hos" });
  }
  return true;
}
/** Three weeks of "next week": it is written down somewhere, and paid with the costs; or the thing goes back down the stairs. */
function protesto(w: World, s: Vefa["senet"][number]): void {
  const v = vefaOf(w),
    p = w.player,
    m = minuteOf(w),
    sum = r2(s.ay * 1.15);
  v.f.protesto = dayOf(m);
  p.fin.sicil = clamp(p.fin.sicil - 12, 0, 100);
  bump(p, "itibar", -2);
  if (fromPurse(w, sum, "ev")) {
    s.kalan--;
    s.gec = 0;
    s.next = (dayOf(m) + 30) * DAY + hm(11);
    if (s.kalan <= 0) v.senet = v.senet.filter((q) => q !== s);
    text(w, "mobilya", SENET.protesto.replace("{tl}", tl(sum)), { kind: "fatura" });
    return;
  }
  v.senet = v.senet.filter((q) => q !== s);
  const i = p.house.items.find((q) => q.k === s.k);
  if (i) takeUp(w, i.id);
  const n = p.house.box.lastIndexOf(s.k);
  if (n >= 0) p.house.box.splice(n, 1);
  else delete p.house.up[s.k];
  bump(p, "moral", -6);
  text(w, "mobilya", up(SENET.geri.replace("{ne}", s.ad.toLocaleLowerCase("tr"))), { kind: "sitem" });
}

// ---- an afternoon under a plane tree --------------------------------------------------------------------------------------------------------------------------------------------
const TEYZE = ["muzeyyen", "feride", "sukran"];
/** Whom an aunt would think of: somebody single, of about the same age, of the kind one looks for (sim/family/match.ts), or of the other. */
export function aday(w: World): Npc | undefined {
  const p = w.player,
    kim = p.un?.kibrit?.kim,
    want = kim === 1 ? "k" : kim === 2 ? "e" : kim === undefined ? (p.bio.sex === "k" ? "e" : "k") : "",
    age = ageOf(w);
  return w.npcs
    .filter((n) => SINGLES.has(n.id) && !p.love.exes.includes(n.id) && n.hidden !== "away" && n.age >= 23 && Math.abs(n.age - age) <= 14 && (n.rel.player ?? 0) > -10 && (!want || WOMEN.has(n.id) === (want === "k")))
    .sort((a, b) => hash(w.seed, hashStr(a.id), dayOf(minuteOf(w))) - hash(w.seed, hashStr(b.id), dayOf(minuteOf(w))))[0];
}
/** The seats under the plane tree. */
const AGA = { x: 110.5, y: 23.5 };
function cayGunu(w: World, m: number): void {
  const v = vefaOf(w),
    c = v.cay!,
    p = w.player;
  if (m < c.m) return;
  const t = who(w, c.by),
    a = who(w, c.id);
  if (!a || !t || p.love.stage > 1) return void (v.cay = null);
  if (bos(w) && m <= c.m + 30) {
    Object.assign(p, { x: AGA.x, y: AGA.y, mx: 0, my: 0, seat: null });
    return sor(w, `cay:cay:${c.id}:${c.by}`, true);
  }
  if (m <= c.m + 30) return;
  v.cay = null;
  t.rel.player = clamp((t.rel.player ?? 0) - 6, -100, 100);
  text(w, t.id, "Oturduk, bekledik, iki çay soğudu. Tesadüf bile gelmedi evladım.", { kind: "sitem" });
}

// ---- somebody of one's own who cannot be alone any more ------------------------------------------------------------------------------------------------------------------------
const kardes = (w: World): string => {
  const k = w.player.family?.kin.find((q) => q.id === "kardes" && q.alive && !q.yok);
  return k ? k.name : "Nermin Abla";
};
/** Whether today is the day on which somebody rings: from the late sixties on, the likelier the older and the frailer. */
export function duserMi(w: World, k: Kin, day: number): boolean {
  const age = ageNow(w, k);
  if (!k.alive || k.yok || age < 66) return false;
  const p = 0.0006 + Math.max(0, age - 70) * 0.00012 + (k.sag < 45 ? 0.0012 : 0);
  return hash(w.seed ^ hashStr(k.id), day, 4331) < p;
}
function bakimGunu(w: World, m: number): void {
  const p = w.player,
    v = vefaOf(w),
    b = v.bakim!,
    k = p.family ? kinOf(p.family, b.id) : undefined,
    tod = todOf(m);
  if (!k?.alive) {
    if (b.how === "ev") w.toast = { text: up(BAKIM_SON.replace("{h}", k ? kinName(k) : "Annen").replace("Annen odasını", "Annenin odasını").replace("Baban odasını", "Babanın odasını")), tick: w.tick };
    v.bakim = null;
    return;
  }
  if (tod === hm(7)) {
    k.sag = clamp(k.sag + BAKIM_IYI[b.how as Bakim] / 30, 5, 92);
    if (b.how === "ev") {
      // whoever has got up twice in the night is not as new in the morning; and two rooms are smaller with three in them
      p.energy = clamp(p.energy - 3, 4, 100);
      k.rel = clamp(k.rel + 0.12, 0, 100);
      if (p.love.stage === 4) p.love.huzur = clamp(p.love.huzur - (homeComfort(p) >= 2 ? 0.05 : 0.14), 0, 100);
      if (SHUT.has(p.held ?? "") && p.held !== "memleket") {
        v.f.yok = (v.f.yok ?? 0) + 1;
        if (v.f.yok >= 3) {
          b.how = "kardes";
          v.f.yok = 0;
          text(w, "memleket", `${kardes(w)} geldi, aldı. "Sen işini hallet," dedi. Kapıyı kilitledi, anahtarı komşuya bıraktı.`, { kind: "bilgi" });
        }
      } else v.f.yok = 0;
    } else if (b.how === "yurt") k.rel = clamp(k.rel - 0.05, 0, 100);
  }
  // on the third of the month it is paid for
  if (tod === hm(9, 20) && dateOf(m).d === 3 && v.f.bakimAy !== month(m)) {
    v.f.bakimAy = month(m);
    const sum = BAKIM_TL[b.how as Bakim] * (v.f.iki ? 2 : 1);
    delete v.f.iki;
    if (!fromPurse(w, sum, "aile")) {
      v.f.borc = (v.f.borc ?? 0) + 1;
      if (b.how === "kardes") p.family!.kin.filter((q) => q.id === "kardes").forEach((q) => void (q.rel = clamp(q.rel - 8, 0, 100)));
      else if (v.f.borc >= 2 && b.how !== "ev") {
        b.how = "ev";
        v.f.borc = 0;
        text(w, "memleket", `Para iki aydır yetişmedi. ${kinName(k)} bugün valiziyle geliyor; hesabı kapıda bıraktı, sormadı da.`, { kind: "bilgi" });
      }
    } else v.f.borc = 0;
    if (b.how === "kardes") k.rel = clamp(k.rel - 0.6, 0, 100);
  }
  if (m >= b.next && tod >= hm(19) && tod < hm(22)) {
    const list = (b.how === "ev" ? BAKIM_EV : BAKIM_UZAK.filter((q) => q.need === b.how)).filter((q) => !b.had.includes(q.id)),
      q = list.length ? one(w, list, 4333) : undefined;
    b.next = m + (22 + Math.floor(hash(w.seed, dayOf(m), 4337) * 20)) * DAY;
    if (!q) return void (b.had = []);
    b.had.push(q.id);
    sirala(w, `bakim:${q.id}`, 4);
  }
}
/** "Annen" and whatever a sentence asks of it. */
const hepsi = (w: World, t: string): string => {
  const p = w.player,
    b = p.vefa?.bakim,
    k = p.family && b ? kinOf(p.family, b.id) : undefined;
  return t.replaceAll("{h}", k ? kinName(k) : "Annen").replaceAll("{kar}", kardes(w));
};

// ---- a child who comes with a bag and a stone -------------------------------------------------------------------------------------------------------------------------------------
/** Why nobody would give one a child just now, or "". Every one of these can be put right. */
export function yuvaWhy(w: World): string {
  const p = w.player,
    v = p.vefa,
    age = ageOf(w);
  if (v?.yuva) return "başvurun sürüyor";
  if (age < 25 || age > 62) return age < 25 ? "yirmi beşinden sonra" : "altmış ikiye kadar";
  if ((v?.f.yuvaRet ?? -999) > dayOf(minuteOf(w))) return `${dateText((v!.f.yuvaRet ?? 0) * DAY, false)} gününden sonra`;
  if (kidsOf(w).filter((k) => kidAge(k, minuteOf(w)) < 18).length >= 3) return "evde yer kalmadı";
  if (p.law.sabika || p.law.charges.length || p.law.trial) return "sabıka kaydı istiyorlar";
  if (p.fin.icra || p.rent.owed) return "önce borçlar";
  if (Object.values(p.body.dep).some((d) => d >= 35)) return "önce kendin";
  if (p.love.stage === 4 && p.love.huzur < 45) return "evde herkes istemeli";
  if (!p.career.job && !p.shop && !p.biz && !p.career.pension && p.fin.bank < 6000) return "düzenli bir gelir istiyorlar";
  return "";
}
export function yuvaGrup(w: World): Group[] {
  const why = yuvaWhy(w),
    y = w.player.vefa?.yuva;
  return [{ title: YUVA.grup, note: y && y.st < 6 ? `${YUVA.not} ${["", "Evini görecekler.", "Eğitim var.", "Telefon bekleniyor.", "Tanışma günü.", "Geliyor."][y.st]}` : YUVA.not, actions: [{ id: "yuva", label: "Başvur", ...(why ? { off: why } : {}) }] }];
}
export function yuvaPress(w: World): string {
  if (yuvaWhy(w)) return "Olmadı.";
  const v = vefaOf(w),
    m = minuteOf(w);
  let d = dayOf(m) + 8;
  while (dowOf(d * DAY) > 4) d++;
  v.yuva = { st: 1, next: d * DAY + hm(14), n: 0, c: "", yas: 0 };
  text(w, "muhtar", YUVA.randevu.replace("{t}", dateText(v.yuva.next, false)), { kind: "bilgi" });
  return YUVA.basvur;
}
function yuvaGunu(w: World, m: number): void {
  const p = w.player,
    v = vefaOf(w),
    y = v.yuva!,
    sat = (d: number): number => {
      let q = d;
      while (dowOf(q * DAY) !== 5) q++;
      return q;
    };
  if (y.st === 6) {
    // a child who came with a stone: what the state adds on the fifth, and a year later one question
    const k = kidsOf(w).find((q) => q.f.yuva === y.n);
    if (!k || kidAge(k, m) >= 18) return void (v.yuva = null);
    if (todOf(m) === hm(9, 30) && dateOf(m).d === 5) {
      p.fin.bank = r2(p.fin.bank + YUVA_TL);
      text(w, "banka", YUVA.destek.replace("{tl}", tl(YUVA_TL)), { kind: "bilgi", read: true });
    }
    if (m >= y.next && bos(w) && todOf(m) >= hm(10) && todOf(m) < hm(16) && dowOf(m) < 5) {
      if (k.rel >= 45) return sor(w, "yuva:karar", true);
      y.next = m + 60 * DAY;
    }
    return;
  }
  if (m < y.next) return;
  const late = m > y.next + 45;
  if (y.st === 1) {
    if (bos(w) && atHome(w) && !late) return sor(w, "yuva:ziyaret", true);
    if (!late) return;
    y.n++;
    if (y.n >= 3) return olumsuz(w, "kapı üç kere açılmadı");
    y.next += 7 * DAY;
    text(w, "muhtar", "Geldik, zil çaldı, kapı açılmadı. Haftaya aynı gün, aynı saat.", { kind: "bilgi" });
  } else if (y.st === 2) {
    if (bos(w) && !late) return sor(w, "yuva:kurs", true);
    if (late) y.next = sat(dayOf(m) + 1) * DAY + hm(11);
  } else if (y.st === 3) {
    if (bos(w) && todOf(m) >= hm(9) && todOf(m) < hm(20)) {
      if (!y.c) adlandir(w); // before it is taken up there is somebody to speak of
      sor(w, "yuva:telefon", true);
    }
  } else if (y.st === 4) {
    if (bos(w) && todOf(m) >= hm(10) && todOf(m) < hm(18)) sor(w, "yuva:tanis", true);
  } else if (y.st === 5) {
    if (bos(w) && atHome(w) && todOf(m) >= hm(10) && todOf(m) < hm(20)) sor(w, "yuva:geldi", true);
  }
}
/** What the state pays a month towards a child of school age, in the lira of 2017. */
export const YUVA_TL = 900;
function olumsuz(w: World, ne: string): void {
  const v = vefaOf(w);
  v.yuva = null;
  v.f.yuvaRet = dayOf(minuteOf(w)) + 180;
  text(w, "muhtar", YUVA.olumsuz.replace("{ne}", ne), { kind: "bilgi" });
}
/** What two people with a notebook have seen, out of six. */
export function evNotu(w: World): { n: number; ne: string } {
  const p = w.player,
    tidy = (p.house.dirt ?? 0) < 55 && p.closet.kir < 70,
    food = (p.inv.erzak ?? 0) > 0 || (p.mutfak?.dolap.length ?? 0) > 0,
    room = homeComfort(p) >= 1,
    home = p.love.stage !== 4 || p.love.huzur >= 55,
    l: [boolean, string][] = [[tidy, "ev dağınık"], [food, "buzdolabı boş"], [room, "ev bir çocuk için eksik"], [home, "evde huzur az"], [p.stats.moral >= 30, "yorgunluk"], [p.stats.itibar >= 25, "komşular çekindi"]];
  return { n: l.filter(([ok]) => ok).length, ne: l.find(([ok]) => !ok)?.[1] ?? "" };
}
const cinsi = (w: World): "k" | "e" => (YUVA_ADI.k.includes(w.player.vefa?.yuva?.c ?? "") ? "k" : "e");
/** A face that is nobody's nose: settled with the name, and the same in every picture. */
const yuz = (w: World): { skin: number; hair: number; style: number } => {
  const n = w.player.vefa?.yuva?.n ?? 0,
    h = (i: number): number => hash(w.seed, n, i);
  return { skin: Math.floor(h(4345) * 4), hair: Math.floor(h(4347) * 4), style: cinsi(w) === "k" ? [2, 8, 3, 5][Math.floor(h(4349) * 4)] : [0, 1, 5][Math.floor(h(4349) * 3)] };
};
export const cocukYuz = (w: World): Look => ({ ...yuz(w), top: 8, bottom: 0, build: 0, extra: ((w.player.vefa?.yuva?.yas ?? 6) < 6 ? 4 : 3) * SIZE });
function cocukGeldi(w: World): Kid {
  const p = w.player,
    v = vefaOf(w),
    y = v.yuva!,
    m = minuteOf(w),
    k = makeKid(w, m - Math.round((y.yas + hash(w.seed, y.n, 4343) * 0.9) * 365) * DAY, p.love.stage === 4 ? (p.love.who ?? "") : "", y.c);
  k.sex = cinsi(w);
  k.look = { ...k.look, ...yuz(w) };
  Object.assign(k, { rel: 34, nese: 52, okul: 48, school: "devlet", next: m + 12 * DAY });
  k.f.yuva = y.n;
  k.f.tas = 1;
  k.care = uygunBakim(w, k, m);
  p.love.kids.push(k);
  return k;
}

// ---- who gets what ----------------------------------------------------------------------------------------------------------------------------------------------------------------------
export function vasiyetGrup(w: World): Group[] {
  const p = w.player,
    q = p.vefa?.kagit,
    kids = kidsOf(w),
    pet = !!(p.mah?.kedi || p.mah?.kopek),
    friends = w.npcs.filter((n) => (n.rel.player ?? 0) >= 30 && n.hidden !== "away").sort((a, b) => (b.rel.player ?? 0) - (a.rel.player ?? 0)).slice(0, 3);
  if (!q) return [{ title: VASIYET.grup, note: VASIYET.not, actions: [{ id: "vasiyet:yaz", label: "Kâğıdı al, yaz" }] }];
  const on = (v: string, k: string): string => (v === k ? " ✓" : "");
  return [
    ...(kids.length > 1 ? [{ title: `${VASIYET.grup}: ev`, note: VASIYET.not, actions: [{ id: "vasiyet:ev:esit", label: `${VASIYET.esit}${on(q.ev, "esit")}` }, ...kids.map((k, i) => ({ id: `vasiyet:ev:${i}`, label: `${nameOfKid(k)}${on(q.ev, String(i))}` }))] }] : []),
    ...(pet ? [{ title: `${VASIYET.grup}: evdeki hayvan`, note: friends.length ? "Tasması, maması, huyu suyuyla kime emanet?" : "Emanet edecek kadar yakın biri yok henüz.", actions: friends.map((n) => ({ id: `vasiyet:can:${n.id}`, label: `${n.title}${on(q.can, n.id)}` })) }] : []),
    { title: `${VASIYET.grup}: son satır`, note: kids.length > 1 || pet ? "Bir gün biri yüksek sesle okuyacak." : `${VASIYET.not} Bir gün biri son satırı yüksek sesle okuyacak.`, actions: VASIYET.satir.map((t, i) => ({ id: `vasiyet:soz:${i}`, label: `${t.replace(/^"|"$/g, "")}${q.soz === i ? " ✓" : ""}` })) },
  ];
}
export function vasiyetPress(w: World, id: string): string {
  const v = vefaOf(w),
    [, k, a] = id.split(":"),
    m = minuteOf(w);
  if (k === "yaz") {
    v.kagit ??= { m, ev: "esit", can: "", soz: 0 };
    bump(w.player, "maneviyat", 3);
    w.player.done.kagit = 1;
    return VASIYET.yaz;
  }
  const q = v.kagit;
  if (!q || !vasiyetGrup(w).some((g) => g.actions.some((x) => x.id === id))) return "Olmadı.";
  const was = JSON.stringify([q.ev, q.can, q.soz]);
  if (k === "ev") q.ev = a;
  else if (k === "can") q.can = a;
  else q.soz = Number(a);
  q.m = m;
  if (was === JSON.stringify([q.ev, q.can, q.soz])) return "Zaten öyle yazıyor.";
  // whoever is left out hears of it; paper in a drawer has ears
  if (k === "ev" && a !== "esit") kidsOf(w).forEach((c, i) => {
    if (i !== Number(a) && kidAge(c, m) >= 12) c.rel = clamp(c.rel - 6, 0, 100);
  });
  return VASIYET.oldu;
}
/** Of what is left, how much more than an equal part whoever is named may have: half of what children get may be given freely, the rest is kept for all of them. */
export function vasiyetPay(w: World, i: number, part: number, kids: number): number {
  const q = w.player.vefa?.kagit;
  if (!q || q.ev === "esit" || !kids || !kidsOf(w)[Number(q.ev)]) return part;
  return r4(part / 2 + (Number(q.ev) === i ? (part * kids) / 2 : 0));
}
const r4 = (v: number): number => Math.round(v * 10000) / 10000;

// ---- birthdays ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------
function yasGunu(w: World, m: number): void {
  const v = vefaOf(w),
    age = ageOf(w);
  if (v.f.yas === undefined) return void (v.f.yas = age);
  if (v.f.yas === age) return;
  v.f.yas = age;
  if (YASLAR[age]) sirala(w, `yas:${age}`, 20);
  if ([28, 38, 48, 58].includes(age)) sirala(w, `lise:${age}`, 25);
  void m;
}

// ---- once a minute --------------------------------------------------------------------------------------------------------------------------------------------------------------------------
// ---- whoever is old and has nothing -----------------------------------------------------------------------------------------------------------------------------------------
/** By the month, in the lira of 2017; and how much one may have put by before nothing is given. */
export const YAS65_TL = 235;
export const YAS65_KENAR = 3000;
export function yas65Why(w: World): string {
  const p = w.player,
    c = p.career;
  if (ageOf(w) < 65) return "altmış beşini doldurman gerek";
  if (c.pension || c.job || p.shop || p.biz) return "gelirin var";
  if (p.props.length) return "üstünde tapu var";
  return p.money + p.fin.bank > YAS65_KENAR ? "kenarda paran var" : "";
}
export function yas65Grup(w: World): Group[] {
  const f = w.player.vefa?.f;
  if (ageOf(w) < 65 || w.player.career.pension) return [];
  const why = f?.yas65 ? "bağlandı" : f?.yasGel ? "iki kişi gelecek" : yas65Why(w);
  return [{ title: YAS65.grup, note: YAS65.not, actions: [{ id: "yas65", label: `Dilekçe ver · ayda ${tl(YAS65_TL)}`, ...(why ? { off: why } : {}) }] }];
}
export function yas65Press(w: World): string {
  const v = vefaOf(w);
  if (v.f.yas65 || v.f.yasGel || yas65Why(w)) return "Olmadı.";
  v.f.yasGel = (dayOf(minuteOf(w)) + 21) * DAY + hm(10);
  return YAS65.verdi;
}
function yas65Gunu(w: World, m: number): void {
  const p = w.player,
    f = p.vefa!.f,
    say = (t: string): void => void (w.paper ? 0 : text(w, "muhtar", t, { kind: "bilgi" }));
  if (f.yasGel && m >= f.yasGel) {
    const why = yas65Why(w);
    delete f.yasGel;
    if (why) return say(YAS65.olmadi.replace("{neden}", why));
    f.yas65 = m;
    say(YAS65.oldu.replace("{tl}", tl(YAS65_TL)));
  }
  if (!f.yas65 || m < f.yas65) return;
  // a little put by is nobody's business; a wage, a pension or a house of one's own is
  if (/gelir|tapu/.test(yas65Why(w)) || p.money + p.fin.bank > YAS65_KENAR * 4) {
    delete f.yas65;
    return say(YAS65.bitti);
  }
  p.fin.bank = r2(p.fin.bank + YAS65_TL);
  watch.purse?.("maaş", YAS65_TL);
  f.yas65 = m + 30 * DAY;
}

export function vefaMinute(w: World, m: number): void {
  const p = w.player,
    v = p.vefa,
    tod = todOf(m),
    day = dayOf(m);
  if (tod === hm(10) && (v?.f.yasGel || v?.f.yas65)) yas65Gunu(w, m);
  if (w.paper) return vefaPaper(w, m);
  if (v?.f.sus) return;
  if (v?.cay) cayGunu(w, m);
  if (v?.yuva) yuvaGunu(w, m);
  if (m % 10) return;
  if (v?.bakim) bakimGunu(w, m);
  if (tod === hm(10)) {
    if (v?.kefil) kefilGunu(w, m);
    if (v?.kefilim) kefilimGunu(w, m);
  }
  if (tod === hm(11) && v?.senet.length) senetGunu(w, m);
  if (tod === hm(12) && (p.bio.sex || v)) yasGunu(w, m);
  // once a day somebody may think of one
  if (tod === hm(17) && !SHUT.has(p.held ?? "")) {
    if (day >= 40 && !v?.kefil && day - (v?.f.kefilSor ?? -999) > 60 && hash(w.seed, day, 4351) < 1 / 60) {
      const l = soranlar(w);
      if (l.length) {
        vefaOf(w).f.kefilSor = day;
        sirala(w, `kefil:${one(w, l, 4353).id}:${Math.floor(hash(w.seed, day, 4357) * KEFIL_SOR.length)}`, 2);
      }
    }
    if (day >= 28 && p.love.stage === 0 && !p.love.who && !v?.cay && ageOf(w) >= 24 && ageOf(w) <= 52 && day - (v?.f.cay ?? -999) > 90 && hash(w.seed, day, 4359) < 1 / 55 && !kapaliMi(m)) {
      const t = TEYZE.map((id) => who(w, id)).find((n) => n && n.hidden !== "away" && (n.rel.player ?? 0) >= 4 && p.met[n.id]),
        a = aday(w);
      if (t && a) {
        vefaOf(w).f.cay = day;
        sirala(w, `cay:davet:${a.id}:${t.id}`, 2);
      }
    }
    if (p.family && !v?.bakim && !p.family.visit) for (const id of ["anne", "baba"] as const) if (duserMi(w, kinOf(p.family, id), day)) {
      vefaOf(w).bakim = { id, how: "", m, next: 1e12, had: [] };
      sirala(w, "dustu", 9, true);
      break;
    }
  }
  // whatever waits, one at a time, between ten and ten
  const q = v?.sira[0];
  if (!q || tod < hm(10) || tod >= hm(22) || !bos(w)) return;
  if (day > q.until && q.id !== "dustu") return void v!.sira.shift();
  if (day === v!.f.sordu && !q.own) return;
  v!.sira.shift();
  if (!vefaSahne(w, q.id)) return;
  v!.f.sordu = day;
  sor(w, q.id, !!q.own);
}
/** A year that is only told of: what has been signed is paid, whoever is looked after is looked after, and a year is a year. */
function vefaPaper(w: World, m: number): void {
  const v = w.player.vefa,
    tod = todOf(m);
  if (!v) return;
  if (tod === hm(10)) {
    if (v.kefil && m >= v.kefil.next) {
      v.kefil.next += 30 * DAY;
      taksit(w);
    }
    if (v.kefilim) kefilimGunu(w, m);
  }
  if (tod === hm(11)) for (const s of [...v.senet]) if (m >= s.next && !senetOde(w, s)) s.next = m + 7 * DAY;
  if (tod === hm(12) && v.f.yas !== undefined) v.f.yas = ageOf(w);
  if (v.bakim && v.bakim.how && (tod === hm(7) || tod === hm(9, 20))) {
    v.bakim.next = Math.max(v.bakim.next, m + DAY);
    bakimGunu(w, m);
  }
  if (v.yuva?.st === 6) {
    v.yuva.next = Math.max(v.yuva.next, m + DAY);
    yuvaGunu(w, m);
  }
}
/** Why a year cannot be let go by just now. */
export function vefaYear(w: World): string {
  const v = w.player.vefa;
  if (v?.cay) return "Perşembe çayına söz verdin; tesadüf bir yıl beklemez.";
  if (v?.yuva && v.yuva.st < 6) return "Bir çocuk için başvurdun; telefon bu yıl çalacak, evde ol.";
  if (v?.sira.some((q) => q.own)) return "Telefonun çalıyor; önce onu aç.";
  return "";
}

// ---- the page of it --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
/** What is asked, whoever it is about: `kefil:<who>:<which>`, `gec`, `senet:<number>:<which>`, `cay:<step>:<who>:<whose idea>`, `dustu`, `bakim:<id>`, `yuva:<step>`, `yas:<age>`, `lise:<age>`. */
export function vefaSahne(w: World, id: string): Sahne | undefined {
  const [k, a, b] = id.split(":");
  if (k === "kefil") return who(w, a) ? KEFIL_SOR[Number(b)] : undefined;
  if (k === "gec") return w.player.vefa?.kefil ? KEFIL_GEC : undefined;
  if (k === "senet") return w.player.vefa?.senet.some((s) => s.id === Number(a)) ? SENET_GUN[Number(b)] : undefined;
  if (k === "cay") return GORUCU[a as keyof typeof GORUCU];
  if (k === "dustu") return DUSTU;
  if (k === "bakim") return [...BAKIM_EV, ...BAKIM_UZAK].find((q) => q.id === a);
  if (k === "yuva") return YUVA_AN[a as keyof typeof YUVA_AN];
  return k === "yas" ? YASLAR[Number(a)] : k === "lise" ? LISE : undefined;
}
const parts = (at: At): string[] => at.id.split(":").slice(1);
/** Somebody it is about, whose face is shown beside it. */
export function vefaKim(w: World, at: At): Npc | Kin | undefined {
  const [k, a, b, c] = parts(at),
    p = w.player;
  if (k === "kefil") return who(w, a);
  if (k === "gec") return who(w, p.vefa?.kefil?.id ?? "");
  if (k === "cay") return who(w, a === "davet" ? c : b);
  if ((k === "bakim" || k === "dustu") && p.family && p.vefa?.bakim) return kinOf(p.family, p.vefa.bakim.id);
  return undefined;
}
export function vefaTale(w: World, at: At): Tale | undefined {
  const [k, a, b, c] = parts(at),
    v = w.player.vefa,
    s = vefaSahne(w, parts(at).join(":"));
  if (!s) return undefined;
  const y = v?.yuva,
    fill = (t: string): string =>
      hepsi(w, t)
        .replaceAll("{tl}", tl(k === "kefil" ? tutar(w, a) : k === "senet" ? (v?.senet.find((q) => q.id === Number(a))?.ay ?? 0) : 0))
        .replaceAll("{t}", who(w, c)?.title ?? "Teyze").replaceAll("{a}'nın", k === "cay" ? genitif(who(w, b)?.title ?? "O") : "").replaceAll("{a}", k === "cay" ? (who(w, b)?.title ?? "O") : "")
        .replaceAll("{c}", y?.c || (k === "yuva" ? (kidsOf(w).find((q) => q.f.yuva === y?.n)?.name ?? "") : "")).replaceAll("{yas}", YAS_AD[y?.yas ?? 6] ?? String(y?.yas ?? 6))
        .replaceAll("{k}", k === "lise" ? (["On", "Yirmi", "Otuz", "Kırk"][Math.round((Number(a) - 28) / 10)] ?? "On") : "").replaceAll("{teyzeye}", w.player.bio.sex === "k" ? "teyzeye" : "amcaya");
  const kid = k === "yuva" && a === "karar" ? kidsOf(w).find((q) => q.f.yuva === y?.n)?.name : undefined,
    say_ = (t: string): string => up(fill(kid ? t.replaceAll("{c}", kid) : t));
  // whoever has no brother or sister cannot leave it to one; and half a note is torn up only once
  const ways = s.ways.filter((q) => !(/!kardes/.test(q[3]) && kardes(w) === "Nermin Abla") && !(/!yarisi/.test(q[3]) && v?.f.yarim) && !(q[0] === "Kardeşine yaz" && kardes(w) === "Nermin Abla"));
  const cost = (q: string): string => (k === "senet" ? q.replace("!ode", `p-${v?.senet.find((x) => x.id === Number(a))?.ay ?? 0} !ode`) : k === "gec" ? q.replace("!yatir", `p-${v?.kefil?.ay ?? 0} !yatir`) : k === "kefil" ? q.replace("!elden", `p-${Math.round(tutar(w, a) / 3 / 10) * 10} !elden`) : q);
  return { id: s.id, text: say_(s.t), ways: ways.map((q) => [fill(q[0]), q[1], say_(q[2]), cost(q[3]), ...(q[4] ? [say_(q[4]), cost(q[5] ?? "")] : [])]) } as Tale;
}
const YAS_AD = ["", "", "", "Üç", "Dört", "Beş", "Altı", "Yedi", "Sekiz", "Dokuz"];
const genitif = (t: string): string => {
  const last = [...t].reverse().find((c) => "aıoueiöü".includes(c.toLocaleLowerCase("tr"))) ?? "a",
    v = { a: "ı", ı: "ı", o: "u", u: "u", e: "i", i: "i", ö: "ü", ü: "ü" }[last.toLocaleLowerCase("tr")] ?? "ı";
  return `${t}'${/[aıoueiöü]$/i.test(t) ? "n" : ""}${v}n`;
};
export function vefaBaslik(w: World, at: At): string {
  const [k, a] = parts(at);
  if (k === "yas") return `${a} yaş`;
  if (k === "lise") return "Eski bir fotoğraf";
  if (k === "yuva") return ({ ziyaret: "İki kişi, bir defter", kurs: "Cumartesi, on bir", telefon: "Kayıtlı olmayan bir numara", tanis: "Oyun odası", geldi: "Kapıda bir çanta", karar: "Bir yıl sonra" } as Record<string, string>)[a] ?? YUVA.grup;
  return ({ kefil: KEFIL.baslik, gec: "Bankadan mesaj", senet: "Senedin günü", cay: a === "davet" ? "Perşembe çayı" : "Tesadüf, saat dört", dustu: "Gece bir telefon", bakim: BAKIM_UZAK.some((q) => q.id === a) ? "Uzakta bir oda" : "Aynı evde" } as Record<string, string>)[k] ?? "Vefa";
}
export function vefaAct(w: World, at: At, way: number, ok: boolean): string {
  const p = w.player,
    v = vefaOf(w),
    m = minuteOf(w),
    [k, a, b, c] = parts(at),
    t = vefaTale(w, at)!.ways[way],
    good = ok || !t[4],
    n = k === "kefil" ? who(w, a) : k === "gec" ? who(w, v.kefil?.id ?? "") : k === "cay" ? who(w, a === "davet" ? c : b) : undefined,
    kin = v.bakim && p.family ? kinOf(p.family, v.bakim.id) : undefined,
    s = k === "senet" ? v.senet.find((q) => q.id === Number(a)) : undefined;
  let more = "",
    next = "";
  // a note and an instalment are paid by themselves below: what a label says is not taken twice
  const fx = (good ? t[3] : (t[5] ?? "")).replace(/p-\d+(?:\.\d+)? (?=!(?:ode|yatir)\b)/, "");
  const got = leave(w, fx, n, (word) => {
    if (word === "kefil") {
      const sum = tutar(w, a);
      v.kefil = { id: a, sum, ay: Math.ceil(instalmentOf(sum, 12, loanRate(w))), kalan: 12, next: (dayOf(m) + 30) * DAY + hm(10), gec: 0 };
      if (n) n.money += sum;
    } else if (word === "elden") {
      const v3 = Math.round(tutar(w, a) / 3 / 10) * 10;
      p.phone.ious.push({ who: a, v: v3, due: m + 60 * DAY });
      if (n) n.money += v3;
    } else if (word === "odedi" && v.kefil) {
      v.kefil.gec = 0;
      taksit(w);
    } else if (word === "yatir" && v.kefil) {
      if (fromPurse(w, v.kefil.ay, "aile")) {
        v.kefil.gec = 0;
        taksit(w);
      }
    } else if (word === "bekle") p.fin.sicil = clamp(p.fin.sicil - 10, 0, 100);
    else if (word === "ode" && s) {
      if (!senetOde(w, s)) more = " Cebin yetmedi; çırak \"haftaya\" yazdı.";
    } else if (word === "yarisi" && s) {
      v.f.yarim = 1;
      if (!senetOde(w, s, true)) more = " Yarısı da yetmedi; haftaya kaldı.";
    } else if (word === "haftaya" && s) s.next = m + 7 * DAY;
    else if (word === "gel") {
      let d = dayOf(m) + 1;
      while (dowOf(d * DAY) !== 3 || evdeKal(d * DAY + hm(16)) || kapaliMi(d * DAY + hm(16))) d++;
      v.cay = { id: b, by: c, m: d * DAY + hm(16) };
      more = ` ${up(dateText(v.cay.m, false))}, ${clockText(v.cay.m)}, Amağacı.`;
    } else if (word === "bilir") {
      const o = who(w, b);
      if (o) o.rel.player = clamp((o.rel.player ?? 0) + 4, -100, 100);
    } else if (word === "numara") {
      if (!hasNumber(w, b)) p.phone.who.push(b);
      p.done.gorucu = (p.done.gorucu ?? 0) + 1;
    } else if (["ev", "bakici", "yurt", "kardes"].includes(word) && v.bakim) {
      v.bakim.how = word;
      v.bakim.next = m + 9 * DAY;
      p.done.bakim = (p.done.bakim ?? 0) + 1;
    } else if (word === "iki") v.f.iki = 1;
    else if (word === "iyi" && v.yuva) v.f.iyi = 1;
    else if (word === "bak" && v.yuva) {
      const q = evNotu(w);
      if (q.n + (v.f.iyi ? 1 : 0) >= 5) {
        let d = dayOf(m) + 3;
        while (dowOf(d * DAY) !== 5) d++;
        Object.assign(v.yuva, { st: 2, next: d * DAY + hm(11), n: 0 });
        text(w, "muhtar", YUVA.kurs, { kind: "bilgi" });
      } else olumsuz(w, q.ne);
      delete v.f.iyi;
    } else if (word === "gecti" && v.yuva) {
      Object.assign(v.yuva, { st: 3, next: m + Math.round(35 + hash(w.seed, dayOf(m), 4361) * 110) * DAY });
      text(w, "muhtar", YUVA.bekle, { kind: "bilgi" });
    } else if (word === "sonra" && v.yuva) v.yuva.next = m + 30 * DAY;
    else if (word === "tanis" && v.yuva) Object.assign(v.yuva, { st: 4, next: (dayOf(m) + 1) * DAY + hm(14) });
    else if (word === "evlat" && v.yuva) {
      const q = kidsOf(w).find((x) => x.f.yuva === v.yuva!.n);
      if (q) q.f.evlat = 1;
      v.yuva = null;
      p.done.evlat = (p.done.evlat ?? 0) + 1;
      say(w, m, `${p.name} ile ${q?.name ?? "çocuğu"} bugün adliyeden birlikte çıktı. Kapıda fotoğraf çektirdiler; taş da vardı.`);
    } else if (word === "gozluk") p.done.gozluk = 1;
    else if (word === "bel" && p.govde) p.govde.sakat = Math.max(p.govde.sakat, m + 4 * DAY);
    else if (word === "agac") {
      p.done.ihlamur = dayOf(m);
      p.done.agacN = (p.done.agacN ?? 0) + 1;
    } else if (word === "lise") {
      p.done.lise = (p.done.lise ?? 0) + 1;
      bump(p, "sosyallik", 6);
      next = "lise";
    }
  }, (letter, x) => {
    const q = v.yuva ? kidsOf(w).find((z) => z.f.yuva === v.yuva!.n) : undefined;
    if (letter === "a" && kin) kin.rel = clamp(kin.rel + x, 0, 100);
    else if (letter === "v" && kin) kin.sag = clamp(kin.sag + x, 5, 95);
    else if (letter === "k") p.family?.kin.filter((z) => z.id === "kardes").forEach((z) => void (z.rel = clamp(z.rel + x, 0, 100)));
    else if (letter === "u") p.love.huzur = clamp(p.love.huzur + x, 0, 100);
    else if (letter === "c") {
      if (q) q.rel = clamp(q.rel + x, 0, 100);
      else v.f.tanis = (v.f.tanis ?? 0) + x;
    } else if (letter === "j" && q) q.nese = clamp(q.nese + x, 0, 100);
  });
  p.done.vefa = (p.done.vefa ?? 0) + 1;
  // the afternoon goes on, one cup after the other
  if (k === "cay" && a !== "davet") {
    const step = ({ cay: "tuz", tuz: "zil" } as Record<string, string>)[a];
    if (step) sor(w, `cay:${step}:${b}:${c}`, true);
    else {
      v.cay = null;
      const by = who(w, c);
      if (by) by.rel.player = clamp((by.rel.player ?? 0) + 5, -100, 100);
      hold(w, "semt", 60);
      p.house.laf = "Teyze masayı topladı, senin bardağını da yıkadı. Fal kapatmış; açmadı.";
    }
  }
  if (k === "yuva" && a === "tanis" && v.yuva) {
    let d = dayOf(m) + 3;
    while (dowOf(d * DAY) > 4) d++;
    Object.assign(v.yuva, { st: 5, next: d * DAY + hm(16) });
    hold(w, "semt", 90);
    p.house.laf = "Dönüşte vitrinlere başka gözle baktın.";
  }
  if (k === "yuva" && a === "geldi" && v.yuva) {
    const q = cocukGeldi(w);
    q.rel = clamp(q.rel + (v.f.tanis ?? 0), 0, 100);
    delete v.f.tanis;
    Object.assign(v.yuva, { st: 6, next: m + 365 * DAY });
    p.done.yuva = (p.done.yuva ?? 0) + 1;
    say(w, m, `${p.name} artık iki tabak çıkarıyor: ${q.name} geldi, ${YAS_AD[v.yuva.yas].toLocaleLowerCase("tr")} yaşında.`);
  }
  if (next === "lise") {
    hold(w, "semt", 150);
    p.house.laf = "Eve dönerken eski sınıfın yoklamasını saydın; üçünü atladın, dördüncüde sen vardın.";
  }
  return `${up(good ? t[2] : t[4]!)}${more}${got ? ` ${got}` : ""}`;
}
/** Which child it will be is settled before the telephone rings: a name nobody here has yet, and four to nine years. */
function adlandir(w: World): void {
  const v = vefaOf(w),
    y = v.yuva!,
    no = dayOf(minuteOf(w)),
    taken = new Set([w.player.name, ...kidsOf(w).map((q) => q.name), ...w.npcs.map((n) => n.title.split(" ")[0])]),
    she = hash(w.seed, no, 4363) < 0.5,
    pool = YUVA_ADI[she ? "k" : "e"].filter((q) => !taken.has(q));
  y.n = no;
  y.c = pool[Math.floor(hash(w.seed, no, 4365) * pool.length)] ?? "Umut";
  y.yas = 4 + Math.floor(hash(w.seed, no, 4367) * 6);
}

// ---- what others ask of it ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------
/** Whoever lives with one because they could not be alone (sim/family/household.ts). */
export const evdeBakilan = (w: World): string => (w.player.vefa?.bakim?.how === "ev" ? w.player.vefa.bakim.id : "");
export function vefaDates(w: World): { id: string; m: number; title: string; note: string }[] {
  const v = w.player.vefa;
  if (!v) return [];
  return [
    ...(v.cay ? [{ id: "cay4", m: v.cay.m, title: "Çay, tesadüfen", note: `${who(w, v.cay.by)?.title ?? "Teyze"} ile ${who(w, v.cay.id)?.title ?? "biri"} · Amağacı` }] : []),
    ...v.senet.map((s) => ({ id: `senet:${s.id}`, m: s.next, title: "Senet günü", note: `Tepe Mobilya · ${s.ad} · ${tl(s.ay)} · ${s.kalan} kaldı` })),
    ...(v.yuva && v.yuva.st <= 2 ? [{ id: "yuva", m: v.yuva.next, title: v.yuva.st === 1 ? "Evini görecekler" : "Koruyucu aile eğitimi", note: v.yuva.st === 1 ? "Koruyucu aile başvurusu; evde ol" : "Muhtarlığın üst katı" }] : []),
    ...(v.yuva && v.yuva.st === 5 ? [{ id: "yuva", m: v.yuva.next, title: `${v.yuva.c} geliyor`, note: "evde ol" }] : []),
  ];
}
export function vefaLines(w: World): [string, string][] {
  const v = w.player.vefa,
    p = w.player;
  if (!v) return [];
  const kin = v.bakim?.how && p.family ? kinOf(p.family, v.bakim.id) : undefined;
  return [
    ...(v.kefil ? [["Kefilsin", `${who(w, v.kefil.id)?.title ?? "biri"} · ${tl(v.kefil.ay)} · ${v.kefil.kalan} taksit`] as [string, string]] : []),
    ...(v.kefilim ? [["Kefilin", who(w, v.kefilim.id)?.title ?? "biri"] as [string, string]] : []),
    ...v.senet.map((s): [string, string] => ["Senet", `${s.ad} · ${s.kalan} × ${tl(s.ay)}`]),
    ...(kin ? [[kinName(kin), `${BAKIM_AD[v.bakim!.how as Bakim]} · ${tl(BAKIM_TL[v.bakim!.how as Bakim])}/ay`] as [string, string]] : []),
    ...(v.yuva && v.yuva.st < 6 ? [["Koruyucu aile", ["", "ev ziyareti bekleniyor", "eğitim bekleniyor", "telefon bekleniyor", "tanışma", "geliyor"][v.yuva.st]] as [string, string]] : []),
    ...(v.kagit ? [["Vasiyet", `yazılı, ${dateText(v.kagit.m, true)}`] as [string, string]] : []),
    ...(p.done.gozluk ? [["Yakın gözlüğü", "hep başka bir odada"] as [string, string]] : []),
    ...(p.done.ihlamur !== undefined ? [["Parktaki ıhlamur", `${Math.max(0, Math.floor((dayOf(minuteOf(w)) - p.done.ihlamur) / 365))} yaşında`] as [string, string]] : []),
  ];
}
/** What is read out when it has come to that (sim/time/legend.ts, sim/family/heir.ts). */
export const okunan = (w: World): string => (w.player.vefa?.kagit ? VASIYET.okundu.replace("{soz}", VASIYET.satir[w.player.vefa.kagit.soz] ?? "") : "");
/** Whom the animal goes to, by name, if it says so and they are still here. */
export const emanetci = (w: World): Npc | undefined => {
  const id = w.player.vefa?.kagit?.can;
  return id ? w.npcs.find((n) => n.id === id && visible(n)) ?? who(w, id) : undefined;
};
