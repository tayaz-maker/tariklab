// The islands: no engines there, a horse until the winter of 2019, quiet cars from the summer of 2020; and a night spent away from home anywhere.
import test from "node:test";
import assert from "node:assert/strict";
import { DAY, TPM, dateOf, dayOf, hm, minuteOf, todOf } from "../core/time.ts";
import type { World } from "../core/types.ts";
import { createWorld } from "../sim/create.ts";
import { step } from "../sim/engine.ts";
import { gec, kapiAct, kapiView } from "../sim/gecis.ts";
import { decodeSave, encodeSave } from "../sim/save.ts";
import { adaMinute, boncuk, faytonAct, faytonGrup, kendiYeri, odaTl, yatiAct, yatiGrup } from "../sim/play/ada.ts";
import { faytonDevri } from "../sim/street/akis.ts";
import { evSemti } from "../sim/yer.ts";
import { kapilarOf, SEMTLER, semtiGetir } from "../world/areas/index.ts";
import { FAYTON, YATI, YOLDA } from "../world/play/ada.ts";
import { fiyati, mulkOf } from "../sim/money/ozel.ts";

for (const s of SEMTLER) await semtiGetir(s.id).catch(() => undefined);
const ZENGIN = 9e5;
/** That hour of that day, with nothing in between. */
function gune(w: World, y: number, mo: number, d: number, tod: number): World {
  const hedef = y * 372 + mo * 31 + d;
  for (;;) {
    const q = dateOf(minuteOf(w)), fark = hedef - (q.y * 372 + q.mo * 31 + q.d);
    if (fark <= 0) break;
    w.tick += Math.max(1, Math.floor(fark / 2)) * DAY * TPM;
  }
  w.tick += (tod - todOf(minuteOf(w))) * TPM;
  assert.deepEqual([dateOf(minuteOf(w)).y, dateOf(minuteOf(w)).mo, dateOf(minuteOf(w)).d, todOf(minuteOf(w))], [y, mo, d, tod]);
  return w;
}
const hayat = (seed: number): World => {
  const w = createWorld(seed);
  Object.assign(w.player, { money: ZENGIN, energy: 95, hunger: 10, sleepUntil: 0, held: null });
  return w;
};
const serbest = (w: World): void => void Object.assign(w.player, { sleepUntil: 0, held: null, energy: 95 });
const dugmeler = (w: World): string[] => faytonGrup(w).flatMap((g) => g.actions.map((a) => a.id));
/** Until one is awake again, minute by minute, as the game does it. */
function sabaha(w: World): void {
  for (let i = 0; i < DAY * TPM && w.player.held === "yati"; i++) step(w);
  assert.equal(w.player.held, null);
}

test("the carriage shows one more thing each day, and the whole island in twenty", () => {
  const w = gune(hayat(3), 2017, 5, 2, hm(11)), hepsi = YOLDA.kucuk.length + YOLDA.buyuk.length;
  let gun = 0;
  for (; gun < 60 && Object.keys(w.player.done).filter((k) => k.startsWith("ft:")).length < hepsi; gun++) {
    const y = Object.keys(w.player.done).filter((k) => k.startsWith("ft:kucuk")).length < YOLDA.kucuk.length ? "kucuk" : "buyuk", para = w.player.money + w.player.fin.bank;
    assert.ok(faytonAct(w, y).length > 20);
    assert.ok(w.player.money + w.player.fin.bank < para, "it is paid for");
    serbest(w);
    assert.match(faytonAct(w, "buyuk"), /gezdin/, "one round a day");
    w.tick += DAY * TPM;
  }
  assert.equal(gun, hepsi);
  assert.ok(faytonAct(w, "buyuk").includes(FAYTON.bitti));
});

test("a horse gets to know a pocket: a carrot a day, a hill walked beside it", () => {
  const w = gune(hayat(4), 2018, 6, 4, hm(12));
  assert.ok(FAYTON.havuc[0].includes(faytonAct(w, "havuc")));
  assert.match(faytonAct(w, "havuc"), /yedi/);
  for (let i = 0; i < 9; i++) {
    w.tick += DAY * TPM;
    serbest(w);
    const e = w.player.energy;
    faytonAct(w, "yuru");
    assert.ok(w.player.energy < e, "one gets down and walks");
    serbest(w);
  }
  assert.equal(boncuk(w), 10);
  w.tick += DAY * TPM;
  assert.ok(FAYTON.havuc[2].includes(faytonAct(w, "havuc")));
});

test("the calendar is the real one: the stables are shut, the horses go, quiet cars come", () => {
  const w = gune(hayat(5), 2019, 12, 19, hm(10));
  assert.equal(faytonDevri(minuteOf(w)), "at");
  assert.ok(dugmeler(w).includes("yuru"));
  w.player.done.boncuk = 5;
  const sms = (): string => w.player.phone.msgs.map((q) => q.text).join("\n");
  for (let i = 0; i < 260; i++) {
    w.tick += DAY * TPM;
    adaMinute(w, minuteOf(w));
    const { y, mo, d } = dateOf(minuteOf(w));
    if (y === 2020 && mo === 1 && d === 10) {
      assert.equal(faytonDevri(minuteOf(w)), "dur");
      assert.deepEqual(dugmeler(w), ["ciftlik", "veda"]);
      assert.equal(faytonAct(w, "kucuk"), "", "nothing runs");
      assert.equal(faytonAct(w, "ciftlik"), FAYTON.ciftlik);
      assert.deepEqual(dugmeler(w), []);
      serbest(w);
    }
  }
  for (const t of [FAYTON.duyuru, FAYTON.son, FAYTON.mektup, FAYTON.geldi]) assert.equal(sms().split(t).length, 2, t);
  assert.equal(faytonDevri(minuteOf(w)), "elektrik");
  assert.deepEqual(dugmeler(w), ["kucuk", "buyuk"]);
  assert.ok(FAYTON.yeni.some((t) => faytonAct(w, "kucuk").includes(t) || w.player.done.fayton === dayOf(minuteOf(w))));
});

test("whoever does nothing for the horse is told that it is gone, once", () => {
  const w = gune(hayat(6), 2019, 12, 20, hm(10));
  w.player.done.boncuk = 4;
  for (let i = 0; i < 200; i++) {
    adaMinute(w, minuteOf(w));
    w.tick += DAY * TPM;
  }
  assert.equal(w.player.phone.msgs.filter((q) => q.text === FAYTON.gitti).length, 1);
});

test("the night can be spent in any quarter but one's own: a room, a bench, and one is there in the morning", () => {
  const w = gune(hayat(7), 2017, 6, 12, hm(12));
  assert.deepEqual(yatiGrup(w), []);
  for (const s of SEMTLER.filter((q) => q.id !== evSemti(w))) {
    gec(w, s.id);
    w.tick += (hm(12) - todOf(minuteOf(w))) * TPM;
    assert.deepEqual(yatiGrup(w), [], "not at noon");
    w.tick += (hm(22) - todOf(minuteOf(w))) * TPM;
    const k = kapilarOf(s.id)[0];
    Object.assign(w.player, { x: k.x, y: k.y });
    const ids = kapiView(w).groups.flatMap((g) => g.actions.map((a) => a.id));
    assert.ok(ids.includes("yati:oda") && ids.includes("yati:bank"), s.id);
    assert.ok(odaTl(w) >= 40 && odaTl(w) <= 260, `${s.id}: ${odaTl(w)}`);
    w.tick += 14 * 60 * TPM;
  }
  gec(w, "karsiyaka");
  w.tick += (hm(23) - todOf(minuteOf(w))) * TPM;
  const k = kapilarOf("karsiyaka")[0], para = w.player.money + w.player.fin.bank, gun = dayOf(minuteOf(w));
  Object.assign(w.player, { x: k.x, y: k.y, energy: 20, held: null, sleepUntil: 0 });
  assert.ok(YATI.oda.includes(kapiAct(w, "yati:oda")));
  assert.ok(w.player.money + w.player.fin.bank < para);
  sabaha(w);
  assert.equal(dayOf(minuteOf(w)), gun + 1);
  assert.equal(todOf(minuteOf(w)), w.player.routine.wake);
  assert.ok(w.player.energy > 85, `rested: ${w.player.energy}`);
  assert.equal(w.place, "karsiyaka");
});

test("a bench costs nothing and shows; one's own place there is a bed; a save in the middle of the night goes on", () => {
  const w = gune(hayat(8), 2017, 6, 12, hm(12));
  gec(w, "konak");
  w.tick += (hm(23) - todOf(minuteOf(w))) * TPM;
  Object.assign(w.player, { energy: 20, x: kapilarOf("konak")[0].x, y: kapilarOf("konak")[0].y });
  assert.ok(YATI.bank.includes(yatiAct(w, "bank")));
  const s = decodeSave(encodeSave(w))!;
  sabaha(w);
  sabaha(s);
  assert.equal(s.player.energy, w.player.energy);
  assert.ok(w.player.energy <= 63 && w.player.energy > 45);
  const q = mulkOf("konak")!;
  assert.equal(kendiYeri(w), "");
  if (q.yatak) {
    w.player.ozel = [{ id: q.id, semt: "konak", al: 0, odendi: fiyati(q, "konak"), hal: 80, usta: 1, kasa: 0, hafta: 0, emek: 0, toplam: 0 }];
    assert.equal(kendiYeri(w), q.kisa);
  }
});
