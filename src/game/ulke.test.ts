// The country of Çete Savaşları: twelve cities, when each opens, and what an old save finds. Run with `npm test`.
import assert from "node:assert/strict";
import { test } from "node:test";

const data = new Map<string, string>();
Object.assign(globalThis, {
  window: { localStorage: { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => data.set(k, v), removeItem: (k: string) => data.delete(k) }, addEventListener() {}, location: { search: "" } },
  document: { hidden: false, addEventListener() {} },
});
const { EXTRA_PHRASE } = await import("../lib/i18n-phrases.ts");
const { applyTicks } = await import("./clock.ts");
const { ALL_MISSIONS, CONTRACTS, HOOD_HARAÇ, HOOD_IDS, JOB_FLAVOR, makeRivals, MARKET_START, NEIGHBORHOODS, hydratePlayer, migrateHood, turfHaraçHourly } = await import("./data.ts");
const { EN_JOB_FLAVOR } = await import("./cete-en-job-flavor.ts");
const { PL_JOB_FLAVOR } = await import("./cete-pl-job-flavor.ts");
const { PL_CONTRACTS, PL_HOODS, PL_JOBS, PL_RIVAL_TITLES } = await import("./cete-pl.ts");
const { englishLog } = await import("./cete-en-log.ts");
const { polishLog } = await import("./cete-pl-log.ts");
const { energyMax, jobSuccessChance, playerCombat, xpToNext } = await import("./formulas.ts");
const { unlockAchievements } = await import("./meta.ts");
const { useGame } = await import("./store.ts");
const { acilisKidemi, acilisSirasi, acikSehirler, SEHIRLER, SEMT_GUCU, sehirOf, siradakiSehir, unvanDili, uzaklik, yeniAcilan, yerel } = await import("./ulke.ts");
import type { NeighborhoodId, Player } from "./types.ts";

type Taslak = Omit<Partial<Player>, "turf"> & { turf?: Partial<Player["turf"]> };
const kisi = (o: Taslak = {}) => hydratePlayer({ name: "Deneme", neighborhood: "eyup", level: 20, cash: 1e6, stamina: 60, health: 100, itibar: 50, contractId: null, ...o });

test("every city has its quarters, and every quarter its words in three languages, its income and somebody who holds it", () => {
  assert.equal(SEHIRLER.length, 12);
  assert.deepEqual(SEHIRLER.flatMap((c) => c.semtler), HOOD_IDS, "the cities list the quarters in the order of the game");
  assert.equal(new Set(NEIGHBORHOODS.map((n) => n.name)).size, NEIGHBORHOODS.length);
  const rivals = makeRivals();
  assert.equal(new Set(rivals.map((r) => r.id)).size, rivals.length);
  assert.equal(new Set(rivals.map((r) => r.name)).size, rivals.length);
  for (const n of NEIGHBORHOODS) {
    assert.ok(EXTRA_PHRASE[n.blurb] && EXTRA_PHRASE[n.perk], `${n.id}: no English`);
    assert.ok(PL_HOODS[n.id]?.blurb && PL_HOODS[n.id]?.perk, `${n.id}: no Polish`);
    assert.ok(HOOD_HARAÇ[n.id] >= 500 && HOOD_HARAÇ[n.id] <= 800, n.id);
    assert.equal(migrateHood(n.id), n.id);
    assert.ok(SEMT_GUCU[n.id]);
  }
  for (const r of rivals) {
    assert.ok(EXTRA_PHRASE[r.title] && PL_RIVAL_TITLES[r.title], `${r.name}: title untranslated`);
    assert.ok(rivals.filter((q) => q.hood === r.hood).length >= 1);
  }
  for (const id of HOOD_IDS) assert.ok(rivals.some((r) => r.hood === id), `nobody holds ${id}`);
});

test("what the card promises a home quarter is what the rules give", () => {
  const plain = kisi({ neighborhood: "eyup" });
  for (const n of NEIGHBORHOODS) {
    const g = SEMT_GUCU[n.id];
    const p = kisi({ neighborhood: n.id });
    assert.equal(energyMax(5, n.id) - 40, /tavanı \+4/.test(n.perk) ? 4 : 0, n.id);
    assert.equal(p.incomeMult, /Emlak geliri \+15%/.test(n.perk) ? 1.15 : 1, n.id);
    assert.equal(playerCombat(p).atk - playerCombat(plain).atk, /Saldırı \+5/.test(n.perk) ? 5 : 0, n.id);
    assert.equal(playerCombat(p).def - playerCombat(plain).def, /Savunma \+8/.test(n.perk) ? 8 : 0, n.id);
    assert.equal(g.kose ?? 1, /Torbacı köşesi \+20%/.test(n.perk) ? 1.2 : 1, n.id);
    assert.equal(g.is?.length ?? 0, /başarı \+6%/.test(n.perk) ? 2 : 0, n.id);
    // the same boss without a home advantage, on the two jobs the card names
    const weak = { level: 1, itibar: 0, inventory: [], equippedWeapon: null } as Taslak;
    for (const id of g.is ?? []) {
      const risk = ALL_MISSIONS.find((m) => m.id === id)!.risk;
      const other = HOOD_IDS.find((h) => !SEMT_GUCU[h].is?.includes(id))!;
      const diff = jobSuccessChance(kisi({ ...weak, neighborhood: n.id }), risk, id) - jobSuccessChance(kisi({ ...weak, neighborhood: other }), risk, id);
      assert.ok(Math.abs(diff - 0.06) < 1e-9, `${n.id}/${id}: ${diff}`);
    }
  }
});

test("from every quarter: the home city is open at once, then one city a level from the third on, the nearest first", () => {
  for (const ev of HOOD_IDS) {
    const order = acilisSirasi(ev);
    assert.equal(order[0], sehirOf(ev));
    assert.equal(new Set(order).size, 12);
    for (let i = 2; i < order.length; i++) assert.ok(uzaklik(order[0]!, order[i - 1]!) <= uzaklik(order[0]!, order[i]!));
    assert.deepEqual(order.map((c) => acilisKidemi(ev, c.id)), [1, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]);
    for (let level = 1; level <= 14; level++) {
      const p = { neighborhood: ev, level };
      assert.equal(acikSehirler(p).length, Math.max(1, Math.min(12, level - 1)), `${ev} at ${level}`);
      assert.equal(siradakiSehir(p) === undefined, level >= 13);
      if (level > 1) assert.equal(yeniAcilan(ev, level - 1, level).length, level >= 3 && level <= 13 ? 1 : 0);
    }
  }
  assert.ok(Math.abs(uzaklik(sehirOf("eyup"), sehirOf("cincin")) - 350) < 15, "İstanbul to Ankara");
});

test("a closed city cannot be touched, not even by a hand-made call, and opens at its level", () => {
  const s = () => useGame.getState();
  data.clear();
  for (const [ev, hedef] of [["eyup", "gebze"], ["baglar", "eyup"], ["comlekci", "tepecik"]] as [NeighborhoodId, NeighborhoodId][]) {
    const kapi = acilisKidemi(ev, sehirOf(hedef).id);
    for (const level of [kapi - 1, kapi]) {
      const rivals = makeRivals(ev);
      const rival = rivals.find((r) => r.hood === hedef)!;
      const kur = () => useGame.setState({ player: kisi({ neighborhood: ev, level }), rivals: rivals.map((r) => ({ ...r })), logs: [] });
      const oynadi: Record<string, boolean> = {};
      for (const [ad, yap] of Object.entries({
        bas: () => s().pressTurf(hedef),
        otur: () => s().sitEsnafBar(hedef),
        ihbar: () => s().snitchHood(hedef),
        vur: () => s().attackRival(rival.id),
        odul: () => s().putBounty(rival.id, 600),
      })) {
        kur();
        const once = JSON.stringify([s().player, s().rivals]);
        yap();
        oynadi[ad] = JSON.stringify([s().player, s().rivals]) !== once;
      }
      assert.deepEqual(oynadi, { bas: level >= kapi, otur: level >= kapi, ihbar: level >= kapi, vur: level >= kapi, odul: level >= kapi }, `${ev} → ${hedef} at level ${level}`);
    }
  }
});

test("a level that opens a city says so once, in three languages", () => {
  const s = () => useGame.getState();
  useGame.setState({ player: kisi({ level: 2, xp: xpToNext(2) - 1 }), rivals: makeRivals(), logs: [] });
  s().pressTurf("eyup");
  assert.equal(s().player!.level, 3);
  const news = s().logs.filter((l) => /yolu açıldı/.test(l.text));
  assert.deepEqual(news.map((l) => l.text), ["Kocaeli yolu açıldı. Gebze, Derince: haraç bekleyen semt çok."]);
  assert.match(englishLog(news[0]!.text), /^The road to Kocaeli is open\. Gebze, Derince/);
  assert.match(polishLog(news[0]!.text), /^Otwarta droga: Kocaeli\. Gebze, Derince/);
});

test("a save from before the country opens as it was, and finds the others in their cities", () => {
  const s = () => useGame.getState();
  data.clear();
  s().loadSlot(1);
  s().createPlayer("Eski", "tarlabasi");
  const eski = makeRivals().slice(0, 13).map((r, i) => ({ ...r, cash: 1000 + i, health: 50 + i, bounty: i }));
  const rest = kisi({ name: "Eski", neighborhood: "tarlabasi", level: 9 });
  const save = { state: { player: { ...rest, turf: { eyup: 12, tarlabasi: 100, kadikoy: 0, sultangazi: 41.5 } }, rivals: eski, logs: [], hiz: 1, market: MARKET_START, savedAt: 5 }, version: 1 };
  assert.equal(s().saveToSlot(1), true);
  const key = [...data.keys()].find((k) => data.get(k)!.includes("Eski"))!;
  assert.ok(key, "the save was written");
  const raw = JSON.parse(data.get(key)!);
  data.set(key, JSON.stringify(raw.state ? { ...raw, state: { ...raw.state, ...save.state } } : { ...raw, ...save.state }));
  assert.equal(s().loadSlot(1), true);
  const { player, rivals } = s();
  assert.equal(player!.neighborhood, "tarlabasi");
  for (const [id, v] of Object.entries({ eyup: 12, tarlabasi: 100, kadikoy: 0, sultangazi: 41.5, cincin: 0, moloz: 0 })) assert.equal(player!.turf[id as NeighborhoodId], v, id);
  assert.deepEqual(rivals.slice(0, 13).map((r) => [r.id, r.name, r.cash, r.health, r.bounty]), eski.map((r) => [r.id, r.name, r.cash, r.health, r.bounty]));
  assert.equal(rivals.length, 38);
  // written and read again it does not grow a second time
  assert.equal(s().saveToSlot(1), true);
  assert.equal(s().loadSlot(1), true);
  assert.equal(s().rivals.length, 38);
  // his own city: the same four quarters, the same income as ever
  const gelir = turfHaraçHourly(hydratePlayer({ ...player!, crew: [], isi: 0 }));
  assert.equal(gelir, Math.round(0.12 * 720 + 540 * 1.2 + 0.415 * 680));
});

test("time does not run in a closed city", () => {
  let s = { player: kisi({ level: 3, isi: 80, turf: { eyup: 90 } }), rivals: makeRivals(), logs: [], market: { ...MARKET_START } } as Parameters<typeof applyTicks>[0];
  const kapali = s.rivals.filter((r) => !["istanbul", "kocaeli"].includes(sehirOf(r.hood).id)).map((r) => ({ ...r }));
  s = applyTicks(s, 400);
  for (const r of kapali) assert.deepEqual(s.rivals.find((q) => q.id === r.id), r, `${r.name} moved`);
  assert.ok(s.rivals.find((r) => r.hood === "gebze")!.cash > makeRivals().find((r) => r.hood === "gebze")!.cash, "in an open one it does");
});

test("a beginner meets beginners at home, whatever city he starts in", () => {
  for (const ev of HOOD_IDS) {
    const rivals = makeRivals(ev);
    const home = rivals.filter((r) => sehirOf(r.hood) === sehirOf(ev));
    assert.ok(Math.min(...home.map((r) => r.level)) === 2, ev);
    assert.ok(home.length >= 2);
    for (const r of rivals.slice(13)) {
      const kapi = acilisKidemi(ev, sehirOf(r.hood).id);
      assert.ok(r.level >= Math.max(2, kapi) && r.level <= Math.max(2, kapi) + 2, `${r.name} is level ${r.level} behind a door of ${kapi}`);
      assert.ok(r.cash > 0 && r.cash <= 24e5);
    }
  }
});

test("away from İstanbul no job, contract or story names a corner of İstanbul", () => {
  const kose = /Merter|Ambarlı|Sarıyer|Kapalıçarşı|Grand Bazaar|Wielki|Karaköy|Eminönü|Boğaz|Bosphorus|Bosfor|Galata|Tarlabaşı|Kadıköy|Eyüp/;
  const all: string[] = [];
  for (const m of ALL_MISSIONS) all.push(m.name, m.desc, EXTRA_PHRASE[m.name]!, EXTRA_PHRASE[m.desc]!, PL_JOBS[m.id]!.name, PL_JOBS[m.id]!.desc);
  for (const c of CONTRACTS) all.push(c.text, EXTRA_PHRASE[c.text]!, PL_CONTRACTS[c.id]!);
  for (const f of [JOB_FLAVOR, EN_JOB_FLAVOR, PL_JOB_FLAVOR] as Record<string, { win: string[]; lose: string[] }>[]) for (const x of Object.values(f)) all.push(...x.win, ...x.lose);
  let changed = 0;
  for (const text of all) {
    assert.equal(yerel(text, "eyup"), text, "in İstanbul the words stay");
    const there = yerel(text, "cincin");
    assert.doesNotMatch(there, kose, text);
    if (there !== text) changed++;
  }
  assert.ok(changed >= 30, `${changed} wordings were exchanged`);
});

test("titles and achievements: four quarters are still four, wherever they are", () => {
  const var_ = (turf: Partial<Player["turf"]>) => unlockAchievements(kisi({ turf })).player.achievements ?? [];
  assert.ok(!var_({ eyup: 5, tarlabasi: 5, kadikoy: 5 }).includes("semt_hepsi"));
  assert.ok(var_({ eyup: 5, tarlabasi: 5, kadikoy: 5, sultangazi: 5 }).includes("semt_hepsi"));
  assert.ok(var_({ eyup: 5, gebze: 5, cincin: 5 }).includes("sehir_uc"));
  assert.ok(!var_({ eyup: 5, gebze: 5, derince: 5 }).includes("sehir_uc"));
  assert.ok(var_(Object.fromEntries(SEHIRLER.map((c) => [c.semtler[0], 1]))).includes("ulke"));
  for (const c of SEHIRLER) for (const lang of ["en", "pl"] as const) assert.notEqual(unvanDili(c.unvan, lang), c.unvan);
  assert.equal(unvanDili("İstanbul'un babası", "en"), "Father of Istanbul");
  assert.equal(unvanDili("Sezon bitti", "pl"), "Koniec sezonu");
});
