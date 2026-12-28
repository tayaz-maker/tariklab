import test from "node:test";
import assert from "node:assert/strict";
import { DAY, dayOf, hm, minuteOf, START_MIN, TPM } from "../core/time.ts";
import { createWorld, DEFAULT_LOOK } from "../sim/create.ts";
import { stepMany } from "../sim/engine.ts";
import { gec, kapiAct, kapiView, yoldaMinute } from "../sim/gecis.ts";
import { decodeSave, encodeSave } from "../sim/save.ts";
import { cikisHarci, emptyYol } from "../sim/play/yol.ts";
import { type Adim, type Uc, type UcVerb, fiyat, ucDakika, ucHiz, ucSec, ucSecenek, ucakVar, ucakView, ucusMinute, ucuslar, yolaCik } from "../sim/street/ucus.ts";
import { agenda } from "../sim/time/agenda.ts";
import { burasi } from "../sim/yer.ts";
import { kapilarOf, kayitOf, semtiGetir } from "../world/areas/index.ts";
import { varsovasiz } from "./fixtures/varsova.ts";
import { ALANLAR, HATLAR, HAVALAR, alanOf } from "../world/havalimani.ts";
import { UCMESAJ, UCSOZ } from "../world/street/ucus.ts";

await Promise.all(["cankaya", "konak", "kadikoy", "mecidiyekoy"].map(semtiGetir));
type W = ReturnType<typeof createWorld>;
const saatte = (w: W, m: number): void => void (w.tick = (m - START_MIN) * TPM);
/** At the stop of the street, on a morning with money. */
function durakta(seed = 5, yer = "daramcik"): W {
  const w = createWorld(seed, "Ada", DEFAULT_LOOK, true, { origin: "esnaf", age: 30 });
  if (yer !== "daramcik") gec(w, yer);
  const k = kapilarOf(yer).find((q) => q.tur === "durak")!;
  saatte(w, 2 * DAY + hm(8));
  Object.assign(w.player, { x: k.x, y: k.y, held: null, sleepUntil: 0, energy: 80, hunger: 30, money: 3000 });
  return w;
}
const ucu = (w: W): Uc => w.yolda!.bus!.uc!;
/** Minute by minute to the end of it, or to a part of it; `sec`: what is pressed whenever it can be. */
function git(w: W, sec: (l: UcVerb[], u: Uc) => UcVerb | undefined = () => undefined, dur?: Adim): Adim[] {
  const gor: Adim[] = [];
  for (let i = 0; i < 1500 && w.yolda; i++) {
    const u = ucu(w), v = sec(ucSecenek(w, w.yolda.bus!, minuteOf(w)), u);
    assert.ok(ucHiz(w) > 0 && Number.isFinite(ucHiz(w)));
    if (gor.at(-1) !== u.adim) gor.push(u.adim);
    if (dur && u.adim === dur) return gor;
    if (v) ucSec(w, v);
    assert.equal(w.player.sleepUntil, w.yolda!.at, "one is on the way for as long as the way is");
    w.tick += TPM;
    yoldaMinute(w, minuteOf(w));
  }
  return gor;
}
const ilk = (w: W): string => kapiView(w, "ucak").groups.flatMap((g) => g.actions).find((a) => a.id.startsWith("uc:ankara") && !a.off)!.id;

test("the same timetable for whoever looks; both ways, from every airport; a seat bought early is cheaper", () => {
  const w = durakta();
  assert.deepEqual(ucuslar(w, 9, "saw", "ankara"), ucuslar(durakta(), 9, "saw", "ankara"));
  for (const h of HATLAR) if (h.b !== "waw") for (const [a, b] of [[h.a, h.b], [h.b, h.a]] as const) {
    const l = ucuslar(w, 9, a, alanOf(b).il);
    assert.ok(l.filter((q) => q.b === b).length >= 6, `${a}-${b}`);
    assert.ok(l.every((q) => q.hava !== "domalan" && dayOf(q.kalkis) === 9));
    assert.equal(new Set(l.map((q) => q.no)).size, l.length, "a number for each");
  }
  const q = ucuslar(w, 20, "saw", "ankara")[3], f = (gun: number): number => (saatte(w, gun * DAY + hm(8)), fiyat(w, q));
  assert.ok(f(5) < f(12) && f(12) < f(16) && f(16) < f(19) && f(19) < f(20));
  assert.equal(varsovasiz(() => ucuslar(w, 9, "saw", "varsova").length), 0, "nothing flies to a city that has no street");
  for (const [a, il] of [["saw", "varsova"], ["ist", "varsova"], ["waw", "istanbul"]] as const) assert.ok(ucuslar(w, 9, a, il).length >= 2, `${a}-${il}`);
  for (const h of Object.values(HAVALAR)) assert.ok(!/türk hava|turkish|pegasus|sunexpress|lufthansa|lot\b/i.test(h.ad));
  assert.deepEqual(ALANLAR.map((a) => a.kod), ["IST", "SAW", "ESB", "ADB", "WAW"]);
});

test("asked for at the stop: a page of its own, today's flights and the cheaper ones to come", () => {
  const w = durakta();
  assert.ok(ucakVar(w));
  assert.ok(kapiView(w).groups.some((g) => g.actions.some((a) => a.id === "go:kapi:ucak" && /Ankara, İzmir, Varşova/.test(a.label))));
  const v = ucakView(w);
  assert.deepEqual(v.groups.map((g) => g.title), ["Ankara", "İzmir", "Varşova"]);
  assert.deepEqual(varsovasiz(() => ucakView(w).groups.map((g) => g.title)), ["Ankara", "İzmir"]);
  assert.ok(v.groups.every((g) => g.actions.filter((a) => a.id.startsWith("ub:")).length === 4));
  assert.ok(v.lines.some(([a, b]) => a === "Sabiha Gökçen Havalimanı" && /^M4 · \d+ dk$/.test(b)));
  w.player.money = 1;
  assert.ok(ucakView(w).groups.flatMap((g) => g.actions).every((a) => a.off));
});

test("from Daramcik to Ankara by hand: the suitcase, the pockets, the window, one's own colour off the belt", () => {
  const w = durakta(5), once = w.player.money;
  assert.match(kapiAct(w, ilk(w)), /Havalimanı yolundasın/);
  assert.ok(w.player.money + w.player.fin.bank < once + 1e-9);
  let renk = "";
  const gor = git(w, (l, u) => {
    renk = u.renk;
    return l.find((v) => ["bavul", "cam", "kemer", "cep", "su", "bak", "ikram", "konus", "kemerb"].includes(v)) ?? (l.includes(u.renk) ? u.renk : undefined);
  });
  assert.deepEqual(gor, ["yol", "salon", "guvenlik", "kapi", "ucus", "bant", "sehir"]);
  assert.equal(burasi(w), "cankaya");
  assert.ok(renk && w.player.done.ucus === 1 && w.player.done["alan:esb"] === 1);
  assert.equal(w.player.held, "yolda");
  stepMany(w, 2 * TPM);
  assert.equal(w.player.held, null);
  const k = kapilarOf("cankaya").find((q) => q.tur === "metro")!;
  assert.ok(Math.hypot(w.player.x - k.x, w.player.y - k.y) < 4, "one comes up at the station");
  gec(w, "daramcik");
});

test("whoever presses nothing arrives as well, a little later and a little crosser; half way there is a life that can be put away", () => {
  const w = durakta(8);
  kapiAct(w, ilk(w));
  git(w, undefined, "kapi");
  assert.ok(ucu(w).yap.includes("ottu"));
  const c = decodeSave(encodeSave(w));
  assert.deepEqual(c.yolda, w.yolda);
  for (const v of [w, c]) git(v);
  assert.equal(burasi(w), "cankaya");
  assert.equal(minuteOf(c), minuteOf(w));
  gec(w, "daramcik");
});

test("a ticket for a day to come waits, is spoken of the evening before, and burns if one does not turn up", () => {
  const w = durakta(11), p = w.player;
  assert.match(kapiAct(w, "ub:izmir:3"), /Bilet telefonunda/);
  const b = p.ucus!.bilet!;
  assert.equal(dayOf(b.kalkis), 5);
  assert.match(kapiAct(w, "ub:ankara:7"), /Önce elindeki/);
  assert.ok(agenda(w).some((q) => q.id === "ucus" && q.m === b.kalkis && q.title.includes(b.no) && /yola çık$/.test(q.note)), "it stands in the diary");
  assert.ok(ucakView(w).groups[0].actions[0].off, "it is not time yet");
  saatte(w, 4 * DAY + hm(19));
  ucusMinute(w, minuteOf(w));
  assert.ok(p.phone.msgs.some((q) => q.from === "havayolu" && q.text.includes(b.no)));
  const c = decodeSave(encodeSave(w));
  saatte(c, b.kalkis - 200);
  Object.assign(c.player, { held: null, sleepUntil: 0 });
  assert.match(kapiAct(c, "uc:bilet"), /yolundasın/);
  assert.equal(c.player.ucus?.bilet, undefined);
  saatte(w, b.kalkis + 10 - (b.kalkis % 10));
  ucusMinute(w, minuteOf(w));
  assert.equal(p.ucus, undefined);
  const d = durakta(12), para = d.player.money;
  kapiAct(d, "ub:izmir:7");
  kapiAct(d, "ui:bilet");
  assert.ok(d.player.money < para && d.player.money > para - 200 && !d.player.ucus?.bilet);
});

test("over a border: one paper at a time, the stamp, the question, and who is sent home", () => {
  {
    const w = durakta(21), p = w.player, gun = 6;
    const biri = (): ReturnType<typeof ucuslar>[number] => ucuslar(w, gun, "saw", "varsova")[0];
    assert.ok(biri() && biri().dk > 150);
    assert.ok(ucakView(w).groups.find((g) => g.title === "Varşova")!.actions.every((a) => a.off === "pasaportun yok"));
    p.yol = { ...emptyYol(), pas: 4000 * DAY }; // the one the police gave (sim/play/yol.ts)
    assert.ok(ucakView(w).groups.find((g) => g.title === "Varşova")!.actions.every((a) => a.off === "vizen yok"));
    p.ucus = { izin: { ulke: "pl", id: "pl.ogrenci", bit: 900 * DAY } };
    assert.ok(ucakView(w).groups.find((g) => g.title === "Varşova")!.actions.some((a) => !a.off));
    const yola = (sec: (l: UcVerb[], u: Uc) => UcVerb | undefined): Adim[] => {
      const q = biri(), gor: Adim[] = [];
      saatte(w, q.kalkis - 260);
      Object.assign(p, { held: null, sleepUntil: 0 });
      yolaCik(w, q);
      for (let i = 0; i < 900 && w.yolda && ucu(w).adim !== "sehir"; i++) {
        const u = ucu(w), v = sec(ucSecenek(w, w.yolda.bus!, minuteOf(w)), u);
        if (gor.at(-1) !== u.adim) gor.push(u.adim);
        if (v) ucSec(w, v);
        w.tick += TPM;
        ucDakika(w, minuteOf(w)); // (as far as the way into town)
      }
      return gor;
    };
    // everything in order: what is asked for is what is given
    const cuzdan = p.money, yan: string[] = [];
    let damga = 0;
    const gor = yola((l, u) => {
      if (u.gise?.damga === "gecti") damga++;
      if (l.includes("okul")) return yan.push("soru"), "okul";
      if (u.gise && !u.gise.damga) return u.gise.sira[0];
      return l.find((v) => ["harcal", "kemer", "cep", "su"].includes(v));
    });
    assert.deepEqual(gor, ["yol", "salon", "guvenlik", "pasaport", "kapi", "ucus", "giris", "bant"]);
    assert.ok(damga >= 2 && yan.length === 1 && !ucu(w).geri);
    assert.equal(p.money, cuzdan - cikisHarci(minuteOf(w)));
    // the wrong paper is given back, and a wrong word costs a quarter of an hour in another room
    let hata = 0, oda = 0;
    yola((l, u) => {
      hata = Math.max(hata, u.gise?.hata ?? 0);
      if (l.includes("gez")) return oda++, "gez";
      if (u.gise && !u.gise.damga) return u.gise.hata || u.adim === "giris" ? u.gise.sira[0] : "vize";
      return undefined;
    });
    assert.ok(hata >= 1 && oda === 1 && !ucu(w).geri);
    // no money for the state: a red stamp, and home
    Object.assign(p, { money: 0 });
    p.fin.bank = 0;
    yola((_, u) => (u.gise && !u.gise.damga ? u.gise.sira[0] : undefined));
    assert.ok(ucu(w).geri && w.yolda!.to === "daramcik");
    // somebody at home there is asked for a passport and nothing else
    p.ucus = { yurt: "pl" };
    p.money = 500;
    const istenen = new Set<string>();
    yola((_, u) => (u.gise && !u.gise.damga ? (istenen.add(u.gise.sira[0]), u.gise.sira[0]) : undefined));
    assert.deepEqual([...istenen], ["pas"]);
    w.yolda = null;
    // a guest who has stayed for a hundred days: ninety were given, the officer counts, home it is all the same
    for (const [gun_, kapali] of [[100, 365], [92, 0]] as const) {
      const v = durakta(22), q = v.player, d = 20;
      q.yol = { ...emptyYol(), pas: 4000 * DAY, vize: 3000 * DAY };
      q.ucus = { girdi: { ulke: "pl", g: d, kisa: true } };
      v.place = "mokotow";
      const b = ucuslar(v, d + gun_ - 1, "waw", "istanbul")[0], sozler = new Set<string>();
      assert.ok(b && !ucakView(v).groups.some((g) => /vize|Pasaport/.test(g.note ?? "")));
      saatte(v, b.kalkis - 260);
      yolaCik(v, b);
      for (let i = 0; i < 900 && v.yolda && ucu(v).adim !== "sehir"; i++) {
        const u = ucu(v);
        if (gun_ === 92 && u.gise && !u.gise.damga) ucSec(v, u.gise.sira[0]); // the other one says nothing at the desk
        if (u.adim === "pasaport") sozler.add(u.soz);
        v.tick += TPM;
        ucDakika(v, minuteOf(v));
      }
      assert.ok([...sozler].some((t) => t.includes(`${gun_ - 90} gün`)), [...sozler].join(" | "));
      assert.equal(!!q.ucus.yasak, kapali > 0);
      if (kapali) assert.equal(dayOf(q.ucus.yasak!) - dayOf(minuteOf(v)), kapali);
      assert.equal(q.ucus.girdi, undefined);
      assert.equal(q.ucus.kal!.length, 1);
      assert.ok(!ucu(v).geri);
    }
  }
  assert.ok(kayitOf("mokotow"));
});

test("a hundred journeys: none is without an end, some are late, some sleep through it, some lose a suitcase", () => {
  let gec_ = 0, kacan = 0, kayip = 0, don = 0;
  const w = durakta(31), p = w.player;
  for (let i = 0; i < 100; i++) {
    const nerden = burasi(w), a = nerden === "daramcik" || nerden === "kadikoy" ? "saw" : nerden === "cankaya" ? "esb" : nerden === "konak" ? "adb" : "ist", il = a === "esb" ? "izmir" : a === "adb" ? "istanbul" : "ankara",
      l = ucuslar(w, dayOf(minuteOf(w)) + 1, a, il), b = l[i % l.length];
    saatte(w, b.kalkis - 270);
    Object.assign(p, { held: null, sleepUntil: 0, money: 900, energy: 60 });
    yolaCik(w, b);
    let y = false, d = false;
    git(w, (v, u) => {
      if (u.rotar) y = true;
      if (u.geri) d = true;
      if (u.no !== b.no && !u.yap.includes("s")) { u.yap.push("s"); kacan++; }
      return v.find((x) => ["bavul", "uyu", "kemer"].includes(x));
    });
    assert.equal(w.yolda, null);
    assert.ok(minuteOf(w) - b.kalkis < 16 * 60, `${i}: ${minuteOf(w) - b.kalkis}`);
    if (y) gec_++;
    if (d) don++;
    if (p.ucus?.kayip) { kayip++; ucusMinute(w, Math.ceil(p.ucus.kayip / 10) * 10); assert.equal(p.ucus, undefined); }
    p.phone.msgs = [];
  }
  assert.ok(gec_ > 8 && gec_ < 55, `late ${gec_}`);
  assert.ok(kacan > 4 && kacan < 50, `missed ${kacan}`);
  assert.ok(kayip > 0 && kayip < 20, `lost ${kayip}`);
  assert.ok(don < 20);
  if (burasi(w) !== "daramcik") gec(w, "daramcik");
});

test("every line is whole", () => {
  for (const [k, l] of Object.entries(UCSOZ)) for (const t of l) assert.ok(l.length && t.length < 190 && !/\{(?!r\}|n\}|y\}|b\}|tl\}|h\}|no\}|s\}|il\})/.test(t), `${k}: ${t}`);
  for (const t of Object.values(UCMESAJ)) assert.ok(t.length < 190);
});
