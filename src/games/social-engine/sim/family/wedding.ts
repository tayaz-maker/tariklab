// From a ring to a wedding. Two families at one table, coffee with salt in it, a plan that costs what it costs, a list with
// somebody's name missing, and a day. Every lira that is pinned on comes out of somebody's pocket: the neighbours' out of
// theirs, the two families' out of what such families have. What is chosen from and what is said is in world/family/wedding.ts.
import { weseleGrup, weseleTut } from "./wesele.ts";
import type { Look, Npc, Plan, World } from "../../core/types.ts";
import { DAY, clockText, dateText, dayOf, dowOf, hm, minuteOf, todOf } from "../../core/time.ts";
import { hash, hashStr } from "../../core/rng.ts";
import { r2, tl } from "../../core/money.ts";
import { zl } from "../../core/para.ts";
import { genitive } from "../../core/suffix.ts";
import { LISTS, PLAN, STEPS, type Choice, type PlanKey, type Step } from "../../world/family/wedding.ts";
import { KIN_NAMES } from "../../world/family/kin.ts";
import { buildingById, homeOfTier } from "../../world/district.ts";
import { bump } from "../stats.ts";
import { watch } from "../time/routine.ts";
import { fromPurse } from "../money/estate.ts";
import { kinOf, open, opening, said, warmth } from "./family.ts";
import { RING, netWorth, type Group } from "../money/finance.ts";
import { able } from "../money/purse.ts";
import { hold } from "../body/vice.ts";
import { priceOf } from "../money/market.ts";
import { remember } from "../people/memory.ts";
import { rumour } from "../people/gossip.ts";
import { text } from "../phone.ts";
import { clash } from "../time/agenda.ts";
import { newSpouse } from "./household.ts";
import type { View } from "../work/career.ts";
import { esle } from "./tasinma.ts";
import { evSemti, semtiOf, ulkesi } from "../yer.ts";
import { yurdu } from "../street/sinir.ts";
import { NIKAH } from "../../world/street/gurbet.ts";

const clamp = (v: number): number => Math.max(0, Math.min(100, v));
const LADY = 1 << 20;
export const emptyPlan = (): Plan => ({ hall: "belediye", menu: "limonata", music: "org", wear: "kendi", photo: "kuzen", list: "mahalle", view: 50, met: 0, asked: 0, party: 0, henna: 0, date: 0, paid: 0, on: null, f: {} });
/** The plan of whoever is engaged; it is there from the ring on. */
export function planOf(w: World): Plan | null {
  const l = w.player.love;
  if (l.stage !== 3 || !l.who || ulkesi(evSemti(w)) === "pl") return null; // in Warsaw it is the counter on the top floor (nikahGrup below)
  if (!l.plan) {
    // they have asked about, before anybody sits down at a table
    const p = w.player;
    l.plan = emptyPlan();
    l.plan.view = clamp(32 + p.stats.itibar / 3 + (p.career.job || p.shop ? 8 : 0) - p.law.sabika * 7 - (p.fin.icra ? 12 : 0));
  }
  return l.plan;
}
const other = (w: World): Npc | undefined => w.npcs.find((n) => n.id === w.player.love.who);
/** The mother-in-law to be: she has a name, a face and an opinion. */
export function inLaw(w: World): { name: string; look: Look } {
  const n = other(w),
    k = hashStr(n?.id ?? "kimse");
  return { name: KIN_NAMES.anne[k % KIN_NAMES.anne.length], look: { ...(n?.look ?? { skin: 2, hair: 5, style: 6, top: 6, bottom: 5, build: 1, extra: 0 }), hair: 5 + (k % 2), style: [6, 3][k % 2], top: k % 13, build: 1, extra: LADY | 576 } };
}
const choice = (key: PlanKey, id: string): Choice => PLAN[key].find((q) => q.id === id) ?? PLAN[key][0];

// ---- who comes, what it costs, what it leaves --------------------------------------------------------------------------------------------
const KINFOLK: Record<string, number> = { memur: 28, esnaf: 42, ciftci: 66, isci: 46, dagilmis: 20 };
export type Reckoning = { here: Npc[]; missing: Npc[]; mine: number; theirs: number; heads: number; over: number; cost: number; tat: number; gifts: number };
export function reckon(w: World, q: Plan): Reckoning {
  const p = w.player,
    f = p.family,
    from = LISTS.find((x) => x.id === q.list)!.from,
    k = { yakin: 0.45, mahalle: 0.8, herkes: 1.15 }[q.list],
    grown = w.npcs.filter((n) => n.id !== p.love.who && n.hidden !== "away"),
    here = grown.filter((n) => (n.rel.player ?? 0) >= from),
    missing = grown.filter((n) => (n.rel.player ?? 0) >= 25 && !here.includes(n)),
    mine = Math.round((KINFOLK[f?.ev ?? "isci"] ?? 40) * k * (0.5 + (f ? warmth(f) : 40) / 120)),
    theirs = Math.round((22 + hash(w.seed, hashStr(p.love.who ?? ""), 23) * 38) * k * (0.45 + q.view / 130)),
    heads = Math.round(here.length * 1.5) + mine + theirs,
    hall = choice("hall", q.hall),
    over = Math.max(0, heads - (hall.cap ?? 999)),
    cost = hall.cost + choice("menu", q.menu).cost * heads + choice("music", q.music).cost + choice("wear", q.wear).cost + choice("photo", q.photo).cost,
    tat = Math.max(0, (["hall", "menu", "music", "wear", "photo"] as PlanKey[]).reduce((s, key) => s + choice(key, q[key]).tat, 0) - over / 18);
  return { here, missing, mine, theirs, heads, over, cost, tat, gifts: Math.round(here.reduce((s, n) => s + pinned(n, tat), 0) + kinGifts(w, mine + theirs, tat)) };
}
/** What one neighbour pins on: by how near they are and how the evening is, and never what they do not have. */
const pinned = (n: Npc, tat: number): number => Math.round(Math.min(Math.max(0, n.money) * 0.45, (25 + Math.max(0, n.rel.player ?? 0) * 1.6) * (0.7 + tat / 50)));
const kinGifts = (w: World, n: number, tat: number): number => Math.round(n * (38 + hash(w.seed, hashStr(w.player.love.who ?? ""), 29) * 14) * (0.55 + tat / 42));

// ---- the way there -----------------------------------------------------------------------------------------------------------------------
export type Meeting = "tanisma" | "isteme" | "nisan" | "kina" | "dugun";
export const MEETINGS: Record<Meeting, { name: string; label: string; cost: number; at: number }> = {
  tanisma: { name: "Aileler tanışıyor", label: "Masaya otur", cost: 180, at: hm(19) },
  isteme: { name: "İsteme", label: "İçeri gir", cost: 120, at: hm(20) },
  nisan: { name: "Nişan", label: "Yüzükleri tak", cost: 900, at: hm(19, 30) },
  kina: { name: "Kına gecesi", label: "Kınaya gir", cost: 650, at: hm(20) },
  dugun: { name: "Düğün", label: "Düğününe gir", cost: 0, at: hm(18, 30) },
};
/** Where it is: the restaurant on the quay, their door, the registry, the street, or the boat that takes everybody across. */
export function placeOf(w: World, k: Meeting): { x: number; y: number; name: string } {
  const p = w.player,
    door = (id: string): { x: number; y: number } => {
      const [x, y] = buildingById(id).door!.out;
      return { x: x + 0.5, y: y + 0.5 };
    };
  if (k === "tanisma" || k === "nisan") return { ...door("lokanta"), name: "Rıhtım Lokantası" };
  // they come to a daughter's door, and a son goes to theirs
  if (k === "isteme" && asked(w)) return { ...door(homeOfTier(p.home.tier)), name: "Senin evin" };
  if (k === "isteme" || k === "kina") {
    const n = other(w),
      b = n ? buildingById(n.home) : undefined;
    return b?.door ? { ...door(n!.home), name: `${genitive(n!.title)} kapısı` } : { ...door("marti"), name: "Kız evi" };
  }
  const hall = p.love.plan?.hall ?? "belediye";
  if (hall === "sokak") return { ...door(homeOfTier(p.home.tier)), name: "Senin sokağın" };
  if (hall === "belediye") return { x: 98.5, y: 9.5, name: "Nikâh salonu, Selvili Muhtarlığı'nın üstü" };
  return { x: 25.5, y: 28.5, name: "İskele, düğün vapuru" };
}
/** Whether it is the player who is asked for: then the kitchen is theirs, and the coffee. */
const asked = (w: World): boolean => w.player.bio.sex === "k";
const bankOf = (w: World, k: Meeting): Step[] => STEPS[k === "isteme" && asked(w) ? "gelen" : k];
/** Why something cannot be arranged just now, or "". */
export function meetWhy(w: World, k: Meeting): string {
  const q = planOf(w),
    m = minuteOf(w);
  if (!q) return "Önce nişanlanmak gerekir.";
  if (q.on) return `${MEETINGS[q.on.k].name}: ${dateText(q.on.m, false)} ${clockText(q.on.m)}.`;
  if (w.player.family?.visit && k !== "kina") return "";
  if (k === "tanisma") return q.met ? "Tanıştılar." : "";
  if (k === "isteme") return q.asked ? "İstendi, verildi." : !q.met ? "Önce aileler tanışsın." : m < (q.f.dusun ?? 0) ? `"Düşünelim" dediler; ${dateText(q.f.dusun, false)} gününden önce sorma.` : "";
  if (k === "nisan") return q.party ? "Nişan yapıldı." : !q.asked ? "Önce isteme." : q.date ? "Düğünün günü belli; nişan geçti." : "";
  if (k === "kina") return q.henna ? "Kına yakıldı." : !q.date ? "Önce düğünün günü alınsın." : "";
  return !q.asked ? "Önce isteme." : q.date ? "Gün alındı." : "";
}
/** The next day of the week on which such things are done, far enough away, with nothing else in it. */
function dayFor(w: World, k: Meeting, after: number, before = Infinity): number {
  const m = minuteOf(w);
  for (let d = dayOf(m) + after; d < dayOf(m) + after + 60; d++) {
    const at = d * DAY + MEETINGS[k].at,
      dow = dowOf(at);
    if (at > before) break;
    if ((k === "kina" ? true : k === "dugun" ? dow === 5 : dow >= 5) && !clash(w, at) && !clash(w, at + 60)) return at;
  }
  return 0;
}
export function arrange(w: World, k: Exclude<Meeting, "dugun">): string {
  const q = planOf(w),
    why = meetWhy(w, k),
    x = MEETINGS[k];
  if (!q || why) return why;
  const at = k === "kina" ? dayFor(w, k, Math.max(1, dayOf(q.date) - 3 - dayOf(minuteOf(w))), q.date - DAY + hm(4)) : dayFor(w, k, k === "tanisma" ? 3 : 4);
  if (!at) return "Önümüzdeki günlerde boş akşam yok.";
  if (!fromPurse(w, x.cost, "düğün")) return `${x.name} ${tl(x.cost)} tutuyor.`;
  q.on = { k, m: at };
  const f = w.player.family;
  if (k === "tanisma" && f) for (const n of f.kin) if (n.alive) n.rel = clamp(n.rel + 3);
  return `${x.name}: ${dateText(at, false)} ${clockText(at)}, ${placeOf(w, k).name}. ${k === "tanisma" ? "Seninkiler bileti aldı; iki valiz, biri dolma." : k === "isteme" ? (asked(w) ? "Onlar gelecek; fincanlar bugünden sayıldı." : "Çiçek yarın taze alınacak, çikolata bugün saklandı.") : k === "nisan" ? "Yüzükler kurdelede bekliyor." : "Kına ezildi, tepsi süslendi."}`;
}
/** What is chosen, a piece at a time. */
export function choose(w: World, key: PlanKey | "list", id: string): string {
  const q = planOf(w);
  if (!q) return "";
  if (q.date) return "Gün alındı, kaporalar verildi; bundan sonrası düğüncünün.";
  if (key === "list") {
    if (LISTS.some((x) => x.id === id)) q.list = id as Plan["list"];
  } else if (PLAN[key]?.some((x) => x.id === id)) q[key] = id;
  return "";
}
const DOWN = 0.25;
/** The date is taken at the registry, and a quarter of it all is paid down. */
export function takeDate(w: World): string {
  const q = planOf(w);
  if (!q) return "Önce biriyle nişanlanman gerekir.";
  if (q.date) return `Gün alındı: ${dateText(q.date)}, ${clockText(q.date)}.`;
  if (!q.asked) return "Memur başını kaldırdı: \"Aileler haberli mi?\" Önce isteme.";
  if (q.on) return `Önce ${MEETINGS[q.on.k].name.toLocaleLowerCase("tr")}.`;
  const at = dayFor(w, "dugun", 21),
    r = reckon(w, q),
    down = Math.round(r.cost * DOWN);
  if (!at) return "Yakında boş cumartesi yok.";
  if (!fromPurse(w, down, "düğün")) return `Kapora ${tl(down)}; şu an yetmiyor.`;
  q.date = at;
  q.paid = down;
  q.on = { k: "dugun", m: at };
  w.feed.push({ m: minuteOf(w), text: `${w.player.name} ile ${other(w)?.title ?? "nişanlısı"} gün almış: ${dateText(at, false)}.` });
  return `${dateText(at)}, ${clockText(at)}. ${placeOf(w, "dugun").name}. Kapora ${tl(down)}; kalan ${tl(r2(r.cost - down))} o gün.`;
}
/** Before the day there may be a henna night in between. */
export function hennaNight(w: World): string {
  const q = planOf(w);
  if (!q?.date || q.henna || (q.on && q.on.k !== "dugun")) return meetWhy(w, "kina");
  const keep = q.on;
  q.on = null;
  const out = arrange(w, "kina");
  if (!q.on) q.on = keep;
  return out;
}
/** Where the player is wanted for it, when it is nearly time. */
export function weddingCall(w: World): { m: number; x: number; y: number; name: string; label: string } | null {
  const on = w.player.love.stage === 3 ? w.player.love.plan?.on : null;
  return on ? { m: on.m, ...placeOf(w, on.k), label: MEETINGS[on.k].label } : null;
}
export const callNow = (w: World): boolean => {
  const on = w.player.love.stage === 3 ? w.player.love.plan?.on : null,
    m = minuteOf(w);
  return !!on && m >= on.m - 45 && m <= on.m + 60;
};
/** Through the door of it. */
export function attend(w: World): string {
  const p = w.player,
    q = planOf(w),
    m = minuteOf(w);
  if (!q?.on || !callNow(w)) return "";
  const k = q.on.k;
  if (m < q.on.m - 20) return "Erken geldin. İçeride masalar kuruluyor.";
  if (k === "dugun") {
    const r = reckon(w, q),
      rest = r2(r.cost - q.paid);
    if (rest > 0 && !fromPurse(w, rest, "düğün")) {
      // the money is not there: what can be had for what has been paid down
      q.hall = "belediye";
      q.menu = "limonata";
      q.photo = "kuzen";
      q.f.kucuk = 1;
      const left = Math.max(0, r2(reckon(w, q).cost - q.paid));
      fromPurse(w, Math.min(left, r2(p.money + p.fin.bank)), "düğün");
    }
  }
  q.f.sira = 0;
  p.career.at = { k: "aile", id: "dugun", m, what: `${k}:${order(w, k)[0].id}`, step: 0 };
  return "";
}
/** Which moments an evening has, and in what order. */
function order(w: World, k: Meeting): Step[] {
  const l = bankOf(w, k),
    h = Math.floor(hash(w.seed, hashStr(k), 31) * l.length);
  if (k === "tanisma") return [l[h]];
  if (k !== "dugun") return l;
  const by = (id: string): Step => l.find((x) => x.id === id)!;
  return [by("pasta"), by(h % 2 ? "halay" : "kavga"), by("taki")];
}
const stepAt = (w: World): { k: Meeting; x: Step } | null => {
  const [k, id] = (w.player.career.at?.what ?? "").split(":") as [Meeting, string],
    x = STEPS[k] ? bankOf(w, k).find((q) => q.id === id) : undefined;
  return x ? { k, x } : null;
};
/** Whoever is there for the player's side, with the ending the sentence wants: an aunt or an uncle stands in for whoever is not. */
const words = (w: World, t: string): string => {
  const f = w.player.family,
    who = { anne: f && !kinOf(f, "anne").alive ? "teyzen" : "annen", baba: f && !kinOf(f, "baba").alive ? "dayın" : "baban" },
    end = (stem: string, q: string): string => stem + (stem === "annen" || stem === "teyzen" ? { in: "in", e: "e", i: "i" } : { in: "ın", e: "a", i: "ı" })[q as "in"],
    mine = t.replace(/\{(anne|baba)\}(?:'(in|e|i|ya|a)\b)?/g, (_, a: "anne" | "baba", q: string | undefined, at: number) => opening(t, at, q ? end(who[a], q === "ya" || q === "a" ? "e" : q) : who[a]));
  return (f ? said(w, f, mine) : mine).replaceAll("{n}", other(w)?.title ?? "Nişanlın").replaceAll("{kayin}", `${inLaw(w).name} Hanım`);
};
export function stepView(w: World): View | null {
  const s = stepAt(w),
    k = inLaw(w),
    n = other(w);
  if (!s || !n) return null;
  const hers = s.k === "tanisma" || s.x.id === "tuz" || s.x.id === "tuzluk";
  return { k: "aile", title: MEETINGS[s.k].name, who: hers ? { name: `${k.name} Hanım`, look: k.look } : { name: n.title, look: n.look }, text: words(w, s.x.text), ways: open(w, s.x.ways, (t) => words(w, t)) };
}
export function stepAct(w: World, id: string, ok: boolean): string {
  const p = w.player,
    at = p.career.at!,
    q = planOf(w)!,
    s = stepAt(w)!,
    way = s.x.ways[Number(id)],
    f = p.family,
    out = words(w, (ok ? way[2] : way[4]) ?? way[2]);
  for (const x of ((ok ? way[3] : way[5]) ?? "").split(" ")) {
    const v = Number(x.slice(1));
    if (!v) continue;
    if (x[0] === "v") q.view = clamp(q.view + v * 0.6);
    else if (x[0] === "a" && f) for (const n of f.kin) n.rel = n.alive ? clamp(n.rel + v * (n.id === "kardes" ? 0.4 : 0.8)) : n.rel;
    else if (x[0] === "h") p.love.huzur = clamp(p.love.huzur + v);
    else if (x[0] === "m") bump(p, "moral", v);
    else if (x[0] === "i") bump(p, "itibar", v * 0.5);
    else if (x[0] === "e") p.energy = Math.max(4, p.energy + v);
    else if (x[0] === "p") {
      if (v > 0) q.f.zarf = (q.f.zarf ?? 0) + v;
      else fromPurse(w, Math.min(-v, r2(p.money + p.fin.bank)), "düğün");
    }
  }
  const list = order(w, s.k),
    next = list[list.indexOf(s.x) + 1];
  if (next) {
    p.career.at = { ...at, what: `${s.k}:${next.id}`, step: (at.step ?? 0) + 1 };
    return out;
  }
  p.career.at = null;
  return `${out} ${over(w, s.k)}`.trim();
}
/** The evening is over: what has come of it. */
function over(w: World, k: Meeting): string {
  const p = w.player,
    q = planOf(w)!,
    m = minuteOf(w);
  q.on = null;
  if (k === "dugun") return wed(w, q);
  hold(w, "dugun", k === "tanisma" ? 110 : k === "isteme" ? 80 : 150);
  if (k === "tanisma") {
    q.met = m;
    return q.view >= 60 ? "Kalkarken iki aile birbirine saklama kabı verdi. Kaplar geri istenmeyecek." : q.view >= 40 ? "Hesabı iki kişi birden ödemek istedi. Biri kazandı, ikisi de unutmayacak." : "Herkes \"çok memnun oldum\" dedi. Bu cümlenin tonu bir gün mahkemede okunur.";
  }
  if (k === "isteme") {
    if (q.view < 34) {
      q.f.dusun = m + 14 * DAY;
      q.view = clamp(q.view + 12);
      return "\"Düşünelim,\" dediler. Düşünecek bir şey yoktu; düşündürecek bir şey vardı.";
    }
    q.asked = m;
    bump(p, "moral", 6);
    w.feed.push({ m, text: `${p.name} ile ${other(w)?.title ?? "nişanlısı"} için söz kesilmiş. Çikolata iki kutuymuş.` });
    return asked(w) ? "Verildin. Salonda aynı anda altı kişi ağladı, biri nezleydi. Artık gün alınabilir." : "Verdiler. Salonda aynı anda altı kişi ağladı, biri nezleydi. Artık gün alınabilir.";
  }
  if (k === "nisan") {
    q.party = m;
    const got = Math.round(reckon(w, { ...q, list: "yakin" }).here.reduce((s, n) => s + take(n, pinned(n, 8) * 0.5), 0));
    p.fin.bank = r2(p.fin.bank + got);
    if (got) watch.purse?.("takı", got);
    bump(p, "itibar", 1);
    return got ? `Tepsiye ${tl(got)} düştü. Tepsi geri istendi, içi istenmedi.` : "Tepsi boş kaldı ama çok güzeldi.";
  }
  q.henna = m;
  q.on = q.date ? { k: "dugun", m: q.date } : null;
  bump(p, "moral", 4);
  return "Avuçlar kırmızı, gözler de. Sabaha ikisi de geçer.";
}
const take = (n: Npc, sum: number): number => {
  const by = Math.min(Math.max(0, n.money), Math.round(sum));
  n.money -= by;
  return by;
};
/** The day itself: whoever was there, whoever was not, what was pinned on, and two people going home. */
function wed(w: World, q: Plan): string {
  const p = w.player,
    l = p.love,
    r = reckon(w, q),
    m = minuteOf(w),
    n = other(w)!,
    near = r.here.reduce((s, x) => s + take(x, pinned(x, r.tat)), 0),
    kin = kinGifts(w, r.mine + r.theirs, r.tat),
    all = near + kin + (q.f.zarf ?? 0),
    gold = all * 0.4,
    grams = r2(gold / priceOf(w.eco, "altin")),
    cash = Math.round(all - gold);
  p.fin.altin = r2(p.fin.altin + grams);
  p.money = r2(p.money + cash);
  watch.purse?.("takı", cash);
  for (const x of r.here) {
    remember(w, x, "dugun", 2);
    x.rel.player = Math.min(100, (x.rel.player ?? 0) + 2);
  }
  for (const x of r.missing) {
    remember(w, x, "cagrilmadi", -2);
    x.rel.player = Math.max(-100, (x.rel.player ?? 0) - 6);
  }
  if (r.missing.length) rumour(w, "ev", "sen", `${p.name} düğününe ${r.missing[0].title} çağrılmamış. "Unutmuştur" diyen de var, unutmayan da.`, -2, [r.missing[0].id]);
  marry(w, n, m, 66 + Math.min(16, r.tat / 2) + (q.view - 50) / 5);
  l.es!.f.kayin = Math.round(q.view);
  bump(p, "itibar", Math.min(6, 0.5 + r.tat / 6.5));
  bump(p, "taninirlik", Math.min(4, r.heads / 60));
  bump(p, "moral", 15);
  w.feed.push({ m, text: `${p.name} ile ${n.title} evlendi. ${r.heads} kişi vardı${r.over ? `, ${r.over} kişi ayakta` : ""}; ${choice("music", q.music).name.toLocaleLowerCase("tr")} gece yarısına kadar susmadı.` });
  hold(w, "dugun", 300);
  return `${r.heads} kişi${r.over ? `, ${r.over} kişi ayakta` : ""}. Takı: ${tl(cash)} zarf, ${String(grams).replace(".", ",")} gram altın.${q.f.kucuk ? " Kalan para yetmedi; salon belediyeye, pilav kurabiyeye döndü. Kimse bir şey demedi, herkes gördü." : ""}${r.missing.length ? ` Çağrılmayan ${r.missing.length} kişi fotoğrafları tek tek inceledi.` : ""} Artık ${n.title} ile evlisiniz.`;
}
/** Whatever the day was like, this is what being married means here. */
export function marry(w: World, n: Npc, m: number, peace: number): void {
  const p = w.player,
    l = p.love;
  l.stage = 4;
  l.since = m;
  l.huzur = clamp(peace);
  l.worth = netWorth(w);
  l.plan = null;
  l.es = newSpouse(w, n, m);
  if (semtiOf(n) !== evSemti(w)) esle(w, n, evSemti(w)); // whoever lived elsewhere comes over with their boxes
  n.home = homeOfTier(p.home.tier);
  n.rel.player = Math.max(n.rel.player ?? 0, 85);
}
/** Married at a counter: whoever was not told finds out. */
export function eloped(w: World): string {
  const p = w.player,
    f = p.family,
    q = p.love.plan;
  if (!f || q?.met) return "";
  for (const k of f.kin) if (k.alive) k.rel = clamp(k.rel - (k.id === "kardes" ? 5 : 14));
  text(w, "memleket", "Evlenmişsin. Fotoğrafı komşu gösterdi. Mutlu ol, başka bir şey demiyorum. Bir şey de diyecektim, demiyorum");
  return " Memlekettekiler komşudan öğrenecek; ara.";
}
export function weddingMinute(w: World, m: number): void {
  const p = w.player,
    l = p.love;
  if (l.stage !== 3) {
    if (l.plan && l.stage !== 4) l.plan = null;
    return;
  }
  const q = planOf(w);
  if (!q) return;
  const on = q.on;
  if (on && m > on.m + 60 && !p.career.at) {
    // two families, one empty chair
    const paid = q.paid;
    q.view = clamp(q.view - (on.k === "dugun" ? 40 : 26));
    l.huzur = clamp(l.huzur - 12);
    const n = other(w);
    if (n) n.rel.player = clamp((n.rel.player ?? 0) - 10);
    q.on = on.k === "kina" && q.date > m ? { k: "dugun", m: q.date } : null;
    if (on.k === "dugun") {
      q.date = 0;
      q.paid = 0;
      bump(p, "itibar", -4);
      rumour(w, "ev", "sen", `${p.name} kendi düğününe gitmemiş. Pasta kesilmiş, kılıç bir süre havada durmuş.`, -6);
    }
    w.toast = { text: on.k === "dugun" ? `Düğün sensiz bitti. ${tl(paid)} kapora yandı, orkestra yine de çaldı.` : `${MEETINGS[on.k].name}: iki aile, bir boş sandalye. Senin sandalyen.`, tick: w.tick };
  }
  if (todOf(m) === hm(20) && !q.met && !q.on && dayOf(m) - dayOf(l.since) === 30 && l.who) text(w, l.who, "Annem soruyor. Ben de soruyorum aslında. Ailelerimiz ne zaman tanışacak?", { kind: "ozlem" });
  if (on?.k === "dugun" && m === on.m - DAY) w.toast = { text: "Yarın düğün. Kravat, yüzük, kimlik, cesaret. Üçü çekmecede.", tick: w.tick };
}

// ---- in Warsaw ------------------------------------------------------------------------------------------------------------------------------------------------------
/** The top floor of the office for foreigners, for whoever lives there and has somebody: a ring by the door, a paper, a month, and a yes. */
export function nikahGrup(w: World): Group[] {
  const p = w.player, l = p.love, m = minuteOf(w), n = other(w), gun = p.ucus?.nikah ?? 0, harc = zl(NIKAH.harc, m);
  if (l.stage === 4) return weseleGrup(w);
  if (!n || (l.stage !== 2 && l.stage !== 3) || ulkesi(evSemti(w)) !== "pl") return [];
  const parasiz = (v: number): { off?: string } => (able(p) < v ? { off: "yetmiyor" } : {});
  if (l.stage === 2) return p.inv.yuzuk ? [] : [{ title: NIKAH.baslik, note: NIKAH.yuzuk, actions: [{ id: "nk:yuzuk", label: `${NIKAH.yuzukDugme} · ${tl(RING)}`, ...parasiz(RING) }] }];
  return [gun ? { title: NIKAH.baslik, pic: "nikah", note: gun > m ? NIKAH.not : NIKAH.hazir, actions: [{ id: "nk:evet", label: NIKAH.evet, ...(gun > m ? { off: `${dateText(gun - DAY, false)} gününden sonra` } : {}) }] }
    : { title: NIKAH.baslik, pic: "nikah", note: NIKAH.not, actions: [{ id: "nk:beyan", label: `${NIKAH.beyan} · ${tl(harc)}`, ...parasiz(harc) }] }];
}
export function nikahAl(w: World, id: string): string {
  const p = w.player, m = minuteOf(w), n = other(w)!, u = (p.ucus ??= {});
  if (id[0] === "w") return weseleTut(w, Number(id[1]));
  if (id === "yuzuk") {
    if (!fromPurse(w, RING, "aile")) return "Yetmiyor.";
    p.inv.yuzuk = 1;
    return NIKAH.yuzukAldin;
  }
  if (id === "beyan") {
    if (!fromPurse(w, zl(NIKAH.harc, m), "aile")) return "Yetmiyor.";
    u.nikah = (dayOf(m) + NIKAH.gun) * DAY;
    return NIKAH.verdin.replace("{t}", dateText(u.nikah, false));
  }
  delete u.nikah;
  const haber = yurdu(w) === "pl" ? "" : eloped(w);
  if (yurdu(w) === "pl" && p.family?.kin.some((k) => k.alive)) {
    for (const k of p.family.kin) if (k.alive) k.rel = clamp(k.rel + 6);
    text(w, "memleket", NIKAH.geldiler);
  }
  marry(w, n, m, 80);
  bump(p, "itibar", 0.5);
  bump(p, "moral", 15);
  w.feed.push({ m, text: NIKAH.haber.replace("{p}", p.name).replace("{n}", n.title) });
  hold(w, "dugun", 60);
  return NIKAH.oldu.replace("{n}", n.title) + haber;
}
