// FETRET arayüz v2: "Söz ver" kişi penceresinde (bağdaştırıcı A.sozBilgisi, A.sozVer, A.sozTut; kural motor/soz.js).
import assert from "node:assert/strict";
import test from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import { join } from "node:path";
import { readFileSync } from "node:fs";
import { M, veri } from "./fetret-veri.mjs";
import { hazirOyun } from "./fetret-test-yardimci.mjs";

const OYUN = join(fileURLToPath(new URL("..", import.meta.url)), "public/games/fetret");
const { yukle } = await import(pathToFileURL(join(OYUN, "arayuz/v2/durum-adaptoru.js")).href);
const oku = async (yol) => JSON.parse(readFileSync(join(OYUN, yol), "utf8"));

async function kur(dil = "tr") {
  const A = await yukle({ oku, sorgu: `?dil=${dil}` });
  const d = M.klon(hazirOyun({ sehzade: "mehmed", mod: "tarihi", tohum: "soz" }));
  d.bekleyen = [];
  d.sehzadeler.mehmed.akce = 60;
  A.durumYaz(M.kayittanYukle(M.kayitMetni(d), veri));
  return A;
}

test("kişiye söz: seçenekler motorun listesidir; söz verilir, açık söz görünür, akçe sözü tutulur", async () => {
  const A = await kur();
  const id = "bayezid_pasa";
  assert.ok(A.kisi(id), "kişi var");
  const b = A.sozBilgisi(id);
  assert.equal(b.engel, null);
  assert.equal(b.guven, 100);
  const motorun = M.sozSecenekleri(A.hamDurum(), veri, id);
  assert.deepEqual(b.secenekler.map((x) => x.ham), motorun.map((x) => ({ tur: x.tur, hedef: x.hedef, deger: x.deger })));
  assert.ok(b.secenekler.some((x) => x.tur === "akce") && b.secenekler.some((x) => x.tur === "makam") && b.secenekler.some((x) => x.tur === "sefer"));
  for (const x of b.secenekler) if (x.tur !== "akce" && x.tur !== "aman") assert.ok(x.hedefAd, `${x.tur}: hedef adı var`);

  const divan = A.hamDurum().sehzadeler.mehmed;
  const akce = b.secenekler.find((x) => x.tur === "akce" && x.deger === 10);
  const r = A.sozVer(id, akce.ham);
  assert.ok(r.tamam, r.hata);
  assert.ok(r.yeniHaberler.length >= 1, "söz günlüğe düştü");
  const sonra = A.sozBilgisi(id);
  assert.ok(sonra.engel, "aynı kişiye ikinci söz verilemez");
  assert.deepEqual(sonra.secenekler, []);
  assert.equal(sonra.acik.tur, "akce");
  assert.equal(sonra.acik.deger, 10);
  assert.equal(sonra.acik.kalan, M.SOZ.vade.akce);
  assert.equal(sonra.acik.odenir, true);
  assert.match(sonra.acik.metin, /10/);

  const t = A.sozTut(sonra.acik.id);
  assert.ok(t.tamam, t.hata);
  assert.equal(A.hamDurum().sehzadeler.mehmed.akce, divan.akce - 10);
  assert.equal(A.sozBilgisi(id).acik, null);
  assert.equal(A.hamDurum().sozKaydi.tutulan, 1);

  const kotu = A.sozVer(id, akce.ham);
  assert.equal(kotu.tamam, false, "daha yeni söz verilen kişiye yeniden söz verilemez");
  assert.ok(kotu.hata);
});

test("kişiye söz: ölü kişide bölüm yok; hazine yetmezse söz tutulamaz; engel cümlesi seçilen dilde", async () => {
  const A = await kur("en");
  const id = "bayezid_pasa";
  const b = A.sozBilgisi(id);
  const r = A.sozVer(id, b.secenekler.find((x) => x.tur === "akce" && x.deger === 20).ham);
  assert.ok(r.tamam, r.hata);
  const d = M.klon(A.hamDurum());
  d.sehzadeler.mehmed.akce = 3;
  A.durumYaz(d);
  const s = A.sozBilgisi(id);
  assert.equal(s.acik.odenir, false);
  assert.equal(A.sozTut(s.acik.id).tamam, false);
  assert.match(s.engel, /promise/i, "engel İngilizce");
  const o = M.klon(A.hamDurum());
  o.aktorler[id].hayatta = false;
  A.durumYaz(o);
  assert.equal(A.sozBilgisi(id), null);
  assert.equal(A.sozBilgisi("yok_boyle_biri"), null);
});
