// Elden: buying and selling second hand. Somebody puts a thing on the telephone; the player goes and looks at it, sees
// what is wrong with it or does not, talks the price down or does not, carries it home, puts it right, puts it up again
// and hands it to whoever wants it. What is made on it is in the looking, the talking and the mending, and in knowing
// who in the street has been looking for one. The things themselves are in world/money/goods.ts.
import type { Ad, ConvoOpt, Elden, Item, Msg, Npc, World } from "../../core/types.ts";
import { dayOf, dowOf, hm, minuteOf, todOf } from "../../core/time.ts";
import { r2, tl } from "../../core/money.ts";
import { dative, genitive } from "../../core/suffix.ts";
import { pick2, rint2, rnd2 } from "../../core/rng.ts";
import { bump, inch } from "../stats.ts";
import { hasPerk, train } from "../rpg.ts";
import { chanceOf, checkLabel, type Check } from "../people/story.ts";
import { visible } from "../people/npc.ts";
import { record } from "../crime/crime.ts";
import { hold } from "../body/vice.ts";
import { atHome } from "../family/house.ts";
import { open, planOn, text } from "../phone.ts";
import { remember } from "../people/memory.ts";
import { rumour } from "../people/gossip.ts";
import { buildingById } from "../../world/district.ts";
import { GOODS, OWN_WHY, RANKS, SHADY } from "../../world/money/goods.ts";

export { emptyElden } from "../bare.ts";
/** What carrying something big home costs without a car, and what the scrap man gives. */
export const PORTER = 25;
export const SCRAP = 0.4;
/** How long a buyer waits for what was promised. */
const WAIT = 26 * 60;
const clamp = (v: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, v));
const r5 = (v: number): number => Math.max(5, Math.round(v / 5) * 5);
const who = (w: World, id: string): Npc | undefined => w.npcs.find((n) => n.id === id);
const low = (s: string): string => s.charAt(0).toLocaleLowerCase("tr") + s.slice(1);
const cap = (s: string): string => s.charAt(0).toLocaleUpperCase("tr") + s.slice(1);

/** What a thing is worth in its present state. */
export const worth = (k: string, cond: number, flaw: boolean): number => GOODS[k].base * (0.3 + (0.7 * cond) / 100) * (flaw ? 0.72 : 1);
export const condWord = (v: number): string => (v >= 82 ? "tertemiz" : v >= 64 ? "az kullanılmış" : v >= 45 ? "idare eder" : "yorgun");
export const rankOf = (e: Elden): (typeof RANKS)[number] => [...RANKS].reverse().find((r) => e.n >= r.at)!;
export const starsOfDealer = (e: Elden): number => (e.stars.length ? e.stars.reduce((s, v) => s + v, 0) / e.stars.length : 3.5);
/** How much can be kept, and how much there is: a big thing takes the room of two. */
export const roomFor = (w: World): number => ([3, 4, 6, 8, 5][w.player.home.tier] ?? 4) + (w.player.biz?.kind === "tezgah" ? 4 : 0);
export const kept = (e: Elden): number => e.items.reduce((s, i) => s + (GOODS[i.k].big ? 2 : 1), 0);
/** The asking price for one of the three ways of selling: quickly, fairly, in hope. */
export const askFor = (i: Item, level: number): number => r5(worth(i.k, i.cond, false) * level);

const roll = (w: World, c: Check): boolean => {
  const ok = rnd2(w) < chanceOf(w.player, c);
  train(w, c.attr, ok ? 6 : 3);
  return ok;
};
const lookCheck: Check = { attr: "zihin", diff: 3 };
const haggle = (w: World, n: Npc, a: Ad): Check => ({ attr: "karizma", diff: 4 - (a.bak === 2 && a.flaw ? 1 : 0) - ((n.rel.player ?? 0) >= 25 ? 1 : 0) - (hasPerk(w.player, "pazarlik") ? 1 : 0) });
/** A radio forgives a beginner; a carpet does not. */
export const mendCheck = (i: Item): Check => ({ attr: GOODS[i.k].craft, diff: GOODS[i.k].base < 160 ? 3 : GOODS[i.k].base < 600 ? 4 : 5 });
const star = (e: Elden, v: number): void => {
  e.stars.push(clamp(v, 1, 5));
  if (e.stars.length > 12) e.stars.shift();
};
/** Somebody's street door. */
export function doorOf(n: Npc): { x: number; y: number; name: string } {
  const b = buildingById(n.home),
    d = b.res ?? b.door?.out ?? [b.x0, b.y1];
  return { x: d[0] + 0.5, y: d[1] + 0.5, name: b.name };
}
const van = (w: World, x: number, y: number): boolean => w.player.cars.some((c) => (c.k === "araba" || c.k === "panelvan") && !c.towed && Math.hypot(c.x - x, c.y - y) < 10);

// ---- somebody puts something up ---------------------------------------------------------------------------------------
export function makeAd(w: World, m: number): Ad | null {
  const e = w.player.elden,
    top = rankOf(e).top,
    hot = e.n >= 4 && rnd2(w) < 0.09,
    pool = Object.keys(GOODS).filter((k) => !GOODS[k].own && GOODS[k].base <= top && GOODS[k].base * 6 >= Math.min(top, 1500) && !e.ads.some((a) => a.k === k) && !e.items.some((i) => i.k === k));
  if (!pool.length) return null;
  // the dearer a thing, the fewer of them come up
  const odds = pool.map((q) => 1 / (1 + GOODS[q].base / 500));
  let at = rnd2(w) * odds.reduce((a, b) => a + b, 0),
    i = 0;
  while (i < pool.length - 1 && (at -= odds[i]) > 0) i++;
  const k = pool[i],
    g = GOODS[k],
    sellers = w.npcs.filter((n) => n.home && !g.want.includes(n.id) && !e.ads.some((a) => a.who === n.id) && SHADY.includes(n.id) === hot && (n.rel.player ?? 0) > -30);
  if (!sellers.length) return null;
  const n = pick2(w, sellers),
    cond = rint2(w, 30, 88),
    flaw = rnd2(w) < (cond < 58 ? 0.42 : 0.15),
    // what is written is a little kinder than what is
    told = Math.min(94, cond + rint2(w, 0, 24)),
    owner = hot ? pick2(w, w.npcs.filter((q) => q.home && !SHADY.includes(q.id) && !g.want.includes(q.id))).id : undefined;
  return { id: e.next++, k, who: n.id, ask: r5(worth(k, told, false) * (hot ? 0.4 + rnd2(w) * 0.14 : 0.74 + rankOf(e).wise + rnd2(w) * 0.4)), cond, told, flaw, why: rint2(w, 0, 1), since: m, until: m + rint2(w, 14, 34) * 60, bak: 0, paz: false, ...(owner ? { hot: owner } : {}) };
}
/** The advertisements have been looked through: nothing on them is new any more. */
export function lookThrough(w: World): void {
  for (const a of w.player.elden.ads) a.seen = true;
}
export const eldenBadge = (w: World): number => (planOn(w) ? w.player.elden.ads.filter((a) => !a.seen).length : 0);
/** Set out to see one of them: from now on the way there is shown, and its door answers. */
export function goSee(w: World, id: number): string {
  const e = w.player.elden,
    a = e.ads.find((q) => q.id === id);
  if (!a) return "İlan kaldırılmış.";
  e.go = e.go === id ? 0 : id;
  return e.go ? `${genitive(who(w, a.who)!.title)} yanına. Yol yerde.` : "Vazgeçtin.";
}

// ---- at the door, or wherever they are ----------------------------------------------------------------------------------
/** What a street door has to do with the trade just now: somebody at home to look something over with, or to hand something to. */
export function doorTrade(w: World): { id: string; label: string; x: number; y: number } | null {
  const e = w.player.elden,
    p = w.player;
  const at = (id: string): Npc | null => {
    const n = who(w, id);
    if (!n || n.hidden !== n.home) return null;
    const d = doorOf(n);
    return Math.hypot(d.x - p.x, d.y - p.y) < 1.25 ? n : null;
  };
  for (const i of e.items) {
    const n = i.deal && !GOODS[i.k].big ? at(i.deal.who) : null;
    if (n) return { id: n.id, label: `Zili çal · ${dative(n.title)} ${low(GOODS[i.k].name)}`, ...doorOf(n) };
  }
  const a = e.ads.find((q) => q.id === e.go),
    n = a && at(a.who);
  return a && n ? { id: n.id, label: `Zili çal · ${low(GOODS[a.k].name)} ilanı`, ...doorOf(n) } : null;
}
/** Ring the bell. Opens a conversation, or says why nobody comes. */
export function ringBell(w: World, id: string): string {
  const p = w.player,
    m = minuteOf(w),
    n = who(w, id);
  if (!n) return "";
  if (todOf(m) < hm(8, 30) || todOf(m) >= hm(22)) return "Bu saatte zil çalınmaz. Sabah gel.";
  if (n.act.type === "sleep") return `${genitive(n.title)} ışığı sönük; uyuyor. Sonra gel.`;
  if (!p.met[id]) {
    p.met[id] = { n: 0, day: -1, facts: 0, small: -1, news: -1 };
    p.done.met = (p.done.met ?? 0) + 1;
    n.rel.player = (n.rel.player ?? 0) + 4;
  }
  p.met[id].n++;
  p.met[id].day = dayOf(m);
  const d = doorOf(n),
    a = p.elden.ads.find((q) => q.id === p.elden.go && q.who === id);
  Object.assign(p, { mx: 0, my: 0 });
  // whoever opens the door steps out beside it
  Object.assign(n, { x: d.x + 0.66, y: d.y - 0.12, fx: -1, fy: 0 });
  Object.assign(p, { fx: 1, fy: 0 });
  w.convo = { npc: id, turns: 0, start: m, hurry: false, door: true, text: `Kapı aralandı. ${n.title}: "${a ? "Elden için mi geldin? Buyur, bak." : "Aa, sen misin?"}"`, opts: [] };
  if (a) {
    w.convo.ad = a.id;
    w.convo.text = pitch(w, n, a);
  }
  w.convo.opts = [...eldenOptions(w, n), { id: "bye", label: a ? "Düşüneyim." : "Görüşürüz." }];
  return "";
}
const pitch = (w: World, n: Npc, a: Ad): string =>
  a.hot
    ? `${n.title} ${GOODS[a.k].acc} ceketinin altından çıkardı. "${tl(a.ask)}. Kutusu yok, faturası yok, sorusu da yok."`
    : `"${OWN_WHY[`${n.id}:${a.k}`] ?? GOODS[a.k].why[a.why]}" ${n.title} ${GOODS[a.k].acc} gösterdi: ${condWord(a.told)}, istediği ${tl(a.ask)}.`;

/** Something of one's own that could be put down beside it: nearest to what is asked for it, neither a joke nor a present; nothing that is promised or
 *  hot, and nothing somebody has to be paid to carry. */
export function takaslik(w: World, a: Ad): Item | undefined {
  const near = (i: Item): number => worth(i.k, i.cond, i.flaw && i.known) / a.ask;
  return w.player.elden.items.filter((i) => !i.deal && !i.hot && !GOODS[i.k].big && i.k !== a.k && near(i) >= 0.7 && near(i) <= 1.6).sort((x, y) => Math.abs(near(x) - 1.05) - Math.abs(near(y) - 1.05))[0];
}
/** The better the thing one brings, the less has to be said about it. */
export const takasCheck = (w: World, a: Ad, i: Item): Check => {
  const v = worth(i.k, i.cond, i.flaw && i.known) / a.ask;
  return { attr: "karizma", diff: v >= 1.15 ? 3 : v >= 0.95 ? 4 : 6 };
};
/** What can be said about a thing for sale while standing over it. */
function sceneOptions(w: World, n: Npc, a: Ad): ConvoOpt[] {
  const p = w.player,
    o: ConvoOpt[] = [];
  if (!a.bak) o.push({ id: `elden:bak:${a.id}`, label: `Dur bir bakayım.  ${checkLabel(p, lookCheck)}` });
  if (!a.paz) o.push({ id: `elden:paz:${a.id}`, label: `Son ne olur?  ${checkLabel(p, haggle(w, n, a))}` });
  const big = GOODS[a.k].big && !van(w, p.x, p.y),
    mine = a.tak || a.hot || GOODS[a.k].big ? undefined : takaslik(w, a);
  if (mine) o.push({ id: `elden:tak:${a.id}`, label: `Takas: benim ${low(GOODS[mine.k].name)}  ${checkLabel(p, takasCheck(w, a, mine))}` });
  o.push({ id: `elden:al:${a.id}`, label: `Alıyorum · ${tl(a.ask + (big ? PORTER : 0))}${big ? " (hamalla)" : ""}` });
  return o;
}
/** What the trade adds to a conversation with somebody. */
export function eldenOptions(w: World, n: Npc): ConvoOpt[] {
  const e = w.player.elden,
    c = w.convo,
    o: ConvoOpt[] = [];
  const now = c?.ad && e.ads.find((q) => q.id === c.ad && q.who === n.id);
  if (now) return sceneOptions(w, n, now);
  for (const i of e.items) {
    if (i.deal?.who === n.id && !GOODS[i.k].big) o.push({ id: `elden:ver:${i.id}`, label: `${cap(GOODS[i.k].acc)} getirdim · ${tl(i.deal.price)}` });
    if (i.hot === n.id && i.known) o.push({ id: `elden:iade:${i.id}`, label: `Şu ${low(GOODS[i.k].name)} senin galiba.` });
  }
  const a = e.ads.find((q) => q.who === n.id && q.seen);
  if (a) o.push({ id: `elden:gel:${a.id}`, label: `Elden'deki ${low(GOODS[a.k].name)} için geldim.` });
  return o;
}
/** Something said about it. Returns the words heard back. */
export function eldenTalk(w: World, n: Npc, what: string): string {
  const p = w.player,
    e = p.elden,
    c = w.convo!,
    m = minuteOf(w),
    [verb, num] = what.split(":"),
    id = Number(num),
    a = e.ads.find((q) => q.id === id);
  if (verb === "ver") return handOver(w, n, id);
  if (verb === "iade") return giveBack(w, n, id);
  if (!a) return `"Onu verdim ben, geç kaldın."`;
  const g = GOODS[a.k];
  if (verb === "gel") {
    c.ad = id;
    return pitch(w, n, a);
  }
  if (verb === "bak") {
    if (!roll(w, lookCheck)) {
      a.bak = 1;
      return `🎲 Zihin: tutmadı. Arkasını çevirdin, tıklattın, bir bilen gibi başını salladın. Bir şey anlamadın; ${n.title} da bunu anladı.`;
    }
    a.bak = 2;
    const was = a.ask;
    if (a.flaw) a.ask = r5(a.ask * 0.86);
    const mark = a.hot ? ` Bir de altına kazınmış bir isim var: "${who(w, a.hot)?.title ?? "silinmiş"}".` : "";
    if (a.flaw) return `🎲 Zihin: tuttu. ${cap(g.flaw)}. Gösterdin. "Onu ben de yeni fark ettim" dedi ${n.title}; ${was > a.ask ? `fiyat ${tl(a.ask)} oldu.` : "fiyat zaten dipteydi."}${mark}`;
    return `🎲 Zihin: tuttu. Kusuru yok; ${condWord(a.cond)}. ${worth(a.k, a.cond, false) > a.ask * 1.12 ? "Bu fiyata bulunmaz." : worth(a.k, a.cond, false) < a.ask * 0.92 ? "Fiyatı biraz şişkin." : "Fiyatı da fena değil."}${mark}`;
  }
  if (verb === "paz") {
    a.paz = true;
    if (!roll(w, haggle(w, n, a))) {
      n.rel.player = clamp((n.rel.player ?? 0) - 1, -100, 100);
      return `🎲 Karizma: tutmadı. "Üstünde yazıyor." ${n.title} kollarını kavuşturdu. "Beğenmediysen küçük paraya küçük şeyler var."`;
    }
    a.ask = r5(a.ask * (0.76 + rnd2(w) * 0.1));
    return `🎲 Karizma: tuttu. ${pick2(w, [`"Hadi senin hatırına" dedi ${n.title}.`, `${n.title} önce göğe baktı, sonra sana. "Al, hayrını gör."`, `"Beni batıracaksın" dedi ${n.title}, ama gülüyordu.`])} ${tl(a.ask)}.`;
  }
  if (verb === "tak") {
    const mine = takaslik(w, a);
    if (!mine) return "";
    a.tak = true;
    if (!roll(w, takasCheck(w, a, mine))) return `🎲 Karizma: tutmadı. ${n.title} ${GOODS[mine.k].acc} evirdi, çevirdi, geri verdi. "Bende bundan iki tane var. Birini de sana satacaktım."`;
    e.items = e.items.filter((i) => i !== mine);
    e.ads = e.ads.filter((q) => q !== a);
    if (e.go === a.id) e.go = 0;
    e.items.push({ id: a.id, k: a.k, paid: mine.paid, cond: a.cond, flaw: a.flaw, known: a.bak === 2, fixed: false, ask: 0, since: m });
    n.rel.player = clamp((n.rel.player ?? 0) + (mine.flaw && !mine.known ? 1 : 4), -100, 100);
    bump(p, "sosyallik", 0.5);
    p.done.takas = (p.done.takas ?? 0) + 1;
    c.ad = undefined;
    // something was the matter with it that one did not know of; they do now
    if (mine.flaw && !mine.known) return `🎲 Karizma: tuttu. ${cap(GOODS[mine.k].acc)} verdin, ${GOODS[a.k].acc} aldın. ${n.title} seninkini kulağına tuttu, bir şey duydu, sustu. "Olsun," dedi. "Seninkinin de derdi varmış."`;
    return `🎲 Karizma: tuttu. ${cap(GOODS[mine.k].acc)} verdin, ${GOODS[a.k].acc} aldın. Para el değiştirmedi; ikiniz de kârlı çıktığınızı düşünüp ayrıldınız.`;
  }
  if (verb !== "al") return "";
  const big = !!g.big,
    porter = big && !van(w, p.x, p.y) ? PORTER : 0,
    cost = a.ask + porter;
  if (kept(e) + (big ? 2 : 1) > roomFor(w)) return `Evde bunu koyacak yer kalmadı (${kept(e)}/${roomFor(w)}). ${n.title} "Yer açınca gel" dedi.`;
  if (p.money + p.fin.bank < cost) return `Cebini yokladın, hesabını düşündün. ${tl(cost)} yok. "Olunca gelirsin" dedi ${n.title}; olunca bu burada olmaz.`;
  const cash = Math.min(p.money, cost);
  p.money = r2(p.money - cash);
  p.fin.bank = r2(p.fin.bank - (cost - cash));
  n.money = Math.min(2500, n.money + a.ask);
  n.rel.player = clamp((n.rel.player ?? 0) + 2, -100, 100);
  bump(p, "sosyallik", 0.3);
  p.done.bought2 = (p.done.bought2 ?? 0) + 1;
  e.ads = e.ads.filter((q) => q !== a);
  if (e.go === a.id) e.go = 0;
  e.items.push({ id: a.id, k: a.k, paid: cost, cond: a.cond, flaw: a.flaw, known: a.bak === 2, fixed: false, ask: 0, since: m, ...(a.hot ? { hot: a.hot } : {}) });
  c.ad = undefined;
  return `${g.name} senin: ${tl(a.ask)}. ${big ? (porter ? `Hamal ipini omzuna attı, ${tl(PORTER)} dedi, eve kadar bir türkü söyledi.` : "Arabaya sığdırdınız; bagaj kapanmadı, kapanmasın.") : "Koltuğunun altına aldın."}`;
}

// ---- at home: putting it right ---------------------------------------------------------------------------------------------
export const mendCost = (i: Item): number => 3 + Math.round(GOODS[i.k].base * 0.06);
export function mendWhy(w: World, i: Item): string {
  if (i.fixed) return "elden geçti";
  if (i.deal) return "satıldı";
  if (w.player.elden.f[`el:${i.id}`] === dayOf(minuteOf(w))) return "bugün denedin";
  if (!atHome(w)) return "evde olman gerek";
  if (w.player.energy < 15) return "yorgunsun";
  return w.player.money < mendCost(i) ? "malzeme parası yok" : "";
}
/** An hour with a screwdriver, a cloth or a needle. How it went is known at the end of it. */
export function mend(w: World, id: number): string {
  const p = w.player,
    i = p.elden.items.find((q) => q.id === id);
  if (!i || mendWhy(w, i)) return i ? `Olmadı: ${mendWhy(w, i)}.` : "";
  p.money = r2(p.money - mendCost(i));
  i.paid += mendCost(i);
  p.elden.f[`el:${id}`] = dayOf(minuteOf(w));
  p.elden.f.tamir = id;
  hold(w, "tamir", GOODS[i.k].big ? 80 : 55);
  return "";
}
export function mendDone(w: World): string {
  const p = w.player,
    i = p.elden.items.find((q) => q.id === p.elden.f.tamir);
  p.elden.f.tamir = 0;
  p.energy = Math.max(0, p.energy - 7);
  if (!i) return "Aletleri topladın.";
  const g = GOODS[i.k],
    c = mendCheck(i),
    name = c.attr === "zihin" ? "Zihin" : "Beden";
  if (!roll(w, c)) {
    i.cond = Math.max(8, i.cond - 5);
    return `🎲 ${name}: tutmadı. Bir vida arttı. Nereye ait olduğunu yarın düşünürsün.`;
  }
  const had = i.flaw;
  i.cond = Math.min(97, i.cond + rint2(w, 20, 32));
  Object.assign(i, { fixed: true, flaw: false, known: true });
  if (i.ask) i.ask = Math.max(i.ask, askFor(i, 1));
  p.done.mended = (p.done.mended ?? 0) + 1;
  return `🎲 ${name}: tuttu. ${had ? g.cure : `${g.name} eline yakıştı: şimdi ${condWord(i.cond)}.`}`;
}

// ---- selling ---------------------------------------------------------------------------------------------------------------
export function putUp(w: World, id: number, level: number): string {
  const i = w.player.elden.items.find((q) => q.id === id);
  if (!i || i.deal) return "";
  if (!level) {
    i.ask = 0;
    return "İlan kaldırıldı.";
  }
  if (!planOn(w)) return "Paketin bitmiş; ilan yüklenmedi.";
  i.ask = askFor(i, level);
  i.since = minuteOf(w);
  return level < 1 ? `Yayında: ${tl(i.ask)}. "Acil" yazdın; niye acil olduğunu yazmadın.` : level > 1 ? `Yayında: ${tl(i.ask)}. "Pazarlık payı vardır" yazmadın. Var ama.` : `Yayında: ${tl(i.ask)}. Fotoğrafta terliğin çıkmış, olsun.`;
}
/** The scrap man takes anything, at a scrap man's price, but not what has somebody else's name on it. */
export function scrap(w: World, id: number): string {
  const p = w.player,
    i = p.elden.items.find((q) => q.id === id);
  if (!i || i.deal) return "";
  if (i.hot) return "Eskici altını çevirdi, isme baktı, sana baktı. \"Ben bunu görmedim\" dedi, arabasını itti.";
  const v = Math.max(1, Math.round(worth(i.k, i.cond, i.flaw) * SCRAP));
  drop(w, i);
  p.money = r2(p.money + v);
  p.elden.made = r2(p.elden.made + v - i.paid);
  return `"Eskiciii!" ${tl(v)} saydı, bir de mandal verdi. Mandal güzel.`;
}
const drop = (w: World, i: Item): void => {
  const e = w.player.elden;
  e.items = e.items.filter((q) => q !== i);
  for (const q of w.player.phone.msgs) if (q.kind === "elden" && q.ref === String(i.id) && !q.mine) q.until = 0;
};
const voice = (n: Npc): number => (n.age <= 32 ? 0 : n.age >= 58 ? 2 : 1);
const ASKS: string[][] = [
  ["{x} duruyo mu? {v} olur mu", "{x} için {v} veriyim hemen alayım", "kanka {x} son ne olur, {v} desem"],
  ["{X} hâlâ satılık mı? {v} olursa bugün alırım.", "İlanı gördüm. {v} uygun mu?", "{X} için {v} düşünüyorum. Pazarlık payı vardır herhalde."],
  ["Evladım o {x} için {v} versem olur mu, emekliyiz", "{X} BENİ GENÇLİĞİME GÖTÜRDÜ. {v} VERİRİM", "Hayırlı günler. {X} duruyorsa {v} vereyim, sen de zarar etme"],
];
const LONGED = ["aylardır bundan arıyorum!! {v} veriyim nolur kimseye verme", "Tam bundan arıyordum. {v} vereyim, başkasına söz verme.", "Evladım bundan arıyordum. {v} vereyim, kimseye verme olur mu"];
function askAfter(w: World, i: Item, m: number): void {
  const p = w.player,
    g = GOODS[i.k],
    dear = i.ask / worth(i.k, i.cond, false),
    fit = w.npcs.filter((n) => n.home && n.act.type !== "sleep" && (n.rel.player ?? 0) > -20 && n.id !== i.hot && !(p.phone.f[`elden:${n.id}`] > dayOf(m) - 3) && n.money >= i.ask * 0.7);
  if (!fit.length) return;
  const keen = fit.filter((n) => g.want.includes(n.id)),
    n = keen.length && rnd2(w) < 0.55 ? pick2(w, keen) : pick2(w, fit),
    longs = g.want.includes(n.id),
    v = Math.min(i.ask, r5(i.ask * (longs ? 0.92 + rnd2(w) * 0.08 : clamp(0.74 + rnd2(w) * 0.26 + (1 - dear) * 0.4, 0.6, 1)))),
    name = low(g.name);
  p.phone.f[`elden:${n.id}`] = dayOf(m);
  text(w, n.id, (longs ? LONGED[voice(n)] : pick2(w, ASKS[voice(n)])).replace("{x}", name).replace("{X}", voice(n) === 2 && !longs ? g.name.toLocaleUpperCase("tr") : g.name).replace("{v}", tl(v)), {
    kind: "elden", ref: String(i.id), n: v, until: m + 6 * 60,
    opts: [{ id: "ok", label: `Olur · ${tl(v)}` }, ...(i.flaw && i.known ? [{ id: "dogru", label: `Olur ama ${g.flaw}` }] : []), ...(v < i.ask ? [{ id: "son", label: `Son ${tl(r5(v + (i.ask - v) * 0.75))}` }] : []), { id: "yok", label: "Olmaz" }],
  });
}
/** The player's answer to somebody who wants to buy. */
export function eldenAnswer(w: World, q: Msg, optId: string): string {
  const p = w.player,
    m = minuteOf(w),
    n = who(w, q.from),
    i = p.elden.items.find((x) => String(x.id) === q.ref),
    young = n ? voice(n) === 0 : false;
  if (!n || !i || i.deal) return "O çoktan gitti.";
  if (optId === "yok") return "";
  let price = q.n!;
  if (optId === "son") {
    const more = r5(price + (i.ask - price) * 0.75);
    if (!roll(w, { attr: "karizma", diff: 4 - (GOODS[i.k].want.includes(n.id) ? 1 : 0) })) {
      if (rnd2(w) < 0.45) {
        text(w, n.id, young ? "yok ya o kadar etmez, boşver" : "O kadar etmez. Hayırlısıyla başkasına.", { read: true });
        return "🎲 Karizma: tutmadı. Vazgeçti.";
      }
      text(w, n.id, young ? `en fazla ${tl(price)}. olursa olur` : `Benden ${tl(price)}. Olursa haber et.`, { kind: "elden", ref: q.ref, n: price, until: m + 6 * 60, opts: [{ id: "ok", label: `Olur · ${tl(price)}` }, { id: "yok", label: "Olmaz" }] });
      return "🎲 Karizma: tutmadı. Fiyatından kımıldamadı.";
    }
    price = more;
  }
  if (optId === "dogru") price = r5(price * 0.88);
  const big = !!GOODS[i.k].big;
  i.deal = { who: n.id, price, by: m + WAIT, told: optId === "dogru" };
  text(w, n.id, big ? (young ? "tamamdır akşam yedide abimle gelir alırız" : "Tamam. Akşam yedide bir araba ayarlar, gelir alırım.") : optId === "dogru" ? (young ? "söylemen güzel oldu. yine de alırım, getirirsen" : "Söylemen insanlık. Yine de alırım; getirirsen makbule geçer.") : young ? "süper. getirirsen elden veririm parayı" : "Anlaştık. Getirirsen parası hazır.", { read: true });
  return `${GOODS[i.k].name} ${dative(n.title)}: ${tl(price)}. ${big ? "Kapıdan alacak." : "Yarına kadar götür."}`;
}
/** Money and thing change hands. */
function sold(w: World, n: Npc, i: Item): string {
  const p = w.player,
    e = p.elden,
    m = minuteOf(w),
    d = i.deal!,
    g = GOODS[i.k],
    keen = g.want.includes(n.id),
    bad = i.flaw && !d.told;
  n.money = Math.max(0, r2(n.money - d.price));
  n.rel.player = clamp((n.rel.player ?? 0) + (keen ? 7 : 3), -100, 100);
  e.n++;
  e.made = r2(e.made + d.price - i.paid);
  p.done.elden = (p.done.elden ?? 0) + 1;
  bump(p, "sosyallik", 0.3);
  inch(p, "taninirlik", 0.4, 70);
  if (!bad) {
    star(e, (i.cond >= 70 ? 5 : i.cond >= 45 ? 4 : 3) + (d.told ? 1 : 0));
    inch(p, "itibar", 0.5, 65);
    if (keen) remember(w, n, "aradigi", 4);
  } else e.late.push({ who: n.id, k: i.k, m: m + rint2(w, 5, 30) * 60 });
  drop(w, i);
  // a thing with a name on it is sometimes seen by its owner
  if (i.hot && rnd2(w) < 0.3) {
    const o = who(w, i.hot);
    if (o) {
      record(w, "calinti", 0.6, 11);
      o.rel.player = clamp((o.rel.player ?? 0) - 30, -100, 100);
      remember(w, o, "caldi", -7);
      rumour(w, "calinti", "sen", `${genitive(o.title)} çalınan ${low(g.name)} ${p.name} eliyle satılmış.`, -7, [o.id, n.id]);
      text(w, o.id, `${genitive(n.title)} evinde benim ${low(g.name)} duruyor. Altında adım yazıyor. Senden almış.`);
    }
  }
  return keen ? `"Bunun için ne kadar zamandır…" ${n.title} cümleyi bitirmedi; parayı iki kere saydı, ikisinde de fazla çıktı, almadı üstünü.` : pick2(w, [`${n.title} evirdi çevirdi, başını salladı. "Resimdekinden iyi."`, `${n.title} parayı uzattı. "Bozuk çıkarsa evini biliyorum" dedi, güldü.`, `"Hayrını göreyim" dedi ${n.title}. Sen de "gör" dedin.`]);
}
function handOver(w: World, n: Npc, id: number): string {
  const i = w.player.elden.items.find((q) => q.id === id);
  if (!i?.deal) return "";
  const v = i.deal.price,
    said = sold(w, n, i);
  w.player.money = r2(w.player.money + v);
  return `${said} ${tl(v)}.`;
}
function giveBack(w: World, n: Npc, id: number): string {
  const p = w.player,
    i = p.elden.items.find((q) => q.id === id);
  if (!i) return "";
  drop(w, i);
  p.elden.made = r2(p.elden.made - i.paid);
  n.rel.player = clamp((n.rel.player ?? 0) + 24, -100, 100);
  bump(p, "itibar", 3);
  bump(p, "maneviyat", 3);
  bump(p, "moral", 4);
  remember(w, n, "buldu", 7);
  rumour(w, "iade", "sen", `${p.name}, ${genitive(n.title)} çalınan ${GOODS[i.k].acc} bulup getirmiş.`, 6, [n.id]);
  return `${n.title} ${GOODS[i.k].acc} iki eliyle aldı, altındaki isme parmağıyla dokundu. "Ben bunu…" dedi. Sonra: "Kaça aldın?" Söylemedin.`;
}

// ---- Tuesday: a cloth on the ground among the stalls ------------------------------------------------------------------------
export const CLOTH = { price: 10, minutes: 150, x: 98.5, y: 18.5 };
export const clothOpen = (m: number): boolean => dowOf(m) === 1 && todOf(m) >= hm(8) && todOf(m) < hm(15);
const laid = (e: Elden): Item[] => e.items.filter((i) => !GOODS[i.k].big && !i.deal && !i.hot);
export function clothWhy(w: World): string {
  const p = w.player,
    m = minuteOf(w);
  if (!laid(p.elden).length) return "serecek bir şeyin yok";
  if (dowOf(m) !== 1) return "salı günü kurulur";
  if (!clothOpen(m)) return "08:00–15:00 arası";
  if (p.elden.f.ortu === dayOf(m)) return "bugün serdin";
  if (Math.hypot(p.x - CLOTH.x, p.y - CLOTH.y) > 9) return "pazar yerinde olman gerek";
  return p.money < CLOTH.price ? "işgaliye parası yok" : "";
}
/** Two and a half hours of "best price, sister": what goes, goes for a little less, and at once. */
export function spreadCloth(w: World): string {
  const p = w.player;
  if (clothWhy(w)) return `Olmadı: ${clothWhy(w)}.`;
  p.money = r2(p.money - CLOTH.price);
  p.elden.f.ortu = dayOf(minuteOf(w));
  hold(w, "ortu", CLOTH.minutes);
  return "";
}
export function clothDone(w: World): string {
  const p = w.player,
    e = p.elden,
    gone: string[] = [];
  let sum = 0;
  p.energy = Math.max(0, p.energy - 12);
  p.hunger = Math.min(100, p.hunger + 6);
  for (const i of laid(e)) {
    const odds = 0.5 + p.rpg.attr.karizma * 0.035;
    if (rnd2(w) >= odds) continue;
    const v = r5(worth(i.k, i.cond, i.flaw) * (0.78 + rnd2(w) * 0.24));
    drop(w, i);
    e.n++;
    e.made = r2(e.made + v - i.paid);
    p.done.elden = (p.done.elden ?? 0) + 1;
    sum += v;
    gone.push(low(GOODS[i.k].name));
  }
  p.money = r2(p.money + sum);
  bump(p, "sosyallik", 1);
  inch(p, "taninirlik", 0.8, 70);
  train(w, "karizma", 6);
  return gone.length ? `Örtüyü topladın: ${gone.join(", ")} gitti, ${tl(sum)} geldi. Sesin de gitti, o yarın gelir.` : "Örtüyü topladın. Soran çok, alan yok; bir teyze örtüyü istedi, onu vermedin.";
}

// ---- once a minute -----------------------------------------------------------------------------------------------------------
export function eldenMinute(w: World, m: number): void {
  const p = w.player,
    e = p.elden,
    tod = todOf(m);
  if (e.ads.some((a) => a.until <= m)) {
    e.ads = e.ads.filter((a) => a.until > m || w.convo?.ad === a.id);
    if (e.go && !e.ads.some((a) => a.id === e.go)) e.go = 0;
  }
  // big things are fetched at seven
  if (tod === hm(19, 5)) for (const i of [...e.items]) {
    const n = i.deal && GOODS[i.k].big ? who(w, i.deal.who) : null;
    if (!n || i.deal!.by - m > WAIT - 60) continue;
    const v = i.deal!.price;
    sold(w, n, i);
    p.fin.bank = r2(p.fin.bank + v);
    text(w, n.id, voice(n) === 0 ? `aldık, ${tl(v)} hesabında. merdivende duvarı biraz çizdik söylemedim say` : `Aldık, ${tl(v)} hesabında. Kapıcıya selam söyledik.`, { kind: "hos" });
  }
  // a promise not kept
  for (const i of e.items) if (i.deal && m > i.deal.by) {
    const n = who(w, i.deal.who);
    i.deal = undefined;
    star(e, 1);
    if (n) {
      n.rel.player = clamp((n.rel.player ?? 0) - 6, -100, 100);
      text(w, n.id, voice(n) === 0 ? "bekledim gelmedin. vazgeçtim" : "Bekledim, gelmedin. Vazgeçtim artık.");
    }
  }
  // what was wrong with it comes out
  for (const l of e.late.filter((q) => q.m <= m)) {
    const n = who(w, l.who);
    star(e, 1);
    if (!n) continue;
    n.rel.player = clamp((n.rel.player ?? 0) - 12, -100, 100);
    remember(w, n, "kazik", -5);
    rumour(w, "kazik", "sen", `${genitive(p.name)} sattığı ${low(GOODS[l.k].name)} bozuk çıkmış: ${GOODS[l.k].flaw}.`, -4, [n.id]);
    text(w, n.id, voice(n) === 0 ? `${low(GOODS[l.k].name)} bozuk çıktı. ${GOODS[l.k].flaw}. biliyodun dimi` : `${GOODS[l.k].name}: ${GOODS[l.k].flaw}. Bilseydin söylerdin herhalde. Herhalde.`);
  }
  if (e.late.some((q) => q.m <= m)) e.late = e.late.filter((q) => q.m > m);
  if (!planOn(w) || p.held === "cezaevi" || p.held === "tutuklu" || p.held === "hastane" || p.held === "asker" || p.held === "memleket" || p.held === "uzak") return;
  if (tod >= hm(8) && tod < hm(21) && e.ads.length < 5 && rnd2(w) < 0.0052) {
    const a = makeAd(w, m);
    if (a) e.ads.push(a);
  }
  if (tod < hm(9) || tod >= hm(22) || tod % 10) return;
  const pull = (0.72 + starsOfDealer(e) * 0.08) * (1 + p.stats.taninirlik / 260) * (p.biz?.kind === "tezgah" ? 1.25 : 1) * ((p.un?.ind.elden ?? 0) > m ? 1.4 : 1);
  for (const i of e.items) {
    if (!i.ask || i.deal || p.phone.msgs.some((q) => q.kind === "elden" && q.ref === String(i.id) && open(w, q))) continue;
    const dear = i.ask / worth(i.k, i.cond, false);
    // and fewer people have the money for it
    if (rnd2(w) < 0.0125 * pull * clamp(3.2 - 2.2 * dear, 0.3, 1.9) * Math.min(1, (300 / i.ask) ** 0.35)) askAfter(w, i, m);
  }
}

/** Where the trade wants the player next: somebody waiting for something, or somebody with something to show. */
export function eldenLead(w: World): { id: string; chapter: string; text: string; at: [number, number]; npc?: string; opts: string[] } | null {
  const e = w.player.elden,
    m = minuteOf(w);
  const at = (n: Npc): { at: [number, number]; npc?: string } | null => {
    if (visible(n)) return { at: [n.x, n.y], npc: n.id };
    const d = doorOf(n);
    return n.hidden === n.home && n.act.type !== "sleep" && todOf(m) >= hm(8, 30) && todOf(m) < hm(22) ? { at: [d.x, d.y] } : null;
  };
  const a = e.ads.find((q) => q.id === e.go),
    s = a && who(w, a.who),
    there = s && at(s);
  if (a && s && there) return { id: "elden", chapter: `Elden · ${tl(a.ask)}`, text: `${cap(GOODS[a.k].acc)} gör: ${s.title}`, ...there, opts: ["elden:gel:", "elden:"] };
  for (const i of [...e.items].filter((q) => q.deal && !GOODS[q.k].big).sort((x, y) => x.deal!.by - y.deal!.by)) {
    const n = who(w, i.deal!.who),
      here = n && at(n);
    if (n && here) return { id: "elden", chapter: `Elden · ${tl(i.deal!.price)}`, text: `${cap(GOODS[i.k].acc)} ${dative(n.title)} götür`, ...here, opts: ["elden:ver:"] };
  }
  return null;
}
