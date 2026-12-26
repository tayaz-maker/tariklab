import test from "node:test";
import assert from "node:assert/strict";
import type { World } from "../core/types.ts";
import { DAY, TPM, dowOf, hm, minuteOf, todOf } from "../core/time.ts";
import { createWorld } from "../sim/create.ts";
import { step } from "../sim/engine.ts";
import { bringForward, decodeSave, encodeSave } from "../sim/save.ts";
import { findPath } from "../sim/path.ts";
import { fightAct, fightClose } from "../sim/crime/fight.ts";
import { answer } from "../sim/phone.ts";
import { serviceAct, serviceView } from "../sim/services.ts";
import { findTarget, priceFor, talkChoose, talkStart } from "../sim/player.ts";
import { leadOf } from "../sim/time/guide.ts";
import { ABLE, canLead, crewLead, crewMinute, handOf, income, keepers, mine, posted, room, setHow, setJob, standers, wages } from "../sim/crime/crew.ts";
import { TURFS, turfAt, turfDef } from "../world/crime/turf.ts";
import { PROPS, SERVICES, SPOTS, isOpen } from "../world/map.ts";

const keep = (w: World): void => {
  w.player.hunger = 15;
  w.player.energy = 90;
  w.player.stats.saglik = 95;
};
const run = (w: World, minutes: number, each?: () => void): void => {
  for (let i = 0; i < minutes * TPM; i++) {
    step(w);
    if (w.tick % TPM === 0) {
      keep(w);
      each?.();
    }
  }
};
const until = (w: World, ok: (m: number) => boolean, most = 9 * DAY): void => {
  for (let i = 0; i < most && !ok(minuteOf(w)); i++) run(w, 1);
};
/** A life with a name and some people of its own. */
function withCrew(seed: number, ids = ["baris", "mahmut", "ferhat", "kamil"]): World {
  const w = createWorld(seed, "Ada", undefined, false),
    p = w.player;
  p.law.racon = 46;
  p.stats.nufuz = 26;
  p.money = 3000;
  p.x = 10.5;
  p.y = 5.5;
  for (const id of ids) {
    w.npcs.find((n) => n.id === id)!.rel.player = 60;
    p.crew.hands.push({ id, sadik: 70, ucret: ABLE[id].ucret, job: "bos", turf: "carsi", since: 0, usta: 0, out: 0, why: "", borc: 0, goz: 0 });
    p.phone.who.push(id);
  }
  return w;
}
const fightOut = (w: World): string => {
  for (let k = 0; k < 80 && w.fight && !w.fight.done; k++) {
    keep(w);
    fightAct(w, "vur");
  }
  const how = w.fight!.done;
  fightClose(w);
  w.player.held = null;
  return how;
};

test("the four corners can be stood at, from the street, and nothing else is in the way", () => {
  assert.deepEqual(TURFS.map((t) => turfAt(...t.corner)), TURFS.map((t) => t.id));
  for (const t of TURFS) {
    const [x, y] = t.corner;
    for (const [a, b] of [[0, 0], [-1.2, 0.1], [1.2, 0.1], [0, 1.1]]) assert.ok(isOpen(Math.floor(x + a), Math.floor(y + b)), `${t.id} ${a},${b}`);
    assert.ok(findPath(10.5, 9.5, x, y).length, t.id);
    assert.ok(PROPS.every((p) => Math.floor(p.x) !== Math.floor(x) || Math.floor(p.y) !== Math.floor(y)), t.id);
    for (const s of SERVICES) assert.ok(Math.hypot(s.x - x, s.y - y) > 1.6, `${t.id} is on top of ${s.id}`);
    for (const id in SPOTS) assert.ok(Math.hypot(SPOTS[id].x - x, SPOTS[id].y - y) > 0.8, `${t.id} is on ${id}`);
    assert.ok(keepers(createWorld(1, "Ada", undefined, false), t.id).length >= 3, `${t.id} has shops`);
  }
});

test("nobody follows a stranger; a name, a friend and a good word make the first of a crew", () => {
  const w = createWorld(3),
    p = w.player,
    n = w.npcs.find((q) => q.id === "baris")!;
  until(w, (m) => todOf(m) === hm(11));
  const ask = (): boolean => {
    Object.assign(n, { x: p.x + 1, y: p.y, hidden: null, path: [], pi: 0, act: { type: "idle", until: minuteOf(w) + 60 } });
    w.convo = null;
    assert.ok(talkStart(w, "baris"));
    return w.convo!.opts.some((o) => o.id === "tayfa:sor");
  };
  p.x = 22.5;
  p.y = 14.5;
  assert.ok(!canLead(p) && !ask());
  p.law.racon = 12;
  assert.ok(!ask(), "not on nodding terms yet");
  n.rel.player = 45;
  assert.ok(ask());
  assert.match(w.convo!.opts.find((o) => o.id === "tayfa:sor")!.label, /haftada ₺120.*🎲 Karizma/);
  for (let k = 0; k < 40 && !handOf(p, "baris"); k++) {
    p.crew.f["sor:baris"] = 0;
    n.rel.player = 45;
    if (ask()) talkChoose(w, "tayfa:sor");
  }
  assert.ok(handOf(p, "baris"), "he says yes in the end");
  assert.ok(p.crew.name && p.phone.who.includes("baris"));
  assert.equal(room(p), 1, "and with so small a name there is room for one");
  // somebody of nineteen has a mother
  p.law.racon = 40;
  const em = w.npcs.find((q) => q.id === "emre")!,
    ma = w.npcs.find((q) => q.id === "hatice")!;
  em.rel.player = 60;
  ma.rel.player = 30;
  for (let k = 0; k < 40 && !handOf(p, "emre"); k++) {
    p.crew.f["sor:emre"] = 0;
    Object.assign(em, { x: p.x + 1, y: p.y, hidden: null, path: [], pi: 0, act: { type: "idle", until: minuteOf(w) + 60 } });
    w.convo = null;
    talkStart(w, "emre");
    talkChoose(w, "tayfa:sor");
  }
  assert.ok(handOf(p, "emre") && ma.rel.player! < 20, "and she has heard");
});

test("whoever is sent to a corner really stands there in the evening, and an empty corner becomes the player's", () => {
  const w = withCrew(5);
  setJob(w, "baris", "nobet", "rihtim");
  setJob(w, "mahmut", "nobet", "rihtim");
  let there = 0;
  until(w, (m) => todOf(m) === hm(18), 2 * DAY);
  run(w, 6 * 60, () => (there += posted(w, "rihtim").length));
  assert.ok(there > 6 * 60 * 1.2, `${there} minutes between the two of them`);
  assert.equal(w.turf.rihtim.who, "");
  until(w, () => w.turf.rihtim.who === "sen", 6 * DAY);
  assert.equal(w.turf.rihtim.who, "sen");
  assert.deepEqual(mine(w), ["rihtim"]);
  const grip = w.turf.rihtim.grip;
  run(w, 2 * DAY);
  assert.ok(w.turf.rihtim.grip > grip, "and is held tighter by the day");
  for (const h of w.player.crew.hands) h.job = "bos";
  const top = w.turf.rihtim.grip;
  run(w, 3 * DAY);
  assert.ok(w.turf.rihtim.grip < top, "nobody there, and it slips");
});

test("looked after, a quarter pays little and thinks well of the player; bled, it pays more and leaves a file", () => {
  const year = (how: "koru" | "harac"): { kasa: number; rel: number; itibar: number; heat: number; charges: number; price: number } => {
    const w = withCrew(7, ["baris", "ferhat"]),
      p = w.player;
    w.turf.carsi = { who: "sen", grip: 80 };
    p.crew.how.carsi = "koru";
    if (how === "harac") setHow(w, "carsi", "harac");
    p.stats.itibar = 40;
    setJob(w, "baris", "nobet", "carsi");
    setJob(w, "ferhat", "topla", "carsi");
    for (const r of Object.values(w.rivals)) r.sulh = 1e9;
    let paid = 0,
      heat = 0;
    for (let d = 0; d < 35; d++) {
      run(w, DAY);
      paid += p.crew.kasa;
      p.crew.kasa = 0;
      for (const h of p.crew.hands) Object.assign(h, { borc: 0, sadik: 80 });
      heat = Math.max(heat, p.law.heat);
    }
    const k = keepers(w, "carsi");
    return { kasa: paid, rel: k.reduce((s, n) => s + (n.rel.player ?? 0), 0) / k.length, itibar: p.stats.itibar, heat, charges: p.law.charges.length, price: priceFor(k.find((n) => n.job?.sells?.includes("su"))!, "su", p) };
  };
  const kind = year("koru"),
    hard = year("harac");
  assert.ok(hard.kasa > kind.kasa * 1.5, `${hard.kasa} against ${kind.kasa}`);
  assert.ok(kind.rel > hard.rel + 12, `${kind.rel} against ${hard.rel}`);
  assert.ok(kind.itibar > hard.itibar + 4);
  assert.ok(hard.heat > kind.heat);
  assert.ok(kind.price <= hard.price);
});

test("Friday is pay day: from the box, or it is owed; owed too long, they go", () => {
  const w = withCrew(9, ["baris", "ferhat"]),
    p = w.player,
    c = p.crew;
  c.kasa = wages(p) + 50;
  until(w, (m) => dowOf(m) === 4 && todOf(m) === hm(18, 31));
  assert.equal(c.kasa, 50);
  assert.ok(c.hands.every((h) => h.borc === 0));
  until(w, (m) => dowOf(m) === 3);
  until(w, (m) => dowOf(m) === 4 && todOf(m) === hm(18, 31));
  assert.ok(c.hands.every((h) => h.borc === 1));
  const q = [...p.phone.msgs].reverse().find((x) => x.ref === "haftalik")!;
  assert.match(q.text, /eksik/);
  p.money = 1000;
  p.fin.bank = 0;
  const before = c.hands.map((h) => h.sadik);
  assert.match(answer(w, q.id, "cep"), /dağıtıldı/);
  assert.equal(p.money, 1000 - wages(p));
  assert.ok(c.hands.every((h, i) => h.borc === 0 && h.sadik > before[i]));
  // and if nothing is ever paid
  run(w, 42 * DAY);
  assert.ok(!handOf(p, "baris"), "nobody works for nothing for ever");
  assert.ok(handOf(p, "ferhat"), "though a loyal one bears it longer");
  run(w, 40 * DAY);
  assert.equal(c.hands.length, 0);
  assert.ok(p.phone.msgs.some((x) => /ödemedin/.test(x.text)));
});

test("a corner in somebody else's hands is asked for at night, with fists; it gives way a little at a time, and the chief comes last", () => {
  const w = withCrew(11),
    p = w.player;
  until(w, (m) => todOf(m) === hm(15));
  const [cx, cy] = turfDef("selvili").corner;
  p.x = cx;
  p.y = cy + 0.4;
  w.npcs.forEach((n) => (n.hidden = "away"));
  assert.equal(findTarget(w)?.id, "kose");
  assert.equal(serviceView(w, "kose").groups[0].actions[0].off, "köşe şimdi boş");
  assert.equal(standers(w).length, 0);
  until(w, (m) => todOf(m) === hm(20));
  assert.ok(standers(w).some((s) => s.id.startsWith("kose:selvili")), "his men are there now");
  let nights = 0,
    boss = false;
  p.rpg.attr.beden = 9;
  for (; nights < 12 && w.turf.selvili.who !== "sen"; nights++) {
    until(w, (m) => todOf(m) === hm(21));
    p.x = cx;
    p.y = cy + 0.4;
    p.held = null;
    p.sleepUntil = 0;
    w.convo = null;
    const grip = w.turf.selvili.grip;
    serviceAct(w, "kose", "dik", 0);
    assert.equal(w.fight?.why, "kose");
    boss ||= w.fight!.name === "Bulut Ferdi";
    if (fightOut(w) === "yendi" && !boss) assert.ok(w.turf.selvili.grip < grip - 15);
    assert.match(serviceView(w, "kose").groups[0].actions.map((a) => a.off ?? "").join(), /bu gece|böyle|gün/, "once a night");
    run(w, 5 * 60);
  }
  assert.equal(w.turf.selvili.who, "sen", `after ${nights} nights`);
  assert.ok(boss && nights >= 2, "the chief stood there himself at the end");
  assert.equal(w.rivals.bulut.men, 0, "and his crew went with him");
});

test("a raid is announced by the man at the corner; met, tolerated or given up, each has its price", () => {
  const raid = (seed: number): [World, string] => {
    const w = withCrew(seed),
      p = w.player;
    w.turf.rihtim = { who: "sen", grip: 60 };
    p.crew.how.rihtim = "koru";
    setJob(w, "mahmut", "nobet", "rihtim");
    setJob(w, "kamil", "nobet", "rihtim");
    for (const q of Object.values(w.rivals)) q.kin = 55;
    // both of them stay at their corner until it comes: some evenings nobody comes, and whoever is not paid for three weeks goes home
    until(w, () => {
      for (const h of p.crew.hands) h.sadik = Math.max(h.sadik, 70);
      return !!p.crew.raid;
    }, 60 * DAY);
    assert.ok(p.crew.raid, `${seed}: sooner or later somebody comes`);
    const q = [...p.phone.msgs].reverse().find((x) => x.ref === "baskin");
    assert.ok(q && p.crew.raid!.told, "somebody saw them coming");
    return [w, String(q.id)];
  };
  // going there
  const [w, id] = raid(21),
    p = w.player,
    r = p.crew.raid!;
  answer(w, Number(id), "gel");
  assert.equal(leadOf(w)?.id, "baskin");
  assert.deepEqual(crewLead(w)!.at, turfDef("rihtim").corner);
  for (let i = 0; i < 400 * TPM && !w.fight; i++) {
    [p.x, p.y] = [turfDef("rihtim").corner[0], turfDef("rihtim").corner[1] + 1.5];
    p.held = null;
    p.sleepUntil = 0;
    w.convo = null;
    keep(w);
    step(w);
  }
  assert.equal(w.fight?.why, "baskin");
  assert.ok(minuteOf(w) >= r.m);
  assert.ok(w.fight!.with!.length >= 1, "and not alone");
  p.rpg.attr.beden = 10;
  const grip = (w.turf.rihtim.grip = 50),
    kin = w.rivals[r.by].kin;
  assert.equal(fightOut(w), "yendi");
  assert.ok(w.turf.rihtim.grip > grip && w.rivals[r.by].kin < kin && !p.crew.raid);
  // giving it up
  const [v, no] = raid(22),
    g = v.turf.rihtim.grip;
  answer(v, Number(no), "cekil");
  assert.ok(v.turf.rihtim.grip < g - 15 && !v.player.crew.raid);
  // leaving it to them: it is settled without the player, one way or the other
  let held = 0,
    lost = 0;
  for (let s = 30; s < 40; s++) {
    const [u] = raid(s),
      was = u.turf.rihtim.grip;
    until(u, () => !u.player.crew.raid, DAY);
    if (u.turf.rihtim.who === "sen" && u.turf.rihtim.grip >= was) held++;
    else lost++;
  }
  assert.ok(held >= 2 && held + lost === 10, `${held} held, ${lost} lost`);
});

test("a promise to come that is not kept costs more than staying away", () => {
  const w = withCrew(23),
    p = w.player;
  w.turf.carsi = { who: "sen", grip: 50 };
  setJob(w, "mahmut", "nobet", "carsi");
  w.rivals.keten.kin = 100;
  until(w, () => !!p.crew.raid?.told, 30 * DAY);
  const q = [...p.phone.msgs].reverse().find((x) => x.ref === "baskin")!,
    before = handOf(p, "ferhat")!.sadik;
  answer(w, q.id, "gel");
  p.x = 100;
  p.y = 24;
  until(w, () => !p.crew.raid, DAY);
  assert.ok(handOf(p, "ferhat")!.sadik < before - 4);
  assert.ok(p.crew.log.some((l) => /gelmedin/.test(l.text)));
});

test("the cold and the greedy are courted by the other side: first a whisper, then a face-to-face, then the box is gone", () => {
  const start = (seed: number): World => {
    const w = withCrew(seed, ["kamil", "baris"]),
      p = w.player,
      h = handOf(p, "kamil")!;
    w.turf.carsi = { who: "sen", grip: 60 };
    w.rivals.keten.kin = 40;
    w.rivals.keten.sulh = 1e9;
    w.rivals.bulut.sulh = 1e9;
    h.sadik = 13;
    p.crew.kasa = 3000;
    return w;
  };
  // left alone he goes, and takes the box with him
  const w = start(31),
    p = w.player;
  until(w, () => !handOf(p, "kamil"), 40 * DAY);
  assert.ok(p.phone.msgs.some((q) => q.ref === "ihbar:kamil"), "it was whispered beforehand");
  assert.ok(p.crew.kasa < 700, `${p.crew.kasa} left in the box`);
  assert.ok(p.done.betrayed === 1 && w.rivals.keten.men >= 6);
  // and there is an account to settle
  const n = w.npcs.find((q) => q.id === "kamil")!;
  until(w, (m) => todOf(m) === hm(12));
  Object.assign(n, { x: p.x + 1, y: p.y, hidden: null, path: [], pi: 0, act: { type: "idle", until: minuteOf(w) + 60 } });
  w.convo = null;
  p.held = null;
  p.sleepUntil = 0;
  talkStart(w, "kamil");
  const cash = p.money;
  assert.ok(talkChoose(w, "tayfa:affet"));
  assert.ok(p.money > cash, "he had kept half");
  // asked to his face in time, he may stay
  let stayed = 0;
  for (let s = 41; s < 53; s++) {
    const v = start(s),
      q = v.player,
      e = v.npcs.find((x) => x.id === "kamil")!;
    until(v, () => !!handOf(q, "kamil")?.sezildi, 30 * DAY);
    q.held = null;
    q.sleepUntil = 0;
    q.rpg.attr.zihin = 6;
    Object.assign(e, { x: q.x + 1, y: q.y, hidden: null, path: [], pi: 0, act: { type: "idle", until: minuteOf(v) + 60 } });
    v.convo = null;
    assert.ok(talkStart(v, "kamil"));
    assert.ok(talkChoose(v, "tayfa:yuzles"));
    if (handOf(q, "kamil")!.sadik > 40) stayed++;
  }
  assert.ok(stayed >= 5 && stayed <= 12, `${stayed} of 12`);
});

test("the crews move without the player too, and a life with a crew survives a save", () => {
  const w = createWorld(51, "Ada", undefined, false);
  for (let m = 0; m < 200 * DAY; m++) if (todOf(m) === hm(4, 10)) crewMinute(w, m);
  assert.ok(w.turf.carsi.who !== "" || w.turf.rihtim.who !== "", "an empty corner does not stay empty for ever");
  assert.ok(w.turf.degirmen.who === "keten" && w.turf.selvili.who === "bulut");
  const v = withCrew(52);
  setJob(v, "baris", "nobet", "carsi");
  run(v, 2 * DAY);
  const copy = decodeSave(encodeSave(v));
  run(v, DAY);
  run(copy, DAY);
  assert.equal(encodeSave(copy), encodeSave(v));
  // an older life is handed its quarters
  const old = JSON.parse(JSON.stringify(v)) as World;
  for (const k of ["turf", "rivals", "talk"]) Reflect.deleteProperty(old, k);
  Reflect.deleteProperty(old.player, "crew");
  bringForward(old);
  assert.equal(old.turf.degirmen.who, "keten");
  assert.deepEqual(old.player.crew.hands, []);
  run(old, 60);
  assert.equal(income(old, "carsi"), 0);
});
