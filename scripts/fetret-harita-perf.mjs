// FETRET harita performans testi (sürüm 2, Faz 0 ve Faz 1 kapısı).
// Yeni arayüzde (arayuz/v2) haritayı orta düzey telefon koşulunda ölçer: 390x844 dokunmatik, işlemci 4 kat yavaş.
// Ölçülenler: teker, çimdik ve kaydırma boyunca kare süresi (p50, p95, en uzun), hareket ve bırakıştan sonraki 800 ms
// içindeki 50 ms üstü uzun görevler, ilk boyama (yavaş 4G, gzip) ve JS yığını. --iz verilirse hareket penceresinin
// Chrome izi alınır ve ana iş parçacığı süreleri olay adına göre toplanır (gerçek nedeni görmek için).
// Kullanım: node scripts/fetret-harita-perf.mjs [--serve public] [--cikti <dosya.json>] [--iz] [--kapi] [--tani] [--sorgu "harita=v2"]
// --kapi: hedefler tutmazsa çıkış kodu 1 (kare p95 ≤ 20 ms, uzun görev 0, ilk boyama ≤ 2000 ms, harita DOM öğesi ≤ 232).
// Hareket ölçümleri --tekrar (3) kez yapılır; raporda ortanca, kapıda en kötü tekrar: tek bir uzun görev kapıyı kırar.
// Geliştirme: --yalniz teker,cimdik (alt küme), --tani / --tani-hepsi (tuval haritasının kare tanısı), --profil [hareket].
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
const PROFIL = process.argv.includes("--profil") ? (/^(teker|cimdik|kaydirma)$/.test(arg("profil", "")) ? arg("profil", "") : true) : null; // JS işlev profili
const TANI = process.argv.includes("--tani"); // tuval haritasının kare tanısı: uzun görevlerin hangi işten geldiği
const EK_SORGU = arg("sorgu", "");
const TEKRAR = Number(arg("tekrar", "3"));
const YALNIZ = arg("yalniz", "") ? arg("yalniz", "").split(",") : null; // geliştirme: yalnız bu ölçümler (ilk,teker,cimdik,kaydirma)
// DOM: sürüm 1'in SVG haritası 2329 öğeydi; hedef en az 10 kat azı.
export const HEDEF = { kareP95Ms: 20, uzunGorev: 0, ilkBoyamaMs: 2000, domOgesi: 232 };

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
  if (TANI) {
    await sayfa.addInitScript((hepsi) => {
      window.__htTani = [];
      window.__htTaniHepsi = hepsi;
      // Uzun kareler (long-animation-frame): hangi betik, hangi işlev, ne kadar biçem ve yerleşim. Harita dışı işleri de gösterir.
      window.__uzunKare = [];
      try {
        new PerformanceObserver((l) => {
          for (const g of l.getEntries())
            window.__uzunKare.push({
              t: Math.round(g.startTime),
              sure: Math.round(g.duration),
              engel: Math.round(g.blockingDuration),
              cizim: g.renderStart ? Math.round(g.startTime + g.duration - g.renderStart) : 0,
              bicem: g.styleAndLayoutStart ? Math.round(g.startTime + g.duration - g.styleAndLayoutStart) : 0,
              betikler: g.scripts.map((b) => `${Math.round(b.duration)} ms ${b.invokerType} ${b.invoker} ${b.sourceFunctionName || ""} ${(b.sourceURL || "").split("/").pop()}${b.forcedStyleAndLayoutDuration ? ` (zorunlu yerleşim ${Math.round(b.forcedStyleAndLayoutDuration)} ms)` : ""}`),
            });
        }).observe({ type: "long-animation-frame", buffered: true });
      } catch {
        // long-animation-frame desteklenmiyorsa tanı onsuz sürer.
      }
    }, process.argv.includes("--tani-hepsi"));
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
    if (window.__htTani) window.__htTani.length = 0;
    if (window.__uzunKare) window.__uzunKare.length = 0;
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
    const uzunlar = window.__uzun.filter((g) => g.sure > 50);
    // Tanı: her uzun görevin içine düşen harita karesi (varsa) ve en pahalı 6 kare.
    const tani = window.__htTani
      ? {
          uzunGorevler: uzunlar.map((g) => ({ t: Math.round(g.t), sure: Math.round(g.sure), kareler: window.__htTani.filter((k) => k.t >= g.t - 20 && k.t <= g.t + g.sure + 5), uzunKareler: (window.__uzunKare ?? []).filter((k) => k.t <= g.t + g.sure && k.t + k.sure >= g.t) })),
          enPahali: [...window.__htTani].sort((a, b) => b.kareMs - a.kareMs).slice(0, 6),
          kareSayisi: window.__htTani.length,
          hepsi: window.__htTaniHepsi ? window.__htTani.map((k) => [k.t, k.kareMs, k.birim, k.hareketli ? 1 : 0, k.isler.map((i) => `${i[0]} ${i[1].slice(0, 28)}`).join(" | ")]) : undefined,
        }
      : null;
    return { kareler: window.__kare.slice(2), uzun: uzunlar.map((g) => Math.round(g.sure)), tani };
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

const sonuc = { kosul: "390x844 dokunmatik, DPR 2, işlemci 4 kat yavaş; ilk boyama yavaş 4G (1,6 Mbps, 150 ms) ve gzip ile", adres: adres.replace(/^http:\/\/[^/]+/, ""), hedef: HEDEF, tekrar: TEKRAR };
const hatalar = [];

// --- İlk boyama (yavaş ağ) ---
if (!YALNIZ || YALNIZ.includes("ilk")) {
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
  if (YALNIZ && !YALNIZ.includes(ad)) continue;
  const l = [];
  for (let i = 0; i < TEKRAR; i++) {
    const o = await ac();
    await pencereyiKapat(o.sayfa);
    if (ad === "kaydirma") {
      await o.sayfa.locator('[data-is="yakinlas"]').dispatchEvent("click"); // telefonda düğme gizli: işleyicisi çağrılır
      await o.sayfa.locator('[data-is="yakinlas"]').dispatchEvent("click"); // telefonda düğme gizli: işleyicisi çağrılır
      await o.sayfa.waitForTimeout(600);
    }
    const r = await olc(o.sayfa, () => hareket(o.sayfa, o.cdp));
    l.push({ p50: yuzdelik(r.kareler, 50), p95: yuzdelik(r.kareler, 95), enUzun: Math.max(0, ...r.kareler), uzun: r.uzun });
    // Tanı ilk tekrardan ve uzun görev çıkan her tekrardan saklanır (seyrek çıkan uzun görev kaçmasın).
    if (r.tani && (i === 0 || r.uzun.length)) ((sonuc.tani ??= {})[ad] ??= []).push({ tekrar: i + 1, ...r.tani });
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
    // Kapı ortancaya değil en kötü tekrara bakar: "uzun görev yok" üç koşunun üçünde de tutmalı.
    enKotu: {
      kareP95Ms: yuvarla(Math.max(...l.map((x) => x.p95))),
      uzunGorevSayisi: l.reduce((t, x) => t + x.uzun.length, 0),
      enUzunGorevMs: Math.round(Math.max(0, ...l.flatMap((x) => x.uzun))),
    },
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

// --- Profil: hareket boyunca JS işlev süreleri (kendi süresi; yerel tuval çağrıları çağıran işleve yazılır) ---
if (PROFIL) {
  const o = await ac();
  await pencereyiKapat(o.sayfa);
  await o.cdp.send("Profiler.enable");
  await o.cdp.send("Profiler.setSamplingInterval", { interval: 200 });
  await o.cdp.send("Profiler.start");
  await hareketler[PROFIL === true ? "teker" : PROFIL](o.sayfa, o.cdp);
  await o.sayfa.waitForTimeout(800);
  const { profile } = await o.cdp.send("Profiler.stop");
  const kendi = new Map();
  const dt = profile.timeDeltas;
  const dugum = new Map(profile.nodes.map((n) => [n.id, n]));
  profile.samples.forEach((id, i) => {
    const n = dugum.get(id);
    const ad = `${n.callFrame.functionName || "(adsız)"} ${n.callFrame.url.split("/").pop()}:${n.callFrame.lineNumber + 1}`;
    kendi.set(ad, (kendi.get(ad) ?? 0) + (dt[i] ?? 0) / 1000);
  });
  sonuc.profil = [...kendi].sort((a, b) => b[1] - a[1]).slice(0, 40).map(([ad, ms]) => `${Math.round(ms)} ms  ${ad}`);
  await o.baglam.close();
}

sonuc.hatalar = [...new Set(hatalar)];
const kusur = [];
for (const ad of Object.keys(hareketler)) {
  if (!sonuc[ad]) continue;
  const k = sonuc[ad].enKotu;
  if (k.kareP95Ms > HEDEF.kareP95Ms) kusur.push(`${ad}: kare p95 ${k.kareP95Ms} ms > ${HEDEF.kareP95Ms} (en kötü tekrar)`);
  if (k.uzunGorevSayisi > HEDEF.uzunGorev) kusur.push(`${ad}: ${TEKRAR} tekrarda ${k.uzunGorevSayisi} uzun görev (en uzun ${k.enUzunGorevMs} ms)`);
}
if (sonuc.ilkBoyamaMs > HEDEF.ilkBoyamaMs) kusur.push(`ilk boyama ${sonuc.ilkBoyamaMs} ms > ${HEDEF.ilkBoyamaMs}`);
if (sonuc.domOgesi > HEDEF.domOgesi) kusur.push(`harita DOM öğesi ${sonuc.domOgesi} > ${HEDEF.domOgesi}`);
if (YALNIZ && KAPI) kusur.push("--yalniz ile kapı ölçülmez (eksik ölçüm)");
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
