// What one wants, and what one would rather not meet. The large thing is measured by what the life itself already counts; the small ones come by
// themselves, out of one's nature and of what one feels, and are noticed when they have come about, whoever brought them about. A fear is born on a day
// that hurt, is there when one comes near, and goes when it has been walked up to. No dice are thrown for what comes up: the date and the seed decide.
import type { Career, Heves, Npc, Player, World } from "../../core/types.ts";
import { DAY, dateOf, dayOf, hm, minuteOf, todOf } from "../../core/time.ts";
import { priced, tl } from "../../core/money.ts";
import { venueAt } from "../../world/district.ts";
import { isWinter } from "../../core/season.ts";
import { hash, hashStr } from "../../core/rng.ts";
import { AMACLAR, BIRAKIR, HUYLAR, ISTEKLER, KORKULAR, OLDU, type Amac, type Istek, type Korku } from "../../world/body/heves.ts";
import type { View } from "../work/career.ts";
import { chanceOf } from "../people/story.ts";
import { duy, halOf } from "./duygu.ts";
import { atHome } from "../family/house.ts";
import { hasTrait, train } from "../rpg.ts";
import { bump } from "../stats.ts";
import { visible } from "../people/npc.ts";
import { present } from "../family/household.ts";
import { hasNumber } from "../phone.ts";
import { VEHICLES, rideOf } from "../street/wheels.ts";

type At = NonNullable<Career["at"]>;
const clamp = (v: number, a: number, b: number): number => Math.max(a, Math.min(b, v));
export const emptyHeves = (): Heves => ({ amac: null, bitti: [], l: [], kork: {}, n: 0, huy: [], hak: 0, next: 0, f: {} });
export const hevesOf = (w: World): Heves => (w.player.heves ??= emptyHeves());
export const huyVar = (p: Player, id: string): boolean => !!p.heves?.huy.includes(id);
const amacDef = (id: string): Amac => AMACLAR.find((a) => a.id === id)!;
const istekDef = (id: string): Istek => ISTEKLER.find((a) => a.id === id)!;
const korkuDef = (id: string): Korku => KORKULAR.find((a) => a.id === id)!;
const friends = (w: World, from = 20): Npc[] => w.npcs.filter((n) => (n.rel.player ?? 0) >= from);

// ---- the large one ------------------------------------------------------------------------------------------------------------------------------------------
const emek = (p: Player): number => Object.values(p.mah?.emek ?? {}).reduce((s, x) => s + (x?.n ?? 0), 0);
const hobi = (p: Player): number => Math.max(0, ...Object.values(p.hobi?.k ?? {}).map((x) => x.lv));
/** Whether a step of it is there. */
function varildi(w: World, id: string, st: number): boolean {
  const p = w.player,
    d = p.done,
    h = p.heves!,
    v = (k: string): number => d[k] ?? 0,
    cash = p.money + p.fin.bank + (p.fin.deposit?.amount ?? 0);
  switch (`${id}${st}`) {
    case "kepenk0": return v("mesai") >= 20 || v("errand") >= 12;
    case "kepenk1": return cash >= 5000;
    case "kepenk2": return !!p.shop || !!d.bizOpened;
    case "kepenk3": return v("bizProfit") >= 3;
    case "sofra0": return friends(w).length >= 5;
    case "sofra1": return p.love.stage >= 2;
    case "sofra2": return p.love.stage >= 4;
    case "sofra3": return v("guest") >= 3 || p.love.kids.length > 0;
    case "agabey0": return p.stats.itibar >= 30;
    case "agabey1": return v("wish") >= 3;
    case "agabey2": return friends(w).length >= 12;
    case "agabey3": return p.stats.itibar >= 70;
    case "alkis0": return (p.hobi?.k.muzik?.lv ?? 0) >= 2;
    case "alkis1": return (p.hobi?.f.sokak ?? 0) >= 10;
    case "alkis2": return (p.hobi?.f.sarki ?? 0) >= 1;
    case "alkis3": return (p.hobi?.f.alkis ?? 0) >= 50;
    case "sakin0": return (h.f.temiz ?? 0) >= 30;
    case "sakin1": return p.rent.owed === 0 && !(p.bills?.due ?? []).some((b) => b.by < minuteOf(w)) && cash >= 2000;
    case "sakin2": return (h.f.dinlen ?? 0) >= 40;
    case "sakin3": return (h.f.sabah ?? 0) >= 90;
    case "deniz0": return v("furnished") >= 3;
    case "deniz1": return cash >= 15000;
    case "deniz2": return p.home.tier === 2 || p.home.tier === 3;
    case "deniz3": return p.home.kind === "mulk";
    case "usta0": return hobi(p) >= 2;
    case "usta1": return (p.hobi?.f.eser ?? 0) >= 5;
    case "usta2": return hobi(p) >= 4;
    case "usta3": return (p.hobi?.f.belge ?? 0) >= 1 || v("mended") + v("onardi") >= 10;
    case "kitap0": return v("kitap") >= 3;
    case "kitap1": return !!p.school.at || p.school.docs.length > 1;
    case "kitap2": return v("kitap") >= 10;
    case "kitap3": return v("diploma") >= 1;
    case "masabasi0": return p.law.racon >= 28;
    case "masabasi1": return p.crew.hands.length >= 3;
    case "masabasi2": return Object.values(w.turf).filter((t) => t.who === "sen").length >= 2;
    case "masabasi3": return p.law.racon >= 68;
    case "yanisici0": return v("treat") + v("dert") >= 10;
    case "yanisici1": return emek(p) >= 6;
    case "yanisici2": return v("wish") >= 5;
    default: return emek(p) >= 20;
  }
}
/** Three that suit what this life has been about so far, the likeliest first. */
export function uygunlar(w: World): Amac[] {
  const p = w.player,
    h = hevesOf(w),
    nature: Record<string, string[]> = { kepenk: ["tutumlu", "kurnaz"], sofra: ["comert", "dilbaz"], agabey: ["comert", "mahalleli"], alkis: ["dilbaz"], sakin: ["sabirli"], deniz: ["tutumlu"], usta: ["sabirli"], kitap: ["okumus"], masabasi: ["kavgaci", "kurnaz"], yanisici: ["comert"] };
  return AMACLAR.filter((a) => !h.bitti.includes(a.id) && !varildi(w, a.id, 3))
    .map((a) => ({ a, v: [0, 1, 2].filter((i) => varildi(w, a.id, i)).length * 1.4 + (p.rpg.attr[a.attr] - 3) * 0.35 + (nature[a.id] ?? []).filter((t) => hasTrait(p, t)).length * 1.6 - (a.id === "masabasi" && p.law.racon < 12 ? 2.5 : 0) + hash(w.seed, hashStr(a.id), 9801) * 1.6 }))
    .sort((x, y) => y.v - x.v)
    .slice(0, 3)
    .map((q) => q.a);
}
export function amacSec(w: World, id: string): string {
  const h = hevesOf(w),
    m = minuteOf(w),
    a = AMACLAR.find((q) => q.id === id);
  if (!a || h.bitti.includes(id)) return "Olmaz.";
  if (h.amac && m - h.amac.m < 60 * DAY && (h.f.degis ?? 0) >= 1) return "Daha yeni karar verdin. İnsan istediğini altmış günde bir değiştirir; daha sık değişiyorsa istek değildir.";
  if (h.amac) h.f.degis = (h.f.degis ?? 0) + 1;
  h.amac = { id, m, st: 0 };
  w.player.done.amac = (w.player.done.amac ?? 0) + 1;
  return `${a.ad}. ${a.soz}`;
}
export const amacAdim = (w: World): { a: Amac; st: number; next: string } | null => {
  const g = w.player.heves?.amac;
  return g ? { a: amacDef(g.id), st: g.st, next: amacDef(g.id).adim[g.st]?.[0] ?? "" } : null;
};

// ---- the small ones -----------------------------------------------------------------------------------------------------------------------------------------
const sac = (p: Player): number => p.look.hair * 100 + p.look.style;
/** Where the counter of one of them stands. */
function olcu(w: World, id: string, ad = ""): number {
  const p = w.player,
    d = p.done,
    h = p.heves!,
    felt = p.duygu?.f ?? {},
    v = (k: string): number => d[k] ?? 0;
  switch (id) {
    case "cay": return v("treat");
    case "balik": return h.f.balik ?? 0;
    case "deniz": return v("deniz");
    case "bank": return felt["n:gunbatti"] ?? 0;
    case "sayfa": return v("kitapPage");
    case "tavla": return v("tavlaDay") * 10 + v("tavlaN");
    case "saha": return v("halisaha");
    case "hamam": return v("hamam");
    case "kedi": return v("purrs");
    case "kopek": return v("kopek");
    case "laf": case "bulus": return p.met[ad]?.n ?? 0;
    case "anne": return v("anneara");
    case "misafir": return v("guest");
    case "pisir": return v("cooked");
    case "disari": return h.f.disari ?? 0;
    case "giysi": return v("clothes");
    case "esya": return v("furnished");
    case "tramvay": return v("bindi");
    case "bolluk": return Math.floor(p.money + p.fin.bank);
    case "idman": return v("idman");
    case "sinirli": return v("yendi");
    case "dua": return v("prayed");
    case "berber": return h.f.sac ?? 0;
    case "yagmur": return felt["n:yagmurda"] ?? 0;
    case "agac": return v("agacDay") * 10 + v("agacN");
    case "hediye": return v("hediye");
    case "dans": return felt["n:dans"] ?? 0;
    case "hobi": return p.hobi?.f.saat ?? 0;
    case "tabak": return p.mutfak?.f[`t:${ad}`] ?? 0;
    case "derman": return v("wish");
    case "ozur": return Math.round((w.npcs.find((n) => n.id === ad)?.rel.player ?? 0) * 10) / 10;
    case "uyku": return felt["n:uykunaldin"] ?? 0;
    case "kule": return h.f.kule ?? 0;
    case "motor": return h.f.motor ?? 0;
    case "gece": return v("gezi");
    case "odunc": return v("odunc");
    case "elden": return v("elden");
    case "bilek": return v("bilek");
    case "masa": return v("bilardo") + v("bilardoCalis");
    case "tenis": return v("tenis");
    case "kare": return v("kare");
    case "cumle": return p.hobi?.f["t:yazi"] ?? 0;
    case "kus": return v("kus");
    case "pota": return v("sut");
    case "kar": return v("kardan") + v("kartopu") + v("kizak");
    case "luna": return v("luna");
    case "cimen": return v("piknik");
    case "yol": return v("yol");
    case "deste": return v("gazete");
    case "cekcek": return v("cekcek");
    case "el": return v("yardim");
    default: return h.f.borcsuz ?? 0;
  }
}
/** Whether it could come up today at all: nobody wishes for the sea in February. */
function olur(w: World, i: Istek, m: number): { ad?: string; n?: number; b?: number } | null {
  const p = w.player,
    mo = dateOf(m).mo,
    who = (from: number, to = 101, phone = false): string | undefined => {
      const l = w.npcs.filter((n) => n.hidden !== "away" && p.met[n.id] && (n.rel.player ?? 0) >= from && (n.rel.player ?? 0) < to && (!phone || hasNumber(w, n.id)));
      return l[Math.floor(hash(w.seed, dayOf(m), hashStr(i.id)) * l.length)]?.id;
    },
    named = (id?: string): { ad: string } | null => (id ? { ad: id } : null);
  switch (i.id) {
    case "deniz": return mo >= 6 && mo <= 9 ? {} : null;
    case "bank": case "yagmur": return mo >= 4 && mo <= 11 ? {} : null;
    case "sayfa": return { n: 3 };
    case "saha": return p.stats.saglik >= 45 && p.bio.age < 62 ? {} : null;
    case "kopek": return w.dogs?.length ? {} : null;
    case "laf": return named(who(8));
    case "bulus": return ((q) => (q ? { ad: q, n: 3 } : null))(who(24, 101, true));
    case "anne": return p.family?.kin.some((k) => k.id === "anne" && k.alive) ? {} : null;
    case "misafir": return friends(w, 25).length >= 2 ? {} : null;
    case "giysi": return p.money + p.fin.bank >= 150 ? {} : null;
    case "esya": return p.money + p.fin.bank >= 350 ? {} : null;
    case "disari": return p.money + p.fin.bank >= 60 ? {} : null;
    case "bolluk": {
      const n = Math.ceil((p.money + p.fin.bank + 260) / 250) * 250;
      return n <= 6000 ? { b: 0, n } : null;
    }
    case "sinirli": return p.stats.saglik >= 60 ? {} : null;
    case "hediye": return friends(w, 12).length ? {} : null;
    case "hobi": return p.hobi && Object.keys(p.hobi.k).length ? {} : null;
    case "tabak": return (p.mutfak?.lv ?? 0) >= 1 ? named(who(18)) : null;
    case "ozur": return ((q) => (q ? { ad: q, b: 0, n: 5 } : null))(who(-60, 0));
    case "derman": return friends(w, 15).some((n) => n.aim) ? {} : null;
    case "tavla": return p.money >= 10 ? {} : null;
    case "gece": return p.money + p.fin.bank >= 60 && !p.gezi?.plan ? {} : null;
    case "odunc": return (p.gezi?.kitap.length ?? 0) < 2 ? {} : null;
    case "elden": return p.money + p.fin.bank >= 90 && friends(w, 12).length ? {} : null;
    case "bilek": return p.stats.saglik >= 50 && p.bio.age < 66 && !p.done.bilekTepe ? {} : null;
    case "masa": return p.money + p.fin.bank >= 40 ? {} : null;
    case "kare": return p.house.items.some((i) => i.k === "foto") ? {} : null;
    case "cumle": return p.house.items.some((i) => i.k === "daktilo") ? {} : null;
    case "kus": return p.house.items.some((i) => i.k === "durbun") && (p.done.kus ?? 0) < 11 ? {} : null;
    case "tenis": return p.money + p.fin.bank >= 20 && p.stats.saglik >= 50 && p.bio.age < 70 && !isWinter(m) ? {} : null;
    case "pota": return p.stats.saglik >= 50 && p.bio.age < 62 && !isWinter(m) ? {} : null;
    case "kar": return isWinter(m) ? {} : null;
    case "luna": return (mo === 7 && dateOf(m).d >= 19) || (mo === 8 && dateOf(m).d <= 2) ? {} : null;
    case "yol": return p.money + p.fin.bank >= 320 && !p.yol?.soz && !p.law.trial ? {} : null;
    case "deste": case "cekcek": return p.stats.saglik >= 45 && p.bio.age < 66 ? {} : null;
    case "el": return dayOf(m) >= 10 ? {} : null;
    case "cimen": return mo >= 5 && mo <= 8 && friends(w, 16).length ? {} : null;
    default: return {};
  }
}
export const istekSoz = (w: World, q: Heves["l"][number]): string => istekDef(q.id).t.replace("{ad}", w.npcs.find((n) => n.id === q.ad)?.title ?? "Biri").replace("₺{n}", tl(q.n));
/** How far one of them has come, from nought to one. */
export const istekYol = (w: World, q: Heves["l"][number]): number => clamp((olcu(w, q.id, q.ad) - q.b) / Math.max(1, q.n), 0, 1);
function dogsun(w: World, m: number): void {
  const p = w.player,
    h = hevesOf(w),
    day = dayOf(m),
    mood = halOf(p);
  let best: { i: Istek; more: { ad?: string; n?: number; b?: number }; v: number } | null = null;
  for (const i of ISTEKLER) {
    if (h.l.some((q) => q.id === i.id) || day - (h.f[`i:${i.id}`] ?? -99) < 12 || (i.hal && i.id === "sinirli" && !i.hal.includes(mood))) continue;
    const more = olur(w, i, m);
    if (!more) continue;
    const v = hash(w.seed, m, hashStr(i.id)) * 3 + (i.huy?.some((t) => hasTrait(p, t)) ? 1.3 : 0) + (i.hal?.includes(mood) ? 1.7 : 0);
    if (!best || v > best.v) best = { i, more, v };
  }
  if (!best) return;
  const { i, more } = best;
  h.f[`i:${i.id}`] = day;
  h.l.push({ id: i.id, ...(more.ad ? { ad: more.ad } : {}), son: day + i.gun + (huyVar(p, "hafiza") ? 2 : 0), b: more.b ?? olcu(w, i.id, more.ad), n: more.n ?? 1 });
}
function geldiMi(w: World, m: number): void {
  const p = w.player,
    h = p.heves!;
  for (const q of [...h.l]) {
    if (istekYol(w, q) < 1) {
      if (q.son < dayOf(m)) h.l = h.l.filter((x) => x !== q);
      continue;
    }
    h.l = h.l.filter((x) => x !== q);
    h.n++;
    p.done.istek = h.n;
    bump(p, "moral", istekDef(q.id).huy?.some((t) => hasTrait(p, t)) ? 6 : 4);
    duy(w, "istek");
    let said = `${OLDU[Math.floor(hash(w.seed, m, hashStr(q.id)) * OLDU.length)]} (${istekSoz(w, q)})`;
    if (h.n % 8 === 0 && h.huy.length + h.hak < HUYLAR.length) {
      h.hak++;
      said += " Kendine de bir iyilik yapabilirsin: Defter › Hâlin.";
    }
    if (!w.paper) w.toast = { text: said, tick: w.tick };
  }
}
export function huySec(w: World, id: string): string {
  const h = hevesOf(w),
    x = HUYLAR.find((q) => q.id === id);
  if (!x || !h.hak || h.huy.includes(id)) return "Şimdi olmaz.";
  h.hak--;
  h.huy.push(id);
  return `${x.ad}. ${x.t}`;
}

// ---- what one would rather not meet ---------------------------------------------------------------------------------------------------------------------------
/** A day that hurt leaves one, or it does not. */
export function korkut(w: World, id: string, g = 60): void {
  const p = w.player,
    h = hevesOf(w),
    m = minuteOf(w),
    had = h.kork[id];
  if (!korkuDef(id)) return;
  if (had) {
    had.g = Math.min(100, had.g + 18);
    had.n = 0;
  } else if (Object.keys(h.kork).length < 3 && hash(w.seed, dayOf(m), hashStr(id)) < (hasTrait(p, "mahalleli") ? 0.4 : 0.6)) h.kork[id] = { g, n: 0, d: -1, m };
}
const NEAR_SEA = { x: 75.5, y: 26.55 };
/** Whether one stands in front of it. */
function karsida(w: World, id: string, m: number): boolean {
  const p = w.player,
    tod = todOf(m),
    out = !p.held && !p.sleepUntil,
    close = (r: number): number => w.npcs.filter((n) => visible(n) && Math.hypot(n.x - p.x, n.y - p.y) < r).length;
  switch (id) {
    case "karanlik": return out && !p.on && (tod >= hm(21, 30) || tod < hm(5)) && !atHome(w) && close(6) === 0;
    case "bicak": return !!w.fight || p.held === "mutfak";
    case "deniz": return p.held === "deniz" || (out && Math.hypot(p.x - NEAR_SEA.x, p.y - NEAR_SEA.y) < 2.2);
    case "direksiyon": return p.on !== null;
    case "ates": return p.held === "mutfak" || p.held === "yemek";
    case "elektrik": return (p.ev?.f.priz ?? -1e9) > m - 60;
    case "doktor": return p.held === "hekim" || p.held === "hastane" || (out && Math.hypot(p.x - 8.5, p.y - 9.4) < 1.6);
    case "kalabalik": return out && !atHome(w) && close(6) >= 6;
    default: return out && atHome(w) && tod >= hm(19) && tod < hm(23, 30) && !present(w, m).length;
  }
}
function korkular(w: World, m: number): void {
  const p = w.player,
    h = p.heves!,
    day = dayOf(m);
  for (const [id, k] of Object.entries(h.kork)) {
    if (todOf(m) === hm(5, 25)) {
      k.g -= 0.35 + (p.care?.talk ? 0.5 : 0);
      if (k.g < 8) {
        delete h.kork[id];
        continue;
      }
    }
    if (!karsida(w, id, m)) {
      delete h.f[`y:${id}`];
      continue;
    }
    const friend = !!p.nizam?.yan;
    duy(w, "fobi", korkuDef(id).ne, (k.g / 60) * (friend ? 0.5 : 1) * (huyVar(p, "gozupek") ? 0.5 : 1));
    h.f[`y:${id}`] = (h.f[`y:${id}`] ?? 0) + 5;
    // a quarter of an hour of it counts, once a day
    if (h.f[`y:${id}`] === 15 && k.d !== day) {
      k.d = day;
      k.n++;
      k.g -= friend ? 9 : 6;
    }
  }
}
/** The one that is ready to be walked up to. */
const hazirKorku = (w: World, m: number): string | undefined => Object.entries(w.player.heves?.kork ?? {}).find(([id, k]) => k.n >= 3 && (w.player.heves!.f[`s:${id}`] ?? -99) < dayOf(m) - 5)?.[0];

// ---- an evening ---------------------------------------------------------------------------------------------------------------------------------------------
export function hevesMinute(w: World, m: number, ask: (id: string, what: string, own?: boolean) => void): void {
  const p = w.player,
    tod = todOf(m),
    day = dayOf(m);
  if (!p.heves) {
    if (day < 1 || w.paper) return;
    hevesOf(w).next = day * DAY + hm(17);
  }
  const h = p.heves!;
  if (tod === hm(5, 25)) {
    h.f.temiz = p.law.heat < 12 ? (h.f.temiz ?? 0) + 1 : 0;
    if (p.done.restDay === day - 1) h.f.dinlen = (h.f.dinlen ?? 0) + 1;
    const k = halOf(p);
    if (k === "" || k === "huzur" || k === "nese") h.f.sabah = (h.f.sabah ?? 0) + 1;
    if (!p.rent.owed && !(p.bills?.due ?? []).some((b) => b.by < m)) h.f.borcsuz = (h.f.borcsuz ?? 0) + 1;
  }
  if (w.paper) {
    // what is only told of moves the large thing on and lets the small ones be forgotten
    if (tod === hm(21) && h.amac && h.amac.st < 4 && varildi(w, h.amac.id, h.amac.st)) h.amac.st++;
    h.l = h.l.filter((q) => q.son >= day);
    return;
  }
  // what nobody else counts
  if (p.fish > (h.f.kova ?? 0)) h.f.balik = (h.f.balik ?? 0) + p.fish - (h.f.kova ?? 0);
  h.f.kova = p.fish;
  if (h.f.sacim !== undefined && h.f.sacim !== sac(p)) h.f.sac = (h.f.sac ?? 0) + 1;
  h.f.sacim = sac(p);
  if (h.f.ac !== undefined && p.hunger < h.f.ac - 18 && venueAt(p.x, p.y)?.id === "lokanta") h.f.disari = (h.f.disari ?? 0) + 1;
  h.f.ac = p.hunger;
  const up = p.done.kule ?? -1;
  if (h.f.kuleGun !== undefined && up !== h.f.kuleGun) h.f.kule = (h.f.kule ?? 0) + 1;
  h.f.kuleGun = up;
  // a day that has just hurt (sim/body/duygu.ts has looked a moment ago) leaves something behind, or does not
  for (const [why, [id, g]] of Object.entries(BIRAKIR)) if (p.duygu?.f[`b:${why}`] === m) korkut(w, id, g);
  // ten minutes of it at a stretch are a ride
  const on = p.on === null ? null : rideOf(w);
  if (on && VEHICLES[on.k]?.two && Math.abs(on.v) > 2) {
    h.f.surus = (h.f.surus ?? 0) + 5;
    if (h.f.surus === 10) h.f.motor = (h.f.motor ?? 0) + 1;
  } else if (!on) delete h.f.surus;
  geldiMi(w, m);
  korkular(w, m);
  if (huyVar(p, "tokgoz") && tod % 60 === 0) p.hunger = Math.max(0, p.hunger - 0.4);
  if (huyVar(p, "kulak") && w.convo && (h.f[`k:${w.convo.npc}`] ?? -1) !== day) {
    h.f[`k:${w.convo.npc}`] = day;
    const n = w.npcs.find((q) => q.id === w.convo!.npc);
    if (n && (n.rel.player ?? 0) > -20) n.rel.player = Math.min(100, (n.rel.player ?? 0) + 0.7);
  }
  if (m >= h.next && tod >= hm(8) && tod < hm(22)) {
    if (h.l.length < 3) dogsun(w, m);
    h.next = m + Math.round((5 + hash(w.seed, m, 9811) * 9) * 60);
  }
  if (p.career.at || p.held || p.sleepUntil || w.convo || w.fight || w.chase) return;
  if (tod === hm(20, 25)) {
    if (h.amac && h.amac.st < 4 && varildi(w, h.amac.id, h.amac.st)) return ask(`amac:${h.amac.id}`, "adim");
    const none = !h.amac || h.amac.st >= 4;
    if (none && day >= 8 && day >= (h.f.sor ?? 8) && (h.f.kere ?? 0) < 4 && uygunlar(w).length === 3) return ask("amac:", "sec", true);
  }
  if (tod === hm(18, 45)) {
    const k = hazirKorku(w, m);
    if (k) return ask(`kork:${k}`, "sor", true);
  }
}
/** The page of one of these evenings. */
export function hevesView(w: World, at: At): Pick<View, "title" | "text" | "ways"> | null {
  const p = w.player,
    h = hevesOf(w),
    [k, id = ""] = at.id.split(":");
  if (k === "kork") {
    const q = korkuDef(id);
    return q ? { title: q.ad, text: q.soru, ways: [...q.yol.map(([label, attr, diff], i) => ({ id: String(i), label, check: [attr, diff] as [typeof attr, number], chance: chanceOf(p, { attr, diff }) })), { id: "3", label: "Bugün değil" }] } : null;
  }
  if (at.what === "adim") {
    const a = amacDef(id);
    return { title: a.ad, text: a.adim[h.amac?.st ?? 0]?.[1] ?? a.son, ways: [{ id: "0", label: "Kendine bir çay koy" }, { id: "1", label: "Birine anlat" }, { id: "2", label: "Bir kenara not et" }] };
  }
  return { title: "Ne istiyorsun?", text: ["Akşam. Bulaşık bitti, telefon sustu. İnsan bazen kendine sorar; bugün sordun: bu hayattan ne istiyorsun?", "Aynı soru yine geldi, aynı saatte. Bu sefer cevap verene kadar gitmeyecek gibi."][Math.min(1, h.f.kere ?? 0)], ways: [...uygunlar(w).map((a, i) => ({ id: String(i), label: a.ad })), { id: "3", label: "Bilmiyorum. Bu da bir cevap" }] };
}
export function hevesAct(w: World, at: At, way: number, ok: boolean): string {
  const p = w.player,
    h = hevesOf(w),
    m = minuteOf(w),
    [k, id = ""] = at.id.split(":");
  if (k === "kork") {
    const q = korkuDef(id),
      f = h.kork[id];
    h.f[`s:${id}`] = dayOf(m);
    if (way === 3 || !f) return "Bugün değil. Bir korku sabırlıdır; sen de öyle.";
    train(w, q.yol[way][1], ok ? 20 : 8);
    if (ok) {
      delete h.kork[id];
      h.f.yendi = (h.f.yendi ?? 0) + 1;
      duy(w, "korktun");
      bump(p, "moral", 8);
      train(w, "irade", 25);
      return q.gitti;
    }
    f.n = 1;
    f.g = Math.min(100, f.g + 4);
    bump(p, "moral", -2);
    return q.kaldi;
  }
  if (at.what === "adim") {
    const a = amacDef(id),
      st = h.amac?.st ?? 0;
    if (h.amac) h.amac.st = st + 1;
    train(w, a.attr, 30);
    duy(w, "basamak");
    bump(p, "moral", 6);
    if (way === 1) {
      bump(p, "sosyallik", 1.5);
      for (const n of friends(w, 25).slice(0, 3)) n.rel.player = Math.min(100, (n.rel.player ?? 0) + 1.5);
    } else if (way === 2) train(w, "zihin", 12);
    else bump(p, "maneviyat", 3);
    const own = ["Çayı koydun, iki bardak. Biri alışkanlıktan.", "Anlattın. Dinleyen \"ben biliyordum\" dedi. Bilmiyordu.", "Yazdın: tarih, saat, bir cümle. Yıllar sonra okuyunca yazını okuyamayacaksın."][way];
    if (st + 1 < a.adim.length) return `${own} Sırada: ${priced(a.adim[st + 1][0]).toLocaleLowerCase("tr")}.`;
    // it is there: something of it stays for good
    h.bitti.push(id);
    h.f.sor = dayOf(m) + 30;
    h.f.kere = 0;
    p.rpg.attr[a.attr] = Math.min(10, p.rpg.attr[a.attr] + 1);
    p.done.vardi = h.bitti.length;
    return `${a.son} Bu iş burada bitti; sen bitmedin.`;
  }
  h.f.kere = (h.f.kere ?? 0) + 1;
  h.f.sor = dayOf(m) + 45;
  const a = way < 3 ? uygunlar(w)[way] : undefined;
  return a ? amacSec(w, a.id) : "Bilmiyorsun. Çoğu insan bilmez; bilir gibi yürür. Sen durup sordun, o da bir şey.";
}
export const hevesOwn = (at: At): boolean => at.id.startsWith("kork:") || at.what === "sec";
