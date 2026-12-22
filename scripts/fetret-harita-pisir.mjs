// FETRET harita pişirme betiği (sürüm 2, Faz 1): tuval haritasının (arayuz/harita-tuval.js) önceden üretilmiş katmanları.
// El çizimi atlasın STATİK katmanları (parşömen, suluboya deniz, kıyı mürekkebi, su çizgileri, kabartma damgaları, nehir
// ve göller) çalışma anında çizilmez: burada, haritanın SVG sürümü (arayuz/harita-v3.js,
// ?harita=v3) başsız Chromium'da üç yakınlık düzeyinde çizdirilir ve 512 px WebP döşemelere kesilir.
// KARA BEYAZDIR: il, ülke ve ada alanlarının içi döşemede beyaz kâğıt + mürekkeptir (kıyı, nehir, dağ damgası). Siyasi
// tuval döşemeyle çarpıldığında (multiply) boya rengini aynen verir, mürekkep altından görünür: SVG sürümünün yayındaki
// görünümü budur (orada çarpım grubu yalıtılmıştır, parşömenle değil yalnız mürekkeple çarpılır). Sahipsiz ilde parşömeni
// siyasi tuval kendisi boyar (tuval.zemin).
// Çıktılar (public/games/fetret altında):
//   varlik/harita/doseme/<düzey>/<sütun>-<satır>.webp   düzey 0, 1, 2 = 1, 2, 4 piksel / harita birimi
//   varlik/harita/onizleme.webp                           yarım çözünürlükte tek resim (ilk boyama)
//   varlik/harita/isaret.webp                             şehir vinyetleri ve sur simgeleri (işaret atlası)
//   veri/harita-tuval.json                                oyun alanları (il, ülke, sınır, bant…) + döşeme dizini + işaret
//                                                         atlası + yazı ölçüleri + sancak yolları + süs engelleri.
// Yazı ölçüleri (harf ilerleme genişlikleri) burada ölçülür: çalışma anında getBBox / measureText çağrısı yoktur.
// Statik vektör sanat (kıyı, su çizgileri, nehir… ~390 KB) veri dosyasına girmez.
// Kullanım: node scripts/fetret-harita-pisir.mjs [--serve public] [--kalite 0.8]
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { chromium } from "playwright";
import { createStaticGameServer } from "./static-game-server.mjs";

const arg = (ad, varsayilan) => {
  const i = process.argv.indexOf(`--${ad}`);
  return i > 0 ? process.argv[i + 1] : varsayilan;
};
const kok = resolve(arg("serve", "public"));
const OYUN = join(kok, "games/fetret");
const KALITE = Number(arg("kalite", "0.8"));
const DOSEME = 512;
const DUZEYLER = [1, 2, 4]; // piksel / harita birimi
const MASA = "#14263a"; // sayfanın dışı (harita-tuval.css .harita-tuval zeminiyle aynı)
// Sade zemin (Aralık 2026): düz ve sakin deniz, kıyıda açılan üç basamaklı sığlık, ince kıyı mürekkebi, soluk dağlar.
// Gemi, deniz hayvanı, rüzgâr gülü, kartuş, rumba, dalga, ağaç ve süslü çerçeve pişmez: harita önce okunmalı.
const DENIZ = "#8fb0bd";
const SIGLIK = [
  [30, "#98b7c2"],
  [17, "#a4c0c9"],
  [7, "#b5ccd2"],
];
// Ekranda sabit kalınlıkta çizilen ince çizgiler (rumbalar, su çizgileri, tarihî yollar) döşemede piksel ölçüsünde
// pişer. Döşeme ekranda telefonda (2 aygıt pikseli / CSS pikseli) 0,7–1,4 kat, masaüstünde 0,5–1 kat ölçeklenir
// (harita-tuval.js duzeyOf): 1,6 kat kalın pişen çizgi telefonda 0,56–1,12, masaüstünde 0,8–1,6 CSS pikseli görünür.
const INCE_CIZGI = 1.6;

const H = JSON.parse(readFileSync(join(OYUN, "veri/harita-v3.json"), "utf8"));
const z = H.sanat.zemin;
const SAYFA = [z.x, z.y, z.w, z.h];

const sunucu = createStaticGameServer(kok);
await new Promise((tamam) => sunucu.listen(0, "127.0.0.1", tamam));
const adres = `http://127.0.0.1:${sunucu.address().port}/games/fetret/arayuz/v2/index.html?harita=v3&sehzade=mehmed&mod=esnek&zorluk=sehzade&tohum=pisir`;
const tarayici = await chromium.launch({ headless: true, executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined, args: ["--no-sandbox"] });
const baglam = await tarayici.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, locale: "tr-TR" });
const sayfa = await baglam.newPage();
const hatalar = [];
sayfa.on("pageerror", (h) => hatalar.push(h.message));
await sayfa.goto(adres, { waitUntil: "load" });
await sayfa.waitForSelector("svg.harita-v3 [data-il]", { timeout: 30000 });
const kapat = sayfa.getByRole("button", { name: /haritaya bak/i });
if (await kapat.count()) await kapat.first().click();
await sayfa.evaluate(() => document.fonts.ready);
await sayfa.waitForTimeout(800);

// ---------------------------------------------------------------- yazı ölçüleri, süs engelleri, işaret parçaları
const olcum = await sayfa.evaluate(async (H) => {
  await Promise.all([document.fonts.load('100px "Fetret Harita"'), document.fonts.load('600 100px "Spectral"'), document.fonts.load('700 100px "Spectral"')]);
  const svg = document.querySelector("svg.harita-v3");
  const metinler = new Set(" ?·0123456789.,:;-–'’()%+ABCÇDEFGĞHIİJKLMNOÖPQRSŞTUÜVWXYZabcçdefgğhıijklmnoöpqrsştuüvwxyzÂâÎîÛûąćęłńóśźżĄĆĘŁŃÓŚŹŻ".split(""));
  for (const el of svg.querySelectorAll("text")) for (const c of el.textContent) metinler.add(c);
  const harfler = [...metinler].sort();
  const tuval = document.createElement("canvas").getContext("2d");
  const olc = (yazi) => {
    tuval.font = yazi;
    const g = {};
    for (const c of harfler) g[c] = Math.round(tuval.measureText(c).width * 10) / 1000;
    const m = tuval.measureText("Hxg");
    const x = tuval.measureText("x");
    const b = tuval.measureText("H");
    return { g, cik: m.fontBoundingBoxAscent / 100, in: m.fontBoundingBoxDescent / 100, x: x.actualBoundingBoxAscent / 100, buyuk: b.actualBoundingBoxAscent / 100 };
  };
  const yazi = { harita: olc('100px "Fetret Harita"'), govde600: olc('600 100px "Spectral"'), govde700: olc('700 100px "Spectral"') };
  // dominant-baseline: middle kayması (em): tarayıcı yazı tipinin kendi x yüksekliğini kullanır ("x" harfinin
  // boyundan farklı olabilir). İki deneme yazısının kutu farkından ölçülür.
  {
    const NS = "http://www.w3.org/2000/svg";
    const dene = (taban) => {
      const t = document.createElementNS(NS, "text");
      t.setAttribute("x", "0");
      t.setAttribute("y", "0");
      t.setAttribute("style", `font-family:"Fetret Harita";font-size:100px;dominant-baseline:${taban};letter-spacing:0`);
      t.textContent = "Hxg";
      svg.append(t);
      const y = t.getBBox().y;
      t.remove();
      return y;
    };
    yazi.harita.orta = Math.round(dene("middle") - dene("alphabetic")) / 100;
  }
  const yuklu = { harita: document.fonts.check('100px "Fetret Harita"'), govde: document.fonts.check('600 100px "Spectral"') };
  // İşaret parçaları: vinyet sembolleri (satır içi renkli) ve sur simgeleri; ayrı bir sayfada atlasa basılır.
  const parca = {};
  for (const ad of ["sehir", "payitaht", "istanbul"]) {
    const sem = svg.querySelector(`#h3-v-${ad}`);
    parca[`v-${ad}`] = { kutu: sem.getAttribute("viewBox"), ic: sem.innerHTML };
  }
  for (const n of [1, 2, 3, 4]) {
    const sem = svg.querySelector(`#h3-ikon-kale-${n}`);
    parca[`kale-${n}`] = { kutu: sem.getAttribute("viewBox"), ic: sem.innerHTML, stil: sem.getAttribute("style") ?? "", oz: Object.fromEntries([...sem.attributes].filter((a) => !["id", "viewBox"].includes(a.name)).map((a) => [a.name, a.value])) };
  }
  const murekkep = getComputedStyle(svg.querySelector(".h3-isaret")).color;
  return { yazi, yuklu, parca, murekkep, harfSayisi: harfler.length, il: Object.keys(H.iller).length };
}, H);
if (!olcum.yuklu.harita) throw new Error("Fetret Harita yazı tipi yüklenmedi: ölçüler güvenilmez");

// ---------------------------------------------------------------- statik katmanlar: SVG'nin kopyası, dinamikler çıkarılmış
await sayfa.evaluate(
  async ({ SAYFA, MASA, DENIZ, SIGLIK, GORUNUM }) => {
    const asil = document.querySelector("svg.harita-v3");
    // Ertelenmiş süs resimleri yüklenmiş olmalı.
    for (const im of asil.querySelectorAll("image[data-gec]")) if (!im.getAttribute("href")) im.setAttribute("href", im.dataset.gec);
    const svg = asil.cloneNode(true);
    // Kara beyazı: oyun alanlarının (il, ülke, ada) içi, mürekkep katmanlarının altında beyaz kâğıt.
    const kara = document.createElementNS("http://www.w3.org/2000/svg", "g");
    kara.setAttribute("class", "pisir-kara");
    for (const el of svg.querySelectorAll(".h3-carpim .h3-il, .h3-carpim .h3-ulke, .h3-carpim .h3-ada")) {
      const y = document.createElementNS("http://www.w3.org/2000/svg", "path");
      y.setAttribute("d", el.getAttribute("d"));
      y.setAttribute("style", "fill:#fff;stroke:none");
      kara.append(y);
    }
    if (kara.childElementCount < 30) throw new Error(`kara beyazı için alan bulunamadı (${kara.childElementCount})`);
    const NS = "http://www.w3.org/2000/svg";
    const yap = (ad, oz) => {
      const e = document.createElementNS(NS, ad);
      for (const [k, v] of Object.entries(oz)) e.setAttribute(k, v);
      return e;
    };
    // Deniz ve sığlık: kara alanlarının kenarı, kalından inceye üç kat çizilir; karanın beyazı içeride kalanı örter.
    const [gx, gy, gw, gh] = GORUNUM;
    const deniz = yap("g", { class: "pisir-deniz" });
    deniz.append(yap("rect", { x: gx, y: gy, width: gw, height: gh, style: `fill:${DENIZ}` }));
    const karaYolu = [...kara.children].map((y) => y.getAttribute("d")).join("");
    for (const [kalin, renk] of SIGLIK) deniz.append(yap("path", { d: karaYolu, style: `fill:none;stroke:${renk};stroke-width:${kalin};stroke-linejoin:round` }));
    svg.querySelector(".h3-govde").prepend(deniz, kara);
    // Sayfanın dışı düz masa rengi, haritanın kenarı ince yaldız çizgi.
    svg.querySelector(".h3-sayfa").replaceChildren(yap("rect", { x: SAYFA[0], y: SAYFA[1], width: SAYFA[2], height: SAYFA[3], style: `fill:${MASA}` }));
    svg.append(yap("rect", { x: gx, y: gy, width: gw, height: gh, style: "fill:none;stroke:#b8913a;stroke-width:2" }));
    // Kara süsleri (kervan, ordugâh, han, köy: .h3-damga-sus) döşemeye pişmez: tuval haritası onları yazıya ve işarete
    // değmeyeceği yakınlıkta kendisi çizer.
    for (const el of svg.querySelectorAll(".h3-carpim, .h3-kat-altin, .h3-kat-sehir, .h3-kat-yazi, .h3-kat-ordu, .h3-kat-secim, [data-yuruyus], .h3-damga-sus")) el.remove();
    // Sade zemin: süsler, rumbalar, su çizgileri, dalgalar, ağaçlar ve tarihî güzergâhlar çıkar.
    for (const el of svg.querySelectorAll(".h3-kat-sus, .h3-kat-deniz, .h3-damga-orman, .h3-tarihi-yol")) el.remove();
    svg.removeAttribute("style");
    svg.removeAttribute("tabindex");
    svg.classList.remove("h3-hareket", "suruklenir");
    svg.setAttribute("viewBox", SAYFA.join(" "));
    svg.setAttribute("preserveAspectRatio", "none");
    svg.id = "pisir";
    const stil = document.createElement("style");
    stil.textContent = `html,body{margin:0!important;padding:0!important;background:${MASA}!important;overflow:hidden!important}
      #pisir{position:fixed!important;left:0;top:0;transform-origin:0 0;will-change:auto!important;max-width:none!important;max-height:none!important;outline:none!important}
      #pisir .h3-damga{opacity:.3}
      #pisir .h3-kiyi{fill:#33485a;stroke:#33485a;opacity:.85}
      #pisir .h3-gol{stroke:#4d7183}
      #pisir .h3-gol-ic{display:none}
      #pisir :is(.h3-nehir){fill:#5b8597;opacity:.8}
      #pisir :is(.h3-nehir-orta,.h3-akarsu){stroke:#5b8597;opacity:.7}
      #pisir[data-lod="0"] .h3-akarsu{display:none}
      #pisir .h3-bogaz-su{stroke:#b5ccd2}
      #pisir .h3-bogaz-kenar{stroke:#33485a}`;
    document.head.append(stil);
    document.body.replaceChildren(svg);
    await Promise.all(
      [...svg.querySelectorAll("image")].map((im) => {
        const r = new Image();
        r.src = im.getAttribute("href");
        return r.decode().catch(() => {
          throw new Error(`resim yüklenmedi: ${r.src}`);
        });
      }),
    );
  },
  { SAYFA, MASA, DENIZ, SIGLIK, GORUNUM: H.gorunum },
);

const kodlayici = await baglam.newPage();
await kodlayici.goto("about:blank");
/** PNG → WebP (Chromium tuvaliyle; ek bağımlılık yok). */
async function webp(png, kalite = KALITE) {
  const b64 = await kodlayici.evaluate(
    async ({ veri, kalite }) => {
      const blob = await (await fetch(`data:image/png;base64,${veri}`)).blob();
      const resim = await createImageBitmap(blob);
      const t = document.createElement("canvas");
      t.width = resim.width;
      t.height = resim.height;
      t.getContext("2d").drawImage(resim, 0, 0);
      const cikti = await new Promise((tamam) => t.toBlob(tamam, "image/webp", kalite));
      const dizi = new Uint8Array(await cikti.arrayBuffer());
      let s = "";
      for (let i = 0; i < dizi.length; i += 0x8000) s += String.fromCharCode(...dizi.subarray(i, i + 0x8000));
      return btoa(s);
    },
    { veri: png.toString("base64"), kalite },
  );
  return Buffer.from(b64, "base64");
}
const kareBekle = () => sayfa.evaluate(() => new Promise((t) => requestAnimationFrame(() => requestAnimationFrame(t))));

const dosemeKok = join(OYUN, "varlik/harita/doseme");
rmSync(dosemeKok, { recursive: true, force: true });
const seviyeler = [];
let toplamKB = 0;
for (const [duzey, olc] of DUZEYLER.entries()) {
  const [W, Y] = [Math.round(SAYFA[2] * olc), Math.round(SAYFA[3] * olc)];
  const [sutun, satir] = [Math.ceil(W / DOSEME), Math.ceil(Y / DOSEME)];
  mkdirSync(join(dosemeKok, String(duzey)), { recursive: true });
  await sayfa.setViewportSize({ width: DOSEME, height: DOSEME });
  await sayfa.evaluate(
    ({ W, Y, olc, duzey, INCE }) => {
      const svg = document.getElementById("pisir");
      svg.style.width = `${W}px`;
      svg.style.height = `${Y}px`;
      svg.style.setProperty("--h3-olcek", String(olc / INCE));
      svg.dataset.lod = String(duzey);
    },
    { W, Y, olc, duzey, INCE: INCE_CIZGI },
  );
  let kb = 0;
  for (let j = 0; j < satir; j++)
    for (let i = 0; i < sutun; i++) {
      await sayfa.evaluate(({ x, y }) => (document.getElementById("pisir").style.transform = `translate(${-x}px, ${-y}px)`), { x: i * DOSEME, y: j * DOSEME });
      await kareBekle();
      const veri = await webp(await sayfa.screenshot({ type: "png" }));
      writeFileSync(join(dosemeKok, String(duzey), `${i}-${j}.webp`), veri);
      kb += veri.length / 1024;
    }
  toplamKB += kb;
  seviyeler.push({ olc, sutun, satir });
  console.log(`düzey ${duzey}: ${olc} px/birim, ${sutun}x${satir} döşeme, ${Math.round(kb)} KB`);
}

// Önizleme: yarım çözünürlükte tek resim (ilk boyamada döşemeler gelene kadar).
{
  const [W, Y] = [Math.round(SAYFA[2] * 0.5), Math.round(SAYFA[3] * 0.5)];
  await sayfa.setViewportSize({ width: W, height: Y });
  await sayfa.evaluate(
    ({ W, Y }) => {
      const svg = document.getElementById("pisir");
      svg.style.width = `${W}px`;
      svg.style.height = `${Y}px`;
      svg.style.transform = "none";
      svg.style.setProperty("--h3-olcek", "0.5");
      svg.dataset.lod = "0";
    },
    { W, Y },
  );
  await kareBekle();
  const veri = await webp(await sayfa.screenshot({ type: "png" }), 0.6);
  writeFileSync(join(OYUN, "varlik/harita/onizleme.webp"), veri);
  console.log(`önizleme: ${W}x${Y}, ${Math.round(veri.length / 1024)} KB`);
}

// ---------------------------------------------------------------- işaret atlası (saydam; 4 kat çözünürlük)
const HUCRE = 48;
const KAT = 4;
const parcaAdlari = Object.keys(olcum.parca);
const atlas = { dosya: "varlik/harita/isaret.webp", kat: KAT, hucre: HUCRE, ogeler: {} };
{
  const p = await baglam.newPage();
  await p.close();
  const at = await tarayici.newContext({ viewport: { width: HUCRE * parcaAdlari.length, height: HUCRE }, deviceScaleFactor: KAT });
  const s = await at.newPage();
  const govde = parcaAdlari
    .map((ad) => {
      const q = olcum.parca[ad];
      const oz = Object.entries(q.oz ?? {})
        .map(([k, v]) => `${k}="${v.replace(/"/g, "&quot;")}"`)
        .join(" ");
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${q.kutu}" width="${HUCRE}" height="${HUCRE}" ${oz} style="color:${olcum.murekkep};display:block;float:left">${q.ic}</svg>`;
    })
    .join("");
  await s.setContent(`<!doctype html><html><body style="margin:0;background:transparent">${govde}</body></html>`);
  const veri = await webp(await s.screenshot({ type: "png", omitBackground: true }), 0.92);
  writeFileSync(join(OYUN, atlas.dosya), veri);
  parcaAdlari.forEach((ad, i) => (atlas.ogeler[ad] = [i * HUCRE * KAT, 0, HUCRE * KAT, HUCRE * KAT]));
  console.log(`işaret atlası: ${parcaAdlari.length} parça, ${Math.round(veri.length / 1024)} KB`);
  await at.close();
}

// ---------------------------------------------------------------- sancak yolları (tek yol, currentColor)
const sancak = {};
for (const dosya of readdirSync(join(OYUN, "varlik/simge")).filter((d) => /^sancak\..+\.svg$/.test(d))) {
  const metin = readFileSync(join(OYUN, "varlik/simge", dosya), "utf8");
  const kutu = /viewBox="([^"]+)"/.exec(metin)?.[1] ?? "0 0 64 64";
  const yollar = [...metin.matchAll(/<path[^>]*\sd="([^"]+)"/g)].map((m) => m[1]);
  if (!yollar.length) throw new Error(`${dosya}: yol bulunamadı`);
  // Çift-tek dolgu kuralı (içi oyuk işaretler) tuvalde de aynen uygulanır.
  sancak[dosya.slice(7, -4)] = { kutu: kutu.split(/\s+/).map(Number), d: yollar.join(""), ...(/fill-rule="evenodd"/.test(metin) ? { cift: true } : {}) };
}

// ---------------------------------------------------------------- veri dosyası
const ATILAN = ["zemin", "kiyi", "suCizgileri", "dalgalar", "rumbalar", "noktalar", "bogazlar", "goller", "golIc", "nehirler", "akarsular", "damgalar"];
const sanat = Object.fromEntries(Object.entries(H.sanat).filter(([k]) => !ATILAN.includes(k)));
// Kara süsleri çalışma anında çizilir (yerleri ve resimleri veride kalır); dağ ve orman damgaları döşemededir.
sanat.damgalar = { kara: H.sanat.damgalar?.kara ?? [] };
sanat.susResimleri = { ...sanat.susResimleri, damga: Object.fromEntries(sanat.damgalar.kara.map((d) => [d.r, H.sanat.susResimleri.damga[d.r]])) };
const cikti = {
  ...H,
  surum: 4,
  sanat,
  tuval: {
    sayfa: SAYFA,
    masa: MASA,
    doseme: { boy: DOSEME, klasor: "varlik/harita/doseme", seviyeler },
    onizleme: "varlik/harita/onizleme.webp",
    zemin: { dosya: z.dosya, kucuk: z.kucuk },
    atlas,
    yazi: olcum.yazi,
    sancak,
    engeller: [], // zeminde süs yok: yazının kaçacağı pişmiş kutu da yok
    // Döşemelerin hangi harita verisinden piştiği: veri yeniden üretilip pişirme unutulursa test bunu yakalar.
    pisirme: { harita: createHash("sha256").update(readFileSync(join(OYUN, "veri/harita-v3.json"))).digest("hex") },
  },
};
const metin = JSON.stringify(cikti);
writeFileSync(join(OYUN, "veri/harita-tuval.json"), metin + "\n");
console.log(`veri/harita-tuval.json: ${Math.round(metin.length / 1024)} KB (harita-v3.json ${Math.round(JSON.stringify(H).length / 1024)} KB); döşemeler ${Math.round(toplamKB)} KB; ${olcum.harfSayisi} harf ölçüldü`);
if (hatalar.length) console.warn("sayfa hataları:", hatalar);
await tarayici.close();
sunucu.close();
