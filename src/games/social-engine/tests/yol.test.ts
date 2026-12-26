// A journey (sim/play/yol.ts): that every place is where it says it is and asks for the paper it asks for, that what is paid at a border and for a stamp is what
// was paid that year, that a ticket is a promise with an hour on it, that whoever is gone is gone (for a wage, a cat, a court, whoever waits with a
// glass of tea) and comes back with whoever went along, and that a card arrives after one has.
import test from "node:test";
import assert from "node:assert/strict";
import type { Npc, World } from "../core/types.ts";
import { DAY, TPM, dateOf, dayOf, dowOf, hm, minuteOf, todOf } from "../core/time.ts";
import { levelIn, monthNo } from "../core/prices.ts";
import { agenda } from "../sim/time/agenda.ts";
import { momentAct, momentView } from "../sim/work/career.ts";
import { createWorld } from "../sim/create.ts";
import { disMinute } from "../sim/play/dis.ts";
import { step } from "../sim/engine.ts";
import { huyOf } from "../sim/body/habit.ts";
import { sokOf } from "../sim/people/olay.ts";
import { ATTRS } from "../sim/rpg.ts";
import { serviceAct, serviceView } from "../sim/services.ts";
import { NUFUSTA, YOL_LABEL, acentePress, cikisHarci, donus, emptyYol, gelirMi, hesap, kalkis, neredesin, pasaportYeri, vizeAvro, vizeSans, yerOf, yerWhy, yolCall, yolLines, yolMinute, yolNow, yolOf, yolOver } from "../sim/play/yol.ts";
import type { Way } from "../world/crime/nizam.ts";
import { ANAHTAR, DONUS, KART_SAHNE, SAATI, YERLER, YOLDA } from "../world/play/yol.ts";

const at = (day: number, tod: number): number => day * DAY + tod;
function life(seed = 5, m = at(50, hm(11))): World {
  const w = createWorld(seed, "Deniz", undefined, true, {}),
    p = w.player;
  if (p.opening) p.opening.at = "";
  w.tick = (m - 300) * TPM;
  w.weather = { kind: "clear", from: 0, to: 0 };
  Object.assign(p, { money: 4000, hunger: 10, energy: 90, x: 119.2, y: 10 });
  p.fin.bank = 4000;
  p.rent.due = p.phone.plan = p.career.next = 1e12;
  p.service.st = "yapti";
  if (p.family) p.family.next = 1e12;
  if (p.nizam) p.nizam.adam.next = p.nizam.rica.next = 1e12;
  huyOf(w).f.ilk = 1e9;
  sokOf(w).next = 1e6;
  for (const n of w.npcs) n.hidden = n.hidden === "away" ? null : n.hidden;
  return w;
}
const go = (w: World, m: number): void => void (w.tick = (m - 300) * TPM),
  npc = (w: World, id: string): Npc => w.npcs.find((n) => n.id === id)!,
  asked = (w: World): ((id: string, what: string, own?: boolean) => void) => (id, what, own = false) => void (w.player.career.at = { k: "dis", id, m: minuteOf(w), what, step: 0, ...(own ? { score: 1 } : {}) }),
  no = (id: string): number => YERLER.findIndex((y) => y.id === id) + 1,
  onDay = (y: number, mo: number, d: number): number => {
    for (let k = 0; ; k++) {
      const q = dateOf(k * DAY + 720);
      if (q.y === y && q.mo === mo && q.d === d) return k;
    }
  };
/** A ticket, by the counter's own buttons. */
function book(w: World, id: string, who = ""): void {
  const p = w.player;
  acentePress(w, `sec:${no(id)}`);
  if (who) {
    // round and round until it is their turn, as with a thumb
    for (let i = 0; i < 6; i++) {
      const line = serviceView(w, "acente").groups.find((g) => g.title === yerOf(id)!.ad)?.lines?.find((l) => l[0] === "Kiminle");
      if (line?.[1].includes(npc(w, who).title)) break;
      acentePress(w, "kim");
    }
  }
  acentePress(w, "kes");
  assert.equal(p.yol!.soz?.yer, id, w.toast?.text);
}
/** From the door to the door: the key goes to whoever is first, everything that comes up is answered with the first way. */
function away(w: World, key = 0): { ids: string[]; back: number } {
  const p = w.player,
    ask = asked(w),
    s = p.yol!.soz!,
    ids: string[] = [];
  go(w, s.m - 5);
  assert.ok(yolNow(w));
  ask("yol:anahtar", "yol", true);
  const v = momentView(w)!;
  momentAct(w, key < 0 ? v.ways.at(-1)!.id : v.ways[key].id);
  assert.ok(p.held === "uzak" && p.yol!.at && !p.yol!.soz);
  const until = p.sleepUntil;
  for (let m = minuteOf(w) + 1; m < until; m++) {
    go(w, m);
    yolMinute(w, m, ask);
    if (p.career.at) {
      ids.push(p.career.at.id);
      // by day, or at the very hour its own words name
      const at = SAATI[ids.at(-1)!.slice(4)];
      assert.ok(at === undefined ? todOf(m) >= hm(9) && todOf(m) < hm(22, 30) : todOf(m) === at, `${ids.at(-1)}: ${todOf(m)}`);
      const q = momentView(w)!;
      assert.ok(q.text.length > 20 && !/[{}]|undefined/.test(q.text + q.ways.map((z) => z.label).join()), q.text);
      const said = momentAct(w, q.ways[0].id);
      assert.ok(said.length > 10 && !/[{}]|undefined|NaN/.test(said), said);
    }
  }
  go(w, until);
  Object.assign(p, { held: null, sleepUntil: 0 });
  return { ids, back: until };
}

test("fourteen places: each with a paper that is asked for, a month in which it is any good, and something that happens there", () => {
  assert.equal(YERLER.length, 14);
  assert.equal(new Set(YERLER.map((y) => y.id)).size, 14);
  for (const tur of ["kacamak", "tatil", "yurtdisi"] as const) assert.ok(YERLER.filter((y) => y.tur === tur).length >= 4, tur);
  for (const y of YERLER) {
    assert.ok(y.sahne.length >= 2 && y.gece >= 2 && y.gece <= 8 && (y.tur === "kacamak") === (y.gece === 2), y.id);
    assert.ok((y.otobus || y.ucak) && y.gun > 40, `${y.id}: there is a way there`);
    assert.equal(!!y.belge, y.tur === "yurtdisi", y.id);
    assert.match(y.de, /'?[dt][ae]$|[dt][ae]$/, y.de);
    for (const t of [y.not, y.kart]) assert.match(t, /[.!?…"]$/, `${y.id}: ${t}`);
  }
  // what is known: Georgia by identity card, Bosnia with a passport and without a visa, Greece and Italy with one
  assert.deepEqual(["batum", "saraybosna", "selanik", "roma"].map((id) => yerOf(id)!.belge), ["kimlik", "pasaport", "vize", "vize"]);
});

test("whatever names an hour in its words comes at that hour", () => {
  const all = [...YERLER.flatMap((y) => y.sahne), ...YOLDA];
  for (const id of Object.keys(SAATI)) assert.ok(all.some((q) => q.id === id), id);
  for (const q of all) if (/sabah (beş|altı)|akşam (bütün|yemeği|şovu)|gün batımı|kahvaltı(da| )|gece ova|öğleden sonra üç|"?yedide/i.test(q.t.replace("Pansiyonun avlusunda kahvaltı.", "kahvaltıda"))) assert.ok(q.id in SAATI, `${q.id}: ${q.t}`);
});

test("every moment of a journey can be answered by anybody, and says how it goes wrong", () => {
  const letters = "amprsthnioeybluzx";
  for (const s of [...YERLER.flatMap((y) => y.sahne), ...YOLDA]) {
    assert.ok(s.ways.length >= 2 && s.ways.length <= 4, s.id);
    assert.ok(s.ways.some((q: Way) => !q[1]), `${s.id}: a way without dice`);
    for (const [label, check, ok, fx, no2, nofx] of s.ways) {
      assert.ok(label.length <= 60, `${s.id}: ${label}`);
      assert.equal(!!check, no2 !== undefined, `${s.id}: ${label}`);
      if (check) assert.ok(ATTRS.includes(check[0] as (typeof ATTRS)[number]) && check[1] >= 3 && check[1] <= 7, `${s.id}: ${check}`);
      for (const t of [s.t, ok, ...(no2 ? [no2] : [])]) assert.match(t, /[.!?…"]$/, `${s.id}: ${t.slice(-40)}`);
      for (const q of [fx, ...(nofx ? [nofx] : [])].join(" ").split(" ").filter(Boolean)) assert.ok(q.startsWith("!") || (letters.includes(q[0]) && Number.isFinite(Number(q.slice(1)))), `${s.id}: ${q}`);
    }
  }
  assert.equal(new Set([...YERLER.flatMap((y) => y.sahne), ...YOLDA].map((s) => s.id)).size, YERLER.flatMap((y) => y.sahne).length + YOLDA.length, "no two of a name");
});

test("a border costs what it cost that year, and so does a stamp", () => {
  for (const [y, mo, d, lira] of [[2017, 6, 1, 15], [2019, 7, 31, 15], [2019, 8, 1, 50], [2022, 3, 18, 150], [2024, 8, 12, 500], [2025, 2, 1, 710], [2025, 9, 9, 1000], [2026, 6, 1, 1250], [2027, 1, 5, 1598]] as const) {
    const m = at(onDay(y, mo, d), 720);
    // what is said on the page is the sum times what a lira has become
    assert.ok(Math.abs(cikisHarci(m) * levelIn(monthNo(m)) - lira) < 0.6, `${y}-${mo}-${d}: ${cikisHarci(m) * levelIn(monthNo(m))}`);
  }
  assert.deepEqual([[2017, 6, 1], [2020, 2, 1], [2020, 2, 2], [2024, 6, 10], [2024, 6, 11]].map(([y, mo, d]) => vizeAvro(at(onDay(y, mo, d), 720))), [60, 60, 80, 80, 90]);
});

test("a booklet: at the police until the spring of 2018, at the registry from then on; a week; not for whoever owes the army or a court", () => {
  assert.equal(NUFUSTA, "2018-04-02");
  assert.deepEqual([pasaportYeri(at(onDay(2018, 4, 1), 720)), pasaportYeri(at(onDay(2018, 4, 2), 720))], ["karakol", "muhtar"]);
  const w = life(5, at(50, hm(11))),
    p = w.player,
    has = (id: string): boolean => serviceView(w, id).groups.some((g) => g.title === "Pasaport");
  assert.ok(has("karakol") && !has("muhtar"));
  const had = p.money + p.fin.bank;
  assert.ok(dowOf(minuteOf(w)) < 5, "a weekday");
  serviceAct(w, "karakol", "pas:10", 0);
  assert.ok(p.yol!.bas?.k === "pasaport" && had - (p.money + p.fin.bank) > 600);
  const due = p.yol!.bas!.m;
  for (let m = minuteOf(w) - (minuteOf(w) % 5) + 5; m < due + DAY; m += 5) {
    go(w, m);
    yolMinute(w, m, asked(w));
  }
  assert.ok(p.yol!.pas > minuteOf(w) + 9 * 365 * DAY && !p.yol!.bas && p.done.pasaport === 1);
  const after = life(5, at(onDay(2018, 6, 5), hm(11)));
  assert.ok(serviceView(after, "muhtar").groups.some((g) => g.title === "Pasaport") && !serviceView(after, "karakol").groups.some((g) => g.title === "Pasaport"));
  for (const [set, said] of [[(q: World): void => void (q.player.service.st = "kacak"), /askerlik şubesi/], [(q: World): void => void (q.player.law.trial = minuteOf(q) + 30 * DAY), /yasağınız var/]] as const) {
    const q = life(6);
    set(q);
    assert.match(serviceAct(q, "karakol", "pas:1", 0), said);
    assert.ok(!q.player.yol?.bas);
    assert.notEqual(yerWhy(q, yerOf("batum")!, minuteOf(q) + 2 * DAY), "", "and not out of the country with an identity card either");
    assert.equal(yerWhy(q, yerOf("agva")!, minuteOf(q) + 2 * DAY), "", "but to a river");
  }
});

test("a stamp: a post, some money, somebody to come back to and having come back before are what it is given for", () => {
  const w = life(5),
    p = w.player,
    poor = vizeSans(Object.assign(life(5), {}));
  p.yol = { ...emptyYol(), pas: 1e9 };
  assert.ok(poor > 0.3 && poor < 0.75, String(poor));
  p.yol.f.schengen = 2;
  p.home.prop = true as never;
  assert.ok(vizeSans(w) > poor + 0.15);
  p.law.sabika = 3;
  assert.ok(vizeSans(w) < poor, "a record is read by others as well");
  p.law.sabika = 0;
  // asked for, waited for, given for longer to whoever has kept to it; or refused, and then not for a while
  const got: number[] = [];
  let refused = 0;
  for (let s = 1; s <= 30; s++) {
    const q = life(s),
      y = yolOf(q);
    Object.assign(y, { pas: 1e9 });
    if (s % 2) y.f.schengen = 2;
    assert.ok(serviceView(q, "acente").groups.some((g) => /Vize/.test(g.title)));
    acentePress(q, "vize");
    assert.equal(y.bas?.k, "vize");
    const due = y.bas!.m;
    for (let m = minuteOf(q) - (minuteOf(q) % 5) + 5; m < due + DAY; m += 5) {
      go(q, m);
      yolMinute(q, m, asked(q));
    }
    if (y.vize > minuteOf(q)) got.push((y.vize - due) / DAY);
    else {
      refused++;
      assert.ok(serviceView(q, "acente").groups.find((g) => /Vize/.test(g.title))!.actions[0].off, "not again at once");
    }
  }
  assert.ok(got.length > 12 && refused >= 1, `${got.length} given, ${refused} refused`);
  assert.ok(Math.max(...got) > 300 && Math.min(...got) < 70, JSON.stringify(got.map(Math.round)));
});

test("a ticket is a promise with an hour on it: a Saturday for two days, two mornings from now for a week; it stands in the diary, and can be given back", () => {
  const w = life(5),
    p = w.player;
  assert.equal(dowOf(kalkis(w, yerOf("agva")!)), 5);
  assert.equal(todOf(kalkis(w, yerOf("agva")!)), hm(8));
  assert.equal(dayOf(kalkis(w, yerOf("kas")!)), dayOf(minuteOf(w)) + 2);
  assert.equal(dowOf(donus(yerOf("agva")!, kalkis(w, yerOf("agva")!))), 6, "and back on Sunday");
  const had = p.money + p.fin.bank;
  book(w, "agva");
  const s = p.yol!.soz!;
  assert.ok(Math.abs(had - (p.money + p.fin.bank) - s.tl) < 0.02 && s.tl === hesap(w, yerOf("agva")!, "otobus", []));
  assert.ok(agenda(w, 10).some((e) => e.id === "aks:yol" && e.m === s.m && /Ağva/.test(e.title)));
  assert.equal(yolCall(w)!.label, YOL_LABEL);
  assert.equal(yolNow(w), null, "not yet");
  assert.ok(serviceView(w, "acente").groups[0].actions[0].id === "iptal");
  acentePress(w, "iptal");
  assert.ok(!p.yol!.soz && had - (p.money + p.fin.bank) > s.tl * 0.25 && had - (p.money + p.fin.bank) < s.tl * 0.35);
  // whoever is not at the door at eight
  book(w, "agva", "");
  const back = p.fin.bank;
  p.yol!.soz!.kim = ["songul"];
  npc(w, "songul").rel.player = 60;
  for (let m = p.yol!.soz!.m; p.yol!.soz; m++) {
    go(w, m);
    yolMinute(w, m, asked(w));
  }
  assert.ok(p.fin.bank > back && npc(w, "songul").rel.player! < 60 && todOf(minuteOf(w)) < hm(8, 30));
  // a court is not put off for the seaside
  const q = life(7);
  q.player.law.trial = kalkis(q, yerOf("agva")!) + hm(5);
  acentePress(q, `sec:${no("agva")}`);
  assert.ok(serviceView(q, "acente").groups.find((g) => g.title === "Ağva")!.actions.find((a) => a.id === "kes")!.off);
});

test("whoever is asked comes along or does not: the nearer they are the likelier, and a week is harder than two days", () => {
  const w = life(5),
    n = npc(w, "songul"),
    y2 = yerOf("agva")!,
    y7 = yerOf("kas")!;
  n.rel.player = 45;
  const cold = gelirMi(w, n, y2);
  n.rel.player = 90;
  assert.ok(gelirMi(w, n, y2) > cold + 0.15 && gelirMi(w, n, y7) < gelirMi(w, n, y2));
  w.player.love.who = n.id;
  w.player.love.stage = 4;
  assert.ok(gelirMi(w, n, y7) >= 0.9, "one's own husband or wife comes");
  // and is then really gone, for as long, and is back with one, and does not pay for themselves
  const q = life(8),
    s = npc(q, "songul");
  s.rel.player = 95;
  q.player.love.who = s.id;
  q.player.love.stage = 4;
  book(q, "agva", "songul");
  const cost = q.player.yol!.soz!.tl;
  assert.ok(q.player.yol!.soz!.kim.includes("songul") && cost > hesap(q, yerOf("agva")!, "otobus", []) * 1.5, String(cost));
  const was = s.rel.player!;
  go(q, q.player.yol!.soz!.m - 5);
  asked(q)("yol:anahtar", "yol", true);
  momentAct(q, momentView(q)!.ways[0].id);
  assert.ok(s.hidden === "away" && s.act.type === "away" && s.act.until === q.player.sleepUntil);
  go(q, q.player.sleepUntil);
  Object.assign(q.player, { held: null, sleepUntil: 0 });
  yolOver(q);
  assert.ok(s.rel.player! >= Math.min(100, was));
});

test("two days have three moments and a week has five; the last of them is a card, and it arrives after one has", () => {
  for (const [id, n] of [["agva", 3], ["kapadokya", 4], ["kas", 5]] as const) {
    const w = life(9),
      p = w.player,
      y = yerOf(id)!;
    p.family!.kin.forEach((k) => (k.rel = 20));
    book(w, id);
    const { ids, back } = away(w);
    assert.equal(ids.length, y.gece <= 2 ? 3 : y.gece <= 4 ? 4 : 5, `${id}: ${ids}`);
    assert.ok(n >= 3 && ids.at(-1) === "yol:kart", String(ids));
    assert.equal(new Set(ids).size, ids.length, "nothing twice");
    assert.ok(ids.some((q) => y.sahne.some((s) => q === `yol:${s.id}`)), `${id}: something of the place itself`);
    const said = yolOver(w);
    assert.ok(DONUS.some((t) => said.startsWith(t)) && said.includes(y.getir), said);
    assert.ok(p.yol!.gitti[id] && !p.yol!.at && p.done.yol === 1 && p.done.kartpostal === 1);
    assert.ok(yolLines(w).some((l) => l[1].includes(y.ad)));
    // the card
    const k = p.yol!.posta[0],
      kin = k.kim.startsWith("kin:") ? p.family!.kin.find((q) => `kin:${q.id}` === k.kim)! : null,
      r = kin ? kin.rel : (npc(w, k.kim).rel.player ?? 0);
    assert.ok(k.m > back + 2 * DAY && k.m < back + 11 * DAY);
    for (let m = back - (back % 5) + 5; p.yol!.posta.length && m < k.m + 2 * DAY; m += 5) {
      go(w, m);
      yolMinute(w, m, asked(w));
    }
    assert.equal(p.yol!.posta.length, 0);
    assert.ok((kin ? kin.rel : (npc(w, k.kim).rel.player ?? 0)) > r, "and somebody hangs it up");
    assert.ok(KART_SAHNE.geldi.includes("{kart}"));
  }
});

test("a key is worth something: with it a cat has been fed and pots watered, without it they have not", () => {
  const trip = (key: number): World => {
    const w = life(11),
      p = w.player;
    npc(w, "songul").rel.player = 50;
    p.mah = { ...(p.mah ?? ({} as never)), kedi: { id: "k", m: 0, yas: 900, sev: 80, iyi: 80, ac: 10, kum: 10, mama: 6, tur: "iyi", oyun: 0, asi: 30, had: {}, next: 1e12 } as never, f: {} } as never;
    p.hobi = { ...(p.hobi ?? ({ f: {} } as never)), saksi: [{ k: "nane", m: 0, su: dayOf(minuteOf(w)), kuru: 0, buyu: 3 } as never] } as never;
    book(w, "kas");
    away(w, key);
    yolOver(w);
    return w;
  };
  const kept = trip(0),
    left = trip(-1);
  assert.ok(kept.player.mah!.kedi!.ac < left.player.mah!.kedi!.ac && kept.player.mah!.kedi!.iyi > left.player.mah!.kedi!.iyi && kept.player.mah!.kedi!.sev > left.player.mah!.kedi!.sev);
  assert.ok(kept.player.hobi!.saksi[0]!.kuru < left.player.hobi!.saksi[0]!.kuru);
  assert.ok(ANAHTAR.iyi.includes("{n}"));
});

test("a wage, a glass of tea: whoever has leave is paid for it, whoever was promised something is told", () => {
  const w = life(13),
    p = w.player;
  p.career.job = { post: "firin", rung: 0, m: 0, up: 0, trial: 0, note: 60, off: false, pay: 1500, day: 50, in: 0, miss: 0, worked: 0, since: 40, leave: 3, away: 0, mate: 0 } as World["player"]["career"]["job"];
  p.phone.meets = [{ who: "nuri", m: at(53, hm(17)), at: "" } as never];
  book(w, "kas");
  assert.ok(p.yol!.soz!.m < at(53, hm(17)));
  go(w, p.yol!.soz!.m - 5);
  asked(w)("yol:anahtar", "yol", true);
  const said = momentAct(w, momentView(w)!.ways[0].id);
  assert.match(said, /haber aldı|dönünce/);
  assert.ok(!p.phone.meets.length && p.career.job!.leave === 0 && p.career.job!.away > dayOf(p.sleepUntil));
});

test("while one is there one is there: fed, rested, off the map; a week of it lives in the engine and is told where", () => {
  const w = life(15),
    p = w.player;
  book(w, "agva");
  go(w, p.yol!.soz!.m - 5);
  asked(w)("yol:anahtar", "yol", true);
  momentAct(w, momentView(w)!.ways.at(-1)!.id);
  assert.match(neredesin(w), /^Ağva'dasın/);
  p.hunger = 80;
  p.energy = 20;
  let n = 0;
  const end = p.sleepUntil;
  while (minuteOf(w) < end + 3) {
    step(w);
    if (p.career.at) {
      n++;
      momentAct(w, momentView(w)!.ways[0].id);
    }
  }
  assert.ok(n >= 3 && p.held === null && !p.yol!.at && p.yol!.gitti.agva, `${n} ${p.held}`);
  assert.ok(p.hunger < 60 && p.energy > 40 && Math.hypot(p.x - 119.2, p.y - 10.6) < 3, `${p.x} ${p.y}`);
  assert.match(w.toast?.text ?? "", /Ağva|Servis|Döndün|Kapıyı/);
});

test("a life from before all this has never been anywhere; nothing is asked and no luck is drawn", () => {
  const w = life(5);
  delete w.player.yol;
  const rng = w.rng2;
  for (let m = at(50, hm(11)); m < at(51, hm(11)); m++) yolMinute(w, m, asked(w));
  assert.ok(w.rng2 === rng && !w.player.career.at && !w.player.yol);
  assert.ok(serviceView(w, "acente").groups.length >= 3 && !w.player.yol, "looking at a poster is not a journey");
  disMinute(w, minuteOf(w));
});
