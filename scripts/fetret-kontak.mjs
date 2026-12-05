// FETRET: görsel karşılaştırma için kontak sayfaları (ızgara PNG) üretir. Çıktı docs/ altına gider, public/ altına DEĞİL.
//
// Kullanım:
//   node scripts/fetret-kontak.mjs --ham <Grok'un varlik/ham klasörü> [--cikti docs/fetret/gorsel/kontak]
//                                  [--yalniz portreler,olaylar,sancaklar,ikonlar,doku-sus]
//
// Sayfalar:
//   portreler.png  her portre, oyundaki 4:5 kırpımıyla (scripts/fetret-portre-kirpma.json), denetim durumu etiketli
//   olaylar.png    her olay resmi 16:9, sol üçte bir (metin kutusunun geleceği yer) kesikli çizgiyle işaretli
//   sancaklar.png  her sancak için Grok'un ham SVG'si ile depodaki SVG yan yana, 24 ve 48 px, parşömen ve lacivert zeminde
//   ikonlar.png    bütün arayüz simgeleri 24 ve 48 px, Türkçe adlarıyla
//   doku-sus.png   dokular (2x2 döşenmiş, dikiş görünsün diye) ve süsler: Grok'un ham sürümü ile depodaki sürüm yan yana
// Sayfalar telefondan bakılsın diye 1000 px geniştir; Pillow kuruluysa 256 renge indirilir (dosya boyu ~1/3).
// Denetim durumları docs/fetret/gorsel/denetim.json, seçim gerekçeleri docs/fetret/gorsel/secim.json dosyasından okunur.
import { chromium } from "playwright";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const KOK = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const OYUN = join(KOK, "public/games/fetret");
const VARLIK = join(OYUN, "varlik");

const arg = (ad, varsayilan) => {
  const i = process.argv.indexOf(`--${ad}`);
  return i > 0 ? process.argv[i + 1] : varsayilan;
};
const HAM = arg("ham");
const CIKTI = resolve(arg("cikti", join(KOK, "docs/fetret/gorsel/kontak")));
const YALNIZ = new Set((arg("yalniz", "portreler,olaylar,sancaklar,ikonlar,doku-sus") || "").split(","));
if (!HAM || !existsSync(HAM)) {
  console.error("--ham <klasör> gerekli (Grok'un dalındaki public/games/fetret/varlik/ham/ kopyası)");
  process.exit(2);
}
mkdirSync(CIKTI, { recursive: true });

const url = (p) => pathToFileURL(p).href;
const oku = (p) => JSON.parse(readFileSync(p, "utf8"));
const kac = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const varsa = (yol, alan) => (existsSync(join(KOK, yol)) ? oku(join(KOK, yol))[alan] : {});
// Grok görsellerinin denetim kararları ve sancak/süs/doku seçim gerekçeleri tek sözlükte birleşir.
const denetim = { ...varsa("docs/fetret/gorsel/denetim.json", "gorseller"), ...varsa("docs/fetret/gorsel/secim.json", "secim") };
const kirpma = varsa("scripts/fetret-portre-kirpma.json", "portre");

const DURUM = {
  gecer: ["geçer", "#2f6b3a"],
  parti7: ["Grok: PARTİ 7", "#9c3326"],
  parti8: ["Grok: PARTİ 8", "#b5651d"],
  parti10: ["Grok: PARTİ 10", "#b5651d"],
  yeniden: ["Grok: sonraki parti", "#9c3326"],
  fable: ["Fable bekliyor", "#4a3a7a"],
  kullanilmaz: ["kullanılmaz", "#555"],
};
const rozet = (kimlik) => {
  const d = denetim[kimlik];
  if (!d) return `<span class="rozet" style="background:#666">denetlenmedi</span>`;
  const [ad, renk] = DURUM[d.karar] || [d.karar, "#666"];
  return `<span class="rozet" style="background:${renk}">${ad}</span>${d.neden ? `<span class="neden">${kac(d.neden)}</span>` : ""}`;
};

const YAZI = `@font-face{font-family:Spectral;src:url(${url(join(VARLIK, "yazi/spectral-400.woff2"))}) format("woff2");font-weight:400}
@font-face{font-family:Spectral;src:url(${url(join(VARLIK, "yazi/spectral-600.woff2"))}) format("woff2");font-weight:600}
@font-face{font-family:Cormorant;src:url(${url(join(VARLIK, "yazi/cormorant-garamond-700.woff2"))}) format("woff2");font-weight:700}`;
const TEMEL = `${YAZI}
*{box-sizing:border-box}body{margin:0;padding:24px;background:#d8c497;color:#2a1b10;font:15px/1.35 Spectral,serif}
h1{font:700 34px/1.1 Cormorant,serif;margin:0 0 4px}p.ust{margin:0 0 18px}
.izgara{display:grid;gap:14px}.kart{background:#ebddba;border:1px solid #8a6a3a;padding:8px}
.ad{font-weight:600;font-size:14px;margin-top:6px;overflow-wrap:break-word;hyphens:auto}
.rozet{display:inline-block;color:#fff;font-size:12px;font-weight:600;padding:1px 7px;border-radius:3px;margin-top:4px}
.neden{display:block;font-size:12px;line-height:1.3;margin-top:3px;color:#3d2a17}`;

const RENK_INDIR = `import sys, os
from PIL import Image
yol = sys.argv[1]
Image.open(yol).convert("RGB").quantize(256, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.FLOYDSTEINBERG).save(yol, optimize=True)
print(os.path.getsize(yol), "bayt")`;

// Sayfa geçici bir dosyaya yazılıp file:// ile açılır: ham PNG'ler file:// adresinden yüklenebilsin.
const GECICI = mkdtempSync(join(tmpdir(), "fetret-kontak-"));
async function cek(tarayici, ad, html, genislik) {
  const sayfa = await tarayici.newPage({ viewport: { width: genislik, height: 600 }, deviceScaleFactor: 1 });
  const dosya = join(GECICI, `${ad}.html`);
  writeFileSync(dosya, `<!doctype html><html lang="tr"><meta charset="utf-8"><style>${TEMEL}</style>${html}`);
  await sayfa.goto(url(dosya), { waitUntil: "load" });
  await sayfa.evaluate(() => document.fonts.ready);
  const yol = join(CIKTI, `${ad}.png`);
  await sayfa.screenshot({ path: yol, fullPage: true });
  await sayfa.close();
  const kucult = spawnSync("python3", ["-I", "-c", RENK_INDIR, yol], { encoding: "utf8" });
  console.log(`${ad}.png${kucult.status === 0 ? ` (${kucult.stdout.trim()})` : " (Pillow yok: 256 renge indirilmedi)"}`);
}

const tarih = new Date().toISOString().slice(0, 10);

function portreler() {
  const dosyalar = readdirSync(join(HAM, "portre")).filter((f) => f.endsWith(".png")).sort();
  const sirala = (a, b) => (a.startsWith("kisi.") === b.startsWith("kisi.") ? a.localeCompare(b) : a.startsWith("kisi.") ? -1 : 1);
  const kartlar = dosyalar.sort(sirala).map((f) => {
    const kimlik = f.slice(0, -4);
    const y0 = kirpma[kimlik]?.y0 ?? 0;
    return `<div class="kart"><div class="cerceve"><img src="${url(join(HAM, "portre", f))}" style="object-position:50% ${y0}%"></div>
<div class="ad">${kac(kimlik)}</div>${rozet(kimlik)}</div>`;
  });
  return `<style>.izgara{grid-template-columns:repeat(5,1fr)}.cerceve{aspect-ratio:4/5;overflow:hidden;background:#16324a}
.cerceve img{width:100%;height:100%;object-fit:cover;display:block}</style>
<h1>FETRET · portreler (${dosyalar.length})</h1>
<p class="ust">Grok'un ham portreleri, oyundaki 4:5 kırpımıyla (göz çizgisi üst üçte birde). Etiket: denetim kararı. Üretim ${tarih}.</p>
<div class="izgara">${kartlar.join("")}</div>`;
}

function olaylar() {
  const dosyalar = readdirSync(join(HAM, "olay")).filter((f) => f.endsWith(".png")).sort();
  const kartlar = dosyalar.map((f) => {
    const kimlik = f.slice(0, -4);
    return `<div class="kart"><div class="cerceve"><img src="${url(join(HAM, "olay", f))}"><span class="ucte"></span></div>
<div class="ad">${kac(kimlik)}</div>${rozet(kimlik)}</div>`;
  });
  return `<style>.izgara{grid-template-columns:repeat(3,1fr)}.cerceve{aspect-ratio:16/9;overflow:hidden;position:relative}
.cerceve img{width:100%;height:100%;object-fit:cover;display:block}
.ucte{position:absolute;left:33.33%;top:0;bottom:0;border-left:2px dashed #f4ead0aa}</style>
<h1>FETRET · olay resimleri (${dosyalar.length})</h1>
<p class="ust">16:9. Kesikli çizginin solu (sol üçte bir) sakin olmalı: oyunda metin kutusu oraya gelir. Etiket: denetim kararı. Üretim ${tarih}.</p>
<div class="izgara">${kartlar.join("")}</div>`;
}

// Maske CORS kipinde yüklenir; file:// adresi yerine veri adresi (data:) kullanılır.
const veriAdresi = (yol) => `data:image/svg+xml;base64,${readFileSync(yol).toString("base64")}`;
const maske = (yol, boy, renk) =>
  `<span class="m" style="width:${boy}px;height:${boy}px;background:${renk};-webkit-mask:url(${veriAdresi(yol)}) center/contain no-repeat;mask:url(${veriAdresi(yol)}) center/contain no-repeat"></span>`;

function sancaklar() {
  const liste = oku(join(VARLIK, "simge/simgeler.json")).sancaklar;
  const satirlar = liste.map(({ id, tr }) => {
    const grok = join(HAM, "simge", `${id}.svg`);
    const biz = join(VARLIK, "simge", `${id}.svg`);
    const hucre = (yol) =>
      existsSync(yol)
        ? `<div class="z acik">${maske(yol, 48, "#2a1b10")}${maske(yol, 24, "#2a1b10")}</div><div class="z koyu">${maske(yol, 48, "#d9b65e")}${maske(yol, 24, "#d9b65e")}</div>`
        : `<div class="z yok">yok</div><div class="z yok"></div>`;
    const secim = denetim[id]?.neden ? `<span class="neden">${kac(denetim[id].neden)}</span>` : "";
    return `<div class="satir"><div class="ad">${kac(id)}<br><span class="tr">${kac(tr)}</span>${secim}</div>${hucre(grok)}${hucre(biz)}</div>`;
  });
  return `<style>.satir{display:grid;grid-template-columns:200px repeat(4,1fr);gap:8px;align-items:center;border-bottom:1px solid #8a6a3a55;padding:6px 0}
.baslik{font-weight:600}.z{display:flex;gap:16px;align-items:center;justify-content:center;height:72px}.acik{background:#ebddba}.koyu{background:#16324a}
.yok{background:repeating-linear-gradient(45deg,#ccc 0 6px,#eee 6px 12px);font-size:12px}.m{display:inline-block}.tr{font-weight:400;font-size:13px}</style>
<h1>FETRET · sancak simgeleri: Grok (ham) ve depodaki</h1>
<p class="ust">Her ikisi de oyundaki gibi tek renk maske olarak çizildi (renk CSS'ten gelir). 48 ve 24 px. Üretim ${tarih}.</p>
<div class="satir baslik"><div>Simge</div><div>Grok · parşömen</div><div>Grok · lacivert</div><div>Depodaki · parşömen</div><div>Depodaki · lacivert</div></div>
${satirlar.join("")}`;
}

function ikonlar() {
  const liste = oku(join(VARLIK, "ikon/ikonlar.json")).simgeler;
  const gruplar = [...new Set(liste.map((s) => s.grup))];
  const bolum = gruplar.map((g) => {
    const kartlar = liste
      .filter((s) => s.grup === g)
      .map((s) => {
        const yol = join(VARLIK, "ikon/tek", `${s.id}.svg`);
        return `<div class="kart k"><div class="z acik">${maske(yol, 48, "#2a1b10")}${maske(yol, 24, "#2a1b10")}</div><div class="z koyu">${maske(yol, 24, "#f4ead0")}</div><div class="ad">${kac(s.tr)}</div><div class="kimlik">${kac(s.id)}</div></div>`;
      });
    return `<h2>${kac(g)} (${kartlar.length})</h2><div class="izgara">${kartlar.join("")}</div>`;
  });
  return `<style>.izgara{grid-template-columns:repeat(8,1fr)}h2{font:700 24px Cormorant,serif;margin:18px 0 8px}.k{padding:6px}
.z{display:flex;gap:12px;align-items:center;justify-content:center;height:60px}.koyu{height:40px}.acik{background:#ebddba}.koyu{background:#16324a}
.m{display:inline-block}.kimlik{font-size:12px;color:#5a4129}</style>
<h1>FETRET · arayüz simgeleri (${liste.length})</h1>
<p class="ust">24 piksel ızgara, 1,5 çizgi. 48 ve 24 px parşömende, 24 px lacivertte. Üretim ${tarih}.</p>${bolum.join("")}`;
}

function dokuSus() {
  const dokular = ["parsomen-acik", "parsomen-orta", "parsomen-koyu", "deniz"];
  const dokuSatir = dokular.map((ad) => {
    const grok = join(HAM, "doku", `${ad}.png`);
    const biz = join(VARLIK, "doku", `${ad}.webp`);
    const kutu = (yol) =>
      existsSync(yol)
        ? `<div class="doku" style="background-image:url(${url(yol)})"></div>`
        : `<div class="doku yok">yok</div>`;
    const not = denetim[`doku.${ad}`]?.neden ? `<span class="neden">${kac(denetim[`doku.${ad}`].neden)}</span>` : "";
    return `<div class="satir"><div class="ad">${ad}${not}</div>${kutu(grok)}${kutu(biz)}</div>`;
  });
  const susler = [
    ["kose-susu", 96],
    ["ayrac", 160],
    ["pusula", 128],
    ["kartus", 160],
  ];
  const susSatir = susler.map(([ad, boy]) => {
    const grok = join(HAM, "doku", `${ad}.svg`);
    const biz = join(VARLIK, "sus", `${ad}.svg`);
    const kutu = (yol) =>
      existsSync(yol)
        ? `<div class="z acik">${maske(yol, boy, "#b8923a")}</div><div class="z koyu">${maske(yol, boy * 0.6, "#d9b65e")}</div>`
        : `<div class="z yok">yok</div><div class="z yok"></div>`;
    const not = denetim[`sus.${ad}`]?.neden ? `<span class="neden">${kac(denetim[`sus.${ad}`].neden)}</span>` : "";
    return `<div class="satir s"><div class="ad">${ad}${not}</div>${kutu(grok)}${kutu(biz)}</div>`;
  });
  return `<style>.satir{display:grid;grid-template-columns:180px 1fr 1fr;gap:12px;align-items:center;border-bottom:1px solid #8a6a3a55;padding:8px 0}
.satir.s{grid-template-columns:180px repeat(4,1fr)}.doku{height:390px;background-size:256px 256px;border:1px solid #5a4129}
.z{display:flex;align-items:center;justify-content:center;height:180px}.acik{background:#ebddba}.koyu{background:#16324a}.m{display:inline-block}
.yok{background:repeating-linear-gradient(45deg,#ccc 0 6px,#eee 6px 12px)}h2{font:700 24px Cormorant,serif;margin:18px 0 8px}</style>
<h1>FETRET · dokular ve süsler: Grok (ham) ve depodaki</h1>
<p class="ust">Dokular yarı boyda (256 px) 2x2 döşenmiştir: dikiş varsa kutunun ortasında görünür. Süsler tek renk maske olarak çizildi. Üretim ${tarih}.</p>
<h2>Dokular</h2><div class="satir baslik"><div></div><div>Grok</div><div>Depodaki</div></div>${dokuSatir.join("")}
<h2>Süsler</h2><div class="satir s baslik"><div></div><div>Grok · parşömen</div><div>Grok · lacivert</div><div>Depodaki · parşömen</div><div>Depodaki · lacivert</div></div>${susSatir.join("")}`;
}

const SAYFALAR = { portreler: [portreler, 1000], olaylar: [olaylar, 1000], sancaklar: [sancaklar, 1000], ikonlar: [ikonlar, 1000], "doku-sus": [dokuSus, 1000] };
const tarayici = await chromium.launch({
  headless: true,
  executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined,
  args: ["--no-sandbox"],
});
try {
  for (const [ad, [uret, genislik]] of Object.entries(SAYFALAR)) {
    if (YALNIZ.has(ad)) await cek(tarayici, ad, uret(), genislik);
  }
} finally {
  await tarayici.close();
  rmSync(GECICI, { recursive: true, force: true });
}
