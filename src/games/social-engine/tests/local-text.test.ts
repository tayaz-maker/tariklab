// Text seen when a neighbour introduces themselves, a match is struck, or a parcel is sent across a border.
import test from "node:test";
import assert from "node:assert/strict";
import { tl } from "../core/money.ts";
import { DAY, START_MIN, TPM, hm } from "../core/time.ts";
import type { World } from "../core/types.ts";
import { createWorld } from "../sim/create.ts";
import { join, onCard, strike } from "../sim/family/match.ts";
import { gec } from "../sim/gecis.ts";
import { serviceAct } from "../sim/services.ts";
import { paketPage } from "../ui/street/quarter.ts";
import { semtiGetir, semtOf } from "../world/areas/index.ts";
import { PAKET } from "../world/play/kart.ts";

async function visit(seed: number, area: string, place: string, action: string) {
  await semtiGetir(area);
  const w = createWorld(seed);
  gec(w, area);
  const q = semtOf(area)!.mekanlar!.find((v) => v.id === place)!;
  w.tick = (DAY + hm(12) - START_MIN) * TPM; // Wednesday, when the museum is open
  Object.assign(w.player, { x: q.x, y: q.y });
  const text = serviceAct(w, `mekan:${place}`, `is:${action}`, 0);
  assert.equal(w.player.done[`mk#${place}:${action}`], 1);
  const met = w.npcs.filter((n) => n.area === area && w.player.met[n.id]);
  assert.equal(met.length, 1);
  assert.ok(text.includes(met[0].title), text);
  return text;
}

test("meeting somebody at the Uprising Museum or a church respects the scene", async () => {
  for (const seed of [1, 4]) {
    const museum = await visit(seed, "wola", "wol.arsiv", "tanik");
    assert.match(museum, /Kulaklığı çıkarmadan/);
    const church = await visit(seed, "staremiasto", "stm.gotik", "tugla");
    assert.match(church, /Yıkımdan sonraki/);
    for (const t of [museum, church]) {
      assert.doesNotMatch(t, /güldü|laf attı|sandalye/);
      assert.match(t, /çıkışta|Çıkışta/);
    }
  }
});

test("a new acquaintance takes the vowel of the name", async () => {
  assert.match(await visit(4, "karabaglar", "kbl.torna", "bilen"), /Cem de oradaymış/);
  assert.match(await visit(4, "sincan", "sin.masal", "heykel"), /Damla da oradaymış/);
});

test("Kibrit tells the player who struck a match", () => {
  for (const [seed, name, suffix] of [[1, "Tibet", "de"], [4, "Asya", "da"], [10, "Lale", "de"]] as const) {
    const w = createWorld(seed);
    join(w);
    assert.equal(onCard(w)?.ad, name);
    assert.ok(strike(w, true).includes(`${name} ${suffix} çakmış`));
    assert.equal(w.player.un!.kibrit!.st, 1);
  }
});

function gifts(w: World, id: string) {
  const actions: string[] = [];
  const before = [w.rng, w.rng2, w.player.money, w.player.fin.bank];
  const page = paketPage(w, id, () => "", (key, label) => {
    actions.push(key);
    return label;
  });
  assert.deepEqual(actions, PAKET.map(([key]) => `paketle:${id}:${key}`));
  assert.deepEqual([w.rng, w.rng2, w.player.money, w.player.fin.bank], before);
  for (const [, name, price] of PAKET) assert.ok(page.includes(name) && page.includes(tl(price)));
  return page;
}

test("the courier shops near the recipient, while prices follow the sender", async () => {
  await semtiGetir("srodmiescie");
  const w = createWorld(3);
  const home = gifts(w, "emre");
  assert.match(home, /Amgülü/);
  gec(w, "srodmiescie");
  const pl = gifts(w, "srd.kasia");
  assert.match(pl, /zł/);
  assert.doesNotMatch(pl, /Amgülü|Yokuş|Rıhtım|Salı pazarı/);
  assert.match(pl, /Mor Zambak/);
  assert.match(pl, /Sahaf Sayfa Kırk/);
  assert.match(gifts(w, "emre"), /Amgülü/);
  gec(w, "daramcik");
  assert.equal(gifts(w, "emre"), home);
  const sent = gifts(w, "srd.kasia");
  assert.match(sent, /Mor Zambak/);
  assert.doesNotMatch(sent, /zł/);
});
