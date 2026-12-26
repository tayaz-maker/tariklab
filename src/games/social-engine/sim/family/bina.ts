// A building: the book its dues are written in, and whoever lives over one's head. How things stand between the two floors goes up with noise and down
// with coffee; what comes of it is asked in the evening, and past a certain point on the stairs. Where the flat is shared there is a jar both put money
// in, four things a week that somebody has to do, and a chart that says who. The words are in world/family/bina.ts. It comes after the first screen
// (core/late.ts).
import type { Flatmate, Npc, Quarter, World } from "../../core/types.ts";
import { DAY, dateOf, dateText, dayOf, dowOf, hm, minuteOf, nextMonthStart, todOf } from "../../core/time.ts";
import { r2, tl } from "../../core/money.ts";
import { hash, hashStr, rnd2 } from "../../core/rng.ts";
import type { Tale } from "../../world/crime/nizam.ts";
import { AIDAT, ARASI, HAFTA, ISLER, KAHVE, KAVANOZ, KOMSU, NOT, SIRA } from "../../world/family/bina.ts";
import { homeOfTier } from "../../world/district.ts";
import type { Face } from "../work/career.ts";
import { fromPurse } from "../money/estate.ts";
import { unQuiet } from "../street/fame.ts";
import { mettle, startFight } from "../crime/fight.ts";
import type { View as Sheet } from "../money/finance.ts";
import { atHome } from "./house.ts";
import { mateLook, mateOfFlat, present } from "./household.ts";
import { dirtOf } from "../work/orders.ts";
import { text } from "../phone.ts";
import { ask, mahOf, partsOf, type At } from "../street/quarter.ts";
import { watch } from "../time/routine.ts";
import { bump } from "../stats.ts";
import { clamp, leave, who } from "../people/told.ts";

const one = <T>(w: World, l: readonly T[]): T => l[Math.floor(rnd2(w) * l.length)];
const away = (w: World): boolean => ["cezaevi", "tutuklu", "asker", "memleket", "hastane", "nezaret", "uzak"].includes(w.player.held ?? "");
const door = (w: World): string => homeOfTier(w.player.home.tier);
/** Everybody who has a bell at this door. */
const here = (w: World): Npc[] => w.npcs.filter((n) => n.home === door(w) && n.id !== w.player.love.who);
/** Who lives over one's head: the same one for as long as one lives there. */
export function ustu(w: World): Npc | null {
  const l = here(w).sort((a, b) => hash(w.seed, hashStr(a.id), 9621) - hash(w.seed, hashStr(b.id), 9621));
  return l.find((n) => n.id !== defterci(w)?.id) ?? l[0] ?? null;
}
/** Who keeps the book: Şükran Hanım where she lives, the oldest anywhere else. */
export function defterci(w: World): Npc | null {
  const l = here(w);
  return l.find((n) => n.id === "sukran") ?? l.sort((a, b) => b.age - a.age)[0] ?? null;
}
type Ust = NonNullable<Quarter["ust"]>;
function ustOf(w: World): Ust {
  const q = mahOf(w),
    id = ustu(w)?.id ?? "";
  if (q.ust?.kapi !== door(w)) q.ust = { kapi: door(w), id, ger: 22, next: minuteOf(w) + (8 + Math.floor(hash(w.seed, dayOf(minuteOf(w)), 9622) * 9)) * DAY, had: {}, borc: 0, kahve: -99 };
  else if (q.ust.id !== id) Object.assign(q.ust, { id, ger: 22, borc: 0 }); // somebody else has moved in up there
  return q.ust;
}
/** What the light on the stairs costs each door by the month. */
export const aidat = (w: World): number => [25, 25, 35, 60, 45][w.player.home.tier];
/** Whether it has been loud down here of late: a crowd, a double bass, a dog alone at home. */
const sesli = (w: World): boolean => {
  const p = w.player,
    d = dayOf(minuteOf(w));
  return d - (p.mah?.f.gurultu ?? -99) <= 2 || (!!p.ortak && mateOfFlat(p.ortak.id).quiet < 0.4) || (p.mah?.f.havla ?? 0) >= 2;
};

// ---- what comes up -----------------------------------------------------------------------------------------------------------------------------------------
export const binaTale = (_w: World, at: At): Tale | undefined => (partsOf(at)[0] === "ust" ? KOMSU : KAVANOZ).find((t) => t.id === at.what);
export function binaFace(w: World, at: At): Face {
  const p = w.player,
    [k] = partsOf(at),
    n = at.what === "benim" || at.what === "cati" ? defterci(w) : who(w, p.mah?.ust?.id ?? "");
  if (k === "kavanoz" && p.ortak) return { name: mateOfFlat(p.ortak.id).name, look: mateLook(mateOfFlat(p.ortak.id)) };
  return n ? { name: n.title, look: n.look } : { name: p.name, look: p.look };
}
export const binaFill = (w: World, _at: At, t: string): string =>
  t.replaceAll("{ust}", who(w, w.player.mah?.ust?.id ?? "")?.title ?? "Üst kat").replaceAll("{yon}", defterci(w)?.title ?? "Yönetici").replaceAll("{n}", w.player.ortak ? mateOfFlat(w.player.ortak.id).name : "O").replaceAll("{j}", tl(Math.round(w.player.ortak?.f.kav ?? 0)));
export function binaAct(w: World, at: At, way: number, ok: boolean): string {
  const p = w.player,
    m = minuteOf(w),
    x = binaTale(w, at)?.ways[way],
    [k] = partsOf(at),
    o = p.ortak,
    u = ustOf(w);
  if (!x) return "";
  const said = binaFill(w, at, ok ? x[2] : (x[4] ?? x[2])),
    more: string[] = [];
  p.career.at = null;
  const out = leave(w, (ok ? x[3] : x[5]) ?? "", undefined, (word) => {
    const n = who(w, word === "ust" ? u.id : word);
    if (word === "odedi") u.borc = 0;
    else if (word === "ode") more.push(ode(w));
    else if (word === "polis") {
      p.law.heat = clamp(p.law.heat + 7, 0, 100);
      bump(p, "itibar", -1);
    } else if (word === "kavga") {
      const h = who(w, u.id);
      if (h) startFight(w, { id: h.id, name: h.title, skill: mettle(h) }, "darp", true);
    } else if (n) n.rel.player = clamp((n.rel.player ?? 0) + 6, -100, 100);
  }, (letter, v) => {
    if (letter === "g" && k === "ust") u.ger = clamp(u.ger + v, 0, 100);
    else if (letter === "g" && o) o.mood = clamp(o.mood + v, 0, 100);
    else if (letter === "d") p.house.dirt = clamp(dirtOf(p) + v, 0, 100);
    else if (letter === "f") p.inv.erzak = Math.max(0, (p.inv.erzak ?? 0) + v);
    else if (letter === "j" && o) o.f.kav = Math.max(0, r2((o.f.kav ?? 0) + v));
  });
  if (k === "ust") u.had[at.what!] = dayOf(m);
  else if (o) o.f[`kv:${at.what}`] = dayOf(m);
  return [said, out, ...more].filter(Boolean).join(" ");
}

// ---- the book ------------------------------------------------------------------------------------------------------------------------------------------------
function ode(w: World): string {
  const q = mahOf(w),
    owed = q.f.aidat ?? 0,
    v = aidat(w) * Math.max(1, owed);
  if (!owed) return "";
  if (!fromPurse(w, v, "aidat")) return `${tl(v)} çıkışmadı. Kâğıt camda kaldı.`;
  delete q.f.aidat;
  return AIDAT.geldi.replace("{v}", tl(v));
}
/** On the fifth of the month, at seven in the evening. */
function dues(w: World, q: Quarter): void {
  const p = w.player,
    v = aidat(w),
    u = ustOf(w);
  if (away(w)) return;
  if (fromPurse(w, v, "aidat")) {
    if ((q.f.makbuz ?? 0) < 1 && !w.paper) {
      q.f.makbuz = 1;
      w.toast = { text: AIDAT.geldi.replace("{v}", tl(v)), tick: w.tick };
    }
  } else {
    q.f.aidat = (q.f.aidat ?? 0) + 1;
    bump(p, "itibar", -0.5);
    if (!w.paper) text(w, defterci(w)?.id ?? "not", AIDAT.mesaj, { kind: "bilgi" });
  }
  // and whoever is upstairs is not always any better
  u.borc = hash(w.seed, dayOf(minuteOf(w)), 9623) < 0.3 ? u.borc + 1 : 0;
}

// ---- the jar and the chart --------------------------------------------------------------------------------------------------------------------------------------
/** Whose turn something is in a week. */
export const sirasi = (o: Flatmate, i: number, week: number): 0 | 1 => {
  const v = o.f[`is${i}`] ?? 2;
  return v === 2 ? (((week + i) % 2) as 0 | 1) : (v as 0 | 1);
};
export const haftaOf = (m: number): number => Math.floor((dayOf(m) + 1) / 7);
/** How much is one's own share of the four, and how much theirs. */
export function pay(o: Flatmate, week: number): [number, number] {
  const mine = ISLER.filter((_, i) => sirasi(o, i, week) === 0).length;
  return [mine, ISLER.length - mine];
}
/** Of a Sunday evening: into the jar, out of the jar, and down the chart. */
function hafta(w: World, o: Flatmate, m: number): string {
  const p = w.player,
    q = mateOfFlat(o.id),
    week = haftaOf(m),
    v = o.f.pay ?? 0;
  if (v) {
    if (fromPurse(w, v, "kavanoz")) o.f.kav = r2((o.f.kav ?? 0) + v);
    else o.mood = clamp(o.mood - 3, 0, 100);
    if (hash(w.seed, week, 9624) < q.pay) {
      o.f.kav = r2((o.f.kav ?? 0) + v);
      watch.purse?.("kavanoz", 0);
    } else o.f.eksik = (o.f.eksik ?? 0) + 1;
    // bread, eggs, something for the sink: two people eat for less than twice one
    if ((p.inv.erzak ?? 0) < 8 && (o.f.kav ?? 0) >= 22) {
      o.f.kav = r2(o.f.kav - 22);
      p.inv.erzak = Math.min(14, (p.inv.erzak ?? 0) + 6);
    }
    if ((o.f.kav ?? 0) >= 6) {
      o.f.kav = r2(o.f.kav - 6);
      p.house.dirt = clamp(dirtOf(p) - 5, 0, 100);
    }
  }
  if (!o.f.cizelge) return "";
  let line = "";
  const [mine, theirs] = pay(o, week);
  let undone = 0;
  for (const [i, [id, name]] of ISLER.entries()) {
    const by = sirasi(o, i, week),
      did = by ? hash(w.seed, week, 9625 + i) < 0.35 + q.clean * 0.62 : o.f[`yap:${id}`] === week || (p.routine.on && p.routine.pays);
    if (did) {
      p.house.dirt = clamp(dirtOf(p) - 7, 0, 100);
      if (!by && o.f[`yap:${id}`] !== week) p.energy = clamp(p.energy - 3, 4, 100);
      continue;
    }
    undone++;
    p.house.dirt = clamp(dirtOf(p) + 6, 0, 100);
    if (by) bump(p, "moral", -1);
    else o.mood = clamp(o.mood - 4, 0, 100);
    line ||= one(w, by ? HAFTA.o : HAFTA.sen).replaceAll("{is}", name).replaceAll("{n}", q.name);
  }
  o.f.aksadi = undone;
  // whoever does three of the four counts, whether they say so or not
  if (theirs - mine >= 2) o.mood = clamp(o.mood - 3, 0, 100);
  else if (mine - theirs >= 2) bump(p, "moral", -1.5);
  else o.mood = clamp(o.mood + 2, 0, 100);
  if (!undone) {
    bump(p, "moral", 1.5);
    line = one(w, HAFTA.tam).replaceAll("{n}", q.name);
  }
  return line;
}

// ---- by the clock ---------------------------------------------------------------------------------------------------------------------------------------------
export function binaMinute(w: World, q: Quarter | undefined, m: number): void {
  const p = w.player,
    tod = todOf(m),
    d = dayOf(m),
    o = p.ortak;
  if (tod === hm(19) && dateOf(m).d === 5) dues(w, mahOf(w));
  if (o && dowOf(m) === 6 && tod === hm(21)) {
    const line = away(w) ? "" : hafta(w, o, m);
    if (line && !w.paper && !p.sleepUntil && !w.convo) w.toast = { text: line, tick: w.tick };
  }
  const u = q?.ust;
  // what is heard at its own hour: heels a little after midnight, a drill at eight on a Sunday. Whoever is asleep under it is not any more
  if (u?.bek && m >= u.bek.m) {
    const id = u.bek.id;
    if (m > u.bek.m + 60 || w.paper || away(w) || !atHome(w)) delete u.bek;
    else if (!p.career.at && !w.convo && !w.fight && !p.held) {
      delete u.bek;
      p.sleepUntil = 0;
      return ask(w, "ust:", id, m);
    }
  }
  if (tod !== hm(21, 20) || !q) return;
  if (u) {
    // it wears off, and noise puts it back
    u.ger = clamp(u.ger + (u.ger > 22 ? -0.7 : 0.05) + (sesli(w) ? 1.3 : 0) + ((q.f.aidat ?? 0) ? 0.3 : 0), 0, 100);
    if (u.ger > 60 && !w.paper) p.energy = clamp(p.energy - 2, 4, 100);
  }
  if (w.paper || !unQuiet(w) || away(w) || !atHome(w)) return;
  const st = ustOf(w);
  if (st.id && m >= st.next) {
    const fits = (t: Tale): boolean => (t.need === "iyi" ? st.ger < 24 : t.need === "kotu" ? st.ger >= 74 : t.need === "borclu" ? st.borc >= 1 : t.need === "listede" ? (q.f.aidat ?? 0) >= 1 : t.need === "ses" ? sesli(w) : true),
      l = KOMSU.filter((t) => fits(t) && d - (st.had[t.id] ?? -999) > 150),
      t = l.find((x) => x.need === "kotu") ?? l.find((x) => x.need === "listede") ?? (l.length ? one(w, l) : null);
    st.next = m + (12 + Math.floor(rnd2(w) * 14)) * DAY;
    if (t?.id === "topuk") st.bek = { id: t.id, m: m + 170 };
    else if (t?.id === "matkap") st.bek = { id: t.id, m: (d + ((6 - dowOf(m) + 6) % 7) + 1) * DAY + hm(8, 10) };
    else if (t) return ask(w, "ust:", t.id, m);
  }
  if (o && (o.f.pay || o.f.cizelge) && d - (o.f.kvson ?? -99) > 16 && present(w, m).includes("ortak")) {
    const l = KAVANOZ.filter((t) => d - (o.f[`kv:${t.id}`] ?? -999) > 70 && (t.need === "dolu" ? (o.f.kav ?? 0) >= 25 : t.need === "bol" ? (o.f.kav ?? 0) >= 80 : (o.f.aksadi ?? 0) >= 1 && !!o.f.cizelge));
    if (!l.length) return;
    o.f.kvson = d;
    ask(w, "kavanoz:", one(w, l).id, m);
  }
}

// ---- the page ----------------------------------------------------------------------------------------------------------------------------------------------------
export const BINA = new Set(["bina"]);
export const JAR = [0, 15, 25, 40];
export function binaSheet(w: World): Sheet {
  const p = w.player,
    q = mahOf(w),
    m = minuteOf(w),
    u = ustOf(w),
    n = who(w, u.id),
    o = p.ortak,
    owed = q.f.aidat ?? 0,
    week = haftaOf(m);
  return {
    title: "Apartman", sub: "Altında biri, üstünde biri, kapıda bir defter. Üçü de seni duyuyor.",
    lines: [["Üst kat", n?.title ?? "boş"], ["Aranız", ARASI.find(([at]) => u.ger < at)![1]], ["Defter", defterci(w)?.title ?? "kimsede"], ["Aidat", `${tl(aidat(w))} · ayın beşi`], ...(owed ? [["Birikmiş", `${owed} ay · ${tl(owed * aidat(w))}`] as [string, string]] : []), ...(u.borc ? [["Camdaki kâğıtta", n?.title ?? ""] as [string, string]] : [])],
    groups: [
      { title: "Üst kat", note: "Ses yapan ev gerer: kalabalık, kontrbas, yalnız bırakılmış köpek. Kahve gevşetir.", actions: [{ id: "kahve", label: `Kahveye çağır · ${tl(6)}`, off: !n ? "üst kat boş" : dayOf(m) - u.kahve < 18 ? "daha yeni içtiniz" : !atHome(w) ? "evde" : undefined }, { id: "not", label: "Kapısına not as", off: !n ? "üst kat boş" : u.had.not === dayOf(m) ? "bugün astın" : undefined }, ...(owed ? [{ id: "ode", label: `Birikmiş aidatı öde · ${tl(owed * aidat(w))}` }] : [])] },
      ...(o ? [
        { title: `Kavanoz · ${mateOfFlat(o.id).name} ile`, lines: [["İçinde", tl(r2(o.f.kav ?? 0))], ["Haftada", o.f.pay ? `ikiniz de ${tl(o.f.pay)}` : "kimse bir şey koymuyor"], ...(o.f.eksik ? [["Atlanan pay", `${o.f.eksik} hafta`] as [string, string]] : [])] as [string, string][], note: "Pazar akşamı dolar. Ekmek, süt, deterjan ondan çıkar; tek başına almaktan ucuzdur.", actions: JAR.map((v) => ({ id: `pay:${v}`, label: v ? tl(v) : "Kaldır", off: (o.f.pay ?? 0) === v ? "şimdiki" : undefined })) },
        {
          title: "Çizelge", note: o.f.cizelge ? `Bu hafta sende ${pay(o, week)[0]}, onda ${pay(o, week)[1]} iş var. Eşit olmayan çizelge buzdolabında durmaz, içe düşer.` : "Haftada dört iş. Kimin sırası olduğu yazılı olmayınca ikinizin de değildir.",
          actions: !o.f.cizelge ? [{ id: "cizelge:1", label: "Çizelgeyi as" }] : [...ISLER.map(([id, name], i) => ({ id: `is:${i}`, label: `${name}: ${SIRA[o.f[`is${i}`] ?? 2]}${(o.f[`is${i}`] ?? 2) === 2 ? ` · bu hafta ${sirasi(o, i, week) ? "o" : "sen"}` : ""}${o.f[`yap:${id}`] === week ? " ✓" : ""}` })), ...ISLER.filter(([id], i) => !sirasi(o, i, week) && o.f[`yap:${id}`] !== week).map(([id, name]) => ({ id: `yap:${id}`, label: `${name}: şimdi yap`, off: atHome(w) ? undefined : "evde" })), { id: "cizelge:0", label: "Çizelgeyi indir" }],
        },
      ] : []),
    ],
  };
}
export function binaPress(w: World, action: string): string {
  const p = w.player,
    [verb, a] = action.split(":"),
    m = minuteOf(w),
    d = dayOf(m),
    u = ustOf(w),
    n = who(w, u.id),
    o = p.ortak;
  if (verb === "ode") return ode(w);
  if (verb === "kahve") {
    if (!n || d - u.kahve < 18 || !atHome(w)) return "";
    if (!fromPurse(w, 6, "mutfak")) return "Kahve var, cezve var, kahvenin parası yok.";
    u.kahve = d;
    u.ger = clamp(u.ger - 13, 0, 100);
    n.rel.player = clamp((n.rel.player ?? 0) + 3, -100, 100);
    bump(p, "moral", 1.5);
    bump(p, "sosyallik", 0.5);
    p.energy = clamp(p.energy + 4, 4, 100);
    return one(w, KAHVE);
  }
  if (verb === "not") {
    if (!n || u.had.not === d) return "";
    u.had.not = d;
    u.ger = clamp(u.ger + 7, 0, 100);
    bump(p, "moral", 1.2);
    return one(w, NOT);
  }
  if (!o) return "";
  if (verb === "pay") {
    o.f.pay = Number(a);
    return o.f.pay ? `Kavanoz tezgâhta. Her pazar ikiniz de ${tl(o.f.pay)}.` : "Kavanoza düğme koydunuz. Artık bir düğme kavanozu.";
  }
  if (verb === "cizelge") {
    o.f.cizelge = Number(a);
    o.f.aksadi = 0;
    return o.f.cizelge ? "Çizelge buzdolabında; mıknatıs muz şeklinde. Ciddiyet böyle başlar." : "Çizelge indi. Mıknatıs yerinde; belki bir gün.";
  }
  if (verb === "is") {
    const i = Number(a);
    o.f[`is${i}`] = ((o.f[`is${i}`] ?? 2) + 1) % 3;
    return `${ISLER[i][1]}: ${SIRA[o.f[`is${i}`]]}.`;
  }
  if (verb === "yap" && atHome(w)) {
    o.f[`yap:${a}`] = haftaOf(m);
    p.energy = clamp(p.energy - 5, 4, 100);
    p.house.dirt = clamp(dirtOf(p) - 9, 0, 100);
    o.mood = clamp(o.mood + 1, 0, 100);
    return `${ISLER.find(([id]) => id === a)?.[1]} bitti. Çizelgeye bir işaret; küçük ama senin.`;
  }
  return "";
}
export const binaDates = (w: World): { id: string; m: number; title: string; note: string }[] => {
  const q = w.player.mah,
    m = minuteOf(w);
  if (!(q?.f.aidat ?? 0)) return [];
  const next = nextMonthStart(dayOf(m)) + 4;
  return [{ id: "aidat", m: next * DAY + hm(19), title: "Aidat, birikmişiyle", note: `${tl(((q!.f.aidat ?? 0) + 1) * aidat(w))} · ${dateText(next * DAY, false)}` }];
};
