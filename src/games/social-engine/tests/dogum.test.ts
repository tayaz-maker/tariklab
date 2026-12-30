// Born in Poland (sim/time/dogum.ts): where such a life wakes, who knocks, what it aims at, who rings; and what it needs to be let into Turkey, to stay, to
// work and to become a citizen there (sim/street/gurbet.ts).
import test from "node:test";
import assert from "node:assert/strict";
import { DAY, START_MIN, TPM, dateText, dateOfDay, dayOf, dowOf, hm, minuteOf } from "../core/time.ts";
import { tl } from "../core/money.ts";
import { zlotyde } from "../core/para.ts";
import { createWorld, DEFAULT_LOOK, type Start } from "../sim/create.ts";
import { stepMany } from "../sim/engine.ts";
import { gec } from "../sim/gecis.ts";
import { canStandAt } from "../sim/movement.ts";
import { findTarget } from "../sim/reach.ts";
import { decodeSave, encodeSave } from "../sim/save.ts";
import { talkChoose, talkStart } from "../sim/player.ts";
import { serviceAct, serviceView } from "../sim/services.ts";
import { openingLead, openingStart } from "../sim/time/opening.ts";
import { GOALS, bolumler, goalMet, hedefler, nextGoal } from "../sim/time/goals.ts";
import { leadOf } from "../sim/time/guide.ts";
import { dogumSemti, plKader } from "../sim/time/dogum.ts";
import { familyMinute, inviteWhy, tripWhy } from "../sim/family/family.ts";
import { inherit } from "../sim/family/heir.ts";
import { makeKid } from "../sim/family/child.ts";
import { loveAct } from "../sim/family/life.ts";
import { planOf } from "../sim/family/wedding.ts";
import { hire, lacks, momentAct, momentView } from "../sim/work/career.ts";
import { donemTl } from "../sim/work/school.ts";
import { sghde } from "../sim/work/sgh.ts";
import { daireAct, daireMinute, daireView } from "../sim/street/daire.ts";
import { evizeGrup, gurbetMinute } from "../sim/street/gurbet.ts";
import { ucakAct, ucakView } from "../sim/street/ucus.ts";
import { gectin, hakki, kalisSatiri, sinirWhy, sonGun, yurdu } from "../sim/street/sinir.ts";
import { bilinen, dilAdi, lehceAct, lehceView, seviye } from "../sim/street/lehce.ts";
import { calisabilir, kontratEngeli, plEvde } from "../sim/money/varsova.ts";
import { basvur, basvurular, belgeler, hizmetAdi } from "../sim/money/evatandas.ts";
import { evSemti, ulkesi } from "../sim/yer.ts";
import { kayitOf, semtiGetir } from "../world/areas/index.ts";
import { SPOTS, buildingById, homeOfTier, homeSpots, isOpen, roomAt, venueAt } from "../world/district.ts";
import { AKRABA, ADLAR, KOKLER, RINGS_PL, TOWNS_PL, YERLI_ARAMA } from "../world/family/pl.ts";
import { RINGS } from "../world/family/kin.ts";
import { ORIGINS } from "../world/people.ts";
import { ACILIS } from "../world/time/acilis.ts";
import { GURBET, NIKAH } from "../world/street/gurbet.ts";
import { POSTS, postOf } from "../world/work/jobs.ts";
import { SGH } from "../world/work/schools.ts";

type W = ReturnType<typeof createWorld>;
await semtiGetir("mokotow");
await semtiGetir("srodmiescie");
const saatte = (w: W, m: number): number => ((w.tick = (m - START_MIN) * TPM), Object.assign(w.player, { held: null, sleepUntil: 0, energy: 90, hunger: 10 }), minuteOf(w));
const gun = (y: number, mo: number, d: number): number => { let g = 0; while (((q) => q.y !== y || q.mo !== mo || q.d !== d)(dateOfDay(g))) g++; return g; };
const mesai = (g: number): number => { while (dowOf(g * DAY) > 4) g++; return g; };
const dogdu = (kok = "pl.lodz", seed = 9, start: Start = {}): W => createWorld(seed, "Hania", DEFAULT_LOOK, true, { kok, age: 27, sex: "e", faith: "hristiyan", ...start });
const mesaj = (w: W): string => w.player.phone.msgs.at(-1)?.text ?? "";
/** In Daramcık with money and a Polish passport. */
function daramcikta(seed = 9, g = 30): W {
  const w = dogdu("pl.lodz", seed), p = w.player;
  saatte(w, mesai(g) * DAY + hm(10, 30));
  p.money = 3000;
  p.fin.bank = 60000;
  p.yol!.pas = 9000 * DAY;
  p.ucus!.evize = minuteOf(w) + 170 * DAY;
  gectin(w, "tr", minuteOf(w));
  gec(w, "daramcik");
  return w;
}

test("every past of Poland is one of Turkey's underneath, and wakes in Warsaw with its own money, people and papers", () => {
  assert.equal(new Set(KOKLER.map((k) => k.id)).size, KOKLER.length);
  for (const k of KOKLER) {
    assert.ok(ORIGINS.some((o) => o.id === k.gibi), k.id);
    const w = dogdu(k.id), p = w.player;
    assert.deepEqual([yurdu(w), p.bio.kok, p.bio.origin, evSemti(w), w.place], ["pl", k.id, k.gibi, dogumSemti(k.id), dogumSemti(k.id)]);
    assert.ok(plEvde(w) && ulkesi(evSemti(w)) === "pl");
    assert.equal(venueAt(p.x, p.y)?.id, homeOfTier(0), "beside the bed, in the room that is rented");
    assert.match(tl(p.money), /zł$/);
    assert.ok(Math.abs(p.money * zlotyde(minuteOf(w)) - k.money) < 2, tl(p.money));
    assert.ok(p.home.rent > 0 && p.money > p.home.rent * 0.55, `${k.id}: a room that can be paid somehow`);
    assert.equal(p.service.st, "muaf");
    assert.ok(p.school.level >= 1);
    assert.ok(TOWNS_PL.some((t) => t.id === p.family!.town));
    for (const q of p.family!.kin) assert.ok([...AKRABA.anne, ...AKRABA.baba, ...AKRABA.e, ...AKRABA.k].includes(q.name as never), q.name);
    assert.ok(w.npcs.some((n) => n.id === p.phone.who[0] && n.area === evSemti(w)), "the landlady's number, not Şükran's");
    assert.ok(!w.feed.some((q) => /Daramcık/.test(q.text)));
    const s = decodeSave(encodeSave(w))!;
    assert.deepEqual([s.player.ucus, s.player.bio, s.player.home], [p.ucus, p.bio, p.home]);
  }
  assert.ok(sghde(dogdu("pl.sgh")) && donemTl(dogdu("pl.sgh"), SGH) === 0, "a citizen pays nothing for it");
  assert.ok(seviye(dogdu("pl.polonezkoy")) === "A1" && seviye(dogdu()) === "");
  for (let i = 0; i < 50; i++) assert.notEqual(plKader(i / 50), "pl.sgh");
  for (const l of Object.values(ADLAR)) assert.equal(new Set(l).size, l.length);
  // and nothing of it touches a life begun in Daramcık
  const d = createWorld(9, "Ada", DEFAULT_LOOK, true, { origin: "tasra" });
  assert.deepEqual([yurdu(d), d.place, d.player.bio.kok, d.player.ucus], ["tr", undefined, undefined, undefined]);
  assert.equal(hedefler(d), GOALS);
});

test("the first morning: a knock, a jar, a plate and a word", () => {
  for (const kok of ["pl.lodz", "pl.sgh"]) for (const pick of ["tutar", "sure", "ters"]) for (const soru of ["sagol", "kim"]) {
    const w = dogdu(kok), p = w.player, a = ACILIS[evSemti(w)];
    openingStart(w);
    assert.equal(openingLead(w)!.id, a.kapi);
    assert.ok(leadOf(w), "the card says so");
    for (let i = 0; i < 90 && !w.convo; i++) stepMany(w, TPM);
    assert.equal(w.convo?.npc, a.kapi, `${kok}: she comes to the door`);
    assert.ok(!/[{}]/.test(w.convo!.text) && w.convo!.text.includes("zł"));
    const para = p.rent.due;
    talkChoose(w, `acilis:${pick}`);
    assert.ok(w.convo!.text.length > 40);
    assert.ok(p.rent.due >= para);
    talkChoose(w, "bye");
    assert.equal(!!p.errand, pick !== "ters");
    assert.equal(openingLead(w)!.id, a.bar);
    // over the counter of the milk bar
    saatte(w, hm(9, 30));
    const n = w.npcs.find((q) => q.id === a.bar)!;
    Object.assign(n, { hidden: null });
    Object.assign(p, { x: n.x + 0.8, y: n.y });
    talkStart(w, a.bar);
    if (p.errand) {
      assert.equal(w.convo!.text, a.bekler);
      const cep = p.money;
      talkChoose(w, "give");
      assert.ok(p.money > cep, "paid for the way");
    }
    assert.equal(w.convo!.text, a.tabak);
    talkChoose(w, `acilis:${soru}`);
    assert.equal(w.convo!.text, a[soru as "kim"]);
    assert.equal(p.opening!.at, "");
    assert.ok(p.done.ate && p.hunger < 10 && w.npcs.some((q) => q.id === a.dert));
  }
});

test("its aims lead through Warsaw and then over the border; those of Daramcık stay as they were", () => {
  const w = dogdu(), l = hedefler(w);
  assert.equal(new Set(l.map((g) => g.id)).size, l.length);
  assert.deepEqual([...new Set(l.map((g) => g.chapter))], bolumler(w));
  for (const g of l) assert.ok(!/Şükran|Karabatak(?! Çay)|Rıhtım|Sahaf|Kaptan|\{|undefined/.test(g.text(w)), g.text(w));
  assert.equal(nextGoal(w)!.id, "out");
  assert.ok(!goalMet(w, l.find((g) => g.id === "plucus")!));
  assert.ok(goalMet(daramcikta(), l.find((g) => g.id === "plucus")!));
  // and the card points at what is on this map, never at a street in another country
  const v = dogdu(), p = v.player, ev = evSemti(v), oteki = ev === "mokotow" ? "srodmiescie" : "mokotow", yerler = { ev: 0, kapi: 0 };
  p.money = 400;
  p.inv.erzak = 1;
  if (p.opening) p.opening.at = "";
  for (const semt of [ev, oteki]) {
    if (semt !== ev) gec(v, oteki);
    for (const g of l) delete p.done[`g:${g.id}`];
    for (const g of l) {
      for (const m of [hm(10), hm(22)]) {
        saatte(v, 3 * DAY + m);
        const q = leadOf(v, g.id);
        if (q?.id !== g.id) continue;
        assert.ok(!q.chapter.includes("Daramcık"), `${semt} ${g.id}: ${q.chapter}`);
        if (!q.at) continue;
        assert.ok(q.at[0] >= 0 && q.at[1] >= 0, `${semt} ${g.id}: ${q.at}`);
        yerler[q.svc === "kapi" ? "kapi" : "ev"]++;
        if (q.svc === "kapi") assert.ok(semt !== ev && q.chapter.endsWith(kayitOf(ev)!.ad), q.chapter);
      }
      p.done[`g:${g.id}`] = 1;
    }
  }
  assert.ok(yerler.ev > 12 && yerler.kapi >= 2, JSON.stringify(yerler));
});

test("who rings from Poland rings about carp and jars; and everything they say can be answered", () => {
  const w = dogdu(), p = w.player, gordum = new Set<string>();
  assert.equal(RINGS.filter((r) => YERLI_ARAMA.has(r.id)).length, YERLI_ARAMA.size);
  for (const r of [...RINGS_PL, ...RINGS.filter((q) => !YERLI_ARAMA.has(q.id))]) for (const [i, way] of r.ways.entries()) {
    p.money = 5000;
    p.career.at = { k: "aile", id: "ara", m: minuteOf(w), what: r.id };
    const v = momentView(w)!;
    assert.ok(!/[{}]|undefined/.test(v.text + v.ways.map((q) => q.label).join()), v.text);
    assert.ok(!/İstanbul|köyden|halay/i.test(v.text), v.text);
    assert.ok(v.ways[i], way[0]);
    const said = momentAct(w, v.ways[i].id);
    assert.ok(said && !/[{}]|undefined/.test(said), said);
    assert.ok(!/otobüs/i.test(said), said);
    gordum.add(r.id);
    Object.assign(p, { held: null, sleepUntil: 0 });
    p.family!.visit = null;
    p.career.at = null;
  }
  assert.ok(gordum.size > 30);
  // the evening before the feast it is not the sugar feast
  const x = dogdu("pl.memur", 4), ara = (g: number): string => { x.player.career.at = null; familyMinute(x, saatte(x, g * DAY + hm(17))); familyMinute(x, saatte(x, g * DAY + hm(17, 5))); return (x.player.career.at as { what?: string } | null)?.what ?? ""; };
  x.player.family!.next = 1e9;
  assert.equal(ara(gun(2017, 6, 24)), "", "Ramazan is somebody else's");
  assert.equal(ara(gun(2017, 12, 23)), "swieta");
  assert.equal(ara(gun(2018, 3, 31)), "swieta");
});

test("a passport from the door next to the office; a visa from the telephone until March 2020, and then none", () => {
  const w = dogdu(), p = w.player;
  saatte(w, mesai(22) * DAY + hm(11));
  assert.equal(sinirWhy(w, "pl", "tr", minuteOf(w)), "pasaportun yok");
  const v = daireView(w);
  assert.equal(v.groups.length, 1);
  assert.equal(v.groups[0].title, GURBET.daire.baslik);
  assert.match(daireAct(w, "plpas"), /otuz gün/i);
  assert.equal(p.held, "semt");
  gurbetMinute(w, saatte(w, (dayOf(minuteOf(w)) + 31) * DAY + hm(11)));
  assert.ok(p.yol!.pas > minuteOf(w) + 3600 * DAY);
  assert.match(mesaj(w), /Kartal/);
  assert.equal(((saatte(w, mesai(dayOf(minuteOf(w))) * DAY + hm(11))), daireView(w).groups[0].actions[0].off), "geçerli");
  // to Istanbul
  assert.equal(sinirWhy(w, "pl", "tr", minuteOf(w)), GURBET.evizeYok);
  p.money = 5000;
  assert.ok(ucakView(w).groups.some((g) => g.title === "E-vize"));
  assert.match(ucakAct(w, "uv:evize"), /lale/);
  assert.equal(sinirWhy(w, "pl", "tr", minuteOf(w)), "");
  assert.deepEqual(evizeGrup(w), []);
  gectin(w, "tr", minuteOf(w));
  const g = dayOf(minuteOf(w));
  assert.equal(hakki(w, "tr")!.ad, "E-vize");
  assert.equal(sonGun(w, g), g + 89, "ninety days, the first one counted");
  assert.equal(kalisSatiri(w)!.son, "90 gün");
  assert.equal(sinirWhy(w, "tr", "pl", minuteOf(w)), "", "home is always open");
  const y = dogdu();
  y.player.yol!.pas = 1e9;
  saatte(y, gun(2020, 3, 1) * DAY + hm(11));
  assert.equal(sinirWhy(y, "pl", "tr", minuteOf(y)), GURBET.evizeYok);
  saatte(y, gun(2020, 3, 2) * DAY + hm(11));
  assert.equal(sinirWhy(y, "pl", "tr", minuteOf(y)), "");
  assert.equal(hakki(y, "tr")!.ad, "Vizesiz giriş");
  assert.deepEqual(evizeGrup(y), []);
});

test("in Turkey a home, then a permit, then work; and in five years a passport", () => {
  const w = daramcikta(), p = w.player;
  assert.equal(hizmetAdi(w), "e-Obywatel");
  assert.ok(!belgeler(w).some((q) => q.id === "askerlik"));
  assert.ok(!basvurular(w).some((q) => q.id === "yardim" || q.id === "komur"));
  assert.match(tl(100), /^₺/);
  assert.match(basvurular(w).find((q) => q.id === "ikamet:tr.kisa")!.off!, /ister/);
  // the contract comes first there
  assert.equal(kontratEngeli(w, "daramcik"), "");
  assert.match(serviceAct(w, "emlak", "tasin:1:daramcik", 0), /senin/);
  assert.ok(!plEvde(w) && evSemti(w) === "daramcik");
  assert.match(basvur(w, "ikamet:sigorta"), /Poliçe/);
  assert.equal(basvurular(w).find((q) => q.id === "ikamet:tr.kisa")!.off, undefined);
  assert.match(basvur(w, "ikamet:tr.kisa"), /Müracaat belgen/);
  daireMinute(w, saatte(w, p.ucus!.basvuru!.m + DAY - (p.ucus!.basvuru!.m % DAY) + hm(11)));
  assert.equal(p.ucus!.izin!.id, "tr.kisa");
  assert.equal(hakki(w, "tr")!.tur, "izin");
  // it is no permit to work
  assert.ok(!calisabilir(w, minuteOf(w), "tr") && calisabilir(w, minuteOf(w), "pl"));
  const post = POSTS.find((q) => q.small && !q.rungs[0].need && !q.rungs[0].school)!;
  p.career.at = { k: "gorusme", id: post.id, m: minuteOf(w), step: 3, rung: 0, score: 9 } as unknown as typeof p.career.at;
  const v = momentView(w)!;
  assert.deepEqual(v.ways.map((q) => q.id), ["mektup", "elden", "yok"]);
  assert.match(momentAct(w, "mektup"), /Çalışma izni/);
  assert.equal(basvurular(w).find((q) => q.id === "ikamet:tr.is")!.off, undefined);
  basvur(w, "ikamet:tr.is");
  daireMinute(w, saatte(w, p.ucus!.basvuru!.m + DAY - (p.ucus!.basvuru!.m % DAY) + hm(11)));
  assert.equal(p.ucus!.izin!.id, "tr.is");
  assert.ok(calisabilir(w, minuteOf(w), "tr"));
  hire(w, postOf(post.id), 0, false);
  p.career.exp[post.way] = 900;
  Object.keys(p.rpg.attr).forEach((k) => ((p.rpg.attr as Record<string, number>)[k] = 9));
  assert.match(lacks(w, postOf(post.id), 1)!, /A1 Türkçe/);
  // five years of it, and the language
  const g = dayOf(minuteOf(w));
  p.ucus!.gecmis = [["tr.kisa", g - 5 * 365 - 10, g + 600]];
  p.dil = { k: "3".repeat(90), g: 0, b1: true };
  assert.equal(basvurular(w).find((q) => q.id === "ikamet:tr.yurttas")!.off, undefined, basvurular(w).find((q) => q.id === "ikamet:tr.yurttas")!.off);
  basvur(w, "ikamet:tr.yurttas");
  p.ucus!.gecmis = [["tr.kisa", g - 5 * 365 - 10, g + 900]];
  daireMinute(w, saatte(w, p.ucus!.basvuru!.m + DAY - (p.ucus!.basvuru!.m % DAY) + hm(11)));
  assert.equal(p.ucus!.cifte, "tr");
  assert.match(mesaj(w), /Türkiye Cumhuriyeti vatandaşısın.*Yirmi ikisini/);
  assert.equal(p.service.st, "yapti");
  assert.deepEqual(basvurular(w).filter((q) => q.id.startsWith("ikamet")), []);
});

test("Turkish is learnt out of the same words, the other way round", () => {
  const w = dogdu(), p = w.player;
  assert.equal(dilAdi(w), "Türkçe");
  assert.equal(lehceView(w).title, "Türkçe");
  lehceAct(w, "ders");
  const v = lehceView(w);
  assert.ok(!v.lines.some((q) => q.join().includes("Lehçe")) && !/Lehçe/.test(v.sub));
  const s = p.dil!.d!;
  const said = lehceAct(w, `cevap:${s.o.indexOf(s.l[0])}`);
  assert.ok(!/tak|nie\./.test(said.split(" ")[0]));
  p.dil = { k: "3".repeat(14) + "2", g: -1 };
  assert.equal(bilinen(w), 14);
});

test("six weeks of it, minute by minute, in either quarter; nobody from Daramcık has anything to do with it", () => {
  for (const [kok, seed] of [["pl.lodz", 5], ["pl.sgh", 6]] as [string, number][]) {
    const w = dogdu(kok, seed), p = w.player;
    openingStart(w);
    p.routine.on = true;
    for (let i = 0; i < 42 * 24 && !w.over; i++) stepMany(w, TPM * 60);
    assert.ok(!w.over);
    assert.equal(p.home.semt, dogumSemti(kok));
    for (const q of p.phone.msgs) assert.ok(!["sukran", "muhtar"].includes(q.from) && !/Daramcık Belediyesi|Şükran/.test(q.text), `${q.from}: ${q.text}`);
    for (const id of ["emlak", "hayat"]) assert.ok(serviceView(w, id).title);
  }
});

test("whoever is away from home is brought to their own door, never over a border", () => {
  // from a ward in Warsaw: a guest stays on that side
  const w = createWorld(12, "Ada", DEFAULT_LOOK, true, { origin: "tasra" }), p = w.player;
  p.done["semt:srodmiescie"] = 1;
  gec(w, "srodmiescie");
  saatte(w, 20 * DAY + hm(11));
  Object.assign(p, { held: "hastane", sleepUntil: minuteOf(w) + 2 });
  stepMany(w, 4 * TPM);
  assert.deepEqual([w.place, p.held], ["srodmiescie", null]);
  assert.ok(isOpen(Math.floor(p.x), Math.floor(p.y)));
  // whoever lives there wakes before their own house, from the next quarter as well
  const v = dogdu(), q = v.player, [ox, oy] = buildingById(homeOfTier(0)).door!.out;
  for (const [yer, held] of [["srodmiescie", "memleket"], ["mokotow", "hastane"], ["mokotow", "uzak"]] as const) {
    if (v.place !== yer) gec(v, yer);
    saatte(v, dayOf(minuteOf(v)) * DAY + DAY + hm(11));
    Object.assign(q, { held, sleepUntil: minuteOf(v) + 2, x: 60, y: 11 });
    stepMany(v, 4 * TPM);
    assert.deepEqual([v.place, q.held], ["srodmiescie", null], held);
    assert.ok(Math.hypot(q.x - ox - 0.5, q.y - oy - 0.5) < 1.5, `${held}: ${q.x},${q.y}`);
  }
  // and nobody takes a coach over it: neither to them, nor they to one
  const u = daramcikta();
  assert.match(tripWhy(u), /sınır/);
  assert.equal(inviteWhy(u), "", "they come to where one lives, and that is still Warsaw");
  u.player.home = { ...u.player.home, semt: undefined, tier: 1 };
  assert.match(inviteWhy(u), /sınır/);
  u.player.career.at = { k: "aile", id: "ara", m: minuteOf(u), what: "mantar" };
  assert.ok(!momentView(u)!.ways.some((x) => /^Git/.test(x.label)));
});

test("married on the top floor: a ring, a paper, a month, a yes", () => {
  const w = dogdu(), p = w.player, n = w.npcs.find((q) => q.area === "srodmiescie" && q.age >= 24 && q.age < 45)!;
  saatte(w, mesai(5) * DAY + hm(11));
  p.fin.bank = 9000;
  p.stats.itibar = 40;
  n.rel.player = 90;
  Object.assign(p.love, { who: n.id, stage: 2, since: 0 });
  assert.equal(loveAct(w, n, "love:propose"), NIKAH.yuzukSoz);
  assert.match(daireAct(w, "nk:yuzuk"), /Kutuya/);
  assert.equal(loveAct(w, n, "love:propose"), NIKAH.soz);
  assert.equal(planOf(w), null, "nobody is asked for over coffee");
  const notice = daireAct(w, "nk:beyan");
  assert.match(notice, /İki imza/);
  const gun = p.ucus!.nikah!;
  assert.equal(dayOf(gun) - dayOf(minuteOf(w)), 31);
  assert.ok(notice.includes(dateText(gun, false) + " itibarıyla"), notice);
  const wait = daireAct(w, "nk:evet");
  assert.match(wait, /gününden sonra/);
  assert.ok(wait.includes(dateText(gun - DAY, false) + " gününden sonra"), wait);
  saatte(w, mesai(dayOf(gun)) * DAY + hm(11));
  const once = p.family!.kin[0].rel;
  assert.match(daireAct(w, "nk:evet"), /evlisiniz/);
  assert.equal(p.love.stage, 4);
  assert.ok(p.family!.kin[0].rel > once && n.home === homeOfTier(0));
  assert.deepEqual(daireView(w).groups.filter((g) => g.title === NIKAH.baslik), []);
  stepMany(w, 60 * TPM);
  assert.ok(w.toast?.text.includes(n.title) && w.toast.text.includes("evlisiniz"), w.toast?.text);
});

test("whoever takes over takes the country with it, and wakes at home", () => {
  const w = dogdu("pl.memur", 7, { age: 60 }), p = w.player;
  p.bio.age = 60;
  p.ucus!.cifte = "tr";
  const k = makeKid(w, -24 * 365 * DAY, "srd.halina", "Iga");
  Object.assign(k, { next: 1e9, care: "", rel: 80 });
  Object.assign(k.f, { yol: 2, okudu: 1 });
  p.love.kids = [k];
  gec(w, "mokotow");
  saatte(w, 40 * DAY + hm(11));
  w.over = "x";
  inherit(w, 0, "ret");
  const q = w.player;
  assert.deepEqual([q.name, q.ucus?.yurt, q.ucus?.cifte, q.bio.kok], ["Iga", "pl", "tr", "pl.memur"]);
  assert.deepEqual([w.place, evSemti(w), q.home.tier], ["srodmiescie", "srodmiescie", 0]);
  assert.equal(venueAt(q.x, q.y)?.id, homeOfTier(0));
  for (const x of q.family!.kin) assert.ok(x.name);
  assert.ok(TOWNS_PL.some((t) => t.id === q.family!.town));
  assert.ok(decodeSave(encodeSave(w)));
});

test("the first button of a life in Warsaw is never the bed", () => {
  for (const kok of KOKLER) {
    const w = dogdu(kok.id), p = w.player, bed = SPOTS[homeSpots(homeOfTier(0)).bed];
    assert.equal(findTarget(w), null, `${kok.id}: ${findTarget(w)?.label}`);
    assert.ok(canStandAt(p.x, p.y), kok.id);
    assert.equal(venueAt(p.x, p.y)?.id, homeOfTier(0), "at home");
    assert.equal(roomAt(Math.floor(p.x), Math.floor(p.y)), roomAt(Math.floor(bed.x), Math.floor(bed.y)), "in the room with the bed");
    assert.ok(Math.hypot(p.x - bed.x, p.y - bed.y) < 4, "still within a few steps of it");
  }
});
