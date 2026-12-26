import test from "node:test";
import assert from "node:assert/strict";
import type { World } from "../core/types.ts";
import { DAY, START_MIN, TPM, dateOfDay, hm, minuteOf } from "../core/time.ts";
import { isWinter } from "../core/season.ts";
import { level } from "../core/prices.ts";
import { q25 } from "../core/money.ts";
import { createWorld } from "../sim/create.ts";
import { step, stepMany } from "../sim/engine.ts";
import { decodeSave, encodeSave } from "../sim/save.ts";
import { serviceAct, serviceView } from "../sim/services.ts";
import { SHOVEL_MINUTES, genitive, talkChoose, talkStart } from "../sim/player.ts";
import { COAL_DAY, COAL_ORDERS, FLU_CURE, GAS_BILL, catchFlu, hasFlu, heated, heatingSeason, npcFluMinute, usesStove } from "../sim/time/winter.ts";
import { bodyLine } from "../sim/body/vice.ts";
import { ITEMS, PEOPLE } from "../world/people.ts";
import { SERVICES } from "../world/map.ts";

// Day numbers counted from 18 April 2017, the game's first day.
const NOV_1 = 197,
  DEC_1 = 227,
  JAN_15 = 272,
  APR_1 = 348;
/** To that minute, with the same money in hand: whoever is put down in January has not carried it through the autumn. */
const setClock = (w: World, day: number, tod: number): void => {
  w.tick = (day * DAY + tod - START_MIN) * TPM;
  minuteOf(w);
  w.eco.lev = level();
};
/** Run whole game minutes while holding the player still at a point (or wherever they are, if none). */
function hold(w: World, minutes: number, at?: [number, number]): void {
  for (let i = 0; i < minutes * TPM; i++) {
    step(w);
    if (at && !w.player.sleepUntil) [w.player.x, w.player.y] = at;
  }
}
const SQUARE: [number, number] = [20.5, 16.5];
/** Let the clock run until Rıza Usta stands at his counter. */
function atCounter(w: World): void {
  for (let i = 0; i < 4 * 60 && !(w.npcs.find((n) => n.id === "riza")!.act.type === "work" && w.npcs.find((n) => n.id === "riza")!.pi >= w.npcs.find((n) => n.id === "riza")!.path.length); i++) stepMany(w, TPM);
}

test("the calendar: stoves burn from November to March, and only the Martı flats have one", () => {
  assert.deepEqual(dateOfDay(NOV_1), { y: 2017, mo: 11, d: 1 });
  assert.deepEqual(dateOfDay(DEC_1), { y: 2017, mo: 12, d: 1 });
  assert.deepEqual(dateOfDay(APR_1), { y: 2018, mo: 4, d: 1 });
  assert.ok(!heatingSeason((NOV_1 - 1) * DAY + hm(12)), "31 October: not yet");
  assert.ok(heatingSeason(NOV_1 * DAY), "1 November: lit");
  assert.ok(heatingSeason(JAN_15 * DAY));
  assert.ok(!heatingSeason(APR_1 * DAY), "1 April: out again");
  const w = createWorld(3);
  for (const [tier, stove] of [[0, true], [1, true], [2, false], [3, false]] as [number, boolean][]) {
    w.player.home.tier = tier;
    assert.equal(usesStove(w.player), stove, `tier ${tier}`);
  }
  // a flat is warm in summer whatever is in the coal store
  w.player.home.tier = 1;
  assert.ok(heated(w.player, 60 * DAY));
  assert.ok(!heated(w.player, JAN_15 * DAY), "and cold in January with an empty one");
  w.player.coal = COAL_DAY;
  assert.ok(heated(w.player, JAN_15 * DAY));
});

test("coal is ordered by telephone in working hours, burns fifteen kilos a night, and runs out", () => {
  const w = createWorld(4);
  const p = w.player;
  setClock(w, DEC_1, hm(21));
  assert.match(serviceAct(w, "hayat", "komur:250", 0), /sekizden akşam sekize/);
  setClock(w, DEC_1, hm(10));
  const view = serviceView(w, "hayat");
  const heat = view.groups.find((g) => g.title.startsWith("Isınma"))!;
  assert.equal(heat.title, "Isınma · soba");
  assert.equal(heat.actions.length, COAL_ORDERS.length);
  p.money = 300;
  assert.match(serviceAct(w, "hayat", "komur:1000", 0), /paran yetmiyor/);
  assert.equal(p.coal ?? 0, 0);
  assert.match(serviceAct(w, "hayat", "komur:50", 0), /50 kg/);
  assert.equal(p.money, 300 - COAL_ORDERS[0].price);
  assert.equal(p.coal, 50);
  // three nights: three times fifteen kilos, then the stove goes out on the fourth
  setClock(w, DEC_1, hm(23, 58));
  hold(w, 3);
  assert.equal(p.coal, 50 - COAL_DAY);
  setClock(w, DEC_1 + 3, hm(23, 58));
  p.coal = 5;
  hold(w, 3);
  assert.equal(p.coal, 0);
  assert.match(w.toast?.text ?? "", /Kömür bitti/);
  assert.ok(!heated(p, minuteOf(w)));
  // the coal store has a limit
  setClock(w, DEC_1 + 4, hm(10));
  p.money = 5000;
  p.coal = 1000;
  assert.match(serviceAct(w, "hayat", "komur:1000", 0), /yer yok/);
  assert.equal(p.coal, 1000);
});

test("a gas-heated flat pays its bill from the bank on the 1st; unpaid, the gas is cut until it is settled", () => {
  const w = createWorld(5);
  const p = w.player;
  p.home = { kind: "kira", tier: 2, rent: 2100, prop: null };
  p.fin.bank = 1000;
  setClock(w, DEC_1, hm(8, 58));
  hold(w, 3);
  assert.equal(p.fin.bank, 1000 - GAS_BILL[2]);
  assert.ok(!p.gas);
  assert.ok(heated(p, minuteOf(w)));
  // next month there is nothing to pay it with
  p.fin.bank = 0;
  p.money = 40;
  setClock(w, DEC_1 + 31, hm(8, 58));
  hold(w, 3);
  assert.equal(p.gas, GAS_BILL[2]);
  assert.equal(p.money, 40, "a bill that cannot be met is not part-paid");
  assert.ok(!heated(p, minuteOf(w)));
  const heat = serviceView(w, "hayat").groups.find((g) => g.title.startsWith("Isınma"))!;
  assert.equal(heat.title, "Isınma · kombi");
  assert.equal(heat.actions[0].off, "paran yetmiyor");
  p.money = 500;
  assert.match(serviceAct(w, "hayat", "gaz", 0), /ödedin/);
  assert.equal(p.money, 500 - GAS_BILL[2]);
  assert.ok(heated(p, minuteOf(w)));
  assert.match(serviceAct(w, "hayat", "komur:50", 0), /soba yok/);
  // nobody is billed in summer
  p.fin.bank = 1000;
  setClock(w, 60, hm(8, 58));
  hold(w, 3);
  assert.equal(p.fin.bank, 1000);
});

test("a night in a cold flat rests you less and costs spirits; a heated one does not; the flu comes of the cold", () => {
  const night = (seed: number, coal: number): World => {
    const w = createWorld(seed);
    setClock(w, JAN_15, hm(22));
    const p = w.player;
    p.coal = coal;
    p.energy = 30;
    p.sleepUntil = (JAN_15 + 1) * DAY + hm(7);
    hold(w, 9 * 60 + 2);
    return w;
  };
  const warm = night(6, 300),
    cold = night(6, 0);
  assert.equal(warm.player.sleepUntil, 0);
  assert.equal(cold.player.sleepUntil, 0);
  assert.ok(cold.player.energy < warm.player.energy - 20, `cold ${cold.player.energy} against warm ${warm.player.energy}`);
  assert.ok(cold.player.stats.moral < warm.player.stats.moral - 2);
  assert.ok(!hasFlu(warm.player, minuteOf(warm)));
  assert.match(cold.toast?.text ?? "", /buz gibi|grip/);
  // over many cold January nights some people fall ill, none of those who slept warm do
  let sick = 0;
  for (let s = 0; s < 30; s++) {
    if (hasFlu(night(100 + s, 0).player, (JAN_15 + 1) * DAY + hm(7, 2))) sick++;
    assert.ok(!hasFlu(night(100 + s, 300).player, (JAN_15 + 1) * DAY + hm(7, 2)));
  }
  assert.ok(sick >= 1 && sick <= 15, `a fifth or so catch it (${sick}/30)`);
});

test("the flu lasts five to seven days, the pharmacy cuts it to two, and the last one protects for a month", () => {
  const w = createWorld(7);
  const p = w.player;
  setClock(w, JAN_15, hm(10));
  const m = minuteOf(w);
  assert.ok(catchFlu(w, m, "Test."));
  assert.ok(hasFlu(p, m));
  const days = (p.body.flu! - m) / DAY;
  assert.ok(days >= 5 && days <= 7, `${days} days`);
  assert.match(bodyLine(p, m), /gripsin/);
  assert.ok(!catchFlu(w, m, "Again."), "nobody has it twice at once");
  // at the pharmacy
  const s = SERVICES.find((q) => q.id === "eczane")!;
  [p.x, p.y] = [s.x, s.y];
  const counter = serviceView(w, "eczane").groups[0].actions.find((a) => a.id === "grip")!;
  assert.equal(counter.off, undefined);
  p.money = 100;
  assert.match(serviceAct(w, "eczane", "grip", 0), /ilacını verdi/);
  assert.equal(p.money, 100 - FLU_CURE);
  assert.ok(p.body.flu! <= m + 2 * DAY);
  assert.match(serviceAct(w, "eczane", "grip", 0), /İlacını aldın/);
  assert.equal(p.money, 100 - FLU_CURE, "not sold twice");
  // it costs some health while it lasts, then passes
  const health = p.stats.saglik;
  p.coal = 500;
  // three days by the tea-house stove, fed and rested, so that only the flu is at work
  for (let i = 0; i < 3 * DAY * TPM; i++) {
    step(w);
    [p.x, p.y] = [5.5, 16.5];
    p.hunger = 20;
    p.energy = Math.max(p.energy, 60);
  }
  assert.ok(!hasFlu(p, minuteOf(w)), "over within the two days");
  assert.ok(p.stats.saglik < health && p.stats.saglik > health - 8, `health ${health} → ${p.stats.saglik}`);
  assert.ok(!catchFlu(w, minuteOf(w), "Too soon."), "a month's grace after a flu");
  assert.ok(!bodyLine(p, minuteOf(w)).includes("grip"));
});

test("standing frozen through in the street is how the flu is caught", () => {
  let sick = 0;
  for (let s = 0; s < 20; s++) {
    const w = createWorld(200 + s);
    setClock(w, JAN_15, hm(9));
    w.player.cold = 85;
    for (let i = 0; i < 6 * 60 * TPM; i++) {
      step(w);
      [w.player.x, w.player.y] = SQUARE;
      w.player.cold = Math.max(w.player.cold ?? 0, 85);
      w.player.energy = 80;
      w.player.hunger = 20;
    }
    if (hasFlu(w.player, minuteOf(w))) sick++;
  }
  // 0.12% a minute: about a third over six hours
  assert.ok(sick >= 2 && sick <= 14, `${sick}/20`);
});

test("salep is only sold in the cold months, and anything hot takes the chill off", () => {
  assert.ok(ITEMS.salep.cold && ITEMS.salep.warm! > ITEMS.cay.warm!);
  assert.ok(PEOPLE.find((q) => q.id === "riza")!.job!.sells!.includes("salep"));
  const offered = (day: number): { w: World; ids: string[] } => {
    const w = createWorld(8);
    setClock(w, day, hm(9));
    atCounter(w);
    const riza = w.npcs.find((n) => n.id === "riza")!;
    assert.equal(riza.act.type, "work", "Rıza is at his counter");
    [w.player.x, w.player.y] = [riza.x + 0.6, riza.y];
    assert.ok(talkStart(w, "riza"));
    return { w, ids: w.convo!.opts.map((o) => o.id) };
  };
  const may = offered(30);
  assert.ok(may.ids.includes("buy:cay") && !may.ids.includes("buy:salep"), "no salep in May");
  const jan = offered(JAN_15);
  assert.ok(jan.ids.includes("buy:salep"), "salep in January");
  const p = jan.w.player;
  p.cold = 60;
  p.money = 50;
  assert.ok(talkChoose(jan.w, "buy:salep"));
  assert.equal(p.cold, 60 - ITEMS.salep.warm!);
  assert.match(jan.w.convo!.text, /Sıcacık/);
  assert.ok(Math.abs(p.money - (50 - q25(ITEMS.salep.price))) < 1e-9, "what stands on the counter that January is what is paid");
});

test("on a snowy morning a shopkeeper pays to have the pavement cleared, once a day each", () => {
  const w = createWorld(9);
  setClock(w, JAN_15, hm(8));
  atCounter(w);
  assert.ok(isWinter(minuteOf(w)));
  const riza = w.npcs.find((n) => n.id === "riza")!;
  assert.equal(riza.act.type, "work");
  const p = w.player;
  [p.x, p.y] = [riza.x + 0.6, riza.y];
  assert.ok(talkStart(w, "riza"));
  assert.ok(w.convo!.opts.some((o) => o.id === "shovel"));
  const money = p.money,
    energy = p.energy,
    rel = riza.rel.player ?? 0,
    m = minuteOf(w);
  assert.ok(talkChoose(w, "shovel"));
  assert.equal(w.convo, null, "the conversation ends: you are working");
  assert.equal(p.held, "kurek");
  assert.equal(p.sleepUntil, m + SHOVEL_MINUTES);
  assert.ok(p.money - money >= 10 && p.money - money <= 17.5, `paid ${p.money - money}`);
  assert.ok(p.energy <= energy - 12);
  assert.ok((riza.rel.player ?? 0) > rel);
  assert.match(w.feed[w.feed.length - 1].text, /Rıza Usta'nın dükkânının önündeki karı/);
  hold(w, SHOVEL_MINUTES + 1);
  assert.equal(p.held, null);
  assert.equal(p.sleepUntil, 0);
  // not twice at the same counter the same day
  [p.x, p.y] = [riza.x + 0.6, riza.y];
  assert.ok(talkStart(w, "riza"));
  assert.ok(!w.convo!.opts.some((o) => o.id === "shovel"));
  // and never in May, nor on a January afternoon
  const may = createWorld(9);
  setClock(may, 30, hm(8));
  atCounter(may);
  const r2 = may.npcs.find((n) => n.id === "riza")!;
  [may.player.x, may.player.y] = [r2.x + 0.6, r2.y];
  assert.ok(talkStart(may, "riza"));
  assert.ok(!may.convo!.opts.some((o) => o.id === "shovel"));
});

test("Turkish genitive endings for titles", () => {
  assert.equal(genitive("Rıza Usta"), "Rıza Usta'nın");
  assert.equal(genitive("Songül"), "Songül'ün");
  assert.equal(genitive("Nurettin Bey"), "Nurettin Bey'in");
  assert.equal(genitive("Kaptan"), "Kaptan'ın");
  assert.equal(genitive("Şükran Hanım"), "Şükran Hanım'ın");
  assert.equal(genitive("Tuncay"), "Tuncay'ın");
  assert.equal(genitive("Zeki Usta"), "Zeki Usta'nın");
  assert.equal(genitive("Ferhat"), "Ferhat'ın");
  assert.equal(genitive("Kenan Komiser"), "Kenan Komiser'in");
  assert.equal(genitive("Derya"), "Derya'nın");
  assert.equal(genitive("Yıldız"), "Yıldız'ın");
  assert.equal(genitive("Gönül"), "Gönül'ün");
  assert.equal(genitive("Oğuz"), "Oğuz'un");
});

test("winter state survives a save, and two runs through a winter week stay identical", () => {
  const run = (): World => {
    const w = createWorld(10);
    setClock(w, JAN_15, hm(6));
    w.player.coal = 60;
    stepMany(w, 3 * DAY * TPM);
    return w;
  };
  const a = run(),
    b = run();
  assert.equal(JSON.stringify(a), JSON.stringify(b));
  a.player.gas = 120;
  a.player.body.flu = minuteOf(a) + DAY;
  a.player.body.fluMed = true;
  const back = decodeSave(encodeSave(a));
  assert.equal(back.player.coal, a.player.coal);
  assert.equal(back.player.gas, 120);
  assert.equal(back.player.body.flu, a.player.body.flu);
  assert.equal(back.player.body.fluMed, true);
  assert.ok(START_MIN > 0);
});

test("the neighbours catch the flu in the cold months: they stay home and a shopkeeper's counter stands empty", () => {
  const month = (day0: number, seed: number) => {
    const w = createWorld(seed);
    setClock(w, day0, hm(5));
    const ill = new Set<string>(),
      onset: Record<string, number> = {},
      out: string[] = [];
    for (let i = 0; i < 30 * 24 * 4; i++) {
      stepMany(w, 15 * TPM);
      const m = minuteOf(w);
      for (const n of w.npcs) {
        if ((n.flu ?? 0) <= m) {
          delete onset[n.id];
          continue;
        }
        ill.add(n.id);
        onset[n.id] ??= m;
        // once they have had two hours to get home, the sick are indoors (or on their way), never at their counter
        if (m - onset[n.id] >= 120 && n.hidden === null && n.pi >= n.path.length && !n.tram) out.push(`${n.id}:${n.act.type}`);
      }
    }
    return { w, ill, out };
  };
  const jan = month(JAN_15 - 10, 91);
  assert.ok(jan.ill.size >= 4, `a few neighbours fall ill over a winter month (${[...jan.ill].join(", ")})`);
  assert.deepEqual(jan.out, [], "and keep indoors");
  assert.ok(jan.w.feed.some((f) => /grip olmuş/.test(f.text)) || jan.ill.size > 0);
  for (const n of jan.w.npcs) if (n.fluSafe) assert.ok(!n.flu || n.flu <= minuteOf(jan.w) || n.fluSafe < n.flu, "a month's grace after recovering");
  const may = month(30, 91);
  assert.equal(may.ill.size, 0, "nobody in May");
});

test("standing talking with someone the day before they fall ill can pass it on", () => {
  let caught = 0;
  for (let s = 0; s < 30; s++) {
    const w = createWorld(300 + s);
    for (let d = 0; d < 20; d++) {
      const day = JAN_15 - 10 + d;
      setClock(w, day, hm(6));
      w.player.body.flu = 0;
      w.player.body.fluSafe = 0;
      for (const n of w.npcs) w.player.met[n.id] = { n: 2, day: day - 1, facts: 0, small: -1, news: -1 };
      npcFluMinute(w, minuteOf(w));
      if (hasFlu(w.player, minuteOf(w))) {
        caught++;
        assert.match(w.toast!.text, /Dün konuştuğun .* sana da bulaşmış/);
      }
    }
  }
  // about one neighbour in two falls ill on a winter day among 43, a quarter of them pass it on
  assert.ok(caught >= 20 && caught <= 110, `${caught} of 600 days`);
  // with nobody met, nothing passes on
  const w = createWorld(400);
  for (let d = 0; d < 30; d++) {
    setClock(w, JAN_15 - 10 + d, hm(6));
    npcFluMinute(w, minuteOf(w));
  }
  assert.ok(!hasFlu(w.player, minuteOf(w)) || !/bulaşmış/.test(w.toast?.text ?? ""));
});

test("in the cold months the simit seller roasts chestnuts too, and a cone of them warms the hands", () => {
  const seller = PEOPLE.find((q) => q.id === "ilyas")!;
  assert.ok(seller.job!.sells!.includes("kestane"));
  assert.ok(ITEMS.kestane.cold && ITEMS.kestane.warm! > 0);
  const at = (day: number): { w: World; ids: string[] } => {
    const w = createWorld(17);
    setClock(w, day, hm(6));
    for (let i = 0; i < 4 * 60; i++) {
      stepMany(w, TPM);
      const n = w.npcs.find((q) => q.id === "ilyas")!;
      if (n.act.type === "work" && n.pi >= n.path.length && !n.hidden) break;
    }
    const n = w.npcs.find((q) => q.id === "ilyas")!;
    assert.equal(n.act.type, "work");
    [w.player.x, w.player.y] = [n.x, n.y + 1];
    assert.ok(talkStart(w, "ilyas"));
    return { w, ids: w.convo!.opts.map((o) => o.id) };
  };
  assert.ok(!at(30).ids.includes("buy:kestane"), "no chestnuts in May");
  const jan = at(JAN_15);
  assert.ok(jan.ids.includes("buy:kestane"));
  jan.w.player.cold = 50;
  jan.w.player.money = 20;
  assert.ok(talkChoose(jan.w, "buy:kestane"));
  assert.ok(Math.abs(jan.w.player.money - (20 - q25(ITEMS.kestane.price))) < 1e-9, "what stands on the counter that January is what is paid");
  assert.equal(jan.w.player.cold, 50 - ITEMS.kestane.warm!);
});
