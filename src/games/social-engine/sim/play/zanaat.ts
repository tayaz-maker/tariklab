// A second shelf of what one's own hands and eyes are for. Five sentences, one an evening, that make a story, and a magazine that sends it back; something on
// two needles that takes as many evenings as it takes; twelve photographs and twelve birds, each of which is only there at its own hour; a pantry in
// September with whoever comes to help; twelve boards on which it is one move to mate; a series that is made in the quarter for a week. None of it pays like
// work. What comes up by itself is asked on the page of sim/play/dis.ts ("zan"); the words are in world/play/zanaat.ts. It comes after the first screen (core/late.ts).
import { disarida } from "../yer.ts";
import type { Career, ConvoOpt, Npc, World, Zanaat } from "../../core/types.ts";
import { DAY, clockText, dateOf, dateText, dayOf, dowOf, hm, minuteOf, todOf } from "../../core/time.ts";
import { hash, hashStr } from "../../core/rng.ts";
import { r2, tl } from "../../core/money.ts";
import { seasonOf, sunset } from "../../core/season.ts";
import { SERVICES, areaName } from "../../world/district.ts";
import type { Tale } from "../../world/crime/nizam.ts";
import type { Sahne } from "../../world/play/oyun.ts";
import {
  DERGI, DIZI, FOTO, IMZA, KARELER, KISLIK, KISLIKLAR, KITAP, KUS, KUSLAR, ORGU, ORGULER, SATRANC, SERGI, SERGI_SOZ, SET, SET_SOZ, TON_AD, YAZI, YAZI_ADI, YAZI_BAS, YAZI_OLDU, YAZI_SOR, type Kislik, type Orgu, type Ton,
} from "../../world/play/zanaat.ts";
import { HOBILER, type HobiId } from "../../world/play/hobi.ts";
import { TAHTALAR, hamleAdi } from "../../world/play/tahta.ts";
import { waterOn } from "../money/bills.ts";
import { duy, halOf } from "../body/duygu.ts";
import { fromPurse } from "../money/estate.ts";
import { evOf, mutfakOf } from "../family/ev.ts";
import type { Group, View as Sheet } from "../money/finance.ts";
import { rumour } from "../people/gossip.ts";
import { EVDE, aletVar, calisWhy, hobiOf, ilerle, kac, tuvale, yolu, type Kapi } from "./hobi.ts";
import { huyVar } from "../body/heves.ts";
import { FURN, atHome, order } from "../family/house.ts";
import { isRaining, visible } from "../people/npc.ts";
import { hasNumber, text } from "../phone.ts";
import { train } from "../rpg.ts";
import { bump } from "../stats.ts";
import { clamp, leave, who } from "../people/told.ts";
import { hold } from "../body/vice.ts";

type At = NonNullable<Career["at"]>;
export const emptyZanaat = (): Zanaat => ({ yaz: [], oyku: [], sis: null, orulen: [], kare: {}, kus: {}, kavanoz: [], mat: 0, set: null, sira: [], f: {} });
export const zanOf = (w: World): Zanaat => (w.player.zanaat ??= emptyZanaat());
const one = <T>(w: World, l: readonly T[], k: number): T => l[Math.floor(hash(w.seed, minuteOf(w), k) * l.length)];
/** How an ordinary hour of it was: one thing is said to whoever is learning, another to whoever has learnt. */
const soz = (w: World, id: HobiId, k: number): string => one(w, kac(w.player, id) >= 3 ? HOBILER[id].usta : HOBILER[id].acemi, k);
const bos = (w: World): boolean => {
  const p = w.player;
  return !p.career.at && !p.held && !p.sleepUntil && !w.convo && !w.fight && !w.chase && !p.ride && !p.opening?.at && !w.over && p.gezi?.plan?.st !== "icinde";
};
const sirala = (w: World, id: string, days: number, own = false): void => {
  const z = zanOf(w);
  if (!z.sira.some((q) => q.id === id)) z.sira.push({ id, until: dayOf(minuteOf(w)) + days, ...(own ? { own: 1 as const } : {}) });
};
const sor = (w: World, id: string, own: boolean): void => void (w.player.career.at = { k: "dis", id: `zan:${id}`, m: minuteOf(w), what: "zanaat", step: 0, ...(own ? { score: 1 } : {}) });
/** So many minutes; whoever has a hand for it needs fewer. */
const sure = (w: World, dk: number): number => Math.round(dk * (huyVar(w.player, "pratik") ? 0.75 : 1));
/** An hour of any of them: tired, a little lighter, a step further. */
function saat(w: World, id: HobiId, xp: number, dk: number, enerji = 5): string {
  const p = w.player,
    h = hobiOf(w),
    day = dayOf(minuteOf(w)),
    n = h.f[`g:${id}`] === day ? (h.f[`n:${id}`] ?? 0) + 1 : 1;
  h.f[`g:${id}`] = day;
  h.f[`n:${id}`] = n;
  h.f[`t:${id}`] = (h.f[`t:${id}`] ?? 0) + 1;
  h.f.saat = (h.f.saat ?? 0) + 1;
  p.energy = Math.max(6, p.energy - enerji);
  p.done.restDay = day;
  bump(p, "moral", n === 1 ? 3 : 1);
  hold(w, "hobi", sure(w, dk));
  return ilerle(w, id, xp * (n === 1 ? 1 : n === 2 ? 0.55 : 0.25));
}

// ---- a story, a sentence an evening ----------------------------------------------------------------------------------------------------------------------------------------
const TONLAR: Ton[] = ["h", "k", "t"];
/** The three sentences that could stand there: one of each sort, and never those of the last story. */
export const adaylar = (w: World): number[] => {
  const z = zanOf(w),
    n = z.yaz.length;
  return TONLAR.map((_, t) => t * 3 + ((Math.floor(hash(w.seed, n * 7 + t, 9601) * 3) + z.oyku.length) % 3));
};
export function yazWhy(w: World): string {
  const z = zanOf(w);
  return calisWhy(w, "yazi") || (z.f.yazGun === dayOf(minuteOf(w)) ? "bir akşam, bir cümle" : "");
}
/** A story as it reads. */
export const oku = (o: Pick<Zanaat["oyku"][number], "c">): string => o.c.map((i, n) => YAZI[n][i][1]).join(" ");
function cumleYaz(w: World, i: number): string {
  if (yazWhy(w)) return "Olmaz.";
  const p = w.player,
    z = zanOf(w),
    m = minuteOf(w),
    n = z.yaz.length,
    [ton] = YAZI[n][i],
    fits = n === 0 || YAZI[n - 1][z.yaz[n - 1]][0] === ton;
  z.yaz.push(i);
  z.f.yazGun = dayOf(m);
  const up = saat(w, "yazi", 13, 45);
  if (z.yaz.length < YAZI.length) {
    p.house.laf = `${n ? one(w, YAZI_OLDU[fits ? "uydu" : "uymadi"], 9603) : soz(w, "yazi", 9603)}${up}`;
    return "Yazıyorsun…";
  }
  // five of them: it has a sound, a name, and is as good as its sentences get on
  const tons = z.yaz.map((c, k) => YAZI[k][c][0]),
    main = TONLAR.map((t) => [t, tons.filter((q) => q === t).length] as [Ton, number]).sort((a, b) => b[1] - a[1])[0][0],
    turn = tons.filter((t, k) => k && t === tons[k - 1]).length,
    hal = halOf(p),
    q = clamp(0.2 + kac(p, "yazi") * 0.1 + turn * 0.07 + (hal === "ilham" ? 0.1 : hal === "keder" && main === "h" ? 0.09 : hal === "nese" && main === "k" ? 0.06 : 0) + hash(w.seed, m, 9605) * 0.18, 0.05, 1),
    names = YAZI_ADI[main],
    used = new Set(z.oyku.map((o) => o.ad)),
    ad = names.find((x) => !used.has(x)) ?? `${names[z.oyku.length % names.length]}, yine`;
  z.oyku.push({ ad, ton: main, c: z.yaz, q: Math.round(q * 100) / 100, m });
  if (z.oyku.length > 12) z.oyku.shift();
  z.yaz = [];
  p.done.oyku = (p.done.oyku ?? 0) + 1;
  hobiOf(w).f.eser = (hobiOf(w).f.eser ?? 0) + 1;
  duy(w, "eserin", `“${ad}”`);
  p.house.laf = `Son cümle de oturdu. Baştan sona bir kere okudun; adını koydun: “${ad}”. ${TON_AD[main].replace(/^./, (c) => c.toLocaleUpperCase("tr"))} bir şey oldu.${up}`;
  return "Yazıyorsun…";
}
/** Into an envelope: the answer takes weeks. */
function yolla(w: World, i: number): string {
  const z = zanOf(w),
    o = z.oyku[i],
    m = minuteOf(w);
  if (!o || o.st) return "";
  if (z.oyku.some((q) => q.st === "zarf")) return "Birini bekliyorlar daha. İki hikâyeyi yan yana koyarsan birbirlerine bakarlar.";
  if (!fromPurse(w, 4, "ikram")) return `Pul ${tl(4)}.`;
  o.st = "zarf";
  o.gel = (dayOf(m) + 18 + Math.floor(hash(w.seed, m, 9607) * 38)) * DAY + hm(11);
  return DERGI.yolla.replace("{ad}", o.ad);
}
/** The answer from the magazine. */
export const kabulSans = (q: number, once: number): number => clamp(q * 1.15 - 0.3 + Math.min(0.15, once * 0.05), 0.02, 0.92);
function dergiCevap(w: World, o: Zanaat["oyku"][number]): void {
  const p = w.player,
    z = zanOf(w),
    ok = hash(w.seed, hashStr(o.ad), 9609) < kabulSans(o.q, p.done.dergi ?? 0);
  o.st = ok ? "kabul" : "ret";
  if (!ok) {
    text(w, "dergi", one(w, DERGI.ret, 9611).replace("{ad}", o.ad), { kind: "bilgi" });
    return void (z.f.ret = (z.f.ret ?? 0) + 1);
  }
  const pay = Math.round((40 + o.q * 70) / 5) * 5;
  p.fin.bank = r2(p.fin.bank + pay);
  p.done.dergi = (p.done.dergi ?? 0) + 1;
  bump(p, "taninirlik", 3);
  bump(p, "itibar", 1.5);
  text(w, "dergi", one(w, DERGI.kabul, 9613).replace("{ad}", o.ad).replace("{tl}", tl(pay)), { kind: "bilgi" });
  rumour(w, "kupa", "sen", DERGI.gazete.replace("{n}", p.name.split(" ")[0]).replace("{ad}", o.ad), 4, ["nurettin", "muzeyyen"]);
}
/** Four stories, one of them in print, and the paper paid for: it is a book. */
export const KITAP_TL = 520;
function kitapGrup(w: World): Group[] {
  const p = w.player,
    z = zanOf(w),
    m = minuteOf(w);
  if (z.kitap) {
    const k = z.kitap;
    return [{ title: `Kitabın: “${k.ad}”`, note: k.imza ? `Basılıyor. İmza günü ${dateText(k.imza, false)}, ${clockText(k.imza)}, Sahaf Pasajı.` : `${100 - k.kalan} kitap yerine ulaştı, ${k.kalan} tanesi Sahaf'ta bekliyor.`, actions: [] }];
  }
  if ((p.done.dergi ?? 0) < 1 || z.oyku.length < 4) return [];
  return [{ title: "Dört öykü, bir kapak", note: KITAP.bas.replace("{tl}", tl(KITAP_TL)), actions: [{ id: "kitap", label: `Bastır · ${tl(KITAP_TL)}`, ...(p.money + p.fin.bank < KITAP_TL ? { off: "param yetmiyor" } : m < 0 ? { off: "" } : {}) }] }];
}
function kitapBas(w: World): string {
  const z = zanOf(w),
    m = minuteOf(w),
    best = [...z.oyku].sort((a, b) => b.q - a.q)[0];
  if (z.kitap || z.oyku.length < 4 || (w.player.done.dergi ?? 0) < 1) return "";
  if (!fromPurse(w, KITAP_TL, "ikram")) return `Kâğıt bekletmez: ${tl(KITAP_TL)}.`;
  let day = dayOf(m) + 20;
  while (dowOf(day * DAY) !== 5) day++;
  z.kitap = { ad: best.ad, q: z.oyku.reduce((a, o) => a + o.q, 0) / z.oyku.length, kalan: 100, imza: day * DAY + hm(15), kac: 0 };
  return `Matbaacı kâğıdı eliyle tarttı, başını salladı. İmza günü: ${dateText(z.kitap.imza!, false)}, ${clockText(z.kitap.imza!)}, Sahaf Pasajı.`;
}
const PASAJ = { x: 18.5, y: 10.4 };

// ---- two needles ----------------------------------------------------------------------------------------------------------------------------------------------------------------
const orgu = (id: string): Orgu => ORGULER.find((o) => o.id === id)!;
function sisBasla(w: World, id: string): string {
  const z = zanOf(w),
    o = orgu(id);
  if (!o || z.sis || calisWhy(w, "orgu")) return "Olmaz.";
  if (!fromPurse(w, o.yun, "ikram")) return `Yünü ${tl(o.yun)}.`;
  z.sis = { id, n: 0, q: 0 };
  return ORGU.sok.replace("{ad}", o.ad).replace("{n}", String(o.saat));
}
/** An hour of it, by hand or by habit. `el`: how well the row went (sim/play/el6.ts), or null. */
export function or_(w: World, el: number | null): string {
  const p = w.player,
    z = zanOf(w),
    s = z.sis;
  if (!s || calisWhy(w, "orgu")) return "Olmaz.";
  const o = orgu(s.id),
    q = clamp(0.3 + kac(p, "orgu") * 0.1 + (el === null ? (hash(w.seed, minuteOf(w), 9615) - 0.5) * 0.3 : (el - 0.45) * 0.5), 0.05, 1);
  s.q = (s.q * s.n + q) / (s.n + 1);
  s.n++;
  const up = saat(w, "orgu", 11 + (el === null ? 1 : el * 6), 55, 3);
  if (s.n < o.saat) {
    p.house.laf = `${soz(w, "orgu", 9617)} ${o.ad}: ${s.n}/${o.saat}.${up}`;
    return "Şişler konuşuyor…";
  }
  z.orulen.push({ id: s.id, q: Math.round(s.q * 100) / 100 });
  z.sis = null;
  p.done.orgu = (p.done.orgu ?? 0) + 1;
  hobiOf(w).f.eser = (hobiOf(w).f.eser ?? 0) + 1;
  duy(w, "eserin", `kendi ördüğün ${o.ad.toLocaleLowerCase("tr")}`);
  p.house.laf = `${o.t}${up}`;
  return "Son ilmek…";
}
/** What is worn of it goes to the other clothes (sim/body/wear.ts); socks go on the feet and stay there. */
const GIYILIR: Record<string, string> = { bere: "bere", atki: "atki", kazak: "kazak" };
/** What somebody would give for it: the wool, and very little for the evenings. */
export const orguDeger = (o: { id: string; q: number }): number => Math.round((orgu(o.id).yun + (orgu(o.id).tl - orgu(o.id).yun) * (0.35 + o.q * 0.75)) * 2) / 2;
function orguAct(w: World, what: string, i: number): string {
  const p = w.player,
    z = zanOf(w),
    x = z.orulen[i],
    m = minuteOf(w);
  if (!x) return "";
  const o = orgu(x.id);
  if (what === "giy") {
    if (!atHome(w)) return "Ayna evde.";
    if (x.id === "corap") {
      if (hobiOf(w).f.corap) return "Ayağında bir çift var zaten; üst üste giyilirse ayakkabı küser.";
      hobiOf(w).f.corap = 1;
    } else {
      const k = GIYILIR[x.id];
      if (!k) return "";
      const id = Math.max(0, ...p.closet.has.map((g) => g.id)) + 1;
      p.closet.has.push({ id, k, col: k === "bere" || k === "atki" ? 0 : Math.floor(hash(w.seed, m, 9619) * 12) });
      if (k === "kazak") p.closet.on.ust = id;
      else p.closet.on.bas = id;
    }
    z.orulen.splice(i, 1);
    bump(p, "moral", 3);
    return ORGU.giydi.replace("{ad}", o.ad);
  }
  if (what === "sat") {
    if (dayOf(m) - (z.f.orguSat ?? -99) < 6) return "Bu hafta bir tane gitti bile. El işi seri olmaz.";
    z.f.orguSat = dayOf(m);
    const got = orguDeger(x);
    z.orulen.splice(i, 1);
    p.money = r2(p.money + got);
    return `Pazardan Bayram tezgâhının ucuna koydu; öğlene kalmadı. ${tl(got)}. Saatine bölme, üzülürsün.`;
  }
  return "";
}

// ---- twelve photographs ------------------------------------------------------------------------------------------------------------------------------------------------------------
const near = (w: World, x: number, y: number, r: number): boolean => Math.hypot(w.player.x - x, w.player.y - y) < r;
const svcNear = (w: World, id: string, r: number): boolean => SERVICES.some((s) => s.id === id && near(w, s.x, s.y, r));
const sunrise = (day: number): number => 1560 - sunset(day);
/** Nights on which it is round, to within a day and a half: the moon that stood over 11 April 2017, and every one since. */
export const dolunay = (day: number): boolean => {
  const k = (((day + 6.9) % 29.530588) + 29.530588) % 29.530588;
  return k < 1.5 || k > 29.530588 - 1.5;
};
const kiyida = (w: World): boolean => w.player.y > 24.5;
const isDark = (m: number): boolean => todOf(m) > sunset(dayOf(m)) + 20 || todOf(m) < sunrise(dayOf(m)) - 20;
/** What waits here now, of the twelve. */
export function kareNow(w: World): string[] {
  const m = minuteOf(w),
    tod = todOf(m),
    day = dayOf(m),
    { mo } = dateOf(m),
    up = sunrise(day),
    p = w.player,
    wet = isRaining(w, m),
    [, , , snow] = seasonOf(mo, dateOf(m).d);
  const is: Record<string, boolean> = {
    sabah: tod >= up - 15 && tod < up + 75 && (svcNear(w, "sikkale", 6) || svcNear(w, "kangele", 6)),
    sis: kiyida(w) && tod >= hm(6) && tod < hm(10, 30) && w.weather.kind === "cloudy" && m >= w.weather.from && m < w.weather.to && (mo >= 10 || mo <= 4),
    kar: snow > 0.6 && tod >= hm(6) && tod < hm(9, 30),
    yagmur: wet && snow < 0.5 && Math.abs(p.y - 11.5) < 3.2,
    marti: tod >= hm(9) && tod < hm(18) && !wet && near(w, 24, 29, 6),
    pazar: dowOf(m) === 1 && tod >= hm(9) && tod < hm(14) && p.x > 86 && p.y > 13 && p.y < 23 && !disarida(w),
    neon: wet && isDark(m) && p.x < 50 && p.y < 25,
    kedi: !isDark(m) && w.cats.some((c) => Math.hypot(c.x - p.x, c.y - p.y) < 2.4),
    cinar: (mo === 10 || mo === 11) && !isDark(m) && svcNear(w, "agac", 5),
    balik: tod >= up - 60 && tod < up + 60 && kiyida(w) && p.x < 48,
    ay: dolunay(day) && isDark(m) && svcNear(w, "sikkale", 7),
    bos: tod >= hm(2) && tod < hm(4) && !w.npcs.some((n) => visible(n) && Math.hypot(n.x - p.x, n.y - p.y) < 9),
  };
  return KARELER.filter((k) => is[k.id]).map((k) => k.id);
}
export function cekWhy(w: World): string {
  const p = w.player;
  if (!aletVar(p, "foto")) return "makinen yok";
  if (atHome(w) || p.on !== null) return "sokakta olur";
  if (p.held || p.sleepUntil || w.convo) return "şimdi olmaz";
  if (p.energy < 8) return "yorgunsun";
  return minuteOf(w) - (zanOf(w).f.cekti ?? -1e9) < 25 ? "film sarılıyor" : "";
}
/** Three frames of film and paper. */
export const FILM_TL = 1.5;
/** `el`: how well it was caught (sim/play/el6.ts), or null. */
export function cek(w: World, el: number | null): string {
  if (cekWhy(w)) return "Olmaz.";
  const p = w.player,
    z = zanOf(w),
    m = minuteOf(w);
  if (!fromPurse(w, FILM_TL, "ikram")) return `Film ${tl(FILM_TL)}.`;
  z.f.cekti = m;
  const lv = kac(p, "foto"),
    q = Math.round(clamp(0.1 + lv * 0.09 + (el === null ? hash(w.seed, m, 9621) * 0.42 : el * 0.55), 0.05, 1) * 100) / 100,
    here = kareNow(w),
    id = here.find((k) => !z.kare[k]) ?? here.find((k) => z.kare[k].q < q) ?? here[0],
    k = KARELER.find((x) => x.id === id);
  const up = saat(w, "foto", 8 + q * 10, 15, 2);
  p.done.kare = (p.done.kare ?? 0) + 1;
  if (!k || q < 0.24) {
    p.house.laf = `${soz(w, "foto", 9623)}${up}`;
    return "Deklanşör…";
  }
  const had = z.kare[k.id];
  if (had && had.q >= q) p.house.laf = `${FOTO.ayni.replace("{ad}", k.ad)}${up}`;
  else {
    z.kare[k.id] = { q, m, ...(had?.d ? { d: had.d } : {}) };
    p.house.laf = `${had ? FOTO.daha.replace("{ad}", k.ad) : `${FOTO.oldu.replace("{ad}", k.ad)} ${k.t}`}${up}`;
    if (!had) duy(w, "eserin", `“${k.ad}”`, 0.8);
  }
  if (Object.keys(z.kare).length >= 8 && !z.f.davet) {
    z.f.davet = dayOf(m);
    sirala(w, "sergi:0", 40);
  }
  return "Deklanşör…";
}

/** What a photograph is of: the place where one stood, thirty-six dots by twenty-four, for the one that has just been taken (the page looks, ui/app.ts). */
export const KADRAJ = { en: 36, boy: 24, nokta: 6 };
export function albume(w: World, gor: ArrayLike<number>): void {
  const z = zanOf(w),
    q = Object.values(z.kare).find((k) => k.m === z.f.cekti);
  if (q) q.d = tuvale(gor, 5, q.m, KADRAJ);
}

// ---- twelve birds --------------------------------------------------------------------------------------------------------------------------------------------------------------------
/** Which of them could be seen or heard from here. */
export function kusNow(w: World): string[] {
  const m = minuteOf(w),
    tod = todOf(m),
    day = dayOf(m),
    { mo, d } = dateOf(m),
    up = sunrise(day),
    down = sunset(day),
    p = w.player,
    lit = tod > up && tod < down,
    trees = p.x > 104 || p.y > 22 || svcNear(w, "agac", 9),
    wet = isRaining(w, m);
  const is: Record<string, boolean> = {
    marti: kiyida(w), serce: lit, kumru: lit && mo >= 3 && mo <= 9, karga: Math.abs(tod - up) < 60 || Math.abs(tod - down) < 60, saksagan: lit && trees,
    karabatak: kiyida(w) && tod > up && tod < hm(12), kirlangic: mo >= 4 && mo <= 9 && tod > hm(15) && tod < down && !wet, ebabil: mo >= 5 && mo <= 8 && tod > down - 110 && tod < down + 15 && !wet,
    leylek: ((mo === 3 && d >= 18) || mo === 8) && tod >= hm(10) && tod < hm(15) && !wet, yalicapkini: (mo >= 11 || mo <= 2) && kiyida(w) && p.x > 60 && tod > up && tod < hm(11),
    sigircik: (mo >= 10 || mo <= 2) && tod > down - 60 && tod < down + 15 && !wet, baykus: (tod < hm(4, 30) || tod > hm(23, 30)) && trees,
  };
  return KUSLAR.filter((k) => is[k.id]).map((k) => k.id);
}
export function bakWhy(w: World): string {
  const p = w.player;
  if (!p.house.items.some((i) => i.k === "durbun")) return "dürbünün yok";
  if (atHome(w) || p.on !== null) return "dışarıda olur";
  if (p.held || p.sleepUntil || w.convo) return "şimdi olmaz";
  return "";
}
export function kusBak(w: World): string {
  if (bakWhy(w)) return "Olmaz.";
  const p = w.player,
    z = zanOf(w),
    m = minuteOf(w),
    l = kusNow(w),
    fresh = l.filter((k) => !z.kus[k]),
    seen = hash(w.seed, m, 9625) < 0.86,
    id = seen ? (fresh.length ? fresh[Math.floor(hash(w.seed, m, 9627) * fresh.length)] : l[Math.floor(hash(w.seed, m, 9629) * l.length)]) : undefined,
    k = KUSLAR.find((x) => x.id === id);
  p.done.restDay = dayOf(m);
  bump(p, "moral", k && !z.kus[k.id] ? 4 : 1.5);
  hold(w, "hobi", sure(w, 20));
  if (!k) p.house.laf = one(w, KUS.yok, 9631);
  else if (z.kus[k.id]) p.house.laf = KUS.eski.replace("{ad}", k.ad.toLocaleLowerCase("tr"));
  else {
    z.kus[k.id] = m;
    train(w, "zihin", 5);
    p.done.kus = Object.keys(z.kus).length;
    p.house.laf = `${k.ad}. ${k.t}`;
    if (p.done.kus === KUSLAR.length) {
      p.house.laf += ` ${KUS.hepsi}`;
      bump(p, "maneviyat", 6);
      duy(w, "eserin", "on iki satırlık bir kuş defteri");
      const nuri = who(w, "nuri");
      if (nuri) nuri.rel.player = clamp((nuri.rel.player ?? 0) + 8, -100, 100);
    }
  }
  return "Dinliyorsun…";
}

// ---- a pantry in September ---------------------------------------------------------------------------------------------------------------------------------------------------------
const kislik = (id: string): Kislik => KISLIKLAR.find((k) => k.id === id)!;
/** Whoever would come with a knife of their own: two at most, those one is on good terms with. */
const imece = (w: World): Npc[] => w.npcs.filter((n) => ["hatice", "muzeyyen", "gulay", "sukran", "gulsum", "feride", "hikmet", "zeliha", "songul"].includes(n.id) && n.hidden !== "away" && (n.rel.player ?? 0) >= 24).sort((a, b) => (b.rel.player ?? 0) - (a.rel.player ?? 0)).slice(0, 2);
export function kurWhy(w: World, id: string): string {
  const p = w.player,
    k = kislik(id),
    m = minuteOf(w);
  if (!k.ay.includes(dateOf(m).mo)) return `mevsimi değil`;
  if (!atHome(w)) return "mutfak evde";
  if (!waterOn(p)) return "su kesik";
  if ((evOf(w).f.ocakYok ?? 0) > m) return "mutfak onarılıyor";
  if (p.held || p.sleepUntil) return "şimdi olmaz";
  if (p.energy < 24) return "yorgunsun";
  return zanOf(w).kavanoz.reduce((s, q) => s + q.n, 0) >= 24 ? "rafta yer kalmadı" : "";
}
function kislikKur(w: World, id: string): string {
  const p = w.player,
    z = zanOf(w),
    m = minuteOf(w),
    k = kislik(id);
  if (!k || kurWhy(w, id)) return "Olmaz.";
  if (!fromPurse(w, k.tl, "ikram")) return `Pazar ${tl(k.tl)} tutuyor.`;
  const l = imece(w),
    n = k.n + (l.length === 2 ? 2 : l.length);
  z.kavanoz.push({ id, n, m });
  p.done.kislik = (p.done.kislik ?? 0) + 1;
  p.energy = Math.max(6, p.energy - 16);
  p.done.restDay = dayOf(m);
  bump(p, "moral", 4 + l.length * 2);
  mutfakOf(w).xp += 6;
  for (const q of l) q.rel.player = clamp((q.rel.player ?? 0) + 3, -100, 100);
  if (l.length) bump(p, "sosyallik", 2);
  hold(w, "mutfak", Math.round(sure(w, k.dk) * (1 - l.length * 0.14)));
  p.house.laf = `${l.length === 2 ? `${KISLIK.imece.replace("{a}", l[0].title).replace("{b}", l[1].title)} ` : ""}${k.t}${l.length ? ` Toplam ${n} kavanoz.` : ""}`;
  return "Tencere büyük, akşam uzun…";
}
export function kislikGrup(w: World): Group[] {
  const z = w.player.zanaat,
    m = minuteOf(w),
    mo = dateOf(m).mo,
    can = KISLIKLAR.filter((k) => k.ay.includes(mo)),
    home = atHome(w);
  return [
    ...(z?.kavanoz.length ? [{ title: "Kiler", note: "Kapağı açılan kavanoz geri kapanmaz; açılacaksa değsin.", actions: z.kavanoz.map((q, i) => ({ id: `kac:${i}`, label: `${kislik(q.id).ad} · ${q.n} kavanoz · bir tanesini aç`, ...(home ? {} : { off: EVDE }) })) }] : []),
    ...(can.length ? [{ title: "Kışa hazırlık", note: "Mevsimi kısa, işi uzun. Aranın iyi olduğu komşular bıçağıyla gelir.", actions: can.map((k) => ((off) => ({ id: `kur:${k.id}`, label: `${k.ad} · ${tl(k.tl)} · ${Math.round(k.dk / 60)} saat`, not: k.not, ...(off ? { off } : {}) }))(kurWhy(w, k.id))) }] : []),
  ];
}
export function kislikPress(w: World, id: string): string | null {
  const [k, a] = id.split(":"),
    p = w.player,
    z = zanOf(w);
  if (k === "kur") return kislikKur(w, a);
  if (k !== "kac") return null;
  const q = z.kavanoz[Number(a)];
  if (!q || !atHome(w)) return "Kiler evde.";
  const d = kislik(q.id);
  if (--q.n <= 0) z.kavanoz.splice(Number(a), 1);
  if (d.tok) {
    p.hunger = Math.max(0, p.hunger - d.tok);
    p.done.ate = (p.done.ate ?? 0) + 1;
  } else mutfakOf(w).f.salca = 3; // the next three pots are the better for it (sim/family/ev.ts)
  bump(p, "moral", d.m);
  return `${d.ad}. ${d.ac}`;
}

// ---- twelve boards -------------------------------------------------------------------------------------------------------------------------------------------------------------------------
/** Nuri Amca has a question, if he sits somewhere, thinks well enough of one and has not asked today. */
export const matVar = (w: World, n: Npc): boolean => n.id === "nuri" && !n.gen && (n.rel.player ?? 0) >= 6 && (w.player.zanaat?.mat ?? 0) < TAHTALAR.length && w.player.zanaat?.f.matGun !== dayOf(minuteOf(w));
/** In which order the three moves lie before one: not always the mate first. */
export const matSira = (w: World, i: number): number[] => [0, 1, 2].sort((a, b) => hash(w.seed, i * 5 + a, 9633) - hash(w.seed, i * 5 + b, 9633));

// ---- a series that is made here --------------------------------------------------------------------------------------------------------------------------------------------------------------
export const SET_TL = 60;
const setKim = (w: World): { dizi: string; yildiz: string } => {
  const z = zanOf(w),
    i = z.set?.no ?? z.f.setNo ?? 0;
  return { dizi: DIZI.adlar[i % DIZI.adlar.length], yildiz: DIZI.yildiz[i % DIZI.yildiz.length] };
};
const SET_YER = { x: 38.5, y: 18.5 };

// ---- doors with an hour (sim/play/dis.ts) ---------------------------------------------------------------------------------------------------------------------------------------------------------
export const ZAN_LABEL = ["İmza masana otur", "Sergiye gir", "Sete gir"];
type Kapi_ = Kapi & { id: string };
function kapilar(w: World): Kapi_[] {
  const z = w.player.zanaat,
    out: Kapi_[] = [];
  if (!z) return out;
  if (z.kitap?.imza) out.push({ id: "imza", m: z.kitap.imza, ...PASAJ, name: "Sahaf Pasajı", label: ZAN_LABEL[0] });
  if (z.f.sergi) out.push({ id: "sergi:1", m: z.f.sergi, x: 38.5, y: 22.6, name: "Meydan Köşkü", label: ZAN_LABEL[1] });
  if (z.set?.st === "yazili") out.push({ id: "set:sabah", m: z.set.m, ...SET_YER, name: "Meydan, set", label: ZAN_LABEL[2] });
  return out.sort((a, b) => a.m - b.m);
}
export const zanCall = (w: World): Kapi | null => kapilar(w).find((q) => minuteOf(w) < q.m + 40) ?? null;
export const zanNow = (w: World): Kapi | null => kapilar(w).find((q) => minuteOf(w) >= q.m - 40 && minuteOf(w) <= q.m + 40) ?? null;
export function zanDo(w: World): string {
  const q = kapilar(w).find((x) => minuteOf(w) >= x.m - 40 && minuteOf(w) <= x.m + 40);
  if (q) sor(w, q.id, true);
  return "";
}
export const zanDates = (w: World): { id: string; m: number; title: string; note: string }[] => kapilar(w).map((q) => ({ id: q.id.replace(":", ""), m: q.m, title: q.id === "imza" ? "İmza günün" : q.id === "set:sabah" ? `Set: ${setKim(w).dizi}` : "Sergin", note: q.name }));

// ---- on the page of an evening (sim/play/dis.ts) --------------------------------------------------------------------------------------------------------------------------------------------------------
const parts = (at: At): string[] => at.id.split(":").slice(1);
const SETLER = ["ilan", "sabah", "bekle", "sahne", "cumle", "yayin"] as const;
function sahneOf(w: World, at: At): Sahne | undefined {
  const [k, a = ""] = parts(at);
  if (k === "imza") return IMZA;
  if (k === "sergi") return SERGI[Number(a)];
  if (k === "set") return SET[a as (typeof SETLER)[number]];
  if (k !== "mat") return undefined;
  const t = TAHTALAR[Number(a)];
  return t ? { id: `mat${a}`, t: `${Number(a) ? "" : `${SATRANC.otur} `}${t.t}`, ways: matSira(w, Number(a)).map((i) => [hamleAdi(t, i), null, "", i ? "z2 !bilmedi" : "m4 z6 l3 !bildi"]) } as unknown as Sahne : undefined;
}
export function zanTale(w: World, at: At): Tale | undefined {
  const s = sahneOf(w, at);
  if (!s) return undefined;
  const z = zanOf(w),
    { dizi, yildiz } = setKim(w),
    fill = (t: string): string => t.replaceAll("{dizi}", dizi).replaceAll("{yildiz}", yildiz).replaceAll("{tl}", tl(SET_TL)).replaceAll("{k}", String(z.kitap?.kac || imzaKac(w))).replaceAll("{n}", String(Object.keys(z.kare).length));
  return { id: s.id, text: fill(s.t), ways: s.ways.map((q) => [fill(q[0]), q[1], fill(q[2]), q[3], ...(q[4] ? [fill(q[4]), q[5] ?? ""] : [])]) } as Tale;
}
export const zanBaslik = (w: World, at: At): string => {
  const [k, a] = parts(at);
  return k === "imza" ? "İmza günü" : k === "sergi" ? (a === "0" ? "Sekiz kare" : "Sergi") : k === "mat" ? `Bir hamlede mat · ${Number(a) + 1}/${TAHTALAR.length}` : k === "set" ? setKim(w).dizi : "";
};
export const zanKim = (w: World, at: At): Npc | undefined => {
  const [k] = parts(at);
  return k === "mat" ? who(w, "nuri") : k === "sergi" ? who(w, "cansu") : k === "imza" ? who(w, "ozan") : undefined;
};
/** How many come to a table with a pile of books on it. */
const imzaKac = (w: World): number => Math.round(clamp(5 + w.player.stats.taninirlik * 0.22 + (w.player.done.dergi ?? 0) * 3 + Math.min(14, (w.player.un?.bakan ?? 0) / 150), 5, 46));
export function zanAct(w: World, at: At, way: number, ok: boolean): string {
  const p = w.player,
    z = zanOf(w),
    m = minuteOf(w),
    [k, a] = parts(at),
    t = zanTale(w, at)!.ways[way],
    good = ok || !t[4],
    said = good ? t[2] : t[4]!,
    kim = zanKim(w, at),
    kitap = z.kitap;
  let more = "",
    next = "",
    dk = 45;
  const n = kitap?.kac || imzaKac(w);
  const got = leave(w, good ? t[3] : (t[5] ?? ""), kim, (word) => {
    if (word === "bildi") {
      z.mat++;
      z.f.matGun = dayOf(m);
      p.done.mat = z.mat;
      more = one(w, SATRANC.bildi, 9635);
      if (z.mat >= TAHTALAR.length) {
        more = SATRANC.son;
        bump(p, "maneviyat", 4);
        duy(w, "eserin", "on iki tahta");
      }
    } else if (word === "bilmedi") {
      z.f.matGun = dayOf(m);
      more = one(w, SATRANC.bilmedi, 9637);
    } else if (word === "kitap" && kitap) {
      kitap.kac = n;
      kitap.kalan = Math.max(0, kitap.kalan - n - 10);
      delete kitap.imza;
      const pay = r2((n + 10) * 5); // ten of them the bookseller takes himself
      p.money = r2(p.money + pay);
      p.done.kitapImza = 1;
      bump(p, "taninirlik", 3);
      more = `Kasada ${tl(pay)}.`;
      dk = 130;
    } else if (word === "sergi") {
      let day = dayOf(m) + 3;
      while (dowOf(day * DAY) !== 4) day++;
      z.f.sergi = day * DAY + hm(19, 30);
      more = `${dateText(z.f.sergi, false)}, ${clockText(z.f.sergi)}.`;
    } else if (word === "satis") {
      const l = Object.values(z.kare),
        sold = Math.round(l.reduce((s, q) => s + q.q, 0) * (0.5 + p.stats.taninirlik * 0.012)),
        pay = r2(sold * 14);
      delete z.f.sergi;
      p.money = r2(p.money + pay);
      p.done.sergi = (p.done.sergi ?? 0) + 1;
      bump(p, "taninirlik", 4);
      bump(p, "itibar", 1.5);
      duy(w, "eserin", "duvardaki kareler");
      rumour(w, "kupa", "sen", SERGI_SOZ.gazete.replace("{n}", String(l.length)), 5, ["cansu", "nurettin"]);
      if (sold) more = SERGI_SOZ.satildi.replace("{k}", String(sold)).replace("{tl}", tl(pay)).trim();
      dk = 120;
    } else if (word === "yazil") z.set = { no: z.f.setNo ?? 0, st: "yazili", m: (dayOf(m) + 1) * DAY + hm(6, 30) };
    else if (word === "goz" && z.set) z.set.goz = 1;
    else if (word === "yildiz") bump(p, "taninirlik", 1);
    else if (word === "cumle" && z.set) z.set.cumle = 1;
    else if (word === "iyi" && k === "imza" && kitap) kitap.q = clamp(kitap.q + 0.1, 0, 1);
  }, (l, v) => (l === "a" ? bump(p, "sosyallik", v * 0.4) : l === "z" ? train(w, "zihin", v) : undefined));
  if (k === "set" && z.set) {
    // a day of it: one waits, walks past a window, and says a sentence if somebody has noticed
    const i = SETLER.indexOf(a as (typeof SETLER)[number]);
    if (a === "sabah") next = "set:bekle";
    else if (a === "bekle") next = "set:sahne";
    else if (a === "sahne" && (z.set.goz || hash(w.seed, m, 9639) < 0.3)) next = "set:cumle";
    if (i >= 1 && i <= 4) dk = a === "bekle" ? 190 : 80;
    if (i >= 1 && i <= 4 && !next) {
      const pay = SET_TL + (z.set.cumle ? 40 : 0);
      p.money = r2(p.money + pay);
      p.done.figuran = (p.done.figuran ?? 0) + 1;
      more = SET_SOZ.para.replace("{tl}", tl(pay));
      z.set = { ...z.set, st: "cekildi", m: (dayOf(m) + 13 + Math.floor(hash(w.seed, m, 9641) * 6)) * DAY + hm(20, 30) };
      z.f.setNo = (z.f.setNo ?? 0) + 1;
    }
  }
  if (k === "set" && a === "yayin") z.set = null;
  if (k === "mat") dk = 25;
  if (!(k === "set" && (a === "ilan" || a === "yayin")) && !(k === "sergi" && a === "0")) hold(w, "semt", dk);
  if (next) sor(w, next, true);
  return [said, more, got].filter(Boolean).join(" ");
}

// ---- once a minute ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
export function zanMinute(w: World, m: number): void {
  const p = w.player,
    z = p.zanaat,
    tod = todOf(m),
    day = dayOf(m);
  if (m % 10) return;
  if (z && tod === hm(11)) {
    for (const o of z.oyku) if (o.st === "zarf" && o.gel && m >= o.gel) dergiCevap(w, o);
    // what lies at the bookseller's goes one by one, fewer every month
    if (z.kitap && !z.kitap.imza && z.kitap.kalan > 0 && dowOf(m) === 5) {
      const n = Math.min(z.kitap.kalan, Math.round((1.2 + p.stats.taninirlik * 0.035 + z.kitap.q * 4) * hash(w.seed, day, 9643) * (0.35 + z.kitap.kalan / 100)));
      if (n > 0) {
        z.kitap.kalan -= n;
        p.money = r2(p.money + n * 5);
        z.f.kitapHaber = (z.f.kitapHaber ?? 0) + 1;
        if (z.f.kitapHaber % 3 === 1 && !w.paper) text(w, "nurettin", KITAP.sat.replace("{n}", String(n)).replace("{tl}", tl(n * 5)), { kind: "bilgi" });
      }
      if (!z.f.raf) {
        z.f.raf = 1;
        if (!w.paper) w.toast = { text: KITAP.raf, tick: w.tick };
        bump(p, "maneviyat", 3);
      }
    }
    // nobody sat there, nobody hung there, nobody came to be filmed
    if (z.kitap?.imza && m > z.kitap.imza + 60) {
      z.kitap.kalan -= 6;
      delete z.kitap.imza;
    }
    if (z.f.sergi && m > z.f.sergi + 60) delete z.f.sergi;
    if (z.set?.st === "yazili" && m > z.set.m + 60) z.set = null;
    // the lorries have gone; what they left behind is in the paper
    if (z.set?.st === "cekildi" && !z.set.haber) {
      z.set.haber = 1;
      if (!w.paper) text(w, "gazete", SET_SOZ.gazete.replace("{dizi}", setKim(w).dizi), { kind: "bilgi" });
    }
    if (dateOf(m).d === 3) for (const q of [...z.kavanoz]) if (m - q.m > 150 * DAY && hash(w.seed, day, hashStr(q.id)) < 0.12) {
      if (--q.n <= 0) z.kavanoz.splice(z.kavanoz.indexOf(q), 1);
      if (!w.paper && atHome(w)) w.toast = { text: KISLIK.bozuldu.replace("{ad}", kislik(q.id).ad.toLocaleLowerCase("tr")), tick: w.tick };
    }
  }
  if (w.paper || z?.f.sus) return;
  // what has been knitted is spoken of in January
  if (z && tod === hm(12, 30) && dateOf(m).mo === 1 && z.f.kisYil !== dateOf(m).y) {
    const l = Object.keys(z.f).filter((q) => q.startsWith("o:") && hasNumber(w, q.slice(2)));
    if (l.length) {
      z.f.kisYil = dateOf(m).y;
      const id = l[Math.floor(hash(w.seed, day, 9645) * l.length)].slice(2),
        said = ORGU.kis[ORGULER[z.f[`o:${id}`]]?.id ?? ""];
      if (said) text(w, id, said, { kind: "hos" });
    }
  }
  // a paper on a pole: once in a life or two, when nothing else is on
  if (tod === hm(12) && day >= 100 && day - (z?.f.setGun ?? -9999) > 640 && hash(w.seed, day, 9647) < 1 / 55) {
    zanOf(w).f.setGun = day;
    sirala(w, "set:ilan", 5);
  }
  if (z?.set?.st === "cekildi" && m >= z.set.m && m < z.set.m + 90 && bos(w)) {
    z.set.st = "yayin";
    return sor(w, "set:yayin", false);
  }
  if (z?.set && z.set.st !== "yazili" && m > z.set.m + 2 * DAY) z.set = null; // it went by without one
  const q = z?.sira[0];
  if (!q || tod < hm(10) || tod >= hm(21) || !bos(w)) return;
  if (day > q.until) return void z!.sira.shift();
  if (q.id === "set:ilan" && atHome(w)) return;
  z!.sira.shift();
  sor(w, q.id, !!q.own);
}

// ---- in a conversation --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
export function zanOptions(w: World, n: Npc): ConvoOpt[] {
  const z = w.player.zanaat,
    rel = n.rel.player ?? 0,
    day = dayOf(minuteOf(w)),
    out: ConvoOpt[] = [];
  if (matVar(w, n)) out.push({ id: "zan:mat", label: "Tahtadaki soruya bak" });
  if (!z) return out;
  if (z.orulen.length && rel >= 4 && z.f[`o:${n.id}`] === undefined) out.push({ id: "zan:orgu", label: `Ördüğün ${orgu(z.orulen[0].id).i} ver` });
  if (z.kavanoz.length && rel >= 2 && day - (z.f[`v:${n.id}`] ?? -999) > 120) out.push({ id: "zan:kavanoz", label: "Bir kavanoz bırak" });
  const o = z.oyku.findIndex((_, i) => !z.f[`r:${n.id}:${i}`]);
  if (o >= 0 && rel >= 14 && z.f.okuGun !== day) out.push({ id: "zan:oku", label: `“${z.oyku[o].ad}”ı oku` });
  return out;
}
export function zanSay(w: World, n: Npc, opt: string): string {
  const p = w.player,
    z = zanOf(w),
    m = minuteOf(w),
    love = p.love.who === n.id,
    like = (v: number): void => void (n.rel.player = clamp((n.rel.player ?? 0) + v, -100, 100));
  if (opt === "zan:mat") {
    if (!matVar(w, n)) return "";
    w.convo = null;
    sor(w, `mat:${z.mat}`, true);
    return "";
  }
  if (opt === "zan:orgu") {
    const x = z.orulen.shift();
    if (!x) return "Elin boş.";
    z.f[`o:${n.id}`] = ORGULER.findIndex((o) => o.id === x.id);
    p.done.orguVer = (p.done.orguVer ?? 0) + 1;
    like(4 + x.q * 8 + orgu(x.id).saat * 0.4);
    if (love) p.love.huzur = Math.min(100, p.love.huzur + 7);
    bump(p, "maneviyat", 2);
    duy(w, "eserin", `${n.title} için ördüğün şey`, 0.8);
    const summer = [6, 7, 8].includes(dateOf(m).mo);
    return ORGU.verdi[summer ? 1 : hash(w.seed, m, 9649) < 0.5 ? 0 : 2].replaceAll("{n}", n.title).replace("atkı", orgu(x.id).ad.toLocaleLowerCase("tr"));
  }
  if (opt === "zan:kavanoz") {
    const q = z.kavanoz[0];
    if (!q) return "Rafın boş.";
    if (--q.n <= 0) z.kavanoz.shift();
    z.f[`v:${n.id}`] = dayOf(m);
    p.done.kavanoz = (p.done.kavanoz ?? 0) + 1;
    like(4);
    bump(p, "maneviyat", 1);
    return one(w, KISLIK.verdi, 9651).replaceAll("{n}", n.title);
  }
  const i = z.oyku.findIndex((_, k) => !z.f[`r:${n.id}:${k}`]),
    o = z.oyku[i];
  if (!o) return "Okuyacak bir şey kalmadı.";
  z.f[`r:${n.id}:${i}`] = 1;
  z.f.okuGun = dayOf(m);
  like(1.5 + o.q * 5);
  if (love) p.love.huzur = Math.min(100, p.love.huzur + 4);
  ilerle(w, "yazi", 5);
  return one(w, DERGI.okudu, 9653).replaceAll("{n}", n.title);
}

// ---- the page of it ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
const pct = (v: number): string => `yüzde ${Math.round(v * 100)}`;
const RAF: HobiId[] = ["yazi", "orgu", "foto"];
export function zanaatSheet(w: World): Sheet {
  const p = w.player,
    z = zanOf(w),
    h = p.hobi,
    have = (k: string): boolean => p.house.items.some((i) => i.k === k),
    waiting = (k: string): boolean => p.house.orders.some((o) => o.k === k) || p.house.box.includes(k),
    al = (k: string, title: string, note: string): Group => ({ title, note, actions: [{ id: `getir:${k}`, label: `${FURN[k].name} · ${tl(FURN[k].price)}`, ...(waiting(k) ? { off: "yolda ya da kutuda; “Evi düzenle”den koy" } : p.money + p.fin.bank < FURN[k].price ? { off: "param yetmiyor" } : {}) }] }),
    yaz = yazWhy(w),
    ord = calisWhy(w, "orgu"),
    say = Object.keys(z.kare).length,
    kus = Object.keys(z.kus).length,
    open = z.f.acik;
  return {
    title: "İkinci raf",
    sub: "Kâğıt, yün, film, kuş. Hepsi sabır ister, hiçbiri acele etmez.",
    lines: [...RAF.filter((id) => aletVar(p, id) || h?.k[id]).map((id): [string, string] => [HOBILER[id].ad, `${HOBILER[id].basamak[kac(p, id)]}${kac(p, id) < 5 && h?.k[id] ? ` · ${pct(yolu(p, id))}` : ""}`]), ...(kus ? [["Kuş defteri", `${kus}/${KUSLAR.length}`] as [string, string]] : [])],
    groups: [
      ...(!have("daktilo") ? [al("daktilo", "Yazı", FURN.daktilo.not)] : [
        { title: z.yaz.length ? `Öykün · ${z.yaz.length}/${YAZI.length} cümle` : "Yazı", note: z.yaz.length ? `“${oku({ c: z.yaz })}”` : "Bir akşam, bir cümle. Beşi bir öykü eder.", actions: [] },
        { title: YAZI_SOR[z.yaz.length], note: YAZI_BAS[z.yaz.length], actions: adaylar(w).map((i) => ({ id: `cum:${i}`, label: `“${YAZI[z.yaz.length][i][1]}”`, ...(yaz ? { off: yaz } : {}) })) },
      ] as Group[]),
      ...(z.oyku.length ? [{ title: "Öykülerin", note: open !== undefined && z.oyku[open] ? `“${z.oyku[open].ad}”: ${oku(z.oyku[open])}` : "Dokun, oku.", actions: z.oyku.flatMap((o, i) => [
        { id: `ac:${i}`, label: `“${o.ad}” · ${TON_AD[o.ton]}${o.st === "kabul" ? " · yayımlandı" : o.st === "zarf" ? " · dergide" : o.st === "ret" ? " · geri geldi" : ""}` },
        ...(o.st ? [] : [{ id: `yolla:${i}`, label: `${DERGI.ad}'ne yolla · ${tl(4)}` }]),
      ]) }] : []),
      ...kitapGrup(w),
      ...(!have("orgu") ? [al("orgu", "Örgü", FURN.orgu.not)] : z.sis
        ? [{ title: `Şişte: ${orgu(z.sis.id).ad.toLocaleLowerCase("tr")}`, pic: "sis", note: `${z.sis.n}/${orgu(z.sis.id).saat} saat. ${orgu(z.sis.id).not}`, actions: [{ id: "elle:orgu", label: "Ör · 55 dk", ...(ord ? { off: ord } : {}) }, { id: "sok", label: "Sök, yünü kurtar" }] }]
        : [{ title: "Örgü", note: "Bir şey seç, yünü pazardan gelir.", actions: ORGULER.map((o) => ({ id: `sis:${o.id}`, label: `${o.ad} · ${tl(o.yun)} yün · ${o.saat} saat`, not: o.not, ...(ord ? { off: ord } : {}) })) }]),
      ...(z.orulen.length ? [{ title: "Bitenler", note: "Vermek için birinin yanına git.", actions: z.orulen.flatMap((o, i) => [...(o.id === "corap" || GIYILIR[o.id] ? [{ id: `giy:${i}`, label: `${orgu(o.id).ad} · giy`, ...(atHome(w) ? {} : { off: EVDE }) }] : []), { id: `orsat:${i}`, label: `${orgu(o.id).ad} · sat, ${tl(orguDeger(o))}` }]) }] : []),
      ...(!have("foto") ? [al("foto", "Fotoğraf", FURN.foto.not)] : [{
        title: `On iki kare · ${say}/${KARELER.length}`, pic: "kare", note: KARELER.filter((k) => !z.kare[k.id]).slice(0, 3).map((k) => k.ipucu).join(" "),
        actions: [{ id: "elle:foto", label: `Buranın karesini çek · ${tl(FILM_TL)}`, not: `${areaName(p.x, p.y)}${kareNow(w).some((k) => !z.kare[k]) ? ". Işık bir şey söylüyor." : ""}`, ...((q) => (q ? { off: q } : {}))(cekWhy(w)) }],
      }]),
      ...(!have("durbun") ? [al("durbun", "Kuşlar", FURN.durbun.not)] : [{
        title: `On iki kuş · ${kus}/${KUSLAR.length}`, pic: "kus", note: KUSLAR.filter((k) => !z.kus[k.id]).slice(0, 3).map((k) => k.ipucu).join(" ") || "Defter dolu. Yine de bak.",
        actions: [{ id: "bak", label: "Dürbünle bak, dinle · 20 dk", ...((q) => (q ? { off: q } : {}))(bakWhy(w)) }],
      }]),
    ],
  };
}
export function zanaatPress(w: World, id: string): string {
  const z = zanOf(w),
    [k, a = "", b = ""] = id.split(":");
  if (k === "getir") return FURN[a] ? order(w, a) : "";
  if (k === "cum") return adaylar(w).includes(Number(a)) ? cumleYaz(w, Number(a)) : "";
  if (k === "ac") {
    if (z.f.acik === Number(a)) delete z.f.acik;
    else z.f.acik = Number(a);
    return "";
  }
  if (k === "yolla") return yolla(w, Number(a));
  if (k === "kitap") return kitapBas(w);
  if (k === "sis") return sisBasla(w, a);
  if (k === "sok") {
    z.sis = null;
    return "Söktün. Yün kıvır kıvır kaldı; o da unutmuyor hemen.";
  }
  if (k === "giy") return orguAct(w, "giy", Number(a));
  if (k === "orsat") return orguAct(w, "sat", Number(a));
  if (k === "bak") return kusBak(w);
  if (k === "elle") {
    const el = b === "" ? null : clamp(Number(b) || 0, 0, 1);
    return a === "orgu" ? or_(w, el) : cek(w, el);
  }
  return "";
}
/** What of it there is to tell, for the diary. */
export function zanLines(w: World): [string, string][] {
  const z = w.player.zanaat,
    p = w.player;
  if (!z) return [];
  return [
    ...(z.oyku.length ? [["Öykülerin", `${z.oyku.length} öykü${p.done.dergi ? `, ${p.done.dergi} tanesi basıldı` : ""}${z.kitap ? `, bir kitap: “${z.kitap.ad}”` : ""}`] as [string, string]] : []),
    ...(p.done.orgu ? [["Ördüğün", `${p.done.orgu} parça${p.done.orguVer ? `, ${p.done.orguVer} kişi giyiyor` : ""}`] as [string, string]] : []),
    ...(Object.keys(z.kare).length ? [["Albümün", `${Object.keys(z.kare).length}/${KARELER.length} kare`] as [string, string]] : []),
    ...(Object.keys(z.kus).length ? [["Kuş defterin", `${Object.keys(z.kus).length}/${KUSLAR.length} kuş`] as [string, string]] : []),
    ...(z.mat ? [["Nuri Amca'nın tahtaları", `${z.mat}/${TAHTALAR.length}`] as [string, string]] : []),
    ...(p.done.figuran ? [["Figüranlık", `${p.done.figuran} dizi, iki saniye`] as [string, string]] : []),
  ];
}
