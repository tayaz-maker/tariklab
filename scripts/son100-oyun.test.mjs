// Son 100 Gün: the rules, the texts, the balance and every save it has ever written.
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import test from "node:test";
import * as M from "../public/games/son-100-gun/motor.js";
import * as K from "../public/games/son-100-gun/kayit.js";
import * as E1 from "../public/games/son-100-gun/eski/pov.js";
import { HAYATLAR } from "../public/games/son-100-gun/icerik/hayatlar.js";
import { ISLER } from "../public/games/son-100-gun/icerik/isler.js";
import { HABER, ISTEKLER, SAHNELER } from "../public/games/son-100-gun/icerik/yakinlar.js";
import { KARTLAR, TEKLIF } from "../public/games/son-100-gun/icerik/olaylar.js";
import * as SON from "../public/games/son-100-gun/icerik/sonlar.js";
import { ARAYUZ, ekle, yaz } from "../public/games/son-100-gun/dil.js";
import { PL, PL_ARAYUZ } from "../public/games/son-100-gun/dil-pl.js";
import { TIPLER, oyna, uretec } from "./son100-policies.mjs";

const KOK = new URL("../public/games/son-100-gun/", import.meta.url);
const read = (f) => readFileSync(new URL(f, KOK), "utf8");
const copy = (v) => JSON.parse(JSON.stringify(v));
const eskiler = JSON.parse(readFileSync(new URL("./fixtures/son-100-gun/v1-saves.json", import.meta.url), "utf8")).saves;
const LIVES = HAYATLAR.map((h) => h.id);

/** Every pair [Turkish, English] in the content, with the way to it. */
function ciftler(x, yol = "", out = []) {
  if (Array.isArray(x) && x.length === 2 && typeof x[0] === "string" && typeof x[1] === "string") out.push([x, yol]);
  else if (x && typeof x === "object") for (const [k, v] of Object.entries(x)) if (!["sonra", "hayat", "evre"].includes(k)) ciftler(v, `${yol}.${k}`, out);
  return out;
}
const ICERIK = ciftler({ HAYATLAR, kart: Object.fromEntries(M.tumKartlar().map((k) => [k.id, k])), ISLER, ISTEKLER, SAHNELER, HABER, ...SON });

test("every text stands in Turkish, English and Polish, with known names in it", () => {
  assert.ok(ICERIK.length > 2000, `${ICERIK.length} texts`);
  for (const [[tr, en], yol] of ICERIK) {
    if (!tr && !en && /EKSILME\.0|yuzlesme/.test(yol)) continue;
    assert.ok(tr.trim() && en.trim(), `${yol}: empty`);
    for (const m of tr.matchAll(/\{(\w+)(?::(\w+))?\}/g)) assert.match(m[0], /^\{(kin|friend|young|who)(:(e|i|in|de|den|le))?\}$/, `${yol}: ${m[0]}`);
    for (const m of en.matchAll(/\{[^}]*\}/g)) assert.match(m[0], /^\{(kin|friend|young|who)\}$/, `${yol}: ${m[0]}`);
    const pl = PL[en];
    assert.ok(pl?.trim(), `${yol}: no Polish for ${en}`);
    for (const m of pl.matchAll(/\{[^}]*\}/g)) assert.match(m[0], /^\{(kin|friend|young|who)\}$/, `${yol}: ${m[0]}`);
    assert.doesNotMatch(pl, /(łeś|łaś|łbyś|łabyś)(?!\p{L})/u, `${yol}: the player has no gender (${pl})`);
    for (const t of [tr, en, pl]) {
      assert.doesNotMatch(t, /—|undefined|\bnull\b|TODO/, yol);
      assert.equal((t.match(/"/g) || []).length % 2, 0, `${yol}: an open quotation mark`);
    }
  }
  for (const [[tr, en], yol] of ciftler(ARAYUZ)) {
    assert.ok(tr && en, yol);
    assert.ok(PL_ARAYUZ[en], `${yol}: no Polish for the label ${en}`);
  }
});

test("Turkish endings of the nine names", () => {
  assert.deepEqual(["Selma", "Ferit", "Can", "Rıza", "İpek", "Kerem"].map((a) => [ekle(a, "e"), ekle(a, "in"), ekle(a, "den"), ekle(a, "le")].join(" ")), [
    "Selma’ya Selma’nın Selma’dan Selma’yla", "Ferit’e Ferit’in Ferit’ten Ferit’le", "Can’a Can’ın Can’dan Can’la", "Rıza’ya Rıza’nın Rıza’dan Rıza’yla", "İpek’e İpek’in İpek’ten İpek’le", "Kerem’e Kerem’in Kerem’den Kerem’le",
  ]);
  assert.equal(yaz(["{young:in} \"evi\"", ""], { hayat: "usta" }), "Elif’in “evi”");
});

test("cards: known effects, a way out of every one, a line in the book for every weight on the scale", () => {
  const FX = new Set(["b", "p", "h", "t", "all", "who", ...M.KIM]);
  for (const k of M.tumKartlar()) {
    assert.ok(k.sec.length >= 2, `${k.id}: a choice needs two ways`);
    assert.ok(k.sec.some((o) => !o.beden && !o.para && !o.sart), `${k.id}: every way can be shut`);
    assert.equal(new Set(k.sec.map((o) => o.id)).size, k.sec.length, k.id);
    if (!k.donen || k.id !== "savunma") assert.ok(existsSync(new URL(`resim/${k.yer}.webp`, KOK)), `${k.id}: picture ${k.yer}`);
    for (const o of k.sec) {
      const dallar = o.risk ? [o, o.risk.iyi, o.risk.kotu] : [o];
      if (o.risk) assert.ok(o.risk.p > 0.1 && o.risk.p < 0.9 && o.risk.iyi.son && o.risk.kotu.son, `${k.id}/${o.id}`);
      else assert.ok(o.son, `${k.id}/${o.id}: no answer`);
      for (const d of dallar) {
        for (const f of Object.keys(d.fx || {})) assert.ok(FX.has(f), `${k.id}/${o.id}: ${f}`);
        if (d.fx?.t && k.id !== "savunma") assert.ok(d.defter, `${k.id}/${o.id}: the scale moves without a line in the book`);
        if (d.defter) assert.ok(d.fx?.t, `${k.id}/${o.id}: a line that weighs nothing`);
        for (const [n, id] of d.sonra || []) assert.ok(n >= 1 && M.kart(id)?.donen, `${k.id}/${o.id}: ${id}`);
        if (d.soz) assert.ok(M.istek(d.soz), d.soz);
      }
    }
  }
  const donen = new Set(M.tumKartlar().flatMap((k) => k.sec.flatMap((o) => (o.sonra || []).map(([, id]) => id))));
  for (const k of KARTLAR.filter((x) => x.donen)) assert.ok(donen.has(k.id) || ["haber", "son-gece", "savunma", "bos-gun", "yuzlesme", "duydu"].includes(k.id), `${k.id} never comes back`);
  // More than twice the first edition, and each life has events, tasks and people of its own.
  assert.ok(M.tumKartlar().length > 150, `${M.tumKartlar().length} cards`);
  for (const id of LIVES) {
    assert.equal(ISLER.filter((i) => !i.hayat || i.hayat.includes(id)).length, 8, `${id}: eight things to choose from`);
    assert.ok(KARTLAR.filter((k) => k.hayat?.includes(id)).length >= 4, id);
    for (const kim of M.KIM) {
      assert.equal(ISTEKLER.filter((i) => i.hayat === id && i.kim === kim).length, 2, `${id}/${kim}: two requests`);
      assert.equal(SAHNELER[id][kim].length, 3, `${id}/${kim}: three visits`);
    }
  }
});

test("the subject is told with restraint: no suicide, no doses, no minors in adult scenes, no real drug names", () => {
  for (const [[tr, en], yol] of ICERIK) {
    assert.doesNotMatch(tr, /intihar|canına kıy|kendini öldür|kendini as|hayatına son/i, yol);
    assert.doesNotMatch(en, /suicid|kill (yourself|myself|himself|herself)|end (your|my) (own )?life|overdos/i, yol);
    assert.doesNotMatch(tr + en, /\b\d+\s?(mg|ml|miligram|gram|tablet|hap)\b/i, `${yol}: an amount`);
    assert.doesNotMatch(tr + en, /morfin|morphine|fentan|oksikodon|oxycod|tramadol|eroin|heroin|kokain|cocaine/i, `${yol}: a real substance`);
  }
  for (const h of HAYATLAR) for (const k of M.KIM) assert.ok(h.kisi[k].yas >= 21, h.kisi[k].ad);
  assert.match(ARAYUZ.yasM[0], /yetişkinler için/);
  assert.match(read("uygulama.js"), /EK_ANAHTAR\.yas\) === "1"/, "nobody plays past the question of age");
});

test("the aim is on the table in the first minute: three things chosen, three steps each", () => {
  for (const id of LIVES) {
    const s = M.yeni(id, 9);
    assert.equal(s.kart.id, "haber");
    assert.ok(M.sec(s, "kufur"));
    assert.ok(M.ilerle(s));
    assert.equal(s.ekran, "liste", "the second screen is the list");
    const l = M.secilebilirIsler(s).map((i) => i.id);
    assert.ok(!M.listeYaz(s, l.slice(0, 2)) && !M.listeYaz(s, [l[0], l[0], l[1]]) && !M.listeYaz(s, [l[0], l[1], "nothing"]));
    assert.ok(M.listeYaz(s, l.slice(0, 3)));
    assert.equal(s.ekran, "gun");
    for (const i of s.isler) assert.equal(M.isBul(i.id).adimlar.length, M.ADIM_SAYISI);
    const ozel = ISLER.filter((i) => i.hayat?.includes(id));
    assert.equal(ozel.length, 2, `${id}: two tasks nobody else has`);
  }
});

test("a promise has a date: kept, it is remembered; broken, it comes back to the door", () => {
  let bozuk = 0, tutulan = 0;
  for (const h of LIVES) for (let seed = 1; seed <= 40; seed += 1) {
    const s = oyna(h, seed, "rastgele");
    for (const z of s.sozler) {
      const i = M.istek(z.id);
      assert.notEqual(z.d, "acik", "nothing stays open after the end");
      if (z.d === "tutuldu") { tutulan += 1; assert.ok(s.gunluk.some((x) => x.k === `soz:${z.id}`)); assert.ok(s.defter.some((d) => d.k === `tuttu:${z.id}` && d.y > 0)); }
      if (z.d === "bozuldu") {
        bozuk += 1;
        assert.ok(s.defter.some((d) => d.k === `bozdu:${z.id}` && d.y < 0));
        const geldi = s.gunluk.some((x) => x.k === "yuzlesme" && x.kim === i.kim), bekliyor = s.gelecek.some((x) => x.id === "yuzlesme" && x.soz === z.id);
        assert.ok(geldi || bekliyor, `${h}/${seed}: ${z.id} was forgotten`);
        if (bekliyor && !geldi) assert.ok(s.erken || z.son >= M.HAFTA - 5, `${h}/${seed}: ${z.id} had time to come back`);
      }
    }
  }
  assert.ok(bozuk > 60 && tutulan > 40, `${bozuk} broken, ${tutulan} kept`);
});

test("the three live: they sulk, forgive, drop by, find out and remember", () => {
  const gorulen = { kus: 0, baris: 0, ugradi: 0, sustu: 0, duydu: 0, hatir: new Set() };
  for (const h of LIVES) for (let seed = 1; seed <= 30; seed += 1) {
    const s = M.yeni(h, seed), rng = uretec(seed);
    let once = {};
    while (s.ekran !== "son") {
      for (const k of M.KIM) {
        if (once[k] === true && !s.kisi[k].kus) gorulen.baris += 1;
        if (once[k] === false && s.kisi[k].kus) gorulen.kus += 1;
        once[k] = s.kisi[k].kus;
      }
      if (s.ekran === "liste") M.listeYaz(s, M.secilebilirIsler(s).slice(0, 3).map((i) => i.id));
      else if (s.ekran === "gun") { const l = M.eylemler(s).filter((e) => !e.bitti); assert.ok(M.eylem(s, l[Math.floor(rng() * l.length)].id)); }
      else if (s.kart) {
        if (s.kart.id === "duydu") gorulen.duydu += 1;
        const kim = s.kart.kim || M.kart(s.kart.id).kim;
        if (M.KIM.includes(kim)) { const ne = M.hatirSatiri(s, kim); if (ne) { gorulen.hatir.add(ne); assert.ok(SON.HATIR[ne], ne); } }
        const l = M.secenekler(s).filter((o) => !M.engel(s, o));
        const r = M.sec(s, l[Math.floor(rng() * l.length)].id);
        for (const x of r.hafta?.satir || []) if (x.k in gorulen) gorulen[x.k] += 1;
      } else assert.ok(M.ilerle(s));
    }
  }
  for (const k of ["kus", "baris", "ugradi", "sustu", "duydu"]) assert.ok(gorulen[k] > 10, `${k}: ${gorulen[k]}`);
  assert.ok(gorulen.hatir.size >= 7, [...gorulen.hatir].join());
});

test("balance: no ending is everybody's, the aim can be reached, and one button does not lead to Heaven", () => {
  const N = 120, hepsi = new Set(), pay = {};
  for (const tip of TIPLER) {
    const c = {}, y = { cennet: 0, araf: 0, cehennem: 0 };
    let bitti = 0, erken = 0;
    for (const h of LIVES) for (let seed = 1; seed <= N; seed += 1) {
      const s = oyna(h, seed, tip);
      c[s.son.id] = (c[s.son.id] || 0) + 1;
      hepsi.add(s.son.id);
      y[s.son.yer] += 1;
      bitti += s.son.biten === 3;
      erken += s.son.erken;
    }
    const n = N * LIVES.length;
    pay[tip] = { enCok: Math.max(...Object.values(c)) / n, bitti: bitti / n, erken: erken / n, ...Object.fromEntries(Object.entries(y).map(([k, v]) => [k, v / n])) };
  }
  assert.ok(pay.rastgele.enCok <= 0.35, `random play: one ending takes ${pay.rastgele.enCok}`);
  assert.ok(pay.rastgele.bitti < 0.1, "chance does not finish the list");
  assert.ok(pay.rastgele.cennet < 0.1 && pay.rastgele.cehennem > 0.1 && pay.rastgele.cehennem < 0.45, JSON.stringify(pay.rastgele));
  for (const tip of ["ilk", "son"]) assert.ok(pay[tip].cennet < 0.2 && pay[tip].erken > 0.6, `${tip}: ${JSON.stringify(pay[tip])}`);
  assert.ok(pay.hedef.bitti > 0.85 && pay.hedef.cennet > 0.5 && pay.hedef.araf > 0.08, JSON.stringify(pay.hedef));
  assert.ok(pay.iyi.cennet > 0.85 && pay.iyi.bitti < 0.75, `kindness costs time: ${JSON.stringify(pay.iyi)}`);
  assert.ok(pay.kotu.cehennem > 0.85, JSON.stringify(pay.kotu));
  assert.ok(pay.keyif.erken > 0.9, "nights out are paid for by the body");
  assert.deepEqual([...hepsi].sort(), Object.keys(SON.SONLAR).sort(), "all nine endings are reached");
  assert.equal(Object.keys(SON.SONLAR).length, 9);
});

test("two games are not alike, least of all for whoever has played before", () => {
  let ilk = 0, sonra = 0, n = 0;
  const olay = (s) => s.olaylar.filter((k) => !["haber", "son-gece"].includes(k) && !k.startsWith("kirilma"));
  for (const h of LIVES) for (let seed = 1; seed <= 60; seed += 1) {
    const a = new Set(olay(oyna(h, seed, "iyi"))), b = olay(oyna(h, seed + 500, "iyi")), c = olay(oyna(h, seed + 500, "iyi", { bilinen: [...a] }));
    ilk += b.filter((k) => a.has(k)).length / b.length;
    sonra += c.filter((k) => a.has(k)).length / c.length;
    n += 1;
    assert.equal(new Set(b.filter((k) => !["yuzlesme", "duydu", "bos-gun"].includes(k))).size, b.filter((k) => !["yuzlesme", "duydu", "bos-gun"].includes(k)).length, "no event twice in one life");
  }
  assert.ok(sonra / n < 0.5, `second game shares ${sonra / n}`);
  assert.ok(sonra < ilk, "events already met step back");
});

test("Mahir's offers work at once and are paid for later, by somebody close", () => {
  assert.equal(TEKLIF.length, 6);
  const s = M.yeni("usta", 3);
  Object.assign(s, { kart: { id: "teklif-gun" }, ekran: "kapi", t: 3, b: 40, isler: [] });
  M.sec(s, "imza");
  assert.equal(s.b, 60);
  assert.equal(s.imza, 1);
  assert.deepEqual(s.gelecek, [{ t: 6, id: "mahir-gun", kim: "friend" }]);
  for (const k of TEKLIF) assert.ok(k.sec.some((o) => o.id === "hayir" && o.fx.t > 0) && k.sec.some((o) => o.imza && o.geri && o.fx.t <= -4), k.id);
});

test("loading cannot change a result: same seed, same choices, same game", () => {
  for (const h of LIVES) assert.deepEqual(oyna(h, 31, "rastgele"), oyna(h, 31, "rastgele"));
  const s = oyna("usta", 8, "iyi");
  assert.notEqual(s.gunluk.length, 0);
  assert.equal(M.sec(s, "kabul"), null, "nothing happens after the end");
  assert.equal(M.ilerle(s), false);
});

test("a save holds the whole state on every screen and goes on exactly where it was", () => {
  const ekranlar = new Set();
  for (const h of LIVES) for (const seed of [4, 5, 6]) {
    let s = M.yeni(h, seed);
    const rng = uretec(seed), rng2 = uretec(seed), diger = M.yeni(h, seed);
    const adim = (x, r) => {
      if (x.ekran === "liste") return M.listeYaz(x, M.secilebilirIsler(x).slice(2, 5).map((i) => i.id));
      if (x.ekran === "gun") { const l = M.eylemler(x).filter((e) => !e.bitti); return M.eylem(x, l[Math.floor(r() * l.length)].id); }
      if (["kapi", "eylem", "esik"].includes(x.ekran)) { const l = M.secenekler(x).filter((o) => !M.engel(x, o)); return M.sec(x, l[Math.floor(r() * l.length)].id); }
      return M.ilerle(x);
    };
    while (s.ekran !== "son") {
      ekranlar.add(s.ekran);
      const geri = K.oku(K.yaz(s));
      assert.deepEqual(geri.s, copy(s), `${h}/${seed} on ${s.ekran} in week ${s.t}`);
      s = geri.s;
      adim(s, rng);
      adim(diger, rng2);
    }
    assert.deepEqual(copy(s), copy(diger));
    assert.deepEqual(K.oku(K.yaz(s)).s, copy(s), "a finished game opens at its ending");
  }
  assert.deepEqual([...ekranlar].sort(), ["an", "defter", "eylem", "esik", "gun", "kapi", "liste", "sonuc"].sort());
});

test("damaged and foreign saves never crash, never lie and are never thrown away", () => {
  assert.equal(K.oku(null), null);
  for (const ham of ["not json", "7", "null", "[]", "{}", '{"v":2}', '{"v":2,"hayat":"nobody"}', '{"v":3,"hayat":"usta"}', '{"v":1,"scenario":"nobody","took":[]}', '{"v":2,"hayat":"usta","ekran":"son"}']) assert.deepEqual(K.oku(ham), { bozuk: true }, ham);
  const s = oyna("cevirmen", 12, "hedef");
  const orta = M.yeni("cevirmen", 12);
  M.sec(orta, "simit"); M.ilerle(orta); M.listeYaz(orta, ["deniz", "ceviri", "itiraf"]);
  // A card or a task that has left the game since: the day is offered again, the list written anew, nothing else is lost.
  const kayipKart = K.oku(JSON.stringify({ ...orta, ekran: "kapi", kart: { id: "gone" } })).s;
  assert.equal(kayipKart.ekran, "gun");
  const kayipIs = K.oku(JSON.stringify({ ...orta, t: 4, isler: [{ id: "gone", adim: 2, bitti: -1 }, { id: "deniz", adim: 2, bitti: -1 }, { id: "ceviri", adim: 0, bitti: -1 }] })).s;
  assert.deepEqual([kayipIs.ekran, kayipIs.armagan], ["liste", 1]);
  const kotu = K.oku(JSON.stringify({ ...orta, b: 1e9, h: "x", p: null, terazi: -500, t: 99, kisi: { kin: { bag: -4, kus: "yes" } }, defter: [null, { k: 1 }], bayrak: [3, "agri"], yeniAlan: { kalsin: true } })).s;
  assert.deepEqual([kotu.b, kotu.h, kotu.p, kotu.terazi, kotu.t, kotu.kisi.kin.bag, kotu.kisi.kin.kus, kotu.defter, kotu.bayrak], [100, 32, 15, -100, 19, 0, false, [], ["agri"]]);
  assert.deepEqual(kotu.yeniAlan, { kalsin: true }, "a field this version does not know is kept");
  assert.ok(s.son);
  // An ending nobody knows: a finished save is not readable, a running one goes on without it. One such save used to stop the whole first screen.
  for (const son of [{ id: "gone" }, { id: "toString" }, [], "x", 7, true]) {
    assert.deepEqual(K.oku(JSON.stringify({ ...s, son })), { bozuk: true }, JSON.stringify(son));
    const suren = K.oku(JSON.stringify({ ...orta, son })).s;
    assert.deepEqual([suren.son, suren.ekran, suren.t], [null, orta.ekran, orta.t], JSON.stringify(son));
  }
});

test("real saves of the first edition: the frozen engine still reads each one to the last number", () => {
  assert.equal(E1.SAVE_PREFIX, K.ONEK, "the key has not moved");
  assert.ok(eskiler.length >= 10);
  for (const { ad, raw, beklenen: b } of eskiler) {
    const e = E1.restore(raw);
    assert.deepEqual({ day: e.day, body: e.body, money: e.money, peace: e.peace, mark: e.mark, people: e.people, job: e.job, flags: e.flags, ending: e.ending && e.ending.id, steps: e.log.length }, b, ad);
  }
});

test("real saves of the first edition go on in the new one: same life, same day, same people, the original kept inside", () => {
  let suren = 0;
  for (const { ad, raw, beklenen: b } of eskiler) {
    const r = K.oku(raw);
    if (b.ending) {
      assert.equal(r.eskiSon.ending.id, b.ending, `${ad}: a finished game shows its own ending`);
      continue;
    }
    suren += 1;
    const s = r.s, ham = JSON.parse(raw);
    assert.ok(r.tasindi, ad);
    assert.equal(s.hayat, ham.scenario);
    assert.ok(Math.abs(M.gun(s) - b.day) <= 5, `${ad}: day ${b.day} became ${M.gun(s)}`);
    assert.deepEqual([s.b, s.p, s.h], [b.body, b.money, b.peace], ad);
    for (const k of M.KIM) assert.equal(s.kisi[k].bag, b.people[k], `${ad}: ${k}`);
    assert.equal(s.is, { full: "tam", part: "yari", quit: "yok" }[b.job]);
    assert.deepEqual(s.eski.kayit, ham, `${ad}: every field of the old save is still there`);
    assert.equal(s.ekran, "liste");
    assert.equal(s.armagan, Math.min(3, Math.floor(b.mark / 25)));
    // It can be played to an end, and opens again on the way.
    assert.ok(M.listeYaz(s, M.secilebilirIsler(s).slice(0, 3).map((i) => i.id)));
    assert.equal(s.isler.filter((i) => i.adim === 1).length, s.armagan, "earlier work counts");
    let x = K.oku(K.yaz(s)).s, guard = 0;
    const rng = uretec(1);
    while (x.ekran !== "son" && guard++ < 200) {
      if (x.ekran === "gun") M.eylem(x, M.eylemler(x).filter((e) => !e.bitti)[Math.floor(rng() * 3)].id);
      else if (x.kart) M.sec(x, M.secenekler(x).find((o) => !M.engel(x, o)).id);
      else M.ilerle(x);
      x = K.oku(K.yaz(x)).s;
    }
    assert.ok(x.son, `${ad} ends`);
    assert.deepEqual(x.eski.kayit, ham);
  }
  assert.ok(suren >= 6);
});

test("the page: silent, in three languages, with a way home, and only pictures of its own", () => {
  const html = read("index.html"), app = read("uygulama.js"), css = read("oyun.css");
  assert.match(html, /\.\/uygulama\.js/);
  assert.match(html, /\/i18n\/tlab-i18n\.js/);
  assert.match(app, /class="ev" href="\/"/);
  for (const f of ["index.html", "uygulama.js", "motor.js", "canli.js", "kayit.js", "dil.js", "oyun.css"]) {
    assert.doesNotMatch(read(f), /AudioContext|new Audio|\.mp3|\.ogg|vibrate|speechSynthesis/, f);
    assert.doesNotMatch(read(f), /https?:\/\/(?!www\.w3\.org)/, `${f}: nothing from outside`);
  }
  assert.doesNotMatch(read("motor.js").replace(/^\s*\/\/.*$/gm, ""), /Math\.random|Date\.|document|window|localStorage/, "the rules know no clock and no page");
  const resimler = readdirSync(new URL("resim/", KOK)).map((f) => f.replace(".webp", "")).sort();
  const kullanilan = new Set([...M.tumKartlar().map((k) => k.yer), ...HAYATLAR.flatMap((h) => M.KIM.map((k) => h.kisi[k].yuz)), "vakur", "merdiven", "cennet", "araf", "cehennem", "oda-gun", "oda-gece", "masa"]);
  assert.deepEqual(resimler, [...kullanilan].sort(), "every picture is used and every used picture is there");
  // Whoever asked for less motion gets none: every animation hangs on the switch.
  for (const kural of css.replace(/\/\*[\s\S]*?\*\//g, "").split("}")) if (/[^-]animation(-name)?:\s*(?!none)/.test(kural)) assert.match(kural, /data-hareket="1"/, kural.trim().slice(0, 120));
  assert.match(read("canli.js"), /prefers-reduced-motion: reduce/);
  for (const eski of ["pov.js", "pov-data.js"]) assert.match(read(`eski/${eski}`), /Son 100 Gün/);
});
