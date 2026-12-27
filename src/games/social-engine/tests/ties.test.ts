// What makes each of the six a system and not a page of buttons: it takes or gives money, it moves the player's name, it
// needs time to pass, and at least two other parts of the life answer to it. Every tie is played, none is read off a list.
import test from "node:test";
import assert from "node:assert/strict";
import type { Npc, World } from "../core/types.ts";
import { DAY, TPM, dayOf, dowOf, hm, minuteOf, todOf } from "../core/time.ts";
import { semtiGetir } from "../world/areas/index.ts";
import { gec } from "../sim/gecis.ts";
import { subeYeri } from "../sim/work/subeyeri.ts";
import { subeOf } from "../sim/work/sube.ts";
import { karakol } from "../sim/crime/karakol.ts";
import { createWorld } from "../sim/create.ts";
import { step } from "../sim/engine.ts";
import { crimeMinute, record, verdict } from "../sim/crime/crime.ts";
import { ABLE, setHow, setJob } from "../sim/crime/crew.ts";
import { fightAct, fightMoves } from "../sim/crime/fight.ts";
import { BETTER, FURN, burglarOdds, homeComfort, houseMinute, order, sumOf, unpackAll } from "../sim/family/house.ts";
import { answer, callChoose, gigStop, hasNumber, makeGig, planOn, renewPlan, repay, ring, takeGig, text } from "../sim/phone.ts";
import { interact, priceFor, talkChoose, talkStart } from "../sim/player.ts";
import { serviceAct } from "../sim/services.ts";
import { chanceOf } from "../sim/people/story.ts";
import { MORE_ENDINGS, MORE_FIRST, MORE_SCENES } from "../sim/people/tales.ts";
import { airs, changed, coldRate, railOf } from "../sim/body/wear.ts";
import { FINES, KINDS, LICENCE, advertise, enrol, faults, grave, makeWheels, mount, roadChoose, roadNear } from "../sim/street/wheels.ts";
import { trafikOf } from "../sim/street/trafik.ts";
import { zanMinute, zanOf } from "../sim/play/zanaat.ts";
import { KUTU } from "../world/street/trafik.ts";
import { walkTo } from "../sim/time/autopilot.ts";
import { GOZLER, SERVICES, SPOTS, homeOfTier, homeSpots } from "../world/map.ts";
import { ayikGrup, taniMinute, taniRate } from "../sim/crime/tani.ts";
import { gorusMinute } from "../sim/crime/gorus.ts";
import { baslat, omurOf, sansOf } from "../sim/body/fate.ts";
import { errandThere, newCare } from "../sim/body/clinic.ts";
import { olc, saatAct, saatOf, takili } from "../sim/body/saat.ts";
import { kap } from "../sim/body/bulas.ts";
import { agenda } from "../sim/time/agenda.ts";
import { hire, momentAct, momentView } from "../sim/work/career.ts";
import { habitMinute, huyOf } from "../sim/body/habit.ts";
import { binTaksi, cagir } from "../sim/street/dama.ts";
import { binaSheet } from "../sim/family/bina.ts";
import { sever, yolla } from "../sim/play/kart.ts";
import { bekci } from "../sim/people/kopek.ts";
import { belgePay, geceTehlike, kapiTehlike, panoda, yolTehlike } from "../sim/street/meclis.ts";
import { mahOf, quarterMinute } from "../sim/street/quarter.ts";
import { duy } from "../sim/body/duygu.ts";
import { ayir, evOf, evSay, kendince, mutfakOf, onar, pisir, pisirWhy } from "../sim/family/ev.ts";
import { hevesMinute, hevesOf } from "../sim/body/heves.ts";
import { ek, hobiMinute, hobiOf, hobiSay, resimYap, akildan, sokakCal, topla } from "../sim/play/hobi.ts";
import { quick, tireRate } from "../sim/rpg.ts";
import { aksDo, sor } from "../sim/play/aksam.ts";
import { duckOdds } from "../sim/crime/chase.ts";
import { govdeMinute, govdeOf, idman, salonPress } from "../sim/body/govde.ts";
import { davet, davetSans, gelecek, geziOf, geziOptions, kapi, kutupPress, ver, zevkler } from "../sim/play/gezi.ts";
import { bilekGures, geceGunu, poligonAt, ringOf } from "../sim/play/ring.ts";
import { dansEt, karaokeSans } from "../sim/play/pist.ts";
import { bilardoOyna, cvPay, disOf, net, potaPress, tenisOyna, yarisYap } from "../sim/play/oyun.ts";
import { karPress, lunaPress, suPress } from "../sim/play/su.ts";
import { disBench } from "../sim/play/dis.ts";
import { basla, bilgi, kalpSans, olayAct, olayDef, olayMinute, sokOf } from "../sim/people/olay.ts";
import { cekHiz, cekPress, copBak, destePress, kapilar, kapiya } from "../sim/work/ufak.ts";
import { yolAct, yolOf, yolOver } from "../sim/play/yol.ts";
import { donemMinute, donemOf } from "../sim/time/donem.ts";
import { sorDis } from "../sim/play/dis.ts";
import { partyWhy } from "../sim/family/party.ts";
import { schoolCall } from "../sim/work/school.ts";
import { clubCall, clubMinute } from "../sim/play/club.ts";
import { emptyQuarter } from "../sim/street/quarter.ts";
import { atHome } from "../sim/family/house.ts";
import { gunNo, maasPayi, musteriPayi } from "../core/genelge.ts";
import { evNotu, vefaMinute, vefaOf, yuvaWhy } from "../sim/family/vefa.ts";
import { estateOf, shareOf } from "../sim/family/heir.ts";
import { present } from "../sim/family/household.ts";
import { loanLimit } from "../sim/money/finance.ts";
import { KULUPLER } from "../world/play/club.ts";
import { yerOf } from "../sim/play/yol.ts";
import { makeKid } from "../sim/family/child.ts";
import { ARMAGAN, RAF } from "../world/play/gezi.ts";
import { moveChance, startFight } from "../sim/crime/fight.ts";
import { soyle, yakin } from "../sim/people/sokak.ts";
import { PAKET } from "../world/play/kart.ts";
import { niyetAct, niyetler } from "../sim/body/sabah.ts";
import { postOf } from "../world/work/jobs.ts";
import { SUPHE } from "../world/body/mend.ts";
import { unOf } from "../sim/street/fame.ts";
import { paperAct } from "../sim/street/paper.ts";
import { secretSay } from "../sim/people/secret.ts";
import { conkSay } from "../sim/people/conk.ts";
import { edebMinute, edebOf, soyuldu, yerles } from "../sim/people/edebiyat.ts";
import { EDEBIYAT } from "../world/people.ts";

const by = (w: World, id: string): Npc => w.npcs.find((n) => n.id === id)!;
const purse = (w: World): number => w.player.money + w.player.fin.bank;
const keep = (w: World): void => void Object.assign(w.player, { hunger: 15, energy: 90 }, { stats: Object.assign(w.player.stats, { saglik: 92 }) });
const run = (w: World, minutes: number): void => {
  for (let i = 0; i < minutes * TPM; i++) {
    step(w);
    if (w.tick % TPM === 0) keep(w);
  }
};
const until = (w: World, tod: number): void => {
  do run(w, 1);
  while (todOf(minuteOf(w)) !== tod);
};
const home = (w: World): void => {
  const s = SPOTS[homeSpots(homeOfTier(w.player.home.tier)).cook];
  Object.assign(w.player, { x: s.x, y: s.y });
};
const stand = (w: World, svc: string): void => {
  const s = SERVICES.find((q) => q.id === svc)!;
  Object.assign(w.player, { x: s.x, y: s.y });
};
/** Put a neighbour in front of the player and begin to talk. */
const meet = (w: World, id: string): void => {
  const p = w.player;
  w.convo = null;
  p.held = null;
  p.sleepUntil = 0;
  Object.assign(by(w, id), { x: p.x + 1, y: p.y, hidden: null, tram: null, path: [], pi: 0, goal: null, act: { type: "idle", until: minuteOf(w) + 60 } });
  assert.ok(talkStart(w, id), id);
};
const friend = (w: World, id: string, rel: number): void => {
  by(w, id).rel.player = rel;
  if (!hasNumber(w, id)) w.player.phone.who.push(id);
};

test("the telephone: work that is paid and spoken of, a promise with an hour to it, the bank, friends and wheels", () => {
  const w = createWorld(17),
    p = w.player;
  until(w, hm(10));
  // work: money, a name, and a clock that runs
  let g = null;
  for (let k = 0; k < 40 && !g; k++) g = makeGig(w, minuteOf(w), "paket");
  p.phone.offers = [g!];
  takeGig(w, g!.id);
  assert.ok(p.phone.gig!.until > minuteOf(w), "it has to be there by a certain minute");
  const [money, name, from] = [purse(w), p.stats.itibar, minuteOf(w)];
  for (let leg = 0; leg < 2; leg++) {
    const s = gigStop(w)!;
    assert.ok(walkTo(w, s.x, s.y, g!.mins * TPM));
    keep(w);
    interact(w);
  }
  assert.ok(purse(w) > money && p.stats.itibar > name && minuteOf(w) > from + 3);
  // wheels: the runs that want them are not given to somebody on foot
  let c = null;
  for (let k = 0; k < 60 && !c; k++) c = makeGig(w, minuteOf(w), "kurye");
  p.phone.offers = [c!];
  assert.match(takeGig(w, c!.id), /scooter|motor|tekerlek|araç/i);
  assert.equal(p.phone.gig, null);
  p.cars.push(makeWheels(w, "scooter", ...roadNear("scooter", p.x, p.y), "own"));
  p.licence = { st: 3, at: 0 };
  assert.match(takeGig(w, c!.id), /İş sende/);
  p.phone.gig = null;
  // friends and the bank: a hundred lira goes from the account to somebody, and comes back or is remembered
  friend(w, "songul", 45);
  p.fin.bank = 400;
  p.money = 0;
  answer(w, text(w, "songul", "Bir yüzlük?", { kind: "borc", n: 100, opts: [{ id: "ver", label: "Gönder" }], until: minuteOf(w) + 500 }), "ver");
  assert.equal(p.fin.bank, 300);
  assert.equal(p.phone.ious[0].v, 100);
  // the plan runs out by the calendar, and is paid from the account
  p.phone.plan = minuteOf(w) + 30;
  run(w, 31);
  assert.ok(!planOn(w));
  const bank = p.fin.bank;
  renewPlan(w);
  assert.ok(planOn(w) && p.fin.bank < bank);
});

test("wheels: bought and fined in lira, learned in days, and watched by the police, the weather and the street", () => {
  const w = createWorld(7),
    p = w.player;
  until(w, hm(11));
  p.money = 9000;
  stand(w, "galeri");
  // money and days: the course is paid for today and examined when the days are up
  const cash = purse(w);
  enrol(w);
  assert.ok(purse(w) <= cash - LICENCE.course && p.licence.st > 0 && p.licence.st < 3);
  run(w, DAY);
  assert.ok(p.licence.st < 3, "a day is not enough");
  p.licence = { st: 3, at: 0 };
  // the name and the police: somebody is hit, and what is done next is what is spoken of
  const after = (what: string): [number, number, number, number] => {
    const v = createWorld(8),
      q = v.player,
      n = by(v, "ilyas");
    until(v, hm(12));
    Object.assign(q, { money: 1000, x: 30, y: 11.7 });
    for (const id of ["hatice", "riza"]) Object.assign(by(v, id), { x: 28.5, y: 12.6, hidden: null, tram: null, path: [], pi: 0 }); // two who are standing there
    q.stats.itibar = 30;
    q.cars.push(makeWheels(v, "motor", 30, 11.7, "own", { tax: 1e9 }));
    q.licence = { st: 3, at: 0 };
    assert.equal(mount(v, q.cars[0].id), "");
    q.phone.f.hit = 1;
    v.convo = { npc: n.id, text: "", opts: [], turns: 0 } as unknown as World["convo"];
    roadChoose(v, `yol:${what}`);
    return [q.stats.itibar, q.law.charges.length, v.talk.list.length, q.money];
  };
  const [stay, clear, , same] = after("yardim"),
    [ran, file, told] = after("kac"),
    [, , , paid] = after("para");
  assert.ok(stay > 30 && ran < 25, `${stay} for staying, ${ran} for running`);
  assert.ok(clear === 0 && file > 0 && told > 0, "running away leaves a file and a story");
  assert.ok(paid < same);
  // the weather: the same corner on a wet road is taken wider
  const wide = (kind: "clear" | "rain"): number => {
    const v = createWorld(9, "Ada", undefined, false);
    v.npcs.forEach((n) => (n.hidden = "away"));
    v.weather = { kind, from: 0, to: 1e9 };
    const c = makeWheels(v, "motor", 20, 11.6, "own", { tax: 1e9 });
    v.player.cars.push(c);
    v.player.licence = { st: 3, at: 0 };
    mount(v, c.id);
    v.player.mx = 1;
    for (let i = 0; i < 50; i++) step(v);
    v.player.mx = 0;
    const x = c.x;
    for (let i = 0; i < 120; i++) step(v);
    return c.x - x;
  };
  assert.ok(wide("rain") > wide("clear") * 1.1, "and longer to stop on");
  assert.ok(KINDS.motor.tank > 0 && FINES.ehliyet > 0);
});

test("a home: ordered today and carried up tomorrow, slept in better, asked about, and worth breaking into", () => {
  const w = createWorld(31),
    p = w.player,
    n = by(w, "nuri");
  until(w, hm(15));
  p.money = 6000;
  const cash = purse(w),
    plain = homeComfort(p);
  for (const k of ["pikap", "sovale", "akvaryum", "berjer", "hali", "tv"]) order(w, k);
  assert.ok(purse(w) < cash - 1000);
  assert.equal(p.house.box.length, 0, "nothing comes the same day");
  home(w);
  do {
    run(w, 1);
    home(w);
  } while (todOf(minuteOf(w)) !== hm(10, 31));
  assert.equal(p.house.box.length, 6);
  assert.equal(burglarOdds(w), 0, "nobody breaks in for an empty room");
  unpackAll(w);
  // sleep, and thieves
  assert.ok(homeComfort(p) > plain, "a bed is slept in better in a room that is lived in");
  assert.ok(burglarOdds(w) > 0);
  // the name, a neighbour and what is said about it
  until(w, hm(15));
  friend(w, "nuri", 30);
  for (let k = 0; k < 60 && !p.phone.call; k++) {
    ring(w, "nuri");
    if (!p.phone.call) run(w, 1);
  }
  callChoose(w, "misafir");
  p.phone.call = null;
  const [name, rel, said] = [p.stats.itibar, n.rel.player!, w.talk.list.length];
  for (let k = 0; k < 200 * TPM && !w.convo; k++) {
    home(w);
    keep(w);
    step(w);
  }
  assert.equal(w.convo?.npc, "nuri");
  assert.ok(sumOf(p, "zevk") >= 12 && p.stats.itibar > name && n.rel.player! > rel + 4 && w.talk.list.length > said);
  // a night when it goes wrong: a fight in one's own hall, or an empty shelf in the morning
  let fought = false,
    robbed = false;
  for (let seed = 1; seed < 80 && !(fought && robbed); seed++) {
    const v = createWorld(seed, "Ada", undefined, false);
    v.player.house.box = ["tv", "pikap", "sovale", "halter", "akvaryum", "hali", "camasir"];
    home(v);
    unpackAll(v);
    v.player.sleepUntil = 1e9;
    const had = v.player.house.items.length;
    for (let d = 0; d < 40 && v.player.house.items.length === had && !v.fight; d++) houseMinute(v, d * DAY + hm(3, 40));
    if (v.fight) {
      fightAct(v, fightMoves(v)[0]);
      fought = true;
    } else if (v.player.house.items.length < had) robbed = true;
  }
  assert.ok(fought && robbed);
  assert.ok(Object.values(FURN).every((f) => f.price > 0) && Object.values(BETTER).every((f) => f.price > 0));
});

test("clothes: paid for, worn into a name day by day, dirtied by the street, and read by neighbours, police and winter", () => {
  const w = createWorld(27),
    p = w.player;
  until(w, hm(12));
  p.money = 5000;
  p.stats.itibar = 10;
  // what one starts in is nobody's business
  meet(w, "hatice");
  assert.equal(p.stats.itibar, 10);
  const odds = chanceOf(p, { attr: "karizma", diff: 5 }),
    cash = purse(w);
  assert.match(serviceAct(w, "terzi", "takim", 0), /Arif Usta/);
  assert.ok(purse(w) < cash - 600);
  // the first word of each day, once a day, and only so far
  const day = (id: string): number => {
    until(w, hm(12));
    const was = p.stats.itibar;
    meet(w, id);
    w.convo = null;
    return p.stats.itibar - was;
  };
  const first = day("riza");
  assert.ok(first > 0.1, `${first}`);
  const again = p.stats.itibar;
  meet(w, "nuri");
  assert.equal(p.stats.itibar, again, "measured once a day");
  p.stats.itibar = 60;
  assert.equal(day("riza"), 0, "a coat does not make an elder of anybody");
  // people
  assert.ok(chanceOf(p, { attr: "karizma", diff: 5 }) > odds + 0.05);
  // days on the street, and then in rags
  p.closet.kir = 0;
  Object.assign(p, { x: 22.5, y: 14.5 });
  run(w, 90);
  assert.ok(p.closet.kir > 0.5, "the street gets on everything");
  p.closet.kir = 85;
  assert.ok(day("riza") < 0, "in rags a name goes nowhere");
  // the police, who look for a coat as much as for a face
  const cool = (change: boolean): number => {
    const v = createWorld(21, "Ada", undefined, false),
      q = v.player;
    record(v, "yankesici", 0.6, 24);
    q.law.charges = [];
    if (change) {
      q.money = 900;
      v.tick = (DAY - hm(5) + hm(12)) * TPM;
      serviceAct(v, "giyim", `giysi:mont:${railOf(v, "mont")[0]}`, 0);
    }
    assert.equal(changed(q), change);
    const h = q.law.heat;
    for (let m = 0; m < DAY; m++) crimeMinute(v, m);
    if (change) assert.ok(coldRate(q) < 0.7 && airs(q).sicak >= 5, "and the winter stays outside it");
    return h - q.law.heat;
  };
  assert.ok(cool(true) > cool(false) * 1.4);
});

test("a crew and its ground: a box that fills by the week, wages, a name made or lost, the shops, the police, the telephone", () => {
  // twelve days: two Saturdays, a Friday, and no rent yet to muddle the sums
  const weeks = (how: "koru" | "harac" | null): { kasa: number; name: number; heat: number; price: number; told: number; owed: number } => {
    const w = createWorld(7, "Ada", undefined, false),
      p = w.player;
    p.law.racon = 46;
    p.stats.nufuz = 26;
    p.stats.itibar = 40;
    for (const id of ["baris", "ferhat"]) {
      by(w, id).rel.player = 60;
      p.crew.hands.push({ id, sadik: 70, ucret: ABLE[id].ucret, job: "bos", turf: "carsi", since: 0, usta: 0, out: 0, why: "", borc: 0, goz: 0 });
      p.phone.who.push(id);
    }
    Object.assign(p, { x: 10.5, y: 5.5 });
    if (how) w.turf.carsi = { who: "sen", grip: 80 };
    p.crew.how.carsi = "koru";
    if (how === "harac") setHow(w, "carsi", "harac");
    setJob(w, "baris", "nobet", "carsi");
    setJob(w, "ferhat", "topla", "carsi");
    for (const r of Object.values(w.rivals)) r.sulh = 1e9;
    let kasa = 0,
      heat = 0,
      owed = 0,
      before = 0;
    for (let d = 0; d < 12; d++) {
      before = p.crew.kasa;
      run(w, DAY);
      if (dowOf(minuteOf(w)) < 5) assert.ok(p.crew.kasa <= before, "it fills on collection day, not every day");
      kasa += Math.max(0, p.crew.kasa - before);
      owed += p.crew.hands.reduce((s, h) => s + h.borc, 0);
      heat = Math.max(heat, p.law.heat);
      for (const h of p.crew.hands) Object.assign(h, { borc: 0, sadik: 80 });
    }
    return { kasa, name: p.stats.itibar, heat, price: priceFor(by(w, "riza"), "cay", p), told: p.phone.msgs.length, owed };
  };
  const none = weeks(null),
    kind = weeks("koru"),
    hard = weeks("harac");
  assert.ok(kind.kasa > 0 && hard.kasa > kind.kasa, `${hard.kasa} against ${kind.kasa}`);
  assert.equal(none.kasa, 0);
  assert.ok(kind.name > none.name + 0.8 && hard.name < none.name - 1, `${kind.name} looked after, ${none.name} without, ${hard.name} bled`);
  assert.ok(hard.heat > kind.heat, "a file grows on the one that bleeds the shops");
  assert.ok(kind.price <= hard.price && kind.told + hard.told > 0);
});

test("what happens by itself: a neighbour's want, helped with money, is remembered, priced and passed on for days", () => {
  const w = createWorld(12),
    p = w.player,
    h = by(w, "ilyas");
  until(w, hm(12));
  Object.assign(p, { x: 22.5, y: 14.5, money: 2000 });
  h.rel.player = 20;
  h.aim!.p = 40;
  const [money, name, price] = [purse(w), p.stats.itibar, priceFor(h, "simit", p)];
  meet(w, "ilyas");
  talkChoose(w, "dert:sor");
  for (let k = 0; k < 3; k++) if (w.convo!.opts.some((o) => o.id === "dert:ver")) talkChoose(w, "dert:ver");
  w.convo = null;
  assert.equal(h.aim!.st, "oldu");
  assert.ok(purse(w) < money && p.stats.itibar > name + 1.5);
  assert.ok(priceFor(h, "simit", p) <= price, "and he does not forget it at the counter");
  const story = w.talk.list.find((r) => r.who === "sen")!;
  assert.ok(story);
  const heard = (): number => w.npcs.filter((n) => n.knows?.includes(story.id)).length,
    few = heard(),
    liked = by(w, "hatice").rel.player ?? 0;
  run(w, 3 * DAY);
  assert.ok(heard() > few + 4, `${few} knew it, then ${heard()}`);
  assert.ok((by(w, "hatice").rel.player ?? 0) >= liked);
  // money owed to a neighbour and not given back is the same thing the other way round
  const v = createWorld(5),
    q = v.player,
    n = by(v, "songul");
  until(v, hm(12));
  friend(v, "songul", 60);
  n.money = 900;
  for (let k = 0; k < 40 && ring(v, "songul"); k++) run(v, 1);
  callChoose(v, "borc");
  q.phone.ious[0].due = minuteOf(v) - 5 * DAY;
  const good = q.stats.itibar;
  until(v, hm(12, 16));
  assert.ok(q.stats.itibar < good && n.rel.player! < 50);
  q.money = 1000;
  assert.match(repay(v, "songul"), /₺/);
});

test("a life that can end: money, the diary, the ward, work and the house all answer to a word about it", () => {
  const w = createWorld(23, "Ada", undefined, false),
    p = w.player;
  until(w, hm(12));
  p.care = newCare(w);
  p.fin.bank = 3000;
  p.stats.moral = 60;
  omurOf(w).f.koru = 0;
  // asked in the street, answered with a morning at the doctor's: it costs a day, gives it a name, a box a month and a date in the diary
  baslat(w, "kalp", minuteOf(w));
  run(w, 11);
  assert.equal(p.career.at?.k, "can");
  const [bank, spirits] = [purse(w), p.stats.moral];
  assert.equal(serviceAct(w, "saglik", "muayene", 0) !== "", true);
  p.career.at = { k: "can", id: "kalp", m: minuteOf(w), what: "isaret", step: 0 };
  momentAct(w, "0");
  assert.ok(p.care.ills.some((q) => q.known && q.pill), "it has a name now");
  assert.ok(agenda(w, 120).some((q) => q.id.startsWith("kontrol:")), "and a day in the diary");
  assert.ok(purse(w) <= bank && p.stats.moral <= spirits + 1);
  // passed over until it comes by itself, it is a week in a bed away from work and the street
  baslat(w, "felc", minuteOf(w), "an");
  p.held = null;
  p.sleepUntil = 0;
  for (let i = 0; i < 40 * TPM && p.career.at?.what !== "an"; i++) step(w);
  const best = momentView(w)!.ways.reduce((a, b) => ((b.sans ?? 0) > (a.sans ?? 0) ? b : a));
  assert.ok(best.sans! > 0.5);
  momentAct(w, best.id);
  assert.ok(w.over || (p.held === "hastane" && w.feed.some((q) => /ambulansla/.test(q.text))));
});

test("the wrist: paid for, charged at home, read by a doctor, a court and a buyer, and worth something when one falls", () => {
  const w = createWorld(29, "Ada", undefined, false),
    p = w.player;
  until(w, hm(12));
  p.care = newCare(w);
  Object.assign(p, { money: 3000 });
  const cash = purse(w);
  assert.match(serviceAct(w, "saatci", "al:usta", 0), /nabzınız/);
  assert.ok(purse(w) === cash - 1850);
  // the street: it counts what is walked and what is felt
  const still = olc(w).nabiz;
  Object.assign(p, { x: 20.5, y: 11.5, seat: null });
  p.mx = 1;
  p.run = true;
  run(w, 6);
  p.mx = 0;
  p.run = false;
  assert.ok(saatOf(w).adim > 40 && olc(w).nabiz > still);
  // the doctor and the diary
  baslat(w, "kalp", minuteOf(w) + 20 * DAY);
  run(w, 2 * DAY);
  const q = p.phone.msgs.find((x) => x.kind === "saat")!;
  answer(w, q.id, "git");
  assert.ok(agenda(w, 9).some((d) => d.id === "saathekim"));
  while (!errandThere(w, minuteOf(w))) run(w, 30);
  assert.equal(errandThere(w, minuteOf(w)), "muayene");
  // the file: what was on the wrist was there as well
  Object.assign(saatOf(w), { yer: "bilek", sarj: 90 });
  assert.ok(takili(w));
  record(w, "yankesici", 0.4, 5);
  assert.ok(p.law.charges.at(-1)!.saat! > 40);
  // a fall, alone
  const own = sansOf(w, "dusme", 0);
  home(w);
  saatAct(w, "cikar");
  assert.ok(sansOf(w, "dusme", 0) < own);
  // and in the end a buyer: from the drawer to the telephone
  saatOf(w).cekmece = ["kosu"];
  assert.match(saatAct(w, "elden:0"), /Elden/);
  assert.equal(p.elden.items.at(-1)!.k, "kolkosu");
});

test("what one catches: money, the clinic, the one at home, a child that does not come, and a word on the telephone that says nothing", () => {
  const w = createWorld(37, "Ada", undefined, false),
    p = w.player;
  until(w, hm(12));
  p.care = newCare(w);
  p.fin.bank = 2000;
  Object.assign(p.love, { who: "elif", stage: 4, huzur: 70, wantKids: true });
  kap(w, "klamidya", 0.9);
  Object.assign(p.bulas![0], { es: minuteOf(w), ad: 1 });
  const [bank, peace] = [purse(w), p.love.huzur];
  while (serviceAct(w, "saglik", "soyle", 0) === "Kapalı.") run(w, 60);
  assert.ok(p.love.huzur < peace - 10);
  assert.match(serviceAct(w, "saglik", "sag:klamidya", 0), /bir hafta/i);
  assert.ok(purse(w) < bank);
  run(w, 8 * DAY);
  assert.equal(p.bulas!.length, 0);
  // left alone for half a year it is the child that does not come as easily
  kap(w, "belso", 0.1);
  p.bulas![0].gun -= 179;
  run(w, DAY);
  assert.equal(p.done.bulasIz, 1);
});

test("a face, a coat and a box over a door: bought at the draper's, seen by the street, read by the court, argued away for money and weeks", () => {
  const w = createWorld(5, "Deniz", undefined, true, {}),
    p = w.player;
  w.tick = (40 * DAY + hm(12) - 300) * TPM;
  p.career.next = p.phone.plan = p.rent.due = 1e9;
  p.family!.next = 1e9;
  p.money = 5000;
  // money: a scarf from the draper's, which keeps the wind off as well as the name
  let had = purse(w);
  assert.match(serviceAct(w, "giyim", "boyunluk", 0), /Boyunluk/);
  assert.equal(had - purse(w), 18);
  // the name: the same deed, done by somebody, and by nobody
  const deed = (mask: boolean): World => {
    const v = structuredClone(w),
      n = by(v, "nuri");
    for (const q of v.npcs) if (q !== n) q.hidden = "away";
    const box = GOZLER.find((g) => g.id === "bakkal")!;
    Object.assign(v.player, { x: box.x - 1, y: box.y + 1.5 });
    Object.assign(n, { hidden: null, x: box.x, y: box.y + 1.5, path: [], pi: 0, act: { type: "idle", until: 1e9 }, money: 90 });
    v.player.inv.bicak = 1;
    if (mask) serviceAct(v, "suc", "maske", 0);
    serviceAct(v, "suc", "gasp", 0);
    return v;
  };
  const bare = deed(false),
    hid = deed(true);
  assert.ok(hid.player.stats.itibar > bare.player.stats.itibar + 5 && (by(hid, "nuri").rel.player ?? 0) > (by(bare, "nuri").rel.player ?? 0) + 40);
  // the grocer: a favour asked of her, or a new box she has to buy
  had = by(bare, "hatice").money;
  bare.player.law.hat = null as never;
  by(bare, "hatice").rel.player = 70;
  const till = structuredClone(bare);
  for (let i = 0; i < 40 && !till.kor?.bakkal; i++) {
    till.player.energy = 90;
    serviceAct(till, "suc", "kor", 0);
  }
  assert.ok(by(till, "hatice").money < had, "somebody pays for the new one");
  // time and the court: what has been fetched counts there, what a lawyer has had struck out does not
  const court = (v: World): number => {
    let guilty = 0;
    for (let i = 0; i < 60; i++) {
      const q = structuredClone(v);
      q.rng = i * 7919 + 1;
      q.player.held = null;
      if (!/beraat/.test(verdict(q))) guilty++;
    }
    return guilty;
  };
  by(bare, "hatice").rel.player = 0;
  const fetched = structuredClone(bare);
  for (let m = minuteOf(fetched), i = 0; i < 4 * DAY; i++) taniMinute(fetched, ++m);
  assert.equal(fetched.player.law.charges[0].iz!.hal, 1);
  assert.ok(fetched.player.law.charges[0].proof > bare.player.law.charges[0].proof);
  assert.ok(court(hid) < court(fetched) - 8, `${court(hid)} against ${court(fetched)} of 60`);
  // the clothes: a coat that is not the one, and hours more in the street
  assert.equal(taniRate(fetched), 1);
  assert.ok(taniRate(hid) < 0.8);
  // the calendar and the purse: one line of the file for one fee and one week
  const line = ayikGrup(fetched).actions[0];
  had = purse(fetched);
  serviceAct(fetched, "avukat", line.id, 0);
  assert.ok(had - purse(fetched) >= 160 && agenda(fetched, 14).some((q) => q.id === "dilekce"));
});

test("one of one's own inside: money, the crew, the mother's door, a Sunday, one's own file and one's own house", () => {
  const w = createWorld(6, "Deniz", undefined, true, {}),
    p = w.player,
    m0 = (41 * DAY + hm(11) - 300) * TPM;
  w.tick = m0;
  p.career.next = p.phone.plan = p.rent.due = 1e9;
  p.family!.next = 1e9;
  p.money = 3000;
  for (const id of ["baris", "mahmut"]) p.crew.hands.push({ id, sadik: 55, ucret: ABLE[id].ucret, job: "bos", turf: "carsi", since: 0, usta: 0, out: 0, why: "", borc: 0, goz: 0 });
  const [h, o] = p.crew.hands;
  Object.assign(h, { why: "icerde", out: minuteOf(w) + 30 * DAY });
  let had = purse(w);
  const was = [h.sadik, o.sadik],
    good = p.stats.maneviyat;
  serviceAct(w, "hane:baris", "zarf", 0);
  serviceAct(w, "hane:baris", "eksik", 0);
  assert.ok(had - purse(w) > 100 && h.sadik > was[0] + 9 && o.sadik > was[1] && p.stats.maneviyat > good, "money, two loyalties and a conscience");
  // a Sunday goes on it, and strength
  while (dowOf(minuteOf(w)) !== 6) w.tick += DAY * TPM;
  w.tick = (Math.floor(minuteOf(w) / DAY) * DAY + hm(9) - 300) * TPM;
  had = p.energy = 90;
  serviceAct(w, "gorus", "git:baris", 0);
  serviceAct(w, "gorus", "cam:0", 0);
  assert.ok(p.energy < had && p.sleepUntil - minuteOf(w) > 180);
  // whoever is let be may say a name, and it is on file the same day
  const quiet = (seed: number): number => {
    const v = createWorld(seed, "Deniz", undefined, true, {}),
      q = v.player;
    v.tick = m0;
    q.career.next = q.phone.plan = q.rent.due = 1e9;
    q.crew.hands.push({ id: "baris", sadik: 20, ucret: 200, job: "bos", turf: "carsi", since: 0, usta: 0, out: minuteOf(v) + 30 * DAY, why: "icerde", borc: 0, goz: 0 });
    for (let m = minuteOf(v), i = 0; i < 20 * DAY; i++) gorusMinute(v, ++m);
    return q.law.charges.length;
  };
  assert.ok([1, 2, 3, 4, 5, 6].reduce((s, q) => s + quiet(q), 0) >= 3);
});

test("at least twelve scenes were added to the stories, and every one of them is on the way from a beginning to an ending", () => {
  assert.ok(MORE_SCENES.length >= 12, `${MORE_SCENES.length}`);
  assert.equal(new Set(MORE_SCENES.map((s) => s.id)).size, MORE_SCENES.length);
  // follow every choice, whether it comes off or not
  const w = createWorld(3, "Ada", undefined, false),
    seen = new Set<string>();
  for (const [who, first] of Object.entries(MORE_FIRST)) {
    const left = [first];
    let ends = 0;
    while (left.length) {
      const scene = MORE_SCENES.find((s) => s.id === left[0]);
      left.shift();
      if (!scene || seen.has(scene.id)) continue;
      seen.add(scene.id);
      assert.equal(scene.who, who);
      for (const c of scene.choices)
        for (const ok of [true, false]) {
          const next = c.next?.(w, ok, { k: who, s: scene.id, at: 0, f: {} } as never);
          if (next && MORE_SCENES.some((s) => s.id === next)) left.push(next);
          else ends++;
        }
    }
    assert.ok(ends > 0 && Object.keys(MORE_ENDINGS[who]).length >= 2, `${who} can end in more than one way`);
  }
  assert.equal(seen.size, MORE_SCENES.length, `nobody can reach ${MORE_SCENES.filter((s) => !seen.has(s.id)).map((s) => s.id).join()}`);
});

test("what has a hold on one is not a page of its own: the house, the desk, the purse, the body, the street and the law all answer to it", () => {
  const life = (): World => {
    const w = createWorld(7, "Ada", undefined, true, {}),
      p = w.player;
    run(w, 5);
    Object.assign(p, { money: 3000, held: null, sleepUntil: 0 });
    p.fin.bank = 0;
    hire(w, postOf("lokanta"), 0, false);
    Object.assign(p.love, { who: "songul", stage: 4, huzur: 80 });
    p.body.dep.alkol = 62;
    p.body.last.alkol = minuteOf(w) - 900;
    huyOf(w).k.alkol = { n: 90, since: 0, top: 62, days: [], birak: 0, slip: -99 };
    p.huy!.kim = "alkol";
    return w;
  };
  const all = (w: World): Record<string, number> => {
    const p = w.player;
    return { para: purse(w), moral: p.stats.moral, saglik: p.stats.saglik, vicdan: p.stats.maneviyat, huzur: p.love.huzur, is: p.career.job?.note ?? -1, aranma: p.law.heat, komsu: w.npcs.reduce((v, n) => v + (n.rel.player ?? 0), 0), guc: p.stats.guc };
  };
  const answered = (id: string, what: string, way: string, before?: (w: World) => void): string[] => {
    const w = life();
    before?.(w);
    const was = all(w);
    w.player.career.at = { k: "huy", id, m: minuteOf(w), what, step: 0 };
    assert.ok(momentAct(w, way).length > 5, id);
    const now = all(w);
    return Object.keys(was).filter((k) => Math.abs(was[k] - now[k]) > 0.001);
  };
  // the evening goes on: money, and what a glass does
  const more = answered("aksam:alkol", "alkol", "v");
  assert.ok(more.includes("para") && more.length >= 2, `going on moves ${more.join()}`);
  // the kitchen door is shut: harmony at home, and more than that
  const wife = answered("suphe:es", "es1", "2");
  assert.ok(wife.includes("huzur") && wife.length >= 2, `a wife moves ${wife.join()}`);
  // the boss asks him in
  const boss = SUPHE.patron[0].ways.map((_, i) => answered("suphe:patron", SUPHE.patron[0].id, String(i))).flat();
  assert.ok(boss.includes("is"), `a boss moves ${boss.join()}`);
  // the back door asks for its money, or for something else
  const debt = answered("borc:", "borc", "0", (w) => (huyOf(w).borc = { sum: 400, since: 0, asked: 1 }));
  assert.ok(debt.includes("para") || debt.length >= 2, `a debt moves ${debt.join()}`);
  // something of one's own goes out of the door: the house is emptier, the pocket fuller, and the one at home looks for it
  const sold = life(),
    q = sold.player;
  Object.assign(q, { money: 0 });
  q.fin.bank = 0;
  q.house.items = [{ id: 1, k: "tv", x: 1, y: 1 }, { id: 2, k: "hali", x: 2, y: 1 }] as typeof q.house.items;
  q.career.at = { k: "huy", id: "aksam:alkol", m: minuteOf(sold), what: "alkol", step: 0 };
  assert.ok(momentAct(sold, "m").length > 5);
  assert.ok(q.house.items.length === 1 && q.huy!.suphe.es > 0, "a thing less at home, and it is noticed");
  // a morning that means something moves the plate, the purse, the legs or a neighbour, and the evening after it
  for (const [id, moved] of [["kahvalti", "para"], ["yuru", "moral"], ["nefes", "moral"]] as const) {
    const w = life(),
      p = w.player;
    w.tick += ((hm(9) - (minuteOf(w) % DAY) + DAY) % DAY) * TPM;
    p.huy!.kim = "alkol";
    p.huy!.istek = 60;
    p.energy = 80;
    for (w.seed = 1; !niyetler(w).includes(id); w.seed++);
    const was = all(w);
    assert.ok(niyetAct(w, id).length > 5, id);
    assert.ok(Math.abs(all(w)[moved] - was[moved]) > 0.001 && p.huy!.istek < 60, id);
  }
  // somebody else's night: hours of one's own, a neighbour who does not forget it, and the voice
  const seen = answered("nobet:kaan", "sabah", "0", (w) => (huyOf(w).nobet = { kim: "kaan", step: 4 }));
  assert.ok(seen.includes("komsu") && seen.includes("moral"), `a chair in a corridor moves ${seen.join()}`);
  // whoever asks for help first: a line less in the file, and a day at the clinic
  const file = life();
  file.player.law.charges = [{ k: "madde", m: 0, proof: 0.9 }];
  file.player.career.at = { k: "huy", id: "dip:", m: minuteOf(file), what: "dip", step: 0 };
  momentAct(file, "1");
  assert.ok(!file.player.law.charges.length && file.player.huy!.tedavi?.k === "randevu");
  // and a season of it in a body
  const w = life(),
    top = w.player.stats.saglik;
  for (let d = 0; d < 40; d++) {
    w.player.huy!.k.alkol.days.push(Math.floor((minuteOf(w) - 300) / DAY));
    w.player.huy!.k.alkol.n += 3;
    w.tick += DAY * TPM;
    habitMinute(w, dayOf(minuteOf(w)) * DAY + hm(5, 10));
  }
  assert.ok(Object.keys(w.player.huy!.iz).length >= 1, "a mark is left");
  assert.ok(w.player.stats.moral < 55 || w.player.stats.saglik < top, "and it is felt");
});
/** Something has come up on the page of an evening; the way so many from the top is taken until the dice allow it. */
const evening = (w: World, k: "un" | "huy", id: string, what: string, way: string): void => {
  w.player.career.at = { k, id, m: minuteOf(w), what, step: 0 };
  momentAct(w, way);
};
test("looked at, known, owed, matched, printed, come back: each of the six moves at least two other parts of a life", () => {
  const fresh = (seed = 3): World => {
    const w = createWorld(seed, "Ada", undefined, true, {});
    run(w, 5);
    Object.assign(w.player, { money: 3000, held: null, sleepUntil: 0 });
    w.player.fin.bank = 0;
    return w;
  };
  const moved = (what: string, w: World, was: Record<string, number>, now: Record<string, number>): void => {
    const l = Object.keys(was).filter((k) => Math.abs(was[k] - now[k]) > 0.001);
    assert.ok(l.length >= 2, `${what} moves only ${l.join() || "nothing"}`);
  };
  const all = (w: World): Record<string, number> => {
    const p = w.player;
    return { para: purse(w), moral: p.stats.moral, itibar: p.stats.itibar, vicdan: p.stats.maneviyat, aranma: p.law.heat, kira: p.home.rent, gun: p.rent.due, huzur: p.love.huzur, is: p.career.job?.note ?? 0, dukkan: p.shop?.ad ?? 0, komsu: w.npcs.reduce((s, n) => s + (n.rel.player ?? 0), 0), laf: w.talk.list.length };
  };
  // a picture on the line: the landlord has seen it, and so has the commissioner
  for (const [id, way] of [["ev", "0"], ["komiser", "1"], ["patron", "1"], ["is", "0"]] as const) {
    const w = fresh(),
      was = all(w);
    unOf(w).bakan = 600;
    evening(w, "un", `goren:${id}`, id, way);
    if (id === "is" || id === "patron") moved(`"${id}"`, w, was, all(w));
    else assert.notDeepEqual(was, all(w), id);
  }
  // a secret sold: money, a neighbour, one's own conscience
  const s = fresh(),
    zeki = by(s, "zeki");
  unOf(s).sir.push({ id: "zeki", m: 0, st: 2 });
  let was = all(s);
  secretSay(s, zeki, "sir:iste:zeki");
  moved("a secret", s, was, all(s));
  // a kindness asked for: the rent waits, the counter is kinder
  const k = fresh(),
    halil = by(k, "halil"),
    hatice = by(k, "hatice"),
    ware = hatice.job!.sells![0],
    price = priceFor(hatice, ware, k.player, k);
  was = all(k);
  secretSay(k, halil, "sir:rica:kira");
  secretSay(k, hatice, "sir:rica:indirim");
  moved("a kindness", k, was, all(k));
  assert.ok(priceFor(hatice, ware, k.player, k) < price);
  // a match, with somebody at home
  const e = fresh();
  Object.assign(e.player.love, { who: "songul", stage: 4, huzur: 80 });
  was = all(e);
  evening(e, "un", "yakalandi:", "yakalandi", "0");
  moved("a match", e, was, all(e));
  // the paper: a line in it costs money and brings somebody in through the door
  const g = fresh();
  was = all(g);
  paperAct(g, "yaz:cukur");
  g.player.rpg.attr.zihin = 6;
  paperAct(g, "yaz:cukur");
  paperAct(g, "ilan:arkadas");
  moved("the paper", g, was, all(g));
  // and what comes back
  const y = fresh();
  unOf(y).f.yanM = -90 * DAY;
  was = all(y);
  evening(y, "un", "yanki:kira", "olay", "0");
  moved("what comes back", y, was, all(y));
});

test("a yellow car and a moped by the minute: money, legs, the street's talk, the file and what the drivers think of one", () => {
  const w = createWorld(3, "Ada", undefined, true, {}),
    p = w.player;
  if (p.opening) p.opening.at = "";
  w.tick = (20 * DAY + hm(11) - 300) * TPM;
  minuteOf(w);
  w.weather = { kind: "clear", from: 0, to: 0 };
  Object.assign(p, { money: 500, x: 60.5, y: 12.6, energy: 50, hunger: 10 });
  p.rent.due = p.phone.plan = p.career.next = 1e12;
  if (p.family) p.family.next = 1e12;
  for (let i = 0; i < 20 && !w.taksi; i++) cagir(w, "d1");
  for (let i = 0; i < 40 * TPM && w.taksi?.st !== "bekler"; i++) step(w);
  Object.assign(p, { x: w.taksi!.c.x, y: w.taksi!.c.y + 1 });
  // the radio has described somebody
  p.law.heat = 40;
  p.law.charges = [{ k: "gasp", m: 0, proof: 0.5 }];
  w.taksi!.sordu = 1;
  const energy = p.energy,
    at = minuteOf(w);
  binTaksi(w);
  w.taksi!.laf = 0;
  for (let i = 0; i < 60 * TPM && !p.career.at; i++) step(w);
  assert.equal(p.career.at?.id, "taksi:aranan");
  assert.ok(p.energy > energy - 2 && minuteOf(w) - at < 25, "there in no time, and not on one's own legs");
  p.rpg.attr.maske = 0;
  const heat = p.law.heat;
  let told = 0;
  for (let s = 0; s < 30; s++) {
    const v = structuredClone(w);
    v.rng2 = (v.rng2 + s * 7919) >>> 0;
    momentAct(v, "0");
    if (v.player.law.heat > heat && v.player.law.charges[0].proof > 0.5) told++;
  }
  assert.ok(told > 3, "a face in a mirror ends up in a file");
  const money = p.money;
  momentAct(w, "1");
  assert.ok(money - p.money > 100 && p.law.racon > 0, "or is paid for");
});

/** A quiet noon three weeks into a life, for the ones below. */
function calm(seed = 5, day = 21, tod = hm(12)): World {
  const w = createWorld(seed, "Ada", undefined, true, {}),
    p = w.player;
  if (p.opening) p.opening.at = "";
  w.tick = (day * DAY + tod - 300) * TPM;
  minuteOf(w);
  w.weather = { kind: "clear", from: 0, to: 0 };
  Object.assign(p, { money: 500, x: 30.5, y: 15.5, energy: 80, hunger: 10 });
  p.fin.bank = 900;
  p.rent.due = p.phone.plan = p.career.next = 1e12;
  p.service.st = "yapti";
  if (p.family) p.family.next = 1e12;
  for (let i = 0; i < TPM * 6; i++) step(w);
  return w;
}
test("a word across the pavement: friends, the file, a name in the street, and everybody else's day", () => {
  const w = calm(),
    p = w.player;
  const crowd = w.npcs.filter((n) => !["cemal", "kenan", "derya"].includes(n.id)).slice(0, 10);
  for (const n of w.npcs) n.hidden = n.home;
  crowd.forEach((n, i) => {
    Object.assign(n, { hidden: null, x: 27 + i * 0.8, y: 15.5 + (i % 2), path: [], pi: 0, goal: null, tram: null, rides: undefined });
    n.act = { type: "tea", until: minuteOf(w) + 90, data: undefined, spot: undefined };
    n.rel.player = 10;
  });
  const near = yakin(w)!.n,
    fond = near.rel.player!,
    moral = p.stats.moral;
  soyle(w, "selam");
  assert.ok(near.rel.player! > fond && p.stats.moral > moral, "a greeting: a friend, and one's own spirits");
  p.inv.bicak = 1;
  const [heat, racon] = [p.law.heat, p.law.racon];
  soyle(w, "goster");
  assert.ok(p.law.heat > heat && p.law.racon >= racon, "the file and the street's opinion");
  assert.ok(crowd.filter((n) => n.act.type !== "tea").length >= 6, "and nobody finishes their tea");
});
test("a dog: a burglar, a hood, the flat, the legs, and whoever lives upstairs", () => {
  const w = calm(),
    q = mahOf(w);
  binaSheet(w);
  q.ust!.next = 1e12;
  q.kopek = { id: "komur", m: 0, yas: 900, sev: 50, iyi: 80, mama: 40, tur: "ucuz", yuru: 0, asi: 1, had: {}, next: 1e12 };
  w.dogs!.find((c) => c.id === "komur")!.act = "nap";
  assert.ok(bekci(w) < 1);
  const days = (walk: boolean): [number, number, number] => {
    const v = structuredClone(w);
    v.player.mah!.ust!.ger = 40;
    for (let d = 22; d < 40; d++) {
      v.player.mah!.kopek!.yuru = walk ? 25 : 0;
      for (const tod of [hm(6, 20), hm(21, 20)]) {
        v.tick = (d * DAY + tod - 300) * TPM;
        quarterMinute(v, minuteOf(v));
        v.player.career.at = null;
      }
    }
    return [v.player.mah!.ust!.ger, v.player.closet.kir, v.player.stats.saglik];
  };
  const kept = days(true),
    left = days(false);
  assert.ok(left[0] > kept[0] + 5, `a dog that is not walked barks, and it is heard upstairs: ${left[0]} against ${kept[0]}`);
  assert.ok(left[1] > kept[1] && kept[2] >= left[2], "and one's clothes and one's health know which of the two it is");
});
test("a Saturday and a first Thursday: a boss, a judge, a dark street, a shop and the hill", () => {
  const w = calm();
  mahOf(w).f.belge = 1;
  assert.equal(belgePay(w), 1);
  w.yapi = { lamba: [0, 0], kasis: [0, 0], resim: [1, 0], bekci: [0, 0] };
  w.player.x = 14.5;
  assert.ok(geceTehlike(w) < 0.4 && yolTehlike(w) < 0.7 && panoda(w) > 1 && kapiTehlike(w) < 0.7);
});
test("the building: a purse, a night's sleep, a policeman at the door; and a card, a parcel, a game: a shelf, a home, a heart", () => {
  const w = calm(),
    p = w.player,
    q = mahOf(w);
  binaSheet(w);
  // on the fifth of the month the purse knows it
  const had = p.fin.bank + p.money;
  for (let d = 22; d < 52; d++) {
    w.tick = (d * DAY + hm(19) - 300) * TPM;
    quarterMinute(w, minuteOf(w));
    p.career.at = null;
  }
  assert.ok(p.fin.bank + p.money < had);
  // a full card stands in a box in the hall
  q.kart = { d: dayOf(minuteOf(w)), l: ["kedi", "kopek", "cay"], b: [p.pets - 1, 9, 9], ok: 0, muhur: 11, dolu: 1, tam: 0 };
  const box = p.house.box.length;
  quarterMinute(w, minuteOf(w));
  assert.equal(p.house.box.length, box + 1);
  // whoever one loves takes a parcel into the house with them
  Object.assign(p.love, { who: "elif", stage: 2, huzur: 50 });
  w.tick = (60 * DAY + hm(12) - 300) * TPM;
  const n = w.npcs.find((x) => x.id === "elif")!;
  assert.match(yolla(w, "elif", PAKET[sever(n)[0]][0]), /Kurye/);
  w.tick = (60 * DAY + hm(13) - 300) * TPM;
  quarterMinute(w, minuteOf(w));
  assert.ok(p.love.huzur > 50);
});

test("what is felt: the dice, a lesson, a heart, the wheel and a night", () => {
  const w = calm(),
    p = w.player,
    was = { dice: chanceOf(p, { attr: "karizma", diff: 4 }), beat: olc(w).nabiz, learn: quick(p) };
  duy(w, "calindi", "", 1.4);
  const car = makeWheels(w, "araba", 60, 11.6, "own", {});
  const angry = grave(w, car, 60).odds;
  assert.ok(chanceOf(p, { attr: "karizma", diff: 4 }) < was.dice && olc(w).nabiz > was.beat && quick(p) < was.learn);
  p.duygu!.k = "";
  assert.ok(angry > grave(w, car, 60).odds, `${angry} at the wheel`);
});
test("a kitchen: a stomach, a neighbour's door, the flat, the stairs, the purse, and what a hospital may have to say to it", () => {
  const w = calm(),
    p = w.player;
  home(w);
  Object.assign(p, { held: null, hunger: 60 });
  p.inv.erzak = 6;
  mutfakOf(w).lv = 3;
  const dirt = p.house.dirt ?? 0;
  pisir(w, "corba", 0.9);
  assert.ok(p.hunger < 40 && (p.house.dirt ?? 0) > dirt && p.inv.erzak === 5);
  Object.assign(p, { held: null, sleepUntil: 0 });
  const n = by(w, "riza");
  n.rel.player = 10;
  n.hunger = 60;
  ayir(w, 0);
  evSay(w, n, "ev:tabak");
  assert.ok(n.rel.player! > 13 && n.hunger < 30);
  // a pan on fire is heard upstairs, paid for, and may be told of by a doctor
  binaSheet(w);
  const ger = p.mah!.ust!.ger,
    had = purse(w);
  p.career.at = { k: "hal", id: "yangin:acemi", m: minuteOf(w), what: "yangin", step: 0, score: 1 };
  momentAct(w, "1");
  assert.ok(p.mah!.ust!.ger > ger && purse(w) < had && omurOf(w).acik.some((q) => q.k === "yangin"));
  // what one can do at a bench is worth something when a pipe goes, and a socket is a question of a switch
  p.house.faults = [{ k: "priz", m: minuteOf(w) }];
  p.energy = 90;
  onar(w, "ev", "priz");
  assert.equal(p.career.at?.id, "tamir:priz");
  assert.ok(evOf(w));
});
test("one's own hands: coins on a pavement, a neighbour's wall, one's own wall, a pot of basil in a pan, and a paper across a desk", () => {
  const w = calm(),
    p = w.player,
    h = hobiOf(w);
  home(w);
  p.house.items = ["saz", "boya", "saksi"].map((k, i) => ({ id: 950 + i, k, x: 8 + i, y: 5 }));
  const taste = sumOf(p, "zevk");
  resimYap(w, akildan(w));
  Object.assign(p, { held: null, sleepUntil: 0 });
  h.resim[0].as = true;
  assert.ok(sumOf(p, "zevk") > taste, "a picture of one's own hangs there");
  h.resim.push({ ...h.resim[0], as: undefined, q: 0.8 });
  const n = by(w, "cansu");
  n.rel.player = 20;
  hobiSay(w, n, "hob:resim");
  assert.ok(n.rel.player! > 24);
  // from the balcony to the pan
  w.tick = (60 * DAY + hm(12) - 300) * TPM;
  ek(w, 0, "feslegen");
  h.saksi[0]!.m -= 30 * DAY;
  topla(w, 0);
  assert.equal(h.f["h:feslegen"], 3);
  mutfakOf(w).bil.push("pizza");
  Object.assign(p, { hunger: 60, energy: 90 });
  p.inv.erzak = 6;
  assert.equal(pisirWhy(w, "pizza"), "");
  pisir(w, "pizza", 0.8);
  assert.equal(h.f["h:feslegen"], 2);
  Object.assign(p, { held: null, sleepUntil: 0 });
  p.career.at = null;
  // out in the street
  h.k.muzik = { lv: 3, xp: 200, m: 0, n: 0 };
  Object.assign(p, { x: 30.5, y: 15.5, energy: 90 });
  w.npcs.slice(0, 6).forEach((q, i) => Object.assign(q, { x: 31 + i * 0.4, y: 16, hidden: null }));
  w.weather = { kind: "clear", from: 0, to: 0 };
  const name = p.stats.taninirlik,
    cash = p.money;
  sokakCal(w, 0.9);
  assert.ok(p.money > cash - 38 && p.stats.taninirlik > name);
  h.f.belge = 1;
  assert.ok(belgePay(w) >= 1);
  hobiMinute(w, minuteOf(w) - (minuteOf(w) % 5));
});
test("what one wants: a better day when it comes about, something of oneself for good at the end, and an evening the character spends by itself", () => {
  const w = calm(),
    p = w.player,
    h = hevesOf(w);
  w.tick = (40 * DAY + hm(12) - 300) * TPM;
  h.next = 1e12;
  h.l = [{ id: "cay", son: 99, b: p.done.treat ?? 0, n: 1 }];
  p.done.treat = (p.done.treat ?? 0) + 1;
  p.stats.moral = 50;
  hevesMinute(w, minuteOf(w), () => undefined);
  assert.ok(p.stats.moral > 53 && p.duygu!.l.some((q) => q[1] === "istek"));
  h.amac = { id: "sakin", m: 0, st: 3 };
  const will = p.rpg.attr.irade;
  p.career.at = { k: "hal", id: "amac:sakin", m: minuteOf(w), what: "adim", step: 0 };
  momentAct(w, "0");
  assert.ok(p.rpg.attr.irade > will && h.bitti.includes("sakin"));
  // whoever cooks by the routine gets better at it
  assert.ok(kendince(w).length > 5 && mutfakOf(w).xp > 0);
});

test("a body: a fist, a run, a doorway, an interview, a file at the station and a mother", () => {
  const w = calm(),
    p = w.player,
    tod = (h: number): void => void (w.tick = ((dayOf(minuteOf(w)) + 1) * 1440 + h * 60 - 300) * TPM);
  tod(18);
  startFight(w, { name: "Biri", skill: 4 }, "darp", false);
  const weak = moveChance(w, "vur")!;
  w.fight = null;
  govdeOf(w).uye = 1e12;
  const before = { guc: p.stats.guc, tire: tireRate(p, false), beden: p.rpg.axp.beden, moral: p.duygu?.l.length ?? 0, dirt: p.closet.kir };
  for (let i = 0; i < 30; i++) {
    tod(18);
    Object.assign(p, { energy: 95, hunger: 10, held: null, sleepUntil: 0 });
    govdeOf(w).prog = i % 2 ? "kosu" : "kuvvet";
    govdeOf(w).gun = [];
    govdeOf(w).sakat = 0;
    idman(w, null);
  }
  assert.ok(p.stats.guc > before.guc + 10 && tireRate(p, false) < before.tire && p.closet.kir > before.dirt && (p.duygu?.l.length ?? 0) >= before.moral);
  startFight(w, { name: "Biri", skill: 4 }, "darp", false);
  assert.ok(moveChance(w, "vur")! > weak, "a blow lands more often");
  w.fight = null;
  // whoever has the wind for it is lost sight of sooner
  const chased = duckOdds(w);
  govdeOf(w).kon = 0;
  assert.ok(duckOdds(w) < chased);
  // a line on a neck is remembered by whoever saw it, and read across a desk
  Object.assign(p, { held: null, sleepUntil: 0, money: 900 });
  salonPress(w, "yaz:capa:boyun");
  assert.ok((p.look.ek ?? 0) > 0 && p.held === "dovme");
  p.law.charges.push({ k: "darp", m: minuteOf(w), proof: 0.4, iz: { dov: 1 } } as never);
  assert.ok(taniRate(w) > 0.3);
  if (p.family) {
    for (const k of p.family.kin) if (k.id === "anne") k.alive = true;
    Object.assign(p, { held: null, sleepUntil: 0 });
    p.career.at = null;
    w.tick += 3 * 1440 * TPM;
    tod(19);
    for (let i = 0; i < 3; i++, w.tick += 5 * TPM) govdeMinute(w, minuteOf(w), () => undefined); // a word from the gym may come first
    assert.equal(p.phone.msgs.at(-1)?.from, "anne", JSON.stringify([p.phone.msgs.at(-1), govdeOf(w).f]));
  }
});
test("an evening: two people, a diary, a purse, a mood, somebody's heart and what is said of it next week", () => {
  const w = calm(),
    p = w.player,
    n = by(w, "elif");
  Object.assign(p.love, { who: "elif", stage: 2, huzur: 50 });
  n.rel.player = 60;
  p.career.next = p.phone.plan = 1e12;
  const o = gelecek(w).find((q) => q.k === "sinema")!;
  assert.ok(davetSans(w, n, o) > 0.8);
  for (let i = 0; i < 9 && !geziOf(w).plan; i++) {
    delete geziOf(w).f["d:elif"];
    davet(w, n, o);
  }
  assert.ok(agenda(w).some((q) => q.m === o.m));
  w.tick = (o.m - 300) * TPM;
  const d = kapi(o);
  Object.assign(p, { x: d.x, y: d.y, money: 200 });
  Object.assign(n, { hidden: null, x: d.x + 1, y: d.y });
  const cash = purse(w),
    rel = n.rel.player;
  aksDo(w);
  assert.ok(purse(w) < cash);
  geziOf(w).plan!.adim = 2;
  sor(w, "gez:cikis", "gezi", true);
  momentAct(w, "0");
  assert.ok(n.rel.player! > rel && p.love.huzur > 50 && !n.hidden);
  assert.ok(p.duygu?.l.length, "and something is felt of it");
  const other = by(w, "riza");
  other.rel.player = 10;
  assert.ok(geziOptions(w, other).some((q) => q.id.startsWith("gez:film:")), "it is talked of");
});
test("a library and a gift: a skill, a stove, a good name; a heart, a birthday and what one knows of somebody", () => {
  const w = calm(),
    p = w.player;
  const read = (id: string): void => {
    geziOf(w).kitap = [{ id, by: 1e6, n: RAF.find((k) => k[0] === id)![3] - 1 }];
    Object.assign(p, { held: null, sleepUntil: 0, energy: 90 });
    w.tick += 1440 * TPM;
    kutupPress(w, `oku:${id}`);
  };
  const sicil = p.fin.sicil,
    nufuz = p.stats.nufuz;
  read("borc");
  read("mahalle");
  assert.ok((p.fin.sicil > sicil || sicil >= 100) && p.stats.nufuz > nufuz);
  const n = by(w, "riza"),
    right = ARMAGAN.find((q) => q[4].some((t) => zevkler(n).iyi.includes(t)))!;
  n.rel.player = 10;
  geziOf(w).paket = [{ id: right[0], m: 0 }];
  const moral = p.stats.moral;
  ver(w, n, right[0]);
  assert.ok(n.rel.player! >= 20 && p.stats.moral > moral && geziOf(w).bilir.riza.length > 0);
});
test("hands against hands, a sheet of paper and a floor: a name in the street, somebody's pocket, a licence, a crowd that looks", () => {
  const w = calm(),
    p = w.player,
    racon = p.law.racon;
  Object.assign(p, { money: 400, energy: 95 });
  const nuri = by(w, "nuri");
  nuri.money = 100;
  const rel = nuri.rel.player ?? 0;
  bilekGures(w, 0.95);
  assert.ok(p.law.racon > racon && nuri.money < 100 && nuri.rel.player! > rel);
  poligonAt(w, 0.9);
  assert.ok(p.held === "poligon" && ringOf(w).nisan === 54);
  Object.assign(p, { held: null, sleepUntil: 0, energy: 95 });
  p.un = undefined as never;
  const fame = p.stats.taninirlik;
  dansEt(w, 0.95);
  assert.ok(p.stats.taninirlik > fame && p.energy < 90);
  let night = dayOf(minuteOf(w));
  while (!geceGunu(night)) night++;
  w.tick = ((night - 2) * 1440 + 12 * 60 - 300) * TPM;
  ringOf(w).galip = 1;
  assert.ok(agenda(w).some((q) => dayOf(q.m) === night && q.id === "aks:ring"));
});
test("a cellar, a hoop and a road: a neighbour's pocket and heart, a mind, a school, an interview; a breath; a name, a car, a file and a fear", () => {
  const w = calm(5, 60, hm(19)),
    p = w.player,
    emre = by(w, "emre");
  emre.money = 50;
  emre.rel.player = 5;
  const learnt = JSON.stringify(p.rpg);
  bilardoOyna(w, 1);
  assert.ok(emre.money < 50 && emre.rel.player > 5 && p.duygu?.l.some((q) => q[1] === "kazandin"));
  assert.notEqual(JSON.stringify(p.rpg), learnt, "angles are learnt in the head");
  // four computers: a sheet for whoever is asked why one should be taken, an hour for whoever has something to hand in
  Object.assign(p, { held: null, sleepUntil: 0 });
  assert.equal(cvPay(w), 0);
  net(w, "is");
  assert.ok(cvPay(w) > 0);
  Object.assign(p, { held: null, sleepUntil: 0 });
  p.school.at = { dal: "isletme", steps: 2, read: -1 } as never;
  net(w, "odev");
  assert.ok((p.school.at as unknown as { steps: number }).steps > 2 && p.held === "kitap");
  // ten throws are a run's worth of breath, and a clean shirt less
  Object.assign(p, { held: null, sleepUntil: 0, energy: 90, x: 93.5, y: 15.5 });
  w.tick = (62 * DAY + hm(12) - 300) * TPM;
  p.stats.saglik = 90;
  govdeOf(w);
  const breath = p.govde!.kon,
    shirt = p.closet.kir;
  potaPress(w, "teke:1");
  assert.ok(p.govde!.kon > breath && p.closet.kir > shirt);
  // and what a wheel is good for at that hour
  Object.assign(p, { held: null, sleepUntil: 0, energy: 90, money: 900 });
  p.cars = [makeWheels(w, "araba", p.x + 1, p.y, "own", { tax: 1e9 })];
  const racon = p.law.racon,
    tin = p.cars[0].cond;
  yarisYap(w, 0.1);
  assert.ok(p.law.racon > racon && p.cars[0].cond < tin - 20 && p.stats.saglik < 90 && (hevesOf(w).kork.direksiyon?.g ?? 0) > 0, "a wing, a rib and a wheel one does not like to hold");
});
test("water, lamps and snow: arms, a hook, a face; a child and a marriage; four neighbours round a man with a carrot", () => {
  const w = calm(5, 85, hm(12)), // the twelfth of July
    p = w.player;
  for (let i = 0; i < 12 && suPress(w, "kulac:1") === "Bugün olmaz."; i++) w.tick += DAY * TPM;
  assert.ok(p.done.yuzdu === 25 && p.held === "deniz", "a calm day comes");
  Object.assign(p, { held: null, sleepUntil: 0, energy: 90 });
  assert.equal(disBench(w, "deniz", "kulac")!.zor, 1, "the next one lies further out");
  // too long in the sun with a fresh line on one's arm: it is the same back that goes to work tomorrow
  p.done.denizDay = -1;
  p.govde = { ...govdeOf(w), dovme: [{ id: "karga", yer: "kol", m: 0, iyi: 0 }] } as never;
  const blood = p.stats.saglik;
  for (let i = 0; i < 2; i++) {
    w.tick = (dayOf(minuteOf(w)) * DAY + hm(12) + i * 60 - 300) * TPM;
    Object.assign(p, { held: null, sleepUntil: 0 });
    suPress(w, "havlu");
  }
  assert.ok(disOf(w).f.yanik > minuteOf(w) && p.stats.saglik < blood);
  // two weeks of lamps
  w.tick = (100 * DAY + hm(20) - 300) * TPM;
  Object.assign(p, { held: null, sleepUntil: 0, money: 200 });
  p.love.kids = [makeKid(w, minuteOf(w) - 8 * 365 * DAY, "elif", "Ada")];
  Object.assign(p.love, { who: "elif", stage: 4, huzur: 40 });
  Object.assign(by(w, "elif"), { hidden: null, x: p.x + 1, y: p.y });
  const joy = p.love.kids[0].nese;
  lunaPress(w, "cocuk", () => assert.fail("nothing is asked of a child"));
  lunaPress(w, "donme", () => undefined);
  assert.ok(p.love.kids[0].nese > joy && p.love.huzur > 40);
  // and in January
  w.tick = (272 * DAY + hm(13) - 300) * TPM;
  Object.assign(p, { held: null, sleepUntil: 0, energy: 90 });
  const near = ["riza", "hatice"].map((id) => by(w, id));
  for (const [i, n] of near.entries()) Object.assign(n, { hidden: null, x: p.x + 1 + i, y: p.y });
  const hearts = near.map((n) => n.rel.player ?? 0),
    name = p.stats.itibar;
  karPress(w, "adam", () => undefined);
  assert.ok(near.every((n, i) => (n.rel.player ?? 0) > hearts[i]) && p.stats.itibar > name);
});

test("small work at both ends of a day: arms and a will, eight neighbours, a shirt, one's legs, a sweeper", () => {
  const w = calm(5, 85, hm(5, 10)),
    p = w.player,
    was = { itibar: p.stats.itibar, xp: p.rpg.xp, money: p.money };
  destePress(w, "al:0");
  const door = kapilar(0)[0],
    who = w.npcs.filter((n) => n.home === "bakkal" || n.home === "lokanta").map((n) => ({ n, rel: n.rel.player ?? 0 }));
  assert.ok(door.name && p.phone.gig?.kind === "gazete");
  for (let i = 0; i < 8 && p.phone.gig; i++) {
    w.tick += 7 * TPM;
    kapiya(w, () => undefined);
  }
  assert.ok(p.money > was.money && p.stats.itibar > was.itibar, "paid, and spoken of");
  assert.ok(who.some((q) => (q.n.rel.player ?? 0) > q.rel), "whoever finds a paper on the mat knows who brought it");
  // of an evening the other end of it: heavier with every lid, dirtier with every lid, and the street is cleaner for it
  w.tick = (86 * DAY + hm(19) - 300) * TPM;
  Object.assign(p, { held: null, sleepUntil: 0, energy: 90 });
  cekPress(w, "al");
  const shirt = p.closet.kir,
    legs = cekHiz(w),
    sweeper = by(w, "mahmut").rel.player ?? 0;
  for (let i = 0; i < 10; i++) {
    copBak(w, i, () => undefined);
    Object.assign(p, { held: null, sleepUntil: 0 });
  }
  assert.ok(p.closet.kir > shirt + 20 && cekHiz(w) < legs);
  p.sok!.cek!.kg.kagit = 40;
  cekPress(w, "tart");
  assert.ok((by(w, "mahmut").rel.player ?? 0) > sweeper, "somebody finds ten empty bins in the morning");
});

test("what happens by itself: a name, a heart, a file, a fear, a stove's smell, a shirt; and what a card in the pocket is worth the next time", () => {
  const w = calm(6, 85, hm(14)),
    p = w.player,
    at = (id: string, way: number, ok = true): string => {
      basla(w, olayDef(id)!, [p.x + 1.5, p.y]);
      Object.assign(p, { held: null, sleepUntil: 0 });
      return olayAct(w, { k: "dis", id: `olay:${id}:0`, m: minuteOf(w), what: "sokak", step: 0 }, way, ok);
    },
    odds = kalpSans(w),
    name = p.stats.itibar,
    songul = by(w, "baris").rel.player ?? 0;
  at("kurye", 0);
  assert.ok(p.stats.itibar > name && (by(w, "baris").rel.player ?? 0) > songul, "whose friend that was");
  assert.ok(bilgi(w) >= 1 && kalpSans(w) > odds, "whoever has seen it once does it better");
  assert.ok(p.duygu!.l.some((q) => q[1] === "yetistin"), "it is felt");
  // half of what was in the bag: money, and a line in a file
  const file = p.law.charges.length,
    purse = p.money;
  at("kapkac", 2);
  assert.ok(p.money >= purse + 70 && p.law.charges.length === file + 1);
  // a cold shower in July, and what it does to a shirt
  const kir = (p.closet.kir = 50);
  for (const [i, x] of olayDef("boru")!.adim[0].ways.entries()) if (/!islak/.test(x[3])) at("boru", i);
  assert.ok(p.closet.kir < kir, "washed");
  // somebody comes to the door for it, days later
  sokOf(w).next = 1e6;
  const due = p.sok!.dost[0].m;
  let came = "";
  const b = SPOTS[homeSpots(homeOfTier(p.home.tier)).bed];
  Object.assign(p, { held: null, sleepUntil: 0, x: b.x, y: b.y });
  p.career.at = null;
  for (let m = due - 10; m < due + 700 && !came; m += 5) {
    w.tick = (m - 300) * TPM;
    olayMinute(w, m, (id) => void (came = id));
  }
  assert.match(came, /^dost:/);
});

test("a journey: a marriage, a child, a mother, pots, a line to hang out, a booklet; and one's shoes have not been here for a week", () => {
  const w = calm(7, 85, hm(8)),
    p = w.player,
    y = yolOf(w);
  p.love.kids = [makeKid(w, minuteOf(w) - 8 * 365 * DAY, "elif", "Ada")];
  Object.assign(p.love, { who: "elif", stage: 4, huzur: 40 });
  p.love.kids[0].nese = 40;
  y.soz = { yer: "kas", kim: ["elif", "cocuk:0"], ne: "otobus", m: minuteOf(w) + 5, tl: 900 };
  const at = (id: string, way = 0): string => yolAct(w, { k: "dis", id, m: minuteOf(w), what: "yol", step: 0 }, way, true);
  at("yol:anahtar", 9); // under the mat
  assert.ok(p.held === "uzak" && by(w, "elif").hidden === "away", "she has gone as well");
  const love = p.love.huzur,
    joy = p.love.kids[0].nese;
  at("yol:cocukla");
  at("yol:oda");
  assert.ok(p.love.huzur !== love, "a week for two is a week for two");
  assert.ok(p.love.kids[0].nese > joy);
  const mum = p.family!.kin.find((k) => k.id === "anne")!;
  at("yol:kart", 0);
  assert.ok(y.posta.length === 1 && y.posta[0].kim === "kin:anne" && mum.alive);
  unOf(w);
  w.tick = (p.sleepUntil - 300) * TPM;
  Object.assign(p, { held: null, sleepUntil: 0 });
  yolOver(w);
  assert.equal(p.un!.olay.yol, minuteOf(w), "something to hang on the line");
  assert.ok(p.done.yol === 1 && y.gitti.kas && w.talk.list.some((r) => /Kaş/.test(r.text)), "and to be told about");
});

test("the calendar: tin, glass and pots; a wage, a till, a lesson, a club, a cup and a ticket; somebody's cough; a bag that is opened for everybody", () => {
  const on = (iso: string, tod: number): World => {
      const w = calm(8, gunNo(iso), tod);
      donemOf(w);
      return w;
    },
    ask = (w: World) => (id: string, what: string, own = false): void => sorDis(w, id, what, own),
    pass = (w: World, minutes: number): void => {
      for (let i = 0; i < minutes; i++) {
        w.tick += TPM;
        donemMinute(w, minuteOf(w), ask(w));
      }
    };
  // ---- ice on what one owns
  let w = on("2017-07-27", hm(17, 30)),
    p = w.player;
  p.cars.push({ ...makeWheels(w, "araba", 60, 11.6, "own", { tax: 1e12 }), id: 1, cond: 80 });
  p.props = ["a", "b", "c", "d", "e", "f", "g", "h"].map((id) => ({ id, kind: "daire", label: id, base: 1, paid: 1, let: false }) as World["player"]["props"][number]);
  hobiOf(w).saksi = [{ id: "domates", m: minuteOf(w), su: minuteOf(w), kuru: 0 }, null];
  pass(w, 8);
  assert.equal(p.career.at?.id, "donem:dolu");
  momentAct(w, "2");
  assert.ok(p.cars[0].cond < 70, `${p.cars[0].cond}`);
  assert.ok(p.props.some((q) => q.faults?.some((x) => x.k === "cam")), JSON.stringify(p.props.map((q) => q.faults)));
  assert.ok(hobiOf(w).saksi[0]!.kuru > 0, JSON.stringify(hobiOf(w).saksi));
  // ---- fifteen seconds are felt, and a bag by the door is everybody's
  w = on("2019-09-26", hm(13, 50));
  p = w.player;
  donemOf(w).canta = ["su", "duduk", "fener", "pil", "ilk", "battaniye", "biskuvi", "evrak"];
  pass(w, 6);
  momentAct(w, "0");
  assert.ok(p.duygu!.l.some((q) => q[1] === "yersallandi"), "it stays in the legs");
  assert.match(ring(w, "nuri"), /Hat yok/, "and in the telephone");
  const all = (): number => w.npcs.reduce((s, n) => s + (n.rel.player ?? 0), 0),
    before = all();
  sorDis(w, "donem:meydan", "donem");
  momentAct(w, "0");
  assert.ok(all() > before + 20 && donemOf(w).canta.length === 5);
  // ---- the week the paper was hung up: whatever had been agreed on
  w = on("2020-03-18", hm(11));
  p = w.player;
  const day = dayOf(minuteOf(w)),
    purse = p.fin.bank;
  p.gezi = { ...geziOf(w), plan: { k: "sinema", id: "vapur", m: (day + 2) * DAY + hm(20, 30), who: "elif", st: "soz", adim: 0 } };
  yolOf(w).soz = { yer: "agva", kim: [], ne: "otobus", m: (day + 3) * DAY + hm(8), tl: 320 };
  disOf(w).tur = { id: "tavla", n: 1, m: (day + 1) * DAY + hm(20), el: ["a", "b", "c"] };
  p.mah = emptyQuarter();
  p.mah.kulup = { [KULUPLER[0].id]: { m: 0, n: 9, kaci: 0, bag: 40, son: -1, had: [] } };
  const heart = by(w, "elif").rel.player ?? 0;
  pass(w, 12);
  assert.ok(!p.gezi.plan && !p.yol!.soz && !p.dis!.tur && p.fin.bank > purse + 319, "what was paid comes back");
  assert.equal(by(w, "elif").rel.player ?? 0, heart, "and nobody is blamed for it");
  assert.match(partyWhy(w), /genelge/);
  assert.equal(clubCall(w), null);
  const k = KULUPLER[0],
    evening = day + ((k.gun - dowOf(day * DAY) + 7) % 7);
  w.tick = (evening * DAY + hm(23, 30) - 300) * TPM;
  clubMinute(w, p.mah, minuteOf(w));
  assert.ok(p.mah.kulup[k.id].bag > 40 && !p.mah.kulup[k.id].kaci, "it has met on a screen");
  assert.ok(maasPayi(minuteOf(w), true) < 0.7 && musteriPayi(evening * DAY + 720, true) < 0.5, "a wage and a till know of it");
  assert.match(serviceAct(w, "hamam", "kese", 0), /özledik|Kapı kilitli|ışık yanıyor/i);
  // ---- a lesson at one's own table
  w = on("2020-03-18", hm(9));
  p = w.player;
  assert.match(enrolled(w), /ekranda/);
  // ---- a cough: one's own, and whoever stood near it
  w = on("2020-11-12", hm(15));
  p = w.player;
  by(w, "nuri").hidden = null;
  sorDis(w, "donem:hasta", "donem", true);
  const good = p.stats.maneviyat;
  momentAct(w, "2");
  assert.ok((p.body.flu ?? 0) > minuteOf(w) && w.npcs.some((n) => (n.flu ?? 0) > minuteOf(w)) && p.stats.maneviyat < good - 5);
  void [atHome, yerOf];
});
/** At a school in the middle of a term, a quarter of an hour before a lesson: where that lesson is. */
function enrolled(w: World): string {
  const p = w.player,
    m = minuteOf(w);
  p.school.at = { id: "saglik", since: m - 30 * DAY, exam: m + 60 * DAY, steps: 2, day: -1, read: -1, paid: 1e9, frozen: 0, burs: false, pals: [] } as unknown as World["player"]["school"]["at"];
  for (let t = m; t < m + 7 * DAY; t += 10) {
    w.tick = (t - 300) * TPM;
    const c = schoolCall(w);
    if (c) return `${c.name} · ${c.label}`;
  }
  return "";
}

test("what is owed: a record at the bank, a purse next door, a flat with one more in it, a fridge that is looked into, a drawer with a sheet of paper", () => {
  const say = (w: World, id: string, way: string): string => {
    w.player.career.at = { k: "dis", id: `vefa:${id}`, m: minuteOf(w), what: "vefa", step: 0, score: 1 };
    const said = momentAct(w, way);
    Object.assign(w.player, { held: null, sleepUntil: 0 });
    return said;
  };
  // ---- a name under a loan: the other one has money now, one is thanked, and the bank has a second number
  let w = calm(5, 60),
    p = w.player;
  const n = by(w, "elif"),
    had = n.money,
    fond = n.rel.player ?? 0;
  say(w, "kefil:elif:0", "1");
  assert.ok(n.money > had + 1900 && (n.rel.player ?? 0) > fond + 10);
  n.money = 0;
  const rec = p.fin.sicil;
  for (let d = 90; d < 460 && !p.vefa!.kefil!.gec; d += 30) {
    w.tick = (d * DAY + hm(10) - 300) * TPM;
    vefaMinute(w, minuteOf(w));
    if (!p.vefa!.kefil) break;
  }
  if (p.vefa!.kefil) {
    say(w, "gec", "2");
    assert.ok(p.fin.sicil < rec, "waiting costs one's own record");
  }
  // ---- somebody signs for one: what can be borrowed; and what is not paid is owed to them, on the telephone
  w = calm(5, 63);
  p = w.player;
  const alone = loanLimit(w);
  vefaOf(w).kefilim = { id: "riza", m: minuteOf(w) };
  assert.ok(loanLimit(w) > alone * 1.4);
  p.fin.loan = { principal: 2000, rate: 0.0139, months: 12, paid: 1, instalment: 182, nextDue: minuteOf(w) + 40 * DAY, missed: 1 };
  w.tick = (64 * DAY + hm(10) - 300) * TPM;
  vefaMinute(w, minuteOf(w));
  assert.ok(p.phone.ious.some((q) => q.who === "riza" && q.v < 0) && !p.fin.loan.missed);
  // ---- six notes: a thing on its way up the stairs, a day in the diary, a debt when all is counted
  w = calm(5, 63, hm(11));
  p = w.player;
  p.stats.itibar = 50;
  const k = Object.keys(FURN).find((q) => FURN[q].price >= 280)!,
    purse = [p.money, p.fin.bank];
  assert.match(serviceAct(w, "mobilya", `senet:${k}`, 0), /Altı senet/);
  assert.deepEqual([p.money, p.fin.bank], purse);
  assert.ok(p.house.orders.some((o) => o.k === k) && agenda(w).some((q) => /Senet günü/.test(q.title)) && estateOf(w).owed > 280);
  // ---- a mother who moves in: she is at home by day, a night is shorter, and a marriage is one room smaller
  w = calm(5, 400);
  p = w.player;
  vefaOf(w).bakim = { id: "anne", how: "", m: minuteOf(w), next: 1e12, had: [] };
  Object.assign(p.family!.kin.find((q) => q.id === "anne")!, { alive: true, age: 74, sag: 50 });
  Object.assign(p.love, { who: "nuri", stage: 4, since: 0, huzur: 70 });
  assert.ok(!present(w).includes("anne"));
  say(w, "dustu", "0");
  assert.ok(present(w).includes("anne"));
  const [e, h, s] = [p.energy, p.love.huzur, p.family!.kin.find((q) => q.id === "anne")!.sag];
  w.tick = (401 * DAY + hm(7) - 300) * TPM;
  vefaMinute(w, minuteOf(w));
  assert.ok(p.energy < e && p.love.huzur < h && p.family!.kin.find((q) => q.id === "anne")!.sag > s);
  // ---- two people with a notebook: what is in the fridge and what is on the floor are what they write down
  w = calm(5, 63);
  p = w.player;
  p.house.dirt = 90;
  p.inv.erzak = 0;
  const poor = evNotu(w).n;
  p.house.dirt = 0;
  p.inv.erzak = 5;
  assert.ok(evNotu(w).n >= poor + 1);
  p.law.sabika = 1;
  assert.match(yuvaWhy(w), /sabıka/, "and a record is looked up");
  // ---- a sheet of paper in a drawer: what each of them gets, and what whoever is left out thinks of it
  w = calm(5, 63);
  p = w.player;
  p.fin.bank = 50000;
  p.love.kids = ["Ece", "Kaan"].map((name, i) => Object.assign(makeKid(w, minuteOf(w) - (22 + i) * 365 * DAY, "", name), { next: 1e12, care: "", rel: 80 }));
  const even = shareOf(w, "satilsin", estateOf(w), false, 0).share;
  serviceAct(w, "muhtar", "vasiyet:yaz", 0);
  serviceAct(w, "muhtar", "vasiyet:ev:0", 0);
  assert.ok(shareOf(w, "satilsin", estateOf(w), false, 0).share > even * 1.4 && p.love.kids[1].rel < 80);
});

test("a second shelf, a road and a yard: each of them is felt somewhere else at least twice", () => {
  // ---- a story in print: money, a name in the quarter, something to be proud of
  let w = calm(5, 63, hm(20)),
    p = w.player,
    z = zanOf(w);
  z.oyku = [{ ad: "Fazla Tabak", ton: "t", c: [6, 7, 8, 6, 7], q: 1, m: 0, st: "zarf", gel: 64 * DAY + hm(11) }];
  let had = [p.fin.bank, p.stats.taninirlik, p.stats.itibar];
  w.tick = (64 * DAY + hm(11) - 300) * TPM;
  zanMinute(w, minuteOf(w));
  assert.equal(z.oyku[0].st, "kabul");
  assert.ok(p.fin.bank > had[0] && p.stats.taninirlik > had[1] && p.stats.itibar > had[2]);
  // ---- what was knitted: a wardrobe that keeps one warmer, a neighbour who says so in January
  w = calm(5, 270, hm(12));
  p = w.player;
  z = zanOf(w);
  Object.assign(p, { x: 10.5, y: 5.5 });
  z.orulen = [{ id: "kazak", q: 0.8 }];
  p.closet.on.ust = p.closet.has.find((g) => g.k === "tisort")?.id ?? p.closet.on.ust;
  const cold = airs(p).sicak;
  serviceAct(w, "zanaat", "giy:0", 0);
  assert.ok(airs(p).sicak > cold, "wool");
  // ---- a pantry: an evening and money in August, three pots that turn out better, and one meal less to buy in January
  w = calm(5, 500, hm(11));
  p = w.player;
  Object.assign(p, { x: 10.5, y: 5.5, energy: 90 });
  had = [p.money + p.fin.bank, p.energy];
  serviceAct(w, "mutfak", "kur:salca", 0);
  assert.ok(p.money + p.fin.bank < had[0] && p.energy < had[1] && p.held === "mutfak");
  Object.assign(p, { held: null, sleepUntil: 0 });
  serviceAct(w, "mutfak", "kac:0", 0);
  assert.equal(p.mutfak!.f.salca, 3);
  // ---- a camera in a box: a letter, a purse, and a car that cannot be sold; two years later a policeman at the window
  w = calm(5, 63);
  p = w.player;
  const c = makeWheels(w, "araba", 60, 11.4, "own", { cond: 80, tax: minuteOf(w) + 400 * DAY, mua: minuteOf(w) - 1 });
  p.cars = [c];
  trafikOf(w).ceza.push({ id: 1, ne: "hiz", yer: 0, c: c.id, arac: "x", kira: 0, m: 0, tl: 206, son: minuteOf(w) + DAY });
  assert.ok(faults(w, c).includes("muayene") && advertise(w, c.id, 1) === KUTU.noter);
  // ---- a table in the yard: lungs, a shirt, a neighbour, and the sky
  w = calm(5, 63, hm(15));
  p = w.player;
  w.weather = { kind: "clear", from: 0, to: 0 };
  p.money = 60;
  govdeOf(w);
  had = [p.govde!.kon, p.closet.kir, w.npcs.find((n) => n.id === "elif")!.rel.player ?? 0, p.energy];
  tenisOyna(w, "tenis", 0.7);
  assert.ok(p.govde!.kon > had[0] && p.closet.kir > had[1] && w.npcs.find((n) => n.id === "elif")!.rel.player! > had[2] && p.energy < had[3]);
  // ---- whoever can play something sings better; whoever is sung at has heard it
  w = calm(5, 63);
  p = w.player;
  const plain = karaokeSans(w);
  p.hobi = { k: { muzik: { lv: 3, xp: 0, m: 0, n: 0 } }, saksi: [null, null, null, null], resim: [], sarki: [], kurs: null, f: {} };
  assert.ok(karaokeSans(w) > plain + 0.2);
});

test("twelve out of books and a notebook: a fever, a purse, a night at the door, a mouth, a wall; a rent, a promise, a booklet, a boss, a file; a mind, and 97.7", () => {
  const all = (w: World): void => {
      edebOf(w).from = -60;
      for (const id of EDEBIYAT) if (!w.npcs.some((n) => n.id === id)) yerles(w, id);
      for (const n of w.npcs) Object.assign(n, { hidden: n.home, path: [], pi: 0, goal: null });
    },
    home = (w: World): void => {
      const b = SPOTS[homeSpots(homeOfTier(w.player.home.tier)).bed];
      Object.assign(w.player, { x: b.x, y: b.y, held: null, sleepUntil: 0 });
    },
    say = (w: World, id: string, way: string): string => {
      w.player.career.at = { k: "dis", id: `cakis:${id}`, m: minuteOf(w), what: "cakis", step: 0, score: 1 };
      const said = momentAct(w, way);
      Object.assign(w.player, { held: null, sleepUntil: 0 });
      return said;
    };
  // ---- a friend with a bag comes up when one has a fever, and it is over sooner
  let w = calm(5, 63, hm(19)),
    p = w.player;
  all(w);
  home(w);
  edebOf(w).f.sus = 0;
  by(w, "vedat").rel.player = 55;
  p.body.flu = minuteOf(w) + 5 * DAY;
  const ill = p.body.flu;
  while (minuteOf(w) % 5) w.tick++;
  edebMinute(w, minuteOf(w));
  assert.ok(p.body.flu! < ill - 2 * DAY, "half as long");
  // ---- whoever sees everything finds half of what has been carried off
  by(w, "sahin").rel.player = 55;
  const purse = p.money + p.fin.bank;
  soyuldu(w, 400);
  assert.equal(Math.round(p.money + p.fin.bank - purse), 200);
  // ---- what one of them did is in other people's mouths in three days, and in somebody's memory for good
  w = calm(7, 63);
  p = w.player;
  all(w);
  w.player.career.at = { k: "dis", id: "edeb:sahin:iz", m: minuteOf(w), what: "edeb", step: 0, score: 1 };
  const ways = momentView(w)!.ways;
  momentAct(w, ways[0].id);
  if (p.career.at) momentAct(w, momentView(w)!.ways[0].id);
  Object.assign(p, { held: null, sleepUntil: 0 });
  assert.ok(w.talk.list.some((r) => r.k.startsWith("edeb:sahin")) && (by(w, "sahin").mem ?? []).length > 0);
  // ---- an evening by the wireless rests one as an evening with somebody does
  w = calm(5, 63, hm(23));
  p = w.player;
  all(w);
  home(w);
  p.stats.moral = 40;
  delete p.done.restDay;
  serviceAct(w, "radyo", "dinle", 0);
  assert.ok(p.stats.moral > 43 && p.done.restDay === dayOf(minuteOf(w)));
  // ---- two things at one hour: the first of the month, the seat beside somebody, what is in the diary
  w = calm(5, 74, hm(19));
  p = w.player;
  const due = 74 * DAY + hm(20);
  p.home = { ...p.home, kind: "kira", rent: 300, prop: null };
  p.rent = { ...p.rent, due, owed: 0 };
  geziOf(w).plan = { k: "sinema", id: "vapur", m: due + 30, who: "elif", st: "soz", adim: 0 };
  assert.ok(agenda(w).some((q) => /vapur|Vapur|Köşk|sinema|film/i.test(q.title + q.note)));
  say(w, "kira:sukran", "0");
  assert.ok(!p.gezi!.plan && p.rent.due > due + 20 * DAY && (p.done.rent ?? 0) === 1, "paid, and nobody is waiting any more");
  // ---- a shift, a boss and a temper; a file; a chord; a picture off the wall; a paper in the post
  w = calm(5, 63);
  p = w.player;
  hire(w, postOf("lokanta"), 0, false);
  const note = p.career.job!.note;
  say(w, "ofke", "1");
  assert.ok(p.career.job!.note < note);
  const heat = p.law.heat;
  say(w, "dursun:faceless", "1");
  assert.ok(p.law.heat > heat + 8);
  say(w, "tabure:ozan", "0");
  assert.ok((p.hobi?.k.muzik?.xp ?? 0) > 0);
  p.yol = { at: null, soz: null, pas: 0, vize: 0, bas: { k: "pasaport", m: 70 * DAY, ok: 1 }, gitti: {}, posta: [], f: {} };
  say(w, "sira", "1");
  assert.equal(p.yol.bas!.m, 71 * DAY);
  // ---- fifteen sentences: twelve lira, a mind, somebody's good opinion, a day in which one has sat down
  w = calm(5, 63);
  p = w.player;
  all(w);
  by(w, "nurettin").rel.player = 20;
  const cash = p.money + p.fin.bank;
  conkSay(w, by(w, "nurettin"), "al");
  assert.equal(Math.round(cash - p.money - p.fin.bank), 12);
  const [xp, nur] = [p.rpg.axp.zihin, by(w, "nurettin").rel.player ?? 0];
  say(w, "conk:icerde", "0");
  assert.ok(p.rpg.axp.zihin !== xp && by(w, "nurettin").rel.player! > nur && p.done.conk === 1);
});

test("the first sale moves local money, a neighbour's opinion and the keeper's name even from another quarter", async () => {
  await semtiGetir("kadikoy");
  const w = calm(11, 0, hm(11)), p = w.player;
  p.fin.bank = 70000;
  p.rpg.attr.zihin = 7;
  assert.ok(serviceAct(w, "yer:selvi", "ac:bakkal", 0));
  w.tick += DAY * TPM;
  gec(w, "kadikoy");
  const desk = subeYeri("kadikoy")!;
  Object.assign(p, { x: desk.x, y: desk.y });
  assert.match(serviceAct(w, "sube:nezih", "ac:nezih:evet", 0), /Nezih/);
  const b = subeOf(w, "kadikoy")!;
  gec(w, "daramcik");
  const ad = w.areas!.kadikoy.ad![0], before = b.kasa;
  w.tick += ((dayOf(b.ready) * DAY + hm(23, 55) - minuteOf(w)) * TPM) - 1;
  const locals = w.npcs.filter((n) => n.area === b.semt), pocket = new Map(locals.map((n) => [n.id, [n.money, n.rel.player ?? 0]]));
  step(w);
  assert.ok(b.musteri > 0 && b.ciro > 0 && b.kasa !== before);
  const first = locals.find((n) => n.id === b.ilk)!, [cash, rel] = pocket.get(first.id)!;
  assert.ok(first.money < cash && first.rel.player! > rel);
  assert.ok(w.areas!.kadikoy.ad![0] > ad);
});

test("a voluntary surrender at a local station costs a day and follows you home in the court file", async () => {
  await semtiGetir("kadikoy");
  const w = calm(19), p = w.player;
  gec(w, "kadikoy");
  const door = karakol(w.place)!;
  Object.assign(p, { x: door.x, y: door.y });
  p.law.heat = 34;
  p.law.charges.push({ k: "darp", m: minuteOf(w), proof: 0.6 });
  assert.match(serviceAct(w, "karakol", "teslim", 0), /Kadıköy/);
  assert.equal(p.sleepUntil - minuteOf(w), DAY);
  assert.equal(p.law.heat, 0);
  assert.ok(p.law.trial > minuteOf(w));
  const hearing = p.law.trial;
  while (p.held && !w.over && minuteOf(w) < hearing) step(w);
  assert.equal(w.place, "kadikoy");
  assert.equal(p.held, null);
  gec(w, "daramcik");
  assert.equal(p.law.trial, hearing);
});
