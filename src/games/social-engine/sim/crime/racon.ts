// Where the street settles its own affairs: Karagümrük and Gaziosmanpaşa, and in a small way Ulus, Mamak and Karabağlar. There are two sides, the
// quarter's own corner (yerkose.ts) and one across from it, and between them a tension that has its days. One may listen, settle a quarrel over a chair,
// carry a word from one to the other, ask for what is owed; and on the night they mean to meet, stand in the middle, stand with one of them or stay at
// home. All of it is paid for: with the police's interest, a cut brow, a debt or a bad night. One can also stop. It comes after the first screen.
import type { RaconHal, World } from "../../core/types.ts";
import { dayOf, hm, minuteOf, todOf } from "../../core/time.ts";
import { hash, hashStr, pick2, rnd2 } from "../../core/rng.ts";
import { r2, tl } from "../../core/money.ts";
import { semtAdi, semtOf } from "../../world/areas/index.ts";
import { ALACAK, BORCLU, DARAMCIK_TARAF, HABER, HABER_YOL, MESELE, RACON, RAKIP, YOL, type Rakip } from "../../world/crime/racon.ts";
import { ALACAK_PL, BORCLU_PL, HABER_PL, HABER_YOL_PL, MESELE_PL, RACON_PL, YOL_PL } from "../../world/crime/raconpl.ts";
import { FIRST } from "../../world/district.ts";
import { hold } from "../body/vice.ts";
import type { Action, Group } from "../money/finance.ts";
import { fromPurse } from "../money/estate.ts";
import { chanceOf } from "../people/story.ts";
import { text } from "../phone.ts";
import { raconRate, train } from "../rpg.ts";
import { bump } from "../stats.ts";
import { burasi, ulkesi } from "../yer.ts";
import { startFight } from "./fight.ts";

const clamp = (v: number, lo = 0, hi = 100): number => Math.max(lo, Math.min(hi, v));
/** An evening is one evening until four in the morning. */
const gece = (m: number): number => dayOf(m - hm(4));
/** This side of the table: whoever holds the quarter's own corner. */
const tarafi = (semt: string): typeof DARAMCIK_TARAF | undefined => (semt === FIRST ? DARAMCIK_TARAF : semtOf(semt)?.kose);
/** What is said at it, in this country and in the other. */
const dil = (semt: string) => (ulkesi(semt) === "pl"
  ? { yol: YOL_PL, mesele: MESELE_PL, haber: HABER_PL, haberYol: HABER_YOL_PL, borclu: BORCLU_PL, alacak: ALACAK_PL, racon: RACON_PL }
  : { yol: YOL, mesele: MESELE, haber: HABER, haberYol: HABER_YOL, borclu: BORCLU, alacak: ALACAK, racon: RACON });
export const rakibi = (semt: string): Rakip | undefined => RAKIP[semt];
/** From this name on one's word is asked for at the table; how many days between one matter and the next. */
const SOZ = 8, ARA = 2, GERGIN = 64, UZAK = 30;
const zarUzeri = (w: World, semt: string, k: number): number => hash(w.seed ^ hashStr(semt), gece(minuteOf(w)), k);
export const raconu = (w: World, semt = burasi(w)): RaconHal | undefined => w.player.racon?.[semt];
/** How tense it is between them: what it has come to, for whoever has had a hand in it, or an ordinary day's. */
export const gerilim = (w: World, semt = burasi(w)): number => raconu(w, semt)?.ger ?? Math.round(clamp((RAKIP[semt]?.taban ?? 0) + (zarUzeri(w, semt, 11) - 0.5) * 16));
const halSozu = (v: number, semt: string): string => dil(semt).racon.hal.find(([ust]) => v < ust)![1];
const yaz = (w: World): RaconHal => ((w.player.racon ??= {})[burasi(w)] ??= { ger: gerilim(w), b: 0, n: 0 });
/** One's own corner's opinion is kept where it has always been (yerkose.ts). */
const aRel = (w: World, semt = burasi(w)): number => w.player.kose?.[semt]?.rel ?? 0;
function rel(w: World, a: number, b: number): void {
  const s = burasi(w), q = yaz(w);
  if (a) ((w.player.kose ??= {})[s] ??= { rel: 0, selam: -9, cay: -9, nobet: -9, kavga: -99, zarf: -99 }).rel = clamp(aRel(w) + a, -100);
  q.b = clamp(q.b + b, -100);
}
const nam = (w: World, v: number): void => void (w.player.law.racon = clamp(w.player.law.racon + v * (v > 0 ? raconRate(w.player) : 1)));
const isi = (w: World, v: number): void => void (w.player.law.heat = clamp(w.player.law.heat + v));
const ger = (w: World, v: number): void => void (yaz(w).ger = clamp(yaz(w).ger + v));
/** Out of it, for a month at least. */
export const uzakta = (w: World, semt = burasi(w)): boolean => {
  const c = raconu(w, semt)?.cikti;
  return c !== undefined && dayOf(minuteOf(w)) - c < UZAK;
};
const meselesi = (w: World, semt = burasi(w)): (typeof MESELE)[number] => dil(semt).mesele[(Math.floor(gece(minuteOf(w)) / ARA) + hashStr(semt)) % dil(semt).mesele.length];
const borclusu = (w: World, semt = burasi(w)): (typeof BORCLU)[number] => dil(semt).borclu[(Math.floor(gece(minuteOf(w)) / 3) + hashStr(semt)) % dil(semt).borclu.length];
const buGece = (w: World): boolean => raconu(w)?.gece === gece(minuteOf(w)) && (todOf(minuteOf(w)) >= hm(20) || todOf(minuteOf(w)) < hm(4));
const dun = (v: number | undefined, w: World, n: number): boolean => v !== undefined && gece(minuteOf(w)) - v < n;
const kapi = (off: string): { off?: string } => (off ? { off } : {});
const sans = (w: World, attr: Parameters<typeof chanceOf>[1]["attr"], diff: number): number => chanceOf(w.player, { attr, diff });
const ZAR = (v: number): string => ` · 🎲 %${Math.round(v * 100)}`;
const arayaSans = (w: World): number => clamp(sans(w, "karizma", 6) + w.player.law.racon / 250 - (gerilim(w) - 60) / 200 + Math.min(raconu(w)?.b ?? 0, aRel(w)) / 300, 0.05, 0.92);

/** What there is to do about it, for the page of the coffee house or of the corner. */
export function raconGrup(w: World): Group[] {
  const semt = burasi(w), r = RAKIP[semt], k = tarafi(semt), p = w.player, q = raconu(w);
  if (!r || !k) return [];
  const g = gerilim(w), durum: [string, string][] = [["İki taraf", `${k.tayfa} · ${r.tayfa}`], ["Sokak", halSozu(g, semt)]];
  if (uzakta(w)) return [{ title: "Masa", note: dil(semt).racon.cikti, lines: durum, actions: [] }];
  const out: Group[] = [];
  if (buGece(w)) out.push({
    title: "Bu gece", note: dil(semt).racon.gece, lines: durum, actions: [
      { id: "rc:araya", label: `Ortalarında dur${ZAR(arayaSans(w))}`, ...kapi(p.energy < 20 ? "ayakta duramıyorsun" : "") },
      { id: "rc:yan:a", label: `${k.reis}’${ek(k.reis)} yanında dur (kavga)`, ...kapi(p.energy < 20 ? "ayakta duramıyorsun" : "") },
      { id: "rc:yan:b", label: `${r.reis}’${ek(r.reis)} yanında dur (kavga)`, ...kapi(p.energy < 20 ? "ayakta duramıyorsun" : "") },
      { id: "rc:git", label: "Işığını söndür, karışma" },
    ],
  });
  const s = meselesi(w), soz = p.law.racon >= SOZ || aRel(w) >= 15;
  out.push({
    title: "Masadaki mesele", note: dun(q?.mes, w, ARA) ? dil(semt).racon.bitti : s.soz, ...(out.length ? {} : { lines: durum }), actions: dun(q?.mes, w, ARA) ? [] : [
      { id: "rc:dinle", label: "Sus, dinle", not: "15 dk", ...kapi(dun(q?.dinle, w, 1) ? "bugün dinledin" : "") },
      ...YOL.map((y): Action => ({ id: `rc:yol:${y.id}`, label: `${y.ad}${ZAR(sans(w, ...y.zar))}`, ...kapi(soz ? "" : `sözün geçmez, racon ${SOZ}`) })),
    ],
  });
  if (soz || q) {
    const h = dil(semt).haber[(gece(minuteOf(w)) + hashStr(semt)) % dil(semt).haber.length], [kimden, kime] = gece(minuteOf(w)) % 2 ? [k.reis, r.yer] : [r.reis, k.yer];
    out.push({
      title: "Bir söz var", note: dun(q?.haber, w, 2) ? "Bugün gidecek bir söz yok." : `${kimden}: ${h} Gideceği yer ${kime}.`, actions: dun(q?.haber, w, 2) ? [] : (["aynen", "yumusak", "sert"] as const).map((v) => ({ id: `rc:haber:${v}`, label: dil(semt).haberYol[v].ad, not: "30 dk", ...kapi(p.energy < 12 ? "yorgunsun" : "") })),
    });
    const b = borclusu(w), son = dun(q?.alacak, w, 3);
    out.push({
      title: "Alacak", note: son ? "Üç günde bir kapı çalınır, fazlası ayıp." : `${b.ad}, ${tl(b.tl)}. ${b.soz}`, actions: son ? [] : [
        { id: "rc:alacak:sure", label: dil(semt).alacak.sure.ad }, { id: "rc:alacak:iste", label: dil(semt).alacak.iste.ad }, { id: "rc:alacak:ode", label: `${dil(semt).alacak.ode.ad} · ${tl(b.tl)}`, ...kapi(p.money + p.fin.bank < b.tl ? "para yetmiyor" : "") }, { id: "rc:alacak:don", label: dil(semt).alacak.don.ad },
      ],
    });
  }
  if ((q?.n ?? 0) >= 4) out.push({ title: "Yeter", note: "Bir ay kimse seni masaya çağırmaz. Polis de.", actions: [{ id: "rc:cik", label: "Bu işlerden elini çek" }] });
  return out;
}
/** The possessive of a name that is not in the lists: "Sırrı'nın", "Osman'ın". */
function ek(ad: string): string {
  const v = [...ad.toLocaleLowerCase("tr")].reverse().find((c) => "aeıioöuü".includes(c)) ?? "a", son = "aeıioöuü".includes(ad.at(-1)!.toLocaleLowerCase("tr"));
  return `${son ? "n" : ""}${"aı".includes(v) ? "ı" : "ei".includes(v) ? "i" : "ou".includes(v) ? "u" : "ü"}n`;
}

export function raconAct(w: World, action: string): string {
  const [, verb, arg] = action.split(":"), p = w.player, semt = burasi(w), r = RAKIP[semt], k = tarafi(semt), izin = raconGrup(w).flatMap((g) => g.actions).find((a) => a.id === action);
  if (!r || !k || !izin) return "";
  if (izin.off) return `${izin.off.replace(/^./, (c) => c.toLocaleUpperCase("tr"))}.`;
  const q = yaz(w), n = gece(minuteOf(w));
  if (verb === "dinle") {
    q.dinle = n;
    train(w, "sokak", 3);
    hold(w, "semt", 15);
    return pick2(w, dil(semt).racon.dinle);
  }
  q.n += 1;
  if (verb === "yol") {
    const i = dil(semt).yol.findIndex((y) => y.id === arg), y = dil(semt).yol[i], s = meselesi(w), ok = rnd2(w) < sans(w, ...y.zar);
    q.mes = n;
    train(w, y.zar[0], ok ? 6 : 3);
    hold(w, "semt", 40);
    if (ok) {
      nam(w, i === 2 ? 1.6 : 1);
      bump(p, "itibar", i === 2 ? 0.4 : 1);
      bump(p, "taninirlik", 0.5);
      ger(w, i === 1 ? -11 : i ? -4 : -7);
      rel(w, 3, 3);
      return `🎲 Tuttu. ${s.olur[i]}`;
    }
    bump(p, "moral", -2);
    if (i === 2) isi(w, 1.5);
    ger(w, i === 2 ? 7 : 2);
    rel(w, -1, -1);
    return `🎲 Tutmadı. ${pick2(w, y.olmaz)}`;
  }
  if (verb === "haber") {
    const v = arg as "aynen" | "yumusak" | "sert", a = n % 2;
    q.haber = n;
    p.energy = Math.max(4, p.energy - 6);
    train(w, v === "yumusak" ? "karizma" : "sokak", 3);
    ger(w, v === "aynen" ? 3 : v === "yumusak" ? -8 : 13);
    // whoever softens a word is thanked by the one who gets it, and found out now and then by the one who sent it
    const duyuldu = v !== "aynen" && rnd2(w) < 0.3;
    rel(w, a ? (duyuldu ? -9 : 2) : v === "yumusak" ? 4 : -1, a ? (v === "yumusak" ? 4 : -1) : duyuldu ? -9 : 2);
    if (v === "sert") isi(w, 2);
    nam(w, v === "aynen" ? 0.6 : 0.2);
    hold(w, "semt", 30);
    return `${pick2(w, dil(semt).haberYol[v].soz)}${duyuldu ? " Akşama ne dediğin değil, ne demediğin duyuldu." : ""}`;
  }
  if (verb === "alacak") {
    const b = borclusu(w);
    q.alacak = n;
    hold(w, "semt", 40);
    if (arg === "ode") {
      if (!fromPurse(w, b.tl, "ikram")) return "Para yetmiyor.";
      bump(p, "itibar", 2);
      bump(p, "maneviyat", 4);
      bump(p, "moral", 5);
      rel(w, 2, 1);
      return pick2(w, dil(semt).alacak.ode.soz);
    }
    if (arg === "sure") {
      bump(p, "itibar", 0.8);
      bump(p, "maneviyat", 1);
      rel(w, -2, 1);
      return pick2(w, dil(semt).alacak.sure.soz);
    }
    if (arg === "don") {
      const yalan = rnd2(w) < 0.4;
      rel(w, yalan ? -8 : -1, 0);
      train(w, "maske", 4);
      return dil(semt).alacak.don.soz[yalan ? 0 : 1];
    }
    // whoever has it pays, and one is given a share of it; whoever has not is asked in front of the whole street
    isi(w, b.var ? 3 : 5);
    if (b.var && rnd2(w) < 0.35 + sans(w, "sokak", 5) * 0.6) {
      const pay = Math.round(b.tl * 0.16);
      p.money = r2(p.money + pay);
      nam(w, 1.2);
      rel(w, 5, -2);
      train(w, "sokak", 5);
      return `${pick2(w, dil(semt).alacak.iste.tuttu)} Payın ${tl(pay)}.`;
    }
    bump(p, "itibar", b.var ? -0.5 : -2);
    bump(p, "maneviyat", b.var ? -1 : -4);
    bump(p, "moral", b.var ? -1 : -4);
    ger(w, 3);
    return dil(semt).alacak.iste.olmadi[b.var ? 1 : 0];
  }
  if (verb === "araya") {
    const ok = rnd2(w) < arayaSans(w);
    delete q.gece;
    p.energy = Math.max(4, p.energy - 14);
    train(w, "karizma", ok ? 9 : 5);
    hold(w, "semt", 45);
    if (ok) {
      ger(w, -34);
      nam(w, 4);
      bump(p, "itibar", 4);
      bump(p, "taninirlik", 1.5);
      rel(w, 9, 9);
      return `🎲 Tuttu. ${pick2(w, dil(semt).racon.araya)}`;
    }
    ger(w, -14);
    bump(p, "saglik", -9);
    bump(p, "moral", -4);
    isi(w, 5);
    nam(w, 1);
    return `🎲 Tutmadı. ${pick2(w, dil(semt).racon.arayaOlmaz)}`;
  }
  if (verb === "yan") {
    const a = arg === "a", karsi = a ? r.reis : k.reis;
    delete q.gece;
    q.kavga = a ? "a" : "b";
    startFight(w, { name: karsi, skill: k.kuvvet, armed: 1 }, "yer", true);
    if (w.fight) w.fight.look = a ? { ...k.look[1], top: (k.look[1].top + 4) % 12 } : k.look[0];
    return "";
  }
  if (verb === "git") {
    delete q.gece;
    dagildi(w, semt, q);
    return "Işığını söndürdün. Dışarıdan önce ses geldi, sonra sessizlik. Sessizliği daha uzundu.";
  }
  if (verb === "cik") {
    q.cikti = dayOf(minuteOf(w));
    q.n = 0;
    delete q.gece;
    rel(w, -12, -12);
    isi(w, -10);
    bump(p, "moral", 5);
    bump(p, "maneviyat", 4);
    return dil(semt).racon.cik;
  }
  return "";
}
/** They have met without one: windows, shutters, and a quieter week. */
function dagildi(w: World, semt: string, q: RaconHal): void {
  q.ger = Math.max(RAKIP[semt].taban * 0.6, q.ger - 30);
  if (w.place === semt) w.toast = { text: dil(semt).racon.uzak, tick: w.tick };
}
/** A fight at the corner has ended (yerkose.ts asks here first): was it theirs? */
export function raconKavga(w: World, how: string): string {
  const semt = burasi(w), q = raconu(w, semt), yan = q?.kavga;
  if (!q || !yan) return "";
  delete q.kavga;
  const iyi = how === "yendi" || how === "korkuttu", v = iyi ? 14 : how === "yatisti" ? 2 : 4;
  rel(w, yan === "a" ? v : -18, yan === "b" ? v : -18);
  isi(w, 7);
  ger(w, iyi ? -22 : -10);
  nam(w, iyi ? 4 : 0.5);
  return iyi ? dil(semt).racon.kazandin : dil(semt).racon.kaybettin;
}

/** What goes on there whether one is in it or not, for the quarters one has had a hand in: at noon it drifts, at eight they may mean to meet, at four it is over. */
export function raconMinute(w: World, m: number): void {
  const l = w.player.racon, tod = todOf(m);
  if (!l || (tod !== hm(12) && tod !== hm(4))) return;
  for (const semt in l) {
    const q = l[semt], r = RAKIP[semt];
    if (!r) continue;
    if (tod === hm(4)) {
      if (q.gece !== undefined && q.gece < gece(m)) {
        delete q.gece;
        dagildi(w, semt, q);
        if (!uzakta(w, semt)) text(w, "gizli", dil(semt).racon.mesaj.cam.replace("{semt}", semtAdi(semt)));
      }
      continue;
    }
    q.ger = clamp(q.ger + (r.taban - q.ger) * 0.12 + (rnd2(w) - 0.46) * 11);
    if (q.gece === undefined && q.ger >= GERGIN && rnd2(w) < (q.ger - 50) / 90) {
      q.gece = gece(m);
      if (!uzakta(w, semt)) text(w, "gizli", dil(semt).racon.mesaj.gergin.replace("{semt}", semtAdi(semt)));
    }
  }
}
