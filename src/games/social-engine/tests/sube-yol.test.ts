// Walk the route on a live map. A book can travel, a counter cannot.
import assert from "node:assert/strict";
import test from "node:test";
import { DAY, TPM, dayOf, hm, minuteOf } from "../core/time.ts";
import { semtiGetir } from "../world/areas/index.ts";
import { FIRST } from "../world/district.ts";
import { createWorld } from "../sim/create.ts";
import { gec } from "../sim/gecis.ts";
import { serviceAct, serviceView, parentOf } from "../sim/services.ts";
import { beginPass, passMinute } from "../sim/time/pass.ts";
import { subeOf } from "../sim/work/sube.ts";
import { subeYeri } from "../sim/work/subeyeri.ts";
import { dukkan, shopPage, shopPress } from "../ui/work/shop.ts";
import { Keeper } from "./lives.ts";

const place = "kadikoy";
await semtiGetir(place);

function visit(seed = 27) {
  const l = new Keeper("esnaf", seed, 30), { p, w } = l;
  p.rpg.attr.zihin = 7;
  p.fin.bank = 100000;
  w.tick += (hm(11) - minuteOf(w)) * TPM;
  const opened = serviceAct(w, "yer:selvi", "ac:bakkal", 0);
  assert.ok(p.shop, opened);
  w.tick += (DAY + hm(11) - minuteOf(w)) * TPM;
  gec(w, place);
  return l;
}

test("the keeper walks from the pavement to the right counter and pays only on the matching quote", () => {
  const l = visit(), { p, w } = l, q = subeYeri(place)!;
  const say = (page: string, a: string) => serviceAct(w, page, a, 0);
  assert.equal(parentOf("sube:nezih"), "sube");
  assert.ok(serviceView(w, "sube:nezih").groups[0].actions[0].off);
  assert.match(say("sube:nezih", "ac:nezih:evet"), /tezgâh/);
  Object.assign(p, { x: q.x, y: q.y });
  assert.equal(say("sube:sermin", "ac:nezih:evet"), "");
  assert.equal(say("sube", "ac:nezih:evet"), "");
  assert.equal(shopPress(w, "sube", place, "ac:nezih:evet")?.said, "");
  assert.equal(p.shop?.subeler, undefined);
  Object.assign(p, { x: q.han.door!.out[0] + 0.5, y: q.han.door!.out[1] + 0.6 });
  const before = p.fin.bank;
  assert.ok(l.branch("nezih"));
  assert.ok(p.fin.bank < before && l.res.spent["şube"] > 0);
  assert.equal(subeOf(w, place)?.mudur, "nezih");
  assert.ok(!l.branch("sermin"));
  assert.match(shopPress(w, "dukkan", "devret", "")!.said, /Şubeler dahil/);
  shopPress(w, "yaprak", "bugun", "");
  assert.equal(say("sube", "devret:evet"), "");
  assert.ok(subeOf(w, place));
});

test("the shop phone never plots a walk to a building in another quarter", () => {
  const w = createWorld(14);
  const book = () => shopPage(w, (a) => a, (a) => a, () => "");
  assert.match(book(), /yol:/);
  gec(w, place);
  assert.doesNotMatch(book(), /yol:/);
  const l = visit(), read = () => shopPage(l.w, (a) => a, (a) => a, () => "");
  dukkan.leaf = "bugun";
  assert.doesNotMatch(read(), /yol:/);
  shopPress(l.w, "yaprak", "sube", "");
  const q = subeYeri(place)!;
  assert.ok(read().includes(`yol:${q.x}:${q.y}`));
  gec(l.w, FIRST);
  assert.doesNotMatch(read(), /yol:/);
  assert.match(read(), /Saatli Han/);
  dukkan.leaf = "bugun";
  assert.match(read(), /yol:/);
});

for (const year of [false, true]) test(`a dry till interrupts even quiet time and leads to the book (narrated year: ${year})`, () => {
  const { w, p } = visit(32), q = subeYeri(place)!;
  Object.assign(p, { x: q.x, y: q.y });
  serviceAct(w, "sube:nezih", "ac:nezih:evet", 0);
  const b = subeOf(w, place)!;
  assert.ok(b);
  gec(w, FIRST);
  b.kasa = 0.01;
  p.shop!.days = 1; // Monday only. Thursday still costs a day's wages.
  const target = dayOf(b.ready) * DAY + hm(23, 55);
  w.tick += (target - (year ? 5 : 1) - minuteOf(w)) * TPM;
  p.routine.quiet = ["is", "para", "mesaj"];
  const pass = beginPass(w, target + 360 * DAY, year);
  if (pass.paper) pass.paper.from = minuteOf(w);
  const stops = passMinute(w, pass);
  assert.equal(minuteOf(w), target);
  assert.ok(b.kasa < 0 && b.last === dayOf(target));
  assert.ok(stops.some((t) => t.k === "borc" && t.go?.app === "dukkan" && t.go.arg === "sube" && t.text.includes("Kadıköy")), JSON.stringify(stops));
});
