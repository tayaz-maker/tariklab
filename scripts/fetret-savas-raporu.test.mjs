// FETRET savaş raporu: oyuncunun taraf olduğu çarpışmanın dökümü günlük kaydına yazılır (motor/savas.js raporYaz) ve
// arayüz bağdaştırıcısı pencereye hazır görünüm verir (A.savasRaporu).
import assert from "node:assert/strict";
import test from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import { join } from "node:path";
import { readFileSync } from "node:fs";
import { M, veri } from "./fetret-veri.mjs";
import { degismezler, hazirOyun } from "./fetret-test-yardimci.mjs";
import { SAVAS, hucumYap, seferYap } from "../public/games/fetret/motor/savas.js";

const OYUN = join(fileURLToPath(new URL("..", import.meta.url)), "public/games/fetret");
const { yukle } = await import(pathToFileURL(join(OYUN, "arayuz/v2/durum-adaptoru.js")).href);
const oku = async (yol) => JSON.parse(readFileSync(join(OYUN, yol), "utf8"));

/** Mehmed Ankara'da, İsa Sultanönü'nde: iki ordu komşu, Timur ve rehine engeli yok. */
const meydan = (oyuncu, tohum = "rapor") => {
  const d = M.klon(hazirOyun({ sehzade: oyuncu, mod: "tarihi", tohum }));
  d.bayraklar.timurAnadoluda = false;
  for (const p of veri.sehzadeSirasi) d.sehzadeler[p].emanet = false;
  d.bekleyen = [];
  d.bolgeler.ankara.sahip = "mehmed";
  d.bolgeler.eskisehir.sahip = "isa";
  Object.assign(d.sehzadeler.mehmed, { konum: "ankara", asker: 45 });
  Object.assign(d.sehzadeler.isa, { konum: "eskisehir", asker: 30 });
  return d;
};
const raporlu = (d) => d.gunluk.filter((g) => g.veri?.rapor);

test("meydan muharebesi: rapor iki ordunun önceki ve sonraki askerini, gücünü, araziyi, zarı ve sonucu taşır", () => {
  for (const oyuncu of ["mehmed", "isa"]) {
    const d = meydan(oyuncu);
    const once = { mehmed: d.sehzadeler.mehmed.asker, isa: d.sehzadeler.isa.asker };
    const r = seferYap(d, veri, "mehmed", "eskisehir");
    assert.ok(r.tamam);
    assert.equal(raporlu(d).length, 1, `${oyuncu}: oyuncu taraf, tek rapor`);
    const g = raporlu(d)[0];
    const rapor = g.veri.rapor;
    assert.equal(g.tip, "sefer");
    assert.equal(rapor.tip, "meydan");
    assert.equal(rapor.bolge, "eskisehir");
    assert.equal(rapor.arazi, veri.bolge.eskisehir.arazi);
    assert.equal(rapor.kazandi, r.kazandi);
    assert.deepEqual([rapor.saldiran.kim, rapor.savunan.kim], ["mehmed", "isa"]);
    assert.deepEqual([rapor.saldiran.once, rapor.savunan.once], [once.mehmed, once.isa]);
    // Esir düşenin ordusu dağılır; sahada kalanın askeri rapordaki "sonra" ile aynıdır.
    for (const [yan, p] of [["saldiran", "mehmed"], ["savunan", "isa"]]) if (rapor.esir !== p) assert.equal(rapor[yan].sonra, d.sehzadeler[p].asker, `${p} sonraki asker`);
    assert.ok(rapor.saldiran.sonra < once.mehmed && rapor.savunan.sonra < once.isa, "iki taraf da kayıp verir");
    // Zar: güçlerin oranı × talih = sonuç oranı; talih motorun genliğini aşmaz.
    const ham = rapor.saldiran.guc / rapor.savunan.guc;
    assert.ok(Math.abs(ham * rapor.zar - rapor.oran) < 0.03, `oran ${rapor.oran}, ham ${ham}, zar ${rapor.zar}`);
    assert.ok(rapor.zar >= Math.exp(-SAVAS.zar) - 0.01 && rapor.zar <= Math.exp(SAVAS.zar) + 0.01);
    assert.equal(rapor.kazandi, rapor.oran > 1 || (rapor.oran === 1 && r.oran > 1));
    assert.ok(rapor.saldiran.kalemler.length >= 2 && rapor.savunan.kalemler.every((k) => k.m?.k), "döküm kalemleri çeviri anahtarıyla");
    assert.deepEqual(degismezler(d), [], "raporlu durum düz JSON ve tutarlı");
    // Kayıt gidiş dönüşü raporu korur.
    assert.deepEqual(raporlu(M.kayittanYukle(M.kayitMetni(d), veri))[0].veri.rapor, rapor);
  }
});

test("rakiplerin kendi çarpışmasına rapor yazılmaz; garnizon ve hücum raporunda savunanın asker sayısı yoktur", () => {
  const d = meydan("suleyman");
  seferYap(d, veri, "mehmed", "eskisehir");
  assert.equal(raporlu(d).length, 0, "oyuncu taraf değil");
  // Garnizona saldırı: İsa'nın ordusu Bursa'da, Sultanönü'nü garnizon savunur.
  const g = meydan("mehmed");
  g.sehzadeler.isa.konum = "bursa";
  g.sehzadeler.isa.durus = "bekle";
  const r = seferYap(g, veri, "mehmed", "eskisehir");
  if (r.tip === "garnizon") {
    const rapor = raporlu(g)[0].veri.rapor;
    assert.equal(rapor.tip, "garnizon");
    assert.equal(rapor.savunan.kim, "isa");
    assert.equal(rapor.savunan.once, null, "garnizonun asker sayısı yok, yalnız güç dökümü");
    assert.ok(rapor.savunan.guc > 0 && rapor.savunan.kalemler.length > 0);
  } else assert.equal(raporlu(g)[0].veri.rapor.tip, "meydan", "İsa karşılamaya çıktıysa meydan raporu");
  // Kaleye hücum: surların 1,35 katı zarın dışında tutulur.
  const h = meydan("mehmed");
  h.bolgeler.eskisehir.kale = 3;
  h.sehzadeler.isa.konum = "bursa";
  h.sehzadeler.mehmed.konum = "eskisehir";
  h.kusatmalar.eskisehir = { kim: "mehmed", baslangic: h.tur, ilerleme: 0.5, icerde: null };
  const hr = hucumYap(h, veri, "mehmed");
  assert.ok(hr.tamam);
  const hrapor = raporlu(h).at(-1).veri.rapor;
  assert.equal(hrapor.tip, "hucum");
  assert.ok(hrapor.zar >= Math.exp(-0.18) - 0.01 && hrapor.zar <= Math.exp(0.18) + 0.01, `hücum zarı ${hrapor.zar}`);
});

test("bağdaştırıcı: savaş raporu görünümü adları, kayıpları ve talihi etkin dilde verir; günlük satırı raporu gösterir", async () => {
  for (const dil of ["tr", "en", "pl"]) {
    const A = await yukle({ oku, sorgu: `?dil=${dil}` });
    A.yeniOyun({ sehzade: "mehmed", tohum: "rapor-arayuz" });
    assert.equal(A.savasRaporu(), null, "çarpışma yokken rapor yok");
    const d = meydan("mehmed", "rapor-arayuz");
    seferYap(d, veri, "mehmed", "eskisehir");
    A.durumYaz(d);
    const r = A.savasRaporu();
    assert.ok(r, "rapor görünümü");
    assert.equal(r.saldiran.ben, true);
    assert.equal(r.savunan.ben, false);
    assert.equal(r.benKazandim, r.kazandi);
    assert.equal(r.saldiran.galip, r.kazandi);
    assert.equal(r.savunan.galip, !r.kazandi);
    assert.ok(r.saldiran.once > r.saldiran.sonra);
    assert.ok(r.tipAd && r.ilAd && r.araziAd && r.metin, "başlık alanları dolu");
    assert.ok(r.saldiran.kalemler.every((k) => typeof k.ad === "string" && k.ad.length > 0));
    assert.equal(r.zarKimden, r.zarYuzde === 0 ? null : r.zarYuzde > 0 ? "saldiran" : "savunan");
    if (dil !== "tr") assert.notEqual(r.tipAd, "Meydan muharebesi", `${dil}: muharebe türü çevrilmemiş`);
    const satir = A.gunluk().find((g) => g.rapor);
    assert.ok(satir, "günlük satırı rapor kimliği taşır");
    assert.equal(A.savasRaporu(satir.rapor).id, satir.rapor);
    assert.equal(A.savasRaporu("yok:yok:yok"), null);
    // Oyuncu savunan iken: kazanan saldıransa oyuncu kaybetmiştir.
    const s = meydan("isa", "rapor-arayuz");
    seferYap(s, veri, "mehmed", "eskisehir");
    const B = await yukle({ oku, sorgu: `?dil=${dil}` });
    B.yeniOyun({ sehzade: "isa", tohum: "rapor-arayuz" });
    B.durumYaz(s);
    const rs = B.savasRaporu();
    assert.equal(rs.savunan.ben, true);
    assert.equal(rs.benKazandim, !rs.kazandi);
  }
});
