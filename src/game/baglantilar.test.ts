// The six literary acquaintances of Çete Savaşları: rules of the owner's roster, section 6 and 10.
import assert from "node:assert/strict";
import test from "node:test";
import { applyTicks } from "./clock.ts";
import { englishLog } from "./cete-en-log.ts";
import { polishLog } from "./cete-pl-log.ts";
import { hydratePlayer, makeRivals, MARKET_START, TICKS_PER_HOUR } from "./data.ts";
import { validateSaveSlice } from "./save-validation.ts";
import {
  ACIK_GOREV_SINIRI,
  ADIM,
  BAGLANTILAR,
  BAGLANTI_MAP,
  GOREV_ESIGI,
  SIR_ESIGI,
  acikGorevSayisi,
  aramaSatiri,
  baglantiKayit,
  baglantiOku,
  basamak,
  gorevEngeli,
  gorevYap,
  gunlukArama,
  konus,
  soz,
  ulasilir,
  type BaglantiId,
  type Kisi,
  type Uc,
  type Yol,
} from "./baglantilar.ts";
import type { Player } from "./types.ts";

const TURKISH = /[çğıöşüÇĞİÖŞÜ]/;
const NAMES = /Tuğrul'a|Tuğrul|Volfram Bey|Cino Paşa|Ferhan Pala|Alime Yuvan|Leylüfer|Paşa|börek|kuruş/g;
const YOLLAR: Yol[] = ["a", "b", "red"];
const oyuncu = (over: Partial<Player> = {}) =>
  hydratePlayer({ name: "Deneme", neighborhood: "eyup", cash: 50000, stamina: 20, itibar: 10, isi: 30, gun: 3, saat: 12, ...over });
/** An hour at which this person can be found. */
const saatinde = (p: Player, k: Kisi): Player => ({ ...p, saat: k.saat[0] });
/** Talks once a day for this many days. */
function gunlerce(p: Player, id: BaglantiId, gun: number): Player {
  let x = p;
  for (let i = 0; i < gun; i++) {
    x = { ...saatinde(x, BAGLANTI_MAP[id]), gun: x.gun + 1 };
    x = konus(x, id) ?? assert.fail(`${id} could not be reached`);
  }
  return x;
}
const butunSozler = (k: Kisi): Uc[] => [
  k.tanisma,
  ...k.basamak.flat(),
  k.sir,
  ...k.kizgin,
  ...YOLLAR.map((y) => k.hatir[y]),
  ...k.dedikodu.flatMap((d) => [d.a, d.b]),
  k.ara,
];

test("six people, each with a place and hours of their own, a role and at least fifteen lines in three languages", () => {
  assert.equal(BAGLANTILAR.length, 6);
  assert.equal(new Set(BAGLANTILAR.map((k) => k.id)).size, 6);
  assert.equal(new Set(BAGLANTILAR.map((k) => k.yer[0])).size, 6, "a place of their own");
  assert.equal(new Set(BAGLANTILAR.map((k) => k.saat.join("-"))).size, 6, "hours of their own");
  const hepsi = new Set<string>();
  for (const k of BAGLANTILAR) {
    const sozler = butunSozler(k);
    assert.ok(sozler.length >= 15, `${k.id}: ${sozler.length} lines`);
    assert.deepEqual(k.basamak.map((b) => b.length), [2, 3, 3, 3, 2], `${k.id}: lines for every step`);
    const yazilar = [k.rol, k.yer, ...sozler, k.gorev.ad, k.gorev.soz, ...YOLLAR.flatMap((y) => [k.gorev[y].ad, k.gorev[y].sonuc])];
    for (const u of yazilar) {
      assert.equal(u.length, 3);
      for (const s of u) assert.ok(s.trim().length > 2, `${k.id}: empty text`);
      assert.notEqual(u[1], u[0], `${k.id}: English equals Turkish: ${u[0]}`);
      assert.notEqual(u[2], u[0], `${k.id}: Polish equals Turkish: ${u[0]}`);
      assert.doesNotMatch(u[1].replace(NAMES, ""), TURKISH, `${k.id}: Turkish letters in English: ${u[1]}`);
      assert.ok(!hepsi.has(u[0]), `repeated line: ${u[0]}`);
      hepsi.add(u[0]);
    }
    for (const s of sozler) assert.ok(s[0].length <= 150 && s[1].length <= 170 && s[2].length <= 170, `${k.id}: too long for a card: ${s[0]}`);
    for (const y of YOLLAR) assert.ok(k.gorev[y].ad.every((s) => s.length <= 40), `${k.id}/${y}: a label too long for a button`);
    assert.ok(k.saat.every((h) => Number.isInteger(h) && h >= 0 && h < 24));
  }
  assert.equal(ADIM.length, 5);
});

test("the roster's rules hold: adults only, nothing about a way or an amount of doing harm", () => {
  const metin = BAGLANTILAR.flatMap((k) => [...butunSozler(k), k.gorev.soz, ...YOLLAR.map((y) => k.gorev[y].sonuc)])
    .map((u) => u[0])
    .join(" ")
    .toLocaleLowerCase("tr");
  for (const yasak of ["intihar", "doz", "gram", "şırınga", "tecavüz", "çocuk yaşta", "on yedi yaş", "on altı yaş"]) {
    assert.ok(!metin.includes(yasak), `forbidden: ${yasak}`);
  }
  // the one young man in a story is of age
  assert.match(BAGLANTI_MAP.tugrul.gorev.soz[0], /yirmi yaşında/);
});

test("they can only be found at their own hours, and a talk outside them changes nothing", () => {
  for (const k of BAGLANTILAR) {
    const acik = Array.from({ length: 24 }, (_, h) => h).filter((h) => ulasilir(k, h));
    assert.ok(acik.length >= 5 && acik.length <= 8, `${k.id}: ${acik.length} hours`);
    assert.ok(acik.includes(k.saat[0]) && !acik.includes(k.saat[1]));
    const kapali = Array.from({ length: 24 }, (_, h) => h).find((h) => !ulasilir(k, h))!;
    const p = oyuncu({ saat: kapali });
    assert.equal(konus(p, k.id), null);
  }
  // at every hour of the day somebody can be found, and never all of them
  for (let h = 0; h < 24; h++) {
    const n = BAGLANTILAR.filter((k) => ulasilir(k, h)).length;
    assert.ok(n >= 1 && n <= 3, `hour ${h}: ${n}`);
  }
});

test("closeness grows once a day, through five steps, and the secret is told once at 60", () => {
  assert.deepEqual([0, 19, 20, 39, 40, 59, 60, 79, 80, 100].map(basamak), [0, 0, 1, 1, 2, 2, 3, 3, 4, 4]);
  for (const k of BAGLANTILAR) {
    let p = saatinde(oyuncu(), k);
    p = konus(p, k.id)!;
    assert.equal(baglantiKayit(p, k.id).soz, "t", "the first talk is the meeting");
    const ilk = baglantiKayit(p, k.id).g;
    assert.ok(ilk > 0);
    p = konus(p, k.id)!;
    assert.equal(baglantiKayit(p, k.id).g, ilk, `${k.id}: a second talk on the same day brings nothing`);
    const gorulen: string[] = [];
    let sir = 0;
    for (let gun = 0; gun < 20; gun++) {
      p = gunlerce(p, k.id, 1);
      const r = baglantiKayit(p, k.id);
      gorulen.push(soz(k, r.soz)[0]);
      if (r.soz === "s") {
        sir++;
        assert.ok(r.g >= SIR_ESIGI, `${k.id}: the secret came at ${r.g}`);
        assert.ok(r.an.includes("sir"));
      }
      assert.ok(r.an.length <= 5, "memory holds five things");
    }
    assert.equal(sir, 1, `${k.id}: the secret is told exactly once`);
    assert.equal(basamak(baglantiKayit(p, k.id).g), 4, `${k.id}: twenty days reach the last step`);
    assert.ok(new Set(gorulen).size >= 11, `${k.id}: only ${new Set(gorulen).size} different lines in twenty days`);
    for (let i = 1; i < gorulen.length; i++) assert.notEqual(gorulen[i], gorulen[i - 1], `${k.id}: the same line twice running`);
  }
});

test("a job opens at 20, has two ways and a refusal, and no more than three lie open", () => {
  let p = oyuncu();
  for (const k of BAGLANTILAR) {
    p = gunlerce(p, k.id, 2);
    assert.equal(baglantiKayit(p, k.id).q, "", `${k.id}: too early for a job`);
  }
  for (const k of BAGLANTILAR) p = gunlerce(p, k.id, 3);
  assert.equal(acikGorevSayisi(p), ACIK_GOREV_SINIRI);
  assert.ok(BAGLANTILAR.every((k) => baglantiKayit(p, k.id).g >= GOREV_ESIGI));
  const bekleyen = BAGLANTILAR.find((k) => baglantiKayit(p, k.id).q === "")!;
  const acik = BAGLANTILAR.find((k) => baglantiKayit(p, k.id).q === "acik")!;
  assert.equal(gorevEngeli({ ...p, saat: acik.saat[1] }, acik.id, "red"), "yok", "a job is settled face to face, at their hour");
  p = gorevYap(saatinde(p, acik), acik.id, "red")!.player;
  p = gunlerce(p, bekleyen.id, 1);
  assert.equal(baglantiKayit(p, bekleyen.id).q, "acik", "a closed job makes room for the next");
});

test("every way of every job pleases somebody or costs somebody, the two ways differ, and a closed job cannot be done twice", () => {
  for (const k of BAGLANTILAR) {
    const hazir = { ...gunlerce(oyuncu(), k.id, 5), cash: 50000, stamina: 20, isi: 30, itibar: 10 };
    assert.equal(baglantiKayit(hazir, k.id).q, "acik");
    const izler: string[] = [];
    for (const yol of YOLLAR) {
      const son = gorevYap(hazir, k.id, yol);
      assert.ok(son, `${k.id}/${yol}`);
      const t = k.gorev[yol];
      const farklar = Object.entries(t.gonul) as [BaglantiId, number][];
      assert.ok(farklar.length >= 1);
      if (yol !== "red") {
        assert.ok(farklar.some(([, f]) => f >= 10), `${k.id}/${yol}: pleases nobody`);
        assert.ok(farklar.some(([, f]) => f <= -8), `${k.id}/${yol}: costs nobody`);
      } else {
        assert.ok(farklar.some(([, f]) => f < 0), `${k.id}: a refusal costs something`);
        assert.deepEqual(t.etki, {}, `${k.id}: a refusal earns nothing`);
      }
      for (const [kim, fark] of farklar) {
        const once = baglantiKayit(hazir, kim).g;
        const sonra: number = baglantiKayit(son.player, kim).g;
        assert.equal(sonra, Math.max(0, Math.min(100, once + fark)), `${k.id}/${yol}: ${kim}`);
        if (fark <= -8) assert.ok(baglantiKayit(son.player, kim).f.includes("K"), `${k.id}/${yol}: ${kim} is owed an angry word`);
        if (kim !== k.id) assert.ok(baglantiKayit(son.player, kim).an.some((x) => x.endsWith(`:${k.id}`)), `${kim} remembers ${k.id}'s job`);
      }
      assert.equal(son.player.cash, hazir.cash + (t.etki.cash ?? 0));
      assert.equal(son.player.itibar, hazir.itibar + (t.etki.itibar ?? 0));
      assert.equal(son.player.isi, hazir.isi + (t.etki.isi ?? 0));
      assert.equal(son.player.stamina, hazir.stamina - (t.takat ?? 0));
      assert.equal(baglantiKayit(son.player, k.id).q, yol);
      assert.ok(baglantiKayit(son.player, k.id).an.includes(`gorev:${yol}`));
      assert.equal(gorevYap(son.player, k.id, "a"), null, "closed is closed");
      izler.push(JSON.stringify([t.etki, t.gonul]));
    }
    assert.equal(new Set(izler).size, 3, `${k.id}: the three ways must differ`);
  }
});

test("a way that needs money or stamina is refused without them, and nothing changes", () => {
  const p = gunlerce(oyuncu(), "alime", 5);
  const fakir = { ...p, cash: 4999 };
  assert.equal(gorevEngeli(fakir, "alime", "a"), "para");
  assert.equal(gorevYap(fakir, "alime", "a"), null);
  assert.equal(gorevEngeli({ ...p, cash: 5000 }, "alime", "a"), null);
  const t = gunlerce(oyuncu(), "tugrul", 5);
  assert.equal(gorevEngeli({ ...t, stamina: 5 }, "tugrul", "a"), "takat");
  assert.equal(gorevEngeli(oyuncu(), "pertev", "a"), "kapali", "no job before it is offered");
  assert.equal(gorevYap(oyuncu(), "pertev", "x" as Yol), null);
});

test("no job is a money machine: the six together pay less than one good night, once", () => {
  let toplam = 0;
  for (const k of BAGLANTILAR) toplam += Math.max(...YOLLAR.map((y) => k.gorev[y].etki.cash ?? 0));
  assert.ok(toplam <= 40000, `all six best ways: ${toplam}`);
  for (const k of BAGLANTILAR) for (const y of YOLLAR) assert.ok(Math.abs(k.gorev[y].etki.cash ?? 0) <= 12000);
});

test("the day after, they remember how their own job ended, and say it once", () => {
  for (const k of BAGLANTILAR) {
    for (const yol of YOLLAR) {
      let p = { ...gunlerce(oyuncu(), k.id, 5), cash: 50000, stamina: 20 };
      p = gorevYap(p, k.id, yol)!.player;
      const ayniGun = konus(saatinde(p, k), k.id)!;
      assert.ok(!baglantiKayit(ayniGun, k.id).soz.startsWith("h:"), `${k.id}: remembered too soon`);
      p = gunlerce(ayniGun, k.id, 1);
      // a way that hurt the giver is answered with anger first, on whichever talk comes first; the memory follows
      if (baglantiKayit(p, k.id).soz.startsWith("k:")) p = gunlerce(p, k.id, 1);
      assert.equal(baglantiKayit(p, k.id).soz, `h:${yol}`, `${k.id}/${yol}`);
      assert.equal(soz(k, baglantiKayit(p, k.id).soz), k.hatir[yol]);
      p = gunlerce(p, k.id, 1);
      assert.ok(!baglantiKayit(p, k.id).soz.startsWith("h:"), `${k.id}: said twice`);
    }
  }
});

test("everybody is talked about by somebody else, and the talk follows the way the job ended", () => {
  const anilan = new Set(BAGLANTILAR.flatMap((k) => k.dedikodu.map((d) => d.kim)));
  assert.deepEqual([...anilan].sort(), BAGLANTILAR.map((k) => k.id).sort());
  for (const k of BAGLANTILAR) {
    for (const d of k.dedikodu) {
      assert.notEqual(d.kim, k.id);
      for (const yol of ["a", "b"] as const) {
        let p = gunlerce(gunlerce(oyuncu(), d.kim, 5), k.id, 2);
        p = gorevYap({ ...saatinde(p, BAGLANTI_MAP[d.kim]), cash: 50000, stamina: 20 }, d.kim, yol)!.player;
        // an angry word, if one is owed, comes first
        let r = baglantiKayit(p, k.id);
        for (let i = 0; i < 3 && !r.soz.startsWith(`d:${d.kim}`); i++) {
          p = gunlerce(p, k.id, 1);
          r = baglantiKayit(p, k.id);
        }
        assert.equal(r.soz, `d:${d.kim}:${yol}`, `${k.id} about ${d.kim}/${yol}`);
        assert.equal(soz(k, r.soz), d[yol]);
        assert.ok(r.an.includes(`duydu:${d.kim}`));
      }
    }
  }
});

test("a person hurt by somebody else's job says so once and then goes on", () => {
  let p = gunlerce(gunlerce(oyuncu(), "pertev", 5), "volfram", 3);
  p = gorevYap(saatinde(p, BAGLANTI_MAP.pertev), "pertev", "b")!.player; // Volfram Bey −12
  p = gunlerce(p, "volfram", 1);
  assert.ok(baglantiKayit(p, "volfram").soz.startsWith("k:"));
  assert.ok(!baglantiKayit(p, "volfram").f.includes("K"));
  p = gunlerce(p, "volfram", 1);
  assert.ok(!baglantiKayit(p, "volfram").soz.startsWith("k:"));
});

test("at most one of them rings a day: first those not met, then once about a job left open", () => {
  let p = oyuncu({ gun: 1 });
  const arayanlar: string[] = [];
  for (let gun = 2; gun <= 12; gun++) {
    p = { ...p, gun };
    const a = gunlukArama(p);
    if (!a) continue;
    p = a.player;
    if (a.kim) {
      arayanlar.push(a.kim.id);
      assert.equal(p.baglantiArayan, a.kim.id);
      assert.equal(p.baglantiGun, gun);
    } else assert.equal(p.baglantiArayan, null);
  }
  assert.equal(arayanlar.length, 6, "each of the six rings once to introduce themselves");
  assert.equal(new Set(arayanlar).size, 6);
  assert.equal(p.baglantiArayan, null, "the last call does not hang on the telephone for ever");
  // talking to the caller answers the call
  let q = gunlukArama(oyuncu({ gun: 2 }))!.player;
  const kim = BAGLANTI_MAP[q.baglantiArayan as BaglantiId];
  q = konus(saatinde(q, kim), kim.id)!;
  assert.equal(q.baglantiArayan, null);
  // an open job is called about once, on a later day
  let r = gunlerce(oyuncu(), "cino", 5);
  for (const k of BAGLANTILAR) r = { ...r, baglanti: { ...r.baglanti, [k.id]: { ...baglantiKayit(r, k.id), f: [...baglantiKayit(r, k.id).f, "a"] } } };
  assert.equal(gunlukArama(r), null, "not on the day they talked");
  r = { ...r, gun: r.gun + 1 };
  const hatirlatma = gunlukArama(r)!;
  assert.equal(hatirlatma.kim?.id, "cino");
  assert.equal(gunlukArama({ ...hatirlatma.player, gun: r.gun + 1 })?.kim ?? null, null, "and never again");
});

test("the clock makes the call on a new day and writes it into the ledger in three languages", () => {
  const p = oyuncu({ gun: 1, saat: 23, dakika: 50, eventCooldown: 99 });
  const son = applyTicks({ player: p, rivals: makeRivals(), logs: [], market: { ...MARKET_START } }, 1);
  assert.equal(son.player.gun, 2);
  const kim = BAGLANTI_MAP[son.player.baglantiArayan as BaglantiId];
  assert.ok(kim, "somebody rang");
  const satir = son.logs.find((l) => l.text === aramaSatiri(kim));
  assert.ok(satir, "the call is in the ledger");
  assert.equal(englishLog(satir.text), `${kim.ad} called: ${kim.ara[1]}`);
  assert.equal(polishLog(satir.text), `${kim.ad} dzwoni: ${kim.ara[2]}`);
  // a whole day later nobody rings twice on one day
  const gun = applyTicks({ player: son.player, rivals: son.rivals, logs: [], market: son.market }, 24 * TICKS_PER_HOUR);
  assert.ok(gun.logs.filter((l) => BAGLANTILAR.some((k) => l.text === aramaSatiri(k))).length <= 1);
  for (const k of BAGLANTILAR) for (const y of YOLLAR) {
    assert.equal(englishLog(k.gorev[y].sonuc[0]), k.gorev[y].sonuc[1]);
    assert.equal(polishLog(k.gorev[y].sonuc[0]), k.gorev[y].sonuc[2]);
  }
});

test("an old save opens without the new fields, a damaged one is cleaned, and a full one passes validation", () => {
  const eski = hydratePlayer({ name: "Eski", neighborhood: "eyup" });
  assert.deepEqual(eski.baglanti, {});
  assert.equal(eski.baglantiArayan, null);
  assert.equal(eski.baglantiGun, 0);
  const bozuk = baglantiOku({ pertev: { g: 999, an: ["a", 7, "b", "c", "d", "e", "f"], q: "hile", soz: "yok", f: "x" }, yabanci: { g: 5 }, cino: null });
  assert.deepEqual(Object.keys(bozuk), ["pertev"]);
  assert.equal(bozuk.pertev.g, 100);
  assert.equal(bozuk.pertev.an.length, 5);
  assert.equal(bozuk.pertev.q, "");
  assert.equal(bozuk.pertev.soz, "");
  assert.deepEqual(bozuk.pertev.f, []);
  assert.equal(hydratePlayer({ name: "x", neighborhood: "eyup", baglantiArayan: "kimse" }).baglantiArayan, null);
  let dolu = oyuncu();
  for (const k of BAGLANTILAR) dolu = gunlerce(dolu, k.id, 6);
  dolu = gorevYap(saatinde(dolu, BAGLANTI_MAP.pertev), "pertev", "a")!.player;
  validateSaveSlice(JSON.parse(JSON.stringify({ player: dolu, rivals: makeRivals(), logs: [], market: MARKET_START })));
  const yeniden = hydratePlayer(JSON.parse(JSON.stringify(dolu)));
  assert.deepEqual(yeniden.baglanti, dolu.baglanti, "what was saved comes back as it was");
});
