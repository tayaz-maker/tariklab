// What one owes to others and what others owe to one (sim/family/vefa.ts): that a name under a loan costs what it says and comes off again, that a wardrobe can be had
// against six notes and goes back down the stairs, that a tea at four is at four, that whoever cannot be alone is somewhere, and is paid for, that a child who
// comes with a stone comes by the long way round and is one of the family, that a sheet of paper divides what is left to the last kuruş; and that every one of
// these can be declined for nothing.
import test from "node:test";
import assert from "node:assert/strict";
import type { Ad, Item, Npc, World } from "../core/types.ts";
import { DAY, TPM, dateOf, dayOf, dowOf, hm, minuteOf, todOf } from "../core/time.ts";
import { momentAct, momentView, quietWay } from "../sim/work/career.ts";
import { createWorld } from "../sim/create.ts";
import { ageOf as kidAge, makeKid } from "../sim/family/child.ts";
import { ageNow, kinOf } from "../sim/family/family.ts";
import { loanLimit } from "../sim/money/finance.ts";
import { estateOf, heirs, inherit, shareOf } from "../sim/family/heir.ts";
import { present } from "../sim/family/household.ts";
import { FURN } from "../sim/family/house.ts";
import { yearWhy } from "../sim/time/pass.ts";
import { decodeSave, encodeSave } from "../sim/save.ts";
import { serviceAct, serviceView } from "../sim/services.ts";
import { talkChoose, talkStart } from "../sim/player.ts";
import { eldenOptions, takasCheck, takaslik, worth } from "../sim/money/trade.ts";
import { gunNo } from "../core/genelge.ts";
import { stepMany } from "../sim/engine.ts";
import { gec } from "../sim/gecis.ts";
import { emptyYol } from "../sim/play/yol.ts";
import { semtiGetir } from "../world/areas/index.ts";
import { YUVA_TL, aday, duserMi, evNotu, imzaSans, okunan, senetAy, vefaDates, vefaLines, vefaMinute, vefaOf, yas65Grup, yas65Why, YAS65_TL, yuvaWhy } from "../sim/family/vefa.ts";
import { GOODS } from "../world/money/goods.ts";
import type { Way } from "../world/crime/nizam.ts";
import type { Sahne } from "../world/play/oyun.ts";
import { BAKIM_EV, BAKIM_TL, BAKIM_UZAK, DUSTU, GORUCU, KEFIL_GEC, KEFIL_SOR, LISE, SENET_GUN, VASIYET, YAS65, YASLAR, YUVA_ADI, YUVA_AN } from "../world/family/vefa.ts";

const EV = { x: 10.5, y: 5.5 };
const go = (w: World, m: number): void => {
  w.tick = (m - 300) * TPM;
  minuteOf(w);
};
const by = (w: World, id: string): Npc => w.npcs.find((n) => n.id === id)!;
/** An ordinary life at an ordinary hour, with nothing else going on. */
function life(day = 60, tod = hm(12), seed = 5, more: Partial<World["player"]> = {}, bio: Record<string, unknown> = {}): World {
  const w = createWorld(seed, "Ekin", undefined, true, { origin: "ogrenci", sex: "k", age: 30, ...bio }),
    p = w.player;
  if (p.opening) p.opening.at = "";
  go(w, day * DAY + tod);
  Object.assign(p, { money: 900, hunger: 20, energy: 90, held: null, sleepUntil: 0, ...EV }, more);
  p.fin.bank = 3000;
  p.stats.itibar = 45;
  p.rent.due = p.phone.plan = p.career.next = 1e12;
  p.service.st = "muaf";
  if (p.family) p.family.next = 1e12;
  for (const n of w.npcs) p.met[n.id] = { n: 1, day: 0, facts: 0, small: 0, news: 0 };
  return w;
}
const lost = (t: string): boolean => /[{}]|undefined|NaN/.test(t);
/** What is being asked, answered by the one of its ways that begins with these words. */
function answer(w: World, begin = ""): string {
  const at = w.player.career.at!,
    v = momentView(w)!;
  assert.ok(!lost(v.title + v.text + v.who.name + v.ways.map((x) => x.label).join()), `${at.id}: ${v.text} / ${v.ways.map((x) => x.label).join(" / ")}`);
  const id = begin ? v.ways.find((x) => x.label.startsWith(begin))?.id : quietWay(w);
  assert.ok(id !== undefined, `${at.id} has a way "${begin}": ${v.ways.map((x) => x.label).join(" / ")}`);
  const said = momentAct(w, id!);
  assert.ok(said.length > 8 && !lost(said), `${at.id}: ${said}`);
  w.player.held = null;
  w.player.sleepUntil = 0;
  return said;
}
const asked = (w: World): string => w.player.career.at?.id.split(":").slice(1).join(":") ?? "";
/** Lets time go by, minute by minute, until something is asked; or until a day. */
function until(w: World, stop: number): string {
  for (let m = minuteOf(w) + 1; m <= stop; m++) {
    go(w, m);
    vefaMinute(w, m);
    if (w.player.career.at) return asked(w);
  }
  return "";
}
/** Puts a question there as the game would. */
const put = (w: World, id: string): void => void (w.player.career.at = { k: "dis", id: `vefa:${id}`, m: minuteOf(w), what: "vefa", step: 0, score: 1 });

test("everything that is asked can be declined: the first way needs no luck, costs nothing and says something", () => {
  const all: Sahne[] = [...KEFIL_SOR, KEFIL_GEC, ...SENET_GUN, ...Object.values(GORUCU), DUSTU, ...BAKIM_EV, ...BAKIM_UZAK, ...Object.values(YUVA_AN), ...Object.values(YASLAR), LISE],
    keys = new Set("mslinyetauvckjHph".split(""));
  for (const s of all) {
    assert.ok(s.ways.length >= 2 && s.t.length > 40, s.id);
    assert.ok(s.ways.some((q: Way) => !q[1] && !/\bp-/.test(q[3])), `${s.id} can be gone through without luck and without money`);
    for (const [label, check, ok, fx, no] of s.ways as Way[]) {
      assert.ok(label.length <= 44, `${s.id}: "${label}" fits on a button`);
      assert.ok(ok.length > 12 && !/—/.test(ok + s.t + (no ?? "")), `${s.id}: ${label}`);
      assert.equal(!!check, !!no, `${s.id}: ${label} has a word for both ends of a die, or none`);
      for (const w of fx.split(" ").filter(Boolean)) if (!w.startsWith("!")) assert.ok(keys.has(w[0]) && Number.isFinite(Number(w.slice(1))), `${s.id}: ${w}`);
    }
  }
  assert.equal(new Set([...BAKIM_EV, ...BAKIM_UZAK].map((s) => s.id)).size, BAKIM_EV.length + BAKIM_UZAK.length);
  for (const l of Object.values(YUVA_ADI)) assert.equal(new Set(l).size, l.length);
});

test("a name under somebody else's loan: twelve months of it, and then it is crossed out; or the bank takes what it is owed", () => {
  const w = life(),
    p = w.player,
    n = by(w, "elif");
  Object.assign(n, { money: 300, hidden: null });
  n.rel.player = 40;
  put(w, `kefil:elif:0`);
  answer(w, "İmzala");
  const k = vefaOf(w).kefil!;
  assert.ok(k.sum >= 2000 && k.sum <= 6000 && k.kalan === 12 && k.ay * 12 > k.sum, JSON.stringify(k));
  assert.equal(n.money, 300 + k.sum, "whoever asked has it");
  assert.ok(vefaLines(w).some(([a]) => a === "Kefilsin"));
  // a year in which it is mostly paid; when it is not, it says so and the player is asked
  const rec = p.fin.sicil;
  let gec = 0;
  for (let i = 0; i < 40 && p.vefa!.kefil; i++) {
    n.money = 900;
    if (until(w, minuteOf(w) + 12 * DAY) === "gec") {
      gec++;
      answer(w, "Taksidi sen yatır");
    } else if (p.career.at) answer(w);
  }
  assert.equal(p.vefa!.kefil, null);
  assert.equal(p.done.kefil, 1);
  assert.ok(p.fin.sicil > rec - 1 && p.phone.msgs.some((q) => q.from === "elif" && /Bitti\. Son taksit/.test(q.text)), `${gec} times late`);
  // and somebody who does not pay twice running: the bank has the number of whoever has signed
  const w2 = life(60, hm(9, 50), 9),
    b = by(w2, "elif");
  b.money = 0;
  vefaOf(w2).kefil = { id: "elif", sum: 3000, ay: 270, kalan: 6, next: 60 * DAY + hm(10), gec: 1 };
  let d = 60;
  // a day on which they do not
  while (d < 400) {
    const q = vefaOf(w2).kefil!;
    q.next = d * DAY + hm(10);
    go(w2, d * DAY + hm(10));
    vefaMinute(w2, minuteOf(w2));
    if (q.gec === 0 && q.kalan < 5 - 0 && w2.player.fin.bank < 3000) break;
    w2.player.career.at = null;
    q.gec = 1;
    q.kalan = 6;
    d++;
  }
  assert.ok(Math.abs(w2.player.fin.bank - (3000 - 270 * 2.2)) < 0.02, "two instalments and what the letter costs");
  assert.ok(w2.player.phone.msgs.some((q) => q.from === "banka" && /tahsil/.test(q.text)));
});

test("somebody signs for one: more than a record of one's own would get, and they are the first to be rung", () => {
  const w = life(63, hm(11)), // a weekday, and the bank is open
    p = w.player,
    n = by(w, "riza");
  assert.ok(dowOf(minuteOf(w)) < 5);
  n.rel.player = 80;
  Object.assign(n, { hidden: null });
  p.fin.sicil = 18;
  assert.equal(loanLimit(w), 0, "with such a record one is shown the door");
  const why = (): string => serviceView(w, "banka").groups.flatMap((g) => g.actions).map((a) => a.id).join();
  assert.match(why(), /kefil:riza/);
  assert.ok(imzaSans(w, n) > 0.5 && imzaSans(w, n) < 0.95);
  let said = "";
  for (let i = 0; i < 12 && !p.vefa?.kefilim; i++) {
    said = serviceAct(w, "banka", "kefil:riza", 0);
    assert.ok(!lost(said), said);
    if (!p.vefa?.kefilim) p.vefa!.f["ks:riza"] = -99;
  }
  assert.equal(p.vefa!.kefilim!.id, "riza");
  assert.ok(loanLimit(w) > 1500, "with a second name on it there is a loan after all");
  const rich = life();
  rich.player.fin.sicil = 70;
  const alone = loanLimit(rich);
  vefaOf(rich).kefilim = { id: "riza", m: 0 };
  assert.ok(loanLimit(rich) >= alone * 1.45, "and a good one gets half as much again");
  // one does not pay; they do
  p.fin.loan = { principal: 2000, rate: 0.0139, months: 12, paid: 0, instalment: 182, missed: 1, nextDue: minuteOf(w) + 40 * DAY } as unknown as World["player"]["fin"]["loan"];
  go(w, 64 * DAY + hm(10));
  vefaMinute(w, minuteOf(w));
  assert.equal(p.fin.loan!.missed, 0);
  assert.equal(p.fin.loan!.paid, 1);
  assert.ok(p.phone.ious.some((q) => q.who === "riza" && q.v === -182), "and now it is owed to them");
  assert.ok((n.rel.player ?? 0) < 62);
  assert.ok(p.phone.msgs.some((q) => q.from === "riza" && /Banka seni değil beni/.test(q.text)));
  p.fin.loan = null;
  go(w, 65 * DAY + hm(10));
  vefaMinute(w, minuteOf(w));
  assert.equal(p.vefa!.kefilim, null, "when it is paid off nobody is signed for any more");
});

test("a wardrobe against six notes: it is brought, it is paid with twelve in a hundred more, and it can go back down the stairs", () => {
  const w = life(63, hm(11)),
    p = w.player;
  p.money = 20;
  p.fin.bank = 30;
  const view = serviceView(w, "mobilya"),
    g = view.groups.find((q) => /Senetle/.test(q.title))!;
  assert.ok(g && g.actions.length >= 4, "whoever cannot pay for it is who it is for");
  const id = g.actions.find((a) => !a.off)!.id,
    k = id.split(":")[1];
  const said = serviceAct(w, "mobilya", id, 0);
  assert.match(said, /Altı senet/);
  const s = p.vefa!.senet[0];
  assert.ok(s.kalan === 6 && s.ay === senetAy(FURN[k]?.price ?? 0) && s.ay * 6 >= (FURN[k]?.price ?? 0) * 1.12 - 6, JSON.stringify(s));
  assert.ok(p.money === 20 && p.fin.bank === 30, "nothing today");
  assert.ok(p.house.orders.some((o) => o.k === k));
  assert.ok(vefaDates(w).some((q) => q.title === "Senet günü"));
  assert.equal(Math.round(estateOf(w).debts.find((q) => q.id === "senet")!.v), s.ay * 6);
  // six months of it
  p.fin.bank = 5000;
  let n = 0;
  for (let i = 0; i < 60 && p.vefa!.senet.length; i++) {
    const q = until(w, minuteOf(w) + 5 * DAY);
    if (!q) continue;
    if (q.startsWith("senet:")) {
      const had = p.fin.bank + p.money;
      answer(w, q.endsWith(":0") ? "Öde, senedi yırt" : "Hemen yatır");
      assert.ok(Math.abs(had - p.fin.bank - p.money - s.ay) < 0.02, "a note is what is written on it");
      n++;
    } else answer(w);
  }
  assert.equal(n, 6);
  assert.equal(p.done.senet, 1);
  assert.ok(p.phone.msgs.some((q) => q.from === "mobilya" && /Son senedi yırttın/.test(q.text)));
  // and somebody who says "next week" for ever
  const w2 = life(63, hm(11), 6),
    p2 = w2.player;
  const big = Object.keys(FURN).find((q) => FURN[q].price >= 280)!;
  p2.house.items.push({ id: 900, k: big, x: 0, y: 0, r: 0 } as unknown as World["player"]["house"]["items"][number]);
  vefaOf(w2).senet.push({ id: 1, k: big, ad: FURN[big].name, ay: 90, kalan: 5, next: 63 * DAY + hm(11), gec: 0 });
  p2.money = p2.fin.bank = 0;
  const rec = p2.fin.sicil;
  let weeks = 0;
  for (let i = 0; i < 30 && p2.vefa!.senet.length; i++) {
    const q = until(w2, minuteOf(w2) + 8 * DAY);
    if (q.startsWith("senet:")) {
      weeks++;
      answer(w2, "\"Haftaya");
    } else if (q) answer(w2);
  }
  assert.ok(weeks >= 2 && weeks <= 4, `${weeks} weeks of next week`);
  assert.equal(p2.vefa!.senet.length, 0);
  assert.ok(!p2.house.items.some((i) => i.k === big), "it went out through the door it came in by");
  assert.ok(p2.fin.sicil < rec);
});

test("an afternoon that is nobody's idea: a Thursday, at four, three cups long, and a number at the end of it", () => {
  const w = life(63, hm(17)),
    p = w.player,
    a = aday(w)!;
  assert.ok(a && Math.abs(a.age - 30) <= 14);
  by(w, "muzeyyen").rel.player = 30;
  put(w, `cay:davet:${a.id}:muzeyyen`);
  answer(w, "\"Gelirim\"");
  const c = p.vefa!.cay!;
  assert.ok(dowOf(c.m) === 3 && todOf(c.m) === hm(16) && c.m > minuteOf(w), "a chance has a day and an hour");
  assert.ok(vefaDates(w).some((q) => q.m === c.m) && yearWhy(w), "and no year is let go by before it");
  const had = by(w, a.id).rel.player ?? 0;
  p.phone.who = p.phone.who.filter((q) => q !== a.id);
  const met: string[] = [];
  for (let q = until(w, c.m + 5); q; q = asked(w)) {
    met.push(q.split(":")[1]);
    answer(w, q.startsWith("cay:zil") ? "\"Bir daha" : "");
  }
  assert.deepEqual(met, ["cay", "tuz", "zil"]);
  assert.ok(p.phone.who.includes(a.id) && (by(w, a.id).rel.player ?? 0) > had + 8, "whoever sat there can be rung now");
  assert.equal(p.vefa!.cay, null);
  // nobody comes: it is remembered at the fountain, and that is all
  const w2 = life(63, hm(17), 7),
    a2 = aday(w2)!;
  put(w2, `cay:davet:${a2.id}:muzeyyen`);
  answer(w2, "\"Gelirim\"");
  w2.player.held = "uyku" as World["player"]["held"];
  const four = w2.player.vefa!.cay!.m;
  for (let m = four; m <= four + 40; m++) {
    go(w2, m);
    vefaMinute(w2, m);
  }
  assert.equal(w2.player.vefa!.cay, null);
  assert.ok(w2.player.phone.msgs.some((q) => q.from === "muzeyyen" && /çay soğudu/.test(q.text)));
});

test("somebody of one's own who falls: old before it happens, somewhere to be afterwards, and what that costs on the third", () => {
  const w = life(400, hm(12)),
    p = w.player,
    f = p.family!,
    mum = kinOf(f, "anne");
  Object.assign(mum, { alive: true, age: 74 - Math.floor(400 / 365), sag: 60, rel: 60 });
  assert.equal(ageNow(w, mum), 74);
  const often = (age: number, sag: number): number => {
    const k = { ...mum, age: age - 1, sag };
    let n = 0;
    for (let d = 0; d < 20000; d++) if (duserMi({ ...w, seed: w.seed } as World, k, d)) n++;
    return (n / 20000) * 365;
  };
  assert.equal(often(60, 40), 0, "nobody falls at sixty");
  assert.ok(often(68, 70) > 0.1 && often(68, 70) < 0.5, `${often(68, 70)} a year at sixty-eight`);
  assert.ok(often(82, 40) > often(68, 70) * 2, "and the older and the frailer the likelier");
  for (const [begin, how] of [["\"Yanıma gelsin\"", "ev"], ["Evinde bir bakıcı bul", "bakici"], ["Bir huzurevi bul", "yurt"]] as const) {
    const v = life(400, hm(12)),
      q = v.player;
    Object.assign(kinOf(q.family!, "anne"), { alive: true, age: 73, sag: 60, rel: 60 });
    vefaOf(v).bakim = { id: "anne", how: "", m: minuteOf(v), next: 1e12, had: [] };
    put(v, "dustu");
    assert.ok(momentView(v)!.text.includes("Annen düşmüş"));
    answer(v, begin);
    assert.equal(q.vefa!.bakim!.how, how);
    assert.equal(present(v).includes("anne"), how === "ev", "whoever moves in is at home");
    q.vefa!.bakim!.next = 1e12;
    // the next third of a month
    let m = minuteOf(v);
    while (dateOf(m).d !== 3 || todOf(m) !== hm(9, 20)) m += 1;
    q.fin.bank = 8000;
    q.money = 0;
    go(v, m);
    vefaMinute(v, m);
    assert.equal(Math.round(8000 - q.fin.bank), BAKIM_TL[how], how);
    assert.ok(vefaLines(v).some(([a]) => a === "Annen"));
    if (how !== "ev") {
      // two months nobody has paid for: she comes with her case
      q.fin.bank = q.money = 0;
      for (let i = 0; i < 2; i++) {
        do m += 10;
        while (dateOf(m).d !== 3 || todOf(m) !== hm(9, 20));
        go(v, m);
        vefaMinute(v, m);
      }
      assert.equal(q.vefa!.bakim!.how, "ev");
    }
  }
  // what comes up while she is there, every one of them, and that it changes something
  vefaOf(w).bakim = { id: "anne", how: "ev", m: minuteOf(w), next: 1e12, had: [] };
  for (const s of BAKIM_EV) {
    const was = JSON.stringify([mum.rel, mum.sag, p.stats, p.energy, p.money]);
    p.career.at = null;
    p.held = null;
    put(w, `bakim:${s.id}`);
    answer(w);
    assert.notEqual(JSON.stringify([mum.rel, mum.sag, p.stats, p.energy, p.money]), was, s.id);
  }
  // it comes up by itself, about once a month, and never while somebody is in hospital
  const w3 = life(400, hm(12), 8);
  Object.assign(kinOf(w3.player.family!, "anne"), { alive: true, age: 73, sag: 60 });
  vefaOf(w3).bakim = { id: "anne", how: "ev", m: minuteOf(w3), next: minuteOf(w3) + 3 * DAY, had: [] };
  w3.player.fin.bank = 9000;
  const seen: string[] = [];
  for (let i = 0; i < 260; i++) {
    const q = until(w3, minuteOf(w3) + DAY);
    if (!q) continue;
    if (q.startsWith("bakim:")) seen.push(q);
    answer(w3);
  }
  assert.ok(seen.length >= 6 && seen.length <= 13 && new Set(seen).size >= Math.min(8, seen.length), seen.join());
  // and it is over when it is over
  kinOf(w3.player.family!, "anne").alive = false;
  const m = (dayOf(minuteOf(w3)) + 1) * DAY + hm(7);
  go(w3, m);
  vefaMinute(w3, m);
  assert.equal(w3.player.vefa!.bakim, null);
  assert.ok(w3.toast && /odasını topladın/.test(w3.toast.text));
});

test("a child who comes with a bag and a stone: a form, a visit, a Saturday, a telephone, a room with small chairs, a door; and a year later a judge", () => {
  const w = life(63, hm(11), 5, {}, { age: 33 }),
    p = w.player;
  p.fin.bank = 20000;
  p.inv.erzak = 4;
  p.stats.moral = 60;
  for (const k of ["yatak", "koltuk", "masa", "hali", "lamba"]) if (FURN[k]) p.house.items.push({ id: 900 + p.house.items.length, k, x: p.house.items.length, y: 1, r: 0 } as unknown as World["player"]["house"]["items"][number]);
  assert.equal(yuvaWhy(w), "");
  assert.ok(evNotu(w).n >= 5, JSON.stringify(evNotu(w)));
  assert.match(serviceAct(w, "muhtar", "yuva", 0), /on dört sayfa/);
  assert.equal(yuvaWhy(w), "başvurun sürüyor");
  const met: string[] = [];
  for (let i = 0; i < 60 && (p.vefa!.yuva?.st ?? 0) < 6; i++) {
    Object.assign(p, EV, { held: null });
    const q = until(w, minuteOf(w) + 6 * DAY);
    if (!q) continue;
    if (q.startsWith("yuva:")) met.push(q.split(":")[1]);
    answer(w, q === "yuva:telefon" ? "\"Ne zaman" : "");
  }
  assert.deepEqual(met, ["ziyaret", "kurs", "telefon", "tanis", "geldi"]);
  const k = p.love.kids[0];
  assert.ok(k && k.f.yuva && !k.f.evlat && kidAge(k, minuteOf(w)) >= 4 && kidAge(k, minuteOf(w)) < 10, `${k?.name}, ${kidAge(k, minuteOf(w))}`);
  assert.ok([...YUVA_ADI.k, ...YUVA_ADI.e].includes(k.name) && k.rel >= 40, String(k.rel));
  assert.equal(p.done.yuva, 1);
  // what is paid towards it on the fifth
  let m = minuteOf(w);
  while (dateOf(m).d !== 5 || todOf(m) !== hm(9, 30)) m++;
  const had = p.fin.bank;
  go(w, m);
  vefaMinute(w, m);
  assert.equal(Math.round((p.fin.bank - had) * 100) / 100, YUVA_TL);
  // not an heir before somebody has said so
  p.love.kids.push(Object.assign(makeKid(w, minuteOf(w) - 12 * 365 * DAY, "", "Rüya"), { next: 1e12 }));
  assert.deepEqual(heirs(w).map((q) => q.name.split(" ")[0]), ["Rüya"]);
  k.rel = 70;
  go(w, p.vefa!.yuva!.next);
  assert.equal(until(w, minuteOf(w) + 9 * DAY), "yuva:karar");
  answer(w);
  assert.ok(k.f.evlat && p.vefa!.yuva === null && p.done.evlat === 1);
  assert.equal(heirs(w).length, 2);
});

test("nobody gives a child to an empty fridge; and a door that stays shut three times is an answer too", () => {
  const w = life(63, hm(11), 5, {}, { age: 33 }),
    p = w.player;
  p.fin.bank = 20000;
  for (const [set, back, why] of [
    [() => (p.law.sabika = 1), () => (p.law.sabika = 0), /sabıka/],
    [() => (p.rent.owed = 1), () => (p.rent.owed = 0), /borç/],
    [() => (p.fin.bank = 100), () => (p.fin.bank = 20000), /gelir/],
  ] as const) {
    set();
    assert.match(yuvaWhy(w), why);
    assert.match(serviceAct(w, "muhtar", "yuva", 0), /Olmadı/);
    back();
  }
  serviceAct(w, "muhtar", "yuva", 0);
  p.inv.erzak = 0;
  p.house.dirt = 90;
  p.stats.moral = 20;
  p.stats.itibar = 10;
  if (p.mutfak) p.mutfak.dolap = [];
  assert.equal(until(w, minuteOf(w) + 15 * DAY), "yuva:ziyaret");
  answer(w, "Evi olduğu gibi göster");
  assert.equal(p.vefa!.yuva, null);
  assert.match(yuvaWhy(w), /gününden sonra/, "in half a year it can be asked again");
  const w2 = life(63, hm(11), 6, {}, { age: 33 });
  w2.player.fin.bank = 20000;
  serviceAct(w2, "muhtar", "yuva", 0);
  Object.assign(w2.player, { x: 60.5, y: 18.5 });
  for (let i = 0; i < 40 && w2.player.vefa!.yuva; i++) if (until(w2, minuteOf(w2) + DAY)) answer(w2);
  assert.equal(w2.player.vefa!.yuva, null);
  assert.ok(w2.player.phone.msgs.some((q) => q.from === "muhtar" && /kapı üç kere açılmadı/.test(q.text)));
});

test("a sheet of paper: half may be given to one of them, the rest is all of theirs; the animal goes where it says; the last line is read out", () => {
  const w = life(63, hm(11), 5, {}, { age: 60 }),
    p = w.player,
    m = minuteOf(w);
  p.fin.bank = 90000;
  p.love.kids = ["Ece", "Kaan", "Lale"].map((n, i) => Object.assign(makeKid(w, m - (30 + i) * 365 * DAY, "", n), { next: 1e12, care: "", rel: 80 }));
  const e = estateOf(w),
    same = shareOf(w, "satilsin", e, false, 1);
  assert.match(serviceAct(w, "muhtar", "vasiyet:yaz", 0), /en zor kelime/);
  assert.deepEqual(shareOf(w, "satilsin", e, false, 1), same, "a sheet with nothing on it changes nothing");
  assert.match(serviceAct(w, "muhtar", "vasiyet:ev:1", 0), /numara verdi/);
  const parts = [0, 1, 2].map((i) => shareOf(w, "satilsin", e, false, i).part);
  assert.ok(Math.abs(parts.reduce((s, q) => s + q, 0) - 1) < 0.001, `${parts}: nothing is lost and nothing is made`);
  assert.ok(parts[1] > 0.66 && Math.abs(parts[0] - 1 / 6) < 0.001, `${parts}: half of an equal part cannot be taken away`);
  assert.equal(p.love.kids[0].rel, 74, "whoever is left out has heard of it");
  assert.match(serviceAct(w, "muhtar", "vasiyet:ev:1", 0), /Zaten öyle/);
  assert.match(serviceAct(w, "muhtar", "vasiyet:soz:2", 0), /numara verdi/);
  assert.ok(okunan(w).includes(VASIYET.satir[2]));
  by(w, "elif").rel.player = 60;
  p.mah = { ...(p.mah ?? ({} as NonNullable<typeof p.mah>)), kedi: { n: "Pati", g: 0, m, ac: 0, rel: 60, next: 1e12 } } as unknown as typeof p.mah;
  assert.match(serviceAct(w, "muhtar", "vasiyet:can:elif", 0), /numara verdi/);
  assert.equal(p.vefa!.kagit!.can, "elif");
  w.over = { why: "yas", m } as unknown as World["over"];
  const rel = by(w, "elif").rel.player ?? 0,
    feed = w.feed.length;
  inherit(w, 1, "satilsin");
  const news = w.feed.slice(Math.max(0, feed - 30)).map((q) => q.text).join("\n");
  assert.ok(news.includes(VASIYET.satir[2].replace(/^"|"$/g, "")), news);
  assert.match(news, /mamayı da minderi de aldı/);
  assert.ok(!lost(news) && typeof rel === "number");
});

test("the birthdays that end in a nought: each once, on its day; and nobody is asked about one that was years ago", () => {
  for (const [age, id] of [[29, "yas:30"], [39, "yas:40"], [44, "yas:45"], [49, "yas:50"], [59, "yas:60"], [27, "lise:28"], [37, "lise:38"]] as const) {
    const w = life(10, hm(11, 50), 5, {}, { age });
    vefaOf(w).f.yas = age;
    w.player.love.stage = 0;
    w.player.love.exes = w.npcs.map((n) => n.id); // nobody to be introduced to
    for (const n of w.npcs) n.rel.player = 0;
    for (const k of w.player.family!.kin) k.yok = true; // and nobody who could fall
    let got = "",
      at = 0;
    for (let i = 0; i < 90 && !got; i++) {
      const q = until(w, minuteOf(w) + 5 * DAY);
      if (q) [got, at] = [q, minuteOf(w)];
    }
    assert.equal(got, id);
    assert.ok(dayOf(at) >= 300 && dayOf(at) < 372, `on the day: ${dayOf(at)}`);
    const v = momentView(w)!;
    assert.ok(!lost(v.text), v.text);
    answer(w);
    assert.equal(until(w, minuteOf(w) + 60 * DAY), "");
  }
  const old = life(4000, hm(11, 50), 5, {}, { age: 30 });
  assert.equal(old.player.vefa?.f.yas, undefined);
  old.player.love.exes = old.npcs.map((n) => n.id);
  for (const n of old.npcs) n.rel.player = 0;
  for (const k of old.player.family!.kin) k.yok = true;
  assert.equal(until(old, minuteOf(old) + 3 * DAY), "", "a life from before all this is not asked about its past");
});

test("a year that is only told of keeps its word; and what has been promised holds a year up", () => {
  const w = life(63, hm(9)),
    p = w.player;
  p.fin.bank = 60000;
  const v = vefaOf(w);
  v.kefil = { id: "elif", sum: 3000, ay: 270, kalan: 8, next: 70 * DAY + hm(10), gec: 0 };
  v.senet.push({ id: 1, k: "koltuk", ad: "Koltuk", ay: 90, kalan: 5, next: 66 * DAY + hm(11), gec: 0 });
  v.bakim = { id: "anne", how: "bakici", m: 0, next: 1e12, had: [] };
  Object.assign(kinOf(p.family!, "anne"), { alive: true, age: 74, sag: 60 });
  w.paper = { until: 440 * DAY } as unknown as World["paper"];
  for (let d = 63; d < 430; d++) for (const t of [hm(7), hm(9, 20), hm(10), hm(11), hm(12)]) {
    go(w, d * DAY + t);
    vefaMinute(w, d * DAY + t);
    assert.equal(p.career.at, null);
  }
  assert.equal(p.vefa!.kefil, null);
  assert.equal(p.vefa!.senet.length, 0);
  const paid = 60000 - p.fin.bank - p.money + 900;
  assert.ok(paid > 90 * 5 + BAKIM_TL.bakici * 11 && paid < 90 * 5 + BAKIM_TL.bakici * 14, `${paid} in a year`);
});

test("two things change hands without money: near enough in worth, once for each notice, and never what is hot or promised", () => {
  const w = life(63, hm(15)),
    p = w.player,
    n = by(w, "burak"),
    m = minuteOf(w),
    a: Ad = { id: p.elden.next++, k: "gitar", who: "burak", ask: 150, cond: 60, told: 75, flaw: false, why: 0, since: m, until: m + 3 * DAY, bak: 0, paz: false, seen: true };
  p.elden.ads = [a];
  p.elden.items = [];
  Object.assign(n, { hidden: null, x: 22.5, y: 14.5, path: [], pi: 0, goal: null, act: { type: "idle", until: m + 60 } });
  Object.assign(p, { x: 23.3, y: 14.5, seat: null });
  assert.ok(talkStart(w, "burak"));
  w.convo!.ad = a.id;
  const has = (): boolean => eldenOptions(w, n).some((o) => o.id.startsWith("elden:tak:"));
  assert.ok(!has(), "with empty hands there is nothing to swap");
  const mine: Item = { id: p.elden.next++, k: "bisiklet", paid: 90, cond: 60, flaw: false, known: true, fixed: false, ask: 0, since: m };
  p.elden.items.push(mine);
  // the nearer in worth the less has to be said; a present and a joke are neither
  const seen = new Map<number, number[]>();
  for (const k of Object.keys(GOODS)) for (const cond of [100, 80, 60, 40, 20]) {
    Object.assign(mine, { k, cond });
    const v = worth(k, cond, false) / a.ask,
      q = takaslik(w, a);
    assert.equal(!!q, !GOODS[k].big && k !== "gitar" && v >= 0.7 && v <= 1.6, `${k} at ${cond}`);
    if (q) seen.set(takasCheck(w, a, q).diff, [...(seen.get(takasCheck(w, a, q).diff) ?? []), v]);
  }
  assert.deepEqual([...seen.keys()].sort(), [3, 4, 6]);
  assert.ok(Math.min(...seen.get(3)!) > Math.max(...seen.get(4)!) && Math.min(...seen.get(4)!) > Math.max(...seen.get(6)!));
  const [k, cond] = Object.keys(GOODS).flatMap((q) => [100, 80, 60].map((c) => [q, c] as const)).find(([q, c]) => !GOODS[q].big && q !== "gitar" && Math.abs(worth(q, c, false) / a.ask - 1.05) < 0.1)!;
  Object.assign(mine, { k, cond });
  assert.ok(has());
  mine.hot = "nuri";
  assert.ok(!has());
  delete mine.hot;
  mine.deal = { who: "elif", price: 90, m } as unknown as Item["deal"];
  assert.ok(!has());
  delete mine.deal;
  const had = p.money + p.fin.bank;
  let done = 0;
  for (let i = 0; i < 40 && !done; i++) {
    a.tak = false;
    w.convo!.ad = a.id;
    w.convo!.opts = eldenOptions(w, n);
    talkChoose(w, w.convo!.opts.find((o) => o.id.startsWith("elden:tak:"))!.id);
    if (p.elden.items.some((q) => q.k === "gitar")) done = 1;
    else assert.ok(a.tak && !has(), "asked once");
  }
  assert.ok(done && !p.elden.items.includes(mine) && !p.elden.ads.includes(a));
  assert.equal(p.money + p.fin.bank, had);
  assert.equal(p.done.takas, 1);
});

test("what is owed is in the save, an old life opens without any of it, and the same seed gives the same", () => {
  const w = life(63, hm(12));
  vefaOf(w).kefil = { id: "elif", sum: 3000, ay: 270, kalan: 8, next: 70 * DAY + hm(10), gec: 0 };
  vefaOf(w).sira.push({ id: "yas:30", until: 90 });
  const back = decodeSave(encodeSave(w));
  assert.deepEqual(back.player.vefa, w.player.vefa);
  const old = life(63, hm(12));
  delete old.player.vefa;
  const o = decodeSave(encodeSave(old));
  assert.equal(o.player.vefa, undefined);
  for (let i = 0; i < 3 * DAY; i++) {
    const m = minuteOf(o) + 1;
    go(o, m);
    vefaMinute(o, m);
    if (o.player.career.at) answer(o);
  }
  const run = (): string => {
    const x = life(63, hm(12), 21);
    for (const n of x.npcs) n.rel.player = 50;
    const l: string[] = [];
    for (let i = 0; i < 60; i++) {
      const q = until(x, minuteOf(x) + 5 * DAY);
      if (!q) continue;
      l.push(`${q}@${minuteOf(x)}`);
      l.push(answer(x));
    }
    return l.join("|");
  };
  const a = run();
  assert.equal(run(), a);
  assert.ok(a.length > 200, a);
});

test("whoever is sixty-five and has nothing coming in fills in a form: two people look at the refrigerator, and there is something every month, until there is something else", () => {
  const w = life(400, hm(12), 5, { money: 100 }, { age: 66 }),
    p = w.player;
  p.fin.bank = 400;
  p.career.job = null;
  const group = (): ReturnType<typeof yas65Grup>[number] | undefined => serviceView(w, "muhtar").groups.find((g) => g.title === YAS65.grup);
  assert.ok(group() && !group()!.actions[0].off);
  // not for whoever is younger, has a pension, a wage, a house or something put by
  const no = (more: () => void, back: () => void): void => {
    more();
    assert.ok(yas65Why(w) !== "", yas65Why(w));
    back();
    assert.equal(yas65Why(w), "");
  };
  no(() => void (p.career.pension = 1300), () => void (p.career.pension = 0));
  no(() => void (p.fin.bank = 9000), () => void (p.fin.bank = 400));
  no(() => void p.props.push({ id: "daire1", kind: "daire", label: "x", base: 1, paid: 1, let: false, cond: 80 }), () => void p.props.pop());
  assert.deepEqual(yas65Grup(life(60)), []);
  assert.ok(!lost(serviceAct(w, "muhtar", "yas65", 0)));
  assert.ok(group()!.actions[0].off);
  const day = dayOf(minuteOf(w));
  let last = p.fin.bank;
  const paid: number[] = [];
  for (let d = 1; d <= 130; d++) {
    go(w, (day + d) * DAY + hm(10));
    vefaMinute(w, minuteOf(w));
    if (p.fin.bank > last) paid.push(d);
    last = p.fin.bank;
  }
  assert.deepEqual(paid, [21, 51, 81, 111]);
  assert.equal(Math.round(p.fin.bank), 400 + 4 * YAS65_TL);
  // work is found, or a child sees to it: it stops, and says so
  p.career.pension = 1300;
  for (let d = 131; d <= 170; d++) {
    go(w, (day + d) * DAY + hm(10));
    vefaMinute(w, minuteOf(w));
  }
  assert.equal(Math.round(p.fin.bank), 400 + 4 * YAS65_TL);
  assert.ok(p.phone.msgs.some((q) => q.text === YAS65.bitti) && !p.vefa!.f.yas65);
  // asked for by whoever has something: two people come, and go again
  const q = life(400, hm(12), 5, { money: 100 }, { age: 66 });
  q.player.fin.bank = 400;
  serviceAct(q, "muhtar", "yas65", 0);
  q.player.fin.bank = 20000;
  go(q, 421 * DAY + hm(10));
  vefaMinute(q, minuteOf(q));
  assert.ok(!q.player.vefa!.f.yas65 && !lost(q.player.phone.msgs.at(-1)!.text) && q.player.fin.bank === 20000);
});

test("whoever has moved away is not let off: a note falls due, a passport comes, the great days are heard of", async () => {
  await semtiGetir("kadikoy");
  const w = life(60, hm(9)), p = w.player, v = vefaOf(w);
  p.home.semt = "kadikoy";
  gec(w, "kadikoy");
  p.fin.bank = 5000;
  v.senet.push({ id: 1, k: "koltuk", ad: "Koltuk", ay: 90, kalan: 5, next: 61 * DAY + hm(11), gec: 0 });
  (p.yol ??= emptyYol()).bas = { k: "pasaport", m: 61 * DAY, ok: 1 };
  const soruldu = new Set<string>();
  for (let i = 0; i < 3 * 1440 && dayOf(minuteOf(w)) < 63; i++) {
    stepMany(w, TPM);
    if (p.career.at?.k === "dis") {
      soruldu.add(p.career.at.id.split(":").slice(0, 2).join(":"));
      momentAct(w, quietWay(w));
    }
    Object.assign(p, { energy: 90, hunger: 20 });
  }
  assert.equal(w.place, "kadikoy");
  assert.ok((p.yol!.pas ?? 0) > minuteOf(w), "the passport");
  assert.ok([...soruldu].some((k) => k.startsWith("vefa:senet")) || v.senet[0].next > 63 * DAY, `the note: ${[...soruldu]}`);
  // the day on which every door had a paper on it
  go(w, gunNo("2020-03-16") * DAY + hm(20, 55));
  stepMany(w, 10 * TPM);
  assert.ok(p.donem?.gor.kapandi && w.feed.some((q) => /kâğıt asıldı/.test(q.text)));
});
