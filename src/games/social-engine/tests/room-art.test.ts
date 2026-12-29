// Tests work on the pixel grids and the actual draw commands. No installed fonts, clock or screen are required.
import assert from "node:assert/strict";
import test from "node:test";
import { Pix } from "../render/pix.ts";
import { roomProp, thing } from "../render/things.ts";
import { paintRoom } from "../render/buildings.ts";
import { semtiGetir } from "../world/areas/index.ts";
import { FIRST, buildingById, lay } from "../world/district.ts";
import { PEOPLE } from "../world/people.ts";
import { disari, venueBackdrop } from "../ui/play/mekan.ts";
import type { Tur } from "../world/areas/mekan.ts";
import { TEZGAH } from "../sim/play/el.ts";
import { vapurRessam } from "../ui/play/el4.ts";
import { kareRessam } from "../ui/play/el6.ts";
import { kanatRessam } from "../ui/play/el7.ts";
import type { Ressam } from "../ui/play/ressam.ts";

test("a Warsaw coffee counter and flat have their own furniture, and Kadıköy keeps its own after the return", async (t) => {
  // Only the grid matters. Avoid creating DOM canvases in Node.
  t.mock.method(Pix.prototype, "canvas", () => ({}));
  t.after(() => lay(FIRST));
  const names = ["samovar", "ttable", "counter", "bed", "sofa", "rug"];
  const furniture = () => names.map((name) => thing(name).g.d.slice());
  for (const id of ["kadikoy", "srodmiescie"]) await semtiGetir(id);
  lay("kadikoy");
  const home = furniture();
  lay("srodmiescie");
  assert.equal(roomProp("chair", buildingById("srd.kahve")), "stool");
  for (const [i, pixels] of furniture().entries()) assert.ok(pixels.some((n, j) => n !== home[i][j]), names[i]);
  const flat = buildingById("srd.avlu"), others = ["srd.mdm", "srd.kahve", "srd.votka"].map((id) => paintRoom(buildingById(id)));
  const a = paintRoom(flat).d;
  assert.deepEqual(paintRoom(flat).d, a);
  for (const other of others) assert.ok(a.some((p, j) => p !== other.d[j]));
  for (const prop of ["shelf", "counter"]) {
    const bar = roomProp(prop, buildingById("srd.votka")), grocery = roomProp(prop, buildingById("srd.market"));
    assert.equal(grocery, prop);
    assert.notEqual(bar, grocery);
    assert.ok(thing(bar).g.d.some((n, j) => n !== thing(grocery).g.d[j]));
  }
  lay("kadikoy");
  assert.deepEqual(furniture(), home);
});

test("both open-air Warsaw stages leave sky above their landmarks", async (t) => {
  t.after(() => lay(FIRST));
  const cast = { ben: PEOPLE[0].look, halk: [], tohum: 37, konuk: false, sise: 0 };
  for (const [district, yer] of [["staremiasto", "syrenka"], ["praga", "prg.mural"]]) {
    await semtiGetir(district);
    lay(district);
    for (const hour of ["gun", "gece"] as const) {
      const g = new Pix(176, 70), street = new Pix(176, 70);
      venueBackdrop(g, cast, { tur: "sahne", yer }, hour, false, false);
      disari(street, cast, { tur: "sahne", yer: "" }, hour);
      assert.deepEqual(g.d.slice(0, g.w * 2), street.d.slice(0, g.w * 2));
      assert.ok(g.d.filter((p, i) => p !== street.d[i]).length > 500, yer);
    }
  }
});

test("Warsaw's Vistula, carriage and rooms keep their own scenery with the same people, light and seed", async (t) => {
  t.after(() => lay(FIRST));
  const cast = { ben: PEOPLE[0].look, halk: [], tohum: 37, konuk: false, sise: 0, devir: "at" as const };
  const picture = async (district: string, tur: Tur, yer: string) => {
    await semtiGetir(district);
    lay(district);
    const g = new Pix(176, 70);
    venueBackdrop(g, cast, { tur, yer }, "gun", false, false);
    assert.ok(g.d.every((n) => n >= 0), district + " " + tur);
    return g.d;
  };
  for (const [tur, pl, tr, yer] of [
    ["vapurturu", "staremiasto", "eminonu", "statek"], ["fayton", "staremiasto", "adalar", "fayton"],
    ["kulup", "praga", "kadikoy", "prg.sahne"], ["bar", "staremiasto", "kadikoy", "stm.bar"],
    ["atolye", "praga", "ulus", "prg.tamir"], ["racon", "praga", "karagumruk", "prg.konak"],
    ["sinema", "zoliborz", "cankaya", "zol.kino"],
  ] as const) {
    const local = await picture(pl, tur, yer), away = await picture(tr, tur, yer);
    assert.ok(local.filter((pixel, j) => pixel !== away[j]).length > 280, tur);
    assert.deepEqual(await picture(pl, tur, yer), local);
  }
});

function commands(hand: Ressam, state: object, still = true): [string, number, number, number, number][] {
  const rects: [string, number, number, number, number][] = [];
  const ctx = { fillStyle: "", globalAlpha: 1, fillRect(x: number, y: number, w: number, h: number) { rects.push([this.fillStyle, x, y, w, h]); } };
  hand.ciz(ctx as unknown as CanvasRenderingContext2D, state as never, still);
  return rects;
}

test("the ferry never disappears on impact, and the water stops moving with reduced motion", () => {
  const s = TEZGAH.vapur.kur(2, 4, 3);
  s.vurdu = 0;
  for (const t of [0, 0.15, 0.25, 0.48]) {
    const f = commands(vapurRessam, { ...s, t }, false);
    assert.ok(f.some(([, x, y, w, h]) => x <= s.x && x + w > s.x && y >= 73 && y < 91 && h > 2), "the wheelhouse remains visible");
  }
  assert.deepEqual(commands(vapurRessam, s), commands(vapurRessam, { ...s, t: 0.3 }));
});

test("the shutter never whites out the whole focusing frame", () => {
  const s = TEZGAH.kare.kur(3, 4, 2);
  s.cek.push([0.8, 0]);
  for (const still of [false, true]) assert.ok(!commands(kareRessam, s, still).some(([ink, , , w, h]) => ink === "#ffffff" && w > 40 && h > 24));
});

test("the route above the lake is repeatable, and has scenery outside the play targets", () => {
  for (const [hand, h] of [[vapurRessam, 108], [kareRessam, 88], [kanatRessam, 98]] as const) {
    const a = new Pix(168, h), b = new Pix(168, h);
    hand.arka(a);
    hand.arka(b);
    assert.deepEqual(a.d, b.d);
    assert.ok(a.d.every((p) => p >= 0));
    assert.ok(new Set(a.d.slice(0, 16 * a.w)).size > 16, "the skyline or quay has more than a flat strip of paint");
  }
});
