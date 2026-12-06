// FETRET tasarım sistemi tarayıcı kabul testi (Aşama 2a): önizleme sayfası dokuz ekran boyunda açılır.
// Kullanım: node scripts/fetret-tasarim-browser.mjs [--serve public] [--shots <klasör>]
// Denetlenenler:
//   1) konsol hatası, sayfa hatası, yüklenemeyen istek yok; yazı tiplerinin beş yüzü de yüklendi
//   2) Türkçe ve Lehçe harflerin hepsi kendi yazı tipimizden çiziliyor (yedek yazı tipine düşmüyor)
//   3) yatay taşma yok, kırpılan yazı yok, her dokunma hedefi en az 44x44 px
//   4) ekrandaki her yazının kendi zeminine karşı kontrastı WCAG AA (normal 4,5; büyük yazı 3)
//   5) simgeler 24 birim ızgarada canlı alanın içinde, sancaklar 64 birim ızgarada 4-60 arasında
//   6) dokular 512x512, ortalama rengi düz zemin jetonuyla aynı, çok düşük kontrastlı, ek yeri görünmüyor
//   7) ?dil=en ve ?dil=pl simge adlarını o dilde gösteriyor
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { chromium } from "playwright";
import { createStaticGameServer } from "./static-game-server.mjs";

const arg = (ad, varsayilan) => {
  const i = process.argv.indexOf(`--${ad}`);
  return i > 0 ? process.argv[i + 1] : varsayilan;
};
const kok = resolve(arg("serve", "public"));
const cikti = resolve(arg("shots", resolve(process.env.RUNNER_TEMP || "work", "screenshots", "fetret", "tasarim")));
mkdirSync(cikti, { recursive: true });

const BOYLAR = [
  [320, 568],
  [360, 640],
  [390, 844],
  [412, 915],
  [768, 1024],
  [1024, 768],
  [1280, 800],
  [1920, 1080],
  [844, 390],
];
const TR = "ğĞıİşŞçÇöÖüÜâÂîÎûÛ";
const PL = "ąĄćĆęĘłŁńŃóÓśŚźŹżŻ";
const YUZLER = [
  ["Spectral", "400", "normal"],
  ["Spectral", "400", "italic"],
  ["Spectral", "600", "normal"],
  ["Cormorant Garamond", "600", "normal"],
  ["Cormorant Garamond", "700", "normal"],
];

const sunucu = createStaticGameServer(kok);
await new Promise((tamam) => sunucu.listen(0, "127.0.0.1", tamam));
const adres = `http://127.0.0.1:${sunucu.address().port}/games/fetret/onizleme/tasarim.html`;
const tarayici = await chromium.launch({
  headless: true,
  executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined,
  args: ["--no-sandbox"],
});

async function sayfaAc(genislik, yukseklik, sorgu = "") {
  const baglam = await tarayici.newContext({ viewport: { width: genislik, height: yukseklik }, deviceScaleFactor: 1 });
  const sayfa = await baglam.newPage();
  const hatalar = [];
  sayfa.on("console", (m) => m.type() === "error" && hatalar.push(`konsol: ${m.text()}`));
  sayfa.on("pageerror", (h) => hatalar.push(`sayfa: ${h.message}`));
  sayfa.on("requestfailed", (i) => hatalar.push(`istek: ${i.url()} ${i.failure()?.errorText}`));
  sayfa.on("response", (y) => y.status() >= 400 && hatalar.push(`yanıt ${y.status()}: ${y.url()}`));
  await sayfa.goto(adres + sorgu, { waitUntil: "load" });
  await sayfa.waitForSelector('html[data-hazir="1"]', { timeout: 15000 });
  await sayfa.evaluate(async (yuzler) => {
    await Promise.all(yuzler.map(([aile, kalinlik, bicem]) => document.fonts.load(`${bicem} ${kalinlik} 16px "${aile}"`, "ğış")));
    await document.fonts.ready;
    // maskeli simgeler ve dokular (CSS görselleri) yüklensin
    await Promise.all(
      [...document.images].map((r) => (r.complete ? null : new Promise((t) => r.addEventListener("load", t, { once: true })))),
    );
  }, YUZLER);
  await sayfa.waitForTimeout(150);
  return { baglam, sayfa, hatalar };
}

/** Yerleşim ve okunurluk denetimleri: sayfanın içinde çalışır, sorunları dizi olarak döner. */
function yerlesimDenetle() {
  const sorunlar = [];
  const W = innerWidth;
  if (document.documentElement.scrollWidth > W + 0.5) sorunlar.push(`yatay taşma: ${document.documentElement.scrollWidth} > ${W}`);

  const ad = (el) => `${el.tagName.toLowerCase()}${el.id ? "#" + el.id : ""}${el.className && typeof el.className === "string" ? "." + el.className.trim().split(/\s+/).join(".") : ""}`;
  const renkCoz = (c) => {
    let m = c.match(/^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?/);
    if (m) return [+m[1], +m[2], +m[3], m[4] === undefined ? 1 : m[4].endsWith("%") ? parseFloat(m[4]) / 100 : +m[4]];
    m = c.match(/^color\(srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*([\d.]+%?))?/);
    if (m) return [m[1] * 255, m[2] * 255, m[3] * 255, m[4] === undefined ? 1 : m[4].endsWith("%") ? parseFloat(m[4]) / 100 : +m[4]];
    return null;
  };
  const ust = (alt, ustte) => {
    const a = ustte[3];
    return [0, 1, 2].map((i) => ustte[i] * a + alt[i] * (1 - a)).concat(1);
  };
  const zemin = (el) => {
    const zincir = [];
    for (let e = el; e && e.nodeType === 1; e = e.parentElement) zincir.push(e);
    let renk = [255, 255, 255, 1];
    for (const e of zincir.reverse()) {
      const c = renkCoz(getComputedStyle(e).backgroundColor);
      if (c && c[3] > 0) renk = ust(renk, c);
    }
    return renk;
  };
  const parlaklik = ([r, g, b]) =>
    [r, g, b]
      .map((v) => {
        const s = v / 255;
        return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
      })
      .reduce((t, v, i) => t + v * [0.2126, 0.7152, 0.0722][i], 0);
  const oran = (a, b) => {
    const [x, y] = [parlaklik(a), parlaklik(b)].sort((p, q) => q - p);
    return (x + 0.05) / (y + 0.05);
  };

  for (const el of document.querySelectorAll("main *")) {
    if (el.closest("svg")) continue;
    const metin = [...el.childNodes].filter((n) => n.nodeType === 3 && n.textContent.trim()).map((n) => n.textContent.trim()).join(" ");
    if (!metin) continue;
    const cs = getComputedStyle(el);
    if (cs.visibility === "hidden" || cs.display === "none") continue;
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) continue;
    if (r.right > W + 0.5 || r.left < -0.5) sorunlar.push(`ekrandan taşan yazı: ${ad(el)} "${metin.slice(0, 40)}"`);
    if (el.scrollWidth > el.clientWidth + 1 && el.clientWidth > 0 && cs.overflowX !== "visible")
      sorunlar.push(`kırpılan yazı: ${ad(el)} "${metin.slice(0, 40)}" (${el.scrollWidth} > ${el.clientWidth})`);
    if (el.closest(".renk-ornek")) continue; // renk kutusundaki "Aa" bir örnektir, içerik değil
    const yazi = renkCoz(cs.color);
    if (!yazi) {
      sorunlar.push(`yazı rengi çözülemedi: ${ad(el)} ${cs.color}`);
      continue;
    }
    const z = zemin(el);
    const k = oran(ust(z, yazi), z);
    const boy = parseFloat(cs.fontSize);
    const buyuk = boy >= 24 || (boy >= 18.66 && +cs.fontWeight >= 700);
    const esik = buyuk ? 3 : 4.5;
    if (k < esik) sorunlar.push(`düşük kontrast ${k.toFixed(2)} < ${esik}: ${ad(el)} "${metin.slice(0, 40)}"`);
    if (boy < 12) sorunlar.push(`12 px altı yazı (${boy}px): ${ad(el)} "${metin.slice(0, 40)}"`);
  }

  for (const el of document.querySelectorAll("a, button, [role='button'], input, select")) {
    const r = el.getBoundingClientRect();
    if (r.width < 44 - 0.01 || r.height < 44 - 0.01) sorunlar.push(`küçük dokunma hedefi ${r.width.toFixed(0)}x${r.height.toFixed(0)}: ${ad(el)}`);
  }
  return sorunlar;
}

/** Her yazı yüzünde TR ve PL harflerinin yedek yazı tipine düşüp düşmediği (iki farklı yedekle genişlik karşılaştırması). */
function harfDenetle({ harfler, yuzler }) {
  const tuval = document.createElement("canvas").getContext("2d");
  const eksik = [];
  for (const [aile, kalinlik, bicem] of yuzler) {
    for (const h of harfler) {
      tuval.font = `${bicem} ${kalinlik} 40px "${aile}", monospace`;
      const a = tuval.measureText(h).width;
      tuval.font = `${bicem} ${kalinlik} 40px "${aile}", cursive`;
      const b = tuval.measureText(h).width;
      if (Math.abs(a - b) > 0.01) eksik.push(`${aile} ${kalinlik} ${bicem}: ${h}`);
    }
  }
  const yuklu = [...document.fonts].filter((f) => f.status === "loaded").map((f) => `${f.family.replace(/"/g, "")}|${f.weight}|${f.style}`);
  return { eksik, yuklu };
}

/** Simge ve sancak geometrisi: SVG dosyaları sayfaya alınıp getBBox ile ölçülür. */
async function geometriDenetle() {
  const sorunlar = [];
  const olcer = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  olcer.setAttribute("style", "position:absolute;left:-9999px;top:0;width:64px;height:64px");
  document.body.append(olcer);
  const kutu = (dugum) => {
    olcer.replaceChildren(dugum);
    return dugum.getBBox();
  };
  const kume = await (await fetch("../varlik/ikon/ikonlar.svg")).text();
  const belge = new DOMParser().parseFromString(kume, "image/svg+xml");
  const ikonSayisi = belge.querySelectorAll("symbol").length;
  for (const s of belge.querySelectorAll("symbol")) {
    const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
    for (const a of ["fill", "stroke", "stroke-width"]) if (s.getAttribute(a)) g.setAttribute(a, s.getAttribute(a));
    g.innerHTML = s.innerHTML;
    const b = kutu(g);
    const yari = g.getAttribute("stroke") && g.getAttribute("stroke") !== "none" ? 0.75 : 0;
    const [x0, y0, x1, y1] = [b.x - yari, b.y - yari, b.x + b.width + yari, b.y + b.height + yari];
    if (x0 < 1.2 || y0 < 1.2 || x1 > 22.8 || y1 > 22.8) sorunlar.push(`${s.id}: dış sınır ${[x0, y0, x1, y1].map((v) => v.toFixed(2)).join(",")} canlı alanın dışında`);
    if (b.width < 8 && b.height < 8) sorunlar.push(`${s.id}: çok küçük (${b.width.toFixed(1)}x${b.height.toFixed(1)})`);
  }
  const { sancaklar } = await (await fetch("../varlik/simge/simgeler.json")).json();
  for (const { id } of sancaklar) {
    const metin = await (await fetch(`../varlik/simge/${id}.svg`)).text();
    const kok = new DOMParser().parseFromString(metin, "image/svg+xml").documentElement;
    const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
    g.innerHTML = kok.innerHTML;
    const b = kutu(g);
    if (b.x < 3.5 || b.y < 3.5 || b.x + b.width > 60.5 || b.y + b.height > 60.5)
      sorunlar.push(`${id}: sınır ${[b.x, b.y, b.x + b.width, b.y + b.height].map((v) => v.toFixed(1)).join(",")} 4-60 dışında`);
    if (Math.max(b.width, b.height) < 40) sorunlar.push(`${id}: alanı yeterince doldurmuyor (${b.width.toFixed(0)}x${b.height.toFixed(0)})`);
  }
  olcer.remove();
  return { sorunlar, ikonSayisi, sancakSayisi: sancaklar.length };
}

/** Dokular: boyut, ortalama renk, parlaklık yayılımı, ek yeri (kenar sütunu farkı / iç sütun farkı). */
async function dokuDenetle() {
  const sonda = document.createElement("span");
  document.body.append(sonda);
  const jetonRengi = (j) => {
    sonda.style.color = `var(${j})`;
    return getComputedStyle(sonda).color.match(/[\d.]+/g).slice(0, 3).map(Number);
  };
  const DOKU = [
    ["parsomen-acik", "--renk-parsomen-acik"],
    ["parsomen-orta", "--renk-parsomen-orta"],
    ["parsomen-koyu", "--renk-parsomen-koyu"],
    ["deniz", "--deniz-derin"],
  ];
  const sonuc = [];
  for (const [ad, jeton] of DOKU) {
    const resim = new Image();
    resim.src = `../varlik/doku/${ad}.webp`;
    await resim.decode();
    const t = document.createElement("canvas");
    t.width = resim.naturalWidth;
    t.height = resim.naturalHeight;
    const c = t.getContext("2d");
    c.drawImage(resim, 0, 0);
    const { data } = c.getImageData(0, 0, t.width, t.height);
    const W = t.width;
    const H = t.height;
    const ort = [0, 0, 0];
    const L = new Float64Array(W * H);
    for (let i = 0; i < W * H; i++) {
      for (let k = 0; k < 3; k++) ort[k] += data[i * 4 + k];
      L[i] = 0.2126 * data[i * 4] + 0.7152 * data[i * 4 + 1] + 0.0722 * data[i * 4 + 2];
    }
    for (let k = 0; k < 3; k++) ort[k] /= W * H;
    const sirali = Float64Array.from(L).sort();
    const p1 = sirali[Math.floor(W * H * 0.01)];
    const p99 = sirali[Math.floor(W * H * 0.99)];
    const fark = (x1, x2, dikey) => {
      let t2 = 0;
      for (let i = 0; i < (dikey ? H : W); i++) {
        const a = dikey ? L[i * W + x1] : L[x1 * W + i];
        const b = dikey ? L[i * W + x2] : L[x2 * W + i];
        t2 += Math.abs(a - b);
      }
      return t2 / (dikey ? H : W);
    };
    const icSutun = (fark(100, 101, true) + fark(300, 301, true)) / 2 || 0.001;
    const icSatir = (fark(100, 101, false) + fark(300, 301, false)) / 2 || 0.001;
    sonuc.push({
      ad,
      boyut: [W, H],
      ort: ort.map((v) => +v.toFixed(1)),
      hedef: jetonRengi(jeton),
      yayilim: +(p99 - p1).toFixed(1),
      ekYeriSutun: +(fark(W - 1, 0, true) / icSutun).toFixed(2),
      ekYeriSatir: +(fark(H - 1, 0, false) / icSatir).toFixed(2),
    });
  }
  sonda.remove();
  return sonuc;
}

const ozet = [];
let ilk = true;
for (const [g, y] of BOYLAR) {
  const { baglam, sayfa, hatalar } = await sayfaAc(g, y);
  const sorunlar = await sayfa.evaluate(yerlesimDenetle);
  const { eksik, yuklu } = await sayfa.evaluate(harfDenetle, { harfler: [...TR, ...PL], yuzler: YUZLER });
  for (const [aile, kalinlik, bicem] of YUZLER) {
    assert.ok(yuklu.includes(`${aile}|${kalinlik}|${bicem}`), `${g}x${y}: ${aile} ${kalinlik} ${bicem} yüklenmedi (${yuklu.join(", ")})`);
  }
  assert.deepEqual(eksik, [], `${g}x${y}: yedek yazı tipine düşen harfler`);
  assert.deepEqual(hatalar, [], `${g}x${y}: hata ya da yüklenemeyen dosya`);
  assert.deepEqual(sorunlar, [], `${g}x${y}: yerleşim / okunurluk sorunları`);
  if (ilk) {
    const geo = await sayfa.evaluate(geometriDenetle);
    assert.deepEqual(geo.sorunlar, [], "simge / sancak geometrisi");
    assert.ok(geo.ikonSayisi >= 89, `simge sayısı ${geo.ikonSayisi}`);
    assert.equal(geo.sancakSayisi, 21);
    const dokular = await sayfa.evaluate(dokuDenetle);
    for (const d of dokular) {
      assert.deepEqual(d.boyut, [512, 512], `${d.ad}: boyut`);
      d.ort.forEach((v, i) => assert.ok(Math.abs(v - d.hedef[i]) <= 5, `${d.ad}: ortalama ${d.ort} hedef ${d.hedef}`));
      assert.ok(d.yayilim <= 40, `${d.ad}: parlaklık yayılımı (p1-p99) ${d.yayilim} > 40; doku çok düşük kontrastlı olmalı`);
      assert.ok(d.ekYeriSutun <= 2 && d.ekYeriSatir <= 2, `${d.ad}: ek yeri görünüyor (sütun ${d.ekYeriSutun}, satır ${d.ekYeriSatir})`);
    }
    ozet.push({ simge: geo.ikonSayisi, sancak: geo.sancakSayisi, dokular });
    ilk = false;
  }
  await sayfa.screenshot({ path: resolve(cikti, `tasarim-${g}x${y}.png`), fullPage: true });
  ozet.push(`${g}x${y} tamam`);
  await baglam.close();
}

for (const dil of ["en", "pl"]) {
  const { baglam, sayfa, hatalar } = await sayfaAc(390, 844, `?dil=${dil}`);
  const etiketler = await sayfa.$$eval(".ikon-etiket", (l) => l.map((e) => [e.lang, e.textContent]));
  assert.ok(etiketler.length >= 89);
  assert.ok(etiketler.every(([l, t]) => l === dil && t.trim().length > 0), `${dil}: simge adları`);
  const tr = await (await fetch(`${adres.replace("onizleme/tasarim.html", "varlik/ikon/ikonlar.json")}`)).json();
  const farkli = etiketler.filter(([, t], i) => t !== tr.simgeler[i].tr).length;
  assert.ok(farkli > etiketler.length / 2, `${dil}: adların çoğu Türkçeden farklı olmalı (${farkli}/${etiketler.length})`);
  assert.deepEqual(hatalar, [], `${dil}: hata`);
  assert.deepEqual(await sayfa.evaluate(yerlesimDenetle), [], `${dil}: yerleşim`);
  await sayfa.screenshot({ path: resolve(cikti, `tasarim-${dil}-390x844.png`), fullPage: true });
  ozet.push(`?dil=${dil} tamam`);
  await baglam.close();
}

await tarayici.close();
sunucu.close();
console.log(JSON.stringify(ozet, null, 1));
console.log(`FETRET tasarım sistemi: tüm denetimler geçti. Ekran görüntüleri: ${cikti}`);
