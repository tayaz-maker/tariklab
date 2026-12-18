// FETRET olay motoru: rastgele olaylar (MTTH), süreli etkenler, gecikmeli etkiler. Her test tek bir kuralı sınar.
import assert from "node:assert/strict";
import test from "node:test";
import { M, SEHZADELER, ham, veri } from "./fetret-veri.mjs";
import { hazirOyun, kararlariKapat, olaysiz, rastgeleOyun } from "./fetret-test-yardimci.mjs";
import { etkiUygula } from "../public/games/fetret/motor/kosul.js";
import { kartSec, olayGunu } from "../public/games/fetret/motor/kartlar.js";
import { kaydiGuncelle } from "../public/games/fetret/motor/kayit.js";

const gunGecir = (d, n) => {
  for (let i = 0; i < n && !d.sonuc; i++) d = M.gunuIlerlet(d, veri).durum;
  return d;
};

test("olay: günlük olasılık ortalama gerçekleşme süresini verir (mtth günde yarı yarıya)", () => {
  for (const mtth of [30, 360, 2400]) {
    const p = M.gunlukOlasilik(mtth);
    assert.ok(Math.abs(1 - Math.pow(1 - p, mtth) - 0.5) < 1e-9, `mtth ${mtth}`);
  }
  // Yarışan olaylar: toplam olasılık, tek tek "hiçbiri çıkmadı" olasılıklarının çarpımından gelir.
  const tek = (1 - M.gunlukOlasilik(100)) * (1 - M.gunlukOlasilik(400));
  assert.ok(Math.abs(1 - tek - M.toplamOlasilik([100, 400])) < 1e-12);
});

test("olay verisi: her olayda en az iki seçenek vardır; her etken bir olayda kullanılır; olaylar kurgu etiketlidir", () => {
  const olaylar = veri.olaySirasi.map((id) => veri.kart[id]);
  assert.ok(olaylar.length >= 8);
  const kullanilan = new Set();
  for (const k of olaylar) {
    assert.ok(k.secenekler.length >= 2, k.id);
    // Tarih tetikli (zorunlu) olay belgeli olabilir; rastgele ve gecikmeli olaylar tarih iddiası taşımaz.
    if (!k.zorunlu) assert.equal(k.etiket, "alternatif", `${k.id}: rastgele olay tarih iddiası taşımaz`);
    for (const sec of k.secenekler) {
      for (const e of [sec.etki, sec.zar?.etki, sec.zar?.yoksa])
        for (const id of Object.keys(e?.etken ?? {})) kullanilan.add(id);
    }
  }
  assert.deepEqual([...kullanilan].sort(), [...veri.etkenSirasi].sort());
  // Gecikmeli gelen olay mtth taşımaz; mevsim çekilişine hiçbir olay kartı girmez.
  assert.equal(veri.kart.olay_koylu_sikayeti.mtth, undefined);
  const d = hazirOyun({ sehzade: "suleyman", mod: "alternatif", tohum: "olay-veri" });
  assert.ok(M.uygunKartlar(d, veri, "suleyman").every((k) => !k.olay));
});

test("olay verisi: bilinmeyen etken, kısa mtth ve olay olmayan gecikme hedefi veri hatasıdır", () => {
  const boz = (degistir) => {
    const kartlar = JSON.parse(JSON.stringify(ham.kartlar));
    degistir(kartlar);
    return M.veriDenetle({ ...ham, kartlar });
  };
  const bul = (k, id) => k.kartlar.find((x) => x.id === id);
  assert.match(
    boz((k) => (bul(k, "olay_bereketli_hasat").secenekler[0].etki.etken = { yok_boyle: 90 })).join(
      "|",
    ),
    /bilinmeyen etken yok_boyle/,
  );
  assert.match(boz((k) => (bul(k, "olay_bereketli_hasat").mtth = 5)).join("|"), /mtth en az 30/);
  assert.match(
    boz((k) => (bul(k, "olay_kuraklik").secenekler[1].etki.gecikme.kart = "timur_elcisi")).join(
      "|",
    ),
    /gecikmeli olay 'olay: true' kart olmalı/,
  );
  assert.match(
    boz((k) => (k.etkenler[0].etki = { gelir: 0.9 })).join("|"),
    /gelir değeri sınır dışında/,
  );
  assert.match(
    boz((k) => (k.etkenler[0].etki = { servet: 0.1 })).join("|"),
    /bilinmeyen etken alanı/,
  );
});

test("etken: geliri, bakımı ve Divan Gücü birikimini değiştirir; dökümde ayrı kalem olarak görünür", () => {
  const d = hazirOyun({ sehzade: "suleyman", mod: "alternatif", tohum: "etken-1" });
  const gelir = M.gelirDokumu(d, veri, "suleyman").toplam;
  const gider = M.giderDokumu(d, veri, "suleyman").toplam;
  const artis = M.divanArtisi(d, veri, "suleyman");
  M.etkenEkle(d, veri, "suleyman", "kitlik", 180, "sınama");
  M.etkenEkle(d, veri, "suleyman", "dolu_ambarlar", 360, "sınama");
  M.etkenEkle(d, veri, "suleyman", "duzenli_divan", 360, "sınama");
  const yeni = M.gelirDokumu(d, veri, "suleyman");
  assert.ok(yeni.toplam < gelir, "kıtlık geliri düşürür");
  assert.ok(yeni.kalemler.some((k) => k.ad.startsWith("Etkenler") && k.carpan === 0.9));
  assert.ok(M.giderDokumu(d, veri, "suleyman").toplam < gider, "dolu ambar bakımı düşürür");
  assert.equal(M.divanArtisi(d, veri, "suleyman"), artis + 0.25);
  // Başkasının etkeni bana dokunmaz.
  assert.equal(M.etkenCarpani(d, veri, "mehmed", "gelir"), 1);
  const ozet = M.ozet(d, veri).etkenler;
  assert.deepEqual(
    ozet.map((e) => [e.id, e.kalan]),
    [
      ["kitlik", 180],
      ["dolu_ambarlar", 360],
      ["duzenli_divan", 360],
    ],
  );
});

test("etken: aynı etken yığılmaz, süresi uzar; günü dolunca kalkar ve günlüğe yazılır", () => {
  // Oyuncuya rastgele olay gelmez: olayın getirdiği başka etken sayımı bozmasın.
  let d = olaysiz(M.klon(hazirOyun({ sehzade: "suleyman", mod: "alternatif", tohum: "etken-2" })));
  M.etkenEkle(d, veri, "suleyman", "guvenli_yollar", 20, "sınama");
  M.etkenEkle(d, veri, "suleyman", "guvenli_yollar", 40, "sınama");
  M.etkenEkle(d, veri, "suleyman", "guvenli_yollar", 10, "sınama");
  assert.equal(d.etkenler.length, 1);
  assert.equal(d.etkenler[0].bitis, d.gun + 40);
  assert.equal(M.etkenToplami(d, veri, "suleyman", "gelir"), 0.08);
  d = kararlariKapat(gunGecir(d, 39));
  assert.equal(d.etkenler.length, 1, "39. gün hâlâ yürürlükte");
  d = gunGecir(kararlariKapat(d), 1);
  assert.equal(d.etkenler.length, 0, "40. gün kalkar");
  assert.ok(
    d.gunluk.some((g) => g.tip === "etken_bitti" && g.veri.etken === "guvenli_yollar" && !g.gizli),
  );
  // Ölen şehzadenin etkeni silinir.
  M.etkenEkle(d, veri, "isa", "kitlik", null, "sınama");
  assert.equal(d.etkenler[0].bitis, null, "null süre kalıcıdır");
  d.sehzadeler.isa.hayatta = false;
  d.sehzadeler.isa.durum = "olu";
  assert.equal(M.etkenEkle(d, veri, "isa", "kitlik", 90), null);
});

test("gecikmeli etki: seçimin sonucu günler sonra olay olarak gelir; koşulu tutmuyorsa düşer", () => {
  let d = hazirOyun({ sehzade: "suleyman", mod: "alternatif", tohum: "gecikme-1" });
  etkiUygula(
    d,
    veri,
    "suleyman",
    { gecikme: { gun: 20, olasilik: 1, kart: "olay_koylu_sikayeti" } },
    "sınama",
  );
  assert.equal(d.gecikenler.length, 1);
  d = gunGecir(kararlariKapat(d), 19);
  assert.ok(!d.gorulenKartlar.includes("olay_koylu_sikayeti"), "vakti gelmeden çıkmaz");
  d = kararlariKapat(d);
  d = gunGecir(d, 1);
  assert.deepEqual(d.bekleyen[0], {
    tip: "kart",
    kart: "olay_koylu_sikayeti",
    secenekler: ["dinle", "dagit"],
  });
  assert.equal(d.gecikenler.length, 0);
  // Karar verilir; etkisi uygulanır.
  const once = d.sehzadeler.suleyman.mesruiyet.halk;
  d = M.kararVer(d, veri, "dagit").durum;
  assert.equal(d.sehzadeler.suleyman.mesruiyet.halk, Math.max(0, once - 3));
  // Koşul tutmazsa (hükümdar değil) bekler, sonra düşer.
  let e = hazirOyun({ sehzade: "suleyman", mod: "alternatif", tohum: "gecikme-2" });
  etkiUygula(e, veri, "musa", { gecikme: { gun: 5, kart: "olay_koylu_sikayeti" } }, "sınama");
  assert.notEqual(e.sehzadeler.musa.durum, "hukumdar");
  e = gunGecir(kararlariKapat(e), 5);
  assert.equal(e.gecikenler.length, 1, "koşul tutmuyor: bekler");
  for (let i = 0; i < 40 && e.gecikenler.length; i++) e = gunGecir(kararlariKapat(e), 1);
  assert.equal(e.gecikenler.length, 0, "bekleme süresi dolunca düşer");
});

test("rakip olayı: yapay zekâ seçer, etkisi rakibe işler, oyuncunun vakayinamesinde görünmez", () => {
  const d = hazirOyun({ sehzade: "suleyman", mod: "alternatif", tohum: "rakip-olay" });
  const once = d.sehzadeler.mehmed.akce;
  const r = kartSec(d, veri, "olay_bereketli_hasat", "sat", "mehmed");
  assert.equal(r.tamam, true);
  assert.equal(d.sehzadeler.mehmed.akce, once + 6);
  const satir = d.gunluk.at(-1);
  assert.equal(satir.kim, "mehmed");
  assert.equal(satir.gizli, true);
  assert.match(satir.metin, /^Çelebi Mehmed: Bereketli hasat/);
  assert.equal(d.bekleyen.length, 0, "rakibin olayı oyuncuya karar olarak düşmez");
  // Zincir kartı rakibin seçimiyle oyuncunun destesine girmez.
  etkiUygula(d, veri, "mehmed", { kart: { id: "olay_koylu_sikayeti", tur: 1 } }, "sınama");
  assert.equal(d.planliKartlar.length, 0);
});

test("olay zarı: ana zar dizisinden ayrıdır; olay çıkmayan gün ana zarı harcamaz, aynı tohum aynı olayları verir", () => {
  const d = hazirOyun({ sehzade: "suleyman", mod: "alternatif", tohum: "olay-zar" });
  assert.equal(d.olayZar, M.olayTohumu("olay-zar"));
  assert.notEqual(d.olayZar, d.rng);
  const k = M.klon(d);
  let cikan = 0;
  for (let i = 0; i < 400; i++) {
    const rng = k.rng;
    k.gun += 1;
    const liste = olayGunu(k, veri);
    k.bekleyen = [];
    if (!liste.length) assert.equal(k.rng, rng, "olaysız gün ana zara dokunmaz");
    cikan += liste.length;
  }
  assert.ok(cikan > 0, "400 günde en az bir olay çıkar");
  const iz = (tohum) => {
    const r = rastgeleOyun({ sehzade: "mehmed", mod: "alternatif", tohum }, { kurali: true });
    return JSON.stringify(r.durum.olayGunleri);
  };
  assert.equal(iz("olay-ayni"), iz("olay-ayni"));
});

test("olay akışı: bot oyunlarında olaylar oyuncuya da rakiplere de gelir; sıklık ölçülüdür", (t) => {
  let oyuncuya = 0;
  let rakibe = 0;
  let yil = 0;
  let etken = 0;
  for (const sehzade of SEHZADELER) {
    for (let i = 0; i < 4; i++) {
      const r = rastgeleOyun(
        { sehzade, mod: "alternatif", tohum: `olay-akis-${sehzade}-${i}` },
        { kurali: true },
      );
      const d = r.durum;
      assert.deepEqual(r.reddedilen, []);
      yil += d.gun / 360;
      for (const [p, gunler] of Object.entries(d.olayGunleri)) {
        if (p === sehzade) oyuncuya += Object.keys(gunler).length;
        else rakibe += Object.keys(gunler).length;
      }
      etken += d.gunluk.filter((g) => g.tip === "etken_bitti").length + d.etkenler.length;
    }
  }
  assert.ok(oyuncuya > 0 && rakibe > 0, `oyuncu ${oyuncuya}, rakip ${rakibe}`);
  assert.ok(etken > 0, "olaylar etken bırakır");
  const yillik = (oyuncuya + rakibe) / yil;
  assert.ok(yillik > 0.5 && yillik < 8, `dört şehzadeye yılda ${yillik.toFixed(2)} farklı olay`);
  t.diagnostic(
    `16 oyunda oyuncuya ${oyuncuya}, rakiplere ${rakibe} farklı olay; ${etken} etken; yılda ${yillik.toFixed(2)}`,
  );
});

test("kayıt: olay alanları olmayan eski kayıt açılır; bozuk etken ve gecikme kaydı reddedilir", () => {
  const d = hazirOyun({ sehzade: "isa", mod: "tarihi", tohum: "olay-kayit", zincir: true });
  const eski = M.klon(d);
  for (const alan of ["olayZar", "etkenler", "gecikenler", "olayGunleri"]) delete eski[alan];
  kaydiGuncelle(eski);
  // Yeni oyunda açılış olayı (motor/kartlar.js acilisOlaylari) oyuncunun olay gününü daha açılışta yazar; eski kayıtta
  // bu alan boş başlar (eski kodla açılmış oyunda olay henüz gelmemiştir, ilk gün gelir). Öbür alanlar aynı değerle konur.
  assert.deepEqual(eski.olayGunleri, {}, "eski kayıtta olay günleri boş başlar");
  assert.equal(JSON.stringify({ ...eski, olayGunleri: d.olayGunleri }), JSON.stringify(d), "alanlar eski yerine, aynı değerle konur");
  const k = M.klon(d);
  k.etkenler.push({ id: "yok", kim: "isa", baslangic: 0, bitis: 10, kaynak: null });
  assert.deepEqual(M.durumSorunlari(k, veri), ["Etken kaydı geçersiz."]);
  const g = M.klon(d);
  g.gecikenler.push({ gun: 50, kim: "isa", kart: "olay_koylu_sikayeti", olasilik: 2 });
  assert.deepEqual(M.durumSorunlari(g, veri), ["Gecikmeli olay kaydı geçersiz."]);
  const z = M.klon(d);
  z.olayZar = -1;
  assert.deepEqual(M.durumSorunlari(z, veri), ["Olay zarı sayacı geçersiz."]);
  // Kayıt gidiş dönüşü etkenleri ve gecikmeleri korur.
  M.etkenEkle(d, veri, "isa", "gaza_coskusu", 180, "sınama");
  etkiUygula(
    d,
    veri,
    "isa",
    { gecikme: { gun: 30, olasilik: 0.5, kart: "olay_koylu_sikayeti" } },
    "sınama",
  );
  assert.deepEqual(M.kayittanYukle(M.kayitMetni(d), veri), d);
});

test("kurgu kaynağı: kurgu kartlar KURGU anahtarını taşır; rastgele olaylar yalnız onu taşır", () => {
  const kurgu = ham.tarih.kaynaklar[M.KURGU_KAYNAK];
  assert.equal(kurgu.tur, "kurgu");
  assert.equal(kurgu.url, undefined, "kurgu kaynağının adresi olmaz");
  for (const id of veri.olaySirasi) if (!veri.kart[id].zorunlu) assert.deepEqual(veri.kart[id].kaynak, [M.KURGU_KAYNAK], id);
  for (const k of ham.kartlar.kartlar) {
    const kurguKart = k.kaynak.includes(M.KURGU_KAYNAK);
    assert.equal(kurguKart, /^Kurgusal/.test(k.kaynakNotu), `${k.id}: not ile anahtar uyuşmuyor`);
    if (kurguKart) assert.equal(k.etiket, "alternatif", k.id);
  }
  // Hiçbir tarih kaydı kurguya dayanmaz.
  for (const tur of ["kisiler", "gucler", "olaylar", "tarihiAkis"])
    for (const k of ham.tarih[tur] ?? [])
      assert.ok(!(k.kaynak ?? []).includes(M.KURGU_KAYNAK), `${tur} ${k.id}`);
});

test("kurgu kaynağı: veri denetimi yanlış kullanımı yakalar", () => {
  const kopya = () => structuredClone({ tarih: ham.tarih, oyun: ham.oyun, kartlar: ham.kartlar });
  const olay = (v) => v.kartlar.kartlar.find((k) => k.id === veri.olaySirasi[0]);
  assert.deepEqual(M.veriDenetle(kopya()), []);

  let v = kopya();
  olay(v).kaynak = ["TDV-FETRET"]; // kurgu, gerçek kaynağın arkasına saklanamaz
  assert.ok(M.veriDenetle(v).some((x) => x.includes("KURGU kaynak anahtarı taşımalı")));

  v = kopya();
  olay(v).kaynak = ["TDV-FETRET", "KURGU"];
  assert.ok(M.veriDenetle(v).some((x) => x.includes("ilk sırada")));

  v = kopya();
  olay(v).etiket = "tarihte_olan";
  assert.ok(M.veriDenetle(v).some((x) => x.includes("'tarihte_olan' olamaz")));

  v = kopya();
  v.tarih.olaylar[0].kaynak = ["KURGU"];
  assert.ok(M.veriDenetle(v).some((x) => x.includes("tarih kaydı KURGU")));

  v = kopya();
  v.tarih.kaynaklar.KURGU.url = "https://example.org";
  assert.ok(M.veriDenetle(v).some((x) => x.includes("url olmamalı")));

  v = kopya();
  v.tarih.kaynaklar["TDV-FETRET"].tur = "kurgu";
  assert.ok(M.veriDenetle(v).some((x) => x.includes("yalnız KURGU anahtarına aittir")));
});
