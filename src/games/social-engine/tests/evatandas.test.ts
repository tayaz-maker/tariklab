import test from "node:test";
import assert from "node:assert/strict";
import type { World } from "../core/types.ts";
import { DAY, TPM, hm, minuteOf } from "../core/time.ts";
import { createWorld } from "../sim/create.ts";
import { step } from "../sim/engine.ts";
import { basvur, basvurular, belgeler, ozet } from "../sim/money/evatandas.ts";
import { decodeSave, encodeSave } from "../sim/save.ts";
import { AID, selviliAct } from "../sim/street/selvili.ts";
import { phonePress, tel } from "../ui/phone.ts";

const at = (seed: number, day: number, tod: number, sex: "e" | "k" = "e"): World => {
  const w = createWorld(seed, "Deniz", undefined, true, { sex, age: 31 });
  if (w.player.opening) w.player.opening.at = "";
  w.tick = (day * DAY + tod - 300) * TPM;
  minuteOf(w);
  w.player.career.at = null;
  return w;
};
const paper = (w: World, id: string) => belgeler(w).find((q) => q.id === id)!;

test("the papers are read from the life, and opening the page changes nothing", () => {
  const w = at(4, 10, hm(11)),
    p = w.player;
  assert.deepEqual(belgeler(w).map((q) => q.id), ["nufus", "calisma", "diploma", "adres", "pasaport", "arac", "borc", "sicil", "askerlik"]);
  assert.equal(ozet(w), "Kuyruk yok, sıra no yok. Kayıtların temiz.");
  assert.equal(paper(w, "nufus").son, "bekâr");
  assert.equal(paper(w, "adres").son, "tapu yok");
  p.fin.icra = { debt: 900, since: 0, stage: 1 };
  p.law.sabika = 2;
  p.career.days = 412;
  p.love.stage = 4;
  assert.match(paper(w, "borc").alt, /icra dosyan var · ₺900/);
  assert.equal(paper(w, "sicil").son, "2 kayıt");
  assert.equal(paper(w, "calisma").son, "412 gün");
  assert.equal(paper(w, "nufus").son, "evli");
  assert.equal(ozet(w), "Bakman gereken 2 kayıt var.");
  p.service.st = "kacak";
  assert.equal(ozet(w), "Bakman gereken 3 kayıt var.");
  const before = encodeSave(w);
  basvurular(w);
  assert.equal(encodeSave(w), before);
  assert.ok(!belgeler(at(4, 10, hm(11), "k")).some((q) => q.id === "askerlik"), "whoever is never asked has no such paper");
});

test("every paper leads somewhere", () => {
  const w = at(5, 10, hm(11));
  w.player.phone.call = null;
  for (const q of belgeler(w)) {
    tel.app = "vatandas";
    const ask = phonePress(w, q.git);
    assert.ok(ask?.walk || tel.app !== "vatandas", q.id);
  }
});

test("what is asked for on the telephone is what the counter gives, once, in its own hours", () => {
  const w = at(6, 3, hm(11)), // a Friday
    p = w.player;
  p.money = 100;
  p.fin.bank = 50;
  assert.ok(basvurular(w).some((q) => q.id === "yardim" && !q.off));
  basvur(w, "yardim");
  assert.equal(p.money, 100 + AID.cash);
  basvur(w, "yardim");
  selviliAct(w, "muhtar", "yardim");
  assert.equal(p.money, 100 + AID.cash, "one a month, whichever way it is asked for");
  const night = at(6, 3, hm(23));
  night.player.money = night.player.fin.bank = 0;
  assert.match(basvur(night, "yardim"), /mesaide değil/);
  assert.equal(night.player.money, 0);
  p.money = 5000;
  assert.ok(!basvurular(w).some((q) => q.id === "yardim"));
  assert.match(basvur(w, "odenek"), /hakkın yok/);
  // called up, and a student or with an excuse: the same office, the same price
  p.service.st = "cagri";
  p.service.due = minuteOf(w) + 20 * DAY;
  p.bio.age = 24;
  assert.ok(basvurular(w).some((q) => q.id === "asker:mazeret"));
  basvur(w, "asker:mazeret");
  assert.equal(p.service.st as string, "tecil");
  // and a life with all that in it opens again and goes on
  const again = decodeSave(encodeSave(w));
  assert.deepEqual(belgeler(again), belgeler(w));
  for (let i = 0; i < 60 * TPM; i++) step(again);
});
