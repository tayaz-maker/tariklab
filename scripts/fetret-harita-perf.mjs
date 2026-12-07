// FETRET harita performans testi (sürüm 2, Faz 0 ve Faz 1 kapısı).
// Yeni arayüzde (arayuz/v2) haritayı orta düzey telefon koşulunda ölçer: 390x844 dokunmatik, işlemci 4 kat yavaş.
// Ölçülenler: teker, çimdik ve kaydırma boyunca kare süresi (p50, p95, en uzun), hareket ve bırakıştan sonraki 800 ms
// içindeki 50 ms üstü uzun görevler, ilk boyama (yavaş 4G, gzip) ve JS yığını. --iz verilirse hareket penceresinin
// Chrome izi alınır ve ana iş parçacığı süreleri olay adına göre toplanır (gerçek nedeni görmek için).
// Kullanım: node scripts/fetret-harita-perf.mjs [--serve public] [--cikti <dosya.json>] [--iz] [--kapi] [--sorgu "harita=v2"]
// --kapi: hedefler tutmazsa çıkış kodu 1 (kare p95 ≤ 20 ms, uzun görev 0, ilk boyama ≤ 2000 ms).
import { mkdirSync, readFileSync, writeFileSync, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { dirname, extname, join, normalize, resolve } from "node:path";
import { gzipSync } from "node:zlib";
import { chromium } from "playwright";

const arg = (ad, varsayilan) => {
  const i = process.argv.indexOf(`--${ad}`);
  return i > 0 ? process.argv[i + 1] : varsayilan;
};
const kok = resolve(arg("serve", "public"));
const cikti = arg("cikti", null);
const IZ = process.argv.includes("--iz");
const KAPI = process.argv.includes("--kapi");
const EK_SORGU = arg("sorgu", "");
const TEKRAR = Number(arg("tekrar", "3"));
export const HEDEF = { kareP95Ms: 20, uzunGorev: 0, ilkBoyamaMs: 2000 };

const TUR = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg", ".woff2": "font/woff2", ".bin": "application/octet-stream" };
const SIKISIR = new Set([".html", ".js", ".css", ".json", ".svg", ".bin"]);
/** Canlıdaki gibi metin dosyalarını gzip ile veren küçük statik sunucu. */
const sunucu = createServer((istek, yanit) => {
  const yol = normalize(decodeURIComponent(new URL(istek.url, "http://x").pathname)).replace(/^([/\\])+/, "");
  const dosya = join(kok, yol);
  if (!dosya.startsWith(kok) || !existsSync(dosya) || !statSync(dosya).isFile()) {
    yanit.writeHead(404).end();
    return;
  }
  const uz = extname(dosya);
  let govde = readFileSync(dosya);
  const baslik = { "content-type": TUR[uz] ?? "application/octet-stream", "cache-control": "no-store" };
  if (SIKISIR.has(uz)) {
    govde = gzipSync(govde);
    baslik["content-encoding"] = "gzip";
  }
  yanit.writeHead(200, baslik).end(govde);
});
await new Promise((tamam) => sunucu.listen(0, "127.0.0.1", tamam));
const adres = `http://127.0.0.1:${sunucu.address().port}/games/fetret/arayuz/v2/index.html?sehzade=mehmed&mod=esnek&zorluk=sehzade&tohum=perf${EK_SORGU ? `&${EK_SORGU}` : ""}`;

const tarayici = await chromium.launch({ headless: true, executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined, args: ["--no-sandbox", "--enable-precise-memory-info"] });

const yuzdelik = (l, p) => {
  if (!l.length) return 0;
  const s = [...l].sort((a, b) => a - b);
  return s[Math.min(s.length - 1, Math.ceil((p / 100) * s.length) - 1)];
};
const ortanca = (l) => yuzdelik(l, 50);
const yuvarla = (x) => Math.round(x * 10) / 10;

async function ac({ yavasAg = false } = {}) {
  const baglam = await tarayici.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, locale: "tr-TR" });
  const sayfa = await baglam.newPage();
  const hatalar = [];
  sayfa.on("console", (m) => m.type() === "error" && hatalar.push(`konsol: ${m.text()}`));
  sayfa.on("pageerror", (h) => hatalar.push(`sayfa: ${h.message}`));
  const cdp = await baglam.newCDPSession(sayfa);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  if (yavasAg) {
    await cdp.send("Network.enable");
    // Yavaş 4G: 1,6 Mbps iniş, 750 kbps çıkış, 150 ms gecikme.
    await cdp.send("Network.emulateNetworkConditions", { offline: false, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8, latency: 150 });
  }
  await sayfa.addInitScript(() => {
    window.__uzun = [];
    try {
      new PerformanceObserver((l) => {
        for (const g of l.getEntries()) window.__uzun.push({ t: g.startTime, sure: g.duration });
      }).observe({ entryTypes: ["longtask"] });
    } catch {
      // longtask gözlemi desteklenmiyorsa ölçüm onsuz sürer.
    }
  });
  const t0 = Date.now();
  await sayfa.goto(adres, { waitUntil: "commit" });
  await sayfa.waitForSelector('[data-is="harita"][data-hazir="1"]', { timeout: 60000 });
  const haritaHazirMs = Date.now() - t0;
  const boyama = await sayfa.evaluate(() => {
    const fcp = performance.getEntriesByType("paint").find((p) => p.name === "first-contentful-paint");
    return fcp ? fcp.startTime : null;
  });
  return { baglam, sayfa, cdp, hatalar, haritaHazirMs, ilkBoyamaMs: boyama };
}

async function pencereyiKapat(sayfa) {
  const kapat = sayfa.getByRole("button", { name: /haritaya bak/i });
  if (await kapat.count()) await kapat.first().click();
  await sayfa.evaluate(() => document.fonts.ready);
  await sayfa.waitForTimeout(1200);
}

/** Hareket boyunca kare sürelerini toplar; hareket bittikten sonra 800 ms daha uzun görev bekler. */
async function olc(sayfa, hareket) {
  await sayfa.evaluate(() => {
    window.__kare = [];
    window.__uzun.length = 0;
    window.__olc = true;
    let son = performance.now();
    const dongu = (t) => {
      window.__kare.push(t - son);
      son = t;
      if (window.__olc) requestAnimationFrame(dongu);
    };
    requestAnimationFrame(dongu);
  });
  await hareket();
  await sayfa.waitForTimeout(800);
  return sayfa.evaluate(() => {
    window.__olc = false;
    return { kareler: window.__kare.slice(2), uzun: window.__uzun.filter((g) => g.sure > 50).map((g) => Math.round(g.sure)) };
  });
}

async function merkez(sayfa) {
  const kutu = await sayfa.locator('[data-is="harita-kap"]').boundingBox();
  return { x: kutu.x + kutu.width / 2, y: kutu.y + kutu.height / 2, w: kutu.width, h: kutu.height };
}

const hareketler = {
  /** Teker: 12 adım yakınlaş, 12 adım uzaklaş; karede bir olay. */
  teker: async (sayfa, cdp) => {
    const m = await merkez(sayfa);
    for (const yon of [-1, 1])
      for (let i = 0; i < 12; i++) {
        await cdp.send("Input.dispatchMouseEvent", { type: "mouseWheel", x: m.x, y: m.y, deltaX: 0, deltaY: yon * 120, pointerType: "mouse" });
        await sayfa.waitForTimeout(40);
      }
  },
  /** Çimdik: iki parmak açılır (yakınlaş), bırakılır, kapanır (uzaklaş). */
  cimdik: async (sayfa, cdp) => {
    const m = await merkez(sayfa);
    const parmak = (d) => [
      { x: m.x - d, y: m.y, id: 1 },
      { x: m.x + d, y: m.y, id: 2 },
    ];
    for (const [a, b] of [
      [30, 150],
      [150, 30],
    ]) {
      await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: parmak(a) });
      for (let i = 1; i <= 24; i++) {
        await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: parmak(a + ((b - a) * i) / 24) });
        await sayfa.waitForTimeout(16);
      }
      await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
      await sayfa.waitForTimeout(500);
    }
  },
  /** Kaydırma: yakınlaşmış haritada tek parmakla sürükleme. */
  kaydirma: async (sayfa, cdp) => {
    const m = await merkez(sayfa);
    for (const yon of [1, -1]) {
      await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: m.x, y: m.y, id: 1 }] });
      for (let i = 1; i <= 30; i++) {
        await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: m.x + yon * i * 4, y: m.y + yon * i * 2, id: 1 }] });
        await sayfa.waitForTimeout(16);
      }
      await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
      await sayfa.waitForTimeout(300);
    }
  },
};

const sonuc = { kosul: "390x844 dokunmatik, DPR 2, işlemci 4 kat yavaş; ilk boyama yavaş 4G (1,6 Mbps, 150 ms) ve gzip ile", adres: adres.replace(/^http:\/\/[^/]+/, ""), hedef: HEDEF };
const hatalar = [];

// --- İlk boyama (yavaş ağ) ---
{
  const olcumler = [];
  for (let i = 0; i < TEKRAR; i++) {
    const o = await ac({ yavasAg: true });
    olcumler.push({ ilkBoyamaMs: o.ilkBoyamaMs, haritaHazirMs: o.haritaHazirMs });
    hatalar.push(...o.hatalar);
    await o.baglam.close();
  }
  sonuc.ilkBoyamaMs = Math.round(ortanca(olcumler.map((x) => x.ilkBoyamaMs ?? 0)));
  sonuc.haritaHazirMs = Math.round(ortanca(olcumler.map((x) => x.haritaHazirMs)));
}

// --- Hareket ---
for (const [ad, hareket] of Object.entries(hareketler)) {
  const l = [];
  for (let i = 0; i < TEKRAR; i++) {
    const o = await ac();
    await pencereyiKapat(o.sayfa);
    if (ad === "kaydirma") {
      await o.sayfa.locator('[data-is="yakinlas"]').click();
      await o.sayfa.locator('[data-is="yakinlas"]').click();
      await o.sayfa.waitForTimeout(600);
    }
    const r = await olc(o.sayfa, () => hareket(o.sayfa, o.cdp));
    l.push({ p50: yuzdelik(r.kareler, 50), p95: yuzdelik(r.kareler, 95), enUzun: Math.max(0, ...r.kareler), uzun: r.uzun });
    if (i === 0 && ad === "teker") {
      sonuc.bellekMB = yuvarla((await o.sayfa.evaluate(() => performance.memory?.usedJSHeapSize ?? 0)) / 1048576);
      sonuc.domOgesi = await o.sayfa.evaluate(() => document.querySelectorAll('[data-is="harita"] *').length);
    }
    hatalar.push(...o.hatalar);
    await o.baglam.close();
  }
  sonuc[ad] = {
    kareP50Ms: yuvarla(ortanca(l.map((x) => x.p50))),
    kareP95Ms: yuvarla(ortanca(l.map((x) => x.p95))),
    enUzunKareMs: yuvarla(ortanca(l.map((x) => x.enUzun))),
    uzunGorevSayisi: Math.round(ortanca(l.map((x) => x.uzun.length))),
    enUzunGorevMs: Math.round(ortanca(l.map((x) => Math.max(0, ...x.uzun)))),
  };
}

// --- İz: teker hareketinde ana iş parçacığı süreleri olay adına göre ---
if (IZ) {
  const o = await ac();
  await pencereyiKapat(o.sayfa);
  const olaylar = [];
  o.cdp.on("Tracing.dataCollected", (v) => olaylar.push(...v.value));
  await o.cdp.send("Tracing.start", { transferMode: "ReportEvents", traceConfig: { includedCategories: ["devtools.timeline", "disabled-by-default-devtools.timeline"] } });
  await hareketler.teker(o.sayfa, o.cdp);
  await o.sayfa.waitForTimeout(800);
  const bitti = new Promise((tamam) => o.cdp.once("Tracing.tracingComplete", tamam));
  await o.cdp.send("Tracing.end");
  await bitti;
  const toplam = {};
  for (const e of olaylar) {
    if (e.ph !== "X" || !e.dur) continue;
    if (!["Layout", "UpdateLayoutTree", "RecalculateStyles", "Paint", "PrePaint", "Layerize", "Commit", "FunctionCall", "EvaluateScript", "RasterTask", "CompositeLayers", "HitTest", "ParseHTML", "EventDispatch", "FireAnimationFrame", "TimerFire", "MinorGC", "MajorGC", "Decode Image", "ImageDecodeTask"].includes(e.name)) continue;
    const k = (toplam[e.name] ??= { ms: 0, adet: 0, enUzunMs: 0 });
    k.ms += e.dur / 1000;
    k.adet++;
    k.enUzunMs = Math.max(k.enUzunMs, e.dur / 1000);
  }
  sonuc.iz = Object.fromEntries(
    Object.entries(toplam)
      .sort((a, b) => b[1].ms - a[1].ms)
      .map(([ad, v]) => [ad, { ms: Math.round(v.ms), adet: v.adet, enUzunMs: Math.round(v.enUzunMs) }]),
  );
  await o.baglam.close();
}

sonuc.hatalar = [...new Set(hatalar)];
const kusur = [];
for (const ad of Object.keys(hareketler)) {
  if (sonuc[ad].kareP95Ms > HEDEF.kareP95Ms) kusur.push(`${ad}: kare p95 ${sonuc[ad].kareP95Ms} ms > ${HEDEF.kareP95Ms}`);
  if (sonuc[ad].uzunGorevSayisi > HEDEF.uzunGorev) kusur.push(`${ad}: ${sonuc[ad].uzunGorevSayisi} uzun görev (en uzun ${sonuc[ad].enUzunGorevMs} ms)`);
}
if (sonuc.ilkBoyamaMs > HEDEF.ilkBoyamaMs) kusur.push(`ilk boyama ${sonuc.ilkBoyamaMs} ms > ${HEDEF.ilkBoyamaMs}`);
if (sonuc.hatalar.length) kusur.push(`konsol hatası: ${sonuc.hatalar.length}`);
sonuc.kusurlar = kusur;
console.log(JSON.stringify(sonuc, null, 1));
if (cikti) {
  mkdirSync(dirname(resolve(cikti)), { recursive: true });
  writeFileSync(resolve(cikti), JSON.stringify(sonuc, null, 1) + "\n");
}
await tarayici.close();
sunucu.close();
if (KAPI && kusur.length) {
  console.error("PERFORMANS KAPISI TUTMADI:\n- " + kusur.join("\n- "));
  process.exit(1);
}
