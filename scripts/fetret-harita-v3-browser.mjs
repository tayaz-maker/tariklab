// FETRET harita sürüm 3 tarayıcı testi (el çizimi atlas): oyun ?harita=v3 bayrağıyla açılır. Sürüm 2 testinin
// (fetret-harita-v2-browser.mjs) aynısıdır; seçiciler h3- önekli, engeller v3'ün süsleridir (kartuş, rüzgâr gülleri,
// gemiler; ölçek kartuşun içinde).
// Kullanım: node scripts/fetret-harita-v3-browser.mjs [--serve public] [--shots <klasör>] [--olc]
// Denetlenenler (her ekran boyunda):
//   1) bayrak: ?harita=v3 ile yeni harita, bayraksız eski harita yüklenir; konsol hatası, sayfa hatası, başarısız istek yok
//   2) etiket çakışması sıfır: görünen her yazının harf kutuları başka bir yazıya, şehir / ordu / kuşatma işaretine,
//      kartuşa (içindeki ölçekle), rüzgâr güllerine, gemilere ve haritanın üstündeki kutulara (kip ve yakınlık düğmeleri, lejant, sınır notu)
//      değmez. Üç ayrıntı düzeyinde, kaydırınca ve beş kipte ölçülür. Ölçüm bileşenden bağımsızdır: harf kutuları
//      tarayıcıdan (getExtentOfChar) okunur, haritanın kendi "çakışma yok" bayrağına güvenilmez.
//   3) ayrıntı düzeyi: uzakta şehir adları gizli, yakında görünür
//   4) etkileşim: fareyle sürükleme, tekerlek, çift tıklama, kıskaç, çift dokunma, klavye (ok, +, -, 0; Sekme ve
//      Enter ile il seçimi), tıklayarak il seçimi, dokunmatikte basılı tutunca ipucu
//   5) ordu işaretleri birbirine binmez; "Sınırlar yaklaşıktır" notu görünür; Arazi kipi ilin arazisine göre boyar
//   6) sahiplik (M6): seçili ilin kartı (il, sahip, kontrol eden, hak iddia eden); Güçler listesinde bir güce dokununca
//      onun toprakları vurgulanır, ötekiler solar; ikinci dokunuş vurguyu kaldırır
// --olc: eski ve yeni haritanın ilk anlamlı boyaması, kaydırma, çimdik ve teker akıcılığı ölçülür (orta düzey telefon: işlemci 4 kat
//   yavaş, yavaş 4G, sıkıştırmalı sunucu; üçer ölçümün ortancası) ve eski / yeni ekran görüntüleri yan yana kaydedilir.
import assert from "node:assert/strict";
import { mkdirSync, readFileSync, writeFileSync, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize, resolve } from "node:path";
import { gzipSync } from "node:zlib";
import { chromium } from "playwright";
import { createStaticGameServer } from "./static-game-server.mjs";
import { sahteAnlatiKur } from "./fetret-sahte-anlati.mjs";

const arg = (ad, varsayilan) => {
  const i = process.argv.indexOf(`--${ad}`);
  return i > 0 ? process.argv[i + 1] : varsayilan;
};
const kok = resolve(arg("serve", "public"));
const cikti = resolve(arg("shots", resolve(process.env.RUNNER_TEMP || "work", "screenshots", "fetret", "harita-v3")));
const OLC = process.argv.includes("--olc");
mkdirSync(cikti, { recursive: true });

const OYUN = JSON.parse(readFileSync(join(kok, "games/fetret/veri/oyun_verisi.json"), "utf8"));
const BOYLAR = [
  [390, 844, true],
  [1440, 900, false],
  [360, 640, true],
  [844, 390, true],
  [1024, 768, false],
];
// Eski arayüz bu sürümden beri yalnız ?v2=0 ile açılır (bayraksız adres yeni arayüze, v3 haritayla yönlenir); orada
// ilk harita bayraksız, v3 ?harita=v3 ile açılır.
const SORGU = "v2=0&sehzade=mehmed&tohum=x";

const sunucu = createStaticGameServer(kok);
await new Promise((tamam) => sunucu.listen(0, "127.0.0.1", tamam));
const adres = (sorgu) => `http://127.0.0.1:${sunucu.address().port}/games/fetret/index.html?${sorgu}`;
const tarayici = await chromium.launch({
  headless: true,
  executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined,
  args: ["--no-sandbox"],
});

async function oyunuAc(genislik, yukseklik, dokunmatik, { v3 = true, olcek = 1, ad = adres } = {}) {
  const baglam = await tarayici.newContext({
    viewport: { width: genislik, height: yukseklik },
    deviceScaleFactor: olcek,
    hasTouch: dokunmatik,
    isMobile: dokunmatik,
    locale: "tr-TR",
  });
  await sahteAnlatiKur(baglam, { kip: "kapali" });
  const sayfa = await baglam.newPage();
  const hatalar = [];
  // Ön yükleme uyarıları da hatadır: index.html'deki liste harita-v3.js'in istekleriyle eşleşmezse dosya iki kez iner.
  sayfa.on("console", (m) => (m.type() === "error" || (m.type() === "warning" && /preload/i.test(m.text()))) && hatalar.push(`konsol: ${m.text()}`));
  sayfa.on("pageerror", (h) => hatalar.push(`sayfa: ${h.message}`));
  sayfa.on("requestfailed", (i) => hatalar.push(`istek: ${i.url()} ${i.failure()?.errorText}`));
  sayfa.on("response", (y) => y.status() >= 400 && hatalar.push(`yanıt ${y.status()}: ${y.url()}`));
  await sayfa.goto(ad(v3 ? `harita=v3&${SORGU}` : SORGU), { waitUntil: "load" });
  await sayfa.waitForSelector("svg.harita [data-il]", { timeout: 20000 });
  const kapat = sayfa.getByRole("button", { name: /haritaya bak/i });
  if (await kapat.count()) await kapat.first().click();
  await sayfa.evaluate(() => document.fonts.ready);
  await kareBekle(sayfa, 3);
  return { baglam, sayfa, hatalar };
}

const kareBekle = (sayfa, n = 2) =>
  sayfa.evaluate((n) => new Promise((t) => {
    const adim = () => (--n <= 0 ? t() : requestAnimationFrame(adim));
    requestAnimationFrame(adim);
  }), n);

/** Görünür yazıların harf kutuları ve engeller (ekran pikseli); sayfanın içinde çalışır. */
function cakismaOlc() {
  const kok = document.querySelector("svg.harita-v3");
  const kap = kok.parentElement.getBoundingClientRect();
  const gorunur = (el) => {
    for (let e = el; e && e !== kok; e = e.parentElement) {
      const st = getComputedStyle(e);
      if (st.display === "none" || st.visibility === "hidden" || Number(st.opacity) === 0) return false;
    }
    return true;
  };
  const kesisir = (a, b, pay = 0.75) => Math.min(a.x2, b.x2) - Math.max(a.x, b.x) > pay && Math.min(a.y2, b.y2) - Math.max(a.y, b.y) > pay;
  const ekranda = (k) => k.x2 > kap.left && k.x < kap.right && k.y2 > kap.top && k.y < kap.bottom;
  const rect = (el) => {
    const r = el.getBoundingClientRect();
    return { x: r.left, y: r.top, x2: r.right, y2: r.bottom };
  };
  const yazilar = [];
  for (const el of kok.querySelectorAll(".h3-etiket")) {
    if (el.classList.contains("h3-gizli") || !gorunur(el)) continue;
    const m = el.getScreenCTM();
    const harfler = [];
    for (let i = 0; i < el.getNumberOfChars(); i++) {
      let r;
      try {
        r = el.getExtentOfChar(i);
      } catch {
        continue;
      }
      if (!r.width || !r.height) continue;
      const p = new DOMPoint(r.x, r.y).matrixTransform(m);
      const q = new DOMPoint(r.x + r.width, r.y + r.height).matrixTransform(m);
      harfler.push({ x: Math.min(p.x, q.x), y: Math.min(p.y, q.y), x2: Math.max(p.x, q.x), y2: Math.max(p.y, q.y) });
    }
    if (harfler.length) yazilar.push({ ad: el.textContent.trim(), sinif: el.getAttribute("class"), istanbul: el.dataset.yazi === "istanbul", kutu: rect(el), harfler });
  }
  const engeller = [];
  for (const el of kok.querySelectorAll(".h3-isaret, .h3-ordu, .h3-kusatma, .h3-kartus-grup, .h3-pusula, .h3-gemi"))
    if (gorunur(el)) engeller.push({ ad: el.getAttribute("class"), kutu: rect(el) });
  for (const el of kok.parentElement.parentElement.querySelectorAll(".h3-not, .harita-modlari, .harita-yakinlik, .lejant, .h3-gucler, .h3-il-kart, .h3-kip-notu"))
    if (el.getClientRects().length) engeller.push({ ad: el.className, kutu: rect(el) });
  const sorunlar = [];
  for (let i = 0; i < yazilar.length; i++) {
    const a = yazilar[i];
    for (let j = i + 1; j < yazilar.length; j++) {
      const b = yazilar[j];
      if (!kesisir(a.kutu, b.kutu, 0)) continue;
      if (a.harfler.some((h) => b.harfler.some((k) => kesisir(h, k)))) sorunlar.push(`yazı-yazı: "${a.ad}" / "${b.ad}"`);
    }
    for (const e of engeller) {
      const kutu = { x: e.kutu.x + 1, y: e.kutu.y + 1, x2: e.kutu.x2 - 1, y2: e.kutu.y2 - 1 };
      if (a.harfler.some((h) => ekranda(h) && kesisir(h, kutu))) sorunlar.push(`yazı-engel: "${a.ad}" / ${e.ad}`);
    }
  }
  // Ordu işaretleri aynı ilde yan yana durur, üst üste binmez.
  const ordular = [...kok.querySelectorAll(".h3-ordu")].filter(gorunur).map(rect);
  for (let i = 0; i < ordular.length; i++) for (let j = i + 1; j < ordular.length; j++) if (kesisir(ordular[i], ordular[j], 0.5)) sorunlar.push("ordu-ordu üst üste");
  return {
    sorunlar,
    yazi: yazilar.length,
    ekrandaYazi: yazilar.filter((y) => ekranda(y.kutu)).length,
    // İstanbul payitahttır ve her düzeyde görünür; ayrıntı düzeyi öteki şehir adlarıyla ölçülür.
    // (Yerleşim bütün harita için yapılır; ekran dışındaki adlar da sayılır.)
    sehirAdi: yazilar.filter((y) => y.sinif.includes("h3-yazi-sehir") && !y.istanbul).length,
    lod: Number(kok.dataset.lod),
    ordu: ordular.length,
  };
}

const gorunum = (sayfa) => sayfa.evaluate(() => document.querySelector("svg.harita").getAttribute("viewBox").split(/\s+/).map(Number));
const harita = (sayfa) => sayfa.locator("svg.harita-v3");

async function cakismaDenetle(sayfa, ne, ozet) {
  await kareBekle(sayfa, 2);
  const s = await sayfa.evaluate(cakismaOlc);
  assert.deepEqual(s.sorunlar, [], `${ne}: etiket çakışması`);
  assert.ok(s.ekrandaYazi > 0, `${ne}: ekranda hiç yazı yok`);
  ozet.push(`${ne}: lod ${s.lod}, ${s.ekrandaYazi} yazı ekranda, ${s.sehirAdi} şehir adı (tüm harita), ${s.ordu} ordu, çakışma 0`);
  return s;
}

async function yakinlastir(sayfa, hedefLod, enCok = 12) {
  await harita(sayfa).focus();
  for (let i = 0; i < enCok; i++) {
    if ((await sayfa.evaluate(() => Number(document.querySelector("svg.harita-v3").dataset.lod))) >= hedefLod) return true;
    await sayfa.keyboard.press("+");
    await kareBekle(sayfa, 2);
  }
  return (await sayfa.evaluate(() => Number(document.querySelector("svg.harita-v3").dataset.lod))) >= hedefLod;
}

/** Sentetik işaretçi olayı (kıskaç ve basılı tutma için; Playwright çok parmaklı dokunma vermiyor). */
const isaretci = (sayfa, secici, olaylar) =>
  sayfa.evaluate(
    async ({ secici, olaylar }) => {
      const el = document.querySelector(secici);
      for (const [tur, id, x, y, bekle = 0] of olaylar) {
        el.dispatchEvent(new PointerEvent(tur, { bubbles: true, cancelable: true, pointerId: id, pointerType: "touch", isPrimary: id === 1, clientX: x, clientY: y, buttons: tur === "pointerup" ? 0 : 1 }));
        if (bekle) await new Promise((t) => setTimeout(t, bekle));
      }
    },
    { secici, olaylar },
  );

/** İlin ekranda doğrudan erişilen (üstünde yazı ya da işaret olmayan) bir noktası. */
const ilNoktasi = (sayfa, il) =>
  sayfa.evaluate((il) => {
    const el = document.querySelector(`svg.harita-v3 .h3-il[data-il="${il}"]`);
    const kap = el.closest(".harita-kap").getBoundingClientRect();
    for (let y = kap.top + 4; y < kap.bottom; y += 4)
      for (let x = kap.left + 4; x < kap.right; x += 4)
        // Sınıra yapışık nokta olmasın: parmağın dokunduğu yer komşu ile yuvarlanabilir.
        if ([[0, 0], [3, 0], [-3, 0], [0, 3], [0, -3]].every(([dx, dy]) => document.elementFromPoint(x + dx, y + dy) === el)) return { x, y };
    return null;
  }, il);

const rapor = [];
for (const [en, boy, dokunmatik] of BOYLAR) {
  const ozet = [];
  const ad = `${en}x${boy}`;
  // 1) Bayrak: bayraksız eski harita.
  {
    const { baglam, sayfa, hatalar } = await oyunuAc(en, boy, dokunmatik, { v3: false });
    assert.equal(await sayfa.locator("svg.harita-v3").count(), 0, `${ad}: bayraksız açılışta yeni harita yüklenmemeli`);
    assert.deepEqual(hatalar, [], `${ad} eski harita hataları`);
    await baglam.close();
  }
  const { baglam, sayfa, hatalar } = await oyunuAc(en, boy, dokunmatik);
  // index.html'in erken indirdiği her dosya bir kez iner (ön yükleme harita-v3.js'in isteğiyle eşleşir).
  const onYukleme = await sayfa.evaluate(() => {
    const sayi = {};
    for (const e of performance.getEntriesByType("resource")) sayi[e.name] = (sayi[e.name] ?? 0) + 1;
    return [...document.querySelectorAll("link[rel=preload], link[rel=modulepreload], link[data-harita-v3]")].map((l) => [l.href.replace(/^.*\/fetret\//, ""), sayi[l.href] ?? 0]);
  });
  assert.ok(onYukleme.length >= 10, `${ad}: ön yüklemeler eksik ${JSON.stringify(onYukleme)}`);
  assert.deepEqual(onYukleme.filter(([, n]) => n !== 1), [], `${ad}: ön yüklenen dosya bir kez inmeli`);
  assert.equal(await sayfa.locator("svg.harita-v3").count(), 1, `${ad}: ?harita=v3 yeni haritayı yüklemeli`);
  assert.equal(await sayfa.locator(".harita-bolmesi .h3-not").innerText(), "Sınırlar yaklaşıktır");
  assert.ok(await sayfa.locator(".harita-bolmesi .h3-not").isVisible(), `${ad}: sınır notu görünmeli`);
  await sayfa.screenshot({ path: join(cikti, `v3-${ad}.png`) });

  // 2-3) Çakışma ve ayrıntı düzeyi: uzak, orta, yakın; kaydırınca.
  const uzak = await cakismaDenetle(sayfa, `${ad} uzak`, ozet);
  assert.equal(uzak.lod, 0, `${ad}: açılışta en uzak ayrıntı düzeyi beklenir`);
  assert.equal(uzak.sehirAdi, 0, `${ad}: uzakta şehir adı görünmemeli`);
  assert.ok(await yakinlastir(sayfa, 1), `${ad}: orta ayrıntı düzeyine yakınlaşılamadı`);
  const orta = await cakismaDenetle(sayfa, `${ad} orta`, ozet);
  assert.ok(orta.sehirAdi > 0, `${ad}: yakında şehir adları görünmeli`);
  await sayfa.screenshot({ path: join(cikti, `v3-${ad}-yakin.png`) });
  if (await yakinlastir(sayfa, 2)) await cakismaDenetle(sayfa, `${ad} yakın`, ozet);
  for (const tus of ["ArrowRight", "ArrowRight", "ArrowDown", "ArrowLeft"]) await sayfa.keyboard.press(tus);
  await cakismaDenetle(sayfa, `${ad} kaydırılmış`, ozet);
  await sayfa.keyboard.press("0");
  await kareBekle(sayfa, 2);
  assert.deepEqual(await gorunum(sayfa), [0, 0, 1200, 900], `${ad}: 0 tuşu haritanın tamamını göstermeli`);

  // Kipler: her kipte yazı ekleri değişir; çakışma yine sıfır. Arazi kipi araziye göre boyar.
  for (const mod of ["sadakat", "gelir", "kale", "arazi", "siyasi"]) {
    await sayfa.locator(`button[data-mod="${mod}"]`).click();
    await cakismaDenetle(sayfa, `${ad} ${mod}`, ozet);
    if (mod === "arazi") {
      // Kipler arasında dolgu yumuşak geçer; hedef renk ilin kendi stilindedir.
      const boya = await sayfa.evaluate(() => Object.fromEntries([...document.querySelectorAll("svg.harita-v3 .h3-il[data-il]")].map((e) => [e.dataset.il, e.style.fill])));
      const turler = {};
      for (const b of OYUN.bolgeler) (turler[b.arazi] ??= new Set()).add(boya[b.id]);
      for (const [tur, renkler] of Object.entries(turler)) assert.equal(renkler.size, 1, `${ad}: ${tur} illeri tek renk olmalı`);
      assert.equal(new Set(Object.values(turler).map((r) => [...r][0])).size, Object.keys(turler).length, `${ad}: arazi türleri ayrı renkte olmalı`);
    }
  }

  // 4) Etkileşim.
  const kutu = await harita(sayfa).boundingBox();
  const merkez = { x: kutu.x + kutu.width / 2, y: kutu.y + kutu.height / 2 };
  // Tıklayarak il seçimi ve klavyeyle il seçimi.
  await sayfa.locator('svg.harita-v3 .h3-il[data-il="bursa"]').dispatchEvent("click");
  await sayfa.waitForSelector('svg.harita-v3 .h3-il.secili[data-il="bursa"]');
  assert.equal(await sayfa.locator("svg.harita-v3 .h3-secim-dis").count(), 1, `${ad}: seçim çerçevesi çizilmeli`);
  // 6) Sahiplik: il kartı ve Güçler listesi.
  const kart = sayfa.locator(".harita-bolmesi .h3-il-kart");
  await kart.waitFor({ state: "visible" });
  const kartMetni = await kart.innerText();
  for (const parca of ["Bursa", "Sahip", "Kontrol eden", "Hak iddia eden", "İsa Çelebi"]) assert.ok(kartMetni.includes(parca), `${ad}: il kartında "${parca}" yok: ${kartMetni}`);
  const liste = sayfa.locator(".harita-bolmesi .h3-gucler");
  const acikti = await liste.evaluate((d) => d.open);
  if (!acikti) await liste.locator(":scope > summary").click();
  const soluk = (il) => sayfa.evaluate((il) => document.querySelector(`svg.harita-v3 .h3-il[data-il="${il}"]`).classList.contains("h3-soluk"), il);
  await liste.locator('button.h3-guc-dugme[data-guc="isa"]').click();
  assert.ok(!(await soluk("bursa")) && (await soluk("edirne")), `${ad}: İsa vurgulanınca Bursa parlak, Edirne soluk olmalı`);
  assert.equal(await liste.locator('button[data-guc="isa"]').getAttribute("aria-pressed"), "true");
  await liste.locator('button.h3-guc-dugme[data-guc="isa"]').click();
  assert.ok(!(await soluk("edirne")), `${ad}: ikinci dokunuş vurguyu kaldırmalı`);
  if (!acikti) await liste.locator(":scope > summary").click();
  await sayfa.locator('svg.harita-v3 .h3-il[data-il="ankara"]').focus();
  await sayfa.keyboard.press("Enter");
  await sayfa.waitForSelector('svg.harita-v3 .h3-il.secili[data-il="ankara"]');
  await sayfa.keyboard.press("Tab");
  assert.ok(await sayfa.evaluate(() => document.activeElement?.matches("svg.harita-v3 [data-il], svg.harita-v3 [data-ulke], svg.harita-v3 [data-sehir]")), `${ad}: Sekme tuşu sonraki ile geçmeli`);
  await sayfa.keyboard.press("Escape");
  if (!dokunmatik) {
    // Fareyle sürükleme, tekerlek, çift tıklama.
    await harita(sayfa).focus();
    await sayfa.keyboard.press("+");
    await sayfa.keyboard.press("+");
    const v = await gorunum(sayfa);
    await sayfa.mouse.move(merkez.x, merkez.y);
    await sayfa.mouse.down();
    await sayfa.mouse.move(merkez.x - 60, merkez.y - 40, { steps: 8 });
    await sayfa.mouse.up();
    await kareBekle(sayfa, 2);
    const v2 = await gorunum(sayfa);
    assert.ok(v2[0] > v[0] && v2[1] > v[1] && v2[2] === v[2], `${ad}: sürükleme haritayı kaydırmalı (${v} → ${v2})`);
    await sayfa.mouse.wheel(0, -400);
    await sayfa.waitForTimeout(300);
    assert.ok((await gorunum(sayfa))[2] < v2[2], `${ad}: tekerlek yakınlaştırmalı`);
    const v3 = await gorunum(sayfa);
    await sayfa.mouse.dblclick(merkez.x, merkez.y);
    await kareBekle(sayfa, 2);
    assert.ok((await gorunum(sayfa))[2] < v3[2], `${ad}: çift tıklama yakınlaştırmalı`);
    await harita(sayfa).focus();
    await sayfa.keyboard.press("0");
    await kareBekle(sayfa, 2);
    const nokta = await ilNoktasi(sayfa, "bursa");
    assert.ok(nokta, `${ad}: Bursa'nın açıkta bir noktası olmalı`);
    await sayfa.mouse.move(nokta.x, nokta.y);
    await sayfa.waitForTimeout(400);
    assert.ok(await sayfa.locator(".ipucu").isVisible(), `${ad}: fareyle üstüne gelince ipucu açılmalı`);
  } else {
    // Kıskaç, çift dokunma, basılı tutunca ipucu.
    await harita(sayfa).focus();
    await sayfa.keyboard.press("0");
    const v = await gorunum(sayfa);
    await isaretci(sayfa, "svg.harita-v3", [
      ["pointerdown", 11, merkez.x - 40, merkez.y],
      ["pointerdown", 12, merkez.x + 40, merkez.y],
      ["pointermove", 12, merkez.x + 80, merkez.y],
      ["pointermove", 11, merkez.x - 80, merkez.y],
      ["pointerup", 11, merkez.x - 80, merkez.y],
      ["pointerup", 12, merkez.x + 80, merkez.y],
    ]);
    await kareBekle(sayfa, 2);
    const v2 = await gorunum(sayfa);
    assert.ok(Math.abs(v2[2] - v[2] / 2) < 1, `${ad}: kıskaç iki kat yakınlaştırmalı (${v[2]} → ${v2[2]})`);
    await sayfa.touchscreen.tap(merkez.x, merkez.y);
    await sayfa.waitForTimeout(120);
    await sayfa.touchscreen.tap(merkez.x + 4, merkez.y + 2);
    await kareBekle(sayfa, 2);
    assert.ok(Math.abs((await gorunum(sayfa))[2] - v2[2] / 2) < 1, `${ad}: çift dokunma iki kat yakınlaştırmalı`);
    await sayfa.keyboard.press("Escape");
    await harita(sayfa).focus();
    await sayfa.keyboard.press("0");
    await kareBekle(sayfa, 2);
    const nokta = await ilNoktasi(sayfa, "edirne");
    assert.ok(nokta, `${ad}: Edirne'nin dokunulabilir bir noktası olmalı`);
    // Tek dokunuş, çift dokunma süresi geçince ili seçer.
    await sayfa.touchscreen.tap(nokta.x, nokta.y);
    await sayfa.waitForSelector('svg.harita-v3 .h3-il.secili[data-il="edirne"]', { timeout: 2000 });
    await sayfa.evaluate(({ x, y }) => {
      const el = document.elementFromPoint(x, y);
      el.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, pointerId: 21, pointerType: "touch", isPrimary: true, clientX: x, clientY: y }));
    }, nokta);
    await sayfa.waitForTimeout(650);
    assert.ok(await sayfa.locator(".ipucu").isVisible(), `${ad}: dokunmatikte basılı tutunca ipucu açılmalı`);
    await sayfa.evaluate(({ x, y }) => document.elementFromPoint(x, y)?.dispatchEvent(new PointerEvent("pointerup", { bubbles: true, pointerId: 21, pointerType: "touch", isPrimary: true, clientX: x, clientY: y })), nokta);
  }
  assert.deepEqual(hatalar, [], `${ad} hataları`);
  await baglam.close();
  rapor.push(...ozet);
  console.log(`${ad} tamam`);
}

// --- Ölçüm: ilk anlamlı boyama ve kaydırma akıcılığı; eski / yeni ekran görüntüleri ---
const ortanca = (l) => [...l].sort((a, b) => a - b)[Math.floor(l.length / 2)];
const TUR = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".json": "application/json", ".css": "text/css", ".svg": "image/svg+xml", ".webp": "image/webp", ".png": "image/png", ".woff2": "font/woff2", ".ico": "image/x-icon" };
/** Canlıdaki gibi metin dosyalarını gzip ile sıkıştıran küçük statik sunucu (yalnız ölçüm için). */
function sikistiranSunucu(dizin) {
  return createServer((istek, yanit) => {
    const yol = normalize(decodeURIComponent(new URL(istek.url, "http://x").pathname)).replace(/^(\.\.[/\\])+/, "");
    let dosya = join(dizin, yol);
    if (existsSync(dosya) && statSync(dosya).isDirectory()) dosya = join(dosya, "index.html");
    if (!dosya.startsWith(dizin) || !existsSync(dosya)) return yanit.writeHead(404).end();
    let govde = readFileSync(dosya);
    const tur = TUR[extname(dosya)] ?? "application/octet-stream";
    const baslik = { "content-type": tur, "cache-control": "no-store" };
    if (/text|javascript|json|svg/.test(tur) && /gzip/.test(istek.headers["accept-encoding"] ?? "")) {
      govde = gzipSync(govde);
      baslik["content-encoding"] = "gzip";
    }
    yanit.writeHead(200, baslik).end(govde);
  });
}

if (OLC) {
  const s2 = sikistiranSunucu(kok);
  await new Promise((t) => s2.listen(0, "127.0.0.1", t));
  const adres2 = (sorgu) => `http://127.0.0.1:${s2.address().port}/games/fetret/index.html?${sorgu}`;
  const olcum = {};
  for (const surum of ["eski", "yeni"]) {
    const fmp = [];
    const aktarim = [];
    const toplamAktarim = [];
    const yaziGorev = [];
    const hareketler = { kaydirma: [], cimdik: [], teker: [] };
    for (let tur = 0; tur < 3; tur++) {
      const baglam = await tarayici.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true, locale: "tr-TR" });
      await sahteAnlatiKur(baglam, { kip: "kapali" });
      const sayfa = await baglam.newPage();
      const cdp = await baglam.newCDPSession(sayfa);
      await cdp.send("Network.enable");
      await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 150, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8 });
      await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
      let bayt = 0;
      cdp.on("Network.loadingFinished", (e) => (bayt += e.encodedDataLength));
      await sayfa.addInitScript(() => {
        const bak = () => {
          const s = document.querySelector("svg.harita");
          if (s && s.querySelector("[data-il]") && s.getBoundingClientRect().width > 0) return requestAnimationFrame(() => (window.__haritaBoyandi = performance.now()));
          requestAnimationFrame(bak);
        };
        requestAnimationFrame(bak);
      });
      await sayfa.goto(adres2(surum === "yeni" ? `harita=v3&${SORGU}` : SORGU), { waitUntil: "load", timeout: 60000 });
      await sayfa.waitForFunction(() => window.__haritaBoyandi, null, { timeout: 60000 });
      fmp.push(await sayfa.evaluate(() => window.__haritaBoyandi));
      await sayfa.waitForLoadState("networkidle");
      aktarim.push(bayt);
      await sayfa.evaluate(() => {
        window.__yaziGorev = 0;
        new PerformanceObserver((l) => l.getEntries().forEach((g) => (window.__yaziGorev = Math.max(window.__yaziGorev, g.duration)))).observe({ type: "longtask" });
      });
      const kapat = sayfa.getByRole("button", { name: /haritaya bak/i });
      if (await kapat.count()) await kapat.first().click();
      // Olay penceresi kapanınca yazı tipleri ve dokular iner (ilk ziyarette yavaş 4G'de yaklaşık 0,5-1 sn);
      // etiketler yazı tipi gelince yeniden yerleşir. Akıcılık bu iş bittikten sonra ölçülür; o tek seferlik
      // arada (pencerenin kapanışı dahil) en uzun görev ayrıca yazılır (kapanistanSonraGorevMs).
      await sayfa.evaluate(() => document.fonts.ready);
      for (let once = -1; once !== bayt; ) {
        once = bayt;
        await sayfa.waitForTimeout(700);
      }
      await kareBekle(sayfa, 30);
      toplamAktarim.push(bayt);
      yaziGorev.push(await sayfa.evaluate(() => window.__yaziGorev));
      // Üç hareket, her biri 120 kare (yaklaşık 2 saniye), her karede bir olay:
      // kaydirma = tek parmakla sürükleme; cimdik = iki parmak açılıp kapanır (1x-3,3x);
      // teker = fare tekeri, 15 karede bir yön değiştirir. Kareler arası süre ölçülür.
      // enUzunGorevMs: hareket sırasında ve bırakıldıktan sonraki 600 ms içindeki en uzun ana iş parçacığı görevi
      // (bırakınca haritanın yeniden çizilmesi bu sayıya girer).
      for (const tur of Object.keys(hareketler)) {
        const s = await sayfa.evaluate(async (tur) => {
          const kok = document.querySelector("svg.harita");
          const r = kok.getBoundingClientRect();
          const x0 = r.left + r.width / 2;
          const y0 = r.top + r.height / 2;
          let enUzun = 0;
          const gozcu = new PerformanceObserver((l) => l.getEntries().forEach((g) => (enUzun = Math.max(enUzun, g.duration))));
          gozcu.observe({ type: "longtask" });
          const ev = (t, id, x, y) => kok.dispatchEvent(new PointerEvent(t, { bubbles: true, cancelable: true, pointerId: id, pointerType: "touch", isPrimary: id === 7, clientX: x, clientY: y, buttons: t === "pointerup" ? 0 : 1 }));
          const teker = (dy) => kok.dispatchEvent(new WheelEvent("wheel", { bubbles: true, cancelable: true, clientX: x0, clientY: y0, deltaY: dy, deltaMode: 0 }));
          if (tur === "kaydirma") ev("pointerdown", 7, x0, y0);
          if (tur === "cimdik") {
            ev("pointerdown", 7, x0 - 60, y0);
            ev("pointerdown", 8, x0 + 60, y0);
          }
          const zaman = [];
          let i = 0;
          await new Promise((son) => {
            const adim = (t) => {
              zaman.push(t);
              i++;
              if (tur === "kaydirma") ev("pointermove", 7, x0 + Math.sin(i / 20) * 120, y0 + Math.cos(i / 25) * 80);
              else if (tur === "cimdik") {
                const d = 60 + 70 * (1 - Math.cos(i / 12));
                ev("pointermove", 7, x0 - d, y0);
                ev("pointermove", 8, x0 + d, y0);
              } else teker(Math.floor(i / 15) % 2 ? 100 : -100);
              if (i < 120) requestAnimationFrame(adim);
              else son();
            };
            requestAnimationFrame(adim);
          });
          if (tur === "kaydirma") ev("pointerup", 7, x0, y0);
          if (tur === "cimdik") {
            ev("pointerup", 8, x0 + 60, y0);
            ev("pointerup", 7, x0 - 60, y0);
          }
          await new Promise((t) => setTimeout(t, 600));
          gozcu.disconnect();
          const ara = zaman.slice(2).map((t, j) => t - zaman[j + 1]).sort((a, b) => a - b);
          return { fps: (ara.length / ara.reduce((a, b) => a + b, 0)) * 1000, p95: ara[Math.floor(ara.length * 0.95)], enUzun };
        }, tur);
        hareketler[tur].push(s);
        await kareBekle(sayfa, 10);
      }
      await baglam.close();
    }
    const yuvarla = (l, a) => Math.round(ortanca(l.map((x) => x[a])) * 10) / 10;
    olcum[surum] = {
      ilkAnlamliBoyamaMs: Math.round(ortanca(fmp)),
      aktarimKB: Math.round(ortanca(aktarim) / 1000),
      yaziVeDokuDahilKB: Math.round(ortanca(toplamAktarim) / 1000),
      kapanistanSonraGorevMs: Math.round(ortanca(yaziGorev)),
    };
    for (const [tur, l] of Object.entries(hareketler)) olcum[surum][tur] = { fps: yuvarla(l, "fps"), kareP95Ms: yuvarla(l, "p95"), enUzunGorevMs: Math.round(ortanca(l.map((x) => x.enUzun))) };
  }
  s2.close();
  writeFileSync(join(cikti, "olcum.json"), JSON.stringify({ kosul: "390x844 dokunmatik, işlemci 4 kat yavaş, 1,6 Mbps / 150 ms (yavaş 4G), gzip; 3 ölçümün ortancası. aktarimKB: ilk ağ sessizliğine kadar; yaziVeDokuDahilKB: olay penceresi kapanıp yazı tipleri ve dokular indikten sonra; kapanistanSonraGorevMs: pencere kapandıktan bu ana kadar en uzun görev (kapanış ve etiketlerin yeniden yerleşmesi). Kaydırma, çimdik ve teker yazı tipleri indikten sonra: 120 kare, karede bir olay; enUzunGorevMs hareket ve bırakıştan sonraki 600 ms içindeki en uzun görev", ...olcum }, null, 1));
  console.log("ölçüm:", JSON.stringify(olcum));

  // Eski ve yeni yan yana (deviceScaleFactor 2).
  for (const [en, boy, dokunmatik] of [
    [390, 844, true],
    [1440, 900, false],
  ]) {
    const resim = {};
    for (const surum of ["eski", "yeni"]) {
      const { baglam, sayfa } = await oyunuAc(en, boy, dokunmatik, { v3: surum === "yeni", olcek: 2 });
      await sayfa.waitForTimeout(300);
      resim[surum] = (await sayfa.screenshot({ type: "png" })).toString("base64");
      await baglam.close();
    }
    const b = await tarayici.newContext({ viewport: { width: en * 2 + 24, height: boy + 40 }, deviceScaleFactor: 2 });
    const p = await b.newPage();
    await p.setContent(
      `<body style="margin:0;background:#16324a;display:flex;gap:24px;font:600 16px system-ui;color:#ebddba">${["eski", "yeni"]
        .map((s) => `<figure style="margin:0"><figcaption style="height:40px;line-height:40px;padding-left:8px">${s === "eski" ? "Eski harita" : "Yeni harita (?harita=v3)"}</figcaption><img style="display:block;width:${en}px;height:${boy}px" src="data:image/png;base64,${resim[s]}"></figure>`)
        .join("")}</body>`,
    );
    await p.screenshot({ path: join(cikti, `eski-yeni-${en}x${boy}.jpg`), type: "jpeg", quality: 82 });
    await b.close();
  }
}

await tarayici.close();
sunucu.close();
console.log(rapor.join("\n"));
console.log(`FETRET harita v3: tüm denetimler geçti. Ekran görüntüleri: ${cikti}`);
