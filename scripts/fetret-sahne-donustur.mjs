#!/usr/bin/env node
// FETRET: düz bir ham klasördeki olay sahnelerini (genel.*, kr.*) oyunun WebP boylarına çevirir.
//
// scripts/fetret-gorsel-donustur.py ile aynı kuralları uygular; Pillow kurulu olmayan makineler içindir ve
// kodlamayı Playwright'ın Chromium'una yaptırır (tuval -> WebP). Yalnız "olay" türünü bilir:
//   16:9 ortadan kırpma, 1280x720 (<= 180 000 bayt; kalite 88'den 60'a ikişer iner), 640x360 (@sm, kalite <= 80).
// Ham klasör depo DIŞINDA durmalıdır (public/ altı canlı sunulur); yalnız dönüştürülmüş dosyalar yazılır.
//
// Kullanım:
//   node scripts/fetret-sahne-donustur.mjs --ham <klasor> --ad ham11 [--yalniz kimlik1,kimlik2]
//                                          [--cikti public/games/fetret/varlik]
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const kok = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const arg = (ad, varsayilan = "") => {
  const i = process.argv.indexOf(`--${ad}`);
  return i > -1 ? process.argv[i + 1] : varsayilan;
};
const ham = arg("ham");
if (!ham) {
  console.error("--ham <klasor> gerekli");
  process.exit(2);
}
const hamAd = arg("ad", path.basename(path.resolve(ham)));
const cikti = path.resolve(arg("cikti", path.join(kok, "public", "games", "fetret", "varlik")));
const yalniz = new Set(arg("yalniz").split(",").filter(Boolean));

const BOYLAR = [
  { ek: "", boy: [1280, 720], sinir: 180_000, tavan: null },
  { ek: "@sm", boy: [640, 360], sinir: null, tavan: 80 },
];
const ON_EKLER = ["genel.", "kr."];

const dokum = Object.fromEntries(
  JSON.parse(readFileSync(path.join(ham, "DOKUM.json"), "utf8")).map((d) => [d.dosya, d]),
);
const kayitYolu = path.join(cikti, "gorsel-kaynak.json");
const kayit = existsSync(kayitYolu) ? JSON.parse(readFileSync(kayitYolu, "utf8")) : { surum: 1, dosyalar: {} };

// Tuvalde kırp, küçült, WebP'ye kodla. Küçültme yarılayarak yapılır (tek adımda 1,5 kat ve üstü küçültme
// kenarları pürüzlendirir); son adım tam hedef boya iner.
async function sayfadaCevir({ veri, kutu, boy, kalite }) {
  const blob = await (await fetch(veri)).blob();
  const kaynak = await createImageBitmap(blob);
  let [x0, y0, x1, y1] = kutu;
  let g = x1 - x0;
  let y = y1 - y0;
  let tuval = new OffscreenCanvas(g, y);
  tuval.getContext("2d").drawImage(kaynak, x0, y0, g, y, 0, 0, g, y);
  while (g / 2 >= boy[0]) {
    g = Math.round(g / 2);
    y = Math.round(y / 2);
    const ara = new OffscreenCanvas(g, y);
    const c = ara.getContext("2d");
    c.imageSmoothingQuality = "high";
    c.drawImage(tuval, 0, 0, g, y);
    tuval = ara;
  }
  const son = new OffscreenCanvas(boy[0], boy[1]);
  const c = son.getContext("2d");
  c.imageSmoothingQuality = "high";
  c.drawImage(tuval, 0, 0, boy[0], boy[1]);
  const sonuc = await son.convertToBlob({ type: "image/webp", quality: kalite / 100 });
  const tampon = new Uint8Array(await sonuc.arrayBuffer());
  let ikili = "";
  for (let i = 0; i < tampon.length; i += 0x8000) ikili += String.fromCharCode(...tampon.subarray(i, i + 0x8000));
  return { taban64: btoa(ikili), genislik: kaynak.width, yukseklik: kaynak.height };
}

function pngBoyut(tampon) {
  return [tampon.readUInt32BE(16), tampon.readUInt32BE(20)];
}

function kirp([g, y]) {
  const hedef = 16 / 9;
  if (Math.abs(g / y - hedef) < 1e-3) return [0, 0, g, y];
  if (g / y > hedef) {
    const yeni = Math.round(y * hedef);
    const x0 = Math.floor((g - yeni) / 2);
    return [x0, 0, x0 + yeni, y];
  }
  const yeni = Math.round(g / hedef);
  const y0 = Math.floor((y - yeni) / 2);
  return [0, y0, g, y0 + yeni];
}

const tarayici = await chromium.launch();
const sayfa = await tarayici.newPage();
await sayfa.goto("about:blank");
let sayi = 0;
try {
  for (const ad of readdirSync(ham).sort()) {
    if (!ON_EKLER.some((e) => ad.startsWith(e)) || path.extname(ad).toLowerCase() !== ".png") continue;
    const kimlik = path.basename(ad, path.extname(ad));
    if (yalniz.size && !yalniz.has(kimlik)) continue;
    const hamBayt = readFileSync(path.join(ham, ad));
    const boyut = pngBoyut(hamBayt);
    const kutu = kirp(boyut);
    const veri = `data:image/png;base64,${hamBayt.toString("base64")}`;
    const cevir = async (boy, kalite) =>
      Buffer.from((await sayfa.evaluate(sayfadaCevir, { veri, kutu, boy, kalite })).taban64, "base64");
    let kalite = null;
    for (const { ek, boy, sinir, tavan } of BOYLAR) {
      let cikan;
      let buKalite;
      if (kalite === null) {
        for (let k = 88; k >= 60; k -= 2) {
          cikan = await cevir(boy, k);
          if (sinir === null || cikan.length <= sinir) {
            kalite = k;
            break;
          }
        }
        if (kalite === null) throw new Error(`${kimlik}: bayt sınırına sığmadı (${sinir})`);
        buKalite = kalite;
      } else {
        buKalite = tavan ? Math.min(kalite, tavan) : kalite;
        cikan = await cevir(boy, buKalite);
      }
      const dosya = `${kimlik}${ek}.webp`;
      mkdirSync(path.join(cikti, "olay"), { recursive: true });
      writeFileSync(path.join(cikti, "olay", dosya), cikan);
      const d = dokum[ad] ?? {};
      kayit.dosyalar[`olay/${dosya}`] = {
        kaynak: `${hamAd}/${ad}`,
        kaynakSha256: createHash("sha256").update(hamBayt).digest("hex"),
        kaynakBoyut: boyut,
        kirpma: kutu,
        boyut: boy,
        bayt: cikan.length,
        kalite: buKalite,
        arac: d.arac ?? "",
        uretimTarihi: d.tarih ?? "",
      };
      sayi += 1;
      console.log(`${dosya}  ${cikan.length} bayt  kalite ${buKalite}`);
    }
  }
} finally {
  await tarayici.close();
}
kayit.dosyalar = Object.fromEntries(Object.entries(kayit.dosyalar).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)));
writeFileSync(kayitYolu, `${JSON.stringify(kayit, null, 1)}\n`);
console.log(`${sayi} dosya yazıldı; kayıt: ${path.relative(kok, kayitYolu)}`);
