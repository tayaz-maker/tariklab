// FETRET Aşama 0: docs/fetret/data verisinin şema doğrulayıcısı ve doğrulayıcının kendi testleri.
// Kabul ölçütleri: kronoloji kayıtlarının %100'ü kaynaklı ve güven etiketli; şemalar doğrulayıcıdan geçiyor.
import assert from "node:assert/strict";
import test from "node:test";
import { EN_AZ_KISI, dogrula, ozet, tarihCoz, veriyiOku } from "./fetret-sema-dogrula.mjs";

const veri = veriyiOku();
const kopya = () => structuredClone(veri);
const kayit = (v, id) => v.kronoloji.kayitlar.find((k) => k.id === id);
const kisi = (v, id) => v.karakterler.kisiler.find((k) => k.id === id);
const hataVar = (v, parca) => {
  const hatalar = dogrula(v);
  assert.ok(
    hatalar.some((h) => h.includes(parca)),
    `"${parca}" içeren hata bekleniyordu; gelenler: ${hatalar.slice(0, 5).join(" | ") || "(hata yok)"}`,
  );
};

test("gerçek veri doğrulayıcıdan hatasız geçer", () => {
  assert.deepEqual(dogrula(veri), []);
});

test("kronoloji kayıtlarının tamamı kaynaklı, güven etiketli ve TTK durumu işaretli", () => {
  assert.ok(
    veri.kronoloji.kayitlar.length >= 60,
    `kronoloji kaydı az: ${veri.kronoloji.kayitlar.length}`,
  );
  for (const k of veri.kronoloji.kayitlar) {
    const kaynakSayisi = (k.ttk.atiflar ?? []).length + (k.kaynaklar ?? []).length;
    assert.ok(kaynakSayisi > 0, `${k.id}: kaynak yok`);
    assert.ok(["A", "B", "C"].includes(k.guven), `${k.id}: güven etiketi yok`);
    assert.ok(
      ["tam_metin", "ikincil_atif", "dogrulanamadi"].includes(k.ttk.durum),
      `${k.id}: TTK durumu yok`,
    );
  }
});

test("kişi listesi hedefi tutuyor: en az 60 kaynaklı kişi, dört oynanabilir şehzade, kurgu kişi yok", () => {
  const { kisiler } = veri.karakterler;
  assert.ok(kisiler.length >= EN_AZ_KISI, `kişi sayısı ${kisiler.length}`);
  assert.deepEqual(
    kisiler
      .filter((k) => k.oynanabilir)
      .map((k) => k.id)
      .sort(),
    ["kisi.isa", "kisi.mehmed", "kisi.musa", "kisi.suleyman"],
  );
  assert.equal(kisiler.filter((k) => k.guven === "K").length, 0);
});

test("kaynak ihtilafları tek anlatıma indirilmemiş", () => {
  const s = ozet(veri);
  assert.ok(s.ihtilaf >= 12, `ihtilaf kaydı az: ${s.ihtilaf}`);
  assert.ok(s.ttkKaynak >= 5, `TTK kaynağı az: ${s.ttkKaynak}`);
});

test("okunmamış TTK kaynağı okunmuş gibi gösterilemez", () => {
  const ikincil = Object.entries(veri.kaynaklar.kaynaklar).find(
    ([kimlik, k]) => kimlik.startsWith("TTK-") && k.erisim !== "tam_metin",
  );
  assert.ok(ikincil, "tam metni okunmamış bir TTK kaynağı bekleniyordu");
  const v = kopya();
  const k = v.kronoloji.kayitlar[0];
  k.ttk = { durum: "tam_metin", atiflar: [{ kaynak: ikincil[0], yer: "s. 1" }] };
  hataVar(v, "tam metin okunmamış");
});

test("tarih çözücü: tek tarih, aralık ve bozuk girdiler", () => {
  assert.deepEqual(tarihCoz("1402-07-28"), { bas: 14020728, son: 14020728 });
  assert.deepEqual(tarihCoz("1403-03..1403-05"), { bas: 14030301, son: 14030531 });
  assert.deepEqual(tarihCoz("1405"), { bas: 14050101, son: 14051231 });
  for (const bozuk of [
    "1402-13",
    "1402-02-30",
    "1403..1402",
    "ilkbahar 1403",
    "",
    null,
    "1402-7-28",
  ])
    assert.equal(tarihCoz(bozuk), null, `çözülmemeliydi: ${bozuk}`);
});

test("doğrulayıcı bozuk kaydı yakalar: kaynak, güven, not, tarih, sıra", () => {
  let v = kopya();
  v.kronoloji.kayitlar[0].kaynaklar = [{ kaynak: "YOK-BOYLE-KAYNAK" }];
  hataVar(v, "bilinmeyen kaynak YOK-BOYLE-KAYNAK");

  v = kopya();
  v.kronoloji.kayitlar[0].guven = "yuksek";
  hataVar(v, "guven A/B/C/K olmalı");

  v = kopya();
  const bli = v.kronoloji.kayitlar.find((k) => k.guven === "B");
  delete bli.not;
  hataVar(v, "'not' zorunlu");

  v = kopya();
  v.kronoloji.kayitlar[0].tarih.deger = "1402 yazı";
  hataVar(v, "tarih.deger çözülemedi");

  v = kopya();
  v.kronoloji.kayitlar.reverse();
  hataVar(v, "tarih sırasında değil");

  v = kopya();
  v.kronoloji.kayitlar[0].ttk = { durum: "dogrulanamadi", atiflar: [] };
  v.kronoloji.kayitlar[0].kaynaklar = [];
  hataVar(v, "hiç kaynak yok");

  v = kopya();
  delete v.kronoloji.kayitlar[0].baslik.pl;
  hataVar(v, "baslik.pl boş");
});

test("doğrulayıcı farklı anlatımları korur: tek anlatım ve varsayılansız kayıt reddedilir", () => {
  let v = kopya();
  const ihtilafli = v.kronoloji.kayitlar.find((k) => k.farkliAnlatimlar);
  ihtilafli.farkliAnlatimlar.length = 1;
  hataVar(v, "en az iki anlatım");

  v = kopya();
  delete v.kronoloji.kayitlar.find((k) => k.farkliAnlatimlar).varsayilan;
  hataVar(v, "'varsayilan'");

  v = kopya();
  v.kronoloji.kayitlar.find((k) => k.farkliAnlatimlar).guven = "A";
  hataVar(v, "A güveni taşıyamaz");
});

test("doğrulayıcı zaman ve aile tutarsızlığını yakalar", () => {
  let v = kopya();
  const camurlu = kayit(v, "kr.camurlu");
  assert.ok(camurlu, "kr.camurlu kaydı bekleniyordu");
  camurlu.kisiler = [...(camurlu.kisiler ?? []), "kisi.suleyman"];
  hataVar(v, "kisi.suleyman bu olaydan önce ölmüş");

  v = kopya();
  kayit(v, "kr.camurlu").kisiler = ["kisi.hic_yok"];
  hataVar(v, "bilinmeyen kişi kisi.hic_yok");

  v = kopya();
  kisi(v, "kisi.mehmed").dogum = { tarih: "1390", guven: "C" };
  kisi(v, "kisi.mehmed").olum.tarih = "1380";
  hataVar(v, "ölüm doğumdan önce");

  v = kopya();
  const baba = kisi(v, "kisi.bayezid_i");
  baba.cocuklar = baba.cocuklar.filter((c) => c !== "kisi.musa");
  hataVar(v, "kaydında bu kişi çocuk olarak yok");

  v = kopya();
  const evli = v.karakterler.kisiler.find((k) => (k.esler ?? []).length > 0);
  kisi(v, evli.esler[0]).esler = [];
  hataVar(v, "karşılık yok");

  v = kopya();
  kisi(v, "kisi.isa").oynanabilir = false;
  hataVar(v, "tam 4 oynanabilir");

  v = kopya();
  kisi(v, "kisi.musa").oyun.istatistik.askerlik = 14;
  hataVar(v, "0-10 arası");

  v = kopya();
  v.karakterler.kisiler.length = EN_AZ_KISI - 1;
  hataVar(v, `en az ${EN_AZ_KISI} kişi`);
});
