// FETRET harita pişirme betiği: tuval haritasının (arayuz/harita-tuval.js) önceden üretilmiş ölçüleri ve veri dosyası.
// Arazi (dağ, orman, bozkır, göl, nehir, deniz derinliği) burada çizilmez: gerçek yükseklik ve örtü verisinden
// scripts/fetret-arazi-uret.py boyar (varlik/harita/doseme, kabartma, renk, deniz, yukseklik, kiyi, onizleme).
// Bu betik haritanın SVG sürümünü (arayuz/harita-v3.js, ?harita=v3) başsız Chromium'da açıp şunları üretir:
//   varlik/harita/isaret.webp      şehir vinyetleri ve sur simgeleri (işaret atlası)
//   veri/harita-tuval.json         oyun alanları (il, ülke, sınır, bant…) + döşeme dizini + işaret atlası + yazı ölçüleri
//                                  + sancak yolları
// Yazı ölçüleri (harf ilerleme genişlikleri) burada ölçülür: çalışma anında getBBox / measureText çağrısı yoktur.
// Statik vektör sanat (kıyı, su çizgileri, nehir… ~390 KB) veri dosyasına girmez.
// Kullanım: node scripts/fetret-harita-pisir.mjs [--serve public] [--kalite 0.8]
import { createHash } from "node:crypto";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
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
const MASA = "#14263a"; // sayfanın dışı (harita-tuval.css .harita-tuval zemini ve arazi betiğinin karartmasıyla aynı)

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
    parca[`kale-${n}`] = {
      kutu: sem.getAttribute("viewBox"),
      ic: sem.innerHTML,
      stil: sem.getAttribute("style") ?? "",
      oz: Object.fromEntries([...sem.attributes].filter((a) => !["id", "viewBox"].includes(a.name)).map((a) => [a.name, a.value])),
    };
  }
  const murekkep = getComputedStyle(svg.querySelector(".h3-isaret")).color;
  return { yazi, yuklu, parca, murekkep, harfSayisi: harfler.length, il: Object.keys(H.iller).length };
}, H);
if (!olcum.yuklu.harita) throw new Error("Fetret Harita yazı tipi yüklenmedi: ölçüler güvenilmez");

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
// ---------------------------------------------------------------- arazi döşemeleri (scripts/fetret-arazi-uret.py boyar)
const DUZLER = [1, 2]; // düz harita (2D yedek): doğal renkli kabartma, piksel / harita birimi
const KABARTMALAR = [1, 2, 4]; // WebGL haritası: gri ışık döşemeleri
const seviyeler = (olcekler, klasor) =>
  olcekler.map((olc, duzey) => {
    const [sutun, satir] = [Math.ceil((SAYFA[2] * olc) / DOSEME), Math.ceil((SAYFA[3] * olc) / DOSEME)];
    const n = readdirSync(join(OYUN, klasor, String(duzey))).filter((d) => d.endsWith(".webp")).length;
    if (n !== sutun * satir) throw new Error(`${klasor}/${duzey}: ${n} döşeme var, ${sutun * satir} olmalı (scripts/fetret-arazi-uret.py)`);
    return { olc, sutun, satir };
  });
const DOSEME_KLASOR = "varlik/harita/doseme";
const KABARTMA_KLASOR = "varlik/harita/kabartma";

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
    doseme: { boy: DOSEME, klasor: DOSEME_KLASOR, seviyeler: seviyeler(DUZLER, DOSEME_KLASOR) },
    onizleme: "varlik/harita/onizleme.webp",
    // Ülkelerin çerçeve dışında kalan devamı: geniş bölmede harita çerçevede kesilmez, masaya sönerek biter.
    dis: JSON.parse(readFileSync(join(OYUN, "veri/harita-kabartma.json"), "utf8")).dis,
    // Kabartma haritası (WebGL; arayuz/kabartma/): ışık döşemeleri, renk, deniz, yükseklik, kıyı uzaklığı ve vektör veri.
    kabartma: {
      veri: "veri/harita-kabartma.json",
      klasor: KABARTMA_KLASOR,
      boy: DOSEME,
      seviyeler: seviyeler(KABARTMALAR, KABARTMA_KLASOR),
      renk: "varlik/harita/renk.webp",
      deniz: "varlik/harita/deniz.webp",
      yukseklik: "varlik/harita/yukseklik.webp",
      kiyi: "varlik/harita/kiyi.webp",
    },
    atlas,
    yazi: olcum.yazi,
    sancak,
    engeller: [], // zeminde süs yok: yazının kaçacağı pişmiş kutu da yok
    // Döşemelerin hangi harita verisinden piştiği: veri yeniden üretilip pişirme unutulursa test bunu yakalar.
    pisirme: {
      harita: createHash("sha256")
        .update(readFileSync(join(OYUN, "veri/harita-v3.json")))
        .digest("hex"),
    },
  },
};
const metin = JSON.stringify(cikti);
writeFileSync(join(OYUN, "veri/harita-tuval.json"), metin + "\n");
console.log(`veri/harita-tuval.json: ${Math.round(metin.length / 1024)} KB (harita-v3.json ${Math.round(JSON.stringify(H).length / 1024)} KB); ${olcum.harfSayisi} harf ölçüldü`);
if (hatalar.length) console.warn("sayfa hataları:", hatalar);
await tarayici.close();
sunucu.close();
