// FETRET gün zinciri: saat akarken günler ayrı iş parçacığında önden hesaplanır (arayuz/gun-zinciri.js, gun-isci.js).
// Sınanan söz: oyunun gidişi değişmez. Aynı oyun kodu ve aynı kararlarla, işçiyle oynanan oyun gün gün, işçisiz oynanan
// oyunla birebir aynıdır; oyuncu araya girince önden hesaplanan günler atılır; işçi bozulursa oyun kendi başına sürer.
// Ayrıca iş kuyruğu (arayuz/v2/is-kuyrugu.js): bir günün ekrana yansıması karelere bölünür.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { GECIKME_SINIRI, ONDEN_GUN, gunIscisiKur, zincirKur } from "../public/games/fetret/arayuz/gun-zinciri.js";
import { adaptorKur, cekirdekYukle } from "../public/games/fetret/arayuz/v2/durum-adaptoru.js";
import { isKuyruguKur } from "../public/games/fetret/arayuz/v2/is-kuyrugu.js";
import * as kopru from "../public/games/fetret/motor/cekirdek/mevsim-koprusu.js";
import { HIZ_MS, ilerlet, saatOlustur, surdur } from "../public/games/fetret/motor/cekirdek/saat.js";
import * as motor from "../public/games/fetret/motor/index.js";

const OYUN = join(dirname(fileURLToPath(import.meta.url)), "../public/games/fetret");
const oku = (yol) => JSON.parse(readFileSync(join(OYUN, "veri", yol), "utf8"));
const ham = { tarih: oku("tarih_verisi.json"), oyun: oku("oyun_verisi.json"), kartlar: oku("kartlar.json") };
const veri = motor.veriHazirla(ham);
const cekirdek = await cekirdekYukle(motor);

/** Tarayıcı işçisinin yerine geçen nesne: iletiler gerçek işçideki gibi kopyalanır ve sırayla, sonradan ulaşır. */
function sahteIsci({ sonra = (is) => setImmediate(is), bozuk = false } = {}) {
  const i = { onmessage: null, onerror: null, kapali: false, gelen: [] };
  const zincir = zincirKur(
    motor,
    kopru,
    (ileti) => {
      const kopya = structuredClone(ileti);
      sonra(() => !i.kapali && i.onmessage?.({ data: kopya }));
    },
    sonra,
  );
  i.postMessage = (ileti) => {
    const kopya = structuredClone(ileti);
    i.gelen.push(kopya.tip);
    sonra(() => {
      if (i.kapali) return;
      if (bozuk) i.onerror?.({ preventDefault() {} });
      else zincir.al(kopya);
    });
  };
  i.terminate = () => {
    i.kapali = true;
  };
  return i;
}
const nefes = () => new Promise((tamam) => setImmediate(tamam));

function oyunAc(ayar, isci = null) {
  const A = adaptorKur({ veri, motor, cekirdek, isci });
  assert.equal(A.yeniOyun(ayar).tamam, true);
  return A;
}
const kararlariVer = (A) => {
  for (let i = 0; i < 30 && A.bekleyenKarar(); i++) assert.equal(A.kararVer(A.bekleyenKarar().secenekler[0].id).tamam, true);
  assert.equal(A.bekleyenKarar(), null);
};

/** Oyunu saatle `gunler` gün oynar; her gün durumun metnini `iz`e yazar. Kararlar ilk seçenekle verilir. */
async function oyna(A, gunler, { onden, araya = null }) {
  const iz = [];
  A.hizAyarla(5);
  kararlariVer(A);
  for (let kare = 0; kare < 200000 && iz.length < gunler; kare++) {
    if (A.ustCubuk().sonuc) break;
    if (!A.saatDurumu().calisiyor) {
      kararlariVer(A);
      A.oynatDuraklat();
    }
    const r = A.saatKare(HIZ_MS[5], { onden });
    if (r?.islenenGun) {
      assert.equal(r.islenenGun, 1, "karede bir gün");
      iz.push(JSON.stringify(A.hamDurum()));
      araya?.(A, iz.length);
    } else if (onden) await nefes();
  }
  return iz;
}

test("çark: karede işlenecek en çok gün sınırlanabilir; artan süre en çok bir gündür", () => {
  const s = saatOlustur({ hiz: 5 });
  surdur(s);
  let n = 0;
  assert.equal(ilerlet(s, 1000, () => void n++, { enCokGun: 1 }).islenenGun, 1);
  assert.equal(n, 1);
  assert.ok(s.birikimMs <= HIZ_MS[5]);
});

for (const sehzade of ["suleyman", "mehmed", "isa", "musa"]) {
  test(`gün işçisiyle oynanan oyun işçisiz oyunla gün gün aynıdır (${sehzade})`, async () => {
    const ayar = { sehzade, mod: "esnek", zorluk: "sehzade", tohum: `zincir-${sehzade}` };
    const isci = gunIscisiKur(ham, () => sahteIsci());
    const A = oyunAc(ayar, isci);
    const B = oyunAc(ayar);
    const [a, b] = [await oyna(A, 260, { onden: true }), []];
    // İşçisiz oyun karede bir gün işlensin diye aynı adımla oynanır.
    B.hizAyarla(5);
    kararlariVer(B);
    while (b.length < a.length) {
      if (!B.saatDurumu().calisiyor) {
        kararlariVer(B);
        B.oynatDuraklat();
      }
      if (B.saatKare(HIZ_MS[5])?.islenenGun) b.push(JSON.stringify(B.hamDurum()));
    }
    assert.ok(a.length >= 100, `yeterince gün oynandı (${a.length})`);
    assert.equal(a.length, b.length);
    const fark = a.findIndex((x, i) => x !== b[i]);
    assert.equal(fark, -1, `gün ${fark}: durum ayrıldı`);
    assert.ok(isci.calisiyor(), "işçi oyun boyunca çalıştı");
  });
}

test("işçinin önden hazırladığı görünüm verisi motorun o günkü sorgularıyla aynıdır", async () => {
  const isci = gunIscisiKur(ham, () => sahteIsci());
  const A = oyunAc({ sehzade: "suleyman", mod: "esnek", zorluk: "sehzade", tohum: "hazir" }, isci);
  let bakilan = 0;
  await oyna(A, 60, {
    onden: true,
    araya: () => {
      const d = A.hamDurum();
      const taze = adaptorKur({ veri, motor, cekirdek });
      taze.durumYaz(d);
      assert.deepEqual(A.eylemListesi(), taze.eylemListesi());
      assert.deepEqual(A.tehditler(), taze.tehditler());
      assert.deepEqual({ ...A.ustCubuk(), kararSakli: 0 }, { ...taze.ustCubuk(), kararSakli: 0 });
      bakilan++;
    },
  });
  assert.equal(bakilan, 60);
});

test("oyuncu araya girince önden hesaplanan günler atılır; sonuç yine işçisiz oyunla aynıdır", async () => {
  const ayar = { sehzade: "mehmed", mod: "esnek", zorluk: "sehzade", tohum: "araya" };
  // Her 9 günde bir, yapılabilen ilk divan işini yapar (saat akarken).
  const araya = (A, n) => {
    if (n % 9 || A.bekleyenKarar() || A.ustCubuk().sonuc) return;
    const e = A.eylemListesi().find((x) => x.sinif === "divan");
    if (e) assert.equal(A.oyna(e.ham).tamam, true);
  };
  const isci = gunIscisiKur(ham, () => sahteIsci());
  const a = await oyna(oyunAc(ayar, isci), 150, { onden: true, araya });
  const b = await oyna(oyunAc(ayar, null), 150, { onden: true, araya });
  assert.ok(a.length >= 100);
  assert.deepEqual(a.map((x) => x.length), b.map((x) => x.length));
  assert.equal(a.findIndex((x, i) => x !== b[i]), -1);
});

test("zincir en çok ONDEN_GUN gün önden gider; karar çıkan günde durur", async () => {
  const gelen = [];
  const sira = [];
  const z = zincirKur(motor, kopru, (x) => gelen.push(x), (is) => sira.push(is));
  const bosalt = () => {
    while (sira.length) sira.shift()();
  };
  const A = oyunAc({ sehzade: "mehmed", mod: "esnek", zorluk: "sehzade", tohum: "sinir" });
  let d = A.hamDurum();
  assert.ok(d.bekleyen.length > 0);
  z.al({ tip: "basla", nesil: 1, durum: d });
  bosalt();
  assert.equal(gelen.length, 0, "veri gelmeden gün hesaplanmaz");
  z.al({ tip: "veri", ham });
  bosalt();
  assert.equal(gelen.length, 0, "bekleyen karar varken gün hesaplanmaz");
  kararlariVer(A);
  d = A.hamDurum();
  z.al({ tip: "basla", nesil: 2, durum: d });
  bosalt();
  assert.ok(gelen.length > 0 && gelen.length <= ONDEN_GUN);
  assert.ok(gelen.every((x) => x.tip === "gun" && x.nesil === 2));
  const sonGun = gelen.at(-1);
  if (gelen.length < ONDEN_GUN) assert.ok(sonGun.durum.bekleyen.length || sonGun.durum.sonuc, "zincir ancak kararda ya da oyun sonunda kısalır");
  else {
    z.al({ tip: "alindi", nesil: 1, n: 3 });
    bosalt();
    assert.equal(gelen.length, ONDEN_GUN, "eski zincirin bildirimi sayılmaz");
    z.al({ tip: "alindi", nesil: 2, n: 2 });
    bosalt();
    assert.ok(gelen.length > ONDEN_GUN || gelen.at(-1).durum.bekleyen.length > 0);
  }
  // Günlük yalnız yeni kayıtlarıyla gider.
  assert.ok(gelen.every((x) => x.durum.gunluk.length < 40));
});

test("işçi açılamazsa, hata verirse ya da susarsa oyun günleri kendisi işler", async () => {
  const ayar = { sehzade: "musa", mod: "esnek", zorluk: "sehzade", tohum: "yedek" };
  const beklenen = await oyna(oyunAc(ayar), 30, { onden: true });
  const acilmayan = gunIscisiKur(ham, () => {
    throw new Error("işçi yok");
  });
  assert.deepEqual(await oyna(oyunAc(ayar, acilmayan), 30, { onden: true }), beklenen);
  assert.equal(acilmayan.calisiyor(), false);
  const hatali = gunIscisiKur(ham, () => sahteIsci({ bozuk: true }));
  assert.deepEqual(await oyna(oyunAc(ayar, hatali), 30, { onden: true }), beklenen);
  assert.equal(hatali.calisiyor(), false);
  // Susan işçi: bir süre beklenir, sonra gün burada işlenir; üst üste susarsa bırakılır.
  const susan = gunIscisiKur(ham, () => sahteIsci({ sonra: () => {} }));
  assert.deepEqual(await oyna(oyunAc(ayar, susan), 30, { onden: true }), beklenen);
  assert.equal(susan.calisiyor(), false, `${GECIKME_SINIRI} gecikmeden sonra bırakılır`);
});

test("işçi hazır değilken saat günün sonunda bekler: takvim atlamaz, harita günün payını sürdürür", async () => {
  const isci = gunIscisiKur(ham, () => sahteIsci({ sonra: () => {} }));
  const A = oyunAc({ sehzade: "mehmed", mod: "esnek", zorluk: "sehzade", tohum: "bekle" }, isci);
  kararlariVer(A);
  A.hizAyarla(3);
  A.oynatDuraklat();
  const gun = A.hamDurum().gun;
  for (let i = 0; i < 60; i++) A.saatKare(16, { onden: true });
  assert.equal(A.hamDurum().gun, gun, "sonuç gelmeden gün ilerlemez");
  const z = A.zamanAkisi();
  assert.ok(z.akiyor && z.gun > gun + 0.9 && z.gun < gun + 1);
});

test("otomatik kayıt ertelenebilir: kaydı okuyan ya da oyunu değiştiren iş önce bekleyeni yazar", () => {
  const kutu = new Map();
  const depo = { getItem: (a) => kutu.get(a) ?? null, setItem: (a, d) => void kutu.set(a, String(d)), removeItem: (a) => void kutu.delete(a) };
  const isler = [];
  const A = adaptorKur({ veri, motor, cekirdek, depo, ertele: (is) => isler.push(is) });
  A.yeniOyun({ sehzade: "isa", mod: "esnek", zorluk: "sehzade", tohum: "ertele" });
  kararlariVer(A);
  assert.equal(kutu.size, 0, "kararın kendisi depoya yazmaz");
  assert.ok(isler.length >= 1);
  assert.equal(A.otomatikKayit().sehzade, "isa", "kaydı soran önce bekleyeni yazdırır");
  // Yeni oyun açılınca eskisinin son hâli "önceki oyun" olur.
  const e = A.eylemListesi().find((x) => x.sinif === "divan");
  assert.equal(A.oyna(e.ham).tamam, true);
  const son = JSON.stringify(A.hamDurum());
  A.yeniOyun({ sehzade: "musa", mod: "esnek", zorluk: "sehzade", tohum: "ertele-2" });
  assert.equal(A.oncekiKayit().sehzade, "isa");
  assert.equal(A.otomatikYukle(true).tamam, true);
  assert.equal(JSON.stringify(A.hamDurum()), son, "kapanan oyunun son işi kayıpsız taşındı");
  for (const is of isler) is(); // geç kalan işler zararsızdır
});

test("iş kuyruğu: işler karelere bölünür, aynı iş bir kez yapılır, süresi gelmeyen bekler", () => {
  let t = 0;
  const kareler = [];
  const k = isKuyruguKur({ kareIste: (is) => kareler.push(is), kareSil: () => {}, simdi: () => t, butce: 4 });
  const yapilan = [];
  const is = (ad, sure) => () => {
    yapilan.push(ad);
    t += sure;
  };
  k.ekle("haber", is("haber", 3));
  k.ekle("harita", is("harita-eski", 3));
  k.ekle("harita", is("harita", 3));
  k.ekle("panel", is("panel", 9));
  k.ekle("ipucu", is("ipucu", 1));
  assert.deepEqual(yapilan, [], "iş hemen yapılmaz");
  assert.equal(kareler.length, 1, "tek kare istenir");
  const kare = () => {
    t += 16;
    kareler.shift()?.();
  };
  kare();
  assert.deepEqual(yapilan, ["haber", "harita"], "bütçe dolunca gerisi sonraki kareye kalır");
  kare();
  assert.deepEqual(yapilan, ["haber", "harita", "panel"]);
  kare();
  assert.deepEqual(yapilan, ["haber", "harita", "panel", "ipucu"]);
  assert.equal(kareler.length, 0, "iş bitince kare istenmez");
  k.ekle("panel", is("panel-2", 1), { gecikme: 10 });
  kareler.shift()?.();
  assert.equal(yapilan.length, 4, "zamanı gelmeyen iş yapılmaz");
  k.hizlandir();
  kare();
  assert.equal(yapilan.at(-1), "panel-2");
  k.ekle("x", is("x", 1));
  k.bosalt();
  assert.equal(k.varMi("x"), false);
});

test("iş kuyruğu: hata veren iş ötekileri durdurmaz", () => {
  const kareler = [];
  const k = isKuyruguKur({ kareIste: (is) => kareler.push(is), kareSil: () => {}, simdi: () => 0, butce: 0 });
  let oldu = false;
  k.ekle("a", () => {
    throw new Error("bozuk");
  });
  k.ekle("b", () => {
    oldu = true;
  });
  assert.throws(() => kareler.shift()(), /bozuk/);
  assert.ok(kareler.length >= 1, "sıradaki iş için kare istendi");
  kareler.shift()();
  assert.equal(oldu, true);
});
