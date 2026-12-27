// Pets live where the player's home is, even when the owner misses the lorry or visits the old neighbourhood.
import test from "node:test";
import assert from "node:assert/strict";
import { DAY, TPM, hm, minuteOf } from "../core/time.ts";
import type { World } from "../core/types.ts";
import { createWorld } from "../sim/create.ts";
import { stepMany } from "../sim/engine.ts";
import { tasinMinute } from "../sim/family/tasinma.ts";
import { gec } from "../sim/gecis.ts";
import { dogMinute, kopekOf } from "../sim/people/kopek.ts";
import { petOf } from "../sim/people/pet.ts";
import { decodeSave, encodeSave } from "../sim/save.ts";
import { serviceAct } from "../sim/services.ts";
import { mahOf } from "../sim/street/quarter.ts";
import { evSemti } from "../sim/yer.ts";
import { semtiGetir } from "../world/areas/index.ts";
import { FIRST, homeOfTier, venueAt } from "../world/district.ts";

const K = "kadikoy";
await semtiGetir(K);
function family(): World {
  const w = createWorld(21);
  w.tick = (hm(11) - hm(5)) * TPM;
  w.player.money = 30000;
  gec(w, K);
  gec(w, FIRST);
  w.player.done["semt:kadikoy"] = 1;
  dogMinute(w, minuteOf(w));
  const q = mahOf(w), same = { m: 0, yas: 900, sev: 50, iyi: 80, mama: 10, tur: "ucuz", asi: 1, next: 1e12 };
  q.kedi = { ...same, id: w.cats[0].id, ac: 0, kum: 0, oyun: 0, had: {} };
  q.kopek = { ...same, id: w.dogs![0].id, yuru: 0, had: {} };
  Object.assign(kopekOf(w)!, { act: "yan", iz: [4, 5], path: [3, 4], pi: 1 });
  return w;
}
function lorry(w: World, to: string): void {
  serviceAct(w, "emlak", "tasin:1:" + to, 0);
  const m = w.player.tasin!.at + 181;
  w.tick += (m - minuteOf(w)) * TPM;
  Object.assign(w.player, { x: 111, y: 22 });
  tasinMinute(w, m);
  assert.equal(evSemti(w), to);
}
function home(w: World): void {
  for (const c of [petOf(w), kopekOf(w)]) {
    assert.ok(c);
    assert.equal(venueAt(c.x, c.y)?.id, homeOfTier(w.player.home.tier));
    assert.deepEqual([c.path, c.pi, c.act], [[], 0, "nap"]);
  }
  assert.deepEqual(kopekOf(w)!.iz, []);
}
test("both pets move with the lorry, a short visit leaves them home, and a second move brings them back", () => {
  const w = family(), cat = petOf(w)!, dog = kopekOf(w)!,
    cats = w.cats.slice(1), dogs = w.dogs!.slice(1), locals = [...w.areas![K].cats];
  lorry(w, K);
  assert.deepEqual(w.cats, cats);
  assert.deepEqual(w.dogs, dogs);
  assert.ok(w.areas![K].cats.includes(cat) && w.areas![K].dogs!.includes(dog));
  gec(w, K);
  home(w);
  assert.deepEqual(w.cats.filter((c) => c !== cat), locals);
  gec(w, FIRST);
  assert.equal(petOf(w), null);
  assert.equal(kopekOf(w), null);
  const back = decodeSave(encodeSave(w));
  gec(back, K);
  home(back);
  lorry(back, FIRST);
  gec(back, FIRST);
  home(back);
  assert.equal(back.cats.length, cats.length + 1);
  assert.equal(back.dogs!.length, dogs.length + 1);
  assert.deepEqual(back.areas![K].cats, locals);
});

test("loading an already moved household reunites it once and preserves the sitter's dates", () => {
  const w = family(), q = w.player.mah!;
  q.kedi!.emanet = q.kopek!.emanet = minuteOf(w);
  gec(w, K);
  w.player.home.semt = K;
  w.player.home.tier = 1;
  const back = decodeSave(encodeSave(w));
  home(back);
  assert.equal(back.player.mah!.kopek!.emanet, minuteOf(w));
  assert.equal(back.player.mah!.kedi!.emanet, minuteOf(w));
  const again = decodeSave(encodeSave(back));
  assert.deepEqual(again.cats, back.cats);
  assert.deepEqual(again.dogs, back.dogs);
  again.tick += (DAY + hm(6, 9) - minuteOf(again)) * TPM;
  stepMany(again, 11 * TPM);
  assert.equal(again.player.mah!.kopek!.emanet, undefined);
  assert.equal(again.player.mah!.kedi!.emanet, undefined);
  home(again);
  Object.assign(kopekOf(again)!, { act: "yan", until: 0 });
  const c = kopekOf(again)!;
  Object.assign(c, { x: again.player.x, y: again.player.y });
  const walked = again.player.mah!.kopek!.yuru;
  stepMany(again, TPM);
  assert.equal(again.player.mah!.kopek!.yuru, walked + 1);
});
