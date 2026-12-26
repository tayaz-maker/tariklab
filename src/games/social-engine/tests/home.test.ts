import test from "node:test";
import assert from "node:assert/strict";
import type { World } from "../core/types.ts";
import { DAY, TPM, hm, minuteOf, todOf } from "../core/time.ts";
import { createWorld } from "../sim/create.ts";
import { step } from "../sim/engine.ts";
import { findPath } from "../sim/path.ts";
import { walkTo } from "../sim/time/autopilot.ts";
import { findTarget, interact, talkChoose } from "../sim/player.ts";
import { callChoose, hasNumber, ring } from "../sim/phone.ts";
import { chanceOf } from "../sim/people/story.ts";
import { crimeMinute, record } from "../sim/crime/crime.ts";
import { serviceAct } from "../sim/services.ts";
import { fightAct, fightMoves } from "../sim/crime/fight.ts";
import { BETTER, FURN, atHome, burglarOdds, canPut, cellsOf, homeComfort, houseMinute, order, packUp, put, sellThing, steal, sumOf, takeUp, unpackAll } from "../sim/family/house.ts";
import { CLOTHES, airs, changed, coldRate, dressBonus, lookIn, railOf, soil, wear } from "../sim/body/wear.ts";
import { HOMES, SPOTS, blockAt, buildingById, homeOfTier, homeSpots, venueAt } from "../world/map.ts";

const run = (w: World, minutes: number): void => {
  for (let i = 0; i < minutes * TPM; i++) step(w);
};
const goTo = (w: World, tod: number): void => {
  do {
    step(w);
    w.player.hunger = 15;
    w.player.energy = 90;
    w.player.stats.saglik = 90;
  } while (todOf(minuteOf(w)) !== tod || w.tick % TPM);
};
const home = (w: World): void => {
  const s = SPOTS[homeSpots(homeOfTier(w.player.home.tier)).cook];
  w.player.x = s.x;
  w.player.y = s.y;
};
const TIER: Record<string, number> = { marti: 1, fener: 2, poyraz: 3, lale: 4 };

test("in every flat, whatever is allowed to stand somewhere leaves a way to the bed, the stove, the wardrobe and the door", () => {
  for (const id of HOMES) {
    const w = createWorld(3, "Ada", undefined, false),
      p = w.player,
      b = buildingById(id);
    p.home.tier = TIER[id];
    p.house.box = Object.keys(FURN).flatMap((k) => [k, k]);
    unpackAll(w);
    assert.ok(p.house.items.length >= 7, `${id} takes ${p.house.items.length} things`);
    // nothing on top of anything, nothing in a wall
    const seen = new Set<string>();
    for (const i of p.house.items) for (const [x, y] of cellsOf(i.k, i.x, i.y)) {
      assert.equal(venueAt(x + 0.5, y + 0.5)?.id, id);
      const key = `${FURN[i.k].flat ? "f" : "s"}${x},${y}`;
      assert.ok(!seen.has(key), `${id}: two things at ${key}`);
      seen.add(key);
    }
    const [dx, dy] = b.door!.out;
    for (const s of [homeSpots(id).cook, `${id}.dolap`, `${id}.misafir`]) assert.ok(findPath(dx + 0.5, dy + 0.5, SPOTS[s].x, SPOTS[s].y).length, `${s} can be reached from the street`);
    // and the bed can be slept in
    p.x = dx + 0.5;
    p.y = dy + 0.5;
    const bed = SPOTS[homeSpots(id).bed];
    let ok = false;
    for (let y = b.y0; y < b.y1; y++) for (let x = b.x0; x < b.x1; x++) if (!blockAt(x, y) && Math.hypot(x + 0.5 - bed.x, y + 0.5 - bed.y) <= 1.7 && findPath(p.x, p.y, x + 0.5, y + 0.5).length) ok = true;
    assert.ok(ok, `${id}: the bed`);
  }
});

test("furniture takes up the floor for the player and for path finding, and gives it back", () => {
  const w = createWorld(5, "Ada", undefined, false),
    p = w.player;
  p.house.box = ["tv"];
  assert.ok(put(w, "tv", 10, 5));
  assert.equal(blockAt(10, 5), 1);
  assert.ok(!canPut(w, "bitki", 10, 5), "the place is taken");
  assert.ok(canPut(w, "hali", 10, 5), "though a rug goes under it");
  p.x = 9.5;
  p.y = 5.5;
  p.mx = 1;
  p.my = 0;
  for (let i = 0; i < 40; i++) step(w);
  assert.ok(p.x < 10, "one does not walk through a television");
  takeUp(w, p.house.items[0].id);
  assert.equal(blockAt(10, 5), 0);
  assert.deepEqual(p.house.box, ["tv"]);
  // another life in the same page has its own floor
  put(w, "tv", 10, 5);
  const other = createWorld(6, "Eda", undefined, false);
  step(other);
  assert.equal(blockAt(10, 5), 0);
  step(w);
  assert.equal(blockAt(10, 5), 1);
});

test("ordered today, carried up tomorrow morning; what takes the place of something is simply better", () => {
  const w = createWorld(7),
    p = w.player;
  goTo(w, hm(13));
  p.money = 500;
  assert.match(order(w, "tv"), /yok/);
  p.money = 3000;
  assert.match(order(w, "tv"), /Yarın/);
  assert.match(serviceAct(w, "mobilya", "esya:yatak", 0), /Yarın/);
  assert.match(order(w, "yatak"), /zaten/);
  assert.equal(p.money, 3000 - FURN.tv.price - BETTER.yatak.price);
  assert.equal(p.house.box.length, 0);
  const before = homeComfort(p);
  goTo(w, hm(10, 31));
  assert.deepEqual(p.house.box, ["tv"]);
  assert.equal(p.house.up.yatak, 1);
  assert.ok(homeComfort(p) > before);
  assert.equal(p.phone.msgs.at(-1)!.from, "mobilya");
  const cash = p.money;
  assert.match(sellThing(w, "tv"), /Eskici/);
  assert.equal(p.money, cash + Math.round(FURN.tv.price * 0.45));
  // moving house: everything back into boxes
  p.house.box = ["bitki"];
  put(w, "bitki", 10, 5);
  packUp(w);
  assert.deepEqual([p.house.items.length, p.house.box], [0, ["bitki"]]);
});

test("an evening in: what stands there can be used, and does the most good once a day", () => {
  const w = createWorld(9),
    p = w.player;
  goTo(w, hm(19));
  p.house.box = ["kitaplik", "masa", "halter", "camasir"];
  home(w);
  unpackAll(w);
  assert.equal(p.house.items.length, 4);
  for (const i of [...p.house.items]) {
    // stand beside it
    const spot = cellsOf(i.k, i.x, i.y).flatMap(([x, y]) => [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]).find(([x, y]) => !blockAt(x, y) && venueAt(x + 0.5, y + 0.5)?.id === "marti")!;
    p.x = spot[0] + 0.5;
    p.y = spot[1] + 0.5;
    p.energy = 80;
    p.closet.kir = 50;
    w.npcs.forEach((n) => (n.hidden = "away"));
    const at = findTarget(w);
    if (at?.kind !== "use" || at.id !== String(i.id)) continue; // something nearer: a stool, the stove
    const mind = p.rpg.attr.zihin * 1000 + p.rpg.axp.zihin,
      body = p.rpg.attr.beden * 1000 + p.rpg.axp.beden,
      bank = p.fin.bank;
    interact(w);
    assert.equal(p.held, "ev");
    run(w, FURN[i.k].use![1] + 2);
    assert.equal(p.held, null);
    if (i.k === "kitaplik") assert.ok(p.rpg.attr.zihin * 1000 + p.rpg.axp.zihin > mind);
    if (i.k === "masa") assert.ok(p.fin.bank > bank + 8, "a page sold");
    if (i.k === "halter") assert.ok(p.rpg.attr.beden * 1000 + p.rpg.axp.beden > body && p.energy < 70);
    if (i.k === "camasir") assert.ok(p.closet.kir < 2);
  }
  assert.ok(Object.keys(p.house.used).length >= 3, "most of them were within reach");
});

test("a friend asked round comes, speaks first, is fed, and thinks better of a house that has been made one", () => {
  const visit = (box: string[]): [World, number, string] => {
    const w = createWorld(31),
      p = w.player,
      n = w.npcs.find((q) => q.id === "nuri")!;
    goTo(w, hm(15));
    p.house.box = box;
    home(w);
    unpackAll(w);
    n.rel.player = 30;
    if (!hasNumber(w, "nuri")) p.phone.who.push("nuri");
    for (let k = 0; k < 60 && !p.phone.call; k++) {
      ring(w, "nuri");
      if (!p.phone.call) run(w, 1);
    }
    assert.ok(p.phone.call!.opts.some((o) => o.id === "misafir"));
    callChoose(w, "misafir");
    const t = p.phone.meets[0];
    assert.ok(t?.home, w.player.phone.call?.text);
    p.phone.call = null;
    const before = n.rel.player!;
    for (let k = 0; k < 200 * TPM && !w.convo; k++) {
      home(w);
      p.energy = 90;
      p.hunger = 30;
      step(w);
    }
    assert.equal(w.convo?.npc, "nuri", "he is standing in the room, talking");
    assert.ok(atHome(w));
    return [w, n.rel.player! - before, w.convo!.text];
  };
  const [bare, a, words] = visit([]),
    [nice, b] = visit(["pikap", "sovale", "akvaryum", "hali", "berjer", "tv"]);
  assert.match(words, /Yankı/);
  assert.ok(b > a + 2, `${b} against ${a}`);
  assert.equal(bare.player.done.guest, 1);
  assert.ok(sumOf(nice.player, "zevk") >= 12);
  nice.player.inv.erzak = 4;
  const n = nice.npcs.find((q) => q.id === "nuri")!,
    rel = n.rel.player!;
  assert.ok(nice.convo!.opts.some((o) => o.id === "misafir:cay") && nice.convo!.opts.some((o) => o.id === "misafir:plak"));
  talkChoose(nice, "misafir:cay");
  assert.ok(!nice.convo!.opts.some((o) => o.id === "misafir:cay"), "one glass is offered once");
  talkChoose(nice, "misafir:plak");
  assert.ok(n.rel.player! > rel + 4);
  talkChoose(nice, "misafir:film");
  assert.equal(nice.player.held, "ev");
  run(nice, 72);
  assert.equal(nice.player.held, null);
});

test("a flat full of good things is worth breaking into; a lock, an alarm and a name keep people away", () => {
  const w = createWorld(12),
    p = w.player;
  assert.equal(burglarOdds(w), 0, "there is nothing to take from an empty room");
  p.house.box = ["tv", "pikap", "sovale", "halter"];
  home(w);
  unpackAll(w);
  const open = burglarOdds(w);
  assert.ok(open > 0.01 && open < 0.06);
  p.house.up.kilit = 1;
  assert.ok(burglarOdds(w) < open * 0.5);
  p.house.up = {};
  // the best goes first
  assert.deepEqual(steal(w, 1), ["Televizyon"]);
  // many nights: sometimes they come and go unheard, sometimes there is a struggle in the hall
  let gone = 0,
    met = 0,
    rang = 0;
  for (let seed = 1; seed <= 240; seed++) {
    const v = createWorld(seed, "Ada", undefined, false),
      q = v.player;
    q.house.box = ["tv", "pikap", "sovale", "halter", "akvaryum", "hali", "camasir"];
    home(v);
    unpackAll(v);
    q.sleepUntil = 1e9;
    if (seed % 2) q.house.up.alarm = 1;
    const n = q.house.items.length;
    for (let d = 0; d < 40 && q.house.items.length === n && !v.fight; d++) houseMinute(v, d * DAY + hm(3, 40));
    if (v.fight) {
      met++;
      assert.equal(v.fight.why, "hirsiz");
      assert.equal(q.sleepUntil, 0, "awake now");
      for (let k = 0; k < 60 && !v.fight.done; k++) {
        q.stats.saglik = 100;
        q.energy = 100;
        fightAct(v, fightMoves(v)[0]);
      }
      if (v.fight.done === "yendi") assert.equal(q.house.items.length, n, "nothing left with him");
    } else if (q.house.items.length < n) gone++;
    if (seed % 2 && v.toast?.text.startsWith("Alarm")) rang++;
  }
  assert.ok(gone >= 20 && met >= 10 && rang >= 20, `${gone} emptied, ${met} fought, ${rang} frightened off`);
});

test("clothes: what one starts in changes nothing; a suit opens mouths, leather opens other doors, dirt closes them", () => {
  const w = createWorld(15, "Ada", undefined, false),
    p = w.player,
    c = p.closet,
    look = { ...p.look },
    give = (k: string, col = 0): number => {
      c.has.push({ id: c.next, k, col });
      return c.next++;
    };
  assert.deepEqual(lookIn(c), look, "the first clothes are the ones the player was made in");
  for (const a of ["karizma", "sokak", "maske", "zihin"] as const) assert.equal(dressBonus(p, a), 0);
  const plain = chanceOf(p, { attr: "karizma", diff: 5 });
  wear(w, give("takim"));
  wear(w, give("kumas"));
  wear(w, give("gomlek"));
  assert.ok(chanceOf(p, { attr: "karizma", diff: 5 }) > plain + 0.08);
  assert.notDeepEqual(p.look, look);
  soil(p, 90);
  assert.ok(chanceOf(p, { attr: "karizma", diff: 5 }) < plain, "a suit that has been slept in is worse than a clean shirt");
  p.closet.kir = 0;
  wear(w, give("deri"));
  assert.ok(dressBonus(p, "sokak") > 0.05 && airs(p).sokak >= 4);
  wear(w, give("mont"));
  assert.ok(coldRate(p) < 0.6, "a padded coat keeps the winter out");
  // trousers cannot simply be taken off, a coat can
  assert.match(wear(w, c.on.alt), /sokağa çıkılmaz/);
  wear(w, c.on.dis!);
  assert.equal(c.on.dis, null);
  assert.ok(Object.values(CLOTHES).every((q) => q.price > 0 && q.name));
});

test("whoever has changed their clothes since is not quite the person in the description", () => {
  const cool = (change: boolean): number => {
    const w = createWorld(21, "Ada", undefined, false),
      p = w.player;
    record(w, "yankesici", 0.6, 24);
    p.law.charges = [];
    const c = p.closet;
    c.has.push({ id: 9, k: "kapuson", col: 3 });
    if (change) wear(w, 9);
    assert.equal(changed(p), change);
    const h = p.law.heat;
    for (let m = 0; m < DAY; m++) crimeMinute(w, m);
    return h - p.law.heat;
  };
  assert.ok(cool(true) > cool(false) * 1.4);
});

test("the shops: a rail that changes with the day, a suit cut to measure, a haircut that is noticed", () => {
  const w = createWorld(27),
    p = w.player;
  goTo(w, hm(12));
  p.money = 5000;
  const rail = railOf(w, "gomlek");
  assert.deepEqual(railOf(w, "gomlek"), rail);
  assert.match(serviceAct(w, "giyim", `giysi:gomlek:${rail[0]}`, 0), /./);
  assert.equal(p.closet.has.find((g) => g.id === p.closet.on.ust)?.k, "gomlek", "bought and put on");
  assert.match(serviceAct(w, "giyim", `giysi:gomlek:${rail[0]}`, 0), /Aynısından/);
  const cash = p.money;
  assert.match(serviceAct(w, "terzi", "takim", 0), /Arif Usta/);
  assert.equal(p.money, cash - CLOTHES.takim.price - CLOTHES.kumas.price);
  assert.ok(airs(p, minuteOf(w)).sik >= 8);
  const style = p.look.style;
  assert.match(serviceAct(w, "berber", `kes:${style === 4 ? 0 : 4}`, 0), /Sıhhatler/);
  assert.notEqual(p.look.style, style);
  goTo(w, hm(22));
  assert.match(serviceAct(w, "giyim", "giysi:kazak:1", 0), /Kapalı/);
  // walked to, the counters are where the signs are
  for (const [svc, x] of [["giyim", 74.5], ["mobilya", 81.5], ["berber", 64.6]] as [string, number][]) {
    p.energy = 95;
    p.hunger = 10;
    assert.ok(walkTo(w, x, 9.6, 1600), svc);
    w.npcs.forEach((n) => (n.hidden = n.hidden ?? "away"));
    assert.equal(findTarget(w)?.id, svc);
  }
});
