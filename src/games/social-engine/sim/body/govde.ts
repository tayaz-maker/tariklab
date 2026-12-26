// A body and what is done with it: a gym in a cellar where one gets stronger, gets one's breath back or learns to bend, one session a day wherever it is
// done; ink that is there tomorrow as well; a beard, a colour on ten nails. What comes of it can be seen in the street (render/folk.ts, by way of
// sim/body/wear.ts), counts in a fight and on the run, goes on file, and is remarked on by a mother. Nothing here tells anybody what to weigh. The strength
// itself is `stats.guc`, which the halı saha feeds as well. Its words are in world/body/govde.ts. It comes after the first screen (core/late.ts).
import type { Career, Govde, Npc, Player, World } from "../../core/types.ts";
import { DAY, dayOf, dowOf, hm, minuteOf, todOf } from "../../core/time.ts";
import { hash, hashStr, rnd2 } from "../../core/rng.ts";
import { tl } from "../../core/money.ts";
import { ARADA, FAZLA, GORDULER, KUTU, KUZGUN, MOTIF, PROG, RUTBE, SAKAL, SAKAL_LAF, SALON, TIRNAK, TIRNAK_YER, YAPI, YER, type Motif, type ProgId } from "../../world/body/govde.ts";
import type { Tale } from "../../world/crime/nizam.ts";
import type { Action, Group, View as Sheet } from "../money/finance.ts";
import { ageOf } from "../work/career.ts";
import { duy } from "./duygu.ts";
import { fromPurse } from "../money/estate.ts";
import { baslat, omurOf } from "./fate.ts";
import { text } from "../phone.ts";
import { train } from "../rpg.ts";
import { bump, unwind } from "../stats.ts";
import { clamp, leave, up } from "../people/told.ts";
import { hold } from "./vice.ts";
import { EK, dress, worn } from "./wear.ts";

type At = NonNullable<Career["at"]>;
type Ask = (id: string, what: string, own?: boolean) => void;
const one = <T>(w: World, l: readonly T[], k: number): T => l[Math.floor(hash(w.seed, minuteOf(w), k) * l.length)];
export const emptyGovde = (): Govde => ({ uye: 0, prog: "kuvvet", hoca: 0, gun: [], n: 0, kon: 12, agri: 0, sakat: 0, k0: 0, sakal: null, tirnak: null, dovme: [], f: {} });
export function govdeOf(w: World): Govde {
  const p = w.player;
  if (!p.govde) {
    p.govde = emptyGovde();
    p.govde.k0 = omurOf(w).kilo;
  }
  // A saved style may no longer be on the barber's board. Keep the underlying look.
  if (p.govde.sakal && !SAKAL[p.govde.sakal[0]]) p.govde.sakal = null;
  return p.govde;
}

// ---- what can be seen of it -------------------------------------------------------------------------------------------------------------------------------
/** Shoulders from here on, and until there. */
const KASLI = { bas: 66, son: 59 };
/** Whether somebody could describe what is on this skin: a neck nobody has wrapped up, an arm nothing covers. */
export function gorunur(p: Player): Govde["dovme"][number] | undefined {
  const over = worn(p).some((g) => ["ceket", "takim", "mont", "deri", "kapuson"].includes(g.k));
  return p.govde?.dovme.find((d) => (d.sil ?? 0) < 3 && ((d.yer === "boyun" && !p.law.maske) || (d.yer === "kol" && !over)));
}
const motif = (id: string): Motif => MOTIF.find((q) => q.id === id)!;
export const motifAd = (d: Govde["dovme"][number]): string => (d.ad ? `${d.id === "isim" ? "\"" : ""}${d.ad}${d.id === "isim" ? "\"" : ""}` : motif(d.id).ad.toLocaleLowerCase("tr"));
/** Written down as the few bits a picture is made of; true if anything has changed. */
export function bicim(w: World): boolean {
  const p = w.player,
    g = govdeOf(w),
    o = omurOf(w),
    has = (yer: string): boolean => g.dovme.some((d) => d.yer === yer && (d.sil ?? 0) < 3),
    was = g.f.ek ?? 0,
    day = dayOf(minuteOf(w)),
    kasli = p.stats.guc >= (was & EK.kasli ? KASLI.son : KASLI.bas),
    yorgun = p.energy < (was & EK.yorgun ? 44 : 14) || (p.done.hang ?? 0) > 0,
    ek = (has("kol") ? EK.kol : 0) | (has("boyun") ? EK.boyun : 0) | (has("bilek") ? EK.bilek : 0) | (kasli ? EK.kasli : 0) | (yorgun ? EK.yorgun : 0)
      | (g.sakal?.[0] === 1 ? EK.kirli : g.sakal?.[0] === 3 ? EK.top : 0) | (g.tirnak && g.tirnak[1] >= day ? (g.tirnak[0] + 1) * EK.tirnak : 0),
    d = g.k0 ? o.kilo - g.k0 : 0,
    // a size up or down against what one was, and back again only when it has really gone
    yapi = d > ((g.f.yapi ?? 0) > 0 ? 1.4 : 2.4) ? 1 : d < ((g.f.yapi ?? 0) < 0 ? -1.4 : -2.4) ? -1 : 0;
  if (ek === was && yapi === (g.f.yapi ?? 0)) return false;
  g.f.ek = ek;
  g.f.yapi = yapi;
  dress(p);
  return true;
}
/** What one looks like, in words. */
export function yapiSoz(w: World): string {
  const p = w.player,
    b = p.look.build,
    e = p.look.ek ?? 0;
  return [e & EK.kasli ? YAPI.kasli : [YAPI.ince, YAPI.orta, YAPI.iri][b], ...(e & EK.yorgun ? [YAPI.yorgun] : [])].join(", ");
}

// ---- the cellar ---------------------------------------------------------------------------------------------------------------------------------------------
export const salonAcik = (m: number): boolean => (dowOf(m) === 6 ? todOf(m) >= hm(10) && todOf(m) < hm(18) : todOf(m) >= hm(7) && todOf(m) < hm(23));
const uye = (g: Govde, m: number): boolean => g.uye > m;
/** Sessions on the last seven days, today not counted. */
const hafta = (g: Govde, day: number): number => g.gun.filter((d) => d > day - 7 && d < day).length;
export function calisWhy(w: World, k: ProgId = govdeOf(w).prog): string {
  const p = w.player,
    g = govdeOf(w),
    m = minuteOf(w),
    day = dayOf(m);
  if (p.done.idmanDay === day) return "bugünlük tamam";
  if (hafta(g, day) >= 6) return "Remzi eve yolluyor";
  if (g.sakat > m && k !== "esnek") return "sakatsın";
  if (p.energy < PROG[k].yor + 4) return "yorgunsun";
  if (g.dovme.some((d) => d.iyi > m && d.yer !== "bilek") && k !== "esnek" && !g.f.krem) return "dövmen taze";
  return "";
}
/** One session. `el`: how well it went under one's own hand (ui/play/el.ts), or null. */
export function idman(w: World, el: number | null): string {
  const p = w.player,
    g = govdeOf(w),
    m = minuteOf(w),
    day = dayOf(m),
    k = g.prog,
    d = PROG[k],
    why = calisWhy(w);
  if (why === "Remzi eve yolluyor") {
    bump(p, "moral", 1);
    return FAZLA.eve;
  }
  if (why) return `${up(why)}.`;
  const hoca = g.hoca > 0,
    sore = k === "kuvvet" && g.agri > m,
    q = clamp((el === null ? 0.7 : 0.45 + el * 0.55) + (hoca ? 0.12 : 0), 0.4, 1.15) * (sore ? 0.45 : 1) * (p.hunger > 78 ? 0.8 : 1),
    // the joint that has been asked too much: less for whoever bends as well, and for whoever has somebody beside them
    kopar = k === "esnek" ? 0 : (0.008 + (sore ? 0.07 : 0) + Math.max(0, hafta(g, day) - 3) * 0.028 + (p.energy < 34 ? 0.03 : 0) + (ageOf(w) > 45 ? 0.012 : 0)) * (hoca ? 0.35 : 1) * (day - (g.f.esnek ?? -99) < 8 ? 0.5 : 1);
  p.done.idmanDay = day;
  p.done.idman = (p.done.idman ?? 0) + 1;
  p.done.salon = (p.done.salon ?? 0) + 1;
  g.n++;
  g.gun = [...g.gun.filter((x) => x > day - 30), day];
  if (hoca) g.hoca--;
  p.energy = Math.max(0, p.energy - d.yor);
  p.hunger = Math.min(100, p.hunger + (k === "esnek" ? 3 : 8));
  p.closet.kir = Math.min(100, p.closet.kir + (k === "esnek" ? 3 : 9));
  if (k === "kuvvet") {
    bump(p, "guc", 1.7 * q);
    train(w, "beden", 15 * q);
    g.agri = m + 40 * 60;
  } else if (k === "kosu") {
    g.kon = clamp(g.kon + 3 * q * (1 - g.kon / 118), 0, 100);
    bump(p, "guc", 0.4 * q);
    bump(p, "saglik", 0.5 * q);
    train(w, "beden", 9 * q);
    train(w, "irade", 5 * q);
  } else {
    g.f.esnek = day;
    g.agri = Math.min(g.agri, m + 60);
    if (g.sakat > m) g.sakat = Math.max(m, g.sakat - DAY);
    bump(p, "moral", 2.5);
    train(w, "beden", 5 * q);
    train(w, "irade", 6 * q);
  }
  unwind(p, day);
  duy(w, "terledin", "", el === null ? 0.8 : 0.7 + el * 0.5);
  hold(w, "salon", d.sure);
  if (rnd2(w) < kopar) {
    g.sakat = m + (5 + Math.floor(hash(w.seed, m, 9711) * 5)) * DAY;
    bump(p, "saglik", -4);
    bump(p, "moral", -4);
    duy(w, "sakatlandin");
    p.done.sakat = (p.done.sakat ?? 0) + 1;
    return `${one(w, FAZLA.sakat, 9713)} ${FAZLA.bekle.replace("{gun}", String(Math.ceil((g.sakat - m) / DAY)))}`;
  }
  bicim(w);
  // a word or two between the sets
  if (hash(w.seed, day, 9715) < 0.42 && !p.career.at) g.f.ara = m + d.sure;
  const step = RUTBE.find(([n]) => n === g.n);
  return `${one(w, d.is, 9717)}${el === null ? "" : el >= 0.82 ? ` ${d.iyi}` : el < 0.4 ? ` ${d.az}` : ""}${step ? ` Salonda artık "${step[1]}" sayılıyorsun.` : ""}`;
}

const uygun = (w: World, s: (typeof ARADA)[number]): boolean => {
  const g = govdeOf(w);
  return !s.need || (s.need === "yeni" ? g.n < 12 : s.need === "guclu" ? w.player.stats.guc >= 58 && g.n >= 20 : true);
};
export function salonTale(at: At): Tale | undefined {
  const [k, a] = at.id.split(":");
  if (k !== "salon") return undefined;
  const s = [...ARADA, ...KUTU].find((q) => q.id === a);
  return s ? ({ id: s.id, text: s.t, ways: s.ways } as Tale) : undefined;
}
/** The words of it, and what a box without a name does. */
export function salonAct(w: World, at: At, way: number, ok: boolean): string {
  const p = w.player,
    g = govdeOf(w),
    m = minuteOf(w),
    q = salonTale(at)!.ways[way],
    good = ok || !q[4];
  leave(w, good ? q[3] : (q[5] ?? ""), undefined, (word) => {
    if (word === "agri") g.agri = Math.max(g.agri, m + 2 * DAY);
    else if (word === "temiz") g.f.kutu = -1;
    else if (word === "kutu") {
      g.f.kutu = m;
      g.f.kutuSon = m + 21 * DAY;
    } else if (word === "birak") {
      g.f.kutu = -1;
      g.f.birak = m + 90 * DAY;
      p.done.kutuBirak = 1;
    } else if (word === "surdur") g.f.kutuSon = m + 14 * DAY;
    else if (word === "kov") {
      g.uye = 0;
      g.f.kov = m + 60 * DAY;
      g.f.kutuSon = m + 18 * DAY; // nobody asks any more; the body will
    }
  }, (l, v) => {
    if (l === "g") bump(p, "guc", v);
    else if (l === "k") g.kon = clamp(g.kon + v * 3, 0, 100);
    else if (l === "a") bump(p, "sosyallik", v * 0.5);
    else if (l === "b") train(w, "zihin", v * 3);
  });
  return good ? q[2] : q[4]!;
}

// ---- ink ------------------------------------------------------------------------------------------------------------------------------------------------------
export const KREM = 8;
export const dovmeAcik = (m: number): boolean => dowOf(m) >= 1 && dowOf(m) <= 5 && todOf(m) >= hm(12) && todOf(m) < hm(20);
const bedel = (q: Motif, yer: keyof typeof YER): number => Math.round((q.tl * YER[yer][1]) / 5) * 5;
const dolu = (g: Govde, yer: string): boolean => g.dovme.filter((d) => d.yer === yer && (d.sil ?? 0) < 3).length >= (yer === "kol" ? 2 : yer === "sirt" ? 3 : 1);
/** Whose name it could be: the one one loves, a mother, a child of one's own. */
export function adlar(w: World): string[] {
  const p = w.player,
    love = p.love.stage >= 2 ? w.npcs.find((n) => n.id === p.love.who)?.title : undefined,
    kid = p.love.kids[0]?.name;
  return [...(love ? [love.split(" ")[0]] : []), ...(kid ? [kid] : []), "Anne"];
}
function yazdir(w: World, id: string, yer: keyof typeof YER, ad = ""): string {
  const p = w.player,
    g = govdeOf(w),
    m = minuteOf(w),
    q = motif(id);
  if (!q || !YER[yer] || dolu(g, yer)) return "";
  if ((p.body.alkol ?? 0) >= 12) return KUZGUN.icki;
  if (!fromPurse(w, bedel(q, yer), "dövme")) return `${q.ad}, ${YER[yer][0].toLocaleLowerCase("tr")}: ${tl(bedel(q, yer))}.`;
  const hata = id === "soz" && hash(w.seed, m, 9721) < 0.14 ? 1 : 0;
  g.dovme.push({ id, yer, m, iyi: m + 14 * DAY, ...(id === "isim" ? { ad: ad || "Anne" } : {}), ...(hata ? { hata } : {}) });
  g.f.dSec = 0;
  delete g.f.krem;
  p.done.dovme = (p.done.dovme ?? 0) + 1;
  p.energy = Math.max(0, p.energy - 8 - q.saat * 2);
  duy(w, "dovmen");
  bump(p, "moral", 5);
  bump(p, "taninirlik", 0.4);
  if (hata) g.f.hata = m + q.saat * 60 + 90;
  g.f.anne = m + 2 * DAY; // she will see it, sooner or later
  hold(w, "dovme", q.saat * 60);
  bicim(w);
  return `${one(w, KUZGUN.basla, 9723)} ${q.anlam} ${KUZGUN.bakim}`;
}
/** Water, sweat and steam while it is fresh. */
export function islandi(w: World): void {
  const p = w.player,
    g = p.govde,
    m = minuteOf(w);
  if (!g || g.f.iltihap || !g.dovme.some((d) => d.iyi > m)) return;
  if (hash(w.seed, dayOf(m), 9725) < (g.f.krem ? 0.14 : 0.42)) {
    g.f.iltihap = m + 5 * DAY;
    bump(p, "saglik", -5);
    bump(p, "moral", -3);
    w.toast = { text: KUZGUN.iltihap, tick: w.tick };
  }
}
export function dovmeSheet(w: World): Sheet {
  const p = w.player,
    g = govdeOf(w),
    m = minuteOf(w),
    open = dovmeAcik(m),
    all = p.money + p.fin.bank,
    sec = g.f.dSec ? MOTIF[g.f.dSec - 1] : undefined,
    taze = g.dovme.some((d) => d.iyi > m),
    lines: [string, string][] = g.dovme.map((d) => [YER[d.yer as keyof typeof YER][0], `${motifAd(d)}${d.hata ? " (yazım hatalı)" : ""}${(d.sil ?? 0) >= 3 ? ", gölgesi" : d.iyi > m ? `, ${Math.ceil((d.iyi - m) / DAY)} gün daha taze` : ""}`]);
  return {
    title: KUZGUN.ad, sub: KUZGUN.alt, lines: lines.length ? lines : [["Cebinde", tl(p.money)]], closed: open ? undefined : KUZGUN.acik,
    groups: open ? [
      ...(sec ? [{ title: `${sec.ad}: nereye?`, note: sec.anlam, actions: [
        ...(Object.keys(YER) as (keyof typeof YER)[]).flatMap((y): Action[] => (sec.id === "isim" ? adlar(w).slice(0, y === "kol" || y === "bilek" ? 3 : 1).map((a, i) => ({ id: `yaz:${sec.id}:${y}:${i}`, label: `${YER[y][0]}: "${a}" · ${tl(bedel(sec, y))}`, ...(dolu(g, y) ? { off: "dolu" } : all < bedel(sec, y) ? { off: "yetmiyor" } : {}) }))
          : [{ id: `yaz:${sec.id}:${y}`, label: `${YER[y][0]} · ${tl(bedel(sec, y))}`, ...(dolu(g, y) ? { off: "dolu" } : all < bedel(sec, y) ? { off: "yetmiyor" } : {}) }])),
        { id: "sec:0", label: "Başka bir şey" },
      ] }] : [{ title: "Duvardaki çizimler", note: "Kalıcı. Kuzgun bunu iki kere söylüyor.", actions: MOTIF.map((q, i): Action => ({ id: `sec:${i + 1}`, label: `${q.ad} · ${q.saat} saat · ${tl(q.tl)}`, ...(g.dovme.some((d) => d.id === q.id && q.id !== "isim") ? { off: "var" } : {}) })) }]),
      ...(taze ? [{ title: "Bakım", note: KUZGUN.bakim, actions: [{ id: "krem", label: `Krem · ${tl(KREM)}`, ...(g.f.krem ? { off: "sürüyorsun" } : {}) }] }] : []),
    ] : [],
  };
}
export const SIL_TL = 210;
/** At the clinic: a light over it, three times, a month apart. */
export function silGrup(w: World): Group[] {
  const g = w.player.govde,
    m = minuteOf(w),
    l = (g?.dovme ?? []).filter((d) => (d.sil ?? 0) < 3 && d.iyi <= m);
  if (!g || !l.length) return [];
  return [{ title: "Lazer", note: KUZGUN.sil, actions: l.map((d) => ({ id: `lazer:${g.dovme.indexOf(d)}`, label: `${YER[d.yer as keyof typeof YER][0]}: ${motifAd(d)} · ${(d.sil ?? 0) + 1}. seans · ${tl(SIL_TL)}`, ...((g.f.lazer ?? -1e9) > m - 28 * DAY ? { off: "ayda bir" } : w.player.money + w.player.fin.bank < SIL_TL ? { off: "yetmiyor" } : {}) })) }];
}
export function silAct(w: World, i: number): string {
  const p = w.player,
    g = govdeOf(w),
    d = g.dovme[i],
    m = minuteOf(w);
  if (!d || (d.sil ?? 0) >= 3 || (g.f.lazer ?? -1e9) > m - 28 * DAY || !fromPurse(w, SIL_TL, "sağlık")) return "Yetmiyor.";
  d.sil = (d.sil ?? 0) + 1;
  g.f.lazer = m;
  bump(p, "moral", d.sil >= 3 ? 4 : -2);
  if (d.sil >= 3) bicim(w);
  return d.sil >= 3 ? "Son seans. Işık son kez geçti; altında sen kaldın, bir de bir gölge." : `${d.sil}. seans. Sıcak bir lastik gibi vurdu, on dakika. Çizgi biraz geri çekildi.`;
}

// ---- a chair before a mirror -------------------------------------------------------------------------------------------------------------------------------------
export const SAKAL_TL = 12;
export function yuzGrubu(w: World): Group[] {
  const p = w.player,
    g = govdeOf(w),
    now = g.sakal?.[0] ?? (p.closet.base.extra & 2 ? 4 : p.closet.base.extra & 1 ? 2 : 0),
    out: Group[] = [];
  if (p.bio.sex !== "k") out.push({ title: `Yüz · ${tl(SAKAL_TL)}`, note: SAKAL[now].ad + (g.sakal ? "" : ", kendi hâlinde"), actions: SAKAL.map((s, i) => ({ id: `sakal:${i}`, label: s.ad, ...(p.money < SAKAL_TL ? { off: "paran yetmiyor" } : {}) })) });
  out.push({ title: `${TIRNAK_YER.ad} · ${tl(TIRNAK_YER.tl)}`, note: TIRNAK_YER.not, actions: TIRNAK.map(([ad], i) => ({ id: `tirnak:${i}`, label: ad, ...(p.money + p.fin.bank < TIRNAK_YER.tl ? { off: "paran yetmiyor" } : {}) })) });
  return out;
}
export function yuzYap(w: World, verb: string, i: number): string {
  const p = w.player,
    g = govdeOf(w),
    day = dayOf(minuteOf(w));
  if (verb === "sakal") {
    if (!SAKAL[i] || p.bio.sex === "k" || !fromPurse(w, SAKAL_TL, "giyim")) return `${tl(SAKAL_TL)}.`;
    g.sakal = [i, day];
    p.closet.trim = minuteOf(w);
    p.closet.rev++;
    p.closet.seen = {};
    p.done.sakal = (p.done.sakal ?? 0) + 1;
    if (g.f.sakalDay !== day) bump(p, "moral", 1.5); // the first look in the mirror
    g.f.sakalDay = day;
    bicim(w);
    dress(p);
    return SAKAL[i].soz;
  }
  if (!TIRNAK[i] || !fromPurse(w, TIRNAK_YER.tl, "giyim")) return `${tl(TIRNAK_YER.tl)}.`;
  g.tirnak = [i, day + 12];
  p.closet.seen = {};
  p.done.tirnak = (p.done.tirnak ?? 0) + 1;
  bump(p, "moral", 2.5);
  bicim(w);
  hold(w, "tirnak", 30);
  return one(w, TIRNAK_YER.soz, 9731);
}

// ---- what the others say ----------------------------------------------------------------------------------------------------------------------------------------
/** Somebody who has not seen it yet, in the middle of a greeting: a line, once each. */
export function gorduSoz(w: World, n: Npc): string {
  const p = w.player,
    g = p.govde,
    m = minuteOf(w);
  if (!g) return "";
  const d = gorunur(p),
    love = p.love.who === n.id && p.love.stage >= 2;
  if (d && !g.f[`g:${n.id}:${d.m}`] && (love || hash(hashStr(n.id), Math.floor(d.m)) < 0.3)) {
    g.f[`g:${n.id}:${d.m}`] = 1;
    if (love) {
      p.love.huzur = clamp(p.love.huzur + (d.ad && n.title.startsWith(d.ad) ? 6 : 1), 0, 100);
      return one(w, GORDULER.sevgili, 9733).replace("{o}", n.title);
    }
    if (n.age < 16) return GORDULER.cocuk[0];
    n.rel.player = clamp((n.rel.player ?? 0) + (n.age > 58 ? -1.5 : 1), -100, 100);
    return n.age > 58 ? `${n.title} kolundakine baktı, sonra yüzüne. "Askerde mi yaptırdın?" dedi. Değildi. "Öyle de," dedi.` : `${n.title} çizgiyi parmağıyla havada izledi: "${motif(d.id).ad}. Güzel. Bende de bir tane var ama göstermem."`;
  }
  if (g.tirnak && g.tirnak[1] >= dayOf(m) && !g.f[`t:${n.id}:${g.tirnak[1]}`] && hash(hashStr(n.id), g.tirnak[1], 9735) < 0.25) {
    g.f[`t:${n.id}:${g.tirnak[1]}`] = 1;
    n.rel.player = clamp((n.rel.player ?? 0) + 0.8, -100, 100);
    return one(w, TIRNAK_YER.laf, 9737).replace("{n}", n.title);
  }
  return "";
}
/** What a neck costs across an interviewer's desk, and in a post where one is looked at. */
export const boyunPay = (p: Player): number => (p.govde?.dovme.some((d) => d.yer === "boyun" && (d.sil ?? 0) < 3) ? 0.06 : 0);

// ---- every five minutes -----------------------------------------------------------------------------------------------------------------------------------------
export function govdeMinute(w: World, m: number, ask: Ask): void {
  const p = w.player,
    g = p.govde && govdeOf(w),
    tod = todOf(m),
    day = dayOf(m);
  if (!g) {
    // looked at for the first time on the second morning, and from then on against that
    if (day >= 1 && tod === hm(5, 35)) bicim(w);
    return;
  }
  const quiet = !p.career.at && !p.held && !p.sleepUntil && !w.convo && !w.fight && !w.chase && !w.paper;
  if (m % 20 === 0) bicim(w);
  if (g.f.ara && m >= g.f.ara) {
    delete g.f.ara;
    if (quiet) {
      const l = ARADA.filter((s) => uygun(w, s) && (g.f[`s:${s.id}`] ?? -99) < day - 60).sort((a, b) => (g.f[`s:${a.id}`] ?? -1) - (g.f[`s:${b.id}`] ?? -1) || hash(w.seed, hashStr(a.id)) - hash(w.seed, hashStr(b.id)));
      // the box comes once, to whoever has been there for a while and is not yet what they came for
      if (!g.f.kutu && g.n >= 9 && p.stats.guc < 72 && hash(w.seed, 9741) < 0.75) return ask("salon:kutu1", "salon", true);
      if (l.length) {
        g.f[`s:${l[0].id}`] = day;
        return ask(`salon:${l[0].id}`, "salon", true);
      }
    }
  }
  if (tod !== hm(5, 35)) {
    if (g.f.hata && m >= g.f.hata) {
      delete g.f.hata;
      const d = g.dovme.at(-1);
      if (d?.hata) {
        duy(w, "yanlisyazi");
        p.money += motif("soz").tl;
        if (!w.paper) w.toast = { text: one(w, KUZGUN.hata, 9743), tick: w.tick };
      }
    }
    if (g.f.anne && m >= g.f.anne && tod >= hm(18) && quiet) {
      delete g.f.anne;
      const mum = p.family?.kin.find((k) => k.id === "anne" && k.alive);
      if (mum) {
        p.done.anneDovme = 1;
        text(w, "anne", one(w, ["Resmini gördüm, kolunda ne var? Yıkayınca çıkar değil mi", "Komşunun kızı Balkon'da görmüş. O senin boynun mu evladım", "Baban \"asker mi olmuş\" dedi. Sustum. Çıkıyor mu o"], 9745), { kind: "bilgi" });
      }
    }
    // a wave of it from what came in the box
    if ((g.f.kutu ?? 0) > 0) {
      if (tod === hm(3, 10) && day % 3 === 0) duy(w, "kutudan");
      if (m >= (g.f.kutuSon ?? 1e12) && tod >= hm(18) && tod < hm(23) && quiet) {
        g.f.kutuSon = 1e12;
        const n = g.f.kutuN ?? 0;
        g.f.kutuN = n + 1;
        // the third time it is not asked any more: the body answers, and it can still be heard (sim/body/fate.ts)
        return n < 2 ? ask(`salon:kutu${n + 2}`, "salon", true) : void baslat(w, "kalp", m + 60);
      }
    }
    return;
  }
  // ---- once a day ----
  const last = g.gun.at(-1) ?? -99;
  if (day - last > 3) g.kon = Math.max(0, g.kon - 0.35);
  if ((g.f.kutu ?? 0) > 0) {
    bump(p, "guc", 0.55);
    bump(p, "saglik", -0.35);
  } else if ((g.f.birak ?? 0) > m && day % 2 === 0) bump(p, "guc", -0.4);
  if (g.f.iltihap && m >= g.f.iltihap) delete g.f.iltihap;
  for (const d of g.dovme) if (d.iyi > m - DAY && d.iyi <= m && !w.paper) {
    w.toast = { text: KUZGUN.iyi, tick: w.tick };
    delete g.f.krem;
  }
  // what grows, grows: a shave holds for three days, a style for two or three weeks
  if (g.sakal && day - g.sakal[1] >= SAKAL[g.sakal[0]].gun) {
    const was = g.sakal[0];
    g.sakal = [was === 0 ? 1 : 4, day];
    if (was && !w.paper) w.toast = { text: SAKAL_LAF.uzadi[was % 2], tick: w.tick };
  }
  bicim(w);
}

// ---- the pages ---------------------------------------------------------------------------------------------------------------------------------------------------
export function salonSheet(w: World, gece: Group | null): Sheet {
  const p = w.player,
    g = govdeOf(w),
    m = minuteOf(w),
    day = dayOf(m),
    open = salonAcik(m),
    all = p.money + p.fin.bank,
    in_ = uye(g, m) || g.f.gunluk === day,
    why = calisWhy(w),
    d = PROG[g.prog],
    son = hafta(g, day + 1);
  return {
    title: SALON.ad, sub: SALON.alt,
    lines: [
      ["Üyelik", uye(g, m) ? `${Math.ceil((g.uye - m) / DAY)} gün` : g.f.gunluk === day ? "bugünlük" : "yok"], ["Program", d.ad], ["Hâlin", yapiSoz(w)],
      ["Son yedi gün", son ? `${son} idman` : "yok"], ...(g.sakat > m ? [["Sakatlık", `${Math.ceil((g.sakat - m) / DAY)} gün`] as [string, string]] : []), ...(g.hoca ? [["Remzi yanında", `${g.hoca} ders`] as [string, string]] : []),
    ],
    closed: open ? undefined : "Kapalı",
    groups: !open ? [] : (g.f.kov ?? 0) > m ? [{ title: "Kapı", note: "Remzi defterden adını silmişti. \"Zaman geçsin,\" dedi.", actions: [] }] : [
      ...(in_ ? [{ title: "İdman", note: d.ne, actions: [
        ...(g.prog === "kuvvet" ? [{ id: "demir", label: `Demirin altına gir · ${d.sure} dk`, ...(why && why !== "Remzi eve yolluyor" ? { off: why } : {}) }] : []),
        { id: "calis", label: g.prog === "kuvvet" ? "Kendini yormadan bitir" : `${d.ad} · ${d.sure} dk`, ...(why && why !== "Remzi eve yolluyor" ? { off: why } : {}) },
      ] }] : [{ title: "Kapı", note: "Merdivenin başında bir tabela: \"Bahane bırakma yeri.\"", actions: [{ id: "uye", label: `Üye ol · ayda ${tl(SALON.ay)}`, ...(all < SALON.ay ? { off: "yetmiyor" } : {}) }, { id: "gunluk", label: `Bugünlük gir · ${tl(SALON.gun)}`, ...(all < SALON.gun ? { off: "yetmiyor" } : {}) }] }]),
      { title: "Program", actions: (Object.keys(PROG) as ProgId[]).map((k) => ({ id: `prog:${k}`, label: PROG[k].ad, ...(k === g.prog ? { off: "bu" } : {}) })) },
      ...(uye(g, m) && !g.hoca ? [{ title: "Pehlivan Remzi", note: "Yanında durur, dört ders. Yanlış yapınca söyler, doğru yapınca bir şey demez.", actions: [{ id: "hoca", label: `Remzi'yle dört ders · ${tl(SALON.hoca)}`, ...(all < SALON.hoca ? { off: "yetmiyor" } : {}) }] }] : []),
      ...(gece ? [gece] : []),
    ],
  };
}
export function salonPress(w: World, id: string): string {
  const p = w.player,
    g = govdeOf(w),
    m = minuteOf(w),
    [verb, a, b, c] = id.split(":");
  if (verb === "uye") {
    if (!fromPurse(w, SALON.ay, "spor")) return "Yetmiyor.";
    g.uye = Math.max(m, g.uye) + 30 * DAY;
    p.done.salonUye = (p.done.salonUye ?? 0) + 1;
    return SALON.uye;
  }
  if (verb === "gunluk") {
    if (!fromPurse(w, SALON.gun, "spor")) return "Yetmiyor.";
    g.f.gunluk = dayOf(m);
    return "Remzi bileğine kâğıt bir şerit taktı. \"Yarın bu kopar,\" dedi. \"Sen kopma.\"";
  }
  if (verb === "prog" && PROG[a as ProgId]) {
    g.prog = a as ProgId;
    return `${PROG[g.prog].ad}. ${PROG[g.prog].ne}`;
  }
  if (verb === "hoca") {
    if (!fromPurse(w, SALON.hoca, "spor")) return "Yetmiyor.";
    g.hoca = 4;
    return SALON.hoca_;
  }
  if (verb === "calis") return idman(w, null);
  if (verb === "demir") return idman(w, a === undefined ? null : clamp(Number(a), 0, 1));
  if (verb === "sec") {
    g.f.dSec = Number(a);
    return g.f.dSec ? `${MOTIF[g.f.dSec - 1].ad}. ${g.f.dSec === 9 ? KUZGUN.sormali[0] : "\"Nereye?\" dedi Kuzgun."}` : "Kuzgun defteri başa çevirdi.";
  }
  if (verb === "yaz") return yazdir(w, a, b as keyof typeof YER, a === "isim" ? (adlar(w)[Number(c)] ?? "Anne") : "");
  if (verb === "krem") {
    if (!fromPurse(w, KREM, "sağlık")) return "Yetmiyor.";
    g.f.krem = 1;
    return "Sabah akşam, ince. Kuzgun nasıl süreceğini gösterdi; bir de nasıl kaşımayacağını.";
  }
  return "";
}
