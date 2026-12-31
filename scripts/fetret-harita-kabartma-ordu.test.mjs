import assert from "node:assert/strict";
import test from "node:test";
import { ORDU_MODELLERI, carpismaAdimi, carpismaKur, orduMaket, yuruyenOrdular } from "../public/games/fetret/arayuz/kabartma/ordu.js";
import { maketKoseleri } from "../public/games/fetret/arayuz/kabartma/maket.js";

// Count tents and soldiers' coloured coats in model space, independent of zoom.
function say(ad) {
  const cadir = new Set();
  const er = new Set();
  ORDU_MODELLERI[ad]({
    cadir: (x, y) => cadir.add([x, y].join()),
    boru(x, y, z, alt, ust, h, renk, ayar) {
      if (ayar?.al === 128) er.add([x, y].join());
    },
    bayrak() {},
    kubbe() {},
  });
  const koseler = maketKoseleri(ad);
  assert.ok(koseler.some((v) => v[9] === 255), ad);
  return [cadir.size, er.size];
}

test("ordu büyüdükçe otağın çevresinde çadır ve nöbetçi, yolda mızraklı asker artar", () => {
  for (const [alt, ust, ek, cadir, er, kol] of [
    [0, 19, "Kucuk", 3, 2, 5],
    [20, 34, "Orta", 5, 4, 10],
    [35, 49, "", 8, 6, 17],
    [50, 100, "Dev", 11, 8, 26],
  ]) {
    for (const n of [alt, ust]) {
      assert.equal(orduMaket("otag", n), "otag" + ek);
      assert.equal(orduMaket("asker", n), "asker" + ek);
    }
    assert.deepEqual(say("otag" + ek), [cadir, er]);
    assert.deepEqual(say("asker" + ek), [0, kol]);
  }
});

test("haritadaki yürüyüşlere geçersiz yol ya da ölü şehzade eklenmez, ordu sırası değişmez", () => {
  const yuruyus = { nereden: "iznik", hedef: "bursa" };
  const sehzadeler = {
    isa: { hayatta: true, asker: 9, yuruyus },
    musa: { hayatta: false, asker: 40, yuruyus },
    mehmed: { hayatta: true, asker: 32, yuruyus: { ...yuruyus, nereden: "yok" } },
    suleyman: { hayatta: true, asker: 56, yuruyus },
  };
  const H = { iller: { iznik: {}, bursa: {} } };
  const veri = { sehzadeSirasi: ["suleyman", "mehmed", "musa", "isa"] };
  assert.deepEqual(yuruyenOrdular({ sehzadeler }, veri, H), ["askerDev", "askerKucuk"]);
});

const yer = { bursa: { x: 10, y: 20, maket: 8 } };
const sefer = { g: 40, tip: "sefer", kim: "isa", hedef: "mehmed", veri: { bolge: "bursa", kazandi: false } };

test("çarpışma bir kez görünür, saflar yaklaşır, kaybeden çekilir", () => {
  const oku = carpismaKur();
  const saflar = [];
  const maket = (tur, x, y, boy, guc, o) => saflar.push({ tur, x, y, boy, guc, ...o });
  const d = { oyuncu: "isa", gun: 40, gunluk: [sefer] };
  oku(d, yer, maket);
  assert.equal(saflar.length, 0);
  d.gunluk.push(sefer, { ...sefer, tip: "kusatma" });
  oku(d, yer, maket);
  oku(structuredClone(d), yer, maket);
  assert.equal(saflar.length, 2);
  assert.ok(saflar.every((m) => m.yakin && m.tur === "saf" && m.x === 10 && m.y === 20 && m.boy === 8));
  const [a, b] = saflar;
  assert.equal(a.carpisma, b.carpisma);
  assert.deepEqual([a.guc, a.galip, b.guc, b.galip], ["isa", false, "mehmed", true]);
  const x = (m, t) => carpismaAdimi(m, t).yan[0];
  assert.ok(x(a, 0.1) < x(a, 0.4) && x(b, 0.1) > x(b, 0.4));
  assert.ok(x(a, 0.4) < x(b, 0.4));
  assert.ok(x(a, 0.9) < x(a, 0.1) && x(b, 0.9) < x(b, 0.4));
  assert.equal(carpismaAdimi(a, 1).boy, 0);
});

test("gizli, eski veya yüklemeden kalan savaşlar canlanmaz", () => {
  const oku = carpismaKur();
  const d = { oyuncu: "mehmed", tohum: "a", gun: 40, gunluk: [] };
  const hayir = () => assert.fail("görünmemeli");
  oku(d, yer, hayir);
  d.gunluk.push({ ...sefer, gizli: true }, { ...sefer, g: 36 }, { ...sefer, tip: "yuruyus" });
  oku(d, yer, hayir);
  d.gun = 80;
  d.gunluk.push({ ...sefer, g: 80 });
  oku(d, yer, hayir);
  d.tohum = "b";
  d.gunluk.push({ ...sefer, g: 80 });
  oku(d, yer, hayir);
  d.gun = 40;
  d.gunluk.push(sefer);
  oku(d, yer, hayir);
  d.gunluk.push({ ...sefer, tip: "hucum", veri: { rapor: { bolge: "bursa", kazandi: true, savunan: { kim: "musa" } } } });
  const taraflar = [];
  oku(d, yer, (tur, x, y, boy, guc) => taraflar.push(guc));
  assert.deepEqual(taraflar, ["isa", "musa"]);
});
