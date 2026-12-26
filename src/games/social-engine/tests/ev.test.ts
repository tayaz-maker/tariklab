// A kitchen, and whatever gives up at home (sim/family/ev.ts): that a dish comes out as good as the hand and the head it was cooked with, that what is left feeds
// one tomorrow or a neighbour today, that a plate does not come home empty, that a pan on fire has a right way and a wrong one, and that nobody is ever
// reminded by the wall who has pulled the plug.
import test from "node:test";
import assert from "node:assert/strict";
import type { World } from "../core/types.ts";
import { DAY, TPM, dateOf, dayOf, hm, minuteOf } from "../core/time.ts";
import { momentAct, momentView, ownToAnswer } from "../sim/work/career.ts";
import { createWorld } from "../sim/create.ts";
import { step, stepMany } from "../sim/engine.ts";
import { faultsAt, mend, ownHands } from "../sim/money/estate.ts";
import { ESIK, adaylar, ayir, basamak, bozuk, dene, elin, evMinute, evOf, evOptions, evSay, kendince, kivam, mutfakOf, mutfakSheet, onar, pisir, pisirWhy, tarif, ye } from "../sim/family/ev.ts";
import { FURN, doThing } from "../sim/family/house.ts";
import { serviceAct, serviceView } from "../sim/services.ts";
import { talkChoose, talkStart } from "../sim/player.ts";
import { GERI, KAPIDA, KIVAM, OCAK, TARIFLER, TENCERE, YANGIN } from "../world/family/mutfak.ts";
import { BELIRTILER, FIS, SEBEPLER } from "../world/family/tamirat.ts";

const HOME: [number, number] = [12.4, 4.6];
function life(seed = 5, day = 60, tod = hm(19), at = HOME): World {
  const w = createWorld(seed, "Deniz", undefined, true, {}),
    p = w.player;
  if (p.opening) p.opening.at = "";
  stepMany(w, TPM);
  w.tick = (day * DAY + tod - 300) * TPM;
  w.weather = { kind: "clear", from: 0, to: 0 };
  Object.assign(p, { money: 600, hunger: 60, energy: 90, x: at[0], y: at[1], held: null, sleepUntil: 0 });
  Object.assign(p.stats, { saglik: 85, moral: 60 });
  p.fin.bank = 3000;
  p.rent.due = p.phone.plan = p.career.next = 1e12;
  p.service.st = "yapti";
  p.career.at = null;
  if (p.family) p.family.next = 1e12;
  if (p.bills) Object.assign(p.bills, { due: [], cut: {} });
  p.inv.erzak = 8;
  return w;
}
const now = (w: World): number => minuteOf(w),
  to = (w: World, day: number, tod: number): void => void (w.tick = (day * DAY + tod - 300) * TPM),
  /** Whatever takes one's time is over at once. */
  free = (w: World): void => void Object.assign(w.player, { held: null, sleepUntil: 0 }),
  mean = (l: number[]): number => l.reduce((a, b) => a + b, 0) / l.length;

test("twenty-four dishes: three that everybody knows, and somebody or a book behind each of the others", () => {
  assert.equal(TARIFLER.length, 24);
  const w = life(),
    words = new Set<string>();
  assert.deepEqual(TARIFLER.filter((t) => !t.kim).map((t) => t.id), mutfakOf(w).bil);
  for (const t of TARIFLER) {
    assert.ok(!t.kim || t.kim === "anne" || t.kim === "kitap" || w.npcs.some((n) => n.id === t.kim), `${t.id}: ${t.kim}`);
    assert.ok(t.zor >= 1 && t.zor <= 5 && t.dk >= 10 && t.dk <= 160 && t.erzak >= 1 && t.tabak >= 1 && t.tok >= 10, t.id);
    for (const s of [t.oldu, t.olmadi, ...(t.kim ? [t.sir] : [])]) {
      assert.ok(s.length > 12 && !words.has(s) && !/[{}]/.test(s), `${t.id}: ${s}`);
      words.add(s);
    }
  }
  assert.ok(KIVAM.every(([, x], i) => x && (!i || KIVAM[i][0] > KIVAM[i - 1][0])) && kivam(0.01) !== kivam(0.99));
  assert.ok(TENCERE.length >= 3);
});

test("it comes out as good as the hand and the head, and the hand gets better by doing it", () => {
  const w = life(),
    p = w.player,
    k = mutfakOf(w),
    t = tarif("yahni");
  const base = elin(w, t);
  k.lv = 4;
  assert.ok(elin(w, t) > base + 0.3);
  k.n.yahni = 4;
  assert.ok(elin(w, t) > base + 0.4, "and by the dish");
  k.lv = 0;
  k.n = {};
  p.energy = 10;
  assert.ok(elin(w, t) < base, "tired");
  p.energy = 90;
  p.body.alkol = 60;
  assert.ok(elin(w, t) < base, "drunk");
  p.body.alkol = 0;
  // what is in season, and what one has grown oneself
  to(w, 60, hm(19));
  assert.ok(tarif("karniyarik").ay!.includes(dateOf(now(w)).mo) && !tarif("hamsi").ay!.includes(dateOf(now(w)).mo));
  const plain = elin(w, tarif("menemen"));
  p.hobi = { k: {}, saksi: [null, null, null, null], resim: [], sarki: [], kurs: null, f: { "h:domates": 2 } };
  assert.ok(elin(w, tarif("menemen")) > plain);
  // how the flame was kept counts for more than the dice do
  const out = (el: number | null): number => mean(Array.from({ length: 40 }, (_, i) => {
    const v = life(i + 1);
    v.rng2 = i * 7919 + 1;
    pisir(v, "corba", el);
    return v.player.mutfak!.dolap.at(-1)?.q ?? 0;
  }));
  const [good, dice, bad] = [out(0.95), out(null), out(0.1)];
  assert.ok(good > dice + 0.15 && dice > bad + 0.1, `${good.toFixed(2)} ${dice.toFixed(2)} ${bad.toFixed(2)}`);
  // how long it takes to stand on each step
  let v = life();
  const hours: number[] = [];
  for (let i = 1; v.player.mutfak === undefined || v.player.mutfak.lv < 5; i++) {
    v.player.inv.erzak = 8;
    v.player.hunger = 60;
    const lv = v.player.mutfak?.lv ?? 0;
    pisir(v, i % 2 ? "corba" : "menemen", 0.6);
    free(v);
    v.player.career.at = null;
    v.tick += 700 * TPM;
    if ((v.player.mutfak?.lv ?? 0) > lv) hours.push(i);
    assert.ok(i < 80, "never");
  }
  assert.equal(hours.length, 5);
  assert.ok(hours[0] <= 4 && hours[4] >= 25 && hours[4] <= 55, `steps after ${hours} pots`);
  assert.deepEqual(ESIK.map(basamak), [0, 1, 2, 3, 4, 5]);
  v = life();
  void v;
});

test("a pot takes groceries and an hour, feeds one now and one tomorrow, and goes off after three days", () => {
  const w = life(),
    p = w.player,
    k = mutfakOf(w);
  const said = pisir(w, "corba", 0.8);
  assert.ok(TENCERE.includes(said));
  assert.deepEqual([p.inv.erzak, p.held, p.hunger < 40, k.dolap.length, k.dolap[0].n], [7, "mutfak", true, 1, 2]);
  assert.match(p.house.laf ?? "", /Mercimek çorbası: .*dolapta 2 tabak/);
  assert.equal(pisirWhy(w, "corba"), "şimdi olmaz");
  free(w);
  assert.equal(pisirWhy(w, "borek"), "tarifi bilmiyorsun");
  assert.match(ye(w, 0), /tok|Isıtıyorsun/);
  free(w);
  p.hunger = 70;
  ye(w, 0);
  free(w);
  assert.ok(p.hunger < 50);
  to(w, 64, hm(12));
  p.hunger = 70;
  const had = k.dolap.length;
  if (had) assert.match(ye(w, 0), /ekşimiş/);
  assert.equal(k.dolap.length, 0);
  // out in the street there is no stove, without water no pot, without a fish no fish soup
  const v = life(5, 60, hm(19), [30.5, 15.5]);
  assert.equal(pisirWhy(v, "corba"), "ocak evde");
  const u = life();
  mutfakOf(u).bil.push("pilaki");
  assert.match(pisirWhy(u, "pilaki"), /balık ister/);
  u.player.bills!.cut = { su: 1 } as never;
  assert.equal(pisirWhy(u, "corba"), "su kesik");
  delete u.player.inv.erzak;
  u.player.bills!.cut = {};
  assert.match(pisirWhy(u, "corba"), /öğünlük erzak/);
});

test("whoever lives by the routine learns as well, and everything one knows takes its turn", () => {
  const w = life();
  const k = mutfakOf(w);
  k.bil = ["makarna", "menemen", "corba", "kisir", "helva"];
  const seen = new Set<string>();
  for (let i = 0; i < 12; i++) {
    const was = { ...k.n };
    const said = kendince(w);
    assert.ok(said.length > 10);
    seen.add(Object.keys(k.n).find((id) => (k.n[id] ?? 0) > (was[id] ?? 0))!);
    w.player.done.cooked = (w.player.done.cooked ?? 0) + 1;
    w.tick += DAY * TPM;
  }
  assert.ok(seen.size === 5, [...seen].join());
  assert.ok(k.lv >= 1);
});

test("a plate goes to somebody, is told what it is worth, and comes home with something on it", () => {
  for (const [q, how] of [[0.9, "leziz"], [0.7, "guzel"], [0.4, "yenir"]] as const) {
    const w = life(),
      p = w.player,
      k = mutfakOf(w),
      n = w.npcs.find((x) => x.id === "riza")!;
    k.dolap = [{ id: "corba", q, n: 2, m: now(w) + 2 * DAY }];
    assert.match(ayir(w, 0), /bir tabak mercimek çorbası/i);
    assert.deepEqual([k.dolap[0].n, k.tabak?.id], [1, "corba"]);
    assert.equal(ayir(w, 0), "Şimdi olmaz.", "one plate at a time");
    n.rel.player = 10;
    n.hunger = 70;
    const o = evOptions(w, n);
    assert.equal(o[0].id, "ev:tabak");
    const said = evSay(w, n, "ev:tabak");
    assert.ok(KAPIDA[how].map((t) => t.replaceAll("{ad}", n.title)).includes(said), said);
    assert.ok(n.rel.player > 13 && n.hunger < 40);
    assert.equal(k.tabak, null);
    const back = k.geri[0];
    assert.ok(back.m > now(w) + DAY && back.m < now(w) + 7 * DAY);
    const before = p.phone.msgs.length;
    w.tick = (back.m - 300) * TPM;
    evMinute(w, back.m, () => undefined);
    assert.equal(k.geri.length, 0);
    assert.ok(p.phone.msgs.length > before, "with a word");
  }
  // forgotten in the hand it is no use to anybody the next day
  const w = life(),
    k = mutfakOf(w);
  k.dolap = [{ id: "corba", q: 0.9, n: 2, m: now(w) + 2 * DAY }];
  ayir(w, 0);
  w.tick += (DAY + 10) * TPM;
  evMinute(w, now(w), () => undefined);
  assert.equal(k.tabak, null);
  for (const [t, fx] of GERI) assert.ok(t.length > 15 && fx, t);
  // and it is handed over in an ordinary conversation
  const v = life(5, 60, hm(14), [30.5, 15.5]),
    r = v.npcs.find((x) => x.id === "riza")!;
  Object.assign(r, { x: 30.9, y: 15.5, hidden: null, act: { type: "idle", until: 1e12 } });
  mutfakOf(v).tabak = { id: "helva", q: 0.9, m: now(v) + 500 };
  assert.ok(talkStart(v, "riza"));
  assert.ok(talkChoose(v, "ev:tabak"), v.convo?.opts.map((q) => q.id).join());
  assert.equal(mutfakOf(v).tabak, null);
});

test("a recipe is asked for: by whoever is close enough, one a day; one's mother gives hers on the telephone, and three stand in a book", () => {
  for (const t of TARIFLER.filter((q) => q.kim && q.kim !== "anne" && q.kim !== "kitap")) {
    const w = life(),
      n = w.npcs.find((x) => x.id === t.kim)!;
    for (const o of TARIFLER) if (o.kim === t.kim && o !== t) mutfakOf(w).bil.push(o.id);
    n.rel.player = (t.yakin ?? 0) - 1;
    assert.ok(!evOptions(w, n).some((o) => o.id === `ev:tarif:${t.id}`), t.id);
    n.rel.player = t.yakin ?? 0;
    assert.ok(evOptions(w, n).some((o) => o.id === `ev:tarif:${t.id}`), t.id);
    assert.ok(evSay(w, n, `ev:tarif:${t.id}`).includes(t.sir));
    assert.ok(mutfakOf(w).bil.includes(t.id));
    mutfakOf(w).bil = mutfakOf(w).bil.filter((x) => TARIFLER.find((q) => q.id === x)!.kim !== t.kim);
    assert.ok(!evOptions(w, n).some((o) => o.id.startsWith("ev:tarif")), "one a day");
  }
  const w = life(),
    k = mutfakOf(w);
  for (let i = 1; i <= 5; i++) {
    w.player.done.anneara = i;
    w.tick += 5 * TPM;
    evMinute(w, now(w), () => undefined);
  }
  assert.ok(k.bil.includes("tarhana") && k.bil.includes("karniyarik"));
  const v = life(5, 60, hm(14));
  assert.match(serviceAct(v, "sahaf", "yemek", 0), /Yeni tarifler: üzümlü kek, ev pizzası, mantı/);
  assert.deepEqual(TARIFLER.filter((t) => t.kim === "kitap").map((t) => mutfakOf(v).bil.includes(t.id)), [true, true, true]);
  assert.ok(!serviceView(v, "sahaf").groups[0].actions.some((a) => a.id === "yemek"), "once");
});

test("\"did I turn it off?\": it comes now and then on the way out, it is sometimes true, and going back is always in time", () => {
  let asked = 0,
    open = 0,
    burnt = 0;
  const N = 400;
  for (let seed = 1; seed <= N; seed++) {
    const w = life(seed, 40 + (seed % 60), hm(10)),
      k = mutfakOf(w);
    k.f.ocak = now(w) - 20;
    [k.f.kx, k.f.ky] = HOME;
    Object.assign(w.player, { x: 30.5, y: 15.5 });
    evMinute(w, now(w), (id) => {
      asked++;
      const at = { k: "hal", id, m: now(w), what: "ocak", step: 0 } as const;
      for (const way of ["0", "1", "2"]) {
        const v = structuredClone(w);
        v.player.career.at = { ...at };
        const said = momentAct(v, way);
        assert.ok(!/[{}]|undefined/.test(said), said);
        const later = v.player.ev?.f.yanacak;
        if (way === "2") {
          if (later) {
            open++;
            v.tick = (later - 300 + 5) * TPM;
            v.tick -= (now(v) % 5) * TPM;
            v.tick += 5 * TPM;
            evMinute(v, now(v), () => undefined);
            if (v.player.ev?.f.ocakYok) burnt++;
          }
        } else assert.ok(!later, "looked at, it does not burn");
      }
    });
  }
  assert.ok(asked / N > 0.04 && asked / N < 0.2, `asked ${asked} of ${N}`);
  assert.ok(open > 0 && open < asked * 0.5, `${open} of ${asked} really on`);
  assert.equal(burnt, open, "and then the stairs smell it");
  assert.equal(OCAK.ways.length, 3);
});

test("a pan on fire: a lid, a cloth, a shut door; water makes it worse every time, and nobody loses more than a kitchen", () => {
  const after = (way: string, seed: number): World => {
    const w = life(seed);
    w.rng2 = seed * 7919;
    w.player.house.items = ["tv", "berjer", "radyo", "lamba"].map((k, i) => ({ id: 900 + i, k, x: 9 + i, y: 6 }));
    w.player.career.at = { k: "hal", id: "yangin:acemi", m: now(w), what: "yangin", step: 0, score: 1 };
    assert.ok(ownToAnswer(w.player.career.at));
    const said = momentAct(w, way);
    assert.ok(said.length > 40 && !/[{}]|undefined|\\/.test(said), said);
    assert.equal(w.player.career.at?.k === "hal", false);
    return w;
  };
  const hurt = (way: string): { health: number; lost: number; days: number; paid: number } => {
    const l = Array.from({ length: 40 }, (_, i) => after(way, i + 1));
    return { health: 85 - mean(l.map((w) => w.player.stats.saglik)), lost: mean(l.map((w) => 4 - w.player.house.items.length)), days: mean(l.map((w) => Math.max(0, (w.player.ev?.f.ocakYok ?? 0) - now(w)) / DAY)), paid: 3000 - mean(l.map((w) => w.player.fin.bank)) };
  };
  const [lid, water, cloth, door] = ["0", "1", "2", "3"].map(hurt);
  assert.ok(water.health > lid.health + 6 && water.health > cloth.health + 4 && water.lost === 1 && water.days === 3, JSON.stringify(water));
  assert.ok(lid.lost === 0 && cloth.lost === 0 && lid.days === 0, JSON.stringify(lid));
  assert.ok(door.health === 0 && door.lost === 2 && door.days === 4 && door.paid > water.paid, JSON.stringify(door));
  // while it is being put right there is no stove
  const w = after("3", 5);
  assert.equal(pisirWhy(w, "corba"), "mutfak onarılıyor");
  assert.ok(w.player.duygu!.l.some((q) => q[1] === "alev"));
  // how often: a sober head that is awake burns nothing down
  const fires = (alkol: number, energy: number): number => {
    let n = 0;
    for (let i = 1; i <= 120; i++) {
      const v = life(i);
      v.rng2 = i * 104729;
      Object.assign(v.player, { energy });
      v.player.body.alkol = alkol;
      mutfakOf(v).lv = 1;
      pisir(v, "corba", 0.6);
      if (v.player.career.at?.id.startsWith("yangin")) n++;
    }
    return n / 120;
  };
  assert.equal(fires(0, 90), 0);
  assert.ok(fires(60, 90) > 0.12 && fires(60, 90) < 0.4 && fires(0, 8) > 0.04, `${fires(60, 90)} drunk, ${fires(0, 8)} asleep on one's feet`);
  assert.equal(Object.keys(YANGIN.sebep).length, 4);
});

test("seven things that have a plug give up once in a while, each with sounds of its own; what it was is always among the three", () => {
  let days = 0,
    broke = 0;
  for (let seed = 1; seed <= 10; seed++) {
    const w = life(seed);
    w.player.house.items = Object.keys(BELIRTILER).map((k, i) => ({ id: 900 + i, k, x: 9 + i, y: 6 }));
    for (let d = 60; d < 260; d++) {
      to(w, d, hm(10, 40));
      evMinute(w, now(w), () => undefined);
      days += Object.keys(BELIRTILER).length;
      const e = w.player.ev;
      for (const b of e?.boz ?? []) {
        broke++;
        const s = BELIRTILER[b.k][b.s],
          l = adaylar(w, b);
        assert.deepEqual(l.map((q) => q.k).sort(), [s.o, ...s.degil].sort());
        assert.match(doThing(w, b.id), /bozuk/);
      }
      if (e) e.boz = [];
    }
  }
  assert.equal(Object.keys(BELIRTILER).length, 7);
  assert.ok(broke / days > 1 / 380 && broke / days < 1 / 170, `one in ${(days / broke).toFixed(0)} days, each`);
  for (const [k, l] of Object.entries(BELIRTILER)) {
    assert.ok(k in FURN && l.length >= 3, k);
    for (const s of l) for (const c of [s.o, ...s.degil]) assert.ok(c in SEBEPLER, `${k}: ${c}`);
    assert.equal(new Set(l.map((s) => s.s)).size, l.length);
  }
});

const broken = (seed: number, k = "radyo", s = 0): World => {
  const w = life(seed);
  w.rng2 = seed * 7919;
  w.player.house.items = [{ id: 901, k, x: 9, y: 6 }];
  evOf(w).boz = [{ id: 901, k, s, m: now(w), x: [] }];
  return w;
};
test("whoever pulls the plug is never reminded by the wall; whoever does not is, about every third time", () => {
  let out = 0;
  for (let seed = 1; seed <= 200; seed++) {
    const w = broken(seed),
      p = w.player;
    assert.equal(serviceAct(w, "tamirat", "fis:901", 0), FIS.cek);
    for (const { k } of adaylar(w, bozuk(p, 901)!)) {
      if (!bozuk(p, 901)) break;
      serviceAct(w, "tamirat", `dene:901:${k}`, 0);
      free(w);
      p.energy = 90;
    }
    assert.equal(p.done.carpildi ?? 0, 0);
    assert.equal(bozuk(p, 901), undefined, "three tries at the most");
    const v = broken(seed);
    dene(v, 901, BELIRTILER.radyo[0].o);
    out += v.player.done.carpildi ?? 0;
    if (v.player.done.carpildi) {
      assert.ok(v.player.stats.saglik < 80 && bozuk(v.player, 901) && v.player.omur!.acik.some((q) => q.k === "elektrik"), "and it is told what may come of it");
      assert.equal(v.player.ev!.f.fis, 901, "and pulls it out now");
    }
  }
  assert.ok(out / 200 > 0.2 && out / 200 < 0.42, String(out / 200));
});

test("a hand that knows hears what it is not; Hasan Abi comes at three; and the junk man takes anything", () => {
  const w = broken(5),
    p = w.player;
  p.hobi = { k: { tamir: { lv: 2, xp: 80, m: 0, n: 0 } }, saksi: [null, null, null, null], resim: [], sarki: [], kurs: null, f: {} };
  const b = bozuk(p, 901)!,
    right = BELIRTILER.radyo[0].o;
  assert.equal(adaylar(w, b).filter((q) => q.off).length, 1);
  p.hobi.k.tamir!.lv = 4;
  assert.deepEqual(adaylar(w, b).filter((q) => !q.off).map((q) => q.k), [right]);
  p.hobi.k.tamir!.lv = 0;
  // tried and wrong: it is crossed out, and the part is paid for
  serviceAct(w, "tamirat", "fis:901", 0);
  const wrong = BELIRTILER.radyo[0].degil.find((k) => SEBEPLER[k].tl > 0)!,
    cash = p.money + p.fin.bank;
  serviceAct(w, "tamirat", `dene:901:${wrong}`, 0);
  free(w);
  assert.ok(Math.abs(cash - (p.money + p.fin.bank) - SEBEPLER[wrong].tl) < 0.01);
  assert.equal(adaylar(w, b).find((q) => q.k === wrong)!.off, "o değilmiş");
  serviceAct(w, "tamirat", `dene:901:${right}`, 0);
  assert.ok(!bozuk(p, 901) && p.done.onardi === 1 && p.duygu!.l.some((q) => q[1] === "onardin"));
  // the one who is called
  const v = broken(6);
  assert.match(serviceAct(v, "tamirat", "usta:901", 0), /üçte ordayım/);
  const by = bozuk(v.player, 901)!.by!;
  assert.equal(by % DAY, hm(15));
  v.tick = (by - 300) * TPM;
  evMinute(v, now(v), () => undefined);
  assert.equal(bozuk(v.player, 901), undefined);
  const u = broken(7),
    money = u.player.money;
  serviceAct(u, "tamirat", "hurda:901", 0);
  assert.ok(u.player.money > money && u.player.house.items.length === 0);
});

test("a socket and a boiler ask about the switch first: it is safe with it down, and not with it up", () => {
  let up = 0,
    done = 0;
  for (let seed = 1; seed <= 120; seed++) for (const k of ["priz", "kombi"]) {
    const w = life(seed);
    w.rng2 = seed * 7919;
    w.player.house.faults = [{ k, m: now(w) }];
    assert.equal(onar(w, "ev", k), "");
    const at = w.player.career.at!;
    assert.equal(at.id, `tamir:${k}`);
    assert.equal(momentView(w)!.ways.length, 3);
    const v = structuredClone(w);
    const said = momentAct(w, "0");
    assert.ok(said.startsWith(FIS.salter), said);
    assert.equal(w.player.done.carpildi ?? 0, 0);
    done += w.player.done.onardi ?? 0;
    momentAct(v, "1");
    up += v.player.done.carpildi ?? 0;
  }
  assert.ok(up / 240 > 0.3 && up / 240 < 0.55, String(up / 240));
  assert.ok(done > 30, "and it can be done");
  // the rest is mended as it always was, and a hand that knows does it better
  const w = life();
  w.player.house.faults = [{ k: "musluk", m: now(w) }];
  assert.match(onar(w, "ev", "musluk"), /musluk|Malzemesi/i);
  assert.equal(w.player.career.at, null);
  const was = ownHands(w.player, "boru");
  w.player.hobi = { k: { tamir: { lv: 5, xp: 500, m: 0, n: 0 } }, saksi: [null, null, null, null], resim: [], sarki: [], kurs: null, f: {} };
  assert.ok(ownHands(w.player, "boru") > was + 0.15);
  void [faultsAt, mend];
});

test("the pages say all of it, and a year at home with a stove is lived through", () => {
  const w = life();
  mutfakOf(w).dolap = [{ id: "corba", q: 0.8, n: 2, m: now(w) + DAY }, { id: "helva", q: 0.8, n: 1, m: now(w) - 10 }];
  const v = mutfakSheet(w);
  assert.ok(v.groups.some((g) => g.actions.some((a) => a.id === "ye:0")) && v.groups.some((g) => g.actions.some((a) => a.id === "at:1")));
  assert.ok(!/[{}]|undefined|NaN/.test(JSON.stringify(v).replace(/[{}]/g, "")));
  serviceAct(w, "mutfak", "at:1", 0);
  assert.equal(mutfakOf(w).dolap.length, 1);
  assert.match(serviceView(broken(5), "tamirat").groups[0].note!, /Fişi takılı/);
  // three weeks by the routine, cooking at home
  const u = life(8, 60, hm(6));
  Object.assign(u.player.routine, { on: true, food: "ev", free: "ev", work: { k: "yok", from: 540, to: 1080, days: 0 }, quiet: ["selam", "is", "mesaj", "aile", "para", "takvim", "saglik"] });
  u.player.fin.bank = 6000;
  for (let i = 0; i < 14 * DAY * TPM && !u.over; i++) {
    step(u);
    if (u.player.career.at && u.tick % 60 === 0) {
      const q = momentView(u);
      if (q) momentAct(u, q.ways.at(-1)!.id);
      else u.player.career.at = null;
    }
  }
  assert.ok((u.player.done.cooked ?? 0) >= 8 && Object.keys(u.player.mutfak!.n).length >= 3, JSON.stringify([u.player.done.cooked, u.player.mutfak]));
  // what is cooked without a thought teaches something, and nowhere near what the same pots teach whoever stands over them
  const own = life(8, 60, hm(18)),
    pots = u.player.done.cooked!;
  for (let i = 0; i < pots; i++) {
    own.tick = ((60 + i) * DAY + hm(18) - 300) * TPM;
    Object.assign(own.player, { held: null, sleepUntil: 0, energy: 90, money: 500 });
    pisir(own, TARIFLER[i % 3].id, 0.6);
  }
  assert.ok(u.player.mutfak!.xp > 10 && u.player.mutfak!.xp < mutfakOf(own).xp / 2, JSON.stringify([u.player.mutfak!.xp, mutfakOf(own).xp, pots]));
  void dayOf;
});
