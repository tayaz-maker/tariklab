// What a name brings with it. Racon is a number; what one is called is not: it comes on an evening, with somebody to say it, and every step of it
// brings something and asks for something. Those who stand beside one have a life of their own, and a chair of their own at the table. Whoever has
// a trouble knocks. The other side sits down across from one, gives a word, and keeps it or does not. Somebody is looked for, or looks for one.
// One can also sit down beside somebody else's stove, rise there, and get up again; and there is a road away from all of it that takes eight
// Thursdays. And a friend can simply come along. The words are in world/crime/nizam.ts. It comes after the first screen (core/late.ts).
import type { Career, ConvoOpt, Hand, Look, Msg, Nizam, Npc, Player, World } from "../../core/types.ts";
import { DAY, TPM, dayOf, dowOf, hm, minuteOf, todOf } from "../../core/time.ts";
import { priced, r2, tl } from "../../core/money.ts";
import { hash, hashStr, rint2, rnd2 } from "../../core/rng.ts";
import { dative, genitive } from "../../core/suffix.ts";
import { ADAM, GELEN, HUSUMET, INIS, LAKAP, LAKAP_SAID, MASA, ORGUT, RANKS, RICA, ROLES, TEMIZ, TEMIZ_SAID, TOREN, YAN, type Tale, type Way } from "../../world/crime/nizam.ts";
import { ADSOZ, ARACI, CUMA, SOKAK_ADI } from "../../world/crime/ad.ts";
import { SERVICES, roomAt, venueAt } from "../../world/district.ts";
import { adSec, adZamani, cumaBozuldu, cumaSozu, kapiAra } from "./ad.ts";
import { RIVALS, TURFS, rivalDef, turfAt } from "../../world/crime/turf.ts";
import type { View, WayOut } from "../work/career.ts";
import { SIZE } from "../family/child.ts";
import { ABLE, MORE, cornerHours, fit, handOf, keepers, mine, rivalLook, wages } from "./crew.ts";
import type { Action, Group } from "../money/finance.ts";
import { omurOf } from "../body/fate.ts";
import { mettle, startFight } from "./fight.ts";
import { rumour } from "../people/gossip.ts";
import { release, say } from "../people/npc.ts";
import { text } from "../phone.ts";
import { hush, pocket, quietMoney } from "./shade.ts";
import { bump } from "../stats.ts";
import { chanceOf } from "../people/story.ts";

const clamp = (v: number, a: number, b: number): number => Math.max(a, Math.min(b, v));
const one = <T>(w: World, l: readonly T[]): T => l[Math.floor(rnd2(w) * l.length)];
const who = (w: World, id: string): Npc | undefined => w.npcs.find((n) => n.id === id);
const other = (r: string): string => RIVALS.find((q) => q.id !== r)!.id;
export const emptyNizam = (): Nizam => ({ unvan: 0, since: 0, rol: {}, lakap: {}, rica: { next: 0, had: [] }, adam: { next: 0, had: {} }, son: [], husum: [], soz: {}, kirik: {}, f: {} });
export const nizamOf = (w: World): Nizam => (w.player.nizam ??= emptyNizam());
/** What one is called: "" as long as it is only one's name. */
export const titleOf = (p: Player, n = p.nizam?.unvan ?? 0): string => (n ? RANKS[n - 1][p.bio.sex ?? "e"] : "");
/** Whoever sits on one of the four chairs, if they are on their feet. */
export const inChair = (w: World, role: string): Hand | null => {
  const h = handOf(w.player, w.player.nizam?.rol[role] ?? "");
  return h && fit(h, minuteOf(w)) ? h : null;
};
/** Where the other side's table stands. */
export const TABLE = SERVICES.find((s) => s.id === "keten")!;
/** Young enough to be called up. */
const RECRUIT = new Set(["emre", "tolga", "baris", "tuncay"]);

// ---- something comes up ----------------------------------------------------------------------------------------------------------------------------
type At = NonNullable<Career["at"]>;
/** What a tale is about: which kind it is, and up to two names. */
const parts = (at: At): [string, string, string] => {
  const [k, a = "", b = ""] = at.id.split(":");
  return [k, a, b];
};
function taleOf(w: World, at: At): Tale | undefined {
  const [k, a] = parts(at),
    id = at.what ?? "";
  if (k === "toren") return TOREN.find((t) => t.id === id);
  if (k === "adam") return ADAM.find((t) => t.id === id);
  if (k === "rica") return RICA.find((t) => t.id === id);
  if (k === "masa") return id === "cagri" ? MASA.cagri : MASA.gir;
  if (k === "husum") return w.player.nizam?.husum.find((h) => h.who === a)?.yon === "sen" ? HUSUMET.sen : HUSUMET.aile;
  if (k === "temiz") return TEMIZ.find((t) => t.id === id);
  if (k === "birak") return ORGUT.birak;
  if (k === "ad") return ADSOZ;
  if (k === "cuma") return CUMA[id as "husum" | "rakip"];
  return id === "gir" ? ORGUT.gir : id === "ayril" ? ORGUT.ayril : (ORGUT.yuksel.find((t) => t.id === id) ?? ORGUT.isler.find((t) => t.id === id));
}
const nickOf = (w: World, id: string): string => {
  const n = who(w, id)?.title ?? "Biri",
    l = w.player.nizam?.lakap[id];
  return l ? `${n} "${l}"` : n;
};
function fill(w: World, at: At, t: string): string {
  const [k, a, b] = parts(at),
    p = w.player,
    r = RIVALS.some((q) => q.id === a) ? a : (p.nizam?.orgut?.by ?? "keten"),
    ad = who(w, a)?.title ?? (k === "birak" ? (who(w, p.crew.hands[0]?.id ?? "")?.title ?? "Biri") : "Biri"),
    es = who(w, b)?.title ?? "Biri";
  return priced(t)
    .replaceAll("{adin}", genitive(ad)).replaceAll("{ada}", dative(ad)).replaceAll("{ad}", ad).replaceAll("{es}", es)
    .replaceAll("{rin}", rivalDef(r).of).replaceAll("{re}", rivalDef(r).to).replaceAll("{r}", rivalDef(r).name)
    .replaceAll("{on}", rivalDef(other(r)).of).replaceAll("{o}", rivalDef(other(r)).name).replaceAll("{unvan}", titleOf(p)).replaceAll("{sen}", p.name)
    .replaceAll("{t}", es).replaceAll("{s}", k === "ad" ? adSec(w, a) : "").replaceAll("{niye}", SOKAK_ADI[a]?.niye ?? "");
}
const costOf = (fx: string): number => fx.split(" ").reduce((s, q) => s + (/^p-\d/.test(q) ? -Number(q.slice(1)) : 0), 0);
/** What nobody but the player says yes to: a large sum, weeks of somebody's time, a door one goes through. */
const FAR = /!(?:girdi|cikti|dagildi|baris|ittifak|sinir|git|yuzyuze|kizisti|bastan|yukseldi)|d(?:[7-9]|\d\d)/;
/** What costs nothing can be said by whoever owes as well. */
const can = (w: World, q: Way): boolean => (!costOf(q[3]) || costOf(q[3]) <= quietMoney(w.player)) && (!q[3].includes("!adamli") || w.player.crew.hands.some((h) => fit(h, minuteOf(w))));
const HEAD: Record<string, string> = { toren: "Bir şey değişti", adam: "Adamlarından biri", rica: "Kapı çalındı", masa: "Arka oda", husum: "Husumet", temiz: "Perşembe", birak: "Masa", orgut: "Ocak", ad: "Sokaktaki adın", cuma: "Cuma çıkışı" };
/** Whoever comes who is nobody's neighbour: a face of their own, always the same for the same trouble. */
export function stranger(w: World, id: string, k = 0): Look {
  const { sort, old } = GELEN[id] ?? { sort: "e" },
    h = (j: number, n: number): number => Math.floor(hash(w.seed, hashStr(id), j + k * 11) * n);
  return {
    skin: h(1, 4), hair: old ? 6 : h(2, 6), style: sort === "k" ? [3, 6, 8][old ? 1 : h(3, 3)] : [0, 5, 1][h(3, sort === "c" ? 2 : 3)], top: h(4, 13), bottom: sort === "k" ? 5 : h(5, 4), build: h(6, 2),
    // the last bit but one is a woman's face (render/folk.ts), those above it how small somebody is (sim/family/child.ts)
    extra: sort === "k" ? (h(7, 2) ? 512 : 16) | (1 << 20) : sort === "c" ? 3 * SIZE : 0,
  };
}
const SENDER: Record<string, string> = { cenaze: "necdet", cukur: "necdet", bank: "nurettin", forma: "erkan", davetiye: "necdet", su: "sukran" };
export function nizamView(w: World): View | null {
  const p = w.player,
    at = p.career.at!,
    t = taleOf(w, at),
    [k, a] = parts(at);
  if (!t) return null;
  const n = who(w, k === "rica" && !a ? (SENDER[t.id] ?? "") : k === "temiz" ? (t.id === "cirak" ? "riza" : t.id === "denetim" ? "derya" : "hasan") : k === "toren" ? ({ selam: "kadir", delikanli: "halil", agabey: "zeki", reis: "yusuf" }[t.id] ?? "") : k === "birak" ? (p.crew.hands[0]?.id ?? "") : k === "ad" ? "riza" : a),
    r = RIVALS.some((q) => q.id === a) ? a : k === "orgut" ? (p.nizam?.orgut?.by ?? "keten") : "",
    face = n ? { name: n.title, look: n.look } : r ? { name: rivalDef(r).name, look: rivalLook(r) } : { name: GELEN[t.id]?.name ?? "Biri", look: stranger(w, t.id), ...(GELEN[t.id]?.sort === "c" ? { kid: true } : {}) },
    ways = t.ways.map((q, i): WayOut | null => {
      if (!can(w, q)) return null;
      const cost = costOf(q[3]);
      return { id: String(i), label: `${fill(w, at, q[0])}${cost ? ` · ${tl(cost)}` : ""}`, ...(q[1] ? { check: q[1], chance: chanceOf(p, { attr: q[1][0], diff: q[1][1] }) } : {}), ...(cost > 120 || FAR.test(q[3]) ? { far: true } : {}) };
    }).filter((q): q is WayOut => !!q);
  return { k: "nizam", title: HEAD[k] ?? "Biri", who: face, text: fill(w, at, t.text), ways };
}
/** What the player alone can answer. */
export const nizamOwn = (at: At): boolean => {
  const [k] = parts(at);
  return k === "masa" || k === "cuma" || k === "birak" || (k === "orgut" && ["gir", "ayril"].includes(at.what ?? "")) || (k === "husum" && at.what === "aile");
};

// ---- what it leaves behind ----------------------------------------------------------------------------------------------------------------------------
type Ctx = { w: World; p: Player; z: Nizam; m: number; k: string; a: string; b: string; out: string[] };
function leave(w: World, at: At, fx: string): string {
  const p = w.player,
    z = nizamOf(w),
    [k, a, b] = parts(at),
    c: Ctx = { w, p, z, m: minuteOf(w), k, a, b, out: [] },
    n = who(w, a),
    h = handOf(p, a),
    h2 = handOf(p, b);
  for (const q of fx.split(" ")) {
    if (q[0] === "!") {
      OWN[q.slice(1)]?.(c);
      continue;
    }
    const v = Number(q.slice(1));
    if (!v) continue;
    if (q[0] === "m") bump(p, "moral", v);
    else if (q[0] === "s") bump(p, "saglik", v);
    else if (q[0] === "i") bump(p, "itibar", v * 0.5);
    else if (q[0] === "r") p.law.racon = clamp(p.law.racon + v, 0, 100);
    else if (q[0] === "y") bump(p, "maneviyat", v);
    else if (q[0] === "n") bump(p, "nufuz", v);
    else if (q[0] === "t") bump(p, "taninirlik", v);
    else if (q[0] === "H") p.law.heat = clamp(p.law.heat + v, 0, 100);
    else if (q[0] === "p") {
      if (v < 0) hush(w, -v, "ikram");
      else c.out.push(`${tl(v)}${pocket(w, v)}.`);
    } else if (q[0] === "l" && n) n.rel.player = clamp((n.rel.player ?? 0) + v, -100, 100);
    else if (q[0] === "z" && h) h.sadik = clamp(h.sadik + v, 0, 100);
    else if (q[0] === "o" && h2) h2.sadik = clamp(h2.sadik + v, 0, 100);
    else if (q[0] === "c") for (const x of p.crew.hands) x.sadik = clamp(x.sadik + (x.id === a ? 0 : v), 0, 100);
    else if (q[0] === "u" && h) h.usta = Math.min(10, h.usta + v);
    else if (q[0] === "d" && h) {
      h.out = Math.max(h.out, c.m) + v * DAY;
      h.why = "izin";
    } else if (q[0] === "k" && w.rivals[a]) w.rivals[a].kin = clamp(w.rivals[a].kin + v, 0, 100);
    else if (q[0] === "g" && z.orgut) z.orgut.guven = clamp(z.orgut.guven + v, -20, 100);
  }
  return c.out.join(" ");
}
/** A word given: until when, and what sort of a word. */
function word(c: Ctx, sort: "baris" | "ittifak" | "sinir", days: number): void {
  c.z.soz[c.a] = { k: sort, until: c.m + days * DAY, yok: 0, ...(sort === "ittifak" ? { cagri: c.m + rint2(c.w, 9, 15) * DAY } : {}) };
  const r = c.w.rivals[c.a];
  r.sulh = c.m + days * DAY;
  r.kin = clamp(r.kin - 25, 0, 100);
  if (sort === "ittifak") c.w.rivals[other(c.a)].kin = clamp(c.w.rivals[other(c.a)].kin + 18, 0, 100);
}
const feudOf = (c: Ctx) => c.z.husum.find((h) => h.who === c.a);
/** A word has been broken: by whom does not matter to whoever hears of it. */
function broken(w: World, r: string, ours: boolean): void {
  const z = nizamOf(w);
  if (z.soz[r]?.cuma && ours) cumaBozuldu(w, r);
  delete z.soz[r];
  z.kirik[r] = (z.kirik[r] ?? 0) + 1;
  omurOf(w).f.soz = dayOf(minuteOf(w)); // and somebody may come to ask about it (sim/body/fate.ts)
  Object.assign(w.rivals[r], { sulh: 0, kin: clamp(w.rivals[r].kin + (ours ? 40 : 25), 0, 100) });
  w.player.law.racon = clamp(w.player.law.racon - 6, 0, 100);
  bump(w.player, "itibar", -3);
  rumour(w, "soz", "sen", `${w.player.name}, ${rivalDef(r).of} masasında verdiği sözü yemiş; tadı nasıldı diye soran da olmuş.`, -4);
  text(w, r, one(w, MASA.bozuldu), { kind: "bilgi" });
}
const nextThursday = (m: number): number => {
  let d = dayOf(m) + 1;
  while (dowOf(d * DAY) !== 3) d++;
  return d * DAY + hm(19);
};
function toClean(w: World, by: string, m: number): void {
  const z = nizamOf(w);
  z.temiz = { m0: m, n: 0, next: nextThursday(m), by, ch: w.player.law.charges.length };
  text(w, "hasan", TEMIZ_SAID.basla, { kind: "bilgi" });
}
const OWN: Record<string, (c: Ctx) => void> = {
  zam: ({ p, a }) => {
    const h = handOf(p, a);
    if (h) h.ucret += MORE;
  },
  git: ({ w, p, z, a, m }) => {
    p.crew.hands = p.crew.hands.filter((h) => h.id !== a);
    p.crew.f[`sor:${a}`] = m + 90 * DAY;
    for (const k in z.rol) if (z.rol[k] === a) delete z.rol[k];
    const n = who(w, a);
    if (n) n.rel.player = clamp((n.rel.player ?? 0) + 14, -100, 100);
    say(w, m, `${n?.title ?? "Biri"} başka bir işe girmiş; sabah dörtte kalkıyormuş, yüzü gülüyormuş.`);
  },
  ad: ({ w, z, a, m }) => {
    z.ad = { s: adSec(w, a), k: a, m };
  },
  adyok: ({ z, m }) => {
    z.f.adyok = m + 240 * DAY;
  },
  // said once too often that one has a name already: now it is that one
  adkizdi: ({ w, z, a, m }) => {
    z.ad = { s: adSec(w, a), k: a, m };
  },
  cumasoz: (c) => {
    c.z.f[`cumaby:${c.a}`] = Math.max(0, ARACI.indexOf(c.b));
    c.p.done.cuma = (c.p.done.cuma ?? 0) + 1;
    if (RIVALS.some((q) => q.id === c.a)) {
      word(c, "baris", 120);
      c.z.soz[c.a].cuma = 1;
      return;
    }
    OWN.kapandi(c);
    c.z.f[`cuma:${c.a}`] = c.m;
  },
  cumayok: ({ w, z, a, b, m }) => {
    const n = who(w, b),
      h = z.husum.find((q) => q.who === a);
    if (n) n.rel.player = clamp((n.rel.player ?? 0) - 22, -100, 100);
    z.f.arasoz = m + 200 * DAY;
    if (h) Object.assign(h, { hot: true, next: m + 2 * DAY });
    else if (w.rivals[a]) w.rivals[a].kin = clamp(w.rivals[a].kin + 15, 0, 100);
  },
  baris: (c) => word(c, "baris", 30),
  ittifak: (c) => word(c, "ittifak", 60),
  sinir: (c) => word(c, "sinir", 90),
  soztutu: ({ w, z, a, m }) => {
    const s = z.soz[a];
    if (s) Object.assign(s, { yok: 0, cagri: m + rint2(w, 12, 19) * DAY });
    w.rivals[a].kin = clamp(w.rivals[a].kin - 12, 0, 100);
    w.rivals[other(a)].kin = clamp(w.rivals[other(a)].kin + 10, 0, 100);
  },
  vuruldu: ({ p, b, m, w }) => {
    const h = handOf(p, b);
    if (h) Object.assign(h, { out: m + rint2(w, 3, 5) * DAY, why: "yara" });
  },
  sozbozdu: ({ w, z, a, m }) => {
    const s = z.soz[a];
    if (!s) return;
    s.yok = (s.yok ?? 0) + 1;
    s.cagri = m + rint2(w, 10, 16) * DAY;
    if (s.yok >= 2) broken(w, a, false);
  },
  kapandi: (c) => {
    c.z.husum = c.z.husum.filter((h) => h.who !== c.a);
    c.p.crew.f[`hesap:${c.a}`] = 1;
    const n = who(c.w, c.a);
    if (n) n.rel.player = clamp(Math.max(-10, (n.rel.player ?? 0) + 25), -100, 100);
  },
  kizisti: (c) => {
    const h = feudOf(c);
    if (h) Object.assign(h, { hot: true, next: c.m + rint2(c.w, 1, 4) * DAY });
  },
  yuzyuze: (c) => {
    const h = feudOf(c),
      n = who(c.w, c.a);
    if (h) h.next = c.m + 9 * DAY;
    if (!n) return;
    c.z.husum = c.z.husum.filter((q) => q !== h);
    startFight(c.w, { id: n.id, name: n.title, skill: mettle(n) }, "hesap", false);
  },
  sogudu: (c) => {
    const h = feudOf(c);
    if (h) h.next = c.m + 12 * DAY;
  },
  girdi: ({ w, z, a, m }) => {
    z.orgut = { by: a, rung: 0, m, guven: 12, n: 0, next: (dayOf(m) + 1) * DAY + hm(19, 40), had: [] };
    w.rivals[a].kin = 0;
    w.rivals[other(a)].kin = clamp(w.rivals[other(a)].kin + 12, 0, 100);
    for (const id of ["hatice", "nuri", "muzeyyen"]) {
      const n = who(w, id);
      if (n) n.rel.player = clamp((n.rel.player ?? 0) - 6, -100, 100);
    }
    rumour(w, "ocak", "sen", `${w.player.name}, akşamları ${rivalDef(a).of} masasında oturuyormuş.`, -4);
  },
  yukseldi: ({ z }) => {
    if (z.orgut) z.orgut.rung = Math.min(2, z.orgut.rung + 1);
  },
  cikti: ({ w, z, m }) => {
    const by = z.orgut?.by ?? "keten";
    z.orgut = null;
    toClean(w, by, m);
  },
  kizdi: ({ w, z, a }) => {
    w.rivals[a].kin = clamp(w.rivals[a].kin + 55, 0, 100);
    z.f.pusu = minuteOf(w) + rint2(w, 2, 6) * DAY;
    z.f.pusuBy = RIVALS.findIndex((r) => r.id === a);
  },
  dagildi: ({ w, p, z, m }) => {
    const c = p.crew,
      share = c.hands.length ? Math.floor(c.kasa / c.hands.length) : 0;
    for (const h of c.hands) {
      const n = who(w, h.id);
      if (n) {
        n.money += share;
        n.rel.player = clamp((n.rel.player ?? 0) + 10, -100, 100);
      }
      c.f[`sor:${h.id}`] = m + 120 * DAY;
    }
    Object.assign(c, { hands: [], kasa: 0, raid: null });
    if (p.golge?.ekip) p.golge.ekip = 0;
    p.law.rackets = {};
    for (const t of TURFS) if (w.turf[t.id].who === "sen") Object.assign(w.turf[t.id], { who: "", grip: 0 });
    Object.assign(z, { rol: {} });
    p.law.racon = clamp(p.law.racon * 0.7, 0, 100);
    say(w, m, `${genitive(p.name)} masası dağılmış. Köşelerde dün akşam kimse yokmuş; esnaf önce korkmuş, sonra kepengi geç indirmiş.`);
    toClean(w, "", m);
  },
  bastan: ({ z }) => {
    if (z.temiz) z.temiz.n = 0;
  },
  arsiv: ({ p }) => {
    delete p.law.arsiv;
    delete p.law.acil;
    for (const c of p.law.charges) c.proof *= 0.7;
  },
  temizlendi: ({ p, z }) => {
    p.law.sabika = Math.max(0, p.law.sabika - 1);
    for (const c of p.law.charges) c.proof *= 0.5;
    p.law.racon = clamp(p.law.racon * 0.6, 0, 100);
    p.done.temiz = (p.done.temiz ?? 0) + 1;
    z.temiz = null;
  },
};
export function nizamAct(w: World, id: string, ok: boolean): string {
  const p = w.player,
    at = p.career.at!,
    t = taleOf(w, at),
    q = t?.ways[Number(id)],
    [k] = parts(at),
    z = nizamOf(w),
    m = minuteOf(w);
  if (!t || !q || !can(w, q)) return "";
  const said = fill(w, at, (ok ? q[2] : (q[4] ?? q[2])));
  p.career.at = null;
  const more = leave(w, at, (ok ? q[3] : q[5]) ?? "");
  if (t.son && Number(id) === 0 && ok) z.son.push({ m: m + rint2(w, 2, 4) * DAY, text: fill(w, at, t.son) });
  if (k === "orgut" && z.orgut && ORGUT.isler.includes(t)) z.orgut.n++;
  if (k === "temiz" && z.temiz) {
    if (!q[3].includes("!bastan")) z.temiz.n++;
    z.temiz.next = nextThursday(m);
  } else if (k === "temiz" && t.id === "sekiz") z.son.push({ m: m + DAY, text: TEMIZ_SAID.bitti });
  p.done.nizam = (p.done.nizam ?? 0) + 1;
  return [said, more].filter(Boolean).join(" ");
}

// ---- the chairs and the names ------------------------------------------------------------------------------------------------------------------------------
export function seat(w: World, id: string, role: string): string {
  const p = w.player,
    z = nizamOf(w),
    h = handOf(p, id);
  if (!h || !ROLES[role] || p.crew.hands.length < 2) return "";
  if (z.rol[role] === id) {
    delete z.rol[role];
    h.sadik = clamp(h.sadik - 6, 0, 100);
    return `${nickOf(w, id)} sandalyeyi geri itti. "Ayakta da dururum," dedi. Durdu da.`;
  }
  for (const k in z.rol) if (z.rol[k] === id) delete z.rol[k];
  z.rol[role] = id;
  if ((z.f[`rol:${id}`] ?? -1e9) < minuteOf(w) - 30 * DAY) h.sadik = clamp(h.sadik + 6, 0, 100);
  z.f[`rol:${id}`] = minuteOf(w);
  return ROLES[role].said.replaceAll("{ad}", who(w, id)?.title ?? "Biri");
}
export function nick(w: World, id: string): string {
  const p = w.player,
    z = nizamOf(w),
    h = handOf(p, id),
    l = LAKAP[id];
  if (!h || !l) return "";
  if (!z.lakap[id]) h.sadik = clamp(h.sadik + 5, 0, 100);
  z.lakap[id] = l[(l.indexOf(z.lakap[id] ?? "") + 1) % l.length];
  return LAKAP_SAID[l.indexOf(z.lakap[id])].replaceAll("{ad}", who(w, id)?.title ?? "Biri").replaceAll("{lakap}", z.lakap[id]);
}

// ---- at somebody else's corner ----------------------------------------------------------------------------------------------------------------------------
/** What more can be said to whoever holds the corner. */
export function cornerMore(w: World): Group[] {
  const p = w.player,
    z = p.nizam,
    m = minuteOf(w),
    r = w.turf[turfAt(p.x, p.y)].who;
  if (!r || r === "sen" || !w.rivals[r].men) return [];
  const out = cornerHours(m) ? undefined : "köşe şimdi boş",
    acts: Action[] = [];
  if (z?.orgut?.by === r) acts.push({ id: "ayril", label: "\"Buradan çıkmak istiyorum\" de", off: out });
  else if (!z?.orgut) {
    if (!p.crew.hands.length && !mine(w).length) acts.push({ id: "yanina", label: "\"Yanında çalışmak istiyorum\" de", not: "Örgüte girilir, yükselinir, çıkılır. Çıkmanın bir bedeli vardır.", off: out ?? (z?.temiz ? "perşembelerin var" : p.law.racon < 6 ? "adın henüz yetmiyor (racon 6)" : w.rivals[r].kin >= 40 ? "aranız bozuk" : undefined) });
    acts.push({ id: "masaya", label: "Masaya otur", not: "Barış, ittifak, sınır. Yarın akşam dokuzda, Yıldız'ın arka kapısında.", off: out ?? ((z?.unvan ?? 0) < 2 ? "ona sözünü duyuracak bir adın yok henüz" : z?.masa ? "zaten bir gün verdiniz" : z?.soz[r] ? "aranızda söz var" : (z?.kirik[r] ?? 0) >= 2 ? "sözün iki kere kırıldı" : w.rivals[r].kin >= 80 ? "kan istiyor, çay değil" : undefined) });
  }
  return acts.length ? [{ title: "Konuşmak da var", actions: acts }] : [];
}
export function cornerMoreAct(w: World, act: string): string | null {
  if (!["ayril", "yanina", "masaya"].includes(act)) return null;
  const p = w.player,
    m = minuteOf(w),
    r = w.turf[turfAt(p.x, p.y)].who,
    a = cornerMore(w)[0]?.actions.find((q) => q.id === act);
  if (!a || a.off || p.career.at) return "Şimdi olmaz.";
  if (act === "masaya") {
    nizamOf(w).masa = { by: r, m: (dayOf(m) + 1) * DAY + hm(21) };
    return `Köşedeki başını salladı: "Söylerim." ${MASA.gel}`;
  }
  p.career.at = { k: "nizam", id: `orgut:${r}`, m, what: act === "ayril" ? "ayril" : "gir" };
  return "";
}
/** One's own table is got up from, on the crew's page. */
export function giveUpTable(w: World): string {
  const p = w.player;
  if (!p.crew.hands.length || p.career.at) return "Şimdi olmaz.";
  p.career.at = { k: "nizam", id: "birak:", m: minuteOf(w), what: "birak" };
  return "";
}
/** The evening one has given a word for: at the back door, from a quarter to nine until ten. */
export function tableNow(w: World): { label: string } | null {
  const p = w.player,
    q = p.nizam?.masa,
    m = minuteOf(w);
  return q && !p.career.at && m >= q.m - 15 && m <= q.m + 60 && Math.hypot(p.x - TABLE.x, p.y - TABLE.y) < 3 ? { label: `Masaya otur · ${rivalDef(q.by).name}` } : null;
}
export function sitDown(w: World): string {
  const z = nizamOf(w),
    q = z.masa;
  if (!q || !tableNow(w)) return "";
  z.masa = null;
  w.player.career.at = { k: "nizam", id: `masa:${q.by}`, m: minuteOf(w), what: "masa" };
  return "";
}
/** The answer to an invitation to it. */
export function tableAnswer(w: World, q: Msg, opt: string): string {
  const m = minuteOf(w),
    r = q.from;
  if (opt !== "gel") {
    w.rivals[r].kin = clamp(w.rivals[r].kin + 5, 0, 100);
    return MASA.gelme;
  }
  nizamOf(w).masa = { by: r, m: (dayOf(m) + (todOf(m) >= hm(20, 30) ? 1 : 0)) * DAY + hm(21) };
  return MASA.gel;
}

// ---- somebody comes along ------------------------------------------------------------------------------------------------------------------------------------
export function besideOptions(w: World, n: Npc): ConvoOpt[] {
  const p = w.player,
    z = p.nizam,
    m = minuteOf(w),
    tod = todOf(m);
  if (z?.yan?.id === n.id) return [{ id: "yan:don", label: YAN.don }];
  if (z?.yan || p.on !== null || (n.rel.player ?? 0) < 35 || (z?.f[`gez:${n.id}`] ?? -9) >= dayOf(m) || n.act.type === "work" || n.job?.route || tod < hm(8) || tod >= hm(23) || n.hunger >= 55) return [];
  return [{ id: "yan:gel", label: YAN.sor }];
}
export function besideTalk(w: World, n: Npc, what: string): string {
  const z = nizamOf(w),
    m = minuteOf(w);
  if (what === "don") {
    goHome(w, m, "dondu");
    return one(w, YAN.dondu).replaceAll("{ad}", n.title);
  }
  z.f[`gez:${n.id}`] = dayOf(m);
  if (rnd2(w) >= clamp(0.5 + (n.rel.player ?? 0) / 170, 0.4, 0.97)) return one(w, YAN.hayir);
  release(w, n);
  Object.assign(n, { goal: null, path: [], pi: 0, act: { type: "yan", until: m + 400 } });
  z.yan = { id: n.id, until: m + rint2(w, 110, 210), m0: m, said: m + rint2(w, 14, 26), iz: [], ch: w.player.law.charges.length, gig: w.player.done.gig ?? 0 };
  return one(w, YAN.evet);
}
/** Whoever has come along goes their own way again. */
function goHome(w: World, m: number, how: "dondu" | "yoruldu" | "gordu" | ""): void {
  const p = w.player,
    z = nizamOf(w),
    y = z.yan;
  z.yan = null;
  const n = y && who(w, y.id);
  if (!y || !n) return;
  if (n.hidden === "yan") Object.assign(n, { hidden: null, x: p.x, y: p.y });
  n.act = { type: "idle", until: m + 1 };
  const hours = (m - y.m0) / 60;
  if (how === "gordu") n.rel.player = clamp((n.rel.player ?? 0) - 14, -100, 100);
  else if (hours > 0.4) {
    n.rel.player = clamp((n.rel.player ?? 0) + Math.min(5, 1 + hours * 1.6), -100, 100);
    bump(p, "moral", Math.min(7, 2 + hours * 2));
    p.done.gezi = (p.done.gezi ?? 0) + 1;
    if (rnd2(w) < 0.35) z.son.push({ m: m + DAY, text: one(w, YAN.anlatti).replaceAll("{ad}", n.title) });
  }
  if (how && how !== "dondu") w.feed.push({ m, text: one(w, YAN[how]).replaceAll("{ad}", n.title) });
}
const STEP = 0.55,
  /** Cells a tick: a brisk walk, and a run when left behind. */
  WALK = 3.1 / TPM,
  RUN = 5.4 / TPM;
/** Where the player has been, the one who comes along goes: over the same cells, a step or two behind. */
export function besideTick(w: World): void {
  const p = w.player,
    y = p.nizam?.yan;
  if (!y) return;
  const n = who(w, y.id);
  if (!n || n.act.type !== "yan") return;
  if (p.on !== null) {
    n.hidden = "yan";
    n.x = p.x;
    n.y = p.y;
    y.iz = [];
    return;
  }
  if (n.hidden === "yan") Object.assign(n, { hidden: null, x: p.x, y: p.y });
  if (w.convo?.npc === n.id) return;
  const l = y.iz.length,
    lx = l ? y.iz[l - 2] : n.x,
    ly = l ? y.iz[l - 1] : n.y;
  if (Math.hypot(p.x - lx, p.y - ly) >= STEP) y.iz.push(p.x, p.y);
  // lost altogether: a door that shut, a ferry, a jump of the clock
  if (Math.hypot(p.x - n.x, p.y - n.y) > 9 || y.iz.length > 80) {
    Object.assign(n, { x: p.x, y: p.y });
    y.iz = [];
    return;
  }
  const gap = Math.hypot(p.x - n.x, p.y - n.y);
  if (gap < 1.15 || !y.iz.length) return;
  let left = gap > 3 ? RUN : WALK;
  while (left > 0 && y.iz.length) {
    const dx = y.iz[0] - n.x,
      dy = y.iz[1] - n.y,
      d = Math.hypot(dx, dy);
    if (d <= left) {
      n.x = y.iz[0];
      n.y = y.iz[1];
      y.iz.splice(0, 2);
      left -= d;
      if (Math.hypot(p.x - n.x, p.y - n.y) < 1.15) break;
    } else {
      n.x += (dx / d) * left;
      n.y += (dy / d) * left;
      n.fx = dx / d;
      n.fy = dy / d;
      left = 0;
    }
  }
}
function besideMinute(w: World, m: number): void {
  const p = w.player,
    y = p.nizam?.yan;
  if (!y) return;
  const n = who(w, y.id);
  if (!n || n.act.type !== "yan") return goHome(w, m, n ? "yoruldu" : "");
  if (p.held || p.sleepUntil || w.over) return goHome(w, m, "dondu");
  if (p.law.charges.length > y.ch && !handOf(p, y.id)) return goHome(w, m, "gordu");
  y.ch = p.law.charges.length;
  if (m >= y.until || n.hunger >= 62 || todOf(m) === hm(0, 30)) return goHome(w, m, "yoruldu");
  // two carry faster than one, and one of them talks the customer into a tip
  if ((p.done.gig ?? 0) > y.gig) {
    y.gig = p.done.gig ?? 0;
    const v = rint2(w, 6, 14);
    p.money = r2(p.money + v);
    n.rel.player = clamp((n.rel.player ?? 0) + 1.5, -100, 100);
    w.feed.push({ m, text: `${n.title} kapıda müşteriyle konuştu; ${tl(v)} bahşiş çıktı. Yarısını kendi sayıyor.` });
  }
  if (m < y.said || w.convo) return;
  y.said = m + rint2(w, 24, 42);
  const tod = todOf(m),
    list = p.on !== null ? YAN.arac : w.weather.kind === "rain" ? YAN.yagmur : tod >= hm(21) || tod < hm(5) ? YAN.gece : p.y >= 24 ? YAN.deniz : turfAt(p.x, p.y) === "carsi" ? YAN.carsi : YAN.sus;
  w.feed.push({ m, text: one(w, rnd2(w) < 0.3 ? YAN.sus : list).replaceAll("{ad}", n.title) });
}

// ---- the clock ----------------------------------------------------------------------------------------------------------------------------------------------------
const quietNow = (w: World): boolean => {
  const p = w.player;
  return !p.career.at && !p.held && !p.sleepUntil && !w.convo && !w.fight && !w.chase && !w.paper && !w.over;
};
const bring = (w: World, m: number, id: string, what: string): void => void (w.player.career.at = { k: "nizam", id, m, what });
/** Whether something in the life of one's own people can come up for this one. */
function fitsHand(w: World, h: Hand, t: Tale, m: number): string | null {
  const p = w.player,
    z = nizamOf(w),
    up = p.crew.hands.filter((q) => q !== h && fit(q, m));
  if ((z.adam.had[`${t.id}:${h.id}`] ?? -1e9) > m - 120 * DAY) return null;
  if (t.need === "yara" || t.need === "icerde") return h.out > m && h.why === t.need ? "" : null;
  // whoever is owed for a Friday talks about that and nothing else; whoever sits at somebody else's table keeps their life to themselves
  if (h.out > m || h.borc || h.sezildi || h.goz >= 35 || m - h.since < 5 * DAY) return null;
  if (t.need === "asker") return RECRUIT.has(h.id) && z.adam.had[`asker:${h.id}`] === undefined ? "" : null;
  if (t.need === "bir") return z.adam.had[`${t.id}:${h.id}`] === undefined && (t.id !== "dogum" || (z.adam.had[`dugun:${h.id}`] ?? 1e12) < m - 60 * DAY) && !["emre", "tolga"].includes(h.id) ? "" : null;
  if (t.need === "eski") return m - h.since > 40 * DAY && (t.id !== "firin" || (["vefali", "namuslu", "temkinli"].includes(ABLE[h.id].huy) && m - h.since > 80 * DAY)) ? "" : null;
  if (t.need === "nobet") return h.job === "nobet" ? "" : null;
  if (t.need === "iki") return up.length ? up[Math.floor(rnd2(w) * up.length)].id : null;
  if (t.need === "kiskanc") {
    const roles = Object.values(z.rol),
      junior = roles.includes(h.id) ? undefined : p.crew.hands.find((q) => roles.includes(q.id) && q.since > h.since + DAY);
    return junior ? junior.id : null;
  }
  return "";
}
/** An evening at home, or wherever it finds one: the one thing that comes up in it. */
function evening(w: World, m: number): void {
  const p = w.player,
    z = nizamOf(w),
    day = dayOf(m);
  if (z.f.toren && z.unvan > 0) {
    delete z.f.toren;
    return bring(w, m, "toren:", RANKS[z.unvan - 1].id);
  }
  const feud = z.husum.find((h) => m >= h.next && !h.hot);
  if (feud) {
    feud.next = m + 9 * DAY;
    feud.n++;
    if (feud.n > 4) z.husum = z.husum.filter((h) => h !== feud); // even an uncle goes home in the end
    else return bring(w, m, `husum:${feud.who}`, feud.yon);
  }
  const o = z.orgut;
  if (o && m >= o.next) {
    o.next = (day + rint2(w, 3, 5)) * DAY + hm(19, 40);
    if (((o.rung === 0 && o.guven >= 42 && o.n >= 4) || (o.rung === 1 && o.guven >= 78 && o.n >= 11)) && m > (z.f.yuksel ?? 0)) {
      z.f.yuksel = m + 40 * DAY;
      return bring(w, m, `orgut:${o.by}`, ORGUT.yuksel[o.rung].id);
    }
    const left = ORGUT.isler.filter((t) => !o.had.includes(t.id)),
      t = one(w, left.length ? left : ORGUT.isler);
    if (!left.length) o.had = [];
    o.had.push(t.id);
    return bring(w, m, `orgut:${o.by}`, t.id);
  }
  for (const r in z.soz) if (z.soz[r].k === "ittifak" && m >= (z.soz[r].cagri ?? 1e12) && w.rivals[other(r)].men > 0) {
    const best = p.crew.hands.filter((h) => fit(h, m)).sort((a, b) => ABLE[b.id].guc + b.usta - ABLE[a.id].guc - a.usta)[0];
    if (best) return bring(w, m, `masa:${r}:${best.id}`, "cagri");
    z.soz[r].cagri = m + 8 * DAY;
  }
  const ne = adZamani(w, m, z);
  if (ne) return bring(w, m, `ad:${ne}`, "lakap");
  // nobody brings their life along on the first evening
  if (p.crew.hands.length && !z.adam.next) z.adam.next = m + 6 * DAY;
  if (p.crew.hands.length && m >= z.adam.next) {
    z.adam.next = m + rint2(w, p.crew.hands.length > 3 ? 5 : 8, p.crew.hands.length > 3 ? 9 : 12) * DAY;
    const list: [Hand, Tale, string][] = [];
    for (const h of p.crew.hands) for (const t of ADAM) {
      const es = fitsHand(w, h, t, m);
      if (es !== null) list.push([h, t, es]);
    }
    // whoever lies at home or sits in a cell comes before whatever else there is
    const first = list.filter(([, t]) => t.need === "yara" || t.need === "icerde"),
      q = one(w, first.length ? first : list.length ? list : [null]);
    if (q) {
      z.adam.had[`${q[1].id}:${q[0].id}`] = m;
      return bring(w, m, `adam:${q[0].id}${q[2] ? `:${q[2]}` : ""}`, q[1].id);
    }
  }
  if (z.unvan && m >= z.rica.next) {
    z.rica.next = m + Math.round(rint2(w, [0, 13, 10, 8, 6, 5][z.unvan], [0, 18, 14, 11, 9, 8][z.unvan]) * kapiAra(p)) * DAY;
    let left = RICA.filter((t) => !z.rica.had.includes(t.id) && (t.need !== "rank3" || z.unvan >= 3) && (t.need !== "rank4" || z.unvan >= 4));
    if (!left.length) {
      z.rica.had = [];
      left = RICA.filter((t) => !t.need || t.need === "esnaf");
    }
    const t = one(w, left),
      shops = TURFS.flatMap((q) => keepers(w, q.id)).filter((n) => (n.rel.player ?? 0) > -20);
    if (t.need === "esnaf" && !shops.length) return;
    z.rica.had.push(t.id);
    return bring(w, m, `rica:${t.need === "esnaf" ? one(w, shops).id : ""}`, t.id);
  }
}
/** Whoever went over to the other side is not forgotten; whoever was knocked down has relations. */
function quarrels(w: World, m: number): void {
  const p = w.player;
  for (const k in p.crew.f) if (k.startsWith("ihanet:") && !p.crew.f[k.replace("ihanet", "hesap")] && m - p.crew.f[k] < 3 * DAY) {
    const id = k.slice(7);
    if (!(p.nizam?.husum ?? []).some((h) => h.who === id)) nizamOf(w).husum.push({ who: id, yon: "sen", next: m + 3 * DAY, n: 0 });
  }
  for (const n of w.npcs) {
    const q = n.mem?.find((x) => x.k === "dovdu");
    if (q && m - q.m <= DAY && cumaSozu(p.nizam, n.id, m)) cumaBozuldu(w, n.id); // shaken hands with, before a hundred people
    if (!q || m - q.m > DAY || ABLE[n.id] && handOf(p, n.id) || (p.nizam?.husum ?? []).length >= 3 || (p.nizam?.husum ?? []).some((h) => h.who === n.id) || (p.nizam?.f[`aile:${n.id}`] ?? -1e9) > m - 60 * DAY) continue;
    nizamOf(w).f[`aile:${n.id}`] = m;
    if (rnd2(w) < 0.45) {
      nizamOf(w).husum.push({ who: n.id, yon: "aile", next: m + rint2(w, 2, 5) * DAY, n: 0 });
      say(w, m, HUSUMET.duydu.replace("{adin}", genitive(n.title)).replace("{sen}", p.name));
    }
  }
}
/** Once a day, before dawn. */
function daily(w: World, m: number): void {
  quarrels(w, m);
  const p = w.player,
    z = p.nizam,
    now = RANKS.filter((r) => p.law.racon >= r.at).length;
  if (now > (z?.unvan ?? 0)) {
    const q = nizamOf(w);
    if (!q.unvan) q.rica.next = m + 5 * DAY;
    // one step at a time, and an evening for each of them
    q.unvan++;
    q.since = m;
    q.f.toren = 1;
    p.done.unvan = Math.max(p.done.unvan ?? 0, q.unvan);
  }
  if (!z) return;
  if (z.unvan && p.law.racon < RANKS[z.unvan - 1].at - 12) {
    w.feed.push({ m, text: INIS.replace("{unvan}", titleOf(p)) });
    delete z.f.toren;
    z.unvan--;
    z.since = m;
  }
  if (z.unvan) bump(p, "moral", 0.4);
  for (const k in z.rol) if (!handOf(p, z.rol[k])) delete z.rol[k];
  const o = z.orgut;
  if (o) {
    p.law.heat = clamp(p.law.heat + 0.5, 0, 100);
    w.rivals[o.by].kin = 0;
    if (o.guven <= -8) {
      z.orgut = null;
      w.rivals[o.by].kin = 30;
      text(w, o.by, "Kapı bundan sonra içeriden kilitli. Ceketini askıda bırakmışsın; onu da yolladım.", { kind: "bilgi" });
    }
  }
  for (const r in z.soz) if (m >= z.soz[r].until) {
    delete z.soz[r];
    w.feed.push({ m, text: MASA.bitti.replace("{r}", rivalDef(r).name) });
  }
}
/** Every five minutes, also of the months that are only told of. */
export function nizamMinute(w: World, m: number): void {
  const p = w.player,
    // whoever has people beside them has a book of them, whatever they are called; and whoever the street has begun to talk about
    z = p.nizam ?? (p.crew.hands.length || p.stats.taninirlik >= 14 ? nizamOf(w) : undefined);
  if (z?.yan) besideMinute(w, m);
  if (m % 5) return;
  const tod = todOf(m),
    dow = dowOf(m);
  if (tod === hm(4, 20)) daily(w, m);
  if (!z) return;
  // a word that somebody else's peace has been broken over
  for (const r in z.soz) if (z.soz[r].until > m && w.rivals[r].sulh < m) broken(w, r, true);
  if (z.son.length && tod === hm(10, 30)) for (const q of z.son.filter((x) => m >= x.m)) {
    say(w, m, q.text);
    z.son = z.son.filter((x) => x !== q);
  }
  if (w.paper) return;
  if (tod === hm(19, 40) && quietNow(w)) evening(w, m);
  if (z.unvan >= 5 && dow === 6 && tod === hm(20) && !hush(w, 120, "sofra")) p.law.racon = clamp(p.law.racon - 2, 0, 100);
  const o = z.orgut;
  if (o && dow === 4 && tod === hm(19)) {
    const v = [90, 210, 420][o.rung];
    p.money = r2(p.money + v);
    text(w, o.by, one(w, [`Haftalığın ceketinin cebinde: ${tl(v)}. Ceketini nerede bıraktığını biliyoruz.`, `${tl(v)}. Sayma, ayıp. Ben saydım.`]), { kind: "hos" });
  }
  if (z.temiz && !w.paper) cleanMinute(w, z, m, tod);
  const katip = dow === 3 && tod === hm(19, 5) ? inChair(w, "katip") : null;
  if (katip && p.crew.kasa < wages(p)) text(w, katip.id, `Yarın cuma. Defter diyor ki kasada ${tl(r2(wages(p) - p.crew.kasa))} eksik. Defter yalan söylemiyor, ben de susuyorum.`, { kind: "tayfa" });
  tableMinute(w, z, m, tod);
  nightMinute(w, z, m, tod);
}
function cleanMinute(w: World, z: Nizam, m: number, tod: number): void {
  const p = w.player,
    t = z.temiz!;
  if (p.law.charges.length > t.ch) {
    if (t.n) text(w, "hasan", TEMIZ_SAID.bozuldu, { kind: "bilgi" });
    t.n = 0;
  }
  t.ch = p.law.charges.length;
  if (dowOf(m) === 3 && tod === hm(9)) {
    p.law.racon = clamp(p.law.racon * 0.96, 0, 100);
    p.law.heat = clamp(p.law.heat - 6, 0, 100);
  }
  if (m >= t.next && m < t.next + 180 && quietNow(w)) bring(w, m, "temiz:", TEMIZ[Math.min(t.n, TEMIZ.length - 1)].id);
  else if (m >= t.next + 180) t.next = nextThursday(m); // a Thursday that was not gone to does not count, and nobody asks
}
function tableMinute(w: World, z: Nizam, m: number, tod: number): void {
  const p = w.player,
    q = z.masa;
  if (q) {
    const d = rivalDef(q.by);
    if (m === q.m - 90) text(w, q.by, "Çaylar demlendi. Kapı arkada, ışık yanmıyor; bozuk değil.", { kind: "bilgi" });
    if (m > q.m + 60) {
      z.masa = null;
      w.rivals[q.by].kin = clamp(w.rivals[q.by].kin + 10, 0, 100);
      say(w, m, MASA.bekledi.replace("{r}", d.name));
    }
    return;
  }
  // from the fourth step on they are the ones who ask; before that it takes a while
  if (tod !== hm(12, 40) || z.unvan < 2 || z.orgut || z.temiz || p.held || m < (z.f.davet ?? 0)) return;
  const l = RIVALS.filter((d) => w.rivals[d.id].men > 0 && w.rivals[d.id].kin < 60 && !z.soz[d.id] && w.rivals[d.id].sulh < m && (z.kirik[d.id] ?? 0) < 2);
  if (!l.length || rnd2(w) >= (z.unvan >= 4 ? 0.12 : 0.04)) return;
  z.f.davet = m + 26 * DAY;
  text(w, one(w, l).id, one(w, MASA.davet), { kind: "masa", until: m + 7 * 60, opts: [{ id: "gel", label: "Gelirim" }, { id: "yok", label: "Çayı evde içerim" }] });
}
function nightMinute(w: World, z: Nizam, m: number, tod: number): void {
  const p = w.player;
  if (!(tod >= hm(21) || tod < hm(4)) || !quietNow(w) || p.on !== null || p.seat || venueAt(p.x, p.y) || roomAt(Math.floor(p.x), Math.floor(p.y))) return;
  const h = z.husum.find((q) => q.hot && m >= q.next);
  if (h) {
    Object.assign(h, { hot: false, next: m + 6 * DAY });
    const n = who(w, h.who);
    startFight(w, { name: "Bir amcaoğlu", skill: 5, armed: rnd2(w) < 0.3 ? 1 : 0 }, "husumet", false);
    w.fight!.log.push(HUSUMET.pusu.replace("{ad}", n?.title ?? "Biri"));
    return;
  }
  if (z.f.pusu && m >= z.f.pusu) {
    delete z.f.pusu;
    const r = RIVALS[z.f.pusuBy ?? 0];
    startFight(w, { name: `${r.of} adamı`, skill: 6, armed: 1 }, "husumet", false);
    w.fight!.log.push(`"Kapıdan çıkarken selam vermemişsin," dedi. "${r.name} merak etti."`);
  }
}
/** What of it has a day. */
export function nizamDates(w: World): { id: string; m: number; title: string; note: string; heavy?: boolean }[] {
  const z = w.player.nizam,
    m = minuteOf(w);
  if (!z) return [];
  return [
    ...(z.masa ? [{ id: "masa", m: z.masa.m, title: `${rivalDef(z.masa.by).name} ile masa`, note: "Yıldız Pavyon'un arka kapısı", heavy: true }] : []),
    ...(z.cuma ? [{ id: "cuma", m: z.cuma.m, title: `Cuma çıkışı: ${z.cuma.k === "rakip" ? rivalDef(z.cuma.id).name : (who(w, z.cuma.id)?.title ?? "biri")} ile`, note: `Cami avlusu; ${who(w, z.cuma.by)?.title ?? "biri"} araya giriyor`, heavy: true }] : []),
    ...(z.temiz ? [{ id: "temiz", m: Math.max(m, z.temiz.next), title: "Hasan Abi'nin perşembesi", note: `${z.temiz.n + 1}. hafta, sekizde biter` }] : []),
    ...Object.entries(z.soz).map(([r, s]) => ({ id: `soz:${r}`, m: s.until, title: `${rivalDef(r).name} ile sözün son günü`, note: { baris: "barış", ittifak: "ittifak", sinir: "sınır" }[s.k] })),
  ];
}
/** The lines under one's name on the crew's page. */
export function standing(w: World): { title: string; hak: string; borc: string; next: string } | null {
  const p = w.player,
    n = p.nizam?.unvan ?? 0,
    up = RANKS[n];
  if (!n && p.law.racon < 4) return null;
  return { title: titleOf(p) || "Henüz yalnız adın", hak: n ? RANKS[n - 1].hak : "", borc: n ? priced(RANKS[n - 1].borc) : "", next: up ? `${up[p.bio.sex ?? "e"]}: racon ${up.at}` : "" };
}
