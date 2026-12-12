// FETRET arayüz v2: izlenen komplo. Entrika panelinin tertip kartı hedefi, elebaşını, mevsimlik ilerlemeyi, ifşa riskini ve
// tutma olasılığını motorun kendi hesabından (motor/tertip.js) verir; kalan mevsim ilerleme hızından çıkar.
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

async function kur(degistir) {
  const A = await yukle({ oku, sorgu: "?dil=tr" });
  const d = M.klon(hazirOyun({ sehzade: "mehmed", mod: "tarihi", tohum: "komplo" }));
  d.bekleyen = [];
  d.bayraklar.timurAnadoluda = false;
  for (const p of veri.sehzadeSirasi) d.sehzadeler[p].emanet = false;
  d.tertipSayaci += 1;
  d.tertipler.push({ id: d.tertipSayaci, kim: "mehmed", tur: "suikast", hedef: "isa", aktor: null, bolge: null, alan: null, guc: 40, baslangic: d.tur });
  degistir?.(d);
  const yuklu = M.kayittanYukle(M.kayitMetni(d), veri);
  A.durumYaz(yuklu);
  return { A, d: yuklu };
}

test("komplo: hedef, ilerleme hızı, kalan mevsim, ifşa riski ve tutma olasılığı motorun hesabıdır", async () => {
  const { A, d } = await kur();
  const [k] = A.entrika().tertipler;
  const t = d.tertipler[0];
  assert.equal(k.id, t.id);
  assert.equal(k.hedefId, "isa");
  assert.equal(k.hedefAd, veri.sehzade.isa.ad);
  assert.equal(k.guc, 40);
  assert.equal(k.hazir, false);
  const hiz = M.tertipHizi(d, veri, t).toplam;
  assert.equal(k.hiz, Math.round(hiz));
  assert.equal(k.kalanMevsim, Math.ceil(60 / Math.round(hiz)));
  assert.equal(k.ifsa, Math.round(M.kesifOlasiligi(d, veri, t) * 100));
  assert.equal(k.basari, Math.round(M.tertipBasariOlasiligi(d, veri, t) * 100));
  assert.ok(k.ifsa >= 2 && k.ifsa <= 40);
  assert.deepEqual(k.ortaklar.map((o) => o.id), M.sucOrtaklari(d, veri, "mehmed", "isa"));
});

test("komplo: elebaşı subaşıdır; subaşı yoksa boş kalır", async () => {
  const { A, d } = await kur();
  const subasi = M.makamSahibi(d, "mehmed", "subasi");
  assert.deepEqual(A.entrika().tertipler[0].elebasi, subasi ? { id: subasi, ad: veri.aktor[subasi].ad } : null);
  const { A: B } = await kur((x) => {
    for (const a of Object.values(x.aktorler)) if (a.makam === "subasi" && a.taraf === "mehmed") a.makam = null;
  });
  assert.equal(B.entrika().tertipler[0].elebasi, null);
});

test("komplo: olgunlaşan tertip hazırdır, kalan mevsim sıfırdır ve uygulama emri o tertibe bağlıdır", async () => {
  const { A, d } = await kur((x) => (x.tertipler[0].guc = 100));
  const [k] = A.entrika().tertipler;
  assert.equal(k.hazir, true);
  assert.equal(k.kalanMevsim, 0);
  assert.equal(k.kendiliginden, false);
  const emirler = A.eylemListesi().filter((e) => ["tertipUygula", "tertipBirak"].includes(e.tip) && e.ham.id === d.tertipler[0].id);
  assert.deepEqual(emirler.map((e) => e.tip).sort(), ["tertipBirak", "tertipUygula"]);
});
