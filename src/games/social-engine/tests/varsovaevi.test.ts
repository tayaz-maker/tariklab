// Living and working in Warsaw (sim/money/varsova.ts): a contract over the border, złoty that keep their worth, the letter for the card, whoever works
// without one, and what the tax office gives back. The streets are Warsaw's own.
import test from "node:test";
import assert from "node:assert/strict";
import { DAY, START_MIN, TPM, dateOfDay, dayOf, dowOf, hm, minuteOf } from "../core/time.ts";
import { tl } from "../core/money.ts";
import { plDuzey, plUcret, zl, zlotyKaldi, zlotyKuru, zlotyde } from "../core/para.ts";
import { level, levelIn, monthNo } from "../core/prices.ts";
import { createWorld, DEFAULT_LOOK } from "../sim/create.ts";
import { stepMany } from "../sim/engine.ts";
import { gec } from "../sim/gecis.ts";
import { decodeSave, encodeSave } from "../sim/save.ts";
import { serviceAct, serviceView } from "../sim/services.ts";
import { emptyYol } from "../sim/play/yol.ts";
import { fade, pricesMinute } from "../sim/money/prices.ts";
import { duesMinute } from "../sim/money/dues.ts";
import { dayDates, daysMinute } from "../sim/time/days.ts";
import { PL_GUN, PL_HABER, PL_SAAT, plGunu } from "../world/time/plgun.ts";
import { calisabilir, gencMi, kontratEngeli, plEvde, plKira, plMaas, sozu, varsovaMinute } from "../sim/money/varsova.ts";
import { apply, hire, lacks, momentAct, momentView, severance, shutOn, vacancies, vacant, wageNow, worksOn } from "../sim/work/career.ts";
import { daireMinute, halim } from "../sim/street/daire.ts";
import { gectin, hakki, yurdu } from "../sim/street/sinir.ts";
import { evSemti, ulkesi } from "../sim/yer.ts";
import { SEMTLER, semtiGetir } from "../world/areas/index.ts";
import { KIRA_ZL, KONTRAT, PALET, TASIN, YURT } from "../world/money/varsova.ts";
import { postOf } from "../world/work/jobs.ts";
import { schoolOf, SGH } from "../world/work/schools.ts";
import { jobPage } from "../ui/work/work.ts";

type W = ReturnType<typeof createWorld>;
await semtiGetir("mokotow");
await semtiGetir("srodmiescie");
await semtiGetir("kadikoy");
const saatte = (w: W, m: number): number => ((w.tick = (m - START_MIN) * TPM), Object.assign(w.player, { held: null, sleepUntil: 0, energy: 90, hunger: 10 }), minuteOf(w));
const gun = (y: number, mo: number, d: number): number => { let g = 0; while (((q) => q.y !== y || q.mo !== mo || q.d !== d)(dateOfDay(g))) g++; return g; };
/** The next weekday at or after a day. */
const mesai = (g: number): number => { while (dowOf(g * DAY) > 4) g++; return g; };
/** In Warsaw with money and a suitcase: on the stamp for ninety days, or with a permit that lets one work. */
function orada(semt = "srodmiescie", izin = "", seed = 9): W {
  const w = createWorld(seed, "Ada", DEFAULT_LOOK, true, { origin: "gurbetci", age: 30 });
  saatte(w, mesai(20) * DAY + hm(11));
  w.player.money = 4000;
  w.player.fin.bank = 60000;
  w.player.yol = { ...emptyYol(), pas: 9000 * DAY, vize: 3000 * DAY };
  if (izin) w.player.ucus = { izin: { ulke: "pl", id: izin, bit: 1200 * DAY }, gecmis: [[izin, 18, 1200]] };
  w.player.house.box = ["kitaplik", "lamba", "hali"];
  gec(w, semt);
  w.player.done[`semt:${semt}`] = 1;
  gectin(w, "pl", minuteOf(w));
  return w;
}
const ilan = (w: W, id: string) => serviceView(w, "emlak").groups.flatMap((g) => g.actions).find((a) => a.id === id);
const mesaj = (w: W): string => w.player.phone.msgs.at(-1)?.text ?? "";
/** Złoty as it stands on a label, back into a number. */
const zlOf = (t: string): number => Number(t.replace(/[^\d,-]/g, "").replace(",", "."));

test("rooms there are let in złoty, by the quarter; signed there, by whoever may stay", () => {
  const w = orada();
  assert.equal(ulkesi("srodmiescie"), "pl");
  const kira = plKira(w, 1, "srodmiescie");
  assert.ok(zlOf(tl(kira)) >= 2300 && zlOf(tl(kira)) <= 2500, tl(kira));
  assert.ok(plKira(w, 1, "mokotow") < kira && plKira(w, 0, "srodmiescie") < kira / 2);
  assert.match(tl(kira), /zł$/);
  assert.equal(zlOf(tl(kira)) % 10, 0, "a round number, in their own money");
  // the stamp in the passport is no reason to let a flat for a year
  assert.equal(ilan(w, "tasin:1:srodmiescie")!.off, KONTRAT.kisa);
  assert.match(serviceAct(w, "emlak", "tasin:1:srodmiescie", 0), /kısa vizeyle/);
  w.player.ucus!.izin = { ulke: "pl", id: "pl.vize", bit: 380 * DAY };
  assert.equal(ilan(w, "tasin:1:srodmiescie")!.off, undefined);
  // the hostel of the school is for those who go to it
  assert.equal(kontratEngeli(w, YURT.semt, YURT.tier), KONTRAT.ogrenci);
  const evde = createWorld(9, "Ada", DEFAULT_LOOK, true, { origin: "gurbetci", age: 30 });
  assert.equal(kontratEngeli(evde, "srodmiescie"), KONTRAT.orada, "not from Daramcık");
  assert.equal(kontratEngeli(evde, "kadikoy"), "");
});

test("over the border there is no lorry: the home is there the same day, the boxes come on a pallet, the money is złoty", () => {
  const w = orada("srodmiescie", "pl.ogrenci"), p = w.player, esya = p.house.items.length + p.house.box.length;
  assert.ok(esya > 0);
  const para = p.money + p.fin.bank, kira = plKira(w, 1, "srodmiescie"), soz = serviceAct(w, "emlak", "tasin:1:srodmiescie", 0);
  assert.match(soz, /senin; ayda/);
  assert.deepEqual([evSemti(w), p.home.tier, p.home.kind, p.tasin, plEvde(w)], ["srodmiescie", 1, "kira", undefined, true]);
  assert.equal(p.home.rent, kira);
  const kalan = para - p.money - p.fin.bank;
  assert.ok(Math.abs(kalan - (2 * kira + PALET) - (para - 2 * kira - PALET) * 0.01) < 2, "a deposit, a fee, the pallet, and one in a hundred for changing it");
  assert.ok(p.phone.msgs.some((q) => /zloty oldu/.test(q.text)));
  const once = p.house.palet!;
  assert.equal(once.k.length, esya);
  assert.deepEqual(decodeSave(encodeSave(w))!.player.house.palet, once);
  varsovaMinute(w, saatte(w, once.m + DAY));
  assert.equal(p.house.palet, undefined);
  assert.ok(p.house.box.length >= esya);
  assert.equal(mesaj(w), TASIN.palet);
  // from one quarter to the other the van does come
  p.done["semt:mokotow"] = 1;
  assert.match(serviceAct(w, "emlak", "tasin:1:mokotow", 0), /Satılmış Usta|yarın|kapalı/i);
  // and home again, signed at home
  delete p.tasin;
  gec(w, "kadikoy");
  p.done["semt:kadikoy"] = 1;
  saatte(w, mesai(dayOf(minuteOf(w)) + 1) * DAY + hm(11));
  assert.equal(ilan(w, "tasin:1:kadikoy")!.off, undefined);
  serviceAct(w, "emlak", "tasin:1:kadikoy", 0);
  assert.deepEqual([evSemti(w), plEvde(w)], ["kadikoy", false]);
  assert.match(p.phone.msgs.filter((q) => q.from === "banka").at(-1)!.text, /lira oldu/);
});

test("what one has there keeps its worth in złoty, whatever the lira does; who only visits has lira", () => {
  const ocak = gun(2018, 12, 31) * DAY, m = (gun(2019, 1, 1)) * DAY + 1;
  assert.ok(zlotyKuru(m) !== zlotyKuru(ocak));
  for (const [a, b] of [[ocak, m], [gun(2018, 5, 20) * DAY, gun(2018, 6, 1) * DAY], [gun(2017, 12, 20) * DAY, gun(2018, 1, 1) * DAY], [gun(2027, 12, 20) * DAY, gun(2028, 1, 1) * DAY]])
    assert.ok(Math.abs(1000 * zlotyKaldi(levelIn(monthNo(a)), b) * zlotyde(b) - 1000 * zlotyde(a)) < 0.01, "as many złoty as before");
  for (const orali of [true, false]) {
    const w = orada("srodmiescie", "pl.is"), p = w.player;
    if (orali) serviceAct(w, "emlak", "tasin:1:srodmiescie", 0);
    saatte(w, ocak);
    level();
    pricesMinute(w, ocak); // from before money had years
    p.money = 1000;
    p.fin.bank = 5000;
    const zlOnce = 6000 * zlotyde(ocak), kiraOnce = p.home.rent * zlotyde(ocak);
    saatte(w, m);
    pricesMinute(w, m);
    const simdi = (p.money + p.fin.bank) * zlotyde(m);
    if (orali) {
      assert.ok(Math.abs(simdi - zlOnce) < 1);
      assert.ok(Math.abs(p.home.rent * zlotyde(m) - kiraOnce) < 1, "and the rent is as many as it was");
    } else assert.ok(simdi < zlOnce * 0.95, "the lira of 2018");
  }
  const w = createWorld(3);
  w.player.money = 100;
  fade(w, 0.5);
  assert.equal(w.player.money, 50);
});

test("once a year the rent goes up by what prices did there; Daramcık's landlady and her court stay out of it", () => {
  const w = orada("srodmiescie", "pl.ogrenci"), p = w.player;
  serviceAct(w, "emlak", "tasin:1:srodmiescie", 0);
  delete p.house.palet;
  const bas = p.home.since!, m = saatte(w, (dayOf(bas) + 366) * DAY + hm(11)), once = p.home.rent * zlotyde(m), msgs = p.phone.msgs.length;
  duesMinute(w, m);
  assert.equal(p.career.at, null);
  varsovaMinute(w, m);
  const yeni = p.home.rent * zlotyde(m);
  assert.ok(Math.abs(yeni / once - plDuzey(m) / plDuzey(m - 365 * DAY)) < 0.006, `${once} → ${yeni}`);
  assert.equal(p.phone.msgs.length, msgs + 1);
  varsovaMinute(w, saatte(w, m + DAY));
  assert.equal(p.phone.msgs.length, msgs + 1, "once");
});

test("the hostel: for the school's own, and at the price of a guest from the day one is not", () => {
  const w = orada("mokotow", "pl.vize"), p = w.player;
  p.school.at = { id: SGH.id, m: minuteOf(w), term: 1, done: 0, miss: 0, last: 0, sum: 0, n: 0 } as unknown as typeof p.school.at;
  assert.ok(schoolOf(SGH.id));
  const soz = serviceAct(w, "emlak", `tasin:${YURT.tier}:${YURT.semt}`, 0);
  assert.match(soz, /senin/);
  assert.equal(zlOf(tl(p.home.rent)), YURT.ogrenci);
  p.school.at = null;
  varsovaMinute(w, saatte(w, gun(2017, 7, 1) * DAY + hm(11)));
  assert.equal(Math.round(p.home.rent * zlotyde(minuteOf(w))), YURT.konuk);
  assert.match(mesaj(w), /konuk ücretine/);
});

test("a wage there is net złoty of 2017, and follows what is earned there; the feasts are theirs", () => {
  const w = orada("srodmiescie", "pl.ogrenci"), post = vacancies(w).find((q) => q.semt === "srodmiescie") ?? postOf("srd.vodka");
  for (const id of ["srodmiescie", "mokotow"]) assert.ok(SEMTLER.some((s) => s.id === id));
  const ay = post.rungs[0].pay;
  assert.ok(Math.abs(wageNow(w, ay, post) * zlotyde(minuteOf(w)) - ay) < 1);
  saatte(w, gun(2024, 3, 1) * DAY + hm(11));
  assert.ok(Math.abs(wageNow(w, ay, post) * zlotyde(minuteOf(w)) - ay * plUcret(minuteOf(w))) < 1 && plUcret(minuteOf(w)) > 2);
  const ofis = { ...post, way: "buro" as const, days: 0b0011111 };
  assert.ok(shutOn(ofis, gun(2018, 5, 3)) && !shutOn(ofis, gun(2018, 4, 23)), "the third of May, not the twenty-third of April");
  assert.ok(!shutOn({ ...ofis, semt: undefined }, gun(2018, 5, 3)) && shutOn({ ...ofis, semt: undefined }, gun(2018, 4, 23)));
});

/** Through the interview to the offer. */
function teklif(w: W, id: string): ReturnType<typeof momentView> {
  w.player.career.at = { k: "gorusme", id, m: minuteOf(w), step: 3, rung: 0, score: 9 } as unknown as W["player"]["career"]["at"];
  return momentView(w);
}
const POST = "srd.bar";
const isler = (w: W) => { w.player.done["semt:srodmiescie"] = 1; return vacancies(w).filter((q) => q.semt === "srodmiescie"); };

test("without a card there is a letter, and the place is kept until the card has come", () => {
  const w = orada(), p = w.player;
  assert.ok(!calisabilir(w) && hakki(w, "pl")!.tur === "kisa");
  const post = postOf(kucuk());
  const v = teklif(w, post.id)!;
  assert.deepEqual(v.ways.map((q) => q.id), ["mektup", "elden", "yok"]);
  assert.match(v.ways[1].label, /sınır dışı/);
  assert.match(momentAct(w, "mektup"), /Çalışma ve oturum/);
  assert.equal(p.career.job, null);
  assert.ok(halim(w, "pl").isi && sozu(w, post.id));
  assert.ok(vacant(w, post, minuteOf(w) + 60 * DAY), "it is not given to anybody else");
  assert.match(apply(w, post.id), /kartını bekliyor/);
  // the office says yes
  (p.ucus!.kagit!).sigorta = 900 * DAY;
  p.ucus!.basvuru = { ulke: "pl", id: "pl.is", m: minuteOf(w) + 50 * DAY, g: dayOf(minuteOf(w)) };
  daireMinute(w, saatte(w, (dayOf(minuteOf(w)) + 51) * DAY + hm(10)));
  assert.equal(p.ucus!.izin!.id, "pl.is");
  assert.ok(calisabilir(w));
  varsovaMinute(w, saatte(w, dayOf(minuteOf(w)) * DAY + hm(11)));
  assert.match(mesaj(w), /Kart gelmiş/);
  assert.ok(p.ucus!.izin!.bit > minuteOf(w) + 900 * DAY, "the permit waits for the first day of work");
  assert.match(apply(w, post.id), /Artık/);
  assert.deepEqual([p.career.job!.post, p.career.job!.off, p.ucus!.soz], [post.id, false, undefined]);
  // it is tied to the post: a month to find another
  p.career.job = null;
  varsovaMinute(w, saatte(w, minuteOf(w) + DAY));
  assert.ok(Math.abs(p.ucus!.izin!.bit - minuteOf(w) - 30 * DAY) < DAY);
  assert.match(mesaj(w), /İşin bitti/);
});

/** The one that is not particular about papers. */
function kucuk(): string {
  const w = orada(), l = Object.values(SEMTLER).length ? isler(w) : [];
  return l.find((q) => q.small)?.id ?? POST;
}

test("whoever works without one is found: a fine, two weeks, a year outside", () => {
  let bulundu = 0;
  for (let seed = 1; seed <= 6; seed++) {
    const w = orada("srodmiescie", "", seed), p = w.player, post = postOf(kucuk());
    hire(w, post, 0, true);
    const para = p.money + p.fin.bank;
    for (let i = 0; i < 400 && p.career.job; i++) {
      const m = saatte(w, (dayOf(minuteOf(w)) + 1) * DAY + hm(11));
      Object.assign(p.career.job, { day: dayOf(m), worked: 9 });
      varsovaMinute(w, m);
    }
    if (p.career.job) continue;
    bulundu++;
    assert.match(mesaj(w), /Yeşil üniformalı/);
    assert.ok(p.ucus!.yasak! > minuteOf(w) + 370 * DAY && p.money + p.fin.bank < para);
    assert.ok(!calisabilir(w), "the two weeks are for packing");
    assert.equal(hakki(w, "pl", minuteOf(w) + 13 * DAY)!.tur, "izin");
    assert.equal(hakki(w, "pl", minuteOf(w) + 16 * DAY), null);
  }
  assert.ok(bulundu >= 4, `${bulundu} of 6 in four hundred days`);
  // with a card nobody comes
  const w = orada("srodmiescie", "pl.ogrenci");
  hire(w, postOf(kucuk()), 0, false);
  for (let i = 0; i < 300; i++) {
    const m = saatte(w, (dayOf(minuteOf(w)) + 1) * DAY + hm(11));
    Object.assign(w.player.career.job!, { day: dayOf(m) });
    varsovaMinute(w, m);
  }
  assert.ok(w.player.career.job);
});

test("a card that has run out ends the post on the books; asked for again in time it does not", () => {
  const w = orada("srodmiescie", "pl.ogrenci"), p = w.player, post = postOf(kucuk());
  hire(w, post, 0, false);
  const bit = (p.ucus!.izin!.bit = minuteOf(w) + 20 * DAY);
  p.ucus!.gecmis = [["pl.ogrenci", 18, dayOf(bit)]];
  p.ucus!.basvuru = { ulke: "pl", id: "pl.ogrenci", m: bit + 60 * DAY, g: dayOf(bit) - 5 };
  assert.ok(calisabilir(w, bit + 10 * DAY));
  delete p.ucus!.basvuru;
  varsovaMinute(w, saatte(w, bit + 3 * DAY - (bit % DAY) + hm(11)));
  assert.equal(p.career.job, null);
});

test("higher rungs speak Polish; whoever is sent home there gets what the law there says", () => {
  const w = orada("srodmiescie", "pl.ogrenci"), post = postOf(kucuk());
  assert.equal(lacks(w, post), null);
  w.player.career.exp[post.way] = 500;
  assert.match(lacks(w, post, 1)!, /A1 Lehçe/);
  w.player.dil = { k: "3".repeat(50), g: 0 };
  Object.keys(w.player.rpg.attr).forEach((k) => ((w.player.rpg.attr as Record<string, number>)[k] = 9));
  assert.equal(lacks(w, post, 1), null);
  hire(w, post, 0, false);
  const j = w.player.career.job!;
  saatte(w, minuteOf(w) + 400 * DAY);
  assert.ok(severance(w).kidem > j.pay && severance(w).kidem < j.pay * 1.6, "a month's gross");
  assert.ok(worksOn(w.player.career, dayOf(minuteOf(w))) !== undefined);
  assert.match(jobPage(w, () => "", (r) => r.map((q) => q.join(": ")).join("; ")), /Çalışma hakkı: Öğrenci oturumu/);
});

test("the end of April: what was taken in a year that had fewer months of work comes back; under twenty-six nothing is taken", () => {
  const w = orada("srodmiescie", "pl.ogrenci"), p = w.player;
  for (let i = 0; i < 5; i++) plMaas(w, gun(2017, 6 + i, 5) * DAY + 600);
  assert.equal(p.ucus!.pit!["2017"], 5);
  const once = p.fin.bank, m = saatte(w, gun(2018, 4, 30) * DAY + hm(11));
  varsovaMinute(w, m);
  assert.ok(Math.abs((p.fin.bank - once) * zlotyde(m) - 46.33 * 7) < 1);
  assert.match(mesaj(w), /2017 beyanın hazır/);
  assert.equal(p.ucus!.pit!["2017"], undefined);
  assert.ok(!gencMi(w));
  p.bio.age = 20;
  delete p.bio.born;
  assert.ok(!gencMi(w, gun(2019, 7, 5) * DAY) && gencMi(w, gun(2019, 8, 5) * DAY));
});

test("a flat there is bought there, in full, at what the walls there cost", () => {
  const w = orada("srodmiescie", "pl.vize"), p = w.player, id = "ev.srodmiescie.1";
  assert.equal(ilan(w, `kredi:${id}`), undefined);
  assert.match(serviceAct(w, "emlak", `kredi:${id}`, 0), /kredi yok/);
  p.fin.bank = 900000;
  p.money = 900000;
  assert.match(serviceAct(w, "emlak", `al:${id}`, 0), /Tapu senin/);
  const v = p.props[0].paid * zlotyde(minuteOf(w));
  assert.ok(v > 280000 && v < 400000, `${v}: 45 metres at seven or eight thousand`);
  assert.match(serviceAct(w, "emlak", `otur:${id}`, 0), /senin/);
  assert.deepEqual([p.home.kind, p.home.rent, p.home.prop, evSemti(w)], ["mulk", 0, id, "srodmiescie"]);
  assert.equal(KIRA_ZL.length, 5);
  assert.equal(yurdu(w), "tr");
  assert.ok(zl(100, minuteOf(w)) > 90);
});

test("a month of it, minute by minute: somebody who lives and works in Mokotów gets through it", () => {
  const w = orada("mokotow", "pl.ogrenci", 4), p = w.player;
  serviceAct(w, "emlak", "tasin:1:mokotow", 0);
  w.player.done["semt:mokotow"] = 1;
  const post = vacancies(w).find((q) => q.semt === "mokotow")!;
  hire(w, post, 0, false);
  p.routine.on = true;
  for (let i = 0; i < 35 * 24 && !w.over; i++) stepMany(w, TPM * 60);
  assert.ok(!w.over);
  assert.equal(evSemti(w), "mokotow");
  assert.ok(p.home.rent > 0 && Number.isFinite(p.money + p.fin.bank));
  assert.ok(p.ucus!.pit?.["2017"], "a wage was paid");
});

test("Warsaw keeps its own days, and Daramcık's stay in Daramcık", () => {
  for (const [y, mo, d, id] of [[2018, 2, 8, "paczek"], [2019, 2, 28, "paczek"], [2018, 4, 2, "dyngus"], [2017, 12, 24, "wigilia"], [2017, 11, 1, "mumlar"], [2017, 11, 29, "balmumu"], [2018, 6, 23, "celenk"], [2018, 4, 23, ""]] as [number, number, number, string][])
    assert.equal(plGunu(gun(y, mo, d)), id, `${d}.${mo}.${y}`);
  for (const id of Object.keys(PL_GUN)) assert.ok(PL_SAAT[id] && PL_HABER[id], id);
  const sor = (w: W, g: number, tod: number): string => {
    daysMinute(w, saatte(w, g * DAY + tod));
    const at = w.player.career.at;
    if (!at) return "";
    const v = momentView(w)!;
    assert.ok(v.text.length > 40 && !/\{|undefined/.test(v.text + v.ways.map((q) => q.label).join()), v.text);
    assert.ok(w.npcs.some((n) => n.title === v.who.name && n.area === "srodmiescie"), `${v.who.name} is of the quarter`);
    const said = momentAct(w, v.ways[0].id);
    assert.ok(said.length > 10 && !/\{/.test(said), said);
    Object.assign(w.player, { held: null, sleepUntil: 0 });
    w.player.career.at = null;
    return at.id;
  };
  const w = orada("srodmiescie", "pl.ogrenci");
  assert.equal(sor(w, gun(2017, 10, 29), hm(18, 10)), "", "no lanterns by the Vistula");
  assert.equal(sor(w, gun(2017, 11, 1), hm(17)), "mumlar");
  assert.equal(sor(w, gun(2017, 11, 29), hm(19)), "balmumu");
  assert.equal(sor(w, gun(2017, 12, 24), hm(17)), "wigilia");
  assert.equal(sor(w, gun(2017, 12, 31), hm(21)), "yilbasi");
  assert.equal(sor(w, gun(2018, 2, 8), hm(10)), "paczek");
  assert.equal(sor(w, gun(2018, 4, 2), hm(10)), "dyngus");
  serviceAct(w, "emlak", "tasin:1:srodmiescie", 0);
  assert.equal(evSemti(w), "srodmiescie");
  const l = dayDates(w, 330).map((q) => q.id);
  assert.ok(l.includes("mumlar") && l.includes("wigilia") && !l.includes("cocuk") && !l.includes("cumhuriyet"), l.join());
});
