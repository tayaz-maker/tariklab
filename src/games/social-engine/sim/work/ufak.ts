// Small work, for whoever has nothing in their pocket or cannot sleep. A bundle is taken up before it is light and carried to eight doors, which is a job
// like those on the board (sim/phone.ts: a "gig" of its own kind), so that the arrow, the map and a character who lives by habit find their way with it. A
// cart is taken out of a yard of an evening, filled at ten bins and weighed: it is pushed, it grows heavy, and it cannot be driven. What comes up at a door
// or beside a bin is asked on the page of sim/play/dis.ts. The words are in world/work/ufak.ts. It comes after the first screen (core/late.ts).
import type { Career, Gig, Npc, Stop, World } from "../../core/types.ts";
import { DAY, dayOf, hm, minuteOf, todOf } from "../../core/time.ts";
import { hash, hashStr, rnd2 } from "../../core/rng.ts";
import { r2, tl } from "../../core/money.ts";
import { BINS, BUILDINGS, buildingById } from "../../world/district.ts";
import type { Tale } from "../../world/crime/nizam.ts";
import type { Sahne } from "../../world/play/oyun.ts";
import { CEKCEK, COPTE, DESTE, KAPIDA, KILO, type Tur } from "../../world/work/ufak.ts";
import { duy } from "../body/duygu.ts";
import { earn, type View as Sheet } from "../money/finance.ts";
import { isRaining, visible } from "../people/npc.ts";
import { oddDone } from "../phone.ts";
import { train } from "../rpg.ts";
import { sokOf } from "../people/olay.ts";
import { bump, inch } from "../stats.ts";
import { clamp, leave, who } from "../people/told.ts";
import { hold } from "../body/vice.ts";

type At = NonNullable<Career["at"]>;
type Ask = (id: string, what: string, own?: boolean) => void;
const one = <T>(w: World, l: readonly T[], k: number): T => l[Math.floor(hash(w.seed, minuteOf(w), k) * l.length)];

// ---- a bundle with a string round it ------------------------------------------------------------------------------------------------------------------------------
/** The shutter it lies in front of, and until when. */
export const DESTE_YER = { x: 19.4, y: 10.2 };
const BAS = hm(5),
  SON = hm(6, 40),
  TESLIM = hm(7, 30);
export const desteVar = (w: World, m: number): boolean => todOf(m) >= BAS && todOf(m) < SON && w.player.phone.gig?.kind !== "gazete" && w.player.sok?.f.gazSon !== dayOf(m);
/** The doors on either side of the canal, in the order in which one comes by them. */
const KAPILAR: [string[], string[]] = [["bakkal", "lokanta", "fener", "marti", "eczane", "cay", "poyraz", "sahaf"], ["kahve", "berber", "ruzgar", "tepe", "firin", "muhtar", "lale", "cinar"]];
export function kapilar(yaka: 0 | 1): Stop[] {
  return KAPILAR[yaka].map((id) => {
    const b = buildingById(id);
    return { x: b.res![0] + 0.5, y: b.res![1] + 0.5, name: b.name };
  });
}
/** Whoever lives behind a door, is of age to be up and is at home. */
const evde = (w: World, name: string, from = 18): Npc | undefined => {
  const id = BUILDINGS.find((q) => q.name === name)?.id,
    l = w.npcs.filter((n) => n.home === id && n.age >= from && n.hidden !== "away");
  return l[Math.floor(hash(w.seed, dayOf(minuteOf(w)), hashStr(name)) * l.length)];
};
const yakaAcik = (w: World): boolean => (w.player.done.gazete ?? 0) >= 6;
export function desteSheet(w: World): Sheet {
  const p = w.player,
    m = minuteOf(w),
    s = p.sok,
    off = p.phone.gig ? { off: "elinde bir iş var" } : s?.cek ? { off: "elinde çekçek var" } : p.energy < 14 ? { off: "gözün kapanıyor" } : {},
    ard = s?.f.gazSon === dayOf(m) - 1 ? (s.f.gazArd ?? 0) : 0;
  return {
    title: DESTE.ad, sub: DESTE.alt, closed: desteVar(w, m) ? undefined : DESTE.kapali,
    lines: p.done.gazete ? [["Dağıttığın sabah", String(p.done.gazete)], ["Üst üste", `${ard} gün${ard ? `; altıncıda ip parası` : ""}`]] : [],
    groups: !desteVar(w, m) ? [] : [{ title: "Sekiz kapı", note: isRaining(w, m) ? "Yağıyor. Poşet Nurettin Bey'den, lirası senden." : "Erken bitiren bahşişi görür.", actions: [
      { id: "al:0", label: `${DESTE.yol[0]} · ${tl(DESTE.tl)}`, ...off },
      { id: "al:1", label: `${DESTE.yol[1]} · ${tl(DESTE.uzak)}`, ...(yakaAcik(w) ? off : { off: "altı sabahtan sonra" }) },
      ...(isRaining(w, m) ? [{ id: "poset:0", label: `${DESTE.yol[0]}, poşetli · ${tl(DESTE.tl - DESTE.posetli)}`, ...off }] : []),
    ] }],
  };
}
export function destePress(w: World, id: string): string {
  const p = w.player,
    m = minuteOf(w),
    s = sokOf(w),
    [k, a] = id.split(":"),
    yaka = (a === "1" ? 1 : 0) as 0 | 1;
  if (!desteVar(w, m) || p.phone.gig || s.cek || p.energy < 14 || (yaka && !yakaAcik(w))) return DESTE.kapali;
  const stops = kapilar(yaka),
    by = dayOf(m) * DAY + TESLIM;
  p.phone.gig = { id: p.phone.next++, kind: "gazete", from: "nurettin", what: `Sabah gazetesi · ${DESTE.yol[yaka].toLocaleLowerCase("tr")}`, pay: (yaka ? DESTE.uzak : DESTE.tl) - (k === "poset" ? DESTE.posetli : 0), need: "", stops, at: 0, mins: by - m, until: by, due: by };
  // the door at which something comes up this morning, if at any
  s.deste = { kapi: [hash(w.seed, dayOf(m), 9951) < 0.6 ? 1 + Math.floor(hash(w.seed, dayOf(m), 9953) * 6) : -1], at: 0, m, by, islak: k === "poset" ? -9 : 0 };
  return one(w, DESTE.aldi, 9955).replace("{k}", stops[0].name);
}
/** Which of them can come up at this door. */
const uyar = (w: World, t: Sahne, name: string): boolean => {
  const m = minuteOf(w),
    had = w.player.sok?.son[`k:${t.id}`] ?? -999,
    day = dayOf(m);
  if (t.id === "yagis") return isRaining(w, m) && (w.player.sok?.deste?.islak ?? 0) >= 0;
  if (day - had < (t.need === "tek" ? 150 : 24)) return false;
  return t.need === "tek" ? day >= 14 && (w.player.done.gazete ?? 0) >= 3 : t.need === "biri" ? !!evde(w, name) : t.need === "yasli" ? !!evde(w, name, 58) : true;
};
/** At a door with a paper: put it down, and now and then somebody is up. */
export function kapiya(w: World, ask: Ask): string {
  const p = w.player,
    g = p.phone.gig!,
    s = sokOf(w),
    d = (s.deste ??= { kapi: [-1], at: 0, m: minuteOf(w), by: g.due, islak: 0 }),
    m = minuteOf(w),
    at = g.stops[g.at],
    n = evde(w, at.name),
    wet = isRaining(w, m) && d.islak >= 0;
  if (wet) d.islak++;
  if (n) n.rel.player = clamp((n.rel.player ?? 0) + 0.6, -100, 100);
  p.energy = Math.max(4, p.energy - 0.8);
  if (p.govde) p.govde.kon = clamp(p.govde.kon + 0.08, 0, 100);
  const i = g.at++;
  if (g.at >= g.stops.length) return bitti(w, g);
  const l = (wet && i === 0 ? KAPIDA.filter((t) => t.id === "yagis") : i === d.kapi[0] ? KAPIDA.filter((t) => t.id !== "yagis") : []).filter((t) => uyar(w, t, at.name));
  if (l.length) {
    const t = l[Math.floor(rnd2(w) * l.length)];
    s.son[`k:${t.id}`] = dayOf(m);
    ask(`kapida:${t.id}:${(t.need === "yasli" ? evde(w, at.name, 58) : n)?.id ?? ""}`, "kapida", t.need === "tek");
    return "";
  }
  return `${wet ? `${DESTE.islandi} Sıradaki: ${g.stops[g.at].name}.` : one(w, DESTE.birak, 9957 + i).replace("{k}", g.stops[g.at].name)}`;
}
function kapat(w: World): void {
  w.player.phone.gig = null;
  w.player.sok!.deste = null;
}
function bitti(w: World, g: Gig): string {
  const p = w.player,
    s = sokOf(w),
    m = minuteOf(w),
    day = dayOf(m),
    d = s.deste!,
    early = g.due - m,
    ard = s.f.gazSon === day - 1 ? (s.f.gazArd ?? 0) + 1 : 1,
    // whoever is early with dry papers finds something under a mat
    tip = d.islak > 2 ? 0 : early > 40 ? 2 : early > 20 ? 1 : 0;
  kapat(w);
  s.f.gazSon = day;
  s.f.gazArd = ard;
  p.done.gazete = (p.done.gazete ?? 0) + 1;
  const week = ard % 6 === 0 ? 6 : 0,
    got = earn(w, g.pay + tip + week);
  p.money = r2(p.money + got);
  oddDone(w);
  train(w, "beden", 5);
  train(w, "irade", 3);
  inch(p, "itibar", 0.5, 55);
  inch(p, "taninirlik", 0.4, 45);
  bump(p, "moral", 2);
  const n = who(w, "nurettin");
  if (n) n.rel.player = clamp((n.rel.player ?? 0) + 1, -100, 100);
  duy(w, "isgordu", "", 0.6);
  return [DESTE.bitti.replace("{tl}", tl(r2(got - week - tip))), tip ? DESTE.bahsis.replace("{tl}", tl(tip)) : "", week ? DESTE.hafta.replace("{tl}", tl(week)) : "", p.done.gazete === 6 ? DESTE.yaka : ""].filter(Boolean).join(" ");
}
/** Half past seven, and not all of them are out: whoever drinks tea reads the rest. */
export function desteGec(w: World): string {
  const p = w.player,
    s = sokOf(w),
    g = p.phone.gig!,
    left = g.stops.length - g.at,
    got = earn(w, r2((g.pay * g.at) / g.stops.length / 2));
  kapat(w);
  s.f.gazSon = dayOf(minuteOf(w));
  s.f.gazArd = 0;
  p.money = r2(p.money + got);
  const n = who(w, "nurettin");
  if (n) n.rel.player = clamp((n.rel.player ?? 0) - 2, -100, 100);
  return DESTE.gec.replace("{n}", String(left)).replace("{tl}", tl(got));
}

// ---- a cart with a sack on it ------------------------------------------------------------------------------------------------------------------------------------------
export const CEKCEK_YER = { x: 66.5, y: 3.6 };
const DOLU = 64,
  GETIR = hm(23);
const cekAcik = (m: number): boolean => todOf(m) >= hm(10) && todOf(m) < hm(23);
export const yuk = (w: World): number => Object.values(w.player.sok?.cek?.kg ?? {}).reduce((s, v) => s + v, 0);
/** How much slower one goes with it: a loaded one is a third of one's legs. */
export const cekHiz = (w: World): number => (w.player.sok?.cek ? 1 - Math.min(0.34, yuk(w) / 230) : 1);
const degeri = (kg: Record<string, number>): number => r2(Object.entries(kg).reduce((s, [k, v]) => s + v * KILO[k as Tur].tl, 0));
export function cekSheet(w: World): Sheet {
  const p = w.player,
    m = minuteOf(w),
    s = p.sok,
    c = s?.cek,
    kg = Math.round(yuk(w));
  return {
    title: CEKCEK.ad, sub: CEKCEK.alt, closed: cekAcik(m) ? undefined : CEKCEK.kapali,
    lines: [...(Object.keys(KILO) as Tur[]).map((k): [string, string] => [KILO[k].ad, c ? `${Math.round(c.kg[k] ?? 0)} kg · ${tl(KILO[k].tl)}` : `kilosu ${tl(KILO[k].tl)}`]), ...(p.done.cekcek ? [["Çıktığın akşam", String(p.done.cekcek)] as [string, string]] : [])],
    groups: !cekAcik(m) ? [] : [{ title: "Çekçek", note: CEKCEK.not, actions: c
      ? [{ id: "tart", label: `Tart, geri ver · ${kg} kg`, ...(kg ? {} : { off: "çuval boş" }) }, ...(kg ? [] : [{ id: "birak", label: "Boş geri ver" }])]
      : [{ id: "al", label: "Bir çekçek al", ...(s?.f.cekSon === dayOf(m) ? { off: "bugünlük bu kadar" } : p.phone.gig ? { off: "elinde bir iş var" } : p.on !== null ? { off: "önce in" } : p.energy < 24 ? { off: "yorgunsun" } : todOf(m) >= hm(21, 30) ? { off: "geç oldu" } : {}) }] }],
  };
}
export function cekPress(w: World, id: string): string {
  const p = w.player,
    m = minuteOf(w),
    s = sokOf(w);
  if (id === "al") {
    if (s.cek || s.f.cekSon === dayOf(m) || p.phone.gig || p.on !== null || p.energy < 24 || !cekAcik(m)) return CEKCEK.kapali;
    s.cek = { m, kg: {}, had: [], bul: [] };
    s.f.cekSon = dayOf(m);
    return one(w, CEKCEK.al, 9959);
  }
  if (!s.cek) return "";
  if (id === "birak") {
    s.cek = null;
    return "Cabbar boş çuvala baktı. \"Olur,\" dedi. \"Çöp de dinlenir.\"";
  }
  return tart(w, CEKCEK.tartti);
}
function tart(w: World, say: readonly string[]): string {
  const p = w.player,
    s = sokOf(w),
    c = s.cek!,
    kg = Math.round(yuk(w)),
    got = earn(w, degeri(c.kg) + (say === CEKCEK.tartti ? 1 : 0));
  s.cek = null;
  p.money = r2(p.money + got);
  p.done.cekcek = (p.done.cekcek ?? 0) + 1;
  s.f.kilo = Math.round((s.f.kilo ?? 0) + kg);
  oddDone(w, 2);
  train(w, "beden", 8);
  train(w, "irade", 5);
  bump(p, "maneviyat", 0.6);
  duy(w, "isgordu");
  const n = who(w, "mahmut"); // the street sweeper finds ten of them empty in the morning
  if (n && kg > 30) n.rel.player = clamp((n.rel.player ?? 0) + 1.5, -100, 100);
  return `${one(w, say, 9961).replace("{kg}", String(kg)).replace("{tl}", tl(got))}${say === CEKCEK.tartti ? ` ${tl(got)}.` : ""}`;
}
/** Which bin one stands at with it. */
export function copNear(w: World): { i: number; x: number; y: number; label: string } | null {
  const p = w.player,
    c = p.sok?.cek;
  if (!c || p.on !== null) return null;
  const i = BINS.findIndex(([x, y]) => Math.hypot(x - p.x, y - p.y) < 1.5);
  if (i < 0 || c.had.includes(String(i))) return null;
  return { i, x: BINS[i][0], y: BINS[i][1], label: "Kapağı aç, ayır" };
}
/** Five minutes at a bin: what the shops have put out, what the houses have thrown away, and once in a while something nobody meant to. */
export function copBak(w: World, i: number, ask: Ask): string {
  const p = w.player,
    s = sokOf(w),
    c = s.cek!,
    m = minuteOf(w),
    day = dayOf(m),
    h = (k: number): number => hash(w.seed ^ day, i * 17 + k, 9963),
    late = todOf(m) >= hm(18),
    room = DOLU - yuk(w);
  c.had.push(String(i));
  if (room < 2) return CEKCEK.dolu;
  p.energy = Math.max(4, p.energy - 2.2 - yuk(w) / 60);
  p.closet.kir = Math.min(100, p.closet.kir + 4);
  p.hunger = Math.min(100, p.hunger + 1.5);
  if (h(1) < (late ? 0.1 : 0.34)) return one(w, CEKCEK.bos, 9965);
  const put = (k: Tur, v: number): number => {
      const got = Math.max(0, Math.min(DOLU - yuk(w), v));
      c.kg[k] = Math.round(((c.kg[k] ?? 0) + got) * 10) / 10;
      return got;
    },
    sum = put("kagit", (late ? 3.4 : 1.6) + h(2) * (late ? 4 : 2.6)) + put("plastik", 0.4 + h(3) * 1.3) + put("teneke", h(4) * 0.9) + put("cam", h(5) < 0.5 ? h(5) * 5 : 0);
  p.done.cop = (p.done.cop ?? 0) + 1;
  hold(w, "cekcek", 5);
  // whoever has the way of it finds what was not meant to be found
  const t = h(6) < 0.17 ? COPTE.filter((q) => day - (s.son[`c:${q.id}`] ?? -999) >= 30 && !(q.id === "abuzer" && s.f.sira) && (q.need !== "biri" || esnaf(w, m))) : [];
  if (t.length) {
    const q = t[Math.floor(rnd2(w) * t.length)];
    s.son[`c:${q.id}`] = day;
    p.held = null;
    p.sleepUntil = 0;
    ask(`copte:${q.id}:${q.need === "biri" ? esnaf(w, m)!.id : ""}`, "copte");
    return "";
  }
  if (h(7) < 0.07) {
    const k = ["radyo", "kitap", "resim"][Math.floor(h(8) * 3)];
    c.bul.push(k);
    if (k === "radyo") p.elden.items.push({ id: p.elden.next++, k: "radyo", paid: 0, cond: 34 + Math.floor(h(9) * 20), flaw: true, known: true, fixed: false, ask: 0, since: m });
    else if (k === "kitap") {
      p.inv.kitap = (p.inv.kitap ?? 0) + 1;
      train(w, "zihin", 3);
    } else bump(p, "moral", 2);
    return `${CEKCEK.buldum[k][1]} ${Math.round(sum)} kilo da kâğıt, plastik.`;
  }
  return one(w, CEKCEK.buldu, 9967 + i).replace("{kg}", String(Math.round(sum)));
}
/** A shopkeeper who has something for whoever comes by with a cart. */
const esnaf = (w: World, m: number): Npc | undefined => w.npcs.filter((n) => n.job?.kind === "vendor" && visible(n) && (n.rel.player ?? 0) >= 5).sort((a, b) => hash(w.seed, dayOf(m), hashStr(a.id)) - hash(w.seed, dayOf(m), hashStr(b.id)))[0];

// ---- what comes up ---------------------------------------------------------------------------------------------------------------------------------------------------------
const sahne = (q: At): Sahne | undefined => {
  const [k, a] = q.id.split(":");
  return (k === "kapida" ? KAPIDA : k === "copte" ? COPTE : []).find((t) => t.id === a);
};
export function ufakTale(q: At): Tale | undefined {
  const s = sahne(q);
  return s ? ({ id: s.id, text: s.t, ways: s.ways } as Tale) : undefined;
}
export const ufakBaslik = (q: At): string => (q.id.startsWith("kapida") ? "Kapıda" : "Çöpün başında");
export function ufakAct(w: World, q: At, way: number, ok: boolean): string {
  const [k, , a] = q.id.split(":"),
    p = w.player,
    s = sokOf(w),
    m = minuteOf(w),
    x = sahne(q)!.ways[way],
    good = ok || !x[4],
    n = a ? who(w, a) : undefined,
    g = p.phone.gig,
    c = s.cek,
    got = leave(w, good ? x[3] : (x[5] ?? ""), n, (word) => {
      if (word === "kurtuldu") {
        p.done.yardim = (p.done.yardim ?? 0) + 1;
        duy(w, "yetistin", "Behice Hanım");
        if (g) g.due += 35; // nobody minds the time this morning
      } else if (word === "gec" && g) g.due -= 8;
      else if (word === "kir") p.closet.kir = Math.min(100, p.closet.kir + 14);
      else if (word === "usu") p.cold = Math.min(100, (p.cold ?? 0) + 16);
      else if (word === "kuru" && s.deste) s.deste.islak = -9;
      else if (word === "islan" && s.deste) s.deste.islak += 4;
      else if (word === "sira") s.f.sira = 1;
      // no more than the sack will hold
      else if (c && (word === "karton" || word === "yari" || word === "hep")) c.kg.kagit = (c.kg.kagit ?? 0) + Math.max(0, Math.min(DOLU - yuk(w), word === "karton" ? 17 : word === "hep" ? 9 : 5));
      else if (c && word === "bosalt") c.kg = {};
      else if (c && word === "yarim") for (const z of Object.keys(c.kg)) c.kg[z] = Math.round(c.kg[z] * 5) / 10;
    }, (letter, v) => {
      if (letter === "z") train(w, "zihin", v * 5);
    }),
    next = k === "kapida" && g?.kind === "gazete" && g.at < g.stops.length && m < g.due ? ` Sıradaki: ${g.stops[g.at].name}.` : "";
  return `${good ? x[2] : x[4]!}${got ? ` ${got}` : ""}${next}`.replaceAll("{n}", n?.title ?? "Biri");
}
/** Once a minute: a cart that has not been brought back is a cart that has been brought back. */
export function ufakMinute(w: World, m: number): void {
  const p = w.player,
    c = p.sok?.cek;
  if (!c || (todOf(m) !== GETIR && m - c.m < DAY)) return;
  if (yuk(w) < 1) {
    p.sok!.cek = null;
    return;
  }
  const said = tart(w, [CEKCEK.gecti]);
  w.toast = { text: said, tick: w.tick };
  w.feed.push({ m, text: said });
}
export function ufakLines(w: World): [string, string][] {
  const d = w.player.done,
    s = w.player.sok;
  return [
    ...(d.gazete ? [["Dağıttığın sabah", `${d.gazete}${(s?.f.gazArd ?? 0) > 1 ? ` · ${s!.f.gazArd} gün üst üste` : ""}`] as [string, string]] : []),
    ...(s?.f.kilo ? [["Çöpten kurtardığın", `${s.f.kilo} kilo`] as [string, string]] : []),
  ];
}
