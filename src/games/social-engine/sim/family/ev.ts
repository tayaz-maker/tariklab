// A kitchen, and whatever gives up at home. What is cooked comes out as good as the hand that cooked it and the head it was cooked with; what is left
// goes into the fridge or, on a plate, to somebody's door, and a plate does not come home empty. A stove may be left on, a pan may catch fire, and either
// can be put right. A thing that has stopped working is listened to first; it has a plug, and whoever forgets the plug is reminded by it. Dice (`rnd2`)
// are thrown only for what one does with one's own hands; what breaks, and when, is settled by the date and the seed.
import { erzakGrup } from "../street/karin.ts";
import type { Career, ConvoOpt, Ev, Mutfak, Npc, Player, World } from "../../core/types.ts";
import { DAY, dateOf, dayOf, hm, minuteOf, todOf } from "../../core/time.ts";
import { r2, tl } from "../../core/money.ts";
import { hash, hashStr, rnd2 } from "../../core/rng.ts";
import { GERI, KAPIDA, KIVAM, OCAK, TARIFLER, TENCERE, YANGIN, type Tarif } from "../../world/family/mutfak.ts";
import { BELIRTILER, FIS, HURDA, SEBEPLER, USTA_GELDI, YANLIS } from "../../world/family/tamirat.ts";
import type { Tale } from "../../world/crime/nizam.ts";
import type { View as Sheet } from "../money/finance.ts";
import { duy, halOf } from "../body/duygu.ts";
import { fromPurse, mend } from "../money/estate.ts";
import { FURN, atHome } from "./house.ts";
import { huyVar, korkut } from "../body/heves.ts";
import { baslat } from "../body/fate.ts";
import { hold } from "../body/vice.ts";
import { bump } from "../stats.ts";
import { train } from "../rpg.ts";
import { waterOn } from "../money/bills.ts";
import { dirtOf } from "../work/orders.ts";
import { text } from "../phone.ts";
import { clamp, leave } from "../people/told.ts";
import { kislikGrup, kislikPress } from "../play/zanaat.ts";

type At = NonNullable<Career["at"]>;
export const emptyMutfak = (): Mutfak => ({ lv: 0, xp: 0, bil: ["makarna", "menemen", "corba"], n: {}, dolap: [], tabak: null, geri: [], f: {} });
export const mutfakOf = (w: World): Mutfak => (w.player.mutfak ??= emptyMutfak());
export const evOf = (w: World): Ev => (w.player.ev ??= { boz: [], f: {} });
export const tarif = (id: string): Tarif => TARIFLER.find((t) => t.id === id)!;
/** What it takes to stand on the next step: of a kitchen here, of a hobby in sim/play/hobi.ts. */
export const ESIK = [0, 28, 78, 160, 285, 460];
export const basamak = (xp: number): number => ESIK.filter((x) => xp >= x).length - 1;
const USTALIK = ["Çay yapabiliyorsun", "Tencerenin yerini biliyorsun", "Tarife bakıyorsun", "Göz kararı", "Komşu kokuya geliyor", "Zeki Usta selam veriyor"];

// ---- cooking -----------------------------------------------------------------------------------------------------------------------------------------------
const drunk = (p: Player): number => p.body.alkol ?? 0;
/** What the pots on the balcony have to give. */
const hasat = (p: Player, id?: string): number => (id ? (p.hobi?.f[`h:${id}`] ?? 0) : 0);
/** How good it would come out in an ordinary hand, today: from nought to one. */
export function elin(w: World, t: Tarif): number {
  const p = w.player,
    k = mutfakOf(w);
  return clamp(0.46 + k.lv * 0.105 - (t.zor - 1) * 0.085 + Math.min(0.12, (k.n[t.id] ?? 0) * 0.03) + (t.saksi && hasat(p, t.saksi) ? 0.06 : 0) + (k.f.salca ? 0.07 : 0) + (t.ay ? (t.ay.includes(dateOf(minuteOf(w)).mo) ? 0.04 : -0.08) : 0) + (p.rpg.attr.zihin - 4) * 0.012 - (p.energy < 18 ? 0.18 : 0) - (drunk(p) > 40 ? 0.2 : 0) + (halOf(p) === "ofke" ? -0.06 : halOf(p) === "huzur" ? 0.05 : 0), 0.05, 0.97);
}
export const kivam = (q: number): string => KIVAM.find(([to]) => q < to)![1];
/** Why this cannot go on the stove now. */
export function pisirWhy(w: World, id: string): string {
  const p = w.player,
    t = tarif(id);
  if (!atHome(w)) return "ocak evde";
  if (!mutfakOf(w).bil.includes(id)) return "tarifi bilmiyorsun";
  if ((evOf(w).f.ocakYok ?? 0) > minuteOf(w)) return "mutfak onarılıyor";
  if (!waterOn(p)) return "su kesik";
  if ((p.inv.erzak ?? 0) < t.erzak) return `${t.erzak} öğünlük erzak ister`;
  if ((t.balik ?? 0) > p.fish) return `${t.balik} balık ister`;
  if (p.held || p.sleepUntil) return "şimdi olmaz";
  return "";
}
/** Puts it on, eats a plate and leaves the rest. `el`: how well the flame was kept (ui/play/el.ts), or null for whoever leaves it to the dice. */
export function pisir(w: World, id: string, el: number | null): string {
  const p = w.player,
    k = mutfakOf(w),
    t = tarif(id),
    m = minuteOf(w);
  if (!t || pisirWhy(w, id)) return "Olmaz.";
  const q = clamp(elin(w, t) + (el === null ? (rnd2(w) - 0.5) * 0.34 : (el - 0.45) * 0.55), 0.02, 1),
    bad = drunk(p) > 45 ? 0.24 : p.energy < 12 ? 0.13 : q < 0.14 ? 0.12 : 0,
    fire = bad > 0 && rnd2(w) < bad;
  p.inv.erzak = (p.inv.erzak ?? 0) - t.erzak;
  if (p.inv.erzak <= 0) delete p.inv.erzak;
  if (t.balik) p.fish -= t.balik;
  if (t.saksi && hasat(p, t.saksi)) p.hobi!.f[`h:${t.saksi}`]--;
  if (k.f.salca && --k.f.salca <= 0) delete k.f.salca;
  k.n[id] = (k.n[id] ?? 0) + 1;
  k.f.ocak = m;
  k.f.id = TARIFLER.indexOf(t);
  const up = ogren(w, (6 + t.zor * 3 + Math.round(q * 4)) * kacinci(w));
  p.done.cooked = (p.done.cooked ?? 0) + 1;
  p.house.dirt = Math.min(100, dirtOf(p) + 2 + t.zor);
  if (fire) {
    p.career.at = { k: "hal", id: `yangin:${drunk(p) > 45 ? "icki" : p.energy < 12 ? "yorgun" : "acemi"}`, m, what: "yangin", step: 0, score: 1 };
    return "";
  }
  let left = t.tabak;
  if (q < 0.16) left = 0;
  else if (p.hunger > 12) {
    left--;
    p.done.ate = (p.done.ate ?? 0) + 1;
    doyur(w, t, q);
  }
  if (left > 0) k.dolap.push({ id, q: Math.round(q * 100) / 100, n: left, m: m + (id === "tursu" ? 40 : id === "asure" ? 6 : 3) * DAY });
  while (k.dolap.length > 5) k.dolap.shift();
  bump(p, "moral", 1.2);
  train(w, "irade", 1);
  if (q >= 0.6) duy(w, "lezzet", "", 0.7 + q * 0.5);
  else if (q < 0.16) duy(w, "yandi");
  p.cold = 0;
  hold(w, "mutfak", Math.round(t.dk * (huyVar(p, "pratik") ? 0.75 : 1)));
  p.house.laf = `${q >= 0.36 ? t.oldu : t.olmadi} (${t.ad}: ${kivam(q)}${left > 0 ? `, dolapta ${left} tabak` : ""})${up}`;
  return TENCERE[Math.floor(hash(w.seed, m, 9921) * TENCERE.length)];
}
/** Which pot of the day it is: the first teaches, the third is only dinner. */
function kacinci(w: World): number {
  const k = mutfakOf(w),
    day = dayOf(minuteOf(w));
  k.f.say = k.f.gun === day ? (k.f.say ?? 0) + 1 : 1;
  k.f.gun = day;
  return [1, 0.5, 0.2][Math.min(2, k.f.say - 1)];
}
/** One gets better at it; says so when it is a step. */
function ogren(w: World, by: number): string {
  const k = mutfakOf(w),
    was = k.lv;
  k.xp += by * (w.player.duygu?.o ?? 1);
  k.lv = basamak(k.xp);
  return k.lv > was ? ` Mutfakta bir basamak: ${USTALIK[k.lv].toLocaleLowerCase("tr")}.` : "";
}
function doyur(w: World, t: Tarif, q: number): void {
  const p = w.player;
  p.hunger = Math.max(0, p.hunger - t.tok * (0.75 + q * 0.4));
  p.energy = Math.min(100, p.energy + 3);
  bump(p, "moral", t.moral * q * 0.7);
  bump(p, "saglik", t.iyi * 0.35);
}
/** What the daily routine puts on: whatever one knows, one after another. The pot is the one it always was (sim/street/selvili.ts); this gives it a name. */
export function kendince(w: World): string {
  const k = mutfakOf(w),
    m = minuteOf(w),
    mo = dateOf(m).mo,
    l = k.bil.map(tarif).filter((t) => t.erzak === 1 && !t.balik && (!t.ay || t.ay.includes(mo))),
    t = l[(w.player.done.cooked ?? 0) % l.length],
    q = clamp(elin(w, t) + (hash(w.seed, m, 9923) - 0.5) * 0.3, 0.17, 1);
  k.n[t.id] = (k.n[t.id] ?? 0) + 1;
  k.f.ocak = m;
  k.f.id = TARIFLER.indexOf(t);
  const up = ogren(w, (1.6 + t.zor * 0.8) * kacinci(w)); // done without thinking it teaches a third of what it teaches otherwise
  if (q >= 0.66) duy(w, "lezzet", "", 0.8);
  return `${q >= 0.36 ? t.oldu : t.olmadi}${up}`;
}
export function ye(w: World, i: number): string {
  const p = w.player,
    k = mutfakOf(w),
    d = k.dolap[i],
    m = minuteOf(w);
  if (!d || !atHome(w) || p.held) return "Şimdi olmaz.";
  const t = tarif(d.id);
  if (m > d.m) {
    k.dolap.splice(i, 1);
    return `${t.ad} ekşimiş. Kapağı açtın, kapattın. Dolap da bir oh çekti.`;
  }
  if (p.hunger < 12) return "Karnın tok. Dolabın kapağını açık tutup baktın; o da bir hobi.";
  if (--d.n <= 0) k.dolap.splice(i, 1);
  doyur(w, t, d.q * 0.92);
  p.done.ate = (p.done.ate ?? 0) + 1;
  hold(w, "mutfak", 12);
  p.house.laf = d.id === "yahni" || d.id === "fasulye" || d.id === "tursu" ? `${t.ad}, bir gün beklemiş. Beklemek bazı şeylere yakışıyor.` : `Isıttın, yedin. ${t.ad}; dünkü sen bugünkü sana iyilik yapmış.`;
  return "Isıtıyorsun…";
}
// ---- a plate on its way ------------------------------------------------------------------------------------------------------------------------------------
export function ayir(w: World, i: number): string {
  const k = mutfakOf(w),
    d = k.dolap[i];
  if (!d || !atHome(w) || k.tabak || minuteOf(w) > d.m) return "Şimdi olmaz.";
  if (--d.n <= 0) k.dolap.splice(i, 1);
  k.tabak = { id: d.id, q: d.q, m: minuteOf(w) + DAY };
  return `Bir tabak ${tarif(d.id).ad.toLocaleLowerCase("tr")}, üstüne bir tabak daha kapattın. Elin sıcak; kime götüreceksen söyle ona.`;
}
export function evOptions(w: World, n: Npc): ConvoOpt[] {
  const k = w.player.mutfak,
    out: ConvoOpt[] = [];
  if (k?.tabak) out.push({ id: "ev:tabak", label: `Tabağı uzat: ${tarif(k.tabak.id).ad.toLocaleLowerCase("tr")}` });
  const t = TARIFLER.find((q) => q.kim === n.id && !(k ?? emptyMutfak()).bil.includes(q.id) && (n.rel.player ?? 0) >= (q.yakin ?? 0));
  if (t && (k?.f.tarif ?? -1) !== dayOf(minuteOf(w))) out.push({ id: `ev:tarif:${t.id}`, label: `"${t.ad} nasıl yapılıyor?" diye sor` });
  return out;
}
export function evSay(w: World, n: Npc, opt: string): string {
  const p = w.player,
    k = mutfakOf(w),
    m = minuteOf(w),
    [, what, id] = opt.split(":");
  if (what === "tarif") {
    const t = tarif(id);
    if (!t || k.bil.includes(id)) return "\"Söyledim ya\" dedi.";
    k.bil.push(id);
    k.f.tarif = dayOf(m);
    n.rel.player = clamp((n.rel.player ?? 0) + 1.5, -100, 100);
    return `${t.sir} (Yeni tarif: ${t.ad})`;
  }
  const d = k.tabak;
  if (!d) return "Elin boş.";
  k.tabak = null;
  const how = d.q >= 0.82 ? "leziz" : d.q >= 0.6 ? "guzel" : "yenir",
    list = KAPIDA[how];
  n.rel.player = clamp((n.rel.player ?? 0) + 2 + d.q * 5.5 * (p.love.who === n.id ? 1.3 : 1), -100, 100);
  n.hunger = Math.max(0, n.hunger - 40);
  k.f[`t:${n.id}`] = (k.f[`t:${n.id}`] ?? 0) + 1;
  p.done.tabak = (p.done.tabak ?? 0) + 1;
  k.geri.push({ who: n.id, m: (dayOf(m) + 2 + Math.floor(hash(w.seed, m, hashStr(n.id)) * 4)) * DAY + hm(18, 10), q: d.q });
  bump(p, "itibar", 0.5);
  bump(p, "moral", 2);
  p.done.restDay = dayOf(m);
  if (how === "leziz") duy(w, "eserin", tarif(d.id).ad.toLocaleLowerCase("tr"));
  return list[Math.floor(hash(w.seed, m, 9931) * list.length)].replaceAll("{ad}", n.title);
}

// ---- a stove, a pan, a fire ----------------------------------------------------------------------------------------------------------------------------------
/** Whether it has really been left on: settled when the pot went on, and known to nobody. */
const acikMi = (w: World): boolean => {
  const k = mutfakOf(w),
    p = w.player;
  return hash(w.seed, k.f.ocak ?? 0, 9911) < 0.17 + (k.lv ? 0 : 0.07) + (p.energy < 20 ? 0.12 : 0) + (drunk(p) > 40 ? 0.2 : 0);
};
const komsu = (w: World): Npc | undefined => w.npcs.find((n) => n.id === (w.player.mah?.ust?.id ?? "muzeyyen")) ?? w.npcs.find((n) => n.id === "muzeyyen");
export function evTale(at: At): Tale | undefined {
  const [k, a = ""] = at.id.split(":");
  if (k === "ocak") return { id: "ocak", text: OCAK.text[Number(a) % OCAK.text.length], ways: OCAK.ways } as Tale;
  if (k === "yangin") return { id: "yangin", text: YANGIN.sebep[a as "yorgun"] ?? YANGIN.sebep.acemi, ways: YANGIN.ways } as Tale;
  if (k === "tamir")
    return {
      id: "tamir", text: a === "kombi" ? "Kombinin kapağı elinde. İçeride mavi bir kutu, üç kablo, bir de \"açmayınız\" yazısı. Işıklar yanıyor; yani şalter açık." : "Prizin kapağı iki vida. Arkasında iki kablo, birbirine bakmıyor. Işıklar yanıyor; yani şalter açık.",
      ways: [["Şalteri indir, sonra başla", null, "", "!indir"], ["İki dakikalık iş. Başla", null, "", "!acik"], ["Hasan Abi'yi ara", null, "", "!usta"]],
    } as Tale;
  return undefined;
}
/** Whatever has a current in it asks about the lid and the switch first; the rest of a flat is mended as it always was (sim/money/estate.ts). */
export function onar(w: World, id: string, k: string): string {
  if (id !== "ev" || (k !== "priz" && k !== "kombi") || w.player.energy < 22 || !atHome(w)) return eliyle(w, mend(w, id, k, "kendin"));
  w.player.career.at = { k: "hal", id: `tamir:${k}`, m: minuteOf(w), what: "tamir", step: 0, score: 1 };
  return "";
}
/** If it has come right, it is something to be proud of. */
function eliyle(w: World, said: string): string {
  if (/kendi elinle/.test(said)) {
    duy(w, "onardin");
    w.player.done.onardi = (w.player.done.onardi ?? 0) + 1;
    evOf(w).f.usta = (evOf(w).f.usta ?? 0) + 10; // sim/play/hobi.ts takes it from here
  }
  return said;
}
/** Some of what stood in the kitchen is no more. */
function yandi(w: World, n: number, say: string): string {
  const p = w.player,
    h = p.house,
    l = [...h.items].filter((i) => FURN[i.k].price > 0 && i.k !== "bolme").sort((a, b) => hash(w.seed, a.id, minuteOf(w)) - hash(w.seed, b.id, minuteOf(w))).slice(0, n);
  h.items = h.items.filter((i) => !l.includes(i));
  h.rev++;
  h.dirt = 90;
  return l.length ? `${say} Giden: ${l.map((i) => FURN[i.k].name.toLocaleLowerCase("tr")).join(", ")}.` : say;
}
function alevden(w: World, word: string): string {
  const p = w.player,
    e = evOf(w),
    m = minuteOf(w),
    n = komsu(w);
  p.done.yangin = (p.done.yangin ?? 0) + 1;
  e.f.yangin = m;
  duy(w, "alev", "", word === "sondu" ? 0.6 : 1);
  if (word === "sondu") {
    p.house.dirt = Math.min(100, dirtOf(p) + 14);
    if (hash(w.seed, m, 9941) < 0.4) korkut(w, "ates", 38);
    return "Tavanda bir gölge kaldı; silince geçer.";
  }
  if (word === "is") {
    p.house.dirt = Math.min(100, dirtOf(p) + 40);
    korkut(w, "ates", 52);
    return "Duvar isli. Bir kova su, bir öğleden sonra.";
  }
  korkut(w, "ates", 72);
  if (p.mah?.ust) p.mah.ust.ger = Math.min(100, p.mah.ust.ger + 12);
  if (word === "buyudu") {
    const cost = 180 + Math.round(hash(w.seed, m, 9943) * 16) * 10;
    e.f.ocakYok = m + 3 * DAY;
    baslat(w, "yangin", m + 2 * DAY);
    p.fin.bank = r2(p.fin.bank - cost);
    if (n) n.rel.player = clamp((n.rel.player ?? 0) - 4, -100, 100);
    return `${yandi(w, 1, "Komşu tüple geldi, söndürdü.")} Mutfağın tamiri ${tl(cost)}, üç gün ocak yok.`;
  }
  const cost = 260 + Math.round(hash(w.seed, m, 9947) * 20) * 10;
  e.f.ocakYok = m + 4 * DAY;
  p.fin.bank = r2(p.fin.bank - cost);
  return `${yandi(w, 2, "İtfaiye söndürdü; her şey hem ıslak hem isli.")} Tamiri ${tl(cost)}, dört gün ocak yok. Kaptan "doğrusunu yaptın" dedi; bunu bir daha düşün.`;
}
export function evAct(w: World, at: At, way: number, ok: boolean): string {
  const p = w.player,
    e = evOf(w),
    m = minuteOf(w),
    t = evTale(at)!,
    q = t.ways[way],
    [k, a = ""] = at.id.split(":");
  if (k === "tamir") {
    if (way === 2) return mend(w, "ev", a, "usta");
    if (way === 1 && rnd2(w) < 0.42) return carpil(w);
    return `${way === 0 ? FIS.salter : FIS.sansli[1]} ${eliyle(w, mend(w, "ev", a, "kendin"))}`;
  }
  const words: string[] = [],
    said = ok || !q[4] ? q[2] : q[4]!,
    got = leave(w, ok || !q[4] ? q[3] : (q[5] ?? ""), undefined, (x) => void words.push(x), (l, v) => (l === "a" ? bump(p, "sosyallik", v * 0.5) : undefined));
  let more = "";
  if (k === "yangin") more = alevden(w, words[0] ?? "sondu");
  else {
    const open = acikMi(w),
      n = komsu(w);
    if (words[0] === "bak") {
      more = open ? OCAK.acik : OCAK.kapali;
      if (open) p.house.dirt = Math.min(100, dirtOf(p) + 14);
    } else if (words[0] === "kokla") {
      more = open ? OCAK.komsuAcik : OCAK.komsuKapali;
      if (n) n.rel.player = clamp((n.rel.player ?? 0) + (open ? 2 : -0.5), -100, 100);
    } else {
      duy(w, "ocaktamiydi");
      if (open) e.f.yanacak = m + 25 + Math.floor(hash(w.seed, m, 9951) * 35);
    }
  }
  return [said, more, got].filter(Boolean).join(" ");
}
/** The wall lets go of one, or nearly does not. */
function carpil(w: World): string {
  const p = w.player,
    m = minuteOf(w);
  bump(p, "saglik", -(9 + Math.round(hash(w.seed, m, 9953) * 9)));
  duy(w, "carpildin");
  korkut(w, "elektrik", 58);
  evOf(w).f.priz = m;
  p.done.carpildi = (p.done.carpildi ?? 0) + 1;
  baslat(w, "elektrik", m + 90);
  return FIS.carpti[Math.floor(hash(w.seed, m, 9957) * FIS.carpti.length)];
}

// ---- what gives up ----------------------------------------------------------------------------------------------------------------------------------------------
export const bozuk = (p: Player, id: number): Ev["boz"][number] | undefined => p.ev?.boz.find((b) => b.id === id);
/** What it might be, as far as one can tell by now: a hand that knows strikes one of them out. */
export function adaylar(w: World, b: Ev["boz"][number]): { k: string; off?: string }[] {
  const s = BELIRTILER[b.k][b.s],
    lv = w.player.hobi?.k.tamir?.lv ?? 0,
    out = lv >= 4 ? s.degil : lv >= 2 ? [s.degil[Math.floor(hash(w.seed, b.id, b.m) * 2)]] : [];
  return [s.o, ...s.degil].sort((x, y) => hash(w.seed, hashStr(x), b.m) - hash(w.seed, hashStr(y), b.m)).map((k) => ({ k, ...(b.x.includes(k) ? { off: "o değilmiş" } : out.includes(k) ? { off: "ses öyle demiyor" } : {}) }));
}
export function dene(w: World, id: number, k: string): string {
  const p = w.player,
    e = evOf(w),
    b = bozuk(p, id),
    m = minuteOf(w);
  if (!b || !atHome(w) || p.held) return "Şimdi olmaz.";
  if (p.energy < 16) return "Bu yorgunlukla tornavidayı ters tutarsın.";
  const c = SEBEPLER[k];
  if (c.tl && !fromPurse(w, c.tl, "tamir")) return `${c.ad} ${tl(c.tl)}.`;
  const out = e.f.fis === id;
  hold(w, "ariza", Math.round((k === "toz" || k === "bellek" ? 20 : 40) * (huyVar(p, "pratik") ? 0.75 : 1)));
  p.energy = Math.max(6, p.energy - 7);
  if (!out) {
    e.f.priz = m;
    if (rnd2(w) < 0.3) {
      p.house.laf = "Oturdun, elini açıp kapadın. Beş parmak. Fişi çektin; bu sefer çektin.";
      e.f.fis = id;
      return carpil(w);
    }
  }
  const right = BELIRTILER[b.k][b.s].o === k,
    near = !out ? `${FIS.sansli[0]} ` : "";
  if (!right) {
    b.x.push(k);
    bump(p, "moral", -1);
    if (b.x.length > 1) duy(w, "patladi");
    p.house.laf = `${near}${YANLIS[Math.floor(hash(w.seed, m, 9961) * YANLIS.length)]}`;
    return "Kapağı açtın…";
  }
  e.boz = e.boz.filter((q) => q !== b);
  delete e.f.fis;
  p.done.onardi = (p.done.onardi ?? 0) + 1;
  bump(p, "moral", 4);
  train(w, "zihin", 9);
  duy(w, "onardin");
  e.f.usta = (e.f.usta ?? 0) + 12; // sim/play/hobi.ts takes it from here
  p.house.laf = `${near}${c.oydu}`;
  return "Kapağı açtın…";
}
export function evPress(w: World, id: string): string {
  const p = w.player,
    e = evOf(w),
    m = minuteOf(w),
    [k, a, b] = id.split(":"),
    kis = kislikPress(w, id);
  if (kis !== null) return kis;
  if (k === "fis") {
    const x = bozuk(p, Number(a));
    if (!x) return "";
    if (e.f.fis === x.id) {
      delete e.f.fis;
      return "Fişi geri taktın.";
    }
    e.f.fis = x.id;
    return FIS.cek;
  }
  if (k === "dene") return dene(w, Number(a), b);
  if (k === "usta") {
    const x = bozuk(p, Number(a));
    if (!x || x.by) return "Geliyor.";
    const cost = 45 + SEBEPLER[BELIRTILER[x.k][x.s].o].tl * 2;
    if (!fromPurse(w, cost, "tamir")) return `Hasan Abi ${tl(cost)} dedi.`;
    x.by = (dayOf(m) + (todOf(m) < hm(11) ? 0 : 1)) * DAY + hm(15);
    if (x.by <= m) x.by += DAY;
    return `"${todOf(m) < hm(11) ? "Bugün" : "Yarın"} üçte ordayım. Fişe dokunma." ${tl(cost)}.`;
  }
  if (k === "hurda") {
    const x = bozuk(p, Number(a));
    if (!x) return "";
    e.boz = e.boz.filter((q) => q !== x);
    p.house.items = p.house.items.filter((i) => i.id !== x.id);
    p.house.rev++;
    const got = Math.round(FURN[x.k].price * 0.05);
    p.money = r2(p.money + got);
    return `${HURDA} ${tl(got)}.`;
  }
  if (k === "ye") return ye(w, Number(a));
  if (k === "ayir") return ayir(w, Number(a));
  if (k === "at") {
    mutfakOf(w).dolap.splice(Number(a), 1);
    return "Attın. Kabı yıkadın; en zoru oydu.";
  }
  if (k === "pisir") return pisir(w, a, b === undefined ? null : clamp(Number(b) || 0, 0, 1));
  if (k === "sil") {
    if (!atHome(w) || p.held) return "Şimdi olmaz.";
    p.house.dirt = Math.max(0, dirtOf(p) - 60);
    p.energy = Math.max(6, p.energy - 9);
    hold(w, "temizlik", 60);
    return "Kovayı doldurdun. Su üç kere karardı, dördüncüde sana benzedi.";
  }
  return "";
}

// ---- every five minutes ---------------------------------------------------------------------------------------------------------------------------------------
export function evMinute(w: World, m: number, ask: (id: string, what: string, own?: boolean) => void): void {
  const p = w.player,
    tod = todOf(m),
    day = dayOf(m),
    e = p.ev,
    k = p.mutfak;
  // ---- a thing gives up: once in the better part of a year, each
  if (tod === hm(10, 40) && !w.paper && p.held !== "asker" && p.held !== "cezaevi") for (const i of p.house.items) {
    if (!(i.k in BELIRTILER) || bozuk(p, i.id) || hash(w.seed, day * 31 + i.id, 9971) >= 1 / 250) continue;
    const s = Math.floor(hash(w.seed, day, i.id * 7 + 3) * BELIRTILER[i.k].length);
    evOf(w).boz.push({ id: i.id, k: i.k, s, m, x: [] });
    if (atHome(w)) w.toast = { text: `${FURN[i.k].name}: ${BELIRTILER[i.k][s].s}`, tick: w.tick };
    break;
  }
  if (e) {
    for (const b of e.boz) if (b.by && m >= b.by) {
      e.boz = e.boz.filter((q) => q !== b);
      const s = SEBEPLER[BELIRTILER[b.k][b.s].o];
      text(w, "hasan", USTA_GELDI.replace("{ne}", s.ad.toLocaleLowerCase("tr")), { kind: "hos" });
    }
    e.boz = e.boz.filter((b) => p.house.items.some((i) => i.id === b.id));
    if (e.f.yanacak && m >= e.f.yanacak) {
      delete e.f.yanacak;
      if (atHome(w) && !p.career.at && !p.held) return ask("yangin:acik", "yangin", true);
      // nobody was there: the stairs smelt it first
      const said = alevden(w, "itfaiye");
      text(w, komsu(w)?.id ?? "muzeyyen", `Duman gördük, 110'u aradık. ${said}`, { kind: "kotu" });
    }
  }
  if (!k) return;
  if (k.tabak && m > k.tabak.m) k.tabak = null;
  if (tod === hm(5, 45)) k.dolap = k.dolap.filter((d) => d.m > m - 4 * DAY);
  // a plate comes home
  const back = w.paper ? undefined : k.geri.find((q) => m >= q.m);
  if (back) {
    k.geri = k.geri.filter((q) => q !== back);
    const n = w.npcs.find((q) => q.id === back.who),
      [said, fx] = GERI[Math.floor(hash(w.seed, back.m, hashStr(back.who)) * GERI.length)];
    if (n && back.q >= 0.36) {
      leave(w, fx, n, () => undefined, (l, v) => (l === "f" ? void (p.inv.erzak = Math.min(14, (p.inv.erzak ?? 0) + v)) : undefined));
      text(w, n.id, said.replaceAll("{ad}", n.title), { kind: "hos" });
    } else if (n) text(w, n.id, `${n.title} tabağı kapıya bırakmış. Yıkanmış, kurulanmış, boş. Nazik bir cevap.`, { kind: "bilgi" });
  }
  // one's mother, on the second call and on the fifth
  if ((p.done.anneara ?? 0) !== (k.f.ana ?? 0)) {
    k.f.ana = p.done.anneara ?? 0;
    const t = TARIFLER.filter((q) => q.kim === "anne" && !k.bil.includes(q.id))[0];
    if (t && k.f.ana >= (k.bil.includes("tarhana") || k.bil.includes("karniyarik") ? 5 : 2)) {
      k.bil.push(t.id);
      if (!w.paper) text(w, "anne", `${t.sir} (Yeni tarif: ${t.ad})`, { kind: "hos" });
    }
  }
  // "did I turn it off?"
  if (!p.career.at && !w.convo && !w.paper && !p.held && !p.sleepUntil && k.f.ocak && m - k.f.ocak < 75 && !atHome(w) && k.f.sor !== k.f.ocak && Math.hypot(p.x - (k.f.kx ?? p.x), p.y - (k.f.ky ?? p.y)) > 6) {
    k.f.sor = k.f.ocak;
    const mood = halOf(p);
    if (hash(w.seed, k.f.ocak, 9977) < 0.08 + (mood === "gergin" ? 0.08 : 0) + (p.energy < 25 ? 0.05 : 0)) ask(`ocak:${Math.floor(hash(w.seed, k.f.ocak, 9979) * 2)}`, "ocak");
  }
  if (atHome(w)) [k.f.kx, k.f.ky] = [p.x, p.y];
}

// ---- the pages ---------------------------------------------------------------------------------------------------------------------------------------------------
/** What whoever knows this kitchen would say of it beforehand. */
const SANS = ["yakarsın bunu", "tutmayabilir", "yenir bir şey olur", "güzel olur", "leziz olur"];
const zorluk = ["", "kolay", "olur", "dikkat ister", "zor", "ustalık ister"];
export function mutfakSheet(w: World): Sheet {
  const p = w.player,
    k = mutfakOf(w),
    m = minuteOf(w),
    home = atHome(w),
    known = k.bil.map(tarif),
    who = (id: string): string => (id === "anne" ? "annen bilir; ara" : id === "kitap" ? "Sahaf'taki yemek kitabında" : `${w.npcs.find((n) => n.id === id)?.title ?? "biri"} bilir`);
  return {
    title: "Mutfak",
    sub: `${USTALIK[k.lv]}. ${home ? "Ocak önünde." : "Ocak evde, sen buradasın."}`,
    lines: [["Erzak", `${p.inv.erzak ?? 0} öğün`], ...(p.fish ? [["Kovada balık", String(p.fish)] as [string, string]] : []), ...(["feslegen", "domates", "biber"].some((x) => hasat(p, x)) ? [["Balkondan", ["feslegen", "domates", "biber"].filter((x) => hasat(p, x)).map((x) => ({ feslegen: "fesleğen", domates: "domates", biber: "biber" })[x]).join(", ")] as [string, string]] : []), ...(k.tabak ? [["Elinde", `bir tabak ${tarif(k.tabak.id).ad.toLocaleLowerCase("tr")}; birine uzat`] as [string, string]] : [])],
    groups: [
      ...(k.dolap.length ? [{ title: "Dolapta", actions: k.dolap.flatMap((d, i) => {
        const t = tarif(d.id),
          bad = m > d.m;
        return bad ? [{ id: `at:${i}`, label: `${t.ad} · ekşimiş, at` }] : [{ id: `ye:${i}`, label: `${t.ad} · ${d.n} tabak · ısıt, ye`, ...(home ? {} : { off: "evde" }) }, { id: `ayir:${i}`, label: "Bir tabak ayır, birine götür", ...(k.tabak ? { off: "elinde bir tabak var" } : home ? {} : { off: "evde" }) }];
      }) }] : []),
      ...((p.inv.erzak ?? 0) ? [] : [erzakGrup(w)]),
      ...kislikGrup(w),
      { title: "Ne pişsin?", note: "Pişince bir tabağını yersin, kalanı dolaba girer; üç gün dayanır.", actions: known.map((t) => {
        const off = pisirWhy(w, t.id);
        return { id: `ocak:${t.id}`, label: `${t.ad} · ${t.dk} dk`, not: `${zorluk[t.zor]} · ${t.erzak} öğünlük erzak${t.balik ? ` · ${t.balik} balık` : ""} · ${t.tabak} tabak · ${SANS[Math.max(0, KIVAM.findIndex(([to]) => elin(w, t) < to))]}`, ...(off ? { off } : {}) };
      }) },
      { title: "Tarif defteri", note: `${known.length} tarif yazılı, ${TARIFLER.length - known.length} sayfa boş.`, lines: TARIFLER.filter((t) => !k.bil.includes(t.id)).slice(0, 6).map((t): [string, string] => [t.ad, who(t.kim)]), actions: dirtOf(p) >= 45 && home ? [{ id: "sil", label: "Mutfağı sil süpür · 60 dk" }] : [] },
    ],
  };
}
export function tamiratSheet(w: World): Sheet {
  const e = evOf(w),
    home = atHome(w);
  return {
    title: "Evdeki bozuklar",
    sub: e.boz.length ? "Dinle, kokla, sonra karar ver. Önce fiş." : "Hepsi çalışıyor. Bu cümleyi yüksek sesle söyleme.",
    lines: [],
    groups: e.boz.map((b) => {
      const out = e.f.fis === b.id;
      return {
        title: FURN[b.k].name, note: `${BELIRTILER[b.k][b.s].s} ${b.by ? "Hasan Abi geliyor." : out ? "Fişi çekili." : FIS.takili}`,
        actions: b.by ? [] : [
          { id: `fis:${b.id}`, label: out ? "Fişi geri tak" : "Önce fişi çek", ...(home ? {} : { off: "evde" }) },
          ...adaylar(w, b).map(({ k, off }) => ({ id: `dene:${b.id}:${k}`, label: `${SEBEPLER[k].ad}${SEBEPLER[k].tl ? ` · ${tl(SEBEPLER[k].tl)}` : ""}`, ...(off ? { off } : home ? {} : { off: "evde" }) })),
          { id: `usta:${b.id}`, label: `Hasan Abi'yi çağır · ${tl(45 + SEBEPLER[BELIRTILER[b.k][b.s].o].tl * 2)}` },
          { id: `hurda:${b.id}`, label: `Eskiciye ver · ${tl(Math.round(FURN[b.k].price * 0.05))}`, ...(home ? {} : { off: "evde" }) },
        ],
      };
    }),
  };
}
