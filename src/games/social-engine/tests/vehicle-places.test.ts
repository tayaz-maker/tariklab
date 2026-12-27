// A vehicle can be in one quarter and its owner in another. The postal service crosses that boundary, the cameras do not.
import test from "node:test";
import assert from "node:assert/strict";
import { rnd2 } from "../core/rng.ts";
import { DAY, TPM, hm, minuteOf } from "../core/time.ts";
import type { Wheels, World } from "../core/types.ts";
import { Pix } from "../render/pix.ts";
import { createWorld } from "../sim/create.ts";
import { gec } from "../sim/gecis.ts";
import { findTarget } from "../sim/reach.ts";
import { decodeSave, encodeSave } from "../sim/save.ts";
import { serviceAct, serviceView } from "../sim/services.ts";
import { probe, trafficNear } from "../sim/street/body.ts";
import { garageAct, garageMinute } from "../sim/street/garage.ts";
import { cezaSatir, dolu, trafikMinute } from "../sim/street/trafik.ts";
import { KINDS, callTow, fillPrice, fits, makeWheels, mount, onRails, repairPrice, wheelsMinute, worthOf } from "../sim/street/wheels.ts";
import { phonePage, phonePress } from "../ui/phone.ts";
import { semtte, semtiGetir } from "../world/areas/index.ts";
import { FIRST, PROPS, SERVICES, areaName, isHere } from "../world/district.ts";
import { KUTULAR } from "../world/street/trafik.ts";

await semtiGetir("kadikoy");
const go = (w: World, m: number): void => void (w.tick = (m - 300) * TPM);
function driver(seed = 7, k = "araba"): [World, Wheels] {
  const w = createWorld(seed);
  go(w, 60 * DAY + hm(12));
  Object.assign(w.player, { money: 500, licence: { st: 3, at: 0 } });
  const c = makeWheels(w, k, 60, 12.3, "own", { tax: minuteOf(w) + 30 * DAY });
  w.player.cars = [c];
  return [w, c];
}

function speed(w: World, c: Wheels): void {
  w.player.on = c.id;
  for (const k of KUTULAR) for (const dx of [-5, 5]) {
    Object.assign(c, { x: k.x + dx, y: k.y, v: 8.3 });
    trafikMinute(w, minuteOf(w));
    go(w, minuteOf(w) + 1);
  }
}

test("neither of the two cameras exists at the same coordinates in Kadıköy", () => {
  const fines: number[] = [];
  for (let seed = 1; seed <= 6; seed++) {
    const [w, c] = driver(seed);
    gec(w, "kadikoy", 0, c.id);
    speed(w, c);
    fines.push(w.player.trafik?.ceza.length ?? 0);
  }
  assert.deepEqual(fines, [0, 0, 0, 0, 0, 0]);
  const [w, c] = driver();
  w.player.trafik = { f: { x: 70 }, n: 0, ceza: [] };
  Object.assign(c, { how: "stolen", iz: 0.4 });
  gec(w, "kadikoy", 0, c.id);
  speed(w, c);
  assert.equal(c.iz, 0.4);
  assert.deepEqual(w.player.trafik.f, {});
  assert.equal(w.player.done.kutu, undefined);
});

test("a fine earned in Daramcık still arrives with its original address after travelling", () => {
  const [w, c] = driver(), box = dolu(w, minuteOf(w));
  speed(w, c);
  assert.equal(w.player.done.kutu, 1);
  assert.equal(w.player.trafik!.ceza.length, 1);
  gec(w, "kadikoy");
  go(w, 67 * DAY + hm(10, 20));
  trafikMinute(w, minuteOf(w));
  assert.ok(cezaSatir(w)[0].alt.includes(KUTULAR[box].yer));
});

test("the home tow, dry tank directions and pump have not moved", () => {
  const [w, c] = driver();
  c.fuel = 0;
  assert.match(mount(w, c.id), /Tulumba Sokak/);
  assert.match(callTow(w, c.id), /Yokuş Oto Galeri/);
  assert.deepEqual([c.x, c.y, c.fuel, w.player.money], [114.5, 12.3, 0.08, 440]);
  assert.equal(serviceView(w, "benzin").title, "Tulumba Akaryakıt");
});

test("a dry tank in Kadıköy points to the local pump", () => {
  const [w, c] = driver();
  gec(w, "kadikoy", 0, c.id);
  c.fuel = 0;
  const said = mount(w, c.id);
  assert.match(said, /Moda Caddesi/);
  assert.doesNotMatch(said, /Yokuş|Tulumba/);
  assert.equal(w.player.on, null);
});

test("the tow truck leaves each kind of vehicle by the advertised pump on an unoccupied stretch of road", () => {
  const [w] = driver();
  gec(w, "kadikoy");
  for (const k of Object.keys(KINDS)) {
    const c = makeWheels(w, k, 50, 12.3, "own", { fuel: 0 });
    const before = w.player.money;
    w.player.cars.push(c);
    const said = callTow(w, c.id);
    assert.match(said, /Moda Caddesi/);
    assert.doesNotMatch(said, /Yokuş|Tulumba/);
    assert.equal(areaName(c.x, c.y), "Moda Caddesi");
    assert.ok(fits(k, c.x, c.y) && !onRails(k, c.y));
    assert.equal(probe(c, trafficNear(w, c), false)(c.x, c.y), null, k);
    assert.ok([...w.street, ...w.player.cars].every((q) => q === c || Math.hypot(c.x - q.x, c.y - q.y) >= 1.5));
    const pump = SERVICES.find((s) => s.id === "benzin" && isHere(s))!;
    assert.ok(Math.hypot(c.x - pump.x, c.y - pump.y) < 5);
    assert.deepEqual([c.fuel, w.player.money], [0.08, before - 60]);
  }
});

test("the marked Kadıköy pump opens on foot, takes cash by the ten or by the tank, and closes at 23:30", () => {
  const [w, c] = driver();
  gec(w, "kadikoy", 0, c.id);
  const pump = SERVICES.find((s) => s.id === "benzin" && isHere(s));
  assert.ok(pump && PROPS.some((q) => q.k === "pump" && Math.hypot(q.x - pump.x, q.y - pump.y) < 2));
  c.fuel = 0;
  callTow(w, c.id);
  Object.assign(w.player, { x: pump.x, y: pump.y });
  assert.equal(findTarget(w)?.id, "benzin");
  const page = serviceView(w, "benzin");
  assert.match(JSON.stringify(page), /Moda Caddesi/);
  assert.doesNotMatch(JSON.stringify(page), /Şaban|Tulumba/);
  assert.deepEqual(page.groups[0].actions.map((a) => a.id), ["doldur", "onluk"]);
  w.player.money = 9;
  assert.doesNotMatch(serviceAct(w, "benzin", "onluk", 0), /Şaban/);
  assert.deepEqual([w.player.money, c.fuel], [9, 0.08]);
  w.player.money = 300;
  serviceAct(w, "benzin", "onluk", 0);
  assert.deepEqual([w.player.money, c.fuel], [290, 0.08 + 10 / KINDS.araba.tank]);
  const price = fillPrice(c);
  serviceAct(w, "benzin", "doldur", 0);
  assert.deepEqual([w.player.money, c.fuel], [290 - price, 1]);
  go(w, 60 * DAY + hm(23, 30));
  c.fuel = 0;
  assert.equal(serviceView(w, "benzin").groups.length, 0);
  assert.match(serviceAct(w, "benzin", "onluk", 0), /kilitli/);
  assert.deepEqual([w.player.money, c.fuel], [290 - price, 0]);
});

test("the truck cannot collect a car left in another quarter or charge for doing so", () => {
  const [w, c] = driver();
  c.fuel = 0;
  gec(w, "kadikoy");
  assert.match(callTow(w, c.id), /Daramcık/);
  assert.match(mount(w, c.id), /burada değil/);
  assert.deepEqual([c.x, c.y, c.fuel, w.player.money], [-999, -999, 0, 500]);
  gec(w, FIRST);
  assert.deepEqual([c.x, c.y], [60, 12.3]);
});

for (const service of ["kaporta", "garaj"]) test("an unattended release leaves the vehicle outside its own door: " + service, () => {
  const [w, c] = driver();
  const x = service === "kaporta" ? 67 : 84, y = 7.4;
  Object.assign(c, { x, y });
  Object.assign(w.player, { x, y });
  if (service === "kaporta") garageAct(w, service, "boya:" + ((c.col + 1) % 6));
  else {
    garageAct(w, service, "tut");
    garageAct(w, service, "sok");
  }
  assert.ok(c.towed);
  gec(w, "kadikoy");
  w.player.money = w.player.fin.bank = 0;
  go(w, service === "kaporta" ? c.usta!.until : 91 * DAY + hm(10));
  garageMinute(w, minuteOf(w));
  assert.ok(!c.towed && !c.usta && !c.garaj);
  assert.ok(!isHere(c), c.x + "," + c.y);
  assert.match(callTow(w, c.id), /Daramcık/);
  gec(w, FIRST);
  assert.ok(fits(c.k, c.x, c.y) && Math.hypot(c.x - x, c.y - y) < 5);
});

test("phone directions go to this quarter's pump, never to off-map cars or counters", (t) => {
  // Only the buttons matter here. Node has no canvas for the phone's icons.
  t.mock.method(Pix.prototype, "canvas", () => ({ width: 1, height: 1, toDataURL: () => "" }));
  const [w, c] = driver();
  c.fuel = 0;
  phonePress(w, "app:arac");
  const home = phonePage(w);
  assert.ok(home.includes('data-ph="yol:66.7:9.6"') && home.includes('data-ph="cekici:' + c.id + '"'));
  gec(w, "kadikoy");
  const page = phonePage(w);
  const pump = SERVICES.find((s) => s.id === "benzin" && isHere(s))!;
  const route = "yol:" + pump.x + ":" + pump.y;
  assert.ok(page.includes('data-ph="' + route + '"'));
  assert.deepEqual(phonePress(w, route)?.walk, [pump.x, pump.y]);
  assert.match(page, /Moda Caddesi/);
  assert.match(page, /Daramcık/);
  assert.doesNotMatch(page, /yol:66\.7:9\.6|yol:-999|cekici:/);
  phonePress(w, "app:home");
});

test("a breakdown in Kadıköy can be repaired after a tow for exactly the lot price, during workshop hours", () => {
  const [w, c] = driver();
  gec(w, "kadikoy", 0, c.id);
  c.cond = 8;
  assert.match(mount(w, c.id), /tamirci/);
  callTow(w, c.id);
  const pump = SERVICES.find((s) => s.id === "benzin" && isHere(s))!;
  Object.assign(w.player, { x: pump.x, y: pump.y });
  const cost = repairPrice(c), fuel = c.fuel;
  const repair = () => serviceView(w, "benzin").groups.flatMap((g) => g.actions).find((a) => a.id === "tamir");
  assert.ok(repair() && !repair()!.off);
  assert.equal(repair()!.label, serviceView(w, "galeri").groups.find((g) => g.title === "Atölye")!.actions[0].label);
  go(w, 60 * DAY + hm(20));
  assert.ok(!repair() || repair()!.off);
  serviceAct(w, "benzin", "tamir", 0);
  assert.deepEqual([w.player.money, c.fuel, c.cond], [440, fuel, 8]);
  go(w, 61 * DAY + hm(9));
  w.player.fin.bank = 0;
  w.player.money = cost - 1;
  serviceAct(w, "benzin", "tamir", 0);
  assert.deepEqual([w.player.money, c.fuel, c.cond], [cost - 1, fuel, 8]);
  w.player.fin.bank = 1;
  serviceAct(w, "benzin", "tamir", 0);
  assert.deepEqual([w.player.money, w.player.fin.bank, c.fuel, c.cond], [0, 0, fuel, 98]);
  assert.equal(mount(w, c.id), "");
});

for (const place of [FIRST, "kadikoy"]) test("a theft after a save reports the parked car's quarter: " + place, () => {
  const [original, car] = driver();
  if (place !== FIRST) gec(original, place, 0, car.id);
  gec(original, place === FIRST ? "kadikoy" : FIRST);
  const w = decodeSave(encodeSave(original))!;
  const c = w.player.cars[0], bank = w.player.fin.bank, rng = w.rng;
  assert.equal(c.x, -999);
  go(w, 61 * DAY + hm(3, 20));
  w.rng2 = 307;
  const next = { ...w };
  assert.ok(rnd2(next) < 0.006);
  wheelsMinute(w, minuteOf(w));
  assert.equal(w.player.cars.length, 0);
  assert.equal(w.player.fin.bank, bank + Math.round(worthOf(c) * 0.6));
  assert.deepEqual([w.rng, w.rng2], [rng, next.rng2]);
  const sms = w.player.phone.msgs.at(-1)!;
  assert.equal(sms.from, "karakol");
  assert.ok(sms.text.includes(semtte(place)), sms.text);
  assert.ok(w.toast?.text.includes(semtte(place)), w.toast?.text);
  assert.deepEqual(w.areas![place].cars, []);
});
