// FETRET arayüz v2: meşruiyet değişince sarayda bir yüz tepki verir. Bağdaştırıcı her yazışta oyuncunun meşruiyetindeki
// belirgin değişimi (en az MESRUIYET_TEPKISI puan), nedenini ve o sütunun yüzünü (makam sahibi ya da en sadık adam) verir.
import assert from "node:assert/strict";
import test from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import { join } from "node:path";
import { readFileSync } from "node:fs";
import { M, veri } from "./fetret-veri.mjs";
import { hazirOyun } from "./fetret-test-yardimci.mjs";

const OYUN = join(fileURLToPath(new URL("..", import.meta.url)), "public/games/fetret");
const { yukle, MESRUIYET_TEPKISI, MESRUIYET_YUZU } = await import(pathToFileURL(join(OYUN, "arayuz/v2/durum-adaptoru.js")).href);
const oku = async (yol) => JSON.parse(readFileSync(join(OYUN, yol), "utf8"));

async function kur(degistir) {
  const A = await yukle({ oku, sorgu: "?dil=tr" });
  const d = M.klon(hazirOyun({ sehzade: "mehmed", mod: "tarihi", tohum: "tepki" }));
  d.bekleyen = [];
  d.bayraklar.timurAnadoluda = false;
  for (const p of veri.sehzadeSirasi) d.sehzadeler[p].emanet = false;
  degistir?.(d);
  const yuklu = M.kayittanYukle(M.kayitMetni(d), veri);
  A.durumYaz(yuklu);
  return { A, d: yuklu };
}

test("tepki: salma halkı küstürür; değişim, nedeni ve halkın yüzü yazışın sonucunda gelir", async () => {
  const { A, d } = await kur();
  const salma = A.eylemListesi().find((e) => e.tip === "vergi");
  assert.ok(salma, "salma işi var");
  const once = d.sehzadeler.mehmed.mesruiyet.halk;
  const r = A.oyna(salma.ham);
  assert.ok(r.tamam, r.hata);
  const t = r.tepkiler.find((x) => x.alan === "halk");
  assert.ok(t, "halk tepki verdi");
  assert.ok(t.n <= -MESRUIYET_TEPKISI);
  assert.equal(t.n, Math.round((A.hamDurum().sehzadeler.mehmed.mesruiyet.halk - once) * 10) / 10);
  assert.equal(typeof t.alanAd, "string");
  assert.ok(t.neden && t.neden.length > 3, "nedeni yazılı");
  if (t.yuz) {
    const k = A.hamDurum().aktorler[t.yuz.id];
    assert.ok(k.hayatta && k.taraf === "mehmed", "yüz oyuncunun sarayından, hayatta biri");
    assert.deepEqual(t.yuz, A.mesruiyetYuzu("halk"));
  }
});

test("tepki: ulemanın yüzü kazaskerdir; makam boşsa en sadık âlim, o da yoksa yüz yok", async () => {
  const alimler = (d) => veri.aktorSirasi.filter((id) => veri.aktor[id].tur === "ulema" && d.aktorler[id].hayatta);
  // Kazasker atanmış: yüz odur.
  const atanmis = await kur((d) => {
    const [a] = alimler(d);
    Object.assign(d.aktorler[a], { taraf: "mehmed", makam: "kazasker" });
    d.sehzadeler.mehmed.makamlar.kazasker = a;
  });
  assert.equal(atanmis.A.mesruiyetYuzu("ulema").id, M.makamSahibi(atanmis.d, "mehmed", "kazasker"));
  // Makam boş: oyuncunun safındaki en sadık âlim.
  const bos = await kur((d) => {
    d.sehzadeler.mehmed.makamlar.kazasker = null;
    for (const [i, a] of alimler(d).entries()) {
      Object.assign(d.aktorler[a], { taraf: "mehmed", makam: null });
      d.aktorler[a].sadakat.mehmed = 40 + i * 10;
    }
  });
  const enSadik = alimler(bos.d).sort((x, y) => bos.d.aktorler[y].sadakat.mehmed - bos.d.aktorler[x].sadakat.mehmed)[0];
  assert.equal(bos.A.mesruiyetYuzu("ulema").id, enSadik);
  assert.equal(bos.A.mesruiyetYuzu("ulema").ad, veri.aktor[enSadik].ad);
  // Safında âlim yok: söz vezire (yoksa saraydaki en sadık adama) düşer; sarayda kimse yoksa yüz yok.
  const alimsiz = await kur((d) => {
    d.sehzadeler.mehmed.makamlar.kazasker = null;
    for (const a of alimler(d)) Object.assign(d.aktorler[a], { taraf: "suleyman", makam: null });
  });
  const y = alimsiz.A.mesruiyetYuzu("ulema");
  const vezir = M.makamSahibi(alimsiz.d, "mehmed", "vezir");
  if (vezir) assert.equal(y.id, vezir);
  else assert.ok(y === null || alimsiz.d.aktorler[y.id].taraf === "mehmed");
  const kimsesiz = await kur((d) => {
    for (const m of Object.keys(d.sehzadeler.mehmed.makamlar)) d.sehzadeler.mehmed.makamlar[m] = null;
    for (const id of veri.aktorSirasi) if (veri.aktor[id].tur !== "disguc" && d.aktorler[id].taraf === "mehmed") Object.assign(d.aktorler[id], { taraf: "suleyman", makam: null });
  });
  assert.equal(kimsesiz.A.mesruiyetYuzu("ulema"), null);
  assert.equal(kimsesiz.A.mesruiyetYuzu("olmayan"), null);
});

test("tepki: eşiğin altındaki değişim sessizdir; değişmeyen yazışta tepki yok", async () => {
  const { A } = await kur();
  const tedbir = A.eylemListesi().find((e) => e.tip === "tedbir");
  if (tedbir) {
    const r = A.oyna(tedbir.ham);
    assert.ok(r.tamam);
    assert.deepEqual(r.tepkiler, []);
  }
  assert.equal(MESRUIYET_TEPKISI, 1);
});
