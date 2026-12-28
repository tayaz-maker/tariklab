// The rails: only lines that exist, every station joined to its line, all open from the first day; and the journeys on them, asked for at a
// gate like any other. The picture of a journey (ui/street/gecit.ts) is looked at in the page checks: scripts/social-engine/gecit.mjs.
import test from "node:test";
import assert from "node:assert/strict";
import { DAY, TPM, hm, minuteOf } from "../core/time.ts";
import type { World } from "../core/types.ts";
import { createWorld } from "../sim/create.ts";
import { step } from "../sim/engine.ts";
import { gec, kapiAct, kapiView, seferler } from "../sim/gecis.ts";
import { decodeSave, encodeSave } from "../sim/save.ts";
import { FIRST } from "../world/district.ts";
import { SEMTLER, kapilarOf, kayitOf, rayGunu, rayYolu, semtiGetir } from "../world/areas/index.ts";
import { HATLAR, durakAdi, ilkGun, istasyonVar, rayla, semtRayi } from "../world/ulasim.ts";
import { ilceOf } from "../world/turkiye.ts";

const life = (seed: number, at = hm(12)): World => {
  const w = createWorld(seed);
  w.tick += (at - minuteOf(w)) * TPM;
  Object.assign(w.player, { x: 42.5, y: 9.5, money: 50 });
  return w;
};
// At a busy stop one first picks the destination and then the vehicle.
const buttons = (w: World) => {
  const first = kapiView(w).groups.flatMap((g) => g.actions);
  if (!first.some((a) => a.id === "go:kapi:kadikoy")) return first;
  assert.match(first.find((a) => a.id === "go:kapi:kadikoy")!.label, /^Kadıköy · /);
  const page = kapiView(w, "kadikoy");
  assert.equal(page.title, "Kadıköy");
  return page.groups.flatMap((g) => g.actions);
};
const gate = (id: string, tur: string) => kapilarOf(id).find((k) => k.tur === tur)!;
const there = (w: World): void => {
  for (let i = 0; i < 90 * TPM && w.yolda; i++) step(w);
};

test("each line is written once, from end to end, and its stretches hang together", () => {
  assert.equal(new Set(HATLAR.map((h) => `${h.il} ${h.ad}`)).size, HATLAR.length);
  for (const h of HATLAR) {
    const seen = new Set<string>();
    for (const [i, k] of h.kisim.entries()) {
      const d = k.duraklar.split("|");
      assert.ok(d.length > 1 && new Set(d).size === d.length, `${h.ad}: a station twice`);
      if (i) assert.equal(d.filter((s) => seen.has(s)).length, 1, `${h.ad}: a stretch that hangs on nothing`);
      for (const s of d) seen.add(s);
      assert.ok(d.every((s) => durakAdi(s) && !/[@|]/.test(durakAdi(s))));
    }
    assert.match(h.renk, /^#[0-9a-f]{6}$/);
    const center = { ankara: "Kızılay", izmir: "Basmane", istanbul: "Otogar", varsova: "Świętokrzyska" }[h.il]!;
    for (const s of seen) if (s !== center) {
      assert.ok(rayla(h.il, center, s, 0), center + " → " + s);
      assert.ok(rayla(h.il, s, center, 0), s + " → " + center);
    }
  }
});
test("the way is the shortest one, a change of trains takes its time, and commuter trains join the two shores", () => {
  const near = rayla("istanbul", "Ayrılık Çeşmesi", "Kadıköy", 0)!;
  assert.deepEqual([near.bin, near.duraklar, near.hatlar.map((h) => h.ad)], [1, ["Ayrılık Çeşmesi", "Kadıköy"], ["M4"]]);
  const change = rayla("istanbul", "Taksim", "Sultanahmet", 0)!;
  assert.deepEqual(change.hatlar.map((h) => h.ad), ["M2", "T1"]);
  assert.deepEqual(change.duraklar.slice(3, 5), ["Vezneciler", "Laleli–Üniversite"]);
  assert.deepEqual(rayla("istanbul", "Taksim", "Fındıklı", 0)?.hatlar.map(h => h.ad), ["F1", "T1"]);
  assert.equal(Math.round(change.dk * 10), (change.duraklar.length - 2) * 21 + 60);
  const bogaz = rayla("istanbul", "Kadıköy", "Taksim", 0)!;
  assert.deepEqual(bogaz.hatlar.map((h) => h.ad), ["M4", "Marmaray", "M2"]);
  assert.equal(bogaz.bin, 3);
  assert.ok(bogaz.dk > (bogaz.duraklar.length - 1) * 2 + 12);
  assert.deepEqual(rayla("istanbul", "Kadıköy", "Taksim", 1e6), bogaz);
  assert.equal(ilkGun("istanbul", "Üsküdar", "Ümraniye"), 0);
  assert.deepEqual(rayla("istanbul", "Üsküdar", "Ümraniye", 0)?.hatlar.map(h => h.ad), ["M5"]);
  assert.equal(rayla("ankara", "Kızılay", "Kadıköy", 0), null);
});
test("every place that names a station names one that is there, and none has steps down to trains that do not come", async () => {
  for (const s of SEMTLER) {
    if (s.getir) await semtiGetir(s.id);
    const il = ilceOf(s.ilce)!.il;
    if (s.istasyon) assert.ok(istasyonVar(il, s.istasyon), `${s.ad}: ${s.istasyon}`);
    if (kapilarOf(s.id).some((k) => k.tur === "metro")) assert.ok(s.istasyon, `${s.ad} has a way down to the trains, and no station`);
  }
  assert.ok(kayitOf(FIRST)!.istasyon);
  assert.equal(rayGunu("kadikoy", "cankaya"), null, "no train goes from one city to another");
});
test("one takes the M4 from the street of the first day, gets off at the station of the other quarter, and comes back by it", async (t) => {
  await semtiGetir("kadikoy");
  const listed = SEMTLER.slice();
  t.after(() => { SEMTLER.splice(0, SEMTLER.length, ...listed); });
  const w = life(5);
  // Both layouts must show the same line and fare. Exercise both even when new quarters are added.
  SEMTLER.splice(0, SEMTLER.length, ...listed.filter((s) => s.id === FIRST || s.id === "kadikoy"));
  const go = buttons(w).find((a) => a.id === "git:kadikoy:metro")!;
  assert.match(go.label, /^Kadıköy · metroyla \(M4\) · \d+ dk · ₺2,30/);
  SEMTLER.splice(0, SEMTLER.length, ...listed);
  for (const id of ["uskudar", "besiktas", "sisli"]) if (!kayitOf(id)) SEMTLER.push({ id, ilce: id, ad: id });
  assert.ok(kapiView(w).groups.some((g) => g.title === "Nereye?"));
  const crowded = buttons(w).find((a) => a.id === go.id)!;
  assert.match(crowded.label, /^Metroyla \(M4\) · \d+ dk · ₺2,30/);
  assert.equal(crowded.off, go.off);
  SEMTLER.splice(0, SEMTLER.length, ...listed);
  kapiAct(w, go.id);
  assert.equal(w.player.money, 47.7);
  assert.deepEqual([w.yolda!.how, w.yolda!.nerden, w.yolda!.ray], ["metro", FIRST, { hat: "M4", renk: "#e0407f", d: ["Ayrılık Çeşmesi", "Kadıköy"] }]);
  const kept = decodeSave(encodeSave(w));
  assert.deepEqual(kept.yolda, w.yolda);
  there(w);
  const down = gate("kadikoy", "metro");
  assert.deepEqual([w.place, w.player.x, w.player.y], ["kadikoy", down.x, down.y]);
  there(kept);
  assert.equal(encodeSave(kept), encodeSave(w));
  // there is a way down here, so that is where one asks: not at the stop as well
  assert.ok(seferler(w, down).some((s) => s.to === FIRST && s.tur === "metro"));
  assert.ok(!seferler(w, gate("kadikoy", "durak")).some((s) => s.ray));
  Object.assign(w.player, { held: null, sleepUntil: 0, energy: 90, hunger: 5 });
  w.convo = null;
  w.player.career.at = null;
  kapiAct(w, `git:${FIRST}:metro`);
  assert.deepEqual(w.yolda!.ray!.d, ["Kadıköy", "Ayrılık Çeşmesi"]);
  there(w);
  assert.deepEqual([w.place, w.player.x, w.player.y], [undefined, 42.5, 9.5], "and is set down at the stop, where there is no station on the map");
});
test("the trains sleep at night, and are not free of charge", async () => {
  await semtiGetir("kadikoy");
  const night = life(5, 5 * DAY + hm(3)), poor = life(5);
  assert.match(String(buttons(night).find((a) => a.id === "git:kadikoy:metro")!.off), /sefer bitti/);
  poor.player.money = 1;
  assert.match(String(buttons(poor).find((a) => a.id === "git:kadikoy:metro")!.off), /paran yetmiyor/);
});
test("a service that has stopped says when it starts again, and no board has an hour on it that no clock has", async () => {
  await semtiGetir("kadikoy");
  for (const tur of ["iskele", "metro", "durak"] as const)
    for (let h = 0; h < 24; h++) {
      const w = life(5, 5 * DAY + hm(h) + 41), k = kapilarOf("kadikoy").find((q) => q.tur === tur)!;
      w.place = "kadikoy";
      Object.assign(w.player, { x: k.x, y: k.y });
      for (const a of buttons(w)) {
        assert.doesNotMatch(a.label + (a.off ?? ""), /-\d|NaN/, `${tur} ${h}: ${a.label}`);
        if (a.off?.includes("sefer bitti")) assert.match(a.off, /ilki 0[5-9]:\d\d$/);
      }
    }
});
test("transport uses the 2026 network from the first day, including before the old opening date", async (t) => {
  await semtiGetir("kadikoy");
  const was = { ...kayitOf(FIRST)! }, other = { ...kayitOf("kadikoy")! };
  t.after(() => (Object.assign(kayitOf(FIRST)!, was), Object.assign(kayitOf("kadikoy")!, other)));
  Object.assign(kayitOf(FIRST)!, { istasyon: "Üsküdar" });
  Object.assign(kayitOf("kadikoy")!, { istasyon: "Ümraniye" });
  const before = life(5), after = life(5, 241 * DAY + hm(12));
  assert.deepEqual(rayYolu(FIRST, "kadikoy", 240), rayYolu(FIRST, "kadikoy", 241));
  assert.equal(rayYolu(FIRST, "kadikoy", 241)?.hatlar[0].ad, "M5");
  for (const w of [before, after]) {
    const b = buttons(w).find((a) => a.id === "git:kadikoy:metro")!;
    assert.equal(b.off, undefined);
    assert.match(b.label, /M5/);
    kapiAct(w, b.id);
    assert.equal(w.yolda?.ray?.hat, "M5");
    assert.deepEqual(w.yolda?.ray?.d.slice(-2), ["Bulgurlu", "Ümraniye"]);
  }
});
test("whoever comes for the first time is set down where one's vehicle stops, whether or not the quarter was known on setting out", async () => {
  await semtiGetir("kadikoy");
  for (const [how, tur] of [["durak", "durak"], ["dolmus", "durak"], ["metro", "metro"]] as const) {
    const w = life(8);
    kapiAct(w, `git:kadikoy:${how}`);
    w.yolda!.kapi = 0; // as it was put down while the quarter had not yet come over the line
    for (let i = 0; i < 90 * TPM && w.yolda; i++) step(w);
    const k = gate("kadikoy", tur);
    assert.deepEqual([w.player.x, w.player.y], [k.x, k.y], how);
    assert.ok(minuteOf(w) > hm(12));
  }
  const by = life(9);
  gec(by, "kadikoy");
  assert.equal(by.place, "kadikoy");
});

test("2026 Istanbul extensions reach both airports, Sultanbeyli and the nine operating M12 stations", () => {
  const go = (a: string, b: string) => rayla("istanbul", a, b, 0)!;
  assert.deepEqual(go("Halkalı", "İstanbul Havalimanı").hatlar.map(h => h.ad), ["M11"]);
  assert.deepEqual(go("Üsküdar", "Sultanbeyli").hatlar.map(h => h.ad), ["M5"]);
  assert.equal(go("Kadıköy", "Sabiha Gökçen Havalimanı").bin, 1);
  const line = go("60. Yıl Parkı", "Kazım Karabekir@umraniye");
  assert.deepEqual(line.hatlar.map(h => h.ad), ["M12"]);
  assert.equal(Math.round(line.dk * 10), 168);
  assert.deepEqual(line.duraklar, ["60. Yıl Parkı", "Tütüncü Mehmet Efendi", "Sahrayıcedit", "Yenisahra", "Ataşehir", "Finans Merkezi", "Site", "Çarşı", "Kazım Karabekir@umraniye"]);
  assert.equal(line.gun, 0);
  assert.equal(istasyonVar("istanbul", "SBÜ Hastanesi"), false);
  assert.equal(istasyonVar("istanbul", "Atakent"), false);
  assert.deepEqual(go("Bakırköy Sahil", "Kayaşehir Merkez").hatlar.map(h => h.ad), ["M3"]);
  assert.deepEqual(go("Ataköy", "Olimpiyat").hatlar.map(h => h.ad), ["M9"]);
  assert.deepEqual(go("Kadıköy", "Moda").hatlar.map(h => h.ad), ["T3"]);
  assert.equal(go("Kadıköy", "İskele Camii"), null);
  assert.deepEqual(go("Bahariye@kadikoy", "İskele Camii").duraklar.slice(-3), ["Damga Sokak", "Kadıköy İDO", "İskele Camii"]);
  assert.deepEqual(go("Feneryolu", "Finans Merkezi").hatlar.map(h => h.ad), ["Marmaray", "M12"]);
  assert.deepEqual(go("Yenisahra", "Çarşı").hatlar.map(h => h.ad), ["M12"]);
  assert.equal(go("Kayışdağı", "Bostancı@sahil").hatlar[0].ad, "M8");
});

test("the through metro and the commuter branch are both available in Ankara", () => {
  const to = (id: string, end: string) => rayYolu(id, end, 0)!;
  const t = rayla("ankara", "OSB–Törekent", "Koru", 0)!;
  assert.deepEqual(t.hatlar.map(h => h.ad), ["M3", "M1", "M2"]);
  assert.equal(t.bin, 1);
  assert.deepEqual(rayla("ankara", "OSB–Törekent", "Koru", 4000), t);
  assert.deepEqual(to("kecioren", "cankaya").duraklar.slice(-3), ["Gar", "Adliye", "Kızılay"]);
  assert.equal(to("sincan", "mamak").hatlar[0].ad, "Başkentray");
  assert.equal(semtRayi("ankara", kayitOf("etimesgut")!, kayitOf("sincan")!)!.duraklar[0], "Etimesgut");
  assert.equal(to("cankaya", "golbasi"), null);
});

test("the current timetable reaches every registered station, even from a save on day one", async () => {
  for (const s of SEMTLER) if (s.getir) await semtiGetir(s.id);
  for (const s of SEMTLER) {
    const il = ilceOf(s.ilce)!.il;
    if (!s.istasyon) continue;
    for (const t of SEMTLER) {
      if (!t.istasyon || s === t || ilceOf(t.ilce)!.il !== il) continue;
      const y = rayYolu(s.id, t.id, 0);
      assert.ok(y && y.bin >= 1 && y.hatlar.length >= y.bin && y.dk > 0, s.ad + " → " + t.ad);
      assert.equal(y.gun, 0);
    }
  }
  const w = life(102);
  gec(w, "konak");
  const b = seferler(w, gate("konak", "metro"));
  assert.equal(b.find(t => t.to === "bornova")?.off, undefined);
  assert.equal(b.find(t => t.to === "bornova")?.ray?.hatlar[0].ad, "M1");
  assert.deepEqual(rayla("izmir", "Şirinyer", "Gaziemir", 0)?.hatlar.map(h => h.ad), ["İZBAN"]);
  assert.deepEqual(rayla("izmir", "Konak", "Narlıdere Kaymakamlık", 0)?.duraklar.slice(-7), [
    "Balçova", "Çağdaş", "Dokuz Eylül Üniversitesi Hastanesi", "Güzel Sanatlar", "Narlıdere İtfaiye", "100. Yıl Cumhuriyet Şehitlik", "Narlıdere Kaymakamlık",
  ]);
  assert.equal(istasyonVar("izmir", "Buca"), false);
  assert.deepEqual(rayla("izmir", "Halkapınar", "Alsancak Gar", 0)?.duraklar, ["Halkapınar", "Havagazı", "Alsancak Gar"]);
  assert.deepEqual(rayla("izmir", "Atatürk Spor Salonu", "Halkapınar", 0)?.duraklar, ["Atatürk Spor Salonu", "Alsancak Gar", "Alsancak Stadyumu", "Üniversite", "Halkapınar"]);
  assert.equal(rayla("izmir", "Evka-5", "İAOSB Nedim Uysal Lisesi", 0)?.duraklar[1], "Katip Çelebi Üniversitesi");
  assert.equal(rayla("izmir", "İAOSB Nedim Uysal Lisesi", "Evka-5", 0)?.duraklar.length, 2);
  assert.deepEqual(rayla("izmir", "Bostanlı İskele", "Semra Aksu", 0)?.hatlar.map(h => h.ad), ["T1", "T3"]);
});

test("a suburban trip uses the metro scene, costs one fare and survives saving on board", async () => {
  await semtiGetir("sincan");
  await semtiGetir("mamak");
  const w = life(91);
  gec(w, "mamak");
  const k = gate("mamak", "durak");
  Object.assign(w.player, { x: k.x, y: k.y });
  const tr = seferler(w, k).find(s => s.to === "sincan" && s.ray)!;
  assert.deepEqual([tr.tur, tr.ray!.hatlar[0].tur, tr.tl, tr.off], ["metro", "banliyo", 2.3, undefined]);
  kapiAct(w, "git:sincan:metro");
  assert.deepEqual([w.yolda?.how, w.yolda?.ray?.hat, w.player.money], ["metro", "Başkentray", 47.7]);
  const kept = decodeSave(encodeSave(w));
  assert.deepEqual(kept.yolda, w.yolda);
  there(kept);
  assert.equal(kept.place, "sincan");
});

test("the two Karşıyaka terminals have different sailings even before the other maps are loaded", async (t) => {
  await semtiGetir("karsiyaka");
  const listed = SEMTLER.slice();
  t.after(() => { SEMTLER.splice(0, SEMTLER.length, ...listed); });
  for (const id of ["balcova", "bayrakli"]) if (!kayitOf(id)) SEMTLER.push({ id, ilce: id, ad: id });
  const w = life(191);
  gec(w, "karsiyaka");
  const [pier, west] = kapilarOf("karsiyaka").filter(k => k.tur === "iskele");
  assert.deepEqual(seferler(w, pier).map(s => s.to), ["konak"]);
  assert.deepEqual(seferler(w, west).map(s => s.to), ["konak", "balcova"]);
});

test("Istanbul piers serve the 2026 routes, including the Golden Horn, before and after loading the maps", async (t) => {
  const listed = SEMTLER.slice();
  t.after(() => { SEMTLER.splice(0, SEMTLER.length, ...listed); });
  const ports = {
    eminonu: "fatih", balat: "fatih", galata: "beyoglu", besiktas: "besiktas", ortakoy: "besiktas", bebek: "besiktas",
    uskudar: "uskudar", kuzguncuk: "uskudar", eyupsultan: "eyupsultan", sariyer: "sariyer", beykoz: "beykoz", adalar: "adalar",
    kartal: "kartal", maltepe: "maltepe", pendik: "pendik", sultanahmet: "fatih", beyoglu: "beyoglu", karagumruk: "fatih",
  };
  for (const [id, ilce] of Object.entries(ports)) if (!kayitOf(id)) SEMTLER.push({ id, ilce, ad: id });
  const w = life(217);
  function targets(id: string): string[] {
    w.place = id;
    const pier = gate(id, "iskele") ?? { tur: "iskele" as const, ad: id, x: 0, y: 0 };
    return seferler(w, pier).map((s) => s.to).sort();
  }
  const check = () => {
    assert.equal(ilceOf("eyupsultan")!.kiyi, true);
    const halic = ["uskudar", "galata", "balat", "besiktas", "kadikoy"];
    assert.deepEqual(targets("eyupsultan"), halic.slice().sort());
    for (const id of halic) assert.ok(targets(id).includes("eyupsultan"), id);
    assert.deepEqual(targets("balat"), ["eyupsultan", "galata", "uskudar"]);
    assert.deepEqual(targets("eminonu"), ["adalar", "bebek", "besiktas", "beykoz", FIRST, "emirgan", "kadikoy", "kuzguncuk", "ortakoy", "sariyer", "uskudar"]);
    assert.ok(targets("galata").includes("eminonu"));
    for (const id of ["sariyer", "uskudar"]) {
      assert.ok(targets(id).includes("kuzguncuk"));
      assert.ok(!targets("kuzguncuk").includes(id));
    }
    assert.deepEqual(targets("adalar"), ["besiktas", "eminonu", "kadikoy", "kartal", "maltepe", "pendik"]);
    for (const from of targets("adalar")) assert.ok(targets(from).includes("adalar"));
    // the owner's word (28 December 2026): to the rest of Kadıköy one goes from Daramcık by tram, the boat is for the other side of the water
    assert.deepEqual(targets(FIRST), ["besiktas", "eminonu"]);
    assert.ok(!targets("kadikoy").includes(FIRST));
  };
  check();
  for (const id of Object.keys(ports)) if (kayitOf(id)!.getir) {
    await semtiGetir(id);
    assert.equal(!!gate(id, "iskele"), !["sultanahmet", "beyoglu", "karagumruk"].includes(id), id);
  }
  check();
});
