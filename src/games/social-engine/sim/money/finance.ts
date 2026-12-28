import type { Fin, World } from "../../core/types.ts";
import { rnd } from "../../core/rng.ts";
import { DAY, dateText, dowOf, hm, minuteOf, todOf } from "../../core/time.ts";
import { num, pct, r2, tl } from "../../core/money.ts";
import { unit } from "../../core/prices.ts";
import { genitive } from "../../core/suffix.ts";
import { STOCKS, changeOf, priceOf, quoteOf } from "./market.ts";
import { bump } from "../stats.ts";
import { onPayroll } from "../work/career.ts";
import { profitOf, shopWorth } from "../work/shop.ts";
import { valueOf } from "./estate.ts";
import { ozelServeti } from "./ozel.ts";
import { kirasi } from "../family/tasinma.ts";
import { TRADES, rentalNow } from "../family/life.ts";
import { coinOf, sellCoin } from "../family/family.ts";
import { nestWorth } from "./nest.ts";
import { owedOnCard } from "./purse.ts";
import { kurumPl, sender } from "../phone.ts";

// Banking as it worked for an ordinary customer in 2017: a current account and its ATM, a
// 32-day time deposit or a participation account, a consumer loan with monthly instalments,
// and, when the instalments stop, enforcement (icra) and seizure (haciz).

export const emptyFin = (): Fin => ({ bank: 0, deposit: null, usd: 0, eur: 0, altin: 0, stocks: {}, bonds: [], loan: null, mortgage: null, sicil: 50, icra: null, cost: {} });

/** `amount` asks for a number and says of what; `not` is a word under the label and asks for nothing. */
export type Action = { id: string; label: string; amount?: string; not?: string; off?: string };
/** `soz`: words that are somebody else's, in the language they were written in. */
export type Group = { title: string; note?: string; /** What is drawn beside it (ui/play/zanaat.ts; "nikah": ui/street/varsova.ts). */ pic?: string; soz?: { t: string; dil: string; eser: string }; lines?: [string, string][]; actions: Action[] };
/** Long lists keep their entries separate, including any punctuation in a name. */
export type Row = [string, string, { pic: string; items: string[] }?];
export type View = { title: string; sub: string; lines: Row[]; groups: Group[]; closed?: string };

const FX_SPREAD = 0.004,
  GOLD_SPREAD = 0.008,
  COMMISSION = 0.002,
  STOPAJ = 0.15,
  TERM = 32,
  /** The least that is asked for at the counter. */
  LEAST = { hesap: 250, kredi: 500, tahvil: 100 };
/** What a ring costs. */
export const RING = 1450;
/** What a consumer loan costs a month: 1,39 in a hundred in spring 2017, and a good five points a year above what the bank pays for money ever since. */
export const loanRate = (w: World): number => (w.eco.lev === undefined || w.eco.lev === 1 ? 0.0139 : Math.round(((w.eco.faiz + 5.3) / 12) * 100) / 10000);

const weekday = (m: number): boolean => dowOf(m) < 5;
export const bankOpen = (m: number): boolean => weekday(m) && todOf(m) >= hm(9) && todOf(m) < hm(17);
export const jewellerOpen = (m: number): boolean => dowOf(m) < 6 && todOf(m) >= hm(9, 30) && todOf(m) < hm(19);
export const exchangeOpen = (m: number): boolean => weekday(m) && todOf(m) >= hm(10) && todOf(m) < hm(18);

/** What the bank would lend today: it looks at standing, connections and the credit record. */
export function loanLimit(w: World): number {
  const p = w.player;
  // somebody who has put a name under it speaks for whoever has a poor record (sim/family/vefa.ts)
  const kefil = !!p.vefa?.kefilim;
  if (p.fin.icra || p.fin.sicil < (kefil ? 8 : 25)) return 0;
  const wage = onPayroll(p) ? p.career.job!.pay * 4 : 0; // a payslip speaks for itself
  const shop = p.shop && p.shop.log.length >= 24 ? Math.max(0, Math.min(3000, profitOf(p.shop))) * 3 : 0; // and so does a till that rings
  return Math.min(kefil ? 60000 : 40000, Math.round(((1500 + wage + shop + p.stats.itibar * 90 + p.stats.nufuz * 120 + p.fin.sicil * 40) * (kefil ? 1.5 : 1)) / 250) * 250);
}
export const instalmentOf = (principal: number, months: number, rate = 0.0139): number => r2((principal * rate) / (1 - Math.pow(1 + rate, -months)));
export const loanLeft = (f: Fin): number => (f.loan ? r2(f.loan.instalment * (f.loan.months - f.loan.paid)) : 0);
/** What paying a home loan off today would take: the principal still outstanding. */
export const mortgageLeft = (f: Fin): number =>
  f.mortgage ? r2((f.mortgage.instalment * (1 - Math.pow(1 + f.mortgage.rate, -(f.mortgage.months - f.mortgage.paid)))) / f.mortgage.rate) : 0;
/** The annual rate a time deposit opened today would earn, before tax. */
export const depositRate = (w: World): number => Math.max(6, r2(w.eco.faiz - 1));

/** Lira value of everything held, at today's prices. */
export function netWorth(w: World): number {
  const f = w.player.fin,
    eco = w.eco;
  let v = w.player.money + f.bank + (f.deposit?.amount ?? 0) + f.usd * eco.usd + f.eur * eco.eur + f.altin * priceOf(eco, "altin");
  for (const k in f.stocks) v += f.stocks[k] * eco.stocks[k];
  for (const b of f.bonds) v += b.amount;
  for (const x of w.player.props) v += valueOf(w, x);
  if (w.player.ozel) v += ozelServeti(w);
  if (w.player.shop) v += shopWorth(w);
  if (w.player.biz) v += TRADES[w.player.biz.kind].cost * 0.55 + w.player.biz.cash;
  if (f.bes || f.coin) v += nestWorth(w);
  // what lies in the biscuit tin is money too, and so is what Sabri has down in his book
  v += (w.player.golge?.kirli ?? 0) - (w.player.golge?.sabri?.left ?? 0);
  return r2(v - loanLeft(f) - mortgageLeft(f) - (f.icra?.debt ?? 0) - owedOnCard(w.player));
}

/** Money earned by work passes through here: a quarter is withheld while goods are under seizure. */
export function earn(w: World, amount: number): number {
  const ic = w.player.fin.icra;
  if (!ic || ic.stage < 2) return amount;
  const cut = Math.min(ic.debt, r2(amount * 0.25));
  ic.debt = r2(ic.debt - cut);
  if (ic.debt <= 0) closeIcra(w);
  return r2(amount - cut);
}

function closeIcra(w: World): void {
  w.player.fin.icra = null;
  bump(w.player, "moral", 6);
  w.feed.push({ m: minuteOf(w), text: `${w.player.name} icra dosyasını kapattı.` });
}

// ---- the clock: maturities, instalments, enforcement ----------------------------------------
export function financeMinute(w: World, m: number): void {
  const p = w.player,
    f = p.fin;
  if (f.deposit && m >= f.deposit.until) {
    const d = f.deposit;
    // a participation account shares what the pool actually earned; nobody promised a rate
    const rate = d.kind === "katilim" ? Math.max(3, w.eco.faiz - 2.5 + (rnd(w) - 0.5) * 3) : d.rate;
    const gain = r2(d.amount * (rate / 100) * (TERM / 365) * (1 - STOPAJ));
    f.bank = r2(f.bank + d.amount + gain);
    f.deposit = null;
    w.toast = { text: `${d.kind === "katilim" ? "Katılım hesabının kâr payı" : "Vadeli hesabın faizi"} yattı: ${tl(gain)}.`, tick: w.tick };
  }
  for (let i = f.bonds.length - 1; i >= 0; i--) {
    const b = f.bonds[i];
    if (m < b.until) continue;
    f.bank = r2(f.bank + b.amount * (1 + (b.rate / 100) * 0.9));
    f.bonds.splice(i, 1);
    w.toast = { text: `Tahvilin vadesi doldu; anapara ve faiz hesabına geçti.`, tick: w.tick };
  }
  const loan = f.loan;
  if (loan && m >= loan.nextDue) {
    loan.nextDue += 30 * DAY;
    if (f.bank >= loan.instalment) {
      f.bank = r2(f.bank - loan.instalment);
      payInstalment(w);
    } else {
      loan.missed++;
      f.sicil = Math.max(0, f.sicil - 15);
      bump(p, "itibar", -1.5);
      bump(p, "moral", -3);
      w.toast = { text: `Kredi taksiti ödenemedi (${loan.missed}. gecikme). Hesabında ${tl(loan.instalment)} yoktu.`, tick: w.tick };
      if (loan.missed >= 3) {
        // the bank calls the whole loan in and hands it to its lawyers
        f.icra = { debt: r2((f.icra?.debt ?? 0) + loanLeft(f) * 1.15), since: f.icra?.since ?? m, stage: f.icra?.stage ?? 1 };
        f.loan = null;
        f.sicil = 0;
        bump(p, "itibar", -10);
        bump(p, "nufuz", -2);
        w.feed.push({ m, text: `Banka ${p.name} hakkında icra takibi başlattı; mahallede duyuldu.` });
      }
    }
  }
  const mg = f.mortgage;
  if (mg && m >= mg.nextDue) {
    mg.nextDue += 30 * DAY;
    if (f.bank >= mg.instalment) {
      f.bank = r2(f.bank - mg.instalment);
      mg.missed = 0;
      f.sicil = Math.min(100, f.sicil + 1);
      if (++mg.paid >= mg.months) {
        f.mortgage = null;
        bump(p, "itibar", 5);
        w.toast = { text: "Konut kredisi bitti. Ev artık bütünüyle senin.", tick: w.tick };
      }
    } else if (++mg.missed >= 3) {
      // the bank sells the house, takes what it is owed and hands back the rest
      const prop = p.props.find((x) => x.id === mg.prop),
        sale = prop ? valueOf(w, prop) * 0.85 : 0,
        left = r2(sale - mortgageLeft(f));
      p.props = p.props.filter((x) => x.id !== mg.prop);
      if (p.home.prop === mg.prop) p.home = { kind: "kira", tier: 0, rent: p.home.semt ? kirasi(w, 0, p.home.semt) : rentalNow(w, 0), prop: null, since: m, ...(p.home.semt ? { semt: p.home.semt } : {}) };
      f.mortgage = null;
      f.sicil = 0;
      if (left >= 0) f.bank = r2(f.bank + left);
      else f.icra = { debt: r2((f.icra?.debt ?? 0) - left), since: f.icra?.since ?? m, stage: f.icra?.stage ?? 1 };
      bump(p, "itibar", -8);
      bump(p, "moral", -15);
      w.feed.push({ m, text: `Banka ${genitive(p.name)} evini icradan sattırmış.` });
      w.toast = { text: "Üç taksit gecikti: banka ipoteği paraya çevirdi, ev elinden gitti.", tick: w.tick };
    } else {
      f.sicil = Math.max(0, f.sicil - 15);
      w.toast = { text: `Konut kredisi taksiti ödenemedi (${mg.missed}. gecikme).`, tick: w.tick };
    }
  }
  const ic = f.icra;
  if (ic && todOf(m) === hm(9)) {
    // every morning the enforcement office sweeps whatever sits in the bank
    const swept = Math.min(ic.debt, r2(Math.max(0, f.bank) + (f.deposit?.amount ?? 0)));
    if (swept > 0) {
      let left = swept;
      const fromBank = Math.min(Math.max(0, f.bank), left);
      f.bank = r2(f.bank - fromBank);
      left = r2(left - fromBank);
      if (left > 0 && f.deposit) {
        f.deposit.amount = r2(f.deposit.amount - left);
        if (f.deposit.amount <= 0) f.deposit = null;
      }
      ic.debt = r2(ic.debt - swept);
      w.toast = { text: `İcra dairesi hesabından ${tl(swept)} haczetti.`, tick: w.tick };
    }
    if (ic.debt <= 0) closeIcra(w);
    else if (ic.stage === 1 && m - ic.since >= 14 * DAY) {
      ic.stage = 2;
      const goods = Math.min(ic.debt, 600);
      ic.debt = r2(ic.debt - goods);
      bump(p, "itibar", -6);
      bump(p, "moral", -10);
      w.feed.push({ m, text: `Haciz memurları Martı Apartmanı'na geldi; ${genitive(p.name)} evinden eşya çıkarıldı.` });
      w.toast = { text: `Haciz geldi: evdeki eşya ${tl(goods)} karşılığı götürüldü. Kazancının dörtte biri kesilecek.`, tick: w.tick };
      if (ic.debt <= 0) closeIcra(w);
    }
  } else if (!ic && f.sicil < 50 && todOf(m) === hm(9)) f.sicil = Math.min(50, f.sicil + 0.2); // a record heals slowly
}

function payInstalment(w: World): void {
  const f = w.player.fin,
    loan = f.loan!;
  loan.paid++;
  f.sicil = Math.min(100, f.sicil + 2);
  if (loan.paid >= loan.months) {
    f.loan = null;
    f.sicil = Math.min(100, f.sicil + 10);
    bump(w.player, "itibar", 3);
    w.toast = { text: "Kredinin son taksiti ödendi. Borcun kalmadı.", tick: w.tick };
  }
}

// ---- what the player does at the counter ---------------------------------------------------------
const need = (amount: number): string | null => (!(amount > 0) ? "Önce tutarı yaz." : null);

function buy(w: World, asset: string, units: number, spread: number, whole = false): string {
  const p = w.player,
    f = p.fin;
  if (whole) units = Math.floor(units);
  if (!(units > 0)) return "Önce miktarı yaz.";
  const cost = r2(units * priceOf(w.eco, asset) * (1 + spread));
  if (p.money < cost) return `Bunun için ${tl(cost)} gerekiyor; cebinde ${tl(p.money)} var.`;
  p.money = r2(p.money - cost);
  if (asset === "usd" || asset === "eur" || asset === "altin") f[asset] = r2(f[asset] + units);
  else f.stocks[asset] = (f.stocks[asset] ?? 0) + units;
  f.cost[asset] = r2((f.cost[asset] ?? 0) + cost);
  return `${num(units, whole ? 0 : 2)} ${UNIT[asset] ?? "lot " + asset} aldın, ${tl(cost)} ödedin.`;
}

function sell(w: World, asset: string, units: number, spread: number, whole = false): string {
  const p = w.player,
    f = p.fin,
    held = asset === "usd" || asset === "eur" || asset === "altin" ? f[asset] : (f.stocks[asset] ?? 0);
  if (whole) units = Math.floor(units);
  if (!(units > 0)) return "Önce miktarı yaz.";
  if (units > held + 1e-9) return `Elinde o kadar yok; ${num(held, whole ? 0 : 2)} ${UNIT[asset] ?? "lot"} var.`;
  const got = r2(units * priceOf(w.eco, asset) * (1 - spread)),
    basis = r2(((f.cost[asset] ?? 0) * units) / held);
  p.money = r2(p.money + got);
  if (asset === "usd" || asset === "eur" || asset === "altin") f[asset] = r2(f[asset] - units);
  else if ((f.stocks[asset] -= units) <= 0) delete f.stocks[asset];
  f.cost[asset] = r2((f.cost[asset] ?? 0) - basis);
  const gain = r2(got - basis);
  if (gain > 0) bump(p, "moral", Math.min(4, gain / 200));
  else if (gain < 0) bump(p, "moral", Math.max(-4, gain / 200));
  return `${num(units, whole ? 0 : 2)} ${UNIT[asset] ?? "lot " + asset} sattın, ${tl(got)} aldın (${gain >= 0 ? "kâr" : "zarar"} ${tl(Math.abs(gain))}).`;
}
const UNIT: Record<string, string> = { usd: "dolar", eur: "euro", altin: "gram altın" };

/** Do one thing at a service point. Returns what the clerk says. */
export function financeAct(w: World, svc: string, id: string, amount: number): string {
  const p = w.player,
    f = p.fin,
    m = minuteOf(w);
  amount = Number.isFinite(amount) ? amount : 0;
  if (svc === "atm" || svc === "banka") {
    if (id === "yatir") {
      const amt = r2(Math.min(amount, p.money));
      if (need(amt)) return need(amt)!;
      p.money = r2(p.money - amt);
      f.bank = r2(f.bank + amt);
      return `${tl(amt)} hesabına yattı.`;
    }
    if (id === "cek") {
      if (need(amount)) return need(amount)!;
      if (f.icra) return "Hesabında icra blokesi var; para çekemezsin.";
      const amt = r2(Math.min(amount, f.bank));
      if (!(amt > 0)) return "Hesabında para yok.";
      f.bank = r2(f.bank - amt);
      p.money = r2(p.money + amt);
      return `${tl(amt)} çektin.`;
    }
  }
  if (svc === "banka") {
    if (!bankOpen(m)) return "Şube kapalı.";
    if (id === "vadeli" || id === "katilim") {
      if (f.deposit) return "Zaten açık bir vadeli hesabın var; önce onun vadesi dolsun.";
      if (f.icra) return "İcra dosyan varken hesap açamazsın.";
      if (amount < LEAST.hesap) return `En az ${tl(LEAST.hesap)} ile açılır.`;
      if (f.bank < amount) return `Vadesiz hesabında ${tl(f.bank)} var; önce para yatır.`;
      f.bank = r2(f.bank - amount);
      f.deposit = { kind: id === "katilim" ? "katilim" : "mevduat", amount: r2(amount), rate: depositRate(w), since: m, until: m + TERM * DAY };
      return id === "vadeli"
        ? `${tl(amount)} ${TERM} gün vadeye bağlandı; yıllık brüt ${pct(depositRate(w))}. Vade ${dateText(m + TERM * DAY)}.`
        : `${tl(amount)} ${TERM} günlük katılım hesabına yattı. Kâr payı vade sonunda, havuz ne kazandıysa ona göre belli olur.`;
    }
    if (id === "boz") {
      if (!f.deposit) return "Açık vadeli hesabın yok.";
      f.bank = r2(f.bank + f.deposit.amount);
      f.deposit = null;
      return "Hesap vadesinden önce bozuldu; faiz yandı, anaparan vadesiz hesabında.";
    }
    if (id.startsWith("kredi:")) {
      const months = Number(id.slice(6));
      if (f.loan) return "Devam eden bir kredin var.";
      if (f.icra) return "İcra dosyan varken kredi çıkmaz.";
      const limit = loanLimit(w);
      if (!limit) return "Kredi sicilin müsait değil; başvurun reddedildi.";
      if (amount < LEAST.kredi) return `En az ${tl(LEAST.kredi)} kredi verilir.`;
      if (amount > limit) return `Sana en çok ${tl(limit)} çıkıyor. İtibarın ve sicilin arttıkça limit büyür.`;
      const principal = r2(amount),
        rate = loanRate(w);
      f.loan = { principal, rate, months, paid: 0, instalment: instalmentOf(principal, months, rate), nextDue: m + 30 * DAY, missed: 0 };
      f.bank = r2(f.bank + principal);
      return `${tl(principal)} kredi hesabına geçti. ${months} ay, aylık ${pct(rate * 100, 2)} faizle taksit ${tl(f.loan.instalment)}; ilk taksit ${dateText(f.loan.nextDue)}. Taksit günü para vadesiz hesabında olmalı.`;
    }
    if (id === "taksit") {
      if (!f.loan) return "Kredin yok.";
      if (p.money + f.bank < f.loan.instalment) return `Taksit ${tl(f.loan.instalment)}; o kadar paran yok.`;
      const fromBank = Math.min(Math.max(0, f.bank), f.loan.instalment);
      f.bank = r2(f.bank - fromBank);
      p.money = r2(p.money - (f.loan.instalment - fromBank));
      f.loan.nextDue += 30 * DAY;
      if (f.loan.missed > 0) f.loan.missed--;
      payInstalment(w);
      return f.loan ? `Bir taksit ödendi; kalan borç ${tl(loanLeft(f))}.` : "Son taksit de ödendi. Hayırlı olsun.";
    }
    if (id === "icra") {
      if (!f.icra) return "İcra dosyan yok.";
      const amt = r2(Math.min(amount > 0 ? amount : p.money, p.money, f.icra.debt));
      if (!(amt > 0)) return "Ödeyecek paran yok.";
      p.money = r2(p.money - amt);
      f.icra.debt = r2(f.icra.debt - amt);
      if (f.icra.debt <= 0) {
        closeIcra(w);
        return "İcra borcun kapandı. Dosya kapatıldı.";
      }
      return `${tl(amt)} ödendi; kalan icra borcu ${tl(f.icra.debt)}.`;
    }
    if (id === "tahvil") {
      if (amount < LEAST.tahvil) return `En az ${tl(LEAST.tahvil)} tutarında tahvil alınır.`;
      // in whole hundreds of the lira of the day
      const amt = (Math.floor((amount * unit()) / 100 + 1e-6) * 100) / unit();
      if (p.money < amt) return `Cebinde ${tl(p.money)} var.`;
      p.money = r2(p.money - amt);
      f.bonds.push({ amount: amt, rate: r2(w.eco.faiz), since: m, until: m + 364 * DAY });
      return `${tl(amt)} tutarında bir yıllık devlet tahvili aldın; yıllık ${pct(w.eco.faiz)}. Vade ${dateText(m + 364 * DAY)}.`;
    }
    if (id === "tahvilsat") {
      const b = f.bonds.pop();
      if (!b) return "Elinde tahvil yok.";
      // sold before maturity: half of the interest earned so far is all the market pays
      const got = r2(b.amount * (1 + (b.rate / 100) * ((m - b.since) / (365 * DAY)) * 0.5));
      p.money = r2(p.money + got);
      return `Tahvil vadesinden önce satıldı; ${tl(got)} aldın.`;
    }
    const [verb, code] = id.split(":");
    if ((verb === "al" || verb === "sat") && STOCKS[code]) {
      if (!exchangeOpen(m)) return "Borsa kapalı; hafta içi 10:00–18:00 arası işlem yapılır.";
      return verb === "al" ? buy(w, code, amount, COMMISSION, true) : sell(w, code, amount, COMMISSION, true);
    }
  }
  if (svc === "kuyumcu") {
    if (!jewellerOpen(m)) return "Dükkân kapalı.";
    if (id === "ceyrek") return sellCoin(w);
    if (id === "yuzuk") {
      if (p.inv.yuzuk) return "Cebinde bir yüzük var zaten.";
      if (p.money < RING) return `Tektaş ${tl(RING)}; o kadar paran yok.`;
      p.money = r2(p.money - RING);
      p.inv.yuzuk = 1;
      return "Kadife kutusuyla bir tektaş aldın. Hayırlı olsun.";
    }
    const [verb, asset] = id.split(":");
    if (asset === "usd" || asset === "eur" || asset === "altin") {
      const spread = asset === "altin" ? GOLD_SPREAD : FX_SPREAD;
      return verb === "al" ? buy(w, asset, r2(amount), spread) : sell(w, asset, r2(amount), spread);
    }
  }
  return "Bu işlem burada yapılmıyor.";
}

/** 27 July 2020: the index lost two noughts, and nothing else. */
const TWO_NOUGHTS = 1196 * DAY;
const arrow = (v: number): string => `${v >= 0 ? "▲" : "▼"} ${pct(Math.abs(v) * 100, 2)}`;

const subeAdi = (w: World): string => `${sender(w, "banka")}${kurumPl(w) ? "" : " · Çarşı Şubesi"}`;
/** Everything a service point shows, as plain data the interface lays out. */
export function financeView(w: World, svc: string): View {
  const p = w.player,
    f = p.fin,
    eco = w.eco,
    m = minuteOf(w);
  const account: [string, string][] = [["Cebindeki", tl(p.money)], ["Vadesiz hesap", tl(f.bank)]];
  if (svc === "atm")
    return {
      title: `${sender(w, "banka")} · ATM`, sub: "Günün her saati açık.", lines: account,
      groups: [{ title: "Hesap", actions: [{ id: "yatir", label: "Para yatır", amount: "TL" }, { id: "cek", label: "Para çek", amount: "TL", off: f.icra ? "icra blokesi" : undefined }] }],
    };
  if (svc === "banka") {
    const lines: [string, string][] = [...account, ["Kredi sicili", `${Math.round(f.sicil)}/100`], ["Net varlık", tl(netWorth(w))]];
    if (!bankOpen(m)) return { title: subeAdi(w), sub: "Şube hafta içi 09:00–17:00 açık. Para yatırıp çekmek için dışarıdaki ATM her saat çalışır.", lines, groups: [], closed: "Şube kapalı" };
    const groups: Group[] = [{ title: "Vadesiz hesap", actions: [{ id: "yatir", label: "Para yatır", amount: "TL" }, { id: "cek", label: "Para çek", amount: "TL", off: f.icra ? "icra blokesi" : undefined }] }];
    if (f.icra)
      groups.unshift({
        title: "İcra dosyası",
        note: f.icra.stage === 1 ? "Hesapların her sabah taranıyor. 14 gün içinde kapanmazsa eve haciz gelir." : "Evine haciz geldi. Kazancının dörtte biri kesiliyor.",
        lines: [["Kalan icra borcu", tl(f.icra.debt)], ["Açıldığı gün", dateText(f.icra.since)]],
        actions: [{ id: "icra", label: "İcra borcuna öde", amount: "TL" }],
      });
    groups.push({
      title: "Birikim",
      note: `Vadeli mevduat ${TERM} gün, yıllık brüt ${pct(depositRate(w))}, kazançtan yüzde 15 stopaj kesilir. Katılım hesabında faiz yoktur; vade sonunda havuzun kâr payı dağıtılır, oranı önceden bilinmez.`,
      lines: f.deposit ? [[f.deposit.kind === "katilim" ? "Katılım hesabı" : "Vadeli mevduat", tl(f.deposit.amount)], ["Vade sonu", dateText(f.deposit.until)]] : [],
      actions: f.deposit ? [{ id: "boz", label: "Vadesinden önce boz (getiri yanar)" }] : [{ id: "vadeli", label: "Vadeli mevduat aç", amount: "TL" }, { id: "katilim", label: "Katılım hesabı aç", amount: "TL" }],
    });
    const limit = loanLimit(w);
    groups.push({
      title: "İhtiyaç kredisi",
      note: f.loan ? "Taksit günü para vadesiz hesabında olmalı. Üç taksit gecikirse banka icraya verir." : `Aylık faiz ${pct(loanRate(w) * 100, 2)}. Bugün sana çıkan limit ${tl(limit)}${onPayroll(p) ? "; bordron sayıldı" : ". Bordrolu işi olana daha çok verirler"}.`,
      lines: f.loan ? [["Kalan borç", tl(loanLeft(f))], ["Taksit", `${tl(f.loan.instalment)} · ${f.loan.paid}/${f.loan.months}`], ["Sıradaki taksit", dateText(f.loan.nextDue)], ["Geciken", String(f.loan.missed)]] : [],
      actions: f.loan
        ? [{ id: "taksit", label: `Taksit öde · ${tl(f.loan.instalment)}` }]
        : [12, 24, 36].map((n) => ({ id: `kredi:${n}`, label: `${n} ay vadeyle çek`, amount: "TL", off: limit ? undefined : f.icra ? "icra dosyası var" : "sicil yetersiz" })),
    });
    groups.push({
      title: "Borsa · hisse senedi",
      note: `BIST 100: ${num(quoteOf(eco, "bist") / (m >= TWO_NOUGHTS ? 100 : 1), 0)} ${arrow(changeOf(eco, "bist"))}. Hafta içi 10:00–18:00, komisyon binde 2. Miktar lot olarak yazılır.`,
      lines: Object.keys(STOCKS).map((k) => [`${k} · ${STOCKS[k].name}${f.stocks[k] ? ` · sende ${f.stocks[k]} lot` : ""}`, `${tl(r2(eco.stocks[k]))} ${arrow(changeOf(eco, k))}`]),
      actions: Object.keys(STOCKS).flatMap((k) => [{ id: `al:${k}`, label: `${k} al`, amount: "lot", off: exchangeOpen(m) ? undefined : "borsa kapalı" }, ...(f.stocks[k] ? [{ id: `sat:${k}`, label: `${k} sat`, amount: "lot", off: exchangeOpen(m) ? undefined : "borsa kapalı" }] : [])]),
    });
    groups.push({
      title: "Devlet tahvili",
      note: `Bir yıl vadeli, yıllık ${pct(eco.faiz)}. Vadesinde anapara ve faiz hesabına geçer; erken satarsan faizin yarısı gider.`,
      lines: f.bonds.map((b) => [`Tahvil · ${pct(b.rate)}`, `${tl(b.amount)} · vade ${dateText(b.until)}`]),
      actions: [{ id: "tahvil", label: "Tahvil al", amount: "TL" }, ...(f.bonds.length ? [{ id: "tahvilsat", label: "Son aldığını erken sat" }] : [])],
    });
    return { title: subeAdi(w), sub: "Gişe, bireysel krediler ve yatırım masası.", lines, groups };
  }
  // jeweller and exchange office
  const gram = priceOf(eco, "altin");
  const lines: [string, string][] = [["Cebindeki", tl(p.money)], ["Dolar", `${num(f.usd)} $`], ["Euro", `${num(f.eur)} €`], ["Altın", `${num(f.altin)} gr`]];
  if (!jewellerOpen(m)) return { title: "Sarraf Agop · Kuyumcu & Döviz", sub: "Pazartesiden cumartesiye 09:30–19:00.", lines, groups: [], closed: "Dükkân kapalı" };
  const row = (k: string, label: string, spread: number): [string, string] => [label, `alış ${num(quoteOf(eco, k) * (1 - spread), 4)} · satış ${num(quoteOf(eco, k) * (1 + spread), 4)} ${arrow(changeOf(eco, k))}`];
  return {
    title: "Sarraf Agop · Kuyumcu & Döviz", sub: "Sahaf Pasajı, zemin kat. Tahtadaki fiyat her iş günü sabah 10'da değişir.", lines,
    groups: [
      { title: "Döviz", lines: [row("usd", "Amerikan doları", FX_SPREAD), row("eur", "Euro", FX_SPREAD)], actions: [{ id: "al:usd", label: "Dolar al", amount: "$" }, { id: "sat:usd", label: "Dolar boz", amount: "$", off: f.usd ? undefined : "dolar yok" }, { id: "al:eur", label: "Euro al", amount: "€" }, { id: "sat:eur", label: "Euro boz", amount: "€", off: f.eur ? undefined : "euro yok" }] },
      ...(p.family?.gold ? [{ title: "Çoraptaki çeyrek", note: "Annenin darda kalırsan diye verdiği. Agop bunları tanır; sesini çıkarmaz.", actions: [{ id: "ceyrek", label: `Bir çeyrek bozdur · ${tl(coinOf(w))}` }] }] : []),
      { title: "Yüzük", note: "Evlenme teklifi yüzükle yapılır.", actions: [{ id: "yuzuk", label: `Tektaş yüzük · ${tl(RING)}`, off: p.inv.yuzuk ? "cebinde var" : undefined }] },
      { title: "Altın", note: `Has altının gramı ${tl(r2(gram))}. Çeyrek altın yaklaşık ${tl(r2(gram * 1.75 * 0.916 * 1.03))}.`, lines: [row("altin", "Gram altın", GOLD_SPREAD)], actions: [{ id: "al:altin", label: "Gram altın al", amount: "gr" }, { id: "sat:altin", label: "Altın boz", amount: "gr", off: f.altin ? undefined : "altın yok" }] },
    ],
  };
}
