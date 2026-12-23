// Letting time go by. The days are lived, not summed up: every tick of them runs through the same `step` as when the
// player is watching, with the routine at the wheel. What this file adds is an eye that looks the street and the
// player's affairs over once a minute, and says "stop" when something has come up that is theirs to decide; and a
// notebook, from which the story of the days is told afterwards (sim/diary.ts).
import type { Msg, World } from "../core/types.ts";
import { DAY, TPM, dayOf, hm, minuteOf, todOf } from "../core/time.ts";
import { tl } from "../core/money.ts";
import { dative } from "../core/suffix.ts";
import { netWorth } from "./finance.ts";
import { OFFICES, sender } from "./phone.ts";
import { handOver, watch } from "./routine.ts";
import { heatingSeason, usesStove } from "./winter.ts";
import { whenWord } from "./agenda.ts";
import { turfDef } from "../world/turf.ts";
import { areaName } from "../world/map.ts";
import { step } from "./engine.ts";

/** What stops the clock. The first of these weigh the most. */
export const WEIGHT = ["son", "kavga", "polis", "hastane", "baskin", "mahkeme", "ev", "hal", "borc", "kira", "aile", "hastalik", "fatura", "davet", "mesaj", "is"] as const;
export type StopKind = (typeof WEIGHT)[number];
/** Where to go about it: a page of the telephone, a counter, a neighbour, a corner of the street. */
export type Go = { app?: string; arg?: string; svc?: string; npc?: string; at?: [number, number]; tab?: string };
export type Stop = { k: StopKind; m: number; text: string; go?: Go; /** The message that can be answered on the spot. */ msg?: number };

/** What the eye had seen a minute ago. Everything here is plain numbers, so that looking costs next to nothing. */
type Eye = {
  msg: number; fight: boolean; over: boolean; held: string | null; owed: number; evicted: number; gas: number; coal: boolean; plan: boolean; flu: boolean; ill: boolean;
  arrests: number; sabika: number; trial: number; file: number; hot: boolean; icra: number; stage: number; missed: number; late: number; home: string; raid: string; kids: number; expecting: number; divorce: number; love: number; biz: boolean;
  towed: number; cars: number; low: Record<string, boolean>; items: number;
};
const LOW: [string, (w: World) => number, number][] = [
  // how bad it is, and at what point it can no longer be left to itself
  ["aclik", (w) => w.player.hunger, 93],
  ["saglik", (w) => 100 - w.player.stats.saglik, 75],
  ["moral", (w) => 100 - w.player.stats.moral, 88],
  ["para", (w) => (w.player.money + w.player.fin.bank < 5 ? 100 : 0), 50],
];
function look(w: World, was?: Eye): Eye {
  const p = w.player,
    f = p.fin,
    r = p.crew.raid,
    m = minuteOf(w),
    low: Record<string, boolean> = {};
  // once said it is not said again until it has got clearly better
  for (const [k, v, at] of LOW) low[k] = was?.low[k] ? v(w) > at - 12 : v(w) >= at;
  return {
    msg: p.phone.next, fight: !!w.fight, over: !!w.over, held: p.held, owed: p.rent.owed, evicted: p.done.evicted ?? 0, gas: p.gas ?? 0, coal: usesStove(p) && heatingSeason(m) && !(p.coal ?? 0), plan: p.phone.plan > m, flu: (p.body.flu ?? 0) > m, ill: p.body.ill,
    arrests: p.law.arrests, sabika: p.law.sabika, trial: p.law.trial, file: p.law.charges.length, hot: p.law.heat >= (was?.hot ? 20 : 25), icra: f.icra?.debt ?? 0, stage: f.icra?.stage ?? 0, missed: f.loan?.missed ?? 0, late: f.mortgage?.missed ?? 0, home: `${p.home.kind}${p.home.tier}${p.home.prop}`,
    raid: r ? `${r.turf}${r.m}` : "", kids: p.love.kids.length, expecting: p.love.expecting, divorce: p.love.divorce?.until ?? 0, love: p.love.stage, biz: !!p.biz, towed: p.cars.filter((c) => c.towed).length, cars: p.cars.length, low, items: p.house.items.length + p.house.box.length,
  };
}

/** Words that come from somebody but call for nobody. */
const GREETING = new Set(["selam", "cuma"]),
  MINOR = new Set(["hos", "tuzak"]);
const short = (t: string): string => (t.length > 96 ? `${t.slice(0, 94).replace(/\s+\S*$/, "")}…` : t);
/** What a message is, for whoever is letting time go by; null if it can wait in the telephone. */
export function weigh(w: World, q: Msg, quiet: string[]): Stop | null {
  if (q.read || MINOR.has(q.kind)) return null;
  const from = sender(w, q.from),
    greeting = GREETING.has(q.kind),
    money = q.kind === "kira" || q.kind === "paket" || q.from === "sukran" || q.from === "gsm" || q.from === "banka" || q.from === "galeri" || q.from === "kiralik";
  if (greeting ? quiet.includes("selam") : money ? quiet.includes("para") && q.from !== "banka" : false) return null;
  // word from a friend can be left unread too, but not a debt, a warning, or word from the street
  if (!greeting && !money && !OFFICES[q.from] && ["davet", "zaman", "borc", "hikaye", "bilgi"].includes(q.kind) && quiet.includes("mesaj")) return null;
  const s = (k: StopKind, text: string, go: Go = { app: "konu", arg: q.from }): Stop => ({ k, m: q.m, text, go, msg: q.id });
  if (q.kind === "davet" && w.player.routine.invite !== "sor") return null; // the character answers those
  if (q.kind === "davet") return s("davet", `${from} seni ${whenWord(w, q.n!)} için ${q.ref?.includes("ev") ? "evinde" : "çayda"} görmek istiyor.`);
  if (q.kind === "zaman") return s("davet", `${from} ne zaman buluşacağınızı soruyor.`);
  if (q.kind === "borc") return s("borc", `${from} senden ${tl(q.n!)} borç istiyor.`);
  if (q.kind === "kira" || q.from === "sukran") return s("kira", `${from} kirayı yazdı: "${short(q.text)}"`);
  if (q.kind === "paket") return s("fatura", "Telefon paketin bitti; yenilenmezse kimse sana ulaşamaz.");
  if (q.from === "banka") return s("borc", `Banka yazdı: "${short(q.text)}"`);
  if (q.from === "galeri" || q.from === "kiralik") return s("fatura", `${from}: "${short(q.text)}"`);
  if (q.from === "karakol") return s("ev", `Polis Merkezi yazdı: "${short(q.text)}"`);
  if (q.kind === "sinav") return s("is", "Ehliyet sınavına girme hakkın açıldı.");
  if (q.kind === "alici") return s("is", `Aracına alıcı çıktı: ${tl(q.n!)} veriyor.`);
  if (q.kind === "elden") return s("is", `${from} ilanındaki mal için yazdı.`);
  if (q.kind === "gece") return s("mesaj", "Gizli numaradan bir gece işi teklif edildi.");
  if (q.kind === "hikaye") return s("mesaj", `${from} seninle yüz yüze konuşmak istiyor.`, { npc: q.from, app: "konu", arg: q.from });
  if (q.kind === "tayfa" && q.ref?.startsWith("baskin")) return s("baskin", `Tayfadan haber: "${short(q.text)}"`);
  if (q.kind === "tayfa") return s("mesaj", `${from}, tayfadan: "${short(q.text)}"`);
  return s("mesaj", `${from} yazdı: "${short(q.text)}"`);
}

/** Everything that has come up in this minute, the weightiest first. */
function judge(w: World, a: Eye, b: Eye, m: number, quiet: string[]): Stop[] {
  const p = w.player,
    out: Stop[] = [],
    say = (k: StopKind, text: string, go?: Go): void => void out.push({ k, m, text, ...(go ? { go } : {}) }),
    tod = todOf(m);
  if (b.over && !a.over) say("son", "Hayatın burada bitti.");
  if (b.fight && !a.fight) say("kavga", w.fight!.why === "soygun" ? "Karanlıkta biri önünü kesti." : w.fight!.why === "hirsiz" ? "Evde bir hırsızla burun buruna geldin." : `${w.fight!.name} karşına dikildi.`);
  if (b.held !== a.held) {
    if (b.held === "nezaret" || b.held === "tutuklu") say("polis", b.held === "tutuklu" ? "Tutuklandın; duruşmayı içeride bekliyorsun." : "Polis seni aldı; bu gece nezarettesin.", { svc: "avukat" });
    if (b.held === "cezaevi") say("mahkeme", `Hapis cezası aldın; ${Math.ceil((p.sleepUntil - m) / DAY)} gün içeridesin.`);
    if (b.held === "hastane") say("hastane", "Yere yığıldın; gözünü hastanede açtın.");
    if (b.held === "kaldirim") say("hal", "Uykusuzluktan olduğun yerde sızdın.");
    if (a.held === "cezaevi" || a.held === "nezaret" || a.held === "tutuklu") if (!b.held) say("polis", "Dışarıdasın. Mahalle bıraktığın yerde, sen biraz değiştin.");
  }
  if (b.arrests === a.arrests && b.sabika > a.sabika && !out.length) say("mahkeme", "Sabıkana yeni bir satır eklendi.", { svc: "karakol" });
  if (b.trial && !a.trial && !out.some((q) => q.k === "polis")) say("mahkeme", `Hakkında dava açıldı: ${whenWord(w, b.trial)}.`, { svc: "avukat" });
  if (!b.trial && a.trial && !p.held) say("mahkeme", w.toast?.text ?? "Mahkeme kararını verdi.", { svc: "avukat" });
  if (b.trial && b.trial - m === 16 * 60) say("mahkeme", `Yarın ${whenWord(w, b.trial).split(" ")[1]} saatinde duruşman var${p.law.lawyer ? "" : "; avukatın yok"}.`, { svc: "avukat" });
  if (b.hot && !a.hot) say("polis", "Polis adını sormaya başladı; bir süre ortalıkta görünmemek iyi olur.", { svc: "avukat" });
  if (b.evicted > a.evicted) say("ev", "Evden çıkarıldın; eşyaların bodrum kata indi.", { app: "banka" });
  else if (b.home !== a.home) say("ev", "Banka evini sattırdı; yeni bir çatı bulman gerek.", { svc: "emlak" });
  if (b.items < a.items) say("ev", "Evine hırsız girdi.", { app: "konu", arg: "karakol" });
  if (b.raid && b.raid !== a.raid) say("baskin", `${turfDef(p.crew.raid!.turf).of} köşesine baskın geliyor: ${whenWord(w, p.crew.raid!.m)}.`, { app: "tayfa" });
  if (p.crew.raid?.come && m === Math.max(p.crew.raid.m - 20, 0)) say("baskin", `Baskına yirmi dakika var; ${turfDef(p.crew.raid.turf).of} köşesinde olacağını söylemiştin.`, { at: [...turfDef(p.crew.raid.turf).corner] });
  if (b.icra > a.icra || b.stage > a.stage) say("borc", b.stage > a.stage && b.stage === 2 ? "Haciz memurları kapıdaydı; kazancının dörtte biri kesilecek." : `Hakkında icra takibi başladı: ${tl(b.icra)}.`, { app: "banka" });
  if (b.missed > a.missed || b.late > a.late) say("borc", "Kredi taksitin ödenemedi; hesapta yeterli para yoktu.", { app: "banka" });
  for (const x of p.phone.ious) if (x.v < 0 && m === x.due) say("borc", `Bugün ${dative(sender(w, x.who))} ${tl(-x.v)} borcunun günü.`, { app: "banka" });
  if (b.owed > a.owed && !quiet.includes("para")) say("kira", `Kira günü geldi: ${tl(b.owed)}.`, { app: "banka" });
  if (b.gas > a.gas) say("fatura", `Doğalgaz faturası ödenemedi, gaz kesildi: ${tl(b.gas)}.`, { tab: "life" });
  if (b.coal && !a.coal && !quiet.includes("para")) say("fatura", "Kömürün kalmadı; soba bu gece yanmayacak.", { tab: "life" });
  if (b.kids > a.kids) say("aile", `${p.love.kids.at(-1)!.name} dünyaya geldi.`);
  if (b.expecting && !a.expecting) say("aile", "Bir bebeğiniz olacak.");
  if (b.divorce && !a.divorce) say("aile", "Eşin boşanma davası açtı.", { svc: "nikah" });
  if (b.love < a.love) say("aile", a.love === 4 ? "Evliliğin bitti." : "Aranızdaki şey bitti.");
  if (a.biz && !b.biz) say("borc", "İşin battı; kepengi indirdiler.", { app: "banka" });
  if (!quiet.includes("saglik")) {
    if (b.flu && !a.flu) say("hastalik", "Grip oldun; ilaç iki günde toparlar.", { svc: "eczane" });
    if (b.ill && !a.ill) say("hastalik", "Hastalandın; tedavi olmadan geçmeyecek.", { svc: "eczane" });
  }
  if (b.low.aclik && !a.low.aclik) say("hal", p.money < 2 ? "Karnın aç, cebinde yemek parası yok." : `Açlıktan başın dönüyor; ${areaName(p.x, p.y)} civarındasın.`);
  if (b.low.saglik && !a.low.saglik) say("hal", "Sağlığın iyi değil; böyle giderse yığılıp kalacaksın.", { svc: "eczane" });
  if (b.low.moral && !a.low.moral) say("hal", "İçinden hiçbir şey yapmak gelmiyor; moralin dipte.");
  if (b.low.para && !a.low.para && tod >= hm(7)) say("hal", `Paran bitti: ${tl(p.money + p.fin.bank)}.`);
  // what has been written: whatever says the same thing as something above is not said twice
  if (b.msg > a.msg)
    for (const q of p.phone.msgs) {
      if (q.id < a.msg) continue;
      const s = weigh(w, q, quiet);
      if (!s) continue;
      const twin = out.find((x) => x.k === s.k && ["baskin", "ev", "fatura", "kira"].includes(s.k));
      if (twin) twin.msg ??= s.msg;
      else out.push(s);
    }
  return out.sort((x, y) => WEIGHT.indexOf(x.k) - WEIGHT.indexOf(y.k));
}

// ---- the passing itself ---------------------------------------------------------------------------------------------------------
/** How things stood when the time began to pass: what the story is told against. */
export type Start = { m: number; money: number; worth: number; rel: Record<string, number>; attr: Record<string, number>; level: number; stats: Record<string, number>; done: Record<string, number>; met: number; rent: number };
export type Pass = {
  from: number;
  to: number;
  eye: Eye;
  start: Start;
  /** Lira in and out by what they were for. */
  purse: Record<string, number>;
  seen: number;
  /** What was said in the street meanwhile, worth telling. */
  news: { m: number; text: string }[];
  feedAt: number;
  stops: Stop[];
  /** Days on which something was done: work, sport, company. */
  days: Record<string, number[]>;
};
export const PASSES = { yarin: "Yarına", hafta: "Haftaya", ay: "Aya" } as const;
/** Until when: the next morning the alarm rings, that morning a week on, that morning a month on. */
export function passTo(w: World, how: keyof typeof PASSES): number {
  const m = minuteOf(w),
    wake = w.player.routine.wake,
    next = (todOf(m) < wake - 30 ? dayOf(m) : dayOf(m) + 1) * DAY + wake;
  return next + (how === "hafta" ? 6 : how === "ay" ? 29 : 0) * DAY;
}
/** Whether time can be let go by just now, and if not, why. */
export function passWhy(w: World): string | null {
  const p = w.player;
  if (w.over) return "Bu hayat bitti.";
  if (w.fight) return "Kavganın ortasındasın.";
  if (w.convo) return "Önce konuşmanı bitir.";
  if (p.opening?.at || (p.opening && dayOf(minuteOf(w)) < 1)) return "Bugün ilk günün; bugünü kendin yaşa.";
  return null;
}
const starting = (w: World): Start => {
  const p = w.player;
  return { m: minuteOf(w), money: p.money + p.fin.bank, worth: netWorth(w), rel: Object.fromEntries(w.npcs.map((n) => [n.id, n.rel.player ?? 0])), attr: { ...p.rpg.attr }, level: p.rpg.level, stats: { ...p.stats }, done: { ...p.done }, met: Object.keys(p.met).length, rent: p.rent.owed };
};
export function beginPass(w: World, to: number): Pass {
  const pass: Pass = { from: minuteOf(w), to, eye: look(w), start: starting(w), purse: {}, seen: w.player.money + w.player.fin.bank, news: [], feedAt: minuteOf(w), stops: [], days: {} };
  handOver(w, true);
  return pass;
}
/** Go on after a stop: whatever was done about it by the player's own hand is not a surprise any more. */
export function resumePass(w: World, pass: Pass): void {
  pass.eye = { ...look(w, pass.eye) };
  pass.seen = w.player.money + w.player.fin.bank;
  pass.feedAt = Math.max(pass.feedAt, minuteOf(w));
  handOver(w, true);
}
const file = (pass: Pass, k: string, by: number): void => void (pass.purse[k] = (pass.purse[k] ?? 0) + by);
/** Whether a day has seen something. */
const mark = (pass: Pass, k: string, day: number): void => {
  const l = (pass.days[k] ??= []);
  if (l[l.length - 1] !== day) l.push(day);
};
const WORKS = new Set(["is", "sor", "teslim", "pazar", "olta", "sat"]);

/** One minute more. Returns what stops the clock, or nothing. */
export function passMinute(w: World, pass: Pass): Stop[] {
  const p = w.player,
    gigs = p.done.gig ?? 0;
  let told = 0;
  watch.purse = (k, by) => {
    file(pass, k || "diğer", by);
    told += by;
  };
  do step(w);
  while (w.tick % TPM && !w.over);
  watch.purse = null;
  const m = minuteOf(w),
    day = dayOf(m),
    now = p.money + p.fin.bank,
    rest = now - pass.seen - told;
  // what came or went without the player's hand in it: a shift paid out, a rent received, a debt swept away
  if (Math.abs(rest) > 0.004) file(pass, (p.done.gig ?? 0) > gigs ? "vardiya" : rest > 0 ? "gelen" : "giden", rest);
  pass.seen = now;
  const at = p.held === "vardiya" || p.held === "pazar" || p.held === "kurek" ? "is" : p.held === "idman" || p.held === "halisaha" ? "spor" : (p.routine.at?.k ?? "");
  if (WORKS.has(at) && todOf(m) % 10 === 0) mark(pass, "is", day);
  if (at === "spor" || at === "kosu") mark(pass, "spor", day);
  if (at === "dost" || at === "soz") mark(pass, "dost", day);
  // the street's own news, before it scrolls away
  if (m - pass.feedAt >= 30) {
    for (const f of w.feed) if (f.m > pass.feedAt && f.m <= m) pass.news.push(f);
    if (pass.news.length > 160) pass.news.splice(0, pass.news.length - 160);
    pass.feedAt = m;
  }
  const eye = look(w, pass.eye),
    stops = judge(w, pass.eye, eye, m, p.routine.quiet);
  pass.eye = eye;
  if (stops.length) pass.stops.push(...stops);
  return stops;
}
export const passed = (w: World, pass: Pass): number => Math.max(0, Math.min(1, (minuteOf(w) - pass.from) / Math.max(1, pass.to - pass.from)));
/** The wheel back to the player. */
export function endPass(w: World): void {
  handOver(w, false);
}
