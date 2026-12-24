// FETRET tuval haritası (sürüm 2, Faz 1) tarayıcı testi: yeni arayüz (arayuz/v2) varsayılan haritayla açılır.
// Kullanım: node scripts/fetret-harita-tuval-browser.mjs [--serve public] [--shots <klasör>] [--topla]
//   --topla: yerleşim çakışmasında durmaz; bütün görünümlerdeki çakışmaları toplar, sonunda listeler (hata ayıklama).
// SVG haritanın testindeki (fetret-harita-v3-browser.mjs) her davranış tuvalde de sınanır:
//   1) yükleme: tuval haritası varsayılan; ?harita=v3 SVG haritaya döner; ?tuval=2d (bitmaprenderer'sız yedek yol)
//      çalışır; konsol hatası, sayfa hatası, başarısız istek yok; döşemeler tamam; DOM öğesi bütçede
//   2) yerleşim (beş ekran boyu; açılış, her yakınlık adımı, kaydırma, beş kip, dört şehzade): görünen yazılar
//      birbirine, şehir / sancak / madalyon / ordu / kuşatma işaretine, pişmiş süslere (gemi, deniz hayvanı, rüzgâr
//      gülü, kartuş) ve haritanın üstündeki kutulara (kip ve yakınlık düğmeleri, Güçler, il kartı, not) değmez.
//      Döndürülmüş yazılar (güç adı, liman adı) döndürülmüş kutularıyla sınanır. Sınama testin kendi aritmetiğidir;
//      haritanın "çakışma yok" kararına güvenilmez. Kutular haritanın dökümünden (kok.__sahne()) okunur; kutuların
//      doğruluğu ?tuval=2d yolunda piksel okunarak sınanır (her görünen yazının ve süsün kutusunda mürekkep var).
//   3) kara süsleri (PARTİ 16: kervan, ordugâh, han, köy): hiçbir görünümde yazıya, işarete, orduya, pişmiş süse ya
//      da kutuya değmez; ekranda 16 pikselden dar ise çizilmez; yakınlaşınca en az üçü görünür
//   4) ayrıntı düzeyi: uzakta şehir, liman ve yer adları gizli; yakında görünür; sancaklar uzakta gizli
//   5) sahiplik: her ilin şehir işaretinde sahibinin bayrağı; şehzade sancakları başkentlerinde; sınır türleri
//      (iç, devlet, iddia) durumdan yeniden hesaplananla aynı; kuşatma ve isyan işaretleri durum değişince çizilir
//   6) etkileşim: fareyle üzerine gelince ipucu, tıklayınca seçim + il kartı + ipucu, sürükleme, tekerlek, çift
//      tıklama; klavye (Sekme ve Enter ile il seçimi, ok tuşları, +, -, 0); dokunmatikte dokunma, basılı tutma,
//      çift dokunma, çimdik; İstanbul ve saray ipuçları; Güçler listesinde vurgu; yakınlık düğmeleri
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
const cikti = resolve(arg("shots", resolve(process.env.RUNNER_TEMP || "work", "screenshots", "fetret", "harita-tuval")));
mkdirSync(cikti, { recursive: true });

const HT = JSON.parse(readFileSync(join(kok, "games/fetret/veri/harita-tuval.json"), "utf8"));
const OYUN = JSON.parse(readFileSync(join(kok, "games/fetret/veri/oyun_verisi.json"), "utf8"));
/** Kasabalar: bir kök ilden kesilen küçük iller (`ana`). */
const KASABA = new Set(OYUN.bolgeler.filter((b) => b.ana).map((b) => b.id));
const PAYITAHT = new Set(OYUN.bolgeler.filter((b) => b.payitaht).map((b) => b.id));
const SEHZADELER = OYUN.sehzadeler.map((s) => s.id);
const TOPLA = process.argv.includes("--topla");
const toplanan = new Map();
/** Yerleşim sorunları boş olmalı; --topla ile sorunlar biriktirilir (hangi görünümlerde görüldüğüyle). */
function temizOlmali(sorun, ad) {
  if (!TOPLA) return void assert.deepEqual(sorun, [], `${ad}: çakışma`);
  for (const x of sorun) toplanan.set(x, [...(toplanan.get(x) ?? []), ad]);
}
const DOM_BUTCESI = 232; // Faz 1 kapısı: SVG haritanın 2329 öğesinin onda biri (scripts/fetret-harita-perf.mjs HEDEF)
const SUS_EN_AZ_PX = 16;
const BOYLAR = [
  [390, 844, true],
  [1440, 900, false],
  [360, 640, true],
  [844, 390, true],
  [1024, 768, false],
  [320, 568, true],
];

const sunucu = createStaticGameServer(kok);
await new Promise((tamam) => sunucu.listen(0, "127.0.0.1", tamam));
const adres = (sorgu) => `http://127.0.0.1:${sunucu.address().port}/games/fetret/arayuz/v2/index.html?${sorgu}`;
const tarayici = await chromium.launch({
  headless: true,
  executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined,
  args: ["--no-sandbox"],
});

const kareBekle = (sayfa, n = 2) =>
  sayfa.evaluate(
    (n) =>
      new Promise((t) => {
        const adim = () => (--n <= 0 ? t() : requestAnimationFrame(adim));
        requestAnimationFrame(adim);
      }),
    n,
  );
/** Harita durulana (çizim bitene, döşemeler inene) kadar bekler. */
async function durul(sayfa) {
  await kareBekle(sayfa, 2);
  await sayfa.waitForFunction(
    () => {
      const k = document.querySelector(".harita-tuval");
      return k?.dataset.bosta === "1" && k.dataset.doseme === "1";
    },
    null,
    { timeout: 20000 },
  );
  await kareBekle(sayfa, 2);
}
/** Bir adım yakınlaştırır: düğmeyle; telefonda düğme yoktur (çimdik, çift dokunma), klavye yolu kullanılır. */
async function yakinlastir(sayfa) {
  const dugme = sayfa.locator('[data-is="yakinlas"]');
  if (await dugme.isVisible()) return dugme.click();
  await sayfa.locator(".harita-tuval").focus();
  await sayfa.keyboard.press("+");
}
const sahne = (sayfa) => sayfa.evaluate(() => document.querySelector(".harita-tuval").__sahne());

async function ac(genislik, yukseklik, dokunmatik, { sehzade = "mehmed", ek = "", tuval = true } = {}) {
  const baglam = await tarayici.newContext({
    viewport: { width: genislik, height: yukseklik },
    deviceScaleFactor: dokunmatik ? 2 : 1,
    hasTouch: dokunmatik,
    isMobile: dokunmatik,
    locale: "tr-TR",
  });
  const sayfa = await baglam.newPage();
  const hatalar = [];
  sayfa.on("console", (m) => (m.type() === "error" || (m.type() === "warning" && /preload/i.test(m.text()))) && hatalar.push(`konsol: ${m.text()}`));
  sayfa.on("pageerror", (h) => hatalar.push(`sayfa: ${h.message}`));
  sayfa.on("requestfailed", (i) => hatalar.push(`istek: ${i.url()} ${i.failure()?.errorText}`));
  sayfa.on("response", (y) => y.status() >= 400 && hatalar.push(`yanıt ${y.status()}: ${y.url()}`));
  await sayfa.goto(adres(`sehzade=${sehzade}&mod=esnek&zorluk=sehzade&tohum=tuval${ek ? `&${ek}` : ""}`), { waitUntil: "load" });
  await sayfa.waitForSelector('[data-is="harita"][data-hazir="1"]', { timeout: 30000 });
  // Açılış kararı: "Önce haritaya bak" pencereyi kapatır, saat akmaz.
  const kapat = sayfa.getByRole("button", { name: /haritaya bak/i });
  if (await kapat.count()) await kapat.first().click();
  await sayfa.evaluate(() => document.fonts.ready);
  if (tuval) {
    await durul(sayfa);
    // Kara süslerinin resimleri ilk çizimden sonra iner; hepsi inince üst katman bir kez daha çizilir.
    await sayfa.waitForFunction(() => document.querySelector(".harita-tuval").__sahne().susler.some((s) => s.gorunur) || performance.now() > 6000, null, { timeout: 20000 });
    await durul(sayfa);
  }
  const cdp = await baglam.newCDPSession(sayfa);
  return { baglam, sayfa, hatalar, cdp };
}

// ---------------------------------------------------------------- çakışma aritmetiği (haritadan bağımsız)
/** Kutunun döndürülmüş hali: { cx, cy, hw, hh, c, s }. Eksene dik kutuda c = 1, s = 0. */
const obb = (k) => k.obb ?? { cx: (k.x + k.x2) / 2, cy: (k.y + k.y2) / 2, hw: (k.x2 - k.x) / 2, hh: (k.y2 - k.y) / 2, c: 1, s: 0 };
const koseler = (o) =>
  [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ].map(([a, b]) => [o.cx + a * o.hw * o.c - b * o.hh * o.s, o.cy + a * o.hw * o.s + b * o.hh * o.c]);
/** İki (döndürülmüş) kutu kesişiyor mu? Ayırma ekseni: dört eksenin birinde izdüşümler ayrıksa kesişmez. */
function kesisir(a, b, pay = 0.01) {
  const [A, B] = [obb(a), obb(b)];
  const [ka, kb] = [koseler(A), koseler(B)];
  for (const [ux, uy] of [
    [A.c, A.s],
    [-A.s, A.c],
    [B.c, B.s],
    [-B.s, B.c],
  ]) {
    const iz = (k) => k.map(([x, y]) => x * ux + y * uy);
    const [pa, pb] = [iz(ka), iz(kb)];
    if (Math.max(...pa) <= Math.min(...pb) + pay || Math.max(...pb) <= Math.min(...pa) + pay) return false;
  }
  return true;
}
const kutu4 = ([x, y, x2, y2]) => ({ x, y, x2, y2 });

/**
 * Bir dökümün yerleşim denetimi. Bütün kutular harita birimindedir (yazı: ham; işaret, ordu, süs: ham; pişmiş süs:
 * veri dosyası; sayfa kutuları ekran pikselinden çevrilir). Bulunan çakışmaların listesi döner.
 */
function yerlesimDenetle(s) {
  const { x, y, w, h, olc, W, Y, lod } = s.gorunum;
  const [bx, by] = [(W - w * olc) / 2, (Y - h * olc) / 2];
  const sorun = [];
  const yazilar = s.yazilar.filter((e) => e.gorunur).map((e) => ({ ad: `${e.tur} "${e.metin}"`, kutu: e.ham, yazi: e }));
  const isaretler = s.isaretler.filter((i) => i.gorunur).map((i) => ({ ad: `${i.tur} ${i.il ?? i.guc ?? i.metin ?? ""}`, kutu: kutu4(i.ham), isaret: i }));
  const ordular = s.ordular.map((o) => ({ ad: `${o.tur} ${o.il ?? o.saray}`, kutu: kutu4(o.ham) }));
  // Pişmiş süsler (harita yazıyı bunlardan 2 px uzak tutar; burada payı saymadan değme aranır); kartuş yakında (LOD 2)
  // döşemede yoktur.
  const pismis = HT.tuval.engeller.filter((e) => !(e[4] && lod === 2)).map((e, i) => ({ ad: `pişmiş süs ${i}`, kutu: kutu4(e) }));
  const sayfa = s.engeller.map((r, i) => ({ ad: `sayfa kutusu ${i}`, kutu: { x: x + (r.l - bx) / olc, y: y + (r.t - by) / olc, x2: x + (r.r - bx) / olc, y2: y + (r.b - by) / olc } }));
  const susler = s.susler.filter((d) => d.gorunur).map((d) => ({ ad: `süs ${d.r}`, kutu: kutu4(d.ham), sus: d }));

  // Beylik rozeti (adı uzakta sığmayan beylik) hiçbir yazıya, işarete, orduya ya da sayfa kutusuna değmez.
  for (const r of s.rozetler) for (const o of [...yazilar, ...isaretler, ...ordular, ...sayfa]) if (kesisir(r.ham, o.kutu)) sorun.push(`rozet ${r.guc} ~ ${o.ad}`);
  // Yazı ~ yazı (kutular 2 px paylıdır: değmeyen iki yazının arasında en az 4 px vardır).
  for (let i = 0; i < yazilar.length; i++) for (let j = i + 1; j < yazilar.length; j++) if (kesisir(yazilar[i].kutu, yazilar[j].kutu)) sorun.push(`${yazilar[i].ad} ~ ${yazilar[j].ad}`);
  // Yazı ~ işaret, ordu, pişmiş süs, sayfa kutusu.
  for (const e of yazilar) for (const o of [...isaretler, ...ordular, ...pismis, ...sayfa]) if (kesisir(e.kutu, o.kutu)) sorun.push(`${e.ad} ~ ${o.ad}`);
  // Kara süsü ~ her şey (birbirleri dahil); süs kutusu paysızdır.
  for (const d of susler) {
    if (d.sus.ham[2] - d.sus.ham[0] < SUS_EN_AZ_PX / olc - 1e-6) sorun.push(`${d.ad}: ekranda ${Math.round((d.sus.ham[2] - d.sus.ham[0]) * olc)} px (en az ${SUS_EN_AZ_PX})`);
    for (const o of [...yazilar, ...isaretler, ...ordular, ...pismis, ...sayfa, ...susler]) if (o !== d && kesisir(d.kutu, o.kutu)) sorun.push(`${d.ad} ~ ${o.ad}`);
  }
  // Şehir işareti, sancak ve madalyon pişmiş süsün (gemi, deniz hayvanı, rüzgâr gülü, kartuş) üstüne gelmez.
  for (const i of isaretler) if (["sehir", "sancak", "madalyon"].includes(i.isaret.tur)) for (const o of pismis) if (kesisir(i.kutu, o.kutu)) sorun.push(`${i.ad} ~ ${o.ad}`);
  // Ekranın içinde: görünen her yazının kutusu en azından ekrana değer (ekran dışına yazı yerleştirilmez).
  return { sorun, yazi: yazilar.length, sus: susler.length, isaret: isaretler.length };
}

/** Sınır türleri durumdan yeniden hesaplanır (haritanın kuralı: isyan, sahipsizlik ya da hak iddiası → iddia). */
async function sinirlariDenetle(sayfa, s, ad) {
  const beklenen = await sayfa.evaluate(async () => {
    const { A } = window.__fetretV2;
    const M = await import("/games/fetret/motor/index.js");
    const durum = A.hamDurum();
    const veri = A.hamVeri();
    const il = {};
    const ilDurumu = new Map(M.ilDurumu(durum, veri).map((d) => [d.id, d]));
    for (const id of veri.bolgeSirasi) {
      const d = ilDurumu.get(id);
      const b = durum.bolgeler[id];
      il[id] = { sahip: b.asi ? `asi:${id}` : (b.sahip ?? `bos:${id}`), bos: !b.sahip && !b.asi, iddia: Boolean(b.asi || !b.sahip || (d?.hakIddia ?? []).length), sehzade: Boolean(veri.sehzade[b.sahip]) };
    }
    return il;
  });
  for (const b of s.sinirlar) {
    const [a, c] = [beklenen[b.a], beklenen[b.b]];
    const sa = a ? a.sahip : b.a;
    const sb = c ? c.sahip : b.b;
    // İki yanı da sahipsiz (isyansız) sınır iç sınırdır (ince düz çizgi); biri sahipsiz, isyanda ya da iddialıysa kesikli.
    const tur = a?.bos && c?.bos ? "ic" : a?.iddia || c?.iddia ? "iddia" : sa === sb ? "ic" : "devlet";
    assert.equal(b.tur, tur, `${ad}: ${b.a}-${b.b} sınır türü`);
  }
  return beklenen;
}

const ozet = [];
const yaz = (satir) => {
  ozet.push(satir);
  console.log(satir);
};

try {
  // ---------------------------------------------------------------- 1) yükleme yolları
  {
    // SVG haritaya dönüş yolu.
    const v3 = await ac(1440, 900, false, { ek: "harita=v3", tuval: false });
    await v3.sayfa.waitForSelector('[data-is="harita"] svg.harita-v3 [data-il]', { timeout: 20000 });
    assert.equal(await v3.sayfa.locator(".harita-tuval").count(), 0, "?harita=v3: tuval haritası kurulmaz");
    assert.deepEqual(v3.hatalar, [], "?harita=v3: hata olmamalı");
    await v3.baglam.close();

    // Yedek yol: bitmaprenderer'sız (görünen tuval 2D). Yazı ve süs kutularında gerçekten mürekkep var mı?
    const y2d = await ac(1440, 900, false, { ek: "tuval=2d" });
    for (let n = 0; n < 2; n++) {
      await y2d.sayfa.locator('[data-is="yakinlas"]').click();
      await durul(y2d.sayfa);
    }
    const olc2d = () => y2d.sayfa.evaluate(() => {
      const kok = document.querySelector(".harita-tuval");
      const s = kok.__sahne();
      const tuval = kok.querySelector(".ht-ust canvas.ht-katman");
      const c = tuval.getContext("2d");
      const [kr, tr] = [kok.getBoundingClientRect(), tuval.getBoundingClientRect()];
      const [ox, oy] = [tuval.width / tr.width, tuval.height / tr.height];
      /** Kutunun (ekran pikseli, köke göre) içindeki boyalı piksel oranı. */
      const dolu = ([x0, y0, x1, y1]) => {
        const [a, b] = [Math.max(0, Math.floor((x0 + kr.left - tr.left) * ox)), Math.max(0, Math.floor((y0 + kr.top - tr.top) * oy))];
        const [w, h] = [Math.min(tuval.width - a, Math.ceil((x1 - x0) * ox)), Math.min(tuval.height - b, Math.ceil((y1 - y0) * oy))];
        if (w <= 0 || h <= 0) return null;
        const p = c.getImageData(a, b, w, h).data;
        let n = 0;
        for (let i = 3; i < p.length; i += 4) if (p[i] > 40) n++;
        return n / (w * h);
      };
      const ekranda = (k) => k[0] >= 0 && k[1] >= 0 && k[2] <= s.gorunum.W && k[3] <= s.gorunum.Y;
      return {
        baglam: tuval.getContext("bitmaprenderer") ? "bitmaprenderer" : "2d",
        yazilar: s.yazilar.filter((e) => e.gorunur && ekranda(e.kutu)).map((e) => ({ ad: `${e.tur} "${e.metin}"`, oran: dolu(e.kutu) })),
        susler: s.susler.filter((d) => ekranda(d.kutu)).map((d) => ({ ad: d.r, gorunur: d.gorunur, oran: dolu(d.kutu) })),
      };
    });
    const olcum = await olc2d();
    // Kara süsleri yalnız en yakın düzeyde (LOD 2) çizilir.
    for (let n = 0; n < 2; n++) {
      await y2d.sayfa.locator('[data-is="yakinlas"]').click();
      await durul(y2d.sayfa);
    }
    olcum.susler = (await olc2d()).susler;
    assert.equal(olcum.baglam, "2d", "?tuval=2d: görünen tuval 2D olmalı");
    assert.ok(olcum.yazilar.length >= 20, `?tuval=2d: ekranda yazı ${olcum.yazilar.length}`);
    for (const e of olcum.yazilar) assert.ok(e.oran > 0.04, `?tuval=2d: ${e.ad} kutusunda mürekkep yok (${e.oran})`);
    const cizilen = olcum.susler.filter((d) => d.gorunur);
    assert.ok(cizilen.length >= 1, `?tuval=2d: ekranda çizilen kara süsü ${cizilen.length}`);
    for (const d of cizilen) assert.ok(d.oran > 0.15, `?tuval=2d: ${d.ad} süsü çizilmemiş (${d.oran})`);
    // Gizlenen süsün kutusunda süs çizimi olmaz: kutunun büyük bölümü boyalı değildir (yalnız üstündeki yazı ya da işaret).
    for (const d of olcum.susler.filter((d) => !d.gorunur)) assert.ok(d.oran < 0.6, `?tuval=2d: gizli ${d.ad} süsü çizilmiş görünüyor (${d.oran})`);
    assert.deepEqual(y2d.hatalar, [], "?tuval=2d: hata olmamalı");
    await y2d.baglam.close();
    yaz(`Yükleme: ?harita=v3 SVG haritayı açar; ?tuval=2d yolunda ${olcum.yazilar.length} yazının ve ${cizilen.length} süsün kutusunda mürekkep var.`);
  }

  // ---------------------------------------------------------------- 2-5) yerleşim, süsler, ayrıntı düzeyi, sahiplik
  let enCokSus = 0;
  for (const [w, h, dokunmatik] of BOYLAR) {
    const boy = `${w}x${h}`;
    const { baglam, sayfa, hatalar } = await ac(w, h, dokunmatik);
    const kokEl = sayfa.locator(".harita-tuval");
    const satirlar = [];
    const denetle = async (ad) => {
      await durul(sayfa);
      const s = await sahne(sayfa);
      const r = yerlesimDenetle(s);
      temizOlmali(r.sorun, `${boy} ${ad} (ölçek ${Math.round(s.gorunum.olc * 100) / 100})`);
      assert.equal(await kokEl.getAttribute("data-lod"), String(s.gorunum.lod), `${boy} ${ad}: data-lod`);
      assert.equal(s.doseme.eksik, 0, `${boy} ${ad}: eksik döşeme`);
      enCokSus = Math.max(enCokSus, r.sus);
      satirlar.push(`${ad} lod ${s.gorunum.lod}: ${r.yazi} yazı, ${r.sus} süs`);
      return s;
    };

    // Açılış: her ilin şehir işareti ve sahibinin bayrağı; şehzade sancakları başkentlerinde.
    const s0 = await denetle("açılış");
    assert.equal(s0.mod, "siyasi");
    const durum0 = await sayfa.evaluate(() => {
      const d = window.__fetretV2.A.hamDurum();
      return { bolgeler: Object.fromEntries(Object.entries(d.bolgeler).map(([id, b]) => [id, { sahip: b.sahip ?? null, kale: b.kale }])), sehzadeler: Object.fromEntries(Object.entries(d.sehzadeler).map(([p, x]) => [p, { hayatta: x.hayatta, konum: x.konum, durum: x.durum }])) };
    });
    // Merkez illerin (kök) işareti her yakınlıkta görünür (telefonda uzakta yalnız payitahtlar); kasabanınki (kökten kesilen küçük il) orta yakınlıkta belirir.
    for (const [id, b] of Object.entries(durum0.bolgeler)) {
      const isaret = s0.isaretler.find((i) => i.tur === "sehir" && i.il === id);
      assert.ok(isaret, `${boy}: ${id} şehir işareti kaydı`);
      assert.equal(isaret.gorunur, s0.gorunum.lod >= 1 || (w < 900 ? PAYITAHT.has(id) : !KASABA.has(id)), `${boy}: ${id} şehir işareti (LOD ${s0.gorunum.lod})`);
      assert.equal(isaret.bayrak, Boolean(b.sahip), `${boy}: ${id} bayrağı`);
      assert.equal(s0.iller[id].guc, b.sahip ?? "", `${boy}: ${id} sahibi`);
      assert.ok(s0.yazilar.some((e) => e.tur === "il" && e.il === id), `${boy}: ${id} il yazısı kaydı`);
    }
    for (const p of SEHZADELER) {
      const sancak = s0.isaretler.find((i) => i.tur === "sancak" && i.guc === p);
      const ilSayisi = Object.values(durum0.bolgeler).filter((b) => b.sahip === p).length;
      assert.equal(Boolean(sancak?.gorunur), ilSayisi > 0 && durum0.sehzadeler[p].hayatta && s0.gorunum.lod >= 1, `${boy}: ${p} sancağı`);
      if (sancak?.gorunur) assert.equal(durum0.bolgeler[sancak.il]?.sahip, p, `${boy}: ${p} sancağı kendi ilinde`);
      // Ordu işareti: hükümdar şehzade bulunduğu ilde, asker sayısıyla.
      const x = durum0.sehzadeler[p];
      if (x.hayatta && x.durum === "hukumdar" && x.konum) assert.ok(s0.ordular.some((o) => o.tur === "ordu" && o.p === p && o.il === x.konum && o.asker > 0), `${boy}: ${p} ordusu ${x.konum} ilinde`);
    }
    await sinirlariDenetle(sayfa, s0, `${boy} açılış`);
    assert.ok(s0.altin > 0, `${boy}: oyuncunun altın sınırı`);
    await sayfa.screenshot({ path: join(cikti, `${boy}-acilis.png`) });

    // Yakınlık merdiveni: bütün haritadan en yakına. Her adımda yerleşim; ayrıntı düzeyi kuralları.
    await sayfa.locator('[data-is="tamami"]').click();
    const tam = await denetle("tamamı");
    assert.equal(Math.round(tam.gorunum.w), HT.gorunum[2], `${boy}: "tamamı" bütün haritayı gösterir`);
    const lodlar = new Map([[tam.gorunum.lod, tam]]);
    let onceki = tam.gorunum.w;
    for (let n = 1; n <= 9; n++) {
      await yakinlastir(sayfa);
      const s = await denetle(`yakın ${n}`);
      assert.ok(s.gorunum.w <= onceki + 1e-6, `${boy}: yakınlaşınca görünüm daralır`);
      if (s.gorunum.w > onceki - 1e-6) break; // en yakın
      onceki = s.gorunum.w;
      lodlar.set(s.gorunum.lod, s);
      if (n === 3) await sayfa.screenshot({ path: join(cikti, `${boy}-yakin.png`) });
    }
    // En çok 6 kat; dar telefonda (380 pikselden dar) en yakın ayrıntı düzeyine yetecek kadar daha.
    const sonS = await sahne(sayfa);
    const enYakin = Math.min(HT.gorunum[2] / 6, Math.min(sonS.gorunum.W, (sonS.gorunum.Y * HT.gorunum[2]) / HT.gorunum[3]) / (1.9 * 1.02));
    assert.ok(Math.abs(onceki - enYakin) < 1, `${boy}: en yakın görünüm ${Math.round(enYakin)} birim (${onceki})`);
    assert.equal(sonS.gorunum.lod, 2, `${boy}: en yakında LOD 2`);
    const say = (s, turler) => s.yazilar.filter((e) => e.gorunur && turler.includes(e.tur)).length;
    // Uzak (LOD 0): şehir, liman, yer, boğaz adı yok. Yakın (LOD 2): yazı kaydı düzeye açılır.
    if (lodlar.has(0)) assert.equal(say(lodlar.get(0), ["sehir", "liman", "yer", "bogaz", "baskent", "ada"]), 0, `${boy}: uzakta şehir / liman / yer adı gizli`);
    // Kasabalar: uzakta (LOD 0) işaret de ad da yok; orta ve yakında her kasabanın işareti görünür.
    for (const [lod, s] of lodlar) {
      const kasabaIsareti = s.isaretler.filter((i) => i.tur === "sehir" && KASABA.has(i.il));
      assert.equal(kasabaIsareti.length, KASABA.size, `${boy}: kasaba işareti kayıtları`);
      assert.ok(kasabaIsareti.every((i) => i.gorunur === lod >= 1), `${boy}: LOD ${lod} görünümünde kasaba işaretleri ${lod >= 1 ? "görünür" : "gizli"}`);
      if (lod === 0) assert.equal(s.yazilar.filter((e) => e.gorunur && e.tur === "il" && KASABA.has(e.il)).length, 0, `${boy}: uzakta kasaba adı gizli`);
      // Kasabanın altında sahibinin adı yazılmaz (siyasi kip).
      for (const id of KASABA) if (s.mod === "siyasi" && durum0.bolgeler[id].sahip && s.iller[id].boya?.r) assert.equal(s.iller[id].ek, "", `${boy}: ${id} kasabasında sahip adı yok`);
    }
    for (const [lod, s] of lodlar) for (const e of s.yazilar) if (e.gorunur) assert.ok(e.lod <= lod, `${boy}: LOD ${lod} görünümünde ${e.tur} "${e.metin}" (LOD ${e.lod})`);
    // En yakın görünümde kaydırarak (klavye) dört yöne: yerleşim her durakta temiz; şehir ve liman adları görülür.
    let yakinAdlar = say(sonS, ["sehir", "liman", "yer", "baskent"]);
    await kokEl.focus();
    for (const tus of ["ArrowLeft", "ArrowLeft", "ArrowUp", "ArrowRight", "ArrowRight", "ArrowRight", "ArrowDown", "ArrowDown"]) {
      await sayfa.keyboard.press(tus);
      const s = await denetle(`kaydır ${tus.slice(5)}`);
      yakinAdlar = Math.max(yakinAdlar, say(s, ["sehir", "liman", "yer", "baskent"]));
    }
    assert.ok(yakinAdlar >= 2, `${boy}: yakında şehir / liman / yer adı görünür (${yakinAdlar})`);
    // Sancaklar uzakta (LOD 0) gizli: orada toprağın rengi ve adı konuşur; orta yakınlıkta (LOD 1) belirir.
    for (const [lod, s] of lodlar) {
      const sancaklar = s.isaretler.filter((i) => i.tur === "sancak" && !SEHZADELER.includes(i.guc));
      assert.ok(sancaklar.length > 5 && sancaklar.every((i) => i.gorunur === lod >= 1), `${boy}: LOD ${lod} görünümünde komşu sancakları`);
    }
    // Uzakta sarayı olan beyliklerin çoğu ya adıyla ya yuvarlak sancağıyla tanınır; yakında rozet yoktur.
    if (tam.gorunum.lod === 0) {
      const adli = new Set(tam.yazilar.filter((e) => e.tur === "ulke" && e.gorunur).map((e) => e.guc));
      const saraylar = Object.entries(HT.ulkeler).filter(([, u]) => u.tur === "saray").map(([id]) => id);
      const adsiz = saraylar.filter((id) => !adli.has(id) && !tam.rozetler.some((r) => r.guc === id));
      assert.ok(adsiz.length <= 3, `${boy}: uzakta kimliksiz beylikler: ${adsiz}`);
    }
    assert.deepEqual(sonS.rozetler, [], `${boy}: yakında rozet yok`);
    // Uzakta her şehzade ülkesinin adı toprağının üstünde yazar (Musa oyuna ilsiz başlar).
    if (lodlar.has(0)) assert.ok(say(tam, ["guc"]) >= 3, `${boy}: uzakta şehzade ülkelerinin adı`);

    // Beş kip: boya ve il adının altındaki ek değişir; yerleşim temiz kalır.
    await sayfa.locator('[data-is="tamami"]').click();
    await yakinlastir(sayfa);
    for (const mod of ["sadakat", "gelir", "kale", "arazi", "siyasi"]) {
      await kipSec(sayfa, mod);
      const s = await denetle(mod);
      assert.equal(s.mod, mod);
      assert.equal(await kokEl.getAttribute("data-mod"), mod);
      assert.equal(await sayfa.locator(`.v2-harita-kip[data-mod="${mod}"]`).getAttribute("aria-pressed"), "true");
      const ekler = Object.values(s.iller).map((il) => il.ek);
      if (mod === "gelir") assert.ok(ekler.every((ek) => /akçe/.test(ek)), `${boy}: gelir kipinde ek`);
      if (mod === "kale") assert.ok(ekler.every((ek) => /^sur \d/.test(ek)), `${boy}: kale kipinde ek`);
      if (mod === "arazi") assert.ok(ekler.every((ek) => ["ova", "kıyı", "dağlık"].includes(ek)), `${boy}: arazi kipinde ek`);
      if (mod !== "siyasi") {
        assert.ok(Object.values(s.iller).every((il) => il.boya?.r), `${boy} ${mod}: ısı kipinde düz boya`);
        assert.equal(s.altin, 0, `${boy} ${mod}: altın çizgi yalnız siyasi kipte`);
        // Kipin açıklaması: telefonda kip çubuğunun altında, geniş ekranda sol altta.
        assert.ok((await sayfa.locator(".h3-kip-notu:visible, .v2-harita-lejant:visible").count()) >= 1, `${boy} ${mod}: kip notu`);
      }
      if (mod === "arazi") {
        const renkler = new Set(Object.values(s.iller).map((il) => il.boya.r));
        assert.equal(renkler.size, 3, `${boy}: arazi kipinde üç renk (ova, kıyı, dağlık)`);
      }
    }
    assert.equal(await sayfa.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, `${boy}: yatay taşma`);
    const dom = await sayfa.evaluate(() => document.querySelectorAll('[data-is="harita"] *').length);
    assert.ok(dom <= DOM_BUTCESI, `${boy}: harita DOM öğesi ${dom} (bütçe ${DOM_BUTCESI})`);
    assert.deepEqual(hatalar, [], `${boy}: hata olmamalı`);
    yaz(`${boy}: ${satirlar.length} görünüm, çakışma 0; DOM ${dom}; ${satirlar.filter((x) => /^(açılış|tamamı|yakın [357])/.test(x)).join("; ")}`);
    await baglam.close();
  }
  assert.ok(enCokSus >= 3, `yakınlaşınca en az üç kara süsü birlikte görünmeli (en çok ${enCokSus})`);

  // Öteki üç şehzade (sahiplik ve güç adları değişir): telefon ve masaüstünde yakınlık merdiveni.
  for (const sehzade of SEHZADELER.filter((p) => p !== "mehmed")) {
    for (const [w, h, dokunmatik] of BOYLAR.slice(0, 2)) {
      const { baglam, sayfa, hatalar } = await ac(w, h, dokunmatik, { sehzade });
      let gorunum = 0;
      const gucAdlari = new Set();
      for (const adim of ["tamami", "yakinlas", "yakinlas", "yakinlas", "yakinlas"]) {
        await (adim === "yakinlas" ? yakinlastir(sayfa) : sayfa.locator(`[data-is="${adim}"]`).click());
        await durul(sayfa);
        const s = await sahne(sayfa);
        temizOlmali(yerlesimDenetle(s).sorun, `${sehzade} ${w}x${h} ${adim} ${gorunum}`);
        for (const e of s.yazilar) if (e.tur === "guc" && e.gorunur) gucAdlari.add(e.guc);
        // Güç adı görünen toprağın illerinde sahibin adı ayrıca yazılmaz; görünmeyenin illeri eki geri alır.
        // (Kasabada sahibin adı hiç yazılmaz: rengi, flaması ve Güçler listesi söyler.)
        for (const e of s.yazilar.filter((y) => y.tur === "il" && y.gorunur && SEHZADELER.includes(y.guc) && !KASABA.has(y.il))) {
          const adVar = s.yazilar.some((g) => g.tur === "guc" && g.guc === e.guc && g.gorunur);
          const bolgeVar = s.yazilar.some((g) => g.tur === "guc" && g.guc === e.guc);
          if (bolgeVar && adVar) assert.ok(true);
          else if (!bolgeVar || !adVar) assert.ok(e.ek !== "" || s.gorunum.lod === 0, `${sehzade} ${w}x${h}: ${e.metin} sahibi yazılı değil`);
        }
        gorunum++;
      }
      assert.ok(gucAdlari.size >= 1, `${sehzade} ${w}x${h}: en az bir güç adı görünür`);
      assert.deepEqual(hatalar, [], `${sehzade} ${w}x${h}: hata olmamalı`);
      await baglam.close();
    }
  }
  yaz("Öteki şehzadeler (Süleyman, İsa, Musa): telefon ve masaüstünde beşer görünüm, çakışma 0.");

  // ---------------------------------------------------------------- 5) kuşatma, isyan, hedef: durum değişince çizilir
  {
    const { baglam, sayfa, hatalar } = await ac(1440, 900, false);
    const once = await sahne(sayfa);
    assert.equal(once.ordular.filter((o) => o.tur === "kusatma").length, 0);
    // Ahit işareti ("kılıç kınında"): ahitli kardeşle ortak sınır varken o sınırın üstünde, kalan mevsimle; ahit bitince kalkar.
    assert.deepEqual(once.ahitler, [], "ahit yokken işaret yok");
    await sayfa.evaluate(() => {
      const { A } = window.__fetretV2;
      const d = structuredClone(A.hamDurum());
      d.bolgeler.ankara.sahip = "mehmed";
      d.bolgeler.eskisehir.sahip = "isa";
      d.ahitler.push({ a: "isa", b: "mehmed", tur: "ittifak", baslangic: d.tur, bitis: d.tur + 6 });
      A.durumYaz(d);
    });
    await durul(sayfa);
    const ahitli = await sahne(sayfa);
    assert.equal(ahitli.ahitler.length, 1, "ahit işareti çizilmedi");
    const isaret = ahitli.ahitler[0];
    assert.ok(isaret.q === "isa" && isaret.kalan === 6 && isaret.ittifak === true, `ahit işareti: ${JSON.stringify(isaret)}`);
    assert.deepEqual([...isaret.sinir].sort(), ["ankara", "eskisehir"], "işaret iki kardeşin ortak sınırında");
    await sayfa.evaluate(() => {
      const { A } = window.__fetretV2;
      const d = structuredClone(A.hamDurum());
      d.ahitler = [];
      d.bolgeler.ankara.sahip = null;
      d.bolgeler.eskisehir.sahip = null;
      A.durumYaz(d);
    });
    await durul(sayfa);
    assert.deepEqual((await sahne(sayfa)).ahitler, [], "ahit bitince işaret kalkar");
    await sayfa.evaluate(() => {
      const { A } = window.__fetretV2;
      const d = structuredClone(A.hamDurum());
      d.kusatmalar.bursa = { kim: "mehmed", baslangic: d.tur, ilerleme: 1, icerde: null };
      d.bolgeler.kocaeli.asi = { ad: "Ayaklanan ahali", guc: 12 };
      A.durumYaz(d);
    });
    await durul(sayfa);
    const s = await sahne(sayfa);
    const kusatma = s.ordular.find((o) => o.tur === "kusatma");
    assert.ok(kusatma && kusatma.il === "bursa" && kusatma.p === "mehmed" && kusatma.oran > 0 && kusatma.oran <= 1, `kuşatma işareti: ${JSON.stringify(kusatma)}`);
    assert.deepEqual(s.iller.kocaeli.boya, { asi: 1 }, "isyandaki il kesikli taramayla boyanır");
    assert.equal(s.iller.kocaeli.ek, "Ayaklanan ahali", "isyandaki ilin altında isyancının adı");
    const kocaeliSinirlari = s.sinirlar.filter((b) => b.a === "kocaeli" || b.b === "kocaeli");
    assert.ok(kocaeliSinirlari.length >= 2 && kocaeliSinirlari.every((b) => b.tur === "iddia"), "isyandaki ilin sınırları kesikli (iddia)");
    await sinirlariDenetle(sayfa, s, "kuşatma ve isyan");
    temizOlmali(yerlesimDenetle(s).sorun, "kuşatma ve isyan");
    // İl kartı: kuşatan ve kontrol eden.
    const bursa = s.isaretler.find((i) => i.tur === "sehir" && i.il === "bursa");
    const kr = await sayfa.locator(".harita-tuval").boundingBox();
    // Şehrin biraz altı: ilin içinde, işaretlerin dışında bir nokta aranır.
    const nokta = await sayfa.evaluate(
      ([kutu, kx, ky]) => {
        const kok = document.querySelector(".harita-tuval");
        for (const [dx, dy] of [[0, 34], [0, -44], [40, 20], [-40, 20], [0, 60]]) {
          const [x, y] = [kx + (kutu[0] + kutu[2]) / 2 + dx, ky + (kutu[1] + kutu[3]) / 2 + dy];
          if (document.elementFromPoint(x, y) === kok) return [x, y];
        }
        return null;
      },
      [bursa.kutu, kr.x, kr.y],
    );
    assert.ok(nokta, "Bursa'da tıklanacak nokta");
    await sayfa.mouse.click(nokta[0], nokta[1]);
    await durul(sayfa);
    const secili = await sahne(sayfa);
    assert.equal(secili.secili, "bursa", "tıklanan il seçilir");
    const kart = (await sayfa.locator(".h3-il-kart").innerText()).replace(/\s+/g, " ");
    assert.match(kart, /Kuşatan/, `il kartı kuşatanı söyler: ${kart}`);
    assert.match(kart, /Sahip/, "il kartı sahibi söyler");
    await sayfa.screenshot({ path: join(cikti, "1440x900-kusatma-isyan.png") });
    assert.deepEqual(hatalar, [], "kuşatma ve isyan: hata olmamalı");
    await baglam.close();
    yaz("Kuşatma ve isyan: işaret, kesikli sınır, isyancı adı ve il kartı durumla birlikte güncellenir.");
  }

  // ---------------------------------------------------------------- 6) etkileşim: fare ve klavye (1440x900)
  {
    const { baglam, sayfa, hatalar, cdp } = await ac(1440, 900, false);
    const kokEl = sayfa.locator(".harita-tuval");
    const kr = await kokEl.boundingBox();
    const ipucu = sayfa.locator(".v2-ipucu");
    /** İlin içinde, haritanın kendisine (kutulara değil) düşen bir ekran noktası. */
    const ilNoktasi = (id) =>
      sayfa.evaluate(
        ([id, kx, ky]) => {
          const kok = document.querySelector(".harita-tuval");
          const s = kok.__sahne();
          const capa = kok.querySelector(`.ht-capa[data-il="${id}"]`);
          const { x, y, w, h, olc, W, Y } = s.gorunum;
          const [bx, by] = [(W - w * olc) / 2, (Y - h * olc) / 2];
          const [a, b, c, d] = capa.__kutu();
          const ctx = document.createElement("canvas").getContext("2d");
          for (let j = 1; j < 12; j++)
            for (let i = 1; i < 12; i++) {
              const [mx, my] = [a + ((c - a) * i) / 12, b + ((d - b) * j) / 12];
              // Sınıra yapışık nokta olmasın: tıklamanın koordinatı tam piksele yuvarlanır.
              const pay = 3 / olc;
              const icte = (px, py) => ctx.isPointInPath(capa.__geo.yol, mx + px, my + py);
              if (!icte(0, 0) || !icte(pay, 0) || !icte(-pay, 0) || !icte(0, pay) || !icte(0, -pay)) continue;
              const [ex, ey] = [kx + bx + (mx - x) * olc, ky + by + (my - y) * olc];
              if (ex < kx + 4 || ey < ky + 4 || ex > kx + W - 4 || ey > ky + Y - 4) continue;
              if (document.elementFromPoint(ex, ey) === kok) return [ex, ey];
            }
          return null;
        },
        [id, kr.x, kr.y],
      );

    // Üzerine gelme: ipucu açılır (il adı ve sahibi); denize gidince kapanır.
    const ankara = await ilNoktasi("ankara");
    assert.ok(ankara, "Ankara'da nokta");
    await sayfa.mouse.move(ankara[0], ankara[1]);
    await ipucu.first().waitFor({ state: "visible", timeout: 3000 });
    assert.match(await ipucu.first().innerText(), /Ankara/, "üzerine gelince il ipucu");
    assert.equal(await kokEl.evaluate((el) => el.style.cursor), "pointer", "ilin üstünde imleç el");
    const s0 = await sahne(sayfa);
    assert.equal(s0.secili, null, "üzerine gelmek seçmez");
    // Deniz: Karadeniz'in ortası (kartuşun solu).
    const deniz = await sayfa.evaluate(
      ([kx, ky]) => {
        const s = document.querySelector(".harita-tuval").__sahne();
        const { x, y, w, h, olc, W, Y } = s.gorunum;
        return [kx + (W - w * olc) / 2 + (640 - x) * olc, ky + (Y - h * olc) / 2 + (300 - y) * olc];
      },
      [kr.x, kr.y],
    );
    await sayfa.mouse.move(deniz[0], deniz[1]);
    await ipucu.first().waitFor({ state: "hidden", timeout: 3000 });
    assert.equal(await kokEl.evaluate((el) => el.style.cursor), "", "denizde imleç olağan");

    // Tıklama: seçim, il kartı, ipucu.
    await sayfa.mouse.click(ankara[0], ankara[1]);
    await durul(sayfa);
    assert.equal((await sahne(sayfa)).secili, "ankara", "tıklanan il seçilir");
    assert.match(await sayfa.locator(".h3-il-kart").textContent(), /Ankara/, "il kartı dolar (yeni bilgisi yoksa gizlidir)");
    await ipucu.first().waitFor({ state: "visible", timeout: 3000 });
    assert.match(await ipucu.first().innerText(), /Ankara/, "seçilen ilin ipucu açılır");
    await sayfa.keyboard.press("Escape");

    // Sürükleme: görünüm kayar, seçim değişmez, tıklama sayılmaz. (Önce yakınlaş: bütün haritada kaydırılacak yer yok.)
    await yakinlastir(sayfa);
    await yakinlastir(sayfa);
    await durul(sayfa);
    const g1 = (await sahne(sayfa)).gorunum;
    const [mx, my] = [kr.x + kr.width / 2, kr.y + kr.height / 2];
    await sayfa.mouse.move(mx, my);
    await sayfa.mouse.down();
    await sayfa.mouse.move(mx - 80, my - 40, { steps: 6 });
    await sayfa.mouse.up();
    await durul(sayfa);
    const g2 = await sahne(sayfa);
    assert.ok(Math.abs(g2.gorunum.x - g1.x - 80 / g1.olc) < 1 && Math.abs(g2.gorunum.y - g1.y - 40 / g1.olc) < 1, `sürükleme görünümü kaydırır (${g2.gorunum.x - g1.x}, ${g2.gorunum.y - g1.y})`);
    assert.equal(g2.secili, "ankara", "sürükleme seçimi değiştirmez");

    // Tekerlek: imlecin altındaki nokta yerinde kalır.
    const onceNokta = await sayfa.evaluate(([cx, cy]) => {
      const s = document.querySelector(".harita-tuval").__sahne().gorunum;
      const r = document.querySelector(".harita-tuval").getBoundingClientRect();
      return [s.x + (cx - r.left - (s.W - s.w * s.olc) / 2) / s.olc, s.y + (cy - r.top - (s.Y - s.h * s.olc) / 2) / s.olc, s.w];
    }, [mx + 100, my + 50]);
    await cdp.send("Input.dispatchMouseEvent", { type: "mouseWheel", x: mx + 100, y: my + 50, deltaX: 0, deltaY: -120, pointerType: "mouse" });
    await durul(sayfa);
    const sonraNokta = await sayfa.evaluate(([cx, cy]) => {
      const s = document.querySelector(".harita-tuval").__sahne().gorunum;
      const r = document.querySelector(".harita-tuval").getBoundingClientRect();
      return [s.x + (cx - r.left - (s.W - s.w * s.olc) / 2) / s.olc, s.y + (cy - r.top - (s.Y - s.h * s.olc) / 2) / s.olc, s.w];
    }, [mx + 100, my + 50]);
    assert.ok(sonraNokta[2] < onceNokta[2], "tekerlek yakınlaştırır");
    assert.ok(Math.abs(sonraNokta[0] - onceNokta[0]) < 0.5 && Math.abs(sonraNokta[1] - onceNokta[1]) < 0.5, "tekerlek imlecin altındaki noktayı yerinde tutar");

    // Çift tıklama: iki kat yakınlaşır (sınıra dayanmadıysa), seçim değişmez.
    await sayfa.locator('[data-is="tamami"]').click();
    await durul(sayfa);
    const gTam = (await sahne(sayfa)).gorunum;
    await sayfa.mouse.dblclick(deniz[0], deniz[1]);
    await durul(sayfa);
    const gCift = await sahne(sayfa);
    assert.ok(Math.abs(gCift.gorunum.w - gTam.w / 2) < 1, `çift tıklama iki kat yakınlaştırır (${gTam.w} → ${gCift.gorunum.w})`);

    // Klavye: kök odaklanır; Sekme ilk ile gider; Enter seçer; ok tuşları, +, -, 0.
    await sayfa.locator('[data-is="tamami"]').click();
    await durul(sayfa);
    await kokEl.focus();
    await sayfa.keyboard.press("Tab");
    const odak = await sayfa.evaluate(() => ({ il: document.activeElement?.dataset?.il ?? null, capa: document.activeElement?.classList.contains("ht-capa"), gorunur: document.activeElement?.matches(":focus-visible") }));
    assert.ok(odak.capa && odak.il && odak.gorunur, `Sekme ilk il çapasına gider: ${JSON.stringify(odak)}`);
    await sayfa.keyboard.press("Enter");
    await durul(sayfa);
    assert.equal((await sahne(sayfa)).secili, odak.il, "Enter odaktaki ili seçer");
    await ipucu.first().waitFor({ state: "visible", timeout: 3000 });
    await sayfa.keyboard.press("Escape");
    // Çapaların sırası oyunun il sırasıdır; her birinin erişilebilir adı var.
    const capalar = await sayfa.evaluate(() => [...document.querySelectorAll(".ht-capa")].map((d) => ({ il: d.dataset.il ?? null, ulke: d.dataset.ulke ?? null, sehir: d.dataset.sehir ?? null, ad: d.getAttribute("aria-label"), olay: getComputedStyle(d).pointerEvents })));
    assert.deepEqual(capalar.filter((c) => c.il).map((c) => c.il), OYUN.bolgeler.map((b) => b.id), "il çapaları oyunun il sırasında");
    assert.ok(capalar.every((c) => c.ad && c.olay === "none"), "çapaların adı var; işaretçi olaylarını almazlar");
    assert.equal(capalar.filter((c) => c.ulke).length, Object.values(HT.ulkeler).filter((u) => u.tur === "saray").length, "her sarayın çapası");
    assert.equal(capalar.filter((c) => c.sehir === "istanbul").length, 1, "İstanbul çapası");

    await kokEl.focus();
    const k0 = (await sahne(sayfa)).gorunum;
    await sayfa.keyboard.press("+");
    await durul(sayfa);
    const k1 = (await sahne(sayfa)).gorunum;
    assert.ok(Math.abs(k1.w - k0.w / 1.4) < 1, "+ yakınlaştırır");
    await sayfa.keyboard.press("ArrowRight");
    await durul(sayfa);
    const k2 = (await sahne(sayfa)).gorunum;
    assert.ok(k2.x > k1.x, "sağ ok kaydırır");
    await sayfa.keyboard.press("-");
    await durul(sayfa);
    assert.ok((await sahne(sayfa)).gorunum.w > k2.w, "- uzaklaştırır");
    await sayfa.keyboard.press("+");
    await sayfa.keyboard.press("0");
    await durul(sayfa);
    assert.equal(Math.round((await sahne(sayfa)).gorunum.w), HT.gorunum[2], "0 bütün haritaya döner");

    // İstanbul işareti ve bir saray: ipucu.
    const ist = (await sahne(sayfa)).isaretler.find((i) => i.vinyet === "istanbul");
    await sayfa.mouse.click(kr.x + (ist.kutu[0] + ist.kutu[2]) / 2, kr.y + (ist.kutu[1] + ist.kutu[3]) / 2);
    await ipucu.first().waitFor({ state: "visible", timeout: 3000 });
    assert.match(await ipucu.first().innerText(), /Bizans/, "İstanbul işareti Bizans'ın ipucunu açar");
    await sayfa.keyboard.press("Escape");
    const saray = await sayfa.evaluate(
      ([kx, ky]) => {
        const kok = document.querySelector(".harita-tuval");
        const s = kok.__sahne().gorunum;
        const [bx, by] = [(s.W - s.w * s.olc) / 2, (s.Y - s.h * s.olc) / 2];
        const ctx = document.createElement("canvas").getContext("2d");
        for (const capa of kok.querySelectorAll(".ht-capa[data-ulke]")) {
          const [a, b, c, d] = capa.__kutu();
          for (let j = 1; j < 10; j++)
            for (let i = 1; i < 10; i++) {
              const [mx, my] = [a + ((c - a) * i) / 10, b + ((d - b) * j) / 10];
              if (!ctx.isPointInPath(capa.__geo.yol, mx, my)) continue;
              const [ex, ey] = [kx + bx + (mx - s.x) * s.olc, ky + by + (my - s.y) * s.olc];
              if (ex > kx + 4 && ey > ky + 4 && ex < kx + s.W - 4 && ey < ky + s.Y - 4 && document.elementFromPoint(ex, ey) === kok) return { ad: capa.getAttribute("aria-label"), x: ex, y: ey };
            }
        }
        return null;
      },
      [kr.x, kr.y],
    );
    assert.ok(saray, "tıklanacak saray");
    await sayfa.mouse.click(saray.x, saray.y);
    await ipucu.first().waitFor({ state: "visible", timeout: 3000 });
    assert.ok((await ipucu.first().innerText()).includes(saray.ad.split(" ")[0]), `saray ipucu: ${saray.ad}`);
    await sayfa.keyboard.press("Escape");

    // Güçler listesi: bir güce basınca toprakları vurgulanır; ikinci basış kaldırır.
    // Liste 1440 px'te kapalı başlar (harita-tuval.js GUCLER_ACIK_EN_AZ): başlığına dokununca açılır.
    const gucler = sayfa.locator(".h3-gucler").first();
    assert.equal(await gucler.evaluate((e) => e.open), false, "Güçler listesi dizüstünde kapalı başlar");
    await gucler.locator("> summary").click();
    const dugme = sayfa.locator('.h3-guc-dugme[data-guc="suleyman"]');
    await dugme.click();
    await durul(sayfa);
    assert.equal((await sahne(sayfa)).vurgu, "suleyman");
    assert.equal(await dugme.getAttribute("aria-pressed"), "true");
    assert.equal(await kokEl.getAttribute("data-vurgu"), "");
    await sayfa.screenshot({ path: join(cikti, "1440x900-vurgu.png") });
    await dugme.click();
    await durul(sayfa);
    assert.equal((await sahne(sayfa)).vurgu, null);
    assert.equal(await kokEl.getAttribute("data-vurgu"), null);
    assert.match(await dugme.innerText(), /\d+ il/, "Güçler listesinde il sayısı");
    // "Sınırlar yaklaşıktır" notu: açılınca lejant ve tarih notları kurulur.
    await sayfa.locator(".h3-not summary").click();
    await sayfa.locator(".h3-not .h3-lejant li").first().waitFor({ state: "visible", timeout: 3000 });
    assert.ok((await sayfa.locator(".h3-not .h3-lejant li").count()) >= 8, "lejant satırları");
    assert.ok((await sayfa.locator(".h3-not .h3-tarih-notlari dt").count()) >= 5, "tarih notları");
    await sayfa.locator(".h3-not summary").click();
    assert.deepEqual(hatalar, [], "fare ve klavye: hata olmamalı");
    await baglam.close();
    yaz("Fare ve klavye: üzerine gelme ipucu, tıklama seçimi, il kartı, sürükleme, tekerlek, çift tıklama, Sekme + Enter, ok / + / - / 0, İstanbul, saray, Güçler vurgusu, not.");
  }

  // ---------------------------------------------------------------- 6) etkileşim: dokunma (390x844)
  {
    const { baglam, sayfa, hatalar, cdp } = await ac(390, 844, true);
    const kokEl = sayfa.locator(".harita-tuval");
    const kr = await kokEl.boundingBox();
    const ipucu = sayfa.locator(".v2-ipucu");
    const dokun = async (x, y, sure = 40) => {
      await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y, id: 1 }] });
      await sayfa.waitForTimeout(sure);
      await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    };
    /** Ekranda görünen, haritanın kendisine düşen bir il noktası (oyuncunun ili dışında). */
    const ilNoktasi = () =>
      sayfa.evaluate(
        ([kx, ky]) => {
          const kok = document.querySelector(".harita-tuval");
          const s = kok.__sahne().gorunum;
          const [bx, by] = [(s.W - s.w * s.olc) / 2, (s.Y - s.h * s.olc) / 2];
          const ctx = document.createElement("canvas").getContext("2d");
          for (const capa of kok.querySelectorAll(".ht-capa[data-il]")) {
            const [a, b, c, d] = capa.__kutu();
            const [mx, my] = [(a + c) / 2, (b + d) / 2];
            if (!ctx.isPointInPath(capa.__geo.yol, mx, my)) continue;
            const [ex, ey] = [kx + bx + (mx - s.x) * s.olc, ky + by + (my - s.y) * s.olc];
            if (ex > kx + 30 && ey > ky + 30 && ex < kx + s.W - 30 && ey < ky + s.Y - 30 && document.elementFromPoint(ex, ey) === kok) return { il: capa.dataset.il, x: ex, y: ey };
          }
          return null;
        },
        [kr.x, kr.y],
      );

    // Açılış: dik telefonda harita bölmeyi boyuna doldurur (altta ve üstte boş şerit yok), en az 1,5 kat yakındır.
    const s0 = await sahne(sayfa);
    const beklenenEn = Math.min(HT.gorunum[2] / 1.5, (s0.gorunum.W * HT.gorunum[3]) / s0.gorunum.Y);
    assert.ok(Math.abs(s0.gorunum.w - beklenenEn) < 1, `telefonda açılış görünümü ${beklenenEn.toFixed(0)} birim (${s0.gorunum.w})`);
    assert.ok(s0.gorunum.olc * HT.gorunum[3] >= s0.gorunum.Y - 1, "açılışta harita bölmenin boyunu doldurmalı");
    if (s0.gorunum.lod === 0) assert.ok(s0.yazilar.some((e) => e.tur === "guc" && e.gorunur), "telefonda açılışta ülke adı");

    // Tek dokunuş: kısa bir beklemeden sonra seçer (çift dokunma olabilir), ipucu açılır.
    const hedef = await ilNoktasi();
    assert.ok(hedef, "dokunulacak il");
    await dokun(hedef.x, hedef.y);
    assert.equal((await sahne(sayfa)).secili, null, "dokunuş hemen seçmez (çift dokunma beklenir)");
    await sayfa.waitForFunction((il) => document.querySelector(".harita-tuval").__sahne().secili === il, hedef.il, { timeout: 3000 });
    await ipucu.first().waitFor({ state: "visible", timeout: 3000 });
    await sayfa.screenshot({ path: join(cikti, "390x844-secim.png") });
    // İpucunu kapat (telefonda sayfa biçiminde açılır; kapatma düğmesi var).
    const kapat = sayfa.locator(".v2-ipucu-kapat");
    if (await kapat.count()) await kapat.first().click();
    else await sayfa.keyboard.press("Escape");
    await ipucu.first().waitFor({ state: "hidden", timeout: 3000 });
    await durul(sayfa);

    // Basılı tutma: ipucu açılır, seçim değişmez.
    const baska = await sayfa.evaluate(
      ([kx, ky, secili]) => {
        const kok = document.querySelector(".harita-tuval");
        const s = kok.__sahne().gorunum;
        const [bx, by] = [(s.W - s.w * s.olc) / 2, (s.Y - s.h * s.olc) / 2];
        const ctx = document.createElement("canvas").getContext("2d");
        for (const capa of kok.querySelectorAll(".ht-capa[data-il]")) {
          if (capa.dataset.il === secili) continue;
          const [a, b, c, d] = capa.__kutu();
          for (let j = 1; j < 8; j++)
            for (let i = 1; i < 8; i++) {
              const [mx, my] = [a + ((c - a) * i) / 8, b + ((d - b) * j) / 8];
              if (!ctx.isPointInPath(capa.__geo.yol, mx, my)) continue;
              const [ex, ey] = [kx + bx + (mx - s.x) * s.olc, ky + by + (my - s.y) * s.olc];
              if (ex > kx + 30 && ey > ky + 30 && ex < kx + s.W - 30 && ey < ky + s.Y - 30 && document.elementFromPoint(ex, ey) === kok) return { il: capa.dataset.il, ad: capa.getAttribute("aria-label"), x: ex, y: ey };
            }
        }
        return null;
      },
      [kr.x, kr.y, hedef.il],
    );
    assert.ok(baska, "basılı tutulacak il");
    await dokun(baska.x, baska.y, 700);
    await ipucu.first().waitFor({ state: "visible", timeout: 3000 });
    assert.ok((await ipucu.first().innerText()).includes(baska.ad.split(" ")[0]), `basılı tutunca ${baska.ad} ipucu`);
    await sayfa.waitForTimeout(450);
    assert.equal((await sahne(sayfa)).secili, hedef.il, "basılı tutma seçimi değiştirmez");
    if (await kapat.count()) await kapat.first().click();
    else await sayfa.keyboard.press("Escape");
    await ipucu.first().waitFor({ state: "hidden", timeout: 3000 });
    await durul(sayfa);

    // Çift dokunma: iki kat yakınlaşır, seçim yapmaz.
    const g0 = (await sahne(sayfa)).gorunum;
    await dokun(baska.x, baska.y);
    await sayfa.waitForTimeout(90);
    await dokun(baska.x, baska.y);
    await durul(sayfa);
    await sayfa.waitForTimeout(400);
    const g1 = await sahne(sayfa);
    assert.ok(Math.abs(g1.gorunum.w - g0.w / 2) < 1, `çift dokunma iki kat yakınlaştırır (${g0.w} → ${g1.gorunum.w})`);
    assert.equal(g1.secili, hedef.il, "çift dokunma seçim yapmaz");
    assert.equal(await ipucu.count(), 0, "çift dokunma ipucu açmaz");

    // Tek parmakla sürükleme: kayar; çimdik: yakınlaşır ve uzaklaşır; ikisi de seçim yapmaz.
    const [mx, my] = [kr.x + kr.width / 2, kr.y + kr.height / 2];
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: mx, y: my, id: 1 }] });
    for (let i = 1; i <= 8; i++) {
      await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: mx + i * 10, y: my + i * 5, id: 1 }] });
      await sayfa.waitForTimeout(16);
    }
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await durul(sayfa);
    const g2 = await sahne(sayfa);
    assert.ok(Math.abs(g2.gorunum.x - g1.gorunum.x + 80 / g1.gorunum.olc) < 1.5, `sürükleme görünümü kaydırır (${g2.gorunum.x - g1.gorunum.x})`);
    const parmak = (d) => [
      { x: mx - d, y: my, id: 1 },
      { x: mx + d, y: my, id: 2 },
    ];
    const cimdik = async (a, b) => {
      await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: parmak(a) });
      for (let i = 1; i <= 12; i++) {
        await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: parmak(a + ((b - a) * i) / 12) });
        await sayfa.waitForTimeout(16);
      }
      await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
      await durul(sayfa);
      return sahne(sayfa);
    };
    const g3 = await cimdik(120, 60);
    assert.ok(Math.abs(g3.gorunum.w - g2.gorunum.w * 2) < 2, `çimdik kapanınca iki kat uzaklaşır (${g2.gorunum.w} → ${g3.gorunum.w})`);
    const g4 = await cimdik(50, 150);
    // En yakın görünüm haritanın altıda biridir (200 birim); üç kat ondan dara inerse orada durur.
    assert.ok(Math.abs(g4.gorunum.w - Math.max(200, g3.gorunum.w / 3)) < 2, `çimdik açılınca üç kat yakınlaşır (${g3.gorunum.w} → ${g4.gorunum.w})`);
    assert.equal(g4.secili, hedef.il, "sürükleme ve çimdik seçimi değiştirmez");
    temizOlmali(yerlesimDenetle(g4).sorun, "çimdikten sonra");
    // Katmanlar: siyasi tuval parçalı (her parça 0,9 Mpx'in altında), kaba alt katman ve üst katman var.
    const katman = await sayfa.evaluate(() => {
      const kok = document.querySelector(".harita-tuval");
      const boy = (sec) => [...kok.querySelectorAll(sec)].map((c) => c.width * c.height);
      return { siyasi: boy(".ht-siyasi canvas"), kaba: boy(".ht-kaba canvas"), ust: boy(".ht-ust canvas"), saydamlik: Number(getComputedStyle(kok.querySelector(".ht-siyasi-kap")).opacity), doseme: kok.querySelectorAll(".ht-duzey img").length };
    });
    assert.ok(katman.siyasi.length >= 2 && katman.siyasi.every((p) => p <= 0.95e6), `siyasi katman parçaları: ${katman.siyasi}`);
    assert.equal(katman.kaba.length, 1, "kaba siyasi katman");
    assert.equal(katman.ust.length, 1, "üst katman");
    assert.ok(katman.saydamlik > 0.6 && katman.saydamlik < 0.95, `siyasi boya arazinin üstüne yarı saydam serilir (${katman.saydamlik})`);
    assert.ok(katman.doseme > 0 && katman.doseme <= 48, `bellekteki döşeme sayısı ${katman.doseme}`);
    const dom = await sayfa.evaluate(() => document.querySelectorAll('[data-is="harita"] *').length);
    assert.ok(dom <= DOM_BUTCESI, `telefonda harita DOM öğesi ${dom} (bütçe ${DOM_BUTCESI})`);
    assert.deepEqual(hatalar, [], "dokunma: hata olmamalı");
    await baglam.close();
    yaz(`Dokunma: tek dokunuş seçimi, basılı tutma ipucu, çift dokunma, sürükleme, çimdik; siyasi katman ${katman.siyasi.length} parça; DOM ${dom}.`);
  }

  // ---------------------------------------------------------------- yavaş tarayıcı: harita beyaz kalmaz
  // Safari'nin motorunda ve eski telefonda çizimsiz kare bile uzun sürer. Zamanlayıcı bu süreyi çizime yazınca karede
  // tek adıma iniyor, siyasi boya hiç gelmiyordu (kara beyaz). Saniyede ~15 kare, karede 18 ms yabancı iş taklit edilir.
  {
    const baglam = await tarayici.newContext({ viewport: { width: 390, height: 664 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true, locale: "tr-TR" });
    const sayfa = await baglam.newPage();
    await sayfa.addInitScript(() => {
      const kare = window.requestAnimationFrame.bind(window);
      window.requestAnimationFrame = (f) =>
        kare(() =>
          setTimeout(
            () =>
              kare((t) => {
                f(t);
                const bas = performance.now();
                while (performance.now() - bas < 18);
              }),
            35,
          ),
        );
    });
    await sayfa.goto(adres("sehzade=mehmed&mod=esnek&zorluk=sehzade&tohum=yavas"), { waitUntil: "load" });
    await sayfa.waitForSelector('[data-is="harita"][data-hazir="1"]', { timeout: 30000 });
    const bas = Date.now();
    const cizildi = (secici) => sayfa.waitForFunction((s) => [...document.querySelectorAll(s)].every((k) => k.width > 300), secici, { timeout: 15000 }).then(() => Date.now() - bas);
    const renk = await cizildi(".ht-kaba canvas").catch(() => Infinity);
    const butun = await cizildi(".ht-katman").catch(() => Infinity);
    assert.ok(renk < 6000, `yavaş tarayıcıda siyasi boya ${renk} ms'de gelmeli (< 6000)`);
    assert.ok(butun < 15000, `yavaş tarayıcıda bütün katmanlar ${butun} ms'de çizilmeli (< 15000)`);
    await baglam.close();
    yaz(`Yavaş tarayıcı (saniyede ~15 kare): renkler ${renk} ms, bütün katmanlar ${butun} ms.`);
  }

  if (toplanan.size) {
    for (const [sorun, yerler] of toplanan) console.log(`ÇAKIŞMA ${sorun}: ${yerler.length} görünüm (${yerler.slice(0, 4).join("; ")})`);
    throw new Error(`${toplanan.size} ayrı çakışma`);
  }
  console.log(`FETRET tuval haritası: tüm denetimler geçti. Ekran görüntüleri: ${cikti}`);
} finally {
  await tarayici.close();
  sunucu.close();
}
