// FETRET oyun sonu kuralları: ana hedefle zafer, meşruiyet çöküşüyle yenilgi, Sıkı kipte sabit ölümler, Gözlemci kipi.
import assert from "node:assert/strict";
import test from "node:test";
import { M, ham, veri } from "./fetret-veri.mjs";
import { veriDenetle } from "../public/games/fetret/motor/veri.js";
import { sonucKontrol } from "../public/games/fetret/motor/kardes.js";
import { oyunSonuDenetle } from "../public/games/fetret/motor/oyunsonu.js";
import { tarihtenTura } from "../public/games/fetret/motor/takvim.js";

const oyun = (sehzade, ek = {}) =>
  M.yeniOyun(veri, { sehzade, mod: "esnek", tohum: "oyunsonu", ...ek });

test("ana hedef: her şehzadenin kurgu etiketli bir ana hedefi var; koşul tutunca oyuncu zafer kazanır", () => {
  for (const p of veri.sehzadeSirasi) {
    const a = veri.sehzade[p].anaHedef;
    assert.ok(a.ad && a.aciklama && a.kosul, p);
    assert.equal(a.etiket, "alternatif", p);
    assert.deepEqual(a.kaynak, ["KURGU"], p);
  }
  const d = oyun("isa");
  assert.ok(M.anaHedefDurumu(d, veri, "isa").ilerleme < 1);
  oyunSonuDenetle(d, veri);
  assert.equal(sonucKontrol(d, veri), null);
  // İsa, Bursa dahil ana hedefin istediği sayıda ili tutar: kardeşleri yaşasa da ana hedef zaferi.
  // Sayı eski haritanın oranını korur (18 ilin 15'i): İsa için bütün Anadolu ve Rumeli'nin onda yedisi,
  // Musa için bütün Rumeli ve Anadolu'nun sekizde beşi.
  const yaka = (y) => veri.bolgeSirasi.filter((b) => veri.bolge[b].yaka === y).length;
  const gereken = veri.sehzade.isa.anaHedef.kosul.sahipSayisi.enAz;
  assert.equal(gereken, yaka("anadolu") + Math.round(yaka("rumeli") * 0.7));
  assert.equal(veri.sehzade.musa.anaHedef.kosul.sahipSayisi.enAz, yaka("rumeli") + Math.round((yaka("anadolu") * 5) / 8));
  d.bolgeler.bursa.sahip = "isa";
  for (const b of veri.bolgeSirasi) {
    if (veri.bolgeSirasi.filter((x) => d.bolgeler[x].sahip === "isa").length >= gereken) break;
    d.bolgeler[b].sahip = "isa";
  }
  assert.equal(M.anaHedefDurumu(d, veri, "isa").ilerleme, 1);
  // Koşul bir yıl (dört mevsim) üst üste tutmalıdır; bir mevsim bozulursa sayaç sıfırlanır.
  for (let i = 0; i < M.OYUN_SONU.anaHedefMevsimi - 1; i++) oyunSonuDenetle(d, veri);
  assert.equal(sonucKontrol(d, veri), null);
  d.bolgeler.bursa.sahip = "mehmed";
  oyunSonuDenetle(d, veri);
  assert.equal(M.anaHedefDurumu(d, veri, "isa").mevsim, 0);
  d.bolgeler.bursa.sahip = "isa";
  for (let i = 0; i < M.OYUN_SONU.anaHedefMevsimi; i++) oyunSonuDenetle(d, veri);
  const sonuc = sonucKontrol(d, veri);
  assert.equal(sonuc.durum, "zafer");
  assert.equal(sonuc.alt, "hedef");
  assert.equal(sonuc.kazanan, "isa");
  assert.ok(sonuc.yasayan.length > 1);
  assert.match(d.gunluk.at(-1).metin, /Tarihte böyle olmadı/);
});

test("ana hedef: rakip şehzade ana hedefiyle oyunu bitirmez; eksik ana hedef veri hatasıdır", () => {
  const d = oyun("mehmed");
  for (const b of veri.bolgeSirasi.slice(0, 16)) d.bolgeler[b].sahip = "isa";
  d.bolgeler.bursa.sahip = "isa";
  for (let i = 0; i < 6; i++) oyunSonuDenetle(d, veri);
  assert.equal(sonucKontrol(d, veri), null);
  const bozuk = structuredClone(ham);
  delete bozuk.oyun.sehzadeler[0].anaHedef;
  assert.ok(veriDenetle(bozuk).some((x) => /ana hedef/.test(x)));
  const etiketsiz = structuredClone(ham);
  etiketsiz.oyun.sehzadeler[0].anaHedef.kaynak = ["TDV-FETRET"];
  assert.ok(veriDenetle(etiketsiz).some((x) => /KURGU/.test(x)));
});

test("meşruiyet çöküşü: ortalama dört mevsim üst üste 10'un altındaysa yenilgi; toparlanınca sayaç sıfırlanır", () => {
  const d = oyun("suleyman");
  const dusur = () =>
    Object.assign(d.sehzadeler.suleyman.mesruiyet, { hanedan: 5, ulema: 5, gazi: 5, halk: 5 });
  dusur();
  for (let i = 0; i < 3; i++) oyunSonuDenetle(d, veri);
  assert.equal(M.cokusDurumu(d).mevsim, 3);
  assert.equal(sonucKontrol(d, veri), null);
  d.sehzadeler.suleyman.mesruiyet.halk = 60;
  oyunSonuDenetle(d, veri);
  assert.equal(M.cokusDurumu(d).mevsim, 0);
  dusur();
  for (let i = 0; i < M.OYUN_SONU.cokusMevsimi; i++) oyunSonuDenetle(d, veri);
  const sonuc = sonucKontrol(d, veri);
  assert.equal(sonuc.durum, "yenilgi");
  assert.equal(sonuc.alt, "cokus");
  assert.ok(d.sehzadeler.suleyman.hayatta);
  assert.deepEqual(M.eylemler(d, veri), []);
});

test("sabit ölüm: yalnız Sıkı kipte; oyuncunun şehzadesi ve oyuncunun tarihteki kurbanı takvimde yoktur", () => {
  assert.deepEqual(M.sabitOlumTakvimi(oyun("isa"), veri), []);
  assert.deepEqual(M.sabitOlumTakvimi(oyun("isa", { mod: "alternatif" }), veri), []);
  const kurbanlar = (p) =>
    M.sabitOlumTakvimi(oyun(p, { mod: "tarihi" }), veri).map((x) => x.kurban);
  assert.deepEqual(kurbanlar("isa"), ["suleyman", "musa"]);
  assert.deepEqual(kurbanlar("suleyman"), ["isa", "musa"]);
  // Mehmed oyuncuysa İsa'yı ve Musa'yı kendi yenmelidir; Musa oyuncuysa Süleyman'ı.
  assert.deepEqual(kurbanlar("mehmed"), ["suleyman"]);
  assert.deepEqual(kurbanlar("musa"), ["isa"]);
  for (const x of M.sabitOlumTakvimi(oyun("isa", { mod: "tarihi", gozlemci: true }), veri))
    assert.equal(x.tur, tarihtenTura(veri.olay[x.olay].tarih));
});

test("sabit ölüm: rakip tarihteki mevsimini aşamaz; tarihteki galip hükümdar değilse ölüm bekler", () => {
  const d = oyun("suleyman", { mod: "tarihi" });
  const isa = M.sabitOlumTakvimi(d, veri).find((x) => x.kurban === "isa");
  d.tur = isa.tur - 1;
  oyunSonuDenetle(d, veri);
  assert.ok(d.sehzadeler.isa.hayatta);
  d.tur = isa.tur;
  d.sehzadeler.mehmed.durum = "surgun";
  oyunSonuDenetle(d, veri);
  assert.ok(d.sehzadeler.isa.hayatta, "galip sürgündeyken ölüm işlemez");
  d.sehzadeler.mehmed.durum = "hukumdar";
  const [mehmedAskeri, isaAskeri] = [d.sehzadeler.mehmed.asker, d.sehzadeler.isa.asker];
  const isaIlleri = veri.bolgeSirasi.filter((b) => d.bolgeler[b].sahip === "isa");
  oyunSonuDenetle(d, veri);
  assert.equal(d.sehzadeler.isa.hayatta, false);
  assert.deepEqual(d.sehzadeler.isa.olum, {
    tur: isa.tur,
    sebep: "tarih",
    fail: "mehmed",
    etiket: "tarihte_olan",
  });
  // Galip, yenilenin bütün illerini (bitişik olmasa da) ve ordusunu devralır.
  for (const b of isaIlleri) assert.equal(d.bolgeler[b].sahip, "mehmed", b);
  assert.equal(d.sehzadeler.mehmed.asker, mehmedAskeri + isaAskeri);
  const kayit = d.gunluk.at(-1);
  assert.equal(kayit.etiket, "tarihte_olan");
  assert.deepEqual(kayit.kaynak, veri.olay.isa_olumu.kaynak);
  assert.equal(sonucKontrol(d, veri), null);
});

test("gözlemci kipi: dört şehzadeyi yapay zekâ oynatır; oyun koltuğun ölümüyle bitmez, aynı tohum aynı sonucu verir", () => {
  for (const mod of M.MODLAR) {
    for (const [i, p] of veri.sehzadeSirasi.entries()) {
      const d = M.gozlemciOyunu(veri, { sehzade: p, mod, tohum: `gozlem-${i}` });
      assert.ok(d.gozlemci && d.sonuc.gozlemci, `${mod}/${p}`);
      assert.ok(["zafer", "fetret"].includes(d.sonuc.durum), `${mod}/${p}`);
      const yasayan = veri.sehzadeSirasi.filter((q) => d.sehzadeler[q].hayatta);
      if (d.sonuc.durum === "zafer") assert.deepEqual(yasayan, [d.sonuc.kazanan], `${mod}/${p}`);
      else assert.equal(d.sonuc.tur, veri.sabit.turSayisi, `${mod}/${p}`);
      assert.equal(d.zorluk, "sehzade");
    }
  }
  const a = M.gozlemciOyunu(veri, { sehzade: "isa", mod: "tarihi", tohum: "ayni" });
  const b = M.gozlemciOyunu(veri, { sehzade: "isa", mod: "tarihi", tohum: "ayni" });
  assert.deepEqual(a.sonuc, b.sonuc);
  assert.equal(a.gunluk.length, b.gunluk.length);
});
