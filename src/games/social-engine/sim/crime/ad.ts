// A name is what somebody has done, said by whoever was not there. How the player goes about the darker things is counted three ways, quietly, by
// hand, or so that it has to be washed off, and each of them is another file at the station and another face in the street. After a while the street
// has a word for them, whatever it is they are known for, honest or not. Between two people who do not speak, an old man can be asked to stand, on
// a Friday, where a hundred people hear it. And nobody walks about with everything they own: two tools at most, the rest behind the cupboard or in
// the boot, with a vest under the coat for whoever needs one and a box with a cross on it for whoever has not got one yet.
// What is said is in world/crime/ad.ts. It comes after the first screen (core/late.ts).
import type { ConvoOpt, Hand, Nizam, Npc, Player, World } from "../../core/types.ts";
import { DAY, START_MIN, dayOf, dowOf, hm, minuteOf, todOf } from "../../core/time.ts";
import { hash, hashStr, rnd2 } from "../../core/rng.ts";
import { dative } from "../../core/suffix.ts";
import { AD_ARAMA, AD_SELAM, ARA, ARACI, SOKAK_ADI, TARZ, UST, YELEK_LAF, type Tarz } from "../../world/crime/ad.ts";
import { RIVALS, rivalDef } from "../../world/crime/turf.ts";
import { homeOfTier, venueAt } from "../../world/district.ts";
import type { Action, Group, View } from "../money/finance.ts";
import { rumour } from "../people/gossip.ts";
import { visible } from "../people/npc.ts";
import { text } from "../phone.ts";
import { loadText, room } from "../rpg.ts";
import { bump } from "../stats.ts";
import { DRUGS, STUFF, has } from "../body/vice.ts";
import { VEHICLES, nameOf } from "../street/wheels.ts";

const clamp = (v: number, a: number, b: number): number => Math.max(a, Math.min(b, v));
const r3 = (v: number): number => Math.round(v * 1000) / 1000;
const title = (w: World, id: string): string => w.npcs.find((n) => n.id === id)?.title ?? "Biri";

// ---- how one goes about it ----------------------------------------------------------------------------------------------------------------------------------
const YOLLAR: Tarz[] = ["sessiz", "sert", "kanli"];
/** Something has been done, and in this way. */
export function tarzYaz(w: World, t: Tarz, v: number): void {
  const l = (w.player.law.tarz ??= [0, 0, 0]),
    i = YOLLAR.indexOf(t);
  l[i] = r3(Math.min(40, l[i] + v));
}
const SESSIZ = new Set(["yankesici", "tezgah", "soygun", "arac", "nitelikli", "calinti"]),
  SERT = new Set(["harac", "darp", "gasp", "mala"]);
/** What has just gone on file says something about whoever did it: nothing to be seen is a hand of its own as well. */
export function dosyadan(w: World, k: string, weight: number, proof: number): void {
  if (k === "silah") tarzYaz(w, "kanli", 1.2);
  else if (SERT.has(k)) tarzYaz(w, "sert", 0.8 + weight * 0.5);
  else if (SESSIZ.has(k) && proof < 0.5) tarzYaz(w, "sessiz", 0.8 + weight * 0.4);
}
/** What they are known for at the station and in the street: "" as long as nobody could say. */
export function tarz(p: Player): Tarz | "" {
  const l = p.law.tarz;
  if (!l) return "";
  const all = l[0] + l[1] + l[2],
    i = l[2] * 1.5 >= Math.max(l[0], l[1]) ? 2 : l[1] > l[0] ? 1 : 0;
  return all < 4 || l[i] < all * 0.4 ? "" : YOLLAR[i];
}
const by = (p: Player, a: number, b: number, c: number, none: number): number => ({ sessiz: a, sert: b, kanli: c, "": none })[tarz(p)];
/** How fast it cools, how soon one is looked at twice, how long one is sent away for. */
export const sogur = (p: Player): number => by(p, 1.15, 1, 0.8, 1);
export const bakis = (p: Player): number => by(p, 0.85, 1, 1.2, 1);
export const cezaPay = (p: Player): number => by(p, 0.95, 1, 1.15, 1);
/** What it is worth at a counter, in a quarrel, and to whoever saw something. */
export const haracGuc = (p: Player): number => by(p, -6, 8, 6, 0);
export const kavgaLaf = (p: Player): number => by(p, 0, 0.04, 0.1, 0);
export const tanikPay = (p: Player, how: string): number => (how === "rica" ? by(p, 0.06, -0.06, -0.1, 0) : how === "korku" ? by(p, -0.04, 0.08, 0.12, 0) : 0);
/** The first look somebody gives them, and how often anybody knocks with a trouble. */
export const ilkBakis = (p: Player): number => (p.stats.taninirlik < 15 ? 0 : by(p, 0, -1, -5, 0));
export const kapiAra = (p: Player): number => by(p, 1, 1.15, 1.7, 1);

// ---- a word for whoever it is ----------------------------------------------------------------------------------------------------------------------------------
export const sokakAdi = (p: Player): string => (p.nizam?.ad?.s ?? "");
/** With the name one was given, for a page that has room for both. */
export const tamAd = (p: Player): string => (sokakAdi(p) ? `${p.name} “${sokakAdi(p)}”` : p.name);
/** What they could be known for, the strongest of it first; there is always something. */
export function neyle(w: World): string {
  const p = w.player,
    d = (k: string): number => p.done[k] ?? 0,
    t = tarz(p),
    list: [string, number][] = [
      [t || "hic", t ? 6 + p.law.racon / 6 : 1],
      ["kurye", d("gig") / 5], ["balik", d("fishSold") / 9], ["esnaf", p.shop ? 3 + (p.shop.ad ?? 0) / 14 : p.biz ? 5 : 0], ["elden", p.elden.n / 2.4], ["usta", d("mended") / 2 + d("tadilat") * 1.5],
      ["kitap", d("kitap") * 1.4 + (p.school.at ? 3 : 0) + p.school.docs.length * 1.6], ["oyun", d("okey") / 4], ["spor", d("idman") / 7], ["yol", p.cars.some((c) => c.how === "own") ? 2.5 + d("kovalandi") + (p.cars.some((c) => c.mod?.length) ? 3 : 0) : 0],
      ["mesai", p.career.job ? 2 + p.career.days / 60 : 0], ["komsu", d("errand") / 5 + d("wish") * 1.6], ["veresiye", p.phone.ious.filter((q) => q.v < 0).length * 2.2 + (p.rent.owed > 0 ? 3 : 0)],
    ];
  return list.sort((a, b) => b[1] - a[1])[0][0];
}
/** Which of the three words, always the same one for the same life. */
export const adSec = (w: World, k: string): string => SOKAK_ADI[k].ad[Math.floor(hash(w.seed, hashStr(k), 7801) * 3)];
/** Whether the street has made up its mind, and what it says. */
export function adZamani(w: World, m: number, z: Nizam): string | null {
  const p = w.player;
  if (z.ad || (z.f.adyok ?? 0) > m || m - START_MIN < 35 * DAY || (p.stats.taninirlik < 14 && z.unvan < 1)) return null;
  return hash(w.seed, dayOf(m), 7803) < 0.07 ? neyle(w) : null;
}
/** Now and then somebody who has heard it says it. Nobody says it to a child, and nobody says it to whoever said they had a name. */
export function adSelam(w: World, n: Npc): string | null {
  const s = sokakAdi(w.player);
  return s && (n.rel.player ?? 0) >= 8 && hash(w.seed, minuteOf(w), hashStr(n.id)) < 0.3 ? AD_SELAM[Math.floor(hash(w.seed, minuteOf(w), 7805) * AD_SELAM.length)].replaceAll("{s}", s) : null;
}
/** A coat with something under it. */
export const yelekLaf = (w: World): string | null => (has(w.player, "celik") && hash(w.seed, minuteOf(w), 7807) < 0.22 ? YELEK_LAF[Math.floor(hash(w.seed, minuteOf(w), 7809) * YELEK_LAF.length)] : null);
/** A deed without a face, in the manner of somebody who has a name for it: that is what they write down. */
export const adArama = (p: Player): string => (sokakAdi(p) && tarz(p) && p.nizam!.ad!.k === tarz(p) ? AD_ARAMA.replace("{s}", sokakAdi(p)) : "");

// ---- somebody to stand between ------------------------------------------------------------------------------------------------------------------------------------
const YUZSEKSEN = 180 * DAY;
/** What there is to be stood between, the nearest trouble first. */
function mesele(w: World): { k: "husum" | "rakip"; id: string } | null {
  const z = w.player.nizam,
    m = minuteOf(w),
    h = z?.husum.find((q) => w.npcs.some((n) => n.id === q.who));
  if (h) return { k: "husum", id: h.who };
  const r = RIVALS.filter((q) => w.rivals[q.id].men > 0 && w.rivals[q.id].kin >= 35 && w.rivals[q.id].sulh < m && z?.orgut?.by !== q.id).sort((a, b) => w.rivals[b.id].kin - w.rivals[a.id].kin)[0];
  return r ? { k: "rakip", id: r.id } : null;
}
/** Who would do it: an old man who is about and is on neither side. */
export const araci = (w: World): string => ARACI.find((id) => w.npcs.some((n) => n.id === id && n.hidden !== "away") && w.player.nizam?.cuma?.id !== id && !(w.player.nizam?.husum ?? []).some((h) => h.who === id)) ?? "";
export function araOptions(w: World, n: Npc): ConvoOpt[] {
  const z = w.player.nizam;
  return n.id === araci(w) && (n.rel.player ?? 0) >= 10 && !z?.cuma && mesele(w) ? [{ id: "ara:gir", label: ARA.sor }] : [];
}
/** The next Friday there is still time to be told of. */
const cumaya = (m: number): number => {
  let d = dayOf(m) + (todOf(m) >= hm(10) ? 1 : 0);
  while (dowOf(d * DAY) !== 4) d++;
  return d * DAY + hm(13, 25);
};
export function araTalk(w: World, n: Npc): string {
  const z = w.player.nizam!,
    m = minuteOf(w),
    q = mesele(w);
  if (!q) return "";
  if ((z.f.arasoz ?? 0) > m) return ARA.hayir.replaceAll("{t}", n.title);
  z.cuma = { by: n.id, k: q.k, id: q.id, m: cumaya(m) };
  // until then nobody does anything they would have to stand there with
  const h = z.husum.find((x) => x.who === q.id);
  if (h) Object.assign(h, { hot: false, next: z.cuma.m + 3 * DAY });
  return ARA[q.k].replaceAll("{t}", n.title).replaceAll("{ad}", title(w, q.id)).replaceAll("{re}", q.k === "rakip" ? rivalDef(q.id).to : dative(title(w, q.id)));
}
/** Where the hundred people come out. */
export const AVLU = { x: 77.5, y: 22 };
export function cumaNow(w: World): { label: string } | null {
  const p = w.player,
    q = p.nizam?.cuma,
    m = minuteOf(w);
  return q && !p.career.at && m >= q.m - 15 && m <= q.m + 45 && Math.hypot(p.x - AVLU.x, p.y - AVLU.y) < 3.4 ? { label: `Avluda yerini al · ${title(w, q.by)}` } : null;
}
export function cumaDur(w: World): string {
  const z = w.player.nizam,
    q = z?.cuma;
  if (!q || !cumaNow(w)) return "";
  z!.cuma = null;
  w.player.career.at = { k: "nizam", id: `cuma:${q.id}:${q.by}`, m: minuteOf(w), what: q.k };
  return "";
}
/** A word that was given before a hundred people has been broken: they all heard it, and he stood there. */
export function cumaBozuldu(w: World, id: string): void {
  const z = w.player.nizam!,
    m = minuteOf(w),
    n = w.npcs.find((q) => q.id === ARACI[z.f[`cumaby:${id}`] ?? 0]);
  delete z.f[`cuma:${id}`];
  z.f.arasoz = m + 200 * DAY;
  bump(w.player, "itibar", -8);
  if (n) n.rel.player = clamp((n.rel.player ?? 0) - 25, -100, 100);
  rumour(w, "cuma", "sen", ARA.bozdu, -8);
  w.feed.push({ m, text: ARA.bozdu });
}
/** It was kept in mind for half a year. */
export const cumaSozu = (z: Nizam | undefined, id: string, m: number): boolean => (z?.f[`cuma:${id}`] ?? -1e9) > m - YUZSEKSEN;

// ---- what is on one ------------------------------------------------------------------------------------------------------------------------------------------------------
const ALET = ["levye", "tabanca", "ruhsatli", "bicak"];
/** What can be put away: the tools, what is under the coat, the box with a cross, and what nobody is to find. */
const saklanir = (): string[] => [...ALET, "celik", "yardim", ...DRUGS];
const ad = (id: string): string => STUFF[id].label.split(" (")[0];
export const aletler = (p: Player): string[] => ALET.filter((k) => has(p, k) > 0);
/** Why one more cannot be taken along. */
export const fazla = (p: Player, id: string): string => (ALET.includes(id) && !has(p, id) && aletler(p).length >= 2 ? UST.dolu : "");
export const evde = (w: World): boolean => venueAt(w.player.x, w.player.y)?.id === homeOfTier(w.player.home.tier);
/** The car one stands beside or sits in, if there is room under its carpet. */
export function bagaj(w: World): number | null {
  const p = w.player,
    c = p.on !== null ? p.cars.find((q) => q.id === p.on) : p.cars.find((q) => q.how === "own" && !q.towed && Math.hypot(q.x - p.x, q.y - p.y) < 2.4);
  return c && c.how === "own" && !VEHICLES[c.k].two ? c.id : null;
}
const kitap = (w: World, where: "ev" | "car", id = 0): Record<string, number> => {
  const z = (w.player.zula ??= {});
  return where === "ev" ? (z.ev ??= {}) : ((z.car ??= {})[id] ??= {});
};
const says = (l: Record<string, number> | undefined): string => Object.keys(l ?? {}).map((k) => `${ad(k)}${STUFF[k].uses > 1 || l![k] > 1 ? ` · ${l![k]}` : ""}`).join(", ") || "boş";
/** The three places on one page. */
export function ustView(w: World): View {
  const p = w.player,
    z = p.zula,
    car = bagaj(w),
    here = evde(w),
    mine = saklanir().filter((k) => has(p, k) > 0),
    side = (where: "ev" | "car", at: boolean, store: Record<string, number> | undefined, note: string, off: string): Group => ({
      title: where === "ev" ? "Dolabın arkası" : "Bagaj", note: `${note} Şu an: ${says(store)}.`,
      actions: at ? [...mine.map((k): Action => ({ id: `koy:${where}:${k}`, label: `${ad(k)}: ${where === "ev" ? "arkasına koy" : "bagaja koy"}` })), ...Object.keys(store ?? {}).map((k): Action => ({ id: `al:${where}:${k}`, label: `${ad(k)}: üstüne al`, ...(fazla(p, k) ? { off: "üstünde iki alet var" } : {}) }))] : [{ id: "uzak", label: off, off: " " }],
    }),
    own = p.cars.find((c) => c.how === "own" && !VEHICLES[c.k].two);
  return {
    title: UST.title, sub: UST.not, lines: [["Elinin altında", aletler(p).map(ad).join(", ") || "bir şey yok"], ["Ceketin altında", has(p, "celik") ? "çelik yelek" : "gömlek"], ["Yük", loadText(p)]],
    groups: [
      ...(has(p, "yardim") ? [{ title: "İlk yardım çantası", note: `İçinde ${has(p, "yardim")} kullanımlık var. Yanında durması da bir şeydir.`, actions: [{ id: "sar", label: "Yaranı sar", ...(p.stats.saglik >= 74 ? { off: "yaran yok" } : (p.done.sargi ?? -1e9) > minuteOf(w) - 480 ? { off: "bugün sardın" } : {}) }] }] : []),
      side("ev", here, z?.ev, UST.ev, "Eve gidince"),
      ...(own ? [side("car", car !== null, z?.car?.[car ?? own.id], UST.bagaj, `${nameOf(own)} yanında değil`)] : []),
    ],
  };
}
export function ustAct(w: World, id: string): string {
  const p = w.player,
    [verb, where, k] = id.split(":");
  if (verb === "sar") {
    if (!has(p, "yardim") || p.stats.saglik >= 74 || (p.done.sargi ?? -1e9) > minuteOf(w) - 480) return UST.sargidolu;
    kullan(p, "yardim");
    p.done.sargi = minuteOf(w);
    bump(p, "saglik", 8);
    return UST.sargi;
  }
  if ((verb !== "koy" && verb !== "al") || !saklanir().includes(k)) return "";
  const car = bagaj(w);
  if (where === "ev" ? !evde(w) : car === null) return "";
  const store = kitap(w, where as "ev" | "car", car ?? 0);
  if (verb === "koy") {
    if (!has(p, k)) return "";
    store[k] = (store[k] ?? 0) + has(p, k);
    delete p.inv[k];
    return (where === "ev" ? UST.kondu : UST.kondubagaj).replace("{n}", ad(k));
  }
  if (!store[k]) return "";
  const why = fazla(p, k) || room(p, k, store[k]);
  if (why) return why;
  p.inv[k] = has(p, k) + store[k];
  delete store[k];
  return UST.alindi.replace("{n}", ad(k));
}
function kullan(p: Player, k: string): void {
  p.inv[k] = has(p, k) - 1;
  if (p.inv[k] <= 0) delete p.inv[k];
}
/** Behind the cupboard, or under the carpet of a boot, somebody has looked. What was there goes on file with it; says what there is to say. */
export function arandi(w: World, where: "ev" | "car", id = 0): { said: string; k: string[] } {
  const z = w.player.zula,
    store = where === "ev" ? z?.ev : z?.car?.[id],
    bad = Object.keys(store ?? {}).filter((k) => STUFF[k]?.illegal);
  if (!store || !bad.length) return { said: where === "car" && store?.yardim ? UST.cantavar : "", k: [] };
  for (const k of bad) delete store[k];
  return { said: (where === "ev" ? UST.evde : UST.bagajda).replace("{n}", bad.map(ad).join(", ")), k: bad.map((k) => (k === "tabanca" ? "silah" : "madde")) };
}
/** What a blade or a bullet leaves of itself on the way through, and what it is worth when it comes to the last. */
export const zirh = (p: Player, armed: number): number => (has(p, "celik") ? (armed >= 2 ? 0.55 : 0.85) : 1);
const YARA = new Set(["bicak", "silah", "husumet", "tayfa", "polis", "tefeci", "soz"]),
  KAZA = new Set(["alkollu", "uykusuz", "kask", "kemer", "kovalamaca", "yaya", "is", "dusme", "bicak", "silah"]);
export function sansEk(w: World, k: string): number {
  const p = w.player,
    boot = p.on !== null && !!p.zula?.car?.[p.on]?.yardim;
  return (YARA.has(k) && has(p, "celik") ? 0.12 : 0) + (KAZA.has(k) && (has(p, "yardim") || boot) ? 0.06 : 0);
}
/** One of one's own has gone down beside one: a day or two less in bed for whoever is seen to at once. */
export function sar(w: World, h: Hand): void {
  const p = w.player,
    n = w.npcs.find((q) => q.id === h.id);
  if (!has(p, "yardim") || p.held || !n || Math.hypot(n.x - p.x, n.y - p.y) > 9) return;
  kullan(p, "yardim");
  h.out = Math.max(minuteOf(w) + DAY / 2, h.out - DAY);
  h.sadik = clamp(h.sadik + 6, 0, 100);
  n.hurt = h.out;
  w.toast = { text: UST.adam, tick: w.tick };
}

// ---- once a minute ------------------------------------------------------------------------------------------------------------------------------------------------------
export function adMinute(w: World, m: number): void {
  const p = w.player,
    l = p.law.tarz,
    tod = todOf(m),
    q = p.nizam?.cuma;
  if (tod === hm(4, 25)) {
    if (l) for (let i = 0; i < 3; i++) l[i] = r3(l[i] * 0.985);
    const now = tarz(p);
    if (now !== (p.law.tarzNe ?? "")) {
      p.law.tarzNe = now;
      if (now) w.feed.push({ m, text: TARZ[now].dendi });
    }
    // a third tool, from before there was a rule about it or out of a story: it is put away the first night one sleeps at home
    const extra = aletler(p)[0];
    if (aletler(p).length > 2 && evde(w)) {
      const store = kitap(w, "ev");
      store[extra] = (store[extra] ?? 0) + has(p, extra);
      delete p.inv[extra];
      w.feed.push({ m, text: UST.gece.replace("{n}", ad(extra).toLocaleLowerCase("tr")) });
    }
  }
  // a vest is worn with the shoulders
  if (m % 60 === 7 && has(p, "celik") && !p.held && !p.sleepUntil && !venueAt(p.x, p.y)) p.energy = Math.max(0, p.energy - 0.7);
  if (!q) return;
  if (m === q.m - 115) text(w, q.by, ARA.hatir.replaceAll("{t}", title(w, q.by)), { kind: "bilgi" });
  if (m > q.m + 45) {
    p.nizam!.cuma = null;
    const n = w.npcs.find((x) => x.id === q.by);
    if (n) n.rel.player = clamp((n.rel.player ?? 0) - 15, -100, 100);
    p.nizam!.f.arasoz = m + 60 * DAY;
    if (q.k === "rakip") w.rivals[q.id].kin = clamp(w.rivals[q.id].kin + 8, 0, 100);
    w.feed.push({ m, text: ARA.bekledi.replaceAll("{t}", title(w, q.by)) });
  }
}
/** What the station and the street would say, for the page of dark work and for the crew's. */
export function tarzGrup(w: World): Group[] {
  const p = w.player,
    t = tarz(p);
  return t ? [{ title: `Nasıl bilinirsin: ${TARZ[t].ad.toLocaleLowerCase("tr")}`, note: `${TARZ[t].polis} ${TARZ[t].sokak}`, actions: [] }] : [];
}
export const kalabalik = (w: World): boolean => tarz(w.player) === "kanli" && w.player.law.heat >= 20;
/** Whether somebody with a hood thinks better of it. */
export const vazgecti = (w: World): boolean => tarz(w.player) === "kanli" && rnd2(w) < 0.4;
export const gorunen = (w: World): number => w.npcs.filter((n) => visible(n) && Math.hypot(n.x - w.player.x, n.y - w.player.y) < 6).length;
