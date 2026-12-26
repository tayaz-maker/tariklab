// A job that is thought over beforehand: looked at three times, with the right people and the right coat, one night when it is worth it; and
// the other kind, a till in broad daylight, which is over in a minute and remembered for a year. Inside, one thing happens after another and
// each is answered; everything that goes wrong is heard, and everything takes time. What has been looked at beforehand is one thing less that
// can go wrong. Whoever is heard is followed (sim/crime/chase.ts); what is in the bag is only theirs once nobody is behind them. What is told on the
// way is in world/crime/capers.ts. It comes after the first screen (core/late.ts).
import type { Capers, Hand, Npc, World } from "../../core/types.ts";
import { DAY, dateOf, dateText, dayOf, dowOf, hm, inWindow, minuteOf, todOf } from "../../core/time.ts";
import { r2, tl } from "../../core/money.ts";
import { hash, hashStr, rnd2 } from "../../core/rng.ts";
import { genitive } from "../../core/suffix.ts";
import { BOX, CROWD, DECK, DOOR, ENDS, EXTRA, GREED, KASA, KIT, NATURE, OWN_BEAT, STYLES, TARGETS, WAYOUT, type Beat, type Fact, type Nature, type Style, type Turn } from "../../world/crime/capers.ts";
import { venueAt } from "../../world/district.ts";
import type { View as Moment, WayOut } from "../work/career.ts";
import { pursue } from "./chase.ts";
import { fit, handOf } from "./crew.ts";
import { atWork } from "../player.ts";
import { record, witnesses } from "./crime.ts";
import type { Action, Group, View } from "../money/finance.ts";
import { rumour } from "../people/gossip.ts";
import { remember } from "../people/memory.ts";
import { say, visible } from "../people/npc.ts";
import { train } from "../rpg.ts";
import { panik } from "../people/sokak.ts";
import { pencerede } from "../people/kopek.ts";
import { bump } from "../stats.ts";
import { chanceOf } from "../people/story.ts";
import { armed, has, hold } from "../body/vice.ts";
import { described } from "../body/wear.ts";
import { hush, pocket } from "./shade.ts";
import { inChair } from "./nizam.ts";

const clamp = (v: number, a: number, b: number): number => Math.max(a, Math.min(b, v));
const one = <T>(w: World, l: readonly T[]): T => l[Math.floor(rnd2(w) * l.length)];
export const CAPER = new Set(["masa"]);
export const emptyCapers = (): Capers => ({ plan: null, now: null, sack: null, done: {}, last: -1e9, talk: null, news: null });
export const capersOf = (w: World): Capers => (w.player.isler ??= emptyCapers());
/** Days until anything can be thought of again, until the same place is worth it, and until a shop forgets a face. */
export const REST = 21;
export const AGAIN = 120;
export const GRUDGE = 90;
/** One has to be somebody before anybody sits down at that table. */
export const NAME = 12;
/** What there is more of for whoever comes while the lights are still on. */
export const LOUD = 1.4;
const HANDS = 2,
  SHARE = 0.17;
const LOOK: Record<Fact, [number, number]> = { giris: [hm(10), hm(17)], icerisi: [hm(18), hm(20, 30)], saat: [hm(23), hm(3)] };
const HOURS: Record<Style, [number, number]> = { sessiz: [0, hm(4, 30)], kilik: [hm(10), hm(17)], sert: [hm(18, 30), hm(21)] };
const STAY: Record<Style, number> = { sessiz: 330, kilik: 300, sert: 120 };

/** Whether this is the night it is full. */
export function goodNight(k: string, m: number): boolean {
  const day = dayOf(m) - (todOf(m) < hm(5) ? 1 : 0),
    d = dateOf(day * DAY).d;
  return k === "pasaj" ? d === 5 || d === 6 : k === "galeri" ? dowOf(day * DAY) === 6 : dowOf(day * DAY) === 3;
}
const near = (w: World, k: string, r = 3.2): boolean => Math.hypot(w.player.x - TARGETS[k].door[0], w.player.y - TARGETS[k].door[1]) < r;
/** Hands that would come: on their feet, and not of the kind that would not. */
export const willing = (w: World): Hand[] => w.player.crew.hands.filter((h) => fit(h, minuteOf(w)) && !["mahmut", "yusuf"].includes(h.id));
const nameOfHand = (w: World, id: string): string => w.npcs.find((n) => n.id === id)?.title ?? "Biri";
/** A van of one's own by the kerb is as good as a hired one. */
const ownVan = (w: World, k: string): boolean => w.player.cars.some((c) => c.k === "panelvan" && !c.towed && Math.hypot(c.x - TARGETS[k].door[0], c.y - TARGETS[k].door[1]) < 12);

// ---- at the table ----------------------------------------------------------------------------------------------------------------------------------
/** How ready one is, out of a hundred. */
export function prep(w: World): number {
  const q = capersOf(w).plan;
  if (!q) return 0;
  return Math.round(clamp(q.facts.length * 18 + (q.style ? 10 : 0) + q.kit.length * 8 + q.hands.length * 9 + Math.min(20, w.player.rpg.attr[q.style ? STYLES[q.style as Style].attr : "sokak"] * 2.4) - q.seen * 4, 0, 100));
}
/** What one still lacks for going in that way. */
export function lacksFor(w: World, s: Style): string {
  const p = w.player,
    q = capersOf(w).plan;
  if (s === "sessiz") return has(p, "levye") ? "" : "levye yok";
  if (s === "kilik") return q?.kit.includes("yelek") ? "" : "yelek yok";
  return armed(p) ? "" : "elinde bir şey yok";
}
export function tableView(w: World): View {
  const p = w.player,
    m = minuteOf(w),
    c = capersOf(w),
    q = c.plan,
    head = { title: "Yemek masası", sub: "Tuzluk bina, çatal kapı, limon Komiser Kenan. Plan sofrada yapılır, kırıntısı sofrada kalır." };
  if (!q) {
    const cold = c.last + REST - dayOf(m);
    return {
      ...head, lines: [["Racon", `${Math.round(p.law.racon)}/100`], ["Yanındakiler", willing(w).length ? willing(w).map((h) => nameOfHand(w, h.id)).join(", ") : "yok"]],
      closed: p.law.racon < NAME ? `Bu masaya adı duyulmuş olan oturur (racon ${NAME}).` : cold > 0 ? `Ortalık sıcak. ${cold} gün daha kimse bu masada tuz istemesin.` : undefined,
      groups: p.law.racon < NAME || cold > 0 ? [] : [{ title: "Hangisi?", note: "Birini seç; önce bakılır, sonra konuşulur, en son gidilir. Bakmadan giden kör gider.", actions: Object.entries(TARGETS).map(([id, t]) => {
        const left = (c.done[id] ?? -1e9) + AGAIN - dayOf(m);
        return { id: `sec:${id}`, label: t.name, not: `${t.at}. ${t.not}`, off: left > 0 ? `yeni kilit, yeni bekçi · ${left} gün` : undefined };
      }) }],
    };
  }
  const t = TARGETS[q.k],
    knows = (f: Fact): boolean => q.facts.includes(f),
    s = q.style as Style | "",
    groups: Group[] = [
      { title: `Keşif · ${q.facts.length}/3`, note: `${t.at}. Kapının önünde dur, etrafa bak. Her seferinde başka bir şey görülür; aynı montla üçüncü kez görülen de sen olursun.`, lines: (["giris", "icerisi", "saat"] as Fact[]).map((f): [string, string] => [t.look[f].when.replace(/^./, (x) => x.toLocaleUpperCase("tr")), knows(f) ? t.look[f].text : "bakılmadı"]), actions: [] },
      { title: "Nasıl?", actions: (Object.keys(STYLES) as Style[]).map((id) => ({ id: `yol:${id}`, label: `${STYLES[id].name}${s === id ? " ✓" : ""}`, not: `${STYLES[id].not} ${STYLES[id].when.replace(/^./, (x) => x.toLocaleUpperCase("tr"))}.`, off: s === id ? "seçili" : undefined })) },
      { title: `Yanında kim? · ${q.hands.length}/${HANDS}`, note: willing(w).length ? `Her biri kasadan yüzde ${Math.round(SHARE * 100)} alır, sessizliği de o fiyata dahildir.` : "Yalnızsın. Yalnızın sırrı da payı da kendine kalır; tayfası olan buraya adam yazar.", actions: willing(w).map((h) => ({ id: `el:${h.id}`, label: `${nameOfHand(w, h.id)}${q.hands.includes(h.id) ? " ✓" : ""}`, not: h.sadik >= 60 ? "sağlam" : h.sadik >= 35 ? "işini yapar" : "çenesi gevşek", off: !q.hands.includes(h.id) && q.hands.length >= HANDS ? "iki kişi yeter" : undefined })) },
      { title: "Bir gecelik", note: "Her biri başka yerden alınır; sofrada satılmaz.", lines: Object.entries(KIT).map(([id, x]): [string, string] => [x.name, q.kit.includes(id) ? "hazır" : id === "minibus" && ownVan(w, q.k) ? "kendi panelvanın kapıda" : `${tl(x.price)} · ${{ giyim: "Değirmen Giyim", keten: "arka kapı", kaporta: "Tulumba Kaporta" }[x.svc]}`]), actions: [] },
      { title: "Sofra", actions: [{ id: "bozul", label: "Vazgeç, sofrayı kaldır" }] },
    ];
  return { ...head, lines: [["Tuzluk", t.name], ["Dolu gece", knows("saat") || knows("icerisi") ? t.best : "bilmiyorsun; bakan bilir"], ["Hazırlık", `%${prep(w)}`], ...(s ? ([["Gidilecek saat", STYLES[s].when], ["Eksik", lacksFor(w, s) || "yok"]] as [string, string][]) : [])], groups };
}
export function tableAct(w: World, id: string): string {
  const p = w.player,
    c = capersOf(w),
    m = minuteOf(w),
    [verb, k] = id.split(":");
  if (verb === "sec") {
    if (c.plan || p.law.racon < NAME || c.last + REST > dayOf(m) || !TARGETS[k] || (c.done[k] ?? -1e9) + AGAIN > dayOf(m)) return "Bu gece olmaz.";
    c.plan = { k, since: dayOf(m), facts: [], kit: [], hands: [], style: "", seen: 0, worn: "", day: -1 };
    return `Tuzluğu masanın ortasına koydun: ${TARGETS[k].name}. Sofrada bir an kimse tuz istemedi.`;
  }
  const q = c.plan;
  if (!q) return "Sofra boş.";
  if (verb === "bozul") {
    c.plan = null;
    return "Tuzluğu yerine koydun. Hiç kalkmamış gibi durdu.";
  }
  if (verb === "yol" && STYLES[k as Style]) {
    q.style = k;
    return `${STYLES[k as Style].name}. ${STYLES[k as Style].not}`;
  }
  if (verb === "el") {
    if (q.hands.includes(k)) {
      q.hands = q.hands.filter((x) => x !== k);
      return `${nameOfHand(w, k)} çatalını topladı, kalktı.`;
    }
    if (q.hands.length >= HANDS || !willing(w).some((h) => h.id === k)) return "O bu sofraya oturmaz.";
    q.hands.push(k);
    return `${nameOfHand(w, k)} sandalyesini çekti. "Ben neyim?" dedi. "Kaşık," dedin. Memnun oldu.`;
  }
  return "";
}
/** What is to be had at an ordinary counter once there is a plan. */
export function kitFor(w: World, svc: string): Action[] {
  const q = w.player.isler?.plan;
  return q ? Object.entries(KIT).filter(([id, x]) => x.svc === svc && !q.kit.includes(id)).map(([id, x]) => ({ id: `alet:${id}`, label: `${x.label} · ${tl(x.price)}`, not: x.not })) : [];
}
export function buyKit(w: World, id: string): string {
  const q = capersOf(w).plan,
    x = KIT[id];
  if (!q || !x || q.kit.includes(id)) return "";
  if (!hush(w, x.price, "alet")) return `${x.name} ${tl(x.price)}.`;
  q.kit.push(id);
  return x.al;
}

// ---- looking ---------------------------------------------------------------------------------------------------------------------------------------
/** What there is to be seen at the door of the place just now, if anything. */
export function lookNow(w: World): Fact | null {
  const q = w.player.isler?.plan;
  if (!q || !near(w, q.k) || w.chase || w.player.on !== null) return null;
  const tod = todOf(minuteOf(w));
  return (Object.keys(LOOK) as Fact[]).find((f) => !q.facts.includes(f) && inWindow(tod, ...LOOK[f])) ?? null;
}
export function lookAround(w: World): string {
  const p = w.player,
    q = p.isler?.plan,
    f = lookNow(w);
  if (!q || !f) return "";
  const m = minuteOf(w),
    coat = described(p),
    ok = rnd2(w) < chanceOf(p, { attr: "zihin", diff: 3 }) + 0.1;
  if (q.worn === coat && q.day >= 0) q.seen++;
  if (!ok) q.seen++;
  q.worn = coat;
  q.day = dayOf(m);
  q.facts.push(f);
  train(w, "zihin", ok ? 6 : 3);
  p.house.laf = `${TARGETS[q.k].look[f].text}${ok ? "" : ` 🎲 Zihin: tutmadı; bunu öğrenirken biri de seni öğrendi.`}${q.seen >= 2 ? " Simitçi sana başıyla selam verdi: üçüncü gelişin, aynı mont." : ""}`;
  hold(w, "kesif", 25);
  return "";
}

// ---- inside ----------------------------------------------------------------------------------------------------------------------------------------
/** Whether one stands before the right door at the right hour with what it takes. */
export function readyNow(w: World): Style | null {
  const q = w.player.isler?.plan;
  if (!q?.style || !near(w, q.k) || w.chase || w.player.career.at || w.player.on !== null) return null;
  const s = q.style as Style;
  return inWindow(todOf(minuteOf(w)), ...HOURS[s]) && !lacksFor(w, s) ? s : null;
}
const ALL = (): Beat[] => [...Object.values(DOOR).flat(), ...Object.values(DECK).flat(), ...Object.values(BOX), ...Object.values(OWN_BEAT), GREED, ...Object.values(NATURE).flat(), ...CROWD, ...EXTRA, ...WAYOUT];
let book: Map<string, Beat> | null = null;
const beatOf = (id: string): Beat => (book ??= new Map(ALL().map((b) => [b.id, b]))).get(id)!;
export function begin(w: World): string {
  const p = w.player,
    c = capersOf(w),
    q = c.plan,
    s = readyNow(w);
  if (!q || !s) return "";
  const m = minuteOf(w),
    hands = q.hands.filter((id) => willing(w).some((h) => h.id === id)),
    kit = ownVan(w, q.k) ? [...new Set([...q.kit, "minibus"])] : q.kit,
    pool = DECK[s].filter((b) => !b.el || hands.length),
    a = one(w, pool),
    b = one(w, pool.filter((x) => x !== a)),
    deck = [one(w, DOOR[s]).id, a.id, BOX[s].id, OWN_BEAT[q.k].id, b.id, GREED.id];
  p.mx = p.my = 0;
  c.now = { k: q.k, style: s, m, sec: 0, limit: STAY[s] + (q.facts.includes("saat") ? 150 : 0), noise: (s === "sert" ? 26 : s === "kilik" ? 6 : 0) + (3 - q.facts.length) * 7, bag: 0, trace: q.seen + (s === "sert" ? 2 : s === "kilik" ? 1 : 0), deck, facts: q.facts, kit, hands, good: goodNight(q.k, m) };
  p.career.at = { k: "isbasi", id: q.k, m, step: 0, what: deck[0] };
  p.done.buyukis = (p.done.buyukis ?? 0) + 1;
  // whoever lies at the corner of a night
  const dog = pencerede(w, p.x, p.y);
  if (dog) {
    c.now!.noise = clamp(c.now!.noise + dog.v, 0, 95);
    w.toast = { text: dog.t, tick: w.tick };
  }
  return "";
}
/** How whoever stands behind that counter would take it: always the same for the same person. */
export function natureOf(w: World, n: Npc): Nature {
  const list = Object.keys(NATURE).filter((k) => k !== "tanir") as Nature[];
  if ((n.rel.player ?? 0) >= 25 || (w.player.met[n.id]?.n ?? 0) >= 6) return "tanir";
  return list[Math.floor(hash(w.seed, hashStr(n.id), 71) * list.length)];
}
/** Why the till of this shop is not to be had now. */
export function tillWhy(w: World, n: Npc | null): string {
  if (!n || !atWork(n) || !n.job?.sells?.length) return "tezgâhı başında bir esnaf yok";
  if (!armed(w.player)) return "elinde bir şey yok";
  if ((capersOf(w).done[n.id] ?? -1e9) + GRUDGE > dayOf(minuteOf(w))) return "bu dükkân seni unutmadı";
  return w.chase ? "peşinde biri var" : "";
}
/** A till, by daylight. */
export function holdUp(w: World, n: Npc | null): string {
  const p = w.player,
    c = capersOf(w);
  if (tillWhy(w, n) || !n) return `Şimdi olmaz: ${tillWhy(w, n)}.`;
  const m = minuteOf(w),
    eyes = witnesses(w, n.id),
    cop = w.npcs.some((q) => q.job?.route === "devriye" && visible(q) && Math.hypot(q.x - p.x, q.y - p.y) < 14),
    deck = [one(w, NATURE[natureOf(w, n)]).id, ...(eyes ? [one(w, CROWD).id] : []), one(w, EXTRA).id, one(w, WAYOUT).id];
  p.mx = p.my = 0;
  w.convo = null;
  c.now = { k: "kasa", style: "sert", m, sec: 0, limit: Math.round((cop ? 38 : 62) + hash(w.seed, hashStr(n.id), dayOf(m)) * 30), noise: 0, bag: 0, trace: 1, deck, facts: [], kit: [], hands: [], who: n.id, eyes };
  c.done[n.id] = dayOf(m);
  p.career.at = { k: "isbasi", id: "kasa", m, step: 0, what: deck[0] };
  p.done.kasa = (p.done.kasa ?? 0) + 1;
  return "";
}
/** How likely a thing is to come off in there, with everything that helps. */
function odds(w: World, t: Turn): number {
  const p = w.player,
    c = p.isler!.now!,
    hand = c.hands.map((id) => handOf(p, id)).filter((h): h is Hand => !!h);
  if (!t[1]) return 1;
  return clamp(chanceOf(p, { attr: t[1][0], diff: t[1][1] }) + c.facts.length * 0.04 + (c.kit.includes("telsiz") && hand.length ? 0.05 : 0) + hand.reduce((s, h) => s + 0.02 + h.usta * 0.004, 0), 0.05, 0.95);
}
const cap = (c: NonNullable<Capers["now"]>): number => (c.k === "kasa" ? 100 : Math.min(100, 62 + (c.kit.includes("minibus") ? 26 : 0) + c.hands.length * 10));
/** What is going on inside, laid out for whoever has to answer it. */
export function caperView(w: World): (Moment & { bars: [string, number, string?][] }) | null {
  const p = w.player,
    at = p.career.at!,
    c = p.isler?.now;
  if (!c) return null;
  const b = beatOf(at.what!),
    n = c.who ? w.npcs.find((q) => q.id === c.who) : undefined,
    hand = c.hands[0] ? w.npcs.find((q) => q.id === c.hands[0]) : undefined,
    put = (s: string): string => s.replaceAll("{t}", n?.title ?? "").replaceAll("{ad}", hand?.title ?? "").replaceAll("{k}", String(c.eyes ?? 0)),
    way = (id: string, t: Turn): WayOut => ({ id, label: put(t[0]), ...(t[1] ? { check: t[1], chance: odds(w, t) } : {}) }),
    t = b.text[Math.floor(hash(c.m, hashStr(b.id)) * b.text.length)];
  return {
    k: "isbasi", title: c.k === "kasa" ? KASA.title : TARGETS[c.k].name, who: n ? { name: n.title, look: n.look } : hand ? { name: hand.title, look: hand.look } : { name: p.name, look: p.look }, text: put(t),
    ways: [...(b.bil && c.facts.includes(b.bil[0]) ? [way("bil", b.bil[1])] : []), ...b.ways.map((x, i) => way(String(i), x)), ...((at.step ?? 0) > 0 && b.id !== GREED.id && !WAYOUT.includes(b) ? [{ id: "cik", label: c.bag > 0 ? "Bu kadarı yeter, çık" : "Vazgeç, çık", far: true }] : [])],
    bars: [c.k === "kasa" ? ["Siren", clamp(c.sec / c.limit, 0, 1), "hot"] : ["Ses", clamp(c.noise / 100, 0, 1), "hot"], ...(c.k === "kasa" ? [] : ([["Süre", clamp(c.sec / c.limit, 0, 1)]] as [string, number][])), ["Çanta", clamp(c.bag / 100, 0, 1), "gold"]],
  };
}
export function caperAct(w: World, id: string): string {
  const p = w.player,
    at = p.career.at!,
    c = p.isler?.now;
  if (!c) {
    p.career.at = null;
    return "";
  }
  const b = beatOf(at.what!),
    turn = id === "bil" ? b.bil?.[1] : id === "cik" ? null : b.ways[Number(id)];
  if (id === "cik") return over(w, "");
  if (!turn || (id === "bil" && !c.facts.includes(b.bil![0]))) return "";
  const ok = rnd2(w) < odds(w, turn),
    n = c.who ? w.npcs.find((q) => q.id === c.who) : undefined,
    hand = c.hands[0] ? w.npcs.find((q) => q.id === c.hands[0]) : undefined,
    said = `${turn[1] ? `🎲 ${ok ? "Tuttu" : "Tutmadı"}. ` : ""}${(ok ? turn[2] : turn[4]!).replaceAll("{t}", n?.title ?? "").replaceAll("{ad}", hand?.title ?? "")}`,
    fx = ok ? turn[3] : turn[5]!,
    quiet = (c.kit.includes("telsiz") && c.hands.length ? 0.8 : 1) * (c.hands.some((h) => handOf(p, h)?.usta ?? 0) ? 0.92 : 1);
  if (turn[1]) train(w, turn[1][0], ok ? 7 : 3);
  let bolt = false;
  for (const q of fx.split(" ")) {
    const v = Number(q.slice(1));
    if (q[0] === "a") c.noise = clamp(c.noise + (v > 0 ? v * quiet : v), 0, 100);
    else if (q[0] === "l") c.bag = clamp(c.bag + v, 0, cap(c));
    else if (q[0] === "s") c.sec = Math.max(0, c.sec + v);
    else if (q[0] === "m") bump(p, "moral", v);
    else if (q[0] === "i") bump(p, "itibar", v * 0.5);
    else if (q[0] === "h") bump(p, "saglik", -v);
    else if (q[0] === "y") {
      c.trace++;
      if (q === "y!") bolt = true;
    } else if (q[0] === "!") bolt = true;
    else if (q[0] === "p") p.money = r2(Math.max(0, p.money + v));
    else if (q[0] === "x") {
      c.bag = 0;
      c.deck = [];
      return over(w, said, false);
    }
  }
  // whoever stays too long is heard, whatever they do
  if (c.sec > c.limit) c.noise = c.k === "kasa" ? 100 : clamp(c.noise + 9, 0, 100);
  if (c.noise >= 100) return over(w, said);
  at.step = (at.step ?? 0) + 1;
  if (at.step >= c.deck.length) return over(w, said, bolt);
  at.what = c.deck[at.step];
  return said;
}
/** Out of the door: with what is in the bag, and with whoever has heard it. */
function over(w: World, said: string, bolt = false): string {
  const p = w.player,
    all = capersOf(w),
    c = all.now!,
    m = minuteOf(w),
    day = dayOf(m);
  p.career.at = null;
  all.now = null;
  if (c.k === "kasa") return outOfShop(w, c, said, bolt);
  const t = TARGETS[c.k],
    // at closing time the safe is not shut yet, and the day's own takings lie beside it
    full = t.pay[c.good ? 0 : 1] * (0.86 + 0.28 * hash(w.seed, hashStr(c.k), day)) * (c.style === "sert" ? LOUD : 1),
    v = Math.round((full * c.bag) / 100 / 5) * 5;
  all.plan = null;
  all.last = day;
  all.done[c.k] = day;
  all.sack = v > 0 ? { v, k: c.k, hands: c.hands } : null;
  // the rest of the night is somebody else's: nobody at home when it was thought over well
  const heard = (c.noise >= 100 ? 1 : c.noise >= 60 ? 0.75 : c.noise >= 36 ? 0.3 : c.style === "sert" ? 0.5 : 0.05) * (inChair(w, "sofor") ? 0.75 : 1),
    words = c.noise >= 100 ? one(w, ENDS.alarm) : !v ? one(w, ENDS.bos) : c.noise >= 36 ? one(w, ENDS.gurultu) : one(w, ENDS.sessiz);
  if (t.from === "polis") {
    record(w, "nitelikli", clamp(0.1 + c.trace * 0.07 + (3 - c.facts.length) * 0.07 + (c.noise >= 60 ? 0.12 : 0) + (v ? 0 : -0.05), 0.08, 0.85), 12 + c.noise / 6);
    if (v) all.news = { m: (day + (todOf(m) >= hm(7) ? 1 : 0)) * DAY + hm(8, 20), text: one(w, t.sabah) };
  } else {
    // he does not ring the police; he has a longer memory than they have
    w.rivals.bulut.kin = clamp(w.rivals.bulut.kin + (c.style === "sert" ? 40 : 22) + c.trace * 5, 0, 100);
    if (v) all.news = { m: (day + (todOf(m) >= hm(7) ? 1 : 0)) * DAY + hm(8, 20), text: one(w, t.sabah) };
    if (c.noise >= 60 && all.sack) {
      all.sack.v = Math.round(all.sack.v / 2 / 5) * 5;
      bump(p, "saglik", -10);
      const got = settle(w, true);
      return `${said} ${words} Ferdi'nin iki adamı arkandan geldi; yarısı yolda döküldü, biraz da sen. ${got}`.trim();
    }
  }
  if (c.hands.length) all.talk = { ids: c.hands, until: day + 40, k: "nitelikli" };
  bump(p, "maneviyat", -3);
  p.law.racon = clamp(p.law.racon + (v ? (c.style === "sert" ? 9 : 5) : 1), 0, 100);
  if (t.from === "polis" && rnd2(w) < heard && pursue(w, "is", c.noise >= 100)) return `${said} ${words}`.trim();
  return `${said} ${words} ${settle(w, true)}`.trim();
}
function outOfShop(w: World, c: NonNullable<Capers["now"]>, said: string, bolt: boolean): string {
  const p = w.player,
    all = capersOf(w),
    n = w.npcs.find((q) => q.id === c.who)!,
    m = minuteOf(w),
    // the till, a little over what one would think, and what the keeper has on them
    till = 240 + hash(w.seed, hashStr(n.id), dayOf(m) + 5) * 620,
    own = Math.min(n.money * 0.5, 260),
    v = Math.round((((till + own) * c.bag) / 100) / 5) * 5;
  if (v > 0) n.money = r2(Math.max(0, n.money - (own * c.bag) / 100));
  const near2 = c.sec >= c.limit,
    seen = c.trace + (c.eyes ? 1 : 0);
  if (v > 0 || c.sec > 10) {
    remember(w, n, "gasp", -10);
    n.rel.player = clamp((n.rel.player ?? 0) - 80, -100, 100);
    rumour(w, "gasp", "sen", `${genitive(n.title)} dükkânını güpegündüz soyan ${p.name} diyorlar.`, seen >= 3 ? -10 : -6);
    record(w, "gasp", clamp(0.42 + seen * 0.09, 0.3, 0.95), 30);
    panik(w, p.x, p.y, 9, n.id);
    bump(p, "itibar", -9);
    bump(p, "maneviyat", -3);
    p.law.racon = clamp(p.law.racon + 3.5, 0, 100);
    all.news = { m: m + 95, text: one(w, KASA.sabah).replaceAll("{t}", n.title) };
  }
  all.sack = v > 0 ? { v, k: "kasa", hands: [], who: n.id } : null;
  const out = near2 ? one(w, KASA.siren) : v ? one(w, KASA.kapanis) : KASA.bos;
  if (near2 || bolt || rnd2(w) < clamp(c.sec / c.limit - 0.25, 0.08, 0.8)) if (v > 0 || near2) {
    if (venueAt(p.x, p.y)) stepOut(w);
    if (pursue(w, "soygun", near2)) return `${said} ${out}`.trim();
  }
  return `${said} ${out} ${settle(w, true)}`.trim();
}
/** Before the door of whatever room one is in. */
function stepOut(w: World): void {
  const p = w.player,
    v = venueAt(p.x, p.y);
  if (!v?.door) return;
  p.x = v.door.out[0] + 0.5;
  p.y = v.door.out[1] + 0.5;
}

// ---- afterwards ------------------------------------------------------------------------------------------------------------------------------------
/** What was in the bag, once it is known whose it is. */
export function settle(w: World, kept: boolean): string {
  const p = w.player,
    all = p.isler,
    s = all?.sack;
  if (!all || !s) return "";
  all.sack = null;
  if (!kept) {
    for (const id of s.hands) {
      const h = handOf(p, id);
      if (h) {
        h.out = minuteOf(w) + 20 * DAY;
        h.why = "icerde";
        h.sadik = clamp(h.sadik - 6, 0, 100);
      }
    }
    if (s.who) {
      const n = w.npcs.find((q) => q.id === s.who);
      if (n) n.money = r2(n.money + s.v * 0.3);
    }
    return ENDS.elkondu;
  }
  const hands = s.hands.map((id) => handOf(p, id)).filter((h): h is Hand => !!h),
    each = Math.round((s.v * SHARE) / 5) * 5,
    mine = s.v - each * hands.length;
  for (const h of hands) {
    h.sadik = clamp(h.sadik + 5, 0, 100);
    h.usta = Math.min(10, h.usta + 0.5);
  }
  const where = pocket(w, mine);
  p.done.isparasi = (p.done.isparasi ?? 0) + mine;
  return `${hands.length ? `${ENDS.pay.replace("{ad}", hands.map((h) => nameOfHand(w, h.id)).join(" ve ")).replace("{tl}", tl(each))} ` : ""}Sana kalan: ${tl(mine)}${where}.`;
}
/** Once a minute: the talk of the morning after, and whoever was there and cannot keep it to themselves. */
export function caperMinute(w: World, m: number): void {
  const p = w.player,
    all = p.isler;
  if (!all) return;
  if (all.news && m >= all.news.m) {
    say(w, m, all.news.text);
    all.news = null;
  }
  // a plan nobody has looked at for a month is only a dirty table
  if (all.plan && dayOf(m) - Math.max(all.plan.since, all.plan.day) > 30) all.plan = null;
  if (all.now && !p.career.at) all.now = null;
  if (all.talk && todOf(m) === hm(11)) {
    if (dayOf(m) > all.talk.until) all.talk = null;
    else for (const id of all.talk.ids) {
      const h = handOf(p, id),
        loose = h ? Math.max(0, 48 - h.sadik) / 48 : 0.5;
      const c = p.law.charges.find((q) => q.k === all.talk?.k);
      if (c && rnd2(w) < loose * 0.03) {
        c.proof = Math.min(0.92, c.proof + 0.25);
        w.feed.push({ m, text: one(w, ENDS.konustu).replaceAll("{ad}", nameOfHand(w, id)) });
        all.talk = null;
        break;
      }
    }
  }
}
/** When the place is full next, for whoever keeps an agenda: only once it is known. */
export function caperDates(w: World): { id: string; m: number; title: string; note: string }[] {
  const q = w.player.isler?.plan;
  if (!q || !(q.facts.includes("saat") || q.facts.includes("icerisi"))) return [];
  const day = dayOf(minuteOf(w));
  for (let d = day; d < day + 34; d++) if (goodNight(q.k, d * DAY + hm(20))) return [{ id: "sofra", m: d * DAY + (q.style === "kilik" ? hm(12) : hm(23, 30)), title: "Tuzluk", note: `sofradaki; ${dateText(d * DAY, false)} gecesi dolu` }];
  return [];
}
