import test from "node:test";
import assert from "node:assert/strict";
import type { Npc, World } from "../core/types.ts";
import { DAY, TPM, dayOf, hm, minuteOf } from "../core/time.ts";
import { createWorld } from "../sim/create.ts";
import { crimeView, record } from "../sim/crime/crime.ts";
import { step } from "../sim/engine.ts";
import { answer } from "../sim/phone.ts";
import { talkChoose, talkStart } from "../sim/player.ts";
import { ENVELOPE, FARE, GONE, chance, copOptions, covered, price, sawOf, witnessLines, witnessMinute, witnessOptions } from "../sim/crime/witness.ts";
import { ASK, FRIEND, HOW, LINE, SLIP } from "../world/crime/witness.ts";

/** An afternoon with everybody else out of the way, and one of them two steps off. */
function life(id = "nuri", rel = 10, seed = 5): [World, Npc] {
  const w = createWorld(seed, "Deniz", undefined, true, {}),
    p = w.player;
  w.tick = (40 * DAY + hm(15) - 300) * TPM;
  Object.assign(p, { x: 24.5, y: 20.5, money: 9000, hunger: 10, energy: 90 });
  p.career.next = 1e9;
  if (p.family) p.family.next = 1e9;
  p.rent.due = 1e9;
  p.phone.plan = 1e9;
  for (const n of w.npcs) Object.assign(n, n.id === id ? { hidden: null, x: 25.7, y: 20.5, path: [], pi: 0 } : { hidden: "away" });
  const n = w.npcs.find((q) => q.id === id)!;
  n.rel.player = rel;
  p.met[id] = { n: 1, day: 0, facts: 0, small: 0, news: 0 };
  return [w, n];
}
const seen = (rel = 10, seed = 5, k = "gasp"): [World, Npc] => {
  const [w, n] = life("nuri", rel, seed);
  record(w, k, 0.9, 20);
  return [w, n];
};

test("what is written down has a name beside it when somebody looked on, and none when nobody did", () => {
  const [w, n] = seen();
  assert.equal(w.player.law.charges[0].who, "nuri");
  assert.deepEqual(witnessLines(w), [[n.title, "yağma (gasp) · çok iyi görmüş"]]);
  assert.ok(crimeView(w, "karakol").lines.some(([a]) => a === "Yağma (gasp)"));
  assert.ok(crimeView(w, "suc").groups.some((g) => g.title === "Görenler"));
  const [v, m] = life();
  Object.assign(m, { x: 60 });
  record(v, "gasp", 0.5, 20);
  assert.equal(v.player.law.charges[0].who, undefined);
  record(v, "kacma", 0.5, 20);
  assert.ok(!crimeView(v, "suc").groups.some((g) => g.title === "Görenler"));
  // a policeman is not a witness, he is the rest of it
  const [q, c] = life("derya");
  if (c.job?.route === "devriye") {
    record(q, "darp", 0.8, 10);
    assert.equal(q.player.law.charges[0].who, undefined);
  }
});

test("somebody who is fond of one has seen nothing, and writes to say so", () => {
  const [w, n] = life("nuri", 80);
  w.player.phone.who.push("nuri");
  record(w, "gasp", 0.9, 20);
  const c = w.player.law.charges[0];
  assert.ok(c.proof < 0.6 && c.sus?.how === "rica" && c.sus.was > 0.75);
  assert.deepEqual(witnessOptions(w, n), [], "there is nothing left to ask");
  witnessMinute(w, 41 * DAY + hm(9, 40));
  assert.ok(w.player.phone.msgs.some((q) => q.from === "nuri" && FRIEND.includes(q.text)));
});

test("four ways to talk about it: each has its price, each makes the file thinner, and a refusal lasts a fortnight", () => {
  const tried: Record<string, { ok: number; no: number; proof: number[] }> = {};
  for (const how of Object.keys(ASK)) for (let seed = 1; seed <= 40; seed++) {
    const [w, n] = seen(20, seed),
      c = w.player.law.charges[0],
      was = c.proof,
      had = w.player.money,
      t = (tried[how] ??= { ok: 0, no: 0, proof: [] });
    talkStart(w, "nuri", true);
    assert.ok(w.convo!.opts.some((o) => o.id === `tanik:${how}`), how);
    talkChoose(w, `tanik:${how}`);
    if (c.sus) {
      t.ok++;
      t.proof.push(c.proof / was);
      assert.equal(c.sus.how, how);
      assert.equal(sawOf(w, "nuri"), undefined);
      assert.ok(witnessLines(w)[0][1].endsWith(HOW[how]));
    } else {
      t.no++;
      assert.ok(c.no! >= minuteOf(w) + 13 * DAY);
      assert.ok(!w.convo?.opts.some((o) => o.id.startsWith("tanik:")), "one does not ask again today");
      if (how === "korku") assert.ok(c.proof > was && w.player.law.charges.length === 2, "and now there are two things to tell");
    }
    assert.equal(had - w.player.money, how === "borc" ? price(c) : how === "yol" ? FARE : 0);
    if (how === "yol") {
      assert.equal(n.hidden, "away");
      assert.equal(w.convo, null);
    }
  }
  assert.equal(tried.borc.no + tried.yol.no, 0, "money is not rolled for");
  assert.ok(tried.rica.ok > 2 && tried.rica.no > 8 && tried.korku.ok > 5 && tried.korku.no > 5, JSON.stringify(tried));
  const of = (how: string): number => tried[how].proof[0];
  assert.ok(of("yol") < of("korku") && of("korku") < of("borc") && of("borc") < of("rica") && of("rica") < 0.5);
  // whom one knows well is easier to ask, and whoever is feared is easier to frighten
  const [a, n] = seen(5),
    [b, m] = seen(50);
  assert.ok(chance(b, m, "rica") > chance(a, n, "rica") + 0.2);
  a.player.law.racon = 80;
  assert.ok(chance(a, n, "korku") > 0.7);
  // a small thing does not send anybody to their mother's; an empty purse helps nobody
  const [s, q] = seen(10, 5, "tezgah");
  assert.ok(!witnessOptions(s, q).some((o) => o.id === "tanik:yol"));
  s.player.money = s.player.fin.bank = 0;
  talkStart(s, "nuri", true);
  talkChoose(s, "tanik:borc");
  assert.ok(!s.player.law.charges[0].sus);
});

test("whoever was sent to their mother's comes back on the ferry when the month is over", () => {
  const [w, n] = seen();
  talkStart(w, "nuri", true);
  talkChoose(w, "tanik:yol");
  const until = minuteOf(w) + GONE;
  w.tick = (until - DAY - 300) * TPM;
  const free = (): void => {
    Object.assign(w.player, { held: null, sleepUntil: 0, hunger: 10, energy: 90 });
    w.player.career.at = null;
    w.convo = null;
  };
  for (let i = 0; i < 600 * TPM && n.hidden !== null; i++) {
    free();
    step(w);
  }
  assert.equal(n.hidden, "away", "not a day sooner");
  for (let i = 0; i < 2 * DAY * TPM && n.hidden === "away"; i++) {
    free();
    step(w);
  }
  assert.notEqual(n.hidden, "away");
});

test("nobody keeps it for ever: the frightened least, the one who was asked longest", () => {
  const slips = (how: string): number => {
    let n = 0;
    for (let seed = 1; seed <= 60; seed++) {
      const [w] = life("nuri", 10, seed);
      w.player.law.charges = [{ k: "gasp", m: 0, proof: 0.3, who: "nuri", sus: { how, m: 40 * DAY, was: 0.8 } }];
      for (let d = 44; d < 104; d++) witnessMinute(w, d * DAY + hm(12, 10));
      const c = w.player.law.charges[0];
      if (!c.sus) {
        n++;
        assert.ok(c.proof > 0.85);
        assert.ok(w.feed.some((q) => SLIP.some((x) => q.text.endsWith(x.replace("{t}", "").trim()))));
      }
    }
    return n;
  };
  const [asked, paid, scared] = ["rica", "borc", "korku"].map(slips);
  assert.ok(asked < paid && paid < scared && scared < 50 && asked < 16, `${asked}, ${paid}, ${scared} of 60 in two months`);
});

test("the commissioner: a word, an envelope, a warning; and what it costs to have him for a friend", () => {
  const cold = life("kenan");
  cold[0].player.law.racon = 0;
  cold[0].player.stats.nufuz = 0;
  assert.deepEqual(copOptions(...cold), [], "he does not talk to just anybody");
  let ok = 0;
  for (let seed = 1; seed <= 30; seed++) {
    const [w] = life("kenan", 30, seed);
    w.player.law.racon = 30;
    talkStart(w, "kenan", true);
    talkChoose(w, "tanik:kur");
    if (w.player.law.hat) ok++;
    else assert.deepEqual(copOptions(w, w.npcs.find((n) => n.id === "kenan")!), [], "and not twice in three weeks");
  }
  assert.ok(ok > 5 && ok < 28, `${ok} of 30`);
  const [w, n] = life("kenan", 30);
  const l = w.player.law;
  l.racon = 40;
  l.heat = 50;
  l.hat = { since: minuteOf(w), paid: 0, said: 0, miss: 0 };
  assert.deepEqual(copOptions(w, n).map((o) => o.id), ["tanik:bilgi-keten", "tanik:bilgi-bulut", "tanik:zarf", "tanik:mesafe"]);
  const men = w.rivals.keten.men,
    heat = l.heat;
  talkStart(w, "kenan", true);
  talkChoose(w, "tanik:bilgi-keten");
  assert.ok(l.heat < heat && w.rivals.keten.men === men - 1);
  assert.ok(!copOptions(w, n).some((o) => o.id.startsWith("tanik:bilgi")), "there is not something new every day");
  assert.equal(covered(w), false);
  const had = w.player.money;
  talkChoose(w, "tanik:zarf");
  assert.equal(had - w.player.money, ENVELOPE);
  assert.ok(covered(w) && covered(w, minuteOf(w) + 29 * DAY) && !covered(w, minuteOf(w) + 31 * DAY));
  // whom he looks past cools down faster
  const cool = (paid: boolean): number => {
    const [x] = life("nuri");
    x.player.law.heat = 20;
    if (paid) x.player.law.hat = { since: minuteOf(x), paid: minuteOf(x) + 30 * DAY, said: 0, miss: 0 };
    for (let i = 0; i < 6 * 60 * TPM; i++) {
      if (x.player.career.at) x.player.career.at = null;
      Object.assign(x.player, { hunger: 10, energy: 90 });
      step(x);
    }
    return x.player.law.heat;
  };
  assert.ok(20 - cool(true) > (20 - cool(false)) * 1.4);
});

test("an envelope that does not come twice, or a line that is cut, opens a drawer", () => {
  const drawer = (): [World, Npc] => {
    const [w, n] = life("kenan", 30);
    w.player.law.hat = { since: minuteOf(w) - 30 * DAY, paid: minuteOf(w) - DAY, said: 0, miss: 0 };
    w.player.law.arsiv = [{ k: "darp", m: 0, proof: 0.4 }, { k: "soygun", m: 0, proof: 0.5 }];
    w.player.law.charges = [];
    return [w, n];
  };
  const [w] = drawer();
  let day = dayOf(minuteOf(w));
  for (let k = 0; k < 2; k++) {
    for (; w.player.phone.msgs.filter((q) => q.kind === "hat").length <= k; day++) witnessMinute(w, day * DAY + hm(10, 50));
    const q = w.player.phone.msgs.filter((x) => x.kind === "hat")[k];
    assert.ok(LINE.sor.includes(q.text));
    w.tick = (q.m + 5 - 300) * TPM;
    minuteOf(w);
    assert.equal(answer(w, q.id, "yok"), LINE.zarf.yok);
  }
  assert.equal(w.player.law.hat, undefined);
  for (let d = day; d < day + 6; d++) witnessMinute(w, d * DAY + hm(12, 10));
  assert.equal(w.player.law.charges.length, 1);
  assert.equal(w.player.law.charges[0].k, "soygun", "the last thing put away is the first to come out");
  assert.ok(w.feed.some((q) => q.text === LINE.acildi));
  // paid from the telephone the line holds
  const [v] = drawer();
  for (let d = day; !v.player.phone.msgs.some((q) => q.kind === "hat"); d++) witnessMinute(v, d * DAY + hm(10, 50));
  const q = v.player.phone.msgs.find((x) => x.kind === "hat")!;
  v.tick = (q.m + 5 - 300) * TPM;
  answer(v, q.id, "zarf");
  assert.ok(covered(v));
  // and whoever says it to his face has five days
  const [u] = drawer();
  talkStart(u, "kenan", true);
  talkChoose(u, "tanik:mesafe");
  assert.equal(u.convo!.text, LINE.mesafe.ok);
  assert.ok(u.player.law.acil! - minuteOf(u) === 5 * DAY);
});

test("what is said about it is whole", () => {
  const all = [...Object.values(ASK).flatMap((q) => [q.label, ...q.ok, ...q.no]), ...FRIEND, ...SLIP, LINE.kur.ok, LINE.kur.no, ...LINE.selam, ...Object.values(LINE.bilgi), ...LINE.zarf.ok, LINE.zarf.yok, ...LINE.sor, ...LINE.uyari, LINE.mesafe.ok, LINE.acildi, LINE.mufettis];
  for (const t of all) {
    assert.ok(t.length > 6 && t.length < 230, t);
    assert.doesNotMatch(t.replace(/\{t\}/g, "X"), /[{}]|undefined| {2}/, t);
  }
  assert.equal(new Set(all).size, all.length);
});
