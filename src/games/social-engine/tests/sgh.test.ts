// SGH in Warsaw from the first letter to the paper on the wall, and what Ankara says to it (sim/work/sgh.ts). The maps are stand-ins (fixtures/varsova.ts).
import test from "node:test";
import assert from "node:assert/strict";
import { DAY, START_MIN, TPM, dateOf, dateOfDay, dayOf, dowOf, hm, minuteOf } from "../core/time.ts";
import { createWorld, DEFAULT_LOOK, type Start } from "../sim/create.ts";
import { stepMany } from "../sim/engine.ts";
import { gec } from "../sim/gecis.ts";
import { emptyYol } from "../sim/play/yol.ts";
import { decodeSave, encodeSave } from "../sim/save.ts";
import { serviceView } from "../sim/services.ts";
import { lacks, workStop } from "../sim/work/career.ts";
import { cannot, classDo, classOver, donemTl, enrol, examAct, leaveSchool, nextClass, okulYolu, paperOf, schoolCall, schoolMinute } from "../sim/work/school.ts";
import { basvurOff, denklik, harcBorcu, sghAct, sghDates, sghMinute, sghPress, sghView, sghVar, yolda } from "../sim/work/sgh.ts";
import { dVizeAct, dVizeGrup, halim } from "../sim/street/daire.ts";
import { bilinen } from "../sim/street/lehce.ts";
import { bagliSemtler } from "../sim/yer.ts";
import { agenda } from "../sim/time/agenda.ts";
import { semtOf, semtiGetir } from "../world/areas/index.ts";
import { POSTS } from "../world/work/jobs.ts";
import { SCHOOLS, SGH, schoolOf } from "../world/work/schools.ts";
import { DENKLIK, KARDES, SGH_DERS, SGH_KAMPUS, SGH_SOZ, SGH_TANISMA, donemBasi, plTatil } from "../world/work/sgh.ts";
import { schoolPage } from "../ui/work/school.ts";
import { varsovaAc } from "./fixtures/varsova.ts";

type W = ReturnType<typeof createWorld>;
const kapat = varsovaAc();
await semtiGetir("mokotow");
test.after(kapat);
const saatte = (w: W, m: number): void => void ((w.tick = (m - START_MIN) * TPM), Object.assign(w.player, { held: null, sleepUntil: 0, energy: 90, hunger: 10 }));
const yeni = (start: Start = {}, seed = 9): W => {
  const w = createWorld(seed, "Ada", DEFAULT_LOOK, true, { origin: "gurbetci", age: 21, ...start });
  Object.assign(w.player, { money: 3000 });
  w.player.fin.bank = 60000;
  return w;
};
/** The first day from one on that the office is open. */
const mesai = (g: number): number => { while (dowOf(g * DAY) > 4) g++; return g; };
/** The days one after the other, ten in the morning each. */
const gunler = (w: W, n: number): void => { for (let i = 0; i < n; i++) { saatte(w, (dayOf(minuteOf(w)) + 1) * DAY + hm(10)); sghMinute(w, minuteOf(w)); } };
const mesaj = (w: W): string => w.player.phone.msgs.filter((q) => q.from === "okul").at(-1)?.text ?? "";
/** Admitted, there, and at the desk while it is open. */
function kapida(seed = 9): W {
  const w = yeni({}, seed);
  sghPress(w, "basvur");
  gunler(w, 23);
  gec(w, "mokotow");
  saatte(w, mesai(dayOf(minuteOf(w)) + 1) * DAY + hm(11));
  return w;
}
const dugme = (w: W, id: string) => sghView(w).groups.flatMap((g) => g.actions).find((a) => a.id === id);

test("two terms a year, on their days; and Poland keeps its own holidays", () => {
  const gun = (y: number, mo: number, d: number): number => { let g = 0; while (((q) => q.y !== y || q.mo !== mo || q.d !== d)(dateOfDay(g))) g++; return g; };
  for (const [y, mo, d, ...bekle] of [[2017, 5, 2, 2017, 10, 1], [2017, 10, 20, 2017, 10, 1], [2017, 10, 25, 2018, 2, 20], [2018, 1, 22, 2018, 2, 20], [2018, 6, 12, 2018, 10, 1], [2023, 12, 30, 2024, 2, 20]]) {
    const q = dateOf(donemBasi(gun(y, mo, d) * DAY + 700));
    assert.deepEqual([q.y, q.mo, q.d], bekle, `${y}-${mo}-${d}`);
  }
  // Easter Monday and Corpus Christi of three years, from the calendar on the wall
  for (const [y, mo, d] of [[2018, 4, 2], [2018, 5, 31], [2019, 4, 22], [2019, 6, 20], [2024, 4, 1], [2024, 5, 30], [2017, 11, 11], [2018, 1, 6], [2017, 12, 27]]) assert.ok(plTatil(gun(y, mo, d)), `${y}-${mo}-${d}`);
  for (const [y, mo, d] of [[2018, 4, 23], [2017, 10, 30], [2018, 5, 2], [2018, 4, 3]]) assert.ok(!plTatil(gun(y, mo, d)), `${y}-${mo}-${d}`);
});

test("whoever has finished the lycee is taken; the letter opens the long visa, and nobody else gets either", () => {
  const w = yeni();
  sghMinute(w, hm(10));
  assert.ok(!w.player.phone.msgs.some((q) => q.text === SGH_SOZ.gec), "nobody writes to whoever has not asked");
  assert.ok(sghVar(w) && schoolOf("sgh.management") === SGH && !SCHOOLS.includes(SGH));
  assert.equal(cannot(w, SGH), "kabul yazısı ister");
  w.player.school.level = 0;
  assert.equal(basvurOff(w), "lise diploması ister");
  assert.match(sghPress(w, "basvur"), /Lise diploması ister/);
  w.player.school.level = 1;
  const para = w.player.money + w.player.fin.bank;
  assert.equal(sghPress(w, "basvur"), SGH_SOZ.basvur);
  const ucret = para - w.player.money - w.player.fin.bank;
  assert.ok(ucret > 60 && ucret < 120, `${ucret}`);
  assert.equal(basvurOff(w), "cevap yolda");
  assert.equal(sghPress(w, "basvur"), "Cevap yolda.");
  gunler(w, 12);
  assert.ok(!mesaj(w).includes("Kabul edildin"));
  assert.equal(dVizeGrup(w).length, 0);
  gunler(w, 11);
  assert.match(mesaj(w), /Kabul edildin.*1 Ekim/);
  assert.equal(basvurOff(w), "kabul edildin");
  assert.equal(yolda(w)[0][1], "elinde");
  w.player.yol = { ...emptyYol(), pas: 4000 * DAY };
  assert.ok(!dVizeGrup(w)[0].actions[0].off);
  dVizeAct(w);
  assert.equal(yolda(w)[1][1], "inceleniyor");
  // it is not good for ever
  gunler(w, 425);
  assert.ok(w.player.phone.msgs.some((q) => q.text === SGH_SOZ.gec));
  assert.equal(basvurOff(w), "");
});

test("one is enrolled at its own door in office hours, for a term's money; somebody is at one's side from then on", () => {
  const w = kapida(), g = dayOf(minuteOf(w));
  assert.equal(serviceView(w, "sgh")!.title, "SGH");
  saatte(w, g * DAY + hm(16));
  assert.equal(dugme(w, "kaydol"), undefined);
  assert.equal(sghView(w).groups[0].note, SGH_SOZ.ofis.kapali);
  saatte(w, g * DAY + hm(11));
  const harc = donemTl(w, SGH);
  assert.ok(harc > 7000 && harc < 9500, `${harc}`);
  w.player.fin.bank = 10;
  assert.equal(dugme(w, "kaydol")!.off, "yetmiyor");
  w.player.fin.bank = 60000;
  const once = w.player.money + w.player.fin.bank;
  assert.match(sghAct(w, "kaydol"), /kaydın yapıldı.*Öğrenci kartın hazır/);
  const a = w.player.school.at!;
  assert.equal(Math.round(once - w.player.money - w.player.fin.bank), harc);
  assert.deepEqual([a.id, a.term, a.harc, harcBorcu(w)], ["sgh.management", 0, 1, 0]);
  assert.deepEqual(((q) => [q.mo, q.d])(dateOf(a.since)), [10, 1]);
  assert.ok(a.exam > a.since + 100 * DAY && a.exam < a.since + 125 * DAY && dowOf(a.exam) < 4);
  assert.ok(a.pals.length === 3 && a.pals.every((id) => SGH_KAMPUS.sinif.includes(id) && w.npcs.find((n) => n.id === id)!.age >= 21));
  assert.equal(w.player.phone.msgs.find((q) => q.from === a.pals[0])!.text, KARDES[a.pals[0]]);
  // on paper one is a student: that is what window four asks for
  assert.ok(halim(w, "pl").kayitli);
  assert.deepEqual(bagliSemtler(w).is, []);
  assert.equal(encodeSave(decodeSave(encodeSave(w))!), encodeSave(w));
  assert.match(leaveSchool(w), /Kaydını sildirdin/);
  gunler(w, 1);
  assert.ok(!halim(w, "pl").kayitli, "and no longer once one has left");
});

test("lessons from ten to ten till twenty past one, Monday to Thursday, from October on; from Daramcik there is no way to them", () => {
  const w = kapida();
  sghAct(w, "kaydol");
  const a = w.player.school.at!, next = nextClass(w);
  assert.deepEqual(((q) => [q.mo, q.d])(dateOf(next)), [10, 2]);
  assert.equal(next % DAY, hm(9, 50));
  const kapi = semtOf("mokotow")!.plan.buildings.find((b) => b.id === "mok.sgh")!.res!;
  assert.deepEqual([okulYolu(SGH)!.x, okulYolu(SGH)!.dk], [kapi[0] + 0.5, 0]);
  saatte(w, next - 5);
  assert.equal(schoolCall(w)!.label, "Derse gir");
  assert.equal(workStop(w)!.label, "Derse gir");
  const said = classDo(w);
  assert.ok(SGH_DERS.giris.some((t) => said.includes(t)), said);
  saatte(w, dayOf(next) * DAY + SGH.to);
  assert.ok(SGH_DERS.cikis.some((t) => classOver(w).includes(t)) || a.steps > 0);
  // the eleventh of November is a Saturday that year; the first is a Wednesday, and nobody is there
  const kasim = donemBasi(minuteOf(w)) + 31 * DAY;
  saatte(w, kasim + hm(9));
  a.day = dayOf(kasim) - 1;
  assert.equal(dayOf(nextClass(w)), dayOf(kasim) + 1);
  gec(w, "daramcik");
  assert.equal(okulYolu(SGH), null);
  assert.equal(schoolCall(w), null);
});

test("every term is paid for: a reminder, two weeks, then the place is frozen and one's papers with it, until the money comes", () => {
  const w = kapida(), a = () => w.player.school.at!;
  sghAct(w, "kaydol");
  a().steps = SGH.per + 6;
  saatte(w, a().exam);
  w.player.career.at = { k: "sinav", id: SGH.id, m: a().exam };
  w.player.rpg.attr.zihin = 9;
  assert.match(examAct(w, "yaz", true), /geçtin\. 2\. dönem 20 Şubat başlıyor/);
  assert.deepEqual([a().term, harcBorcu(w) > 7000], [1, true]);
  assert.ok(agenda(w, 60).some((q) => /SGH dönem harcı/.test(q.title)) || sghDates(w).length === 1);
  const n = w.player.phone.msgs.length;
  while (minuteOf(w) < a().since + 13 * DAY) gunler(w, 1);
  assert.equal(w.player.phone.msgs.slice(n).filter((q) => /Pani Grażyna: 2\. dönemin harcı/.test(q.text)).length, 1, "said once");
  gunler(w, 4);
  assert.equal(mesaj(w), SGH_SOZ.dondu);
  assert.ok(a().frozen && !halim(w, "pl").kayitli);
  // the monthly round of the other schools does not open it by itself
  for (let i = 0; i < 40; i++) { const m = (dayOf(minuteOf(w)) + i) * DAY + hm(9); schoolMinute(w, m); }
  assert.ok(a().frozen);
  const exam = a().exam;
  assert.equal(sghPress(w, "harc"), SGH_SOZ.acildi);
  assert.ok(!a().frozen && a().exam >= exam && harcBorcu(w) === 0);
  gunler(w, 1);
  assert.ok(halim(w, "pl").kayitli);
  assert.equal(sghPress(w, "harc"), "Borcun yok.");
});

test("six terms, a paper on the wall, and nobody in Daramcik takes it for one until Ankara has", () => {
  const w = kapida(), p = w.player;
  p.fin.bank = 200000;
  sghAct(w, "kaydol");
  p.rpg.attr.zihin = 10;
  const baslar: string[] = [];
  let said = "", yil = 0;
  for (let i = 0; i < 12 && p.school.at; i++) {
    const a = p.school.at!;
    if (harcBorcu(w)) sghPress(w, "harc");
    baslar.push(((q) => `${q.mo}-${q.d}`)(dateOf(a.since)));
    a.steps = SGH.per * 1.2;
    saatte(w, a.exam);
    p.career.at = { k: "sinav", id: SGH.id, m: a.exam };
    said = examAct(w, "yaz", true);
    yil = minuteOf(w);
  }
  assert.equal(p.school.at, null);
  assert.ok(baslar.length <= 8 && baslar[0] === "10-1" && baslar[1] === "2-20" && baslar[2] === "10-1", baslar.join());
  assert.ok(yil < (365 * 3 + 130) * DAY, "three years and a summer at the most");
  assert.ok(said.includes(SGH_SOZ.bitti) && said.includes("SGH diploması, Management"), said);
  assert.equal(paperOf(SGH), "SGH diploması, Management");
  assert.deepEqual([p.school.level, p.school.f.sgh, p.school.f.yabanci, p.school.f.bgz, p.school.docs.includes("ticaret")], [3, 1, 1, undefined, true]);
  const isi = POSTS.flatMap((q) => q.rungs.map((r, i) => [q, r, i] as const)).find(([q, r]) => r.school === "lisans" && !q.semt)!;
  assert.equal(lacks(w, isi[0], isi[2]), DENKLIK.ister);
  assert.ok(!denklik(w)!.off);
  assert.equal(sghPress(w, "denk"), DENKLIK.yolla);
  assert.equal(denklik(w)!.off, "bekleniyor");
  let eksik = 0;
  for (let i = 0; i < 260 && !p.school.f.denk; i++) {
    gunler(w, 1);
    if (p.school.f.denkEksik) {
      eksik++;
      assert.ok(DENKLIK.eksikler.some((t) => mesaj(w).includes(t)));
      assert.equal(sghPress(w, "denk"), DENKLIK.tamam);
    }
  }
  assert.ok(p.school.f.denk && eksik <= 1);
  assert.equal(mesaj(w), DENKLIK.cikti);
  assert.equal(denklik(w), null);
  assert.notEqual(lacks(w, isi[0], isi[2]), DENKLIK.ister);
});

test("under the pyramid: a free class of Polish, a club, the warm place in winter and the grass in May", () => {
  const w = kapida(), p = w.player, kis = donemBasi(minuteOf(w)) + 70 * DAY;
  sghAct(w, "kaydol");
  for (const id of p.school.at!.pals) p.met[id] = { n: 3, day: 1, facts: 0, small: -1, news: -1 };
  saatte(w, mesai(dayOf(kis)) * DAY + hm(17, 30));
  assert.ok(sghView(w).groups.some((g) => g.title === "Piramidin altında") && !sghView(w).groups.some((g) => /çimde/.test(g.title)));
  const bil = p.dil?.k ?? "";
  assert.ok(SGH_SOZ.kurs.includes(sghAct(w, "kurs")));
  assert.ok((p.dil?.k ?? "") !== bil && bilinen(w) === 0);
  saatte(w, minuteOf(w) + 70);
  assert.equal(dugme(w, "kurs")!.off, "bugün girdin");
  assert.match(sghAct(w, "klb"), /Yabancılar Sofrası/);
  assert.ok(SGH_KAMPUS.kulupler[1].toplanti.includes(sghAct(w, "klg")));
  assert.ok(p.done["sgh:klup"] === 2 && p.done.klup === undefined, "Boğaziçi's club is another one");
  saatte(w, minuteOf(w) + 1440);
  const cim = sghView(w).groups.find((g) => g.title === "Piramidin altında")!.actions[0], para = p.money + p.fin.bank;
  assert.ok(SGH_KAMPUS.cim(minuteOf(w)).otur.some((t) => sghAct(w, cim.id).endsWith(t.slice(-12))) || p.money + p.fin.bank < para);
  const mayis = mesai(dayOf(donemBasi(minuteOf(w))) + 81);
  saatte(w, mayis * DAY + hm(17));
  assert.ok(sghView(w).groups.some((g) => g.title === "Parkta, çimde"));
  for (let g = mayis; g < mayis + 9; g++) {
    saatte(w, g * DAY + hm(17));
    const d = dateOf(minuteOf(w)), var_ = sghView(w).groups.some((q) => q.title === "Juwenalia");
    assert.equal(var_, d.mo === 5 && d.d >= 12 && d.d <= 14, `${d.d}.${d.mo}`);
  }
});

test("on the telephone: a card while there is somewhere to go, the way there, and nothing at all without a Warsaw", () => {
  const w = yeni(), act = (id: string, label: string, off = ""): string => `[${id}|${label}|${off}]`, rows = (r: [string, string][]): string => r.map((q) => q.join(": ")).join("; "), sayfa = (): string => schoolPage(w, (t) => t, act, rows);
  assert.match(sayfa(), /SGH Varşova Ekonomi Okulu.*\[sgh:basvur\|Başvur\|\]/s);
  sghPress(w, "basvur");
  assert.match(sayfa(), /Kabul yazısı: yolda/);
  kapat();
  assert.ok(!sghVar(w) && !/SGH/.test(sayfa()));
  varsovaAc();
  gunler(w, 23);
  assert.match(sayfa(), /Uzun kalış vizesi: sıra bunda/);
  assert.equal(enrol(w, SGH.id).startsWith("Kayıt olmadı"), false);
  assert.match(sayfa(), /Management · 1\. dönem \/ 6.*bu dönem yattı/s);
});

test("a life goes on there day after day: lessons are gone to, and the same seed tells the same story", () => {
  const kos = (): string => {
    const w = kapida(4);
    sghAct(w, "kaydol");
    saatte(w, w.player.school.at!.since + hm(7));
    stepMany(w, TPM * 60 * 9);
    return encodeSave(w);
  };
  assert.equal(kos(), kos());
});

test("what is said is short, said once, and grown up", () => {
  const l = [
    ...SGH_SOZ.sub, SGH_SOZ.tanit, SGH_SOZ.basvur, SGH_SOZ.kabul, SGH_SOZ.gec, SGH_SOZ.kayit, SGH_SOZ.harc, SGH_SOZ.harcGeldi, SGH_SOZ.dondu, SGH_SOZ.acildi, ...SGH_SOZ.kurs, SGH_SOZ.bitti, ...SGH_DERS.giris, ...SGH_DERS.cikis, ...Object.values(KARDES), ...SGH_TANISMA,
    ...SGH_KAMPUS.kulupler.flatMap((k) => [k.not, ...k.toplanti, k.olur, k.olmaz]), ...SGH_KAMPUS.senlik.olur, ...SGH_KAMPUS.cim(0).otur, ...SGH_KAMPUS.cim(230 * DAY).otur, ...SGH_KAMPUS.ders, ...SGH_KAMPUS.yuruyus, ...SGH_KAMPUS.gece,
    DENKLIK.not, DENKLIK.yolla, DENKLIK.eksik, DENKLIK.tamam, DENKLIK.cikti, ...DENKLIK.eksikler,
  ];
  assert.equal(new Set(l).size, l.length);
  for (const t of l) assert.ok(t.length > 14 && t.length < 230 && !/ {2}|—|\.\.\.|"|'/.test(t), `${t.length}: ${t}`);
  assert.deepEqual(Object.keys(KARDES).sort(), [...SGH_KAMPUS.sinif].sort());
  for (const k of SGH_KAMPUS.kulupler) assert.equal(k.toplanti.length, 3);
});
