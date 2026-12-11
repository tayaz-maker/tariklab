// FETRET: rehine (emanet) şehzadenin bekleme odası yok. İlk mevsimden itibaren tek büyük işi vardır: gizlice taraftar
// toplamak (akçesiz, mevsimde bir kez, REHINE_TARAFTARI bölük). Arayüz bunu ekranın ortasında tek düğmeyle sunar.
import assert from "node:assert/strict";
import test from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import { join } from "node:path";
import { readFileSync } from "node:fs";
import { M, veri } from "./fetret-veri.mjs";
import { degismezler, hazirOyun } from "./fetret-test-yardimci.mjs";

const OYUN = join(fileURLToPath(new URL("..", import.meta.url)), "public/games/fetret");
const { yukle } = await import(pathToFileURL(join(OYUN, "arayuz/v2/durum-adaptoru.js")).href);
const oku = async (yol) => JSON.parse(readFileSync(join(OYUN, yol), "utf8"));
const tipler = (d) => M.eylemler(d, veri).map((e) => e.tip);

test("rehine Musa: tarihî senaryonun ilk mevsiminde de (5 akçeyle) gizlice taraftar toplayabilir", () => {
  for (const mod of ["tarihi", "alternatif"]) {
    const d = hazirOyun({ sehzade: "musa", mod, tohum: "rehine" });
    assert.equal(d.sehzadeler.musa.emanet, true, mod);
    assert.ok(tipler(d).includes("taraftar"), `${mod}: ilk mevsimde taraftar işi var`);
    assert.equal(M.eylemBedeli(d, veri, "musa", { tip: "taraftar" }), 0, `${mod}: akçesiz`);
  }
});

test("rehine: taraftar akçe götürmez, mevsimde bir kezdir, REHINE_TARAFTARI bölük getirir; yeni mevsimde yeniden açılır", () => {
  let d = hazirOyun({ sehzade: "musa", mod: "tarihi", tohum: "rehine" });
  const once = { asker: d.sehzadeler.musa.asker, akce: d.sehzadeler.musa.akce };
  const r = M.oyna(d, veri, { tip: "taraftar" });
  assert.ok(r.sonuc.tamam, r.sonuc.hata);
  d = r.durum;
  assert.equal(d.sehzadeler.musa.asker, once.asker + M.REHINE_TARAFTARI);
  assert.equal(d.sehzadeler.musa.akce, once.akce);
  assert.ok(!tipler(d).includes("taraftar"), "aynı mevsimde ikinci kez yok");
  assert.equal(M.oyna(d, veri, { tip: "taraftar" }).sonuc.tamam, false);
  assert.deepEqual(degismezler(d), []);
  d = M.turuBitir(d, veri).durum;
  while (d.bekleyen.length) d = M.kararVer(d, veri, d.bekleyen[0].secenekler[0]).durum;
  if (d.sehzadeler.musa.emanet) assert.ok(tipler(d).includes("taraftar"), "yeni mevsimde yeniden");
});

test("sürgün (rehine olmayan) için taraftar kuralı değişmedi: akçe ister, TARAFTAR_BOLUGU getirir", () => {
  let d = M.klon(hazirOyun({ sehzade: "musa", mod: "tarihi", tohum: "rehine" }));
  d.sehzadeler.musa.emanet = false;
  d.sehzadeler.musa.akce = M.MALIYET.taraftar + 1;
  const asker = d.sehzadeler.musa.asker;
  assert.equal(M.eylemBedeli(d, veri, "musa", { tip: "taraftar" }), M.MALIYET.taraftar);
  d = M.oyna(d, veri, { tip: "taraftar" }).durum;
  assert.equal(d.sehzadeler.musa.asker, asker + M.TARAFTAR_BOLUGU);
  assert.equal(d.sehzadeler.musa.akce, 1);
});

test("arayüz: A.rehine tek işi verir; yapılınca 'yapildi' olur; rehine olmayanda null", async () => {
  const A = await yukle({ oku, sorgu: "?dil=tr" });
  A.durumYaz(M.kayittanYukle(M.kayitMetni(hazirOyun({ sehzade: "musa", mod: "tarihi", tohum: "rehine" })), veri));
  const r = A.rehine();
  assert.equal(r.eylem.tip, "taraftar");
  assert.equal(r.boluk, M.REHINE_TARAFTARI);
  assert.equal(r.yapildi, false);
  assert.ok(A.oyna(r.eylem.ham).tamam);
  const s = A.rehine();
  assert.equal(s.eylem, null);
  assert.equal(s.yapildi, true);
  assert.equal(s.asker, r.asker + M.REHINE_TARAFTARI);
  A.durumYaz(M.kayittanYukle(M.kayitMetni(hazirOyun({ sehzade: "mehmed", mod: "tarihi", tohum: "rehine" })), veri));
  assert.equal(A.rehine(), null);
});
