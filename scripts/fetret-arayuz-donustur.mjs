#!/usr/bin/env node
// FETRET: Grok'un arayüz takımını (PARTİ 15, ham7; PR #400) ve yeniden çizimlerini (PARTİ 20, ham12; PR #410) oyunun
// kullandığı dosyalara çevirir.
//
// Ham klasör depo DIŞINDA durmalıdır (public/ altı canlı sunulur); yalnız çevrilmiş dosyalar yazılır.
// Kodlama Playwright'ın Chromium'unda yapılır (tuval -> WebP); makinede Pillow gerekmez.
//
// Çıktılar (public/games/fetret/varlik/arayuz/):
//   ikonlar.webp      boyalı simge takımı, tek dosya (7 sütun, 96 px kare; saydam zemin)
//   ikonlar.json      takımdaki simgelerin sırası (tasarim/boyali-ikon.js bunu kaynak koduna gömülü tutar; test karşılaştırır)
//   banner.<ad>.webp  panel başlık resimleri (960x320) ve @sm (480x160); ham12'dekilerde ayrıca @2x (1920x640, ≤ 150 KB)
//   ayrac.1.webp      ayraç süsü (saydam)
//   kose.webp         panel köşe süsü (saydam)
//   DONUSUM.json      her çıktının ham kaynağı ve SHA-256 özeti
//
// Simgelerin zemini düz değil, hafif geçişli krem kâğıttır. Zemin, görselin kenar şeridindeki piksellerden ikinci
// dereceden bir yüzey olarak kestirilir (en küçük kareler, iki tur aykırı değer ayıklama); her pikselin saydamlığı
// zeminden ne kadar koyu olduğuna göre bulunur ve renk zeminden arındırılır ("renkten saydamlığa"). Sonuç krem kâğıt
// üstünde hamıyla aynı görünür; koyu zeminde simgenin altına krem madalyon konur (tasarim/boyali-ikon.js).
//
// Kullanım: node scripts/fetret-arayuz-donustur.mjs --ham <ham7 klasörü> --ham12 <ham12 klasörü> [--cikti public/games/fetret/varlik/arayuz]
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const kok = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const arg = (ad, v = "") => {
  const i = process.argv.indexOf(`--${ad}`);
  return i > -1 ? process.argv[i + 1] : v;
};
const ham = arg("ham");
if (!ham) {
  console.error("--ham <klasör> gerekli");
  process.exit(2);
}
const hamAd = arg("ad", "ham7");
const ham12 = arg("ham12");
if (!ham12) {
  console.error("--ham12 <klasör> gerekli (PARTİ 20 yeniden çizimleri)");
  process.exit(2);
}
const cikti = path.resolve(arg("cikti", path.join(kok, "public", "games", "fetret", "varlik", "arayuz")));
mkdirSync(cikti, { recursive: true });

/** Denetimden geçen simgeler (sıra takımdaki yerdir; sona eklenir, araya eklenmez). */
export const IKONLAR = [
  "hazine", "ordu", "meshruiyet", "halk", "divan_gucu", "hanedan", "din",
  "diplomasi", "casus", "kale", "payitaht", "arazi", "ticaret", "vergi",
  "kusatma", "isyan", "ittifak", "sadakat", "esir", "evlilik", "dogum",
  "olum", "hastalik", "hekim", "kitlik", "ilim", "sair", "harita",
  "okcu", "ayar", "zaman", "ilkbahar", "yaz", "sonbahar", "kis",
  // PARTİ 20 (ham12): ham7'de reddedilen altı simgenin yeniden çizimi.
  "gemi", "entrika", "miras", "piyade", "suvari", "ulak",
];
/** Kaynağı ham12 olan simgeler (öbürleri ham7). */
const IKONLAR_HAM12 = new Set(["gemi", "entrika", "miras", "piyade", "suvari", "ulak"]);
const IKON_BOY = 96;
const IKON_SUTUN = 7;
// ham7'deki banner.ayarlar ve banner.harita denetimden geçmedi (19. yüzyıl atölyesi ve redingotlu figürler); ikisinin
// yeniden çizimi ham12'den gelir (3072x1024, tam 3:1: kırpılmaz) ve 2x ekran için @2x boyu da üretilir.
const BANNERLAR = ["aile", "diplomasi", "divan", "hazine", "kronik", "ordu"];
const BANNERLAR_HAM12 = ["ayarlar", "harita"];
const BANNER_2X_SINIR = 150 * 1000;

const dokumOku = (klasor) => Object.fromEntries(JSON.parse(readFileSync(path.join(klasor, "DOKUM.json"), "utf8")).map((d) => [d.dosya, d]));
const HAMLAR = { [hamAd]: { klasor: ham, dokum: dokumOku(ham) }, ham12: { klasor: ham12, dokum: dokumOku(ham12) } };
const kayit = { surum: 1, aciklama: "FETRET arayüz takımı: çevrilmiş dosyaların ham kaynakları (ham dosyalar depoda değildir; ham7 PR #400, ham12 PR #410).", dosyalar: {} };
const hamOku = (ad, parti = hamAd) => {
  const bayt = readFileSync(path.join(HAMLAR[parti].klasor, ad));
  return { ad, parti, dokum: HAMLAR[parti].dokum[ad], bayt, veri: `data:image/png;base64,${bayt.toString("base64")}`, sha: createHash("sha256").update(bayt).digest("hex") };
};
const kaydet = (dosya, kaynaklar, tampon, ek = {}) => {
  writeFileSync(path.join(cikti, dosya), tampon);
  kayit.dosyalar[dosya] = {
    kaynak: kaynaklar.map((k) => `${k.parti}/${k.ad}`),
    kaynakSha256: kaynaklar.map((k) => k.sha),
    bayt: tampon.length,
    arac: kaynaklar[0].dokum?.arac ?? "",
    uretimTarihi: kaynaklar[0].dokum?.tarih ?? "",
    ...ek,
  };
  console.log(`${dosya}  ${tampon.length} bayt`);
};

// ------------------------------------------------------------------ sayfa içi işlevler
/** Sayfaya yardımcıları kurar (bir kez). */
function sayfaKur() {
  const yukle = async (veri) => createImageBitmap(await (await fetch(veri)).blob());
  /** Kaynağı en çok `enCok` piksel kenarlı tuvale çizer (yarılayarak küçültür). */
  const tuvaleAl = (kaynak, enCok) => {
    let g = kaynak.width;
    let y = kaynak.height;
    let t = new OffscreenCanvas(g, y);
    t.getContext("2d").drawImage(kaynak, 0, 0);
    while (Math.max(g, y) / 2 >= enCok) {
      g = Math.round(g / 2);
      y = Math.round(y / 2);
      const a = new OffscreenCanvas(g, y);
      const c = a.getContext("2d");
      c.imageSmoothingQuality = "high";
      c.drawImage(t, 0, 0, g, y);
      t = a;
    }
    return t;
  };
  /** 6 bilinmeyenli en küçük kareler (Gauss eleme). */
  const coz = (A, b) => {
    const n = b.length;
    for (let i = 0; i < n; i++) {
      let p = i;
      for (let r = i + 1; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r;
      [A[i], A[p]] = [A[p], A[i]];
      [b[i], b[p]] = [b[p], b[i]];
      for (let r = i + 1; r < n; r++) {
        const f = A[r][i] / A[i][i];
        for (let c = i; c < n; c++) A[r][c] -= f * A[i][c];
        b[r] -= f * b[i];
      }
    }
    const x = new Array(n).fill(0);
    for (let i = n - 1; i >= 0; i--) {
      let s = b[i];
      for (let c = i + 1; c < n; c++) s -= A[i][c] * x[c];
      x[i] = s / A[i][i];
    }
    return x;
  };
  /** Zemin yüzeyi: kenar şeridinden kanal başına a + bx + cy + dx² + ey² + fxy. */
  const zeminBul = (d, g, y) => {
    const serit = Math.max(4, Math.round(Math.min(g, y) * 0.06));
    const taban = (x, yy) => [1, x, yy, x * x, yy * yy, x * yy];
    const noktalar = [];
    for (let py = 0; py < y; py += 2)
      for (let px = 0; px < g; px += 2) {
        if (px >= serit && px < g - serit && py >= serit && py < y - serit) continue;
        noktalar.push([px / g, py / y, (py * g + px) * 4]);
      }
    let kat = null;
    let secili = noktalar;
    for (let tur = 0; tur < 3; tur++) {
      kat = [0, 1, 2].map((k) => {
        const A = Array.from({ length: 6 }, () => new Array(6).fill(0));
        const b = new Array(6).fill(0);
        for (const [x, yy, i] of secili) {
          const t = taban(x, yy);
          for (let r = 0; r < 6; r++) {
            b[r] += t[r] * d[i + k];
            for (let c = 0; c < 6; c++) A[r][c] += t[r] * t[c];
          }
        }
        return coz(A, b);
      });
      // Aykırı değerler (kenara değen çizim) ayıklanır.
      secili = noktalar.filter(([x, yy, i]) => {
        const t = taban(x, yy);
        return [0, 1, 2].every((k) => Math.abs(d[i + k] - t.reduce((s, v, j) => s + v * kat[k][j], 0)) < 10);
      });
      if (secili.length < noktalar.length * 0.3) break;
    }
    return (px, py, k) => {
      const t = taban(px / g, py / y);
      return t.reduce((s, v, j) => s + v * kat[k][j], 0);
    };
  };
  /** Renkten saydamlığa: zeminden koyu olan her piksel, koyuluğu kadar opak olur. Dönen: tuval ve dolu kutu. */
  const saydamlastir = (tuval, { esik = 0.045, guc = 1 } = {}) => {
    const g = tuval.width;
    const y = tuval.height;
    const c = tuval.getContext("2d");
    const resim = c.getImageData(0, 0, g, y);
    const d = resim.data;
    const zemin = zeminBul(d, g, y);
    let x0 = g, y0 = y, x1 = 0, y1 = 0;
    for (let py = 0; py < y; py++)
      for (let px = 0; px < g; px++) {
        const i = (py * g + px) * 4;
        const z = [zemin(px, py, 0), zemin(px, py, 1), zemin(px, py, 2)];
        let a = 0;
        for (let k = 0; k < 3; k++) a = Math.max(a, (z[k] - d[i + k]) / Math.max(1, z[k]));
        a = Math.min(1, Math.max(0, (a - esik) / (1 - esik)));
        a = Math.min(1, a ** guc * 1.15);
        if (a <= 0.004) {
          d[i + 3] = 0;
          continue;
        }
        for (let k = 0; k < 3; k++) d[i + k] = Math.min(255, Math.max(0, (d[i + k] - (1 - a) * z[k]) / a));
        d[i + 3] = Math.round(a * 255);
        if (a > 0.12) {
          if (px < x0) x0 = px;
          if (px > x1) x1 = px;
          if (py < y0) y0 = py;
          if (py > y1) y1 = py;
        }
      }
    c.putImageData(resim, 0, 0);
    return { tuval, kutu: [x0, y0, x1 + 1, y1 + 1] };
  };
  const kodla = async (tuval, kalite) => {
    const blob = await tuval.convertToBlob({ type: "image/webp", quality: kalite / 100 });
    const t = new Uint8Array(await blob.arrayBuffer());
    let s = "";
    for (let i = 0; i < t.length; i += 0x8000) s += String.fromCharCode(...t.subarray(i, i + 0x8000));
    return btoa(s);
  };
  const ciz = (kaynak, kutu, g, y) => {
    const t = new OffscreenCanvas(g, y);
    const c = t.getContext("2d");
    c.imageSmoothingQuality = "high";
    c.drawImage(kaynak, kutu[0], kutu[1], kutu[2] - kutu[0], kutu[3] - kutu[1], 0, 0, g, y);
    return t;
  };
  window.__f = { yukle, tuvaleAl, saydamlastir, kodla, ciz };
}

const tarayici = await chromium.launch();
const sayfa = await tarayici.newPage();
await sayfa.goto("about:blank");
await sayfa.evaluate(sayfaKur);
const tampon = (taban64) => Buffer.from(taban64, "base64");

try {
  // ---------------------------------------------------------------- simge takımı
  const ikonKaynak = IKONLAR.map((ad) => hamOku(`ikon.${ad}.png`, IKONLAR_HAM12.has(ad) ? "ham12" : hamAd));
  const satir = Math.ceil(IKONLAR.length / IKON_SUTUN);
  await sayfa.evaluate(({ g, y }) => (window.__takim = new OffscreenCanvas(g, y)), { g: IKON_SUTUN * IKON_BOY, y: satir * IKON_BOY });
  for (let i = 0; i < ikonKaynak.length; i++) {
    await sayfa.evaluate(
      async ({ veri, i, boy, sutun }) => {
        const F = window.__f;
        const { tuval, kutu } = F.saydamlastir(F.tuvaleAl(await F.yukle(veri), 640));
        // Küçük boyda okunsun: kalem çizgileri koyulaştırılır (renk eğrisi) ve soluk boya biraz daha örtücü yapılır.
        {
          const ct = tuval.getContext("2d");
          const r = ct.getImageData(0, 0, tuval.width, tuval.height);
          const d = r.data;
          for (let j = 0; j < d.length; j += 4) {
            if (!d[j + 3]) continue;
            for (let k = 0; k < 3; k++) d[j + k] = Math.round(255 * (d[j + k] / 255) ** 1.55);
            d[j + 3] = Math.round(255 * Math.min(1, (d[j + 3] / 255) ** 0.72 * 1.08));
          }
          ct.putImageData(r, 0, 0);
        }
        // Kare kutu: çizimin çevresinde %6 boşluk; kısa kenar ortalanır.
        const [x0, y0, x1, y1] = kutu;
        const kenar = Math.max(x1 - x0, y1 - y0) * 1.12;
        const ox = (x0 + x1) / 2 - kenar / 2;
        const oy = (y0 + y1) / 2 - kenar / 2;
        // Önce iki kat boya, sonra hedefe: ince çizgiler kaybolmaz.
        const ara = new OffscreenCanvas(boy * 2, boy * 2);
        const ca = ara.getContext("2d");
        ca.imageSmoothingQuality = "high";
        ca.drawImage(tuval, ox, oy, kenar, kenar, 0, 0, boy * 2, boy * 2);
        const c = window.__takim.getContext("2d");
        c.imageSmoothingQuality = "high";
        c.drawImage(ara, (i % sutun) * boy, Math.floor(i / sutun) * boy, boy, boy);
      },
      { veri: ikonKaynak[i].veri, i, boy: IKON_BOY, sutun: IKON_SUTUN },
    );
  }
  kaydet("ikonlar.webp", ikonKaynak, tampon(await sayfa.evaluate(() => window.__f.kodla(window.__takim, 86))), { boy: IKON_BOY, sutun: IKON_SUTUN, sira: IKONLAR });
  writeFileSync(path.join(cikti, "ikonlar.json"), `${JSON.stringify({ boy: IKON_BOY, sutun: IKON_SUTUN, sira: IKONLAR }, null, 1)}\n`);

  // ---------------------------------------------------------------- panel başlık resimleri (3:1)
  const bannerKodla = (k, g, y, kalite) =>
    sayfa.evaluate(
      async ({ veri, g, y, kalite }) => {
        const F = window.__f;
        const kaynak = await F.yukle(veri);
        const oran = g / y;
        let kg = kaynak.width;
        let ky = Math.round(kg / oran);
        if (ky > kaynak.height) {
          ky = kaynak.height;
          kg = Math.round(ky * oran);
        }
        const x0 = Math.floor((kaynak.width - kg) / 2);
        const y0 = Math.floor((kaynak.height - ky) / 2);
        const kirpik = F.ciz(kaynak, [x0, y0, x0 + kg, y0 + ky], kg, ky);
        return F.kodla(F.ciz(F.tuvaleAl(kirpik, g), [0, 0, F.tuvaleAl(kirpik, g).width, F.tuvaleAl(kirpik, g).height], g, y), kalite);
      },
      { veri: k.veri, g, y, kalite },
    );
  for (const ad of BANNERLAR) {
    const k = hamOku(`banner.${ad}.png`);
    for (const [ek, g, y, kalite] of [["", 960, 320, 78], ["@sm", 480, 160, 74]]) kaydet(`banner.${ad}${ek}.webp`, [k], tampon(await bannerKodla(k, g, y, kalite)), { boyut: [g, y], kalite });
  }
  // ham12: kaynak tam 3:1 (kırpma yok). @2x bayt sınırına sığana dek kalite iner.
  for (const ad of BANNERLAR_HAM12) {
    const k = hamOku(`banner.${ad}.png`, "ham12");
    if (k.dokum.genislik !== k.dokum.yukseklik * 3) throw new Error(`banner.${ad}: kaynak 3:1 değil, kırpmak gerekir`);
    for (const [ek, g, y, kalite] of [["", 960, 320, 78], ["@sm", 480, 160, 74]]) kaydet(`banner.${ad}${ek}.webp`, [k], tampon(await bannerKodla(k, g, y, kalite)), { boyut: [g, y], kalite });
    let kalite = 80;
    let veri = tampon(await bannerKodla(k, 1920, 640, kalite));
    while (veri.length > BANNER_2X_SINIR && kalite > 50) {
      kalite -= 2;
      veri = tampon(await bannerKodla(k, 1920, 640, kalite));
    }
    if (veri.length > BANNER_2X_SINIR) throw new Error(`banner.${ad}@2x: ${veri.length} bayt, sınıra sığmadı`);
    kaydet(`banner.${ad}@2x.webp`, [k], veri, { boyut: [1920, 640], kalite });
  }

  // ---------------------------------------------------------------- saydam süsler: ayraç, köşe, mühür
  const saydamSus = async (hamDosya, dosya, { yukseklik = null, genislik = null, esik = 0.045, bosluk = 0.02, calisma = 1536 }) => {
    const k = hamOku(hamDosya);
    const r = await sayfa.evaluate(
      async ({ veri, yukseklik, genislik, esik, bosluk, calisma }) => {
        const F = window.__f;
        const { tuval, kutu } = F.saydamlastir(F.tuvaleAl(await F.yukle(veri), calisma), { esik });
        const pay = Math.round(Math.max(kutu[2] - kutu[0], kutu[3] - kutu[1]) * bosluk);
        const k2 = [Math.max(0, kutu[0] - pay), Math.max(0, kutu[1] - pay), Math.min(tuval.width, kutu[2] + pay), Math.min(tuval.height, kutu[3] + pay)];
        const oran = (k2[2] - k2[0]) / (k2[3] - k2[1]);
        const g = genislik ?? Math.round(yukseklik * oran);
        const y = yukseklik ?? Math.round(genislik / oran);
        return { b64: await F.kodla(F.ciz(tuval, k2, g, y), 88), g, y };
      },
      { veri: k.veri, yukseklik, genislik, esik, bosluk, calisma },
    );
    kaydet(dosya, [k], tampon(r.b64), { boyut: [r.g, r.y] });
  };
  await saydamSus("ayrac.1.png", "ayrac.1.webp", { genislik: 720 });
  await saydamSus("kose.panel.1.png", "kose.webp", { genislik: 200, calisma: 1024 });
} finally {
  await tarayici.close();
}
kayit.dosyalar = Object.fromEntries(Object.entries(kayit.dosyalar).sort(([a], [b]) => (a < b ? -1 : 1)));
writeFileSync(path.join(cikti, "DONUSUM.json"), `${JSON.stringify(kayit, null, 1)}\n`);
console.log(`kayıt: ${path.relative(kok, path.join(cikti, "DONUSUM.json"))}`);
