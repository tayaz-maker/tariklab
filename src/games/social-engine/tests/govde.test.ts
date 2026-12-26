// A body (sim/body/govde.ts): that strength comes slowly and goes more slowly than it came, that whoever overdoes it hurts for it and whoever bends does not,
// that what is done to a body is seen in the street and by those who look for somebody, that a box without a name always costs more than it gives, and
// that nothing in here says how much of anything, or how, or where from.
import test from "node:test";
import assert from "node:assert/strict";
import type { World } from "../core/types.ts";
import { DAY, TPM, dayOf, dowOf, hm, minuteOf } from "../core/time.ts";
import { momentAct, momentView } from "../sim/work/career.ts";
import { createWorld } from "../sim/create.ts";
import { stepMany } from "../sim/engine.ts";
import { omurOf } from "../sim/body/fate.ts";
import { bicim, boyunPay, calisWhy, dovmeAcik, dovmeSheet, emptyGovde, gorduSoz, gorunur, govdeMinute, govdeOf, idman, islandi, salonAcik, salonPress, silAct, silGrup, yapiSoz, yuzYap } from "../sim/body/govde.ts";
import { sor } from "../sim/play/aksam.ts";
import { tireRate } from "../sim/rpg.ts";
import { serviceAct, serviceView } from "../sim/services.ts";
import { bilinen, taniLines } from "../sim/crime/tani.ts";
import { EK } from "../sim/body/wear.ts";
import { figure } from "../render/folk.ts";
import { ARADA, KUTU, MOTIF, PROG, RUTBE, SAKAL, TIRNAK, YER, type ProgId } from "../world/body/govde.ts";
import type { Way } from "../world/crime/nizam.ts";

const at = (day: number, tod: number): number => day * DAY + tod,
  go = (w: World, m: number): void => void (w.tick = (m - 300) * TPM);
function life(seed = 5, m = at(50, hm(17))): World {
  const w = createWorld(seed, "Deniz", undefined, true, {}),
    p = w.player;
  if (p.opening) p.opening.at = "";
  w.weather = { kind: "clear", from: 0, to: 0 };
  Object.assign(p, { money: 900, hunger: 10, energy: 90, x: 30.5, y: 15.5 });
  p.fin.bank = 1000;
  p.rent.due = p.phone.plan = p.career.next = 1e12;
  p.service.st = "yapti";
  if (p.family) p.family.next = 1e12;
  if (p.nizam) p.nizam.adam.next = p.nizam.rica.next = 1e12;
  go(w, m);
  govdeOf(w).uye = 1e12;
  return w;
}
const soru = (w: World) => w.player.career.at;
const ask = (w: World) => (id: string, what: string, own = false): void => sor(w, id, what, own);
/** So many weeks of so many evenings a week; the days in between go by with their clock. */
function weeks(w: World, n: number, days: number[], prog: ProgId | ((day: number) => ProgId) = "kuvvet"): { sore: number; done: number } {
  const p = w.player,
    g = govdeOf(w);
  let sore = 0,
    done = 0;
  const from = dayOf(minuteOf(w));
  for (let day = from; day < from + n * 7; day++) {
    go(w, at(day, hm(5, 35)));
    p.career.at = null;
    govdeMinute(w, minuteOf(w), () => undefined);
    p.stats.guc = Math.max(0, p.stats.guc - 0.12); // what a day takes from everybody (sim/stats.ts)
    go(w, at(day, hm(18)));
    if (!days.includes(dowOf(day * DAY))) continue;
    Object.assign(p, { energy: 90, hunger: 10, held: null, sleepUntil: 0 });
    g.prog = typeof prog === "function" ? prog(day) : prog;
    if (calisWhy(w)) continue;
    const was = g.sakat;
    idman(w, null);
    done++;
    if (g.sakat > was && g.sakat > minuteOf(w)) sore++;
  }
  return { sore, done };
}

test("the words of a cellar: every question can be answered by anybody, and none of them says how much, how or where from", () => {
  const letters = "amprsthnioeybugk";
  for (const s of [...ARADA, ...KUTU]) {
    assert.ok(s.ways.length >= 2 && s.ways.length <= 3, s.id);
    assert.ok(s.ways.some((q: Way) => !q[1] && !/(^| )p-/.test(q[3])), s.id);
    for (const [label, check, ok, fx, no, nofx] of s.ways) {
      assert.ok(label.length <= 46, label);
      assert.equal(!!check, no !== undefined, label);
      for (const t of [s.t, ok, ...(no ? [no] : [])]) assert.match(t, /[.!?…"]$/, t);
      for (const q of [fx, ...(nofx ? [nofx] : [])].join(" ").split(" ").filter(Boolean)) assert.ok(q.startsWith("!") || (letters.includes(q[0]) && Number.isFinite(Number(q.slice(1)))), `${s.id}: ${q}`);
    }
  }
  const box = KUTU.flatMap((s) => [s.t, ...s.ways.flatMap((q: Way) => [q[0], q[2], q[4] ?? ""])]).join(" ");
  assert.doesNotMatch(box, /\b\d+\s*(mg|ml|cc|gram|ünite)\b|\bdoz|enjekt|şırınga|iğne|damar|kalça|testo|steroid|hormon|günde (bir|iki|üç)|haftada (bir|iki|üç)|hap\b|ampul|eczane|internet/i, box);
  // and nobody down there tells anybody what to weigh
  const all = [...ARADA.map((s) => s.t), ...Object.values(PROG).flatMap((q) => [q.ne, ...q.is, q.iyi, q.az])].join(" ");
  assert.doesNotMatch(all, /\bkilo (ver|al)|diyet|zayıfla|kalori|yağ yak/i);
});

test("one session a day wherever it is done, six a week at the most, and a week without says so", () => {
  const w = life(),
    p = w.player,
    g = govdeOf(w);
  assert.equal(calisWhy(w), "");
  const guc = p.stats.guc;
  idman(w, 1);
  assert.ok(p.stats.guc > guc + 1 && p.held === "salon");
  assert.equal(calisWhy(w), "bugünlük tamam");
  // the halı saha asks the same question
  Object.assign(p, { held: null, sleepUntil: 0, energy: 90 });
  assert.match(serviceView(w, "halisaha").groups.flatMap((q) => q.actions).find((q) => q.id === "idman")?.off ?? "", /./);
  g.gun = [44, 45, 46, 47, 48, 49].map((d) => d + 1);
  go(w, at(51, hm(17)));
  assert.equal(calisWhy(w), "Remzi eve yolluyor");
  const e = p.energy;
  assert.match(idman(w, null), /eve|Eve/);
  assert.equal(p.energy, e, "and nothing has been done");
  assert.ok(salonAcik(at(50, hm(8))) && !salonAcik(at(50, hm(23, 30))));
});

test("three evenings a week make somebody strong in a season, and it can be seen; what is not used goes again", () => {
  const w = life(7),
    p = w.player,
    from = (p.stats.guc = 40);
  govdeMinute(w, minuteOf(w), () => undefined);
  weeks(w, 6, [0, 2, 4]);
  const six = p.stats.guc;
  assert.ok(six > from + 12 && six < from + 34, `six weeks: ${six.toFixed(1)}`);
  weeks(w, 14, [0, 2, 4]);
  assert.ok(p.stats.guc >= 66, `twenty weeks: ${p.stats.guc.toFixed(1)}`);
  bicim(w);
  assert.ok((p.look.ek ?? 0) & EK.kasli, "shoulders");
  assert.match(yapiSoz(w), /./);
  // it is drawn: the same person with shoulders is not the same picture
  const plain = figure({ ...p.look, ek: 0 }, { dir: 0, pose: "idle", step: 0 }),
    now = figure(p.look, { dir: 0, pose: "idle", step: 0 });
  assert.notDeepEqual([...plain.d], [...now.d]);
  p.stats.guc = 50;
  bicim(w);
  assert.ok(!((p.look.ek ?? 0) & EK.kasli));
  // running makes a wind that lasts longer in the street, and goes when it is not used
  const run = tireRate(p, false);
  weeks(w, 8, [0, 2, 4], "kosu");
  const kon = govdeOf(w).kon;
  assert.ok(kon > 40 && tireRate(p, false) < run * 0.95, `${kon}`);
  weeks(w, 8, []);
  assert.ok(govdeOf(w).kon < kon - 10);
});

test("whoever overdoes it hurts for it; whoever bends, and whoever has somebody beside them, less", () => {
  const rate = (days: number[], prog: (day: number) => ProgId, hoca = 0): number => {
    let sore = 0,
      done = 0;
    for (let s = 1; s <= 24; s++) {
      const w = life(s);
      if (hoca) govdeOf(w).hoca = 999;
      const r = weeks(w, 10, days, prog);
      sore += r.sore;
      done += r.done;
    }
    return sore / done;
  };
  const easy = rate([0, 2, 4], () => "kuvvet"),
    hard = rate([0, 1, 2, 3, 4, 5], () => "kuvvet"),
    bends = rate([0, 1, 2, 3, 4, 5], (day) => (dowOf(day * DAY) === 2 ? "esnek" : "kuvvet")),
    beside = rate([0, 1, 2, 3, 4, 5], () => "kuvvet", 1);
  assert.ok(easy < 0.03 && hard > easy * 3, `${easy.toFixed(3)} against ${hard.toFixed(3)}`);
  assert.ok(bends < hard * 0.8 && beside < hard * 0.6, `${bends.toFixed(3)}, ${beside.toFixed(3)} against ${hard.toFixed(3)}`);
});

test("a line on a skin: paid for, not drunk, looked after; seen in the street, by a mother and by whoever is looking for one", () => {
  const w = life(5, at(57, hm(14))),
    p = w.player,
    g = govdeOf(w);
  assert.ok(MOTIF.length >= 12 && new Set(MOTIF.map((q) => q.id)).size === MOTIF.length && dovmeAcik(minuteOf(w)));
  for (const q of MOTIF) assert.ok(q.ciz.split(" ").length >= 9 && q.saat >= 1 && q.tl >= 100, q.id);
  p.body.alkol = 30;
  salonPress(w, "yaz:karga:boyun");
  assert.equal(g.dovme.length, 0, "a drunk is sent home");
  p.body.alkol = 0;
  const cash = p.money + p.fin.bank;
  serviceAct(w, "dovme", `sec:${MOTIF.findIndex((q) => q.id === "karga") + 1}`, 0);
  assert.ok(dovmeSheet(w).groups[0].actions.some((q) => q.id === "yaz:karga:boyun"));
  serviceAct(w, "dovme", "yaz:karga:boyun", 0);
  assert.equal(g.dovme.length, 1);
  assert.ok(p.money + p.fin.bank < cash - 200 && p.held === "dovme" && boyunPay(p) > 0);
  assert.ok((p.look.ek ?? 0) & EK.boyun);
  // a scarf hides it, a coat does not; a coat hides an arm
  assert.ok(gorunur(p));
  p.law.maske = 1 as never;
  assert.equal(gorunur(p), undefined);
  p.law.maske = 0 as never;
  // whoever saw one says so at the station
  p.law.charges.push({ k: "darp", m: minuteOf(w), proof: 0.4, iz: { dov: 1 } } as never);
  assert.ok(bilinen(w).dov && taniLines(w).some((l) => /döv/i.test(JSON.stringify(l))), JSON.stringify(taniLines(w)));
  // water while it is fresh; with a cream it is another matter
  const bad = (krem: boolean): number => {
    let n = 0;
    for (let s = 1; s <= 200; s++) {
      const v = life(s, at(57, hm(14)));
      govdeOf(v).dovme.push({ id: "karga", yer: "kol", m: minuteOf(v), iyi: minuteOf(v) + 14 * DAY });
      if (krem) govdeOf(v).f.krem = 1;
      islandi(v);
      if (govdeOf(v).f.iltihap) n++;
    }
    return n / 200;
  };
  assert.ok(bad(false) > 0.3 && bad(true) < 0.25 && bad(true) < bad(false) * 0.6, `${bad(false)} ${bad(true)}`);
  // a mother sees it within days
  const msgs = p.phone.msgs.length;
  Object.assign(p, { held: null, sleepUntil: 0 });
  go(w, at(60, hm(19)));
  if (p.family) for (const k of p.family.kin) if (k.id === "anne") k.alive = true;
  govdeMinute(w, minuteOf(w), () => undefined);
  if (p.family?.kin.some((k) => k.id === "anne" && k.alive)) assert.ok(p.phone.msgs.length > msgs, "she has seen it");
  // and somebody in the street has something to say to it, once
  const heard = w.npcs.map((n) => gorduSoz(w, n)).filter(Boolean),
    again = w.npcs.map((n) => gorduSoz(w, n)).filter(Boolean);
  assert.ok(heard.length >= 3 && again.length === 0, `${heard.length}, ${again.length}`);
  // three times a light over it, a month apart
  go(w, at(90, hm(14)));
  assert.equal(silGrup(w).length, 1);
  for (let i = 0; i < 3; i++) {
    p.fin.bank = 1000;
    silAct(w, 0);
    silAct(w, 0); // not twice in a month
    assert.equal(g.dovme[0].sil, i + 1);
    go(w, minuteOf(w) + 29 * DAY);
  }
  assert.ok(!gorunur(p) && !((p.look.ek ?? 0) & EK.boyun) && !boyunPay(p));
  assert.equal(silGrup(w).length, 0);
});

test("a beard, ten nails: what grows out grows out", () => {
  const w = life(6, at(50, hm(12))),
    p = w.player,
    g = govdeOf(w);
  p.bio.sex = "e";
  assert.ok(SAKAL.length >= 5 && TIRNAK.length >= 6);
  for (const [i] of SAKAL.entries()) {
    assert.ok(yuzYap(w, "sakal", i).length > 10);
    assert.equal(g.sakal![0], i);
  }
  yuzYap(w, "sakal", 3);
  assert.ok((p.look.ek ?? 0) & EK.top);
  Object.assign(p, { held: null, sleepUntil: 0 });
  yuzYap(w, "tirnak", 1);
  assert.ok((p.look.ek ?? 0) >= EK.tirnak);
  for (let day = 51; day < 90; day++) {
    go(w, at(day, hm(5, 35)));
    govdeMinute(w, minuteOf(w), () => undefined);
  }
  assert.equal(g.sakal![0], 4, "a full one, left alone");
  assert.ok((p.look.ek ?? 0) < EK.tirnak, "and the colour has gone");
  // the barber of whoever has no beard to speak of says nothing of it
  p.bio.sex = "k";
  go(w, at(92, hm(12)));
  assert.ok(!serviceView(w, "berber").groups.some((q) => /^Yüz/.test(q.title)));
  assert.ok(serviceView(w, "berber").groups.some((q) => q.actions.some((a) => a.id === "tirnak:0")));
});

test("a box without a name: it is quick, it is heard at night, and it is never worth it", () => {
  const w = life(9),
    p = w.player,
    g = govdeOf(w);
  p.stats.guc = 45;
  const health = p.stats.saglik;
  p.career.at = { k: "aks", id: "salon:kutu1", m: minuteOf(w), what: "salon", step: 0, score: 1 } as never;
  const take = KUTU[0].ways.findIndex((q: Way) => /!kutu/.test(q[3]));
  assert.ok(take >= 0 && KUTU[0].ways.some((q: Way) => /!temiz/.test(q[3])));
  momentAct(w, String(take));
  assert.ok(g.f.kutu > 0);
  const asked: string[] = [];
  for (let day = 51; day < 51 + 21; day++) {
    go(w, at(day, hm(5, 35)));
    p.career.at = null;
    Object.assign(p, { held: null, sleepUntil: 0 });
    govdeMinute(w, minuteOf(w), ask(w));
  }
  assert.ok(p.stats.guc > 53 && p.stats.saglik < health - 5, `${p.stats.guc} ${p.stats.saglik}`);
  // it asks three weeks later; whoever goes on is asked once more by somebody who has buried three friends; and then nobody asks
  for (let day = 72; day < 130 && !omurOf(w).acik.some((q) => q.k === "kalp"); day++) for (const tod of [hm(5, 35), hm(20)]) {
    go(w, at(day, tod));
    p.stats.saglik = 80;
    Object.assign(p, { held: null, sleepUntil: 0 });
    govdeMinute(w, minuteOf(w), ask(w));
    const q0 = soru(w);
    if (q0) {
      asked.push(q0.id);
      const v = momentView(w)!,
        on = KUTU.find((q) => `salon:${q.id}` === asked.at(-1))!.ways.findIndex((q: Way) => /!(surdur|kov)/.test(q[3]));
      assert.ok(v.ways.length >= 2);
      momentAct(w, String(Math.max(0, on)));
    }
  }
  assert.deepEqual(asked, ["salon:kutu2", "salon:kutu3"]);
  assert.ok(omurOf(w).acik.some((q) => q.k === "kalp"), "the heart says it, and it can still be heard");
  // whoever stops loses what it gave, and keeps a life
  const v = life(9);
  v.player.stats.guc = 60;
  govdeOf(v).f.kutu = 1;
  v.player.career.at = { k: "aks", id: "salon:kutu2", m: minuteOf(v), what: "salon", step: 0, score: 1 } as never;
  momentAct(v, String(KUTU[1].ways.findIndex((q: Way) => /!birak/.test(q[3]))));
  assert.equal(govdeOf(v).f.kutu, -1);
  for (let day = 51; day < 90; day++) {
    go(v, at(day, hm(5, 35)));
    govdeMinute(v, minuteOf(v), () => undefined);
  }
  assert.ok(v.player.stats.guc < 55, String(v.player.stats.guc));
});

test("an empty body is an empty body, and an old life has none until it goes down there", () => {
  const w = life(3);
  delete w.player.govde;
  stepMany(w, 40);
  assert.equal(gorunur(w.player), undefined);
  assert.equal(boyunPay(w.player), 0);
  assert.equal(JSON.stringify(emptyGovde()).includes("undefined"), false);
  assert.ok(RUTBE.every(([n], i) => !i || n > RUTBE[i - 1][0]) && Object.keys(YER).length === 4);
});

test("an unknown saved beard leaves the chair and the next morning usable", () => {
  const w = life();
  w.player.bio.sex = "e";
  const g = govdeOf(w);
  g.sakal = [SAKAL.length, 0]; // the overfull life in worst.mjs
  const chair = serviceView(w, "berber");
  assert.equal(chair.groups.flatMap((q) => q.actions).filter((q) => q.id.startsWith("sakal:")).length, SAKAL.length);
  g.sakal = [SAKAL.length, 0];
  go(w, at(51, hm(5, 35)));
  govdeMinute(w, minuteOf(w), ask(w));
  assert.ok(!g.sakal || SAKAL[g.sakal[0]]);
});
