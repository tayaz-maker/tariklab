// FETRET arayüz v2: danışman uyarıları (A.danisman) yalnız oyuncunun bildiği şeyleri söyler: iline yürüyen kardeş,
// dolu Divan Gücü, boşta bekleyen akçe. Divan sekmesinin sayacı uyarı sayısıdır.
import assert from "node:assert/strict";
import test from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import { join } from "node:path";
import { readFileSync } from "node:fs";
import { M, veri } from "./fetret-veri.mjs";
import { hazirOyun } from "./fetret-test-yardimci.mjs";

const OYUN = join(fileURLToPath(new URL("..", import.meta.url)), "public/games/fetret");
const { yukle, DANISMAN } = await import(pathToFileURL(join(OYUN, "arayuz/v2/durum-adaptoru.js")).href);
const oku = async (yol) => JSON.parse(readFileSync(join(OYUN, yol), "utf8"));

async function kur(degistir) {
  const A = await yukle({ oku, sorgu: "?dil=tr" });
  const d = M.klon(hazirOyun({ sehzade: "mehmed", mod: "tarihi", tohum: "danisman" }));
  d.bekleyen = [];
  d.bayraklar.timurAnadoluda = false;
  for (const p of veri.sehzadeSirasi) d.sehzadeler[p].emanet = false;
  Object.assign(d.sehzadeler.mehmed, { akce: 5, divan: 0 });
  degistir?.(d);
  A.durumYaz(M.kayittanYukle(M.kayitMetni(d), veri));
  return A;
}
const turler = (A) => A.danisman().map((x) => x.tur);

test("danışman: sakin durumda uyarı yok; sayaç boş", async () => {
  const A = await kur();
  assert.deepEqual(A.danisman(), []);
  assert.equal(A.sekmeSayaclari().divan, null);
});

test("danışman: boşta akçe eşiği geçince ve harcanacak iş varken uyarır", async () => {
  const az = await kur((d) => (d.sehzadeler.mehmed.akce = DANISMAN.akce - 1));
  assert.ok(!turler(az).includes("akce"));
  const cok = await kur((d) => Object.assign(d.sehzadeler.mehmed, { akce: DANISMAN.akce + 20, divan: 1 }));
  const u = cok.danisman().find((x) => x.tur === "akce");
  assert.ok(u, "eşik üstünde uyarı var");
  assert.equal(u.n, DANISMAN.akce + 20);
  assert.ok(cok.eylemListesi().some((e) => e.akce > 0 && e.akce <= DANISMAN.akce + 20), "harcanacak iş var");
});

test("danışman: Divan Gücü tavandayken uyarır, bir iş verilince susar", async () => {
  const A = await kur((d) => (d.sehzadeler.mehmed.divan = M.ozet(d, veri).epToplam));
  const ust = A.ustCubuk().divan;
  assert.ok(ust.ep >= ust.epToplam, "Divan Gücü dolu");
  assert.ok(turler(A).includes("divan"));
  assert.equal(A.sekmeSayaclari().divan, A.danisman().length);
  const d = M.klon(A.hamDurum());
  d.sehzadeler.mehmed.divan = 0;
  A.durumYaz(d);
  assert.ok(!turler(A).includes("divan"));
});

test("danışman: iline sefere yürüyen kardeşi gün sayısıyla bildirir; başkasına yürüyeni bildirmez", async () => {
  const yuru = (hedef) => (d) => {
    d.bolgeler.ankara.sahip = "isa";
    d.sehzadeler.isa.konum = "ankara";
    d.sehzadeler.isa.yuruyus = { tip: "sefer", hedef, nereden: "ankara", durum: "hukumdar", cikis: d.gun, varis: d.gun + 7 };
  };
  const A = await kur(yuru("sivas"));
  const u = A.danisman().find((x) => x.tur === "yuruyus");
  assert.deepEqual({ kim: u.kim, bolge: u.bolge, gun: u.gun }, { kim: "isa", bolge: "sivas", gun: 7 });
  assert.ok(u.kimAd && u.bolgeAd);
  const B = await kur((d) => {
    yuru("bolu")(d);
  });
  assert.ok(!turler(B).includes("yuruyus"), "sahipsiz ile yürüyen kardeş oyuncuya uyarı değildir");
});
