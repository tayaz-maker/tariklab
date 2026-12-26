import test from "node:test";
import assert from "node:assert/strict";
import type { Ad, Item, Npc, World } from "../core/types.ts";
import { DAY, TPM, dayOf, dowOf, hm, minuteOf, todOf } from "../core/time.ts";
import { createWorld } from "../sim/create.ts";
import { stepMany } from "../sim/engine.ts";
import { decodeSave, encodeSave } from "../sim/save.ts";
import { answer } from "../sim/phone.ts";
import { findTarget, interact, talkChoose, talkStart } from "../sim/player.ts";
import { recall } from "../sim/people/memory.ts";
import { leadOf } from "../sim/time/guide.ts";
import { CLOTH, PORTER, SCRAP, askFor, clothWhy, doorOf, eldenLead, goSee, kept, lookThrough, makeAd, mend, mendCost, mendWhy, putUp, rankOf, roomFor, scrap, spreadCloth, starsOfDealer, worth } from "../sim/money/trade.ts";
import { GOODS, OWN_WHY, RANKS, SHADY } from "../world/money/goods.ts";
import { PEOPLE } from "../world/people.ts";
import { VENUES, homeOfTier } from "../world/map.ts";

const by = (w: World, id: string): Npc => w.npcs.find((n) => n.id === id)!;
/** Run to a time of day, fed and rested, with nothing else going on. */
function until(w: World, tod: number, days = 0): void {
  const end = (dayOf(minuteOf(w)) + days + (days || todOf(minuteOf(w)) < tod ? 0 : 1)) * DAY + tod;
  while (minuteOf(w) < end) {
    stepMany(w, TPM);
    Object.assign(w.player, { hunger: 20, energy: 80 });
    if (w.fight) w.fight = null;
  }
}
const ad = (w: World, more: Partial<Ad> = {}): Ad => {
  const a: Ad = { id: w.player.elden.next++, k: "gitar", who: "burak", ask: 150, cond: 60, told: 75, flaw: false, why: 0, since: minuteOf(w), until: minuteOf(w) + 3 * DAY, bak: 0, paz: false, seen: true, ...more };
  w.player.elden.ads.push(a);
  return a;
};
const item = (w: World, more: Partial<Item> = {}): Item => {
  const i: Item = { id: w.player.elden.next++, k: "gitar", paid: 100, cond: 60, flaw: false, known: true, fixed: false, ask: 0, since: minuteOf(w), ...more };
  w.player.elden.items.push(i);
  return i;
};
/** Stand the player in front of somebody, out of doors. */
function meet(w: World, id: string): void {
  const n = by(w, id);
  Object.assign(n, { hidden: null, x: 22.5, y: 14.5, path: [], pi: 0, goal: null, act: { type: "idle", until: minuteOf(w) + 60 } });
  Object.assign(w.player, { x: 23.3, y: 14.5, seat: null, sleepUntil: 0 });
  w.convo = null;
  assert.ok(talkStart(w, id));
}
const atHome = (w: World): void => {
  const b = VENUES.find((v) => v.id === homeOfTier(w.player.home.tier))!;
  Object.assign(w.player, { x: b.door!.in[0] + 0.5, y: b.door!.in[1] + 0.5 });
};

test("the goods are what they say: a worth, a fault, a cure, two reasons and people who want one", () => {
  for (const [k, g] of Object.entries(GOODS)) {
    assert.ok(g.base >= 40 && g.base <= 1500, k);
    assert.ok(g.flaw && g.cure && g.why.every((q) => q.length > 10), k);
    assert.ok(g.want.length >= 2 && g.want.every((id) => PEOPLE.some((p) => p.id === id)), k);
    assert.ok(worth(k, 100, false) === g.base && worth(k, 40, true) < worth(k, 40, false) && worth(k, 40, false) < g.base, k);
  }
  for (const k of Object.keys(OWN_WHY)) assert.ok(PEOPLE.some((p) => p.id === k.split(":")[0]) && GOODS[k.split(":")[1]], k);
  assert.ok(SHADY.every((id) => PEOPLE.some((p) => p.id === id)));
  for (const r of RANKS) assert.ok(Object.values(GOODS).filter((g) => g.base <= r.top && g.base * 6 >= Math.min(r.top, 1500)).length >= 7, `${r.name} has enough to look at`);
});

test("people put things up: written kindlier than it is, by somebody with a door, dearer things for a better known dealer", () => {
  const w = createWorld(4);
  until(w, hm(12));
  const seen = (n: number): Ad[] => {
    w.player.elden.n = n;
    const out: Ad[] = [];
    for (let i = 0; i < 160; i++) {
      w.player.elden.ads = [];
      const a = makeAd(w, minuteOf(w))!;
      assert.ok(a);
      assert.ok(a.told >= a.cond && a.ask >= 5 && a.ask % 5 === 0);
      assert.ok(!GOODS[a.k].want.includes(a.who), "nobody sells what they are looking for");
      const d = doorOf(by(w, a.who));
      assert.ok(Number.isFinite(d.x) && d.name);
      assert.equal(!!a.hot, SHADY.includes(a.who));
      out.push(a);
    }
    return out;
  };
  const green = seen(0),
    old = seen(40);
  assert.ok(green.every((a) => GOODS[a.k].base <= RANKS[0].top && !a.hot));
  assert.ok(old.some((a) => GOODS[a.k].base > 700));
  const hot = old.filter((a) => a.hot);
  assert.ok(hot.length >= 4 && hot.length <= 40, `${hot.length} of 160 with somebody else's name on them`);
  // a fair part of them is worth going to see, and a fair part is not
  const good = green.filter((a) => worth(a.k, a.cond, a.flaw) > a.ask).length;
  assert.ok(good > 30 && good < 130, `${good} of 160 underpriced`);
  // three or four a day, never a flood
  w.player.elden.ads = [];
  w.player.elden.n = 0;
  let n = 0,
    last = w.player.elden.next;
  until(w, hm(23));
  for (let d = 0; d < 10; d++) {
    until(w, hm(23));
    n += w.player.elden.next - last;
    last = w.player.elden.next;
    assert.ok(w.player.elden.ads.length <= 5);
    assert.ok(w.player.elden.ads.every((a) => a.until > minuteOf(w)), "old ones are taken down");
  }
  assert.ok(n >= 22 && n <= 60, `${n} in ten days`);
});

test("the way to a thing: shown on the ground, a bell to ring, a look, a haggle, money across", () => {
  const w = createWorld(7),
    p = w.player,
    m0 = (): number => p.money + p.fin.bank;
  until(w, hm(15), 1);
  p.money = 400;
  const a = ad(w, { who: "cansu", k: "radyo", ask: 40, cond: 70, told: 80 }),
    n = by(w, "cansu");
  p.elden.ads = [a];
  assert.equal(eldenLead(w), null, "nobody has set out yet");
  goSee(w, a.id);
  // at home: the door answers
  Object.assign(n, { hidden: n.home, path: [], pi: 0, goal: null, act: { type: "home", until: minuteOf(w) + 300 } });
  const d = doorOf(n),
    lead = eldenLead(w)!;
  assert.deepEqual(lead.at, [d.x, d.y]);
  assert.equal(leadOf(w)!.id, "elden");
  Object.assign(p, { x: d.x, y: d.y + 0.3, seat: null });
  const t = findTarget(w)!;
  assert.equal(t.kind, "zil");
  assert.match(t.label, /Zili çal · cep radyosu ilanı/);
  assert.ok(interact(w));
  assert.equal(w.convo!.npc, "cansu");
  assert.match(w.convo!.text, /₺40/);
  assert.deepEqual(w.convo!.opts.map((o) => o.id.split(":")[1] ?? o.id), ["bak", "paz", "al", "bye"]);
  talkChoose(w, `elden:bak:${a.id}`);
  assert.match(w.convo!.text, /^🎲 Zihin: (tuttu|tutmadı)/);
  assert.ok(!w.convo!.opts.some((o) => o.id.startsWith("elden:bak")), "one look");
  talkChoose(w, `elden:paz:${a.id}`);
  assert.match(w.convo!.text, /^🎲 Karizma: (tuttu|tutmadı)/);
  assert.ok(!w.convo!.opts.some((o) => o.id.startsWith("elden:paz")), "one try at the price");
  const had = m0(),
    ask = a.ask,
    purse = n.money;
  talkChoose(w, `elden:al:${a.id}`);
  assert.equal(m0(), had - ask);
  assert.equal(n.money, purse + ask, "into the seller's pocket");
  assert.equal(p.elden.items.length, 1);
  assert.equal(p.elden.items[0].paid, ask);
  assert.equal(p.elden.ads.length, 0);
  assert.equal(p.elden.go, 0);
  assert.ok(!w.convo!.opts.some((o) => o.id.startsWith("elden:")));
  // out and about: the same person is walked up to, and it comes up in the talk
  const b = ad(w, { who: "cansu", k: "fener", ask: 9000 });
  p.elden.go = b.id;
  meet(w, "cansu");
  assert.equal((eldenLead(w) as { npc?: string } | null)?.npc, "cansu");
  talkChoose(w, `elden:gel:${b.id}`);
  assert.match(w.convo!.text, /gemici fenerini gösterdi/);
  talkChoose(w, `elden:al:${b.id}`);
  assert.match(w.convo!.text, /yok/, "nine thousand is not there");
  assert.equal(p.elden.items.length, 1);
  // and in the small hours nobody opens
  until(w, hm(2));
  Object.assign(n, { hidden: n.home });
  Object.assign(p, { x: d.x, y: d.y + 0.3, seat: null, sleepUntil: 0 });
  w.convo = null;
  p.elden.ads.push({ ...b, id: 77, until: minuteOf(w) + DAY });
  p.elden.go = 77;
  assert.equal(findTarget(w)!.kind, "zil");
  assert.ok(!interact(w));
  assert.match(w.toast!.text, /Bu saatte zil çalınmaz/);
});

test("a look tells what is wrong and brings the price down; a haggle works more often for whoever knows why", () => {
  const base = createWorld(8);
  until(base, hm(13));
  let saw = 0,
    cheap = 0,
    blind = 0,
    blindly = 0,
    looking = 0;
  for (let i = 0; i < 120; i++) {
    const w = structuredClone(base);
    w.rng2 = (w.rng2 + i * 104729) >>> 0;
    const a = ad(w, { flaw: true, ask: 160 });
    meet(w, "burak");
    talkChoose(w, `elden:gel:${a.id}`);
    if (i % 2) {
      talkChoose(w, `elden:bak:${a.id}`);
      if (a.bak === 2) {
        saw++;
        assert.match(w.convo!.text, /Sapı yamuk/);
        assert.equal(a.ask, 140);
      }
    }
    const before = a.ask;
    talkChoose(w, `elden:paz:${a.id}`);
    if (a.ask < before) {
      if (a.bak === 2) cheap++;
      else blind++;
      assert.ok(a.ask <= before * 0.88 && a.ask >= before * 0.74, `${before} → ${a.ask}`);
    }
    if (i % 2) looking += a.ask;
    else blindly += a.ask;
  }
  assert.ok(saw >= 15 && saw <= 58, `${saw} of 60 looks`);
  assert.ok(cheap / saw > blind / (120 - saw), `${cheap}/${saw} against ${blind}/${120 - saw}`);
  assert.ok(looking < blindly, "looking pays");
});

test("an hour's work at home puts a thing right, or does not; once a day, with what it takes", () => {
  let ok = 0,
    no = 0;
  const base = createWorld(9);
  until(base, hm(10));
  for (let k = 0; k < 30; k++) {
    const w = structuredClone(base),
      p = w.player;
    w.rng2 = (w.rng2 + k * 7717) >>> 0;
    p.money = 200;
    const i = item(w, { cond: 45, flaw: true, known: true });
    Object.assign(p, { x: 24.5, y: 14.5 });
    assert.equal(mendWhy(w, i), "evde olman gerek");
    atHome(w);
    assert.equal(mendWhy(w, i), "");
    const was = worth(i.k, i.cond, i.flaw);
    assert.equal(mend(w, i.id), "");
    assert.equal(p.held, "tamir");
    assert.equal(p.money, 200 - mendCost(i));
    assert.equal(i.paid, 100 + mendCost(i), "what goes into it is counted");
    stepMany(w, 56 * TPM);
    assert.equal(p.held, null);
    if (i.fixed) {
      ok++;
      assert.match(w.toast!.text, /^🎲 Zihin: tuttu\. Sapını ayarladın/);
      assert.ok(!i.flaw && i.cond > 60 && worth(i.k, i.cond, i.flaw) - was > mendCost(i) * 2, "and is worth the trouble");
      assert.equal(mendWhy(w, i), "elden geçti");
    } else {
      no++;
      assert.match(w.toast!.text, /tutmadı/);
      assert.ok(i.cond === 40 && i.flaw);
      assert.equal(mendWhy(w, i), "bugün denedin");
    }
  }
  assert.ok(ok >= 4 && no >= 8, `${ok} mended, ${no} not, by somebody who has never held a guitar`);
});

/** Put a thing up and wait for somebody to write about it. */
function offered(w: World, i: Item, level = 1): { id: number; from: string; n: number } {
  assert.match(putUp(w, i.id, level), /Yayında/);
  for (let h = 0; h < 24 * 14; h++) {
    until(w, (todOf(minuteOf(w)) + 60) % DAY);
    const q = w.player.phone.msgs.find((x) => x.kind === "elden" && x.ref === String(i.id) && !x.mine && (x.until ?? 0) > minuteOf(w));
    if (q) return { id: q.id, from: q.from, n: q.n! };
  }
  throw new Error("nobody wrote in two weeks");
}
test("somebody writes, a price is agreed, the thing is handed over: money, a star, a name", () => {
  const w = createWorld(11),
    p = w.player;
  until(w, hm(10));
  const i = item(w, { cond: 80 }),
    q = offered(w, i);
  assert.equal(i.ask, askFor(i, 1));
  assert.ok(q.n <= i.ask && q.n >= i.ask * 0.6, `${q.n} for ${i.ask}`);
  assert.match(answer(w, q.id, "ok"), /Yarına kadar götür/);
  assert.equal(i.deal!.who, q.from);
  const n = by(w, q.from),
    lead = eldenLead(w);
  if (lead) assert.match(lead.text, /Gitarı .* götür/);
  n.money = 900;
  meet(w, q.from);
  const o = w.convo!.opts.find((x) => x.id === `elden:ver:${i.id}`)!;
  assert.ok(o, "it comes up in the talk");
  const money = p.money,
    rel = n.rel.player!,
    itibar = p.stats.itibar;
  talkChoose(w, o.id);
  assert.equal(p.money, money + q.n);
  assert.equal(n.money, 900 - q.n);
  assert.ok(n.rel.player! > rel && p.stats.itibar > itibar);
  assert.equal(p.elden.n, 1);
  assert.equal(p.elden.made, q.n - 100);
  assert.deepEqual(p.elden.stars, [5]);
  assert.equal(p.elden.items.length, 0);
  // the price decides how long it takes: over two weeks a cheap one is asked after more often than a dear one
  const asked = (level: number): number => {
    let c = 0;
    for (const seed of [21, 22, 23, 24]) {
      const v = createWorld(seed);
      until(v, hm(8, 30));
      const x = item(v, { cond: 80 });
      putUp(v, x.id, level);
      for (let d = 0; d < 5; d++) {
        until(v, hm(8, 30));
        c += v.player.phone.msgs.filter((y) => y.kind === "elden").length;
        v.player.phone.msgs = [];
      }
    }
    return c;
  };
  const quick = asked(0.85),
    dear = asked(1.2);
  assert.ok(quick > dear + 3, `${quick} asked at the low price, ${dear} at the high one`);
});

test("what is kept quiet comes out; what is said costs a little and is remembered well", () => {
  const w = createWorld(12),
    p = w.player;
  until(w, hm(11));
  p.elden.stars = [4, 4, 4];
  const i = item(w, { flaw: true, cond: 60 });
  i.deal = { who: "burak", price: 130, by: minuteOf(w) + DAY, told: false };
  meet(w, "burak");
  talkChoose(w, `elden:ver:${i.id}`);
  assert.equal(p.elden.late.length, 1, "nobody knows yet");
  const rel = by(w, "burak").rel.player!,
    stars = starsOfDealer(p.elden);
  until(w, hm(20), 1);
  assert.equal(p.elden.late.length, 0);
  assert.ok(by(w, "burak").rel.player! < rel - 8);
  assert.ok(starsOfDealer(p.elden) < stars);
  assert.equal(recall(by(w, "burak"), minuteOf(w))?.k, "kazik");
  assert.ok(p.phone.msgs.some((q) => q.from === "burak" && /sapı yamuk/.test(q.text)));
  assert.ok(w.talk.list.some((r) => r.k.startsWith("kazik")));
  // told: twelve per cent less, a good star, nothing hanging over it
  const v = createWorld(12);
  until(v, hm(11));
  const j = item(v, { flaw: true, cond: 60, known: true }),
    q = offered(v, j),
    msg = v.player.phone.msgs.find((x) => x.id === q.id)!;
  assert.ok(msg.opts!.some((o) => o.id === "dogru" && /sapı yamuk/.test(o.label)));
  answer(v, q.id, "dogru");
  assert.ok(j.deal!.price < q.n && j.deal!.price >= q.n * 0.8 && j.deal!.told);
  meet(v, q.from);
  talkChoose(v, `elden:ver:${j.id}`);
  assert.equal(v.player.elden.late.length, 0);
  assert.ok(v.player.elden.stars[0] >= 5);
});

test("a promise not kept, a last price that is not taken, and an answer that comes too late", () => {
  const w = createWorld(13),
    p = w.player;
  until(w, hm(11));
  const i = item(w);
  i.deal = { who: "aylin", price: 130, by: minuteOf(w) + 60, told: false };
  i.ask = 150;
  const rel = by(w, "aylin").rel.player ?? 0;
  until(w, hm(13));
  assert.equal(i.deal, undefined);
  assert.deepEqual(p.elden.stars, [1]);
  assert.ok((by(w, "aylin").rel.player ?? 0) < rel);
  // naming a last price: taken, refused, or walked away from
  const base = createWorld(14);
  until(base, hm(11));
  const x = item(base, { cond: 80 }),
    q = offered(base, x, 1.2),
    out = { taken: 0, firm: 0, gone: 0 };
  assert.ok(q.n < x.ask);
  for (let k = 0; k < 80; k++) {
    const v = structuredClone(base),
      y = v.player.elden.items[0];
    v.rng2 = (v.rng2 + k * 6151) >>> 0;
    answer(v, q.id, "son");
    if (y.deal) {
      out.taken++;
      assert.ok(y.deal.price > q.n && y.deal.price <= y.ask);
    } else if (v.player.phone.msgs.some((o) => o.kind === "elden" && o.ref === String(y.id) && !o.mine && o.opts)) out.firm++;
    else out.gone++;
  }
  assert.ok(out.taken >= 12 && out.firm >= 8 && out.gone >= 8, JSON.stringify(out));
  // sold to the scrap man in the meantime
  scrap(base, x.id);
  assert.match(answer(base, q.id, "ok"), /geçmiş|çoktan gitti/);
});

test("big things: a porter or a boot, room at home, and somebody with a van at seven", () => {
  const w = createWorld(15),
    p = w.player;
  until(w, hm(12));
  p.money = 2000;
  const a = ad(w, { k: "buzdolabi", ask: 300, who: "aylin" });
  meet(w, "aylin");
  talkChoose(w, `elden:gel:${a.id}`);
  assert.match(w.convo!.opts.find((o) => o.id.startsWith("elden:al"))!.label, /₺325 \(hamalla\)/);
  talkChoose(w, `elden:al:${a.id}`);
  assert.equal(p.money, 2000 - 300 - PORTER);
  assert.equal(kept(p.elden), 2);
  assert.equal(roomFor(w), 4);
  item(w);
  item(w, { k: "saat" });
  const b = ad(w, { k: "radyo", ask: 20, who: "aylin" });
  meet(w, "aylin");
  talkChoose(w, `elden:gel:${b.id}`);
  talkChoose(w, `elden:al:${b.id}`);
  assert.match(w.convo!.text, /yer kalmadı \(4\/4\)/);
  p.biz = { kind: "tezgah", since: 0, cash: 0, month: 0, red: 0, total: 0 };
  assert.equal(roomFor(w), 8, "a stall is somewhere to put things");
  // sold: it is fetched, and the money is in the bank
  const i = p.elden.items[0];
  i.deal = { who: "ferhat", price: 420, by: minuteOf(w) + 26 * 60, told: false };
  by(w, "ferhat").money = 600;
  i.flaw = false;
  const bank = p.fin.bank;
  until(w, hm(19, 10));
  assert.equal(p.fin.bank, bank + 420);
  assert.ok(!p.elden.items.includes(i));
  assert.ok(p.phone.msgs.some((q) => q.from === "ferhat" && /hesabında/.test(q.text)));
  // with a car by the kerb nobody needs a porter
  p.elden.items = [];
  p.elden.ads = [];
  const c = ad(w, { k: "komodin", ask: 100, who: "aylin" });
  meet(w, "aylin");
  p.cars.push({ id: 900, k: "araba", x: p.x + 3, y: p.y, a: 0, v: 0, fuel: 1, cond: 90, how: "own", col: 0, tax: 1e9 } as never);
  talkChoose(w, `elden:gel:${c.id}`);
  assert.match(w.convo!.opts.find((o) => o.id.startsWith("elden:al"))!.label, /₺100$/);
});

test("a thing with somebody's name on it: given back it makes a friend, sold on it may be seen", () => {
  const w = createWorld(16),
    p = w.player;
  until(w, hm(12));
  const i = item(w, { hot: "ozan", known: true });
  assert.match(scrap(w, i.id), /Ben bunu görmedim/);
  assert.equal(p.elden.items.length, 1);
  meet(w, "ozan");
  const rel = by(w, "ozan").rel.player!,
    itibar = p.stats.itibar;
  talkChoose(w, `elden:iade:${i.id}`);
  assert.ok(by(w, "ozan").rel.player! >= rel + 20 && p.stats.itibar > itibar);
  assert.equal(recall(by(w, "ozan"), minuteOf(w))?.k, "buldu");
  assert.equal(p.elden.items.length, 0);
  let seen = 0;
  const base = createWorld(17);
  until(base, hm(12));
  for (let k = 0; k < 60; k++) {
    const v = structuredClone(base);
    v.rng2 = (v.rng2 + k * 3571) >>> 0;
    const j = item(v, { hot: "ozan" });
    j.deal = { who: "burak", price: 100, by: minuteOf(v) + DAY, told: false };
    meet(v, "burak");
    talkChoose(v, `elden:ver:${j.id}`);
    if (v.player.law.charges.some((c) => c.k === "calinti")) {
      seen++;
      assert.ok(by(v, "ozan").rel.player! < 0);
    }
  }
  assert.ok(seen >= 8 && seen <= 30, `${seen} of 60 were seen by their owner`);
});

test("Tuesday's cloth: at the market, once, for what can be carried", () => {
  const w = createWorld(18),
    p = w.player;
  until(w, hm(9));
  assert.equal(clothWhy(w), "serecek bir şeyin yok");
  for (const k of ["saat", "radyo", "tavla", "cezve"]) item(w, { k, paid: 30 });
  item(w, { k: "tv" });
  while (dowOf(minuteOf(w)) === 1) until(w, hm(9));
  assert.equal(clothWhy(w), "salı günü kurulur");
  while (dowOf(minuteOf(w)) !== 1) until(w, hm(9));
  Object.assign(p, { x: 24, y: 14, money: 50, seat: null });
  assert.equal(clothWhy(w), "pazar yerinde olman gerek");
  Object.assign(p, { x: CLOTH.x, y: CLOTH.y });
  assert.equal(clothWhy(w), "");
  assert.equal(spreadCloth(w), "");
  assert.equal(p.held, "ortu");
  stepMany(w, (CLOTH.minutes + 1) * TPM);
  assert.equal(p.held, null);
  const left = p.elden.items.length;
  assert.ok(left >= 1 && left < 5, `${left} left`);
  assert.ok(p.elden.items.some((i) => i.k === "tv"), "nobody spreads a television on a cloth");
  assert.equal(p.elden.n, 5 - left);
  assert.ok(p.money > 50 - CLOTH.price);
  assert.match(w.toast!.text, /Örtüyü topladın/);
  assert.match(clothWhy(w), /bugün serdin/);
});

test("nothing can be bought and sold on the spot at a profit, whatever is done, and the trade outlives a save", () => {
  // the scrap man, the only one who buys at once, pays less than anything honest can be had for
  for (const [k] of Object.entries(GOODS))
    for (const cond of [30, 45, 60, 88])
      for (const flaw of [false, true]) {
        const least = Math.round((worth(k, cond, false) * 0.74 * (flaw ? 0.86 : 1) * 0.76) / 5) * 5;
        assert.ok(worth(k, cond, flaw) * SCRAP < Math.max(5, least), `${k} ${cond} ${flaw}`);
      }
  const w = createWorld(19);
  until(w, hm(12));
  item(w);
  ad(w);
  lookThrough(w);
  const back = decodeSave(encodeSave(w));
  assert.deepEqual(back.player.elden, w.player.elden);
  const old = JSON.parse(JSON.stringify(w)) as World;
  delete (old.player as Partial<World["player"]>).elden;
  const fresh = decodeSave(encodeSave(old));
  assert.deepEqual(fresh.player.elden.items, []);
  assert.equal(rankOf(fresh.player.elden).name, "Acemi");
  stepMany(fresh, 60 * TPM);
});
