import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import type { Building } from "../world/plan.ts";
import type { Halk } from "../world/areas/halk.ts";
import { halk, yerleri } from "../world/areas/halk.ts";
import type { Hikaye } from "../world/areas/hikaye.ts";
import * as mok from "../world/areas/varsova/mokotow/mokotow.halk.ts";
import * as mokH from "../world/areas/varsova/mokotow/mokotow.hikayeler.ts";
import * as srd from "../world/areas/varsova/srodmiescie/srodmiescie.halk.ts";
import * as srdH from "../world/areas/varsova/srodmiescie/srodmiescie.hikayeler.ts";
import * as stm from "../world/areas/varsova/srodmiescie/staremiasto.halk.ts";
import * as stmH from "../world/areas/varsova/srodmiescie/staremiasto.hikayeler.ts";
import * as prg from "../world/areas/varsova/pragapolnoc/praga.halk.ts";
import * as prgH from "../world/areas/varsova/pragapolnoc/praga.hikayeler.ts";
import * as wol from "../world/areas/varsova/wola/wola.halk.ts";
import * as wolH from "../world/areas/varsova/wola/wola.hikayeler.ts";
import * as zol from "../world/areas/varsova/zoliborz/zoliborz.halk.ts";
import * as zolH from "../world/areas/varsova/zoliborz/zoliborz.hikayeler.ts";
import * as wil from "../world/areas/varsova/wilanow/wilanow.halk.ts";
import * as wilH from "../world/areas/varsova/wilanow/wilanow.hikayeler.ts";
import { PEOPLE } from "../world/people.ts";
import { SEMTLER as LISTE, semtOf, semtiGetir } from "../world/areas/index.ts";
import { ablative, dative, genitive } from "../core/suffix.ts";

for (const s of LISTE) if (s.getir) await semtiGetir(s.id);
const SEMTLER = [["srodmiescie", srd, srdH], ["mokotow", mok, mokH], ["staremiasto", stm, stmH], ["praga", prg, prgH], ["wola", wol, wolH], ["zoliborz", zol, zolH], ["wilanow", wil, wilH]] as const;
/** A map with nothing on it but the doors: every house that is spoken of, side by side. */
const harita = (h: Halk) => ({ buildings: Object.keys(h.binalar).map((id, i) => ({ id: h.on + id, name: h.binalar[id][0], x0: i * 4, y0: 3, x1: i * 4 + 4, y1: 9, floors: 3, res: [i * 4 + 1, 9] })) as unknown as Building[] });
const DURAK = [{ tur: "durak" as const, x: 3.5, y: 10.5 }];

test("Warsaw's people stand ready for a map: a house, a day and a voice for each of them", () => {
  const adlar = new Set(PEOPLE.map((n) => n.name)), hitaplar = new Set<string>(), sozler = new Set<string>();
  for (const [ad, s] of SEMTLER) {
    const h: Halk = s.HALK, k = halk(h, harita(h), DURAK);
    assert.equal(k.kisiler.length, ad === "srodmiescie" ? 37 : 36, ad);
    assert.ok(k.bekar!.length >= 10 && k.kadinlar.length >= 14 && k.kadinlar.length <= 22, `${ad}: ${k.bekar!.length} ${k.kadinlar.length}`);
    for (const q of h.satirlar) {
      const n = k.kisiler.find((x) => x.id === h.on + q.id)!, yer = `${ad} ${q.id}`;
      assert.ok(q.yas >= 21 && q.yas < 90, `${yer}: grown up, all of them`);
      if (q.bekar) assert.ok(q.yas <= 40, yer);
      assert.ok(!adlar.has(q.ad) && !hitaplar.has(q.hitap), `${yer}: ${q.ad}, ${q.hitap}`);
      adlar.add(q.ad);
      hitaplar.add(q.hitap);
      const [ten, sac, bicim, ust, alt, beden, ek] = q.gorunus;
      assert.ok(q.gorunus.length === 7 && ten <= 4 && sac <= 7 && bicim <= 8 && ust <= 13 && alt <= 5 && beden <= 2 && ek < 1024, `${yer}: görünüş`);
      assert.ok(q.cins === "e" || !(ek & 3), `${yer}: bıyık`);
      assert.ok(n.hobbies.every((x) => ["tea", "bench", "stroll", "home", "cats", "watch", "meet", "shop", "fish", "halisaha"].includes(x)) && n.hobbies.length >= 3, yer);
      // up before work, and to bed after it; eight hours or so
      const uyku = (n.wake - n.bed + 1440) % 1440;
      assert.ok(uyku >= 5.5 * 60 && uyku <= 12 * 60, `${yer}: ${uyku / 60} saat uyku`);
      if (n.job) {
        const uyanik = (t: number): boolean => (t - n.wake + 1440) % 1440 <= (n.bed - n.wake + 1440) % 1440;
        assert.ok(uyanik(n.job.start) && uyanik(n.job.end) && (n.job.start - n.wake + 1440) % 1440 >= 25, `${yer}: işte uyuyor`);
      }
      for (const t of [...q.own, ...q.bio]) {
        assert.ok(t.length > 12 && t.length < 130 && !/^\s|\s$| {2}|[—{}]|\.\.\./.test(t), `${yer}: "${t}" (${t.length})`);
        assert.ok(!sozler.has(t), `${yer}: iki kere "${t}"`);
        sozler.add(t);
      }
      for (const t of [dative(q.hitap), genitive(q.hitap), ablative(q.hitap)]) assert.match(t, /^.+'\p{L}+$/u);
    }
    assert.ok(k.kisiler.some((n) => n.id === s.EV_SAHIBI));
    assert.equal(s.KEDILER.length, 3);
    assert.ok(s.YOLDA.length >= 4 && s.YOLDA.every((q) => q.every((t) => t.length > 2 && t.length <= 44)), ad);
    assert.ok(s.SOYLENTI.length >= 10 && s.SOYLENTI.every((t) => t.length > 20 && t.length < 130), s.SOYLENTI.filter((t) => t.length >= 130).join());
    assert.ok(s.SOHBET.length >= 6 && s.SOHBET.every((l) => l.length >= 4 && l.every((t) => t.length > 2 && t.length <= 44)), s.SOHBET.flat().filter((t) => t.length > 44).join());
    // every house they speak of stands on the real map under that name, with a door; and what is not on a map is said by name
    const yer = semtOf(ad)!.plan;
    for (const [id, [isim]] of Object.entries(h.binalar)) assert.ok(yer.buildings.some((b) => b.id === h.on + id && b.name === isim && (b.res || b.door)), `${ad}: ${isim}`);
    for (const id of yerleri(h)) assert.ok([...yer.spots, ...(yer.odalar ?? []).flatMap((o) => o.spots ?? [])].some((q) => q[0] === id), `${ad}: ${id}`);
    assert.ok(yerleri(h).length >= 2);
    assert.throws(() => halk(h, { buildings: harita(h).buildings.slice(2) }, DURAK), new RegExp(h.binalar[Object.keys(h.binalar)[0]][0]));
  }
  assert.equal(dative("Michał"), "Michał'a");
  assert.equal(genitive("Pan Zygmunt"), "Pan Zygmunt'un");
});

test("their stories keep the rules, and every end can be come to", () => {
  for (const [ad, s, h] of SEMTLER) {
    const on = s.HALK.on, kisi = new Set(s.HALK.satirlar.map((q) => on + q.id)), l: Hikaye[] = h.HIKAYELER;
    assert.equal(new Set(l.map((q) => q.kim)).size, ad === "srodmiescie" || ad === "mokotow" ? 3 : 6, ad);
    for (const q of l) {
      const ids = q.sahneler.map((x) => x.id), ways = q.sahneler.flatMap((x) => x.yollar), izler = new Set(ways.flatMap((y) => [y.etki?.iz, y.olmazEtki?.iz]));
      assert.ok(kisi.has(q.kim) && ids.every((x) => x.startsWith(on)), q.ad);
      for (const x of q.sahneler) {
        assert.ok(x.anlat.length < 460 && x.ac.length < 80 && x.yollar.length >= 2 && x.yollar.length <= 4, x.id);
        assert.ok(!(x.saat || x.bag) || x.bekle, x.id);
        for (const k of Object.keys(x.ek ?? {})) assert.ok(izler.has(k), `${x.id}: ${k}`);
        for (const y of x.yollar) {
          assert.ok(!!y.sonra !== !!y.son && (!y.sonra || ids.includes(y.sonra)) && (!y.son || q.sonlar[y.son]), `${x.id} ${y.id}`);
          assert.ok(!y.zar || y.olmaz, `${x.id} ${y.id}`);
        }
      }
      assert.deepEqual(Object.keys(q.sonlar).filter((k) => !ways.some((y) => y.son === k)), [], q.ad);
      assert.ok(ids.slice(1).every((k) => ways.some((y) => y.sonra === k)), q.ad);
      if (q.sonlar.sevgili) assert.ok(s.HALK.satirlar.find((x) => on + x.id === q.kim)!.bekar, q.ad);
    }
  }
});

test("no brand, nobody who lives, nobody made small", () => {
  for (const f of ["srodmiescie/srodmiescie", "mokotow/mokotow", "srodmiescie/staremiasto", "pragapolnoc/praga", "wola/wola", "zoliborz/zoliborz", "wilanow/wilanow"]) for (const e of ["halk", "hikayeler"]) {
    const t = readFileSync(new URL(`../world/areas/varsova/${f}.${e}.ts`, import.meta.url), "utf8");
    assert.doesNotMatch(t, /(?<!\p{L})(żabka|biedronka|mcdonald|starbucks|costa|rossmann|excel|google|facebook|instagram|uber|legia|polonia|mordor|pkp|zus)/iu, f);
    assert.doesNotMatch(t, /polak(lar)? (aptal|sarhoş)|intihar|eroin|esrar|kokain/i, f);
  }
});

test("whoever has a story can be met in the hours it asks for, in every quarter there is", () => {
  for (const s of LISTE) for (const h of semtOf(s.id)?.hikayeler ?? []) {
    const n = semtOf(s.id)!.kisiler.find((q) => q.id === h.kim)!, j = n.job;
    for (const q of h.sahneler) {
      const [a, b] = q.saat ?? [9 * 60, 20 * 60], icinde = (t: number, x: number, y: number): boolean => (t - x + 1440) % 1440 < (y - x + 1440) % 1440;
      let dk = 0;
      for (let t = a; t < b; t += 10) if (icinde(t, n.wake, n.bed) && !(j && "start" in j && (j.kind === "hidden" || j.kind === "commute") && icinde(t, j.start, j.end))) dk += 10;
      assert.ok(dk >= 60, `${h.kim} ${q.id}: ${dk} dakika`);
    }
  }
});
