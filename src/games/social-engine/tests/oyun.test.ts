// What is played (sim/play/oyun.ts, sim/play/dis.ts): that a table, a hoop, a cup and a road are climbed one step at a time and none of them feeds anybody, that a
// machine keeps its best and no more than eight tokens of an evening, that four nights before a screen are felt, that whoever has written a name down is
// expected at eight, that nobody drinks and races, and that every question there is can be answered by whoever has neither money nor luck.
import test from "node:test";
import assert from "node:assert/strict";
import type { Npc, World } from "../core/types.ts";
import { DAY, TPM, dayOf, dowOf, hm, minuteOf } from "../core/time.ts";
import { agenda } from "../sim/time/agenda.ts";
import { momentAct, momentView, ownToAnswer, quietWay } from "../sim/work/career.ts";
import { createWorld } from "../sim/create.ts";
import { disBench, disDates, disMinute, sorDis } from "../sim/play/dis.ts";
import { step } from "../sim/engine.ts";
import { meetNow } from "../sim/street/garage.ts";
import { huyOf } from "../sim/body/habit.ts";
import { sumOf } from "../sim/family/house.ts";
import {
  KUPA_LABEL, ONDA, YETER, bilardoOyna, bilardoSans, bilardocu, cvPay, disOf, elSut, emptyDis, istaka, jetonAcik, kupaAy, kupaCall, kupaGrup, kupaPress, kupaSans, lafGel, makine, net, potaAcik, potaPress, potaSans, potaci, sira, yarisGrup, yarisYap, raketEl, tenisOyna, tenisSans, tenisci,
} from "../sim/play/oyun.ts";
import { ATTRS } from "../sim/rpg.ts";
import { PARENT, serviceAct, serviceView } from "../sim/services.ts";
import { makeWheels } from "../sim/street/wheels.ts";
import type { Way } from "../world/crime/nizam.ts";
import { BILARDOCU, BILARDO_SON, CAM, JETON, KUPA, KUPA_SOZ, LAF, MAKINELER, NET, POTACI, TENIS, TENISCI, YARISCI, YOL } from "../world/play/oyun.ts";

const at = (day: number, tod: number): number => day * DAY + tod;
/** A quiet life on a day with nothing in the sky, standing before the stair of the cellar. */
function life(seed = 5, m = at(48, hm(19))): World {
  const w = createWorld(seed, "Deniz", undefined, true, {}),
    p = w.player;
  if (p.opening) p.opening.at = "";
  w.tick = (m - 300) * TPM;
  w.weather = { kind: "clear", from: 0, to: 0 };
  Object.assign(p, { money: 600, hunger: 10, energy: 90, x: 77.3, y: 9.8 });
  p.fin.bank = 1000;
  p.rent.due = p.phone.plan = p.career.next = 1e12;
  p.service.st = "yapti";
  if (p.family) p.family.next = 1e12;
  if (p.nizam) p.nizam.adam.next = p.nizam.rica.next = 1e12;
  huyOf(w).f.ilk = 1e9;
  for (const n of w.npcs) n.hidden = n.hidden === "away" ? null : n.hidden;
  return w;
}
const go = (w: World, m: number): void => void (w.tick = (m - 300) * TPM),
  npc = (w: World, id: string): Npc => w.npcs.find((n) => n.id === id)!,
  free = (w: World): void => void Object.assign(w.player, { held: null, sleepUntil: 0, energy: 90 }),
  purse = (w: World): number => w.player.money + w.player.fin.bank,
  ids = (w: World, id: string): string[] => serviceView(w, id).groups.flatMap((g) => g.actions).filter((a) => !a.off).map((a) => a.id);

test("whoever stands there has a name, a price and something to say either way, and it gets harder as one goes", () => {
  for (const l of [BILARDOCU, POTACI, YARISCI] as { ad: string; zor: number; soz: string; oldu: string; olmadi: string; bahis?: number }[][]) {
    assert.equal(new Set(l.map((q) => q.ad)).size, l.length);
    l.forEach((q, i) => {
      for (const t of [q.soz, q.oldu, q.olmadi]) assert.match(t, /[.!?…"]$/, `${q.ad}: ${t}`);
      assert.ok(q.zor >= 0 && q.zor <= 5 && (!i || (q.zor >= l[i - 1].zor && (q.bahis ?? 0) >= (l[i - 1].bahis ?? 0))), q.ad);
    });
  }
  const w = life();
  for (const q of [...BILARDOCU, ...POTACI].filter((x) => x.id !== "seref" && x.id !== "selim")) assert.ok(npc(w, q.id), `${q.id} lives here`);
  for (let i = 1; i < YETER.length; i++) assert.ok(YETER[i] > YETER[i - 1] && ONDA[i] >= ONDA[i - 1]);
  for (const q of MAKINELER) for (let i = 1; i < q.cam.length; i++) assert.ok(q.cam[i][1] < q.cam[i - 1][1], q.ad);
});

test("every question here can be answered by anybody: a way that asks for neither dice nor money, and words for how it goes wrong", () => {
  const letters = "amprsthnioeybul";
  for (const s of LAF) {
    assert.ok(s.ways.length >= 2 && s.ways.length <= 3 && (s.need === "jeton" || s.need === "pota"), s.id);
    assert.ok(s.ways.some((q: Way) => !q[1] && !/(^| )p-/.test(q[3])) || s.id === "rovans", `${s.id}: a way for whoever has nothing`);
    for (const [label, check, ok, fx, no, nofx] of s.ways) {
      assert.ok(label.length <= 46, `${s.id}: ${label}`);
      assert.equal(!!check, no !== undefined, `${s.id}: ${label}`);
      if (check) assert.ok(ATTRS.includes(check[0] as (typeof ATTRS)[number]) && check[1] >= 3 && check[1] <= 7, `${s.id}: ${check}`);
      for (const t of [s.t, ok, ...(no ? [no] : [])]) assert.match(t, /[.!?…"]$/, `${s.id}: ${t}`);
      for (const q of [fx, ...(nofx ? [nofx] : [])].join(" ").split(" ").filter(Boolean)) assert.ok(q.startsWith("!") || (letters.includes(q[0]) && Number.isFinite(Number(q.slice(1)))), `${s.id}: ${q}`);
    }
    // and on the page: whoever it is, with an empty pocket, there is a button
    const w = life();
    Object.assign(w.player, { money: 0 });
    w.player.fin.bank = 0;
    disOf(w).bil = ["emre"];
    sorDis(w, `laf:${s.id}`, s.need!, true);
    const v = momentView(w)!;
    assert.ok(v.ways.length >= 1 && v.text.length > 20 && ownToAnswer(w.player.career.at!), s.id);
    const said = momentAct(w, quietWay(w)!);
    assert.ok(said.length > 10 && !w.player.career.at && disOf(w).f[`laf:${s.id}`] === dayOf(minuteOf(w)), s.id);
  }
});

test("the green table: eight of them one after the other, a stake each and once only; after that it is for a glass of tea", () => {
  const w = life(),
    p = w.player,
    had = purse(w);
  BILARDOCU.forEach((b, i) => {
    free(w);
    go(w, at(48 + i, hm(19)));
    assert.equal(bilardocu(w)?.id, b.id);
    const job = disBench(w, "jeton", "bilardo")!;
    assert.ok(job.oyun === "bilardo" && job.zor === b.zor && job.karsi?.id === b.id, b.id);
    if (i === 3) {
      // just short of what it takes: the stake and the table are gone, and it is still the same one
      const before = purse(w);
      serviceAct(w, "jeton", `bilardo:${(YETER[b.zor] - 0.01).toFixed(2)}`, 0);
      assert.ok(Math.abs(before - purse(w) - b.bahis - JETON.masa) < 0.01 && bilardocu(w)?.id === b.id);
      free(w);
    }
    const said = serviceAct(w, "jeton", `bilardo:${YETER[b.zor].toFixed(2)}`, 0);
    assert.ok(said.includes(b.oldu) && p.held === "oyun", b.id);
    assert.equal(said.includes(BILARDO_SON), i === 7);
  });
  const sum = BILARDOCU.reduce((s, b) => s + b.bahis, 0);
  assert.ok(Math.abs(purse(w) - had - sum + BILARDOCU[3].bahis + JETON.masa) < 0.01 && sum <= 120, "what there is to be had in a whole life");
  // from now on: nothing but the table to lose
  let lost = 0;
  for (let d = 60; d < 90; d++) {
    free(w);
    go(w, at(d, hm(19)));
    const before = purse(w);
    bilardoOyna(w, d % 2 ? 1 : 0);
    assert.ok(purse(w) <= before);
    lost += before - purse(w);
  }
  assert.ok(Math.abs(lost - 15 * JETON.masa) < 0.01);
});

test("a hand gets better at it, an evening is four games long, and a cellar has hours", () => {
  const w = life(),
    a = bilardoSans(w, 3);
  w.player.done.bilardo = 12;
  assert.ok(istaka(w) >= 4 && bilardoSans(w, 3) > a + 0.2 && bilardoSans(w, 0) <= 0.92 && bilardoSans(w, 5) >= 0.08);
  for (let i = 0; i < 4; i++) {
    free(w);
    bilardoOyna(w, 0);
  }
  free(w);
  const cash = purse(w);
  assert.equal(bilardoOyna(w, 1), JETON.bitti);
  assert.ok(purse(w) === cash && !ids(w, "jeton").includes("bilardo") && ids(w, "jeton").includes("masa"));
  // Friday the 5th day after a Sunday...: until two on Friday and Saturday, until midnight otherwise
  for (let d = 50; d < 57; d++) {
    assert.ok(!jetonAcik(at(d, hm(10, 30))) && jetonAcik(at(d, hm(11))) && jetonAcik(at(d, hm(23, 50))));
    assert.equal(jetonAcik(at(d + 1, hm(1))), [4, 5].includes(dowOf(at(d, 0))), String(d));
  }
  go(w, at(50, hm(9)));
  assert.equal(serviceView(w, "jeton").closed, JETON.kapali);
});

test("two machines: a best of one's own, five names on the glass, eight tokens of an evening", () => {
  const w = life(),
    p = w.player;
  assert.equal(disBench(w, "jeton", "vapur")?.oyun, "vapur");
  assert.equal(disBench(w, "konsol", "tirtil")?.oyun, "tirtil");
  assert.ok(serviceAct(w, "jeton", "vapur:20.00", 0).length > 10);
  assert.equal(disOf(w).rekor.vapur, 20);
  makine(w, "vapur", 12);
  assert.equal(disOf(w).rekor.vapur, 20, "a worse one is not written down");
  assert.ok(sira("vapur", 20) === 5 && sira("vapur", 60) === 1 && sira("vapur", 3) === 6);
  const fame = p.stats.taninirlik,
    said = makine(w, "vapur", MAKINELER[0].cam[0][1] + 1);
  assert.ok(said.includes(CAM.tepe) && p.stats.taninirlik > fame && p.done.jetonTepe);
  const again = p.stats.taninirlik;
  makine(w, "tirtil", MAKINELER[1].cam[0][1] + 1);
  assert.equal(p.stats.taninirlik, again, "a name is made once");
  const moral: number[] = [];
  for (let i = 0; i < 4; i++) {
    const before = p.stats.moral;
    makine(w, "vapur", 5);
    moral.push(p.stats.moral - before);
  }
  assert.ok(moral.at(-1)! < moral[0], "the eighth is not the first");
  const cash = purse(w);
  makine(w, "vapur", 99);
  assert.ok(purse(w) === cash && disOf(w).rekor.vapur < 99, "no ninth");
});

test("four nights before a screen are felt; a sheet of paper from there is read where one asks for a post", () => {
  const w = life(),
    p = w.player,
    mood: number[] = [];
  for (let d = 0; d < 5; d++) {
    go(w, at(60 + d, hm(20)));
    free(w);
    const before = p.stats.moral;
    net(w, "oyun");
    mood.push(p.stats.moral - before);
  }
  assert.ok(mood[4] < mood[0] - 2 && p.duygu!.l.some((q) => q[1] === "ekran"), JSON.stringify(mood));
  go(w, at(70, hm(12)));
  free(w);
  assert.equal(cvPay(w), 0);
  net(w, "is");
  assert.ok(cvPay(w) > 0 && !ids(w, "jeton").includes("net:is"));
  go(w, at(85, hm(12)));
  assert.equal(cvPay(w), 0, "a fortnight old");
  // a whole night of it: until six, and the next day is what it is
  go(w, at(87, hm(23, 45)));
  free(w);
  assert.ok(ids(w, "jeton").includes("net:gece"));
  assert.equal(net(w, "gece"), NET.gece);
  assert.equal(p.sleepUntil, at(88, hm(6)));
  assert.ok(p.energy < 60);
});

test("a table of concrete in the yard: six of them in their order, the last with a slipper; whoever loses pays for the bats, and rain is nobody's service", () => {
  const w = life(5, at(47, hm(17))),
    p = w.player;
  p.money = 400;
  w.weather = { kind: "clear", from: 0, to: 0 };
  assert.ok(["tenis", "teniszar", "duvar"].every((k) => ids(w, "jeton").includes(k)));
  // against the wall: once a day, and it is practice
  const weak = tenisSans(w, 3);
  assert.ok(TENIS.calis.includes(tenisOyna(w, "duvar", null)));
  assert.equal(p.held, "oyun");
  free(w);
  assert.equal(tenisOyna(w, "duvar", null), TENIS.bitti);
  p.done.tenis = 12;
  assert.ok(raketEl(w) >= 4 && tenisSans(w, 3) > weak + 0.2);
  // lost, and paid for; the same one is there tomorrow
  const purse = p.money;
  assert.ok(tenisOyna(w, "tenis", 0.4).includes(TENISCI[0].olmadi));
  assert.ok(p.money === purse - TENIS.para && tenisci(w)?.id === TENISCI[0].id);
  TENISCI.forEach((b, i) => {
    free(w);
    go(w, at(49 + i * 5, hm(15)));
    w.weather = { kind: "clear", from: 0, to: 0 };
    p.stats.saglik = 90;
    assert.equal(tenisci(w)?.id, b.id);
    assert.ok(w.npcs.some((n) => n.id === b.id), `${b.ad} lives here`);
    const bench = disBench(w, "jeton", "tenis")!;
    assert.ok(bench.oyun === "raket" && bench.zor === b.zor && bench.ad.includes(b.ad) && bench.karsi);
    const had = p.money,
      rel = w.npcs.find((n) => n.id === b.id)!.rel.player ?? 0;
    assert.ok(tenisOyna(w, "tenis", 0.62).includes(b.oldu));
    assert.ok(p.money === had && w.npcs.find((n) => n.id === b.id)!.rel.player! > rel);
  });
  assert.ok(!tenisci(w) && p.done.tenisTepe && p.dis!.masa!.length === 6);
  // three in a day are enough; when it rains the leaves have the table to themselves
  free(w);
  go(w, at(90, hm(15)));
  for (let i = 0; i < 3; i++) {
    assert.notEqual(tenisOyna(w, "teniszar", null), TENIS.bitti);
    free(w);
  }
  assert.equal(tenisOyna(w, "teniszar", null), TENIS.bitti);
  go(w, at(91, hm(15)));
  w.weather = { kind: "rain", from: at(91, 0), to: at(92, 0) };
  assert.equal(tenisOyna(w, "teniszar", null), TENIS.bitti);
  assert.ok(serviceView(w, "jeton").groups.find((g) => g.title === TENIS.ad)!.actions.every((a) => a.off === "masa ıslak"));
  assert.equal(new Set(TENISCI.flatMap((b) => [b.soz, b.oldu, b.olmadi])).size, 18);
});

test("the hoop: closed by tomatoes, rain and the night; five of them; ten shots are ten shots", () => {
  const w = life(5, at(47, hm(17)));
  let tuesday = 40;
  while (dowOf(at(tuesday, 0)) !== 1) tuesday++;
  assert.equal(potaAcik(w, at(tuesday, hm(12))), "salı pazarı");
  assert.equal(potaAcik(w, at(tuesday, hm(20))), "");
  assert.equal(potaAcik(w, at(tuesday + 1, hm(12))), "");
  assert.ok(potaAcik(w, at(tuesday + 1, hm(23, 30))));
  go(w, at(tuesday + 1, hm(12)));
  assert.match(potaPress(w, "sut:0.72"), /^7\/10\. /);
  const p = w.player;
  assert.equal(p.held, "pota");
  const weak = potaSans(w, 3);
  p.done.sut = 12;
  assert.ok(elSut(w) >= 4 && potaSans(w, 3) > weak + 0.2);
  POTACI.forEach((b, i) => {
    free(w);
    go(w, at(tuesday + 2 + i * 7, hm(12)));
    p.stats.saglik = 90;
    assert.equal(potaci(w)?.id, b.id);
    assert.equal(disBench(w, "pota", "teke")?.zor, b.zor);
    assert.ok(potaPress(w, `teke:${ONDA[b.zor]}`).includes(b.oldu));
  });
  assert.ok(!potaci(w) && p.done.potaTepe);
  // on a Saturday morning somebody has to pass to six children
  let sat = tuesday;
  while (dowOf(at(sat, 0)) !== 5) sat++;
  go(w, at(sat + 7, hm(11)));
  free(w);
  assert.ok(ids(w, "pota").includes("koc"));
  const soul = p.stats.maneviyat;
  potaPress(w, "koc");
  assert.ok(p.stats.maneviyat > soul);
});

test("a cup: a name on a slate, three evenings in the diary, a tin cup on a shelf; and whoever does not come is crossed out", () => {
  let w = life();
  const seen = new Set(Array.from({ length: 12 }, (_, k) => kupaAy(at(20 + k * 30, 0)).id));
  assert.equal(seen.size, 3, "all three of them go round");
  for (let k = 0; k < 24; k++) {
    const q = kupaAy(at(20 + k * 30, 0));
    assert.deepEqual(q.gunler.map((m) => dowOf(m)), [0, 2, 4]);
    assert.ok(q.gunler.every((m) => m % DAY === hm(20)));
  }
  for (const [id, svc] of [["tavla", "kahve"], ["bilardo", "jeton"], ["saha", "halisaha"]] as const) {
    w = life(7);
    const p = w.player;
    let m = at(50, hm(13));
    while (kupaAy(m).id !== id || m > kupaAy(m).gunler[0] - DAY) m += DAY;
    go(w, m);
    const cash = purse(w);
    assert.ok(ids(w, svc).includes("kupayaz"), `${id} is written down at ${svc}`);
    assert.ok(KUPA_SOZ.yaz.includes(serviceAct(w, svc, "kupayaz", 0)));
    assert.ok(Math.abs(cash - purse(w) - KUPA[id].giris) < 0.01);
    assert.ok(agenda(w).some((q) => q.title === KUPA[id].ad), "it is in the diary");
    const el = disOf(w).tur!.el;
    assert.equal(new Set(el).size, 3);
    for (let n = 0; n < 3; n++) {
      free(w);
      const call = kupaCall(w)!;
      assert.equal(call.label, KUPA_LABEL);
      go(w, call.m);
      Object.assign(p, { x: call.x, y: call.y });
      sorDis(w, "kup", "kupa", true);
      const v = momentView(w)!;
      assert.ok(v.title === KUPA[id].ad && v.text.includes(el[n].split(" ")[0]), v.text);
      assert.ok(Math.abs(v.ways.find((q) => q.id === "0")!.chance! - kupaSans(w, 0)) < 1e-9);
      if (id === "bilardo") assert.equal(disBench(w, "mesai", "e")?.oyun, "bilardo");
      // won: the dice of this evening are put where they fall well
      let good = "";
      for (let k = 0; k < 60 && !good; k++) {
        const t = structuredClone(w);
        t.rng2 = (t.rng2 + k * 7919) >>> 0;
        const said = momentAct(t, "0");
        if (n < 2 ? t.player.dis!.tur?.n === n + 1 : t.player.dis!.kupa[0]?.yer === 1) {
          good = said;
          w.rng2 = (w.rng2 + k * 7919) >>> 0;
        }
      }
      assert.ok(good, `${id} ${n}: it can be won`);
      const before = purse(w),
        taste = sumOf(p, "zevk");
      momentAct(w, "0");
      if (n === 2) assert.ok(purse(w) - before >= KUPA[id].para - 0.01 && sumOf(p, "zevk") === taste + 1 && !p.dis!.tur && p.done.kupaTepe === 1);
    }
  }
  // the other way: nobody comes
  w = life(9);
  let m = at(50, hm(13));
  while (m > kupaAy(m).gunler[0] - DAY) m += DAY;
  go(w, m);
  kupaPress(w, "kupayaz");
  const name = w.player.stats.itibar;
  go(w, disOf(w).tur!.m + 25);
  disMinute(w, minuteOf(w));
  assert.ok(!disOf(w).tur && w.player.stats.itibar < name && w.toast?.text === KUPA_SOZ.hukmen);
  // and a first evening of a month is spoken of
  let day = 80;
  while (dayOf(kupaAy(at(day, 0)).acik) + 2 !== day) day++;
  const lines = w.feed.length;
  go(w, at(day, hm(12)));
  disMinute(w, minuteOf(w));
  assert.equal(w.feed.length, lines + 1);
  assert.ok(kupaGrup(w, kupaAy(at(day, 0)).id).length === 1 && !disDates(w).length);
});

test("a road at one in the morning: once a night, in one's own car, with a clear head; it is paid for in money, in tin and now and then in blue light", () => {
  let night = 40;
  while (!meetNow(at(night, hm(23)))) night++;
  const ready = (seed: number): World => {
    const w = life(seed, at(night, hm(23))),
      p = w.player;
    p.cars = [makeWheels(w, "araba", p.x + 1, p.y, "own", { tax: 1e9 })];
    p.money = 900;
    return w;
  };
  const w = ready(5),
    p = w.player;
  assert.ok(yarisGrup(w).actions.every((a) => !a.off));
  assert.ok(serviceView(w, "bulusma").groups.some((g) => g.title === YOL.label));
  for (const [what, want] of [[(): void => void (p.body.alkol = 30), "anahtarını aldılar"], [(): void => void (p.energy = 10), "gözün kapanıyor"], [(): void => void (p.cars[0].how = "rent"), "arabasız olmaz"], [(): void => void (p.money = 10), "ister"]] as const) {
    const was = { alkol: p.body.alkol, energy: p.energy, money: p.money, how: p.cars[0].how };
    what();
    assert.ok(yarisGrup(w).actions[0].off?.includes(want), want);
    const cash = p.money;
    yarisYap(w, 1);
    assert.ok(!p.done.yaris && p.money === cash, `${want}: and no other door to it`);
    p.body.alkol = was.alkol;
    Object.assign(p, { energy: was.energy, money: was.money });
    p.cars[0].how = was.how;
  }
  assert.equal(disBench(w, "bulusma", "yaris")?.oyun, "yaris");
  const tin = p.cars[0].cond,
    racon = p.law.racon;
  assert.ok(serviceAct(w, "bulusma", "yaris:0.90", 0).includes(YARISCI[0].oldu));
  assert.ok(p.dis!.yaris === 1 && p.money === 900 + YARISCI[0].bahis && p.cars[0].cond < tin && p.law.racon > racon);
  assert.equal(yarisGrup(w).actions[0].off, "bu gece yarıştın");
  // a wing left in a side street, and a fear that may come of it
  const bad = ready(6),
    blood = bad.player.stats.saglik;
  assert.ok(yarisYap(bad, 0.1).includes(YOL.vurdun) && bad.player.stats.saglik < blood && bad.player.cars[0].cond < tin - 20);
  // somebody waits at the end of it now and then, not always
  const blue = Array.from({ length: 60 }, (_, s) => ready(s + 1)).filter((q) => {
    yarisYap(q, 0.9);
    return !!q.chase;
  }).length;
  assert.ok(blue >= 4 && blue <= 28, String(blue));
});

test("now and then somebody says something down there: once in five days, each of it once, and only to whoever stands there", () => {
  const w = life();
  disOf(w).bil = ["emre"];
  const said = new Set<string>();
  for (let d = 50; d < 110; d++) {
    for (let t = hm(12); t < hm(20); t += 5) {
      go(w, at(d, t));
      Object.assign(w.player, { x: 77.3, y: 9.8 });
      free(w);
      if (lafGel(w, minuteOf(w), (id) => sorDis(w, id, "jeton", true))) {
        const id = w.player.career.at!.id;
        assert.ok(!said.has(id), id);
        said.add(id);
        assert.ok(momentView(w)!.text.length > 20);
        momentAct(w, quietWay(w)!);
      }
    }
  }
  assert.equal(said.size, LAF.filter((q) => q.need === "jeton").length);
  Object.assign(w.player, { x: 30, y: 15 });
  delete w.player.dis!.f.lafGun;
  for (let t = 0; t < 600; t += 5) assert.ok(!lafGel(w, at(130, hm(12)) + t, () => assert.fail("nobody is there")));
});

test("a console at home, a save from before all this, and a day that goes by with it open", () => {
  const w = life(5, at(48, hm(19))),
    p = w.player;
  assert.equal(PARENT.konsol, "hayat");
  assert.equal(serviceView(w, "konsol").closed, "Evde");
  delete (p as { dis?: unknown }).dis;
  for (const id of ["jeton", "pota", "konsol", "sandal", "luna", "kar", "kahve", "halisaha", "deniz", "sikkale", "bulusma"]) assert.ok(serviceView(w, id).title.length > 2, id);
  assert.equal(p.dis, undefined, "looking at a page writes nothing");
  assert.deepEqual(disOf(w), emptyDis());
  const back = JSON.parse(JSON.stringify(w)) as World;
  for (let i = 0; i < 300; i++) {
    step(w);
    step(back);
  }
  assert.deepEqual(JSON.parse(JSON.stringify(back)), JSON.parse(JSON.stringify(w)));
});
