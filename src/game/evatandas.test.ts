import assert from "node:assert/strict";
import { test } from "node:test";
import { englishLog } from "./cete-en-log.ts";
import { polishLog } from "./cete-pl-log.ts";
import { IFADE_ARA, IFADE_DUSER, IFADE_ISI, IFADE_SOZ, ifadeBekle, ifadeOlur, ifadeVer } from "./evatandas.ts";
import type { Player } from "./types.ts";

const p = (ek: Partial<Player> = {}) => ({ durum: "serbest", gun: 9, isi: 40, ...ek }) as Player;

test("a statement cools the police a little, once in three days", () => {
  const once = p();
  const sonra = ifadeVer(once)!;
  assert.equal(sonra.isi, 40 - IFADE_DUSER);
  assert.equal(sonra.ifadeGun, 9);
  assert.equal(once.isi, 40, "the player before is not touched");
  for (let g = 0; g < IFADE_ARA; g++) assert.equal(ifadeVer({ ...sonra, gun: 9 + g }), null);
  assert.equal(ifadeBekle({ ...sonra, gun: 11 }), 1);
  assert.ok(ifadeOlur({ ...sonra, gun: 9 + IFADE_ARA }));
});

test("no statement from a cell, from a clinic bed or without a reason; an old save may make one at once", () => {
  assert.equal(ifadeVer(p({ durum: "nezaret" })), null);
  assert.equal(ifadeVer(p({ durum: "klinik" })), null);
  assert.equal(ifadeVer(p({ isi: IFADE_ISI - 1 })), null);
  assert.ok(ifadeOlur(p({ ifadeGun: undefined })));
  assert.ok(ifadeOlur(p({ ifadeGun: 0 })));
});

test("its line in the ledger is read in English and Polish", () => {
  for (const cevir of [englishLog, polishLog]) assert.notEqual(cevir(IFADE_SOZ), IFADE_SOZ);
});
