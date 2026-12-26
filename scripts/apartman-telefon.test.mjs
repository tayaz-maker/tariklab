// The manager's own phone: two purses, honest odds, old saves, and every screen in three languages.
import assert from "node:assert/strict";
import test from "node:test";

let lang = "tr";
globalThis.window = globalThis;
window.tlabI18n = { getLang: () => lang, localize: (tr, en) => en || tr, phrase: (value) => value };

const al = (ad) => import(new URL(`../public/games/apartman/${ad}`, import.meta.url));
const M = await al("motor.js");
const T = await al("telefon.js");
const { UYGULAMALAR, telBildirim, telefon } = await al("telefon-ekran.js");
const { aracIndirimi } = await al("oy.js");
const { KISILER, KAPI_NO } = await al("kisiler.js");

const act = (s, is) => M.applyAction("apartman", s, is);
const tel = (s, is) => act(s, `tel:${is}`);
const kopya = (x) => JSON.parse(JSON.stringify(x));
const yeni = (ek = {}) => M.kur(M.create("apartman"), { tohum: 2026, bina: "Otuzbirler", ...ek });
/** The parts of a week that close it, so the phone's own Sunday comes round. */
const hafta = (s, n = 1) => { for (let i = 0; i < n; i += 1) act(s, "advance"); };

test("own money buys, sells and is given away, and never comes out of the building's box", () => {
  const s = yeni();
  s.apt.tel.cuzdan = 60000;
  const kasa = s.finance.cash;
  for (const is of ["al:gitar", "al:hali", "al:mama", "sat:0", "arac:scooter", "arac:motor", "arac:araba", "sat:0", "arac:sat", "zar:yedi:2", "kart"]) tel(s, is);
  assert.equal(s.finance.cash, kasa, "nothing a private person does touches the building's money");
  const cuzdan = s.apt.tel.cuzdan;
  tel(s, "bagis:1");
  assert.equal(s.finance.cash, kasa + 300);
  assert.equal(s.apt.tel.cuzdan, cuzdan - 300);
  tel(s, "bagis:1");
  assert.equal(s.finance.cash, kasa + 300, "once a month");
  assert.equal(s.apt.tel.hareket.reduce((a, x) => a + x.v, 0), s.apt.tel.cuzdan - 60000, "every movement is on the statement");
});

test("a poor manager can buy nothing, and a full cupboard takes nothing more", () => {
  const s = yeni();
  s.apt.tel.cuzdan = 5;
  for (const is of ["al:gitar", "al:mama", "arac:scooter", "bagis:0", "zar:kucuk:0", "kart"]) tel(s, is);
  assert.equal(s.apt.tel.cuzdan, 5);
  assert.deepEqual([s.apt.tel.dolap, s.apt.tel.canta, s.apt.tel.arac], [[], [], null]);
  assert.equal(s.apt.tel.el.n, 0, "a refused bet is not a go");
  s.apt.tel.cuzdan = 90000;
  for (let i = 0; i < 12; i += 1) { tel(s, "al:gitar"); tel(s, "al:kitap"); }
  assert.equal(s.apt.tel.dolap.length, T.DOLAP);
  assert.equal(s.apt.tel.canta.length, 4);
  tel(s, "arac:motor");
  tel(s, "al:hali");
  assert.equal(s.apt.tel.dolap.length, T.DOLAP + 1, "a moped has room for more");
  tel(s, "arac:sat");
  assert.equal(s.apt.tel.arac, "motor", "not while the goods are on it");
});

test("nonsense on the wire changes nothing", () => {
  const s = yeni();
  const once = kopya(s);
  for (const is of ["", ":", "al:", "al:yat", "sat:9", "sat:-1", "sat:x", "arac:ucak", "arac:sat", "vade:7", "vade:-1", "vade:boz", "bagis:9", "ara:r99", "ara:", "hediye:r0:mama", "hatirlat:r99", "zar:yok:0", "zar:kucuk:9", "zar:kucuk", "yok:1:2"]) tel(s, is);
  assert.deepEqual([s.apt.tel, s.finance.cash], [once.apt.tel, once.finance.cash]);
});

test("a deposit leaves the box, cannot be spent, and comes home with what the screen promised", () => {
  const s = yeni();
  s.finance.cash = 12000;
  const [ceyrek, yarim] = T.vadeler(s);
  assert.deepEqual([ceyrek, yarim], [3000, 6000]);
  // 38 % a year, 32 days, 17.5 % withheld: 2.75 % of the sum.
  assert.equal(T.vadeFaizi(6000), Math.round(6000 * 0.38 * 0.825 * 32 / 365));
  tel(s, "vade:1");
  assert.equal(s.finance.cash, 6000);
  assert.equal(T.bankada(s), 6000);
  tel(s, "vade:0");
  assert.equal(s.finance.cash, 6000, "one deposit at a time");
  const bozan = kopya(s);
  tel(bozan, "vade:boz");
  assert.equal(bozan.finance.cash, 12000, "broken early: the money, not the interest");
  const { f } = s.apt.tel.vade;
  const esiz = kopya(s); // the same weeks without a deposit
  esiz.apt.tel.vade = null;
  hafta(s, T.VADE_HAFTA); hafta(esiz, T.VADE_HAFTA);
  assert.equal(s.apt.tel.vade, null);
  assert.equal(s.finance.cash - esiz.finance.cash, 6000 + f);
  assert.equal(telBildirim(s).banka, 1, "the phone says so");
});

test("money in the bank keeps a building with an empty box from being called broke", () => {
  const s = yeni();
  s.finance.cash = -100;
  s.apt.tel.vade = { v: 9000, f: 200, w: s.week + 9 };
  hafta(s, 6);
  assert.ok(!s.runSummary, "nine deposits' worth is not bankruptcy");
});

test("the printed odds are the real ones", () => {
  const kart = T.KART.odul.reduce((a, [p, o]) => a + p * o, 0) / T.KART.b;
  assert.equal(Math.round(kart * 100), 68);
  const yol = Array.from({ length: 11 }, (_, i) => 6 - Math.abs(5 - i)); // ways to throw 2..12
  for (const [a, b, kat] of Object.values(T.ZAR)) {
    const p = yol.slice(a - 2, b - 1).reduce((x, y) => x + y, 0) / 36;
    assert.equal(Math.round(p * kat * 100), 83);
  }
  // And what is dealt, over many weeks and saves.
  let koyulan = 0, donen = 0, kartVe = 0, kartDonen = 0;
  for (let t = 1; t <= 60; t += 1) {
    const s = yeni({ tohum: t * 7919 });
    for (s.week = 1; s.week <= 46; s.week += 1) {
      s.apt.tel.cuzdan = 1e6;
      for (let i = 0; i < T.EL_SINIR; i += 1) {
        const once = s.apt.tel.cuzdan;
        if (i < 3) { tel(s, `zar:${["kucuk", "yedi", "buyuk"][i]}:0`); koyulan += 20; donen += s.apt.tel.cuzdan - once + 20; }
        else { tel(s, "kart"); kartVe += 10; kartDonen += s.apt.tel.cuzdan - once + 10; }
      }
    }
  }
  assert.ok(Math.abs(donen / koyulan - 0.833) < 0.05, `dice give back ${donen / koyulan}`);
  assert.ok(Math.abs(kartDonen / kartVe - 0.68) < 0.12, `cards give back ${kartDonen / kartVe}`);
});

test("five goes a week, a loss is overheard on the stairs, and a reload deals the same hand", () => {
  const s = yeni();
  s.apt.tel.cuzdan = 1e5;
  const ikinci = kopya(s);
  for (let i = 0; i < 9; i += 1) { tel(s, "zar:yedi:2"); tel(ikinci, "zar:yedi:2"); }
  assert.equal(s.apt.tel.el.n, T.EL_SINIR);
  assert.equal(s.apt.tel.son.k, "el-bitti");
  assert.deepEqual(s.apt.tel, ikinci.apt.tel);
  const d = yeni();
  d.apt.tel.cuzdan = 1e5;
  d.apt.tel.oyunNet = -1400;
  const once = M.kisi(d, "r7").trust;
  for (let i = 0; i < 5 && d.apt.tel.uyari === 0; i += 1) tel(d, "zar:yedi:2");
  assert.equal(d.apt.tel.uyari, 1);
  assert.ok(M.kisi(d, "r7").trust < once);
});

test("one call a week, a present every six, and everybody has something they really want", () => {
  const s = yeni();
  const g = (id) => M.kisi(s, id).trust;
  M.kisi(s, "r0").trust = 50; M.kisi(s, "r2").trust = 50;
  tel(s, "ara:r0"); tel(s, "ara:r2");
  assert.deepEqual([g("r0"), g("r2")], [53, 50]);
  s.apt.tel.canta = ["mama", "cicek", "cicek"];
  tel(s, "hediye:r0:cicek");
  assert.equal(g("r0"), 62, "the one they wanted");
  tel(s, "hediye:r0:cicek");
  assert.equal(g("r0"), 62, "not twice in a row");
  tel(s, "hediye:r2:mama");
  assert.equal(g("r2"), 53);
  assert.equal(s.apt.tel.sevdi.r0, "cicek");
  const seven = Object.values(T.HEDIYE).flatMap((x) => x.sever);
  assert.deepEqual([...seven].sort(), Object.keys(KAPI_NO).filter((id) => M.kisi(s, id)).sort(), "every council member once");
  assert.ok(Object.keys(KISILER).length >= seven.length);
});

test("a reminder brings a month's dues from a friend and a cold shoulder from the rest", () => {
  const s = yeni();
  const [a, b] = Object.keys(s.apt.borc).filter((id) => s.apt.borc[id] > 0 && !s.apt.taksit[id]);
  assert.ok(a && b);
  M.kisi(s, a).trust = 60; M.kisi(s, b).trust = 20;
  const kasa = s.finance.cash, borc = s.apt.borc[a];
  tel(s, `hatirlat:${a}`);
  assert.equal(s.finance.cash - kasa, borc - s.apt.borc[a]);
  assert.ok(s.apt.borc[a] < borc && s.apt.borc[a] >= 0);
  const kaldi = s.apt.borc[b];
  tel(s, `hatirlat:${b}`);
  assert.equal(s.apt.borc[b], kaldi, "one reminder a week");
  s.apt.tel.hatir = -9;
  tel(s, `hatirlat:${b}`);
  assert.equal(s.apt.borc[b], kaldi);
  assert.ok(M.kisi(s, b).trust < 20);
});

test("a vehicle makes the building's own repairs cheaper, as long as it has fuel", () => {
  for (const [id, x] of Object.entries(T.ARAC)) assert.equal(aracIndirimi({ apt: { tel: { arac: id } } }), x.ind, id);
  const s = yeni();
  const m = M.acikMeseleler(s).find((x) => x.system);
  const once = M.fiyat(s, "durable-maintenance", m);
  s.apt.tel.cuzdan = 30000;
  tel(s, "arac:araba");
  assert.ok(M.fiyat(s, "durable-maintenance", m) < once);
  s.apt.tel.cuzdan = -1000;
  hafta(s);
  assert.equal(s.apt.tel.yatti, true);
  assert.equal(aracIndirimi(s), 0);
});

test("second-hand prices move by the week, stay in their band and sell for a little less", () => {
  const s = yeni();
  for (const id of Object.keys(T.ESYA)) {
    const f = Array.from({ length: 46 }, (_, i) => T.esyaFiyat(s, id, i + 1));
    assert.ok(new Set(f).size > 15, id);
    assert.ok(Math.min(...f) >= T.ESYA[id].b * 0.73 && Math.max(...f) <= T.ESYA[id].b * 1.31, id);
    assert.ok(T.esyaSatis(s, id) < T.esyaFiyat(s, id));
  }
});

test("a save from before the phone gets one, and keeps everything it had", () => {
  const s = yeni();
  hafta(s, 3);
  const eski = kopya(s);
  delete eski.apt.tel;
  const n = M.normalize("apartman", kopya(eski));
  assert.deepEqual(n.apt.tel, T.telKur());
  for (const k of Object.keys(eski.apt)) assert.deepEqual(n.apt[k], eski.apt[k], k);
  assert.equal(n.finance.cash, eski.finance.cash);
  const yarim = kopya(s);
  yarim.apt.tel = { cuzdan: 77 };
  assert.deepEqual(M.normalize("apartman", yarim).apt.tel, { ...T.telKur(), cuzdan: 77 });
});

test("every app is drawn in three languages, whatever has just happened", () => {
  const s = yeni();
  s.apt.tel.cuzdan = 1e5;
  const isler = ["al:gitar", "al:kitap", "al:mama", "sat:0", "al:pikap", "ara:r0", "hediye:r1:mama", "arac:motor", "vade:1", "vade:boz", "vade:0", "bagis:0", "zar:kucuk:1", "zar:yedi:1", "kart", "muayene", "ilaclama", ...Object.keys(s.apt.borc).map((id) => `hatirlat:${id}`)];
  const sayfalar = [null, ...UYGULAMALAR.map((x) => x.id), ...Object.keys(KAPI_NO).filter((id) => M.kisi(s, id)).map((id) => `kisi-${id}`)];
  for (const is of [null, ...isler]) {
    if (is) tel(s, is);
    for (const uyg of sayfalar) {
      const dil = {};
      for (lang of ["tr", "en", "pl"]) {
        const x = telefon(s, { uyg, bahis: 1 });
        dil[lang] = x.replace(/<[^>]+>/g, " ");
        assert.doesNotMatch(x, /undefined|NaN|\[object|\{[a-z]\}/, `${uyg} ${lang} after ${is}`);
        for (const [, etiket] of x.matchAll(/<button[^>]*aria-label="([^"]*)"/g)) assert.ok(etiket.trim());
        if (lang !== "tr") assert.doesNotMatch(dil[lang].replace(/Döllük|Yaraklı|Dalıyarak|Yarakaltı|Götaltı/g, ""), /\b(Cüzdan|Haftalık|Kasada|Satın al|Hediye|Takas)\b/, `${uyg} ${lang}`);
      }
      assert.notEqual(dil.tr, dil.en); assert.notEqual(dil.en, dil.pl);
    }
  }
  lang = "tr";
});

test("e-Vatandaş reads the building as it is, and its two applications do what they say, no more often than they say", () => {
  const s = yeni(), sayfa = () => telefon(s, { uyg: "vatandas" }), oku = () => sayfa().replace(/<[^>]+>/g, " ");
  const once = JSON.stringify(s); sayfa(); assert.equal(JSON.stringify(s), once, "opening it changes nothing");
  assert.match(oku(), /Henüz muayene yok/); assert.doesNotMatch(sayfa(), /<input|<form|şifre|e-?devlet/i);
  const temiz = s.building.parts.find((p) => p.id === "temizlik"), t0 = temiz.condition, kasa = s.finance.cash, cuzdan = s.apt.tel.cuzdan;
  tel(s, "ilaclama"); const t1 = s.building.parts.find((p) => p.id === "temizlik").condition;
  assert.ok(t1 > t0 && t1 <= t0 + 4); tel(s, "ilaclama"); assert.equal(s.building.parts.find((p) => p.id === "temizlik").condition, t1, "once in twelve weeks");
  assert.deepEqual([s.finance.cash, s.apt.tel.cuzdan], [kasa, cuzdan], "free of charge");
  // The label is the one the season's own inspection would give, and a red one closes the lift.
  for (const [hal, renk] of [[80, "yesil"], [60, "mavi"], [45, "sari"], [20, "kirmizi"]]) {
    const b = yeni(); b.building.parts.find((p) => p.id === "asansor").condition = hal; tel(b, "muayene");
    assert.equal(b.apt.etiket.renk, renk); assert.equal((b.apt.kapali.asansor || 0) >= b.week, renk === "kirmizi");
    const g = b.residents.map((r) => r.trust); tel(b, "muayene"); assert.deepEqual(b.residents.map((r) => r.trust), g, "not twice in a season");
    assert.equal(T.muayeneBekle(b), T.MUAYENE_ARA); b.week += T.MUAYENE_ARA; assert.equal(T.muayeneBekle(b), 0);
  }
  const eski = kopya(yeni()); delete eski.apt.tel.ilaclama; delete eski.apt.etiket; assert.equal(T.ilaclamaBekle(M.normalize("apartman", eski)), 0, "an old save may apply at once");
});
