// Being looked at. On the telephone there is "Balkon", where everybody hangs a picture out on a line: only what the day really had in it can be
// hung, so what can be hung is worked out from what has happened. Whoever looks brings something and takes something: a job, a letter, a landlord
// who has seen the new armchair, a mother who has learned to write in capitals. One can go out live, and make a fool of oneself; a made-up shop
// pays to stand beside one; and once in a while a sock becomes a matter of state. What one knows of others is in secret.ts, the matchbox in match.ts,
// the paper in paper.ts and what comes back after months in echo.ts; all of them ask on the page of an evening (`career.at.k === "un"`), and this is
// where that page is put together. The words are in world/street/fame.ts. It comes after the first screen (core/late.ts).
import type { Career, Fame, Npc, Player, World } from "../../core/types.ts";
import { feastOn } from "../../core/season.ts";
import { DAY, dateOf, dayOf, dowOf, hm, minuteOf, todOf } from "../../core/time.ts";
import { priced, tl } from "../../core/money.ts";
import { hash, hashStr, rint2, rnd2 } from "../../core/rng.ts";
import { accusative } from "../../core/suffix.ts";
import { BAKAN, CANLI, GOREN, KARELER, LINC, REKLAM, REKLAM_YOL, STEPS, YORUM, type Kare } from "../../world/street/fame.ts";
import type { Tale, Way } from "../../world/crime/nizam.ts";
import { postOf } from "../../world/work/jobs.ts";
import { VENUES, areaName, homeOfTier } from "../../world/district.ts";
import type { Face, View, WayOut } from "../work/career.ts";
import { damaAct, damaView } from "./dama.ts";
import { echoAct, echoMinute, echoView } from "../people/echo.ts";
import { ferryAt } from "./ferry.ts";
import { rumour } from "../people/gossip.ts";
import { matchAct, matchMinute, matchView } from "../family/match.ts";
import { say } from "../people/npc.ts";
import { paperMinute7 } from "./paper.ts";
import { LANDLORD } from "../player.ts";
import { text } from "../phone.ts";
import { secretAct, secretMinute, secretOwn, secretView } from "../people/secret.ts";
import { quietMoney } from "../crime/shade.ts";
import { bump } from "../stats.ts";
import { chanceOf } from "../people/story.ts";
import { clamp, costOf, leave, nightOf, who } from "../people/told.ts";

export const emptyFame = (): Fame => ({ bakan: 0, top: 0, as: [], son: {}, olay: {}, once: {}, sir: [], iste: {}, ric: {}, ind: {}, posta: { n: 0, m: 0, al: 0, ben: null, kose: 0, oku: 0 }, yan: [], had: {}, next: 0, f: {} });
export const unOf = (w: World): Fame => (w.player.un ??= emptyFame());
type At = NonNullable<Career["at"]>;
const parts = (at: At): [string, string, string] => {
  const [k, a = "", b = ""] = at.id.split(":");
  return [k, a, b];
};
const kare = (id: string): Kare => KARELER.find((q) => q.id === id)!;

// ---- what the days had in them ----------------------------------------------------------------------------------------------------------------
/** Counts that go up when something has happened; which of them moved says what. */
function counts(w: World): Record<string, number> {
  const p = w.player,
    own = p.cars.filter((c) => c.how === "own").length;
  return {
    giysi: p.closet.has.length, sac: p.closet.trim, ev: p.house.items.length + p.house.box.length, arac: own, is: p.career.job ? p.career.job.m : 0, terfi: p.done.terfi ?? 0, diploma: p.school.docs.length,
    dukkan: p.shop ? 1 : 0, dugun: p.love.stage === 4 ? 1 : 0, bebek: p.love.kids.length, saha: p.done.halisaha ?? 0, kitap: p.done.kitapPage ?? 0, temiz: p.huy?.rozet.length ?? 0, tabak: p.done.cooked ?? 0, gece: p.done.night ?? 0,
    yakalandi: p.law.arrests, mahkeme: p.law.sabika, tasindi: p.home.tier, asker: p.done.asker ?? 0, icra: p.fin.icra ? 1 : 0, kavga: p.done.kavga ?? 0,
  };
}
/** Looks once an hour whether anything has happened. */
function notice(w: World, un: Fame, m: number): void {
  const now = counts(w),
    first = !Object.keys(un.once).length;
  if (!first) for (const k in now) {
    const was = un.once[k] ?? 0;
    if (now[k] > was && (k !== "is" || now[k])) un.olay[k] = m;
    if (k === "is" && was && !now[k]) un.olay.kovuldu = m;
    if (k === "dukkan" && was && !now[k]) un.olay.battı = m;
  }
  un.once = now;
  const p = w.player;
  if (p.held === "hastane" || p.held === "kaldirim") un.olay.hastane = m;
  if (p.fish >= 3) un.olay.balik = m;
}
/** How long ago a thing may have happened and still be hung, in days. */
const TAZE: Record<string, number> = { giysi: 4, sac: 3, ev: 6, arac: 10, is: 5, diploma: 8, dukkan: 400, dugun: 8, bebek: 14, saha: 1, kitap: 1, temiz: 2, tabak: 1, gece: 1, kavga: 2, balik: 1 };
/** Whether this can be hung just now: "" or what is missing. */
export function canHang(w: World, id: string): string {
  const p = w.player,
    un = unOf(w),
    m = minuteOf(w),
    tod = todOf(m),
    since = (k: string): number => (m - (un.olay[k] ?? -1e9)) / DAY;
  if (id === "cay" || id === "ayna") return "";
  if (id === "batim") return tod >= hm(17, 30) && tod < hm(21) && /Rıhtım|İskele|Sahil/i.test(areaName(p.x, p.y)) ? "" : "akşamüstü, rıhtımda";
  // from the pier while it lies there, or on a day on which one has been across to work
  if (id === "vapur") return (ferryAt(tod).phase >= 1 && Math.hypot(p.x - 25, p.y - 27) < 9) || (!!p.career.job && !!postOf(p.career.job.post).ferry && p.career.job.day === dayOf(m) && tod >= hm(18)) ? "" : "vapur iskeledeyken";
  if (id === "kedi") return w.cats.some((c) => Math.hypot(c.x - p.x, c.y - p.y) < 3.2) || p.pets > 0 && dayOf(m) === p.done.purrDay ? "" : "bir kedinin yanında";
  if (id === "kar") return w.weather.kind === "rain" && m < w.weather.to && [12, 1, 2].includes(dateOf(m).mo) ? "" : "kar yağarken";
  if (id === "yagmur") return w.weather.kind === "rain" && m >= w.weather.from && m < w.weather.to ? "" : "yağmurda";
  if (id === "bayram") return feastOn(dayOf(m)) ? "" : "bayramda";
  if (id === "para") return p.money >= 2500 ? "" : "cebinde bir deste varken";
  if (id === "arac") return p.cars.some((c) => c.how === "own") ? "" : "kendi aracınla";
  if (id === "dukkan") return p.shop ? "" : "kendi dükkânında";
  return since(id) <= (TAZE[id] ?? 2) ? "" : ({ giysi: "yeni bir şey alınca", sac: "berberden sonra", ev: "eve bir şey gelince", is: "işte bir şey olunca", diploma: "bir kâğıt alınca", dugun: "düğünde", bebek: "evde bir bebek varken", saha: "maçtan sonra", kitap: "kitap okuyunca", temiz: "sayılan bir günde", tabak: "yemek pişirince", gece: "geceden sonra", kavga: "kavgadan sonra", balik: "kovada üç balıkla" }[id] ?? "bugün değil");
}
/** What could be hung now, the best first. */
export function hangable(w: World): Kare[] {
  const un = unOf(w),
    d = dayOf(minuteOf(w));
  return KARELER.filter((q) => !canHang(w, q.id)).sort((a, b) => worth(b, un, d) - worth(a, un, d));
}
/** How much of its worth a sort has left: the same thing again within its days is worth little. */
const fresh = (q: Kare, un: Fame, d: number): number => clamp((d - (un.son[q.id] ?? -999)) / q.ara, 0.12, 1);
const worth = (q: Kare, un: Fame, d: number): number => q.v * fresh(q, un, d);

// ---- the line on the balcony ------------------------------------------------------------------------------------------------------------------
/** Which step of being looked at. */
export const stepOf = (n: number): number => BAKAN.filter(([at]) => n >= at).length - 1;
export const lookers = (w: World): number => Math.floor(w.player.un?.bakan ?? 0);
/** Pegs by now: most of them come on the first evening. */
export const pegs = (q: Fame["as"][number], m: number): number => Math.round(q.n * (1 - Math.exp(-Math.max(0, m - q.m) / 320)));
/** Hangs something out. */
export function hang(w: World, id: string, ton: number, paid?: 1 | 2): string {
  const p = w.player,
    un = unOf(w),
    m = minuteOf(w),
    d = dayOf(m),
    q = kare(id);
  if (!q || (!paid && canHang(w, id))) return "Bugün asılacak bir şey değil.";
  if ((un.f.asDay ?? -1) === d && (un.f.asN ?? 0) >= 2) return "Bugün iki kare astın. İp gerildi; yarın.";
  const attr = [p.rpg.attr.zihin, p.rpg.attr.karizma, p.rpg.attr.maske][ton] ?? 3,
    luck = 0.8 + rnd2(w) * 0.45,
    good = clamp(worth(q, un, d) * (0.72 + attr * 0.09) * luck * (paid ? 0.7 : 1), 0.03, 1),
    // the first few come from the stairs, the rest from those who already look
    n = Math.round((7 + p.stats.sosyallik * 0.12 + un.bakan * 0.24) * (0.45 + good)),
    more = (1.6 + Math.pow(un.bakan, 0.72) * 0.12) * good * 1.7 * (ton === 2 ? 1.15 : 1);
  if ((un.f.asDay ?? -1) !== d) un.f.asN = 0;
  un.f.asDay = d;
  un.f.asN = (un.f.asN ?? 0) + 1;
  un.f.id = (un.f.id ?? 0) + 1;
  un.son[id] = d;
  un.f.sonm = m;
  gain(w, more);
  un.as.push({ id: un.f.id, k: id, ton, m, q: Math.round(good * 100) / 100, n, y: remarks(w, q, m), ...(paid ? { r: paid } : {}) });
  while (un.as.length > 12) un.as.shift();
  bump(p, "sosyallik", 0.4);
  if (ton === 1) bump(p, "moral", 0.8);
  if (id === "kavga" || id === "para") p.law.heat = clamp(p.law.heat + (p.law.heat > 12 ? 4 : 1), 0, 100);
  p.done.kare = (p.done.kare ?? 0) + 1;
  un.f.bak = m; // somebody will see it
  return `Astın: "${q.soz[ton]}"`;
}
/** More who look, or fewer; a step is said aloud once. */
export function gain(w: World, by: number): void {
  const un = unOf(w),
    was = stepOf(un.top);
  un.bakan = Math.max(0, un.bakan + by);
  un.top = Math.max(un.top, un.bakan);
  const now = stepOf(un.top);
  if (now > was) {
    un.olay.unlu = minuteOf(w);
    bump(w.player, "taninirlik", 1 + now);
    if (STEPS[now]) text(w, "balkon", STEPS[now], { kind: "hos" });
  }
}
/** Who writes what under it: those who are fond of one first, each of them once. */
function remarks(w: World, q: Kare, m: number): Fame["as"][number]["y"] {
  const rest = YORUM.map((y, i) => ({ y, i, n: who(w, y.who) }))
      .filter(({ y, n }) => n && (!y.kin || y.kin === q.kin) && (n.rel.player ?? 0) > -20)
      .sort((a, b) => score(b) - score(a)),
    many = 1 + (rnd2(w) < 0.6 ? 1 : 0) + (unOf(w).bakan > 60 ? 1 : 0);
  function score({ y, n }: (typeof rest)[number]): number {
    return (y.kin ? 26 : 0) + (n!.rel.player ?? 0) * 0.5 + hash(w.seed, m, hashStr(y.who)) * 60;
  }
  return rest.slice(0, many).map(({ y, i }): [string, number, number] => [y.who, i, Math.floor(hash(w.seed, m, i + 3) * y.t.length)]);
}
export const remarkText = ([, i, j]: [string, number, number]): string => YORUM[i]?.t[j] ?? "";
/** Takes one down again. */
export function takeDown(w: World, id: number): string {
  const un = unOf(w),
    q = un.as.find((x) => x.id === id);
  if (!q) return "";
  un.as = un.as.filter((x) => x !== q);
  return `İndirdin. ${pegs(q, minuteOf(w))} mandal ipte boş kaldı.`;
}
/** Out live: once an evening, and only with somebody there to look. */
export function liveWhy(w: World): string {
  const p = w.player,
    un = unOf(w),
    m = minuteOf(w),
    tod = todOf(m);
  if (un.bakan < 15) return "Bakan on beşi bulsun";
  if (p.career.at) return "önce seni bekleyene cevap ver";
  if (p.held || p.sleepUntil || w.convo || w.fight || w.chase) return "şimdi olmaz";
  if (tod < hm(9) || tod >= hm(23)) return "dokuzla yirmi üç arası";
  if (dayOf(m) - (un.f.canli ?? -99) < 4) return `${4 - (dayOf(m) - (un.f.canli ?? -99))} gün sonra`;
  return "";
}
export function goLive(w: World): string {
  const un = unOf(w),
    m = minuteOf(w),
    no = liveWhy(w);
  if (no) return no;
  un.f.canli = dayOf(m);
  const left = CANLI.filter((t) => un.had[`canli:${t.id}`] === undefined && (t.id !== "pazar" || dowOf(m) === 1)),
    pool = left.length ? left : CANLI.filter((t) => t.id !== "pazar" || dowOf(m) === 1),
    t = pool[Math.floor(rnd2(w) * pool.length)];
  un.had[`canli:${t.id}`] = dayOf(m);
  w.player.energy = clamp(w.player.energy - 8, 4, 100);
  come(w, `canli:${t.id}`, t.id, m, true);
  return "";
}

// ---- something comes of it --------------------------------------------------------------------------------------------------------------------------
/** `own`: nobody else can answer for this one. */
export const come = (w: World, id: string, what: string, m: number, own = false): void => void (w.player.career.at = { k: "un", id, m, what, step: 0, ...(own ? { score: 1 } : {}) });
export const unQuiet = (w: World): boolean => {
  const p = w.player;
  return !p.career.at && !p.held && !p.sleepUntil && !w.convo && !w.fight && !w.chase && !w.paper && !w.over && p.on === null && !p.ride;
};
/** Whether whoever would see it is there to see it. */
function sees(w: World, need: string, m: number): boolean {
  const p = w.player,
    j = p.career.job;
  if (need === "izinli") return !!j && j.away >= dayOf(m);
  if (need === "kira") return p.home.rent > 0;
  if (need === "aranan") return p.law.heat >= 14;
  if (need === "anne") return !!p.family?.kin.some((k) => k.id === "anne" && k.alive);
  if (need === "eski") return p.love.exes.some((id) => who(w, id));
  if (need === "disarida") return Math.hypot(p.x - homeAt(w)[0], p.y - homeAt(w)[1]) > 16;
  if (need === "dusman") return p.crew.hands.length > 0 && Object.values(w.rivals).some((r) => r.men > 0 && r.kin > 30);
  if (need === "is") return stepOf(p.un!.bakan) >= 1;
  return stepOf(p.un!.bakan) >= 1;
}
const homeAt = (w: World): [number, number] => {
  const d = VENUES.find((q) => q.id === homeOfTier(w.player.home.tier))?.door?.out;
  return d ? [d[0], d[1]] : [30, 22];
};
function tale(w: World, at: At): Tale | undefined {
  const [k, a] = parts(at);
  if (k === "canli") return CANLI.find((t) => t.id === a);
  if (k === "linc") return LINC.find((t) => t.id === a);
  if (k === "goren") {
    const g = GOREN.find((q) => q.id === a);
    return g ? { id: g.id, text: g.text, ways: g.ways } : undefined;
  }
  if (k === "reklam") {
    const r = REKLAM.find((q) => q.id === a);
    return r ? { id: r.id, text: `${r.ad} yazmış; kapıda da ${r.mal} var. ${r.soz}`, ways: REKLAM_YOL } : undefined;
  }
  return undefined;
}
const HEAD: Record<string, string> = { canli: "Canlı", linc: "Balkon'da rüzgâr", goren: "Biri bakmış", reklam: "Bir paket" };
/** A face for whoever looks in: a neighbour's where it is one. */
function faceFor(w: World, k: string, a: string): Face {
  const p = w.player,
    id = k === "goren" ? { patron: "", ev: LANDLORD, komiser: "kenan", eski: p.love.exes.find((x) => who(w, x)) ?? "" }[a] ?? "" : "",
    n = who(w, id);
  if (n) return { name: n.title, look: n.look };
  if (a === "anne") {
    const q = p.family?.kin.find((x) => x.id === "anne");
    if (q) return { name: "Annen", look: q.look };
  }
  if (k === "canli" || k === "linc") return { name: p.name, look: p.look };
  const r = (j: number, z: number): number => Math.floor(hash(w.seed, hashStr(k + a), j) * z);
  return { name: k === "reklam" ? "Kargo" : "Biri", look: { skin: r(1, 4), hair: r(2, 6), style: [0, 5, 1, 2][r(3, 4)], top: r(4, 13), bottom: r(5, 3), build: r(6, 2), extra: r(7, 3) ? 0 : 1 } };
}
function fill(w: World, t: string): string {
  const p = w.player,
    ex = who(w, p.love.exes.find((x) => who(w, x)) ?? "")?.title ?? "Eskiden tanıdığın biri";
  return priced(t).replaceAll("{eskiyi}", accusative(ex)).replaceAll("{eski}", ex).replaceAll("{patron}", "Patron").replaceAll("{ev}", who(w, LANDLORD)?.title ?? "Ev sahibi").replaceAll("{ad}", p.name);
}
/** The ways of a tale as buttons: what one cannot pay for is not there. */
export function waysOf(p: Player, ways: Way[], say_: (t: string) => string, far?: RegExp): WayOut[] {
  return ways.map((q, i): WayOut | null => {
    const cost = costOf(q[3]);
    if (cost && cost > quietMoney(p)) return null;
    return { id: String(i), label: `${say_(q[0])}${cost ? ` · ${tl(cost)}` : ""}`, ...(q[1] ? { check: q[1], chance: chanceOf(p, { attr: q[1][0], diff: q[1][1] }) } : {}), ...(cost > 120 || far?.test(q[3]) ? { far: true } : {}) };
  }).filter((q): q is WayOut => !!q);
}
/** What has come up, laid out. */
export function unView(w: World): View | null {
  const at = w.player.career.at!,
    [k, a] = parts(at);
  if (["agiz", "duydu", "ricasi", "biliyor", "sakladi"].includes(k)) return secretView(w);
  if (k === "yanki") return echoView(w);
  if (k === "taksi") return damaView(w);
  if (k === "kibrit" || k === "komsu" || k === "yakalandi") return matchView(w);
  const t = tale(w, at);
  if (!t) return null;
  return { k: "un", title: HEAD[k] ?? "Balkon", who: faceFor(w, k, a), text: fill(w, t.text), ways: waysOf(w.player, t.ways, (x) => fill(w, x)) };
}
/** What the player alone can answer. */
export const unOwn = (at: At): boolean => at.score === 1 || secretOwn(at);
const OWN: Record<string, (w: World, un: Fame, a: string, m: number) => void> = {
  buyu: (w, un) => gain(w, 6 + un.bakan * (0.05 + rnd2(w) * 0.05)),
  rezil: (w, un, _a, m) => {
    // it is cut together, set to music and passed on: more look, and none of them for a good reason
    gain(w, 4 + un.bakan * 0.03);
    bump(w.player, "itibar", -1.5);
    bump(w.player, "moral", -4);
    un.olay.linc = m;
    w.player.done.rezil = (w.player.done.rezil ?? 0) + 1;
    say(w, m, `${w.player.name} canlı yayında bir şey yapmış; müziği var.`);
  },
  sicil: (w) => {
    const j = w.player.career.job;
    if (j) j.note = clamp(j.note - 7, 0, 100);
  },
  zam: (w, un, _a, m) => {
    if ((un.had.zam ?? -999) > dayOf(m) - 200) return;
    un.had.zam = dayOf(m);
    w.player.home.rent = Math.round(w.player.home.rent * 1.04);
  },
  indir: (_w, un) => void un.as.pop(),
  anne: (w) => {
    const k = w.player.family?.kin.find((q) => q.id === "anne");
    if (k) k.rel = clamp(k.rel + 4, 0, 100);
  },
  eskiyle: (w) => {
    const n = who(w, w.player.love.exes.find((x) => who(w, x)) ?? "");
    if (n) n.rel.player = clamp((n.rel.player ?? 0) + 6, -100, 100);
  },
  komsu: (w) => {
    const n = who(w, "sukran");
    if (n) n.rel.player = clamp((n.rel.player ?? 0) + 6, -100, 100);
  },
  kizdi: (w) => {
    for (const r of Object.values(w.rivals)) if (r.men) r.kin = clamp(r.kin + 6, 0, 100);
  },
  ozan: (w) => near(w, "ozan", 10),
  bayram: (w) => near(w, "bayram", 10),
  muzeyyen: (w) => near(w, "muzeyyen", 8),
  reklam: (w, un, a) => {
    const step = stepOf(un.bakan),
      sum = [0, 0, 60, 140, 320, 600][step] ?? 0,
      said = un.f.acik ? 1 : 2,
      p = w.player;
    p.fin.bank += sum;
    un.f.reklamN = (un.f.reklamN ?? 0) + 1;
    un.f.kazanc = (un.f.kazanc ?? 0) + sum;
    un.f.asN = 0;
    hang(w, a === "terlik" || a === "semsiye" ? "giysi" : a === "kuruyemis" ? "tabak" : "ev", 2, said);
  },
};
const near = (w: World, id: string, by: number): void => {
  const n: Npc | undefined = who(w, id);
  if (n) n.rel.player = clamp((n.rel.player ?? 0) + by, -100, 100);
};
export function unAct(w: World, id: string, ok: boolean): string {
  const p = w.player,
    at = p.career.at!,
    [k, a] = parts(at),
    m = minuteOf(w),
    un = unOf(w);
  p.done.un = (p.done.un ?? 0) + 1;
  if (["agiz", "duydu", "ricasi", "biliyor", "sakladi"].includes(k)) return secretAct(w, id, ok);
  if (k === "yanki") return echoAct(w, id, ok);
  if (k === "taksi") return damaAct(w, id, ok);
  if (k === "kibrit" || k === "komsu" || k === "yakalandi") return matchAct(w, id, ok);
  const t = tale(w, at),
    q = t?.ways[Number(id)];
  if (!t || !q) return "";
  p.career.at = null;
  un.f.acik = k === "reklam" && Number(id) === 0 ? 1 : 0;
  const before = un.f.kazanc ?? 0,
    fx = (ok ? q[3] : q[5]) ?? "",
    out = leave(w, fx, undefined, (word) => OWN[word]?.(w, un, a, m), (letter, v) => {
      if (letter === "b") gain(w, un.bakan * v * 0.01 + Math.sign(v) * 2);
    }),
    got = (un.f.kazanc ?? 0) - before;
  if (k === "canli" && rnd2(w) < 0.3) rumour(w, "canli", "sen", `${p.name} canlı yayın yapmış; apartman izlemiş, balkondan değil, balkondan.`, ok ? 2 : -1);
  if (k === "linc") un.olay.linc = m;
  return [fill(w, ok ? q[2] : (q[4] ?? q[2])), out, got ? `${tl(got)} yattı.` : ""].filter(Boolean).join(" ");
}

// ---- the clock --------------------------------------------------------------------------------------------------------------------------------------------
/** Somebody has seen what hangs there, or something has been made of it. */
function looked(w: World, un: Fame, m: number): boolean {
  const last = un.as.at(-1);
  if (!last || !un.f.bak || m - un.f.bak < 70) return false;
  un.f.bak = 0;
  const q = kare(last.k),
    step = stepOf(un.bakan);
  if (step >= 2 && m - (un.had.linc ?? -1e9) * DAY > 45 * DAY && rnd2(w) < 0.05 + (last.ton === 2 ? 0.04 : 0)) {
    const l = LINC.filter((t) => un.had[`linc:${t.id}`] === undefined),
      t = (l.length ? l : LINC)[Math.floor(rnd2(w) * (l.length || LINC.length))];
    un.had.linc = dayOf(m);
    un.had[`linc:${t.id}`] = dayOf(m);
    un.olay.linc = m;
    come(w, `linc:${t.id}`, t.id, m);
    return true;
  }
  if (dayOf(m) - (un.had.goren ?? -99) < 6 || rnd2(w) > 0.45) return false;
  const l = GOREN.filter((g) => g.kin.includes(q.kin) && dayOf(m) - (un.had[`goren:${g.id}`] ?? -999) > 90 && sees(w, g.need ?? "", m));
  if (!l.length) return false;
  const g = l[Math.floor(rnd2(w) * l.length)];
  un.had.goren = un.had[`goren:${g.id}`] = dayOf(m);
  come(w, `goren:${g.id}`, g.id, m);
  return true;
}
/** Once a day, at five: whoever stops looking stops looking. */
function day(w: World, un: Fame, m: number): void {
  const idle = (m - (un.f.sonm ?? m)) / DAY;
  if (idle > 9 && un.bakan > 5) un.bakan *= 0.985;
  for (const k in un.olay) if (m - un.olay[k] > 40 * DAY) delete un.olay[k];
  for (const k in un.ind) if (un.ind[k] < m) delete un.ind[k];
}
export function fameMinute(w: World, m: number): void {
  const p = w.player,
    tod = todOf(m);
  if (tod % 5) return;
  let un = p.un;
  if (!un) {
    // a life begins to be looked at on its third day, and not before
    if (tod !== hm(9, 5) || m < 3 * DAY) return;
    un = unOf(w);
    un.next = m + 4 * DAY;
  }
  if (tod % 60 === 0) notice(w, un, m);
  if (tod === hm(5, 15)) day(w, un, m);
  paperMinute7(w, un, m, tod);
  if (w.paper) return;
  secretMinute(w, un, m, tod);
  matchMinute(w, un, m, tod);
  if (!unQuiet(w)) return;
  if (tod >= hm(9) && tod < hm(22) && un.f.bak && looked(w, un, m)) return;
  if (tod === hm(11, 10) && stepOf(un.bakan) >= 2 && dayOf(m) >= (un.had.reklam ?? 0)) {
    un.had.reklam = dayOf(m) + rint2(w, 21, 38);
    const l = REKLAM.filter((r) => un!.had[`reklam:${r.id}`] === undefined),
      r = (l.length ? l : REKLAM)[Math.floor(rnd2(w) * (l.length || REKLAM.length))];
    un.had[`reklam:${r.id}`] = dayOf(m);
    return come(w, `reklam:${r.id}`, r.id, m);
  }
  if (tod === hm(20, 35)) echoMinute(w, un, m);
}
/** What hangs on the line, for the page. */
export const lineOf = (w: World): Fame["as"] => [...(w.player.un?.as ?? [])].reverse();
/** Nights since something was hung. */
export const idleNights = (w: World): number => {
  const un = w.player.un;
  return un?.f.sonm ? nightOf(minuteOf(w)) - nightOf(un.f.sonm) : -1;
};
/** What is agreed on: an evening out of the matchbox, and the Saturday a correction or an advertisement comes out on. */
export function fameDates(w: World): { id: string; m: number; title: string; note: string; heavy?: boolean }[] {
  const un = w.player.un,
    m = minuteOf(w),
    out: { id: string; m: number; title: string; note: string; heavy?: boolean }[] = [];
  if (!un) return out;
  if (un.kibrit?.st === 2) out.push({ id: "kibrit", m: un.kibrit.m, title: "Kibrit · buluşma", note: "çay bahçesi; o saatte elin boş olsun", heavy: true });
  if (un.posta.abone || un.posta.ilan || un.posta.tashih) {
    let d = dayOf(m) + (todOf(m) >= hm(7) ? 1 : 0);
    while (dowOf(d * DAY) !== 5) d++;
    out.push({ id: "posta", m: d * DAY + hm(7), title: "Daramcık Postası", note: un.posta.ilan ? "ilanın çıkıyor" : un.posta.tashih ? "düzeltmen çıkıyor" : "kapının altında" });
  }
  return out;
}
/** Why a year cannot be let go by: an evening somebody is waiting for. */
export const fameYear = (w: World): string => (w.player.un?.kibrit?.st === 2 ? "Kibrit'ten biri seni bekliyor. Önce o akşam." : "");
