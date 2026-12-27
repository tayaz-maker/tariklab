import type { Attr, Player, Rpg, World } from "../core/types.ts";
import { dayOf, minuteOf } from "../core/time.ts";

// The role-playing layer: six attributes that grow with use, a character level fed by everything
// the attributes learn, a small skill tree bought with the points each level brings, the traits
// chosen at the start, and a bag that can only hold so much. Everything here is plain numbers on
// the player, so a save carries it and tests can drive it without a screen.

export const ATTRS: Attr[] = ["irade", "beden", "zihin", "karizma", "sokak", "maske"];
export const ATTR_LABELS: Record<Attr, [string, string]> = {
  irade: ["İrade", "Dayanma gücün. Uykunu, kiranı, sözünü tuttukça; bir alışkanlığa bir gün daha dayandıkça büyür."],
  beden: ["Beden", "Kas, nefes, dayanıklılık. Koştukça, yük taşıdıkça, kar kürüdükçe, maç yaptıkça büyür."],
  zihin: ["Zihin", "Hesap, evrak, plan. Bankada, dairede, iş bitirirken, kitap okurken büyür."],
  karizma: ["Karizma", "İnsanları kazanma hâlin. Sohbet ettikçe, ısmarladıkça, gönül yaptıkça büyür."],
  sokak: ["Sokak", "Sokağın dilini bilmek. Arka kapılarda, karanlık işlerde, racon kazandıkça büyür."],
  maske: ["Maske", "Yüzünü belli etmemek. Kimse fark etmeden iş çevirdikçe büyür."],
};
/** Attribute ceiling, and the value an attribute starts from before background and traits. */
export const ATTR_MAX = 10;
export const ATTR_BASE = 2;
/** Free points the player spreads in the creator, and the most any one attribute may start at. */
export const FREE_POINTS = 3;
export const START_CAP = 6;

/** What a background gives on top of the base. */
export const ORIGIN_ATTRS: Record<string, Partial<Record<Attr, number>>> = {
  tasra: { beden: 1, irade: 1 },
  asker: { beden: 2 },
  ogrenci: { zihin: 1, karizma: 1 },
  gsl: { zihin: 1, karizma: 1 },
  gurbetci: { irade: 1, zihin: 1 },
  esnaf: { karizma: 1, sokak: 1 },
  memur: { zihin: 2 },
};

export type Trait = { id: string; label: string; text: string; attrs?: Partial<Record<Attr, number>>; free?: number };
/** Traits: two are chosen at the start; each gives something and takes something. */
export const TRAITS: Trait[] = [
  { id: "sabirli", label: "Sabırlı", text: "+1 İrade, −1 Sokak. Acele etmezsin; sokak da seni pek tanımaz.", attrs: { irade: 1, sokak: -1 } },
  { id: "kavgaci", label: "Kavgacı", text: "+1 Beden, −1 Karizma. Elin çabuk kalkar; insanlar biraz çekinir.", attrs: { beden: 1, karizma: -1 } },
  { id: "dilbaz", label: "Dilbaz", text: "+1 Karizma, −1 İrade. Herkesi konuşturursun; kendini durdurmak zor.", attrs: { karizma: 1, irade: -1 } },
  { id: "kurnaz", label: "Kurnaz", text: "+1 Maske. İtibarın biraz düşük başlar; mahalle hemen güvenmez.", attrs: { maske: 1 } },
  { id: "okumus", label: "Okumuş", text: "+1 Zihin, −1 Beden. Kitap çok, kol kuvveti az.", attrs: { zihin: 1, beden: -1 } },
  { id: "mahalleli", label: "Mahalle çocuğu", text: "+1 Sokak. Dairelerde tanıdığın yok, itibarın düşük başlar.", attrs: { sokak: 1 } },
  { id: "gececi", label: "Gececi", text: "Gece daha az, gündüz daha çok yorulursun.", attrs: {} },
  { id: "yatkin", label: "Kolay alışan", text: "+1 serbest puan. Ama her alışkanlık sana daha çabuk yapışır.", free: 1 },
  { id: "comert", label: "Cömert", text: "İnsanlar seni daha çabuk benimser; cebin daha boş başlar.", attrs: {} },
  { id: "tutumlu", label: "Tutumlu", text: "Alışverişte biraz daha az ödersin; insanlar seni biraz geç benimser.", attrs: {} },
];
export const TRAIT_COUNT = 2;

export type Perk = { id: string; attr: Attr; tier: 1 | 2 | 3; label: string; text: string };
/** The skill tree: three steps under each attribute. A step needs the attribute at 3, 5 or 7, the step before it, and a point. */
export const PERKS: Perk[] = [
  { id: "inat", attr: "irade", tier: 1, label: "İnat", text: "Açlık, yorgunluk ve bıkkınlık moralini daha az yer." },
  { id: "temiz", attr: "irade", tier: 2, label: "Temiz kalmak", text: "Alışkanlıklar daha yavaş yapışır, daha çabuk bırakır." },
  { id: "celik", attr: "irade", tier: 3, label: "Çelik irade", text: "Yoksunluk krizleri yarı yarıya hafif geçer." },
  { id: "nefes", attr: "beden", tier: 1, label: "Uzun nefes", text: "Gün boyu daha az yorulursun." },
  { id: "hamal", attr: "beden", tier: 2, label: "Hamal sırtı", text: "Çantan 5 kilo daha fazla taşır." },
  { id: "yumruk", attr: "beden", tier: 3, label: "Ağır yumruk", text: "Kavgada ve gaspta işin çok daha kolay." },
  { id: "hesap", attr: "zihin", tier: 1, label: "Hesap kitap", text: "Yaptığın her şeyden %15 daha fazla deneyim kazanırsın." },
  { id: "pazarlik", attr: "zihin", tier: 2, label: "Pazarlıkçı", text: "Esnafta ve bayide %10 daha az ödersin." },
  { id: "akil", attr: "zihin", tier: 3, label: "Akıl teri", text: "Emanet, kürek ve pazar işlerinden %20 daha fazla kazanırsın." },
  { id: "tatlidil", attr: "karizma", tier: 1, label: "Tatlı dil", text: "İnsanlar seni %25 daha çabuk benimser." },
  { id: "guven", attr: "karizma", tier: 2, label: "Güven veren", text: "Bir hata yaptığında itibarın daha az zedelenir." },
  { id: "nam", attr: "karizma", tier: 3, label: "Nam salmak", text: "İyi işlerin itibarına ve tanınırlığına daha çok yazılır." },
  { id: "kulak", attr: "sokak", tier: 1, label: "Kulağı delik", text: "Peşindeki polis daha çabuk unutur." },
  { id: "elcabuk", attr: "sokak", tier: 2, label: "El çabukluğu", text: "Yankesicilikte ve tezgâhtan aşırmada şansın artar." },
  { id: "raconcu", attr: "sokak", tier: 3, label: "Raconcu", text: "Kazandığın racon yarı yarıya artar." },
  { id: "pokeryuzu", attr: "maske", tier: 1, label: "Poker yüzü", text: "Yaptığın iş daha az dikkat çeker; aranma daha yavaş artar." },
  { id: "inkar", attr: "maske", tier: 2, label: "İnkâr", text: "Dosyandaki delil daha zayıf kalır." },
  { id: "golge", attr: "maske", tier: 3, label: "Gölge", text: "Ararlarken seni bulmaları zorlaşır." },
];
export const PERK_NEED: Record<1 | 2 | 3, number> = { 1: 3, 2: 5, 3: 7 };
export const LEVEL_MAX = 30;

/** The weight of one unit as it sits in `inv`, in kilos. Unknown things weigh half a kilo. Groceries wait in
 * the cupboard at home, not in the bag. */
export const WEIGHT: Record<string, number> = {
  bira: 0.6, sarap: 0.25, raki: 0.15, sigara: 0.01, esrar: 0.05, amfetamin: 0.02, kokain: 0.02, eroin: 0.05,
  bicak: 0.3, levye: 2.5, tabanca: 1.2, ruhsatli: 1.2, celik: 3.4, yardim: 0.3, erzak: 0, kondom: 0, yuzuk: 0, kitap: 0.4, defter: 0.2, fener: 0.4, termos: 0.8, ilac: 0.05,
};
export const BAG = { base: 6, perBeden: 1, hamal: 5, canta: 8 };

/** A blank layer, as a world without choices starts: base values plus the background's. */
export function emptyRpg(origin = ""): Rpg {
  const attr = {} as Record<Attr, number>,
    axp = {} as Record<Attr, number>;
  for (const a of ATTRS) {
    attr[a] = ATTR_BASE + (ORIGIN_ATTRS[origin]?.[a] ?? 0);
    axp[a] = 0;
  }
  return { attr, axp, xp: 0, level: 1, points: 0, perks: [], traits: [], canta: false, readDay: -1 };
}

/** What the creator offers before free points: base + background + traits, each kept between 1 and the start cap. */
export function startAttrs(origin: string, traits: string[]): Record<Attr, number> {
  const out = emptyRpg(origin).attr;
  for (const t of traits) for (const [a, v] of Object.entries(TRAITS.find((x) => x.id === t)?.attrs ?? {})) out[a as Attr] += v as number;
  for (const a of ATTRS) out[a] = Math.max(1, Math.min(START_CAP, out[a]));
  return out;
}
export const freePoints = (traits: string[]): number => FREE_POINTS + traits.reduce((s, t) => s + (TRAITS.find((x) => x.id === t)?.free ?? 0), 0);

/** Build the layer from the creator's choices, refusing anything the creator itself would not allow. */
export function makeRpg(origin: string, traits: string[], spend: Partial<Record<Attr, number>>): Rpg {
  const ok = [...new Set(traits)].filter((t) => TRAITS.some((x) => x.id === t)).slice(0, TRAIT_COUNT);
  const r = emptyRpg(origin);
  r.traits = ok;
  r.attr = startAttrs(origin, ok);
  let left = freePoints(ok);
  for (const a of ATTRS) {
    const add = Math.max(0, Math.min(left, Math.floor(spend[a] ?? 0), START_CAP - r.attr[a]));
    r.attr[a] += add;
    left -= add;
  }
  return r;
}

export const hasTrait = (p: Player, id: string): boolean => p.rpg.traits.includes(id);
export const hasPerk = (p: Player, id: string): boolean => p.rpg.perks.includes(id);
export const attrOf = (p: Player, a: Attr): number => p.rpg.attr[a];
/** Points above the middle, for the small passive effect each attribute has. */
const over = (p: Player, a: Attr): number => p.rpg.attr[a] - 3;

/** Experience needed to raise an attribute from `v` to `v + 1`, and the character from level `l` to `l + 1`. */
export const attrNeed = (v: number): number => 40 + v * 30;
export const levelNeed = (l: number): number => 60 + l * 40;

/** How much more somebody quick makes of the same thing. */
export const quick = (p: Player): number => (p.duygu?.o ?? 1) + (hasPerk(p, "hesap") ? 0.15 : 0) + Math.max(0, over(p, "zihin")) * 0.03;
/** All that has ever been learnt of an attribute, in the small change it is counted in. */
export function learnt(p: Player, a: Attr): number {
  let sum = p.rpg.axp[a];
  for (let v = 1; v < p.rpg.attr[a]; v++) sum += attrNeed(v);
  return sum;
}
/** One thing done: the attribute it trained grows, and so does the character. */
export function train(w: World, a: Attr, xp: number): void {
  const p = w.player,
    r = p.rpg;
  if (xp <= 0 || w.over) return;
  const gain = xp * quick(p);
  if (r.attr[a] < ATTR_MAX) {
    r.axp[a] += gain;
    while (r.attr[a] < ATTR_MAX && r.axp[a] >= attrNeed(r.attr[a])) {
      r.axp[a] -= attrNeed(r.attr[a]);
      r.attr[a]++;
      tell(w, `${ATTR_LABELS[a][0]} ${r.attr[a]} oldu.`);
    }
    if (r.attr[a] >= ATTR_MAX) r.axp[a] = 0;
  }
  if (r.level >= LEVEL_MAX) return;
  r.xp += gain;
  while (r.level < LEVEL_MAX && r.xp >= levelNeed(r.level)) {
    r.xp -= levelNeed(r.level);
    r.level++;
    r.points++;
    tell(w, `Seviye ${r.level}! Bir yetenek puanın var; Defter'in Yetenek sayfasına bak.`);
  }
}
function tell(w: World, text: string): void {
  w.feed.push({ m: minuteOf(w), text: `${w.player.name}: ${text}` });
  w.toast = { text, tick: w.tick };
}

/** Why a step of the tree cannot be taken yet, or null if it can. */
export function perkBlock(p: Player, id: string): string | null {
  const k = PERKS.find((x) => x.id === id);
  if (!k) return "Böyle bir yetenek yok.";
  if (hasPerk(p, id)) return "Zaten öğrendin.";
  const prev = PERKS.find((x) => x.attr === k.attr && x.tier === k.tier - 1);
  if (prev && !hasPerk(p, prev.id)) return `Önce ${prev.label}`;
  if (p.rpg.attr[k.attr] < PERK_NEED[k.tier]) return `${ATTR_LABELS[k.attr][0]} ${PERK_NEED[k.tier]} gerekli`;
  if (p.rpg.points < 1) return "Puanın yok";
  return null;
}
export function learnPerk(w: World, id: string): string {
  const p = w.player,
    why = perkBlock(p, id);
  if (why) return why;
  const k = PERKS.find((x) => x.id === id)!;
  p.rpg.points--;
  p.rpg.perks.push(id);
  w.feed.push({ m: minuteOf(w), text: `${p.name} yeni bir şey öğrendi: ${k.label}.` });
  return `${k.label} öğrendin. ${k.text}`;
}

// ---- what the attributes, traits and steps change: each sim module asks one of these --------------

/** Energy spent through the day, as a multiple. */
export function tireRate(p: Player, night: boolean): number {
  let k = 1 - over(p, "beden") * 0.03;
  if (p.govde) k *= 1 - p.govde.kon * 0.0026; // whoever has run on the spot in a cellar gets further in the street (sim/body/govde.ts)
  if (hasPerk(p, "nefes")) k *= 0.85;
  if (hasTrait(p, "gececi")) k *= night ? 0.8 : 1.1;
  return Math.max(0.5, k);
}
/** How fast people warm to the player, as a multiple. */
export function charm(p: Player): number {
  let k = 1 + over(p, "karizma") * 0.05;
  if (hasPerk(p, "tatlidil")) k *= 1.25;
  if (hasTrait(p, "comert")) k *= 1.15;
  if (hasTrait(p, "tutumlu")) k *= 0.9;
  return Math.max(0.5, k);
}
/** How fast a habit takes hold (and, inverted, lets go). */
export function hook(p: Player): number {
  let k = 1 - over(p, "irade") * 0.04;
  if (hasPerk(p, "temiz")) k *= 0.7;
  if (hasTrait(p, "yatkin")) k *= 1.3;
  return Math.max(0.3, k);
}
/** How hard a craving bites. */
export const crave = (p: Player): number => (hasPerk(p, "celik") ? 0.5 : 1) * Math.max(0.6, 1 - over(p, "irade") * 0.04) * (p.story?.hasan?.f.sponsor ? 0.8 : 1);
/** How hard tiredness, hunger and weariness weigh on the mood. */
export const grit = (p: Player): number => (hasPerk(p, "inat") ? 0.8 : 1);
/** Extra chance on the street's quiet jobs (pickpocketing, lifting from a stall). */
export const sleight = (p: Player): number => over(p, "sokak") * 0.015 + (hasPerk(p, "elcabuk") ? 0.1 : 0);
/** Extra chance in a fight or a mugging. */
export const brawn = (p: Player): number => over(p, "beden") * 0.015 + (hasPerk(p, "yumruk") ? 0.12 : 0) + (hasTrait(p, "kavgaci") ? 0.05 : 0);
/** How strongly what the player did can be proved, as a multiple. */
export const proofRate = (p: Player): number => Math.max(0.5, 1 - over(p, "maske") * 0.03) * (hasPerk(p, "inkar") ? 0.8 : 1);
/** How much attention a deed draws, as a multiple of the heat it adds. */
export const noticeRate = (p: Player): number => (hasPerk(p, "pokeryuzu") ? 0.8 : 1) * Math.max(0.6, 1 - over(p, "maske") * 0.02);
/** How fast the police forget, as a multiple, and how likely they are to find the player when looking. */
export const coolRate = (p: Player): number => (1 + Math.max(0, over(p, "sokak")) * 0.05) * (hasPerk(p, "kulak") ? 1.5 : 1);
export const foundRate = (p: Player): number => (hasPerk(p, "golge") ? 0.7 : 1);
/** What the player pays at a counter, as a multiple. */
export const payRate = (p: Player): number => (hasPerk(p, "pazarlik") ? 0.9 : 1) * (hasTrait(p, "tutumlu") ? 0.95 : 1);
/** What a day's odd job pays, as a multiple. */
export const wageRate = (p: Player): number => (hasPerk(p, "akil") ? 1.2 : 1);
/** Extra racon, as a multiple of what was earned. */
export const raconRate = (p: Player): number => (hasPerk(p, "raconcu") ? 1.5 : 1);

// ---- the bag ------------------------------------------------------------------------------------

export const weightOf = (id: string): number => WEIGHT[id] ?? 0.5;
export function load(p: Player): number {
  let s = 0;
  for (const k in p.inv) s += weightOf(k) * p.inv[k];
  return Math.round(s * 100) / 100;
}
export const capacity = (p: Player): number => BAG.base + p.rpg.attr.beden * BAG.perBeden + (hasPerk(p, "hamal") ? BAG.hamal : 0) + (p.rpg.canta ? BAG.canta : 0);
/** Room for `n` more units of `id`, or the words that say there is not. */
export function room(p: Player, id: string, n: number): string | null {
  const after = load(p) + weightOf(id) * n,
    cap = capacity(p);
  return after > cap + 1e-9 ? `Çantan almaz: yük ${fmt(load(p))}/${cap} kg, bu ${fmt(weightOf(id) * n)} kg. Bir şey bırak ya da daha büyük bir çanta al.` : null;
}
const fmt = (v: number): string => (Math.round(v * 10) / 10).toLocaleString("tr-TR");
export const loadText = (p: Player): string => `${fmt(load(p))}/${capacity(p)} kg`;
/** Leave everything of one kind behind. */
export function drop(w: World, id: string): string {
  const p = w.player;
  if (!p.inv[id]) return "Yanında yok.";
  delete p.inv[id];
  return "Bıraktın; artık üstünde değil.";
}

// ---- training: what each kind of deed teaches ---------------------------------------------------

/** After a word with someone: which option was taken, and whether anything came of it. */
export function trainTalk(w: World, opt: string): void {
  const kind = opt.split(":")[0];
  const map: Record<string, [Attr, number][]> = {
    small: [["karizma", 3]], news: [["karizma", 2]], about: [["karizma", 2]], treat: [["karizma", 4]], love: [["karizma", 5]],
    give: [["zihin", 3], ["beden", 3]], sell: [["irade", 2], ["zihin", 1]], rent: [["irade", 5]], shovel: [["beden", 6]], pazarIs: [["beden", 6]],
    erzak: [["zihin", 1]], buy: [["karizma", 0.5]],
  };
  for (const [a, xp] of map[kind] ?? []) train(w, a, xp);
}
/** The counters where one learns by dealing, and how many dealings a day still teach something: the thirtieth is a habit. */
const DEALS = new Set(["atm", "banka", "kuyumcu", "emlak", "ticaret", "daire", "muhtar"]);
const LESSONS = 3;
function lesson(p: Player, svc: string, day: number): boolean {
  const k = `ders:${svc}`,
    had = p.done[k] ?? 0,
    n = Math.floor(had / 100) === day ? had % 100 : 0;
  if (n >= LESSONS) return false;
  p.done[k] = day * 100 + n + 1;
  return true;
}
/** After an action at a counter: what changed says what was learnt. */
export type Snap = { money: number; bank: number; racon: number; charges: number; inv: number; done: number };
export const snap = (p: Player): Snap => ({ money: p.money, bank: p.fin.bank, racon: p.law.racon, charges: p.law.charges.length, inv: Object.values(p.inv).reduce((s, v) => s + v, 0), done: Object.values(p.done).reduce((s, v) => s + v, 0) });
export function trainService(w: World, svc: string, before: Snap): void {
  const p = w.player,
    now = snap(p),
    changed = now.money !== before.money || now.bank !== before.bank || now.inv !== before.inv || now.done !== before.done || now.racon !== before.racon || now.charges !== before.charges;
  if (!changed) return;
  // one's own money from a pocket to an account and back again teaches nobody anything
  if ((svc === "atm" || svc === "banka") && now.inv === before.inv && now.done === before.done && Math.abs(now.money + now.bank - before.money - before.bank) < 0.01) return;
  const racon = now.racon - before.racon;
  if (racon > 0) {
    // the street pays its own wages
    p.law.racon = Math.min(100, p.law.racon + racon * (raconRate(p) - 1));
    train(w, "sokak", 2 + racon * 6);
    if (now.charges === before.charges) train(w, "maske", 4 + racon * 2);
  }
  if (svc === "suc" && racon <= 0 && now.charges > before.charges) train(w, "sokak", 1);
  if (svc === "avukat" || (DEALS.has(svc) && lesson(p, svc, dayOf(minuteOf(w))))) train(w, "zihin", 3);
  if (svc === "kumar" || svc === "ganyan" || svc === "torbaci" || svc === "silah" || svc === "gece") train(w, "sokak", 1.5);
  if (svc === "ibadet") train(w, "irade", 4);
  if (svc === "hamam" || svc === "halisaha") train(w, "beden", 4);
}
