// FETRET zorluk düzeyleri: sayılar veridedir, sırası tutarlıdır ve rakibin oyuncuya bakışını gerçekten değiştirir.
import assert from "node:assert/strict";
import test from "node:test";
import { M, ham, veri } from "./fetret-veri.mjs";
import { hazirOyun } from "./fetret-test-yardimci.mjs";
import { hedefDegeri, seferEsigi } from "../public/games/fetret/motor/rakip.js";
import { veriDenetle } from "../public/games/fetret/motor/veri.js";

const DUZEYLER = ["celebi", "sehzade", "padisah"];
const oyun = (zorluk) => hazirOyun({ sehzade: "isa", mod: "alternatif", zorluk, tohum: "zorluk" });

test("zorluk verisi: üç düzey vardır ve her ayar kolaydan zora aynı yönde ilerler", () => {
  assert.deepEqual(Object.keys(veri.zorluk), DUZEYLER);
  const z = DUZEYLER.map((id) => veri.zorluk[id]);
  assert.ok(z[0].oyuncuGelir > z[1].oyuncuGelir && z[1].oyuncuGelir > z[2].oyuncuGelir);
  assert.ok(z[0].rakipGelir < z[1].rakipGelir && z[1].rakipGelir < z[2].rakipGelir);
  assert.ok(z[0].oyuncuyaEsik > z[1].oyuncuyaEsik && z[1].oyuncuyaEsik > z[2].oyuncuyaEsik);
  assert.ok(z[0].oyuncuHedef < z[1].oyuncuHedef && z[1].oyuncuHedef < z[2].oyuncuHedef);
  // Olağan düzey yansızdır.
  assert.deepEqual(
    [z[1].oyuncuGelir, z[1].rakipGelir, z[1].rakipEsik, z[1].oyuncuyaEsik, z[1].oyuncuHedef],
    [1, 1, 0, 0, 0],
  );
  const bozuk = structuredClone(ham);
  delete bozuk.oyun.zorluklar.padisah.oyuncuyaEsik;
  assert.ok(
    veriDenetle(bozuk).some((s) => s.includes("zorluk padisah") && s.includes("oyuncuyaEsik")),
  );
});

test("zorluk: rakip, oyuncunun iline yürümek için kolayda daha büyük, zorda daha küçük üstünlük arar", () => {
  const esik = {};
  const deger = {};
  const baskasi = {};
  for (const id of DUZEYLER) {
    const d = oyun(id);
    const benim = M.bolgeleri(d, "isa")[0];
    const onun = M.bolgeleri(d, "mehmed")[0];
    const tahmin = { tip: "meydan" };
    esik[id] = seferEsigi(d, veri, "suleyman", benim, tahmin, {});
    deger[id] = hedefDegeri(d, veri, "suleyman", benim, {});
    baskasi[id] = [
      seferEsigi(d, veri, "suleyman", onun, tahmin, {}),
      hedefDegeri(d, veri, "suleyman", onun, {}),
    ];
  }
  const z = veri.zorluk;
  assert.ok(Math.abs(esik.celebi - esik.sehzade - z.celebi.oyuncuyaEsik) < 1e-9);
  assert.ok(Math.abs(esik.padisah - esik.sehzade - z.padisah.oyuncuyaEsik) < 1e-9);
  assert.ok(Math.abs(deger.celebi - deger.sehzade - z.celebi.oyuncuHedef) < 1e-9);
  assert.ok(Math.abs(deger.padisah - deger.sehzade - z.padisah.oyuncuHedef) < 1e-9);
  // Hile yok: rakibin başka bir rakibe bakışı zorlukla değişmez.
  assert.deepEqual(baskasi.celebi, baskasi.sehzade);
  assert.deepEqual(baskasi.padisah, baskasi.sehzade);
});

test("zorluk: oyuncu koltuğundaki bot bu ayarlardan etkilenmez; gelir çarpanı gelir dökümünde görünür", () => {
  for (const id of DUZEYLER) {
    const d = oyun(id);
    const onun = M.bolgeleri(d, "mehmed")[0];
    const bot = { oyuncuBotu: true };
    assert.equal(
      hedefDegeri(d, veri, "isa", onun, bot),
      hedefDegeri(oyun("sehzade"), veri, "isa", onun, bot),
    );
    const kalem = M.gelirDokumu(d, veri, "isa").kalemler.find((k) => k.ad === "Zorluk ayarı");
    // Çarpanı 1 olan kalem dökümde yer almaz.
    assert.equal(kalem?.carpan ?? 1, veri.zorluk[id].oyuncuGelir);
    const rakip = M.gelirDokumu(d, veri, "mehmed").kalemler.find((k) => k.ad === "Zorluk ayarı");
    assert.equal(rakip?.carpan ?? 1, veri.zorluk[id].rakipGelir);
  }
});
