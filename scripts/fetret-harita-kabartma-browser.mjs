// FETRET kabartma haritası (WebGL) tarayıcı testi. Ekran kartı olmayan makinede de koşar: `?harita=gl` haritayı yazılımla
// çizen tarayıcıda açar (SwiftShader, llvmpipe).
// Kullanım: node scripts/fetret-harita-kabartma-browser.mjs [--serve public] [--shots <klasör>]
//   1) açılış: kabartma çizilir, WebGL hatası ve konsol hatası yok; bayraksız ziyarette yazılımla çizen tarayıcı düz haritada kalır
//   2) yerleşim: uzak, orta, yakın görünümde yazılar birbirine, işaretlere, sayfadaki kutulara değmez; ülke adları kendi
//      toprağında; piksel renkleri sahibini söyler (Süleyman kızıl, Mehmed mavi, İsa safran)
//   3) etkileşim: tıklama ilini seçer, kalkana tıklama ordunun ilini seçer; tekerlek farenin altındaki yeri sabit tutar;
//      sürükleme, çift dokunma, çimdik; klavye odağı
//   4) durum: kuşatma, yürüyüş, isyan ve kış ekrana gelir; beş kip
//   5) görünüm ayarları: eğim, maket, kabartma kapanıp açılır, saklanır; ekran kartı bağlamı yitince düz haritaya düşer ve döner
//   6) akıcılık: son karelerde çizilmiş bir dokuya yeniden yazılmaz (yakınlaşma, kip, kuşatma ve durum değişirken de)
import assert from "node:assert/strict";
import { mkdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { chromium } from "playwright";
import { kipSec } from "./fetret-sekme-yardimci.mjs";
import { createStaticGameServer } from "./static-game-server.mjs";

const arg = (ad, varsayilan) => {
  const i = process.argv.indexOf(`--${ad}`);
  return i > 0 ? process.argv[i + 1] : varsayilan;
};
const kok = resolve(arg("serve", "public"));
const cikti = resolve(arg("shots", resolve(process.env.RUNNER_TEMP || "work", "screenshots", "fetret", "harita-kabartma")));
mkdirSync(cikti, { recursive: true });
const HT = JSON.parse(readFileSync(join(kok, "games/fetret/veri/harita-tuval.json"), "utf8"));
/** İlin yazı noktası: ilin içinde, şehir işaretinden uzak bir yer. */
const ilNoktasi = (id) => HT.iller[id].etiket;
const sunucu = createStaticGameServer(kok);
await new Promise((tamam) => sunucu.listen(0, "127.0.0.1", tamam));
const tarayici = await chromium.launch({
  headless: true,
  executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined,
  args: ["--no-sandbox", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"],
});

const sahne = (p) => p.evaluate(() => document.querySelector(".harita-tuval").__sahne());
const git = (p, x, y, w) => p.evaluate((v) => document.querySelector(".harita-tuval").__git(v), { x, y, w });
/** Bekleyen döşeme, geçiş ve hareket bitene kadar bekler. */
async function durul(p) {
  await p.waitForTimeout(250);
  await p.waitForFunction(
    () => {
      const s = document.querySelector(".harita-tuval").__sahne();
      return s.bosta && s.cizim !== "bekle" && (!s.kabartma || (!s.kabartma.doseme.eksik && !s.kabartma.doseme.inen && s.kabartma.tabelalar.every((t) => t.alfa === 1) && s.kabartma.adlar.every((a) => a.gor === 0 || a.gor === 1)));
    },
    null,
    { timeout: 60000, polling: 200 },
  );
}
/**
 * Ekran kartı bir dokuyu okurken o dokuya yazılırsa sürücü önceki karelerin bitmesini bekler: telefonda her yeni yazıda
 * kare kaçıyordu. Bekçi, çizimde gerçekten okunan dokuları izler; son üç karede okunmuş dokuya yazan çağrıyı kaydeder.
 */
function dokuBekcisi() {
  const G = WebGL2RenderingContext.prototype;
  window.__bekleten = [];
  let [kare, birim, program] = [0, G.TEXTURE0, null];
  const bagli = new Map(); // doku birimi → doku
  const okundu = new WeakMap(); // doku → son okunduğu kare
  const yerler = new WeakMap(); // değişken yeri → [program, ad]
  const okuyucular = new WeakMap(); // program → Map(okuyucu değişkenin adı → doku birimi)
  const sar = (ad, once, sonra) => {
    const f = G[ad];
    G[ad] = function (...a) {
      once?.(...a);
      const r = f.apply(this, a);
      sonra?.(r, ...a);
      return r;
    };
  };
  sar("activeTexture", (b) => (birim = b));
  sar("bindTexture", (_tur, t) => bagli.set(birim, t));
  sar("useProgram", (p) => (program = p));
  sar("getActiveUniform", null, (r, p) => {
    if (!okuyucular.has(p)) okuyucular.set(p, new Map());
    if (r?.type === G.SAMPLER_2D) okuyucular.get(p).set(r.name, 0);
  });
  sar("getUniformLocation", null, (yer, p, ad) => yer && yerler.set(yer, [p, ad]));
  sar("uniform1i", (yer, deger) => {
    const [p, ad] = yerler.get(yer) ?? [];
    if (okuyucular.get(p)?.has(ad)) okuyucular.get(p).set(ad, deger);
  });
  for (const ad of ["drawElements", "drawArrays", "drawArraysInstanced"])
    sar(ad, () => {
      for (const n of okuyucular.get(program)?.values() ?? []) if (bagli.get(G.TEXTURE0 + n)) okundu.set(bagli.get(G.TEXTURE0 + n), kare);
    });
  for (const ad of ["texImage2D", "texSubImage2D"])
    sar(ad, () => {
      const t = bagli.get(birim);
      if (t && kare - (okundu.get(t) ?? -9) < 3) window.__bekleten.push(`${ad} (kare ${kare})`);
    });
  const say = () => {
    kare++;
    requestAnimationFrame(say);
  };
  requestAnimationFrame(say);
}
async function ac(genislik, yukseklik, dokunmatik, { sorgu = "harita=gl", dil = "tr", gorunum = { su: false } } = {}) {
  const baglam = await tarayici.newContext({ viewport: { width: genislik, height: yukseklik }, deviceScaleFactor: dokunmatik ? 2 : 1, hasTouch: dokunmatik, isMobile: dokunmatik, locale: "tr-TR" });
  await baglam.addInitScript((g) => {
    if (!localStorage.getItem("fetret.harita.gorunum")) localStorage.setItem("fetret.harita.gorunum", JSON.stringify(g));
  }, gorunum);
  await baglam.addInitScript(dokuBekcisi);
  const p = await baglam.newPage();
  const hatalar = [];
  p.on("console", (m) => m.type() === "error" && hatalar.push(`konsol: ${m.text()}`));
  p.on("pageerror", (h) => hatalar.push(`sayfa: ${h.message}`));
  p.on("response", (y) => y.status() >= 400 && hatalar.push(`yanıt ${y.status()}: ${y.url()}`));
  await p.goto(`http://127.0.0.1:${sunucu.address().port}/games/fetret/arayuz/v2/index.html?sehzade=mehmed&mod=esnek&zorluk=sehzade&tohum=kabartma&dil=${dil}&${sorgu}`, { waitUntil: "load" });
  await p.waitForSelector('[data-is="harita"][data-hazir="1"]', { timeout: 60000 });
  const kapat = p.getByRole("button", { name: /haritaya bak|look at the map|spójrz na mapę/i });
  await p.waitForFunction(() => ["kabartma", "duz"].includes(document.querySelector(".harita-tuval")?.dataset.cizim), null, { timeout: 90000 });
  await durul(p);
  // The first decision can arrive while the relief shaders are compiling.
  // Never sample the parchment in place of the map.
  if (await kapat.first().isVisible()) {
    await kapat.first().click();
    await kapat.first().waitFor({ state: "hidden" });
    await durul(p);
  }
  return { baglam, p, hatalar };
}
const biner = (a, b, pay) => a[0] < b[2] - pay && a[2] > b[0] + pay && a[1] < b[3] - pay && a[3] > b[1] + pay;
/** Görünen yazılar birbirine, ordu ve kuşatma işaretlerine ve sayfadaki kutulara binmez. */
function yerlesimDenetle(s, ad) {
  const yazilar = s.kabartma.tabelalar.filter((t) => !t.sabit);
  const isaret = s.kabartma.tabelalar.filter((t) => t.sabit && ["ordu", "kusatma", "ahit"].includes(t.tur));
  const kutular = s.engeller.map((e) => [e.l, e.t, e.r, e.b]);
  for (const [i, a] of yazilar.entries()) {
    for (const b of yazilar.slice(i + 1)) assert.ok(!biner(a.kutu, b.kutu, 1.6), `${ad}: "${a.metin}" ile "${b.metin}" üst üste`);
    for (const b of isaret) assert.ok(!biner(a.kutu, b.kutu, 1.6), `${ad}: "${a.metin}" ${b.tur} işaretinin üstünde`);
    for (const b of kutular) assert.ok(!biner(a.kutu, b, 1), `${ad}: "${a.metin}" sayfadaki kutunun altında`);
  }
  // Ülke adı araziye yatar, kaçamaz: birkaç harfi (şehzadenin adında yarısı) bir kutunun altındaysa silinir, kutulardan
  // uzaksa yazılır.
  for (const a of s.kabartma.adlar) {
    const icinde = (pay) => a.ekran.filter(([x, y]) => kutular.some((k) => x > k[0] - pay && x < k[2] + pay && y > k[1] - pay && y < k[3] + pay)).length / a.ekran.length;
    if (icinde(0) > (a.tur === "guc" ? 0.5 : 0.2)) assert.equal(a.gor, 0, `${ad}: "${a.metin}" sayfadaki kutunun altından sarkıyor`);
    if (!icinde(40)) assert.equal(a.gor, 1, `${ad}: "${a.metin}" açıkta, yazılmalı`);
  }
  assert.equal(s.kabartma.hata, 0, `${ad}: WebGL hatası`);
  return yazilar;
}
/** Haritanın üstünde duran her kutu yazılara engeldir: listede olmayanın altında yazı kalır (İşaretler düğmesi unutulmuştu). */
async function engelleriDenetle(p, ad) {
  const eksik = await p.evaluate(() => {
    const harita = document.querySelector(".harita-tuval");
    const r = harita.getBoundingClientRect();
    const { engeller } = harita.__sahne();
    return [...document.querySelectorAll(".h3-gucler, .h3-not, .v2-harita-kip-ac, .v2-harita-kipler, .v2-harita-yakinlik")]
      .filter((k) => {
        const b = k.getBoundingClientRect();
        return b.width && b.height && !engeller.some((e) => Math.abs(e.l - (b.left - r.left)) < 1.5 && Math.abs(e.t - (b.top - r.top)) < 1.5 && Math.abs(e.r - (b.right - r.left)) < 1.5);
      })
      .map((k) => k.dataset.is ?? k.className);
  });
  assert.deepEqual(eksik, [], `${ad}: haritanın üstündeki kutu engel listesinde yok`);
}
/** Haritanın bir noktasının ekrandaki yeri (sayfa pikseli). */
const yeri = (p, x, y) =>
  p.evaluate(
    ([x, y]) => {
      const k = document.querySelector(".harita-tuval");
      const r = k.getBoundingClientRect();
      const [sx, sy] = k.__yer(x, y);
      return [r.left + sx, r.top + sy];
    },
    [x, y],
  );
const pikseller = async (p, noktalar) => {
  const resim = (await p.screenshot()).toString("base64");
  return p.evaluate(
    async ([resim, noktalar]) => {
      const img = new Image();
      img.src = `data:image/png;base64,${resim}`;
      await img.decode();
      const c = document.createElement("canvas").getContext("2d");
      [c.canvas.width, c.canvas.height] = [img.width, img.height];
      c.drawImage(img, 0, 0);
      const o = img.width / innerWidth;
      return noktalar.map(([x, y]) => [...c.getImageData(Math.round(x * o) - 2, Math.round(y * o) - 2, 5, 5).data].reduce((t, v, i) => ((t[i % 4] += v / 25), t), [0, 0, 0, 0]).slice(0, 3));
    },
    [resim, noktalar],
  );
};

try {
  // ---------------------------------------------------------------- masaüstü
  {
    const { baglam, p, hatalar } = await ac(1440, 900, false);
    let s = await sahne(p);
    assert.equal(s.cizim, "kabartma", `kabartma açılmadı: ${await p.evaluate(() => document.querySelector(".harita-tuval").dataset.kabartmaHata ?? "")}`);
    assert.ok(s.kabartma.adlar.filter((a) => a.tur === "guc").length >= 3 && s.kabartma.adlar.filter((a) => a.tur === "ulke").length >= 18, "güç ve ülke adları");
    assert.equal(s.kabartma.kamera.egim, 0, "tam haritada kuşbakışı");
    await git(p, 600, 450, 1200);
    await durul(p);
    s = await sahne(p);
    await engelleriDenetle(p, "masaüstü");
    const uzakta = yerlesimDenetle(s, "uzak").map((t) => t.metin);
    for (const ad of ["Edirne", "Bursa", "İstanbul"]) assert.ok(uzakta.includes(ad), `uzakta ${ad} yazmalı`);
    await p.screenshot({ path: join(cikti, "uzak-1440.png") });
    // Renk sahibini söyler: üç şehzadenin toprağında kendi tonu baskındır; Karadeniz mavidir.
    const [kizil, mavi, safran, deniz] = await pikseller(p, [await yeri(p, 385, 345), await yeri(p, 1075, 560), await yeri(p, 505, 540), await yeri(p, 800, 300)]);
    assert.ok(kizil[0] > kizil[1] * 1.7 && kizil[0] > kizil[2] * 1.7, `Rumeli kızıl olmalı: ${kizil}`);
    assert.ok(mavi[2] > mavi[0] * 1.4, `Mehmed'in toprağı mavi olmalı: ${mavi}`);
    assert.ok(safran[0] > 130 && safran[0] > safran[2] * 2 && safran[1] > safran[2] * 1.3, `İsa'nın toprağı safran olmalı: ${safran}`);
    assert.ok(deniz[2] > deniz[0] * 1.4, `Karadeniz mavi olmalı: ${deniz}`);

    // Tıklama: il seçilir, çerçevesi gelir; kalkana tıklama ordunun ilini seçer.
    await p.mouse.click(...(await yeri(p, ...ilNoktasi("ankara"))));
    await durul(p);
    s = await sahne(p);
    assert.equal(s.secili, "ankara", "tıklanan il seçilir");
    assert.ok(s.kabartma.cerceveler.some((c) => c.bolge === "ankara" && c.tur === "secili"));
    const kalkan = s.kabartma.tabelalar.filter((t) => t.tur === "ordu").sort((a, b) => a.kutu[0] - b.kutu[0])[0].kutu;
    const r = await p.locator(".harita-tuval").boundingBox();
    await p.mouse.click(r.x + (kalkan[0] + kalkan[2]) / 2, r.y + kalkan[1] + 10);
    await durul(p);
    assert.equal((await sahne(p)).secili, "edirne", "kalkana tıklayınca ordunun ili seçilir");

    // Tekerlek: farenin altındaki yer kaymaz, harita eğilir.
    // Fare olayları tam pikseldir: imleç tam piksele konur ve o pikselin altındaki yer tutulur (kesirli bırakılırsa
    // yarım piksellik fark altı kat yakınlaşınca birkaç piksele büyür ve kayma sanılır).
    const [kx, ky] = await yeri(p, 470, 400);
    const [kx1] = await yeri(p, 480, 400);
    const [, ky1] = await yeri(p, 470, 410);
    const [mx, my] = [Math.round(kx), Math.round(ky)];
    const tutulan = [470 + ((mx - kx) * 10) / (kx1 - kx), 400 + ((my - ky) * 10) / (ky1 - ky)];
    await p.mouse.move(mx, my);
    for (let i = 0; i < 9; i++) {
      await p.mouse.wheel(0, -120);
      await p.waitForTimeout(60);
    }
    await durul(p);
    s = await sahne(p);
    assert.ok(s.gorunum.olc > 2.2, `yakınlaşmalı: ${s.gorunum.olc}`);
    assert.ok(s.kabartma.kamera.egim > 0.4, "yakında eğik bakış");
    const [mx2, my2] = await yeri(p, ...tutulan);
    assert.ok(Math.hypot(mx2 - mx, my2 - my) < 3, `farenin altındaki yer kaydı: ${Math.hypot(mx2 - mx, my2 - my).toFixed(1)} px`);
    assert.ok(s.kabartma.maketler > 60, "şehir maketleri");
    yerlesimDenetle(s, "yakın");
    await p.screenshot({ path: join(cikti, "yakin-1440.png") });
    // Sürükleme: tutulan yer imleçle gider.
    await p.mouse.move(r.x + 600, r.y + 300);
    await p.mouse.down();
    await p.mouse.move(r.x + 520, r.y + 380, { steps: 4 });
    await p.waitForTimeout(200);
    await p.mouse.up();
    await durul(p);
    const [dx, dy] = (await yeri(p, 470, 400)).map((v, i) => v - [mx2, my2][i]);
    assert.ok(dx < -50 && dy > 50, `harita sürüklenmeli: ${dx.toFixed(0)}, ${dy.toFixed(0)}`);

    // Change only the fields that do not affect the flat marker signature.
    await git(p, 609, 490, 220);
    await durul(p);
    await p.evaluate(() => {
      const { A } = window.__fetretV2;
      const d = structuredClone(A.hamDurum());
      d.bolgeler.bursa.eser = { vakif: 2, han: 2 };
      d.bolgeler.bursa.yikim = 3;
      A.durumYaz(d);
    });
    await durul(p);
    const imar = (await sahne(p)).kabartma;
    for (const tur of ["cami", "medrese", "imaret", "kervansaray", "bedesten", "yanikTarla", "duman"])
      assert.ok(imar.turler.includes(tur), tur);
    assert.deepEqual(imar.yukselen, []);
    await p.waitForTimeout(450);
    assert.equal((await sahne(p)).kabartma.kare.cizim, imar.kare.cizim, "paused relief must stop drawing");
    await p.screenshot({ path: join(cikti, "imar-1440.png") });

    // Kuşatma, yürüyüş, isyan.
    await p.evaluate(() => {
      const { A } = window.__fetretV2;
      const d = structuredClone(A.hamDurum());
      d.kusatmalar.bursa = { kim: "mehmed", baslangic: d.tur, ilerleme: 1, icerde: null };
      d.bolgeler.kocaeli.asi = { ad: "Ayaklanan ahali", guc: 12 };
      d.bolgeler.ankara.sahip = "mehmed";
      d.sehzadeler.mehmed.yuruyus = { nereden: "ankara", hedef: "bursa", tip: "sefer", cikis: d.gun - 6, varis: d.gun + 6 };
      A.durumYaz(d);
    });
    await git(p, 640, 460, 420);
    await durul(p);
    s = await sahne(p);
    assert.ok(
      s.kabartma.tabelalar.some((t) => t.tur === "kusatma"),
      "kuşatma halkası",
    );
    assert.ok(
      s.kabartma.tabelalar.some((t) => t.metin === "Kocaeli" && t.ek === "Ayaklanan ahali"),
      "isyancının adı ilin altında",
    );
    assert.equal(s.canli.yuruyus.length, 1, "yürüyen ordu");
    for (const tur of ["mesale", "mancinik", "kusatmaCadiri"]) assert.ok(s.kabartma.turler.includes(tur), tur);
    yerlesimDenetle(s, "kuşatma");
    await p.screenshot({ path: join(cikti, "kusatma-1440.png") });

    // Both reduced-motion preferences must show the final state on the first update.
    for (const sistem of [false, true]) {
      await p.emulateMedia({ reducedMotion: sistem ? "reduce" : "no-preference" });
      const an = await p.evaluate(async (sistem) => {
        if (sistem) delete document.documentElement.dataset.hareket;
        else document.documentElement.dataset.hareket = "az";
        const { A } = window.__fetretV2;
        const d = structuredClone(A.hamDurum());
        d.bolgeler.bursa.sahip = sistem ? "isa" : "mehmed";
        d.bolgeler.bursa.yikim = 0;
        d.bolgeler.bursa.eser.han = sistem ? 2 : 0;
        A.durumYaz(d);
        await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        return document.querySelector(".harita-tuval").__sahne().kabartma;
      }, sistem);
      assert.deepEqual(an.fetih, []);
      assert.deepEqual(an.yukselen, []);
      assert.equal(an.turler.includes("yanikTarla"), false);
      assert.equal(an.turler.includes("bedesten"), sistem);
    }
    await p.emulateMedia({ reducedMotion: "no-preference" });
    // Kipler ve kış.
    for (const mod of ["sadakat", "gelir", "kale", "arazi", "siyasi"]) {
      await kipSec(p, mod);
      await durul(p);
      s = await sahne(p);
      assert.equal(s.mod, mod);
      yerlesimDenetle(s, mod);
    }
    const yaz = await pikseller(p, [await yeri(p, 640, 400)]);
    await p.evaluate(() => {
      const { A } = window.__fetretV2;
      const d = structuredClone(A.hamDurum());
      d.gun = 140;
      A.durumYaz(d);
    });
    await git(p, 340, 60, 420);
    await durul(p);
    await p.screenshot({ path: join(cikti, "kis-1440.png") });
    assert.ok(yaz[0].every(Number.isFinite));

    // Görünüm ayarları.
    await p.click('[data-is="harita-gorunum-ac"]');
    assert.ok(await p.locator('[data-is="harita-gorunum"]').isVisible());
    assert.ok(s.kabartma.kamera.egim > 0);
    await p.locator('[data-ayar="egim"]').uncheck();
    await durul(p);
    assert.equal((await sahne(p)).kabartma.kamera.egim, 0, "eğim kapanınca kuşbakışı");
    await p.locator('[data-ayar="kabartma"]').uncheck();
    await p.waitForFunction(() => document.querySelector(".harita-tuval").dataset.cizim === "duz" && document.querySelector(".harita-tuval").dataset.bosta === "1", null, { timeout: 60000 });
    s = await sahne(p);
    assert.ok(!s.kabartma && s.yazilar.some((y) => y.gorunur), "kabartma kapanınca düz harita çizilir");
    assert.ok(await p.locator('[data-ayar="egim"]').isDisabled(), "kabartma kapalıyken öteki ayarlar edilgen");
    assert.deepEqual(await p.evaluate(() => JSON.parse(localStorage.getItem("fetret.harita.gorunum"))), { kabartma: false, egim: false, su: false, mevsim: true, maket: true }, "ayar saklanır");
    await p.locator('[data-ayar="kabartma"]').check();
    await p.waitForFunction(() => document.querySelector(".harita-tuval").dataset.cizim === "kabartma", null, { timeout: 90000 });
    await p.keyboard.press("Escape");
    await p.mouse.click(r.x + 500, r.y + 560);
    assert.ok(!(await p.locator('[data-is="harita-gorunum"]').isVisible()), "dışına basınca kapanır");

    // Ekran kartı bağlamı yiter: düz haritaya düşer, sonra kabartma geri gelir.
    await durul(p);
    assert.deepEqual(await p.evaluate(() => window.__bekleten), [], "masaüstü: ekran kartının okuduğu dokuya yazılmamalı");
    await p.evaluate(() => {
      window.__cizimler = [];
      const k = document.querySelector(".harita-tuval");
      new MutationObserver(() => window.__cizimler.push(k.dataset.cizim)).observe(k, { attributeFilter: ["data-cizim"] });
      document.querySelector(".ht-kabartma").getContext("webgl2").getExtension("WEBGL_lose_context").loseContext();
    });
    await p.waitForFunction(() => window.__cizimler.includes("duz") && window.__cizimler.at(-1) === "kabartma", null, { timeout: 90000 });
    await durul(p);
    yerlesimDenetle(await sahne(p), "bağlam dönünce");
    assert.deepEqual(
      hatalar.filter((h) => !/CONTEXT_LOST/.test(h)),
      [],
      "masaüstü hataları",
    );
    await baglam.close();
    console.log("masaüstü: açılış, renkler, seçim, yakınlaştırma, kuşatma, kipler, ayarlar, bağlam yitimi");
  }

  // ---------------------------------------------------------------- telefon
  {
    const { baglam, p, hatalar } = await ac(390, 844, true);
    let s = await sahne(p);
    assert.equal(s.cizim, "kabartma");
    await engelleriDenetle(p, "telefon");
    yerlesimDenetle(s, "telefon açılış");
    await p.screenshot({ path: join(cikti, "acilis-390.png") });
    const r = await p.locator(".harita-tuval").boundingBox();
    // Çift dokunma dokunulan yere yakınlaştırır.
    const [ox, oy] = [r.x + 210, r.y + 330];
    const once = s.gorunum.olc;
    const nokta = await p.evaluate(([x, y]) => document.querySelector(".harita-tuval").__nokta(x, y), [210, 330]);
    await p.touchscreen.tap(ox, oy);
    await p.touchscreen.tap(ox, oy);
    await durul(p);
    s = await sahne(p);
    assert.ok(s.gorunum.olc > once * 1.8, "çift dokunma yakınlaştırır");
    const [nx, ny] = await yeri(p, ...nokta);
    assert.ok(Math.hypot(nx - ox, ny - oy) < 6, `dokunulan yer kaydı: ${Math.hypot(nx - ox, ny - oy).toFixed(1)} px`);
    // Çimdik: iki parmak açılınca yakınlaşır, parmakların ortasındaki yer kalır.
    const cdp = await baglam.newCDPSession(p);
    const dokun = (tur, d) =>
      cdp.send("Input.dispatchTouchEvent", {
        type: tur,
        touchPoints:
          d === null
            ? []
            : [
                { x: ox - d, y: oy, id: 0 },
                { x: ox + d, y: oy, id: 1 },
              ],
      });
    const orta = await p.evaluate(([x, y]) => document.querySelector(".harita-tuval").__nokta(x, y), [210, 330]);
    await dokun("touchStart", 40);
    for (const d of [55, 70, 85, 96]) {
      await dokun("touchMove", d);
      await p.waitForTimeout(120);
    }
    await dokun("touchEnd", null);
    await durul(p);
    const cimdik = await sahne(p);
    assert.ok(cimdik.gorunum.olc > s.gorunum.olc * 1.6, "çimdik yakınlaştırır");
    const [kx, ky] = await yeri(p, ...orta);
    assert.ok(Math.hypot(kx - ox, ky - oy) < 6, `çimdiğin ortası kaydı: ${Math.hypot(kx - ox, ky - oy).toFixed(1)} px`);
    yerlesimDenetle(cimdik, "telefon yakın");
    await p.screenshot({ path: join(cikti, "yakin-390.png") });
    assert.deepEqual(await p.evaluate(() => window.__bekleten), [], "telefon: ekran kartının okuduğu dokuya yazılmamalı");
    assert.deepEqual(hatalar, [], "telefon hataları");
    await baglam.close();
    console.log("telefon: açılış, çift dokunma, çimdik");
  }

  // ---------------------------------------------------------------- dil ve yedek
  for (const [dil, deniz] of [
    ["en", "Black Sea"],
    ["pl", "Morze Czarne"],
  ]) {
    const { baglam, p, hatalar } = await ac(1024, 768, false, { dil });
    const s = await sahne(p);
    assert.equal(s.cizim, "kabartma");
    assert.ok((await p.evaluate(() => document.querySelector(".harita-tuval").__sahne().kabartma.sular)).includes(deniz), `${dil}: deniz adı`);
    yerlesimDenetle(s, dil);
    await p.screenshot({ path: join(cikti, `uzak-1024-${dil}.png`) });
    assert.deepEqual(hatalar, []);
    await baglam.close();
  }
  {
    // Bayraksız ziyaret: yazılımla çizen tarayıcıda kabartma hiç denenmez, düz harita çizilir ve ayar düğmesi gizlidir.
    const { baglam, p, hatalar } = await ac(1440, 900, false, { sorgu: "" });
    const s = await sahne(p);
    assert.equal(s.cizim, "duz");
    assert.ok(!s.kabartma && s.yazilar.some((y) => y.gorunur));
    assert.equal(await p.locator('[data-is="harita-gorunum-ac"]').isVisible(), false);
    assert.equal(await p.locator(".ht-kabartma").count(), 0);
    assert.deepEqual(hatalar, []);
    await baglam.close();
  }
  console.log("diller ve düz harita yedeği");
} finally {
  await tarayici.close();
  sunucu.close();
}
