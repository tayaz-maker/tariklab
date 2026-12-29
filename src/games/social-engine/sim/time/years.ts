// "Seneye geç". The first month of the year is lived, every step of it (sim/time/pass.ts); the other eleven are told. The calendar still goes
// through every one of its days, and whatever has a day in it (rent, wages, instalments, a tenant, a birth, a birthday, a report, a box of
// pills, a tooth, a parent on the telephone) happens on that day by its own rules. What is not walked is what one walks for: the errands
// and the meals are put down as they were in the month that was lived, the neighbours stay as they were left, and nobody sets off for
// anywhere. Of all that comes up, the few things that are nobody else's to answer are asked; the rest is answered as a calm person would,
// and some of it is told afterwards.
import { burasi, semtiOf } from "../yer.ts";
import type { Attr, Shop, World } from "../../core/types.ts";
import { DAY, TPM, dateOf, dayOf, hm, minuteOf, todOf } from "../../core/time.ts";
import { hash } from "../../core/rng.ts";
import { r2, tl } from "../../core/money.ts";
import type { Pass, Stop } from "./pass.ts";
import { moneyStop } from "./pass.ts";
import { affairs, watch } from "./routine.ts";
import { ageOf, momentAct, momentView, ownToAnswer, quietWay, risesOnPaper, shiftOnPaper } from "../work/career.ts";
import { asBefore } from "./days.ts";
import { lessonOnPaper } from "../work/school.ts";
import { rentMinute } from "../player.ts";
import { shopOnPaper } from "../work/shop.ts";
import { paperMinute } from "../engine.ts";
import { callOff } from "./agenda.ts";
import { ATTRS, learnt, quick, train } from "../rpg.ts";
import { topHealth } from "../body/age.ts";
import { habitYear } from "../body/habit.ts";
import { fameYear } from "../street/fame.ts";
import { quarterYear } from "../street/quarter.ts";
import { vefaYear } from "../family/vefa.ts";
import { bump } from "../stats.ts";
import { able, spend } from "../money/purse.ts";

/** So many days are told, after the month that is lived. */
export const TOLD = 335;
/** What one goes out for, by its heading: put down day by day as it went in the month that was lived. */
const OWN = ["emanet", "paket", "vardiya", "balık", "pazar", "tavla", "yemek", "kahve", "ikram", "spor", "temizlik", "evden iş"];
export type Paper = {
  /** From which minute on it is only told of. */
  from: number;
  on: boolean;
  /** Lira a day under each heading, and how many days of the month saw work, sport, company and an evening with a child. */
  day: [string, number][];
  work: number;
  sport: number;
  kids: number;
  /** What a day taught, and what it did between the player and each of the neighbours. */
  taught: [Attr, number][];
  warm: [string, number][];
  /** The days of trade of that month, if there is a shop. */
  shop: Shop["log"];
  asked: number;
  /** What was answered without being asked about, worth a sentence later. */
  said: { m: number; text: string; w: number }[];
};
export const paperFor = (from: number): Paper => ({ from, on: false, day: [], work: 0, sport: 0, kids: 0, taught: [], warm: [], shop: [], asked: 0, said: [] });

const AWAY = new Set(["asker", "cezaevi", "tutuklu", "nezaret", "hastane", "memleket", "uzak"]);
/** Carried off somewhere: that is lived to its end, whatever year it is. */
export const carried = (held: string | null): boolean => AWAY.has(held ?? "");
/** Why a year cannot be let go by at once, or "". */
export function yearWhy(w: World): string {
  const p = w.player,
    m = minuteOf(w),
    l = p.law;
  if (AWAY.has(p.held ?? "")) return "Şu an kendi gününün sahibi değilsin.";
  if (l.trial || l.charges.length || l.heat >= 25) return "Peşinde dosyalar var; bir yıl başını çeviremezsin.";
  if (p.crew.hands.length) return "Adamların var. Bir yıl haber almazsan köşe de kalmaz, adam da.";
  if (p.nizam?.orgut) return "Başkasının ocağında oturuyorsun; orada bir yıl kaybolunmaz.";
  if (p.nizam?.temiz) return "Perşembelerin bitmedi. O sekiz hafta tek tek yaşanır.";
  if (p.nizam?.cuma) return "Cuma çıkışı avluda bekleneceksin; bir yıl sonra o avluda kimse kalmaz.";
  if (p.nizam?.husum.length || p.nizam?.masa) return p.nizam.masa ? "Bir masada yerin ayrıldı; önce o akşam." : "Ortada bir husumet var; önce o kapansın.";
  const huy = habitYear(w);
  if (huy) return huy;
  const un = fameYear(w) || quarterYear(w) || vefaYear(w);
  if (un) return un;
  if (p.fin.icra) return "Kapıda icra var; önce onu çöz.";
  if (p.golge?.sabri) return "Faizciye borcun var; Sabri bir ay bile beklemez.";
  if (p.golge?.rehin.length) return "Münir'de emanetin duruyor; bir ay bekler, bir yıl beklemez.";
  if (p.golge?.depo) return "Köprünün altında deponda işin var; bir yıl bakılmayan kapının kilidi değişir.";
  if (p.rent.owed) return "Kira borcun duruyor; önce onu öde.";
  if (p.service.st === "sevk" || p.service.st === "cagri" || (p.service.st === "tecil" && p.service.due < m + 370 * DAY) || (p.service.st === "" && p.service.due && p.service.due < m + 370 * DAY)) return "Bu yıl askerlik var; önce o.";
  if (p.love.plan) return "Düğün defteri açık. Önce düğün.";
  if (p.care?.son) return "Doktorun dediği bir mevsimdi. Bu yılı günleriyle yaşa.";
  if (Object.values(p.body.dep).some((v) => v >= 60)) return "Bedenin bir yılı bekleyecek hâlde değil.";
  // whoever has a wage or a pension that covers the roof gets by from one month to the next; anybody else needs a month in hand
  const steady = Math.max(p.career.job?.pay ?? 0, p.career.pension ?? 0) > p.home.rent * 1.15;
  if (p.money + p.fin.bank < (steady ? 250 : p.home.rent + 400)) return steady ? "Cebinde haftayı çıkaracak para yok; yıl hiç çıkmaz." : "Kenarda bir aylık para yok; yıl önce cebini bitirir.";
  return "";
}

/** The month is over; what it was like is what the rest of the year is made of. */
function begin(w: World, y: Paper, pass: Pass): void {
  const p = w.player,
    m = minuteOf(w),
    days = Math.max(7, Math.round((m - pass.from) / DAY));
  y.on = true;
  y.day = OWN.filter((k) => Math.abs(pass.purse[k] ?? 0) >= 1).map((k) => [k, pass.purse[k] / days]);
  y.work = (pass.days.is?.length ?? 0) / days;
  y.sport = (pass.days.spor?.length ?? 0) / days;
  y.kids = Math.min(1, ((p.done.cocukla ?? 0) - (pass.start.done.cocukla ?? 0)) / days);
  y.taught = ATTRS.map((a): [Attr, number] => [a, ((learnt(p, a) - (pass.start.learnt[a] ?? 0)) / days / quick(p)) * (p.career.job ? 0.5 : 0.9)]).filter(([, v]) => v > 0.05);
  y.warm = w.npcs.map((n): [string, number] => [n.id, ((n.rel.player ?? 0) - (pass.start.rel[n.id] ?? 0)) / days]).filter(([, v]) => v > 0.01);
  // whoever lives in the same streets and was not run into in those weeks is run into in the rest of the year, though not as often as the others
  const orta = y.warm.reduce((t, [, v]) => t + v, 0) / Math.max(1, y.warm.length);
  for (const n of w.npcs) if (n.hidden !== "away" && (n.rel.player ?? 0) >= 0 && semtiOf(n) === burasi(w) && !y.warm.some(([id]) => id === n.id)) y.warm.push([n.id, orta * 0.15]);
  y.shop = structuredClone((p.shop?.log ?? []).filter((q) => q.d >= dayOf(pass.from)));
  for (const q of [...p.phone.meets]) callOff(w, q.who);
  p.phone.gig = null;
  p.errand = null;
  w.convo = null;
  w.chats = [];
  w.paper = m;
  Object.assign(p, { seat: null, on: null, mx: 0, my: 0, moving: false });
}
/** Five minutes of it. */
export function paperStep(w: World, y: Paper, pass: Pass): void {
  if (!y.on) begin(w, y, pass);
  const p = w.player;
  w.tick += 5 * TPM - (w.tick % (5 * TPM));
  const m = minuteOf(w),
    tod = todOf(m),
    day = dayOf(m);
  Object.assign(p, { hunger: 22, energy: Math.min(82, p.care?.night ?? 82), sleepUntil: 0, cold: 0 });
  // whatever would have taken an hour has taken it; whoever has been carried off comes back to the days themselves
  if (p.held && !AWAY.has(p.held)) p.held = null;
  if (p.held) return;
  paperMinute(w, m);
  rentMinute(w, m);
  if (tod === hm(10) || tod === hm(17)) affairs(w, m);
  if (tod === hm(5)) shiftOnPaper(w);
  if (tod === hm(18) && !p.career.at) risesOnPaper(w);
  if (!p.career.at) lessonOnPaper(w, m);
  shopOnPaper(w, m, y.shop);
  if (tod === hm(21)) {
    for (const [k, v] of y.day) {
      const by = r2(v * (0.8 + hash(w.seed, day, 6101 + OWN.indexOf(k)) * 0.4));
      if (by > 0) {
        p.money = r2(p.money + by);
        watch.purse?.(k, by);
      } else {
        // No borrowing on the player's behalf. Record only what actually left the purse.
        const paid = spend(p, Math.min(-by, able(p)), "", "cash");
        if (paid) watch.purse?.(k, -paid);
      }
    }
    // nobody carries a year about in their pocket
    if (p.money > 600 && !p.fin.icra) {
      p.fin.bank = r2(p.fin.bank + p.money - 150);
      p.money = 150;
    }
    if (hash(w.seed, day, 6111) < y.work) {
      (pass.days.is ??= []).push(day);
    }
    if (hash(w.seed, day, 6112) < y.sport) (pass.days.spor ??= []).push(day);
    for (const [a, v] of y.taught) train(w, a, v);
    // the closer two people are, the less a glass of tea adds
    for (const [id, v] of y.warm) {
      const n = w.npcs.find((q) => q.id === id);
      if (n) n.rel.player = Math.min(100, (n.rel.player ?? 0) + v * Math.max(0, 1 - (n.rel.player ?? 0) / 100));
    }
    if (p.stats.saglik < topHealth(ageOf(w)) - 4) bump(p, "saglik", 0.5);
    p.done.restDay = day;
    p.house.dirt = Math.min(p.house.dirt ?? 0, 30);
    const love = p.love.who ? p.met[p.love.who] : undefined;
    if (love) love.day = day;
    if (hash(w.seed, day, 6113) < y.kids) for (const k of p.love.kids) k.f.gun = day;
  }
}

const HEAVY = new Set(["son", "kavga", "polis", "hastane", "mahkeme", "asker", "ev", "isten", "borc", "okul", "hal"]);
/** Of what has come up in these five minutes, what is put to the player; the rest is dealt with here. */
export function sift(w: World, y: Paper, stops: Stop[]): Stop[] {
  const p = w.player,
    at = p.career.at,
    m = minuteOf(w),
    // a letter that only names the day of an examination can stay in the telephone: the examination itself is asked about
    out = stops.filter((s) => !s.ask && HEAVY.has(s.k) && !(s.k === "okul" && /Sınavın /.test(s.text)));
  // the last lira has been spent: the days are lived again from here
  if (p.money + p.fin.bank < 5 && !out.length) out.push({ k: "hal", m, text: `Paran bitti: ${tl(p.money + p.fin.bank)}. Yılın gerisi böyle geçmez.` });
  if (!at) return out;
  const own = at.k === "sinav" || at.k === "terfi" || at.k === "zam" || (ownToAnswer(at) && !(at.k === "takvim" && asBefore(w, at.id))),
    // a seat at the gold day is offered once in more than a year, so it goes before the rest of the small things
    seat = at.k === "para" && at.id === "gun",
    // of those, one in a while: more would be the year itself
    some = y.asked < 5 && !p.routine.quiet.includes(seat ? "para" : at.k === "takvim" ? "takvim" : "aile") && (seat || (m - y.from > (y.asked + 1) * 48 * DAY && hash(w.seed, dayOf(m), 6121) < 0.4));
  if (own || some) {
    if (!own) y.asked++;
    const v = momentView(w);
    if (v) return [...out, { k: at.k === "can" ? "can" : at.k === "sinav" ? "okul" : at.k === "terfi" || at.k === "zam" ? "is" : at.k === "kiraci" || at.k === "kapi" ? "mulk" : at.k === "takvim" ? "davet" : at.k === "para" ? moneyStop(at.id) : "aile", m, text: v.text, ask: true }];
  }
  const v = momentView(w),
    said = momentAct(w, quietWay(w));
  if (v && said) y.said.push({ m, text: v.text, w: at.id === "mahalle" ? 6 : at.k === "para" ? 5 : at.k === "takvim" ? (at.id === "hesap" ? 0 : 2) : at.id === "cocuk" ? 3 : at.id === "ara" || at.id === "es" ? 2 : 1 });
  if (y.said.length > 60) y.said.splice(0, 20);
  return out;
}
/** Two things of the year that nobody was asked about, for the telling: a month, and what came up in it. Whoever has died or moved away comes before any sum. */
export function ofTheYear(w: World, y: Paper): string[] {
  const names = ["Ocakta", "Şubatta", "Martta", "Nisanda", "Mayısta", "Haziranda", "Temmuzda", "Ağustosta", "Eylülde", "Ekimde", "Kasımda", "Aralıkta"],
    list = [...y.said].sort((a, b) => b.w - a.w || hash(w.seed, a.m, 6131) - hash(w.seed, b.m, 6131)).slice(0, 2).sort((a, b) => a.m - b.m);
  return list.map((q) => `${names[dateOf(q.m).mo - 1]}: ${q.text}`);
}
