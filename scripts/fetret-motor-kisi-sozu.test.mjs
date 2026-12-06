import test from "node:test";
import assert from "node:assert/strict";
import { M, veri } from "./fetret-veri.mjs";

test("kişi sözleri: 74 kişinin her birine en çok 140 karakterlik bir saray dili satırı", () => {
  const kisiler = Object.keys(veri.karakter);
  assert.equal(kisiler.length, 74);
  for (const id of kisiler) {
    const soz = veri.kisiSozu[id];
    assert.equal(typeof soz, "string", id);
    assert.ok(soz.length >= 40 && soz.length <= 140, `${id}: ${soz.length}`);
  }
  assert.deepEqual(Object.keys(veri.kisiSozu).sort(), [...kisiler].sort());
  assert.ok(typeof M.veriHazirla === "function");
});

test("kartlar: anlatı 280, seçenek adı 60 karakteri aşmaz", () => {
  for (const k of Object.values(veri.kart)) {
    assert.ok(k.metin.length <= 280, `${k.id}: ${k.metin.length}`);
    for (const s of k.secenekler)
      assert.ok(s.metin.length <= 60, `${k.id}/${s.id}: ${s.metin.length}`);
  }
});
