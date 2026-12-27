import test from "node:test";
import assert from "node:assert/strict";
import { DAY, dayOf, hm, minuteOf, START_MIN, TPM } from "../core/time.ts";
import { createWorld, DEFAULT_LOOK, type Start } from "../sim/create.ts";
import { stepMany } from "../sim/engine.ts";
import { gec } from "../sim/gecis.ts";
import { decodeSave, encodeSave } from "../sim/save.ts";
import { cannot, classDo, classOver, enrol, examAct, nextClass, okulYolu, schoolCall } from "../sim/work/school.ts";
import { workStop } from "../sim/work/career.ts";
import { kampusAct, kampusGrup, yanSira } from "../sim/work/bogazici.ts";
import { mekanAct, mekanView } from "../sim/play/mekan.ts";
import { loveAct, loveOptions } from "../sim/family/life.ts";
import { marry } from "../sim/family/wedding.ts";
import { semtSahnesi } from "../sim/people/semthikaye.ts";
import { semtiOf } from "../sim/yer.ts";
import { BEKAR, semtiGetir, semtOf } from "../world/areas/index.ts";
import { ORIGINS } from "../world/people.ts";
import { DERSTE, KULUPLER, SENLIK, SINIF } from "../world/work/bogazici.ts";
import { BOGAZICI, SCHOOLS, schoolOf } from "../world/work/schools.ts";

await semtiGetir("sariyer");
const yeni = (start: Start = {}, seed = 71) => createWorld(seed, "Ada", DEFAULT_LOOK, true, { origin: "gsl", bolum: "bgz.tarih", age: 20, ...start });
const saatte = (w: ReturnType<typeof yeni>, m: number): void => void (w.tick = (m - START_MIN) * TPM);

test("chance deals the pasts it always dealt; the lycee is there for whoever chooses it, and brings a place with it", () => {
  assert.ok(ORIGINS.some((o) => o.id === "gsl" && o.secilir));
  for (let seed = 1; seed < 60; seed++) assert.notEqual(createWorld(seed, "Ada", DEFAULT_LOOK, false).player.bio.origin, "gsl");
  const w = yeni();
  assert.equal(w.player.school.at?.id, "bgz.tarih");
  assert.equal(w.player.money, ORIGINS.find((o) => o.id === "gsl")!.money, "no fees");
  assert.ok(w.player.phone.msgs.some((q) => q.from === "okul" && /kaydın yapıldı\. Harç yok/.test(q.text)));
  assert.equal(yeni({ bolum: undefined }).player.school.at, null);
  assert.equal(yeni({ origin: "tasra" }).player.school.at, null, "a place goes with the lycee");
  assert.equal(encodeSave(yeni()), encodeSave(yeni()), "the same seed, the same first morning");
});

test("eight departments, four years each, no fees; a hard door for everybody else", () => {
  assert.equal(BOGAZICI.length, 8);
  for (const s of BOGAZICI) {
    assert.ok(s.terms === 8 && s.level === 3 && !s.fee && !s.month && s.semt === "sariyer" && s.bolum, s.id);
    assert.ok(DERSTE[s.id].giris.length > 1 && DERSTE[s.id].cikis.length > 1, s.id);
    assert.equal(schoolOf(s.id), s);
    assert.ok(!SCHOOLS.includes(s));
  }
  const w = createWorld(5, "Ada", DEFAULT_LOOK, true, { origin: "esnaf" });
  w.player.school.level = 1;
  w.player.rpg.attr.zihin = 7;
  assert.match(cannot(w, BOGAZICI[0]), /zihin 8/);
  w.player.rpg.attr.zihin = 8;
  assert.equal(cannot(w, BOGAZICI[0]), "");
});

test("from Daramcik one leaves in time for the road, and is back by as much later; at the campus one goes in by the door", () => {
  const w = yeni(), s = schoolOf("bgz.tarih"), y = okulYolu(s)!, next = nextClass(w);
  assert.ok(y.dk >= 60 && y.tur);
  assert.equal(next % DAY, s.from - y.dk);
  saatte(w, next - 5);
  Object.assign(w.player, { x: y.x, y: y.y, held: null, sleepUntil: 0 });
  assert.match(workStop(w)!.label, /, derse git$/);
  assert.match(classDo(w), /Tarih/);
  assert.equal(w.player.sleepUntil, dayOf(next) * DAY + s.to + y.dk);
  const o = yeni();
  gec(o, "sariyer");
  assert.equal(okulYolu(s)!.dk, 0);
  saatte(o, nextClass(o) - 5);
  const c = schoolCall(o)!;
  assert.deepEqual([c.x, c.y, c.label], [s.x, s.y, "Derse gir"]);
  assert.deepEqual([workStop(o)!.x, workStop(o)!.label], [s.x, "Derse gir"]);
  gec(o, "daramcik");
});

test("three who sit nearby are of the quarter, write first, and all of them are grown up", () => {
  const w = yeni(), k = semtOf("sariyer")!.kisiler;
  yanSira(w);
  const a = w.player.school.at!;
  assert.equal(a.pals.length, 3);
  assert.ok(a.pals.every((id) => SINIF.includes(id)));
  for (const id of [...SINIF, ...BEKAR].filter((q) => q.startsWith("sar."))) assert.ok(k.find((q) => q.id === id)!.age >= 21, id);
  for (let i = 0; i < 8; i++) {
    a.day = dayOf(minuteOf(w));
    classOver(w);
    w.player.energy = 90;
  }
  assert.ok(a.pals.some((id) => w.player.phone.who.includes(id)));
  assert.ok(w.player.phone.msgs.some((q) => a.pals.includes(q.from)));
  const copy = decodeSave(encodeSave(w));
  assert.deepEqual(copy.player.school.at, a);
});

test("eight terms end in a paper with the department on it", () => {
  const w = yeni({}, 9), a = w.player.school;
  w.player.rpg.attr.zihin = 10;
  let said = "";
  for (let i = 0; i < 40 && a.at; i++) {
    a.at.steps = 60;
    w.player.energy = 90;
    w.player.hunger = 10;
    w.player.held = null;
    w.player.sleepUntil = 0;
    said = examAct(w, "yaz", true);
  }
  assert.equal(a.level, 3);
  assert.match(said, /Boğaziçi diploması, Tarih/);
  assert.equal(BOGAZICI[a.f.bgz - 1].id, "bgz.tarih");
});

test("the tables at the gate: one joins, meets, and every fourth evening is one of its own", () => {
  const w = yeni();
  gec(w, "sariyer");
  saatte(w, 2 * DAY + hm(18));
  const p = w.player;
  for (let i = 0; i < KULUPLER.length; i++) {
    kampusAct(w, `kl${"abcd"[i]}`);
    const heard = new Set<string>();
    for (let n = 0; n < 4; n++) {
      p.held = null;
      p.energy = 80;
      assert.ok(!kampusGrup(w, { id: "sar.kulup" })[0].actions[0].off);
      heard.add(kampusAct(w, "klg"));
      assert.equal(kampusGrup(w, { id: "sar.kulup" })[0].actions[0].off, "bugün toplandınız");
      w.tick += DAY * TPM;
    }
    assert.ok(heard.size === 4 && [...heard][3].startsWith(KULUPLER[i].gece));
    kampusAct(w, "kly");
  }
  assert.ok(SINIF.some((id) => (w.npcs.find((n) => n.id === id)?.rel.player ?? 0) > 8));
  // through the page of the place, as a hand does it
  p.held = null;
  p.sleepUntil = 0;
  assert.ok(mekanView(w, "mekan:sar.kulup").groups.some((g) => g.actions.some((a) => a.id === "kla")));
  assert.match(mekanAct(w, "mekan:sar.kulup", "kla"), /Dağcılık/);
  const o = createWorld(4, "Ada", DEFAULT_LOOK, true, { origin: "esnaf" });
  assert.equal(kampusGrup(o, { id: "sar.kulup" })[0].actions.length, 0, "a student's card is asked for");
  gec(w, "daramcik");
});

test("on the grass one gets to know a student, is with them, marries them, and they move in with their boxes", () => {
  const w = yeni({}, 23), p = w.player;
  gec(w, "sariyer");
  const n = w.npcs.find((q) => q.id === "sar.seda")!;
  p.met[n.id] = { n: 1, day: 0, facts: 0, small: -1, news: -1 };
  for (let i = 0; i < 14; i++) {
    saatte(w, (3 + i) * DAY + hm(15));
    Object.assign(n, { hidden: null, act: { type: "bench", until: 1e9 } });
    p.held = null;
    const g = kampusGrup(w, { id: "sar.orta" }).find((q) => q.title === "Çimde")!, a = g.actions.find((q) => q.label.startsWith("Seda"))!;
    assert.ok(!a.off, a.off);
    assert.match(kampusAct(w, a.id), /Seda|Köpek/);
  }
  assert.ok((n.rel.player ?? 0) >= 50);
  assert.ok(loveOptions(w, n).some((q) => q.id === "love:flirt"));
  for (let i = 0; i < 60 && p.love.flirts < 5; i++) {
    w.tick += DAY * TPM;
    n.rel.player = 60;
    loveAct(w, n, "love:flirt");
  }
  loveAct(w, n, "love:date");
  assert.deepEqual([p.love.who, p.love.stage], ["sar.seda", 2]);
  saatte(w, (dayOf(minuteOf(w)) + 1) * DAY + hm(21));
  Object.assign(n, { hidden: null, act: { type: "bench", until: 1e9 } });
  assert.ok(kampusGrup(w, { id: "sar.orta" }).some((g) => g.title === "Seda" && g.actions.some((a) => a.id === "kal" && !a.off)));
  assert.match(kampusAct(w, "kal"), /Seda/);
  assert.equal(p.sleepUntil % DAY, hm(8));
  p.held = null;
  p.sleepUntil = 0;
  gec(w, "daramcik");
  marry(w, n, minuteOf(w), 75);
  assert.equal(semtiOf(n), "daramcik");
  assert.notEqual(n.hidden, "away");
  stepMany(w, 6 * 60 * TPM);
  assert.ok(Number.isFinite(n.x));
  assert.ok(decodeSave(encodeSave(w)));
});

test("Duru's story ends in a life as well, unless somebody else is waiting", () => {
  const w = yeni();
  gec(w, "sariyer");
  const c = semtSahnesi("sar.demlik")!.choices.find((q) => q.id === "biz")!;
  assert.equal(c.end!(w, true, { f: {} } as never), "sevgili");
  assert.deepEqual([w.player.love.who, w.player.love.stage], ["sar.duru", 2]);
  w.player.love.who = "sar.seda";
  c.end!(w, true, { f: {} } as never);
  assert.equal(w.player.love.who, "sar.seda");
  gec(w, "daramcik");
});

test("three days of May there is a stage on the grass", () => {
  const w = yeni();
  gec(w, "sariyer");
  saatte(w, 30 * DAY + hm(18)); // the eighteenth of May
  const g = kampusGrup(w, { id: "sar.orta" })[0];
  assert.equal(g.title, SENLIK.baslik);
  assert.ok(SENLIK.olur.includes(kampusAct(w, "senlik")));
  saatte(w, 36 * DAY + hm(18));
  assert.notEqual(kampusGrup(w, { id: "sar.orta" })[0].title, SENLIK.baslik);
  assert.equal(enrol(w, "bgz.fizik").startsWith("Kayıt olmadı"), true);
  gec(w, "daramcik");
});
