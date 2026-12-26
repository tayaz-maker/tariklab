// What they know somebody by. Whatever goes on file takes with it what was there to be seen: a face, a coat, a number plate, a wrist, and whatever
// one of the grey boxes over the doors was looking at. A face can be covered, and then there is a coat to look for and no name to go with it; a box
// can be put out beforehand, and somebody minds. A recording lies where it was made for a day or three before anybody fetches it: that long it is
// a matter between two people, afterwards it is the lawyer's, who takes a file apart one line at a time and is not always believed. Everything
// drawn here comes from the life's own seed and the minute, so that a life from before there were boxes goes on as it would have.
// What is said is in world/crime/tani.ts. It comes after the first screen (core/late.ts).
import { gorunur } from "../body/govde.ts";
import type { ConvoOpt, Law, Npc, World } from "../../core/types.ts";
import { DAY, dayOf, hm, minuteOf, todOf } from "../../core/time.ts";
import { hash, rnd2 } from "../../core/rng.ts";
import { q25, tl } from "../../core/money.ts";
import { isWinter } from "../../core/season.ts";
import { GOZLER, venueAt, type Goz } from "../../world/district.ts";
import { ARANAN, AYIK, KAYIT, KOR, MASKE, SORU, TUR, type Tur } from "../../world/crime/tani.ts";
import { adArama } from "./ad.ts";
import { CRIMES, record } from "./crime.ts";
import type { Group } from "../money/finance.ts";
import { fromPurse } from "../money/estate.ts";
import { visible } from "../people/npc.ts";
import { hasNumber, text } from "../phone.ts";
import { train } from "../rpg.ts";
import { hush } from "./shade.ts";
import { chanceOf } from "../people/story.ts";
import { changed, described, dress } from "../body/wear.ts";

type Charge = Law["charges"][number];
type Iz = NonNullable<Charge["iz"]>;
export const BOYUNLUK = 18;
export const KAYIT_KENAN = 380;
const clamp = (v: number, a: number, b: number): number => Math.max(a, Math.min(b, v));
const r3 = (v: number): number => Math.round(v * 1000) / 1000;
/** A number for a minute and a purpose, always the same one. */
const of = (w: World, m: number, k: number): number => hash(w.seed, m, k);
const one = <T>(w: World, l: readonly T[], k = 7601): T => l[Math.floor(of(w, minuteOf(w), k) * l.length)];
const goz = (id: string): Goz | undefined => GOZLER.find((g) => g.id === id);
const dark = (m: number): boolean => todOf(m) >= hm(21) || todOf(m) < hm(5, 30);
export const kor = (w: World, id: string, m = minuteOf(w)): boolean => (w.kor?.[id] ?? 0) > m;

/** The box that has this spot in view just now: the one inside, for whoever stands in a shop, or the nearest one that looks this way. */
export function goren(w: World, x = w.player.x, y = w.player.y): Goz | undefined {
  const room = venueAt(x, y)?.id;
  if (room) return GOZLER.find((g) => g.id === room && !kor(w, g.id));
  let best: Goz | undefined,
    bd = Infinity;
  for (const g of GOZLER) {
    const dx = x - g.x,
      dy = y - g.y,
      d = Math.hypot(dx, dy);
    if (d > g.r || d >= bd || (g.yon === 0 && dy < -0.2) || (g.yon === 1 && dx < -0.2) || kor(w, g.id)) continue;
    best = g;
    bd = d;
  }
  return best;
}
/** The vehicle somebody could write down the number of: the one being driven, or the one that waits round the corner. */
function plaka(w: World): number | undefined {
  const p = w.player,
    c = p.on !== null ? p.cars.find((q) => q.id === p.on) : p.cars.find((q) => q.how !== "other" && !q.towed && Math.hypot(q.x - p.x, q.y - p.y) < 3.2);
  return c && !c.mod?.includes("plaka") ? c.id : undefined;
}
/** Things that are done where somebody might look on; the others come out of papers. */
const SOKAKTA = new Set(["yankesici", "tezgah", "darp", "soygun", "harac", "gasp", "ticaret", "arac", "nitelikli", "mala"]);
/** Something has just gone on file: what there was to be seen of whoever did it goes with it. */
export function yazil(w: World, c: Charge): void {
  const p = w.player,
    m = minuteOf(w),
    ort = !!p.law.maske,
    g = SOKAKTA.has(c.k) ? goren(w) : undefined,
    iz: Iz = {},
    seen = !!c.who || !!g || c.proof >= 0.5;
  if (ort && SOKAKTA.has(c.k)) {
    // a scarf was seen, and nobody knows a scarf by its name
    if (c.sus) c.proof = c.sus.was;
    delete c.who;
    delete c.sus;
    c.proof = r3(Math.max(0.05, c.proof * 0.55));
    iz.ort = 1;
  } else if (c.who || c.proof >= 0.7) iz.yuz = 1;
  if (seen) iz.mont = described(p);
  if (seen && gorunur(p)) iz.dov = 1; // a coat comes off, and that does not
  if (seen && SOKAKTA.has(c.k)) {
    const id = plaka(w);
    if (id !== undefined) iz.arac = id;
  }
  if (g) {
    iz.kam = g.id;
    iz.at = m + Math.round((g.kimin ? 1.3 + of(w, m, 7611) * 2.1 : 0.7 + of(w, m, 7611) * 0.7) * DAY);
  }
  c.iz = iz;
}

// ---- what they go by ------------------------------------------------------------------------------------------------------------------------------------
/** Of everything on file: whether there is a face to it, a coat that is still being worn, a plate that is being driven. A charge from before any of
 *  this was written down is one with a face. */
export function bilinen(w: World): { yuz: boolean; mont: boolean; dov: boolean; arac: boolean } {
  const p = w.player,
    l = p.law.charges;
  return {
    yuz: l.some((c) => !c.iz || !!c.iz.yuz),
    mont: l.some((c) => !!c.iz?.mont) && !changed(p),
    dov: l.some((c) => !!c.iz?.dov) && !!gorunur(p),
    arac: p.on !== null && l.some((c) => c.iz?.arac === p.on) && !p.cars.find((c) => c.id === p.on)?.mod?.includes("plaka"),
  };
}
/** How much more or less likely it makes it that somebody in uniform looks twice. */
export function taniRate(w: World): number {
  const b = bilinen(w);
  return (b.yuz ? 1 : b.mont ? 0.7 : b.dov ? 0.6 : adArama(w.player) ? 0.4 : 0.25) * (b.arac ? 1.6 : 1);
}
/** In a word, for the corner of the screen. */
export function aranan(w: World): string {
  const b = bilinen(w);
  return !w.player.law.charges.length ? "" : b.yuz ? ARANAN.yuz : b.mont ? ARANAN.mont : b.dov ? ARANAN.dov : b.arac ? ARANAN.arac : adArama(w.player) || ARANAN.yok;
}
const gunSoz = (w: World, at: number): string => {
  const d = dayOf(at) - dayOf(minuteOf(w));
  return d <= 0 ? "bugün dosyada" : d === 1 ? "yarın dosyada" : `${d} güne dosyada`;
};
/** Charge by charge, what it is that points to the player. */
export function taniLines(w: World): [string, string][] {
  return w.player.law.charges.map((c): [string, string] => {
    const i = c.iz,
      g = i?.kam ? goz(i.kam) : undefined,
      l = [
        ...(i?.yuz || !i ? [`yüzün${c.who ? ` (${w.npcs.find((n) => n.id === c.who)?.title ?? "biri"})` : ""}`] : i.ort ? ["yüzü kapalı biri"] : []),
        ...(i?.mont ? [i.mont === described(w.player) ? "montun, üstünde" : "montun"] : []),
        ...(i?.dov ? ["dövmen"] : []),
        ...(i?.arac !== undefined ? ["plakan"] : []),
        ...(c.saat ? ["saatin"] : []),
        ...(g && i?.hal !== 2 ? [i?.hal ? `${g.ad} kamerası` : `${g.ad} kamerası, ${gunSoz(w, i!.at!)}`] : []),
      ];
    return [CRIMES[c.k].label, l.length ? l.join(" · ") : "yalnız söylenti"];
  });
}

// ---- a face covered, a box put out ------------------------------------------------------------------------------------------------------------------------
/** Within a few steps, the box that could be put out from here. */
const yakin = (w: World): Goz | undefined => GOZLER.filter((g) => g.id !== "karakol" && !kor(w, g.id) && Math.hypot(g.x - w.player.x, g.y - w.player.y) < 3.4).sort((a, b) => Math.hypot(a.x - w.player.x, a.y - w.player.y) - Math.hypot(b.x - w.player.x, b.y - w.player.y))[0];
const korSans = (w: World): number => clamp(chanceOf(w.player, { attr: "sokak", diff: 5 }) + (dark(minuteOf(w)) ? 0.14 : -0.16), 0.08, 0.92);
export function yuzGrup(w: World): Group {
  const p = w.player,
    has = (p.inv.boyunluk ?? 0) > 0,
    g = goren(w),
    y = yakin(w);
  return {
    title: "Yüzün ve kameralar",
    note: g ? `${g.ad} kamerası bu köşeyi görüyor.` : "Bu köşeyi gören bir kamera yok.",
    lines: taniLines(w),
    actions: [
      { id: "maske", label: p.law.maske ? "Boyunluğu indir" : "Boyunluğu yüzüne çek", ...(has ? {} : { off: "Değirmen Giyim'de" }) },
      { id: "kor", label: y ? `${y.ad} kamerasını kör et · %${Math.round(korSans(w) * 100)}` : "Bir kamerayı kör et", ...(y ? (p.energy < 6 ? { off: "kolun kalkmıyor" } : {}) : { off: "dibinde olman gerek" }) },
    ],
  };
}
export function maskeAct(w: World): string {
  const p = w.player;
  if (!(p.inv.boyunluk ?? 0)) return "";
  if (p.law.maske) delete p.law.maske;
  else p.law.maske = 1;
  dress(p);
  return p.law.maske ? MASKE.tak : MASKE.indir;
}
export function korEt(w: World): string {
  const p = w.player,
    m = minuteOf(w),
    g = yakin(w);
  if (!g || p.energy < 6) return "";
  p.energy -= 4;
  const ok = rnd2(w) < korSans(w),
    eyes = w.npcs.filter((n) => visible(n) && (n.x - p.x) ** 2 + (n.y - p.y) ** 2 < 36).length;
  train(w, "sokak", ok ? 5 : 2);
  if (!ok) {
    // the box saw the stone coming, and whoever threw it
    record(w, "mala", 0.45, 7);
    return one(w, KOR.ses);
  }
  (w.kor ??= {})[g.id] = m + (5 + Math.floor(of(w, m, 7621) * 5)) * DAY;
  const n = w.npcs.find((q) => q.id === g.kimin);
  if (n && n.id !== "okan") n.money = Math.max(0, n.money - 140);
  if (eyes && rnd2(w) < Math.min(0.6, eyes * (dark(m) ? 0.08 : 0.16))) record(w, "mala", 0.5, 7);
  w.feed.push({ m, text: (n ? one(w, KOR.sabah, 7603) : KOR.sehir[0]).replaceAll("{ad}", g.ad).replaceAll("{t}", n?.title ?? "Belediye") });
  return one(w, KOR.tamam);
}
export const boyunlukGrup = (w: World): Group => ({ title: "Kışlık", actions: [{ id: "boyunluk", label: `Boyunluk · ${tl(BOYUNLUK)}`, ...((w.player.inv.boyunluk ?? 0) > 0 ? { off: "var" } : {}) }] });
export function boyunlukAl(w: World): string {
  const p = w.player;
  if ((p.inv.boyunluk ?? 0) > 0 || !fromPurse(w, BOYUNLUK, "giyim")) return "Yetmiyor.";
  p.inv.boyunluk = 1;
  return isWinter(minuteOf(w)) ? "Boyunluk siyah, yün, kaşıntılı. Bu havada herkeste var." : MASKE.al;
}

// ---- whoever hangs under the box -----------------------------------------------------------------------------------------------------------------------------
const bekleyen = (w: World, kim: string): Charge | undefined => w.player.law.charges.find((c) => c.iz?.kam && !c.iz.hal && goz(c.iz.kam)?.kimin === kim);
const bank = (n: Npc): boolean => n.id === "okan";
const kayitBedel = (n: Npc, c: Charge): number => q25((90 + CRIMES[c.k].weight * 80) * (bank(n) ? 2.4 : 1));
const kayitSans = (w: World, n: Npc): number => clamp(chanceOf(w.player, { attr: "karizma", diff: 6 }) + (n.rel.player ?? 0) / 140 - (bank(n) ? 0.25 : 0), 0.03, 0.92);
export function kayitOptions(w: World, n: Npc): ConvoOpt[] {
  const m = minuteOf(w),
    c = bekleyen(w, n.id),
    city = n.id === "kenan" && w.player.law.hat ? bekleyen(w, "") : undefined;
  if (city) return [{ id: "tanik:kayit-kenan", label: `${SORU.kenan} · ${tl(KAYIT_KENAN)}` }];
  if (!c || (c.iz!.no ?? 0) > m) return [];
  return [
    { id: "tanik:kayit-rica", label: `${SORU.rica}  🎲 %${Math.round(kayitSans(w, n) * 100)}` },
    { id: "tanik:kayit-para", label: `${SORU.para} · ${tl(kayitBedel(n, c))}` },
  ];
}
export function kayitTalk(w: World, n: Npc, how: string): string {
  const m = minuteOf(w),
    c = bekleyen(w, how === "kenan" ? "" : n.id);
  if (!c?.iz) return "";
  if (how === "kenan") {
    if (!hush(w, KAYIT_KENAN, "kayıt")) return `${tl(KAYIT_KENAN)} yok. Kenan cebine baktı, cebin ona baktı.`;
    c.iz.hal = 2;
    return KAYIT.kenan[0];
  }
  let ok = true;
  if (how === "para") {
    const v = kayitBedel(n, c);
    if (!hush(w, v, "kayıt")) return `${tl(v)} yok. Cihaz çalışmaya devam ediyor.`;
    n.money += v;
    ok = !bank(n) || rnd2(w) < 0.6;
  } else {
    ok = rnd2(w) < kayitSans(w, n);
    train(w, "karizma", ok ? 6 : 3);
  }
  if (!ok) {
    c.iz.no = m + 4 * DAY;
    n.rel.player = clamp((n.rel.player ?? 0) - 5, -100, 100);
    return one(w, KAYIT.olmaz).replaceAll("{t}", n.title);
  }
  c.iz.hal = 2;
  return one(w, KAYIT.silindi).replaceAll("{t}", n.title);
}

// ---- the lawyer takes it apart ---------------------------------------------------------------------------------------------------------------------------
const KALAN: Record<Tur, number> = { yuz: 0.55, mont: 0.86, dov: 0.8, kam: 0.66, saat: 0.84, arac: 0.74 };
/** Everything in the file that could be argued about, the worst first: which charge, and which line of it. */
export function satirlar(w: World): { c: Charge; tur: Tur }[] {
  const out: { c: Charge; tur: Tur; v: number }[] = [];
  for (const c of w.player.law.charges) {
    const i = c.iz;
    for (const tur of Object.keys(TUR) as Tur[]) {
      const there = tur === "yuz" ? !!i?.yuz && !!c.who && !c.sus : tur === "mont" ? !!i?.mont : tur === "dov" ? !!i?.dov : tur === "arac" ? i?.arac !== undefined : tur === "saat" ? !!c.saat : i?.hal === 1;
      if (there && !i?.red?.includes(tur)) out.push({ c, tur, v: CRIMES[c.k].weight * c.proof * (1 - KALAN[tur]) });
    }
  }
  return out.sort((a, b) => b.v - a.v);
}
export function ayikGrup(w: World): Group {
  const l = w.player.law,
    all = w.player.money + w.player.fin.bank,
    list = satirlar(w).slice(0, 5);
  return {
    title: "Dosyayı ayıkla",
    note: l.dilek ? `Selim Bey bir satırla uğraşıyor: ${TUR[l.dilek.tur as Tur].ad}. Cevap ${gunSoz(w, l.dilek.at).replace(" dosyada", "")} gelir.` : list.length ? "Usulsüz alınmış delil dosyadan çıkar. Teker teker; hâkimin de bir sabrı var." : "Dosyanda tartışılacak bir satır yok.",
    actions: l.dilek ? [] : list.map(({ c, tur }) => ({ id: `ayik:${c.m}:${c.k}:${tur}`, label: `${CRIMES[c.k].label}: ${TUR[tur].ad} · ${tl(TUR[tur].bedel)}`, ...(all < TUR[tur].bedel ? { off: "yetmiyor" } : {}) })),
  };
}
export function ayikAct(w: World, id: string): string {
  const l = w.player.law,
    m = minuteOf(w),
    [, at, k, tur] = id.split(":"),
    q = satirlar(w).find((x) => x.c.m === Number(at) && x.c.k === k && x.tur === tur);
  if (l.dilek || !q || !fromPurse(w, TUR[q.tur].bedel, "avukat")) return "Yetmiyor.";
  l.dilek = { m: q.c.m, k: q.c.k, tur: q.tur, at: (dayOf(m) + 6 + Math.floor(of(w, m, 7631) * 4)) * DAY + hm(15, 20) };
  return AYIK.basla.replace("{laf}", TUR[q.tur].laf);
}
function karar(w: World): void {
  const p = w.player,
    l = p.law,
    d = l.dilek!,
    tur = d.tur as Tur,
    c = l.charges.find((q) => q.m === d.m && q.k === d.k),
    ad = TUR[tur].ad,
    say = (s: string): void => void text(w, "selim", s.replaceAll("{ad}", ad).replaceAll("{Ad}", ad.replace(/^./, (x) => x.toLocaleUpperCase("tr"))));
  delete l.dilek;
  if (!c?.iz) return say(AYIK.gecti);
  if (rnd2(w) >= clamp(TUR[tur].tutar + p.stats.nufuz / 500 - (CRIMES[c.k].weight >= 3 ? 0.08 : 0), 0.1, 0.9)) {
    (c.iz.red ??= []).push(tur);
    return say(one(w, AYIK.tutmadi));
  }
  c.proof = r3(c.proof * KALAN[tur]);
  if (tur === "yuz") {
    delete c.iz.yuz;
    delete c.who;
  } else if (tur === "mont") delete c.iz.mont;
  else if (tur === "dov") delete c.iz.dov;
  else if (tur === "arac") delete c.iz.arac;
  else if (tur === "saat") delete c.saat;
  else c.iz.hal = 2;
  say(one(w, AYIK.tuttu));
}

// ---- minute by minute ------------------------------------------------------------------------------------------------------------------------------------------
export function taniMinute(w: World, m: number): void {
  const p = w.player,
    l = p.law;
  // somebody in uniform a few steps off, and a scarf up to the eyes
  if (l.maske && !p.held && !p.sleepUntil && !w.chase && !w.fight && !w.convo && !venueAt(p.x, p.y)) {
    const n = w.npcs.find((q) => (q.job?.route === "patrol" || q.job?.route === "devriye") && visible(q) && (q.x - p.x) ** 2 + (q.y - p.y) ** 2 < 25);
    if (n && of(w, m, 7641) < (isWinter(m) ? 0.03 : 0.3)) {
      delete l.maske;
      dress(p);
      if (!isWinter(m)) l.heat = clamp(l.heat + 4, 0, 100);
      w.toast = { text: one(w, isWinter(m) ? MASKE.kis : MASKE.bak), tick: w.tick };
    }
  }
  if (m % 20 !== 10) return;
  for (const c of l.charges) {
    const i = c.iz,
      g = i?.kam ? goz(i.kam) : undefined;
    if (!i || !g || i.hal || m < (i.at ?? 0)) continue;
    const n = w.npcs.find((q) => q.id === g.kimin);
    if (n && !bank(n) && (n.rel.player ?? 0) >= 55) {
      i.hal = 2;
      if (hasNumber(w, n.id)) text(w, n.id, one(w, KAYIT.dost));
      continue;
    }
    i.hal = 1;
    c.proof = r3(Math.min(0.97, c.proof + (i.ort ? 0.05 : 0.17)));
    if (!i.ort) i.yuz = 1;
    l.heat = clamp(l.heat + (i.ort ? 2 : 6), 0, 100);
    const said = one(w, i.ort ? KAYIT.maskeli : KAYIT.geldi).replaceAll("{ad}", g.ad);
    w.feed.push({ m, text: said });
    if (!w.convo && !p.held && !p.sleepUntil && !(w.toast && w.tick - w.toast.tick < 80)) w.toast = { text: said, tick: w.tick };
  }
  if (l.dilek && m >= l.dilek.at) karar(w);
}
/** What lies ahead of it, for the calendar. */
export const taniDates = (w: World): { m: number; title: string }[] => (w.player.law.dilek ? [{ m: w.player.law.dilek.at, title: "Selim Bey'in dilekçesine cevap" }] : []);
