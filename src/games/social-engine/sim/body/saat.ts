// What is on the wrist. Every figure it shows is worked out from the life as it stands, never drawn: the pulse from what one is doing, afraid
// of, has drunk and has caught; the night from the hours lain down; the steps from the way walked. It does not diagnose: it says that something
// is not even and that a doctor should look, and it is often the first to say so (sim/body/fate.ts). The dearest of the three rings 112 by itself
// when it has felt a fall. It runs flat, is left on the charger, can be taken by whoever takes a wallet, sold on Elden, and it remembers
// where one has been and how fast the heart went there: whoever would rather it did not, takes it off beforehand.
//
// The idea is ADDICTED's, Boardworld's and TC SIM's; the figures and the words are this game's own. It comes after the first screen.
import type { Saat, World } from "../../core/types.ts";
import { DAY, TPM, clockText, dateText, dayOf, dowOf, hm, minuteOf, todOf } from "../../core/time.ts";
import { hash } from "../../core/rng.ts";
import { r2, tl } from "../../core/money.ts";
import type { View as Sheet } from "../money/finance.ts";
import type { Cause } from "../../world/body/fate.ts";
import { ageOf } from "../work/career.ts";
import { fromPurse } from "../money/estate.ts";
import { agirlik, kalan, kavurucu, omurOf } from "./fate.ts";
import { atHome } from "../family/house.ts";
import { train } from "../rpg.ts";
import { bump, unwind } from "../stats.ts";
import { kept, roomFor } from "../money/trade.ts";
import { STUFF, withdrawal } from "./vice.ts";
import { text } from "../phone.ts";
import { visits } from "./clinic.ts";
import { venueAt } from "../../world/district.ts";

const clamp = (v: number, lo = 0, hi = 100): number => Math.max(lo, Math.min(hi, v));
export type Kol = "bant" | "kosu" | "usta";
/** The three there are: what each is called, costs new, how many days it goes on one charge, and how much of it can be measured. */
export const SAATLER: Record<Kol, { ad: string; fiyat: number; gun: number; kademe: 1 | 2 | 3; not: string }> = {
  bant: { ad: "Çark Bant", fiyat: 120, gun: 6, kademe: 1, not: "Nabız, adım, uyku. Ekranı bir pul kadar; gözü iyi olan okur." },
  kosu: { ad: "Çark Koşu", fiyat: 690, gun: 3, kademe: 2, not: "Üstüne stres, oksijen, su, idman, pusula. Ritim bozulursa titrer." },
  usta: { ad: "Çark Usta", fiyat: 1850, gun: 1.7, kademe: 3, not: "Hepsi, bir de ateş. Düştüğünü anlar; on saniye bekler, 112'yi kendi arar." },
};
export const KAYISLAR: Record<string, { ad: string; renk: string }> = {
  siyah: { ad: "Siyah", renk: "#2a2438" }, neon: { ad: "Neon pembe", renk: "#ff4fa3" }, su: { ad: "Turkuaz", renk: "#35c4e6" }, deri: { ad: "Taba deri", renk: "#a8693c" }, limon: { ad: "Limon", renk: "#ffc93f" }, cim: { ad: "Çim", renk: "#5fd07a" },
};
export const KAYIS = 40;
/** The pages, and the least of the three that can fill each. */
export const SAYFALAR: { id: string; ad: string; kademe: 1 | 2 | 3 }[] = [
  { id: "nabiz", ad: "Nabız", kademe: 1 }, { id: "stres", ad: "Stres", kademe: 2 }, { id: "uyku", ad: "Uyku", kademe: 1 }, { id: "adim", ad: "Adım", kademe: 1 }, { id: "oksijen", ad: "Oksijen", kademe: 2 },
  { id: "ates", ad: "Ateş", kademe: 3 }, { id: "su", ad: "Su ve açlık", kademe: 2 }, { id: "idman", ad: "İdman", kademe: 2 }, { id: "nefes", ad: "Nefes", kademe: 1 }, { id: "ilac", ad: "İlaç, kontrol", kademe: 1 },
  { id: "ajanda", ad: "Ajanda", kademe: 1 }, { id: "mesaj", ad: "Mesaj", kademe: 1 }, { id: "pusula", ad: "Pusula", kademe: 2 }, { id: "omur", ad: "Ömür", kademe: 1 },
];

/** The record, begun with the plain one: everybody has one of those from somewhere. In a life from before there was one it turns up in a drawer. */
export function saatOf(w: World): Saat {
  const p = w.player,
    m = minuteOf(w);
  return (p.saat ??= {
    k: "bant", kayis: "siyah", yer: "bilek", sarj: 86, gece: true, d: dayOf(m), hi: 0, adim: 0, kal: 0, aktif: 0, uyku: [], gecen: 0, efor: 0, su: 70, nefes: 0, x: p.x, y: p.y,
    log: m > 2 * DAY ? [{ m, text: "Çekmecenin dibinden çıktı; şarja takınca seni tanıdı." }] : [], cekmece: [], f: {},
  });
}
export const kademeOf = (s: Saat): number => (s.k ? SAATLER[s.k as Kol].kademe : 0);
/** Behind a door that is locked from outside, it lies in an envelope at the gate. */
const emanet = (w: World): boolean => ["cezaevi", "nezaret", "asker"].includes(w.player.held ?? "");
/** On the wrist and alive. */
export const takili = (w: World): boolean => {
  const s = w.player.saat;
  return !!s && !!s.k && s.yer === "bilek" && s.sarj > 0 && !emanet(w);
};
/** Why there is nothing to be read, or "". */
export function sessiz(w: World): string {
  const s = saatOf(w);
  if (!s.k) return "Bileğin boş.";
  if (emanet(w)) return "Emanette, bir zarfın içinde. Çıkarken verirler.";
  if (s.yer === "ev") return s.sarj < 100 && s.f.sarjda ? "Evde, şarjda." : "Evde kaldı.";
  if (s.yer === "cep") return "Kapalı, cebinde.";
  return s.sarj > 0 ? "" : "Şarjı bitti.";
}

// ---- what it measures ------------------------------------------------------------------------------------------------------------------------------------
/** What each thing in the blood does to a pulse, for as long as it is there. */
const KANDA: Record<string, number> = { sigara: 8, esrar: 18, amfetamin: 34, kokain: 42, eroin: -14, bonzai: 30, buz: 40, ekstazi: 34, ketamin: 16, sakin: -12, kapsul: -7 };
/** Hours that ask something of a heart. */
const EFOR: Record<string, number> = { bakim: 1, mutfak: 20, ariza: 22, hobi: 11, dans: 72, idman: 78, halisaha: 82, deniz: 58, kurek: 62, gece: 56, dugun: 40, pazar: 34, vardiya: 32, mesai: 26, onarim: 28, boya: 30, temizlik: 30, kacis: 46, hamam: 22, ortu: 18 };
const OPEN = new Set(["kalp", "felc", "tansiyon"]);
/** Somebody in a uniform a few steps off, while one's name is being asked after. */
const gorulmek = (w: World): boolean => {
  const p = w.player;
  return p.law.heat >= 25 && w.npcs.some((n) => (n.job?.route === "patrol" || n.job?.route === "devriye") && n.hidden === null && (n.x - p.x) ** 2 + (n.y - p.y) ** 2 < 30);
};
export type Olcum = {
  nabiz: number; dinlenik: number; enYuksek: number; ritim: "düzenli" | "düzensiz"; stres: number; uyku: number; ortalama: number; adim: number; kalori: number; oksijen: number; ates: number; su: number; tok: number; aktif: number;
  /** Where the heart does the most good: from and to. */
  bolge: [number, number]; tavan: number;
  /** What drives the pulse up or down just now, the strongest first, two at the most; nothing when it is nothing in particular. */
  neden: string[];
};
/** What is felt (sim/body/duygu.ts), as far as a heart takes part in it. */
const DUYGU: Record<string, [string, number]> = { ofke: ["öfke", 8], korku: ["ürküntü", 9], gergin: ["gerginlik", 5], ask: ["aklındaki", 6], nese: ["neşe", 3], utanc: ["mahcubiyet", 5], huzur: ["huzur", -5] };
/** Everything there is to be known about the body this minute, whether or not there is anything on the wrist to show it. */
export function olc(w: World): Olcum {
  const p = w.player,
    s = saatOf(w),
    m = minuteOf(w),
    b = p.body,
    age = ageOf(w),
    a = p.omur?.a ?? omurOf(w).a,
    kilo = p.omur?.kilo ?? 24,
    ill = (k: string): number => p.care?.ills.find((q) => q.k === k)?.st ?? 0,
    acik = p.omur?.acik ?? [],
    on = (k: string): boolean => acik.some((q) => q.k === k),
    asleep = p.sleepUntil > 0 && !p.held,
    nefes = s.nefes > m,
    flu = (b.flu ?? 0) > m ? (b.fluMed ? 0.8 : 1.9) : 0,
    ates = 36.5 + flu + (b.ill ? 0.7 : 0) + (on("zaturre") ? 2.3 : 0) + (on("apandisit") ? 1.1 : 0) + (on("sicak") ? 1.4 : 0) + ((b.high.ekstazi ?? 0) > 0 || (b.high.buz ?? 0) > 0 ? 1.1 : (b.high.kokain ?? 0) > 0 || (b.high.amfetamin ?? 0) > 0 ? 0.5 : 0) - (asleep ? 0.3 : 0) + s.efor * 0.006,
    yok = Math.max(0, ...["eroin", "alkol", "kokain", "amfetamin", "buz", "sakin", "sigara"].map((k) => withdrawal(p, k, m))),
    dert = (p.fin.icra ? 10 : 0) + (p.golge?.sabri ? 9 : 0) + (p.rent.owed ? 7 : 0) + Math.min(14, p.law.heat * 0.18),
    korku = (w.chase ? 38 : 0) + (w.fight ? 30 : 0) + (gorulmek(w) ? 12 : 0) + (p.career.at?.k === "can" ? 34 : p.career.at?.k === "isbasi" ? 26 : 0),
    stres = clamp(Math.round((100 - p.stats.moral) * 0.42 + dert + korku * 0.9 + yok * 0.22 + a.y * 14 + (p.hunger > 70 ? 6 : 0) - (nefes ? 14 : 0) - (asleep ? 22 : 0) - 8)),
    dinlenik = Math.round(clamp(71 - 15 * a.h + 5 * a.s + Math.max(0, kilo - 25) * 0.6 + ill("kalp") * 2.5 + ill("nefes") * 1.5 + (p.bio.sex === "k" ? 3 : 0) - (age < 30 ? 2 : 0), 46, 92)),
    tavan = Math.round(208 - 0.7 * age),
    icinde = Object.keys(KANDA).filter((k) => (b.high[k] ?? 0) > 0).sort((q, r) => Math.abs(KANDA[r]) - Math.abs(KANDA[q])),
    kanda = icinde.reduce((v, k) => v + KANDA[k], 0),
    // each thing that has a hand in it, by its name
    pay: [string, number][] = [
      ["hareket", s.efor * 0.95 * (1.14 - 0.34 * a.h)], ["stres", stres * 0.13], ["korku", korku * 0.55], ["içki", b.alkol * 0.15], [(STUFF[icinde[0]]?.label ?? "").split(" (")[0].toLocaleLowerCase("tr"), kanda], ["yoksunluk", yok * 0.16],
      ["ateş", Math.max(0, ates - 37) * 9], ["açlık", p.hunger > 75 ? 5 : 0], ["susuzluk", s.su < 30 ? 7 : 0], ["yorgunluk", p.energy < 20 ? 5 : 0], DUYGU[p.duygu?.k ?? ""] ?? ["", 0], ["nefesin", nefes ? -9 : 0],
    ],
    ham = pay.reduce((v, [, q]) => v + q, dinlenik),
    // a heart beats a little differently from one moment to the next, and it can be seen that it does
    nabiz = Math.round(clamp((asleep ? dinlenik * 0.86 + kanda * 0.6 + b.alkol * 0.12 + Math.max(0, ates - 37) * 7 : ham) + Math.sin(w.tick / 31) * 1.4, 38, tavan)),
    ritim = acik.some((q) => OPEN.has(q.k)) || ill("kalp") >= 2 || (((b.high.kokain ?? 0) > 0 || (b.high.buz ?? 0) > 0) && a.u > 0.4) ? "düzensiz" : "düzenli",
    oksijen = Math.round(clamp(98.4 - a.s * 2.2 - ill("nefes") * 1.6 - (on("zaturre") ? 6 : 0) - ((b.high.eroin ?? 0) > 0 ? 5 : (b.high.sakin ?? 0) > 0 || (b.high.kapsul ?? 0) > 0 ? 2.4 : 0) - (acik.some((q) => q.k === "soba" && todOf(m) < hm(12)) ? 4 : 0) - Math.max(0, age - 70) * 0.07 - (asleep ? 1 : 0), 74, 100)),
    son = s.uyku.at(-1) ?? 0;
  return {
    nabiz, dinlenik, enYuksek: Math.max(s.hi, nabiz), ritim, stres, uyku: son, ortalama: s.uyku.length ? Math.round(s.uyku.reduce((v, q) => v + q, 0) / s.uyku.length) : 0, adim: Math.round(s.adim), kalori: Math.round(s.kal + 1.05 * todOf(m)), oksijen,
    ates: Math.round(ates * 10) / 10, su: Math.round(s.su), tok: Math.round(100 - p.hunger), aktif: Math.round(s.aktif), bolge: [Math.round(tavan * 0.6), Math.round(tavan * 0.8)], tavan,
    neden: asleep ? [] : pay.filter(([, v]) => Math.abs(v) >= 5).sort((q, r) => Math.abs(r[1]) - Math.abs(q[1]) || q[0].localeCompare(r[0])).slice(0, 2).map(([k]) => k),
  };
}
/** What would do this body good now, in a word or two: the most pressing thing, or "" when it is not in want of anything. */
export function iyiGelir(w: World, o: Olcum): string {
  if (o.ritim === "düzensiz") return "bir doktor";
  if (o.oksijen < 91) return "açık bir pencere";
  if (o.ates >= 37.5) return "çorba, sonra yatak";
  if (o.su < 30) return "bir bardak su";
  if (o.tok < 25) return "sıcak bir tabak";
  if (w.player.energy < 20) return "uyku";
  if (o.stres >= 72) return "üç tur nefes";
  return "";
}
/** What it is just now, in a word. */
export const nabizSoz = (o: Olcum): string => (o.nabiz >= o.tavan * 0.85 ? "sınırda" : o.nabiz >= o.bolge[0] ? "çalışıyor" : o.nabiz >= o.dinlenik + 24 ? "hızlı" : o.nabiz <= o.dinlenik - 6 ? "yavaş" : "sakin");
export const stresSoz = (v: number): string => (v >= 72 ? "çok yüksek" : v >= 50 ? "yüksek" : v >= 28 ? "orta" : "düşük");

/** A small thing never talks over one that has only just been said. Says whether it was heard. */
const kulagina = (w: World, words: string): boolean => {
  if (w.toast && w.tick - w.toast.tick < 4 * TPM) return false;
  w.toast = { text: words, tick: w.tick };
  return true;
};
// ---- minute by minute --------------------------------------------------------------------------------------------------------------------------------------
/** So many steps to a cell of the street. */
const ADIM = 11;
/** In years that are only told, a morning is enough: the night is as long as the routine says, and what it has to say it says at noon. */
export function saatPaper(w: World, m: number): void {
  if (todOf(m) !== hm(12)) return;
  const p = w.player,
    s = saatOf(w),
    { bed, wake } = p.routine;
  Object.assign(s, { d: dayOf(m), hi: 0, adim: 0, kal: 0, aktif: 0, efor: 0, su: 70, gecen: 0, x: p.x, y: p.y, ant: undefined, sarj: s.k ? 80 : 0 });
  if (s.yer === "ev" && s.f.sarjda) {
    s.yer = "bilek";
    delete s.f.sarjda;
    delete s.f.unuttu;
  }
  if (!takili(w)) return;
  s.uyku.push((wake - bed + DAY) % DAY);
  if (s.uyku.length > 7) s.uyku.shift();
  uyar(w, s, olc(w), m);
}
/** What a glass, a cup or a plate puts back. */
const SU: Record<string, number> = { su: 45, cay: 16, salep: 12, ayran: 26, corba: 22, meyve: 10, pmeyve: 12, yemek: 14, gozleme: 4, bira: 6, pho: 24, salata: 8 };
export const icti = (w: World, id: string, more = SU[id] ?? 0): void => {
  if (more) saatOf(w).su = clamp(saatOf(w).su + more);
};
export function saatMinute(w: World, m: number): void {
  const p = w.player,
    s = saatOf(w),
    tod = todOf(m),
    home = atHome(w);
  if (dayOf(m) !== s.d) Object.assign(s, { d: dayOf(m), hi: 0, adim: 0, kal: 0, aktif: 0 });
  // the way walked since a minute ago; a tram, a wheel or a night away is not walking
  const way = p.on === null && !p.ride && !p.held ? Math.hypot(p.x - s.x, p.y - s.y) : 0,
    steps = way > 0.05 && way < 9 ? way * ADIM : 0,
    want = p.sleepUntil > 0 && !p.held ? 0 : p.held ? (EFOR[p.held] ?? 4) : w.fight ? 88 : w.chase && p.on === null ? 86 : steps ? (p.run ? 74 : 22) : p.on !== null ? 9 : 2;
  s.x = p.x;
  s.y = p.y;
  s.efor = r2(s.efor + (want - s.efor) * (want > s.efor ? 0.34 : 0.13));
  if (steps && takili(w)) {
    s.adim = r2(s.adim + steps);
    s.kal = r2(s.kal + steps * 0.038);
  }
  if (takili(w) && s.efor > 45) {
    s.aktif++;
    s.kal = r2(s.kal + s.efor * 0.07);
  }
  // water: the body's own, whatever is on the wrist
  const hot = kavurucu(w, dayOf(m)) && tod >= hm(11) && tod < hm(17) && !venueAt(p.x, p.y);
  s.su = r2(clamp(s.su - 0.042 - s.efor * 0.0011 - (hot ? 0.07 : 0) - (p.body.alkol > 20 ? 0.03 : 0) + (home && !p.sleepUntil && s.su < 82 ? 0.9 : 0) + (p.held && s.su < 70 ? 0.25 : 0)));
  if (s.su < 22 && !p.sleepUntil && !p.held) {
    p.energy = Math.max(0, p.energy - 0.02);
    if (s.f.susuz !== s.d && kulagina(w, "Dilin damağına yapıştı. Bir su, bir çay, bir çeşme.")) s.f.susuz = s.d;
  }
  // the night lain down
  if (p.sleepUntil > 0 && !p.held) s.gecen++;
  else if (s.gecen && !p.sleepUntil) {
    // an hour or two on a sofa, or the end of the night one arrives on, is no night
    if (s.gecen > 150 && takili(w)) {
      s.uyku.push(s.gecen);
      if (s.uyku.length > 7) s.uyku.shift();
    }
    s.gecen = 0;
  }
  if (!s.k) return;
  // the battery, and the charger beside the bed
  if (s.yer === "bilek") s.sarj = Math.max(0, Math.round((s.sarj - 100 / (SAATLER[s.k as Kol].gun * DAY)) * 1e6) / 1e6);
  if (home && s.gece && s.yer === "bilek" && p.sleepUntil > 0 && s.sarj < 45) Object.assign(s, { yer: "ev", f: { ...s.f, sarjda: m } });
  if (s.yer === "ev" && s.f.sarjda) {
    s.sarj = Math.min(100, Math.round((s.sarj + 100 / 130) * 100) / 100);
    if (!home) {
      // out of the door without it, as one does
      if (!s.f.unuttu && !p.held && kulagina(w, "Bileğin hafif. Saat şarjda kaldı.")) s.f.unuttu = m;
    } else if (!p.sleepUntil && s.sarj >= 99 && (s.f.unuttu || hash(w.seed, dayOf(m), 7351) > 0.06)) {
      delete s.f.sarjda;
      delete s.f.unuttu;
      s.yer = "bilek";
    }
  }
  if (s.yer === "bilek" && s.sarj === 0 && s.f.bitti !== s.d) {
    s.f.bitti = s.d;
    say(w, m, "Şarj bitti. Ekran bir göz kırptı, karardı.");
  }
  if (!takili(w)) return;
  // a body at rest is looked at every ten minutes, one that is at something every minute
  if (tod % 10 && s.efor < 20 && !w.fight && !w.chase && !p.career.at) return;
  const o = olc(w);
  if (o.nabiz > s.hi) s.hi = o.nabiz;
  if (tod % 10 === 0) uyar(w, s, o, m);
  if (s.ant && m - s.ant.m >= 60) bitir(w, m);
  if (s.ant) {
    s.ant.sum += o.nabiz;
    s.ant.n++;
    if (o.nabiz >= o.bolge[0] && o.nabiz <= o.bolge[1] + 14) s.ant.zon++;
  }
}
/** A line on the wrist, kept in its list. */
function say(w: World, m: number, words: string): void {
  const s = saatOf(w);
  s.log.unshift({ m, text: words });
  if (s.log.length > 8) s.log.pop();
  kulagina(w, `Saatin titredi: ${words}`);
}
/** Not even, and a doctor should look: said once for each thing, days before the body says it itself. What it is, only a doctor says. */
function uyar(w: World, s: Saat, o: Olcum, m: number): void {
  const p = w.player,
    lvl = kademeOf(s),
    once = (k: string, gap: number): boolean => {
      if (m - (s.f[k] ?? -1e9) < gap) return false;
      s.f[k] = m;
      return true;
    };
  if (p.sleepUntil || p.held) return;
  if (lvl >= 2) for (const q of p.omur?.acik ?? []) if (q.adim === "isaret" && !q.n && ["kalp", "felc", "tansiyon", "seker"].includes(q.k) && m - q.m0 > DAY && once(`gor:${q.k}`, 200 * DAY)) {
    const words = q.k === "seker" ? "Nabzın gece boyu yüksek, uykun bölük. Ben teşhis koyamam; bir doktora görünün." : "Ritim düzensiz görünüyor. Ben teşhis koyamam; bir doktora görünün.";
    say(w, m, words);
    text(w, "saat", words, { kind: "saat", opts: [{ id: "git", label: "Yarın ilk iş doktora" }, { id: "gec", label: "Geçer" }], until: m + 12 * DAY });
    return;
  }
  if (lvl >= 3 && o.ates >= 38.4 && once("ates", 3 * DAY)) return say(w, m, `Ateş ${String(o.ates).replace(".", ",")}. Dinlenin; düşmezse doktora görünün.`);
  if (lvl >= 2 && o.oksijen <= 90 && once("oksijen", 2 * DAY)) return say(w, m, `Oksijen %${o.oksijen}. Pencere açın; geçmezse doktora görünün.`);
  if (o.nabiz >= o.tavan * 0.92 && once("sinir", 6 * 60)) return say(w, m, `Nabız ${o.nabiz}. Biraz soluklanın.`);
  const visit = visits(w).find((q) => m >= q.m - DAY);
  if (visit && todOf(m) >= hm(9) && once(`kontrol:${visit.k}`, 20 * DAY)) return say(w, m, `Kontrol günü: ${visit.name.toLocaleLowerCase("tr")}, Köşe Han.`);
}

// ---- a fall, and the number it knows ------------------------------------------------------------------------------------------------------------------------------
const DUSER = new Set<Cause>(["kalp", "felc", "tansiyon", "seker", "zaturre", "bicak", "silah", "husumet", "tayfa", "tefeci", "soz", "doz", "karisim", "ara", "nobet", "alkollu", "uykusuz", "kask", "kemer", "kovalamaca", "yaya", "is", "dusme", "sicak"]);
/** Whether it would ring by itself. */
export const arar = (w: World, k: Cause): boolean => takili(w) && kademeOf(w.player.saat!) >= 3 && DUSER.has(k);
/** What it leaves in a file, for whoever wore it there: a pulse, and how much surer it makes the paper. One with a compass knows the street as well. */
export function iz(w: World): { nabiz: number; pay: number } | null {
  if (!takili(w)) return null;
  const s = w.player.saat!,
    m = minuteOf(w),
    { nabiz } = olc(w);
  s.f.iz = (s.f.iz ?? 0) + 1;
  s.log.unshift({ m, text: `Nabız ${nabiz}${kademeOf(s) >= 2 ? ", konum kaydedildi" : ""}.` });
  if (s.log.length > 8) s.log.pop();
  return { nabiz, pay: kademeOf(s) >= 2 ? 0.08 : 0.03 };
}
const gitti = (s: Saat): string => {
  const what = SAATLER[s.k as Kol].ad;
  Object.assign(s, { k: "", yer: "bilek", sarj: 0, ant: undefined });
  delete s.f.sarjda;
  delete s.f.unuttu;
  return what;
};
/** Whoever takes a wallet takes this too, if it is worth taking. Returns the words for it, or "". */
export function calinir(w: World): string {
  const s = w.player.saat;
  if (!s?.k || s.yer === "ev" || (s.k === "bant" && hash(w.seed, dayOf(minuteOf(w)), 7353) < 0.5)) return "";
  return `${gitti(s)} da bileğinden gitti.`;
}
/** And whoever comes in at night takes the one on the charger; the plain one is left where it is. */
export function evdenGider(w: World): string {
  const s = w.player.saat;
  return s?.k && s.yer === "ev" && s.k !== "bant" ? gitti(s) : "";
}
// ---- a word from it, answered ------------------------------------------------------------------------------------------------------------------------------------
/** So many days what it has written down is worth showing to a doctor. */
const KAYIT = 45;
/** Whether one has said one would have it looked at, and has not been yet. */
export const kayitVar = (w: World): boolean => {
  const d = w.player.saat?.f.hekime;
  return d !== undefined && dayOf(minuteOf(w)) - d <= KAYIT;
};
/** It has been looked at. */
export const kayitBakildi = (w: World): void => void delete w.player.saat?.f.hekime;
export function saatAnswer(w: World, id: string): string {
  if (id !== "git") return "Geçtin. O geçmedi; ölçmeye devam ediyor.";
  saatOf(w).f.hekime = dayOf(minuteOf(w));
  return "Kayıt hazır. Köşe Han, giriş kat; hafta içi 09:00'dan sonra. Doktor neye bakacağını bilecek.";
}

// ---- pressed ---------------------------------------------------------------------------------------------------------------------------------------------------
function bitir(w: World, m: number): string {
  const p = w.player,
    s = saatOf(w),
    a = s.ant;
  if (!a) return "";
  s.ant = undefined;
  const min = Math.max(1, m - a.m),
    mean = a.n ? Math.round(a.sum / a.n) : 0,
    good = a.zon >= 8 && p.done.idmanSaat !== dayOf(m);
  if (good) {
    p.done.idmanSaat = dayOf(m);
    bump(p, "guc", 0.5);
    bump(p, "moral", 1.5);
    train(w, "beden", 4);
  }
  const said = `${min} dakika, ${Math.max(0, Math.round(s.adim - a.adim))} adım, ortalama nabız ${mean || "ölçülmedi"}.${good ? ` ${a.zon} dakikası işe yarayan yerde; yarın baldırların söyler.` : a.n ? " Nabız yerini bulmadı; bir dahakine biraz daha hızlı, biraz daha uzun." : ""}`;
  s.log.unshift({ m, text: said });
  return said;
}
/** Everything a finger on it can do. Returns what comes of it. */
export function saatAct(w: World, id: string): string {
  const p = w.player,
    s = saatOf(w),
    m = minuteOf(w),
    home = atHome(w),
    [verb, arg] = id.split(":");
  if (verb === "tak") {
    if (!s.k) return "Takacak bir şey yok.";
    if (s.yer === "ev" && !home) return "Evde duruyor.";
    s.yer = "bilek";
    delete s.f.sarjda;
    delete s.f.unuttu;
    return s.sarj > 0 ? "Taktın. Bir an seni aradı, buldu; tik, tik." : "Taktın. Ekran kapkara; bir şarj istiyor.";
  }
  if (verb === "cikar") {
    if (s.yer !== "bilek") return "Bileğinde değil.";
    s.yer = home ? "ev" : "cep";
    s.ant = undefined;
    return home ? "Çıkardın, masaya koydun. Bileğinde beyaz bir iz kaldı." : "Kapattın, cebine koydun. Artık ne sen onu biliyorsun ne o seni.";
  }
  if (verb === "sarj") {
    if (!home) return "Şarj aleti evde.";
    if (!s.k) return "Şarj edecek bir şey yok.";
    Object.assign(s, { yer: "ev" });
    s.f.sarjda = m;
    return `Şarja taktın; %${Math.round(s.sarj)}. İki saate dolar.`;
  }
  if (verb === "gece") {
    s.gece = !s.gece;
    return s.gece ? "Azalınca geceleri kendisi şarja gider; o gece uykunu ölçmez." : "Geceleri de bileğinde. Şarjını sen düşün.";
  }
  if (verb === "kayis") {
    if (!KAYISLAR[arg] || s.kayis === arg || !s.k) return "";
    if (!fromPurse(w, KAYIS, "saat")) return "Kayış parası çıkmadı.";
    s.kayis = arg;
    bump(p, "moral", 0.8);
    return `${KAYISLAR[arg].ad} kayış. Saat aynı saat; bilek başka bilek.`;
  }
  if (verb === "nefes") {
    if (s.nefes > m) return "Daha yeni soluklandın. Bırak biraz kendi kendine olsun.";
    s.nefes = m + 40;
    const first = s.f.nefesGun !== s.d;
    if (first) Object.assign(s.f, { nefesGun: s.d, nefesN: 0 });
    s.f.nefesN = (s.f.nefesN ?? 0) + 1;
    if (s.f.nefesN <= 3) bump(p, "moral", 1.6);
    unwind(p, dayOf(m));
    return `Al, tut, ver. Üç tur. Nabız ${olc(w).nabiz}.`;
  }
  if (verb === "idman") {
    if (!takili(w)) return sessiz(w);
    if (s.ant) return bitir(w, m);
    s.ant = { m, adim: s.adim, sum: 0, n: 0, zon: 0 };
    return "Başladı. Koş; o sayar.";
  }
  if (verb === "elden") {
    // up on Elden with it: from here on it is one of the things one has to sell (sim/money/trade.ts)
    const i = Number(arg),
      k = s.cekmece[i] as Kol | undefined,
      e = p.elden;
    if (!k || !home) return home ? "" : "Çekmece evde.";
    if (kept(e) + 1 > roomFor(w)) return "Satılacakların rafı dolu; önce biri gitsin.";
    s.cekmece.splice(i, 1);
    e.items.push({ id: e.next++, k: `kol${k}`, paid: 0, cond: 74 + Math.floor(hash(w.seed, dayOf(m), 7357) * 20), flaw: false, known: true, fixed: true, ask: 0, since: m });
    return `${SAATLER[k].ad} Elden'deki eşyalarının arasında. Fiyatını telefondan koyarsın.`;
  }
  if (verb === "degis") {
    // one from the drawer for the one on the wrist
    const i = Number(arg),
      k = s.cekmece[i] as Kol | undefined;
    if (!k || !home) return home ? "" : "Çekmece evde.";
    s.cekmece.splice(i, 1);
    if (s.k) s.cekmece.push(s.k);
    Object.assign(s, { k, yer: "bilek", sarj: 60 });
    return `${SAATLER[k].ad} bileğinde.`;
  }
  return "";
}
/** The bench under the stairs of the arcade: new ones, straps, and what he gives for an old one. */
export function saatciView(w: World): Sheet {
  const p = w.player,
    s = saatOf(w),
    m = minuteOf(w),
    open = todOf(m) >= hm(10) && todOf(m) < hm(19) && dowOf(m) !== 6;
  return {
    title: "Saatçi Nubar", sub: "Sahaf Pasajı, merdiven altı. Pazar hariç 10:00–19:00. Bir gözünde büyüteç, öbüründe siz.",
    lines: [["Bileğinde", s.k ? `${SAATLER[s.k as Kol].ad}, ${KAYISLAR[s.kayis]?.ad.toLocaleLowerCase("tr") ?? "siyah"} kayış` : "bir şey yok"], ["Cebinde", tl(p.money)], ["Bankada", tl(p.fin.bank)]],
    closed: open ? undefined : "Kapalı; içeride kırk saat birden vuruyor",
    groups: !open ? [] : [
      { title: "Yeni", note: "Eskisi çekmeceye gider; istersen Elden'e koyarsın.", actions: (Object.keys(SAATLER) as Kol[]).map((k) => ({ id: `al:${k}`, label: `${SAATLER[k].ad} · ${tl(SAATLER[k].fiyat)}`, not: SAATLER[k].not, ...(s.k === k ? { off: "bileğinde" } : p.money + p.fin.bank < SAATLER[k].fiyat ? { off: "yetmiyor" } : {}) })) },
      { title: "Kayış", note: `Her biri ${tl(KAYIS)}. Takması bedava.`, actions: Object.keys(KAYISLAR).map((k) => ({ id: `kayis:${k}`, label: KAYISLAR[k].ad, ...(s.kayis === k ? { off: "takılı" } : !s.k ? { off: "saatin yok" } : p.money + p.fin.bank < KAYIS ? { off: "yetmiyor" } : {}) })) },
    ],
  };
}
export function saatciAct(w: World, id: string): string {
  const v = saatciView(w),
    s = saatOf(w),
    [verb, k] = id.split(":");
  if (v.closed) return "Kapalı.";
  const a = v.groups.flatMap((g) => g.actions).find((q) => q.id === id);
  if (!a || a.off) return a?.off ?? "";
  if (verb === "kayis") return saatAct(w, id);
  const q = SAATLER[k as Kol];
  if (!q || !fromPurse(w, q.fiyat, "saat")) return "Yetmiyor.";
  if (s.k) s.cekmece.push(s.k);
  Object.assign(s, { k, yer: "bilek", sarj: 100 });
  delete s.f.sarjda;
  w.player.done.saat = (w.player.done.saat ?? 0) + 1;
  return `"Bu artık sizin nabzınız," dedi Nubar, taktı, kulağını dayadı. Çalışıyor. İkiniz de.`;
}
/** The page on one's own span: what the table says, what one has made of it. */
export function omurSatir(w: World): { ben: number; herkes: number; eksi: string[]; arti: string[] } {
  const k = kalan(w),
    a = agirlik(w);
  return { ...k, eksi: a.eksi.map(([q]) => q), arti: a.arti.map(([q]) => q) };
}
export const saatTarih = (m: number): string => `${dateText(m, false)} ${clockText(m)}`;
