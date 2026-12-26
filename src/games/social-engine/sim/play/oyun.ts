// What is played: at a green table and at two machines in a cellar, under a hoop at the edge of the market place, for a tin cup three evenings a month, and
// once a month on the road along the sea. Every one of them can be played with one's own hand (sim/play/el3.ts, sim/play/el4.ts) or left to the dice, and none of them
// feeds anybody: whoever is beaten is beaten once, and after that one plays for a glass of tea. Its words are in world/play/oyun.ts. It comes after the first
// screen (core/late.ts).
import type { Career, Dis, Npc, World } from "../../core/types.ts";
import { DAY, dateOf, dateText, dayOf, dowOf, hm, minuteOf, todOf } from "../../core/time.ts";
import { hash, rnd2 } from "../../core/rng.ts";
import { tl } from "../../core/money.ts";
import { dative, genitive } from "../../core/suffix.ts";
import type { Tale } from "../../world/crime/nizam.ts";
import { BILARDOCU, BILARDO_SON, CAM, EVDE, JETON, KOC, KUPA, KUPA_SOZ, LAF, MAKINELER, NET, POTACI, POTA_SON, POTA_YER, TENIS, TENISCI, TENIS_SON, YARISCI, YOL, type KupaId } from "../../world/play/oyun.ts";
import type { Group, View as Sheet } from "../money/finance.ts";
import { pursue } from "../crime/chase.ts";
import { korktu } from "../people/cakisma.ts";
import { duy } from "../body/duygu.ts";
import { fromPurse } from "../money/estate.ts";
import { rumour } from "../people/gossip.ts";
import { korkut } from "../body/heves.ts";
import { atHome } from "../family/house.ts";
import { isRaining, visible } from "../people/npc.ts";
import { train } from "../rpg.ts";
import { pocket } from "../crime/shade.ts";
import { bump, unwind } from "../stats.ts";
import { clamp, leave, up, who } from "../people/told.ts";
import { hold } from "../body/vice.ts";
import { rideOf } from "../street/wheels.ts";

type At = NonNullable<Career["at"]>;
type Ask = (id: string, what: string, own?: boolean) => void;
const one = <T>(w: World, l: readonly T[], k: number): T => l[Math.floor(hash(w.seed, minuteOf(w), k) * l.length)];
export const emptyDis = (): Dis => ({ bil: [], pota: [], yaris: 0, rekor: {}, kupa: [], tur: null, yuz: 0, kar: null, f: {} });
export const disOf = (w: World): Dis => (w.player.dis ??= emptyDis());
/** How often something has been done today, and once more. */
const bugun = (f: Record<string, number> | undefined, k: string, day: number): number => (f?.[`${k}:g`] === day ? (f[`${k}:n`] ?? 0) : 0);
const say = (f: Record<string, number>, k: string, day: number): number => {
  const n = bugun(f, k, day) + 1;
  f[`${k}:g`] = day;
  f[`${k}:n`] = n;
  return n;
};

// ---- a cellar with two tables --------------------------------------------------------------------------------------------------------------------------------------
export const jetonAcik = (m: number): boolean => {
  const tod = todOf(m),
    late = [4, 5].includes(dowOf(m - hm(5))); // Friday and Saturday go on until two
  return tod >= hm(11) || (late && tod < hm(2));
};
/** How practised a hand is, from nought to eight: an evening at a time. */
export const istaka = (w: World): number => clamp(Math.floor(((w.player.done.bilardo ?? 0) + (w.player.done.bilardoCalis ?? 0) * 0.7) / 3), 0, 7) + (w.player.rpg.attr.zihin >= 7 ? 1 : 0);
export function bilardocu(w: World): (typeof BILARDOCU)[number] | undefined {
  return BILARDOCU.find((b) => !w.player.dis?.bil.includes(b.id));
}
/** Once all of them have been beaten one plays whoever is about, for tea. */
const yine = (w: World): (typeof BILARDOCU)[number] => BILARDOCU[Math.floor(hash(w.seed, dayOf(minuteOf(w)), 9861) * BILARDOCU.length)];
export const bilardoSans = (w: World, zor: number): number => clamp(0.54 + (istaka(w) - zor * 1.2) * 0.08, 0.08, 0.92);
/** What it takes to have won, by one's own hand: two balls against somebody who holds it like a broom, all five against the owner. */
export const YETER = [0.33, 0.47, 0.5, 0.6, 0.66, 0.85];
const adOf = (w: World, b: { id: string; ad: string }): string => who(w, b.id)?.title ?? b.ad;
const GUNLUK = 4;
export function bilardoGrup(w: World): Group {
  const p = w.player,
    d = p.dis,
    day = dayOf(minuteOf(w)),
    b = bilardocu(w),
    o = b ?? yine(w),
    n = b ? who(w, b.id) : undefined,
    cash = (b?.bahis ?? 0) + JETON.masa,
    off = bugun(d?.f, "bil", day) >= GUNLUK ? "sıra başkasının" : p.energy < 8 ? "yorgunsun" : p.money < cash ? "paran yetmiyor" : n && (n.hidden === "away" || (n.hurt ?? 0) > minuteOf(w)) ? "bugün yok" : "";
  return {
    title: "Yeşil masa", note: `${JETON.bilardo} ${b ? `${(d?.bil.length ?? 0) + 1}. rakip: ${adOf(w, b)}.` : `Bugün masada ${adOf(w, o)}; çayına.`}`,
    actions: [
      { id: "bilardo", label: `${adOf(w, o)} ile oyna · ${b ? tl(b.bahis) : "çayına"}`, ...(off ? { off } : {}) },
      { id: "bilardozar", label: `Zarla geç · 🎲 %${Math.round(bilardoSans(w, o.zor) * 100)}`, ...(off ? { off } : {}) },
      { id: "masa", label: `Kendi kendine çalış · ${tl(JETON.masa)} · 30 dk`, ...(bugun(d?.f, "calis", day) >= 2 ? { off: "bugünlük tamam" } : p.energy < 8 ? { off: "yorgunsun" } : p.money + p.fin.bank < JETON.masa ? { off: "yetmiyor" } : {}) },
    ],
  };
}
export function bilardoOyna(w: World, el: number | null): string {
  const p = w.player,
    d = disOf(w),
    day = dayOf(minuteOf(w)),
    b = bilardocu(w),
    o = b ?? yine(w),
    bet = b?.bahis ?? 0;
  if (bugun(d.f, "bil", day) >= GUNLUK || p.energy < 8 || p.money < bet + JETON.masa) return JETON.bitti;
  const won = el === null ? rnd2(w) < bilardoSans(w, o.zor) : el >= YETER[o.zor],
    n = who(w, o.id);
  say(d.f, "bil", day);
  p.energy = Math.max(4, p.energy - 4);
  p.money = Math.round((p.money + (won ? bet : -bet - JETON.masa)) * 100) / 100;
  p.done.bilardo = (p.done.bilardo ?? 0) + 1;
  if (n) {
    n.rel.player = clamp((n.rel.player ?? 0) + (won ? 2 : 1.5), -100, 100);
    n.money = Math.max(0, n.money + (won ? -bet : bet));
  }
  train(w, "zihin", won ? 5 : 3);
  bump(p, "sosyallik", 0.7);
  unwind(p, day);
  hold(w, "oyun", 25);
  if (!won) {
    bump(p, "moral", -1);
    duy(w, "kaybettin", "", 0.5);
    return `${o.soz} ${o.olmadi}${bet ? ` ${tl(bet)} gitti, masa ${tl(JETON.masa)}.` : ""}`;
  }
  bump(p, "moral", b ? 3 : 1.5);
  duy(w, "kazandin", "", 0.7);
  if (!b) return `${o.soz} ${o.oldu}`;
  d.bil.push(b.id);
  if (d.bil.length === BILARDOCU.length) {
    p.done.bilardoTepe = 1;
    bump(p, "taninirlik", 4);
    bump(p, "itibar", 2);
    return `${o.soz} ${o.oldu} ${BILARDO_SON}`;
  }
  return `${o.soz} ${o.oldu} ${tl(bet)} senin.`;
}
// ---- a table of concrete in the yard -----------------------------------------------------------------------------------------------------------------------------------------
export const raketEl = (w: World): number => clamp(Math.floor((w.player.done.tenis ?? 0) / 3), 0, 6) + (w.player.rpg.attr.beden >= 7 ? 1 : 0);
export const tenisci = (w: World): (typeof TENISCI)[number] | undefined => TENISCI.find((b) => !w.player.dis?.masa?.includes(b.id));
const tenisYine = (w: World): (typeof TENISCI)[number] => TENISCI[Math.floor(hash(w.seed, dayOf(minuteOf(w)), 9895) * TENISCI.length)];
export const tenisSans = (w: World, zor: number): number => clamp(0.58 + (raketEl(w) - zor * 1.15) * 0.08 + ((w.player.govde?.kon ?? 12) - 12) * 0.0014, 0.08, 0.92);
export function tenisGrup(w: World): Group {
  const p = w.player,
    d = p.dis,
    m = minuteOf(w),
    day = dayOf(m),
    b = tenisci(w),
    o = b ?? tenisYine(w),
    n = who(w, o.id),
    tired = p.energy < 12 ? "nefesin yok" : p.stats.saglik < 35 ? "önce iyileş" : (p.govde?.sakat ?? 0) > m ? "sakatsın" : isRaining(w, m) ? "masa ıslak" : "",
    off = bugun(d?.f, "tenis", day) >= 3 ? "bugünlük tamam" : tired || (p.money < TENIS.para ? "paran yetmiyor" : n && (n.hidden === "away" || (n.hurt ?? 0) > m) ? "bugün yok" : "");
  return {
    title: TENIS.ad, note: `${TENIS.not} ${b ? `${(d?.masa?.length ?? 0) + 1}. rakip: ${adOf(w, b)}.` : `Bugün avluda ${adOf(w, o)}.`}`,
    actions: [
      { id: "tenis", label: `${adOf(w, o)} ile oyna · beşe gelen alır`, ...(off ? { off } : {}) },
      { id: "teniszar", label: `Zarla geç · 🎲 %${Math.round(tenisSans(w, o.zor) * 100)}`, ...(off ? { off } : {}) },
      { id: "duvar", label: "Duvara karşı çalış · 30 dk", ...(bugun(d?.f, "duvar", day) >= 1 ? { off: "bugünlük tamam" } : tired ? { off: tired } : {}) },
    ],
  };
}
export function tenisOyna(w: World, k: string, el: number | null): string {
  const p = w.player,
    d = disOf(w),
    m = minuteOf(w),
    day = dayOf(m);
  if (p.energy < 12 || isRaining(w, m)) return TENIS.bitti;
  if (k === "duvar") {
    if (bugun(d.f, "duvar", day) >= 1) return TENIS.bitti;
    say(d.f, "duvar", day);
    p.done.tenis = (p.done.tenis ?? 0) + 1;
    ter(w, 6, 0.6);
    train(w, "beden", 2);
    bump(p, "moral", 1.5);
    unwind(p, day);
    hold(w, "oyun", 30);
    return one(w, TENIS.calis, 9897);
  }
  const b = tenisci(w),
    o = b ?? tenisYine(w),
    n = who(w, o.id);
  if (bugun(d.f, "tenis", day) >= 3 || p.money < TENIS.para) return TENIS.bitti;
  const won = el === null ? rnd2(w) < tenisSans(w, o.zor) : el >= 0.55;
  say(d.f, "tenis", day);
  p.done.tenis = (p.done.tenis ?? 0) + 1;
  ter(w, 9, 1);
  train(w, "beden", won ? 6 : 4);
  bump(p, "sosyallik", 0.8);
  unwind(p, day);
  if (n) n.rel.player = clamp((n.rel.player ?? 0) + (won ? 2.5 : 2), -100, 100);
  hold(w, "oyun", 30);
  if (!won) {
    p.money = Math.round((p.money - TENIS.para) * 100) / 100;
    bump(p, "moral", -0.5);
    return `${o.soz} ${o.olmadi} Raket parası ${tl(TENIS.para)}.`;
  }
  bump(p, "moral", 3);
  duy(w, "kazandin", "", 0.6);
  if (!b) return `${o.soz} ${o.oldu}`;
  (d.masa ??= []).push(b.id);
  if (d.masa.length < TENISCI.length) return `${o.soz} ${o.oldu}`;
  p.done.tenisTepe = 1;
  bump(p, "taninirlik", 3);
  bump(p, "itibar", 2);
  return `${o.soz} ${o.oldu} ${TENIS_SON}`;
}
export function bilardoCalis(w: World, el: number | null): string {
  const p = w.player,
    d = disOf(w),
    day = dayOf(minuteOf(w));
  if (bugun(d.f, "calis", day) >= 2 || p.energy < 8 || !fromPurse(w, JETON.masa, "eğlence")) return JETON.bitti;
  say(d.f, "calis", day);
  p.energy = Math.max(4, p.energy - 3);
  p.done.bilardoCalis = (p.done.bilardoCalis ?? 0) + 1 + (el !== null && el >= 0.7 ? 1 : 0);
  train(w, "zihin", 3);
  bump(p, "moral", 1);
  unwind(p, day);
  hold(w, "oyun", 30);
  return one(w, JETON.calis, 9863);
}

// ---- two machines ------------------------------------------------------------------------------------------------------------------------------------------------------
const HAK = 8;
export function makineGrup(w: World, evde = false): Group {
  const p = w.player,
    d = p.dis,
    n = bugun(d?.f, "jeton", dayOf(minuteOf(w))),
    off = n >= HAK ? (evde ? "gözlerin kare oldu" : "Şeref jeton vermiyor") : p.energy < 5 ? "gözün kapanıyor" : !evde && p.money + p.fin.bank < 1 ? "bir liran yok" : "";
  return {
    title: evde ? "Ekranda" : "Makineler", note: evde ? "Jetonsuz. Kol yok, tuş var; yanık da yok, tırtıl hep görünüyor." : MAKINELER.map((q) => `${q.ad}: ${q.not}`).join(" "),
    lines: MAKINELER.map((q): [string, string] => [q.ad, d?.rekor[q.id] ? `en iyin ${d.rekor[q.id]} ${q.birim}` : `camda birinci: ${q.cam[0][0]}, ${q.cam[0][1]}`]),
    actions: MAKINELER.map((q) => ({ id: q.id, label: `${q.ad}${evde ? "" : ` · ${tl(1)}`}`, ...(off ? { off } : {}) })),
  };
}
/** The place of a count on the glass, from one; six is not on it. */
export const sira = (id: string, n: number): number => MAKINELER.find((q) => q.id === id)!.cam.filter(([, v]) => v >= n).length + 1;
export function makine(w: World, id: "vapur" | "tirtil", n: number | null, evde = false): string {
  const p = w.player,
    d = disOf(w),
    q = MAKINELER.find((x) => x.id === id)!,
    day = dayOf(minuteOf(w)),
    was = d.rekor[id] ?? 0,
    got = Math.max(0, Math.round(n ?? 6 + rnd2(w) * 16 + Math.min(12, (p.done.jeton ?? 0) * 0.4)));
  if (bugun(d.f, "jeton", day) >= HAK || (!evde && !fromPurse(w, 1, "eğlence"))) return "Şeref jetonu cebine koydu: \"Yarın.\"";
  const k = say(d.f, "jeton", day);
  p.done.jeton = (p.done.jeton ?? 0) + 1;
  p.energy = Math.max(3, p.energy - 1.5);
  bump(p, "moral", k <= 2 ? 1.5 : k <= 5 ? 0.6 : -0.4);
  if (k <= 3) train(w, "zihin", 1);
  unwind(p, day);
  const at = sira(id, got),
    best = got > was,
    said = (at <= 5 ? CAM.iyi : CAM.az)[Math.floor(hash(w.seed, minuteOf(w), 9865) * 2)].replace("{n}", String(got)).replace("{b}", q.birim);
  if (best) d.rekor[id] = got;
  if (evde || !best || at > 5) return best && was ? CAM.kendi.replace("{n}", String(got)).replace("{b}", q.birim) : up(said);
  if (at === 1) {
    const first = !p.done.jetonTepe;
    p.done.jetonTepe = 1;
    if (first) {
      bump(p, "taninirlik", 2);
      bump(p, "itibar", 1);
      duy(w, "kazandin");
    }
    return `${up(said)} ${CAM.tepe}`;
  }
  return `${up(said)} ${CAM.girdi.replace("{n}", String(at)).replace("{ad}", p.name.replace(/[^\p{L}]/gu, "").slice(0, 3).toLocaleUpperCase("tr") || "BEN")}`;
}

// ---- four computers, and what stands under the television at home --------------------------------------------------------------------------------------------------------
const GENC = ["emre", "burak", "ferhat", "kaan", "baris", "tolga", "ozan"];
export function netGrup(w: World): Group {
  const p = w.player,
    m = minuteOf(w),
    day = dayOf(m),
    a = p.school.at,
    n = bugun(p.dis?.f, "net", day),
    poor = p.money + p.fin.bank < 4 ? "yetmiyor" : "",
    late = todOf(m) >= hm(23, 30) || todOf(m) < hm(2);
  return {
    title: NET.ad, note: NET.not,
    actions: [
      { id: "net:oyun", label: `Oyna · 2 saat · ${tl(4)}`, ...(n >= 2 ? { off: "gözlerin kare oldu" } : p.energy < 10 ? { off: "gözün kapanıyor" } : poor ? { off: poor } : {}) },
      ...(late ? [{ id: "net:gece", label: `Gece paketi · altıya kadar · ${tl(8)}`, ...(p.energy < 12 ? { off: "gözün kapanıyor" } : p.money + p.fin.bank < 8 ? { off: "yetmiyor" } : {}) }] : []),
      { id: "net:is", label: `İlanlara bak, özgeçmiş bas · 30 dk · ${tl(2)}`, ...((p.dis?.f.cv ?? 0) > m ? { off: "çantanda zaten var" } : poor ? { off: poor } : {}) },
      ...(a && !a.frozen ? [{ id: "net:odev", label: `Ödevine çalış · 1 saat · ${tl(2)}`, ...(a.read === day ? { off: "bugün çalıştın" } : poor ? { off: poor } : {}) }] : []),
    ],
  };
}
export function net(w: World, k: string): string {
  const p = w.player,
    d = disOf(w),
    m = minuteOf(w),
    day = dayOf(m);
  if (k === "oyun" || k === "gece") {
    if ((k === "oyun" && bugun(d.f, "net", day) >= 2) || !fromPurse(w, k === "oyun" ? 4 : 8, "eğlence")) return "Bugünlük bu kadar.";
    const n = say(d.f, "net", day),
      row = d.f.netSon === day - 1 ? (d.f.netArd ?? 1) + 1 : d.f.netSon === day ? (d.f.netArd ?? 1) : 1,
      mate = GENC.map((id) => who(w, id)).find((q): q is Npc => !!q && !!p.met[q.id] && q.hidden !== "away" && hash(w.seed ^ day, q.age, 9867) < 0.35);
    d.f.netArd = row;
    d.f.netSon = day;
    p.done.net = (p.done.net ?? 0) + 1;
    unwind(p, day);
    bump(p, "moral", (n === 1 ? 4 : 1.5) - (row >= 4 ? 3 : 0));
    p.hunger = Math.min(100, p.hunger + 6);
    if (row >= 4) duy(w, "ekran");
    else duy(w, "oyunda");
    if (k === "gece") {
      p.energy = Math.max(4, p.energy - 34);
      hold(w, "oyun", (todOf(m) >= hm(6) ? DAY : 0) + hm(6) - todOf(m));
      return NET.gece;
    }
    p.energy = Math.max(4, p.energy - 8);
    hold(w, "oyun", 120);
    if (mate) {
      mate.rel.player = clamp((mate.rel.player ?? 0) + 2, -100, 100);
      bump(p, "sosyallik", 0.8);
      return `${one(w, NET.oyun, 9869)} ${NET.birlikte.replace("{n}", mate.title)}`;
    }
    return one(w, NET.oyun, 9869);
  }
  if (!fromPurse(w, 2, k === "is" ? "iş" : "okul")) return "Şeref elini uzattı; elinde jeton yoktu, senin elinde de.";
  if (k === "is") {
    d.f.cv = m + 14 * DAY;
    hold(w, "oyun", 30);
    return one(w, NET.is, 9871);
  }
  const a = p.school.at;
  if (a && !a.frozen && a.read !== day) {
    a.read = day;
    a.steps = Math.round((a.steps + 0.8) * 100) / 100;
    train(w, "zihin", 5);
  }
  hold(w, "kitap", 60);
  return NET.odev;
}
/** Printed, and not yet out of date: read where one is asked why one should be taken (sim/work/career.ts). */
export const cvPay = (w: World): number => ((w.player.dis?.f.cv ?? 0) > minuteOf(w) ? 0.6 : 0);
export function jetonSheet(w: World): Sheet {
  const m = minuteOf(w),
    d = w.player.dis;
  return {
    title: JETON.ad, sub: JETON.alt, closed: jetonAcik(m) ? undefined : JETON.kapali,
    lines: [["Yeşil masa", `${d?.bil.length ?? 0}/${BILARDOCU.length} kişi`], [TENIS.ad, `${d?.masa?.length ?? 0}/${TENISCI.length} kişi`], ...(d?.kupa.length ? [["Rafında", `${d.kupa.length} kupa`] as [string, string]] : [])],
    groups: jetonAcik(m) ? [...kupaGrup(w, "bilardo"), bilardoGrup(w), tenisGrup(w), makineGrup(w), netGrup(w)] : [],
  };
}
/** At home: the same two on a screen of one's own, and somebody on the other half of the sofa. */
export function konsolSheet(w: World): Sheet {
  const p = w.player,
    here = atHome(w),
    has = p.house.items.some((i) => i.k === "konsol") ? "konsol" : p.house.items.some((i) => i.k === "bilgisayar") ? "bilgisayar" : "",
    g = p.house.guest ? who(w, p.house.guest.who) : undefined;
  return {
    title: has === "bilgisayar" ? "Bilgisayarda oyun" : "Oyun konsolu", sub: EVDE.konsol, closed: !here ? "Evde" : !has ? "Evde konsol ya da bilgisayar yok" : undefined, lines: [],
    groups: here && has ? [makineGrup(w, true), ...(g && has === "konsol" ? [{ title: "İki kol", note: `${g.title} yan koltukta.`, actions: [{ id: "iki", label: `${g.title} ile oyna · 45 dk`, ...(bugun(p.dis?.f, "iki", dayOf(minuteOf(w))) ? { off: "bugün oynadınız" } : {}) }] }] : []),
      { title: "Bir el daha", actions: [{ id: "gec", label: "Uzun uzun oyna · 3 saat", ...(bugun(p.dis?.f, "gec", dayOf(minuteOf(w) - hm(5))) ? { off: "bugün oynadın" } : p.energy < 12 ? { off: "gözün kapanıyor" } : {}) }] }] : [],
  };
}
export function konsolPress(w: World, id: string): string {
  const p = w.player,
    d = disOf(w),
    m = minuteOf(w),
    [k, n] = id.split(":");
  if (k === "vapur" || k === "tirtil") return makine(w, k, n === undefined ? null : Number(n), true);
  if (k === "iki") {
    const g = p.house.guest ? who(w, p.house.guest.who) : undefined;
    if (!g || bugun(d.f, "iki", dayOf(m))) return "";
    say(d.f, "iki", dayOf(m));
    g.rel.player = clamp((g.rel.player ?? 0) + 4, -100, 100);
    bump(p, "moral", 4);
    bump(p, "sosyallik", 1);
    unwind(p, dayOf(m));
    duy(w, "dost", g.title);
    return one(w, EVDE.iki, 9873).replaceAll("{n}", g.title);
  }
  const night = dayOf(m - hm(5));
  if (bugun(d.f, "gec", night) || p.energy < 12) return "Gözün kapanıyor.";
  say(d.f, "gec", night);
  const row = d.f.gecSon === night - 1 ? (d.f.gecArd ?? 1) + 1 : 1;
  d.f.gecArd = row;
  d.f.gecSon = night;
  p.energy = Math.max(4, p.energy - 14);
  bump(p, "moral", row >= 3 ? 0 : 4);
  unwind(p, night);
  duy(w, row >= 3 ? "ekran" : "oyunda");
  hold(w, "oyun", 180);
  return one(w, EVDE.gec, 9875);
}

// ---- a hoop --------------------------------------------------------------------------------------------------------------------------------------------------------------
export const potaDolu = (m: number): boolean => dowOf(m) === 1 && todOf(m) >= hm(7) && todOf(m) < hm(19);
export const potaAcik = (w: World, m: number): string => (potaDolu(m) ? "salı pazarı" : todOf(m) < hm(7) || todOf(m) >= hm(23) ? "karanlık" : isRaining(w, m) ? "yer kaygan" : "");
export const elSut = (w: World): number => clamp(Math.floor((w.player.done.sut ?? 0) / 3), 0, 6) + (w.player.rpg.attr.beden >= 7 ? 1 : 0);
export const potaci = (w: World): (typeof POTACI)[number] | undefined => POTACI.find((b) => !w.player.dis?.pota.includes(b.id));
const potaYine = (w: World): (typeof POTACI)[number] => POTACI[Math.floor(hash(w.seed, dayOf(minuteOf(w)), 9877) * POTACI.length)];
export const potaSans = (w: World, zor: number): number => clamp(0.6 + (elSut(w) - zor * 1.15) * 0.085 + ((w.player.govde?.kon ?? 12) - 12) * 0.0016, 0.08, 0.92);
/** How many of ten it takes against whom. An ordinary hand puts eight of them in, one in a hurry five or six. */
export const ONDA = [0.3, 0.4, 0.5, 0.6, 0.7, 0.8];
const ter = (w: World, e: number, kon: number): void => {
  const p = w.player;
  p.energy = Math.max(4, p.energy - e);
  p.closet.kir = Math.min(100, p.closet.kir + 5);
  if (p.govde) p.govde.kon = clamp(p.govde.kon + kon, 0, 100);
};
export function potaSheet(w: World): Sheet {
  const p = w.player,
    m = minuteOf(w),
    day = dayOf(m),
    d = p.dis,
    shut = potaAcik(w, m),
    b = potaci(w),
    o = b ?? potaYine(w),
    n = who(w, o.id),
    tired = p.energy < 14 ? "nefesin yok" : p.stats.saglik < 35 ? "önce iyileş" : (p.govde?.sakat ?? 0) > m ? "sakatsın" : "",
    away = n && (n.hidden === "away" || (n.hurt ?? 0) > m) ? "bugün yok" : "";
  return {
    title: POTA_YER.ad, sub: POTA_YER.alt, closed: shut === "salı pazarı" ? POTA_YER.dolu : shut ? up(shut) : undefined,
    lines: [["Teke tek", `${d?.pota.length ?? 0}/${POTACI.length} kişi`]],
    groups: shut ? [] : [
      { title: "Kendi kendine", actions: [{ id: "sut", label: "On şut · yarım saat", ...(bugun(d?.f, "sut", day) >= 2 ? { off: "kolun doydu" } : tired ? { off: tired } : {}) }] },
      { title: "Teke tek", note: b ? `Sıradaki: ${adOf(w, b)}.` : `Bugün burada ${adOf(w, o)}.`, actions: [
        { id: "teke", label: `${adOf(w, o)} ile oyna`, ...(bugun(d?.f, "teke", day) >= 2 ? { off: "bugünlük tamam" } : tired || away ? { off: tired || away } : {}) },
        { id: "tekezar", label: `Zarla geç · 🎲 %${Math.round(potaSans(w, o.zor) * 100)}`, ...(bugun(d?.f, "teke", day) >= 2 ? { off: "bugünlük tamam" } : tired || away ? { off: tired || away } : {}) },
      ] },
      ...(dowOf(m) === 5 && todOf(m) >= hm(10) && todOf(m) < hm(13) ? [{ title: "Cumartesi takımı", note: "Altı çocuk, bir top, sıfır taktik.", actions: [{ id: "koc", label: "Çocuklarla çalış · 1 saat", ...(d?.f.koc === day ? { off: "bugün çalıştınız" } : tired ? { off: tired } : {}) }] }] : []),
    ],
  };
}
export function potaPress(w: World, id: string): string {
  const p = w.player,
    d = disOf(w),
    m = minuteOf(w),
    day = dayOf(m),
    [k, v] = id.split(":"),
    el = v === undefined ? null : Number(v);
  if (potaAcik(w, m) || p.energy < 14) return "Şimdi olmaz.";
  if (k === "sut") {
    if (bugun(d.f, "sut", day) >= 2) return "Kolun doydu.";
    say(d.f, "sut", day);
    p.done.sut = (p.done.sut ?? 0) + 1 + (el !== null && el >= 0.8 ? 1 : 0);
    ter(w, 7, 0.8);
    train(w, "beden", 3);
    bump(p, "moral", 1.5 + (el ?? 0.4) * 2);
    unwind(p, day);
    hold(w, "pota", 30);
    return `${el === null ? "" : `${Math.round(Math.min(1, el) * 10)}/10. `}${one(w, POTA_YER.sut, 9879)}`;
  }
  if (k === "koc") {
    if (d.f.koc === day) return "";
    d.f.koc = day;
    p.done.koc = (p.done.koc ?? 0) + 1;
    ter(w, 10, 0.6);
    bump(p, "maneviyat", 3);
    bump(p, "itibar", 1.2);
    bump(p, "moral", 4);
    unwind(p, day);
    hold(w, "pota", 60);
    return one(w, KOC, 9881);
  }
  if (k !== "teke" && k !== "tekezar") return "";
  if (bugun(d.f, "teke", day) >= 2) return "Bugünlük tamam.";
  const b = potaci(w),
    o = b ?? potaYine(w),
    n = who(w, o.id),
    won = k === "tekezar" || el === null ? rnd2(w) < potaSans(w, o.zor) : el >= ONDA[o.zor];
  say(d.f, "teke", day);
  p.done.sut = (p.done.sut ?? 0) + 1;
  p.done.teke = (p.done.teke ?? 0) + 1;
  ter(w, 12, 1.2);
  train(w, "beden", won ? 7 : 4);
  bump(p, "sosyallik", 0.8);
  unwind(p, day);
  if (n) n.rel.player = clamp((n.rel.player ?? 0) + (won ? 2.5 : 2), -100, 100);
  hold(w, "pota", 40);
  if (!won) {
    bump(p, "moral", -0.5);
    return `${o.soz} ${o.olmadi}`;
  }
  bump(p, "moral", 3.5);
  duy(w, "kazandin", "", 0.7);
  if (!b) return `${o.soz} ${o.oldu}`;
  d.pota.push(b.id);
  if (d.pota.length < POTACI.length) return `${o.soz} ${o.oldu}`;
  p.done.potaTepe = 1;
  bump(p, "taninirlik", 3);
  bump(p, "itibar", 2);
  return `${o.soz} ${o.oldu} ${POTA_SON}`;
}

// ---- a cup ------------------------------------------------------------------------------------------------------------------------------------------------------------------
const SIRA: KupaId[] = ["tavla", "bilardo", "saha"];
const YER: Record<KupaId, { x: number; y: number }> = { tavla: { x: 59.5, y: 9.6 }, bilardo: { x: 77.3, y: 9.6 }, saha: { x: 111.5, y: 13.5 } };
export const KUPA_LABEL = "Maçına çık";
/** Which cup this month is, and its three evenings: the Monday of the second whole week, the Wednesday, the Friday, at eight. */
export function kupaAy(m: number): { id: KupaId; gunler: number[]; acik: number } {
  const { mo, d } = dateOf(m),
    first = dayOf(m) - d + 1;
  let day = first + 7;
  while (dowOf(day * DAY) !== 0) day++;
  return { id: SIRA[mo % 3], gunler: [0, 2, 4].map((k) => (day + k) * DAY + hm(20)), acik: first * DAY };
}
const TAKIM = ["Selvi Spor", "Çarşı Karması", "İskele Gücü", "Kaleci Aranıyor", "Tulumba Altı", "Berberler", "Yarım Pansiyon"];
/** Seven names out of a cap. */
function kura(w: World, id: KupaId): string[] {
  const m = minuteOf(w),
    l = id === "saha" ? [...TAKIM] : w.npcs.filter((n) => n.age >= 19 && n.hidden !== "away" && w.player.love.who !== n.id).map((n) => n.title);
  return l.map((t, i) => ({ t, v: hash(w.seed ^ dayOf(m), i, 9883) })).sort((a, b) => a.v - b.v).slice(0, 3).map((q) => q.t);
}
export function kupaGrup(w: World, id: KupaId): Group[] {
  const p = w.player,
    m = minuteOf(w),
    k = kupaAy(m),
    q = KUPA[id],
    t = p.dis?.tur;
  if (t?.id === id) return [{ title: q.ad, note: `${["Çeyrek final", "Yarı final", "Final"][t.n]}: ${dateText(t.m, false)}, 20.00. Rakibin: ${t.el[t.n]}.`, actions: [{ id: "kupacekil", label: "Adını sildir" }] }];
  if (k.id !== id || m > k.gunler[0] - 30) return [];
  return [{ title: q.ad, note: `${q.not} ${dateText(k.gunler[0], false)}, ${dateText(k.gunler[1], false)}, ${dateText(k.gunler[2], false)}; 20.00. Birinciye ${tl(q.para)}, ikinciye ${tl(q.ikinci)}.`,
    actions: [{ id: "kupayaz", label: `Adını yazdır · ${tl(q.giris)}`, ...(t ? { off: "başka kupadasın" } : p.money + p.fin.bank < q.giris ? { off: "yetmiyor" } : {}) }] }];
}
export function kupaPress(w: World, id: string): string {
  const d = disOf(w),
    m = minuteOf(w),
    k = kupaAy(m);
  if (id === "kupacekil") {
    d.tur = null;
    return "Adının üstüne bir çizgi. Yazan kişi \"olur öyle\" dedi; çizgi düz çıktı.";
  }
  if (d.tur || m > k.gunler[0] - 30 || !fromPurse(w, KUPA[k.id].giris, "eğlence")) return "Şimdi olmaz.";
  d.tur = { id: k.id, n: 0, m: k.gunler[0], el: kura(w, k.id) };
  return one(w, KUPA_SOZ.yaz, 9885);
}
export const kupaCall = (w: World): { m: number; x: number; y: number; name: string; label: string } | null => {
  const t = w.player.dis?.tur;
  return t ? { m: t.m, ...YER[t.id], name: KUPA[t.id].yer, label: KUPA_LABEL } : null;
};
export function kupaNow(w: World): ReturnType<typeof kupaCall> {
  const q = kupaCall(w),
    m = minuteOf(w);
  return q && m >= q.m - 30 && m <= q.m + 20 ? q : null;
}
/** How likely an evening is to be won: by what the thing asks for, and by how far it has gone. */
export function kupaSans(w: World, way: number): number {
  const p = w.player,
    t = p.dis!.tur!,
    a = p.rpg.attr,
    base = t.id === "tavla" ? 0.5 + (a.zihin - 4) * 0.045 : t.id === "bilardo" ? 0.42 + istaka(w) * 0.05 : 0.44 + (a.beden - 4) * 0.03 + ((p.stats.guc - 40) / 60) * 0.1 + ((p.govde?.kon ?? 12) - 12) * 0.002;
  return clamp(base + (way === 0 ? 0.05 : -0.04 + ((t.id === "saha" ? a.irade : a.maske) - 4) * 0.05) - t.n * 0.05, 0.1, 0.9);
}
export function kupaTale(w: World): Tale | undefined {
  const t = w.player.dis?.tur;
  if (!t) return undefined;
  const q = KUPA[t.id],
    o = t.el[t.n];
  return {
    id: "kup", text: q.tur[t.n].replaceAll("{o}'nun", genitive(o)).replaceAll("{o}'ya", dative(o)).replaceAll("{o}", o),
    ways: [
      [t.id === "tavla" ? "Sağlam oyna, kapı al" : t.id === "bilardo" ? "Kolayını seç, sıranı bekle" : "Topu tut, pas yap", ["zihin", 4], "", "", "", ""],
      [t.id === "tavla" ? "Riske gir, kaçak oyna" : t.id === "bilardo" ? "Blöf yap, zorunu dene" : "Geride bekle, kontra çık", ["maske", 4], "", "", "", ""],
      ["Bu akşam çekil", null, KUPA_SOZ.hukmen.replace("Saatinde gelmedin. ", ""), "m-1"],
    ],
  } as unknown as Tale;
}
export function kupaAct(w: World, way: number, ok: boolean): string {
  const p = w.player,
    d = disOf(w),
    t = d.tur;
  if (!t) return "";
  const q = KUPA[t.id],
    o = t.el[t.n],
    say_ = (s: string): string => s.replaceAll("{o}'ya", dative(o)).replaceAll("{o}'nun", genitive(o)).replaceAll("{o}", o),
    n = w.npcs.find((x) => x.title === o);
  unwind(p, dayOf(minuteOf(w)));
  if (n) n.rel.player = clamp((n.rel.player ?? 0) + 1.5, -100, 100);
  if (way === 2) {
    d.tur = null;
    bump(p, "moral", -1);
    return `${KUPA_SOZ.hukmen.replace("Saatinde gelmedin. ", "")}${t.id === "bilardo" ? ` ${korktu()}` : ""}`;
  }
  p.energy = Math.max(4, p.energy - (t.id === "saha" ? 22 : 8));
  train(w, t.id === "saha" ? "beden" : "zihin", ok ? 8 : 5);
  if (t.id === "bilardo") p.done.bilardo = (p.done.bilardo ?? 0) + 1;
  hold(w, t.id === "saha" ? "mac" : "oyun", t.id === "saha" ? 75 : 60);
  if (ok && t.n < 2) {
    t.n++;
    t.m += 2 * DAY;
    bump(p, "moral", 4);
    duy(w, "kazandin", "", 0.8);
    return say_(one(w, KUPA_SOZ.gec, 9887));
  }
  d.tur = null;
  if (!ok && t.n < 2) {
    bump(p, "moral", -2);
    duy(w, "kaybettin", "", 0.8);
    return say_(one(w, q.ele, 9889));
  }
  // the last evening: a cup, or a chocolate
  d.kupa.push({ id: t.id, m: minuteOf(w), yer: ok ? 1 : 2 });
  const sum = ok ? q.para : q.ikinci;
  pocket(w, sum);
  bump(p, "taninirlik", ok ? 4 : 1.5);
  bump(p, "itibar", ok ? 3 : 1);
  bump(p, "moral", ok ? 9 : 2);
  duy(w, ok ? "kupa" : "kazandin");
  if (ok) {
    p.done.kupaTepe = (p.done.kupaTepe ?? 0) + 1;
    rumour(w, "kupa", "sen", KUPA_SOZ.gazete.replace("{ad}", q.ad).replace("{sen}", p.name.split(" ")[0]), 4);
  }
  return say_((ok ? KUPA_SOZ.kazandi : KUPA_SOZ.ikinci).replace("{t} {tl}", tl(sum)).replace("{tl}", tl(sum)));
}

// ---- a road along the sea ------------------------------------------------------------------------------------------------------------------------------------------------------
/** What one would go in: whatever one sits in, or has standing about there. A hired one goes back as it came. */
const araba = (w: World): boolean => {
  const p = w.player,
    on = rideOf(w);
  return (!!on && on.how !== "rent") || p.cars.some((c) => c.how !== "rent" && !c.towed && Math.hypot(c.x - p.x, c.y - p.y) < 9);
};
const direksiyon = (w: World): number => clamp(Math.floor((w.player.done.yaris ?? 0) / 2), 0, 5) + (w.player.rpg.attr.sokak >= 6 ? 1 : 0) + (w.player.rpg.attr.beden >= 7 ? 1 : 0);
export const yarisSans = (w: World, zor: number): number => clamp(0.55 + (direksiyon(w) - zor * 1.3) * 0.08, 0.08, 0.9);
const gece = (m: number): number => dayOf(m - hm(5));
const yarisci = (w: World): (typeof YARISCI)[number] => YARISCI[Math.min(YARISCI.length - 1, w.player.dis?.yaris ?? 0)];
export function yarisGrup(w: World): Group {
  const p = w.player,
    m = minuteOf(w),
    d = p.dis,
    o = yarisci(w),
    top = (d?.yaris ?? 0) >= YARISCI.length,
    off = d?.f.yaris === gece(m) ? "bu gece yarıştın" : !araba(w) ? "arabasız olmaz" : p.body.alkol >= 20 ? "anahtarını aldılar" : p.energy < 16 ? "gözün kapanıyor" : p.money < o.bahis ? `${tl(o.bahis)} ister` : "";
  return {
    title: YOL.label, note: `${YOL.not} ${top ? `${YOL.son} ` : ""}Karşında: ${o.ad}.`, lines: [["Bu yolda", `${Math.min(YARISCI.length, d?.yaris ?? 0)}/${YARISCI.length} araba`]],
    actions: [{ id: "yaris", label: `${o.ad} ile yarış · ${tl(o.bahis)}`, ...(off ? { off } : {}) }, { id: "yariszar", label: `Zarla geç · 🎲 %${Math.round(yarisSans(w, o.zor) * 100)}`, ...(off ? { off } : {}) }],
  };
}
export function yarisYap(w: World, el: number | null): string {
  const p = w.player,
    d = disOf(w),
    m = minuteOf(w),
    o = yarisci(w);
  if (p.body.alkol >= 20) return YOL.sarhos;
  if (p.energy < 16) return YOL.uyku;
  if (d.f.yaris === gece(m) || !araba(w) || p.money < o.bahis) return "Bu gece olmaz.";
  d.f.yaris = gece(m);
  p.done.yaris = (p.done.yaris ?? 0) + 1;
  const won = el === null ? rnd2(w) < yarisSans(w, o.zor) : el >= 0.62,
    bad = el === null ? !won && rnd2(w) < 0.3 : el < 0.3,
    c = rideOf(w) ?? p.cars.find((q) => q.how !== "rent" && !q.towed && Math.hypot(q.x - p.x, q.y - p.y) < 9)!;
  p.money = Math.round((p.money + (won ? o.bahis : -o.bahis)) * 100) / 100;
  p.energy = Math.max(4, p.energy - 9);
  c.fuel = Math.max(0.02, c.fuel - 0.12);
  c.cond = Math.max(6, c.cond - (bad ? 26 : won ? 4 : 7));
  train(w, "sokak", won ? 9 : 5);
  p.law.racon = clamp(p.law.racon + (won ? 2 : 0.3), 0, 100);
  bump(p, "taninirlik", won ? 1.5 : 0.4);
  bump(p, "moral", won ? 7 : -3);
  bump(p, "maneviyat", -0.8); // somebody was asleep behind those windows
  duy(w, won ? "gazladin" : "kaybettin");
  let said = `${o.soz} ${won ? o.oldu : o.olmadi} ${won ? `${tl(o.bahis)} termosun altından çıktı.` : `${tl(o.bahis)} termosun altında kaldı.`}`;
  if (won && d.yaris < YARISCI.length) {
    d.yaris++;
    if (d.yaris === YARISCI.length) {
      p.done.yarisTepe = 1;
      said += ` ${YOL.son}`;
    }
  }
  if (bad) {
    bump(p, "saglik", -9);
    korkut(w, "direksiyon", 40);
    said += ` ${YOL.vurdun}`;
  }
  // the more it is known, the likelier somebody is waiting at the other end
  if (rnd2(w) < clamp(0.2 + p.law.heat / 250 + (c.how === "stolen" ? 0.2 : 0), 0, 0.6) && pursue(w, "yaris", true)) said += ` ${YOL.polis}`;
  return said;
}

// ---- somebody says something ------------------------------------------------------------------------------------------------------------------------------------------------------
export const lafTale = (at: At): Tale | undefined => {
  const [k, a] = at.id.split(":");
  const s = k === "laf" ? LAF.find((q) => q.id === a) : undefined;
  return s ? ({ id: s.id, text: s.t, ways: s.ways } as Tale) : undefined;
};
export function lafAct(w: World, at: At, way: number, ok: boolean): string {
  const q = lafTale(at)!.ways[way],
    good = ok || !q[4],
    got = leave(w, good ? q[3] : (q[5] ?? ""), undefined, () => undefined);
  disOf(w).f[`laf:${at.id.split(":")[1]}`] = dayOf(minuteOf(w));
  return `${good ? q[2] : q[4]!}${got ? ` ${got}` : ""}`;
}
/** Once in five days or so, to whoever is down there or stands under the hoop: something that has nothing to do with the score. */
export function lafGel(w: World, m: number, ask: Ask): boolean {
  const p = w.player,
    d = p.dis;
  if (!d || p.career.at || p.held || p.sleepUntil || w.convo || w.fight || w.chase || dayOf(m) - (d.f.lafGun ?? -9) < 5) return false;
  const at = Math.hypot(p.x - 77.3, p.y - 9.8) < 2.4 && jetonAcik(m) ? "jeton" : Math.hypot(p.x - 102.5, p.y - 15.4) < 3 && !potaAcik(w, m) ? "pota" : "";
  if (!at || hash(w.seed, m, 9891) > 0.3) return false;
  const l = LAF.filter((q) => q.need === at && d.f[`laf:${q.id}`] === undefined && (q.id !== "rovans" || d.bil.length > 0));
  if (!l.length) return false;
  d.f.lafGun = dayOf(m);
  ask(`laf:${l[Math.floor(hash(w.seed, dayOf(m), 9893) * l.length)].id}`, at, true);
  return true;
}
/** Whoever stands about there, for the picture of it. */
export const etrafta = (w: World): Npc[] => w.npcs.filter((n) => visible(n) && Math.hypot(n.x - w.player.x, n.y - w.player.y) < 9).slice(0, 5);
export const kupaDates = (w: World): { id: string; m: number; title: string; note: string }[] => {
  const t = w.player.dis?.tur;
  return t ? [{ id: "kupa", m: t.m, title: KUPA[t.id].ad, note: `${["çeyrek final", "yarı final", "final"][t.n]} · ${t.el[t.n]} · ${KUPA[t.id].yer}` }] : [];
};
/** The first evening a month on which a name can still be written down is spoken of in the street; and whoever has not come is crossed out. */
export function oyunMinute(w: World, m: number): void {
  const p = w.player,
    t = p.dis?.tur;
  if (t && m > t.m + 20 && !p.career.at) {
    p.dis!.tur = null;
    bump(p, "itibar", -0.8);
    w.toast = { text: KUPA_SOZ.hukmen, tick: w.tick };
  }
  const k = kupaAy(m);
  if (dayOf(m) === dayOf(k.acik) + 2 && todOf(m) === hm(12) && !t) {
    const q = KUPA[k.id];
    w.feed.push({ m, text: KUPA_SOZ.duyuru.replace("{yer}", up(q.yer)).replace("{ad}", q.ad).replace("{tl}", tl(q.giris)) });
  }
}
