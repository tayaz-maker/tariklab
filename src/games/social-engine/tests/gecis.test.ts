// Another quarter: every one on the list keeps the rules, one gets there and back by asking at a gate, nothing of either side is lost on the way, and a
// life of any kind can be there without a thing of Daramcık's coming apart (tests/fixtures/ornek-semt.ts is a quarter for the tests alone).
import test from "node:test";
import assert from "node:assert/strict";
import { DAY, TPM, hm, minuteOf } from "../core/time.ts";
import type { World } from "../core/types.ts";
import { createWorld } from "../sim/create.ts";
import { step, stepMany } from "../sim/engine.ts";
import { gec, kapiAct, kapiView } from "../sim/gecis.ts";
import { leadOf } from "../sim/time/guide.ts";
import { findTarget } from "../sim/reach.ts";
import { decodeSave, encodeSave } from "../sim/save.ts";
import { PARENT, parentOf, serviceAct, serviceView } from "../sim/services.ts";
import { makeWheels } from "../sim/street/wheels.ts";
import { SEMTLER, ekle, kapilarOf, semtiGetir } from "../world/areas/index.ts";
import { FIRST, HERE, SERVICES, SPOTS, buildingById, isHere, isOpen, lay } from "../world/district.ts";
import { ILCELER, ILLER, YAKIN, ilceOf, yolu } from "../world/turkiye.ts";
import { ulkeOf } from "../world/ulke.ts";
import { semt as ornek } from "./fixtures/ornek-semt.ts";
import { GERCEK, ISTANBUL, dosyaOf, semtHatalari } from "./semt-kurallari.ts";
import { KINDS, setUp } from "./watcher.ts";

const HOME = SERVICES.map((s) => s.id);
test("every quarter that is on the list keeps the rules", async () => {
  for (const s of SEMTLER) if (s.getir) assert.deepEqual(semtHatalari(s.id, s.ilce, (await s.getir()).semt, dosyaOf(s.id)), [], s.ad);
});
SEMTLER.push({ id: "ornek", ad: "Örnek", ilce: "uskudar", getir: async () => ({ semt: ornek }) });
test("so does the one for the tests, and one that does not is told what is wrong", () => {
  assert.deepEqual(semtHatalari("ornek", "uskudar", ornek), []);
  const bad = structuredClone(ornek);
  bad.plan.buildings[1].id = "cay";
  bad.kisiler[0].home = "orn.yok";
  assert.ok(semtHatalari("bozuk", "uskudar", bad).some((t) => t.includes('"cay"')));
  const lost = structuredClone(ornek);
  lost.plan.spots.push(["orn.kuyu", "bench", 110.5, 30.5, 0, 1]);
  assert.ok(semtHatalari("kayip", "uskudar", lost).some((t) => t.includes("orn.kuyu")));
  // a real place says where it was looked up, draws what it is known by, and takes nothing from outside
  const said = semtHatalari("ornek", "konak", { ...ornek, on: "xyz." }, dosyaOf("kadikoy"));
  assert.ok(said.some((t) => t.includes("büyük yapı")) && said.some((t) => t.includes("örnekten kalmış")) && !said.some((t) => t.includes("Kaynak")));
  // and Istanbul is asked for more than the other two
  const buyuk = semtHatalari("ornek", "uskudar", { ...ornek, on: "xyz." }, dosyaOf("kadikoy"));
  assert.ok(buyuk.some((t) => t.includes(`en az ${ISTANBUL.bina}`)) && said.some((t) => t.includes(`en az ${GERCEK.bina}`)) && buyuk.length >= said.length);
});
ekle("ornek", ornek);

test("the country: a figure for every district, and a road between any two of one city", () => {
  assert.equal(ILCELER.filter((d) => ulkeOf(d.id) === "tr").length, 34);
  for (const d of ILCELER) {
    assert.ok(ILLER.some((q) => q.id === d.il));
    for (const v of [d.kira, d.satis, d.gecim]) assert.ok(v >= 0.5 && v <= 1.3, d.ad);
    for (const o of ILCELER) {
      const a = yolu(d.id, o.id),
        b = yolu(o.id, d.id);
      assert.deepEqual(a, b, `${d.ad}, ${o.ad}`);
      if (d === o) assert.equal(a.dk, YAKIN);
      else if (d.il === o.il) assert.ok(a.dk >= 20 && a.dk <= 300 && a.bilet >= 1 && !a.uzak, `${d.ad}, ${o.ad}: ${a.dk}`);
      else assert.ok(a.uzak);
    }
  }
  assert.equal(ilceOf("kadikoy")!.kira, 1);
  assert.deepEqual(yolu("kadikoy", "besiktas"), { dk: 60, bilet: 2, uzak: false });
});

/** To the bus stop, with money for the fare. */
function toStop(w: World): void {
  Object.assign(w.player, { x: 42.5, y: 9.5, money: 50 });
}
const until = (w: World, ok: () => boolean, most = 3 * 60): void => {
  for (let i = 0; i < most * TPM && !ok(); i++) step(w);
  assert.ok(ok());
};
test("one asks at the stop, pays, and gets off at the other end; and back again, to the people one left", (t) => {
  const w = createWorld(7);
  stepMany(w, 60 * TPM);
  toStop(w);
  assert.equal(findTarget(w)?.id, "kapi");
  const listed = SEMTLER.slice();
  t.after(() => { SEMTLER.splice(0, SEMTLER.length, ...listed); });
  // A short menu lists the vehicles by district. Keep that case as Istanbul grows.
  SEMTLER.splice(0, SEMTLER.length, ...listed.filter((s) => [FIRST, "kadikoy", "ornek"].includes(s.id)));
  const page = kapiView(w);
  assert.deepEqual(page.groups.map((g) => g.title), ["Kadıköy", "Üsküdar"]);
  const bus = page.groups[1].actions.find((a) => a.id === "git:ornek:durak")!;
  assert.match(bus.label, /^Örnek · otobüsle · .*₺2,30/);

  // The fourth destination moves the vehicles onto a separate page, with the same fares and departures.
  SEMTLER.splice(0, SEMTLER.length, ...listed);
  SEMTLER.push({ id: "dorduncu", ad: "Dördüncü", ilce: "sisli" });
  const full = kapiView(w).groups[0];
  assert.equal(full.title, "Nereye?");
  const stops = listed.filter((s) => s.id !== FIRST && ilceOf(s.ilce)!.il === "istanbul" && !ilceOf(s.ilce)!.ada);
  assert.deepEqual(full.actions.map((a) => a.id), [...stops.map((s) => "go:kapi:" + s.id), "go:kapi:dorduncu"]);
  for (const id of ["kadikoy", "ornek"]) {
    const detail = kapiView(w, id);
    assert.equal(detail.groups[0].title, id === "kadikoy" ? "Kadıköy" : "Üsküdar");
    assert.ok(detail.groups[0].actions.some((a) => a.id === "git:" + id + ":durak"));
  }
  const next = kapiView(w, "ornek").groups[0].actions.find((a) => a.id === bus.id)!;
  assert.equal(next.label, bus.label.replace(/^Örnek · o/, "O"));
  assert.equal(next.off, bus.off);
  SEMTLER.splice(0, SEMTLER.length, ...listed);
  const names = w.npcs.map((n) => [n.id, n.rel.player, n.money, JSON.stringify(n.look)]);
  w.player.cars.push(makeWheels(w, "scooter", 30.5, 24.5, "own"));
  assert.match(kapiAct(w, "git:ornek:durak"), /Örnek'e gidiyorsun/);
  assert.equal(w.player.money, 47.7);
  assert.equal(w.player.held, "yolda");
  until(w, () => w.place === "ornek" && !w.player.held);
  assert.equal(HERE.id, "ornek");
  assert.match(w.toast!.text, /saat var/);
  assert.ok(Math.hypot(w.player.x - 100.5, w.player.y - 9.5) < 1.5);
  // whoever lives here is about; whoever lives there is there; and the scooter is where it was left
  assert.ok(w.npcs.filter((n) => n.area && !n.hidden).length > 3);
  assert.ok(w.npcs.every((n) => n.area || n.hidden === "away"));
  assert.ok(!isHere(w.player.cars[0]));
  assert.equal(w.cats[0].name, "Müdür");
  assert.deepEqual(w.dogs, []);
  // Daramcık's houses, seats and counters are asked for by name all day long: far away, and never missing
  assert.equal(buildingById("marti").name, "Martı Apartmanı");
  assert.ok(!isHere(SPOTS["home.bed"]) && !Object.keys(SPOTS).includes("home.bed"));
  assert.ok(!isHere(SERVICES.find((s) => s.id === "hamam")!));
  stepMany(w, 5 * 60 * TPM);
  Object.assign(w.player, { x: 100.5, y: 9.5, seat: null, sleepUntil: 0, held: null });
  w.convo = null;
  const lead = leadOf(w);
  assert.ok(!lead?.at || kapilarOf("ornek").some((k) => k.x === lead.at![0]) || w.npcs.some((n) => n.id === lead.npc && n.area), "the goal card points to the gate, or to somebody here");
  assert.match(kapiAct(w, "git:daramcik:durak"), /Daramcık'a gidiyorsun/);
  until(w, () => !w.place && !w.player.held);
  assert.equal(HERE.id, FIRST);
  assert.equal(w.player.cars[0].x, 30.5);
  assert.deepEqual(w.npcs.filter((n) => !n.area).map((n) => [n.id, n.rel.player, JSON.stringify(n.look)]), names.map(([id, rel, , look]) => [id, rel, look]));
  stepMany(w, 60 * TPM);
  assert.ok(w.npcs.filter((n) => !n.area && !n.hidden).length > 8, "the street is on its feet again");
  assert.ok(w.npcs.filter((n) => n.area).every((n) => n.hidden === "away"));
  assert.ok(!w.npcs.some((n) => !n.area && n.act.until > 1e11), "nobody is left asleep");
  assert.equal(Object.keys(w.areas!).join(), "ornek");
});
test("a coach goes to another city from its own gate, and from no other", (t) => {
  const listed = SEMTLER.slice();
  t.after(() => { SEMTLER.splice(0, SEMTLER.length, ...listed); });
  const w = createWorld(7);
  stepMany(w, 60 * TPM);
  Object.assign(w.player, { x: 118.6, y: 12.5, money: 200 });
  assert.equal(findTarget(w)?.id, "kapi");
  const ankara = kapiView(w).groups.find((g) => g.title === "Çankaya");
  assert.match(ankara!.actions.find((a) => a.id === "git:cankaya:otogar")!.label, /Çankaya · şehirlerarası otobüsle · 360 dk · ₺65/);

  // Give the fixture its own timetable, so taking away its last coach really leaves an empty gate.
  SEMTLER.splice(0, SEMTLER.length, ...listed.filter((s) => [FIRST, "kadikoy", "ornek"].includes(s.id)));
  SEMTLER.push({ id: "bozkir", ad: "Bozkır", ilce: "cankaya", otogar: true, getir: async () => ({ semt: ornek }) });
  SEMTLER.push({ id: "yamac", ad: "Yamaç", ilce: "mamak", getir: async () => ({ semt: ornek }) });
  assert.deepEqual(kapiView(w).groups.map((g) => g.title), ["Çankaya"], "the rest of that city is reached from where the coach stops");
  SEMTLER.pop();
  assert.match(kapiView(w).groups[0].actions[0].label, /şehirlerarası otobüsle · 360 dk · ₺65/);
  Object.assign(w.player, { x: 42.5, y: 9.5 });
  assert.deepEqual(kapiView(w).groups.map((g) => g.title), ["Kadıköy", "Üsküdar"]);
  SEMTLER.pop();
  Object.assign(w.player, { x: 118.6, y: 12.5 });
  assert.deepEqual(kapiView(w).groups, []);
  assert.notEqual(findTarget(w)?.id, "kapi", "a gate that leads nowhere is not there");
});
test("with one's own car: no fare, a little petrol, and it stands at the other end", () => {
  const w = createWorld(9);
  stepMany(w, 60 * TPM);
  toStop(w);
  const c = makeWheels(w, "araba", 38, 11, "own");
  w.player.cars.push(c);
  const was = c.fuel;
  kapiAct(w, "git:ornek:araba");
  until(w, () => w.place === "ornek" && !w.player.held);
  const mine = w.player.cars[0];
  assert.ok(isHere(mine) && Math.hypot(mine.x - w.player.x, mine.y - w.player.y) < 9 && mine.fuel < was && w.player.money === 50);
});
test("nobody leaves with their hands full, and a gate says so", () => {
  const w = createWorld(7);
  stepMany(w, 60 * TPM);
  toStop(w);
  w.player.house.yan = { id: "cocuk0", x: 42, y: 9.5, fx: 0, fy: 1, path: [], pi: 0, until: 0, pose: "idle", to: [0, 1] } as World["player"]["house"]["yan"];
  assert.match(kapiAct(w, "git:ornek:durak"), /çocuk yanında/);
  w.player.house.yan = undefined;
  w.player.money = 1;
  assert.match(kapiAct(w, "git:ornek:durak"), /paran yetmiyor/);
  assert.equal(kapiAct(w, "git:yok:durak"), "Öyle bir sefer yok.");
});
test("a life put away in another quarter is taken up there, and goes on as it would have", () => {
  const w = createWorld(11);
  gec(w, "ornek");
  stepMany(w, 200 * TPM);
  const text = encodeSave(w);
  lay(FIRST);
  const c = decodeSave(text);
  assert.equal(encodeSave(c), text);
  stepMany(c, 300 * TPM);
  stepMany(w, 300 * TPM);
  assert.equal(encodeSave(c), encodeSave(w));
  // and two lives in two quarters on one page do not stand in each other's streets
  const d = createWorld(12);
  step(c);
  assert.equal(HERE.id, "ornek");
  step(d);
  assert.equal(HERE.id, FIRST);
});
test("a quarter that is still on its way is waited for: the world stands still, and the boat with it", async () => {
  SEMTLER.push({ id: "uzak", ad: "Uzak", ilce: "besiktas", getir: async () => ({ semt: ornek }) });
  const w = createWorld(7);
  w.place = "uzak";
  const tick = w.tick;
  step(w);
  assert.equal(w.tick, tick);
  delete w.place;
  await assert.rejects(semtiGetir("yok"));
  SEMTLER.pop();
});

test("every kind of life can be there: two days of it, every page that is carried along pressed, and home again", () => {
  const PAGES = [...new Set([...Object.keys(PARENT), ...Object.values(PARENT)])].filter((id) => !HOME.includes(id)).concat(ornek.plan.services.map((s) => s.id), "kapi");
  let pressed = 0;
  for (let seed = 1; seed <= KINDS.length; seed += 3) {
    const { w, kind } = setUp(seed),
      p = w.player;
    stepMany(w, 60 * TPM);
    if (w.over) continue;
    Object.assign(w, { convo: null, fight: null, chase: null });
    p.career.at = null;
    if (p.held) Object.assign(p, { held: null, sleepUntil: 0 });
    gec(w, "ornek");
    for (let i = 0; i < 2 * DAY * TPM && w.place && !w.over; i++) {
      step(w);
      if (i % (240 * TPM) === 0) Object.assign(p, { hunger: 20, energy: 90 });
      if (i % (30 * TPM)) continue;
      assert.ok(w.npcs.every((n) => n.area || n.hidden === "away"), `${kind}: somebody of Daramcık walks about`);
      if (w.place && !p.held && !p.sleepUntil && !p.seat) assert.ok(isOpen(Math.floor(p.x), Math.floor(p.y)), `${kind}: stands in a wall`);
    }
    if (w.over) continue;
    if (w.place) {
      Object.assign(w, { convo: null, fight: null });
      Object.assign(p, { held: null, sleepUntil: 0, money: p.money + 900 });
      p.career.at = null;
      const text = encodeSave(w);
      for (const id of PAGES) for (const a of (serviceView(w, id).groups ?? []).flatMap((g) => g.actions)) {
        if (a.off || a.id.startsWith("go:") || a.id === "tuval") continue;
        const c = decodeSave(text),
          { x, y } = c.player;
        serviceAct(c, id, a.id, a.amount ? 100 : 0);
        pressed++;
        assert.ok(Math.hypot(c.player.x - x, c.player.y - y) < 3, `${kind}, ${id}:${a.id} took the player to a place of Daramcık`);
        stepMany(c, 3 * TPM);
      }
      gec(w, FIRST);
    }
    stepMany(w, hm(3) * TPM);
    assert.ok(!w.npcs.some((n) => !n.area && n.act.until > 1e11 && n.hidden === "away"), `${kind}: somebody did not wake`);
    assert.ok(minuteOf(w) > DAY);
  }
  assert.ok(pressed > 500, `${pressed} presses`);
});
test("where a gate leads to many places one says where to first, and how on a page of its own", async (t) => {
  for (const s of SEMTLER) if (s.getir) await semtiGetir(s.id);
  const w = createWorld(5), k = kapilarOf("cankaya").find((q) => q.tur === "durak")!;
  gec(w, "cankaya");
  t.after(() => gec(w, FIRST));
  w.tick += (hm(12) - minuteOf(w)) * TPM;
  Object.assign(w.player, { x: k.x, y: k.y, money: 100, energy: 90 });
  const first = serviceView(w, "kapi").groups!, places = SEMTLER.filter((s) => s.id !== "cankaya" && ilceOf(s.ilce)?.il === "ankara");
  if (places.length <= 3) return assert.ok(first.every((g) => g.actions.every((a) => a.id.startsWith("git:"))), "few enough to be read at once");
  assert.deepEqual(first[0].actions.map((a) => a.id), places.map((s) => `go:kapi:${s.id}`));
  for (const s of places) {
    const page = serviceView(w, `kapi:${s.id}`), ways = page.groups!.flatMap((g) => g.actions);
    assert.equal(page.title, s.ad);
    assert.ok(ways.length >= 2 && ways.every((a) => a.id.startsWith(`git:${s.id}:`) && !a.label.startsWith(s.ad)), s.ad);
  }
  assert.equal(parentOf(`kapi:${places[0].id}`), "kapi");
  const cash = w.player.money;
  serviceAct(w, `kapi:${places[0].id}`, `git:${places[0].id}:durak`, 0);
  assert.ok(w.yolda?.to === places[0].id && w.player.money < cash);
});
