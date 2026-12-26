// What is put aside. A little every month for old age, with a quarter of it again from the state for whoever has the patience; a rule for what
// is left over at the bank, so that it does not lie there and melt; the gold day, ten neighbours and one small coin each a month, and for one
// of them that month nine; and from November 2017 a coin on the telephone that nobody can explain and everybody does. What it cost in the
// years there were is written down (world/money/bills.ts), its name is made up, and one morning in April 2021 the place it was bought at does not
// open. It comes after the first screen (core/late.ts).
import type { Bes, Npc, World } from "../../core/types.ts";
import { DAY, dateOf, dayOf, dowOf, hm, minuteOf, nextMonthStart, todOf } from "../../core/time.ts";
import { hash, hashStr } from "../../core/rng.ts";
import { r2, tl } from "../../core/money.ts";
import { monthNo } from "../../core/prices.ts";
import { genitive } from "../../core/suffix.ts";
import { COIN, GUN, NEST } from "../../world/money/bills.ts";
import { WOMEN } from "../../world/people.ts";
import { billsOf } from "./bills.ts";
import { ageOf, onPayroll, type View } from "../work/career.ts";
import { fromPurse } from "./estate.ts";
import { coinOf } from "../family/family.ts";
import { depositRate } from "./finance.ts";
import { hear } from "../people/gossip.ts";
import { priceOf } from "./market.ts";
import { sender, text } from "../phone.ts";
import { owedOnCard } from "./purse.ts";
import { watch } from "../time/routine.ts";
import { bump } from "../stats.ts";
import { hold } from "../body/vice.ts";

const like = (w: World, id: string, v: number): void => {
  const n = w.npcs.find((q) => q.id === id);
  if (n) n.rel.player = Math.max(-100, Math.min(100, (n.rel.player ?? 0) + v));
};
const one = <T>(w: World, l: readonly T[], k: number): T => l[Math.floor(hash(w.seed, dayOf(minuteOf(w)), 7800 + k) * l.length)];
const cap = (s: string): string => s.charAt(0).toLocaleUpperCase("tr") + s.slice(1);

// ---- for old age ---------------------------------------------------------------------------------------------------------------------------------
/** What the state adds to every lira. */
export const stateShare = (m: number): number => {
  const y = dateOf(m).y;
  return y < 2022 ? 0.25 : y < 2026 ? 0.3 : 0.2;
};
/** How much of what the state has added one may take along on leaving. */
export function vested(w: World, b: Bes): number {
  const y = (minuteOf(w) - b.since) / (365 * DAY);
  return y >= 10 ? (ageOf(w) >= 56 ? 1 : 0.6) : y >= 6 ? 0.35 : y >= 3 ? 0.15 : 0;
}
/** The fund has made the same of one's own lira and of the state's: how much of it is whose, and what leaving today comes to. */
export function besWorth(w: World): { all: number; mine: number; state: number; now: number } {
  const b = w.player.fin.bes;
  if (!b) return { all: 0, mine: 0, state: 0, now: 0 };
  const put = b.mine + b.state,
    k = put ? b.fund / put : 1,
    mine = r2(b.mine * k),
    state = r2(b.state * k),
    // what the money has earned is taxed on the way out, less the longer it stayed
    tax = Math.max(0, mine - b.mine) * (vested(w, b) === 1 ? 0.05 : vested(w, b) >= 0.6 ? 0.1 : 0.15);
  return { all: r2(b.fund), mine, state, now: r2(mine - tax + state * vested(w, b)) };
}
export function startBes(w: World, ay: number): string {
  const f = w.player.fin;
  if (f.bes) {
    f.bes.ay = ay;
    if (ay && f.bes.geri !== undefined && minuteOf(w) >= f.bes.geri) delete f.bes.geri; // one's own sum from now on
    return ay ? `Artık ayda ${tl(ay)}. Emeklilik bunu duyunca bir adım yaklaştı, küçük bir adım.` : "Ödemeye ara verdin. İçindeki orada durur, büyür; sen de.";
  }
  f.bes = { ay, mine: 0, state: 0, fund: 0, since: minuteOf(w) };
  return `Ayın onunda ${tl(ay)} ayrılacak; üstüne devlet yüzde ${Math.round(stateShare(minuteOf(w)) * 100)} koyacak. Üç yıldan önce çıkana koyduğunu geri alıyor.`;
}
export function stopBes(w: World): string {
  const f = w.player.fin,
    b = f.bes;
  if (!b) return "";
  const q = b.geri && minuteOf(w) < b.geri ? { now: r2(b.fund - (b.fund * b.state) / Math.max(1, b.mine + b.state)), state: 0 } : besWorth(w),
    share = r2(q.state * vested(w, b));
  f.bes = null;
  f.bank = r2(f.bank + q.now);
  watch.purse?.("birikim", q.now);
  return NEST.ayrildi.replace("{pay}", tl(share)).replace("{tl}", tl(q.now));
}
function besMonth(w: World, m: number): void {
  const f = w.player.fin,
    b = f.bes;
  // from January 2019 even the smallest shop puts its people in; the call centre and the state did it from the first summer
  const post = w.player.career.job?.post ?? "",
    i = monthNo(m);
  if (!b && onPayroll(w.player) && ageOf(w) < 45 && (i >= 12 || (i >= -6 && (post === "cagri" || post === "belediye"))) && (w.player.done.bes ?? -1e9) < dayOf(m) - 1100) {
    w.player.done.bes = dayOf(m);
    const ay = r2(w.player.career.job!.pay * 0.03);
    f.bes = { ay, mine: 0, state: 0, fund: 0, since: m, geri: m + 60 * DAY };
    text(w, "birikim", NEST.otomatik, { kind: "bes", opts: [{ id: "kal", label: "Kalsın" }, { id: "cik", label: "İstemem, çıkar" }], until: m + 58 * DAY });
  }
  const q = f.bes;
  if (!q) return;
  // what a workplace began is three per cent of the wage, whatever the wage is by now; without one it rests
  if (q.geri !== undefined && q.ay) q.ay = onPayroll(w.player) ? r2(w.player.career.job!.pay * 0.03) : 0;
  // the fund: some of it lent, some of it in gold and shares; a little less than a deposit makes, and it goes up and down
  q.fund = r2(q.fund * (1 + (w.eco.faiz * 0.0092) / 12 + (hash(w.seed, dayOf(m), 7831) - 0.5) * 0.03));
  if (q.ay && f.bank + w.player.money >= q.ay + 40 && fromPurse(w, q.ay, "birikim")) {
    const add = r2(q.ay * stateShare(m));
    q.mine = r2(q.mine + q.ay);
    q.state = r2(q.state + add);
    q.fund = r2(q.fund + q.ay + add);
  }
}

// ---- what is left over ----------------------------------------------------------------------------------------------------------------------------------
/** What stays at the bank whatever the rule is: two months of living. */
const cushion = (w: World): number => (w.player.home.rent + 700) * 2 + owedOnCard(w.player);
function sweep(w: World, m: number): void {
  const p = w.player,
    f = p.fin,
    how = p.routine.save ?? "dur",
    over = r2(f.bank - cushion(w));
  if (how === "dur" || f.icra || over < 300) return;
  if (how === "vadeli") {
    if (f.deposit) return;
    f.bank = r2(f.bank - over);
    f.deposit = { kind: "mevduat", amount: over, rate: depositRate(w), since: m, until: m + 32 * DAY };
    return;
  }
  const k = how === "altin" ? "altin" : "usd",
    price = priceOf(w.eco, k) * 1.012,
    units = r2(over / price);
  if (!(units > 0)) return;
  const cost = r2(units * price);
  f.bank = r2(f.bank - cost);
  f[k] = r2(f[k] + units);
  f.cost[k] = r2((f.cost[k] ?? 0) + cost);
}

// ---- the gold day -------------------------------------------------------------------------------------------------------------------------------------------
const TEN = 10,
  TEA = 45;
const seat = (w: World, id: string): Npc | undefined => w.npcs.find((n) => n.id === id && n.hidden !== "away");
/** The first Sunday of the month after this one, at three. */
const nextSunday = (m: number): number => {
  let d = nextMonthStart(dayOf(m));
  while (dowOf(d * DAY) !== 6) d++;
  return d * DAY + hm(15);
};
/** The next of them, for whoever keeps an agenda. */
export function gunDate(w: World): { m: number; note: string } | null {
  const g = w.player.bills?.gun,
    host = hostOf(w);
  return g ? { m: g.next, note: host === "sen" ? "bu ay sende" : `${genitive(sender(w, host))} evinde · bir çeyrek` } : null;
}
/** Whose turn it is this time. */
export function hostOf(w: World): string {
  const g = w.player.bills?.gun;
  return !g ? "" : g.k === g.turn ? "sen" : g.who[(g.k < g.turn ? g.k : g.k - 1) % g.who.length];
}
function invite(w: World, m: number): void {
  const p = w.player;
  if (p.bills?.gun || (p.done.gunsor ?? -1e9) > dayOf(m) - 400 || dayOf(m) < 45) return;
  const asker = ["muzeyyen", "sukran", "gulsum", "hacer"].map((id) => seat(w, id)).filter((n): n is Npc => !!n && (n.rel.player ?? 0) >= 24 && !!p.met[n.id]).sort((a, b) => (b.rel.player ?? 0) - (a.rel.player ?? 0))[0];
  if (!asker) return;
  p.done.gunsor = dayOf(m);
  p.career.at = { k: "para", id: "gun", m, what: asker.id };
}
function sit(w: World, by: string): string {
  const b = billsOf(w),
    m = minuteOf(w),
    // whoever likes the player and one another best; women first, as it has always been, and whoever is let in
    who = [...w.npcs].filter((n) => n.id !== by && n.age >= 24 && n.hidden !== "away").sort((a, c) => (c.rel.player ?? 0) + (WOMEN.has(c.id) ? 45 : 0) - (a.rel.player ?? 0) - (WOMEN.has(a.id) ? 45 : 0)).slice(0, TEN - 2).map((n) => n.id);
  b.gun = { who: [by, ...who], k: 0, turn: Math.floor(hash(w.seed, dayOf(m), 7841) * TEN), next: nextSunday(m), by, miss: 0 };
  return GUN.girdi.replace("{k}", String(b.gun.turn + 1)).replace("{n}", sender(w, by));
}
function dayOfGold(w: World, m: number): void {
  const p = w.player,
    g = p.bills?.gun;
  if (!g) return;
  if (m >= g.next - 6 * 60 && !p.done[`gun:${g.next}`]) {
    p.done[`gun:${g.next}`] = 1;
    const host = hostOf(w);
    text(w, g.by, host === "sen" ? "Bugün gün sende, saat üçte. Kısırı tuzsuz yapma, sonra konuşuyorlar." : one(w, GUN.gunu, 1).replace("{nin}", genitive(sender(w, host))), { read: true });
  }
  if (m < g.next) return;
  delete p.done[`gun:${g.next}`];
  p.career.at = { k: "para", id: "gunde", m, what: hostOf(w) };
}
const pass = (w: World): void => {
  const b = billsOf(w),
    g = b.gun!;
  g.k++;
  g.next = nextSunday(minuteOf(w));
  if (g.k < TEN) return;
  text(w, g.by, GUN.bitti.replace("{n}", sender(w, g.by)), { read: true });
  b.gun = null;
  w.player.done.gunsor = dayOf(minuteOf(w)) - 270; // asked again before long
};
export function gunView(w: World): View | null {
  const p = w.player,
    at = p.career.at!,
    g = p.bills?.gun,
    host = at.id === "gun" ? at.what! : at.what === "sen" ? g?.by ?? "" : at.what!,
    n = w.npcs.find((q) => q.id === host) ?? w.npcs[0],
    coin = r2(coinOf(w) * 1.02),
    poor = p.money + p.fin.bank < coin;
  if (at.id === "gun")
    return { k: "para", title: "Altın günü", who: { name: n.title, look: n.look }, text: GUN.davet[hashStr(n.id) % GUN.davet.length].replaceAll("{n}", n.title), ways: [{ id: "gir", label: `Gir · ayda bir çeyrek, şimdi ${tl(coin)}`, far: true }, { id: "yok", label: "Teşekkür et, girme" }] };
  if (at.what === "sen")
    return { k: "para", title: "Gün sende", who: { name: n.title, look: n.look }, text: `${n.title} kapıda, arkasında yedi kişi, onların da arkasında yedi tabak. "Çayı koydun mu?"`, ways: [...(p.money + p.fin.bank >= TEA ? [{ id: "agirla", label: `Sofrayı kur · ${tl(TEA)}` }] : []), { id: "kisa", label: "Çayla geçiştir" }] };
  return {
    k: "para", title: "Gün var", who: { name: n.title, look: n.look }, text: `${n.title} kapıyı açtı; içeriden sekiz kişi aynı anda "hoş geldin" dedi, üçü ismini yanlış söyledi. Masanın ortasında boş bir kese.`,
    ways: [...(poor ? [] : [{ id: "git", label: `Çeyreğini koy, otur · ${tl(coin)}` }, { id: "yolla", label: `Çeyreği bırak, çık · ${tl(coin)}` }]), { id: "yok", label: poor ? "Bu ay yok, söyle" : "Bu ay koyma", ...(poor ? {} : { far: true }) }],
  };
}
export function gunAct(w: World, id: string): string {
  const p = w.player,
    at = p.career.at!,
    g = p.bills?.gun;
  p.career.at = null;
  if (at.id === "gun") {
    if (id === "gir") return sit(w, at.what!);
    return GUN.hayir.replaceAll("{n}", sender(w, at.what!));
  }
  if (!g) return "";
  const coin = r2(coinOf(w) * 1.02);
  if (at.what === "sen") {
    if (id === "agirla") fromPurse(w, TEA, "ikram");
    if (p.family) p.family.gold += TEN - 1;
    else p.money = r2(p.money + coinOf(w) * (TEN - 1));
    for (const q of g.who) like(w, q, id === "agirla" ? 3 : -1);
    p.house.dirt = Math.min(100, (p.house.dirt ?? 0) + 18);
    bump(p, "moral", 7);
    bump(p, "sosyallik", 1);
    if (!w.paper) hold(w, "gun", 110);
    pass(w);
    return one(w, GUN.sira, 2);
  }
  if (id === "yok") {
    g.miss++;
    for (const q of g.who) like(w, q, -5);
    if (g.miss >= 2) {
      const took = g.k > g.turn;
      if (took) {
        for (const q of g.who) like(w, q, -24);
        bump(p, "itibar", -9);
      }
      billsOf(w).gun = null;
      return took ? GUN.kacti : GUN.atildi.replace("{n}", sender(w, g.by));
    }
    pass(w);
    return GUN.yok.replaceAll("{n}", sender(w, g.by));
  }
  fromPurse(w, coin, "birikim");
  const host = w.npcs.find((q) => q.id === at.what),
    laf = id === "git" && host ? hear(w, host) : null;
  if (id === "git") {
    for (const q of g.who) like(w, q, 2);
    bump(p, "moral", 3);
    bump(p, "sosyallik", 0.8);
    if (!w.paper) hold(w, "gun", 110);
  } else like(w, at.what!, 0.5);
  pass(w);
  return id === "git" ? one(w, GUN.oturdu, 3).replace("{laf}", laf ? cap(laf) : "Kimse kimse hakkında bir şey söylemedi. Tarihe geçti.") : "Keseye bir çeyrek düştü, ses çıkardı. Sen çıkmadan konuşma başlamıştı.";
}
/** Out of it by one's own wish: before one's turn that is a pity, after it there is a word for it. */
export function leaveGun(w: World): string {
  const b = billsOf(w),
    g = b.gun;
  if (!g) return "";
  b.gun = null;
  if (g.k <= g.turn) {
    // what was put in comes back one day; people keep their word here even when one does not
    if (g.k && w.player.family) w.player.family.gold += g.k;
    for (const q of g.who) like(w, q, -3);
    return g.k ? `Çıktın. Koyduğun ${g.k} çeyreği kesesiyle geri verdiler, börek tarifini vermediler.` : "Çıktın. Yerine biri bulundu bile; kısırı da senden iyi yapıyormuş.";
  }
  for (const q of g.who) like(w, q, -24);
  bump(w.player, "itibar", -9);
  return GUN.kacti;
}

// ---- the coin with no other side ------------------------------------------------------------------------------------------------------------------------
/** The first of November 2017, and the morning the exchange did not open. */
export const COIN_FROM = 197;
export const COIN_FELL = 1464;
/** What one of them costs in dollars. Between the ends of two months it goes from the one to the other and shakes on the way; after the last
 *  month anybody knows it goes on by itself, the same way for the same life. */
export function coinUsd(w: World, m: number): number {
  const d = dateOf(m),
    k = (d.y - 2017) * 12 + d.mo - 11, // the end of November 2017 is the first
    t = Math.min(1, d.d / 30),
    last = COIN.usd.length - 1,
    end = (i: number): number => {
      if (i < 0) return COIN.usd[0] * 0.64;
      if (i <= last) return COIN.usd[i];
      const y = (i - last) / 12;
      return COIN.usd[last] * 1.04 ** y * Math.exp(0.42 * Math.sin(y * 1.6 + (w.seed % 7)) + 0.24 * Math.sin(y * 4.3 + (w.seed % 11)) - 0.42 * Math.sin(w.seed % 7) - 0.24 * Math.sin(w.seed % 11));
    },
    a = end(k - 1),
    b = end(k),
    day = dayOf(m),
    shake = (q: number): number => hash(w.seed & 0xffff, q, 7851) - 0.5,
    now = shake(day) + (shake(day + 1) - shake(day)) * (todOf(m) / 1440);
  return a * (b / a) ** t * (1 + now * 0.09);
}
/** And in the lira everything is kept in. */
export const coinPrice = (w: World, m = minuteOf(w)): number => coinUsd(w, m) * w.eco.usd;
export const coinOpen = (m: number): boolean => dayOf(m) >= COIN_FROM && (dayOf(m) < COIN_FELL || dayOf(m) >= COIN_FELL + 40);
const purseOf = (w: World): { n: number; cold: number; cost: number } => (w.player.fin.coin ??= { n: 0, cold: 0, cost: 0 });
/** A little key with a screen, for whoever does not trust the place it was bought at. */
export const KEY_PRICE = 290;
const r6 = (v: number): number => Math.round(v * 1e6) / 1e6;
export function buyCoin(w: World, sum: number): string {
  const p = w.player,
    m = minuteOf(w);
  if (!coinOpen(m)) return "Sayfa açılmıyor. Dönen bir halka var, dönmeye devam ediyor.";
  if (p.fin.icra) return "İcra dosyan varken hesap açmıyorlar.";
  if (p.fin.bank < sum) return `Bankada ${tl(sum)} yok. Mangır'ın umurunda değil.`;
  const c = purseOf(w),
    units = r6((sum * 0.997) / coinPrice(w));
  if (!(units > 0)) return "O paraya ondalık bile vermiyorlar.";
  p.fin.bank = r2(p.fin.bank - sum);
  watch.purse?.("mangır", -sum);
  c.n = r6(c.n + units);
  c.cost = r2(c.cost + sum);
  p.done.mangir = (p.done.mangir ?? 0) + 1;
  return `${tl(sum)} verdin, ${units.toLocaleString("tr", { maximumFractionDigits: 6 })} MNGR aldın. Elinde bir şey yok; mesele de bu.`;
}
export function sellCoins(w: World, part = 1): string {
  const p = w.player,
    c = purseOf(w),
    all = r6(c.n + c.cold),
    units = r6(all * part);
  if (!coinOpen(minuteOf(w))) return "Sayfa açılmıyor. Satmak için de açılması gerekiyormuş.";
  if (!(units > 0)) return "Satacak Mangır'ın yok.";
  const got = r2(units * coinPrice(w) * 0.997),
    basis = r2(c.cost * part);
  const a = Math.min(c.n, units);
  c.n = r6(c.n - a);
  c.cold = r6(c.cold - (units - a));
  c.cost = r2(c.cost - basis);
  p.fin.bank = r2(p.fin.bank + got);
  watch.purse?.("mangır", got);
  bump(p, "moral", Math.max(-6, Math.min(6, (got - basis) / 250)));
  return got >= basis ? `Sattın: ${tl(got)}. ${tl(r2(got - basis))} kazandın; kahvede bunu kimseye anlatmamak zor olacak.` : `Sattın: ${tl(got)}. ${tl(r2(basis - got))} eksik. "Uzun vadeliydi," dersin.`;
}
export function moveCold(w: World): string {
  const p = w.player,
    c = purseOf(w);
  if (!p.inv.kasa) {
    if (p.fin.bank + p.money < KEY_PRICE) return `Cüzdan cihazı ${tl(KEY_PRICE)}; o kadar yok.`;
    fromPurse(w, KEY_PRICE, "mangır");
    p.inv.kasa = 1;
  }
  if (!(c.n > 0)) return "Cihaz geldi, anahtarlık gibi. İçine koyacak bir şey bulunca iş tamam.";
  c.cold = r6(c.cold + c.n);
  c.n = 0;
  return "Mangır'ın cihaza geçti. Yirmi dört kelimeyi bir kâğıda yazdın, kâğıdı bir yere koydun. Yeri de bir yere yazdın.";
}
export const coinWorth = (w: World): number => r2(((w.player.fin.coin?.n ?? 0) + (w.player.fin.coin?.cold ?? 0)) * coinPrice(w));
function coinDay(w: World, m: number): void {
  const c = w.player.fin.coin,
    day = dayOf(m);
  if (day === COIN_FROM) text(w, "banka", COIN.geldi, { read: true });
  // a warning from somebody who knows somebody, three times, weeks before
  if (c?.n && [COIN_FELL - 45, COIN_FELL - 20, COIN_FELL - 5].includes(day)) {
    const who = [...w.player.phone.who].map((id) => seat(w, id)).filter((n): n is Npc => !!n).sort((a, b) => (b.rel.player ?? 0) - (a.rel.player ?? 0))[0];
    text(w, who?.id ?? "gizli", COIN.uyari[[COIN_FELL - 45, COIN_FELL - 20, COIN_FELL - 5].indexOf(day)], { kind: "mangir" });
  }
  if (day === COIN_FELL && c) {
    const lost = c.n;
    if (lost > 0) {
      const share = lost / (lost + c.cold);
      c.n = 0;
      c.cost = r2(c.cost * (1 - share));
      bump(w.player, "moral", -14);
      text(w, "banka", `${COIN.batti} ${COIN.gitti.replace("{n}", lost.toLocaleString("tr", { maximumFractionDigits: 6 }))}`, { kind: "bilgi" });
    } else if (c.cold > 0) text(w, "banka", `${COIN.batti} ${COIN.kurtuldu}`, { read: true });
    w.feed.push({ m, text: "Mangır borsası bu sabah açılmadı; iskelede üç kişi telefonuna bakıyor." });
  }
}

/** Once a minute; what it does is on certain days. */
export function nestMinute(w: World, m: number): void {
  const tod = todOf(m);
  if (tod % 10) return;
  const p = w.player,
    d = dateOf(m).d;
  if (tod === hm(10) && d === 10) besMonth(w, m);
  if (tod === hm(11) && d === 6) sweep(w, m);
  if (tod === hm(9)) coinDay(w, m);
  const free = !(p.held || p.sleepUntil || p.career.at || w.convo || w.fight || w.over);
  if (free) dayOfGold(w, m);
  if (free && !p.career.at && tod === hm(17, 30) && hash(w.seed, dayOf(m), 7861) < 0.04) invite(w, m);
}
/** What the whole nest is worth, for whoever adds up a life. */
export const nestWorth = (w: World): number => r2(besWorth(w).now + coinWorth(w));
