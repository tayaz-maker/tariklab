import type { Player, World } from "../../core/types.ts";
import { hash, rint, rnd } from "../../core/rng.ts";
import { dayOf, hm, minuteOf, todOf } from "../../core/time.ts";
import { num, r2, tl } from "../../core/money.ts";
import { bump } from "../stats.ts";
import { used } from "../body/habit.ts";

// Games of chance. The dice are the world's own, so a saved game replays the same; the odds
// are the real ones (a single-zero wheel, a dealer who stands on seventeen, a tote that keeps
// more than a quarter), which means the house wins in the long run, as it does.

const stake = (p: Player, amount: number, min: number): string | null =>
  !(amount >= min) ? `En az ${tl(min)} koyulur.` : p.money < amount ? `Cebinde ${tl(p.money)} var.` : null;
/** Winning and losing both leave a mark; the habit grows either way. */
function mood(w: World, net: number, staked: number): void {
  const p = w.player;
  bump(p, "moral", net > 0 ? Math.min(8, 1 + (net / Math.max(20, staked)) * 2) : Math.max(-6, -1 - staked / 150));
  p.body.dep.kumar = Math.min(100, (p.body.dep.kumar ?? 0) + 0.6 + (net > 0 ? 0.6 : 0));
  p.body.last.kumar = minuteOf(w);
  used(w, "kumar");
  p.done.bets = (p.done.bets ?? 0) + 1;
  p.done.gambleNet = r2((p.done.gambleNet ?? 0) + net);
}

// ---- roulette -------------------------------------------------------------------------------
const RED = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]);
export const ROULETTE: Record<string, [string, number, (n: number) => boolean]> = {
  kirmizi: ["Kırmızı", 1, (n) => RED.has(n)],
  siyah: ["Siyah", 1, (n) => n > 0 && !RED.has(n)],
  tek: ["Tek", 1, (n) => n % 2 === 1],
  cift: ["Çift", 1, (n) => n > 0 && n % 2 === 0],
  d1: ["1–12", 2, (n) => n >= 1 && n <= 12],
  d2: ["13–24", 2, (n) => n >= 13 && n <= 24],
  d3: ["25–36", 2, (n) => n >= 25],
  n7: ["Tek sayı: 7", 35, (n) => n === 7],
  n17: ["Tek sayı: 17", 35, (n) => n === 17],
  n0: ["Tek sayı: 0", 35, (n) => n === 0],
};
export function roulette(w: World, bet: string, amount: number): string {
  const p = w.player,
    b = ROULETTE[bet];
  if (!b) return "Böyle bir bahis yok.";
  const no = stake(p, amount, 5);
  if (no) return no;
  const n = rint(w, 0, 36),
    colour = n === 0 ? "yeşil" : RED.has(n) ? "kırmızı" : "siyah",
    win = b[2](n),
    net = win ? r2(amount * b[1]) : -amount;
  p.money = r2(p.money + net);
  mood(w, net, amount);
  return `Top döndü: ${n} ${colour}. ${win ? `${b[0]} tuttu, ${tl(net)} kazandın.` : `${b[0]} tutmadı, ${tl(amount)} gitti.`}`;
}

// ---- blackjack ------------------------------------------------------------------------------
const draw = (w: World): number => rint(w, 1, 13);
export function handValue(cards: number[]): number {
  let v = 0,
    aces = 0;
  for (const c of cards) {
    v += c === 1 ? 11 : Math.min(10, c);
    if (c === 1) aces++;
  }
  while (v > 21 && aces--) v -= 10;
  return v;
}
const FACE = ["", "As", "2", "3", "4", "5", "6", "7", "8", "9", "10", "Vale", "Kız", "Papaz"];
export const cardsText = (cards: number[]): string => `${cards.map((c) => FACE[c]).join(", ")} (${handValue(cards)})`;

export function blackjack(w: World, act: string, amount: number): string {
  const p = w.player;
  if (act === "deal") {
    if (p.bj) return "Önce elindeki eli bitir.";
    const no = stake(p, amount, 10);
    if (no) return no;
    p.money = r2(p.money - amount);
    p.bj = { stake: r2(amount), me: [draw(w), draw(w)], dealer: [draw(w), draw(w)] };
    if (handValue(p.bj.me) === 21) return settle(w);
    return `Kartların: ${cardsText(p.bj.me)}. Krupiyenin açık kartı: ${FACE[p.bj.dealer[0]]}.`;
  }
  const g = p.bj;
  if (!g) return "Önce bahsini koy, kâğıtlar dağıtılsın.";
  if (act === "double") {
    if (g.me.length !== 2) return "İkiye katlama yalnız ilk iki kâğıtta olur.";
    if (p.money < g.stake) return "İkiye katlayacak paran yok.";
    p.money = r2(p.money - g.stake);
    g.stake = r2(g.stake * 2);
    g.me.push(draw(w));
    return settle(w);
  }
  if (act === "hit") {
    g.me.push(draw(w));
    if (handValue(g.me) >= 21) return settle(w);
    return `Çektin: ${cardsText(g.me)}. Krupiyenin açık kartı: ${FACE[g.dealer[0]]}.`;
  }
  if (act === "stand") return settle(w);
  return "Çek, dur ya da ikiye katla.";
}
function settle(w: World): string {
  const p = w.player,
    g = p.bj!,
    me = handValue(g.me);
  if (me <= 21) while (handValue(g.dealer) < 17) g.dealer.push(draw(w));
  const d = handValue(g.dealer),
    natural = me === 21 && g.me.length === 2 && !(d === 21 && g.dealer.length === 2);
  // what comes back to the player, stake included
  const back = me > 21 ? 0 : natural ? g.stake * 2.5 : d > 21 || me > d ? g.stake * 2 : me === d ? g.stake : 0;
  p.money = r2(p.money + back);
  const net = r2(back - g.stake);
  mood(w, net, g.stake);
  p.bj = null;
  const head = `Sen: ${cardsText(g.me)}. Krupiye: ${cardsText(g.dealer)}. `;
  return head + (me > 21 ? `Battın; ${tl(g.stake)} gitti.` : natural ? `Blackjack! ${tl(net)} kazandın.` : net > 0 ? `Kazandın: ${tl(net)}.` : net === 0 ? "Berabere; paran geri geldi." : `Krupiye aldı; ${tl(g.stake)} gitti.`);
}

// ---- five-card draw poker against three regulars ----------------------------------------------
const SUIT = ["♠", "♥", "♦", "♣"],
  RANK = ["2", "3", "4", "5", "6", "7", "8", "9", "10", "V", "K", "P", "A"];
export const cardName = (c: number): string => `${RANK[c % 13]}${SUIT[Math.floor(c / 13)]}`;
const HAND_NAMES = ["yüksek kart", "per", "döper", "üçlü", "kent", "renk", "ful", "kare", "floş"];
/** A hand as a list that compares like a number: category first, then the ranks that break ties. */
export function pokerRank(hand: number[]): number[] {
  const ranks = hand.map((c) => c % 13).sort((a, b) => b - a),
    flush = hand.every((c) => Math.floor(c / 13) === Math.floor(hand[0] / 13)),
    counts = new Map<number, number>();
  for (const r of ranks) counts.set(r, (counts.get(r) ?? 0) + 1);
  const groups = [...counts.entries()].sort((a, b) => b[1] - a[1] || b[0] - a[0]),
    shape = groups.map((g) => g[1]).join(""),
    wheel = ranks.join() === "12,3,2,1,0",
    straight = groups.length === 5 && (ranks[0] - ranks[4] === 4 || wheel),
    order = wheel ? [3, 2, 1, 0, -1] : groups.map((g) => g[0]);
  const cat = straight && flush ? 8 : shape === "41" ? 7 : shape === "32" ? 6 : flush ? 5 : straight ? 4 : shape === "311" ? 3 : shape === "221" ? 2 : shape === "2111" ? 1 : 0;
  return [cat, ...order];
}
const beats = (a: number[], b: number[]): number => {
  for (let i = 0; i < Math.max(a.length, b.length); i++) if ((a[i] ?? -1) !== (b[i] ?? -1)) return (a[i] ?? -1) - (b[i] ?? -1);
  return 0;
};
export const handName = (hand: number[]): string => HAND_NAMES[pokerRank(hand)[0]];

export function poker(w: World, act: string, amount: number): string {
  const p = w.player;
  if (act === "deal") {
    if (p.poker) return "Masada açık elin var.";
    const no = stake(p, amount, 20);
    if (no) return no;
    // shuffle a real deck with the world's dice
    const deck = Array.from({ length: 52 }, (_, i) => i);
    for (let i = 51; i > 0; i--) {
      const j = rint(w, 0, i);
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    p.money = r2(p.money - amount);
    p.poker = { ante: r2(amount), hand: deck.splice(0, 5), drop: [false, false, false, false, false], deck: deck.slice(0, 35) };
    return `Kâğıtların: ${p.poker.hand.map(cardName).join(" ")} — ${handName(p.poker.hand)}. Atacaklarını işaretle, sonra değiştir.`;
  }
  const g = p.poker;
  if (!g) return "Önce masaya otur; giriş parasını koy.";
  if (act.startsWith("toggle:")) {
    const i = Number(act.slice(7));
    if (i >= 0 && i < 5) g.drop[i] = !g.drop[i];
    return `Atılacaklar: ${g.hand.filter((_, k) => g.drop[k]).map(cardName).join(" ") || "yok"}.`;
  }
  if (act !== "draw") return "Kâğıt işaretle ya da değiştir.";
  for (let i = 0; i < 5; i++) if (g.drop[i]) g.hand[i] = g.deck.shift()!;
  // three regulars play the same game: keep what is paired, change the rest
  let best: number[] | null = null;
  const shown: string[] = [];
  for (let k = 0; k < 3; k++) {
    const h = g.deck.splice(0, 5),
      counts = new Map<number, number>();
    for (const c of h) counts.set(c % 13, (counts.get(c % 13) ?? 0) + 1);
    const made = pokerRank(h)[0] >= 4,
      top = Math.max(...h.map((c) => c % 13));
    for (let i = 0; i < 5 && !made; i++) if (counts.get(h[i] % 13)! < 2 && !(counts.size === 5 && h[i] % 13 === top)) h[i] = g.deck.shift()!;
    shown.push(`${["Rıfkı", "Tayfun", "Müfit"][k]}: ${handName(h)}`);
    if (!best || beats(pokerRank(h), pokerRank(best)) > 0) best = h;
  }
  const mine = pokerRank(g.hand),
    cmp = beats(mine, pokerRank(best!)),
    pot = g.ante * 4,
    // the house keeps five per cent of every pot
    back = cmp > 0 ? r2(pot * 0.95) : cmp === 0 ? r2((pot * 0.95) / 2) : 0,
    net = r2(back - g.ante);
  p.money = r2(p.money + back);
  mood(w, net, g.ante);
  const text = `Elin: ${g.hand.map(cardName).join(" ")} — ${handName(g.hand)}. ${shown.join(", ")}. `;
  p.poker = null;
  return text + (cmp > 0 ? `Pot senin: ${tl(net)} kazandın.` : cmp === 0 ? "Pot bölüşüldü." : `Kaybettin; ${tl(g.ante)} gitti.`);
}

// ---- the tote: six races a day ------------------------------------------------------------------
const HORSES = ["Poyraz", "Karayel", "Gülbatur", "Şimşek", "Yıldırım", "Kısmet", "Bozdoğan", "Lodos", "Akıncı", "Demirkır", "Sultan", "Cesur", "Alkım", "Tayfun", "Doru", "Küheylan", "Yağız", "Meltem", "Kasırga", "Boran", "Efe", "Zümrüt", "Bora", "Şahin"];
export const RACE_TIMES = [hm(13, 30), hm(14, 15), hm(15), hm(15, 45), hm(16, 30), hm(17, 15)];
export type Race = { time: number; horses: { name: string; odds: number; p: number }[] };

/** The day's card. It depends only on the date, so the board reads the same all day. */
export function racesOf(day: number): Race[] {
  return RACE_TIMES.map((time, r) => {
    const n = 6 + Math.floor(hash(day, r, 1) * 3),
      first = Math.floor(hash(day, r, 2) * HORSES.length),
      power = Array.from({ length: n }, (_, i) => 0.4 + hash(day, r, 10 + i) ** 2 * 3),
      sum = power.reduce((a, b) => a + b, 0);
    return {
      time,
      // the tote pays out seventy-two kuruş of every lira staked
      horses: power.map((s, i) => ({ name: HORSES[(first + i * 5) % HORSES.length], p: s / sum, odds: Math.max(1.1, Math.round((0.72 / (s / sum)) * 20) / 20) })),
    };
  });
}

export function betHorse(w: World, race: number, horse: number, amount: number): string {
  const p = w.player,
    m = minuteOf(w),
    card = racesOf(dayOf(m))[race];
  if (!card || !card.horses[horse]) return "Böyle bir koşu yok.";
  if (todOf(m) >= card.time) return "Bu koşu başladı; gişe kapandı.";
  const no = stake(p, amount, 2);
  if (no) return no;
  p.money = r2(p.money - amount);
  p.bets.push({ day: dayOf(m), race, horse, stake: r2(amount) });
  return `${race + 1}. koşu, ${card.horses[horse].name} ganyan: ${tl(amount)} yattı. Tutarsa ${num(card.horses[horse].odds)} verir.`;
}

/** Run any race whose post time has come and pay the tickets on it. */
export function gambleMinute(w: World, m: number): void {
  const p = w.player;
  const habit = p.body.dep.kumar ?? 0;
  if (habit > 0 && todOf(m) === 0) p.body.dep.kumar = Math.max(0, habit - 0.8);
  const r = RACE_TIMES.indexOf(todOf(m));
  if (r < 0 || !p.bets.some((b) => b.day === dayOf(m) && b.race === r)) {
    if (todOf(m) === 0) p.bets = p.bets.filter((b) => b.day >= dayOf(m));
    return;
  }
  const card = racesOf(dayOf(m))[r];
  let roll = rnd(w),
    winner = 0;
  for (let i = 0; i < card.horses.length; i++) {
    roll -= card.horses[i].p;
    if (roll < 0) {
      winner = i;
      break;
    }
  }
  let staked = 0,
    back = 0;
  for (const b of p.bets) {
    if (b.day !== dayOf(m) || b.race !== r) continue;
    staked += b.stake;
    if (b.horse === winner) back += b.stake * card.horses[winner].odds;
  }
  p.bets = p.bets.filter((b) => !(b.day === dayOf(m) && b.race === r));
  back = r2(back);
  // winnings wait in the pocket: the ticket is cashed on the spot in this game
  p.money = r2(p.money + back);
  mood(w, r2(back - staked), staked);
  w.toast = { text: `${r + 1}. koşuyu ${card.horses[winner].name} kazandı. ${back > 0 ? `Biletin tuttu: ${tl(back)}.` : `Biletin yattı; ${tl(staked)} gitti.`}`, tick: w.tick };
}
