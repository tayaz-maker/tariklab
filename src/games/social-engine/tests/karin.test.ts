// "Yemek nereden alınıyor kardeşim? Aç mıyız açıkta mıyız?" (the owner, 31 December 2026). In every quarter of every city there is a cook, a grocer and a
// window that is lit all night, near enough to walk to; whoever is hungry is told where, and led there; and no door opens on a room that is good for nothing.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DAY, TPM, dayOf, hm, minuteOf } from "../core/time.ts";
import type { World } from "../core/types.ts";
import { createWorld } from "../sim/create.ts";
import { step, stepMany } from "../sim/engine.ts";
import { gec } from "../sim/gecis.ts";
import { talkChoose } from "../sim/people/reply.ts";
import { options, talkStart } from "../sim/people/talk.ts";
import { findTarget } from "../sim/reach.ts";
import { decodeSave, encodeSave } from "../sim/save.ts";
import { serviceAct, serviceView } from "../sim/services.ts";
import { acikana, askidaWhy, erzakci, saatleri, yemekler } from "../sim/street/karin.ts";
import { dukkanOf, isleri } from "../sim/street/meslek.ts";
import { ACIKTI, needOf } from "../sim/time/guide.ts";
import { homeId } from "../sim/movement.ts";
import { findPath } from "../sim/path.ts";
import { FIRST, SERVICES, SPOTS, STROLL, homeSpots, isHere } from "../world/district.ts";
import { semtiGetir } from "../world/areas/index.ts";
import { ITEMS } from "../world/people.ts";
import { DUKKAN, IMZA, MESLEK } from "../world/street/meslek.ts";
import { BELGE, YERLER, denetle, tablo } from "./mekan-denetim.ts";

const there = async (id: string, seed = 3): Promise<World> => {
  await semtiGetir(id);
  const w = createWorld(seed);
  stepMany(w, TPM);
  if (id !== FIRST) gec(w, id, 0);
  Object.assign(w.player, { held: null, sleepUntil: 0, seat: null });
  if (w.player.opening) w.player.opening.at = "";
  w.convo = null;
  return w;
};
/** To an hour of the same day or the next, with the street living its own life meanwhile. */
const saate = (w: World, tod: number): void => {
  const p = w.player, x = p.x, y = p.y;
  for (let i = 0; i < 2 * DAY * TPM && (minuteOf(w) % DAY !== tod || w.tick % TPM); i++) {
    Object.assign(p, { hunger: 20, energy: 80, held: null, sleepUntil: 0, seat: null, x, y });
    p.career.at = null;
    w.fight = w.convo = w.chase = null;
    step(w);
  }
  Object.assign(p, { x, y });
};

/** The clock alone: for the hours at which only the window and the doors with hours of their own are open. */
const saatiKur = (w: World, tod: number): void => {
  w.tick += ((DAY + tod - (minuteOf(w) % DAY)) % DAY) * TPM;
};

test("every quarter has a warm plate, a grocer and a window for the night, near enough to walk to; and no room is good for nothing", async () => {
  assert.equal(YERLER.length, 47);
  const wrong: string[] = [];
  for (const id of YERLER) {
    const r = await denetle(id), no = (ok: unknown, t: string): void => void (ok || wrong.push(`${r.ad}: ${t}`));
    // thirty-two minutes is the whole width of a map, on foot
    no(r.uzak.sicak <= 32, `a warm plate at noon is ${r.uzak.sicak} minutes away`);
    no(r.uzak.bakkal <= 32, `a grocer is ${r.uzak.bakkal} minutes away`);
    no(r.uzak.gece <= 32, `the window is ${r.uzak.gece} minutes away`);
    no(r.bakkal, "no grocer");
    no(r.kapilar.some((k) => k.is === "yemek"), "no room to eat in");
    for (const k of r.kapilar) no(k.is && k.ne, `“${k.ad}” (${k.id}) is good for nothing`);
    for (const y of r.yemek) no(/\d\d:\d\d–\d\d:\d\d|24 saat/.test(y.saat) && y.tl >= 0 && y.doy >= 14 && y.ne, `${y.ad}: ${y.saat} ${y.tl} ${y.doy}`);
    // two shops of one trade in one quarter would be one shop twice
    const l = r.kapilar.flatMap((k) => (DUKKAN[k.id] ? [DUKKAN[k.id][0]] : []));
    no(new Set(l).size === l.length, `two shops of the same trade: ${l}`);
  }
  assert.deepEqual(wrong, []);
});
test("the table in the documents is the one the maps give", async () => {
  assert.equal(readFileSync(BELGE, "utf8"), await tablo(), "node … tests/mekan-denetim.ts --yaz");
});

/** Every shop of this quarter with somebody behind its counter: each thing on it is done once, on a copy of the life. */
function tezgahlar(w: World, kalan: Set<string>): void {
  const p = w.player;
  for (const n of w.npcs) {
    const b = dukkanOf(n);
    if (!b || !kalan.has(b)) continue;
    const s = SPOTS[n.job!.spot!];
    // behind their counter, whatever they were about
    Object.assign(n, { x: s.x, y: s.y, hidden: null, path: [], pi: 0, goal: null, act: { type: "work", until: minuteOf(w) + 600, spot: n.job!.spot } });
    Object.assign(p, { x: s.x, y: s.y + 1.4, money: 4000, energy: 90, hunger: 40 });
    p.met[n.id] ??= { n: 1, day: 0, facts: 0, small: -1, news: -1 };
    p.cars = [{ ...(p.cars[0] ?? {}), id: 991, k: "bisiklet", how: "own", cond: 40, x: p.x, y: p.y } as (typeof p.cars)[number]];
    assert.ok(options(w, n, false).some((o) => o.id === "tezgah"), `${b}: ${n.id} does not say there is a counter`);
    const v = serviceView(w, `tezgah:${b}`), text = encodeSave(w);
    assert.equal(v.closed, undefined, b);
    const l = v.groups.flatMap((g) => g.actions);
    assert.equal(l.length, isleri(b).length, b);
    for (const a of l) {
      assert.equal(a.off, undefined, `${b}:${a.id}: ${a.off}`);
      const c = decodeSave(text)!, m = c.player.money + c.player.fin.bank;
      assert.ok(serviceAct(c, `tezgah:${b}`, a.id, 0).length > 10, `${b}:${a.id}`);
      assert.ok(c.player.money + c.player.fin.bank <= m, `${b}:${a.id} pays`);
      assert.equal(c.player.money + c.player.fin.bank < m, /₺|zł/.test(a.label), `${b}:${a.id}: the price is on the button`);
      c.player.sleepUntil = 0;
      c.player.held = null;
      assert.ok(serviceView(c, `tezgah:${b}`).groups.flatMap((g) => g.actions).find((q) => q.id === a.id)!.off, `${b}:${a.id} twice in one day`);
    }
    kalan.delete(b);
  }
}
test("hungry at noon and hungry at three in the morning: in all of them one is told where, can walk there, and is fed; and every counter does what its trade is for", async () => {
  const kalan = new Set(Object.keys(DUKKAN));
  for (const id of YERLER) {
    const w = await there(id), p = w.player;
    for (const saat of [hm(13), hm(3)]) {
      const s = SERVICES.find((q) => q.id === "bufe" && isHere(q))!, [x, y] = STROLL[Math.floor(STROLL.length / 2)];
      Object.assign(p, { x: x + 0.5, y: y + 0.5, money: 60 });
      delete p.inv.erzak;
      if (saat === hm(13)) saate(w, saat);
      else saatiKur(w, saat);
      Object.assign(p, { hunger: 82, money: 60, energy: 70, cold: 0 });
      const need = needOf(w)!, ad = `${id} ${saat / 60}:00`;
      assert.equal(need?.id, "aclik", ad);
      assert.ok(need.at && need.yer, `${ad}: ${JSON.stringify(need)}`);
      assert.ok(Math.floor(p.x) === Math.floor(need.at[0]) || findPath(p.x, p.y, need.at[0], need.at[1]).length || need.npc, `${ad}: no way to ${need.yer}`);
      if (saat === hm(3)) assert.ok(yemekler(w).some((q) => q.acik && q.sicak), `${ad}: nothing warm`);
      if (need.svc) {
        const a = serviceView(w, need.svc).groups.flatMap((g) => g.actions).filter((q) => !q.off && (need.svc !== "bufe" || q.id.startsWith("al:"))), aci = p.hunger;
        assert.ok(a.length, `${ad}: nothing to press at ${need.svc}`);
        for (const q of a) if (p.hunger === aci) serviceAct(w, need.svc, q.id, 0);
        assert.ok(p.hunger < aci, `${ad}: still hungry after ${need.yer}`);
      } else {
        const n = w.npcs.find((q) => q.id === need.npc)!;
        Object.assign(p, { x: n.x, y: n.y + 0.9 });
        assert.ok(talkStart(w, n.id), `${ad}: ${n.id} does not answer`);
        assert.ok(w.convo!.opts.some((o) => o.id === need.opts![0]), `${ad}: ${need.opts} is not offered`);
        const aci = p.hunger;
        talkChoose(w, need.opts![0]);
        assert.ok(p.hunger < aci, `${ad}: still hungry after ${need.yer}`);
      }
      w.convo = null;
      assert.ok(s, id);
      Object.assign(p, { held: null, sleepUntil: 0 }); // (a meal at a table takes its half hour)
      if (saat === hm(13)) tezgahlar(decodeSave(encodeSave(w))!, kalan);
    }
  }
  assert.deepEqual([...kalan], [], "shops with nobody behind the counter");
});
test("the warning comes in three steps, says where, and prefers one's own stove; with an empty purse it still leads somewhere", async () => {
  const w = await there(FIRST), p = w.player;
  saate(w, hm(13));
  Object.assign(p, { energy: 80, cold: 0 });
  p.stats.moral = 60;
  p.stats.saglik = 80;
  delete p.inv.erzak;
  const de = (hunger: number): string => {
    p.hunger = hunger;
    return needOf(w)?.text ?? "";
  };
  assert.deepEqual([de(ACIKTI - 1), de(ACIKTI), de(75), de(92)], ["", "Acıkıyorsun", "Karnın acıktı", "Açlıktan başın dönüyor"]);
  // before it presses it stands behind whatever is worse
  p.energy = 8;
  assert.equal((p.hunger = 66, needOf(w)!.id), "yorgun");
  p.energy = 80;
  p.hunger = 80;
  assert.ok(needOf(w)!.yer!.length > 2 && needOf(w)!.npc, JSON.stringify(needOf(w)));
  // something in the cupboard, and home round the corner
  p.inv.erzak = 3;
  const cook = SPOTS[homeSpots(homeId(w)).cook];
  Object.assign(p, { x: cook.x, y: cook.y });
  assert.equal(needOf(w)!.yer, "Evde yemek var");
  delete p.inv.erzak;
  // not a kuruş
  p.money = 0;
  assert.equal(askidaWhy(w), "");
  const yol = acikana(w);
  assert.deepEqual([yol.svc, yol.yer], ["bufe", "Askıda ekmek var"]);
  // within its hours a shop is never called shut because somebody has gone for a tea
  const n = w.npcs.find((q) => q.job?.spot === "w.lokanta")!;
  Object.assign(n, { hidden: "away", act: { type: "idle", until: minuteOf(w) + 60 } });
  const lokanta = yemekler(w).find((q) => q.id === "t:lokanta")!;
  assert.ok(lokanta.acik || lokanta.birazdan, JSON.stringify(lokanta));
  const was = p.hunger;
  assert.match(serviceAct(w, "bufe", "askidan", 0), /\S/);
  assert.ok(p.hunger <= was - 40);
  assert.equal(p.money, 0);
  p.hunger = 90;
  assert.equal(askidaWhy(w), "bugün aldın", "once a day");
  assert.equal(serviceAct(w, "bufe", "askidan", 0), "Bugün aldın.");
  p.money = 40;
  p.done.askida = -1;
  assert.match(askidaWhy(w), /paran var/, "nobody with money takes it");
  // and whoever has some leaves one
  const m = p.money;
  serviceAct(w, "bufe", "as", 0);
  assert.ok(p.money < m && p.money > m - 3);
});
test("the grocer is asked for the bread as well, by whoever has nothing", async () => {
  const w = await there("kadikoy"), p = w.player;
  saate(w, hm(12));
  const n = w.npcs.find((q) => q.id === erzakci(w).find((e) => e.acik)!.npc)!;
  Object.assign(p, { money: 0, hunger: 70, x: n.x, y: n.y + 0.9 });
  assert.ok(options(w, n, false).some((o) => o.id === "askida"));
  assert.ok(talkStart(w, n.id));
  talkChoose(w, "askida");
  assert.ok(p.hunger <= 30, String(p.hunger));
  assert.ok(!w.convo!.opts.some((o) => o.id === "askida"));
});
test("the last of the groceries is said once, with where the next come from; and never on the first day of an empty cupboard", async () => {
  const w = await there(FIRST), p = w.player, git = (n: number): void => {
    for (let i = 0; i < n * TPM; i++) {
      p.hunger = 20;
      step(w);
    }
  };
  saate(w, hm(12));
  delete p.inv.erzak;
  delete p.done.erzakVar;
  w.toast = null;
  git(6);
  assert.doesNotMatch(w.toast ? (w.toast as { text: string }).text : "", /erzak/i);
  p.inv.erzak = 1;
  git(6);
  delete p.inv.erzak;
  git(6);
  const t = w.toast as { text: string } | null;
  assert.match(t?.text ?? "", /[Ee]rzak/);
  assert.match(t!.text, /₺/);
  w.toast = null;
  git(11);
  assert.doesNotMatch((w.toast as { text: string } | null)?.text ?? "", /erzak/i);
});
test("hours that follow each other are one line; a night's work goes over midnight", () => {
  assert.equal(saatleri([[hm(7), hm(15)], [hm(15), hm(23)]]), "07:00–23:00");
  assert.equal(saatleri([[hm(22), hm(6)], [hm(8), hm(18)]]), "08:00–18:00, 22:00–06:00");
});

test("every trade has its own few things, none of which earns a kuruş, and every shop one that no other has", () => {
  assert.deepEqual(Object.keys(DUKKAN).sort(), Object.keys(IMZA).sort());
  for (const q of Object.values(MESLEK)) {
    assert.ok(q.isler.length >= 3 && new Set(q.isler.map((e) => e.id)).size === q.isler.length);
    for (const e of q.isler) assert.ok(e.ad.length <= 34 && e.olur.every((t) => t.length > 12 && t.length < 170) && !/(?:^| )[pk]-?\d/.test((e as { etki?: string }).etki ?? ""), e.ad);
  }
  assert.equal(new Set(Object.values(IMZA).map((q) => q[0])).size, Object.keys(IMZA).length);
  for (const [k, q] of Object.entries(IMZA)) assert.ok(q[0].length <= 38 && q[4].length > 12 && !/(?:^| )[pk]-?\d/.test(q[3]), k);
});
test("the counter is offered to whoever stands before it, and is shut with nobody behind it", async () => {
  const w = await there("mokotow"), p = w.player;
  saate(w, hm(12));
  const n = w.npcs.find((q) => dukkanOf(q) === "mok.tamir")!, c = SPOTS["c.tamir"], s = SPOTS["w.tamir"];
  Object.assign(n, { x: s.x, y: s.y, hidden: null, path: [], pi: 0, goal: null, act: { type: "work", until: minuteOf(w) + 600, spot: "w.tamir" } });
  Object.assign(p, { x: c.x, y: c.y, energy: 90 });
  assert.equal(findTarget(w)?.id, "tezgah:mok.tamir");
  Object.assign(n, { hidden: "away", act: { type: "idle", until: minuteOf(w) + 600 } });
  assert.notEqual(findTarget(w)?.id, "tezgah:mok.tamir");
  assert.equal(serviceView(w, "tezgah:mok.tamir").closed, "Kapalı");
  assert.match(serviceAct(w, "tezgah:mok.tamir", "lehim", 0), /kimse yok/);
});
test("the window: what it sells, its price, how far it fills one; a save from before it knows nothing of it and opens as it was", async () => {
  for (const id of [FIRST, "adalar", "wola"]) {
    const w = await there(id), p = w.player, l = serviceView(w, "bufe").groups.find((g) => g.title === "Pencereden")!.actions;
    p.money = 100;
    assert.ok(l.length >= 5);
    for (const a of l) {
      const q = ITEMS[a.id.slice(3)];
      assert.ok(q, a.id);
      if (q.hunger <= -14) assert.match(a.not!, new RegExp(`tokluk \\+${-q.hunger}`));
    }
    const old = JSON.parse(encodeSave(w)), again = decodeSave(JSON.stringify(old))!;
    assert.equal(again.player.money, p.money);
    assert.equal(dayOf(minuteOf(again)), dayOf(minuteOf(w)));
  }
});
