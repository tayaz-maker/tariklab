// Apartman · the people who come and go (konuklar.js): cards, lines in three
// languages, the two door stories of each, memory, the phone page, old saves.
import assert from "node:assert/strict";
import test from "node:test";

let lang = "tr";
globalThis.window = globalThis;
window.tlabI18n = { getLang: () => lang, localize: (tr, en) => en || tr, phrase: (value) => value };

const kok = new URL("../public/games/apartman/", import.meta.url);
const al = (ad) => import(new URL(ad, kok));
const M = await al("motor.js");
const E = await al("ekran.js");
const { KISILER } = await al("kisiler.js");
const { MEVSIM_OLAY, olayGovde } = await al("mevsim.js");
const { SORULAR } = await al("grup.js");
const { SAHNELER } = await al("tur.js");
const { BASAMAK, basamak, KONUK, KONUK_OLAY, konukKarar, konukListesi, konukSozu } = await al("konuklar.js");

const act = (s, is) => M.applyAction("apartman", s, is);
const yeni = (ek = {}) => M.kur(M.create("apartman"), { tohum: 2026, bina: "Otuzbirler", ...ek });
const zarci = (x) => () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; };
const ID = Object.keys(KONUK);
const uc = (t) => Array.isArray(t) && t.length === 3 && t.every((x) => typeof x === "string" && x.trim().length > 1);

/** A week of a player who answers the door; `sec` picks a guest's choice by index. */
function hafta(s, z, sec = () => null) {
  const birini = (dizi) => dizi[Math.floor(z() * dizi.length)];
  const ev = s.activeEvent;
  if (ev && !ev.resolved) {
    const i = ev.nodeId.startsWith("konuk-") ? sec(ev) : null;
    act(s, `event-choice:${ev.chainId}:${ev.nodeId}:${(i == null ? birini(ev.choices) : ev.choices[i]).id}`);
  }
  if (s.apt.grupSoru) act(s, `grup:${s.apt.grupSoru.id}:${birini(SORULAR.find((q) => q.id === s.apt.grupSoru.id).c).id}`);
  if (!s.apt.hedef.length && s.apt.hedefAday.length > 1) act(s, `hedef:${s.apt.hedefAday[0].id},${s.apt.hedefAday[1].id}`);
  for (let n = 0; n < 3; n += 1) act(s, `kapi:${birini(s.residents).id}:cay`);
  void SAHNELER;
  act(s, "advance");
  if (s.apt.rapor) act(s, "rapor:kapat");
}
const yil = (tohum, sec) => { const s = yeni({ tohum }); const z = zarci(tohum * 7919 + 1); s.residents.forEach((r) => { r.trust = 90; }); for (let w = 0; w < 47 && !s.ended; w += 1) { s.finance.cash = Math.max(s.finance.cash, 40000); s.residents.forEach((r) => { r.trust = Math.max(r.trust, 80); }); hafta(s, z, sec); } return s; };

test("six guests: adults, three languages, fifteen lines each, nothing said twice", () => {
  assert.deepEqual(ID, ["mazlum", "leyal", "firuze", "cabbar", "bilal", "gurkan"]);
  for (const id of ID) {
    const P = KONUK[id];
    assert.ok(P.yas >= 18 && P.ad && P.esin && uc(P.rol), id);
    const satir = [P.tanisma, ...Object.values(P.an), P.sir, ...P.genel, ...P.dedikodu];
    assert.ok(satir.length >= 15, `${id}: ${satir.length} lines`);
    for (const x of satir) assert.ok(uc(x), `${id}: ${JSON.stringify(x).slice(0, 60)}`);
    for (const i of [0, 1, 2]) assert.equal(new Set(satir.map((x) => x[i])).size, satir.length, `${id} repeats in language ${i}`);
    assert.equal(P.dedikodu.length, 2, `${id} talks about two others`);
    // The polite Polish quotation marks are used in Polish, the curly ones elsewhere.
    for (const x of satir) { assert.ok(x[0].includes("“") && x[1].includes("“"), x[0]); assert.ok(x[2].includes("„"), x[2]); }
  }
});

test("two door stories each: three answers, one of them a refusal that costs closeness, memory for every first answer", () => {
  assert.equal(KONUK_OLAY.length, 12);
  assert.ok(KONUK_OLAY.every((o) => MEVSIM_OLAY.includes(o)));
  const sakin = new Set(Object.keys(KISILER).length ? yeni().residents.map((r) => r.id) : []);
  for (const id of ID) {
    const [bir, iki] = [1, 2].map((n) => KONUK_OLAY.find((o) => o.id === `konuk-${id}-${n}`));
    for (const o of [bir, iki]) {
      assert.ok(uc(o.b) && o.kim.length >= 1 && o.kim.every((k) => sakin.has(k)), o.id);
      assert.equal(o.sec.length, 3, o.id);
      for (const c of o.sec) {
        assert.ok(uc(c.ad) && c.konuk[0] === id && KONUK[id].an[c.konuk[2]], `${o.id}:${c.id}`);
        for (const k of Object.keys(c.etki.guven || {})) assert.ok(sakin.has(k), `${o.id}:${c.id}:${k}`);
      }
      assert.ok(o.sec.some((c) => c.konuk[1] < 0) && o.sec.some((c) => c.konuk[1] >= 20), `${o.id}: a way that hurts and a way that pleases`);
      assert.equal(new Set(o.sec.map((c) => c.konuk[2])).size, 3, o.id);
    }
    // Whoever is pleased, somebody among the neighbours or the guest pays for it.
    for (const c of iki.sec) assert.ok(c.konuk[1] < 0 || Object.values(c.etki.guven || {}).some((v) => v < 0) || (c.etki.kasa || 0) < 0 || c.konuk[1] < 10, `${iki.id}:${c.id}`);
    // The second story begins with what the guest remembers of the first.
    const s = yeni();
    const govdeler = bir.sec.map((c) => { s.apt.konuk = {}; konukKarar(s, c.konuk); return olayGovde(iki, s); });
    assert.ok(govdeler.every(uc));
    for (const i of [0, 1, 2]) assert.equal(new Set(govdeler.map((g) => g[i])).size, 3, `${iki.id} language ${i}`);
    s.apt.konuk = {};
    assert.ok(uc(olayGovde(iki, s)) && uc(olayGovde(bir, s)));
  }
});

test("a guest knocks only when it is their turn, and never the week after another", () => {
  const s = yeni();
  const iki = KONUK_OLAY.find((o) => o.id === "konuk-leyal-2"), bir = KONUK_OLAY.find((o) => o.id === "konuk-leyal-1");
  assert.equal(bir.sart(s), true);
  assert.equal(iki.sart(s), false);
  konukKarar(s, bir.sec[0].konuk);
  assert.equal(bir.sart(s), false);
  assert.equal(iki.sart(s), false, "four weeks have to pass");
  s.week += 1;
  assert.equal(KONUK_OLAY.find((o) => o.id === "konuk-mazlum-1").sart(s), false, "nobody else the week after");
  s.week += 1;
  assert.equal(KONUK_OLAY.find((o) => o.id === "konuk-mazlum-1").sart(s), true);
  assert.equal(iki.sart(s), false);
  s.week += 2;
  assert.equal(iki.sart(s), true);
});

test("closeness has five steps, the last five things are kept, and the secret waits for a confidant", () => {
  assert.deepEqual([0, 19, 20, 40, 60, 80, 100].map(basamak), [0, 0, 1, 2, 3, 4, 4]);
  assert.ok(BASAMAK.every(uc));
  const s = yeni();
  konukKarar(s, ["cabbar", 25, "muzik"]);
  assert.equal(s.apt.konuk.cabbar.g, 35);
  assert.deepEqual(konukSozu(s, "cabbar"), KONUK.cabbar.an.muzik, "the week after, the guest speaks of what was chosen");
  s.week += 3;
  assert.notDeepEqual(konukSozu(s, "cabbar"), KONUK.cabbar.sir, "no secret for an acquaintance");
  konukKarar(s, ["cabbar", 30, "geri"]);
  s.week += 3;
  assert.deepEqual(konukSozu(s, "cabbar"), KONUK.cabbar.sir);
  const gorulen = new Set();
  for (let w = 0; w < 12; w += 1) { s.week += 1; gorulen.add(konukSozu(s, "cabbar")[0]); }
  assert.ok(gorulen.size >= 6, "the weeks after bring other lines, among them news of the others");
  assert.ok([...gorulen].some((x) => KONUK.cabbar.dedikodu.some((d) => d[0] === x)));
  for (let n = 0; n < 9; n += 1) konukKarar(s, ["cabbar", -30, "tamir"]);
  assert.equal(s.apt.konuk.cabbar.an.length, 5);
  assert.equal(s.apt.konuk.cabbar.g, 0);
});

test("a played year: guests arrive at the door, both ways of a story work, the phone page shows them in three languages", () => {
  let gelen = 0, ikinci = 0;
  for (const [tohum, yol] of [[11, 0], [12, 1], [13, 2], [14, 0], [15, 1], [16, 2]]) {
    const gorulen = [];
    const s = yil(tohum, (ev) => { gorulen.push(ev.nodeId); assert.ok(ev.body.length > 40 && ev.choices.length === 3, ev.nodeId); return yol; });
    assert.equal(new Set(gorulen).size, gorulen.length, "no story twice");
    for (const id of gorulen.filter((x) => x.endsWith("-2"))) assert.ok(gorulen.indexOf(id.replace("-2", "-1")) >= 0 && gorulen.indexOf(id.replace("-2", "-1")) < gorulen.indexOf(id), id);
    gelen += gorulen.length; ikinci += gorulen.filter((x) => x.endsWith("-2")).length;
    const liste = konukListesi(s);
    assert.equal(liste.length, new Set(gorulen.map((x) => x.split("-")[1])).size);
    for (const x of liste) {
      const k = s.apt.konuk[x.id];
      assert.ok(k.g >= 0 && k.g <= 100 && k.an.length <= 5 && k.adim >= 1 && k.adim <= 2, x.id);
      assert.ok(uc(x.soz) && uc(x.rol) && uc(x.basamak));
    }
    if (yol === 0 && liste.length) assert.ok(liste.some((x) => x.g >= 35), "the warm way brings people closer");
    if (yol === 2 && liste.length) assert.ok(liste.every((x) => x.g <= 30), "the cold way keeps them strangers");
    for (const dil of ["tr", "en", "pl"]) {
      lang = dil;
      const sayfa = E.defterSayfalari(s).gerisi;
      if (liste.length) { assert.ok(sayfa.includes('class="konuklar"')); for (const x of liste) assert.ok(sayfa.includes(x.ad)); }
      assert.ok(!/undefined|NaN|\[object/.test(sayfa), dil);
    }
    lang = "tr";
  }
  assert.ok(gelen >= 30, `guests at the door in six years: ${gelen}`);
  assert.ok(ikinci >= 18, `second stories in six years: ${ikinci}`);
  assert.ok(gelen <= 72);
});

test("the door story of a guest reads in English and Polish too, with what is remembered", () => {
  const s = yeni();
  konukKarar(s, ["gurkan", 25, "oturdu"]);
  const o = KONUK_OLAY.find((x) => x.id === "konuk-gurkan-2");
  s.activeEvent = { chainId: "mevsim", nodeId: o.id, stage: 0, week: s.week, title: o.b[0], body: olayGovde(o, s)[0], family: "mevsim", choices: o.sec.map((c) => ({ id: c.id, label: c.ad[0] })) };
  for (const [dil, parca] of [["tr", "Sesinizi tanıdım"], ["en", "I know your voice"], ["pl", "Poznaję głos"]]) {
    lang = dil;
    const pano = E.pano ? E.pano(s) : "";
    const metin = typeof pano === "string" && pano ? pano : JSON.stringify(olayGovde(o, s));
    assert.ok(metin.includes(parca) || olayGovde(o, s)[["tr", "en", "pl"].indexOf(dil)].includes(parca), dil);
  }
  lang = "tr";
  act(s, `event-choice:mevsim:${o.id}:isyeri`);
  assert.equal(s.apt.konuk.gurkan.adim, 2);
  assert.equal(s.apt.konuk.gurkan.g, 65);
  assert.equal(s.activeEvent, null);
});

test("a save from before the guests opens, and they start as strangers", () => {
  const s = yeni();
  const z = zarci(5);
  for (let w = 0; w < 6; w += 1) hafta(s, z);
  delete s.apt.konuk; delete s.apt.konukSon;
  const eski = M.normalize("apartman", JSON.parse(JSON.stringify(s)));
  assert.deepEqual(konukListesi(eski), []);
  assert.equal(KONUK_OLAY[0].sart(eski), true);
  for (let w = 0; w < 10; w += 1) hafta(eski, z, () => 0);
  assert.ok(!eski.ended || eski.week > 6);
  const yeniden = M.normalize("apartman", JSON.parse(JSON.stringify(eski)));
  assert.deepEqual(yeniden.apt.konuk || {}, eski.apt.konuk || {}, "what the guests remember survives saving and reading");
});

test("limits of the cast: no amounts or methods, nobody under age, no joke about faith, origin or disability", () => {
  const hepsi = JSON.stringify(KONUK) + JSON.stringify(KONUK_OLAY.map((o) => [o.b, typeof o.g === "function" ? o.g({ apt: {} }) : o.g, o.sec.map((c) => c.ad)]));
  assert.ok(!/intihar|suicide|samobój/i.test(hepsi));
  assert.ok(!/\b\d+\s?(mg|gram|ml)\b/i.test(hepsi));
  assert.ok(!/topal|kör\b|sakat|çingene|gâvur/i.test(hepsi));
});
