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
// Mevsim köprüsü: gün saati ile mevsimlik oyun motoru
// ---------------------------------------------------------------------------------------------
const { M, veri } = await import("./fetret-veri.mjs");
const { gundenTura, kopruGunIsle, mevsimIzi, mevsimNedenleri, saatGunu, turBasiGunu, turSonGunu } =
  await import("../public/games/fetret/motor/cekirdek/mevsim-koprusu.js");
const { nedenleDurdur } = await import("../public/games/fetret/motor/cekirdek/saat.js");

test("köprü: her mevsim oyun takvimindeki ayın ilk gününde başlar", () => {
  const AY = { Güz: 9, Kış: 12, İlkbahar: 3, Yaz: 6 };
  for (let tur = 0; tur < M.TUR_SAYISI; tur++) {
    const b = M.turBilgisi(tur);
    const t = gundenTarihe(turBasiGunu(tur));
    // Kış, Aralık'ta başlar ve ertesi yılın adıyla anılır.
    assert.deepEqual(t, { yil: b.mevsim === "Kış" ? b.yil - 1 : b.yil, ay: AY[b.mevsim], gun: 1 });
    assert.equal(gundenTura(turBasiGunu(tur)), tur);
    assert.equal(gundenTura(turSonGunu(tur)), tur);
    assert.equal(M.tarihtenTura({ yil: t.yil, ay: t.ay }), tur, "motorun kendi eşlemesiyle aynı");
  }
  assert.equal(gundenTura(0), -1, "Ağustos 1402 oyunun mevsimlerinden önce");
  assert.deepEqual(gundenTarihe(turSonGunu(M.TUR_SAYISI - 1)), { yil: 1413, ay: 8, gun: 31 });
  assert.throws(() => turBasiGunu(-1), RangeError);
});

test("köprü: kayıtlı gün yalnız aynı mevsimin içindeyse kullanılır", () => {
  assert.equal(saatGunu(3, turBasiGunu(3) + 40), turBasiGunu(3) + 40);
  assert.equal(saatGunu(3, turBasiGunu(4)), turBasiGunu(3));
  assert.equal(saatGunu(3, turBasiGunu(3) - 1), turBasiGunu(3));
  assert.equal(saatGunu(3, null), turBasiGunu(3));
  assert.equal(saatGunu(3, "12"), turBasiGunu(3));
});

test("köprü: mevsim kapanışının durma nedenleri öncelik sırasıyla çıkar", () => {
  const iz = (ek) => ({
    tur: 1,
    akce: 10,
    banaKarsi: [],
    benim: [],
    bekleyen: 0,
    bitti: false,
    ...ek,
  });
  assert.deepEqual(mevsimNedenleri(iz(), iz()), ["mevsim_ozeti"]);
  assert.deepEqual(mevsimNedenleri(iz(), iz({ bitti: true, bekleyen: 2 })).slice(0, 2), [
    "oyun_sonu",
    "karar_olayi",
  ]);
  assert.deepEqual(mevsimNedenleri(iz(), iz({ banaKarsi: ["bursa"] })), [
    "dusman_sinirda",
    "mevsim_ozeti",
  ]);
  assert.deepEqual(mevsimNedenleri(iz({ benim: ["ankara"] }), iz()), [
    "kusatma_sonucu",
    "mevsim_ozeti",
  ]);
  assert.deepEqual(mevsimNedenleri(iz(), iz({ akce: -3 })), ["hazine_ekside", "mevsim_ozeti"]);
  assert.deepEqual(
    mevsimNedenleri(iz({ akce: -1 }), iz({ akce: -3 })),
    ["mevsim_ozeti"],
    "zaten eksideyse yeniden durmaz",
  );
  const d = M.yeniOyun(veri, { sehzade: "mehmed", mod: "tarihi", tohum: "kopru" });
  const i = mevsimIzi(d);
  assert.equal(i.tur, 0);
  assert.equal(i.bitti, false);
  assert.equal(JSON.stringify(mevsimIzi(d)), JSON.stringify(i), "iz durumu değiştirmez");
});

/** Saatle baştan sona oyun: her mevsimi bot oynar, mevsimi köprü kapatır. */
function saatleOyna(ayar, bicim) {
  let durum = M.yeniOyun(veri, ayar);
  const s = saatOlustur({
    gun: turBasiGunu(0),
    bicim,
    hiz: 5,
    durmalar: { mevsim_ozeti: bicim === "tur" },
  });
  let kapanis = 0;
  const gunIsle = kopruGunIsle({
    durumAl: () => durum,
    // Kararları da bot verir: bekleyen karar mevsimin kapanmasını engellemez.
    kararBekler: () => false,
    mevsimiKapat: () => {
      durum = M.botAdimi(durum, veri);
      kapanis++;
      return true;
    },
  });
  let guvenlik = 0;
  while (!durum.sonuc && guvenlik++ < 100000) {
    if (bicim === "tur") adimAt(s, "mevsim", gunIsle);
    else {
      if (!s.calisiyor) surdur(s);
      ilerlet(s, 400, gunIsle);
    }
    // Köprünün değişmezi: saat hiçbir an oyunun mevsiminin dışında bir günü göstermez.
    if (!durum.sonuc) assert.equal(gundenTura(s.gun), durum.tur);
  }
  return { durum, saat: s, kapanis };
}

test("köprü: saatle oynanan oyun, mevsim mevsim oynanan oyunla birebir aynıdır (iki biçimde de)", () => {
  const ayar = { sehzade: "mehmed", mod: "tarihi", zorluk: "sehzade", tohum: "kopru-tam" };
  let beklenen = M.yeniOyun(veri, ayar);
  let mevsim = 0;
  while (!beklenen.sonuc && mevsim < 60) {
    beklenen = M.botAdimi(beklenen, veri);
    mevsim++;
  }
  for (const bicim of ["tur", "akan"]) {
    const { durum, saat, kapanis } = saatleOyna(ayar, bicim);
    assert.ok(durum.sonuc, `${bicim}: oyun sonuca varmalı`);
    assert.equal(M.kayitMetni(durum), M.kayitMetni(beklenen), `${bicim}: son durum birebir aynı`);
    assert.equal(kapanis, mevsim, `${bicim}: her mevsim tam bir kez kapanır`);
    assert.equal(saat.calisiyor, false);
    assert.equal(saat.durmaNedeni, "oyun_sonu");
  }
});

test("köprü: karar beklerken mevsim kapanmaz; saat 'karar_olayi' ile durur", () => {
  let durum = M.klon(M.yeniOyun(veri, { sehzade: "isa", mod: "tarihi", tohum: "kopru-karar" }));
  durum.bekleyen = [{ tip: "kart", kart: "sinama" }];
  let cagri = 0;
  const gunIsle = kopruGunIsle({ durumAl: () => durum, mevsimiKapat: () => (cagri++, true) });
  const s = saatOlustur({ gun: turSonGunu(0) });
  assert.equal(adimAt(s, "gun", gunIsle).neden, "karar_olayi");
  assert.equal(cagri, 0);
  // Karar verilince saat kaldığı yerden sürer ve gecikmiş mevsimi kapatır.
  durum.bekleyen = [];
  const kapat = kopruGunIsle({
    durumAl: () => durum,
    mevsimiKapat: () => {
      durum = M.botAdimi(durum, veri);
      return true;
    },
  });
  adimAt(s, "gun", kapat);
  assert.ok(durum.tur >= 1 || durum.sonuc);
  assert.equal(
    nedenleDurdur(s, "uydurma").durmaNedeni,
    "oyuncu",
    "tanımsız neden 'oyuncu' sayılır",
  );
  assert.equal(nedenleDurdur(s, "karar_olayi").durmaNedeni, "karar_olayi");
});
