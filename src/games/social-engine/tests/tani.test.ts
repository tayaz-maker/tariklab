// What they know somebody by (sim/crime/tani.ts): a face or a scarf, a coat, a number plate, and what the boxes over the doors have seen; how each of
// them gets into the file, and how each of them can be got out of it again.
import test from "node:test";
import assert from "node:assert/strict";
import type { Npc, World } from "../core/types.ts";
import { DAY, TPM, dayOf, hm, minuteOf } from "../core/time.ts";
import { createWorld } from "../sim/create.ts";
import { step } from "../sim/engine.ts";
import { CRIMES, crimeAct, crimeMinute, crimeView, record } from "../sim/crime/crime.ts";
import { decodeSave, encodeSave } from "../sim/save.ts";
import { agenda } from "../sim/time/agenda.ts";
import { serviceAct, serviceView } from "../sim/services.ts";
import { ayikGrup, aranan, bilinen, goren, kayitOptions, kayitTalk, korEt, satirlar, taniDates, taniLines, taniMinute, taniRate } from "../sim/crime/tani.ts";
import { CLOTHES, changed, wear } from "../sim/body/wear.ts";
import { ARANAN, AYIK, KAYIT, KOR, MASKE, TUR } from "../world/crime/tani.ts";
import { GOZLER, areaName, inMap, venueAt } from "../world/map.ts";

const BAKKAL = GOZLER.find((g) => g.id === "bakkal")!;
/** A day and an hour in front of the grocer's, with nobody about but one neighbour; `mask` for a scarf in the pocket. */
function life(id = "nuri", seed = 5, day = 40, tod = hm(15)): [World, Npc] {
  const w = createWorld(seed, "Deniz", undefined, true, {}),
    p = w.player;
  w.tick = (day * DAY + tod - 300) * TPM;
  Object.assign(p, { x: BAKKAL.x - 0.6, y: BAKKAL.y + 1.6, money: 9000, hunger: 10, energy: 90 });
  p.career.next = 1e9;
  if (p.family) p.family.next = 1e9;
  p.rent.due = 1e9;
  p.phone.plan = 1e9;
  p.inv.boyunluk = 1;
  for (const n of w.npcs) Object.assign(n, n.id === id ? { hidden: null, x: p.x + 1, y: p.y, path: [], pi: 0 } : { hidden: "away" });
  const n = w.npcs.find((q) => q.id === id)!;
  n.rel.player = 10;
  p.met[id] = { n: 1, day: 0, facts: 0, small: 0, news: 0 };
  return [w, n];
}
const at = (w: World, m: number): void => void (w.tick = (m - 300) * TPM);
/** The clock of these things alone, every minute of so many days. */
const days = (w: World, n: number): void => {
  const from = minuteOf(w);
  for (let m = from + 1; m <= from + n * DAY; m++) {
    at(w, m);
    taniMinute(w, m);
  }
};
const file = (w: World) => w.player.law.charges[0];

test("ten boxes, each over a door or on a pole of its own, each with somebody it belongs to; they see what is before them and nothing else", () => {
  assert.equal(new Set(GOZLER.map((g) => g.id)).size, GOZLER.length);
  const [w] = life();
  for (const g of GOZLER) {
    assert.ok(inMap(Math.floor(g.x), Math.floor(g.y)) && areaName(g.x, g.y + 1).length > 2, g.id);
    assert.ok(g.kimin === "" || w.npcs.some((n) => n.id === g.kimin), `${g.id}: ${g.kimin}`);
    assert.match(g.ad, /(n|ki)$/, `${g.ad} kamerası`);
    if (g.yon === 0) {
      assert.equal(goren(w, g.x, g.y + 1.5)?.id, g.id);
      if (!venueAt(g.x, g.y - 1.5)) assert.notEqual(goren(w, g.x, g.y - 1.5)?.id, g.id, "not behind it");
    }
    assert.notEqual(goren(w, g.x, g.y + g.r + 0.5)?.id, g.id, "nor further than it can see");
  }
  assert.equal(goren(w, 100, 20), undefined);
  // whoever stands inside a shop is looked at by the one inside
  assert.equal(goren(w, 24.5, 6.5)?.id, "bakkal");
});

test("a deed before a box with a bare face: a face, a coat and a recording that is fetched after a day or three", () => {
  const [w, n] = life();
  record(w, "gasp", 0.8, 20);
  const c = file(w),
    was = c.proof,
    heat = w.player.law.heat;
  assert.equal(c.who, n.id);
  assert.equal(c.iz?.yuz, 1);
  assert.equal(c.iz?.mont, w.player.law.worn);
  assert.equal(c.iz?.kam, "bakkal");
  assert.equal(c.iz?.hal, undefined);
  assert.match(taniLines(w)[0][1], /^yüzün \(Nuri Amca\) · montun, üstünde · saatin · Çarşı Bakkalı'nın kamerası, (\d güne|yarın) dosyada$/);
  days(w, 1);
  assert.equal(file(w).proof, was, "nobody has come for it yet");
  days(w, 3);
  assert.equal(c.iz?.hal, 1);
  assert.ok(c.proof > was + 0.1 && w.player.law.heat > heat, "and then it lies in the file");
  assert.ok(w.feed.some((f) => KAYIT.geldi.some((q) => q.replaceAll("{ad}", BAKKAL.ad) === f.text)));
  assert.match(taniLines(w)[0][1], /Çarşı Bakkalı'nın kamerası$/);
  // somewhere no box looks, and with nobody by, there is next to nothing
  const [v, m] = life();
  Object.assign(v.player, { x: 100.5, y: 24.5 });
  m.hidden = "away";
  record(v, "yankesici", 0.3, 6);
  assert.deepEqual(file(v).iz, {});
  assert.equal(taniLines(v)[0][1], "saatin", "but for the wrist, which was there");
  v.player.saat!.yer = "cep";
  record(v, "yankesici", 0.3, 6);
  assert.equal(taniLines(v)[1][1], "yalnız söylenti");
  // what comes out of papers has no box to it
  record(v, "aklama", 0.6, 10);
  assert.equal(v.player.law.charges[2].iz?.kam, undefined);
});

test("a scarf: nobody has a name to give, nobody holds it against one, and the box has seen a coat", () => {
  const [w, n] = life("nuri", 3),
    [v, o] = life("nuri", 3);
  assert.equal(crimeAct(w, "suc", "maske"), MASKE.tak);
  assert.ok(w.player.look.extra & 262144, "and it can be seen on the face");
  for (const q of [w, v]) {
    q.player.inv.bicak = 1;
    crimeAct(q, "suc", "gasp");
  }
  const a = file(w),
    b = file(v);
  assert.equal(a.k, "gasp");
  assert.ok(!a.who && !a.iz!.yuz && a.iz!.ort === 1 && a.iz!.mont && a.iz!.kam === "bakkal");
  assert.ok(b.who === "nuri" && b.iz!.yuz === 1);
  assert.ok(w.player.law.racon > 0 && w.player.law.racon < v.player.law.racon * 0.5, "and of a scarf nobody makes a name");
  assert.ok(a.proof < b.proof * 0.7, `${a.proof} against ${b.proof}`);
  assert.equal(n.rel.player, 10);
  assert.ok((o.rel.player ?? 0) < -40);
  assert.ok(!JSON.stringify(w.feed).includes("Deniz"), "nobody says a name");
  assert.ok(JSON.stringify(w.feed).toLocaleLowerCase("tr").includes("yüzü kapalı biri"));
  days(w, 4);
  days(v, 4);
  assert.ok(a.iz!.hal === 1 && !a.iz!.yuz && a.proof < b.proof * 0.65);
  assert.ok(w.player.law.heat < v.player.law.heat);
  // nobody pays somebody they cannot see
  Object.assign(n, { act: { type: "work" }, job: { ...w.npcs.find((q) => q.id === "hatice")!.job }, path: [], pi: 0 });
  assert.match(crimeAct(w, "suc", "harac"), /görmem lazım/);
  assert.equal(crimeAct(w, "suc", "maske"), MASKE.indir);
  assert.ok(!(w.player.look.extra & 262144));
  delete w.player.inv.boyunluk;
  assert.equal(crimeAct(w, "suc", "maske"), "");
});

test("in May a scarf is asked to be lifted by whoever is in uniform; in February they walk on", () => {
  const share = (day: number): number => {
    let down = 0;
    for (let seed = 1; seed <= 12; seed++) {
      const [w, n] = life("derya", seed, day);
      crimeAct(w, "suc", "maske");
      for (let i = 0, m = minuteOf(w); i < 12 && w.player.law.maske; i++) {
        at(w, ++m);
        Object.assign(n, { hidden: null, x: w.player.x + 3, y: w.player.y });
        taniMinute(w, m);
      }
      if (!w.player.law.maske) {
        down++;
        assert.ok([...MASKE.bak, ...MASKE.kis].includes(w.toast!.text));
      }
    }
    return down;
  };
  const may = share(20),
    winter = share(290);
  assert.ok(may >= 10 && winter <= 6, `${may} of 12 in May, ${winter} in winter`);
  // and with nobody in uniform near, nobody asks
  const [w] = life("nuri", 2, 20);
  crimeAct(w, "suc", "maske");
  days(w, 1);
  assert.equal(w.player.law.maske, 1);
});

test("a box put out sees nothing for a week, and somebody pays for the new one; one that saw the stone coming is a charge of its own", () => {
  let out = 0,
    seen = 0;
  for (let seed = 1; seed <= 60; seed++) {
    const [w] = life("nuri", seed, 40, hm(23)),
      p = w.player,
      owner = w.npcs.find((n) => n.id === "hatice")!;
    for (const n of w.npcs) n.hidden = "away";
    owner.money = 900;
    const said = crimeAct(w, "suc", "kor");
    if (KOR.tamam.includes(said)) {
      out++;
      assert.ok(w.kor!.bakkal > minuteOf(w) + 4 * DAY && w.kor!.bakkal <= minuteOf(w) + 10 * DAY);
      assert.equal(owner.money, 760);
      assert.equal(goren(w), undefined);
      assert.match(serviceView(w, "suc").groups[0].note ?? "", /kamera yok/);
      record(w, "gasp", 0.5, 20);
      assert.equal(p.law.charges.at(-1)!.iz?.kam, undefined);
      at(w, minuteOf(w) + 11 * DAY);
      assert.equal(goren(w)?.id, "bakkal", "until there is a new one");
      assert.ok(decodeSave(encodeSave(w)).kor!.bakkal > 0);
    } else {
      seen++;
      assert.ok(KOR.ses.includes(said), said);
      assert.equal(p.law.charges[0].k, "mala");
      assert.equal(p.law.charges[0].iz?.kam, "bakkal");
      assert.equal(w.kor, undefined);
    }
  }
  assert.ok(out > 14 && seen > 6, `${out} put out, ${seen} seen`);
  // the one over the station's own door is let be, and from across the street nothing can be reached
  const [w] = life();
  Object.assign(w.player, { x: 57.4, y: 20.4 });
  assert.equal(korEt(w), "");
  Object.assign(w.player, { x: 100, y: 20 });
  assert.equal(korEt(w), "");
});

test("while it waits, a recording is a matter between two people: asked for, paid for, or lost by a friend; the city's by Kenan alone", () => {
  let ok = 0,
    no = 0;
  for (let seed = 1; seed <= 50; seed++) {
    const [w] = life("nuri", seed),
      h = w.npcs.find((n) => n.id === "hatice")!;
    h.rel.player = 45;
    record(w, "gasp", 0.8, 20);
    const ids = kayitOptions(w, h).map((q) => q.id);
    assert.deepEqual(ids, ["tanik:kayit-rica", "tanik:kayit-para"]);
    if (seed % 2) {
      const had = w.player.money;
      assert.match(kayitTalk(w, h, "para"), new RegExp(`^${h.title}`));
      assert.ok(had - w.player.money > 300, "it costs something");
      assert.equal(file(w).iz!.hal, 2);
    } else {
      kayitTalk(w, h, "rica");
      if (file(w).iz!.hal === 2) ok++;
      else {
        no++;
        assert.deepEqual(kayitOptions(w, h), [], "not twice in one week");
      }
    }
    const was = file(w).proof;
    days(w, 5);
    assert.equal(file(w).proof > was + 0.05, file(w).iz!.hal === 1);
  }
  assert.ok(ok > 3 && no > 3, `${ok} did, ${no} did not`);
  // somebody fond of one has an old machine
  const [w] = life(),
    h = w.npcs.find((n) => n.id === "hatice")!;
  h.rel.player = 70;
  w.player.phone.who.push("hatice");
  record(w, "gasp", 0.8, 20);
  days(w, 5);
  assert.equal(file(w).iz!.hal, 2);
  assert.ok(w.player.phone.msgs.some((q) => q.from === "hatice" && KAYIT.dost.includes(q.text)));
  // the pole on the square
  const [v] = life(),
    k = v.npcs.find((n) => n.id === "kenan")!;
  Object.assign(v.player, { x: 22, y: 20.4 });
  record(v, "darp", 0.8, 10);
  assert.equal(file(v).iz!.kam, "meydan");
  assert.deepEqual(kayitOptions(v, k), [], "he does not talk to just anybody");
  v.player.law.hat = { since: 0, paid: 0, said: 0, miss: 0 };
  assert.deepEqual(kayitOptions(v, k).map((q) => q.id), ["tanik:kayit-kenan"]);
  assert.equal(kayitTalk(v, k, "kenan"), KAYIT.kenan[0]);
  assert.equal(file(v).iz!.hal, 2);
});

test("the lawyer takes it apart a line at a time: each has its price, its week and its judge; what has been struck out is gone, what stands is not argued twice", () => {
  const tally: Record<string, { ok: number; n: number }> = {};
  for (let seed = 1; seed <= 90; seed++) {
    const [w] = life("nuri", seed),
      p = w.player,
      car = { id: 9, k: "motor", x: p.x + 1, y: p.y + 1, a: 0, v: 0, fuel: 1, cond: 90, col: 0, how: "own", tax: 0 };
    p.cars = [car as never];
    record(w, "gasp", 0.8, 20);
    days(w, 4);
    file(w).saat = 141;
    const list = satirlar(w);
    assert.deepEqual(list.map((q) => q.tur).sort(), ["arac", "kam", "mont", "saat", "yuz"]);
    const v = serviceView(w, "avukat"),
      g = v.groups.find((q) => q.title === "Dosyayı ayıkla")!,
      one = g.actions[seed % g.actions.length],
      tur = one.id.split(":")[3] as keyof typeof TUR,
      had = p.money,
      was = file(w).proof;
    assert.ok(serviceAct(w, "avukat", one.id, 0).includes(TUR[tur].laf));
    assert.equal(had - p.money, TUR[tur].bedel);
    assert.deepEqual(ayikGrup(w).actions, [], "one at a time");
    const [d] = taniDates(w);
    assert.ok(d.m > minuteOf(w) + 5 * DAY && d.m < minuteOf(w) + 11 * DAY);
    assert.ok(agenda(w, 14).some((q) => q.id === "dilekce"));
    days(w, 11);
    const t = (tally[tur] ??= { ok: 0, n: 0 }),
      left = satirlar(w).map((q) => q.tur);
    t.n++;
    assert.ok(!left.includes(tur), "either way it is not asked again");
    const msg = p.phone.msgs.filter((q) => q.from === "selim").at(-1)!.text;
    assert.ok(!/[{}]/.test(msg));
    if (file(w).proof < was) {
      t.ok++;
      assert.ok(file(w).proof > was * 0.5);
      assert.ok(tur === "yuz" ? !file(w).who && !file(w).iz!.yuz : tur === "kam" ? file(w).iz!.hal === 2 : tur === "saat" ? !file(w).saat : tur === "mont" ? !file(w).iz!.mont : file(w).iz!.arac === undefined);
    } else assert.deepEqual(file(w).iz!.red, [tur]);
  }
  const all = Object.values(tally).reduce((s, q) => [s[0] + q.ok, s[1] + q.n], [0, 0]);
  assert.equal(Object.keys(tally).length, 5);
  assert.ok(all[0] / all[1] > 0.38 && all[0] / all[1] < 0.78, JSON.stringify(tally));
  // the court sat first
  const [w] = life();
  record(w, "gasp", 0.8, 20);
  const id = ayikGrup(w).actions[0].id;
  serviceAct(w, "avukat", id, 0);
  w.player.law.charges = [];
  days(w, 11);
  assert.equal(w.player.law.dilek, undefined);
  assert.ok(w.player.phone.msgs.some((q) => q.from === "selim" && q.text.startsWith(AYIK.gecti.slice(0, 30))));
});

test("the street is told what they go by, and it is worth changing: a face is found soonest, a coat that is still worn after it, nobody last", () => {
  const [w] = life("nuri", 4),
    p = w.player;
  assert.equal(aranan(w), "");
  record(w, "gasp", 0.8, 20);
  assert.equal(aranan(w), ARANAN.yuz);
  assert.equal(taniRate(w), 1);
  const [v] = life("nuri", 4),
    q = v.player;
  crimeAct(v, "suc", "maske");
  record(v, "gasp", 0.8, 20);
  assert.equal(aranan(v), ARANAN.mont);
  const coat = taniRate(v);
  // something else over the shoulders
  q.closet.has.push({ id: 900, k: "kazak", col: 3 } as never);
  wear(v, 900);
  assert.ok(changed(q) && CLOTHES.kazak);
  assert.equal(aranan(v), ARANAN.yok);
  assert.ok(coat < 1 && taniRate(v) < coat / 2, `${taniRate(v)} < ${coat} < 1`);
  assert.deepEqual(bilinen(v), { yuz: false, mont: false, arac: false, dov: false });
  // and it is time that it is about: wanted as badly, how many hours until a car stops beside one
  const caught = (mask: boolean): number => {
    let n = 0;
    for (let seed = 1; seed <= 40; seed++) {
      const [x] = life("nuri", seed, 40);
      if (mask) crimeAct(x, "suc", "maske");
      record(x, "gasp", 0.8, 20);
      if (mask) {
        x.player.closet.has.push({ id: 900, k: "kazak", col: 3 } as never);
        wear(x, 900);
      }
      for (let i = 0, m = minuteOf(x); i < 9 * DAY && !x.player.held; i++, n++) {
        at(x, ++m);
        x.player.law.heat = 60;
        crimeMinute(x, m);
      }
      assert.ok(x.player.held, "in the end everybody is found who does not lie low");
    }
    return n / 40 / 60;
  };
  const bare = caught(false),
    covered = caught(true);
  assert.ok(covered > bare * 2.5, `${bare.toFixed(1)} hours with a face, ${covered.toFixed(1)} without one`);
  assert.ok(p.law.charges.length);
});

test("a plate is written down when there is one to be read, and is what is looked for while it is driven", () => {
  const [w] = life(),
    p = w.player,
    car = { id: 9, k: "araba", x: p.x + 1.5, y: p.y, a: 0, v: 0, fuel: 1, cond: 90, col: 0, how: "own", tax: 0, mod: [] as string[] };
  p.cars = [car as never];
  crimeAct(w, "suc", "maske");
  record(w, "gasp", 0.8, 20);
  assert.equal(file(w).iz!.arac, 9);
  const afoot = taniRate(w);
  p.on = 9;
  assert.ok(taniRate(w) > afoot * 1.4);
  p.cars[0].mod = ["plaka"];
  assert.equal(taniRate(w), afoot, "another plate, another car");
  record(w, "gasp", 0.8, 20);
  assert.equal(w.player.law.charges[1].iz!.arac, undefined);
});

test("a life from before any of this was written down goes on, and its old charges are charges with a face", () => {
  const w = createWorld(9);
  for (let i = 0; i < 200 * TPM; i++) step(w);
  w.player.law.charges = [{ k: "darp", m: 20, proof: 0.8, who: "nuri" }, { k: "tezgah", m: 30, proof: 0.3 }];
  const v = decodeSave(encodeSave(w));
  assert.deepEqual(bilinen(v), { yuz: true, mont: false, arac: false, dov: false });
  assert.match(taniLines(v)[0][1], /yüzün/);
  assert.ok(ayikGrup(v).actions.length === 0, "nothing was written down that could be argued about");
  for (let i = 0; i < DAY * TPM; i++) step(v);
  assert.ok(dayOf(minuteOf(v)) >= 1);
  for (const k in CRIMES) assert.ok(CRIMES[k].label.length > 5);
  assert.ok(crimeView(v, "suc").groups[0].actions.some((a) => a.id === "maske" && a.off));
});
