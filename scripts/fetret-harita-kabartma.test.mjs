// FETRET kabartma haritası (WebGL; public/games/fetret/arayuz/kabartma) birim testleri: kamera hesabı, ülke adlarının
// yeri, tabela yerleşimi, maket geometrisi, mevsim karı, gölgelendirici ve dosya bütçesi. Ekrandaki davranış (seçim,
// sürükleme, yedek harita) scripts/fetret-harita-kabartma-browser.mjs dosyasındadır.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import * as KAMERA from "../public/games/fetret/arayuz/kabartma/kamera.js";
import { adYeri, parcalar, uzaklikHaritasi } from "../public/games/fetret/arayuz/kabartma/ad-yerlestir.js";
import { ADAYLAR, UZAK_ADAYLAR, adayYeri, yerlestir } from "../public/games/fetret/arayuz/kabartma/tabela-yerlestir.js";
import { MAKETLER, maketKoseleri } from "../public/games/fetret/arayuz/kabartma/maket.js";
import { karPayi } from "../public/games/fetret/arayuz/kabartma/model.js";
import { SON_GUN, tarihtenGune } from "../public/games/fetret/motor/cekirdek/gun.js";
import * as GL from "../public/games/fetret/arayuz/kabartma/golgelendirici.js";

const KOK = fileURLToPath(new URL("..", import.meta.url));
const OYUN_KOK = join(KOK, "public/games/fetret");
const ham = (yol) => readFileSync(join(OYUN_KOK, yol));
const HT = JSON.parse(ham("veri/harita-tuval.json"));
const OYUN = JSON.parse(ham("veri/oyun_verisi.json"));
const K = HT.tuval.kabartma;
const V = JSON.parse(ham(K.veri));
const kaynak = (ad) => ham(`arayuz/kabartma/${ad}.js`).toString("utf8");
const yakin = (a, b, pay, ad) => assert.ok(Math.abs(a - b) <= pay, `${ad}: ${a} ile ${b} (pay ${pay})`);

/** WebP başlığından genişlik ve yükseklik (scripts/fetret-harita-tuval.test.mjs ile aynı). */
function webpBoyutu(veri) {
  assert.equal(veri.toString("ascii", 0, 4) + veri.toString("ascii", 8, 12), "RIFFWEBP");
  const tur = veri.toString("ascii", 12, 16);
  if (tur === "VP8 ") return [veri.readUInt16LE(26) & 0x3fff, veri.readUInt16LE(28) & 0x3fff];
  if (tur === "VP8L") {
    const b = veri.readUInt32LE(21);
    return [(b & 0x3fff) + 1, ((b >> 14) & 0x3fff) + 1];
  }
  return [veri.readUIntLE(24, 3) + 1, veri.readUIntLE(27, 3) + 1];
}
/** Yol yazısı → halkalar [[x, y], ...] (harita birimi). */
function halkalar(yol) {
  const sonuc = [];
  for (const [, govde] of yol.matchAll(/M([^M]*)/g)) {
    const h = [];
    let [x, y, goreli] = [0, 0, false];
    const re = /([LlZz])|(-?\d*\.?\d+)[ ,]*(-?\d*\.?\d+)/g;
    for (let m = re.exec(govde); m; m = re.exec(govde)) {
      if (m[1]) goreli = m[1] === "l";
      else {
        [x, y] = goreli ? [x + +m[2], y + +m[3]] : [+m[2], +m[3]];
        h.push([x, y]);
      }
    }
    sonuc.push(h);
  }
  return sonuc;
}

// ---------------------------------------------------------------- kamera
const GORUNUMLER = [
  { cx: 600, cy: 450, olc: 0.75, W: 1008, Y: 678 },
  { cx: 470, cy: 400, olc: 2.1, W: 1008, Y: 678 },
  { cx: 470, cy: 400, olc: 5.4, W: 390, Y: 577 },
].map((v) => ({ ...v, egim: KAMERA.egimAcisi(v.olc) }));

test("kamera: uzakta kuşbakışı, yaklaştıkça eğilir; kapatılınca hep kuşbakışı", () => {
  assert.equal(KAMERA.egimAcisi(0.75), 0, "tam haritada eğim yok");
  let onceki = 0;
  for (let olc = 0.5; olc < 8; olc *= 1.1) {
    const e = KAMERA.egimAcisi(olc);
    assert.ok(e >= onceki, "eğim yakınlıkla artar");
    onceki = e;
    assert.equal(KAMERA.egimAcisi(olc, false), 0);
  }
  yakin(onceki, KAMERA.EGIM.enCok, 1e-9, "en çok eğim");
});

test("kamera: ekran → harita → ekran geri döner; ortadaki ölçek düz haritanınkidir; izdüşüm matrisi aynı sonucu verir", () => {
  for (const v of GORUNUMLER) {
    const k = KAMERA.kameraKur(v);
    const [ox, oy, o] = KAMERA.ekrana(k, v.cx, v.cy, 0);
    yakin(ox, v.W / 2, 1e-6, "orta x");
    yakin(oy, v.Y / 2, 1e-6, "orta y");
    yakin(o, v.olc, 1e-9, "ortadaki ölçek");
    for (const [sx, sy] of [
      [0, 0],
      [v.W, 0],
      [v.W * 0.3, v.Y * 0.8],
      [v.W, v.Y],
    ])
      for (const z of [0, 9]) {
        const [x, y] = KAMERA.duzleme(k, sx, sy, z);
        const [gx, gy] = KAMERA.ekrana(k, x, y, z);
        yakin(gx, sx, 1e-6, "geri x");
        yakin(gy, sy, 1e-6, "geri y");
        // Matris (gölgelendirici) ile işlev (JS) aynı noktayı aynı yere koyar.
        const p = [0, 1, 2, 3].map((i) => k.pv[i] * x + k.pv[4 + i] * y + k.pv[8 + i] * z + k.pv[12 + i]);
        yakin(((p[0] / p[3]) * 0.5 + 0.5) * v.W, sx, 0.05, "matris x");
        yakin((0.5 - (p[1] / p[3]) * 0.5) * v.Y, sy, 0.05, "matris y");
      }
  }
});

test("kamera: yakınlaştırırken ve sürüklerken parmağın altındaki yer kaymaz", () => {
  const nokta = [512, 377];
  for (const olc of [0.8, 1.6, 3.1, 5])
    for (const [sx, sy] of [
      [120, 90],
      [900, 600],
    ]) {
      const egim = KAMERA.egimAcisi(olc);
      const [cx, cy] = KAMERA.capali(nokta, sx, sy, { olc, W: 1008, Y: 678, egim, z: 4 });
      const [ex, ey] = KAMERA.ekrana(KAMERA.kameraKur({ cx, cy, olc, W: 1008, Y: 678, egim }), ...nokta, 4);
      yakin(ex, sx, 1e-6, "x");
      yakin(ey, sy, 1e-6, "y");
    }
});

// ---------------------------------------------------------------- ülke adları
const HUCRE = 3; // sahne.js ile aynı
const [gx, gy, gw, gh] = HT.gorunum;
const [iw, ih] = [Math.ceil(gw / HUCRE), Math.ceil(gh / HUCRE)];
const BOLGELER = [...Object.keys(HT.iller), ...Object.keys(HT.ulkeler)];
/** Hücre → bölge sırası (1'den); hücrenin ortası hangi çokgendeyse. */
const IZGARA = (() => {
  const a = new Uint8Array(iw * ih);
  BOLGELER.forEach((id, n) => {
    const hs = halkalar((HT.iller[id] ?? HT.ulkeler[id]).yol);
    for (let j = 0; j < ih; j++) {
      const y = gy + (j + 0.5) * HUCRE;
      const kesen = [];
      for (const h of hs)
        for (let i = 0, q = h.length - 1; i < h.length; q = i++) {
          const [[x0, y0], [x1, y1]] = [h[q], h[i]];
          if (y0 > y !== y1 > y) kesen.push(x0 + ((y - y0) / (y1 - y0)) * (x1 - x0));
        }
      kesen.sort((p, q) => p - q);
      for (let q = 0; q + 1 < kesen.length; q += 2) for (let i = Math.max(0, Math.ceil((kesen[q] - gx) / HUCRE - 0.5)); i < iw && gx + (i + 0.5) * HUCRE < kesen[q + 1]; i++) a[j * iw + i] = n + 1;
    }
  });
  return a;
})();
const adBul = (metin, bolgeler, kacin = []) => {
  const dahil = new Set(bolgeler.map((id) => BOLGELER.indexOf(id) + 1));
  const etiket = IZGARA.map((n) => (dahil.has(n) ? 1 : 0));
  const uz = uzaklikHaritasi(etiket, iw, ih);
  const [p] = parcalar(etiket, iw, ih, 12);
  // Cormorant Garamond büyük harfi yaklaşık 0,72 em; aralık 0,07 em.
  return { yer: adYeri(p, uz, iw, ih, { oran: metin.length * 0.79, harf: metin.length, hucre: HUCRE, ox: gx, oy: gy, enCok: 86, enAz: 6, kacin }), etiket };
};

test("ülke adları: açılışta her gücün adı kendi toprağının içinde, sığan en büyük boyda; büyük ülkede büyük", () => {
  const isler = [
    ...OYUN.sehzadeler.filter((s) => s.baslangic.bolgeler.length).map((s) => [s.id, s.baslangic.bolgeler]),
    ...Object.entries(HT.ulkeler)
      .filter(([, u]) => u.tur === "saray")
      .map(([id]) => [id, [id]]),
  ];
  const boylar = {};
  for (const [id, bolgeler] of isler) {
    const metin = HT.ulkeler[id]?.ad.replace(/oğulları$/u, "") ?? id;
    const { yer, etiket } = adBul(metin, bolgeler);
    assert.ok(yer, `${id}: adı sığmadı`);
    boylar[id] = yer.boy;
    assert.equal(yer.noktalar.length, 21);
    for (const [x, y] of yer.noktalar) assert.equal(etiket[Math.floor((y - gy) / HUCRE) * iw + Math.floor((x - gx) / HUCRE)], 1, `${id}: ad toprağın dışına taşıyor (${x.toFixed(0)}, ${y.toFixed(0)})`);
    assert.ok(yer.noktalar[20][0] > yer.noktalar[0][0], `${id}: ad soldan sağa okunur`);
  }
  assert.ok(boylar.suleyman > boylar.saruhan * 2, "geniş ülkenin adı büyük");
  assert.ok(Object.values(boylar).every((b) => b >= 6 && b <= 86));
});

test("ülke adları: payitahtın yazısından kaçar; toprağı iki parçaysa parçalar ayrı bulunur", () => {
  const benim = OYUN.sehzadeler.find((s) => s.id === "isa").baslangic.bolgeler;
  const [x, y] = (HT.iller.bursa.merkez ?? HT.iller.bursa.sehir).nokta;
  const kutu = [x - 36, y - 44, x + 36, y + 32];
  const binen = (yer) => yer.noktalar.filter(([a, b]) => a > kutu[0] && a < kutu[2] && b > kutu[1] && b < kutu[3]).length;
  assert.ok(binen(adBul("ISA", benim, [kutu]).yer) <= binen(adBul("ISA", benim).yer), "kaçınan ad kutuya daha çok binmemeli");
  const ayri = IZGARA.map((n) => (["silistre", "canik"].includes(BOLGELER[n - 1]) ? 1 : 0));
  assert.equal(parcalar(ayri, iw, ih, 12).length, 2);
});

// ---------------------------------------------------------------- tabelalar
test("tabelalar: yazılar birbirine, işaretlere ve sayfadaki kutulara binmez; önemlisi yerleşir; eski yer korunur", () => {
  const k = (anahtar, sx, sy, o = {}) => ({ k: { anahtar, w: 60, h: 18, oncelik: 3, ...o }, sx, sy, r: 5 });
  const adaylar = [
    k("a", 100, 100, { oncelik: 1 }),
    k("b", 110, 104),
    k("c", 118, 96),
    k("d", 96, 110),
    k("e", 130, 108),
    k("f", 104, 92, { oncelik: 9 }),
    { k: { anahtar: "ordu", w: 26, h: 37, ox: -13, oy: -35, oncelik: 0, sabit: true }, sx: 100, sy: 100, r: 0 },
  ];
  const engeller = [[0, 0, 90, 200]];
  const l = yerlestir(adaylar, { W: 400, Y: 300, engeller });
  assert.ok(l.some((y) => y.k.anahtar === "a") && l.some((y) => y.k.anahtar === "ordu"), "önemli yazı ve ordu her zaman yerleşir");
  const biner = (a, b, pay) => a[0] < b[2] - pay && a[2] > b[0] + pay && a[1] < b[3] - pay && a[3] > b[1] + pay;
  for (const [i, a] of l.entries()) {
    for (const b of l.slice(i + 1)) assert.ok(!biner(a.kutu, b.kutu, 1.6), `${a.k.anahtar} ile ${b.k.anahtar} üst üste`);
    if (!a.k.sabit) for (const e of engeller) assert.ok(!biner(a.kutu, e, 0), `${a.k.anahtar} düğmenin altında`);
  }
  // Girdinin sırası sonucu değiştirmez; önceki yer verilince ad yerinden oynamaz.
  const dokum = (x) => x.map((y) => [y.k.anahtar, y.aday]).sort();
  assert.deepEqual(dokum(yerlestir([...adaylar].reverse(), { W: 400, Y: 300, engeller })), dokum(l));
  const tek = yerlestir([k("z", 200, 150)], { W: 400, Y: 300, onceki: () => "ust" });
  assert.equal(tek[0].aday, "ust");
  for (const ad of [...ADAYLAR, ...UZAK_ADAYLAR]) assert.ok(adayYeri(ad, { w: 60, h: 18 }, 5).every(Number.isFinite), ad);
});

// ---------------------------------------------------------------- maketler
test("maketler: geometri sağlam, yere oturur, üçgen bütçesinde; güç rengi ve bayrak kumaşı işaretli", () => {
  assert.deepEqual([...MAKETLER].sort(), ["asker", "askerDev", "askerKucuk", "askerOrta", "bayrak", "bedesten", "burc", "cami", "duman", "gedik", "imaret", "istanbul", "kale", "kasaba", "kervansaray", "kilise", "kusatmaCadiri", "mancinik", "medrese", "mesale", "otag", "otagDev", "otagKucuk", "otagOrta", "payitaht", "saf", "sehir", "sur", "yanikTarla"]);
  for (const ad of MAKETLER) {
    const k = maketKoseleri(ad);
    assert.equal(k.length % 3, 0, ad);
    assert.ok(k.length / 3 <= 3200, `${ad}: ${k.length / 3} üçgen`);
    for (const v of k) {
      assert.equal(v.length, 10, ad);
      assert.ok(v.every(Number.isFinite), `${ad}: sayı olmayan köşe`);
      assert.ok(Math.hypot(v[0], v[1]) < 1.75 && v[2] > -0.35 && v[2] < 1.6, `${ad}: köşe maketin dışında (${v.slice(0, 3).map((x) => x.toFixed(2))})`);
      yakin(Math.hypot(v[3], v[4], v[5]), 1, 0.02, `${ad}: normal`);
      assert.ok(ad === "duman" ? v[9] === 64 : [0, 128, 200, 255].includes(v[9]), `${ad}: renk işareti ${v[9]}`);
    }
  }
  for (const ad of ["bayrak", "otag", "asker", "mancinik"])
    assert.ok(
      maketKoseleri(ad).some((v) => v[9] === 255),
      `${ad}: güç renginde bayrak`,
    );
  // İstanbul 1402'de Bizans'ındır: Ayasofya'nın minaresi yoktur (minare yalnız Osmanlı ve beylik şehirlerinde).
  assert.match(kaynak("maket"), /istanbul\(g\) \{(?:(?!\n {2}\},)[\s\S])*\n {2}\},/);
  assert.doesNotMatch(/istanbul\(g\) \{([\s\S]*?)\n {2}\},/.exec(kaynak("maket"))[1], /minare/);
});

test("mevsim: kar kışın iner, yazın yoktur; adım adım değişir", async () => {
  for (let yil = 1402; yil <= 1413; yil++) {
    assert.equal(karPayi(tarihtenGune(yil, 9, 1)), 0, "1 Eylül");
    assert.equal(karPayi(tarihtenGune(yil, 7, 1)), 0, "temmuz");
    assert.equal(karPayi(tarihtenGune(yil, 1, 15)), 1, "ocak");
  }
  for (let g = 0; g <= SON_GUN; g++) {
    const k = karPayi(g);
    assert.ok(k >= 0 && k <= 1);
    assert.ok(Math.abs(karPayi(g + 1) - k) <= 0.09, `${g}. gün: kar sıçramamalı`);
  }
});

// ---------------------------------------------------------------- gölgelendirici ve dosyalar
test("gölgelendiriciler: çizicinin yazdığı her değişken bir gölgelendiricide tanımlı; WebGL2 başlığı var", () => {
  const metin = Object.values(GL).join("\n");
  for (const [ad, s] of Object.entries(GL)) assert.ok(s.startsWith("#version 300 es\n"), `${ad}: ilk satır sürüm olmalı`);
  const tanimli = new Set([...metin.matchAll(/uniform \w+ (u\w+);/g)].map((m) => m[1]));
  for (const [, ad] of kaynak("kabartma").matchAll(/\b[uy]\.(u[A-Z]\w*)/g)) assert.ok(tanimli.has(ad), `${ad} hiçbir gölgelendiricide yok`);
  for (const ad of tanimli) assert.match(kaynak("kabartma"), new RegExp(`\\.${ad}\\b`), `${ad} hiç yazılmıyor`);
});

test("dosyalar: ışık döşemeleri üç düzeyde eksiksiz; renk, deniz, yükseklik ve kıyı resimleri beklenen boyda; hepsi bütçede", () => {
  const [, , sw, sh] = HT.tuval.sayfa;
  assert.equal(K.boy, 512);
  assert.deepEqual(
    K.seviyeler.map((s) => s.olc),
    [1, 2, 4],
  );
  let toplam = 0;
  K.seviyeler.forEach((sv, L) => {
    assert.ok((sv.sutun * K.boy) / sv.olc >= sw && (sv.satir * K.boy) / sv.olc >= sh, `düzey ${L} sayfayı örter`);
    const beklenen = [];
    for (let j = 0; j < sv.satir; j++) for (let i = 0; i < sv.sutun; i++) beklenen.push(`${i}-${j}.webp`);
    assert.deepEqual(readdirSync(join(OYUN_KOK, K.klasor, String(L))).sort(), beklenen.sort(), `düzey ${L}`);
    for (const d of beklenen) {
      const veri = ham(`${K.klasor}/${L}/${d}`);
      assert.deepEqual(webpBoyutu(veri), [K.boy, K.boy], `${L}/${d}`);
      assert.ok(veri.length <= 60_000, `${L}/${d}: ${veri.length} bayt`);
      toplam += veri.length;
    }
  });
  assert.ok(toplam <= 2_600_000, `ışık döşemeleri ${toplam} bayt`);
  const acilis = [];
  for (const [alan, boy] of [
    ["renk", [2048, 1459]],
    ["deniz", [1600, 1140]],
    ["yukseklik", [800, 1140]],
    ["kiyi", [1600, 1140]],
  ]) {
    const veri = ham(K[alan]);
    assert.deepEqual(webpBoyutu(veri), boy, alan);
    acilis.push(veri.length);
  }
  // Haritanın açılışında inen: dört resim, sıkıştırılmış vektör ve en kaba ışık düzeyi.
  const duzey0 = readdirSync(join(OYUN_KOK, K.klasor, "0")).reduce((t, d) => t + ham(`${K.klasor}/0/${d}`).length, 0);
  const vektor = gzipSync(ham(K.veri)).length;
  assert.ok(vektor <= 100_000, `vektör ${vektor} bayt`);
  assert.ok(acilis.reduce((t, x) => t + x, duzey0 + vektor) <= 850_000, `açılış ${acilis.reduce((t, x) => t + x, duzey0 + vektor)} bayt`);
});

test("vektör: kara, göller ve altı sınıf nehir; ülkelerin çerçeve dışındaki devamı bilinen ülkelere ait ve çerçeveyi aşar", () => {
  assert.deepEqual(V.sayfa, HT.tuval.sayfa);
  assert.equal(V.nehirler.length, 6);
  assert.ok(V.nehirler.every((y) => halkalar(y).length > 0) && halkalar(V.kara).length > 40 && halkalar(V.goller).length > 20);
  assert.deepEqual(HT.tuval.dis, V.dis, "düz harita aynı devamı boyar: node scripts/fetret-harita-pisir.mjs");
  for (const [id, yol] of Object.entries(V.dis)) {
    assert.ok(HT.ulkeler[id], id);
    assert.ok(
      halkalar(yol)
        .flat()
        .some(([x, y]) => x < gx || y < gy || x > gx + gw || y > gy + gh),
      `${id}: çerçeve dışına uzanmalı`,
    );
  }
  // Gürcistan kıyısı Trabzon'un değildir (çerçevenin sağında, 41,7 derecenin kuzeyi boyasız kalır).
  for (const [x, y] of halkalar(V.dis.trabzon).flat()) assert.ok(x <= 1303 && y >= 383, `Trabzon ${x}, ${y}`);
});

test("üçgenleyici: sürümü adında, lisansı yanında; çizici onu kullanır", () => {
  const yol = /import earcut from "\/(vendor\/[^"]+)"/.exec(kaynak("kabartma"))[1];
  assert.ok(existsSync(join(KOK, "public", yol)), yol);
  assert.match(readFileSync(join(KOK, "public", yol, "..", "LICENSE"), "utf8"), /ISC|Mapbox/i);
});
