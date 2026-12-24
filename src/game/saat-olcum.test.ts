// The watch only reads: what it says follows from the save, moves the right way and never leaves what a body can do.
import assert from "node:assert/strict";
import { test } from "node:test";
import { hydratePlayer } from "./data.ts";
import { olc } from "./saat-olcum.ts";
import type { Player } from "./types.ts";

const boss = (more: Partial<Player> = {}) =>
  hydratePlayer({ name: "Saat", neighborhood: "eyup", level: 8, health: 100, energy: 40, stamina: 25, isi: 5, ...more } as Player);

test("a rested man is calm, a hurt and hunted one is not", () => {
  const calm = olc(boss());
  assert.equal(calm.hal, "sakin");
  assert.ok(calm.nabiz >= 58 && calm.nabiz < 85, String(calm.nabiz));
  const hunted = olc(boss({ isi: 90 }));
  const hurt = olc(boss({ health: 15 }));
  const both = olc(boss({ isi: 95, health: 10, energy: 0, stamina: 0 }));
  assert.ok(hunted.nabiz > calm.nabiz + 20 && hunted.stres > calm.stres + 40);
  assert.ok(hurt.nabiz > calm.nabiz + 30 && hurt.oksijen < calm.oksijen);
  assert.equal(hurt.hal, "kritik", "below the threshold of the clinic it is always an alarm");
  assert.ok(both.nabiz > Math.max(hunted.nabiz, hurt.nabiz) && both.hal === "kritik");
  assert.ok(both.buyuk > calm.buyuk && both.buyuk > both.kucuk);
});

test("drink, smoke and tiredness show", () => {
  assert.equal(olc(boss()).alkol, 0);
  assert.equal(olc(boss({ buzz: 4 })).alkol, 40);
  assert.equal(olc(boss({ high: 5 })).duman, 50);
  assert.ok(olc(boss({ energy: 0, stamina: 0 })).yorgunluk === 100);
});

test("every state stays within a living body, and the player is not touched", () => {
  for (const health of [0, 19, 34, 60, 100])
    for (const isi of [0, 45, 100])
      for (const durum of ["serbest", "nezaret", "klinik"] as const)
        for (const buzz of [0, 10])
          for (let dakika = 0; dakika < 60; dakika += 10) {
            const p = boss({ health, isi, durum, buzz, high: buzz, dakika });
            const before = JSON.stringify(p);
            const o = olc(p);
            assert.equal(JSON.stringify(p), before);
            assert.ok(o.nabiz >= 48 && o.nabiz <= 188 && o.oksijen >= 82 && o.oksijen <= 99);
            for (const v of [o.stres, o.yorgunluk, o.alkol, o.duman]) assert.ok(v >= 0 && v <= 100);
            for (const v of Object.values(o)) assert.ok(typeof v === "string" || Number.isInteger(v), `${v}`);
          }
});
