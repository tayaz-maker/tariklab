// FETRET zorluk düzeyleri: sayılar veridedir, sırası tutarlıdır ve rakibin oyuncuya bakışını gerçekten değiştirir.
import assert from "node:assert/strict";
import test from "node:test";
import { M, ham, veri } from "./fetret-veri.mjs";
import { hazirOyun } from "./fetret-test-yardimci.mjs";
import { KIN_ESIGI, hedefDegeri, seferEsigi } from "../public/games/fetret/motor/rakip.js";
import { veriDenetle } from "../public/games/fetret/motor/veri.js";

const DUZEYLER = ["celebi", "sehzade", "padisah"];
/** Açılış ahdi (Süleyman–İsa) kaldırılır: zorluğun eşiğe etkisi yalın sınansın. */
const oyun = (zorluk) => {
  const d = M.klon(hazirOyun({ sehzade: "isa", mod: "alternatif", zorluk, tohum: "zorluk" }));
  d.ahitler = [];
  return d;
};

test("zorluk verisi: üç düzey vardır; gelir çarpanı yoktur, her ayar kolaydan zora aynı yönde ilerler", () => {
  assert.deepEqual(Object.keys(veri.zorluk), DUZEYLER);
  const z = DUZEYLER.map((id) => veri.zorluk[id]);
  for (const x of z) assert.ok(!("oyuncuGelir" in x) && !("rakipGelir" in x), "zorluk gelir çarpanı değildir");
  assert.ok(z[0].oyuncuyaIlkTur > z[1].oyuncuyaIlkTur && z[1].oyuncuyaIlkTur >= z[2].oyuncuyaIlkTur);
  assert.ok(z[0].oyuncuyaEsik > z[1].oyuncuyaEsik && z[1].oyuncuyaEsik > z[2].oyuncuyaEsik);
  assert.ok(z[0].oyuncuHedef < z[1].oyuncuHedef && z[1].oyuncuHedef < z[2].oyuncuHedef);
  // Olağan düzey yansızdır.
  assert.deepEqual([z[1].rakipEsik, z[1].oyuncuyaEsik, z[1].oyuncuyaIlkTur, z[1].oyuncuHedef], [0, 0, 0, 0]);
  for (const alan of ["oyuncuyaEsik", "oyuncuyaIlkTur"]) {
    const bozuk = structuredClone(ham);
    delete bozuk.oyun.zorluklar.padisah[alan];
    assert.ok(veriDenetle(bozuk).some((s) => s.includes("zorluk padisah") && s.includes(alan)), alan);
  }
});

/** Mühlet bitmiş bir oyun: kolay düzeyin ilk mevsimleri geride kalmıştır. */
const gecOyun = (zorluk) => {
  const d = M.klon(oyun(zorluk));
  d.tur = veri.zorluk.celebi.oyuncuyaIlkTur;
  return d;
};

test("zorluk: rakip, oyuncunun iline yürümek için kolayda daha büyük, zorda daha küçük üstünlük arar", () => {
  const esik = {};
  const deger = {};
  const baskasi = {};
  for (const id of DUZEYLER) {
    const d = gecOyun(id);
    const benim = M.bolgeleri(d, "isa")[0];
    const onun = M.bolgeleri(d, "mehmed")[0];
    const tahmin = { tip: "meydan" };
    esik[id] = seferEsigi(d, veri, "suleyman", benim, tahmin, {});
    deger[id] = hedefDegeri(d, veri, "suleyman", benim, {});
    baskasi[id] = [seferEsigi(d, veri, "suleyman", onun, tahmin, {}), hedefDegeri(d, veri, "suleyman", onun, {})];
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

test("zorluk: kolayda kardeşler ilk mevsimlerde oyuncuya yürümez; oyuncu ilk taşı atarsa ya da mühlet dolarsa yürür", () => {
  const ilk = veri.zorluk.celebi.oyuncuyaIlkTur;
  assert.ok(ilk >= 4, "kolayın mühleti en az bir yıl");
  const tahmin = { tip: "meydan" };
  const d = M.klon(oyun("celebi"));
  const benim = M.bolgeleri(d, "isa")[0];
  const onun = M.bolgeleri(d, "mehmed")[0];
  assert.ok(d.tur < ilk);
  assert.ok(seferEsigi(d, veri, "suleyman", benim, tahmin, {}) >= 99, "mühlet içinde oyuncuya yürünmez");
  assert.ok(seferEsigi(d, veri, "suleyman", onun, tahmin, {}) < 10, "mühlet öteki kardeşi korumaz");
  // Olağan ve zor düzeyde mühlet yok: kardeşler ilk mevsimden yürüyebilir.
  for (const id of ["sehzade", "padisah"]) assert.ok(seferEsigi(oyun(id), veri, "suleyman", benim, tahmin, {}) < 10, id);
  // Oyuncu ilk taşı attıysa (kin eşiği aşıldı) mühlet biter.
  const kinli = M.klon(d);
  kinli.sehzadeler.suleyman.kin.isa = KIN_ESIGI;
  assert.ok(seferEsigi(kinli, veri, "suleyman", benim, tahmin, {}) < 10, "kin mühleti bitirir");
  // Mühlet dolunca yürünür.
  const sonra = M.klon(d);
  sonra.tur = ilk;
  assert.ok(seferEsigi(sonra, veri, "suleyman", benim, tahmin, {}) < 10, "mühlet doldu");
  // Oyuncu koltuğundaki bot mühletten yararlanmaz, ondan etkilenmez.
  assert.ok(seferEsigi(d, veri, "isa", onun, tahmin, { oyuncuBotu: true }) < 10);
});

test("zorluk: oyuncu koltuğundaki bot bu ayarlardan etkilenmez; gelir hiçbir düzeyde çarpılmaz", () => {
  const gelir = (id, p) => M.gelirDokumu(oyun(id), veri, p).toplam;
  for (const id of DUZEYLER) {
    const d = oyun(id);
    const onun = M.bolgeleri(d, "mehmed")[0];
    const bot = { oyuncuBotu: true };
    assert.equal(hedefDegeri(d, veri, "isa", onun, bot), hedefDegeri(oyun("sehzade"), veri, "isa", onun, bot));
    assert.equal(gelir(id, "isa"), gelir("sehzade", "isa"), `${id}: oyuncunun geliri olağanla aynı`);
    assert.equal(gelir(id, "mehmed"), gelir("sehzade", "mehmed"), `${id}: rakibin geliri olağanla aynı`);
  }
});
