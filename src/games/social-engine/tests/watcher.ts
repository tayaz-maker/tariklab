// A second pair of eyes for the days that go by (sim/time/pass.ts). It was written from the list of what must stop the clock
// (a message, an invitation, a raid, a bill, the rent, an illness, a court, a debt, a fight, a question at work), knows nothing of how the
// first pair looks, and asks the world itself after every minute. Whatever it sees that nothing was said about is a miss.
//
//   node --experimental-strip-types src/games/social-engine/tests/watcher.ts [seeds=200] [days=14] [first=1]
//
// Lives of thirty-six kinds take turns, so that there is something to see: a quiet one, one with friends, one with a file at the
// station, one with a crew and rivals, one in debt to the bank, one in debt to a neighbour, one in the snow, one married,
// one with a post, one looking for one, one at school, one called to the army, one with a shop, one with flats to let, one
// whose people ring, come to stay and are about to meet another family, one with children, one of sixty-six, one in some later year
// whose rent is about to be talked about, or whose boxes are not packed on the day, one with bills nobody has paid, a card, a gold day,
// one around the feasts and the end of a year, one with too many wheels, one with a job behind them and somebody who saw it, and one with
// money that cannot be shown, two lenders and a store, or behind a door for a fortnight; and one with a name, a crew, a word given and a
// quarrel, or beside somebody else's stove, or on the road away from it; and one that has put something down a few nights ago, or goes on with it and owes for it, or sees a doctor; and one whom fifteen hundred look at, who knows a thing too many or is expected at a table; and one with a cat, two rooms, people asked round, or a name on a ballot;
// and one whose name stands on a slate for a cup, who is expected on the grass or in a boat, and who has lain in the sun for too long;
// and one to whom the calendar comes: ice, fifteen seconds, paper on every door.
// and one whose name stands under somebody's loan, whose mother has moved in, or who waits for a telephone to ring about a child.
// and one with a second shelf: a Saturday at a table with a pile of books, a Friday with one's own frames on a wall, half past six on a square with lorries.
import type { Bill, World } from "../core/types.ts";
import { DAY, START_MIN, TPM, dayOf, dowOf, hm, minuteOf, nextMonthStart } from "../core/time.ts";
import { gunNo } from "../core/genelge.ts";
import { createWorld } from "../sim/create.ts";
import { emptyQuarter } from "../sim/street/quarter.ts";
import { step } from "../sim/engine.ts";
import { openShop } from "../sim/work/shop.ts";
import { begin, offer } from "../sim/money/estate.ts";
import { orderFood } from "../sim/work/orders.ts";
import { newSpouse } from "../sim/family/household.ts";
import { arrange } from "../sim/family/wedding.ts";
import { unpackAll } from "../sim/family/house.ts";
import { SALES, askingPrice } from "../sim/family/life.ts";
import { SHOPS } from "../world/work/shops.ts";
import { beginPass, passMinute, resumePass, type Stop, type StopKind } from "../sim/time/pass.ts";
import { ageOf, apply, hire, vacancies } from "../sim/work/career.ts";
import { enrol } from "../sim/work/school.ts";
import { ABLE } from "../sim/crime/crew.ts";
import { bringForward } from "../sim/save.ts";
import { makeKid } from "../sim/family/child.ts";
import { POSTS } from "../world/work/jobs.ts";
import { level } from "../core/prices.ts";
import { board, walls } from "../sim/money/prices.ts";
import { makeWheels } from "../sim/street/wheels.ts";
import type { Wheels } from "../core/types.ts";
import { baslat, omurOf } from "../sim/body/fate.ts";
import { saatOf } from "../sim/body/saat.ts";
import { edebOf, yerles } from "../sim/people/edebiyat.ts";
import { EDEBIYAT } from "../world/people.ts";
import { sonCuma } from "../sim/play/hobi.ts";
import type { Cause } from "../world/body/fate.ts";

export const KINDS = ["sakin", "dostlu", "dosyali", "tayfali", "kredili", "borclu", "karda", "evli", "maasli", "isarayan", "ogrenci", "askerlik", "esnaf", "mulklu", "aileli", "cocuklu", "yasli", "yillar", "faturali", "bayramci", "tekerlekli", "isli", "golgeli", "tehlikede", "adli", "bagimli", "unlu", "mahalleli", "goruntulu", "hevesli", "aksamci", "oyuncu", "yolcu", "devirli", "vefali", "rafli", "komsulu"] as const;
export function setUp(seed: number): { w: World; kind: (typeof KINDS)[number] } {
  const kind = KINDS[seed % KINDS.length],
    w = createWorld(seed, "Ada"),
    p = w.player,
    m = minuteOf(w),
    know = (ids: string[], rel: number): void => {
      for (const id of ids) {
        p.phone.who.push(id);
        w.npcs.find((n) => n.id === id)!.rel.player = rel;
      }
    };
  if (kind === "dostlu") know(["songul", "halil", "deniz", "ilyas", "aylin"], 34);
  if (kind === "dosyali") {
    for (let k = 0; k < 4; k++) p.law.charges.push({ k: k % 2 ? "darp" : "yankesici", m: m - k * DAY, proof: 0.7 });
    p.law.heat = 70;
    p.law.racon = 20;
  }
  if (kind === "tayfali") {
    p.law.racon = 46;
    p.stats.nufuz = 26;
    p.money = 3000;
    know(["baris", "mahmut", "ferhat"], 60);
    for (const id of ["baris", "mahmut", "ferhat"]) p.crew.hands.push({ id, sadik: 70, ucret: ABLE[id].ucret, job: "bos", turf: "carsi", since: 0, usta: 0, out: 0, why: "", borc: 0, goz: 0 });
    w.turf.carsi = { ...w.turf.carsi, who: "sen", hold: 60 } as World["turf"][string];
    w.turf.rihtim = { ...w.turf.rihtim, who: "sen", hold: 45 } as World["turf"][string];
  }
  if (kind === "kredili") {
    p.fin.loan = { principal: 9000, rate: 0.016, months: 12, paid: 0, instalment: 830, nextDue: m + 2 * DAY, missed: 0 };
    p.fin.bank = 40;
    p.routine.work.k = "yok";
  }
  if (kind === "borclu") {
    know(["halil", "songul"], 30);
    p.phone.ious.push({ who: "halil", v: -180, due: m + 3 * DAY }, { who: "songul", v: -60, due: m + 6 * DAY + 95 });
    p.money = 20;
    p.routine.work.k = "yok";
  }
  if (kind === "karda") {
    w.tick = ((250 + (seed % 60)) * DAY + hm(7) - START_MIN) * TPM; // from the last week of December on
    p.rent.due = (dayOf(minuteOf(w)) + 5) * DAY + hm(20);
    p.phone.plan = minuteOf(w) + 9 * DAY;
    p.coal = 8;
    p.routine.pays = seed % 16 < 8;
    know(["halil", "deniz"], 30);
  }
  if (kind === "evli") {
    Object.assign(p.love, { who: "elif", stage: 4, since: m - 90 * DAY, huzur: 22 + (seed % 30), wantKids: true });
    know(["elif"], 60);
  }
  if (kind === "maasli") {
    // a hand anywhere: one the boss swears by and who has waited for the chair above, or one whose patience is at its end
    const post = POSTS[Math.floor(seed / KINDS.length) % POSTS.length],
      good = seed % 20 < 10;
    hire(w, post, 0, false);
    Object.assign(p.career.job!, { trial: m - DAY, m: m - 400 * DAY, note: good ? 92 : 3, miss: good ? 0 : 2 });
    p.career.exp[post.way] = 200;
    p.career.days = 340;
    if (good) for (const k in p.rpg.attr) p.rpg.attr[k as keyof typeof p.rpg.attr] = 8;
    else p.routine.wake = hm(11);
  }
  if (kind === "isarayan") {
    const post = vacancies(w).find((q) => !q.rungs[0].need);
    if (post) apply(w, post.id);
  }
  if (kind === "ogrenci") {
    // the end of a term is near: ready for it, or not at all, or with nothing to pay the fee with
    p.money = 2500;
    enrol(w, seed % 24 < 12 ? "muhasebe" : "saglik");
    const a = p.school.at!;
    a.exam = (dayOf(m) + 6 + (seed % 5)) * DAY + hm(19);
    a.since = m - 80 * DAY;
    a.steps = seed % 3 ? 30 : 4;
    if (seed % 36 < 12) Object.assign(p, { money: 3 });
    a.paid -= 1;
  }
  if (kind === "askerlik") {
    Object.assign(p.bio, { sex: "e", age: 22, origin: "tasra" });
    p.money = 900;
    const a = p.service;
    if (seed % 36 < 12) Object.assign(a, { st: "", due: m + 3 * DAY });
    else if (seed % 36 < 24) Object.assign(a, { st: "sevk", due: m + 2 * DAY + hm(3) });
    else Object.assign(a, { st: "kacak", due: 0 });
  } else if (p.bio.sex === "e" && kind !== "maasli") p.service.st = "yapti";
  if (kind === "esnaf") {
    // a shop on its second morning: well stocked, or in two months' debt with the first of the month ahead, or shut for weeks
    while (minuteOf(w) < DAY + hm(11)) step(w);
    p.fin.bank = 20000;
    openShop(w, ["selvi", "cinar", "kosk"][seed % 3], SHOPS[Math.floor(seed / KINDS.length) % 7].id);
    const s = p.shop!,
      now = minuteOf(w);
    p.fin.bank = 300;
    if (seed % 39 < 13) Object.assign(s, { owe: 4000, red: 1 });
    else if (seed % 39 < 26) Object.assign(s, { last: dayOf(now) - 52, days: 0b1000000, tab: 500, tabDue: now + 3 * DAY });
  }
  if (kind === "mulklu") {
    // an owner: somebody who is behind, under a roof that leaks, with the year nearly up; a place on the board; workmen in the
    // third; at home a tap that drips, a dinner on its way, and work that people ask for
    while (minuteOf(w) < DAY + hm(11)) step(w);
    const now = minuteOf(w);
    p.fin.bank = 900;
    for (const id of ["daire2", "daire1", "gotalti"]) p.props.push({ id, kind: "daire", label: SALES[id].label, base: SALES[id].price, paid: askingPrice(w, id), let: false, cond: 70 });
    const old = seed % 3;
    p.props[0].tenant = { id: ["volkan", "cihangir", "gulten"][old], rent: 1900, since: now - (old ? 352 : 60) * DAY, dep: 1900, mood: [21, 50, 90][old], owed: old < 2 ? 1900 : 0, f: { an: now + (1 + (seed % 4)) * DAY, ...(seed % 5 === 0 ? { out: now + 6 * DAY } : seed % 5 === 1 ? { dava: now + 4 * DAY, ihtar: 2 } : {}) } };
    p.props[0].let = true;
    p.props[0].faults = [{ k: "cati", m: now - 40 * DAY }];
    offer(w, "daire1", 80);
    p.fin.bank += 9000;
    begin(w, "gotalti", "zemin", "ceviz");
    p.house.faults = [{ k: "musluk", m: now }];
    p.house.box.push("bilgisayar");
    unpackAll(w);
    p.free.on = ["tasarim", "yazilim"];
    p.free.ad = 90;
    orderFood(w, "pide");
  }
  if (kind === "aileli") {
    // a telephone that rings on the first Sunday, guests in the middle of the week, somebody in the other bed; and a ring on a finger
    p.family!.next = m + (1 + (seed % 4)) * DAY + hm(13);
    p.family!.visit = seed % 2 ? { from: (dayOf(m) + 6) * DAY + hm(11, 30), until: (dayOf(m) + 10) * DAY + hm(10) } : null;
    p.ortak = { id: ["ege", "irem", "koray"][seed % 3], since: m - 90 * DAY, mood: [6, 55, 90][seed % 3], owed: 400, next: m + (2 + (seed % 3)) * DAY, f: {} };
    p.fin.bank = 9000;
    if (seed % 2 === 0) {
      know(["elif"], 80);
      Object.assign(p.love, { who: "elif", stage: 3, since: m - 30 * DAY });
      arrange(w, "tanisma");
    }
  }
  if (kind === "cocuklu") {
    // one at school, one on the way in a day or five, or two houses and a Friday every week; a birthday, a report, a fever
    p.fin.bank = 6000;
    know(["elif"], 80);
    Object.assign(p.love, { who: seed % 3 ? "elif" : null, stage: seed % 3 ? 4 : 0, since: m - 900 * DAY, huzur: [70, 30][seed % 2], exes: seed % 3 ? [] : ["elif"] });
    if (seed % 3) Object.assign(p.love, { expecting: m + (1 + (seed % 5)) * DAY, es: { ...newSpouse(w, w.npcs.find((n) => n.id === "elif")!, m), next: 1e9 } });
    p.love.kids = [[6.7, 2], [9.99, 13.9], [15.2, 17.99]][seed % 3].map((y, i) => ({ ...makeKid(w, Math.round(m - y * 365 * DAY), "elif", ["Defne", "Ege"][i]), next: m + (1 + i) * DAY, kimde: seed % 3 ? ("" as const) : (["sira", "onda"] as const)[seed % 2] }));
  }
  if (kind === "yasli") {
    // sixty-six: something without a name, something with one and no pills, a tooth, a Thursday; a purse that will not reach the chemist
    const old = Math.floor(seed / KINDS.length) % 3;
    p.bio.age = 66;
    p.fin.bank = [20000, 60, 3000][old];
    p.care = {
      ills: [{ k: "kalp", st: 0.8, known: false, pill: false, since: m, seen: 0 }, { k: "seker", st: [2.95, 1.2, 0.8][old], known: true, pill: old > 0, since: m, seen: m - 80 * DAY }],
      teeth: [8, 30, 70][old], talk: old === 2 ? { n: 6, next: 2 * DAY + hm(18, 30), miss: 0 } : null, floor: 0, check: 0, next: m + (2 + (seed % 5)) * DAY, f: {},
    };
    // a street with years of its own around them, a telephone that will ring on the wrong day, and for one of them a last season
    w.folk = { y: 2017, plan: [{ m: m + 3 * DAY, k: "cenaze", a: "ismet" }, { m: m + 6 * DAY, k: "dugun", a: "burak", b: "aylin" }, { m: m + 8 * DAY, k: "veda", a: "okan" }], pairs: {}, log: [] };
    if (old === 1) Object.assign(p.care, { son: m + (9 + (seed % 5)) * DAY });
  }
  if (kind === "yillar") {
    // the prices of some other day: a year nearly up while the street is let for twice as much, a day to be out by, or the week the lira fell
    const turn = Math.floor(seed / KINDS.length) % 3,
      now = ([1990, 2050, 479][turn] + (seed % 7)) * DAY + hm(8);
    w.tick = (now - START_MIN) * TPM;
    minuteOf(w);
    Object.assign(w.eco, { lev: level(), emlak: walls(now), usd: board(now).usd });
    p.fin.bank = 4000;
    p.rent = { ...p.rent, due: now + 9 * DAY, owed: 0, since: 0 };
    p.phone.plan = now + 12 * DAY;
    if (turn < 2) p.home = { kind: "kira", tier: 1, rent: 460, prop: null, since: now - Math.round((3 * 365.25 - 13) * DAY), f: turn ? { yil: 2, cik: now + 5 * DAY + 95 } : { yil: 2, ihtiyac: now + 8 * DAY } };
    else for (const id of ["hasan", "cemil"]) p.met[id] = { n: 1, day: 0, facts: 0, small: 0, news: 0 };
  }
  if (kind === "isli") {
    // an envelope that is asked for, a drawer about to be opened, a hand who talks, and somebody who has been told to forget
    const turn = Math.floor(seed / KINDS.length) % 3;
    know(["nuri", "ferhat", "baris"], turn ? 20 : 66);
    p.law.racon = 38;
    p.law.charges = [{ k: "nitelikli", m: m - 5 * DAY, proof: 0.3 }, { k: "gasp", m: m - 9 * DAY, proof: 0.3, who: "nuri", sus: { how: turn ? "korku" : "rica", m: m - 9 * DAY, was: 0.85 } }];
    p.law.arsiv = [{ k: "soygun", m: 0, proof: 0.6 }];
    if (turn === 1) p.law.acil = m + 3 * DAY;
    else p.law.hat = { since: m - 60 * DAY, paid: m + (turn ? 20 : 2) * DAY, said: 0, miss: 0 };
    p.crew.hands.push({ id: "ferhat", sadik: 8, ucret: ABLE.ferhat.ucret, job: "bos", turf: "carsi", since: 0, usta: 0, out: 0, why: "", borc: 0, goz: 0 });
    p.isler = { plan: null, now: null, sack: null, done: { pasaj: dayOf(m) - 5 }, last: dayOf(m) - 5, talk: { ids: ["ferhat"], until: dayOf(m) + 35, k: "nitelikli" }, news: { m: m + 60, text: "Pasajın kasası boşaltılmış." } };
    p.money = 3000;
  }
  if (kind === "mahalleli") {
    // a cat at home, a room or two in the week; people asked round for Saturday, or eight evenings before the vote, or the seal itself
    const turn = Math.floor(seed / KINDS.length) % 3,
      d = dayOf(m);
    p.money = 2600;
    know(["zeki", "hatice", "ferhat", "nurettin", "riza"], 45);
    p.mah = {
      ...emptyQuarter(), kedi: { id: w.cats[0].id, m: m - 100 * DAY, yas: turn === 1 ? 17.9 * 365 : 900, sev: 60, iyi: 70, ac: 20, kum: 20, mama: 9, tur: "ucuz", oyun: 0, asi: d - 100, had: {}, next: m + DAY }, f: { raf: 1, tarz: d - 60, zarf: d },
      kulup: { kitap: { m: m - 90 * DAY, n: 6, kaci: 0, bag: 40, son: d - 7, had: [] }, koro: { m: m - 90 * DAY, n: 3, kaci: 0, bag: 25, son: d - 7, had: [] } },
      parti: turn === 0 ? { m: (d + 2) * DAY + hm(20), sofra: "borek", muzik: "hoparlor", kim: ["zeki", "hatice", "ferhat", "riza"], k: 19, had: [], ses: 4, next: 0 } : null,
      muhur: turn === 2 ? { m: m - 364 * DAY, until: m + 900 * DAY, oy: 50, soz: [{ id: "bank", due: d + 40, emek: 1, st: 0 }], next: m + DAY, had: [] } : null,
      // a dog that has something on its mind, or one that has made up its mind; a name down for a Saturday; somebody upstairs who has had enough
      kopek: turn === 1 ? null : { id: "komur", m: m - 100 * DAY, yas: 900, sev: 60, iyi: 70, mama: 12, tur: "ucuz", yuru: 20, asi: d - 100, had: {}, next: m + 2 * DAY },
      besle: turn === 1 ? { tarcin: [d - 1, d - 2, d - 3, d - 4, d - 5] } : {}, emek: { asevi: { n: 5, son: -1, had: [], kaci: 0 } },
      ihale: turn === 0 ? { st: 3, m: m - 20 * DAY, next: m + 3 * DAY } : turn === 1 ? { st: 1, m: m - 200 * DAY, next: 0 } : null,
    };
    if (turn === 1) w.yapi = { kaldirim: [1, 0, 1] };
  }
  if (kind === "hevesli") {
    // somebody who is about to be asked what is wanted of a life, or stands before the next step of it with a fear that is ready to be walked up to; a
    // course on its fifth evening and a name on the list for the last Friday; or a stove that has been left on, and a radio Hasan Abi is coming for
    const turn = Math.floor(seed / KINDS.length) % 3,
      d = dayOf(m);
    let ders = d + 1;
    while (dowOf(ders * DAY) !== 1) ders++;
    know(["riza", "hatice", "ozan"], 40);
    p.money = 1800;
    p.house.rev++;
    p.house.items.push({ id: 950, k: "saz", x: 8, y: 5 }, { id: 951, k: "radyo", x: 9, y: 5 });
    p.duygu = { l: [["korku", "saldirdilar", 50, m + 900]], s: {}, k: "korku", m, g: 50, z: {}, o: 1, f: { laf: d, isgun: 0 } };
    p.heves = {
      amac: turn === 1 ? { id: "usta", m: m - 9 * DAY, st: 0 } : null, bitti: [], l: [{ id: "cay", son: d + 3, b: 0, n: 1 }], kork: turn === 2 ? {} : { karanlik: { g: 50, n: 3, d: d - 1, m } }, n: 7, huy: [], hak: 0, next: m + 300, f: { sor: d + 1 },
    };
    p.hobi = {
      k: { muzik: { lv: 2, xp: 90, m, n: 0 } }, saksi: [{ id: "nane", m: m - 10 * DAY, su: d, kuru: 0 }, null, null, null], resim: [], sarki: [], kurs: turn === 1 ? { id: "saz", n: 4, next: ders * DAY + hm(19, 30), kac: 0 } : null, f: turn === 1 ? { mik: sonCuma(m) } : {},
    };
    p.mutfak = { lv: 2, xp: 90, bil: ["makarna", "menemen", "corba"], n: {}, dolap: [], tabak: null, geri: [{ who: "riza", m: m + 2 * DAY, q: 0.9 }], f: {} };
    p.ev = turn === 2 ? { boz: [{ id: 951, k: "radyo", s: 0, m, by: (d + 1) * DAY + hm(15), x: [] }], f: { yanacak: (d + 2) * DAY + hm(20) } } : { boz: [], f: {} };
  }
  if (kind === "aksamci") {
    // somebody with a promise for the next film and a word waiting after the gym; or with a box in the bag that has been there for three weeks, a line on a
    // neck a mother has not seen yet and a night between ropes behind them; or on the last pages of a book somebody has written in, with a Thursday to come
    const turn = Math.floor(seed / KINDS.length) % 3,
      d = dayOf(m);
    know(["elif", "riza", "nuri"], 45);
    p.money = 900;
    let film = d + 1;
    while (dowOf(film * DAY) !== 4) film++;
    let per = d + 1;
    while (dowOf(per * DAY) !== 3) per++;
    p.gezi = {
      plan: turn === 1 ? null : { k: "sinema", id: "vapur", m: film * DAY + hm(20, 30), who: turn ? "" : "elif", st: "soz", adim: 0 }, gordu: { mars: 1 }, kitap: [{ id: "sabir", by: d + 4, n: 0 }], okudu: [], bilir: {}, paket: [], verdi: {},
      f: { kart: 1, [`gun:mars`]: d - 2, ...(turn === 2 ? { persembe: per, kenar: 6 } : {}) },
    };
    p.govde = {
      uye: m + 90 * DAY, prog: "kuvvet", hoca: 0, gun: [d - 2, d - 4], n: 14, kon: 30, agri: 0, sakat: 0, k0: 70, sakal: null, tirnak: null, dovme: turn === 1 ? [{ id: "karga", yer: "boyun", m: m - DAY, iyi: m + 9 * DAY }] : [],
      f: turn === 1 ? { kutu: m - 20 * DAY, kutuSon: m + 2 * DAY, kutuN: 0, anne: m + 2 * DAY } : { ara: m + 60 },
    };
    p.ring = { basamak: 1, galip: 1, maglup: 0, bilek: ["nuri"], nisan: 31, f: { saat: 4 } };
  }
  if (kind === "oyuncu") {
    // a summer: a name written down for a cup that begins on Monday; somebody who is expected on the grass on Sunday, or in a boat tomorrow evening; a back
    // that was too long in the sun, a printed page in the bag
    const turn = Math.floor(seed / KINDS.length) % 3,
      d = 48 + (seed % 5);
    w.tick = (d * DAY + hm(9) - START_MIN) * TPM;
    const now = minuteOf(w);
    know(["elif", "riza", "nuri"], 60);
    for (const id of p.phone.who) p.met[id] = { n: 1, day: 0, facts: 0, small: 0, news: 0 };
    p.money = 900;
    p.rent.due = now + 20 * DAY;
    p.phone.plan = now + 2 * DAY;
    let on = d + 1;
    while (dowOf(on * DAY) !== (turn ? 6 : 0)) on++;
    p.dis = {
      bil: ["emre"], pota: [], yaris: 0, rekor: { vapur: 20 }, kupa: [], yuz: 1, kar: null, tur: turn ? null : { id: "tavla", n: 0, m: on * DAY + hm(20), el: ["Rıza Usta", "Nuri Amca", "Elif"] }, f: { yanik: now + 2 * DAY, cv: now + 9 * DAY },
    };
    if (turn) p.gezi = {
      plan: turn === 1 ? { k: "piknik", id: "piknik", m: on * DAY + hm(12, 30), who: "elif", st: "soz", adim: 0 } : { k: "sandal", id: "sandal", m: (d + 1) * DAY + hm(19, 25), who: "elif", st: "soz", adim: 0 },
      gordu: {}, kitap: [], okudu: [], bilir: {}, paket: [], verdi: {}, f: {},
    };
  }
  if (kind === "yolcu") {
    // a ticket for Saturday and somebody who comes along; or a booklet and a stamp on their way; or a cart in one's hands, a card in the post and a
    // visit that is owed. And all summer long whatever the street gets up to
    const turn = Math.floor(seed / KINDS.length) % 3,
      d = 48 + (seed % 6);
    w.tick = (d * DAY + hm(turn === 2 ? 19 : 9) - START_MIN) * TPM;
    const now = minuteOf(w);
    know(["elif", "riza", "songul"], 70);
    for (const id of p.phone.who) p.met[id] = { n: 1, day: 0, facts: 0, small: 0, news: 0 };
    p.money = 1900;
    p.rent.due = now + 20 * DAY;
    p.phone.plan = now + 2 * DAY;
    let on = d + 1;
    while (dowOf(on * DAY) !== 5) on++;
    p.yol = {
      at: null, soz: turn ? null : { yer: "agva", kim: seed % 2 ? ["elif"] : [], ne: "otobus", m: on * DAY + hm(8), tl: 320 }, pas: turn === 1 ? 0 : 1e9, vize: 0,
      bas: turn === 1 ? { k: seed % 2 ? "pasaport" : "vize", m: (d + 3) * DAY + hm(10), ok: seed % 4 > 1 ? 1 : 0 } : null, gitti: {}, posta: turn === 2 ? [{ kim: "kin:anne", yer: "bozcaada", m: (d + 2) * DAY, i: 0 }] : [], f: {},
    };
    p.sok = { next: d + 1, son: {}, dost: turn === 2 ? [{ id: "kurye", m: (d + 4) * DAY + hm(18) }] : [], f: {}, ...(turn === 2 ? { cek: { m: now, kg: { kagit: 14 }, had: ["1"], bul: [] } } : {}) };
  }
  if (kind === "devirli") {
    // what the calendar brings by itself: an evening in the first July with a car under the sky, an afternoon in the third September, or the week in which
    // paper is hung on the doors, with a ticket for Friday, a cup that has begun, a seat in a shuttle and a table laid for Saturday
    const turn = Math.floor(seed / KINDS.length) % 3,
      now = (gunNo(["2017-07-24", "2019-09-23", "2020-03-12"][turn]) + (seed % 3)) * DAY + hm(8);
    w.tick = (now - START_MIN) * TPM;
    minuteOf(w);
    Object.assign(w.eco, { lev: level(), emlak: walls(now), usd: board(now).usd });
    know(["riza", "nuri", "elif", "songul"], 50);
    for (const id of p.phone.who) p.met[id] = { n: 1, day: 0, facts: 0, small: 0, news: 0 };
    p.fin.bank = 5000;
    p.money = 900;
    p.rent = { ...p.rent, due: now + 30 * DAY, owed: 0, since: 0 };
    p.phone.plan = now + 90 * DAY;
    if (turn === 0) p.cars.push({ ...makeWheels(w, "araba", 60, 11.6, "own", { tax: now + 200 * DAY }), id: 1 });
    if (turn === 2) {
      let fri = gunNo("2020-03-17");
      while (dowOf(fri * DAY) !== 4) fri++;
      p.gezi = { plan: { k: "sinema", id: "vapur", m: fri * DAY + hm(20, 30), who: "elif", st: "soz", adim: 0 }, gordu: {}, kitap: [], okudu: [], bilir: {}, paket: [], verdi: {}, f: {} };
      p.dis = { bil: [], pota: [], yaris: 0, rekor: {}, kupa: [], yuz: 0, kar: null, tur: { id: "tavla", n: 1, m: (gunNo("2020-03-18")) * DAY + hm(20), el: ["Rıza Usta", "Nuri Amca", "Elif"] }, f: {} };
      p.yol = { at: null, soz: { yer: "agva", kim: [], ne: "otobus", m: (fri + 1) * DAY + hm(8), tl: 320 }, pas: 0, vize: 0, bas: null, gitti: {}, posta: [], f: {} };
      p.mah ??= emptyQuarter();
      p.mah.parti = { m: (fri + 1) * DAY + hm(20), sofra: "cekirdek", muzik: "radyo", kim: ["riza", "nuri", "songul"], k: 1, had: [], ses: 20, next: (fri + 1) * DAY + hm(20) };
    }
  }
  if (kind === "vefali") {
    // what is owed: a name under a neighbour's loan and one under one's own, and a wardrobe against six notes; a mother who has moved in, in a flat for two,
    // with a birthday on its way; or a form that has been handed in, a telephone that may ring, and a sheet of paper in a drawer
    const turn = Math.floor(seed / KINDS.length) % 3,
      d = 160 + (seed % 7),
      now = d * DAY + hm(8);
    w.tick = (now - START_MIN) * TPM;
    minuteOf(w);
    know(["riza", "nuri", "elif", "muzeyyen", "songul"], 58);
    for (const id of p.phone.who) p.met[id] = { n: 1, day: 0, facts: 0, small: 0, news: 0 };
    p.fin.bank = 4200;
    p.money = 700;
    p.rent = { ...p.rent, due: now + 30 * DAY, owed: 0, since: 0 };
    p.phone.plan = now + 90 * DAY;
    const v = (p.vefa = { sira: [], kefil: null, kefilim: null, senet: [], cay: null, bakim: null, yuva: null, kagit: null, f: { yas: ageOf(w) } } as NonNullable<World["player"]["vefa"]>);
    if (turn === 0) {
      v.kefil = { id: "elif", sum: 3000, ay: 273, kalan: 7, next: (d + 2) * DAY + hm(10), gec: seed % 2 ? 1 : 0 };
      v.senet.push({ id: 1, k: "koltuk", ad: "Köşe takımı", ay: 118, kalan: 3, next: (d + 1) * DAY + hm(11), gec: 0 });
      v.f.no = 1;
      v.kefilim = { id: "riza", m: now };
    }
    if (turn === 1 && p.family) {
      Object.assign(p.family.kin.find((q) => q.id === "anne")!, { alive: true, yok: undefined, age: 74, sag: 52 });
      v.bakim = { id: "anne", how: ["ev", "bakici", "yurt", "kardes"][seed % 4], m: now, next: (d + 1) * DAY + hm(19), had: [] };
      v.sira.push({ id: "yas:40", until: d + 20 });
    }
    if (turn === 2) {
      p.bio.age = 33;
      p.inv.erzak = 4;
      v.yuva = { st: [1, 2, 3, 4][seed % 4], next: (d + 2) * DAY + hm(14), n: d, c: seed % 4 > 1 ? "Umut" : "", yas: 6 };
      while (dowOf(v.yuva.next) !== (v.yuva.st === 2 ? 5 : 2)) v.yuva.next += DAY;
      v.kagit = { m: now, ev: "esit", can: "riza", soz: 1 };
    }
  }
  if (kind === "rafli") {
    // a second shelf: a Saturday at a table with a pile of books and an envelope on its way, and a work on two needles; or a Friday with one's own frames on a
    // wall and a pantry in its month; or half past six on a square with three lorries on it, a letter from the road and a hatchback that is somebody else's
    const turn = Math.floor(seed / KINDS.length) % 3,
      d = [160, 500, 210][turn] + (seed % 7),
      now = d * DAY + hm(8);
    w.tick = (now - START_MIN) * TPM;
    minuteOf(w);
    know(["nuri", "hatice", "cansu", "ozan", "sukran"], 44);
    for (const id of p.phone.who) p.met[id] = { n: 1, day: 0, facts: 0, small: 0, news: 0 };
    p.fin.bank = 3600;
    p.money = 800;
    p.rent = { ...p.rent, due: now + 30 * DAY, owed: 0, since: 0 };
    p.phone.plan = now + 90 * DAY;
    p.house.rev++;
    p.house.items.push(...["daktilo", "orgu", "foto", "durbun"].map((k, i) => ({ id: 700 + i, k, x: 8 + i, y: 4 })));
    const z = (p.zanaat = { yaz: [1, 4], oyku: [0, 1, 2, 3].map((i) => ({ ad: `Öykü ${i + 1}`, ton: "t" as const, c: [6, 7, 8, 6, 7], q: 0.5, m: 0 })), sis: { id: "kazak", n: 3, q: 0.5 }, orulen: [{ id: "corap", q: 0.6 }], kare: {}, kus: { marti: 1 }, kavanoz: [{ id: "recel", n: 3, m: now }], mat: 4, set: null, sira: [], f: {} } as NonNullable<World["player"]["zanaat"]>);
    if (turn === 0) {
      let sat = d + 1;
      while (dowOf(sat * DAY) !== 5) sat++;
      z.kitap = { ad: "Öykü 1", q: 0.5, kalan: 100, imza: sat * DAY + hm(15), kac: 0 };
      Object.assign(z.oyku[3], { st: "zarf", gel: (d + 2) * DAY + hm(11) });
    }
    if (turn === 1) {
      let fri = d + 1;
      while (dowOf(fri * DAY) !== 4) fri++;
      z.kare = Object.fromEntries(["sabah", "sis", "kar", "yagmur", "marti", "pazar", "neon", "kedi"].map((k, i) => [k, { q: 0.6, m: i }]));
      z.f = { davet: d - 4, sergi: fri * DAY + hm(19, 30) };
    }
    if (turn === 2) {
      z.set = { no: seed % 4, st: "yazili", m: (d + 1) * DAY + hm(6, 30) };
      p.licence = { st: 3, at: 0 };
      p.cars.push({ ...makeWheels(w, "araba", 60, 11.6, "own", { tax: now + 200 * DAY, mua: now + 10 * DAY + hm(1) }), id: 1 });
      p.trafik = { ceza: [{ id: 1, ne: "hiz", yer: 0, c: 1, arac: "Eski hatchback", kira: 0, m: now - DAY, tl: 206 }], n: 1, f: {} };
    }
  }
  if (kind === "komsulu") {
    // the twelve have been here for a while and want something: a Saturday on a hill, a morning at the headman's, forty people on a Saturday night, a lamp under
    // a roof, a favour, a florist; or two things at one hour: the first of the month and a seat beside somebody, a consulate that says no, a boat at nine, a
    // notebook with room in it
    const turn = Math.floor(seed / KINDS.length) % 3,
      d = 58 + (seed % 7),
      now = d * DAY + hm(8);
    w.tick = (now - START_MIN) * TPM;
    minuteOf(w);
    know(["elif", "nuri", "erkan", "hasan"], 45);
    p.fin.bank = 4000;
    p.money = 900;
    p.phone.plan = now + 90 * DAY;
    p.rent = { ...p.rent, due: now + 30 * DAY, owed: 0, since: 0 };
    const e = edebOf(w),
      next = (dow: number, tod: number): number => {
        let k = d + 1;
        while (dowOf(k * DAY) !== dow) k++;
        return k * DAY + tod;
      };
    e.from = d - 60;
    for (const id of EDEBIYAT) {
      yerles(w, id);
      e.f[`geldi:${id}`] = d - 30;
      w.npcs.find((n) => n.id === id)!.rel.player = 44;
    }
    for (const n of w.npcs) p.met[n.id] = { n: 3, day: 0, facts: 0, small: 0, news: 0 };
    if (turn === 0) {
      e.g.kihano = { s: "!sefer", m: next(5, hm(7, 30)), n: 0, f: [] };
      e.g.merve = { s: "!iyilik", m: now + 2 * DAY, n: 0, f: [] };
      e.g.celil = { s: "!papatya", m: now + DAY, n: 0, f: [] };
    }
    if (turn === 1) {
      e.g.sadik = { s: "!dava", m: next(2, hm(11)), n: 0, f: [] };
      e.g.celil = { s: "!parti", m: next(5, hm(21)), n: 0, f: [] };
      e.g.vedat = { s: "!nobet", m: now, n: 0, f: [] };
    }
    if (turn === 2) {
      for (const [id, s_] of [["kihano", "dost"], ["sadik", "bufe"], ["celil", "yeni"]] as const) e.g[id] = { s: `son:${s_}`, m: now - 9 * DAY, n: 0, f: [] };
      const first = nextMonthStart(d) * DAY + hm(20);
      p.home = { ...p.home, kind: "kira", rent: 350, prop: null };
      p.rent.due = first;
      p.gezi = { plan: { k: "sinema", id: "vapur", m: first + 30, who: "elif", st: "soz", adim: 0 }, gordu: {}, kitap: [], okudu: [], bilir: {}, paket: [], verdi: {}, f: {} };
      e.cakSira = { id: ["olmadi:elif", "dursun:faceless", "vapur:elif"][seed % 3], m: now + 2 * 60 };
      e.conk = { m: now, l: [], gor: {}, son: -1 };
    }
  }
  if (kind === "unlu") {
    const turn = Math.floor(seed / KINDS.length) % 3;
    p.money = 2600;
    know(["zeki", "hatice", "ferhat"], 40);
    p.un = {
      bakan: 1700, top: 1700, as: [{ id: 1, k: "kedi", ton: 0, m: m - DAY, q: 0.5, n: 400, y: [] }], son: {}, olay: {}, once: {}, sir: [{ id: "zeki", m: m - 40 * DAY, st: 2 }, { id: "burak", m, st: 1 }], iste: {}, ric: turn === 0 ? { hatice: dayOf(m) + 2, "duydu:zeki": dayOf(m) + 4 } : {}, ind: {},
      ...(turn === 1 ? { kibrit: { ad: "limonlu", kim: 0 as const, bu: "derin", m: (dayOf(m) + 2) * DAY + hm(18, 45), st: 2 as const, step: 2, iyi: 1, soz: [], had: {}, next: m } } : {}), posta: { n: 3, m: m - DAY, abone: true, al: 3, ben: null, kose: 0, oku: 3 },
      yan: turn === 2 ? [{ id: "kira", m: m - 170 * DAY }] : [], had: { goren: -99, reklam: dayOf(m) + 3 }, next: 0, f: { id: 1, bak: m, sonm: m - DAY },
    };
  }
  if (kind === "bagimli") {
    const turn = Math.floor(seed / KINDS.length) % 3,
      key = ["alkol", "kokain", "kumar"][turn];
    p.money = 1800;
    p.body.dep[key] = 58;
    p.body.last[key] = m - 20 * 60;
    know(["ferhat", "nuri"], 50);
    p.huy = {
      k: { [key]: { n: 50, since: 0, top: 58, days: [], birak: turn === 1 ? 0 : m - 4 * DAY, slip: -99 } }, istek: 50, kim: key, next: 0, son: -1, had: {}, cevap: [], gece: 4, en: 4, rozet: [1], iz: {}, suphe: turn === 1 ? { anne: 70 } : {}, bilen: turn ? {} : { ferhat: 1 }, yalan: {}, borc: turn === 1 ? { sum: 180, since: m - 7 * DAY, asked: 0 } : null,
      tedavi: turn === 2 ? { k: "randevu", m, until: (dayOf(m) + 3) * DAY + hm(9, 40), n: 0, miss: 0 } : null, bu: { gun: -1, is: 0, adim: 0, yer: {} }, komsu: {}, f: { ilk: 1e9, hat: 1, ...(turn === 1 ? { satti: 3, dip: dayOf(m) + 2 } : {}) },
      // somebody else's night, and a flat with nothing left in it
      ...(turn === 0 ? { nobet: { kim: "kaan", step: 1 } } : {}),
    };
    if (turn === 0) know(["kaan"], 44);
  }
  if (kind === "adli") {
    const turn = Math.floor(seed / KINDS.length) % 3;
    know(["nuri", "ferhat", "baris", "burak"], 50);
    p.law.racon = [54, 20, 12][turn];
    p.money = 1500;
    p.nizam = {
      unvan: [3, 1, 1][turn], since: 0, rol: {}, lakap: {}, rica: { next: m + 2 * DAY, had: [] }, adam: { next: m + DAY, had: {} }, son: [], husum: turn === 0 ? [{ who: "okan", yon: "aile", next: m + 3 * DAY, n: 0 }] : [], soz: {}, kirik: {}, f: {},
      ...(turn === 0 ? { masa: { by: "keten", m: (dayOf(m) + 2) * DAY + hm(21) } } : turn === 1 ? { orgut: { by: "bulut", rung: 0, m, guven: 38, n: 5, next: m + 600, had: [] } } : { temiz: { m0: m, n: 0, next: m + 600, by: "", ch: 0 } }),
    };
    // a Friday in the yard of the mosque, somewhere in the fortnight; and somebody the street has made up its mind about
    let d = dayOf(m) + 2;
    while (dowOf(d * DAY) !== 4) d++;
    if (turn === 2) Object.assign(p.nizam, { cuma: { by: "nuri", k: "husum", id: "okan", m: d * DAY + hm(13, 25) }, husum: [{ who: "okan", yon: "sen", next: m + 40 * DAY, n: 0 }] });
    p.stats.taninirlik = 40;
    p.done.fishSold = 200;
    if (turn === 0) for (const id of ["ferhat", "baris"]) p.crew.hands.push({ id, sadik: 62, ucret: ABLE[id].ucret, job: "bos", turf: "carsi", since: m - 100 * DAY, usta: 1, out: 0, why: "", borc: 0, goz: 0 });
  }
  if (kind === "golgeli") {
    // a Monday with Sabri, a month with Münir that is up, a store whose rent is due and whose crates come on Thursday; somebody from the tax
    // office; or a fortnight behind a door
    const turn = Math.floor(seed / KINDS.length) % 3;
    know(["nuri"], turn === 1 ? 10 : 60);
    p.met.nuri = { n: 1, day: 0, facts: 0, small: 0, news: 0 };
    p.law.racon = 30;
    p.money = turn === 1 ? 60 : 2600;
    p.fin.bank = turn === 1 ? 0 : 1800;
    p.golge = {
      kirli: turn === 1 ? 0 : 3200, oran: 0, gecti: [[dayOf(m) - 4, 900]], ...(turn === 0 ? { muf: m + 2 * DAY } : {}), cep: [-99, 0], boz: [-99, 0],
      rehin: [{ id: 1, k: "altin", name: "Beş gram altın", sum: 520, since: dayOf(m) - 26, until: m + (3 + turn) * DAY }],
      sabri: turn === 2 ? null : { left: 1800, miss: turn, asked: -1 },
      depo: turn === 2 ? null : { until: m + 5 * DAY, mal: { cay: 6 }, yol: { cay: 8 }, yuk: null, kiyi: null, sat: turn === 0 },
    };
    if (turn === 2) {
      p.held = "cezaevi";
      p.sleepUntil = m + 13 * DAY;
    }
  }
  if (kind === "tehlikede") {
    // somebody who is told about it: by the body, by a neighbour at the door, by an envelope, by the thing on the wrist; and one night by the thing itself
    const turn = Math.floor(seed / KINDS.length) % 3,
      list: [Cause, "isaret" | "an" | "tedavi" | "zarf"][] = [
        [["kalp", "isaret"], ["husumet", "isaret"], ["soba", "isaret"]], [["kanser", "tedavi"], ["yangin", "isaret"], ["yaya", "an"]], [["felc", "an"], ["seker", "isaret"], ["kanser", "zarf"]],
      ][turn] as [Cause, "isaret" | "an" | "tedavi" | "zarf"][],
      s = saatOf(w);
    omurOf(w);
    list.forEach(([k, how], i) => baslat(w, k, (dayOf(m) + 1 + i * 2) * DAY + hm(10 + i * 3), how));
    Object.assign(s, { k: turn ? "usta" : "kosu", sarj: 100 });
    p.fin.bank = 4000;
    p.phone.plan = m + 60 * DAY;
  }
  if (kind === "goruntulu") {
    // a recording that goes on file tomorrow, a petition with an answer to come, and one of one's own inside: just taken, promised an envelope out
    // of a box that is empty, or on his way home
    const turn = Math.floor(seed / KINDS.length) % 3;
    know(["baris", "mahmut", "nuri"], 55);
    p.law.racon = 40;
    p.law.charges = [
      { k: "tezgah", m: m - DAY, proof: 0.4, iz: { mont: "siyah montlu", kam: "bakkal", at: m + DAY + 95 } },
      { k: "gasp", m: m - 9 * DAY, proof: 0.8, who: "nuri", iz: { yuz: 1, mont: "siyah montlu" } },
    ];
    p.law.dilek = { m: m - 9 * DAY, k: "gasp", tur: "yuz", at: (dayOf(m) + 3 + (seed % 3)) * DAY + hm(15, 20) };
    p.crew.hands = [
      { id: "baris", sadik: 66, ucret: ABLE.baris.ucret, job: "bos", turf: "carsi", since: 0, usta: 0, out: m + [40, 30, 4][turn] * DAY, why: "icerde", borc: 0, goz: 0, ...(turn ? { aile: { yaz: m - 9 * DAY, ...(turn === 1 ? { soz: 1 as const } : { son: m - 5 * DAY }) } } : {}) },
      { id: "mahmut", sadik: 70, ucret: ABLE.mahmut.ucret, job: "bos", turf: "carsi", since: 0, usta: 0, out: 0, why: "", borc: 0, goz: 0 },
    ];
    p.crew.kasa = turn === 1 ? 0 : 900;
    p.money = 3000;
  }
  if (kind === "tekerlekli") {
    // a letter about a number plate on its way, a car with the master, a door on the hill whose month is up, with or without the money for
    // it; and one of them a week before the last Saturday of a month
    const turn = Math.floor(seed / KINDS.length) % 3,
      car = (id: number, more: Partial<Wheels>): void => void p.cars.push({ ...makeWheels(w, "araba", 60 + id, 11.6, "own", { tax: m + 200 * DAY }), id, ...more });
    know(["baris"], 40);
    car(1, turn === 2 ? { how: "stolen", iz: 0.6 } : {});
    car(2, { usta: { k: ["boya:5", "tak:neon", "tak:ses"][turn], until: m + 5 * 60 }, towed: true });
    car(3, { garaj: true, towed: true });
    p.garaj = { until: m + (2 + turn) * DAY };
    p.money = turn === 1 ? 40 : 2500;
    p.fin.bank = turn === 1 ? 0 : 3000;
    if (turn !== 2) p.law.plaka = { m: m + DAY + 140, id: 1, how: "own" };
    if (turn === 0) p.cars.push({ ...makeWheels(w, "scooter", 40, 11.6, "rent", { until: m + 2 * DAY }), id: 4 });
  }
  if (kind === "bayramci") {
    // the days around a feast and the fair, the last nights of a year and the first of the next, or April and May; with friends to have a
    // birthday, a mother to ring, and somebody one does not speak to
    const turn = Math.floor(seed / KINDS.length) % 3,
      now = ([64, 242, 368][turn] + (seed % 3)) * DAY + hm(8);
    w.tick = (now - START_MIN) * TPM;
    minuteOf(w);
    Object.assign(w.eco, { lev: level(), emlak: walls(now), usd: board(now).usd });
    know(["songul", "halil", "deniz", "ilyas", "aylin", "muzeyyen", "riza", "sami"], 44);
    for (const id of p.phone.who) p.met[id] = { n: 1, day: 0, facts: 0, small: 0, news: 0 };
    w.npcs.find((n) => n.id === "nurettin")!.rel.player = -35;
    p.bio.faith = ["sunni", "alevi", "hristiyan", "yahudi", "inancsiz"][seed % 5];
    p.fin.bank = 5000;
    p.rent = { ...p.rent, due: now + 30 * DAY, owed: 0, since: 0 };
    p.phone.plan = now + 90 * DAY;
  }
  if (kind === "faturali") {
    // three papers on the table with a red one on its way; a bank that finds nothing to take and a card nobody has paid; a purse for a quarter
    // on Sunday, a workplace that begins something by itself, and a warning about where a coin is kept
    const turn = Math.floor(seed / KINDS.length) % 3,
      now = ([70, 75, 1434][turn] + (seed % 3)) * DAY + hm(8),
      b = (k: "el" | "su" | "net", days: number, late = false): Bill => ({ k, sum: 48.5, m: now - 20 * DAY, by: (dayOf(now) + days) * DAY + hm(17), ...(late ? { late } : {}) });
    w.tick = (now - START_MIN) * TPM;
    minuteOf(w);
    Object.assign(w.eco, { lev: level(), emlak: walls(now), usd: board(now).usd });
    p.fin.bank = [900, 0, 20000][turn];
    p.money = [60, 30, 100][turn];
    p.rent = { ...p.rent, due: now + 30 * DAY, owed: 0, since: 0 };
    p.phone.plan = now + 90 * DAY;
    p.bills = { el: 60, su: 5, due: turn === 2 ? [] : [b("el", 2 + (seed % 4) - 20, true), b("su", 3), b("net", 5)], cut: {}, auto: turn > 0, net: "ev", soz: 0, uye: { perde: { since: 0, next: now + 3 * DAY, used: 0, idle: 0 } }, f: {} };
    if (turn < 2) p.fin.card = { limit: 2000, open: 90, owed: 640, min: 192, by: now + (4 + turn) * DAY, next: now + 9 * DAY, miss: turn * 2, how: "yok", taksit: [], since: 0, ...(turn ? { shut: true } : {}) };
    if (turn === 2) {
      know(["muzeyyen", "gulsum"], 60);
      p.bills.gun = { who: ["muzeyyen", "sukran", "gulsum", "hacer", "nuri", "cansu", "cemil", "gulay", "songul"], k: 4, turn: seed % 2 ? 4 : 7, next: now + 4 * DAY + hm(7), by: "muzeyyen", miss: 0 };
      p.fin.coin = { n: 0.02, cold: 0, cost: 900 };
      p.career.days = 400;
      p.career.job = { post: "firin", rung: 0, m: 0, up: 0, trial: 0, note: 60, off: false, pay: 1900, day: dayOf(now), in: 0, miss: 0, worked: 0, since: dayOf(now) - 400, leave: 5, away: 0, mate: 0 } as World["player"]["career"]["job"];
    }
  }
  if (kind === "evli") p.love.es = { ...newSpouse(w, w.npcs.find((n) => n.id === "elif")!, m), next: m + 2 * DAY, hints: seed % 2 ? 3 : 0 };
  p.routine.quiet = [];
  bringForward(w);
  return { w, kind };
}

type Seen = { what: string; may: StopKind[]; msg?: number };
/** What a careful reader of the world would want to have been told about this minute. */
function minutes(): (w: World) => Seen[] {
  let was: World | null = null;
  const snap = (w: World): World => ({ ...w, player: structuredClone(w.player), npcs: [], cats: [] }) as World;
  return (w) => {
    const now = snap(w),
      old = was;
    was = now;
    if (!old) return [];
    const a = old.player,
      b = now.player,
      m = minuteOf(w),
      out: Seen[] = [],
      see = (what: string, ...may: StopKind[]): void => void out.push({ what, may });
    const read = new Set(a.phone.msgs.map((q) => q.id));
    for (const q of b.phone.msgs) if (!read.has(q.id) && !q.read && !["hos", "tuzak"].includes(q.kind)) out.push({ what: `mesaj ${q.from}/${q.kind}: ${q.text.slice(0, 50)}`, may: ["mesaj", "dukkan", "mulk", "davet", "borc", "kira", "fatura", "ev", "is", "baskin", "polis", "mahkeme", "okul", "asker", "aile"], msg: q.id });
    if (now.fight && !old.fight) see("kavga başladı", "kavga");
    if (now.over && !old.over) see("hayat bitti", "son");
    const taken = ["nezaret", "tutuklu", "cezaevi", "hastane", "kaldirim"];
    if (b.held !== a.held && taken.includes(b.held ?? "")) see(`alındı: ${b.held}`, "polis", "mahkeme", "hastane", "hal");
    if (!b.held && taken.slice(0, 3).includes(a.held ?? "")) see("serbest", "polis", "mahkeme");
    if (b.law.trial && !a.law.trial) see("dava açıldı", "mahkeme", "polis");
    if (b.rent.owed > a.rent.owed) see("kira günü", "kira");
    if ((b.done.evicted ?? 0) === (a.done.evicted ?? 0) && b.home.tier !== a.home.tier) see("başka eve indi", "ev");
    if ((b.done.evicted ?? 0) > (a.done.evicted ?? 0)) see("evden çıkarıldı", "ev");
    if ((b.gas ?? 0) > (a.gas ?? 0)) see("gaz kesildi", "fatura");
    for (const k in b.bills?.cut ?? {}) if (!(k in (a.bills?.cut ?? {}))) see(`kesildi: ${k}`, "fatura");
    if ((b.fin.card?.miss ?? 0) > (a.fin.card?.miss ?? 0)) see("ekstre ödenmedi", "borc");
    if ((b.body.flu ?? 0) > m && (a.body.flu ?? 0) <= m - 1) see("grip", "hastalik");
    if (b.body.ill && !a.body.ill) see("hastalandı", "hastalik");
    if (b.crew.raid && !a.crew.raid) see("baskın geliyor", "baskin");
    if ((b.fin.loan?.missed ?? 0) > (a.fin.loan?.missed ?? 0)) see("taksit kaçtı", "borc");
    if (b.fin.icra && !a.fin.icra) see("icra", "borc");
    if ((b.fin.icra?.stage ?? 0) > (a.fin.icra?.stage ?? 0)) see("haciz", "borc");
    for (const x of a.phone.ious) if (x.v < 0 && x.due > m - 1 && x.due <= m) see(`borç günü: ${x.who}`, "borc");
    if (b.love.kids.length > a.love.kids.length || (b.love.expecting && !a.love.expecting)) see("bebek", "aile");
    if (b.love.divorce && !a.love.divorce) see("boşanma davası", "aile");
    if (b.love.stage < a.love.stage) see("ayrılık", "aile");
    if (b.house.items.length + b.house.box.length < a.house.items.length + a.house.box.length) see("hırsız", "ev");
    const at = b.career.at,
      asked = a.career.at;
    if (at && (!asked || at.k !== asked.k || at.m !== asked.m || (at.step ?? 0) !== (asked.step ?? 0))) see(`soruldu: ${at.k} ${at.what ?? ""}`, at.k === "can" ? "can" : at.k === "sinav" ? "okul" : at.k === "asker" ? "asker" : at.k === "icerde" ? "polis" : at.k === "nizam" ? "baskin" : at.k === "huy" || at.k === "hal" ? "hal" : at.k === "un" || at.k === "mah" || at.k === "aks" || at.k === "dis" ? "davet" : at.k === "kiraci" || at.k === "kapi" ? "mulk" : at.k === "para" ? (at.id === "kur" ? "borc" : at.id === "gun" || at.id === "gunde" ? "davet" : "ev") : at.k === "takvim" ? "davet" : at.k === "aile" ? "aile" : "is");
    if (b.family?.visit && m >= b.family.visit.from && m - 1 < b.family.visit.from && !["cezaevi", "tutuklu", "nezaret", "asker", "hastane"].includes(b.held ?? "")) see("kapıda misafir", "aile");
    if (a.held === "memleket" && b.held !== "memleket") see("memleketten döndü", "aile");
    if (a.love.plan?.on && !b.love.plan?.on && a.love.stage === 3 && b.love.stage === 3 && !at && b.held !== "dugun") see("sandalye boş kaldı", "aile");
    if (a.held === "asker" && b.held !== "asker") see("askerden döndü", "asker");
    if (a.held === "uzak" && b.held !== "uzak") see("yoldan döndü", "ev");
    if (a.held === "cezaevi" && !b.held) see("kapı açıldı", "polis");
    if (a.career.job && !b.career.job) see("işini kaybetti", "isten");
    if (a.shop && !b.shop) see("dükkân battı", "borc");
    if (b.money + b.fin.bank < 5 && a.money + a.fin.bank >= 25) see("para bitti", "hal");
    return out;
  };
}

export type Report = { seed: number; kind: string; seen: number; stops: number; missed: string[]; idle: string[]; byKind: Record<string, number> };
export function watchOver(seed: number, days: number): Report {
  const { w, kind } = setUp(seed),
    eye = minutes(),
    p = beginPass(w, minuteOf(w) + days * DAY),
    rep: Report = { seed, kind, seen: 0, stops: 0, missed: [], idle: [], byKind: {} };
  eye(w);
  while (minuteOf(w) < p.to && !w.over) {
    const stops: Stop[] = passMinute(w, p),
      seen = eye(w),
      day = `gün ${dayOf(minuteOf(w))}`;
    rep.seen += seen.length;
    rep.stops += stops.length;
    for (const s of stops) rep.byKind[s.k] = (rep.byKind[s.k] ?? 0) + 1;
    for (const e of seen) if (!stops.some((s) => (e.msg !== undefined && s.msg === e.msg) || e.may.includes(s.k))) rep.missed.push(`${day} ${e.what}`);
    if (stops.length) {
      if (w.fight) w.fight = null; // walked away from
      resumePass(w, p);
    }
  }
  return rep;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const seeds = Number(process.argv[2] ?? 200),
    days = Number(process.argv[3] ?? 14),
    from = Number(process.argv[4] ?? 1),
    all: Report[] = [];
  for (let s = from; s < from + seeds; s++) {
    const r = watchOver(s, days);
    all.push(r);
    for (const q of r.missed) console.log(`KAÇTI ${s} (${r.kind}) ${q}`);
  }
  const kinds: Record<string, number> = {};
  for (const r of all) for (const k in r.byKind) kinds[k] = (kinds[k] ?? 0) + r.byKind[k];
  console.log(`${all.length} hayat × ${days} gün · görülmesi gereken ${all.reduce((s, r) => s + r.seen, 0)} · durma ${all.reduce((s, r) => s + r.stops, 0)} · kaçan ${all.reduce((s, r) => s + r.missed.length, 0)}`);
  console.log(JSON.stringify(kinds));
}
