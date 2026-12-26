// What a lira is worth from year to year: that the years go the way they went, that what was agreed on in lira stays that many lira, that
// nobody who earns a wage is left with nothing by it, that 2017 is untouched, and that every price is written down once.
import { dosyalar } from "./kaynak.ts";
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { World } from "../core/types.ts";
import { DAY, TPM, dateOf, dayOf, hm, minuteOf } from "../core/time.ts";
import { at, level, levelIn, monthNo, noughts, unit } from "../core/prices.ts";
import { amountOf, even, lira, priced, q25, r2, tl, tlShort, typed } from "../core/money.ts";
import { FALL, board, minWageIn, moneyLines, pricesMinute, raised, raiseMonth, rentCap, talkOfTheDay, wageLevel, walls, yearly } from "../sim/money/prices.ts";
import { ERAS, PAPER } from "../world/money/dues.ts";
import { ITEMS } from "../world/people.ts";
import { MIN_WAGE, POSTS } from "../world/work/jobs.ts";
import { SHOPS } from "../world/work/shops.ts";
import { createWorld } from "../sim/create.ts";
import { step } from "../sim/engine.ts";
import { hire, wageNow } from "../sim/work/career.ts";
import { depositRate, netWorth } from "../sim/money/finance.ts";
import { quoteOf } from "../sim/money/market.ts";
import { rentalNow } from "../sim/family/life.ts";
import { decodeSave, encodeSave } from "../sim/save.ts";
import { beginPass, endPass, passMinute, passTo } from "../sim/time/pass.ts";
import { tell } from "../sim/time/diary.ts";

const SRC = new URL("..", import.meta.url).pathname;
/** The minute of a morning. */
const on = (y: number, mo: number, d = 1, tod = hm(12)): number => {
  let day = Math.round((y - 2017) * 365.25 + (mo - 4) * 30.44) - 20;
  while (dateOf(day * DAY).y < y || (dateOf(day * DAY).y === y && dateOf(day * DAY).mo < mo) || dateOf(day * DAY).d !== d) day++;
  return day * DAY + tod;
};
/** The average of a year of the calendar. */
const average = (y: number, of: (i: number) => number): number => Array.from({ length: 12 }, (_, k) => of((y - 2018) * 12 + k)).reduce((s, v) => s + v, 0) / 12;
/** A life put down on some other day, with the prices of that day already in it. */
const someday = (m: number, seed = 5): World => {
  const w = createWorld(seed, "Deniz", undefined, true, { sex: "k", age: 26 });
  w.tick = (m - 300) * TPM;
  at(minuteOf(w));
  w.eco.lev = level();
  return w;
};

/** A time deposit, as the counter at the bank opens it. */
const lend = (w: World, sum: number, days = 32): void => {
  w.player.fin.bank = r2(w.player.fin.bank - sum);
  w.player.fin.deposit = { kind: "mevduat", amount: sum, rate: depositRate(w), since: minuteOf(w) - (32 - days) * DAY, until: minuteOf(w) + days * DAY };
};

test("the years go the way they went: every average within three in a hundred of the table in the plan", () => {
  // docs/social-engine/YOL_HARITASI.md, section 7 (World Bank FP.CPI.TOTL)
  const plan = readFileSync(new URL("../../../../docs/social-engine/YOL_HARITASI.md", import.meta.url), "utf8"),
    line = /\| 2017 \| 2018 \|.*\n\|[-:|]+\|?\n\| (.*) \|/.exec(plan)![1].split("|").map((q) => Number(q.trim().replace(",", ".")));
  assert.equal(line.length, 9);
  line.forEach((want, k) => {
    const got = k ? average(2017 + k, levelIn) : 1;
    assert.ok(Math.abs(got / want - 1) < 0.03, `${2017 + k}: ${got.toFixed(3)} against ${want}`);
  });
  // what the paper prints in January: TÜİK, December on December
  for (const [y, said] of [[2018, 20.3], [2019, 11.84], [2020, 14.6], [2021, 36.08], [2022, 64.27], [2023, 64.77], [2024, 44.38], [2025, 30.89]]) assert.ok(Math.abs(yearly(y) - said) < 0.25, `${y}: ${yearly(y).toFixed(2)} against ${said}`);
  // after that it calms down and never stops
  for (let y = 2026; y < 2090; y++) assert.ok(yearly(y) > 5.9 && yearly(y) <= Math.max(6.1, yearly(y - 1)), `${y}: ${yearly(y).toFixed(1)}`);
});

test("a basket of what the street sells follows the years, and 2017 is said to the kuruş as before", () => {
  const goods = [...Object.values(ITEMS), ...SHOPS.flatMap((q) => q.wares)].map((q) => q.price);
  assert.ok(goods.length > 60);
  for (let y = 2017; y <= 2025; y++) {
    let sum = 0;
    for (let mo = 1; mo <= 12; mo++) {
      at(on(y, y === 2017 ? Math.max(5, mo) : mo));
      for (const v of goods) {
        const label = tl(q25(v));
        assert.match(label, /^₺\d{1,3}(\.\d{3})*(,(25|50|75))?$/, label);
        sum += Number(label.slice(1).replace(/\./g, "").replace(",", ".")) / 12;
      }
    }
    const want = goods.reduce((s, v) => s + q25(v), 0) * (y === 2017 ? 1 : average(y, levelIn));
    if (y === 2017) assert.ok(Math.abs(sum - goods.reduce((s, v) => s + v, 0)) < 0.13 * goods.length);
    else assert.ok(Math.abs(sum / want - 1) < 0.03, `${y}: ${sum.toFixed(1)} against ${want.toFixed(1)}`);
  }
  at(on(2017, 6));
  assert.equal(unit(), 1);
  assert.deepEqual([tl(1.5), tl(850), tl(1100.25), tl(-3)], ["₺1,50", "₺850", "₺1.100,25", "−₺3"]);
  assert.equal(even(250), 250);
  assert.equal(typed(300), 300);
  assert.equal(priced("Kasada ₺40 var, borç ₺1.250,50."), "Kasada ₺40 var, borç ₺1.250,50.");
  at(on(2024, 6));
  assert.equal(priced("Kasada ₺40 var, borç ₺1.250,50."), `Kasada ${tl(40)} var, borç ${tl(1250.5)}.`);
  assert.equal(tl(typed(300)), "₺300");
  for (const v of [100, 250, 500, 1000, 2000]) assert.match(tl(even(v)), /^₺[\d.]*0+$/, `a round sum: ${tl(even(v))}`);
  at(on(2017, 6));
});

test("a sum is read the way it is written here: a dot between thousands, a comma before the kuruş", () => {
  for (const [t, v] of [["1.250", 1250], ["12.500", 12500], ["1.250.000", 1250000], ["1.250,50", 1250.5], ["1250,5", 1250.5], ["1250.5", 1250.5], ["1.5", 1.5], ["0.125", 0.125], ["250", 250], [" ₺2.500 ", 2500], ["400 TL", 400], ["1.2500", 1.25]] as const) assert.equal(amountOf(t), v, t);
  assert.equal(amountOf("  "), 0, "nothing typed");
  for (const t of ["yüz", "1,2,3", "1.250.50"]) assert.ok(Number.isNaN(amountOf(t)), `“${t}” is not a sum`);
});

test("the minimum wage as it was read out, and whoever lives on it can still live on it in every one of the years", () => {
  // the Ministry of Labour's own table
  for (const [y, mo, net] of [[2018, 1, 1603.12], [2019, 6, 2020.9], [2020, 3, 2324.71], [2021, 12, 2825.9], [2022, 6, 4253.4], [2022, 7, 5500.35], [2023, 1, 8506.8], [2023, 7, 11402.32], [2024, 12, 17002.12], [2025, 1, 22104.67]]) assert.equal(minWageIn((y - 2018) * 12 + mo - 1), net);
  assert.equal(minWageIn(-1), MIN_WAGE);
  // the leanest months there were, the autumn of 2018, still bought more than 85 of what a hundred did in 2017
  for (let i = 0; i < 80 * 12; i++) assert.ok(minWageIn(i) / levelIn(i) > MIN_WAGE * 0.85, `month ${i}: ${(minWageIn(i) / levelIn(i)).toFixed(0)}`);
  assert.deepEqual([[2022, 7], [2023, 7], [2024, 7], [2021, 1], [2030, 1], [2030, 7]].map(([y, mo]) => raiseMonth(on(y, mo))), [true, true, false, true, true, false]);
  // a post pays that much and no less, whichever year somebody asks for it
  const w = someday(on(2024, 3));
  for (const post of POSTS) for (const r of post.rungs) if (r.pay >= MIN_WAGE) assert.ok(wageNow(w, r.pay) * unit() >= 17002, `${post.id}: ${tl(wageNow(w, r.pay))}`);
  assert.equal(wageLevel(on(2017, 9)), 1);
  // a wage that was agreed on keeps up with prices, and is never paid below the law; under the table nobody asks the law
  const jan = on(2023, 1, 5);
  at(jan);
  assert.ok(raised(1500, levelIn(48), jan) * unit() >= 8506.79);
  assert.ok(raised(900, levelIn(59), jan, false) * unit() < 8000);
  at(on(2017, 6));
});

test("what was agreed on in lira is as many lira a month later, and everything else costs what it costs", () => {
  const w = someday(on(2022, 11, 30, hm(23, 58))),
    p = w.player;
  p.money = 1000;
  p.fin.bank = 2000;
  hire(w, POSTS[2], 0, false);
  p.rent = { ...p.rent, due: 1e9, owed: 700 };
  lend(w, 500);
  p.fin.loan = { principal: 900, rate: 1.4, months: 12, paid: 0, instalment: 90, nextDue: 1e9, missed: 0 };
  p.phone.ious = [{ who: "nuri", v: -120, due: 1e9 }];
  p.crew.kasa = 340;
  p.family!.debt = 260;
  const sums = (): number[] => [p.money, p.fin.bank, p.home.rent, p.rent.owed, p.career.job!.pay, p.fin.deposit!.amount, p.fin.loan!.principal, p.fin.loan!.instalment, p.phone.ious[0].v, p.crew.kasa, p.family!.debt, w.eco.usd, w.eco.bist].map((v) => v * unit()),
    before = sums(),
    tea = q25(ITEMS.simit.price) * unit(),
    was = level();
  for (let i = 0; i < 5 * TPM; i++) step(w);
  assert.equal(dateOf(minuteOf(w)).mo, 12);
  assert.ok(level() > was * 1.01);
  sums().forEach((v, k) => assert.ok(Math.abs(v / before[k] - 1) < 0.004, `sum ${k}: ${before[k].toFixed(2)} → ${v.toFixed(2)}`));
  assert.ok(q25(ITEMS.simit.price) * unit() >= tea);
  // and in 2017 not a kuruş moves at the turn of a month
  const y = someday(on(2017, 11, 30, hm(23, 58)));
  y.player.fin.bank = 1234.5;
  const eco = y.eco.lev;
  for (let i = 0; i < 5 * TPM; i++) step(y);
  assert.equal(y.player.fin.bank, 1234.5);
  assert.equal(eco, 1);
  assert.equal(y.eco.lev, 1);
});

test("money left in a drawer is told to have melted, and money at interest melts less", () => {
  const go = (put: boolean): { w: World; worth: number; said: string } => {
    const w = someday(on(2021, 12, 3, hm(9)), 9);
    w.player.service.st = "muaf";
    w.player.routine.quiet = ["selam", "mesaj", "para", "saglik", "is", "aile"];
    w.player.fin.bank = 9000;
    if (put) lend(w, 6000, 27);
    const had = netWorth(w),
      pass = beginPass(w, passTo(w, "ay"));
    while (minuteOf(w) < pass.to && !w.over) passMinute(w, pass);
    endPass(w);
    // a rent that has fallen due and waits for tomorrow evening is spent money too
    return { w, worth: (netWorth(w) - w.player.rent.owed) / had, said: tell(w, pass).join(" ") };
  };
  const idle = go(false),
    lent = go(true);
  assert.match(idle.said, /eridi|hafifledi/);
  assert.ok(idle.worth < 0.95, `the January of 2022 takes its share: ${idle.worth.toFixed(3)}`);
  assert.ok(lent.worth > idle.worth, `${lent.worth.toFixed(3)} against ${idle.worth.toFixed(3)}`);
  at(on(2017, 6));
});

test("the ceiling on a rent is the one that was printed, and a flat quarter while that was the law", () => {
  // twelve-month averages as TÜİK printed them, looked up by the month a contract was renewed in
  for (const [y, mo, cap] of [[2018, 1, 15.82], [2018, 7, 16.57], [2019, 1, 27.01], [2020, 1, 15.18], [2021, 1, 12.28], [2022, 1, 19.6], [2022, 5, 34.46], [2024, 8, 65.93], [2025, 1, 58.51], [2025, 7, 43.23], [2026, 1, 34.88]]) {
    const got = rentCap(on(y, mo)) * 100;
    assert.ok(Math.abs(got - cap) < 0.25, `${mo}/${y}: ${got.toFixed(2)} against ${cap}`);
  }
  assert.equal(rentCap(on(2022, 6, 11)), 0.25);
  assert.equal(rentCap(on(2024, 7, 1)), 0.25);
  assert.ok(rentCap(on(2024, 7, 2)) > 0.6);
  assert.ok(rentCap(on(2022, 6, 10)) > 0.35);
  assert.ok(rentCap(on(2023, 5), false) > 0.6, "a shop never had the quarter");
});

test("the board at the bank goes where it went: the year's averages, the summer the lira fell, no year without a price", () => {
  for (const [y, usd] of [[2018, 4.81], [2019, 5.67], [2020, 7.01], [2021, 8.89], [2022, 16.56], [2023, 23.74], [2024, 32.79], [2025, 39.48]]) {
    let sum = 0;
    for (let k = 0; k < 365; k++) {
      const m = on(y, 1) + k * DAY;
      sum += (board(m).usd * levelIn(monthNo(m))) / 365;
    }
    assert.ok(Math.abs(sum / usd - 1) < 0.02, `${y}: ${sum.toFixed(2)} against ${usd}`);
  }
  // 10 August 2018, a Friday
  assert.deepEqual(Object.keys(FALL).map((d) => dateOf(Number(d) * DAY)).map((d) => [d.y, d.mo, d.d]), [[2018, 8, 10], [2018, 8, 13]]);
  const w = createWorld(3, "Deniz", undefined, true, { sex: "k", age: 26 });
  w.player.service.st = "muaf";
  w.player.routine.quiet = ["selam", "mesaj", "para", "saglik", "is", "aile"];
  w.tick = (on(2018, 8, 9, hm(9)) - 300) * TPM;
  at(minuteOf(w));
  Object.assign(w.eco, { lev: level(), usd: board(minuteOf(w)).usd });
  for (let i = 0; i < 6 * DAY * TPM && !w.over; i++) step(w);
  assert.ok(quoteOf(w.eco, "usd") > 5.6 && quoteOf(w.eco, "usd") < 8.4, `the dollar in the week it was talked about: ${quoteOf(w.eco, "usd").toFixed(2)}`);
  for (let y = 2018; y < 2095; y += 3) {
    const b = board(on(y, 3));
    for (const v of Object.values(b)) assert.ok(Number.isFinite(v) && v > 0);
    assert.ok(b.usd > 2 && b.usd < 9, `${y}: a dollar is ${b.usd.toFixed(2)} of the lira of 2017`);
    assert.ok(walls(on(y, 3)) > 0.8 && walls(on(y, 3)) < 3.5);
  }
});

test("a page of a hundred years: two noughts go now and then, no label ever outgrows its button, and nobody is a kuruş poorer for it", () => {
  let gone = 0;
  for (let y = 2018; y < 2117; y++) {
    at(on(y, 6));
    assert.ok(unit() >= 1 && unit() < 106, `${y}: ${unit()}`);
    assert.ok(tl(q25(1.5)).length <= 6, tl(q25(1.5)));
    if (noughts(y) !== noughts(y - 1)) gone++;
  }
  assert.ok(gone >= 1 && gone <= 3);
  const first = Array.from({ length: 60 }, (_, k) => 2030 + k).find((y) => noughts(y))!,
    w = someday(on(first - 1, 12, 31, hm(23, 58)));
  w.player.fin.bank = 5000;
  const rich = w.player.fin.bank * level(),
    said = tl(w.player.fin.bank);
  for (let i = 0; i < 5 * TPM; i++) step(w);
  assert.ok(Math.abs((w.player.fin.bank * level()) / rich - 1) < 0.001);
  assert.ok(Math.abs(Number(said.replace(/\D/g, "")) / 100 / Number(tl(w.player.fin.bank).replace(/\D/g, "")) - 1) < 0.01, `${said} → ${tl(w.player.fin.bank)}`);
  // the paper says so on the day
  for (let i = 0; i < 9 * 60 * TPM; i++) step(w);
  assert.match(w.player.phone.msgs.filter((q) => q.from === "gazete").at(-1)!.text, /iki sıfır atıldı/);
  assert.match(tlShort(5e13), /milyar|trilyon/);
  at(on(2017, 6));
});

test("a life saved before money had years opens in the prices of its own day, with what it had", () => {
  const w = someday(on(2019, 5, 6), 4);
  hire(w, POSTS[2], 0, false);
  w.player.fin.bank = 4000;
  delete (w.eco as { lev?: number }).lev;
  delete w.player.career.job!.lev;
  const pay = w.player.career.job!.pay,
    back = decodeSave(encodeSave(w));
  for (let i = 0; i < 3 * TPM; i++) step(back);
  assert.equal(back.player.fin.bank, 4000, "nothing melted on the way");
  assert.equal(back.player.career.job!.pay, pay);
  assert.equal(back.eco.lev, level());
  assert.ok(level() > 1.3);
  assert.equal(back.player.career.job!.lev, level());
  at(on(2017, 6));
});

test("the front page, the street and the page on one's own life have something to say in every year", () => {
  for (const t of [...PAPER, ...Object.values(ERAS).flat()]) {
    assert.equal((t.match(/"/g) ?? []).length % 2, 0, t);
    assert.ok(t.length < 150, t);
  }
  assert.equal(talkOfTheDay(on(2017, 9), 0.3), null);
  for (let y = 2018; y < 2070; y += 4) for (const k of [0, 0.3, 0.6, 0.99]) {
    at(on(y, 5));
    assert.doesNotMatch(talkOfTheDay(on(y, 5), k)!, /[{}]|undefined|NaN/);
  }
  for (let y = 2018; y <= 2026; y++) for (const mo of [1, 7]) {
    const w = someday(on(y, mo, 1, hm(7, 29)));
    for (let i = 0; i < 3 * TPM; i++) step(w);
    const said = w.player.phone.msgs.filter((q) => q.from === "gazete").map((q) => q.text);
    if (mo === 1 || y === 2022 || y === 2023) {
      assert.equal(said.length, 1, `${mo}/${y}`);
      assert.doesNotMatch(said[0], /[{}]|undefined|NaN/);
      assert.ok(said[0].includes(lira(minWageIn(monthNo(minuteOf(w))))), said[0]);
    } else assert.equal(said.length, 0);
    for (const [k, v] of moneyLines(w, minuteOf(w))) assert.doesNotMatch(`${k} ${v}`, /undefined|NaN/);
  }
  at(on(2017, 6));
});

test("the walls are let for what walls are let for: a new contract in every year, above what the law lets an old one reach", () => {
  const rent = (y: number): number => {
    const w = someday(on(y, 9));
    w.eco.emlak = walls(minuteOf(w));
    return rentalNow(w, 1) * unit();
  };
  assert.ok(rent(2018) > 1000 && rent(2018) < 1600, `2018: ${rent(2018).toFixed(0)}`);
  assert.ok(rent(2025) > 15000 && rent(2025) < 32000, `2025: ${rent(2025).toFixed(0)}`);
  for (let y = 2019; y <= 2025; y++) assert.ok(rent(y) >= rent(y - 1), `${y}`);
  at(on(2017, 6));
});

test("no price is written down twice, and none is said in the lira of 2017 by a place that forgot the years", () => {
  // The words of the world (world/, the stories, the first days) hold their sums as they stood in 2017 and are read through `priced`. Anywhere
  // else a sum in a sentence is a number that went through `tl`.
  const words = new Set(["sim/people/story.ts", "sim/people/tales.ts", "sim/time/opening.ts"]),
    bad: string[] = [];
  for (const dir of ["core", "sim", "render", "ui"]) for (const f of dosyalar(dir)) {
    if (!f.endsWith(".ts") || words.has(`${dir}/${f}`)) continue;
    readFileSync(join(SRC, dir, f), "utf8").split("\n").forEach((l, k) => {
      const code = l.replace(/\/\/.*$/, "").replace(/\/\*.*?\*\//g, "").replace(/^\s*\*.*$/, "").replace(/^\s*\/\*.*$/, "");
      if (/₺\d/.test(code) && !/priced\(/.test(code)) bad.push(`${dir}/${f}:${k + 1} ${code.trim().slice(0, 90)}`);
    });
  }
  assert.deepEqual(bad, []);
  // where a button in the words names its price, it is the price that is taken: "… · ₺40" and p-40 in the same line
  const twice: string[] = [];
  for (const f of [...dosyalar("world").map((q) => `world/${q}`), ...words]) readFileSync(join(SRC, f), "utf8").split("\n").forEach((l, k) => {
    for (const q of l.matchAll(/\["([^"]*₺(\d+)[^"]*)", (?:null|\[[^\]]*\]), "(?:[^"\\]|\\.)*", "([^"]*)"/g)) if (/(^| )p-/.test(q[3]) && !new RegExp(`(^| )p-${q[2]}( |$)`).test(q[3])) twice.push(`${f}:${k + 1} ${q[1]} / ${q[3]}`);
  });
  assert.deepEqual(twice, []);
});

test("the same minute asked twice is the same money, and asking about another day does not leave its prices behind", () => {
  const w = someday(on(2023, 4));
  const now = level();
  at(on(2018, 2));
  assert.notEqual(level(), now);
  minuteOf(w);
  assert.equal(level(), now, "whoever asks the world for the time has its prices");
  pricesMinute(w, minuteOf(w));
  assert.equal(w.eco.lev, now);
  assert.equal(r2(typed(100) * unit()), 100);
  assert.equal(dayOf(minuteOf(w)), dayOf(on(2023, 4)));
  at(on(2017, 6));
});
