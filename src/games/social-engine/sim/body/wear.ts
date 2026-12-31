// What one goes about in. A shirt is not armour here, but the street reads it: a pressed jacket opens doors and softens
// voices, a leather one is measured by other leather ones, a hood at night is remembered by policemen, and whoever has
// changed since is not the person in the description. Clothes keep the cold out, get dirty, and are washed.
import { yuzGrubu, yuzYap } from "./govde.ts";
import { allHere } from "../../core/late.ts";
import type { Attr, Closet, Garment, Look, Npc, Player, World } from "../../core/types.ts";
import { DAY, dayOf, hm, minuteOf, todOf } from "../../core/time.ts";
import { tl } from "../../core/money.ts";
import { hash, pick2, rnd2 } from "../../core/rng.ts";
import { bump, inch } from "../stats.ts";
import type { View } from "../money/finance.ts";
import { spend } from "../money/purse.ts";
import { waterOn } from "../money/bills.ts";

export type Slot = "ust" | "dis" | "alt" | "bas";
export type Cloth = {
  name: string; slot: Slot; price: number;
  /** How smart it is, how street, how warm (0–6). */
  sik: number; sokak: number; sicak: number;
  /** It hides a face; it is sportswear; sets the figure's extra bits, or a hat in place of the hair. */
  gizli?: boolean; spor?: boolean; bit?: number; hat?: number;
};
/** Bits of `Look.extra` that belong to clothes (the lower ones belong to faces and trades). */
export const BIT = { ceket: 64, kapuson: 1024, deri: 2048, esofman: 4096, gozluk: 8192, atki: 16384, mont: 32768, forma: 65536, gomlek: 131072, maske: 262144, agiz: 524288 };
/** The bits of `Look.ek`: what a body shows of how it is lived in (sim/body/govde.ts). The nails take three of them, one for each colour there is. */
export const EK = { kirli: 1, top: 2, kol: 4, boyun: 8, bilek: 16, yorgun: 32, kasli: 64, tirnak: 128 };
export const NAILS = ["#8a1f3a", "#2fb8b0", "#d8a02a", "#22306a", "#ff6fae", "#1a1424"];
export const CLOTHES: Record<string, Cloth> = {
  tisort: { name: "Tişört", slot: "ust", price: 25, sik: 0, sokak: 0, sicak: 0 },
  gomlek: { name: "Gömlek", slot: "ust", price: 60, sik: 2, sokak: 0, sicak: 0, bit: BIT.gomlek },
  kazak: { name: "Yün kazak", slot: "ust", price: 70, sik: 1, sokak: 0, sicak: 2 },
  forma: { name: "Mahalle forması", slot: "ust", price: 55, sik: 0, sokak: 1, sicak: 0, spor: true, bit: BIT.forma },
  kapuson: { name: "Kapüşonlu", slot: "dis", price: 90, sik: 0, sokak: 2, sicak: 2, gizli: true, bit: BIT.kapuson },
  deri: { name: "Deri ceket", slot: "dis", price: 320, sik: 1, sokak: 4, sicak: 2, bit: BIT.deri },
  ceket: { name: "Kumaş ceket", slot: "dis", price: 280, sik: 4, sokak: 0, sicak: 1, bit: BIT.ceket },
  takim: { name: "Dikme takım ceketi", slot: "dis", price: 620, sik: 6, sokak: 1, sicak: 1, bit: BIT.ceket },
  mont: { name: "Şişme mont", slot: "dis", price: 240, sik: 0, sokak: 1, sicak: 5, bit: BIT.mont },
  kot: { name: "Kot pantolon", slot: "alt", price: 80, sik: 0, sokak: 0, sicak: 0 },
  kumas: { name: "Kumaş pantolon", slot: "alt", price: 110, sik: 2, sokak: 0, sicak: 0 },
  esofman: { name: "Eşofman altı", slot: "alt", price: 60, sik: 0, sokak: 1, sicak: 0, spor: true, bit: BIT.esofman },
  kasket: { name: "Kasket", slot: "bas", price: 35, sik: 0, sokak: 1, sicak: 1, hat: 7 },
  bere: { name: "Bere", slot: "bas", price: 25, sik: 0, sokak: 0, sicak: 1, hat: 9 },
  gozluk: { name: "Güneş gözlüğü", slot: "bas", price: 60, sik: 1, sokak: 1, sicak: 0, gizli: true, bit: BIT.gozluk },
  atki: { name: "Atkı", slot: "bas", price: 30, sik: 0, sokak: 0, sicak: 2, bit: BIT.atki },
};
export const SLOT_NAME: Record<Slot, string> = { ust: "Üst", dis: "Dış giyim", alt: "Alt", bas: "Baş ve aksesuar" };
export const WASH = 15;
/** What Cemil asks for: the hair, a colour, whatever grows on a face, and a proper shave. */
const BARBER = { sac: 20, renk: 45, yuz: 12, tras: 15 };
const ALL_BITS = Object.values(BIT).reduce((s, b) => s | b, 0);

/** The wardrobe a life starts with: what the player stands in. */
export function emptyCloset(look: Look): Closet {
  const base = { ...look, extra: look.extra & ~ALL_BITS };
  return { has: [{ id: 1, k: "tisort", col: look.top }, { id: 2, k: "kot", col: look.bottom }], on: { ust: 1, dis: null, alt: 2, bas: null }, kir: 0, next: 3, base, seen: {}, rev: 0, trim: 0 };
}
export const worn = (p: Player): Garment[] => (["ust", "dis", "alt", "bas"] as Slot[]).flatMap((s) => p.closet.has.filter((g) => g.id === p.closet.on[s]));
/** The figure the player's clothes make of them. */
export function lookIn(c: Closet, on: Closet["on"] = c.on): Look {
  const at = (s: Slot): Garment | undefined => c.has.find((g) => g.id === on[s]),
    ust = at("ust"),
    dis = at("dis"),
    alt = at("alt"),
    bas = at("bas");
  let extra = c.base.extra,
    style = c.base.style;
  for (const g of [ust, dis, alt, bas]) if (g) extra |= CLOTHES[g.k].bit ?? 0;
  // a jacket covers the shirt's pattern, and a hood is worn under no hat
  if (dis) extra &= ~(BIT.forma | (CLOTHES[dis.k].bit === BIT.ceket ? 0 : BIT.gomlek));
  if (bas && CLOTHES[bas.k].hat !== undefined) style = CLOTHES[bas.k].hat!;
  // grey comes in over whatever one was born with, or had it dyed to; a dye holds for two months
  const hair = c.gri && !c.boya ? [0, 7, 5, 6][c.gri] : c.base.hair;
  return { ...c.base, hair, style, extra, top: dis ? dis.col : (ust?.col ?? c.base.top), bottom: alt?.col ?? c.base.bottom };
}
export function dress(p: Player): void {
  p.look = lookIn(p.closet);
  if (p.law.maske) p.look.extra |= BIT.maske;
  const g = p.govde;
  if (!g) return;
  // a beard takes the place of whatever grew there; a figure changes by a size at most
  if (g.sakal) p.look.extra = (p.look.extra & ~3) | [0, 0, 1, 0, 2][g.sakal[0]];
  p.look.ek = g.f.ek ?? 0;
  p.look.build = Math.max(0, Math.min(2, p.look.build + (g.f.yapi ?? 0)));
}
export type Airs = { sik: number; sokak: number; sicak: number; gizli: boolean; spor: boolean; kir: number };
/** What the clothes say, all told. */
export function airs(p: Player, m = 0): Airs {
  const a: Airs = { sik: 0, sokak: 0, sicak: p.hobi?.f.corap ? 1 : 0, gizli: false, spor: false, kir: p.closet.kir }; // a pair of socks one has knitted oneself
  for (const g of worn(p)) {
    const c = CLOTHES[g.k];
    a.sik += c.sik;
    a.sokak += c.sokak;
    a.sicak += c.sicak;
    a.gizli ||= !!c.gizli;
    a.spor ||= !!c.spor;
  }
  // sportswear and a jacket cancel each other out
  if (a.spor) a.sik = Math.max(0, a.sik - 3);
  if (m && p.closet.trim && m - p.closet.trim < 10 * 1440) a.sik += 1;
  if (a.kir >= 70) a.sik = Math.max(0, a.sik - 4);
  return a;
}
export const airsWord = (a: Airs): string => (a.kir >= 70 ? "üstün başın dökülüyor" : a.sik >= 7 ? "iki dirhem bir çekirdek" : a.sik >= 4 ? "derli toplu" : a.sokak >= 4 ? "sokağın adamı" : a.spor ? "antrenmandan yeni çıkmış" : "sıradan");
/** What clothes add to a roll of the dice. The clothes one starts in add nothing and take nothing away. */
export function dressBonus(p: Player, attr: Attr): number {
  const a = airs(p);
  if (attr === "karizma") return a.kir >= 70 ? Math.min(0.04, a.sik * 0.004) - 0.09 : Math.min(0.12, a.sik * 0.015);
  if (attr === "sokak") return Math.min(0.09, a.sokak * 0.018);
  if (attr === "maske") return a.gizli ? 0.05 : 0;
  return 0;
}
/** How somebody who saw the player would describe them. */
export const described = (p: Player): string => worn(p).map((g) => `${g.k}${g.col}`).join("-");
/** Whether the player no longer looks like the description the police have. */
export const changed = (p: Player): boolean => !!p.law.worn && p.law.worn !== described(p);
/** How much of the cold gets through. */
export const coldRate = (p: Player): number => Math.max(0.3, 1 - airs(p).sicak * 0.1);
export function clean(p: Player): void {
  p.closet.kir = 0;
}
export function soil(p: Player, by: number): void {
  p.closet.kir = Math.max(0, Math.min(100, p.closet.kir + by));
}

/** By hand in the bath: it costs the arms something, and is never quite the machine. */
export function handWash(w: World): string {
  const p = w.player;
  if (!waterOn(p)) return "Leğen kuru, musluk kuru. Çamaşır kirli kalmaya karar verdi.";
  if (p.energy < 10) return "Kolların kalkmıyor; bu hâlde çamaşır yıkanmaz.";
  p.energy -= 8;
  soil(p, -70);
  return "Leğen, sabun, iki parmak köpük. Çamaşırlar ipte, sen ipin altında.";
}
/** Put something on, or take it off if it can be taken off. */
export function wear(w: World, id: number): string {
  const p = w.player,
    c = p.closet,
    g = c.has.find((q) => q.id === id);
  if (!g) return "";
  const s = CLOTHES[g.k].slot;
  if (c.on[s] === id) {
    if (s === "ust" || s === "alt") return "Onsuz sokağa çıkılmaz; yerine bir şey seç.";
    c.on[s] = null;
  } else c.on[s] = id;
  c.rev++;
  c.seen = {};
  dress(p);
  return "";
}
/** Garments that are only taking up room. */
export function giveAway(w: World, id: number): string {
  const c = w.player.closet,
    g = c.has.find((q) => q.id === id);
  if (!g) return "";
  if (Object.values(c.on).includes(id)) return "Üstündekini veremezsin.";
  c.has = c.has.filter((q) => q !== g);
  bump(w.player, "maneviyat", 0.6);
  return `${CLOTHES[g.k].name} muhtarlıktaki giysi kutusuna gitti. Birinin sırtını ısıtır.`;
}

/** Now and then a neighbour says something about the clothes: once each for every change of them. */
export function clothesRemark(w: World, n: Npc): string | null {
  const p = w.player,
    c = p.closet,
    a = airs(p, minuteOf(w));
  if (c.seen[n.id] === c.rev || !c.rev) return null;
  c.seen[n.id] = c.rev;
  if (rnd2(w) > 0.5) return null;
  const old = n.age >= 58,
    like = (v: number) => (n.rel.player = Math.max(-100, Math.min(100, (n.rel.player ?? 0) + v)));
  if (a.kir >= 70) {
    like(-1);
    return pick2(w, old ? ["Evladım üstün başın ne hâlde, düştün mü?"] : ["Çamaşır makinen mi bozuk?", "Üstünde bütün mahalle var."]);
  }
  if (a.sik >= 7) {
    like(2);
    return pick2(w, old ? ["Maşallah, damat gibi olmuşsun."] : ["Hayırdır, düğün mü var?", "Vay, bugün kime?"]);
  }
  if (a.sik >= 4) {
    like(1);
    return pick2(w, ["Bu ceket sana yakışmış.", "Pek şıksın bugün."]);
  }
  if (a.sokak >= 4) {
    like(old ? -1 : 1.5);
    return old ? "Bu kılık ne böyle, kabadayı mı oldun?" : pick2(w, ["Ceket sağlammış.", "Tarz olmuş."]);
  }
  if (a.spor) return "Antrenman mı var?";
  return null;
}

/** A name is worn too. Whoever speaks to the player first each day takes the day's measure of them: well turned out, their
 *  word goes a little further, though only so far; in rags it goes nowhere. What one starts in is nobody's business. */
export function firstLook(w: World): void {
  const p = w.player,
    m = minuteOf(w),
    a = airs(p, m);
  if (!p.closet.rev || p.done.lookDay === dayOf(m)) return;
  p.done.lookDay = dayOf(m);
  if (a.kir >= 70) bump(p, "itibar", -0.5);
  else if (a.sik >= 4) inch(p, "itibar", a.sik >= 7 ? 0.4 : 0.2, a.sik >= 7 ? 40 : 30);
}

// ---- the counters: the clothes shop, the tailor, the barber --------------------------------------------------
export const WEAR = new Set(["giyim", "terzi", "berber"]);
const openAt = (svc: string, m: number): boolean => (svc === "giyim" ? todOf(m) >= hm(10) && todOf(m) < hm(21) : svc === "terzi" ? todOf(m) >= hm(9, 30) && todOf(m) < hm(18, 30) : todOf(m) >= hm(9) && todOf(m) < hm(19, 30));
/** How many colours a garment comes in (the painter's palettes: shirts, trousers, coats); 1 for what has only one. */
export const HUES: Record<string, number> = { tisort: 12, gomlek: 12, kazak: 12, forma: 12, kapuson: 12, mont: 12, ceket: 6, kot: 1, kumas: 6, esofman: 6 };
/** The colours on the rail today: a different few every day, the same for everybody who looks. */
export const railOf = (w: World, k: string): number[] => {
  const day = dayOf(minuteOf(w)),
    n = HUES[k] ?? 1,
    out: number[] = [];
  for (let i = 0; out.length < Math.min(2, n) && i < 20; i++) {
    const c = Math.floor(hash(day, k.length * 7 + k.charCodeAt(1), i) * n);
    if (!out.includes(c)) out.push(c);
  }
  return out;
};
export const SHOP_LIST = ["tisort", "gomlek", "kazak", "forma", "kapuson", "deri", "ceket", "mont", "kot", "kumas", "esofman", "kasket", "bere", "gozluk", "atki"];
export const STYLES_CUT: [number, string][] = [[0, "kısa"], [1, "yana taranmış"], [2, "omza kadar"], [3, "topuz"], [4, "sıfıra vurulmuş"], [5, "kıvırcık"], [8, "at kuyruğu"]];
export function wearView(w: World, svc: string): View {
  const p = w.player,
    m = minuteOf(w),
    a = airs(p, m),
    open = openAt(svc, m),
    lines: [string, string][] = [["Cebindeki", tl(p.money)], ["Üstün", airsWord(a)], ["Temizlik", a.kir >= 70 ? "kirli" : a.kir >= 35 ? "giyilmiş" : "temiz"]];
  if (svc === "terzi")
    return {
      title: "Terzi Arif Usta", sub: "Fener Apartmanı'nın altı. Mezura boynunda, iğne ağzında. 09:30–18:30.", lines, closed: open ? undefined : "Kapalı",
      groups: open
        ? [
          { title: "Dikim", note: "Ölçüyü o alır, sen nefesini tutarsın.", actions: [{ id: "takim", label: `Dikme takım: ceket ve pantolon · ${tl(CLOTHES.takim.price + CLOTHES.kumas.price)}`, off: p.closet.has.some((g) => g.k === "takim") ? "dolabında asılı" : undefined }] },
          { title: "Temizleme", actions: [{ id: "temizle", label: `Üstünü başını temizlet · ${tl(WASH)}`, off: p.closet.kir < 8 ? "zaten temiz" : undefined }] },
        ]
        : [],
    };
  if (svc === "berber")
    return {
      title: "Berber Cemil", sub: "Ayna karşısında üç koltuk, bir de bekleyen. Sohbet fiyata dâhil. 09:00–19:30.", lines, closed: open ? undefined : "Kapalı",
      groups: open
        ? [
          { title: `Saç · ${tl(BARBER.sac)}`, actions: STYLES_CUT.filter(([s]) => s !== p.closet.base.style).map(([s, t]) => ({ id: `kes:${s}`, label: t })) },
          { title: `Renk · ${tl(BARBER.renk)}`, actions: [0, 1, 2, 3, 4].filter((h) => h !== p.closet.base.hair || (p.closet.gri && !p.closet.boya)).map((h) => ({ id: `boya:${h}`, label: ["siyah", "koyu kahve", "kestane", "kızıl", "sarı"][h] })) },
          ...(allHere() ? yuzGrubu(w) : [{ title: "Yüz", actions: [{ id: "sakal", label: `${p.closet.base.extra & 2 ? "Sakalı kes" : "Sakal bırak, düzelt"} · ${tl(BARBER.yuz)}` }, { id: "biyik", label: `${p.closet.base.extra & 1 ? "Bıyığı kes" : "Bıyık bırak"} · ${tl(BARBER.yuz)}` }, { id: "tras", label: `Sinekkaydı tıraş, kolonya · ${tl(BARBER.tras)}` }] }]),
        ]
        : [],
    };
  return {
    title: "Değirmen Giyim", sub: "Rüzgâr Apartmanı'nın altı. Tezgâhtar Sevda: \"Aynaya değil bana sor.\" 10:00–21:00.", lines, closed: open ? undefined : "Kapalı",
    groups: open
      ? (["ust", "dis", "alt", "bas"] as Slot[]).map((s) => ({
        title: SLOT_NAME[s],
        actions: SHOP_LIST.filter((k) => CLOTHES[k].slot === s).flatMap((k) => railOf(w, k).map((col) => ({ id: `giysi:${k}:${col}`, label: `${CLOTHES[k].name} · ${tl(CLOTHES[k].price)}`, off: p.closet.has.some((g) => g.k === k && g.col === col) ? "sende var" : undefined }))),
      }))
      : [],
  };
}
const pay = (p: Player, v: number): boolean => spend(p, v, "giyim", "cash") !== null;
/** Something new, put on there and then. */
export function buy(w: World, k: string, col: number): void {
  const c = w.player.closet;
  c.has.push({ id: c.next++, k, col });
  c.on[CLOTHES[k].slot] = c.next - 1;
  c.rev++;
  c.seen = {};
  dress(w.player);
  w.player.done.clothes = (w.player.done.clothes ?? 0) + 1;
}
export function wearAct(w: World, svc: string, id: string): string {
  const p = w.player,
    c = p.closet,
    m = minuteOf(w),
    [verb, a, b] = id.split(":");
  if (!openAt(svc, m)) return "Kapalı.";
  if (svc === "giyim") {
    const g = CLOTHES[a];
    if (verb !== "giysi" || !g || !SHOP_LIST.includes(a)) return "O burada satılmıyor.";
    if (c.has.length >= 30) return "Dolabın kapağı zaten kapanmıyor. Önce birkaç parçayı ver.";
    if (c.has.some((q) => q.k === a && q.col === Number(b))) return "Aynısından var.";
    if (!pay(p, g.price)) return `${g.name} ${tl(g.price)}. Sevda askıyı nazikçe geri aldı.`;
    buy(w, a, Number(b));
    bump(p, "moral", 1.5);
    return pick2(w, [`${g.name} üstünde. Sevda bir adım geri çekildi: "Oldu bu."`, `Etiketi kopardı. "${g.name} seni bulmuş, sen onu değil."`, "Aynada kendine bir baktın, bir daha baktın."]);
  }
  if (svc === "terzi") {
    if (verb === "takim") {
      if (c.has.some((g) => g.k === "takim")) return "Takımın dolabında asılı.";
      if (!pay(p, CLOTHES.takim.price + CLOTHES.kumas.price)) return `Kumaşı, astarı, emeği: ${tl(CLOTHES.takim.price + CLOTHES.kumas.price)}.`;
      buy(w, "kumas", 0);
      if (!c.has.some((g) => g.k === "gomlek")) buy(w, "gomlek", 1);
      buy(w, "takim", 0);
      clean(p);
      bump(p, "moral", 4);
      return "Arif Usta son teli kopardı, omzunu eliyle süpürdü. \"Bununla nikâha da gidilir, mahkemeye de.\"";
    }
    if (verb === "temizle") {
      if (!pay(p, WASH)) return `Temizleme ${tl(WASH)}.`;
      clean(p);
      return "Buhar, fırça, bir de iğne ipliklik iş. \"Leke gitti, hatırası kaldı.\"";
    }
    return "Arif Usta anlamadı.";
  }
  const done = (text: string, v: number): string => {
    // a new head lifts the spirits, not a second one the same day
    if (m - c.trim > 1440 || !c.trim) {
      bump(p, "moral", 2);
      bump(p, "sosyallik", 0.3);
    }
    c.trim = m;
    c.rev++;
    c.seen = {};
    dress(p);
    return `${text} ${tl(v)}. "Sıhhatler olsun!"`;
  };
  if (verb === "kes") {
    const s = STYLES_CUT.find(([q]) => q === Number(a));
    if (!s) return "Öyle bir model yok.";
    if (!pay(p, BARBER.sac)) return `Saç ${tl(BARBER.sac)}.`;
    c.base.style = s[0];
    return done(`Makas şıkırdadı: ${s[1]}.`, BARBER.sac);
  }
  if (verb === "boya") {
    if (!pay(p, BARBER.renk)) return `Boya ${tl(BARBER.renk)}.`;
    c.base.hair = Number(a);
    if (c.gri) c.boya = minuteOf(w) + 60 * DAY;
    return done("Kırk dakika folyoyla oturdun; uzaylı gibiydin, insan çıktın.", BARBER.renk);
  }
  if (a !== undefined && (verb === "sakal" || verb === "tirnak") && allHere()) return yuzYap(w, verb, Number(a));
  if (verb === "sakal" || verb === "biyik") {
    if (!pay(p, BARBER.yuz)) return `${tl(BARBER.yuz)}.`;
    c.base.extra ^= verb === "sakal" ? 2 : 1;
    return done(verb === "sakal" ? (c.base.extra & 2 ? "Sakalı düzeltti, köşeleri aldı." : "Sakal gitti; çenen varmış.") : c.base.extra & 1 ? "Bıyığın altına bir gülüş yerleşti." : "Bıyık gitti; üst dudağın üşüdü.", BARBER.yuz);
  }
  if (verb === "tras") {
    if (!pay(p, BARBER.tras)) return `${tl(BARBER.tras)}.`;
    return done("Sıcak havlu, ustura, kolonya. Yüzün cayır cayır, dünya yepyeni.", BARBER.tras);
  }
  return "Cemil makası havada tuttu, bekliyor.";
}

/** Once a minute out of doors: the street gets on everything. */
export function wearMinute(w: World, out: boolean, wet: boolean): void {
  const p = w.player;
  if (!out || p.sleepUntil) return;
  soil(p, 0.011 + (wet ? 0.03 : 0) + (p.moving && p.run ? 0.008 : 0));
}
