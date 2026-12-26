import { dosyalar } from "./kaynak.ts";
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import type { World } from "../core/types.ts";
import { DAY, TPM, dayOf, hm, minuteOf, todOf } from "../core/time.ts";
import { createWorld, SAVE_VERSION } from "../sim/create.ts";
import { step } from "../sim/engine.ts";
import { decodeSave, encodeSave } from "../sim/save.ts";
import { walkTo } from "../sim/time/autopilot.ts";
import { findTarget, interact, talkChoose, talkStart } from "../sim/player.ts";
import { groupChat } from "../sim/people/group.ts";
import { OFFICES, PLAN, answer, callChoose, canDo, gigStop, hasNumber, makeGig, phoneLead, planOn, rentByPhone, renewPlan, repay, ring, starsOf, takeGig, text } from "../sim/phone.ts";
import { callTow, makeWheels } from "../sim/street/wheels.ts";
import { SPOTS, homeOfTier, homeSpots } from "../world/map.ts";
import { PEOPLE } from "../world/people.ts";

const run = (w: World, minutes: number): void => {
  for (let i = 0; i < minutes * TPM; i++) step(w);
};
/** Let time pass to an hour of the day, keeping the player out of trouble. */
const goTo = (w: World, tod: number): void => {
  while (todOf(minuteOf(w)) !== tod) {
    step(w);
    fresh(w);
  }
};
const fresh = (w: World): void => {
  w.player.hunger = 15;
  w.player.energy = 90;
  w.player.stats.saglik = 90;
};
const friend = (w: World, id: string, rel: number): void => {
  w.npcs.find((n) => n.id === id)!.rel.player = rel;
  if (!hasNumber(w, id)) w.player.phone.who.push(id);
};
/** Walk somewhere, looking after the player on the way. */
const walk = (w: World, x: number, y: number, minutes = 12): boolean => walkTo(w, x, y, minutes * TPM);

test("a number is asked for once somebody has taken to the player, and then it is in the telephone", () => {
  const w = createWorld(11);
  goTo(w, hm(11));
  const n = w.npcs.find((q) => q.id === "hatice")!;
  w.player.x = n.x;
  w.player.y = n.y + 1.2;
  assert.ok(talkStart(w, "hatice"));
  assert.ok(!w.convo!.opts.some((o) => o.id === "numara"), "nobody gives a number to a stranger");
  talkChoose(w, "bye");
  n.rel.player = 9;
  run(w, 2);
  assert.ok(talkStart(w, "hatice"));
  assert.ok(w.convo!.opts.some((o) => o.id === "numara"));
  talkChoose(w, "numara");
  assert.ok(hasNumber(w, "hatice"));
  assert.ok(!w.convo!.opts.some((o) => o.id === "numara"), "it is not asked for twice");
  assert.equal(w.player.done.number, 1);
});

test("a promise made on the telephone is kept by the other side: they go and wait, and mind if nobody comes", () => {
  for (const come of [true, false]) {
    const w = createWorld(23);
    goTo(w, hm(16));
    friend(w, "nuri", 30);
    const n = w.npcs.find((q) => q.id === "nuri")!;
    const at = minuteOf(w) + 60,
      id = text(w, "nuri", "Çay?", { kind: "davet", n: at, opts: [{ id: "gel", label: "Gelirim" }], until: at });
    assert.match(answer(w, id, "gel"), /Sözleştiniz/);
    assert.equal(w.player.phone.meets.length, 1);
    while (minuteOf(w) < at + 6) step(w);
    fresh(w);
    const t = w.player.phone.meets[0];
    assert.ok(t, "still on");
    assert.equal(n.act.type, "tea", "he is there with a glass in front of him");
    assert.ok(Math.hypot(n.x - t.x, n.y - t.y) < 3);
    const lead = phoneLead(w);
    assert.equal(lead?.npc ?? lead?.id, lead?.npc ? "nuri" : lead?.id, "the guide points at him");
    const before = n.rel.player!;
    if (come) {
      w.player.x = n.x;
      w.player.y = n.y + 0.9;
      assert.ok(talkStart(w, "nuri"));
      assert.equal(w.player.phone.meets.length, 0);
      assert.ok(n.rel.player! > before);
      assert.equal(w.player.done.kept, 1);
    } else {
      run(w, 40);
      assert.equal(w.player.phone.meets.length, 0);
      assert.ok(n.rel.player! < before - 4, "he sat there for half an hour");
      assert.equal(w.player.done.missed, 1);
      assert.equal(w.player.phone.msgs.at(-1)!.from, "nuri");
    }
  }
});

test("whoever has a long way to come sets out in time, writes when late, and does not blame the one who waited", () => {
  let late = 0,
    met = 0;
  for (let seed = 1; seed <= 14; seed++) {
    const w = createWorld(seed),
      p = w.player,
      n = w.npcs.find((q) => q.id === "nuri")!;
    goTo(w, hm(15));
    friend(w, "nuri", 30);
    // from the far end of the district, on an afternoon that began with something else
    Object.assign(n, { x: 104.5, y: 9.6, hidden: null, tram: null, path: [], pi: 0, goal: null, act: { type: "idle", until: minuteOf(w) + (seed % 2 ? 2 : 30) } });
    const at = minuteOf(w) + 45,
      s = SPOTS[`${homeOfTier(p.home.tier)}.misafir`],
      name = p.stats.itibar;
    p.phone.meets.push({ who: "nuri", m: at, place: "Evin", x: s.x, y: s.y, st: "soz", home: true });
    const cook = SPOTS[homeSpots(homeOfTier(p.home.tier)).cook];
    for (let k = 0; k < 160 * TPM && !w.convo && p.phone.meets.length; k++) {
      p.x = cook.x;
      p.y = cook.y;
      step(w);
      fresh(w);
    }
    assert.equal(p.done.missed ?? 0, 0, `seed ${seed}: the player was at home all along`);
    assert.ok(p.stats.itibar >= name - 0.01, `seed ${seed}`);
    const wrote = p.phone.msgs.filter((q) => q.from === "nuri").map((q) => q.text).join(" ");
    if (w.convo) {
      met++;
      assert.equal((w.convo as { npc: string }).npc, "nuri");
      if (minuteOf(w) > at + 8) {
        late++;
        assert.ok(wrote.length > 5, `seed ${seed}: late, and says so`);
      }
    } else assert.match(wrote, /Çıkamıyorum|Yetişemedim/, `seed ${seed}: whoever does not come says so`);
  }
  assert.ok(met >= 9, `${met} of 14 came, ${late} of them late`);
});

test("money lent comes back from most, and money borrowed is remembered", () => {
  let back = 0;
  for (let seed = 1; seed <= 12; seed++) {
    const w = createWorld(seed);
    friend(w, "songul", 45);
    w.player.money = 500;
    const id = text(w, "songul", "Bir yüzlük?", { kind: "borc", n: 100, opts: [{ id: "ver", label: "Gönder" }], until: minuteOf(w) + 500 });
    answer(w, id, "ver");
    assert.equal(w.player.money + w.player.fin.bank, 400);
    assert.equal(w.player.phone.ious.length, 1);
    w.player.phone.ious[0].due = minuteOf(w) + 60;
    for (let d = 0; d < 8 && w.player.phone.ious.length; d++) {
      goTo(w, hm(13));
      run(w, 1);
    }
    if (!w.player.phone.ious.length && w.player.fin.bank >= 100) back++;
  }
  assert.ok(back >= 8, `most pay (${back} of 12)`);
  // the other way round: a loan that is not paid back is talked about
  const w = createWorld(5);
  goTo(w, hm(12));
  friend(w, "songul", 60);
  const n = w.npcs.find((q) => q.id === "songul")!;
  n.money = 900;
  for (let k = 0; k < 40 && ring(w, "songul"); k++) run(w, 1);
  assert.ok(w.player.phone.call);
  callChoose(w, "borc");
  const owe = w.player.phone.ious.find((x) => x.v < 0)!;
  assert.ok(owe && w.player.fin.bank === -owe.v && n.money === 900 + owe.v, "it left her purse and is in the account");
  callChoose(w, "borc");
  assert.equal(w.player.phone.ious.length, 1, "one at a time");
  owe.due = minuteOf(w) - 5 * DAY;
  const rel = n.rel.player!,
    name = w.player.stats.itibar;
  goTo(w, hm(12, 16));
  assert.ok(n.rel.player! < rel - 10 && w.player.stats.itibar < name);
  w.player.money = 1000;
  assert.match(repay(w, "songul"), /₺/);
  assert.equal(w.player.phone.ious.length, 0);
});

test("the rent can be sent from the account, and only if it is there", () => {
  const w = createWorld(3),
    p = w.player;
  p.rent.owed = p.home.rent;
  p.fin.bank = 10;
  assert.match(rentByPhone(w), /yatırıp dene/);
  assert.equal(p.rent.owed, p.home.rent);
  p.fin.bank = p.home.rent + 50;
  assert.match(rentByPhone(w), /gönderildi/);
  assert.equal(p.rent.owed, 0);
  assert.equal(p.fin.bank, 50);
  assert.equal(p.done.rent, 1);
});

test("without a plan nobody can be reached and no work comes; it is renewed from the account", () => {
  const w = createWorld(8),
    p = w.player;
  friend(w, "cemil", 40);
  p.phone.plan = minuteOf(w) + 5;
  run(w, 6);
  assert.ok(!planOn(w));
  assert.equal(p.phone.msgs.at(-1)!.kind, "paket", "the company at least writes");
  goTo(w, hm(12));
  p.phone.offers = [];
  assert.match(ring(w, "cemil"), /Paket/);
  run(w, 300);
  assert.equal(p.phone.offers.length, 0);
  p.money = 0;
  p.fin.bank = 0;
  assert.match(renewPlan(w), /yok/);
  p.fin.bank = PLAN.price;
  assert.match(renewPlan(w), /uzadı/);
  assert.ok(planOn(w) && p.fin.bank === 0);
});

test("a parcel job: taken, fetched, carried and paid, with a mark for it; late is not paid", () => {
  const w = createWorld(17),
    p = w.player;
  goTo(w, hm(10));
  let g = null;
  for (let k = 0; k < 40 && !g; k++) g = makeGig(w, minuteOf(w), "paket");
  assert.ok(g);
  p.phone.offers = [g];
  const money = p.money;
  assert.match(takeGig(w, g.id), /İş sende/);
  assert.ok(p.phone.gig && !p.phone.offers.length);
  for (let leg = 0; leg < 2; leg++) {
    const s = gigStop(w)!;
    assert.deepEqual(phoneLead(w)?.at, [s.x, s.y], "the guide points at the next door");
    assert.ok(walk(w, s.x, s.y, g.mins), `${s.name} can be walked to in the time the job gives`);
    fresh(w);
    const t = findTarget(w);
    assert.equal(t?.kind, "job", `the parcel is what the key does there (${t?.kind})`);
    interact(w);
  }
  assert.equal(p.phone.gig, null);
  assert.ok(p.money > money + g.pay * 0.6, "paid, tax aside");
  assert.equal(p.done.gig, 1);
  assert.ok(p.phone.stars.at(-1)! >= 3);
  // and one that is left lying
  const late = makeGig(w, minuteOf(w), "paket")!;
  p.phone.offers = [late];
  takeGig(w, late.id);
  const had = p.money,
    stars = starsOf(w);
  run(w, late.mins + 2);
  assert.equal(p.phone.gig, null);
  assert.equal(p.money, had);
  assert.ok(starsOf(w) < stars);
});

test("courier runs want wheels and removals want a car", () => {
  const w = createWorld(4),
    p = w.player;
  goTo(w, hm(11));
  let run2 = null,
    move = null;
  for (let k = 0; k < 40 && !(run2 && move); k++) {
    run2 ??= makeGig(w, minuteOf(w), "kurye");
    move ??= makeGig(w, minuteOf(w), "tasima");
  }
  assert.ok(run2 && move);
  assert.match(canDo(w, run2)!, /scooter/);
  p.cars.push(makeWheels(w, "scooter", 30, 12, "own"));
  assert.equal(canDo(w, run2), null);
  assert.match(canDo(w, move)!, /araba/);
  p.cars.push(makeWheels(w, "araba", 31, 11.5, "own"));
  assert.equal(canDo(w, move), null);
  p.cars[1].towed = true;
  assert.match(canDo(w, move)!, /araba/, "one in the pound carries nothing");
  assert.match(callTow(w, 999), /kapattın/);
});

test("a shift is worked by the clock: it takes its hours, tires, and pays at the end", () => {
  const w = createWorld(31),
    p = w.player;
  goTo(w, hm(9, 30));
  let found = null;
  for (let k = 0; k < 200 && !found?.what.includes("öğle"); k++) found = makeGig(w, minuteOf(w), "vardiya");
  const g = found!;
  assert.match(g.what, /öğle/);
  p.phone.offers = [g];
  takeGig(w, g.id);
  const s = gigStop(w)!;
  assert.ok(walk(w, s.x, s.y));
  assert.match(String(findTarget(w)?.kind), /job/);
  while (minuteOf(w) < g.start! - 5) step(w);
  fresh(w);
  p.hunger = 60;
  const money = p.money,
    energy = p.energy;
  interact(w);
  assert.equal(p.held, "vardiya");
  run(w, g.mins + 2);
  assert.equal(p.held, null);
  assert.ok(p.money > money + g.pay * 0.6);
  assert.ok(p.energy < energy - 15, "three hours on one's feet");
  assert.ok(p.hunger < 60, "whoever waits at a restaurant eats there");
  assert.equal(p.phone.gig, null);
});

test("the prize that was not won catches the careless more often than the reader", () => {
  const fooled = (mind: number): number => {
    let n = 0;
    for (let seed = 1; seed <= 60; seed++) {
      const w = createWorld(seed, "Ada", undefined, false),
        p = w.player;
      p.rpg.attr.zihin = mind;
      p.money = 1000;
      const id = text(w, "cekilis", "KAZANDINIZ", { kind: "tuzak", opts: [{ id: "tikla", label: "Tıkla" }, { id: "sil", label: "Sil" }], until: minuteOf(w) + 100 });
      answer(w, id, "tikla");
      if (p.money + p.fin.bank < 1000) n++;
      assert.ok(p.money + p.fin.bank >= 850, "it is a lesson, not a ruin");
    }
    return n;
  };
  const low = fooled(1),
    high = fooled(8);
  assert.ok(low > high + 15, `${low} against ${high}`);
});

test("the neighbourhood's group is the same whoever looks, and carries news, not the timetable", () => {
  const w = createWorld(6);
  run(w, DAY + 600);
  const before = JSON.stringify(w),
    a = groupChat(w);
  assert.equal(JSON.stringify(w), before, "reading it changes nothing");
  assert.deepEqual(groupChat(w), a);
  assert.ok(a.length >= 6, `${a.length} lines`);
  assert.ok(!a.some((q) => /vapuru/.test(q.text)));
  assert.ok(a.every((q, i) => !i || q.m >= a[i - 1].m) && a.every((q) => q.m <= minuteOf(w)));
  // a month of it is not one joke told thirty times
  const lines = new Set<string>();
  for (let d = 0; d < 6; d++) {
    run(w, DAY);
    fresh(w);
    for (const q of groupChat(w)) lines.add(q.text);
  }
  assert.ok(lines.size > 40, `${lines.size} different lines in a week`);
});

test("friends write now and then, not all day, and never while the player is locked up", () => {
  const w = createWorld(41);
  for (const id of ["cemil", "cansu", "emre", "songul", "nuri", "hatice", "burak", "feride"]) friend(w, id, 25);
  w.player.money = 2000;
  const from = w.player.phone.next;
  let peak = 0;
  for (let d = 0; d < 10; d++) {
    const n = w.player.phone.msgs.length;
    goTo(w, hm(23));
    fresh(w);
    peak = Math.max(peak, w.player.phone.msgs.filter((q) => dayOf(q.m) === dayOf(minuteOf(w)) && q.kind !== "bilgi").length);
    assert.ok(w.player.phone.msgs.length <= 60, `${n}`);
    run(w, 90);
  }
  const chatty = w.player.phone.msgs.filter((q) => ["selam", "davet", "borc", "cuma"].includes(q.kind));
  assert.ok(chatty.length >= 5, `ten days brought ${chatty.length} messages`);
  assert.ok(peak <= 8, `at most ${peak} a day`);
  assert.ok(w.player.phone.next > from);
  // inside, the telephone is in a locker
  const j = createWorld(41);
  for (const id of ["cemil", "cansu", "emre", "songul"]) friend(j, id, 25);
  j.player.held = "cezaevi";
  j.player.sleepUntil = 1e9;
  const had = j.player.phone.msgs.length;
  run(j, 2 * DAY);
  assert.equal(j.player.phone.msgs.length, had);
});

test("the telephone draws its luck from its own stream: answering it does not change anybody else's day", () => {
  const a = createWorld(77),
    b = createWorld(77);
  for (const w of [a, b]) {
    friend(w, "cemil", 20);
    goTo(w, hm(10));
  }
  const id = text(b, "cekilis", "KAZANDINIZ", { kind: "tuzak", opts: [{ id: "tikla", label: "Tıkla" }], until: minuteOf(b) + 100 });
  answer(b, id, "tikla");
  makeGig(b, minuteOf(b), "paket");
  assert.equal(a.rng, b.rng, "the neighbourhood's dice are where they were");
  assert.notEqual(a.rng2, b.rng2);
  // and the whole of it is deterministic
  const c = createWorld(77),
    d = createWorld(77);
  run(c, 2000);
  run(d, 2000);
  assert.equal(encodeSave(c), encodeSave(d));
});

test("a real life saved by version 10 opens, has a telephone with its friends in it, and goes on", () => {
  const text10 = readFileSync(new URL("./fixtures/life-v10.json", import.meta.url), "utf8");
  assert.equal(JSON.parse(text10).v, 10);
  const w = decodeSave(text10),
    p = w.player;
  assert.equal(w.v, SAVE_VERSION);
  assert.equal(p.name, "Eski Hayat");
  assert.equal(p.money, 412.5);
  assert.equal(p.fin.bank, 1300);
  assert.ok(planOn(w));
  assert.deepEqual([...p.phone.who].sort(), ["cemil", "songul", "sukran"], "friends and the landlady; not the acquaintance, not the enemy");
  assert.deepEqual([p.cars, p.on, p.licence.st], [[], null, 0]);
  assert.ok(w.street.length >= 2, "there is something parked in the street");
  run(w, 2 * DAY);
  fresh(w);
  assert.ok(!w.over);
  const again = decodeSave(encodeSave(w));
  assert.equal(encodeSave(again), encodeSave(w), "and it is saved as a life of this version");
});

test("no button of a page is read by the telephone itself before the page has had its turn", () => {
  // The keys to a flat and the keys to a life were once pressed under the same word: whoever wanted to hand a flat to a tenant got nothing.
  const read = (f: string): string => readFileSync(new URL(`../ui/${dosyalar("ui").find((q) => q === `${f}.ts` || q.endsWith(`/${f}.ts`))}`, import.meta.url), "utf8"),
    words = (t: string): string[] => [...[...t.matchAll(/verb === "([^"]+)"/g)].map((q) => q[1]), ...[...t.matchAll(/\[((?:"[^"]+",? ?)+)\]\.includes\(verb\)/g)].flatMap((q) => [...q[1].matchAll(/"([^"]+)"/g)].map((x) => x[1]))],
    phone = read("phone"),
    from = phone.indexOf("export function phonePress"),
    first = words(phone.slice(from, phone.indexOf('if (tel.app === "aile")', from)));
  assert.ok(from > 0 && first.includes("app") && first.includes("konu"), first.join());
  for (const f of ["family", "kids", "estate", "shop", "elden", "crew", "school", "work"]) for (const v of new Set(words(read(f)))) assert.ok(!first.includes(v), `${f}.ts waits for “${v}”, and ui/phone.ts takes it first`);
});

test("whoever writes has a name: no message comes from somebody unknown", () => {
  const dir = new URL("../sim/", import.meta.url),
    known = new Set([...Object.keys(OFFICES), ...PEOPLE.map((q) => q.id)]),
    icons = readFileSync(new URL("../ui/icons.ts", import.meta.url), "utf8");
  let n = 0;
  for (const f of dosyalar("sim")) for (const q of readFileSync(new URL(f, dir), "utf8").matchAll(/\btext\(w, "([^"]+)"/g)) {
    n++;
    assert.ok(known.has(q[1]), `${f}: who is “${q[1]}”?`);
  }
  assert.ok(n > 100, String(n));
  for (const [id, q] of Object.entries(OFFICES)) assert.ok(q.name.length > 2 && new RegExp(`\\b${q.pic}: \\(`).test(icons), `${id}: ${q.pic} is not a picture`);
});
