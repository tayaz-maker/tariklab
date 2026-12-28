// A free Saturday, a first Thursday, and a man with a folder. Whoever has put their name down goes to the shore, the kitchen or the reading class of a
// Saturday and has a paper with a stamp on it after a while, which counts at a job and in a court. On the first Thursday of a month the quarter sits
// together: what it settles is built three weeks later, stands in the street from then on, and changes something there. And whoever has a word in the
// quarter is asked, once in a long while, to lend it to a pavement. The words are in world/street/meclis.ts. It comes after the first screen (core/late.ts).
import { disarida } from "../yer.ts";
import type { Look, Quarter, World } from "../../core/types.ts";
import { DAY, dateOf, dateText, dayOf, dowOf, hm, minuteOf, todOf } from "../../core/time.ts";
import { hash, rnd2 } from "../../core/rng.ts";
import type { Tale } from "../../world/crime/nizam.ts";
import { BELGE, DAVET, EMEKLER, GELMEDIN, IHALE, KARARLAR, SOHBET, ZARF, type Emek } from "../../world/street/meclis.ts";
import type { Face } from "../work/career.ts";
import { record } from "../crime/crime.ts";
import { unQuiet } from "./fame.ts";
import type { View as Sheet } from "../money/finance.ts";
import { rumour } from "../people/gossip.ts";
import { say } from "../people/npc.ts";
import { text } from "../phone.ts";
import { ask, mahOf, partsOf, type At } from "./quarter.ts";
import { train } from "../rpg.ts";
import { intoTin } from "../crime/shade.ts";
import { bump } from "../stats.ts";
import { clamp, leave, who } from "../people/told.ts";
import { hold } from "../body/vice.ts";
import { headman } from "./vote.ts";

export const emekOf = (id: string): Emek | undefined => EMEKLER.find((e) => e.id === id);
const one = <T>(w: World, l: readonly T[]): T => l[Math.floor(rnd2(w) * l.length)];
const away = (w: World): boolean => ["cezaevi", "tutuklu", "asker", "memleket", "hastane", "nezaret"].includes(w.player.held ?? "");
const HALL: [number, number] = [98.5, 10.5];
/** At eight, on the first Thursday of the month. */
const ILK = hm(20);
export function meclisDay(day: number): number {
  let d = day;
  while (dowOf(d * DAY) !== 3 || dateOf(d * DAY).d > 7) d++;
  return d;
}

// ---- what stands in the street -----------------------------------------------------------------------------------------------------------------------------
/** What has been settled about something and is built by now: 0 nothing, 1 what the one side wanted, 2 what the other did. */
export function yapili(w: World, id: string): 0 | 1 | 2 {
  const q = w.yapi?.[id];
  return q && dayOf(minuteOf(w)) >= q[1] ? ((q[0] + 1) as 1 | 2) : 0;
}
/** What is left of the danger: of somebody stepping out in a dark street, of somebody at the door, of a car coming down the hill. */
export const geceTehlike = (w: World): number => (yapili(w, "lamba") === 1 && w.player.x < 18 ? 0.35 : 1) * (yapili(w, "bekci") === 1 ? 0.6 : 1);
export const kapiTehlike = (w: World): number => (yapili(w, "bekci") === 1 ? 0.65 : yapili(w, "bekci") === 2 ? 0.8 : 1);
export const yolTehlike = (w: World): number => (yapili(w, "kasis") === 1 ? 0.65 : yapili(w, "kasis") === 2 ? 0.8 : 1);
export const dusTehlike = (w: World): number => (w.yapi?.kaldirim?.[2] ? 1.5 : 1);
/** More people through a shop's door, once the street has a board that says where it is. */
export const panoda = (w: World): number => (yapili(w, "resim") === 2 ? 1.04 : 1);
/** Something of it that can be used: the machine for bottles, the beds of the garden. What the button says; null out of its season. */
export const OTOMAT: [number, number] = [59.4, 22.7];
export const BOSTAN: [number, number] = [82.3, 17.7];
export function yapiNear(w: World): { id: string; x: number; y: number; label: string } | null {
  const p = w.player,
    m = minuteOf(w),
    f = p.mah?.f ?? {},
    near = ([x, y]: [number, number]): boolean => Math.hypot(p.x - x, p.y - y) < 1.4;
  if (yapili(w, "mama") === 1 && near(OTOMAT) && f.otomat !== dayOf(m)) return { id: "otomat", x: OTOMAT[0], y: OTOMAT[1], label: "Şişe at, mama al" };
  const mo = dateOf(m).mo;
  if (yapili(w, "bostan") === 1 && near(BOSTAN) && mo >= 5 && mo <= 10 && dayOf(m) - (f.bostan ?? -9) >= 6) return { id: "bostan", x: BOSTAN[0], y: BOSTAN[1], label: "Bostandan topla" };
  return null;
}
export function yapiUse(w: World, id: string): string {
  const p = w.player,
    f = mahOf(w).f,
    d = dayOf(minuteOf(w));
  if (id === "otomat") {
    f.otomat = d;
    p.inv.mama = (p.inv.mama ?? 0) + 2;
    (mahOf(w).besle ??= {});
    bump(p, "maneviyat", 0.4);
    return one(w, ["Şişeyi attın, makine homurdandı, iki avuç mama döktü. Arkandaki kedi sırada olduğunu belirtti.", "Şişe gitti, mama geldi. Mahallenin en dürüst alışverişi."]);
  }
  f.bostan = d;
  p.inv.erzak = Math.min(14, (p.inv.erzak ?? 0) + 2);
  bump(p, "moral", 1.5);
  bump(p, "saglik", 0.2);
  return one(w, ["İki domates, bir avuç biber. Gülsüm Abla uzaktan baktı, başını salladı: tamam.", "Domatesin birinin üstünde kâğıt: \"Bu Nuri'nin.\" Yanındakini aldın."]);
}
/** The first time in a day that one walks over it: a fish ten steps long. */
function balik(w: World): void {
  const p = w.player,
    f = p.mah?.f;
  if (disarida(w) || yapili(w, "resim") !== 1 || p.x < 92 || p.x > 97.5 || p.y < 19.4 || p.y > 22.2 || f?.balik === dayOf(minuteOf(w))) return;
  mahOf(w).f.balik = dayOf(minuteOf(w));
  bump(p, "moral", 0.8);
}

// ---- the hour ------------------------------------------------------------------------------------------------------------------------------------------------
type Call = { m: number; x: number; y: number; name: string; label: string; id: string };
/** The next hour of whatever one has put one's name down for, and of the council once one has been there or asked to be told. */
export function emekCall(w: World): Call | null {
  const q = w.player.mah,
    m = minuteOf(w),
    out: Call[] = [];
  if (!q?.emek && !q?.f.meclis) return null;
  for (const id in q.emek ?? {}) {
    const e = emekOf(id);
    if (e) for (let d = dayOf(m); d < dayOf(m) + 9; d++) if (dowOf(d * DAY) === 5 && q.emek![id].son !== d && d * DAY + e.saat > m - 30) {
      out.push({ m: d * DAY + e.saat, x: e.x, y: e.y, name: e.ad, label: "Kolları sıva", id });
      break;
    }
  }
  if (q.f.meclis) {
    const d = meclisDay(dayOf(m)),
      at = (q.f.meclisSon ?? -1) === d || d * DAY + ILK < m - 30 ? meclisDay(d + 1) : d;
    out.push({ m: at * DAY + ILK, x: HALL[0], y: HALL[1], name: "Mahalle meclisi", label: "Meclise gir", id: "meclis" });
  }
  return out.sort((a, b) => a.m - b.m)[0] ?? null;
}
export function emekNow(w: World): Call | null {
  const m = minuteOf(w),
    c = emekCall(w);
  if (c && m >= c.m - 20 && m <= c.m + 30) return c;
  // the council is open to whoever happens to be passing
  const d = dayOf(m);
  return !w.player.mah?.f.meclis && meclisDay(d) === d && (w.player.mah?.f.meclisSon ?? -1) !== d && todOf(m) >= ILK - 20 && todOf(m) <= ILK + 30 ? { m: d * DAY + ILK, x: HALL[0], y: HALL[1], name: "Mahalle meclisi", label: "Meclise gir", id: "meclis" } : null;
}
export function emekDo(w: World): string {
  const c = emekNow(w),
    q = mahOf(w),
    m = minuteOf(w);
  if (!c) return "";
  if (c.id === "meclis") {
    const k = gundem(w);
    ask(w, "meclis:", k ? k.id : SOHBET[(q.f.sohbet = (q.f.sohbet ?? 0) + 1) % SOHBET.length].id, m);
    return "";
  }
  const e = emekOf(c.id)!,
    b = q.emek![c.id],
    left = e.sahne.filter((t) => !b.had.includes(t.id)),
    t = one(w, left.length ? left : e.sahne);
  if (!left.length) b.had = [];
  b.had.push(t.id);
  ask(w, `emek:${c.id}`, t.id, m);
  return "";
}
/** What the council has on its paper this month: the first thing that has not been settled. */
const gundem = (w: World): (typeof KARARLAR)[number] | undefined => KARARLAR.find((k) => !w.yapi?.[k.id]);

// ---- what comes up -------------------------------------------------------------------------------------------------------------------------------------------
export const emekTale = (_w: World, at: At): Tale | undefined => {
  const [k, a] = partsOf(at);
  return k === "emek" ? emekOf(a)?.sahne.find((t) => t.id === at.what) : k === "ihale" ? IHALE[a as keyof typeof IHALE] : (KARARLAR.find((x) => x.id === at.what)?.tale ?? SOHBET.find((t) => t.id === at.what));
};
const kimOf = (w: World, at: At): string => {
  const [k, a] = partsOf(at),
    l = (k === "emek" ? (emekOf(a)?.kim ?? []) : ["gulsum", "nurettin", "tolga", "songul", "hikmet"]).filter((id) => who(w, id));
  return l[Math.floor(hash(w.seed, at.m, 9611) * l.length)] ?? "";
};
/** Somebody nobody here has seen before; the same every time. */
const RUSTEM: Look = { skin: 1, hair: 5, style: 0, top: 9, bottom: 1, build: 2, extra: 65 };
export function emekFace(w: World, at: At): Face {
  const [k, a] = partsOf(at),
    head = headman(w),
    n = who(w, k === "emek" ? (emekOf(a)?.bas ?? "") : k === "meclis" ? (head === "sen" ? kimOf(w, at) : head) : a === "tehdit" ? "derya" : ""),
    p = w.player;
  if (n) return { name: n.title, look: n.look };
  return k === "ihale" && a === "teklif" ? { name: "Rüstem", look: RUSTEM } : { name: p.name, look: p.look };
}
export const emekFill = (w: World, at: At, t: string): string => {
  const [k, a] = partsOf(at),
    head = headman(w);
  return t.replaceAll("{ad}", (k === "emek" ? who(w, emekOf(a)?.bas ?? "")?.title : head === "sen" ? "Divan başkanı" : who(w, head)?.title) ?? "Biri").replaceAll("{kim}", who(w, kimOf(w, at))?.title ?? "Biri").replaceAll("{sen}", w.player.name);
};
/** It is settled: three weeks, and then it stands there. */
function karar(w: World, id: string, side: 0 | 1): void {
  const d = dayOf(minuteOf(w));
  (w.yapi ??= {})[id] = [side, d + 18 + Math.floor(hash(w.seed, d, 9612) * 9)];
}
export function emekAct(w: World, at: At, way: number, ok: boolean): string {
  const p = w.player,
    q = mahOf(w),
    m = minuteOf(w),
    d = dayOf(m),
    [k, a] = partsOf(at),
    x = emekTale(w, at)?.ways[way];
  if (!x) return "";
  const said = emekFill(w, at, ok ? x[2] : (x[4] ?? x[2])),
    kim = kimOf(w, at);
  p.career.at = null;
  const more: string[] = [],
    out = leave(w, emekFill(w, at, ((ok ? x[3] : x[5]) ?? "").replaceAll("!{kim}", "!kim")), undefined, (word) => {
      const n = who(w, word === "kim" ? kim : word);
      if (word === "a" || word === "b") karar(w, at.what!, word === "a" ? 0 : 1);
      else if (word === "kura") karar(w, at.what!, hash(w.seed, d, 9613) < 0.5 ? 0 : 1);
      else if (word === "not") q.f.sorma = 1;
      else if (word === "aldi") {
        intoTin(w, ZARF);
        q.ihale = { st: 1, m, next: m + (150 + Math.floor(rnd2(w) * 90)) * DAY };
        (w.yapi ??= {}).kaldirim = [1, d + 20];
      } else if (word === "verdi") {
        q.ihale = { st: 2, m, next: 0 };
        // somebody else had a word to lend
        if (hash(w.seed, d, 9614) < 0.55) (w.yapi ??= {}).kaldirim = [1, d + 40];
      } else if (word === "savci") q.ihale = { st: 3, m, next: m + (18 + Math.floor(rnd2(w) * 14)) * DAY };
      else if (word === "onar") {
        (w.yapi ??= {}).kaldirim = [0, d + 3];
        q.ihale = { st: 9, m, next: 0 };
      } else if (word === "dosya" || word === "itiraf") {
        record(w, "ihale", word === "dosya" ? 0.7 : 0.55, word === "dosya" ? 10 : 2);
        if (word === "itiraf") p.law.surrendered = true;
        q.ihale = { st: 9, m, next: 0 };
      } else if (word === "tas") {
        (w.yapi ??= {}).kaldirim = [0, d + 1];
        q.ihale = { st: 9, m, next: 0 };
        rumour(w, "tas", "sen", `Kaldırımın ilk taşını ${p.name} koydurmuş; altında bir şey yokmuş, bakmışlar.`, 6);
      } else if (n) n.rel.player = clamp((n.rel.player ?? 0) + 6, -100, 100);
    });
  if (k === "ihale") {
    if (a === "tehdit" && q.ihale) q.ihale = { ...q.ihale, st: 4, next: m + (40 + Math.floor(rnd2(w) * 30)) * DAY };
    if (a === "kirik" && q.ihale?.st === 5) q.ihale = { st: 9, m, next: 0 };
    return [said, out].filter(Boolean).join(" ");
  }
  if (k === "meclis") {
    q.f.meclisSon = d;
    q.f.meclis = 1;
    p.done.meclis = (p.done.meclis ?? 0) + 1;
    bump(p, "nufuz", 0.6);
    bump(p, "sosyallik", 0.8);
    train(w, "karizma", 5);
    if (!w.over) hold(w, "kulup", 80);
    return [said, out].filter(Boolean).join(" ");
  }
  const e = emekOf(a)!,
    b = q.emek?.[a];
  if (b) {
    b.n++;
    b.son = d;
    b.kaci = 0;
  }
  q.f.emek = (q.f.emek ?? 0) + 1;
  for (const id of [e.bas, ...e.kim]) {
    const n = who(w, id);
    if (n) n.rel.player = clamp((n.rel.player ?? 0) + 1.3, -100, 100);
  }
  bump(p, "maneviyat", 1.2);
  bump(p, "sosyallik", 0.8);
  train(w, e.attr, 6);
  const paper = BELGE.find(([n]) => n === q.f.emek);
  if (paper) {
    q.f.belge = BELGE.indexOf(paper) + 1;
    bump(p, "itibar", 3);
    more.push(paper[2]);
  }
  q.f.cumartesi = 1;
  if (!w.over) hold(w, "kulup", e.sure);
  return [said, out, ...more].filter(Boolean).join(" ");
}

// ---- putting one's name down -----------------------------------------------------------------------------------------------------------------------------------
export const EMEK_COK = 2;
export function yazil(w: World, id: string): string {
  const q = mahOf(w),
    e = emekOf(id);
  if (!e || q.emek?.[id] || Object.keys(q.emek ?? {}).length >= EMEK_COK) return "";
  (q.emek ??= {})[id] = { n: 0, son: -1, had: [], kaci: 0 };
  return `${e.gir} Cumartesileri ajandanda durur.`;
}
export function meclisMinute(w: World, q: Quarter | undefined, m: number): void {
  const p = w.player,
    d = dayOf(m),
    tod = todOf(m);
  balik(w);
  // what has been settled stands there one morning
  if (tod === hm(7, 30) && w.yapi) for (const id in w.yapi) {
    const y = w.yapi[id];
    if (y[1] === d) {
      const k = KARARLAR.find((x) => x.id === id),
        line = k ? k.oldu[y[0]] : y[0] ? "İskele Meydanı'nda yeni kaldırım döşendi. Yüzü granit; altını yağmur söyleyecek." : "Kaldırım yeniden döşendi. Usta gitmeden önce üstünde zıpladı; ses çıkmadı.";
      say(w, m, line);
      if (!w.paper && !p.sleepUntil && !away(w) && !p.home.semt) w.toast = { text: line, tick: w.tick };
    }
  }
  const first = meclisDay(d) === d;
  if (first && tod === hm(10) && !w.paper && !p.home.semt) {
    const g = gundem(w);
    say(w, m, one2(w, d, DAVET).replace("{g}", g?.baslik ?? "gündem yok"));
    if (q?.f.meclis && !away(w)) text(w, "muhtar", one2(w, d, DAVET).replace("{g}", g?.baslik ?? "gündem yok, kek var"), { kind: "bilgi" });
  }
  // it sits with or without one
  if (first && tod === hm(22) && (q?.f.meclisSon ?? -1) !== d) {
    const g = gundem(w);
    if (g) {
      const side = hash(w.seed, d, 9615) < 0.5 ? 0 : 1;
      karar(w, g.id, side);
      if (q?.f.meclis && !w.paper && !away(w)) text(w, "muhtar", GELMEDIN.replace("{k}", (side ? g.b : g.a).replaceAll("\"", "").toLocaleLowerCase("tr")), { kind: "bilgi" });
    }
    if (q) q.f.meclisSon = d;
  }
  // a Saturday one had promised
  if (q?.emek && dowOf(m) === 5 && tod === hm(20)) for (const id in q.emek) {
    const b = q.emek[id],
      e = emekOf(id)!;
    if (b.son === d) continue;
    if (w.paper) {
      if (hash(w.seed, d, 9616) < 0.7) {
        b.n++;
        b.son = d;
        q.f.emek = (q.f.emek ?? 0) + 1;
        const at = BELGE.findIndex(([n]) => n === q.f.emek);
        if (at >= 0) q.f.belge = at + 1;
      }
      continue;
    }
    if (away(w)) continue;
    b.kaci++;
    if (b.kaci === 2) text(w, e.bas, `${e.ad}: iki cumartesidir bir el eksik. Eldiveni yıkadım, bekliyor.`, { kind: "bilgi" });
    if (b.kaci >= 6) delete q.emek[id];
  }
  // the pavement
  const h = q?.ihale;
  if (w.yapi?.kaldirim && w.yapi.kaldirim[0] === 1 && !w.yapi.kaldirim[2] && tod === hm(9) && d - w.yapi.kaldirim[1] > 120 + hash(w.seed, w.yapi.kaldirim[1], 9617) * 100) {
    w.yapi.kaldirim[2] = 1;
    say(w, m, "İskele Meydanı'ndaki yeni kaldırım çatlamış. Kâğıtta granit yazıyormuş; kâğıt sağlam.");
  }
  if (w.paper || !unQuiet(w)) return;
  if (tod === hm(18, 20) && !h && sozuGecer(w) && d > 40 && !p.held && hash(w.seed, d, 9618) < 1 / 70) return ask(w, "ihale:teklif", "teklif", m, true);
  if (!h || tod !== hm(18, 40) || p.held) return;
  if (h.st === 1 && w.yapi?.kaldirim?.[2]) return void ((h.st = 5), ask(w, "ihale:kirik", "kirik", m, true));
  if (h.st === 3 && m >= h.next) return ask(w, "ihale:tehdit", "tehdit", m, true);
  if (h.st === 4 && m >= h.next) ask(w, "ihale:savci", "savci", m, true);
}
const one2 = <T>(w: World, d: number, l: readonly T[]): T => l[Math.floor(hash(w.seed, d, 9619) * l.length)];
/** Whoever has a word that is worth an envelope: the seal, the desk of the society, a name, a trade. */
export const sozuGecer = (w: World): boolean => !!w.player.mah?.muhur || !!w.player.mah?.kulup.dernek?.basi || w.player.stats.itibar >= 32 || w.player.stats.nufuz >= 25;

// ---- the page -----------------------------------------------------------------------------------------------------------------------------------------------------
export const EMEK = new Set(["emek"]);
export function emekSheet(w: World): Sheet {
  const q = mahOf(w),
    m = minuteOf(w),
    many = Object.keys(q.emek ?? {}).length,
    g = gundem(w),
    built = KARARLAR.filter((k) => w.yapi?.[k.id]);
  return {
    title: "Gönüllülük ve meclis", sub: "Cumartesi bir el, ayın ilk perşembesi bir söz. İkisi de bedava; ikisi de deftere geçer.",
    lines: [...(q.f.emek ? [["Verdiğin cumartesi", String(q.f.emek)] as [string, string]] : []), ...(q.f.belge ? [["Belge", BELGE[q.f.belge - 1][1]] as [string, string]] : [])],
    groups: [
      ...EMEKLER.map((e) => {
        const b = q.emek?.[e.id];
        return { title: e.ad, note: `${e.not}${b ? (b.n ? ` ${b.n} kere gittin.` : " İlk cumartesini bekliyor.") : ""}`, actions: [b ? { id: `birak:${e.id}`, label: "Adını sildir" } : { id: `yazil:${e.id}`, label: "Adını yazdır", off: many >= EMEK_COK ? "haftada iki iş yeter" : undefined }] };
      }),
      {
        title: "Mahalle meclisi", note: `Ayın ilk perşembesi, sekizde, muhtarlıkta. Sıradaki: ${dateText(meclisDay(dayOf(m) + (q.f.meclisSon === dayOf(m) ? 1 : 0)) * DAY, false)}. Gündem: ${g ? g.baslik : "yok; kek var"}.`,
        actions: [q.f.meclis ? { id: "meclis:0", label: "Haber verme" } : { id: "meclis:1", label: "Bana haber ver" }],
      },
      ...(built.length ? [{ title: "Karara bağlananlar", lines: built.map((k): [string, string] => [k.baslik, `${[k.a, k.b][w.yapi![k.id][0]].replaceAll("\"", "")}${dayOf(m) < w.yapi![k.id][1] ? " · yapılıyor" : ""}`]), actions: [] }] : []),
    ],
  };
}
export function emekPress(w: World, action: string): string {
  const [verb, a] = action.split(":"),
    q = mahOf(w);
  if (verb === "yazil") return yazil(w, a);
  if (verb === "birak" && q.emek?.[a]) {
    delete q.emek[a];
    return "Adını sildirdin. Kalem izi kaldı; istersen üstünden geçersin.";
  }
  if (verb === "meclis") {
    q.f.meclis = Number(a);
    return a === "1" ? "Muhtarlık adını listeye yazdı. Ayda bir perşembe, sekizde." : "Adın listeden çıktı. Kapı yine açık.";
  }
  return "";
}
export function emekDates(w: World): { id: string; m: number; title: string; note: string }[] {
  const q = w.player.mah!,
    m = minuteOf(w),
    out: { id: string; m: number; title: string; note: string }[] = [];
  for (const id in q.emek ?? {}) {
    const e = emekOf(id)!;
    let d = dayOf(m) + (todOf(m) > e.saat + 30 ? 1 : 0);
    while (dowOf(d * DAY) !== 5 || d === q.emek![id].son) d++;
    out.push({ id: `emek:${id}`, m: d * DAY + e.saat, title: e.ad, note: id === "kiyi" ? "rıhtımda" : id === "asevi" ? "muhtarlığın arka odasında" : "sahafın arka odasında" });
  }
  if (q.f.meclis) {
    const d = meclisDay(dayOf(m) + (q.f.meclisSon === dayOf(m) || todOf(m) > ILK + 30 ? 1 : 0));
    out.push({ id: "meclis", m: d * DAY + ILK, title: "Mahalle meclisi", note: "muhtarlıkta" });
  }
  return out;
}
/** What a paper with a stamp on it is worth where somebody has to be believed. */
export const belgePay = (w: World): number => (w.player.mah?.f.belge ?? 0) + (w.player.hobi?.f.belge ?? 0);
