// FETRET sürüm 3 çekirdeği: gün takvimi ve Zaman Çarkı. Her test tek bir kuralı sınar.
import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import {
  GUN_SAYISI,
  SON_GUN,
  aySonu,
  gunBilgisi,
  gunRitmi,
  gundenTarihe,
  gununMevsimi,
  haftaninGunu,
  metindenGune,
  mevsimSonu,
  saltanatYili,
  tarihtenGune,
} from "../public/games/fetret/motor/cekirdek/gun.js";
import {
  DURMA_NEDENLERI,
  HIZ_MS,
  KARE_GUN_SINIRI,
  adimAt,
  adimBaslat,
  bicimAyarla,
  duraklat,
  duraklatDegistir,
  duranaKadarIsle,
  durmaAyarla,
  gecerliHiz,
  hizAyarla,
  hizDegistir,
  ilerlet,
  saatKaydet,
  saatOlustur,
  saatYukle,
  surdur,
} from "../public/games/fetret/motor/cekirdek/saat.js";

const gun = (y, a, g) => tarihtenGune(y, a, g);

test("takvim: oyun 1 Ağustos 1402'de başlar, 31 Aralık 1413'te biter, 4.171 gündür", () => {
  assert.equal(gun(1402, 8, 1), 0);
  assert.equal(SON_GUN, gun(1413, 12, 31));
  assert.equal(GUN_SAYISI, 4171);
  assert.equal(gun(1413, 7, 5), 3991, "Çamurlu 3.992. gündür (0 tabanlı 3991)");
});

test("takvim: gün <-> tarih dönüşümü bütün oyun boyunca tutarlı ve kesintisizdir", () => {
  let onceki = null;
  for (let g = -40; g <= SON_GUN + 40; g++) {
    const t = gundenTarihe(g);
    assert.equal(tarihtenGune(t.yil, t.ay, t.gun), g);
    if (onceki) {
      const ayniAy = t.yil === onceki.yil && t.ay === onceki.ay;
      assert.ok(ayniAy ? t.gun === onceki.gun + 1 : t.gun === 1, `gün ${g} bir öncekini izlemiyor`);
    }
    onceki = t;
  }
});

test("takvim: Jülyen artık yılları (1404, 1408, 1412) 29 Şubat içerir; 1403 içermez", () => {
  for (const y of [1404, 1408, 1412])
    assert.deepEqual(gundenTarihe(gun(y, 2, 29)), { yil: y, ay: 2, gun: 29 });
  assert.throws(() => tarihtenGune(1403, 2, 29), RangeError);
  assert.throws(() => tarihtenGune(1403, 13, 1), RangeError);
});

test("takvim: haftanın günü kaynaklardaki günlerle uyuşur", () => {
  // Uzunçarşılı, Osmanlı Tarihi I: Ankara 28 Temmuz 1402 Cuma.
  assert.equal(haftaninGunu(gun(1402, 7, 28)), 5);
  // Aynı eser Bayezid'in ölümünü "9 Mart 1403 Perşembe" diye verir; Jülyen takviminde 9 Mart 1403
  // Cuma'dır, Perşembe 8 Mart'tır (öteki kaynakların verdiği gün). Çelişki kronoloji kaydında notludur.
  assert.equal(haftaninGunu(gun(1403, 3, 9)), 5);
  assert.equal(haftaninGunu(gun(1403, 3, 8)), 4);
  // Çamurlu, 5 Temmuz 1413: Çarşamba.
  assert.equal(haftaninGunu(gun(1413, 7, 5)), 3);
  assert.equal(gunBilgisi(gun(1403, 3, 9)).ad, "9 Mart 1403");
});

test("takvim: kronoloji verisindeki bütün tarihler oyun gününe çevrilebilir", () => {
  const kayitlar = JSON.parse(
    readFileSync(new URL("../docs/fetret/data/kronoloji.json", import.meta.url), "utf8"),
  ).kayitlar;
  assert.ok(kayitlar.length >= 60);
  for (const k of kayitlar) {
    const [bas, son] = k.tarih.deger.split("..");
    const b = metindenGune(bas);
    const s = metindenGune(son ?? bas, { son: true });
    assert.ok(b <= s, `${k.id}: başlangıç bitişten sonra`);
    if (k.kapsam === "oyun") assert.ok(s >= -5 && b <= SON_GUN, `${k.id}: oyun dönemi dışında`);
  }
  const camurlu = kayitlar.find((k) => k.id === "kr.camurlu");
  assert.equal(metindenGune(camurlu.tarih.deger), 3991);
});

test("takvim: mevsimler ve kapanış ritmi", () => {
  assert.equal(gununMevsimi(0), "yaz");
  assert.equal(gununMevsimi(gun(1402, 9, 1)), "guz");
  assert.equal(gununMevsimi(gun(1402, 12, 1)), "kis");
  assert.equal(gununMevsimi(gun(1403, 2, 28)), "kis");
  assert.equal(gununMevsimi(gun(1403, 3, 1)), "ilkbahar");
  assert.deepEqual(
    gunRitmi(0),
    { ayBasi: false, mevsimBasi: false, yilBasi: false },
    "ilk gün kapanış değildir",
  );
  assert.deepEqual(gunRitmi(gun(1402, 9, 1)), { ayBasi: true, mevsimBasi: true, yilBasi: false });
  assert.deepEqual(gunRitmi(gun(1402, 10, 1)), { ayBasi: true, mevsimBasi: false, yilBasi: false });
  assert.deepEqual(gunRitmi(gun(1403, 1, 1)), { ayBasi: true, mevsimBasi: false, yilBasi: true });
  let ay = 0;
  let mevsim = 0;
  for (let g = 0; g <= SON_GUN; g++) {
    const r = gunRitmi(g);
    ay += r.ayBasi ? 1 : 0;
    mevsim += r.mevsimBasi ? 1 : 0;
  }
  assert.equal(ay, 136, "11 yıl 5 ayda 136 ay kapanışı");
  assert.equal(mevsim, 46, "46 mevsim başı");
  assert.equal(aySonu(gun(1404, 2, 10)), gun(1404, 2, 29));
  assert.equal(mevsimSonu(0), gun(1402, 8, 31));
  assert.equal(mevsimSonu(gun(1402, 12, 15)), gun(1403, 2, 28));
  assert.equal(saltanatYili(0), 1);
  assert.equal(saltanatYili(gun(1403, 7, 31)), 1);
  assert.equal(saltanatYili(gun(1403, 8, 1)), 2);
});

test("çark: oyun duraklamış açılır; duraklamışken zaman geçmez", () => {
  const s = saatOlustur();
  assert.equal(s.calisiyor, false);
  assert.equal(gecerliHiz(s), 0);
  assert.deepEqual(
    ilerlet(s, 60000, () => assert.fail("gün işlenmemeli")),
    {
      islenenGun: 0,
      durdu: false,
      neden: null,
    },
  );
  assert.equal(s.gun, 0);
});

test("çark: akan zamanda her hız kendi süresinde bir gün işler", () => {
  for (let hiz = 1; hiz < HIZ_MS.length; hiz++) {
    const s = saatOlustur({ hiz });
    assert.equal(surdur(s), true);
    // Tek karede en çok 1 sn sayıldığı için süre 50 ms'lik karelerle verilir.
    let islenen = 0;
    for (let ms = 50; ms < HIZ_MS[hiz]; ms += 50) islenen += ilerlet(s, 50).islenenGun;
    assert.equal(islenen, 0, `hız ${hiz}: süre dolmadan gün geçmemeli`);
    islenen += ilerlet(s, 50).islenenGun;
    assert.equal(islenen, 1, `hız ${hiz}: süre dolunca bir gün geçmeli`);
    assert.equal(s.gun, 1);
  }
  for (let hiz = 2; hiz < HIZ_MS.length; hiz++)
    assert.ok(HIZ_MS[hiz] < HIZ_MS[hiz - 1], "hızlar artan sırada");
});

test("çark: oyunun gidişi kare hızından ve seçilen hızdan bağımsızdır", () => {
  const kos = (hiz, kareMs) => {
    const s = saatOlustur({ hiz, durmalar: { mevsim_ozeti: false } });
    const gunluk = [];
    surdur(s);
    let guvenlik = 0;
    while (s.gun < 400 && guvenlik++ < 1e6)
      ilerlet(s, kareMs, (g, r) => void gunluk.push(`${g}:${+r.ayBasi}${+r.mevsimBasi}`));
    return gunluk.slice(0, 400).join(",");
  };
  const taban = kos(1, 16);
  assert.equal(kos(5, 16), taban);
  assert.equal(kos(3, 250), taban);
  assert.equal(kos(5, 1000), taban);
  assert.equal(taban.split(",").length, 400);
  assert.ok(taban.startsWith("1:00,2:00"), "günler sırayla ve atlamadan işlenir");
});

test("çark: tek karede en çok sekiz gün işlenir; arka plandan dönüşte saat fırlamaz", () => {
  const s = saatOlustur({ hiz: 5 });
  surdur(s);
  assert.equal(ilerlet(s, 10 * 60 * 1000).islenenGun, KARE_GUN_SINIRI);
  assert.equal(s.gun, KARE_GUN_SINIRI);
  assert.ok(s.birikimMs <= HIZ_MS[5], "kullanılmayan süre biriktirilmez");
  assert.equal(ilerlet(s, Number.NaN).islenenGun <= 1, true);
  assert.equal(ilerlet(s, -500).islenenGun, 0);
});

test("çark: karar isteyen olay saati durdurur ve nedenini yazar; kapatılamaz", () => {
  const s = saatOlustur({ hiz: 5 });
  assert.equal(durmaAyarla(s, "karar_olayi", false), true, "zorunlu neden kapatılamaz");
  surdur(s);
  const sonuc = duranaKadarIsle(s, (g) => (g === 9 ? ["karar_olayi"] : null));
  assert.deepEqual(sonuc, { islenenGun: 9, durdu: true, neden: "karar_olayi" });
  assert.equal(s.gun, 9, "saat olayın gününde durur");
  assert.equal(s.calisiyor, false);
  assert.equal(s.durmaNedeni, "karar_olayi");
  for (const [ad, n] of Object.entries(DURMA_NEDENLERI))
    if (n.zorunlu) assert.equal(durmaAyarla(s, ad, false), true);
});

test("çark: kapatılan durma nedeni saati durdurmaz; bilinmeyen neden yok sayılır", () => {
  const s = saatOlustur({ durmalar: { kisi_olayi: false, uydurma: true } });
  assert.equal("uydurma" in s.durmalar, false);
  assert.equal(adimBaslat(s, "hafta"), true);
  const sonuc = duranaKadarIsle(s, () => ["kisi_olayi", "uydurma", "adim_bitti"]);
  assert.deepEqual(sonuc, { islenenGun: 7, durdu: true, neden: "adim_bitti" });
  durmaAyarla(s, "kisi_olayi", true);
  assert.equal(adimAt(s, "hafta", () => ["kisi_olayi"]).neden, "kisi_olayi");
  assert.equal(s.gun, 8);
});

test("çark: adımlar doğru günde biter", () => {
  const s = saatOlustur({ gun: gun(1402, 10, 20), durmalar: { mevsim_ozeti: false } });
  assert.equal(adimAt(s, "gun").islenenGun, 1);
  assert.deepEqual(gundenTarihe(s.gun), { yil: 1402, ay: 10, gun: 21 });
  assert.equal(adimAt(s, "hafta").islenenGun, 7);
  assert.deepEqual(gundenTarihe(s.gun), { yil: 1402, ay: 10, gun: 28 });
  assert.equal(adimAt(s, "ay").neden, "adim_bitti");
  assert.deepEqual(
    gundenTarihe(s.gun),
    { yil: 1402, ay: 11, gun: 1 },
    "ay kapanışı işlenir, yeni ayın ilk gününde durur",
  );
  adimAt(s, "mevsim");
  assert.deepEqual(gundenTarihe(s.gun), { yil: 1402, ay: 12, gun: 1 });
  adimAt(s, "mevsim");
  assert.deepEqual(gundenTarihe(s.gun), { yil: 1403, ay: 3, gun: 1 });
  assert.equal(adimBaslat(s, "yil"), false, "tanımsız adım başlamaz");
});

test("çark: 'sonraki olaya kadar' mevsim özetinde durmaz, olayda durur", () => {
  const s = saatOlustur();
  const olayGunu = gun(1403, 3, 9);
  const sonuc = adimAt(s, "olay", (g, r) => [
    ...(r.mevsimBasi ? ["mevsim_ozeti"] : []),
    ...(g === olayGunu ? ["karar_olayi"] : []),
  ]);
  assert.equal(sonuc.neden, "karar_olayi");
  assert.equal(s.gun, olayGunu, "görünen tarih olayın tarihidir");
  const t = saatOlustur();
  const ozet = (g, r) => (r.mevsimBasi ? ["mevsim_ozeti"] : null);
  assert.equal(adimAt(t, "mevsim", ozet).neden, "mevsim_ozeti");
  assert.deepEqual(gundenTarihe(t.gun), { yil: 1402, ay: 9, gun: 1 });
  durmaAyarla(t, "mevsim_ozeti", false);
  assert.equal(adimAt(t, "mevsim", ozet).neden, "adim_bitti");
  assert.deepEqual(gundenTarihe(t.gun), { yil: 1402, ay: 12, gun: 1 });
});

test("çark: 'tur tur' biçiminde saat kendiliğinden akmaz, adımla ilerler", () => {
  const s = saatOlustur({ bicim: "tur" });
  assert.equal(surdur(s), false);
  assert.equal(duraklatDegistir(s), false);
  assert.equal(ilerlet(s, 5000).islenenGun, 0);
  assert.equal(adimBaslat(s, "mevsim"), true);
  assert.equal(gecerliHiz(s), 5, "adım en yüksek hızda oynatılır");
  assert.equal(ilerlet(s, 1000).islenenGun, KARE_GUN_SINIRI, "adım kare kare de oynatılabilir");
  assert.equal(duraklatDegistir(s), false, "süren adım kesilebilir");
  assert.equal(s.calisiyor, false);
  assert.equal(s.durmaNedeni, "oyuncu");
});

test("çark: akan zamandan tur biçimine geçiş saati durdurur; iki biçim aynı sonuca varır", () => {
  const akan = saatOlustur({ hiz: 4, durmalar: { mevsim_ozeti: false } });
  surdur(akan);
  bicimAyarla(akan, "tur");
  assert.equal(akan.calisiyor, false);
  assert.equal(bicimAyarla(akan, "olmayan"), "tur");

  const iz = (bicim) => {
    const s = saatOlustur({ bicim, hiz: 5, durmalar: { mevsim_ozeti: false } });
    const kayit = [];
    const isle = (g, r) => void (r.ayBasi && kayit.push(g));
    const hedef = gun(1403, 3, 1);
    if (bicim === "tur") while (s.gun < hedef) adimAt(s, "mevsim", isle);
    else {
      surdur(s);
      while (s.gun < hedef) ilerlet(s, 400, isle);
      duraklat(s);
    }
    return kayit.filter((g) => g < hedef).join(",");
  };
  assert.equal(iz("akan"), iz("tur"));
});

test("çark: tehlike yakınken hız ikiyle sınırlanır; ayar kapatılabilir", () => {
  const s = saatOlustur({ hiz: 5 });
  surdur(s);
  s.tehlike = true;
  assert.equal(gecerliHiz(s), 2);
  assert.equal(ilerlet(s, 999).islenenGun, 0);
  assert.equal(ilerlet(s, 1).islenenGun, 1);
  s.tehlikeYavaslatma = false;
  assert.equal(gecerliHiz(s), 5);
  assert.equal(hizDegistir(s, +3), 5);
  assert.equal(hizDegistir(s, -9), 1);
  assert.equal(hizAyarla(s, 99), 1, "geçersiz hız yok sayılır");
});

test("çark: oyun son günde 'oyun_sonu' ile durur ve bir daha ilerlemez", () => {
  const s = saatOlustur({ gun: SON_GUN - 3 });
  let islenen = 0;
  const sonuc = adimAt(s, "mevsim", () => void islenen++);
  assert.equal(sonuc.neden, "oyun_sonu");
  assert.equal(s.gun, SON_GUN);
  assert.equal(islenen, 3);
  assert.equal(surdur(s), false);
  assert.equal(adimBaslat(s, "gun"), false);
});

test("çark: baştan sona oyun 4.170 gün işler; her gün tam bir kez", () => {
  const s = saatOlustur({ durmalar: { mevsim_ozeti: false } });
  const gorulen = new Uint8Array(GUN_SAYISI);
  let adim = 0;
  while (s.gun < SON_GUN && adim++ < 200) adimAt(s, "mevsim", (g) => void gorulen[g]++);
  assert.equal(s.gun, SON_GUN);
  assert.equal(adim, 47, "ilk ve son kısmi mevsimle birlikte 47 mevsim adımı");
  assert.equal(gorulen[0], 0, "açılış günü işlenmez");
  for (let g = 1; g <= SON_GUN; g++) assert.equal(gorulen[g], 1, `gün ${g}`);
});

test("çark: kayıt yalnız kalıcı ayarları taşır; yüklenen oyun duraklamış açılır", () => {
  const s = saatOlustur({ gun: 500, bicim: "tur", hiz: 4, durmalar: { kisi_olayi: false } });
  adimBaslat(s, "ay");
  s.tehlike = true;
  const kayit = JSON.parse(JSON.stringify(saatKaydet(s)));
  assert.deepEqual(Object.keys(kayit).sort(), [
    "bicim",
    "durmalar",
    "gun",
    "hiz",
    "tehlikeYavaslatma",
  ]);
  const y = saatYukle(kayit);
  assert.equal(y.gun, 500);
  assert.equal(y.bicim, "tur");
  assert.equal(y.hiz, 4);
  assert.equal(y.durmalar.kisi_olayi, false);
  assert.equal(y.calisiyor, false);
  assert.equal(y.adim, null);
  assert.equal(y.tehlike, false);
  const bozuk = saatYukle({ gun: -5, bicim: "x", hiz: 40, durmalar: { karar_olayi: false } });
  assert.deepEqual(
    [bozuk.gun, bozuk.bicim, bozuk.hiz, bozuk.durmalar.karar_olayi],
    [0, "akan", 1, true],
  );
  assert.equal(saatYukle(null).gun, 0);
});

// ---------------------------------------------------------------------------------------------
// Gün motoru: mevsim eşlemesi, günlük kuşatma, aylık ekonomi, saatle oynama
// ---------------------------------------------------------------------------------------------
const { M, veri } = await import("./fetret-veri.mjs");
const { seferHedefleri, yuruyusBaslat } = await import("../public/games/fetret/motor/savas.js");
const { RAKIP_GUNU, RAKIP_ARDIL, rakipGunu } = await import("../public/games/fetret/motor/tur.js");
const { hazirOyun, kararlariKapat, mevsimGecir, degismezler, olaysiz } =
  await import("./fetret-test-yardimci.mjs");
const { gundenTura, gunNedenleri, mevsimIzi, turBasiGunu, turSonGunu } =
  await import("../public/games/fetret/motor/cekirdek/mevsim-koprusu.js");
const { nedenleDurdur } = await import("../public/games/fetret/motor/cekirdek/saat.js");
const { kaydiGuncelle } = await import("../public/games/fetret/motor/kayit.js");

test("gün motoru: her mevsim oyun takvimindeki ayın ilk gününde başlar", () => {
  const AY = { Güz: 9, Kış: 12, İlkbahar: 3, Yaz: 6 };
  for (let tur = 0; tur < M.TUR_SAYISI; tur++) {
    const b = M.turBilgisi(tur);
    const t = gundenTarihe(turBasiGunu(tur));
    // Kış, Aralık'ta başlar ve ertesi yılın adıyla anılır.
    assert.deepEqual(t, { yil: b.mevsim === "Kış" ? b.yil - 1 : b.yil, ay: AY[b.mevsim], gun: 1 });
    assert.equal(gundenTura(turBasiGunu(tur)), tur);
    assert.equal(gundenTura(turSonGunu(tur)), tur);
    assert.equal(M.tarihtenTura({ yil: t.yil, ay: t.ay }), tur, "motorun kendi eşlemesiyle aynı");
    assert.ok(
      turSonGunu(tur) - turBasiGunu(tur) + 1 >= M.KUSATMA_MEVSIM_GUNU,
      "hiçbir mevsim 90 günden kısa değil",
    );
  }
  assert.equal(gundenTura(0), -1, "Ağustos 1402 oyunun mevsimlerinden önce");
  assert.deepEqual(gundenTarihe(turSonGunu(M.TUR_SAYISI - 1)), { yil: 1413, ay: 8, gun: 31 });
  assert.throws(() => turBasiGunu(-1), RangeError);
});

test("gün motoru: bir günün durma nedenleri öncelik sırasıyla çıkar", () => {
  const iz = (ek) => ({
    tur: 1,
    akce: 5,
    ulufe: 0,
    banaKarsi: [],
    benim: [],
    bekleyen: 0,
    bitti: false,
    ...ek,
  });
  assert.deepEqual(gunNedenleri(iz(), iz()), [], "olağan gün saati durdurmaz");
  assert.deepEqual(gunNedenleri(iz(), iz({ tur: 2 })), ["mevsim_ozeti"]);
  assert.deepEqual(gunNedenleri(iz(), iz({ bitti: true, bekleyen: 2 })), [
    "oyun_sonu",
    "karar_olayi",
  ]);
  assert.deepEqual(gunNedenleri(iz(), iz({ banaKarsi: ["bursa"] })), ["dusman_sinirda"]);
  assert.deepEqual(gunNedenleri(iz({ benim: ["ankara"] }), iz()), ["kusatma_sonucu"]);
  assert.deepEqual(gunNedenleri(iz(), iz({ ulufe: 1, tur: 2 })), ["hazine_ekside", "mevsim_ozeti"]);
  assert.deepEqual(
    gunNedenleri(iz(), iz({ akce: -1 })),
    ["hazine_ekside"],
    "mevsim içinde eksiye düştü",
  );
  assert.deepEqual(
    gunNedenleri(iz({ akce: -1 }), iz({ akce: -2 })),
    [],
    "zaten eksideyse yeniden durmaz",
  );
  const d = M.yeniOyun(veri, { sehzade: "mehmed", mod: "tarihi", tohum: "kopru" });
  const i = mevsimIzi(d);
  assert.equal(i.tur, 0);
  assert.equal(JSON.stringify(mevsimIzi(d)), JSON.stringify(i), "iz durumu değiştirmez");
});

test("gün motoru: yeni oyun 1 Eylül 1402'de açılır; gün alanı kayda girer, eski kayıt mevsimin ilk gününde sürer", () => {
  const d = M.yeniOyun(veri, { sehzade: "isa", mod: "tarihi", tohum: "gun-kayit" });
  assert.deepEqual(gundenTarihe(d.gun), { yil: 1402, ay: 9, gun: 1 });
  assert.equal(M.ozet(d, veri).gun, d.gun);
  assert.equal(M.kayittanYukle(M.kayitMetni(d), veri).gun, d.gun);
  const eski = M.klon(mevsimGecir(d, 3));
  const beklenen = Object.keys(eski);
  delete eski.gun;
  kaydiGuncelle(eski);
  assert.equal(eski.gun, turBasiGunu(3));
  assert.deepEqual(Object.keys(eski), beklenen, "alan sırası baştan oynanan oyunla aynı");
  assert.deepEqual(M.durumSorunlari({ ...eski, gun: -1 }, veri), ["Oyun günü geçersiz."]);
});

/** Günü tek tek ilerleterek n mevsim geçirir; kararlar ilk seçenekle kapanır. `herGun` her günün ardından çağrılır. */
function gunGunGecir(durum, n, herGun = () => {}) {
  let d = kararlariKapat(durum);
  const hedef = d.tur + n;
  let guvenlik = 0;
  while (!d.sonuc && d.tur < hedef && guvenlik++ < 5000) {
    const r = M.gunuIlerlet(d, veri);
    assert.equal(r.sonuc.tamam, true);
    assert.equal(r.durum.gun, d.gun + 1, "her çağrı tam bir gün ilerletir");
    d = r.durum;
    herGun(d);
    d = kararlariKapat(d);
  }
  return d;
}

test("gün motoru: gün gün oynanan oyun, mevsim mevsim oynanan oyunla birebir aynıdır", () => {
  for (const sehzade of ["mehmed", "suleyman"]) {
    let mevsimlik = hazirOyun({ sehzade, mod: "tarihi", tohum: "gun-esit" });
    let gunluk = hazirOyun({ sehzade, mod: "tarihi", tohum: "gun-esit" });
    for (let i = 0; i < 12 && !mevsimlik.sonuc; i++) {
      mevsimlik = mevsimGecir(mevsimlik, 1);
      gunluk = gunGunGecir(gunluk, 1, (d) => {
        if (!d.sonuc) assert.equal(gundenTura(d.gun), d.tur, "gün ile mevsim birbirini tutar");
      });
      assert.equal(
        M.kayitMetni(gunluk),
        M.kayitMetni(mevsimlik),
        `${sehzade}: ${i + 1}. mevsim sonunda durum aynı`,
      );
      assert.deepEqual(degismezler(gunluk, { turSiniri: true }), []);
    }
  }
});

test("gün motoru: saatle (akan zaman ve tur tur) oynanan oyun aynı sonuca varır; saat ile oyun günü hep eşittir", () => {
  const ayar = { sehzade: "isa", mod: "tarihi", tohum: "saat-esit" };
  const beklenen = mevsimGecir(hazirOyun(ayar), 6);
  for (const bicim of ["akan", "tur"]) {
    let durum = hazirOyun(ayar);
    const s = saatOlustur({ gun: durum.gun, bicim, hiz: 5 });
    const gunIsle = () => {
      const once = mevsimIzi(durum);
      const r = M.gunuIlerlet(durum, veri);
      if (!r.sonuc.tamam) return ["karar_olayi"];
      durum = r.durum;
      return gunNedenleri(once, mevsimIzi(durum));
    };
    let guvenlik = 0;
    while (!durum.sonuc && durum.tur < 6 && guvenlik++ < 20000) {
      durum = kararlariKapat(durum);
      if (bicim === "tur") adimAt(s, "mevsim", gunIsle);
      else {
        if (!s.calisiyor) surdur(s);
        ilerlet(s, 400, gunIsle);
      }
      assert.equal(s.gun, durum.gun, `${bicim}: saat oyun gününü gösterir`);
    }
    assert.equal(
      M.kayitMetni(kararlariKapat(durum)),
      M.kayitMetni(beklenen),
      `${bicim}: son durum birebir aynı`,
    );
    assert.equal(s.calisiyor, false, "mevsim kapanınca saat durur");
  }
});

test("gün motoru: gelir ve gider her ayın 1'inde, mevsimlik tutarın üçte biri olarak işlenir", () => {
  // Oyuncuya ilk mevsimde rastgele olay gelmez (olay hazineyi oynatır, ölçümü bozar).
  let d = olaysiz(M.klon(hazirOyun({ sehzade: "mehmed", mod: "tarihi", tohum: "ay-ekonomi-2" })));
  const p = d.oyuncu;
  const net = M.gelirDokumu(d, veri, p).toplam - M.giderDokumu(d, veri, p).toplam;
  const bas = d.sehzadeler[p].akce;
  const degisim = [];
  d = gunGunGecir(d, 1, (x) => {
    const t = gundenTarihe(x.gun);
    if (x.tur === 0) degisim.push([t.ay, t.gun, x.sehzadeler[p].akce]);
  });
  // Eylül boyunca hazine değişmez; 1 Ekim ve 1 Kasım'da üçte bir işlenir.
  for (const [ay, gun, akce] of degisim) {
    const gecenAy = ay === 9 ? 0 : ay === 10 ? 1 : 2;
    assert.ok(Math.abs(akce - (bas + (net * gecenAy) / 3)) < 0.01, `${gun}.${ay}: hazine ${akce}`);
  }
  assert.ok(degisim.length > 80);
  assert.equal(M.AY_PAYI, 1 / 3);
});

test("gün motoru: kuşatma gün gün ilerler; kale, dayanma süresi dolduğu gün düşer ve saat bunu bildirir", () => {
  let d = M.klon(hazirOyun({ sehzade: "suleyman", mod: "tarihi", tohum: "gun-kusatma" }));
  // Süleyman Bursa'yı kuşatıyor: İsa'nın ordusu başka yerde, sur 2 (yarım mevsimlik dayanma).
  d.bolgeler.bursa.kale = 2;
  d.sehzadeler.suleyman.konum = "bursa";
  d.sehzadeler.suleyman.asker = 60;
  d.sehzadeler.isa.konum = M.bolgeleri(d, "isa").find((b) => b !== "bursa") ?? null;
  d.kusatmalar.bursa = { kim: "suleyman", baslangic: d.tur, ilerleme: 0, icerde: null };
  assert.equal(d.bolgeler.bursa.sahip, "isa");
  const ilk = d.gun;
  let onceki = 0;
  let dustu = null;
  let neden = null;
  for (let i = 0; i < 100 && dustu === null; i++) {
    const once = mevsimIzi(d);
    d = M.gunuIlerlet(d, veri).durum;
    if (d.kusatmalar.bursa) {
      assert.ok(d.kusatmalar.bursa.ilerleme > onceki, "ilerleme her gün artar");
      onceki = d.kusatmalar.bursa.ilerleme;
    } else {
      dustu = d.gun - ilk;
      neden = gunNedenleri(once, mevsimIzi(d));
    }
    d = kararlariKapat(d);
  }
  assert.equal(d.bolgeler.bursa.sahip, "suleyman", "kale düşmeliydi");
  // Sur 2 yarım mevsim (45 gün) dayanır; güçlü kuşatan 1,25 hızla ilerler: 45 / 1,25 = 36 gün.
  assert.equal(M.kusatmaSuresi(2) * M.KUSATMA_MEVSIM_GUNU, 45);
  assert.ok(dustu === 36 || dustu === 45, `kale ${dustu}. günde düştü`);
  assert.equal(d.tur, 0, "mevsim kapanmadan düştü");
  assert.ok(neden.includes("kusatma_sonucu"));
  const kayit = d.gunluk.find((g) => g.tip === "il_dustu" && g.veri.bolge === "bursa");
  assert.equal(kayit.g, ilk + dustu, "günlük kaydı olayın gününü taşır");
});

test("gün motoru: mevsimi bitir, ortada karar çıkarsa o gün durur ve kalan günleri sonra işler", () => {
  let d = M.klon(hazirOyun({ sehzade: "suleyman", mod: "tarihi", tohum: "gun-karar" }));
  d.bolgeler.bursa.kale = 2;
  d.sehzadeler.suleyman.konum = "bursa";
  d.sehzadeler.suleyman.asker = 80;
  d.sehzadeler.isa.konum = "bursa";
  d.sehzadeler.isa.asker = 4;
  d.kusatmalar.bursa = { kim: "suleyman", baslangic: d.tur, ilerleme: 0.95, icerde: "isa" };
  const r = M.turuBitir(d, veri);
  assert.equal(r.sonuc.tamam, true);
  if (r.durum.bekleyen.length) {
    assert.equal(r.sonuc.mevsimBitti, false, "karar çıkınca mevsim kapanmadan döner");
    assert.equal(r.durum.tur, d.tur);
    assert.ok(r.durum.gun > d.gun && r.durum.gun < turSonGunu(d.tur));
    assert.match(M.turuBitir(r.durum, veri).sonuc.hata, /bekleyen karar/);
  }
  const sonra = mevsimGecir(r.durum, 0);
  assert.equal(sonra.bolgeler.bursa.sahip, "suleyman");
  const biten = mevsimGecir(d, 1);
  assert.ok(biten.sonuc || biten.tur === d.tur + 1, "yardımcı bir mevsimi sonuna dek geçirir");
  assert.equal(
    nedenleDurdur(saatOlustur(), "uydurma").durmaNedeni,
    "oyuncu",
    "tanımsız neden 'oyuncu' sayılır",
  );
});

// ---------------------------------------------------------------------------------------------
// Yürüyüş ve rakip günleri
// ---------------------------------------------------------------------------------------------
const gunGec = (d, n) => {
  for (let i = 0; i < n && !d.sonuc; i++)
    d = kararlariKapat(M.gunuIlerlet(kararlariKapat(d), veri).durum);
  return d;
};

test("yürüyüş: ordu emri hemen sonuçlanmaz; ordu varış gününe dek yerinde kalır, o gün hedefe geçer", () => {
  let d = hazirOyun({ sehzade: "suleyman", mod: "tarihi", tohum: "yuruyus-intikal" });
  const e = M.eylemler(d, veri).find((x) => x.tip === "intikal");
  assert.ok(e, "Süleyman'ın yürüyebileceği bir ili olmalı");
  const nereden = d.sehzadeler.suleyman.konum;
  const sure = M.yuruyusSuresi(d, veri, "suleyman", "intikal", e.hedef);
  // Yol konakla ölçülür: bölünmüş il yarım konak (5 gün), en uzun yürüyüş iki konak (20 gün).
  const yol = M.intikalYollari(d, veri, "suleyman").get(e.hedef);
  assert.equal(sure, Math.max(M.YURUYUS.konak * yol.konak, yol.bogaz ? M.YURUYUS.bogaz : 0));
  assert.ok(sure >= M.YURUYUS.konak / 2 && sure <= M.YURUYUS.konak * M.INTIKAL_MENZILI);
  const r = M.oyna(d, veri, e);
  assert.equal(r.sonuc.tamam, true);
  assert.equal(r.sonuc.yuruyus, true);
  assert.equal(r.sonuc.varis, d.gun + sure);
  d = r.durum;
  assert.equal(d.sehzadeler.suleyman.konum, nereden, "emir verilince ordu yerinden oynamaz");
  assert.deepEqual(d.sehzadeler.suleyman.yuruyus, {
    tip: "intikal",
    hedef: e.hedef,
    nereden,
    durum: "hukumdar",
    cikis: d.gun,
    varis: d.gun + sure,
  });
  assert.equal(M.orduHakki(d, "suleyman"), false, "yoldaki ordu yeni emir almaz");
  const liste = M.eylemler(d, veri);
  assert.ok(!liste.some((x) => ["intikal", "sefer", "akin", "hucum"].includes(x.tip)));
  assert.ok(liste.some((x) => x.tip === "yuruyusIptal"));
  d = gunGec(d, sure - 1);
  assert.equal(d.sehzadeler.suleyman.konum, nereden, "varıştan bir gün önce hâlâ yerinde");
  d = gunGec(d, 1);
  assert.equal(d.sehzadeler.suleyman.konum, e.hedef);
  assert.equal(d.sehzadeler.suleyman.yuruyus, null);
  const kayit = d.gunluk.find((g) => g.tip === "intikal" && g.kim === "suleyman");
  assert.equal(kayit.g, r.sonuc.varis, "geçiş kaydı varış gününü taşır");
});

test("yürüyüş: kış yolu yarı yarıya uzatır; geçersiz hedefe emir verilmez", () => {
  const d = M.klon(hazirOyun({ sehzade: "suleyman", mod: "tarihi", tohum: "yuruyus-kis" }));
  const e = M.eylemler(d, veri).find((x) => x.tip === "intikal");
  const guz = M.yuruyusSuresi(d, veri, "suleyman", "intikal", e.hedef);
  d.tur = 1; // kış
  d.gun = turBasiGunu(1);
  assert.equal(
    M.yuruyusSuresi(d, veri, "suleyman", "intikal", e.hedef),
    Math.round(guz * M.YURUYUS.kisCarpani),
  );
  assert.equal(M.yuruyusSuresi(d, veri, "suleyman", "sefer", d.sehzadeler.suleyman.konum), null);
  assert.equal(M.oyna(d, veri, { tip: "sefer", hedef: "yok-boyle-il" }).sonuc.tamam, false);
});

test("yürüyüş: sefer muharebesi varış günü olur; saat ve 'mevsimi bitir' o gün durur", () => {
  let d = hazirOyun({ sehzade: "isa", mod: "tarihi", tohum: "yuruyus-sefer" });
  const e = M.eylemler(d, veri).find((x) => x.tip === "sefer");
  assert.ok(e, "İsa'nın sefer açabileceği bir il olmalı");
  const r = M.oyna(d, veri, e);
  assert.equal(r.sonuc.tamam, true);
  d = r.durum;
  const varis = r.sonuc.varis;
  const savas = (x) =>
    x.gunluk.filter((g) => ["sefer", "kusatma"].includes(g.tip) && g.kim === "isa").length;
  assert.equal(savas(d), 0, "emir günü çarpışma olmaz");
  // Mevsimi bitir: varış günü durur, mevsim kapanmaz.
  const b = M.turuBitir(d, veri);
  assert.equal(b.sonuc.tamam, true);
  assert.equal(b.durum.gun, varis, "çarpışma günü durmalı");
  assert.equal(b.sonuc.mevsimBitti, false);
  assert.ok(savas(b.durum) >= 1, "varış günü sefer ya da kuşatma kaydı düşer");
  // Gün gün ilerleyen saat de aynı günü aynı nedenle bildirir.
  let g = d;
  let neden = [];
  while (g.gun < varis) {
    const once = mevsimIzi(g);
    g = M.gunuIlerlet(g, veri).durum;
    neden = gunNedenleri(once, mevsimIzi(g));
    if (g.gun < varis) g = kararlariKapat(g);
  }
  assert.ok(neden.includes("muharebe"));
  assert.deepEqual(g, b.durum, "gün gün ile 'mevsimi bitir' aynı duruma varır");
});

test("yürüyüş: emir yolda geri alınır; ordu yerinde kalır, ordu hakkı geri gelmez", () => {
  let d = hazirOyun({ sehzade: "isa", mod: "tarihi", tohum: "yuruyus-iptal" });
  // Tam emirlik bir sefer (iki küçük il ötesine): yarım emirlik seferde hakkın öbür yarısı zaten kalırdı.
  const e = M.eylemler(d, veri).find((x) => x.tip === "sefer" && M.orduEmriPayi(d, veri, "isa", "sefer", x.hedef) === 1);
  assert.ok(e, "tam emirlik sefer hedefi yok");
  const nereden = d.sehzadeler.isa.konum;
  d = M.oyna(d, veri, e).durum;
  d = gunGec(d, 3);
  const r = M.oyna(d, veri, { tip: "yuruyusIptal" });
  assert.equal(r.sonuc.tamam, true);
  d = r.durum;
  assert.equal(d.sehzadeler.isa.yuruyus, null);
  assert.equal(M.orduHakki(d, "isa"), false, "bu mevsim başka ordu emri verilemez");
  assert.equal(M.oyna(d, veri, { tip: "yuruyusIptal" }).sonuc.tamam, false);
  d = gunGec(d, 30);
  assert.equal(d.sehzadeler.isa.konum, nereden);
  assert.equal(
    d.gunluk.some((g) => g.tip === "sefer" && g.kim === "isa"),
    false,
    "geri alınan sefer hiç yapılmaz",
  );
});

test("yürüyüş: üstüne ordu yürüyen oyuncuya haber gelir; saat 'düşman sınırda' diye durur", () => {
  // İsa açılışta Bursa'dan Kocaeli'ye ve (kendi İznik'i üzerinden) Söğüt'e sefer açabilir. Söğüt oyuncunun (Mehmed) ili yapılır.
  const d = M.klon(hazirOyun({ sehzade: "mehmed", mod: "tarihi", tohum: "yuruyus-haber" }));
  d.bolgeler.sogut.sahip = "mehmed";
  const hedefler = seferHedefleri(d, veri, "isa").map((h) => h.bolge);
  assert.ok(hedefler.includes("sogut") && hedefler.includes("kocaeli"));
  const once = mevsimIzi(d);
  assert.equal(yuruyusBaslat(d, veri, "isa", "sefer", "sogut").tamam, true);
  const kayit = d.gunluk.at(-1);
  assert.equal(kayit.tip, "yuruyus");
  assert.equal(kayit.hedef, "mehmed");
  assert.equal(kayit.gizli, false, "üstüne yürünen oyuncu haberi görür");
  assert.ok(gunNedenleri(once, mevsimIzi(d)).includes("dusman_sinirda"));
  // Oyuncuyu ilgilendirmeyen yürüyüş gizlidir ve saati durdurmaz.
  const e = M.klon(hazirOyun({ sehzade: "mehmed", mod: "tarihi", tohum: "yuruyus-haber" }));
  const once2 = mevsimIzi(e);
  assert.equal(yuruyusBaslat(e, veri, "isa", "sefer", "kocaeli").tamam, true);
  assert.equal(e.gunluk.at(-1).gizli, true);
  assert.deepEqual(gunNedenleri(once2, mevsimIzi(e)), []);
});

test("rakip günleri: her rakip kendi gününde oynar (yarım emirden sonra ardıl günlerinde bir emir daha); sıra her mevsim döner", () => {
  const d = hazirOyun({ sehzade: "mehmed", mod: "tarihi", tohum: "rakip-gunu" });
  const rakipler = veri.sehzadeSirasi.filter((p) => p !== "mehmed");
  const yuvalar = new Set();
  for (let tur = 0; tur < 8; tur++) {
    const gunler = rakipler.map((p) => rakipGunu({ ...d, tur }, veri, p));
    const yuva = gunler.map((g) => Math.floor((g - RAKIP_GUNU.ilk) / RAKIP_GUNU.aralik));
    assert.deepEqual([...yuva].sort(), [0, 1, 2], "üç rakip üç ayrı yuvada oynar");
    for (const [i, g] of gunler.entries()) {
      const taban = RAKIP_GUNU.ilk + yuva[i] * RAKIP_GUNU.aralik;
      assert.ok(g >= taban && g < taban + RAKIP_GUNU.oynama);
    }
    yuvalar.add(yuva.join(""));
  }
  assert.ok(yuvalar.size >= 3, "sıra mevsimden mevsime döner");
  assert.equal(rakipGunu(d, veri, "mehmed"), null, "oyuncunun rakip günü yoktur");
  // En geç oynayan rakibin en uzun yürüyüşü de mevsim içinde biter.
  const enGec = RAKIP_GUNU.ilk + 2 * RAKIP_GUNU.aralik + RAKIP_GUNU.oynama - 1;
  assert.ok(enGec + Math.round(M.YURUYUS.bogaz * M.YURUYUS.kisCarpani) < 90);
  // Ardıl emirler de mevsim içinde verilir ve yarım konaklık yürüyüş ardıl günden önce biter.
  assert.ok(enGec + RAKIP_ARDIL.aralik * RAKIP_ARDIL.enCok < 90);
  assert.ok(Math.round((M.YURUYUS.konak / 2) * M.YURUYUS.kisCarpani) < RAKIP_ARDIL.aralik);
  // Oyunda: rakiplerin emirleri yalnız kendi günlerinde verilir.
  let o = d;
  for (let i = 0; i < 4 && !o.sonuc; i++) {
    const tur = o.tur;
    const bas = turBasiGunu(tur);
    o = mevsimGecir(o);
    for (const g of o.gunluk.filter(
      (x) => x.t === tur && x.tip === "yuruyus" && x.kim !== "mehmed",
    )) {
      // Emir ya rakibin kendi gününde ya da (yarım konaklık emirden sonra) ardıl günlerinden birinde verilir.
      const fark = g.g - bas - rakipGunu({ ...d, tur }, veri, g.kim);
      assert.ok(
        fark === 0 || (fark > 0 && fark % RAKIP_ARDIL.aralik === 0 && fark / RAKIP_ARDIL.aralik <= RAKIP_ARDIL.enCok),
        `${g.kim} kendi gününde (ya da ardıl gününde) oynamalı: ${fark}`,
      );
    }
  }
});

test("yürüyüş: alanı olmayan eski kayıt açılır; kimse yolda değildir", () => {
  const d = hazirOyun({ sehzade: "musa", mod: "tarihi", tohum: "yuruyus-kayit" });
  const eski = M.klon(d);
  for (const s of Object.values(eski.sehzadeler)) delete s.yuruyus;
  kaydiGuncelle(eski);
  for (const s of Object.values(eski.sehzadeler)) assert.equal(s.yuruyus, null);
  assert.equal(
    JSON.stringify(eski),
    JSON.stringify(d),
    "alan eski yerine konur: kayıt bayt bayt aynı kalır",
  );
  assert.deepEqual(M.kayittanYukle(M.kayitMetni(eski), veri), d);
});

test("yürüyüş: bozuk yürüyüş emri taşıyan kayıt reddedilir", () => {
  const d = M.klon(hazirOyun({ sehzade: "isa", mod: "tarihi", tohum: "yuruyus-bozuk" }));
  for (const bozuk of [
    { tip: "ucus", hedef: "bursa", nereden: null, durum: "hukumdar", cikis: 31, varis: 41 },
    { tip: "sefer", hedef: "yok", nereden: null, durum: "hukumdar", cikis: 31, varis: 41 },
    { tip: "sefer", hedef: "bursa", nereden: null, durum: "hukumdar", cikis: 41, varis: 31 },
    "yolda",
  ]) {
    d.sehzadeler.isa.yuruyus = bozuk;
    assert.deepEqual(M.durumSorunlari(d, veri), ["isa: yürüyüş emri geçersiz."]);
  }
});

// ---------------------------------------------------------------------------------------------
// Divan Gücü
// ---------------------------------------------------------------------------------------------
test("Divan Gücü: oyun üç eylemlik güçle açılır; her divan eylemi bir puan harcar, bedelsiz işler harcamaz", () => {
  let d = hazirOyun({ sehzade: "suleyman", mod: "tarihi", tohum: "divan-1" });
  assert.deepEqual(M.DIVAN, { tavan: 4, baslangic: 3, taban: 1, beceri: 0, bedel: 1 });
  for (const p of veri.sehzadeSirasi) assert.equal(d.sehzadeler[p].divan, M.DIVAN.baslangic);
  const o = M.ozet(d, veri);
  assert.deepEqual([o.ep, o.epToplam, o.divan, o.divanArtisi], [3, 4, 3, 1]);
  const divanEylemi = () => M.eylemler(d, veri).find((e) => e.sinif === "divan");
  for (let i = 0; i < 3; i++) d = M.oyna(d, veri, divanEylemi()).durum;
  assert.equal(d.sehzadeler.suleyman.divan, 0);
  assert.equal(divanEylemi(), undefined, "güç bitince divan eylemi sunulmaz");
  const serbest = M.eylemler(d, veri).find((e) => e.tip === "durus");
  assert.equal(M.oyna(d, veri, serbest).durum.sehzadeler.suleyman.divan, 0);
});

test("Divan Gücü: her ayın 1'inde birikir, tavanı aşmaz; harcanmayan güç sonraki aya kalır", () => {
  let d = hazirOyun({ sehzade: "suleyman", mod: "tarihi", tohum: "divan-2" });
  d = M.oyna(
    d,
    veri,
    M.eylemler(d, veri).find((e) => e.sinif === "divan"),
  ).durum;
  assert.equal(d.sehzadeler.suleyman.divan, 2);
  // 1 Eylül'den 1 Ekim'e: ay başında bir puan birikir; ay içinde değişmez.
  const izle = [];
  for (let i = 0; i < 61 && !d.sonuc; i++) {
    d = kararlariKapat(M.gunuIlerlet(kararlariKapat(d), veri).durum);
    const t = gundenTarihe(d.gun);
    if (t.gun === 1 || t.gun === 15) izle.push([t.ay, t.gun, d.sehzadeler.suleyman.divan]);
  }
  assert.deepEqual(izle, [
    [9, 15, 2],
    [10, 1, 3],
    [10, 15, 3],
    [11, 1, 4],
  ]);
  // Tavan: dördün üstüne çıkmaz.
  d = mevsimGecir(d, 2);
  assert.equal(d.sehzadeler.suleyman.divan, M.DIVAN.tavan);
  // Mevsim ortasında biriken güç o an harcanabilir (mevsim başını beklemez).
  let e = hazirOyun({ sehzade: "suleyman", mod: "tarihi", tohum: "divan-3" });
  for (let i = 0; i < 3; i++)
    e = M.oyna(
      e,
      veri,
      M.eylemler(e, veri).find((x) => x.sinif === "divan"),
    ).durum;
  while (gundenTarihe(e.gun).ay !== 10)
    e = kararlariKapat(M.gunuIlerlet(kararlariKapat(e), veri).durum);
  assert.equal(e.tur, 0, "hâlâ aynı mevsim");
  assert.equal(M.ozet(e, veri).ep, 1);
  assert.ok(M.eylemler(e, veri).some((x) => x.sinif === "divan"));
});

test("Divan Gücü: alanı olmayan eski kayıtta mevsimlik üç eylemden kalan kadardır; bozuk değer reddedilir", () => {
  let d = hazirOyun({ sehzade: "isa", mod: "tarihi", tohum: "divan-kayit" });
  d = M.oyna(
    d,
    veri,
    M.eylemler(d, veri).find((e) => e.sinif === "divan"),
  ).durum;
  const eski = M.klon(d);
  for (const s of Object.values(eski.sehzadeler)) delete s.divan;
  kaydiGuncelle(eski);
  assert.equal(eski.sehzadeler.isa.divan, 2, "bir eylem harcanmıştı");
  assert.equal(eski.sehzadeler.mehmed.divan, 3);
  assert.equal(JSON.stringify(eski), JSON.stringify(d), "alan eski yerine konur");
  for (const bozuk of [-1, 5, Number.NaN, "3"]) {
    const k = M.klon(d);
    k.sehzadeler.isa.divan = bozuk;
    assert.deepEqual(M.durumSorunlari(k, veri), ["isa: Divan Gücü geçersiz."]);
  }
});
