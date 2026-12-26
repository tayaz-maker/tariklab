// What a home costs by the month besides its walls. A meter turns with whatever stands in the flat and whoever lives in it; it is read, the
// bill comes, the bank pays it on the last day if there is anything to pay it with, and if nobody pays for three weeks after that somebody
// comes with a seal. No light: no screen, no fridge, a candle. No water: no cooking, no washing. No line: no work on a computer worth
// sending. And the memberships, the first month of which is free. The words are in world/money/bills.ts; both come after the first screen.
import type { Bill, BillKind, Bills, Player, World } from "../../core/types.ts";
import { DAY, dateOf, dateText, dayOf, hm, minuteOf, todOf } from "../../core/time.ts";
import { hash, hashStr } from "../../core/rng.ts";
import { r2, tl } from "../../core/money.ts";
import { levelIn, monthNo } from "../../core/prices.ts";
import { BOXES, BREACH, CLUBS, LINES, NAMES, POWER, PROMISE, REOPEN, SAID, WATER } from "../../world/money/bills.ts";
import { bill, kidsOf, minor, withMe } from "../family/child.ts";
import { halfRent, metersOf, shareOfSpouse } from "../family/household.ts";
import { profitOf } from "../work/shop.ts";
import { atHome } from "../family/house.ts";
import { PLAN, planOn, text } from "../phone.ts";
import { able, spend } from "./purse.ts";
import { watch } from "../time/routine.ts";
import { bump } from "../stats.ts";

/** A sum that stood in a table in the lira of its own day, half year by half year, in the lira everything is kept in; past the end of the table
 *  it goes up with everything else. */
export function dated(t: { y17: number; h: number[] }, m: number): number {
  const i = monthNo(m),
    k = Math.floor(i / 6),
    last = t.h.length - 1;
  return i < 0 ? t.y17 : k <= last ? t.h[k] / levelIn(i) : t.h[last] / levelIn(last * 6 + 3);
}
const homeKey = (p: Player): number => hashStr(`${p.home.prop ?? ""}/${p.home.tier}/${p.home.since ?? 0}`);
/** Nobody who already worked on a screen at home wakes up without a line. */
export function billsOf(w: World): Bills {
  const p = w.player;
  return (p.bills ??= (() => {
    const line = [...p.house.items.map((q) => q.k), ...p.house.box].includes("bilgisayar") || p.free.on.some((q) => q === "tasarim" || q === "yazilim");
    return { el: 0, su: 0, due: [], cut: {}, auto: true, net: line ? "ev" : "", soz: 0, uye: {}, f: { ev: homeKey(p) } };
  })());
}
const off = (p: Player, k: BillKind): boolean => p.bills?.cut[k] !== undefined;
/** Whether there is light, and water in the tap. */
// (and while the whole street has none, neither has whoever has paid: sim/time/donem.ts)
export const powerOn = (p: Player): boolean => !off(p, "el") && !p.donem?.f.karanlik;
export const waterOn = (p: Player): boolean => !off(p, "su") && !p.donem?.f.susuz;
/** How well one is connected at home: a line of one's own, the telephone standing in for it, or nothing. */
export const lineAt = (w: World): 0 | 1 | 2 => (powerOn(w.player) && billsOf(w).net && !off(w.player, "net") ? 2 : planOn(w) ? 1 : 0);

// ---- what turns the meter ------------------------------------------------------------------------------------------------------------------------
/** Kilowatt hours a day of whatever stands in the flat. */
const HUNGRY: Record<string, number> = { tv: 0.35, bilgisayar: 0.55, camasir: 0.45, akvaryum: 0.5, pikap: 0.05, radyo: 0.04, lamba: 0.12, dikis: 0.06, konsol: 0.12 };
const GONE = new Set(["asker", "cezaevi", "tutuklu", "memleket", "hastane", "uzak"]);
/** How many live there, a child for half. */
const heads = (p: Player, m: number): number => 1 + (p.love.stage === 4 ? 1 : 0) + (p.ortak ? 1 : 0) + p.love.kids.filter((k) => minor(k, m) && withMe(k, m)).length * 0.5;
export function powerADay(p: Player, m: number): number {
  const mo = dateOf(m).mo,
    things = p.house.items.map((q) => q.k).reduce((s, k) => s + (HUNGRY[k] ?? 0), 0),
    n = heads(p, m) - (GONE.has(p.held ?? "") ? 1 : 0);
  return r2(0.9 + (mo >= 11 || mo <= 2 ? 0.4 : 0) + n * 1.05 + (n > 0 ? things : things * 0.2));
}
export const waterADay = (p: Player, m: number): number => Math.max(0, heads(p, m) - (GONE.has(p.held ?? "") ? 1 : 0)) * 0.115 + (p.house.items.some((q) => q.k === "camasir") ? 0.02 : 0);
/** What a month of it comes to, as things stand: for whoever wants to know before the bill does. */
export function monthOf(w: World, k: BillKind): number {
  const p = w.player,
    m = minuteOf(w);
  return r2(k === "el" ? powerADay(p, m) * 30 * dated(POWER, m) : k === "su" ? waterADay(p, m) * 30 * dated(WATER, m) : (LINES[billsOf(w).net]?.price ?? 0));
}

// ---- the letter box ----------------------------------------------------------------------------------------------------------------------------------
const FROM: Record<BillKind, string> = { el: "elektrik", su: "suidare", net: "net" },
  /** The day of the month each is read on, and how long there is to pay. */
  READ: Record<BillKind, number> = { el: 8, su: 14, net: 20 },
  DAYS = 12,
  PATIENCE = 20;
const one = <T>(w: World, l: readonly T[], k: number): T => l[Math.floor(hash(w.seed, dayOf(minuteOf(w)), 7600 + k) * l.length)];
function post(w: World, k: BillKind, sum: number, n: number): void {
  const b = billsOf(w),
    m = minuteOf(w),
    bill: Bill = { k, sum: r2(sum), m, by: (dayOf(m) + DAYS) * DAY + hm(17) },
    words = one(w, SAID[k], hashStr(k)).replace("{n}", String(Math.round(n))).replace("{tl}", tl(bill.sum)).replace("{gun}", dateText(bill.by, false));
  b.due.push(bill);
  text(w, FROM[k], words, b.auto ? { read: true } : { kind: "fatura", ref: k, opts: [{ id: "ode", label: `Öde · ${tl(bill.sum)}` }], until: bill.by });
}
/** Everything owed for one of them. */
export const owedFor = (w: World, k: BillKind): number => r2(billsOf(w).due.filter((q) => q.k === k).reduce((s, q) => s + q.sum, 0));
/** Pay what is owed for one of them: all of it, and what was cut comes back on. */
export function payBill(w: World, k: BillKind): string {
  const b = billsOf(w),
    sum = owedFor(w, k);
  if (!sum) return "Ödenecek bir şey yok. Tadını çıkar, sekiz gün sürer.";
  const own = spend(w.player, sum, "fatura");
  if (own === null) return `${NAMES[k]} için ${tl(sum)} gerekiyor.`;
  watch.purse?.("fatura", -own);
  b.due = b.due.filter((q) => q.k !== k);
  if (b.cut[k] === undefined) return `${NAMES[k]} ödendi: ${tl(sum)}.`;
  delete b.cut[k];
  text(w, FROM[k], SAID.ac[k], { read: true });
  return SAID.ac[k];
}
/** The last day of a bill, and the day the seal comes. */
function chase(w: World, m: number): void {
  const b = billsOf(w);
  for (const q of [...b.due]) {
    if (!b.due.includes(q) || m < q.by) continue;
    if (!q.late) {
      if (b.auto && able(w.player, "fatura") >= owedFor(w, q.k)) {
        payBill(w, q.k);
        continue;
      }
      q.late = true;
      q.sum = r2(q.sum * 1.02);
      text(w, FROM[q.k], one(w, SAID.gec, 3).replace("{ad}", NAMES[q.k]).replace("{tl}", tl(owedFor(w, q.k))), { kind: "fatura", ref: q.k, opts: [{ id: "ode", label: `Öde · ${tl(owedFor(w, q.k))}` }], until: q.by + PATIENCE * DAY });
    } else if ((b.auto || q.old) && able(w.player, "fatura") >= owedFor(w, q.k) + 40) {
      // of a flat one has left nothing can be cut off any more: it comes out of the account as soon as there is something in it
      if (q.old) text(w, FROM[q.k], `Eski evin ${NAMES[q.k].toLocaleLowerCase("tr")} borcu hesabından çekildi: ${tl(owedFor(w, q.k))}.`, { read: true });
      payBill(w, q.k);
    } else if (!q.old && m >= q.by + PATIENCE * DAY && b.cut[q.k] === undefined) {
      b.cut[q.k] = m;
      q.sum = r2(q.sum + REOPEN[q.k]);
      bump(w.player, "moral", -5);
      w.toast = { text: SAID.kes[q.k], tick: w.tick };
      text(w, FROM[q.k], `${SAID.kes[q.k]} Açılması ${tl(owedFor(w, q.k))}.`, { kind: "fatura", ref: q.k, opts: [{ id: "ode", label: `Öde, açtır · ${tl(owedFor(w, q.k))}` }], until: m + 365 * DAY });
    }
  }
}

// ---- the line ----------------------------------------------------------------------------------------------------------------------------------------------
export function takeLine(w: World, id: string): string {
  const b = billsOf(w),
    q = LINES[id];
  if (!q || b.net === id) return "";
  if (owedFor(w, "net")) return "Önce eski faturayı istiyorlar.";
  const was = b.net;
  b.net = id;
  b.soz = minuteOf(w) + PROMISE * 30 * DAY;
  return was ? `Hız değişti: ${q.name}, ayda ${tl(q.price)}. Söz yeniden yirmi dört ay.` : `Bağlandı: ${q.name}, ayda ${tl(q.price)}. Teknisyen kabloyu kapının altından geçirdi, "geçici" dedi.`;
}
/** What leaving before the promise is up costs. */
export const breach = (w: World): number => r2(Math.max(0, Math.ceil((billsOf(w).soz - minuteOf(w)) / (30 * DAY))) * BREACH);
export function dropLine(w: World): string {
  const b = billsOf(w),
    fee = breach(w);
  if (!b.net) return "";
  if (fee) post(w, "net", fee, 0);
  b.net = "";
  return fee ? `Hat kapandı. Sözün vardı; cayma bedeli ${tl(fee)} faturaya yazıldı.` : "Hat kapandı. Modemi geri istediler, kabloyu istemediler.";
}

// ---- memberships --------------------------------------------------------------------------------------------------------------------------------------------
export function join(w: World, id: string): string {
  const b = billsOf(w),
    q = CLUBS[id],
    m = minuteOf(w);
  if (!q || b.uye[id]) return "";
  b.uye[id] = { since: m, next: m + 30 * DAY, used: 0, idle: 0 };
  return `${q.name}: ilk ay bedava. Sonrası ayda ${tl(q.price)}; hatırlatmazlar.`;
}
export function leave(w: World, id: string): string {
  const b = billsOf(w);
  if (!b.uye[id]) return "";
  delete b.uye[id];
  return `${CLUBS[id].name.split(" ·")[0]} üyeliğin bitti. "Seni özleyeceğiz" yazdılar; otomatik.`;
}
/** Once a day, late: what was watched and listened to, and what is due. */
function clubs(w: World, m: number): void {
  const p = w.player,
    b = billsOf(w),
    away = GONE.has(p.held ?? "");
  for (const id in b.uye) {
    const u = b.uye[id],
      q = CLUBS[id];
    if (!q) {
      delete b.uye[id];
      continue;
    }
    if (!away && ((id === "perde" && lineAt(w) && powerOn(p) && (w.paper ? hash(w.seed, dayOf(m), 7621) < 0.4 : atHome(w))) || (id === "kulak" && planOn(w)))) {
      u.used++;
      bump(p, "moral", id === "perde" ? 0.5 : 0.2);
    }
    if (m < u.next) continue;
    u.next += 30 * DAY;
    const own = spend(p, q.price, "üyelik");
    if (own === null) {
      delete b.uye[id];
      text(w, "uyelik", `${q.name.split(" ·")[0]}: ödeme alınamadı, üyeliğin bitti. Kapıyı nazikçe kapattılar.`, { read: true });
      continue;
    }
    watch.purse?.("üyelik", -own);
    p.done.uyelik = r2((p.done.uyelik ?? 0) + q.price);
    if (id === "sandik") {
      bump(p, "moral", 1);
      text(w, "uyelik", `Ayın kutusu geldi. ${one(w, BOXES, 5)}`, { read: true });
      continue;
    }
    u.idle = u.used ? 0 : u.idle + 1;
    u.used = 0;
    if (u.idle && u.idle % 2 === 1) text(w, "uyelik", q.idle.replace("{tl}", tl(q.price)), { read: true });
  }
}

/** A month as things stand, coming in and going out: only what comes and goes by itself, not what is earned or spent by the day. */
export function monthSum(w: World): { in: [string, number][]; out: [string, number][] } {
  const p = w.player,
    m = minuteOf(w),
    f = p.fin,
    b = billsOf(w),
    c = p.career,
    list = (l: [string, number][]): [string, number][] => l.filter(([, v]) => v > 0.004),
    es = p.love.stage === 4 && p.love.es ? shareOfSpouse(w).by : 0,
    kids = r2(kidsOf(w).reduce((s, k) => s + bill(k, m).reduce((q, [, v]) => q + v, 0), 0));
  return {
    in: list([["Maaş", c.job?.pay ?? 0], ["Emekli aylığı", c.pension], ["Eşinden eve", es], ["Ev arkadaşından", p.ortak ? r2(halfRent(w) + metersOf(w)) : 0], ["Kiracılardan", p.props.reduce((s, q) => s + (q.tenant?.rent ?? 0), 0)], ["Dükkândan, son ay gibi", p.shop && p.shop.log.length >= 24 ? Math.max(0, profitOf(p.shop)) : 0]]),
    out: list([
      ["Kira", p.home.rent], ["Elektrik, su, internet", r2(monthOf(w, "el") + monthOf(w, "su") + monthOf(w, "net"))], ["Üyelikler", Object.keys(b.uye).reduce((s, id) => s + (CLUBS[id]?.price ?? 0), 0)], ["Telefon", r2((PLAN.price * 30) / PLAN.days)], ["Çocuklar", kids],
      ["Nafaka", p.love.nafaka], ["Eve, eşinden başka", es < 0 ? -es : 0], ["Kredi taksiti", f.loan?.instalment ?? 0], ["Konut kredisi", f.mortgage?.instalment ?? 0], ["Kart taksitleri", f.card?.taksit.reduce((s, q) => s + q.sum, 0) ?? 0], ["Emekliliğe", f.bes?.ay ?? 0], ["Dükkânın zararı", p.shop && p.shop.log.length >= 24 ? Math.max(0, -profitOf(p.shop)) : 0],
    ]),
  };
}

/** The last days there are, for whoever keeps an agenda: of each bill, of a cut that is coming, and of a statement. */
export function billDates(w: World): { id: string; m: number; title: string; note: string; heavy: boolean }[] {
  const p = w.player,
    b = p.bills,
    c = p.fin.card,
    have = r2(p.money + p.fin.bank),
    out: { id: string; m: number; title: string; note: string; heavy: boolean }[] = [];
  for (const k of ["el", "su", "net"] as const) {
    const q = b?.due.find((x) => x.k === k);
    if (!b || !q) continue;
    const sum = owedFor(w, k);
    if (b.cut[k] !== undefined) out.push({ id: `fatura:${k}`, m: minuteOf(w), title: `${NAMES[k]} kesik`, note: `açılması ${tl(sum)}`, heavy: true });
    else out.push({ id: `fatura:${k}`, m: q.late ? q.by + PATIENCE * DAY : q.by, title: q.late ? `${NAMES[k]} kesilecek` : `${NAMES[k]} faturası`, note: `${tl(sum)} · ${b.auto && !q.late ? "bankadan çekilir" : "Telefon › Bankam"}`, heavy: !!q.late || !b.auto || have < sum });
  }
  if (c?.by && c.owed) out.push({ id: "ekstre", m: c.by, title: "Kart ekstresi", note: `${tl(c.owed)} · en az ${tl(Math.min(c.min, c.owed))}`, heavy: b?.auto === false || have < c.min });
  return out;
}

/** Once a minute; what it does is a few times a day. */
export function billsMinute(w: World, m: number): void {
  const tod = todOf(m);
  if (tod % 10) return;
  const p = w.player,
    b = billsOf(w);
  if (tod === hm(0, 10)) {
    // another door has other meters: what was cut is cut behind the old one, what was owed is owed all the same
    if (b.f.ev !== homeKey(p)) {
      b.f.ev = homeKey(p);
      delete b.cut.el;
      delete b.cut.su;
      for (const q of b.due) if (q.k !== "net") q.old = true;
    }
    if (powerOn(p)) b.el = r2(b.el + powerADay(p, m));
    if (waterOn(p)) b.su = Math.round((b.su + waterADay(p, m)) * 1000) / 1000;
  }
  if (tod === hm(10)) {
    const d = dateOf(m).d;
    // whoever shares the flat gives their half with the rent (sim/family/household.ts)
    if (d === READ.el && b.el) {
      post(w, "el", b.el * dated(POWER, m), b.el);
      b.el = 0;
    }
    if (d === READ.su && b.su) {
      post(w, "su", b.su * dated(WATER, m), b.su);
      b.su = 0;
    }
    if (d === READ.net && b.net && !off(p, "net")) post(w, "net", LINES[b.net]?.price ?? 0, 0);
  }
  if (tod === hm(12) && !GONE.has(p.held ?? "")) {
    if (!powerOn(p)) {
      bump(p, "moral", -1.2);
      if ((p.inv.erzak ?? 0) > 0) p.inv.erzak!--; // the fridge is a cupboard now
    }
    if (!waterOn(p)) {
      bump(p, "moral", -1);
      p.house.dirt = Math.min(100, (p.house.dirt ?? 0) + 5);
    }
  }
  if (tod === hm(17) && b.due.length) chase(w, m);
  if (tod === hm(22, 30)) clubs(w, m);
}
