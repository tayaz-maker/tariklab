// A ride on the metrobus. One walks up to it, guesses on the platform where a door will stand, takes this one or waits for an emptier one; finds a seat, a
// strap or the door itself; looks down from the bridge; moves to the door in time, or is carried one station too far; and has the machine at the way out
// give back what has not been ridden. Whoever has got on at a station once knows where its door stands, for good.
import type { World } from "../../core/types.ts";
import { hash, pick2, rnd2 } from "../../core/rng.ts";
import { dayOf, hm, minuteOf, todOf } from "../../core/time.ts";
import { r2, tl } from "../../core/money.ts";
import { MB_ARA, MB_HAT, type MbYolu, mbTarife, mbYolu } from "../../world/metrobus.ts";
import { MBKAPI, MBSOZ } from "../../world/street/metrobus.ts";
import { ageOf } from "../work/career.ts";
import { fromPurse } from "../money/estate.ts";
import { bump } from "../stats.ts";
import { burasi } from "../yer.ts";
import type { BusTicket } from "./otobus.ts";
import { TRAM_FARE } from "./tram.ts";

const fill = (t: string, v: Record<string, string>): string => t.replace(/\{(\w+)\}/g, (_, k: string) => v[k] ?? "");
const enerji = (v: number): number => Math.max(4, Math.min(100, v));

export type Nerede = 0 | 1 | 2;
export type Mb = {
  /** The station one gets on at, as a number of the line, and how many one is carried; the minute of getting off; where the line ends that way; whether it
   *  starts here; the minute it comes to the bridge. */
  no: number; n: number; in: number; yon: string; ilk?: true; kopru?: number;
  /** Where the door will stand, where one waits for it, how full it is, how many one has let go. */
  kapi: Nerede; sen?: Nerede; dolu: Nerede; gecti: number;
  yer: "peron" | "kapi" | "orta" | "koltuk" | "verdi";
  tut?: true; canta?: true; uyku?: number; yanas?: true; baktim?: true; sarsildi?: true; kacti?: true; ariza?: number;
  /** What has just happened, and when. */
  soz: string; sozM: number;
};
export type MbVerb = "on" | "orta" | "arka" | "bekle" | "ilerle" | "tutun" | "canta" | "ver" | "uyu" | "bak" | "yanas";
export const MB_AD: Record<MbVerb, string> = { on: "Önde dur", orta: "Ortada dur", arka: "Arkada dur", bekle: "Sonrakini bekle", ilerle: "İçeri ilerle", tutun: "Tutun", canta: "Çantanı öne al", ver: "Yer ver", uyu: "Gözünü kapat", bak: "Boğaz’a bak", yanas: "Kapıya yanaş" };
const NEREDE = ["önde", "ortada", "arkada"], ORADA_DA = ["önde de", "ortada da", "arkada da"], NEREYE: MbVerb[] = ["on", "orta", "arka"];
/** Between midnight and six there is one every quarter of an hour; by day every minute or two. */
const GECE = 15;
const geceMi = (m: number): boolean => todOf(m) < hm(6);
export const mbSonraki = (w: World, m: number): number => (geceMi(m) ? Math.floor(m / GECE + 1) * GECE : m + 1 + Math.floor(hash(w.seed, m, 941) * 2));
/** The world woke on a Tuesday. */
const tatil = (m: number): boolean => dayOf(m) % 7 === 4 || dayOf(m) % 7 === 5;
function kalabalik(w: World, m: number): Nerede {
  const t = todOf(m), v = hash(w.seed, Math.floor(m / 7), 942);
  if (geceMi(m)) return v < 0.25 ? 1 : 0;
  if (!tatil(m) && ((t >= hm(7) && t < hm(9, 45)) || (t >= hm(16, 45) && t < hm(20)))) return v < 0.15 ? 1 : 2;
  return v < 0.25 ? 0 : v < 0.85 ? 1 : 2;
}
/** The door stands where it stands: the drivers stop at the same mark. */
export const mbKapisi = (w: World, no: number): Nerede => Math.floor(hash(w.seed, no, 943) * 3) as Nerede;
const biliyor = (w: World, no: number): boolean => !!w.player.done[`mbk:${no}`];
export type MbSefer = { at: number; dk: number; tl: number; y: MbYolu };
/** The way from here to there, if there is one: when it leaves, how long it is from then on, what the gate takes. */
export function mbSefer(w: World, m: number, to: string): MbSefer | null {
  const y = mbYolu(burasi(w), to);
  if (!y) return null;
  return { at: mbSonraki(w, m + y.yuru[0]) + 1, dk: y.n * MB_ARA + y.yuru[1], tl: ageOf(w) >= 65 ? 0 : MB_TAM, y };
}
/** The game's own fare stands for the city's; the longest ride is what the gate takes, and the machine gives back the difference. */
export const MB_TAM = r2(TRAM_FARE * mbTarife(MB_HAT.length - 1));
export const mbIadesi = (n: number): number => r2(MB_TAM - TRAM_FARE * mbTarife(n));

const soyle = (q: Mb, m: number, t: string): void => void Object.assign(q, { soz: t, sozM: m });
export function mbBilet(w: World, s: MbSefer): BusTicket {
  const no = MB_HAT.indexOf(s.y.d[0]), kapi = mbKapisi(w, no), yan = ((kapi + 1 + Math.floor(hash(w.seed, no, 944) * 2)) % 3) as Nerede, m = minuteOf(w),
    // for a stranger there are two places people stand at, and no telling which of them know
    [a, b] = hash(w.seed, no, dayOf(m)) < 0.5 ? [kapi, yan] : [yan, kapi],
    mb: Mb = { no, n: s.y.n, in: s.at + s.y.n * MB_ARA, yon: s.y.yon, kapi, dolu: s.y.ilk ? (Math.max(0, kalabalik(w, s.at) - 1) as Nerede) : kalabalik(w, s.at), gecti: 0, yer: "peron", soz: "", sozM: m, ...(s.y.ilk ? { ilk: true as const } : {}), ...(s.y.kopru !== undefined ? { kopru: s.at + s.y.kopru * MB_ARA } : {}) };
  soyle(mb, m, biliyor(w, no) ? fill(pick2(w, MBSOZ.bilir), { a: NEREDE[kapi] }) : fill(pick2(w, MBSOZ.bilmez), { a: NEREDE[a], b: ORADA_DA[b] }));
  return { kalkis: s.at, kalabalik: mb.dolu === 2, bilet: s.tl, yer: "ayakta", kisi: yasli(w), basti: true, mb };
}
/** Whoever stands beside one's seat: the oldest of three strangers. */
function yasli(w: World): string {
  const l = w.npcs.filter((n) => n.age >= 60 && !n.rides);
  return l.length ? l[Math.floor(hash(w.seed, minuteOf(w), 945) * l.length)].title : "Yaşlı bir hanım";
}
/** From here on it is too late to wait for another. */
const GELIYOR = 1;
const koprude = (q: Mb, m: number): boolean => q.kopru !== undefined && m >= q.kopru - 1 && m <= q.kopru + MB_ARA + 1;

/** What there is to choose from just now, the most pressing first. */
export function mbSecenek(w: World, t: BusTicket, m: number): MbVerb[] {
  const q = t.mb!, l: MbVerb[] = [];
  if (m < t.kalkis) return [...NEREYE.filter((_, i) => q.sen !== i), ...(q.dolu && !q.ilk && q.gecti < 3 && m < t.kalkis - GELIYOR ? ["bekle" as const] : [])];
  if (m >= q.in || q.ariza) return l;
  if (koprude(q, m) && !q.baktim) l.push("bak");
  if (m >= q.in - 5 && !q.yanas) l.push("yanas");
  if (q.uyku || q.yanas) return l;
  if (q.yer === "koltuk") l.push("ver", ...(q.in - m > 9 ? ["uyu" as const] : []));
  else {
    if (q.yer === "kapi") l.push("ilerle");
    if (!q.tut) l.push("tutun");
    if (q.dolu === 2 && !q.canta) l.push("canta");
  }
  return l;
}
export function mbSec(w: World, verb: MbVerb): void {
  const y = w.yolda, t = y?.bus, q = t?.mb, m = minuteOf(w), p = w.player;
  if (!y || !t || !q || p.held !== "yolda" || !mbSecenek(w, t, m).includes(verb)) return;
  const n = NEREYE.indexOf(verb);
  if (n >= 0) return void (q.sen = n as Nerede);
  if (verb === "bekle") {
    // the next one: emptier, more often than not
    const once = t.kalkis, at = geceMi(once) ? once + GECE : once + 2 + Math.floor(hash(w.seed, once, 946) * 2), fark = at - once;
    q.gecti++;
    q.dolu = Math.max(0, q.dolu - (hash(w.seed, at, 947) < 0.7 ? 1 : 0)) as Nerede;
    t.kalkis = at;
    t.kalabalik = q.dolu === 2;
    q.in += fark;
    if (q.kopru !== undefined) q.kopru += fark;
    y.at += fark;
    p.sleepUntil = y.at;
    return soyle(q, m, pick2(w, MBSOZ.bekledin));
  }
  if (verb === "ilerle") {
    q.yer = "orta";
    return soyle(q, m, pick2(w, MBSOZ.orta));
  }
  if (verb === "tutun") {
    q.tut = true;
    return soyle(q, m, pick2(w, MBSOZ.tutun));
  }
  if (verb === "canta") {
    q.canta = true;
    return soyle(q, m, pick2(w, MBSOZ.canta));
  }
  if (verb === "ver") {
    q.yer = "verdi";
    bump(p, "maneviyat", 1.5);
    bump(p, "itibar", 0.4);
    return soyle(q, m, fill(pick2(w, MBSOZ.ver), { kim: t.kisi }));
  }
  if (verb === "uyu") {
    q.uyku = m;
    return soyle(q, m, pick2(w, MBSOZ.uyku));
  }
  if (verb === "bak") {
    q.baktim = true;
    // the view is the same every day; what it does to one is not
    const ilk = p.done.mbbogaz !== dayOf(m) + 1;
    p.done.mbbogaz = dayOf(m) + 1;
    bump(p, "moral", ilk ? 3.5 : 0.8);
    if (ilk) bump(p, "maneviyat", 0.6);
    return soyle(q, m, pick2(w, todOf(m) < hm(6, 30) || todOf(m) >= hm(19, 30) ? MBSOZ.bogazGece : MBSOZ.bogaz));
  }
  // to the door
  const uyudu = uyan(w, q, m);
  q.yanas = true;
  soyle(q, m, pick2(w, uyudu ? MBSOZ.uyan : MBSOZ.yanas));
}
/** Rested by what one has slept. */
function uyan(w: World, q: Mb, m: number): boolean {
  if (!q.uyku) return false;
  w.player.energy = enerji(w.player.energy + Math.min(9, (m - q.uyku) * 0.32));
  delete q.uyku;
  return true;
}
/** Every minute of it. */
export function mbDakika(w: World, m: number): void {
  const y = w.yolda!, t = y.bus!, q = t.mb!, p = w.player;
  if (m === t.kalkis && q.yer === "peron") {
    const uzak = Math.abs((q.sen ?? 1) - q.kapi), yer = uzak === 0 ? (q.dolu < 2 || q.ilk ? "koltuk" : "orta") : uzak === 1 ? (q.dolu === 0 ? "koltuk" : q.dolu === 1 ? "orta" : "kapi") : q.dolu === 0 ? "orta" : "kapi";
    q.yer = yer;
    p.done[`mbk:${q.no}`] = 1;
    p.done.metrobus = (p.done.metrobus ?? 0) + 1;
    return soyle(q, m, pick2(w, yer === "koltuk" ? (q.ilk ? MBSOZ.yerIlk : MBSOZ.yer) : MBSOZ[yer]));
  }
  if (m < t.kalkis || m > q.in) return;
  const gecen = m - t.kalkis, hepsi = q.in - t.kalkis, ayakta = q.yer === "kapi" || q.yer === "orta" || q.yer === "verdi";
  if (q.ariza && m === q.ariza + 1) return;
  // a brake, once on the way, for whoever stands
  if (!q.sarsildi && gecen >= Math.max(1, Math.floor(hepsi * 0.25)) && ayakta && m < q.in && !koprude(q, m)) {
    q.sarsildi = true;
    if (!q.tut) bump(p, "moral", -0.8);
    bump(p, "sosyallik", 0.6);
    return soyle(q, m, pick2(w, q.tut ? MBSOZ.fren : MBSOZ.dustun));
  }
  if (q.dolu === 2 && !q.canta && !q.kacti && gecen === Math.max(2, Math.floor(hepsi * 0.8)) && p.money > 30 && rnd2(w) < 0.08) {
    const v = r2(Math.min(40, p.money * 0.06));
    if (fromPurse(w, v, "kayıp")) return soyle(q, m, MBSOZ.carpildi.replace("{tl}", tl(v)));
  }
  // it breaks down, about once in sixty rides; then one walks, and is looked at from both sides
  if (hepsi > 8 && gecen === Math.floor(hepsi * 0.7) && rnd2(w) < 0.016) {
    q.ariza = m;
    uyan(w, q, m);
    q.yer = "orta";
    q.in += 9;
    y.at += 9;
    if (q.kopru !== undefined && q.kopru > m) q.kopru += 9;
    p.sleepUntil = y.at;
    p.energy = enerji(p.energy - 4);
    return soyle(q, m, MBSOZ.ariza);
  }
  if (q.ariza && m >= q.ariza + 8) delete q.ariza;
  if (m === q.in && !q.kacti) {
    // whoever has not moved to the door in time may find it shut
    const olmaz = q.yanas || q.yer === "kapi" ? 0 : q.uyku ? 0.55 : q.dolu === 0 ? 0 : q.yer === "koltuk" ? 0.16 : 0.1 + 0.12 * q.dolu;
    uyan(w, q, m);
    if (olmaz && rnd2(w) < olmaz) {
      q.kacti = true;
      q.in += 2 * MB_ARA + 1;
      y.at += 2 * MB_ARA + 1;
      p.sleepUntil = y.at;
      return soyle(q, m, pick2(w, MBSOZ.kacti));
    }
  }
  if (m === q.in) {
    const v = ageOf(w) >= 65 ? 0 : mbIadesi(q.n);
    if (v > 0.005) Object.assign(p.done, { mbiade: v, mbiadeM: y.at + SURE });
    return;
  }
  if (m - q.sozM >= 6 && !q.uyku) soyle(q, m, pick2(w, q.dolu ? (q.yer === "koltuk" ? MBSOZ.oturan : MBSOZ.yolda) : geceMi(m) || todOf(m) >= hm(23) ? MBSOZ.gece : MBSOZ.sakin));
}
/** How many minutes of the game go by in a second: the walk is short, the platform leaves time to choose, and so do the bridge and the last two stations. */
export function mbHiz(w: World): number {
  const y = w.yolda!, t = y.bus!, q = t.mb!, m = minuteOf(w);
  if (m < t.kalkis - 3) return 22;
  if (m < t.kalkis) return q.sen === undefined ? 0.55 : 1.1;
  if (m >= q.in) return 14;
  if (koprude(q, m)) return 1.1;
  if (m < t.kalkis + 3 || m >= q.in - 3) return 1.4;
  return Math.max(1.6, (q.in - t.kalkis - 6) / 7);
}

// ---- the machine at the way out ------------------------------------------------------------------------------------------------------------------------
const SURE = 40;
export const iadeVar = (w: World): number => (w.player.done.mbiade && minuteOf(w) <= (w.player.done.mbiadeM ?? 0) ? w.player.done.mbiade : 0);
export function iadeGrup(w: World): { title: string; note?: string; lines?: [string, string][]; actions: { id: string; label: string; off?: string }[] }[] {
  const v = iadeVar(w), d = w.player.done;
  return [{
    title: "İade cihazı", note: v ? MBKAPI.iade : MBKAPI.not,
    lines: d.mbalindi || d.mbyandi ? [["Aldığın iade", tl(r2(d.mbalindi ?? 0))], ["Yanan", tl(r2(d.mbyandi ?? 0))]] : undefined,
    actions: v ? [{ id: "iade", label: `Kartını okut · ${tl(v)} geri` }] : [],
  }];
}
export function iadeAct(w: World): string {
  const v = iadeVar(w), d = w.player.done;
  if (!v) return "Cihaz “Bakiye tamam” dedi. Yani yok.";
  delete d.mbiade;
  delete d.mbiadeM;
  d.mbalindi = r2((d.mbalindi ?? 0) + v);
  w.player.money = r2(w.player.money + v);
  return fill(pick2(w, MBSOZ.iade), { tl: tl(v) });
}
/** What has not been asked for in time is lost. */
export function iadeDakika(w: World, m: number): void {
  const d = w.player.done;
  if (!d.mbiade || m <= (d.mbiadeM ?? 0) || w.player.held) return;
  d.mbyandi = r2((d.mbyandi ?? 0) + d.mbiade);
  w.toast = { text: MBSOZ.yandi.replace("{tl}", tl(d.mbiade)), tick: w.tick };
  delete d.mbiade;
  delete d.mbiadeM;
}
