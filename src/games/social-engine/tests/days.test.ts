// The days of the year that are not like the others: that they fall where the calendar has them, that each is asked about once and by
// somebody who fits, that a fast is kept from dawn to sunset and not a minute longer, that nobody gets rich on lottery tickets, that a year
// is answered for in December by what became of it, and that the table on the square is there when it should be and gone the next morning.
import test from "node:test";
import assert from "node:assert/strict";
import type { World } from "../core/types.ts";
import { DAY, TPM, dateOf, dateText, dayOf, dowOf, hm, minuteOf, todOf } from "../core/time.ts";
import { applesOn, bowlDay, dawn, fairDay, feastFrom, feastOn, festsOn, isHoliday, muharremOn, ramadanOn, stillAt, sunset } from "../core/season.ts";
import { createWorld } from "../sim/create.ts";
import { step } from "../sim/engine.ts";
import { momentAct, momentView, ownToAnswer, quietWay, shiftOnPaper, worksOn } from "../sim/work/career.ts";
import { aimAt, aimLine, aimsFor, asBefore, dayDates, daysMinute, fasting, keeps, ownBirthday, yearLines } from "../sim/time/days.ts";
import { agenda } from "../sim/time/agenda.ts";
import { decodeSave, encodeSave } from "../sim/save.ts";
import { netWorth } from "../sim/money/finance.ts";
import { AIMS, CRIER, DAYS } from "../world/time/days.ts";
import { FAIR, MID, TREE, extrasAt, layStreet, outAt } from "../world/time/fairs.ts";
import { SPOTS, blockAt, isOpen } from "../world/map.ts";

/** The day somebody would circle on a calendar. */
const on = (y: number, mo: number, d: number, tod = 0): number => {
  let day = Math.round((y - 2017) * 365.25 + (mo - 4) * 30.44) - 25;
  for (let q = dateOf(day * DAY); q.y !== y || q.mo !== mo || q.d !== d; q = dateOf(day * DAY)) day++;
  return day * DAY + tod;
};
const dayAt = (y: number, mo: number, d: number): number => dayOf(on(y, mo, d));
function life(seed = 5, faith = "sunni", bank = 6000): World {
  const w = createWorld(seed, "Deniz", undefined, true, { origin: "ogrenci", sex: "k", age: 29, ev: "isci", town: "van", faith });
  Object.assign(w.player, { money: 400 }).fin.bank = bank;
  w.player.service.st = "muaf";
  return w;
}
/** Only the calendar turns, ten minutes at a time; whatever it asks is answered as `say` has it, and written down. */
type Asked = { id: string; what: string; m: number; title: string; text: string; said: string; labels: string[] };
function turn(w: World, from: number, to: number, say: (w: World) => string = quietWay, each?: (w: World, m: number) => void): Asked[] {
  const out: Asked[] = [];
  for (let m = from; m < to; m += 10) {
    w.tick = (m - 300) * TPM;
    minuteOf(w);
    daysMinute(w, m);
    each?.(w, m);
    for (let i = 0; i < 4 && w.player.career.at; i++) {
      const at = w.player.career.at,
        v = momentView(w)!;
      assert.ok(v, `${at.id} ${at.what} has nobody to say it`);
      out.push({ id: at.id, what: at.what ?? "", m, title: v.title, text: v.text, said: "", labels: v.ways.map((q) => q.label) });
      out[out.length - 1].said = momentAct(w, say(w));
    }
    Object.assign(w.player, { held: null, sleepUntil: 0 });
  }
  return out;
}

test("the calendar has them where they were", () => {
  // the first day of the month of fasting and the first of each feast, as they were announced
  const fast: [number, number, number][] = [[2017, 5, 27], [2018, 5, 16], [2019, 5, 6], [2020, 4, 24], [2021, 4, 13], [2022, 4, 2], [2023, 3, 23], [2024, 3, 11], [2025, 3, 1], [2026, 2, 19]],
    sweet: [number, number, number][] = [[2017, 6, 25], [2018, 6, 15], [2019, 6, 4], [2020, 5, 24], [2021, 5, 13], [2022, 5, 2], [2023, 4, 21], [2024, 4, 10], [2025, 3, 30], [2026, 3, 20]],
    meat: [number, number, number][] = [[2017, 9, 1], [2018, 8, 21], [2019, 8, 11], [2020, 7, 31], [2021, 7, 20], [2022, 7, 9], [2023, 6, 28], [2024, 6, 16], [2025, 6, 6], [2026, 5, 27]];
  for (const [y, mo, d] of fast) {
    const day = dayAt(y, mo, d);
    assert.equal(ramadanOn(day)?.n, 1, `${d}.${mo}.${y}`);
    assert.equal(ramadanOn(day - 1), null);
  }
  for (const [y, mo, d] of sweet) {
    const day = dayAt(y, mo, d);
    assert.deepEqual(feastOn(day), { name: "Ramazan Bayramı", n: 1, of: 3 }, `${d}.${mo}.${y}`);
    assert.ok(festsOn(day - 1).includes("arife") && ramadanOn(day - 1)!.n === ramadanOn(day - 1)!.of && !ramadanOn(day));
  }
  for (const [y, mo, d] of meat) {
    const day = dayAt(y, mo, d);
    assert.deepEqual(feastOn(day + 3), { name: "Kurban Bayramı", n: 4, of: 4 }, `${d}.${mo}.${y}`);
    // the twelve days begin twenty days after it, and the bowl goes round in the middle of them
    assert.deepEqual([muharremOn(day + 19), muharremOn(day + 20)?.n, muharremOn(day + 31)?.n, muharremOn(day + 32)], [null, 1, 12, null]);
    assert.ok(bowlDay(day + 30) && festsOn(day + 30).includes("asure"));
  }
  // the evening of the apples and the honey, from the machine's own table of that calendar
  const f = new Intl.DateTimeFormat("en-u-ca-hebrew", { day: "numeric", month: "long", timeZone: "UTC" });
  for (let y = 2017; y < 2055; y++) {
    const evenings: string[] = [];
    for (let day = dayAt(y, 9, 1); day < dayAt(y, 10, 12); day++) if (applesOn(day)) evenings.push(dateText(day * DAY));
    assert.equal(evenings.length, 1, String(y));
    const { mo, d } = dateOf(Array.from({ length: 45 }, (_, i) => dayAt(y, 9, 1) + i).find(applesOn)! * DAY),
      near = [0, 1, -1, 2, -2].findIndex((k) => /^1 Tish/.test(f.format(Date.UTC(y, mo - 1, d + 1 + k))));
    // to the day for nineteen years, and within two days when they come round again
    assert.ok(y < 2036 ? near === 0 : near >= 0, `${evenings[0]}: ${f.format(Date.UTC(y, mo - 1, d + 1))}`);
  }
  // the street's own day is a Saturday of July with no feast in the way, every year there is
  for (let y = 2017; y < 2090; y++) {
    const day = fairDay(y);
    assert.ok(dowOf(day * DAY) === 5 && dateOf(day * DAY).mo === 7 && dateOf(day * DAY).d <= 21 && !feastOn(day), dateText(day * DAY));
    assert.ok(festsOn(day).includes("senlik"));
  }
  // and the sun: the longest evening in June, the shortest in December, a night to sleep in between
  assert.ok(Math.abs(sunset(dayAt(2017, 6, 21)) - hm(20, 38)) < 12 && Math.abs(sunset(dayAt(2017, 12, 21)) - hm(17, 38)) < 14);
  for (let d = 0; d < 366; d++) assert.ok(sunset(d) - dawn(d) > 9 * 60 && sunset(d) - dawn(d) < 18 * 60, dateText(d * DAY));
});

test("nobody sits at a desk on a holiday, and whoever stands at an oven is paid for it twice", () => {
  const w = life(),
    c = w.player.career,
    put = (post: string): void => void (c.job = { post, rung: 0, m: 0, up: 0, trial: 0, note: 60, off: false, pay: 1500, day: 0, in: 0, miss: 0, worked: 0, since: 0, leave: 5, away: 0, mate: 0 } as unknown as NonNullable<World["player"]["career"]["job"]>),
    feast = dayAt(2018, 8, 21); // a Tuesday
  put("kamu");
  assert.ok(worksOn(c, feast - 7) && !worksOn(c, feast), "an office is shut");
  put("firin");
  assert.ok(isHoliday(feast) && worksOn(c, feast), "bread is baked on a feast as well");
  w.tick = (feast * DAY + hm(9) - 300) * TPM;
  shiftOnPaper(w);
  assert.equal(c.f.tatil, 1);
  assert.ok(isHoliday(dayAt(2019, 5, 1)) && isHoliday(dayAt(2019, 10, 29)) && !isHoliday(dayAt(2019, 11, 10)) && !isHoliday(dayAt(2019, 5, 2)));
});

test("a year of it: each day comes up once, on its day, told by somebody who fits", () => {
  const seen = new Set<string>();
  for (const [seed, faith] of [[5, "sunni"], [6, "alevi"], [7, "hristiyan"], [8, "yahudi"], [9, "inancsiz"]] as const) {
    const w = life(seed, faith);
    for (const n of w.npcs.slice(0, 16)) {
      n.rel.player = 45;
      w.player.met[n.id] = { n: 1, day: 0, facts: 0, small: 0, news: 0 } as unknown as World["player"]["met"][string];
    }
    w.npcs[20].rel.player = -40;
    const got = turn(w, 4 * DAY, 4 * DAY + 2 * 365 * DAY),
      per: Record<string, number> = {};
    for (const q of got) {
      per[q.id] = (per[q.id] ?? 0) + 1;
      seen.add(`${q.id}:${q.what.split(":")[0]}`);
      assert.doesNotMatch(`${q.title} ${q.text} ${q.said} ${q.labels.join(" ")}`, /[{}]|undefined|NaN|null/, `${q.id} ${q.what}`);
      assert.ok(q.labels.length >= 1 && q.said.length > 5, `${q.id} ${q.what}: ${q.said}`);
    }
    for (const id of ["yilbasi", "bilet", "sofra", "fitre", "davul", "kurban", "kosu", "fener", "asure", "hidir", "senlik", "yas", "hesap"]) assert.equal(per[id], 2, `${faith}: ${id} ${per[id]} times in two years`);
    for (const id of ["arife", "kapi", "ziyaret"]) assert.equal(per[id], 4, `${faith}: ${id}, two feasts a year`);
    assert.ok(per.iftar >= 3 && per.iftar <= 14, `${faith}: ${per.iftar} times to supper`);
    assert.ok(per.dost >= 4 && per.dost <= 16, `${faith}: ${per.dost} birthdays`);
    assert.equal(per.oruc ?? 0, faith === "sunni" ? 2 : 0);
    assert.equal(per.muharrem ?? 0, faith === "alevi" ? 2 : 0);
    assert.equal(per.noel ?? 0, faith === "hristiyan" ? 2 : 0);
    assert.equal(per.hac ?? 0, faith === "hristiyan" ? 2 : 0);
    assert.equal(per.rosasana ?? 0, faith === "yahudi" ? 2 : 0);
    // no two of them in the same words one after the other
    const last: Record<string, string> = {};
    for (const q of got) {
      const words = q.what.split(":")[0],
        others = DAYS[q.id]?.length ?? 0;
      if (words && others > 2 && !["yas", "cocuk"].includes(q.id)) assert.notEqual(last[q.id], words, `${q.id} on ${dateText(q.m)}`);
      last[q.id] = words;
    }
  }
  assert.ok(seen.size >= 48, `${seen.size} ways of telling it met`);
});

test("every word of it stands for something, and none is too long for a button", () => {
  const letters = "mesivfpnaxhckt" + "bqog".slice(0, 4);
  for (const [id, list] of Object.entries(DAYS)) {
    assert.ok(list.some((q) => !q.if) || ["sevgili"].includes(id), `${id} can always be told`);
    assert.equal(new Set(list.map((q) => q.id)).size, list.length, id);
    for (const q of list) {
      assert.ok(q.text.length > 40 && q.text.length < 190, `${id}/${q.id}: ${q.text.length} letters`);
      assert.ok(q.ways.length >= 2 && q.ways.length <= 4);
      assert.ok(q.ways.some((x) => !x[1] && !/(?:^| )p-/.test(x[3])), `${id}/${q.id}: something that costs nothing and is not rolled for`);
      for (const [label, check, , fx, bad, worse] of q.ways) {
        assert.ok(label.length <= 40, `${label}: ${label.length}`);
        assert.equal(!!check, bad !== undefined, label);
        for (const part of `${fx} ${worse ?? ""}`.trim().split(/\s+/)) assert.match(part, /^[a-z]-?\d+$/, `${label}: ${part}`);
        for (const part of `${fx} ${worse ?? ""}`.trim().split(/\s+/)) assert.ok(letters.includes(part[0]), `${label}: nobody reads ${part}`);
      }
    }
  }
  for (const q of Object.values(CRIER)) assert.ok(q.length < 130, q);
});

test("whoever keeps the fast eats nothing between dawn and sunset, and whoever does not is not counted", () => {
  const w = life(),
    p = w.player,
    first = dayAt(2017, 5, 27);
  p.routine.on = false;
  turn(w, (first - 1) * DAY + hm(17), first * DAY, () => "0");
  assert.equal(p.cal!.oruc, 2);
  p.inv.erzak = 40;
  let up = 0,
    late = 0;
  turn(w, first * DAY, (first + 29) * DAY, quietWay, (q, m) => {
    if (todOf(m) === Math.floor(dawn(dayOf(m)) / 10) * 10) up++;
    if (fasting(q, m)) {
      late = Math.max(late, todOf(m));
      assert.ok(todOf(m) >= dawn(dayOf(m)) && todOf(m) < sunset(dayOf(m)));
    }
    // an ordinary supper after the sun has gone
    if (todOf(m) === hm(21, 30)) q.player.done.ate = (q.player.done.ate ?? 0) + 1;
  });
  assert.equal(up, 29);
  assert.ok(late > hm(20) && late < hm(20, 50));
  assert.equal(p.cal!.tuttu, 29, "every day of it");
  assert.equal(p.done.oruc, 29);
  // a bite at noon and that day does not count
  const x = life(6);
  x.player.cal = { y: 2017, oruc: 2, ate: 0, tuttu: 0, seker: 0, bilet: 0, f: { karar: 2017 } };
  turn(x, first * DAY, (first + 4) * DAY, quietWay, (q, m) => void (todOf(m) === hm(13) && dayOf(m) === first + 1 && (q.player.done.ate = (q.player.done.ate ?? 0) + 1)));
  assert.equal(x.player.cal!.tuttu, 3);
  // Fridays and weekends only
  x.player.cal!.oruc = 1;
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6].map((i) => keeps(x, first + i)), [0, 1, 2, 3, 4, 5, 6].map((i) => [4, 5, 6].includes(dowOf((first + i) * DAY))));
  // the other house has its own twelve days, and these are not among them
  const y = life(6, "alevi");
  y.player.cal = { y: 2017, oruc: 2, ate: 0, tuttu: 0, seker: 0, bilet: 0, f: {} };
  assert.ok(!keeps(y, first + 3) && keeps(y, dayAt(2017, 9, 21)) && keeps(y, dayAt(2017, 10, 2)) && !keeps(y, dayAt(2017, 10, 3)));
});

test("a day that is kept is kept by the routine as well: nothing by day, a meal in the evening, and nobody faints", () => {
  const w = life(11),
    p = w.player,
    first = dayAt(2017, 5, 29);
  Object.assign(p.routine, { on: true, food: "disari" });
  w.tick = (first * DAY - 300) * TPM;
  p.cal = { y: 2017, oruc: 2, ate: 0, tuttu: 0, seker: 0, bilet: 0, f: { karar: 2017, iftar: dayOf(first * DAY) + 40, sofra: 1e9 } };
  p.inv.erzak = 9;
  let ate = p.done.ate ?? 0,
    worst = 0,
    byDay = 0;
  for (let t = 0; t < 4 * DAY * TPM; t++) {
    step(w);
    if (w.tick % TPM) continue;
    const m = minuteOf(w);
    if (p.career.at) momentAct(w, quietWay(w));
    w.fight = null;
    worst = Math.max(worst, p.hunger);
    if ((p.done.ate ?? 0) !== ate && fasting(w, m) && p.hunger < 88) byDay++;
    ate = p.done.ate ?? 0;
  }
  assert.equal(byDay, 0, "a plate at noon");
  assert.ok(p.cal!.tuttu >= 3, `${p.cal!.tuttu} of four days kept`);
  assert.ok(worst < 97 && p.hunger < 70, `hunger ${worst}`);
});

test("a ticket is a bookmark: it costs more than it brings, and once in a great while it does not", () => {
  let paid = 0,
    back = 0,
    won = 0;
  for (let seed = 1; seed <= 60; seed++) {
    const w = life(seed, "inancsiz", 90000),
      p = w.player,
      m = on(2017, 12, 31, hm(23, 30));
    for (let i = 0; i < 60; i++) {
      p.cal = { y: 2017, oruc: 0, ate: 0, tuttu: 0, seker: 0, bilet: 4, f: { yilbasi: dayOf(m), hesap: dayOf(m), dost: dayOf(m) } };
      const had = p.fin.bank;
      w.tick = (m - 300) * TPM;
      daysMinute(w, m);
      assert.equal(p.cal.bilet, 0);
      paid += 60;
      back += p.fin.bank - had;
      if (p.fin.bank - had > 60) won++;
      p.fin.bank = 90000;
    }
  }
  assert.ok(back < paid * 0.75, `${back.toFixed(0)} back for ${paid}`);
  assert.ok(back > paid * 0.15 && won > 20 && won < 200, `${won} of 3600 brought more than they cost`);
});

test("what a year is for: asked in January, two things at most, kept in the notebook, answered for in December", () => {
  const w = life(5),
    p = w.player;
  // the first year has a book too, with nothing in it but what came of it
  const first = turn(w, 5 * DAY, on(2018, 1, 1));
  assert.ok(first.some((q) => q.id === "hesap"));
  assert.deepEqual(p.yil!.past.map((q) => [q.y, q.aims.length]), [[2017, 0]]);
  assert.ok(aimsFor(w).includes("is") && aimsFor(w).includes("para") && !aimsFor(w).includes("borc") && !aimsFor(w).includes("terfi"));
  let n = 0;
  const jan = turn(w, on(2018, 1, 1), on(2018, 1, 20), () => (n++ ? "para" : "is"));
  assert.deepEqual(jan.filter((q) => q.id === "hedef").map((q) => q.labels.length), [5, 4]);
  assert.deepEqual(p.yil!.aims, ["is", "para"]);
  assert.match(jan.filter((q) => q.id === "hedef")[1].said, /31|son günü/);
  assert.equal(yearLines(w)!.now.length, 2);
  assert.match(aimLine(w, "para")[1], /₺0 \/ ₺/);
  // half of it comes true
  const had = netWorth(w),
    [, want] = aimAt(w, "para");
  p.fin.bank += want + 50;
  assert.ok(netWorth(w) > had && aimAt(w, "para")[0] >= want);
  const dec = turn(w, on(2018, 12, 31), on(2019, 1, 1));
  const end = dec.find((q) => q.id === "hesap")!;
  assert.ok(end.text.includes(AIMS.para.ok) && end.text.includes(AIMS.is.no), end.text);
  assert.deepEqual(p.yil!.past[1].aims, [["is", false], ["para", true]]);
  assert.equal(p.done.hedef, 1);
  assert.match(end.said, /Yarısı tamam/);
  // nobody was there on the last day: the year is kept all the same
  p.held = "hastane";
  turn(w, on(2019, 1, 2), on(2019, 1, 3), () => "hic");
  assert.equal(p.yil!.y, 2019);
  assert.deepEqual(p.yil!.aims, ["hic"]);
  p.yil!.closed = false;
  w.tick = (on(2020, 2, 1, hm(9)) - 300) * TPM;
  daysMinute(w, on(2020, 2, 1, hm(9)));
  assert.deepEqual([p.yil!.y, p.yil!.past.map((q) => q.y)], [2020, [2017, 2018, 2019]]);
});

test("an older life opens as it was, begins its book that day, and is saved with it", () => {
  const w = life(4);
  w.tick = (on(2019, 8, 5, hm(10)) - 300) * TPM;
  delete w.player.cal;
  delete w.player.yil;
  const old = decodeSave(encodeSave(w))!;
  assert.equal(old.player.cal, undefined);
  assert.equal(yearLines(old), null);
  daysMinute(old, on(2019, 8, 5, hm(10)));
  assert.equal(old.player.yil!.y, 2019);
  assert.deepEqual(old.player.yil!.aims, []);
  const again = decodeSave(encodeSave(old))!;
  assert.deepEqual(again.player.yil, old.player.yil);
  assert.deepEqual(again.player.cal, old.player.cal);
});

test("the agenda knows what is coming, one's own birthday among it", () => {
  const w = life(5, "alevi");
  w.tick = (on(2017, 10, 20, hm(9)) - 300) * TPM;
  minuteOf(w);
  const l = dayDates(w, 80);
  assert.deepEqual(l.filter((q) => q.id !== "yas").map((q) => q.id), ["cumhuriyet", "yilbasi"]);
  assert.ok(agenda(w, 14).some((q) => q.id === "gunler:cumhuriyet"));
  const [mo, d] = ownBirthday(w),
    b = dayDates(w, 366).filter((q) => q.id === "yas");
  assert.ok(b.length >= 1 && dateOf(b[0].m).mo === mo && dateOf(b[0].m).d === d);
  w.player.bio.born = on(2017, 4, 18) - 40 * 365 * DAY - 3 * DAY;
  assert.equal(ownBirthday(w).length, 2);
});

test("what is put out on the square stands there for its day, takes people in, and is gone the next morning", () => {
  const w = life(3, "inancsiz"),
    p = w.player,
    fair = dayAt(2017, 7, 1);
  for (const [x, y] of [...MID, ...FAIR, TREE]) assert.equal(blockAt(x, y), 0, `${x},${y} is free on any other day`);
  for (const s of Object.values(SPOTS)) if (["masa", "karsi", "fuar", "alay"].includes(s.t)) assert.ok(isOpen(s.cx, s.cy), s.id);
  w.tick = (fair * DAY + hm(8) - 300) * TPM;
  Object.assign(p, { x: 23.5, y: 14.5 }); // right where the table is going to be
  p.cal = { y: 2017, oruc: 0, ate: 0, tuttu: 0, seker: 0, bilet: 0, f: { senlik: fair, dost: fair, yas: fair } };
  let most = 0,
    stuck = 0;
  const from: Record<string, string> = {};
  for (let t = 0; t < (24 * 60 - 8 * 60) * TPM; t++) {
    step(w);
    if (w.tick % (TPM * 10)) continue;
    const m = minuteOf(w);
    if (p.career.at) momentAct(w, quietWay(w));
    if (todOf(m) === hm(9, 40)) {
      assert.equal(blockAt(23, 14), 1);
      assert.ok(Math.floor(p.y) !== 14, "nobody is left standing in a table");
    }
    if (todOf(m) >= hm(13) && todOf(m) < hm(22)) {
      most = Math.max(most, w.npcs.filter((n) => n.act.spot && ["masa", "karsi", "fuar"].includes(SPOTS[n.act.spot].t)).length);
      for (const n of w.npcs) {
        if (n.pi < n.path.length && !n.hidden) {
          const at = `${n.x.toFixed(2)},${n.y.toFixed(2)}`;
          if (from[n.id] === at) stuck++;
          from[n.id] = at;
        } else delete from[n.id];
      }
    }
  }
  assert.ok(most >= 8, `${most} people at the fair at once`);
  assert.equal(stuck, 0, "somebody walks against a table");
  assert.equal(blockAt(23, 14), 0, "taken in at night");
  for (const [x, y] of FAIR) assert.equal(blockAt(x, y), 0);
  for (let t = 0; t < 30 * TPM; t++) step(w);
  assert.equal(w.npcs.filter((n) => n.act.spot && n.pi >= n.path.length && ["masa", "karsi", "fuar", "alay"].includes(SPOTS[n.act.spot].t)).length, 0, "and nobody still sits there");
  // two lives in one page do not share a table
  const other = life(4);
  layStreet(other);
  assert.equal(blockAt(23, 14), 0);
});

test("which day has what on it", () => {
  const at = (y: number, mo: number, d: number, tod: number): string => {
    const o = outAt(on(y, mo, d, tod));
    return [o.mid, o.fair ? "şenlik" : "", o.tree ? "çam" : "", o.over, o.walk ? "alay" : ""].filter(Boolean).join(" ");
  };
  assert.equal(at(2017, 4, 18, hm(12)), "");
  assert.equal(at(2018, 4, 23, hm(11)), "sahne bayrak");
  assert.equal(at(2018, 4, 23, hm(20)), "bayrak");
  assert.equal(at(2017, 10, 29, hm(19)), "bayrak alay");
  assert.equal(at(2017, 12, 25, hm(12)), "çam isik");
  assert.equal(at(2018, 1, 7, hm(12)), "");
  assert.equal(at(2017, 6, 10, hm(20)), "masa isik");
  assert.equal(at(2017, 6, 11, hm(20)), "isik");
  assert.equal(at(2017, 7, 1, hm(13)), "masa şenlik fener");
  assert.ok(extrasAt(on(2018, 4, 23, hm(11))).length === 5 && !extrasAt(on(2018, 4, 24, hm(11))).length);
});

test("five past nine on the tenth of November: two minutes in which nobody takes a step", () => {
  const w = life(5, "inancsiz");
  w.tick = (on(2017, 11, 10, hm(8, 40)) - 300) * TPM;
  while (minuteOf(w) < on(2017, 11, 10, hm(9, 5))) step(w);
  const where = (): string => w.npcs.map((n) => `${n.x},${n.y}`).join(" "),
    before = where();
  assert.ok(stillAt(minuteOf(w)) && /Sokak durdu/.test(w.toast?.text ?? ""));
  while (stillAt(minuteOf(w))) {
    step(w);
    if (stillAt(minuteOf(w))) assert.equal(where(), before);
  }
  for (let t = 0; t < 10 * TPM; t++) step(w);
  assert.notEqual(where(), before, "and then the day goes on");
  assert.ok(!stillAt(on(2017, 11, 11, hm(9, 5))) && !stillAt(on(2017, 11, 10, hm(9, 7))));
});

test("whoever has asked not to hear of it does not, and a fast that was decided is not asked about while a year is told", () => {
  const w = life();
  for (const id of ["hedef", "oruc", "hesap", "muharrem"]) assert.ok(ownToAnswer({ k: "takvim", id, m: 0 }), id);
  for (const id of ["kapi", "arife", "dost", "senlik"]) assert.ok(!ownToAnswer({ k: "takvim", id, m: 0 }), id);
  assert.ok(!asBefore(w, "oruc") && asBefore(w, "hesap") && !asBefore(w, "hedef"));
  turn(w, (dayAt(2017, 5, 27) - 1) * DAY + hm(17), dayAt(2017, 5, 27) * DAY, () => "1");
  assert.ok(asBefore(w, "oruc"));
  // and the calm answer is last year's
  w.player.career.at = { k: "takvim", id: "oruc", m: minuteOf(w), what: "o1:" };
  assert.equal(quietWay(w), "1");
  // nobody is made poor by being polite: whatever costs a good part of the purse is left to the player
  const poor = life(8, "sunni", 0);
  poor.player.money = 70;
  poor.player.career.at = { k: "takvim", id: "dost", m: minuteOf(poor), what: "t1:riza" };
  assert.equal(quietWay(poor), "1");
  assert.ok(feastFrom(0).day > 0);
});

test("whoever sits and waits for somebody who is late is not asked to a table in the meantime", () => {
  // an evening in the month of fasting on which somebody would set one more plate
  const down = (day: number): number => sunset(day),
    first = dayAt(2017, 5, 27),
    asks = (seed: number, day: number, waits: "" | "yolda" | "bekliyor"): boolean => {
      const w = life(seed, "hristiyan");
      for (const id of ["riza", "muzeyyen", "hikmet", "hatice"]) {
        w.npcs.find((n) => n.id === id)!.rel.player = 50;
        w.player.met[id] = { n: 1, day: 0, facts: 0, small: 0, news: 0 };
      }
      w.player.cal = { y: 2017, oruc: 0, ate: 0, tuttu: 0, seker: 0, bilet: 0, f: { sofra: 1e9 } };
      // she said seven; it is ten to eight
      if (waits) w.player.phone.meets.push({ who: "songul", m: day * DAY + down(day) - 85, place: "x", x: 11.5, y: 16.5, st: waits, late: true });
      return turn(w, day * DAY + Math.ceil((down(day) - 50) / 10) * 10, day * DAY + down(day) - 5).some((q) => q.id === "iftar");
    };
  let seen = 0;
  for (let seed = 1; seed <= 12; seed++) for (let day = first + 3; day < first + 28; day += 4) if (asks(seed, day, "")) {
    seen++;
    assert.ok(!asks(seed, day, "yolda") && !asks(seed, day, "bekliyor"), `seed ${seed}, ${dateText(day * DAY, false)}`);
  }
  assert.ok(seen >= 6, `${seen} evenings`);
});
