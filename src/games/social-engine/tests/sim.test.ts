import test from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import type { World } from "../core/types.ts";
import { DAY, DAY_NAMES, TPM, hm, minuteOf, todOf, dowOf, dayOf, dateOf, dateOfDay, dateText, nextMonthStart } from "../core/time.ts";
import { q25, r2, tl } from "../core/money.ts";
import { STOCKS, createMarket, marketMinute, priceOf } from "../sim/money/market.ts";
import { bankOpen, earn, exchangeOpen, financeAct, financeView, instalmentOf, jewellerOpen, loanLeft, loanLimit, netWorth } from "../sim/money/finance.ts";
import { BUILDINGS, REAR, SERVICES, SPOTS, STROLL, VENUES, ROUTES, homeName, isOpen, venueAt, roomAt, isHome, homeOfTier, homeSpots } from "../world/map.ts";
import { STUFF, armed, bodyLine, bust, carriesIllegal, drunkWord, consume, withdrawal } from "../sim/body/vice.ts";
import { ROULETTE, blackjack, gambleMinute, handValue, poker, pokerRank, racesOf, roulette } from "../sim/play/gamble.ts";
import { NIGHTS, backDoorOpen, dealerIn, nightAct, nightView, tekelOpen } from "../sim/play/night.ts";
import { serviceAct, serviceView } from "../sim/services.ts";
import { evict, sign } from "../sim/money/estate.ts";
import { RENTALS, RING, SALES, SINGLES, TRADES, lifeAct, lifeMinute, lifeView, loveAct, loveOptions, strayed } from "../sim/family/life.ts";
import { valueOf } from "../sim/money/estate.ts";
import { aidat } from "../sim/family/bina.ts";
import { START_MIN } from "../core/time.ts";
import { EDEBIYAT, PEOPLE, ITEMS, RENT, ORIGINS } from "../world/people.ts";
import { STAT_KEYS } from "../sim/stats.ts";
import { BIO } from "../world/lines.ts";
import { EK } from "../world/people/ses.ts";
import { findPath } from "../sim/path.ts";
import { createWorld } from "../sim/create.ts";
import { step, stepMany } from "../sim/engine.ts";
import { decodeSave, encodeSave, listSlots, readSlot, writeSlot } from "../sim/save.ts";
import { BUCKET, FISH_PRICE, LANDLORD, dative, findTarget, interact, priceFor, talkChoose, talkStart } from "../sim/player.ts";
import { hashStr } from "../core/rng.ts";
import { steerTo, walkTo } from "../sim/time/autopilot.ts";
import { FERRIES } from "../sim/street/ferry.ts";

const SQUARE: [number, number] = [20, 16];
const snapshot = (w: World): string => JSON.stringify(w);
const moving = (n: { path: number[]; pi: number }) => n.pi < n.path.length;

test("the cast and the map are internally consistent", () => {
  // thirty in the old slice, four in Değirmenaltı, nine in Selvili, and six who carry the stories; and twelve out of books, who come later
  assert.equal(PEOPLE.length, 61);
  assert.equal(EDEBIYAT.length, 12);
  assert.equal(new Set(PEOPLE.map((p) => p.id)).size, 61);
  assert.equal(new Set(PEOPLE.map((p) => p.name)).size, 61);
  assert.equal(createWorld(3).npcs.length, 49, "a life begins with the forty-nine");
  for (const p of PEOPLE) {
    assert.ok(p.age >= 18, `${p.id} is an adult`);
    const home = BUILDINGS.find((b) => b.id === p.home);
    assert.ok(home?.res, `${p.id} has a home with a street door`);
    assert.equal(BIO[p.id]?.length, 3, `${p.id} has three things to tell`);
    if (p.job?.spot) assert.ok(SPOTS[p.job.spot], `${p.id} work spot exists`);
    if (p.job?.route) assert.ok(ROUTES[p.job.route]);
    for (const item of p.job?.sells ?? []) assert.ok(ITEMS[item], `${p.id} sells a known item`);
  }
  for (const b of BUILDINGS) if (b.res) assert.ok(isOpen(b.res[0], b.res[1]), `${b.id} street door is clear`);
});

test("every spot, stroll point and route is reachable on foot from the square", () => {
  for (const s of Object.values(SPOTS)) {
    if (s.t === "bed") continue; // reached by lying down, not by walking onto the bed
    assert.ok(findPath(SQUARE[0], SQUARE[1], s.x, s.y).length > 0, `spot ${s.id}`);
    assert.ok(findPath(s.x, s.y, SQUARE[0], SQUARE[1]).length > 0, `back from ${s.id}`);
  }
  for (const [x, y] of [...STROLL, ...Object.values(ROUTES).flat()]) {
    assert.ok(isOpen(x, y), `${x},${y} is open ground`);
    assert.ok(findPath(SQUARE[0], SQUARE[1], x, y).length > 0, `point ${x},${y}`);
  }
  // rooms are sealed: a path into a venue passes through its door cell
  for (const b of BUILDINGS.filter((v) => v.venue)) {
    const path = findPath(SQUARE[0], SQUARE[1], b.door!.in[0] + 0.5, b.door!.in[1] + 0.5);
    const n = path.length;
    assert.deepEqual([Math.floor(path[n - 4]), Math.floor(path[n - 3])], b.door!.out, `${b.id} is entered through its door`);
  }
});

test("the same seed always produces the same neighbourhood", () => {
  const a = createWorld(1234),
    b = createWorld(1234),
    c = createWorld(99);
  stepMany(a, 2 * DAY * TPM);
  stepMany(b, 2 * DAY * TPM);
  stepMany(c, 2 * DAY * TPM);
  assert.equal(snapshot(a), snapshot(b));
  assert.notEqual(snapshot(a), snapshot(c));
});

test("thirty days without a player: nobody starves, the night is quiet, the day is busy", () => {
  for (const seed of [20261129, 7]) {
    const w = createWorld(seed);
    let maxHunger = 0,
      nightSamples = 0,
      nightWalkers = 0,
      dayVisible = 0,
      daySamples = 0,
      chats = 0,
      expectedTrips = 0,
      trips = 0;
    const seenChat = new Set<string>(),
      since = new Map<string, number>(), // the day on which each was here from its first hour
      outdoors = new Set<string>(),
      acts = new Map<string, Set<string>>();
    const DAYS = 30;
    for (let i = 0; i < DAYS * DAY * TPM; i++) {
      step(w);
      if (w.tick % TPM) continue;
      const m = minuteOf(w),
        tod = todOf(m);
      for (const n of w.npcs) {
        maxHunger = Math.max(maxHunger, n.hunger);
        if (!n.hidden) outdoors.add(`${dayOf(m)}:${n.id}`);
        if (!since.has(n.id)) since.set(n.id, i < DAY * TPM ? 0 : dayOf(m) + 1);
        if (!acts.has(n.id)) acts.set(n.id, new Set());
        acts.get(n.id)!.add(n.act.type);
      }
      if (tod >= hm(2) && tod < hm(5)) {
        nightSamples += w.npcs.length;
        nightWalkers += w.npcs.filter((n) => !n.hidden && moving(n)).length;
      }
      if (tod >= hm(9) && tod < hm(21)) {
        daySamples++;
        dayVisible += w.npcs.filter((n) => !n.hidden).length;
      }
      for (const c of w.chats) {
        const key = `${c.a}:${c.b}:${c.start}`;
        if (!seenChat.has(key)) {
          seenChat.add(key);
          chats++;
        }
      }
      if (tod === hm(3, 30)) {
        const awake = w.npcs.filter((n) => n.act.type !== "sleep").map((n) => n.id);
        assert.ok(awake.length <= 2, `at 03:30 only the night watch is up (seed ${seed}, day ${dayOf(m)}): ${awake}`);
      }
      if (tod === hm(12) && dowOf(m) < 5) {
        const commuters = w.npcs.filter((n) => n.job?.kind === "commute");
        expectedTrips += commuters.length;
        trips += commuters.filter((n) => n.hidden === "away").length;
      }
      if (tod === hm(13)) assert.ok(w.npcs.some((n) => n.id === "zeki" && n.act.type !== "sleep"), "the cook is up at lunch");
    }
    assert.ok(maxHunger <= 80, `hunger never passes 80 (seed ${seed}: ${maxHunger.toFixed(1)})`);
    assert.ok(nightWalkers / nightSamples < 0.1, `fewer than 10% walk the streets at 02–05 (seed ${seed}: ${((100 * nightWalkers) / nightSamples).toFixed(2)}%)`);
    assert.ok(dayVisible / daySamples >= 12, `at least 12 people are out during the day on average (seed ${seed}: ${(dayVisible / daySamples).toFixed(1)})`);
    assert.ok(chats / DAYS >= 20, `neighbours chat at least 20 times a day (seed ${seed}: ${(chats / DAYS).toFixed(1)})`);
    assert.ok(trips / expectedTrips >= 0.9, `commuters make at least 90% of weekday crossings (seed ${seed}: ${trips}/${expectedTrips})`);
    const homebodies = w.npcs.filter((n) => [...Array(DAYS).keys()].filter((d) => d >= since.get(n.id)! && outdoors.has(`${d}:${n.id}`)).length < DAYS - since.get(n.id)! - 2);
    assert.deepEqual(homebodies.map((n) => n.id), [], "everyone is seen outdoors practically every day");
    for (const [id, set] of acts) assert.ok(set.size >= 5, `${id} does at least five different things (${[...set]})`);
    assert.ok(w.feed.some((f) => f.text.includes("vapuru")), "the ferry shows up in the neighbourhood feed");
    assert.equal(FERRIES.length, 12);
  }
});

test("a save resumes exactly where it stopped, and a damaged save is refused", () => {
  const a = createWorld(42);
  stepMany(a, DAY * TPM + 777);
  const text = encodeSave(a);
  const b = decodeSave(text);
  assert.equal(snapshot(b), snapshot(a));
  stepMany(a, DAY * TPM);
  stepMany(b, DAY * TPM);
  assert.equal(snapshot(b), snapshot(a));
  assert.throws(() => decodeSave(text.replace("Rıza", "Riza")), /bozulmuş/);
  assert.throws(() => decodeSave("{}"), /ait değil/);
  assert.throws(() => decodeSave("not json"), /okunamadı/);
  const mem = new Map<string, string>();
  const store = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v), removeItem: (k: string) => void mem.delete(k) };
  writeSlot(store, "1", a, minuteOf(a), 123);
  assert.deepEqual(listSlots(store).map((s) => [s.slot, s.name]), [["1", "Ada"]]);
  assert.equal(snapshot(readSlot(store, "1")!), snapshot(a));
  assert.equal(readSlot(store, "2"), null);
});

test("the player can leave home, cannot walk through walls, and enters and leaves all four venues", () => {
  const w = createWorld(5);
  assert.equal(venueAt(w.player.x, w.player.y)?.id, "marti");
  // pushing straight at the back wall goes nowhere
  w.player.mx = 0;
  w.player.my = -1;
  stepMany(w, 10 * TPM);
  assert.equal(venueAt(w.player.x, w.player.y)?.id, "marti");
  assert.ok(w.player.y > 3.15);
  for (const b of BUILDINGS.filter((v) => v.venue)) {
    assert.ok(walkTo(w, b.door!.out[0] + 0.5, b.door!.out[1] + 0.5, 2500), `reach the door of ${b.id}`);
    assert.equal(roomAt(Math.floor(w.player.x), Math.floor(w.player.y)), 0);
    const inside: [number, number] = [b.door!.in[0] + 0.5 + (b.id === "cay" ? -1 : 0), b.door!.in[1] + 0.5 - (b.id === "cay" ? 0 : 1)];
    if (isHome(b.id) && b.id !== "marti") {
      // somebody else's flat: the door stays shut and the game says why
      assert.ok(!walkTo(w, inside[0], inside[1], 400), `${b.id} is locked`);
      assert.equal(venueAt(w.player.x, w.player.y), null);
      continue;
    }
    assert.ok(walkTo(w, inside[0], inside[1], 400), `walk into ${b.id}`);
    assert.equal(venueAt(w.player.x, w.player.y)?.id, b.id);
    assert.ok(walkTo(w, SQUARE[0] + 0.5, SQUARE[1] + 0.5, 2500), `walk back out of ${b.id}`);
    assert.equal(venueAt(w.player.x, w.player.y), null);
  }
});

test("moving house is real: the new flat opens, the old one locks, and you sleep in your own bed", () => {
  const w = createWorld(5);
  w.player.money = 20000;
  stepMany(w, (hm(10) - START_MIN) * TPM); // the estate agent is open
  assert.match(lifeAct(w, "emlak", "tasin:2", 0), /Fener Apartmanı/);
  assert.equal(homeOfTier(w.player.home.tier), "fener");
  const marti = BUILDINGS.find((b) => b.id === "marti")!,
    fener = BUILDINGS.find((b) => b.id === "fener")!;
  // out of the old flat; it will not let you back in
  assert.ok(walkTo(w, marti.door!.out[0] + 0.5, marti.door!.out[1] + 0.5, 2500));
  assert.ok(!walkTo(w, marti.door!.in[0] + 0.5, marti.door!.in[1] - 0.5, 400), "the old flat is locked");
  assert.match(w.toast?.text ?? "", /kapı kilitli/);
  // into the new one, and to bed there
  assert.ok(walkTo(w, fener.door!.out[0] + 0.5, fener.door!.out[1] + 0.5, 4000));
  assert.ok(walkTo(w, fener.door!.in[0] + 0.5, fener.door!.in[1] - 0.5, 400), "the new flat opens");
  assert.equal(venueAt(w.player.x, w.player.y)?.id, "fener");
  const bed = SPOTS[homeSpots("fener").bed];
  assert.ok(walkTo(w, bed.x + 0.6, bed.y + 1.0, 800));
  const t = findTarget(w);
  assert.equal(t?.kind, "bed");
  assert.equal(t?.id, "fener.bed");
  // a garden flat is in Poyraz, a bought flat of the same size too
  assert.equal(homeOfTier(3), "poyraz");
  assert.equal(homeOfTier(SALES.daire3.tier!), "poyraz");
  assert.equal(homeOfTier(0), "marti");
});

test("ten conversations out of ten succeed while the street keeps moving", () => {
  const w = createWorld(11);
  stepMany(w, 3 * 60 * TPM); // mid-morning, people are about
  const met: string[] = [];
  let guard = 0;
  while (met.length < 10 && guard++ < 60) {
    const p = w.player;
    const cand = w.npcs
      .filter((n) => !n.hidden && !met.includes(n.id) && !venueAt(n.x, n.y))
      .sort((a, b) => (a.x - p.x) ** 2 + (a.y - p.y) ** 2 - ((b.x - p.x) ** 2 + (b.y - p.y) ** 2))[0];
    assert.ok(cand, "there is always someone else to meet outside");
    let reached = false;
    for (let i = 0; i < 4000 && !reached && !cand.hidden; i++) {
      steerTo(w, cand.x, cand.y);
      step(w);
      reached = findTarget(w)?.id === cand.id;
    }
    if (!reached) continue; // they went indoors; pick someone else
    p.mx = p.my = 0;
    assert.ok(interact(w), `conversation with ${cand.id} opens`);
    assert.equal(w.convo?.npc, cand.id);
    assert.ok(w.convo!.text.length > 5);
    const before = { x: cand.x, y: cand.y };
    stepMany(w, 8 * TPM); // eight seconds of dithering: the neighbour waits for us
    assert.deepEqual({ x: cand.x, y: cand.y }, before, `${cand.id} stays put while we talk`);
    if (!w.convo!.hurry) {
      for (const opt of ["small", "news", "about"]) {
        assert.ok(talkChoose(w, opt), `${opt} with ${cand.id}`);
        assert.ok(w.convo!.text.length > 5);
      }
      assert.ok((cand.rel.player ?? 0) >= 4, "the relationship grew");
    }
    assert.ok(talkChoose(w, "bye"));
    assert.equal(w.convo, null);
    met.push(cand.id);
  }
  assert.equal(met.length, 10);
  assert.equal(w.player.done.met, 10);
});

test("buying, sitting, petting a cat and sleeping all change the player as shown", () => {
  const w = createWorld(3);
  stepMany(w, 2 * 60 * TPM); // 09:00, the tea house is open and staffed
  const riza = w.npcs.find((n) => n.id === "riza")!;
  assert.equal(riza.act.type, "work");
  assert.ok(walkTo(w, 4.5, 15.5, 4000), "walk to the tea counter");
  assert.ok(talkStart(w, "riza"));
  const money = w.player.money;
  assert.ok(w.convo!.opts.some((o) => o.id === "buy:cay"), "the tea man offers tea while on shift");
  assert.ok(talkChoose(w, "buy:cay"));
  assert.equal(w.player.money, money - ITEMS.cay.price);
  assert.equal(w.player.done.tea, 1);
  w.player.money = 2;
  assert.ok(talkChoose(w, "buy:tost"));
  assert.equal(w.player.money, 2, "no money, no toast");
  w.player.money = 500;
  talkChoose(w, "bye");

  assert.ok(walkTo(w, 12.5, 25.5, 4000), "walk to a quay bench");
  const everyone = w.npcs;
  w.npcs = []; // the next checks are about seats and cats, so nobody else is in reach
  w.spots = {};
  const seat = findTarget(w);
  assert.equal(seat?.kind, "seat");
  interact(w);
  assert.ok(w.player.seat);
  const energy = w.player.energy;
  stepMany(w, 30 * TPM);
  assert.ok(w.player.energy > energy, "resting on a bench restores energy");
  w.player.mx = 1;
  stepMany(w, 20);
  assert.ok(w.player.seat, "a seated player does not slide away");
  w.player.mx = 0;
  assert.equal(findTarget(w)?.kind, "stand");
  interact(w);
  assert.equal(w.player.seat, null);
  assert.ok(isOpen(Math.floor(w.player.x), Math.floor(w.player.y)));

  const cat = w.cats[0];
  for (let i = 0; i < 6000 && findTarget(w)?.kind !== "cat"; i++) {
    steerTo(w, cat.x, cat.y);
    step(w);
  }
  w.player.mx = w.player.my = 0;
  assert.equal(findTarget(w)?.kind, "cat");
  interact(w);
  assert.equal(w.player.pets, 1);
  w.npcs = everyone;

  assert.ok(walkTo(w, 9.5, 4.5, 4000), "walk home to the bed");
  stepMany(w, (hm(21) - todOf(minuteOf(w))) * TPM);
  w.player.energy = 20;
  assert.equal(findTarget(w)?.kind, "bed");
  interact(w);
  assert.ok(w.player.sleepUntil > 0);
  const bed = minuteOf(w);
  stepMany(w, (w.player.sleepUntil - bed - 1) * TPM);
  assert.ok(w.player.energy > 99, "a whole night gives all of it back");
  stepMany(w, (11 * 60 - (minuteOf(w) - bed)) * TPM);
  assert.equal(w.player.sleepUntil, 0);
  assert.equal(todOf(minuteOf(w)), hm(8));
  // how the day before was is in the morning as well (sim/body/duygu.ts): tension takes eight of it, and nothing takes more
  const tense = w.player.duygu?.k === "gergin";
  assert.ok(w.player.energy > (tense ? 88 : 95), `${w.player.energy}`);
  assert.equal(w.player.done.slept, 1);
});

/** Walk up to a neighbour with ordinary input until the game offers them as the target. */
function approach(w: World, id: string, maxTicks = 3000): boolean {
  const n = w.npcs.find((x) => x.id === id)!;
  for (let i = 0; i < maxTicks && !n.hidden; i++) {
    if (findTarget(w)?.id === id) break;
    steerTo(w, n.x, n.y);
    step(w);
  }
  w.player.mx = w.player.my = 0;
  return findTarget(w)?.id === id;
}

test("an errand is offered by a tradesman, carried across the square and paid on delivery", () => {
  const w = createWorld(5);
  stepMany(w, 3 * 60 * TPM); // 10:00
  assert.ok(walkTo(w, 4.5, 15.5, 4000), "walk to the tea counter");
  assert.ok(talkStart(w, "riza"));
  assert.ok(w.convo!.opts.some((o) => o.id === "job"), "a tradesman at work can be asked for work");
  assert.ok(talkChoose(w, "job"));
  const e = w.player.errand!;
  assert.ok(e, "the errand was handed over");
  assert.equal(e.from, "riza");
  assert.ok(e.pay >= 4 && e.pay <= 20 && Number.isInteger(e.pay * 2), "a runner's tip in 2017 lira");
  assert.ok(w.convo!.text.includes(tl(e.pay)), "the pay is named up front");
  assert.ok(!w.convo!.opts.some((o) => o.id === "job"), "one parcel at a time");
  assert.ok(!talkChoose(w, "job"));
  assert.equal(w.player.errand, e);
  talkChoose(w, "bye");

  const money = w.player.money,
    to = w.npcs.find((n) => n.id === e.to)!,
    liked = to.rel.player ?? 0;
  assert.ok(approach(w, e.to), `reach ${e.to} with the parcel`);
  assert.ok(minuteOf(w) <= e.due, "well inside the two hours");
  assert.ok(interact(w));
  assert.ok(w.convo!.opts.some((o) => o.id === "give"));
  assert.ok(talkChoose(w, "give"));
  assert.equal(w.player.money, money + e.pay);
  assert.equal(w.player.errand, null);
  assert.equal(w.player.done.errand, 1);
  assert.ok((to.rel.player ?? 0) >= liked + 5, "a delivered parcel is remembered");
  assert.ok(w.feed.some((f) => f.text.includes(w.player.name)), "the street hears about it");
  talkChoose(w, "bye");
  const standing = w.player.stats.itibar;

  // a second parcel that is never delivered is taken back, at a small cost in goodwill
  const riza = w.npcs.find((n) => n.id === "riza")!;
  for (let i = 0; i < 4 && !w.player.errand; i++) {
    if (i) stepMany(w, 10 * TPM); // at a minute when everybody is on their feet there is nobody to send it to
    assert.ok(walkTo(w, 4.5, 15.5, 6000));
    assert.ok(talkStart(w, "riza"));
    talkChoose(w, "job");
    talkChoose(w, "bye");
  }
  assert.ok(w.player.errand, "a second errand");
  const rel = riza.rel.player ?? 0;
  stepMany(w, 125 * TPM);
  assert.equal(w.player.errand, null);
  assert.ok((riza.rel.player ?? 0) < rel);
  assert.ok(w.player.stats.itibar < standing, "a broken promise costs standing");

  assert.equal(dative("Rıza Usta"), "Rıza Usta'ya");
  assert.equal(dative("Songül"), "Songül'e");
  assert.equal(dative("Şükran Hanım"), "Şükran Hanım'a");
  assert.equal(dative("Kaptan Sami"), "Kaptan Sami'ye");
});

test("fish caught on the quay fill a bucket and sell at the fishmonger's stall", () => {
  const w = createWorld(8);
  stepMany(w, 3 * 60 * TPM);
  const s = SPOTS.fish2;
  assert.ok(walkTo(w, s.x, s.y - 0.5, 6000), "walk to the quay");
  const everyone = w.npcs,
    taken = w.spots;
  w.npcs = [];
  w.spots = {};
  for (let i = 0; i < 400 && findTarget(w)?.kind !== "fish"; i++) {
    steerTo(w, s.x, s.y);
    step(w);
  }
  w.player.mx = w.player.my = 0;
  assert.equal(findTarget(w)?.kind, "fish");
  assert.ok(interact(w));
  assert.equal(SPOTS[w.player.seat!].t, "fish");
  stepMany(w, 4 * 60 * TPM);
  assert.equal(w.player.fish, BUCKET, "four hours fill the bucket and no more");
  assert.equal(findTarget(w)?.kind, "stand");
  interact(w);
  assert.equal(w.player.seat, null);
  assert.ok(!interact(w) || w.player.seat === null, "a full bucket cannot be topped up");
  w.npcs = everyone;
  w.spots = taken;

  const monger = w.npcs.find((n) => n.job?.spot === "w.balik")!;
  stepMany(w, ((hm(15) - todOf(minuteOf(w)) + DAY) % DAY) * TPM);
  assert.equal(monger.act.type, "work", "the fishmonger is at the stall mid-afternoon");
  assert.ok(walkTo(w, 29.5, 10.5, 8000), "walk to the stall");
  assert.ok(talkStart(w, monger.id));
  const money = w.player.money;
  assert.ok(w.convo!.opts.some((o) => o.id === "sell"));
  assert.ok(talkChoose(w, "sell"));
  assert.equal(w.player.money, money + BUCKET * FISH_PRICE);
  assert.equal(w.player.fish, 0);
  assert.equal(w.player.done.fishSold, BUCKET);
  monger.rel.player = 30;
  assert.equal(priceFor(monger, "balik"), 7.25, "friends of the house pay a tenth less, to the nearest 25 kuruş");
});

test("rent falls due on the 1st of the month and is paid to the landlady; older saves are refused", () => {
  const w = createWorld(9);
  assert.equal(w.player.rent.owed, 0);
  assert.equal(w.player.rent.due, 13 * DAY + hm(20), "the first rent day is 1 May 2017");
  stepMany(w, (13 * DAY + hm(20) + 1 - minuteOf(w)) * TPM);
  assert.deepEqual(dateOf(minuteOf(w)), { y: 2017, mo: 5, d: 1 });
  assert.equal(w.player.rent.owed, RENT);
  assert.deepEqual(dateOfDay(Math.floor(w.player.rent.due / DAY)), { y: 2017, mo: 6, d: 1 }, "and the next one is 1 June");
  assert.ok(w.feed.some((f) => f.text.includes("kira günü")));
  const lady = w.npcs.find((n) => n.id === LANDLORD)!;
  for (let i = 0; i < 2 * DAY * TPM && (lady.hidden || moving(lady)); i++) step(w);
  assert.ok(!lady.hidden, "the landlady comes out again");
  Object.assign(w.player, { x: lady.x, y: lady.y + 0.7, sleepUntil: 0, seat: null, money: 100 });
  assert.ok(talkStart(w, LANDLORD));
  assert.ok(w.convo!.opts.some((o) => o.id === "rent"));
  talkChoose(w, "rent");
  assert.equal(w.player.rent.owed, RENT, "not enough money, nothing changes");
  w.player.money = 2000;
  const standing = w.player.stats.itibar;
  talkChoose(w, "rent");
  assert.equal(w.player.rent.owed, 0);
  assert.equal(w.player.money, 2000 - RENT);
  assert.equal(w.player.done.rent, 1);
  assert.ok(w.player.stats.itibar > standing, "paying what you owe builds standing");
  assert.ok(!w.convo!.opts.some((o) => o.id === "rent"));

  // saves from before the 2017 calendar and prices are refused with a clear message
  for (const v of [1, 2]) {
    const body = JSON.stringify({ ...w, v });
    assert.throws(() => decodeSave(JSON.stringify({ game: "social-engine", v, sum: hashStr(body), body })), /2017/);
  }
});

test("the game runs on the 2017 calendar, in lira and kuruş, and no two lives need start alike", () => {
  const w = createWorld(4);
  assert.deepEqual(dateOf(minuteOf(w)), { y: 2017, mo: 4, d: 18 });
  assert.equal(DAY_NAMES[dowOf(minuteOf(w))], "Salı", "18 April 2017 was a Tuesday");
  assert.equal(dateText(minuteOf(w)), "18 Nisan 2017");
  assert.deepEqual(dateOfDay(13), { y: 2017, mo: 5, d: 1 });
  assert.deepEqual(dateOfDay(258), { y: 2018, mo: 1, d: 1 });
  assert.deepEqual(dateOfDay(1048), { y: 2020, mo: 3, d: 1 }, "2020 has a 29 February");
  assert.equal(nextMonthStart(0), 13);
  assert.equal(nextMonthStart(13), 44);
  assert.equal(DAY_NAMES[(13 + 1) % 7], "Pazartesi", "1 May 2017 was a Monday");

  assert.equal(tl(1.5), "₺1,50");
  assert.equal(tl(850), "₺850");
  assert.equal(tl(1100), "₺1.100");
  assert.equal(tl(1234567.25), "₺1.234.567,25");
  assert.equal(tl(-3), "−₺3");
  assert.equal(q25(7.2), 7.25);
  for (const item of Object.values(ITEMS)) assert.equal(q25(item.price), item.price, `${item.label} is priced in quarters of a lira`);
  assert.ok(ITEMS.cay.price < 3 && ITEMS.simit.price < 2 && RENT > 800 && RENT < 2000, "2017 prices, not today's");
  for (const n of w.npcs) assert.ok(n.money < 2600, `${n.id} carries 2017 money`);

  // a chosen start is honoured exactly
  const chosen = createWorld(4, "Deniz", undefined, true, { origin: "gurbetci", faith: "alevi", age: 52 });
  assert.equal(chosen.player.bio.origin, "gurbetci");
  assert.equal(chosen.player.bio.faith, "alevi");
  assert.equal(chosen.player.bio.age, 52);
  assert.equal(chosen.player.money, ORIGINS.find((o) => o.id === "gurbetci")!.money);
  // an unchosen one is rolled, and differs from seed to seed
  const rolled = new Set<string>();
  for (let seed = 1; seed <= 24; seed++) {
    const p = createWorld(seed, "Deniz", undefined, false).player;
    assert.ok(ORIGINS.some((o) => o.id === p.bio.origin));
    assert.ok(p.bio.age >= 18);
    for (const k of STAT_KEYS) assert.ok(p.stats[k] >= 0 && p.stats[k] <= 100, `${k} in range`);
    rolled.add(`${p.bio.origin}:${p.bio.age}:${p.money}`);
  }
  assert.ok(rolled.size >= 12, `rolled starts are varied (${rolled.size} distinct of 24)`);
  // the same seed and the same choices still give the same life
  assert.equal(JSON.stringify(createWorld(4, "Deniz", undefined, true, { origin: "asker" })), JSON.stringify(createWorld(4, "Deniz", undefined, true, { origin: "asker" })));
  // the years show
  const old = createWorld(4, "Deniz", undefined, false, { origin: "tasra", age: 66 }).player,
    young = createWorld(4, "Deniz", undefined, false, { origin: "tasra", age: 22 }).player;
  assert.ok(old.stats.guc < young.stats.guc && old.stats.saglik < young.stats.saglik);
});

/** Run the world on until the branch, the jeweller and the exchange are all open. */
function toOfficeHours(w: World): void {
  while (!(bankOpen(minuteOf(w)) && exchangeOpen(minuteOf(w)) && jewellerOpen(minuteOf(w)))) stepMany(w, TPM);
}

test("the bank, the jeweller and the exchange keep honest books", () => {
  const w = createWorld(21, "Deniz", undefined, true, { origin: "gurbetci" });
  const p = w.player,
    f = p.fin,
    start = p.money;
  assert.equal(netWorth(w), start);
  // 07:00 on a Tuesday: the branch is shut, the cash machine is not
  assert.ok(financeView(w, "banka").closed);
  assert.match(financeAct(w, "banka", "vadeli", 500), /kapalı/);
  assert.match(financeAct(w, "atm", "yatir", 0), /tutarı/);
  financeAct(w, "atm", "yatir", 3000);
  assert.equal(p.money, start - 3000);
  assert.equal(f.bank, 3000);
  financeAct(w, "atm", "cek", 99999);
  assert.equal(f.bank, 0, "a withdrawal never takes more than the balance");
  financeAct(w, "atm", "yatir", 3000);

  toOfficeHours(w);
  assert.ok(w.eco.usd > 3.3 && w.eco.usd < 4.1, `dollar opens near its April 2017 level (${w.eco.usd})`);
  assert.ok(priceOf(w.eco, "altin") > 135 && priceOf(w.eco, "altin") < 170, "a gram of gold near ₺150");
  assert.ok(w.eco.bist > 80000 && w.eco.bist < 100000);
  assert.ok(!financeView(w, "banka").closed);

  // a 32-day time deposit
  assert.match(financeAct(w, "banka", "vadeli", 100), /250/);
  financeAct(w, "banka", "vadeli", 1000);
  assert.equal(f.bank, 2000);
  assert.equal(f.deposit!.amount, 1000);
  assert.equal(f.deposit!.until - f.deposit!.since, 32 * DAY);
  assert.match(financeAct(w, "banka", "katilim", 500), /Zaten/);
  const rate = f.deposit!.rate;

  // dollars, euros and gold at the jeweller: the spread is the only cost
  let cash = p.money;
  financeAct(w, "kuyumcu", "al:usd", 100);
  assert.equal(f.usd, 100);
  assert.equal(p.money, r2(cash - r2(100 * w.eco.usd * 1.004)));
  financeAct(w, "kuyumcu", "sat:usd", 100);
  assert.equal(f.usd, 0);
  assert.ok(cash - p.money > 0 && cash - p.money < 100 * w.eco.usd * 0.009, "buying and selling at once loses just the spread");
  assert.match(financeAct(w, "kuyumcu", "sat:usd", 5), /yok/);
  financeAct(w, "kuyumcu", "al:altin", 2);
  assert.equal(f.altin, 2);
  assert.match(financeAct(w, "kuyumcu", "al:eur", 100000), /gerekiyor/);

  // shares in whole lots, a bond in hundreds
  cash = p.money;
  financeAct(w, "banka", "al:DRMCK", 10.9);
  assert.equal(f.stocks.DRMCK, 10, "lots are whole");
  assert.equal(p.money, r2(cash - r2(10 * w.eco.stocks.DRMCK * 1.002)));
  financeAct(w, "banka", "tahvil", 550);
  assert.equal(f.bonds[0].amount, 500);
  assert.ok(Math.abs(netWorth(w) - start) < start * 0.004, "nothing but spreads and commission has left the books");
  for (const v of ["atm", "banka", "kuyumcu"]) {
    const view = financeView(w, v);
    assert.ok(view.title && view.lines.length > 0);
    for (const g of view.groups) for (const a of g.actions) assert.ok(a.id && a.label);
  }

  // thirty-two days on, the deposit has matured with interest net of withholding tax
  const bank = f.bank;
  stepMany(w, 32 * DAY * TPM + TPM);
  assert.equal(f.deposit, null);
  // and on the fifth of May the building has had its dues
  assert.equal(f.bank, r2(bank + 1000 + r2(1000 * (rate / 100) * (32 / 365) * 0.85) - aidat(w)));
  toOfficeHours(w);
  cash = p.money;
  financeAct(w, "banka", "sat:DRMCK", 10);
  assert.equal(f.stocks.DRMCK, undefined);
  assert.equal(p.money, r2(cash + r2(10 * w.eco.stocks.DRMCK * 0.998)));
  assert.ok(Math.abs(f.cost.DRMCK) < 0.01, "the cost basis is cleared with the position");
});

test("a loan is repaid month by month, or ends in enforcement, seizure and a quarter of every wage", () => {
  const w = createWorld(22, "Deniz", undefined, true, { origin: "memur" });
  const p = w.player,
    f = p.fin;
  p.home.rent = 0; // a rent nobody pays ends at the enforcement office too (its own test, below); this one is about the bank alone
  toOfficeHours(w);
  const limit = loanLimit(w);
  assert.ok(limit >= 2000 && limit <= 40000, `a former clerk is offered a sensible limit (${limit})`);
  assert.match(financeAct(w, "banka", "kredi:12", limit + 250), /en çok/);
  financeAct(w, "banka", "kredi:12", 2000);
  assert.equal(f.bank, 2000);
  assert.equal(f.loan!.instalment, instalmentOf(2000, 12));
  assert.ok(f.loan!.instalment * 12 > 2000 * 1.08 && f.loan!.instalment * 12 < 2000 * 1.12, "about nine per cent over a year at 1,39 a month");
  assert.match(financeAct(w, "banka", "kredi:24", 1000), /Devam eden/);
  const due = f.loan!.nextDue;

  // the first instalment is taken from the account on its day
  stepMany(w, (due - minuteOf(w)) * TPM + TPM);
  assert.equal(f.loan!.paid, 1);
  assert.equal(f.bank, r2(2000 - f.loan!.instalment - aidat(w)), "the instalment, and the building's dues on the fifth");
  const record = f.sicil;

  // then the account runs dry: three missed instalments and the bank goes to law
  financeAct(w, "atm", "cek", f.bank);
  const standing = p.stats.itibar,
    owed = loanLeft(f);
  stepMany(w, 61 * DAY * TPM);
  assert.equal(f.loan!.missed, 2);
  assert.ok(f.sicil < record);
  assert.equal(f.icra, null);
  stepMany(w, 30 * DAY * TPM);
  assert.equal(f.loan, null);
  assert.equal(f.icra!.stage, 1);
  assert.equal(f.icra!.debt, r2(owed * 1.15), "the whole balance plus costs");
  assert.ok(p.stats.itibar < standing, "enforcement is a public disgrace");
  assert.equal(loanLimit(w), 0);
  assert.ok(w.feed.some((x) => x.text.includes("icra")));

  // money left in the bank is swept the next morning
  p.money = 300;
  financeAct(w, "atm", "yatir", 300);
  assert.match(financeAct(w, "atm", "cek", 50), /bloke/);
  const debt = f.icra!.debt;
  stepMany(w, DAY * TPM);
  assert.equal(f.bank, 0);
  assert.equal(f.icra!.debt, r2(debt - 300));

  // after fourteen days the bailiffs come, and a quarter of every wage is withheld
  stepMany(w, 14 * DAY * TPM);
  assert.equal(f.icra!.stage, 2);
  assert.ok(w.feed.some((x) => x.text.includes("Haciz")));
  const before = f.icra!.debt;
  assert.equal(earn(w, 100), 75);
  assert.equal(f.icra!.debt, r2(before - 25));

  // paying the file off in full closes it
  toOfficeHours(w);
  p.money = 5000;
  assert.match(financeAct(w, "banka", "icra", 100), /kalan/);
  financeAct(w, "banka", "icra", 0);
  assert.equal(f.icra, null);
  assert.equal(earn(w, 100), 100);
  assert.ok(p.money > 0 && p.money < 5000);
});

test("markets wander for years without breaking, and version 3 saves gain an account", () => {
  for (const seed of [1, 2, 3, 4, 5, 6]) {
    const w = createWorld(seed, "Deniz", undefined, false);
    for (let day = 0; day < 5 * 365; day++) marketMinute(w, day * DAY + hm(10));
    const e = w.eco;
    for (const v of [e.usd, e.eur, e.ons, e.bist, e.faiz, ...Object.values(e.stocks)]) assert.ok(Number.isFinite(v) && v > 0);
    assert.ok(e.usd > 2.6 && e.usd < 25, `seed ${seed}: dollar after five years is plausible (${e.usd.toFixed(2)})`);
    assert.ok(e.bist > 30000 && e.bist < 900000, `seed ${seed}: index is plausible (${Math.round(e.bist)})`);
    assert.ok(e.faiz >= 6.5 && e.faiz <= 32);
    assert.ok(e.hist.usd.length <= 30);
  }
  assert.equal(Object.keys(createMarket().stocks).length, Object.keys(STOCKS).length);
  const w = createWorld(12);
  const old = JSON.parse(JSON.stringify(w));
  delete old.eco;
  delete old.player.fin;
  old.v = 3;
  const body = JSON.stringify(old);
  // older lives are not carried over the character update (owner's choice): a clear word, not a crash
  assert.throws(() => decodeSave(JSON.stringify({ game: "social-engine", v: 3, sum: hashStr(body), body })), /karakter güncellemesinden/);
  assert.equal(w.player.fin.bank, 0);
  assert.equal(w.eco.usd, 3.65);
  stepMany(w, 4 * 60 * TPM);
});

/** Jump the clock to a minute of the day without simulating the hours between. */
function setClock(w: World, day: number, tod: number): void {
  w.tick = (day * DAY + tod - START_MIN) * TPM;
}
const cmp = (a: number[], b: number[]): number => {
  for (let i = 0; i < Math.max(a.length, b.length); i++) if ((a[i] ?? -1) !== (b[i] ?? -1)) return (a[i] ?? -1) - (b[i] ?? -1);
  return 0;
};

test("drink and drugs give what they give and take what they take", () => {
  const w = createWorld(31, "Deniz", undefined, true, { origin: "gurbetci", age: 30 });
  const p = w.player;
  for (const s of SERVICES) {
    assert.ok(isOpen(Math.floor(s.x), Math.floor(s.y)), `${s.id} can be stood at`);
    assert.ok(findPath(SQUARE[0], SQUARE[1], s.x, s.y).length > 0, `${s.id} can be walked to`);
  }
  setClock(w, 0, hm(12));
  assert.ok(tekelOpen(minuteOf(w)));
  assert.match(serviceAct(w, "tekel", "buy:raki", 0), /aldın/);
  assert.equal(p.inv.raki, 5);
  assert.equal(p.money, 4200 - STUFF.raki.price);
  const mood = p.stats.moral;
  consume(w, "raki");
  assert.equal(p.body.alkol, 19);
  assert.ok(p.stats.moral > mood);
  for (let i = 0; i < 3; i++) consume(w, "raki");
  assert.equal(drunkWord(p.body.alkol), "zil zurna");
  assert.match(bodyLine(p, minuteOf(w)), /zil zurna/);
  // drunk legs cover less ground
  const sober = createWorld(31, "Deniz", undefined, true, { origin: "gurbetci", age: 30 });
  for (const x of [w, sober]) Object.assign(x.player, { x: 20.5, y: 16.5, mx: 1, my: 0, run: false });
  stepMany(w, 20);
  stepMany(sober, 20);
  assert.ok(w.player.x - 20.5 < (sober.player.x - 20.5) * 0.8);
  p.mx = 0;
  // and the morning after is paid for
  const energy = p.energy;
  stepMany(w, 8 * 60 * TPM);
  assert.equal(p.body.alkol, 0);
  assert.equal(p.done.hang, 0);
  assert.ok(p.energy < energy - 15, "a hangover");
  setClock(w, 1, hm(23));
  assert.match(serviceAct(w, "tekel", "buy:bira", 0), /22:00/);

  // heroin: bliss, then a habit, then days that are worse than before
  p.inv = { eroin: 2 };
  p.stats.saglik = 90;
  const before = p.stats.moral;
  const msg = consume(w, "eroin");
  if (!p.held) {
    assert.ok(p.stats.moral > before + 10, msg);
    assert.match(bodyLine(p, minuteOf(w)), /pamuk/);
  }
  Object.assign(p, { held: null, sleepUntil: 0 });
  p.body.dep.eroin = 40;
  p.body.last.eroin = minuteOf(w);
  p.body.high = {};
  assert.equal(withdrawal(p, "eroin", minuteOf(w)), 0, "not yet");
  const clean = p.stats.moral;
  // an evening that nobody answers goes the way the last ones went (sim/body/habit.ts): here every evening of it is turned away
  const off = (minutes: number): void => {
    for (let i = 0; i < minutes; i++) {
      stepMany(w, TPM);
      if (p.career.at?.k === "huy") p.career.at = null;
    }
  };
  off(30 * 60);
  assert.ok(withdrawal(p, "eroin", minuteOf(w)) > 0);
  assert.match(bodyLine(p, minuteOf(w)), /eroin krizi/);
  assert.ok(p.stats.moral < clean - 3, "withdrawal eats morale");
  // weeks off it loosen the grip
  off(20 * DAY);
  assert.ok((p.body.dep.eroin ?? 0) < 40);

  // stacking on a weak body ends in a ward or a grave, never in nothing
  const o = createWorld(32, "Deniz", undefined, true, { origin: "gurbetci", age: 30 });
  setClock(o, 0, hm(23));
  o.player.stats.saglik = 30;
  o.player.inv = { eroin: 400 };
  let uses = 0;
  while (!o.player.held && !o.over && uses++ < 400) consume(o, "eroin");
  assert.ok(o.player.held === "hastane" || o.over, `after ${uses} uses`);
  if (o.over) {
    const tick = o.tick;
    stepMany(o, 100);
    assert.equal(o.tick, tick, "a life that has ended does not go on");
    assert.match(serviceAct(o, "tekel", "buy:bira", 0), /Artık/);
  } else {
    assert.match(serviceAct(o, "atm", "yatir", 5), /hâlde değilsin/);
    stepMany(o, 2 * DAY * TPM + TPM);
    assert.equal(o.player.held, null);
    assert.equal(o.player.sleepUntil, 0);
  }

  // speed keeps you up
  const s2 = createWorld(33);
  setClock(s2, 0, hm(23));
  s2.player.inv = { amfetamin: 1 };
  consume(s2, "amfetamin");
  if (!s2.player.held) {
    Object.assign(s2.player, { x: 9.5, y: 4.2 });
    s2.npcs = [];
    assert.equal(findTarget(s2)?.kind, "bed");
    assert.ok(!interact(s2));
    assert.equal(s2.player.sleepUntil, 0, "no sleep on amphetamine");
  }
});

test("the line about the body says what cannot wait first, and a small screen is given the first of it only", () => {
  const w = createWorld(7, "Deniz"),
    p = w.player,
    m = minuteOf(w) + 9 * DAY;
  assert.equal(bodyLine(p, m), "", "sober and well: nothing to say");
  Object.assign(p.body, { alkol: 90, ill: 1, flu: m + DAY });
  p.body.high.kokain = 60;
  const want = (k: string): void => void Object.assign(p.body, { dep: { ...p.body.dep, [k]: 90 }, last: { ...p.body.last, [k]: m - 2.5 * DAY } });
  want("sigara");
  assert.match(bodyLine(p, m), /^sigara krizi · ateşin var · gripsin · zil zurna · kendini dev gibi hissediyorsun$/);
  want("eroin");
  assert.match(bodyLine(p, m), /^eroin ve sigara krizi · /);
  want("alkol");
  assert.match(bodyLine(p, m), /^eroin, içki ve sigara krizi · /);
  for (const k of ["kokain", "amfetamin", "sakin"]) want(k);
  assert.match(bodyLine(p, m), /^eroin, sakinleştirici ve 4 şeyin daha krizi · /, "counted, not told one by one");
  assert.equal(bodyLine(p, m, 2), "eroin, sakinleştirici ve 4 şeyin daha krizi · ateşin var");
  assert.equal(bodyLine(p, m, 3), "eroin, sakinleştirici ve 4 şeyin daha krizi · ateşin var · gripsin");
});

test("the law takes what it finds, and a night patrol finds it", () => {
  const w = createWorld(41);
  const p = w.player;
  setClock(w, 0, hm(23));
  p.inv = { tabanca: 1, esrar: 3, bira: 2, bicak: 1 };
  assert.ok(carriesIllegal(p));
  assert.equal(armed(p), 3);
  const standing = p.stats.itibar;
  assert.match(bust(w, "üst aramasında"), /5 gün/);
  assert.deepEqual(p.inv, { bira: 2, bicak: 1 }, "only what is forbidden is taken");
  assert.equal(p.law.sabika, 1);
  assert.ok(p.law.denetim > minuteOf(w), "probation for the drugs");
  assert.equal(p.held, "nezaret");
  assert.ok(p.stats.itibar < standing || standing === 0);
  assert.ok(w.feed.some((f) => f.text.includes("yakalanmış")), "the street hears about it");
  stepMany(w, 5 * DAY * TPM + TPM);
  assert.equal(p.held, null);

  // a second time is a week
  p.inv = { esrar: 1 };
  assert.match(bust(w, "üst aramasında"), /7 gün/);
  Object.assign(p, { held: null, sleepUntil: 0 });

  // the watchman on his round: carrying at night near him is a matter of time
  const n = createWorld(42);
  setClock(n, 0, hm(23));
  n.player.inv = { esrar: 3 };
  Object.assign(n.player, { x: 20.5, y: 16.5 });
  const cop = n.npcs.find((x) => x.job?.route === "patrol")!;
  let minutes = 0;
  while (!n.player.held && minutes++ < 900) {
    Object.assign(cop, { x: 21.5, y: 16.5, hidden: null });
    stepMany(n, TPM);
  }
  assert.equal(n.player.held, "nezaret", `searched after ${minutes} minutes`);
  // while someone carrying nothing is left alone
  const c = createWorld(42);
  setClock(c, 0, hm(23));
  Object.assign(c.player, { x: 20.5, y: 16.5 });
  for (let i = 0; i < 300; i++) {
    Object.assign(c.npcs.find((x) => x.job?.route === "patrol")!, { x: 21.5, y: 16.5, hidden: null });
    stepMany(c, TPM);
  }
  assert.equal(c.player.held, null);
});

test("the wheel, the cards and the tote pay at their real odds, and the house keeps its edge", () => {
  const w = createWorld(51);
  const p = w.player;
  setClock(w, 0, hm(23));
  // roulette
  p.money = 100000;
  let wins = 0;
  for (let i = 0; i < 3000; i++) {
    const m0 = p.money;
    roulette(w, "kirmizi", 10);
    assert.ok(p.money === m0 + 10 || p.money === m0 - 10);
    if (p.money > m0) wins++;
  }
  assert.ok(wins / 3000 > 0.45 && wins / 3000 < 0.52, `red comes up 18 times in 37 (${wins})`);
  assert.match(roulette(w, "kirmizi", 1), /En az/);
  assert.match(roulette(w, "kirmizi", 1e9), /Cebinde/);
  assert.equal(ROULETTE.n17[1], 35);
  assert.ok((p.body.dep.kumar ?? 0) > 20, "the habit grows");

  // blackjack
  assert.equal(handValue([1, 13]), 21);
  assert.equal(handValue([1, 1, 9]), 21);
  assert.equal(handValue([10, 9, 5]), 24);
  assert.equal(handValue([1, 6, 10]), 17);
  p.money = 100000;
  let staked = 0;
  for (let i = 0; i < 2500; i++) {
    blackjack(w, "deal", 10);
    staked += 10;
    while (p.bj) blackjack(w, handValue(p.bj.me) < 17 ? "hit" : "stand", 0);
  }
  const ret = (p.money - 100000 + staked) / staked;
  assert.ok(ret > 0.9 && ret < 1.0, `drawing to seventeen returns ${ret.toFixed(3)} of every lira`);
  assert.match(blackjack(w, "hit", 0), /Önce/);

  // poker hands in their proper order
  const C = (r: number, s: number) => s * 13 + r; // rank 0 = two … 12 = ace
  const hands = [
    [C(12, 0), C(8, 1), C(6, 2), C(3, 3), C(1, 0)], // ace high
    [C(4, 0), C(4, 1), C(9, 2), C(7, 3), C(2, 0)], // pair
    [C(4, 0), C(4, 1), C(9, 2), C(9, 3), C(2, 0)], // two pair
    [C(4, 0), C(4, 1), C(4, 2), C(9, 3), C(2, 0)], // three
    [C(12, 0), C(0, 1), C(1, 2), C(2, 3), C(3, 0)], // the wheel
    [C(1, 0), C(2, 1), C(3, 2), C(4, 3), C(5, 0)], // six-high straight
    [C(1, 2), C(5, 2), C(7, 2), C(9, 2), C(11, 2)], // flush
    [C(4, 0), C(4, 1), C(4, 2), C(9, 3), C(9, 0)], // full house
    [C(4, 0), C(4, 1), C(4, 2), C(4, 3), C(9, 0)], // four
    [C(8, 1), C(9, 1), C(10, 1), C(11, 1), C(12, 1)], // royal flush
  ];
  for (let i = 1; i < hands.length; i++) assert.ok(cmp(pokerRank(hands[i]), pokerRank(hands[i - 1])) > 0, `hand ${i} beats hand ${i - 1}`);
  p.money = 100000;
  let won = 0,
    pots = 0;
  for (let i = 0; i < 800; i++) {
    const m0 = p.money;
    poker(w, "deal", 20);
    const g = p.poker!,
      counts = new Map<number, number>();
    for (const c of g.hand) counts.set(c % 13, (counts.get(c % 13) ?? 0) + 1);
    g.hand.forEach((c, k) => {
      if (counts.get(c % 13)! < 2) poker(w, `toggle:${k}`, 0);
    });
    poker(w, "draw", 0);
    assert.equal(p.poker, null);
    if (p.money > m0) won++;
    pots++;
  }
  assert.ok(won / pots > 0.17 && won / pots < 0.36, `one seat in four wins about a quarter of the pots (${won}/${pots})`);
  assert.ok(p.money < 100000 + 800 * 20 * 0.2, "nobody beats the rake for long");

  // the tote
  const card = racesOf(7);
  assert.equal(card.length, 6);
  assert.deepEqual(card, racesOf(7), "the card depends only on the date");
  for (const r of card) {
    assert.ok(Math.abs(r.horses.reduce((a, h) => a + h.p, 0) - 1) < 1e-9);
    const book = r.horses.reduce((a, h) => a + 1 / h.odds, 0);
    assert.ok(book > 1.25 && book < 1.5, `the tote keeps about 28 kuruş in the lira (${book.toFixed(2)})`);
    assert.equal(new Set(r.horses.map((h) => h.name)).size, r.horses.length);
  }
  p.money = 100000;
  let back = 0;
  for (let day = 0; day < 400; day++) {
    setClock(w, day, hm(12));
    const fav = racesOf(day)[0].horses.reduce((b, h, i, all) => (h.p > all[b].p ? i : b), 0);
    assert.match(serviceAct(w, "ganyan", `at:0:${fav}`, 10), /yattı/);
    const m0 = p.money;
    setClock(w, day, hm(13, 30));
    gambleMinute(w, minuteOf(w));
    back += p.money - m0;
    assert.equal(p.bets.length, 0);
  }
  assert.ok(back / 4000 > 0.5 && back / 4000 < 0.95, `backing the favourite returns ${(back / 4000).toFixed(2)}`);
  setClock(w, 400, hm(14));
  assert.match(serviceAct(w, "ganyan", "at:0:0", 10), /başladı/);
});

test("the back door, the nights, the gun licence and every counter's view", () => {
  const w = createWorld(61, "Deniz", undefined, true, { origin: "gurbetci", age: 30 });
  const p = w.player;
  setClock(w, 0, hm(12));
  assert.ok(!backDoorOpen(minuteOf(w)));
  assert.ok(nightView(w, "keten").closed);
  assert.match(nightAct(w, "gece", "gece:otel", 0), /Kapı kapalı/);
  const ALL = ["canta", "tekel", "eczane", "av", "ganyan", "pasaj", "keten", "torbaci", "silah", "gece", "kumar", "atm", "banka", "kuyumcu"];
  for (const tod of [hm(12), hm(23)]) {
    setClock(w, 0, tod);
    for (const id of ALL) {
      const v = serviceView(w, id);
      assert.ok(v.title.length > 2, id);
      for (const g of v.groups) for (const a of g.actions) assert.ok(a.id && a.label, `${id}: ${a.id}`);
    }
  }
  assert.ok(backDoorOpen(minuteOf(w)));
  assert.equal(nightView(w, "gece").groups.length, Object.keys(NIGHTS).length);
  assert.ok(NIGHTS.pavyon.price < NIGHTS.daire.price && NIGHTS.daire.price < NIGHTS.otel.price);

  // a night at the hotel costs what it says and takes the player out of the street for a while
  const mood = p.stats.moral;
  nightAct(w, "gece", "gece:otel", 0);
  assert.equal(p.money, 4200 - NIGHTS.otel.price);
  assert.ok(p.held === "gece" || p.held === "nezaret");
  if (p.held === "gece") assert.ok(p.stats.moral > mood);
  stepMany(w, 13 * 60 * TPM);
  assert.equal(p.held, null);

  // the cheap address is cheap for a reason
  let robbed = 0,
    raided = 0,
    ill = 0;
  for (let i = 0; i < 400; i++) {
    setClock(w, 2, hm(23));
    Object.assign(p, { money: 1000, held: null, sleepUntil: 0, inv: {}, bulas: [] });
    p.body.ill = false;
    const out = nightAct(w, "gece", "gece:pavyon", 0);
    if (out.includes("cüzdanın")) robbed++;
    if (p.held === "nezaret") raided++;
    // what is caught has a name of its own and is not felt the same night (tests/bulas.test.ts)
    ill += p.bulas!.length;
    assert.equal(p.body.ill, false);
  }
  assert.ok(robbed > 15 && robbed < 90, `robbed ${robbed} times in 400`);
  assert.ok(raided > 5 && raided < 60, `raided ${raided}`);
  assert.ok(ill > 2 && ill < 45, `caught something ${ill}`);
  // protection works: it takes most of the chance away, and one of them is used up every time
  let kept = 0;
  for (let i = 0; i < 400; i++) {
    Object.assign(p, { money: 1000, held: null, sleepUntil: 0, inv: { kondom: 3 }, bulas: [] });
    nightAct(w, "gece", "gece:pavyon", 0);
    kept += p.bulas!.length;
    if (p.held !== "nezaret") assert.equal(p.inv.kondom, 2);
  }
  assert.ok(kept < ill / 2, `${kept} with, ${ill} without, in 400 nights each`);
  Object.assign(p, { held: null, sleepUntil: 0, inv: {}, money: 9000, bulas: [] });

  // the pharmacy
  p.body.ill = true;
  setClock(w, 3, hm(11));
  assert.match(nightAct(w, "eczane", "cure", 0), /İğneni/);
  assert.equal(p.body.ill, false);
  assert.equal(p.money, 9000 - 60);

  // a gun the lawful way: fee, wait, then the shop; the record must be clean
  p.law.sabika = 1;
  assert.match(nightAct(w, "av", "ruhsat", 0), /Sabıka/);
  p.law.sabika = 0;
  p.bio.age = 20;
  assert.match(nightAct(w, "av", "ruhsat", 0), /21/);
  p.bio.age = 30;
  assert.match(nightAct(w, "av", "buy:ruhsatli", 0), /Ruhsatın olmadan/);
  const cash = p.money;
  assert.match(nightAct(w, "av", "ruhsat", 0), /dosyan verildi/);
  assert.equal(p.money, cash - 1350);
  assert.equal(p.law.ruhsat, 1);
  stepMany(w, (p.law.ruhsatAt - minuteOf(w) + 1) * TPM);
  assert.equal(p.law.ruhsat, 2);
  while (!nightView(w, "av").groups.length) stepMany(w, 60 * TPM);
  assert.match(nightAct(w, "av", "buy:ruhsatli", 0), /aldın/);
  assert.equal(armed(p), 3);
  assert.ok(!carriesIllegal(p), "a licensed gun is not contraband");

  // the dealer is not there every night, and buying from him is a risk
  let nights = 0;
  for (let day = 40; day < 80; day++) if (dealerIn(day * DAY + hm(23))) nights++;
  assert.ok(nights >= 24 && nights <= 38, `the dealer shows up most nights (${nights}/40)`);

  // version 4 saves are refused; a new life starts with empty pockets and a clean record
  const fresh = createWorld(12);
  const old = JSON.parse(JSON.stringify(fresh));
  for (const k of ["inv", "body", "law", "bets", "bj", "poker", "held"]) delete old.player[k];
  delete old.over;
  old.v = 4;
  const body = JSON.stringify(old);
  assert.throws(() => decodeSave(JSON.stringify({ game: "social-engine", v: 4, sum: hashStr(body), body })), /Yeni bir hayat başlat/);
  assert.deepEqual(fresh.player.inv, {});
  assert.equal(fresh.over, null);
  stepMany(fresh, 60 * TPM);
});

test("a home is rented, bought on a mortgage, let, sold, and lost when the instalments stop", () => {
  const w = createWorld(71, "Deniz", undefined, true, { origin: "gurbetci", age: 35 });
  const p = w.player,
    f = p.fin;
  setClock(w, 1, hm(11)); // Wednesday
  assert.deepEqual(p.home, { kind: "kira", tier: 1, rent: RENT, prop: null });
  assert.match(lifeAct(w, "emlak", "tasin:3", 0), /tutuyor/, "a deposit and a commission are needed");
  assert.match(lifeAct(w, "emlak", "tasin:2", 0), /tutuldu/);
  assert.equal(p.money, 4200 - 2 * RENTALS[2].rent);
  assert.equal(p.home.rent, 2100);
  stepMany(w, (p.rent.due - minuteOf(w) + 1) * TPM);
  assert.equal(p.rent.owed, 2100, "the new rent is what falls due");
  p.rent.owed = 0;

  // cash purchase of land, a flat on a mortgage, a shop to let
  setClock(w, 15, hm(11));
  f.bank = 1500000;
  let bank = f.bank;
  assert.match(lifeAct(w, "emlak", "al:arsa", 0), /Tapu senin/);
  const landPrice = valueOf(w, p.props[0]);
  assert.equal(f.bank + p.money, r2(bank + p.money - landPrice * 1.04));
  assert.match(lifeAct(w, "emlak", "kredi:arsa", 0), /zaten/);
  bank = f.bank + p.money;
  assert.match(lifeAct(w, "emlak", "kredi:daire1", 0), /ipoteği bankanın/);
  const flat = p.props.find((x) => x.id === "daire1")!,
    price = valueOf(w, flat);
  assert.ok(Math.abs(f.bank + p.money - (bank - price * 0.25 - price * 0.04)) < 0.02, "a quarter down plus four per cent in fees");
  assert.equal(f.mortgage!.principal, r2(price * 0.75));
  assert.ok(f.mortgage!.instalment * 120 > price * 0.75 * 1.5, "ten years of interest");
  assert.match(lifeAct(w, "emlak", "otur:daire1", 0), /Kendi evine/);
  assert.equal(p.home.rent, 0);
  assert.match(lifeAct(w, "emlak", "sat:daire1", 0), /taşın/);
  lifeAct(w, "emlak", "al:dk-cinar", 0);
  assert.ok(netWorth(w) > 1300000 && netWorth(w) < 1500000, "buying turns money into bricks, less the fees");

  // the shop goes on the board, somebody comes to look, and the key is handed over against a month and a deposit
  assert.match(lifeAct(w, "emlak", "kirala:dk-cinar", 0), /ilanı cama astı/);
  const shop = p.props.find((x) => x.id === "dk-cinar")!;
  for (let d = 0; d < 21 && !shop.offers?.length; d++) stepMany(w, DAY * TPM);
  assert.ok(shop.offers?.length, "within three weeks somebody wants it");
  assert.ok(!shop.tenant, "nobody moves in by himself");
  bank = f.bank;
  assert.match(sign(w, "dk-cinar", shop.offers![0]), /anahtarı aldı/);
  assert.equal(f.bank, r2(bank + shop.tenant!.rent * 1.5), "a month, a deposit, less half a month for the agent");
  assert.match(lifeAct(w, "emlak", "kirala:dk-cinar", 0), /var\. Kiracıyla/, "it is let once");
  shop.tenant!.since -= 30 * DAY; // the month that was paid with the key is over
  Object.assign(shop.tenant!, { id: "sukru", mood: 100 }); // the one who has never been late

  // the first of the month: no rent owed by an owner, rent received from the tenant, the instalment taken
  const paid = f.mortgage!.paid,
    before = f.bank,
    due = f.mortgage!.nextDue;
  stepMany(w, (due - minuteOf(w) + 2) * TPM);
  assert.equal(p.rent.owed, 0);
  assert.equal(f.mortgage!.paid, paid + 1);
  assert.ok(f.bank > before - f.mortgage!.instalment, "the shop's rent came in");

  // land sells at its value less fees
  toOfficeHours(w);
  const land = valueOf(w, p.props.find((x) => x.id === "arsa")!);
  bank = f.bank;
  lifeAct(w, "emlak", "sat:arsa", 0);
  assert.equal(f.bank, r2(bank + r2(land * 0.96)));

  // the account runs dry: three missed instalments and the bank sells the flat
  assert.match(evict(w, "dk-cinar", "para"), /Bir hafta içinde/);
  stepMany(w, 9 * DAY * TPM);
  assert.ok(!shop.tenant, "the shop is empty again");
  f.bank = 0;
  p.money = 0;
  stepMany(w, 95 * DAY * TPM);
  assert.equal(f.mortgage, null);
  assert.ok(!p.props.some((x) => x.id === "daire1"));
  assert.equal(p.home.kind, "kira");
  assert.ok(f.sicil < 10, "the credit record is ruined");
  assert.ok(w.feed.some((x) => x.text.includes("icradan")) || f.bank > 0);
});

test("faith is practised, pays in inner strength, and can be changed exactly once", () => {
  const w = createWorld(72, "Deniz", undefined, true, { faith: "sunni" });
  const p = w.player;
  setClock(w, 3, hm(13)); // Friday 21 April 2017
  assert.equal(DAY_NAMES[dowOf(minuteOf(w))], "Cuma");
  const inner = p.stats.maneviyat;
  assert.match(lifeAct(w, "ibadet", "hafta", 0), /Camii/);
  assert.equal(p.stats.maneviyat, inner + 4);
  assert.equal(p.held, "ibadet");
  stepMany(w, 80 * TPM);
  assert.equal(p.held, null);
  assert.match(lifeAct(w, "ibadet", "hafta", 0), /katıldın/);
  assert.match(lifeAct(w, "ibadet", "vakit", 0), /dünyayı/);
  stepMany(w, 30 * TPM);
  assert.match(lifeAct(w, "ibadet", "vakit", 0), /yarın/);
  setClock(w, 4, hm(13));
  assert.match(lifeAct(w, "ibadet", "hafta", 0), /Vakti değil/);
  p.money = 500;
  const standing = p.stats.itibar;
  assert.match(lifeAct(w, "ibadet", "sadaka", 120), /verdin/);
  assert.equal(p.money, 380);
  assert.ok(p.stats.itibar > standing);
  // inner strength fades untended
  const tended = p.stats.maneviyat;
  stepMany(w, 5 * DAY * TPM);
  assert.ok(p.stats.maneviyat < tended);
  // one conversion in a lifetime
  assert.match(lifeAct(w, "ibadet", "din:hristiyan", 0), /anılacaksın/);
  assert.equal(p.bio.faith, "hristiyan");
  assert.equal(lifeView(w, "ibadet").title, "Aya Yorgi Kilisesi");
  assert.match(lifeAct(w, "ibadet", "din:sunni", 0), /bir kez/);
  assert.equal(p.bio.faith, "hristiyan");
  // someone without a faith still has somewhere to sit
  const n = createWorld(73, "Deniz", undefined, true, { faith: "inancsiz" });
  setClock(n, 1, hm(13));
  assert.match(lifeAct(n, "ibadet", "sukut", 0), /denizi/);
});

test("courtship, a ring, a wedding, a child, a betrayal and a divorce with its bill", () => {
  const w = createWorld(74, "Deniz", undefined, true, { origin: "gurbetci", age: 30 });
  const p = w.player,
    l = p.love,
    elif = w.npcs.find((n) => n.id === "elif")!;
  assert.ok(SINGLES.has("elif") && !SINGLES.has("riza"));
  elif.rel.player = 20;
  assert.equal(loveOptions(w, elif).length, 0, "strangers do not flirt");
  assert.equal(loveOptions(w, w.npcs.find((n) => n.id === "riza")!).length, 0, "nor do the married");
  elif.rel.player = 45;
  p.stats.sosyallik = 60;
  p.stats.itibar = 40;
  assert.deepEqual(loveOptions(w, elif).map((o) => o.id), ["love:flirt"]);
  let day = 1;
  while (l.flirts < 5 && day < 200) {
    setClock(w, day++, hm(18));
    loveAct(w, elif, "love:flirt");
    const enough = loveAct(w, elif, "love:flirt");
    assert.ok(["Bugün yeterince dil döktün; fazlası kaçırır.", ...EK.FAZLA].some((t) => t.replaceAll("{t}", elif.title) === enough), `once a day: ${enough}`);
  }
  assert.equal(l.who, "elif");
  assert.ok(day < 60, `five good days in ${day}`);
  elif.rel.player = 60;
  assert.ok(loveOptions(w, elif).some((o) => o.id === "love:date"));
  loveAct(w, elif, "love:date");
  assert.equal(l.stage, 2);
  elif.rel.player = 80;
  assert.ok(!loveOptions(w, elif).some((o) => o.id === "love:propose"), "not in the first fortnight");
  setClock(w, day + 20, hm(11));
  assert.match(loveAct(w, elif, "love:propose"), /Yüzüksüz/);
  p.money = 2000;
  while (!jewellerOpen(minuteOf(w))) setClock(w, dayOf(minuteOf(w)) + 1, hm(11));
  assert.match(financeAct(w, "kuyumcu", "yuzuk", 0), /tektaş/);
  assert.equal(p.money, 2000 - RING);
  assert.match(loveAct(w, elif, "love:propose"), /Evet/);
  assert.equal(l.stage, 3);
  assert.equal(p.inv.yuzuk, undefined);

  // the registry office, a hall wedding, and what the guests pin on
  while (!bankOpen(minuteOf(w))) setClock(w, dayOf(minuteOf(w)) + 1, hm(11));
  assert.match(lifeAct(w, "nikah", "nikah:salon", 0), /tutuyor/);
  p.fin.bank = 60000;
  const worth = netWorth(w);
  assert.match(lifeAct(w, "nikah", "nikah:salon", 0), /Nikâh kıyıldı/);
  assert.equal(l.stage, 4);
  assert.equal(elif.home, "marti");
  assert.ok(netWorth(w) >= worth - 14000 + 7000 && netWorth(w) <= worth - 14000 + 16000, "gifts offset part of the bill");
  assert.equal(p.held, "dugun");
  Object.assign(p, { held: null, sleepUntil: 0 });
  assert.deepEqual(loveOptions(w, elif).map((o) => o.id), ["love:gift", "love:kids", "love:divorce"]);

  // a child, in its own time
  loveAct(w, elif, "love:kids");
  assert.ok(l.wantKids);
  let nights = 0;
  const m0 = minuteOf(w);
  while (!l.expecting && nights++ < 3000) {
    l.huzur = 80; // a home that is looked after
    lifeMinute(w, (dayOf(m0) + nights) * DAY + hm(23));
  }
  assert.ok(l.expecting > 0, `expecting after ${nights} nights`);
  lifeMinute(w, l.expecting);
  assert.equal(l.kids.length, 1);
  assert.equal(l.expecting, 0);

  // a night elsewhere sometimes comes out
  let tries = 0;
  while (!l.caught && tries++ < 200) strayed(w);
  assert.ok(l.caught && tries < 60);
  assert.ok(l.huzur < 50);

  // divorce: what was gained in the marriage is halved, damages for fault, maintenance for the child
  p.fin.bank = 100000;
  p.money = 0;
  l.worth = 40000;
  const gain = netWorth(w) - 40000;
  assert.match(loveAct(w, elif, "love:divorce"), /boşanma|dava/i);
  const lawyer = l.divorce!.contested ? 6000 : 0;
  lifeMinute(w, l.divorce!.until);
  assert.equal(l.stage, 0);
  assert.deepEqual(l.exes, ["elif"]);
  assert.equal(l.nafaka, 400 + 500, "one child, and the fault was the player's");
  assert.ok(Math.abs(netWorth(w) - (40000 + gain - lawyer - (gain - lawyer) / 2 - 15000)) < 1, "half the gain and the damages are gone");
  assert.equal(loveOptions(w, elif).length, 0, "no second round with a former spouse");
  // maintenance falls due every first of the month; unpaid, it goes to enforcement
  const bank = p.fin.bank;
  lifeMinute(w, nextMonthStart(dayOf(l.since) + 400) * DAY + hm(9));
  assert.equal(p.fin.bank, r2(bank - 900));
});

test("a business earns by its owner's standing, pays its costs and tax, and can fail", () => {
  const w = createWorld(75, "Deniz", undefined, true, { origin: "gurbetci" });
  const p = w.player;
  setClock(w, 1, hm(11));
  assert.match(lifeAct(w, "ticaret", "ac:sirket", 0), /sermaye/);
  assert.match(lifeAct(w, "ticaret", "ac:tezgah", 0), /Hayırlı olsun/);
  assert.equal(p.money, 4200 - TRADES.tezgah.cost);
  assert.match(lifeAct(w, "ticaret", "ac:sirket", 0), /Zaten/);
  for (let d = 2; d < 12; d++) lifeMinute(w, d * DAY + hm(21));
  const b = p.biz!;
  // a stall is pocket money, and the municipal police may take a day's goods: at most ₺200 in ten evenings, or a fine
  assert.ok(b.total > -260 && b.total < 10 * 20, `ten evenings at the stall made ${b.total}`);
  assert.equal(b.cash, b.total);
  if (b.total > 0) {
    lifeAct(w, "ticaret", "kasa", 0);
    assert.equal(b.cash, 0);
    assert.equal(p.money, r2(4200 - 1800 + b.total));
  } else {
    // a fine left the till short: there is nothing to take out, and the owner's pocket is untouched until month end
    assert.match(lifeAct(w, "ticaret", "kasa", 0), /Kasada para yok/);
    assert.equal(p.money, 4200 - 1800);
  }
  // month end: a fifth of the profit goes in tax (and none on a month that lost money)
  const month = b.month;
  lifeAct(w, "ticaret", "koy", 500);
  lifeMinute(w, 13 * DAY + hm(9));
  assert.equal(b.cash, r2(500 + Math.min(0, b.total) - Math.max(0, r2(month * 0.2))));
  assert.equal(b.month, 0);
  // someone well regarded earns more from the same stall
  const rich = createWorld(75),
    poor = createWorld(75);
  for (const [x, v] of [[rich, 90], [poor, 0]] as [World, number][]) {
    x.player.biz = { kind: "sirket", since: 0, cash: 0, month: 0, red: 0, total: 0 };
    Object.assign(x.player.stats, { itibar: v, taninirlik: v, sosyallik: v });
    for (let d = 2; d < 60; d++) if (dateOfDay(d).d !== 1) lifeMinute(x, d * DAY + hm(21));
  }
  assert.ok(rich.player.biz!.total > Math.max(0, poor.player.biz!.total) * 1.3 + 1000);
  // an office its owner cannot carry goes under after two months in the red, and the debt follows him
  const c = createWorld(76);
  c.player.biz = { kind: "sirket", since: 0, cash: -20000, month: 0, red: 0, total: 0 };
  c.player.money = 0;
  lifeMinute(c, 13 * DAY + hm(9));
  assert.equal(c.player.biz!.red, 1);
  lifeMinute(c, 44 * DAY + hm(9));
  assert.equal(c.player.biz, null);
  assert.ok(c.player.fin.icra!.debt > 20000);
  // selling up returns part of the capital
  toOfficeHours(w);
  const cash = p.money + p.fin.bank;
  assert.match(lifeAct(w, "ticaret", "devret", 0), /devredildi/);
  assert.equal(p.biz, null);
  assert.ok(p.money + p.fin.bank > cash + 900);

  // a great-aunt's share is rare but real; what one's own people leave is another matter (heir.test.ts)
  const h = createWorld(77);
  let got = 0;
  for (let mo = 0; mo < 3000 && !got; mo++) {
    const before = h.player.fin.bank;
    lifeMinute(h, 13 * DAY + hm(9));
    if (h.player.fin.bank - before >= 2000) got = h.player.fin.bank - before;
  }
  assert.ok(got >= 2000 && got <= 12000 && /büyük halan/.test(h.toast?.text ?? ""), `a share of ${got}`);

  // every counter of this kind opens, by day and by night, and version 5 saves gain a home
  for (const tod of [hm(11), hm(23)]) {
    setClock(w, 2, tod);
    for (const id of ["hayat", "emlak", "ibadet", "nikah", "ticaret", "daire"]) {
      const v = serviceView(w, id);
      assert.ok(v.title.length > 2, id);
      for (const g of v.groups) for (const a of g.actions) assert.ok(a.id && a.label, `${id}: ${a.id}`);
    }
  }
  // pull with the offices: the clean way once a year, the quick way at a risk
  const o = createWorld(78, "Deniz", undefined, true, { origin: "gurbetci" });
  setClock(o, 1, hm(11));
  const pull = o.player.stats.nufuz;
  assert.match(lifeAct(o, "daire", "uyelik", 0), /kaydoldun/);
  assert.equal(o.player.stats.nufuz, pull + 4);
  assert.match(lifeAct(o, "daire", "uyelik", 0), /Bu yılın/);
  let caught = 0;
  o.player.money = 100000;
  for (let i = 0; i < 300; i++) if (lifeAct(o, "daire", "zarf", 0).includes("Tutanak")) caught++;
  assert.ok(caught >= 5 && caught <= 40, `an envelope is seen now and then (${caught}/300)`);
  assert.equal(o.player.law.sabika, caught);
  setClock(o, 1, hm(22));
  assert.match(lifeAct(o, "daire", "zarf", 0), /hafta içi/);

  const fresh = createWorld(12);
  const old = JSON.parse(JSON.stringify(fresh));
  for (const k of ["home", "props", "love", "biz"]) delete old.player[k];
  delete old.player.stats.maneviyat;
  delete old.player.fin.mortgage;
  delete old.eco.emlak;
  old.v = 5;
  const body = JSON.stringify(old);
  assert.throws(() => decodeSave(JSON.stringify({ game: "social-engine", v: 5, sum: hashStr(body), body })), /Yeni bir hayat başlat/);
  assert.equal(fresh.player.home.rent, RENT);
  assert.equal(fresh.eco.emlak, 1);
  stepMany(fresh, 20 * DAY * TPM);
  assert.ok(Object.keys(SALES).length >= 6);
});

test("the named blocks behind the street: every flat can be bought, moved into, lived in and sold", () => {
  for (const [id, r] of Object.entries(REAR)) {
    const w = createWorld(5),
      p = w.player;
    p.fin.bank = 2_000_000;
    stepMany(w, (hm(10) - START_MIN) * TPM);
    assert.ok(lifeView(w, "emlak").groups.some((g) => g.actions.some((a) => a.id === `al:${id}` && a.label.includes(r.name))), `${r.name} is on the list`);
    const said = lifeAct(w, "emlak", `al:${id}`, 0);
    assert.match(said, new RegExp(`Tapu senin: .*${r.name}`));
    assert.match(said, /Nevzat/, "and Nevzat has a word to say about the name");
    assert.match(w.feed.at(-1)!.text, new RegExp(`${r.name}'ndan .* almış`));
    const front = BUILDINGS.find((b) => b.id === homeOfTier(r.tier))!;
    assert.match(lifeAct(w, "emlak", `otur:${id}`, 0), new RegExp(`${r.name}.*${front.name}'nın kapısından`));
    assert.equal(homeName(p.home), r.name);
    assert.equal(p.home.rent, 0);
    // home is a real place: in at the door of the house in front, and to one's own bed
    [p.x, p.y] = [front.door!.out[0] + 0.5, front.door!.out[1] + 0.5];
    assert.ok(walkTo(w, front.door!.in[0] + 0.5, front.door!.in[1] + 0.5, 400), `the door of ${r.name} opens`);
    const bed = SPOTS[homeSpots(front.id).bed];
    assert.ok(walkTo(w, bed.x + 0.6, bed.y + 1.0, 800));
    assert.equal(findTarget(w)?.kind, "bed");
    // it is kept in a save under its own name, and can be left and sold like any other
    assert.equal(homeName(decodeSave(encodeSave(w)).player.home), r.name);
    assert.match(lifeAct(w, "emlak", `sat:${id}`, 0), /taşın/);
    assert.match(lifeAct(w, "emlak", "tasin:1", 0), /tutuldu/);
    assert.match(lifeAct(w, "emlak", `sat:${id}`, 0), /satıldı/);
    assert.equal(homeName(p.home), "Martı Apartmanı");
  }
});

test("the rejected district name and foreign assets stay out of the new game", () => {
  const root = join(import.meta.dirname, "..");
  const walk = (dir: string): string[] =>
    readdirSync(dir).flatMap((f) => (statSync(join(dir, f)).isDirectory() ? walk(join(dir, f)) : [join(dir, f)]));
  const banned = ["k\u0131y\u0131", "kiyi"].map((half) => half + "yaka"); // spelled in halves so this file passes its own check
  for (const file of walk(root)) {
    assert.ok(!/\.(png|jpe?g|webp|gif|mp3|ogg|wav|woff2?)$/i.test(file), `${file}: every visual is drawn in code`);
    const text = readFileSync(file, "utf8").toLocaleLowerCase("tr");
    for (const word of banned) assert.ok(!text.includes(word), `${file} must not mention the rejected name`);
    assert.ok(!/https?:\/\/(?!www\.w3\.org)/.test(text), `${file} loads nothing from the network`);
  }
});

test("whoever is let out, or wakes up inside something, can walk away", () => {
  // from the ward, the prison and the station, in every direction the ground allows
  for (const held of ["hastane", "cezaevi", "nezaret"]) {
    const w = createWorld(5),
      p = w.player;
    Object.assign(p, { held, sleepUntil: minuteOf(w) + 2, x: 12.5, y: 11.5 });
    stepMany(w, 3 * TPM);
    assert.equal(p.held, null, held);
    const from = [p.x, p.y];
    assert.ok(isOpen(Math.floor(p.x), Math.floor(p.y)), held);
    p.mx = 1;
    stepMany(w, 20);
    assert.ok(p.x > from[0] + 0.5, `${held}: from ${from} to ${p.x},${p.y}`);
  }
  // a life saved in the middle of the monument steps out of it at the first try
  const w = createWorld(6),
    p = w.player;
  Object.assign(p, { x: 24.5, y: 18, mx: 0, my: 1 });
  stepMany(w, 30);
  assert.ok(isOpen(Math.floor(p.x), Math.floor(p.y)) && Math.hypot(p.x - 24.5, p.y - 18) > 1, `${p.x},${p.y}`);
});

test("a body that is never fed gives up and wakes on a ward, fed and on its feet again", () => {
  const w = createWorld(15),
    p = w.player;
  p.inv = {};
  let h = 0;
  while (p.held !== "hastane" && h++ < 10 * 24) {
    stepMany(w, 60 * TPM);
    p.energy = 50; // rested, but with nothing to eat
    if (w.fight) w.fight = null;
  }
  assert.ok(h > 2 * 24 && h < 9 * 24, `it takes days: ${h} hours`);
  assert.equal(p.done.fell, 1);
  stepMany(w, 2 * DAY * TPM);
  assert.equal(p.held, null);
  assert.ok(isOpen(Math.floor(p.x), Math.floor(p.y)), "off the ferry, in the square");
  assert.ok(p.stats.saglik > 30 && p.hunger < 60, `health ${p.stats.saglik}, hunger ${p.hunger}`);
});

test("three hours on nothing and the player is asleep where they stand", () => {
  const w = createWorld(16),
    p = w.player;
  stepMany(w, 5 * 60 * TPM);
  Object.assign(p, { x: 20.5, y: 14.5, energy: 0, hunger: 20, money: 200, sleepUntil: 0, seat: null });
  let slept = 0;
  for (let i = 0; i < 9 * 60; i++) {
    stepMany(w, TPM);
    if (p.held === "kaldirim") slept++;
    else if (!slept) p.hunger = 20;
  }
  assert.ok(slept >= 290 && slept <= 310, `${slept} minutes`);
  assert.equal(p.held, null);
  assert.ok(p.energy > 25 && p.money <= 200 && p.money >= 150);
});

test("the first of the month finds the player in a cell too, and three unpaid rents change the lock", () => {
  const w = createWorld(17),
    p = w.player,
    run = (day: number): void => {
      while (minuteOf(w) < day * DAY + hm(21)) {
        stepMany(w, 60 * TPM);
        if (!p.held) Object.assign(p, { hunger: 20, energy: 80, sleepUntil: 0, seat: null });
        w.convo = null;
        if (w.fight) w.fight = null;
      }
    },
    flat = homeOfTier(1);
  run(12);
  assert.equal(p.rent.owed, 0);
  Object.assign(p, { held: "cezaevi", sleepUntil: minuteOf(w) + 20 * DAY });
  run(13);
  assert.equal(p.held, "cezaevi");
  assert.equal(p.rent.owed, RENT, "1 May, from inside");
  p.phone.msgs = [];
  p.fin.icra = null;
  run(44); // 1 June
  assert.equal(p.rent.owed, 2 * RENT);
  assert.ok(p.phone.msgs.some((q) => q.from === LANDLORD && /kilidi değiştiririm/.test(q.text)), "she says so first");
  // at home on the evening the third falls due
  const home = VENUES.find((b) => b.id === flat)!;
  run(73);
  [p.x, p.y] = [home.door!.in[0] + 0.5, home.door!.in[1] + 0.5];
  assert.equal(venueAt(p.x, p.y)!.id, flat);
  run(74); // 1 July
  assert.equal(p.rent.owed, 0);
  assert.equal(p.home.tier, 0);
  assert.equal(p.home.rent, RENTALS[0].rent);
  assert.ok((p.fin.icra as { debt: number } | null)!.debt >= 3 * RENT - 1, "the debt went to the enforcement office");
  assert.equal(venueAt(p.x, p.y), null, "standing in the street");
  assert.ok(w.feed.some((f) => /kilidini değiştirmiş/.test(f.text)));
  // the cellar's door opens, and there is a bed behind it
  const bed = SPOTS[homeSpots(homeOfTier(0)).bed];
  assert.ok(findPath(p.x, p.y, bed.x + 0.6, bed.y + 1).length || findPath(p.x, p.y, bed.x - 1, bed.y).length || findPath(p.x, p.y, bed.x + 1, bed.y).length);
  run(76);
  assert.equal(p.done.evicted, 1, "once");
});
