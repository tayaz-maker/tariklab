import assert from "node:assert/strict";
import { test } from "node:test";
import { sehirKur } from "../public/games/fetret/arayuz/kabartma/sehir.js";

function ekler(b, kusatma = null, id = "ankara") {
  const sonuc = [];
  const maket = (tur, x, y, boy, guc, ayrinti) => sonuc.push({ tur, x, y, boy, guc, ...ayrinti });
  sehirKur(maket, id, { sahip: "isa", ...b }, { x: 325, y: 610, maket: 6.8 }, kusatma);
  assert.ok(sonuc.every((m) => m.yakin && m.boy > 0 && m.yan.every(Number.isFinite)));
  return sonuc;
}

test("imar: eserler kalıcı ve ile özgü; her yeni düzey şehri büyütür", () => {
  const once = ekler({ eser: { vakif: 1, han: 1 }, kale: 1 });
  assert.deepEqual(once.map((m) => m.tur), ["cami", "medrese", "kervansaray", "sur"]);
  const b = { eser: { vakif: 2, han: 2 }, kale: 2 };
  const sonra = ekler(b);
  assert.deepEqual(sonra.map((m) => m.tur), ["cami", "medrese", "imaret", "kervansaray", "bedesten", "sur", "burc"]);
  assert.ok(sonra.every((m) => m.yapi));
  assert.ok(once.every((m) => sonra.some((n) => n.yapi === m.yapi)));
  const tumu = [...sonra, ...ekler(b, null, "bursa")];
  assert.equal(new Set(tumu.map((m) => m.yapi)).size, tumu.length);
  assert.deepEqual(ekler({ eser: { vakif: 0, han: 0 }, kale: 0 }), []);
});
