import test from "node:test";
import assert from "node:assert/strict";
import type { World } from "../core/types.ts";
import { DAY, START_MIN, TPM, dayOf, dowOf, hm, minuteOf } from "../core/time.ts";
import { createWorld, DEFAULT_LOOK } from "../sim/create.ts";
import { emptyYol } from "../sim/play/yol.ts";
import { decodeSave, encodeSave } from "../sim/save.ts";
import { serviceAct, serviceView } from "../sim/services.ts";
import { daireAct, daireMinute, daireView, dVizeAct, dVizeGrup, halim, harcTl, simdiki } from "../sim/street/daire.ts";
import { bilinen, lehceAct, lehceMinute, lehceVar, lehceView, seviye } from "../sim/street/lehce.ts";
import { ucusDates } from "../sim/street/ucus.ts";
import { asim, gectin, hakki, kalisSatiri, sinirWhy } from "../sim/street/sinir.ts";
import { izinOf } from "../sim/oturum.ts";
import { agenda } from "../sim/time/agenda.ts";
import { SEMTLER } from "../world/areas/index.ts";
import { DAIRE } from "../world/street/daire.ts";
import { DERS, KELIMELER, NOT, SINAV } from "../world/street/lehce.ts";

const gunde = (w: World, g: number, tod: number): number => ((w.tick = (g * DAY + tod - START_MIN) * TPM), Object.assign(w.player, { held: null, sleepUntil: 0 }), minuteOf(w));
/** The next weekday at or after a day. */
const mesai = (g: number): number => { while (dowOf(g * DAY) > 4) g++; return g; };
function orada(seed = 3): World {
  const w = createWorld(seed, "Ada", DEFAULT_LOOK, true, { origin: "esnaf", age: 30, sex: "k" });
  gunde(w, 20, hm(10));
  Object.assign(w.player, { money: 5000 });
  w.player.fin.bank = 9000;
  w.player.yol = { ...emptyYol(), pas: 4000 * DAY, vize: 3000 * DAY };
  gectin(w, "pl", minuteOf(w));
  w.place = "srodmiescie";
  return w;
}
const varsova = (f: () => void): void => {
  SEMTLER.push({ id: "srodmiescie", on: "srd.", ad: "Śródmieście", ilce: "srodmiescie", havalimani: true });
  try { f(); } finally { SEMTLER.pop(); }
};
const dugme = (w: World, id: string) => daireView(w).groups.flatMap((g) => g.actions).find((a) => a.id === id);
/** With the papers in hand, at the window. */
function giseye(w: World, g: number): void {
  gunde(w, mesai(g), hm(8, 5));
  for (const k of ["numara", "foto", "kopya"]) if (!dugme(w, k)?.off) daireAct(w, k);
  const no = w.player.ucus!.sira!.no;
  gunde(w, mesai(g), hm(8) + (no - 1) * 5 + 1);
}

test("a number, and its turn: early is near, late is far, and whoever comes at one is told tomorrow", () => varsova(() => {
  const w = orada(), g = mesai(22);
  gunde(w, g, hm(4));
  assert.equal(daireView(w).closed, DAIRE.kapali);
  gunde(w, g, hm(5, 20));
  assert.match(daireAct(w, "liste"), /Numaran \d+\./);
  const listede = w.player.ucus!.sira!.no;
  assert.ok(listede >= 2 && listede <= 12);
  w.player.ucus!.sira = undefined;
  gunde(w, g, hm(9));
  assert.equal(simdiki(minuteOf(w)), 13);
  assert.match(daireAct(w, "numara"), new RegExp("13"));
  const no = w.player.ucus!.sira!.no;
  assert.ok(no > 13 + 10 && no < 13 + 32 && no > listede);
  assert.equal(dugme(w, "bas:pl.ogrenci"), undefined, "not one's turn yet");
  const m = minuteOf(w);
  daireAct(w, "bekle");
  assert.equal(w.player.held, "semt");
  gunde(w, g, (w.player.sleepUntil - m) + hm(9));
  assert.ok(dugme(w, "bas:pl.ogrenci"), "called");
  gunde(w, g, hm(8) + no * 5 + 40);
  assert.equal(daireView(w).groups[0].note, DAIRE.gecti);
  gunde(w, g, hm(14));
  assert.equal(dugme(w, "numara")!.off, DAIRE.bitti);
  gunde(w, g + ((12 - dowOf(g * DAY)) % 7), hm(10)); // a Saturday
  assert.equal(daireView(w).closed, DAIRE.kapali);
}));

test("what is asked for: papers first, then what the law wants; the stamp lets one stay and the letter comes later", () => varsova(() => {
  const w = orada(5), p = w.player;
  giseye(w, 25);
  assert.equal(dugme(w, "bas:pl.ogrenci")!.off, "öğrenci belgesi ve 1 şey daha ister");
  assert.match(dugme(w, "bas:pl.yurttas")!.off!, /3 yıl sürekli oturum/);
  p.ucus!.kagit!.kayitli = 900 * DAY;
  p.ucus!.kagit!.sigorta = 900 * DAY;
  delete p.ucus!.kagit!.kopya;
  assert.equal(dugme(w, "bas:pl.ogrenci")!.off, "fotokopin yok");
  daireAct(w, "kopya");
  const para = p.money + p.fin.bank, m = minuteOf(w);
  assert.match(daireAct(w, "bas:pl.ogrenci"), /bekliyor/);
  assert.ok(Math.abs(para - p.money - p.fin.bank - harcTl(w, izinOf("pl.ogrenci")!)) < 1);
  assert.ok(harcTl(w, izinOf("pl.ogrenci")!) > 250 && harcTl(w, izinOf("pl.ogrenci")!) < 400);
  const b = p.ucus!.basvuru!;
  assert.ok(b.m > m + 39 * DAY && b.m < m + 92 * DAY);
  p.yol!.vize = m + 5 * DAY; // the other stamp runs out meanwhile
  assert.deepEqual([hakki(w, "pl", b.m - DAY)!.ad, asim(w, b.m - DAY)], ["Başvuru damgası", 0]);
  assert.equal(sinirWhy(w, "tr", "pl", m + 20 * DAY), "vizen yok", "it does not lead back in");
  assert.deepEqual(decodeSave(encodeSave(w))!.player.ucus, p.ucus);
  daireMinute(w, b.m - 10);
  assert.ok(p.ucus!.basvuru);
  daireMinute(w, gunde(w, dayOf(b.m) + 1, hm(10)));
  assert.equal(p.ucus!.basvuru, undefined);
  assert.equal(p.ucus!.izin!.id, "pl.ogrenci");
  assert.equal(dayOf(p.ucus!.izin!.bit) - dayOf(minuteOf(w)), 456, "fifteen months, the first time");
  assert.match(p.phone.msgs.at(-1)!.text, /Karar: Öğrenci oturumu\. \d+ .+ gününe kadar/);
  assert.equal(hakki(w, "pl", minuteOf(w) + 100 * DAY, true)!.tur, "izin");
}));

test("what is no longer true when it is read is refused, with two weeks to go in", () => varsova(() => {
  const w = orada(6), p = w.player;
  giseye(w, 25);
  Object.assign(p.ucus!.kagit!, { kayitli: 900 * DAY, sigorta: 900 * DAY });
  daireAct(w, "bas:pl.ogrenci");
  delete p.ucus!.kagit!.kayitli;
  p.yol!.vize = 30 * DAY;
  const g = dayOf(p.ucus!.basvuru!.m) + 1;
  daireMinute(w, gunde(w, g, hm(10)));
  assert.match(p.phone.msgs.at(-1)!.text, /olumsuz\. Sebep: öğrenci belgesi/);
  assert.equal(asim(w), 0);
  assert.equal(asim(w, (g + 20) * DAY), 6);
}));

test("years add up to a passport: married to somebody of the place, permit after permit, and the paper of the language", () => varsova(() => {
  const w = orada(7), p = w.player, YIL = 365;
  Object.assign(p.love, { who: "srd.kasia", stage: 4, since: 25 * DAY });
  const al = (id: string, g: number): void => {
    giseye(w, g);
    p.money = 9000;
    if (dugme(w, "foto") && !dugme(w, "foto")!.off) daireAct(w, "foto");
    if (!dugme(w, "kopya")!.off) daireAct(w, "kopya");
    assert.ok(!dugme(w, `bas:${id}`)?.off, `${id}: ${dugme(w, `bas:${id}`)?.off}`);
    daireAct(w, `bas:${id}`);
    daireMinute(w, gunde(w, dayOf(p.ucus!.basvuru!.m) + 1, hm(11)));
    assert.equal(p.ucus!.basvuru, undefined);
  };
  al("pl.es", 30);
  assert.equal(p.ucus!.izin!.id, "pl.es");
  const ilk = dayOf(minuteOf(w));
  giseye(w, ilk + YIL);
  assert.match(dugme(w, "bas:pl.surekli.es")!.off!, /3 yıl evlilik ve 1 şey daha/);
  // three years on: the first one is running out, the lasting one can be had
  al("pl.surekli.es", 25 + 3 * YIL + 4);
  assert.equal(hakki(w, "pl")!.ad, "Sürekli oturum (evlilik)");
  assert.deepEqual([kalisSatiri(w), ucusDates(w)], [{ ad: "Sürekli oturum (evlilik)", son: "süresiz", kotu: false }, []]);
  assert.ok(halim(w, "pl", minuteOf(w) + 7 * DAY).esIzni === 0, "what was before the lasting one is not counted on");
  const s = dayOf(minuteOf(w));
  giseye(w, s + YIL);
  assert.match(dugme(w, "bas:pl.yurttas.es")!.off!, /2 yıl sürekli oturum/);
  p.dil = { k: "", g: -1, b1: true };
  al("pl.yurttas.es", s + 2 * YIL + 3);
  assert.equal(p.ucus!.cifte, "pl");
  assert.deepEqual([hakki(w, "pl")!.tur, sinirWhy(w, "tr", "pl", minuteOf(w))], ["yurttas", ""]);
  assert.equal(asim(w, minuteOf(w) + 900 * DAY), 0);
  gunde(w, mesai(dayOf(minuteOf(w)) + 1), hm(10));
  assert.deepEqual([daireView(w).sub, daireView(w).groups.length], [DAIRE.vatandas, 0], "nothing left to ask for");
}));

test("the long visa is there once a school has written; the counters answer by their own names", () => varsova(() => {
  const w = orada(8), p = w.player;
  gectin(w, "tr", minuteOf(w));
  w.place = undefined;
  gunde(w, mesai(30), hm(11));
  assert.deepEqual(dVizeGrup(w), []);
  (p.ucus!.kagit ??= {}).kabul = 400 * DAY;
  assert.ok(serviceView(w, "acente").groups.some((g) => g.title === "Uzun kalış vizesi" && !g.actions[0].off));
  assert.equal(dVizeAct(w), DAIRE.dvize);
  daireMinute(w, gunde(w, dayOf(p.ucus!.basvuru!.m) + 1, hm(12)));
  assert.equal(p.ucus!.izin!.id, "pl.vize");
  p.yol!.vize = 0;
  assert.equal(sinirWhy(w, "tr", "pl", minuteOf(w)), "");
  w.place = "srodmiescie";
  assert.equal(serviceView(w, "daire").title, "Yabancılar Dairesi");
  assert.equal(serviceView(w, "lehce").title, "Lehçe");
}));

test("Polish: six words a day, three times right, and an examination", () => varsova(() => {
  const w = orada(9), p = w.player;
  assert.ok(lehceVar(w));
  const dogru = (): string => { const d = p.dil!.d!; return `cevap:${d.o.indexOf(d.l[0])}`; }, yanlis = (): string => { const d = p.dil!.d!; return `cevap:${d.o.findIndex((i) => i !== d.l[0])}`; };
  let g = 40, seviyeler = "";
  gunde(w, g, hm(20));
  serviceAct(w, "lehce", "ders", 0);
  for (let i = 0; i < 6; i++) { assert.equal(new Set(p.dil!.d!.o).size, 3); assert.match(lehceAct(w, yanlis()), /:/); }
  assert.equal(p.dil!.d, undefined);
  assert.equal(bilinen(w), 0);
  assert.equal(lehceView(w).groups[0].actions[0].off, "yarın yenisi gelir");
  assert.ok(/^0*$/.test(p.dil!.k));
  while (bilinen(w) < 80 && g < 200) {
    gunde(w, ++g, hm(20));
    p.energy = 80;
    lehceAct(w, "ders");
    assert.equal(new Set(p.dil!.d!.l).size, 6);
    while (p.dil!.d) lehceAct(w, dogru());
    if (!seviyeler.endsWith(seviye(w))) seviyeler += seviye(w);
  }
  assert.equal(seviyeler, "A1A2B1");
  assert.ok(g - 40 >= 38 && g - 40 <= 60, `${g - 40} days of doing well`);
  assert.deepEqual(decodeSave(encodeSave(w))!.player.dil, p.dil);
  p.money = 9000;
  assert.match(lehceAct(w, "yazil"), /üç kalem/);
  const s = p.dil!.sinav!;
  assert.equal(dowOf(s * DAY), 5);
  assert.equal(lehceView(w).groups[1].actions[0].off, "günü gelmedi");
  gunde(w, s - 1, hm(9));
  assert.ok(agenda(w).some((e) => e.title === "Lehçe B1 sınavı"));
  gunde(w, s, hm(9));
  lehceAct(w, "sinav");
  for (let i = 0; i < 12; i++) { assert.equal(p.dil!.d!.o.length, 4); lehceAct(w, i < 5 ? yanlis() : dogru()); }
  assert.equal(p.dil!.b1, undefined, "seven are not enough");
  p.dil!.sinav = s;
  lehceAct(w, "sinav");
  while (p.dil!.d) lehceAct(w, dogru());
  assert.equal(p.dil!.b1, true);
  assert.equal(halim(w, "pl").dil, true);
  p.dil!.sinav = s;
  delete p.dil!.b1;
  lehceMinute(w, (s + 1) * DAY);
  assert.equal(p.phone.msgs.at(-1)!.text, SINAV.kacti);
}));

test("the words are whole, and no two of them say the same", () => {
  assert.equal(new Set(KELIMELER.map((q) => q[0])).size, KELIMELER.length);
  assert.equal(new Set(KELIMELER.map((q) => q[1])).size, KELIMELER.length);
  assert.ok(KELIMELER.length >= 110 && KELIMELER.every(([a, b]) => a.length > 1 && a.length <= 14 && b.length <= 24));
  for (const k of Object.keys(NOT)) assert.ok(KELIMELER.some((q) => q[0] === k), k);
  for (const t of [...Object.values(DAIRE).flat(), ...Object.values(DERS).flatMap((q) => (typeof q === "string" ? [q] : Array.isArray(q) ? q : Object.values(q))), ...Object.values(SINAV), ...Object.values(NOT)]) assert.ok(t.length < 200 && !/ {2}|—/.test(t), t);
});
