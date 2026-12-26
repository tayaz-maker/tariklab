// A name in more than one place (sim/street/yeradi.ts): in the next quarter one is hardly known and less looked for, in another city less still; and at home
// one is who one was.
import test from "node:test";
import assert from "node:assert/strict";
import { DAY, TPM, minuteOf } from "../core/time.ts";
import type { World } from "../core/types.ts";
import { createWorld } from "../sim/create.ts";
import { stepMany } from "../sim/engine.ts";
import { gec } from "../sim/gecis.ts";
import { decodeSave, encodeSave } from "../sim/save.ts";
import { enIyiAd } from "../sim/yer.ts";
import { SEMTLER, ekle, semtiGetir } from "../world/areas/index.ts";
import { FIRST } from "../world/district.ts";
import { semt as ornek } from "./fixtures/ornek-semt.ts";

await semtiGetir("kadikoy");
SEMTLER.push({ id: "bozkir", ad: "Bozkır", ilce: "mamak", getir: async () => ({ semt: ornek }) });
ekle("bozkir", ornek);
function known(seed = 5): World {
  const w = createWorld(seed);
  stepMany(w, 180 * TPM);
  Object.assign(w.player.stats, { itibar: 60, taninirlik: 40 });
  w.player.law.heat = 50;
  w.player.law.sabika = 2;
  return w;
}
const ad = (w: World): number[] => [w.player.stats.itibar, w.player.stats.taninirlik, w.player.law.heat].map(Math.round);

test("in the next quarter one is a rumour, in another city hardly that; and the file is the same everywhere", () => {
  const w = known();
  gec(w, "kadikoy");
  assert.deepEqual(ad(w), [27, 14, 28]);
  assert.equal(w.player.law.sabika, 2);
  assert.equal(Math.round(enIyiAd(w).itibar), 60, "somewhere one is somebody");
  gec(w, "bozkir");
  assert.ok(w.player.stats.itibar < 15 && w.player.law.heat < 10, ad(w).join());
});

test("what is made of it there stays there, and at home one is who one was, a little less looked for", () => {
  const w = known(6);
  gec(w, "kadikoy");
  w.player.stats.itibar = 45;
  w.player.law.heat = 0;
  w.tick += 10 * DAY * TPM;
  const back = decodeSave(encodeSave(w));
  assert.deepEqual(back.areas, JSON.parse(JSON.stringify(w.areas)));
  gec(w, FIRST);
  assert.deepEqual(ad(w), [60, 40, 34], "ten days cool a file by sixteen");
  gec(w, "kadikoy");
  assert.equal(w.player.stats.itibar, 45);
  assert.ok(w.player.law.heat >= 34 * 0.55 - 0.2, "and whoever is looked for at home is asked after here");
});

test("trouble follows one home", () => {
  const w = known(7);
  w.player.law.heat = 0;
  gec(w, "kadikoy");
  w.player.law.heat = 80;
  gec(w, FIRST);
  assert.equal(Math.round(w.player.law.heat), 44);
});

test("a life from before names were kept apart keeps its own at home", () => {
  const w = known(8);
  gec(w, "kadikoy");
  delete w.areas![FIRST].ad;
  Object.assign(w.player.stats, { itibar: 61, taninirlik: 41 });
  gec(w, FIRST);
  assert.deepEqual(ad(w).slice(0, 2), [61, 41]);
  assert.ok(minuteOf(w) > 0);
});
