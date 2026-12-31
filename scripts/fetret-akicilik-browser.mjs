// FETRET akıcılık tarayıcı testi: saat akarken gün hesabı ayrı iş parçacığındadır ve ekran karelere bölünerek yenilenir.
//   1) gün işçisi gerçekten açılır; işçiyle akan oyun, aynı oyun kodu ve aynı kararlarla işçisiz oyunla aynı günde
//      birebir aynı durumdadır (tarayıcının kendi kopyalama yolu ve modül yükleyicisiyle).
//   2) saat akarken ana iş parçacığında motor günü işlenmez: günün hesabı sayfanın betiğinde görünmez.
//   3) panel yerinde yenilenir: günlerce akan saatten sonra on sekmenin her birinde içerik, baştan çizilmiş panelle
//      aynıdır; kaydırma yeri ve odaktaki düğme korunur; telefonda kapalı çekmece çizilmez, açılınca günceldir.
//   4) işçi açılamazsa (?isci=0) oyun yine akar.
// Kullanım: node scripts/fetret-akicilik-browser.mjs [--serve public]
import assert from "node:assert/strict";
import { resolve } from "node:path";
import { chromium } from "playwright";
import { PANELLER, PANEL_BOLUMU, paneleGit } from "./fetret-sekme-yardimci.mjs";
import { createStaticGameServer } from "./static-game-server.mjs";

const arg = (ad, varsayilan) => {
  const i = process.argv.indexOf(`--${ad}`);
  return i > 0 ? process.argv[i + 1] : varsayilan;
};
const sunucu = createStaticGameServer(resolve(arg("serve", "public")));
await new Promise((tamam) => sunucu.listen(0, "127.0.0.1", tamam));
const kok = `http://127.0.0.1:${sunucu.address().port}/games/fetret/arayuz/v2/index.html`;
const tarayici = await chromium.launch({ headless: true, executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined, args: ["--no-sandbox"] });

async function ac({ en = 1440, boy = 900, sehzade = "mehmed", sorgu = "" } = {}) {
  const dar = en < 900;
  const baglam = await tarayici.newContext({ viewport: { width: en, height: boy }, isMobile: dar, hasTouch: dar, locale: "tr-TR" });
  const p = await baglam.newPage();
  const hatalar = [];
  p.on("console", (m) => m.type() === "error" && hatalar.push(m.text()));
  p.on("pageerror", (h) => hatalar.push(h.message));
  await p.goto(`${kok}?sehzade=${sehzade}&mod=esnek&zorluk=sehzade&tohum=akici&harita=tuval${sorgu}`);
  await p.waitForSelector('[data-is="harita"][data-hazir="1"]', { timeout: 60000 });
  // Kararlar ve pencereler kendiliğinden kapatılır: seçilen hep ilk seçenektir, oyun iki sayfada da aynı gider.
  await p.evaluate(() => {
    const { A } = window.__fetretV2;
    window.__kararlar = () => {
      for (let i = 0; i < 30 && A.bekleyenKarar(); i++) A.kararVer(A.bekleyenKarar().secenekler[0].id);
    };
    // Bekleyen kararı verir, geçiş sahnesini ve açık pencereyi oyuncu gibi kapatır; kapattığı bir şey varsa true döner.
    window.__kapat = () => {
      const karar = Boolean(A.bekleyenKarar());
      window.__kararlar();
      const sahne = document.querySelector('[data-is="gecis"]:not([hidden])');
      sahne?.click();
      const pencere = document.querySelector('[data-is="ek-katman"]:not([hidden]) [data-is="pencere-kapat"]');
      pencere?.click();
      return karar || Boolean(sahne) || Boolean(pencere);
    };
    window.__kararlar();
  });
  return { baglam, p, hatalar };
}

/** Saati en yüksek hızda `gun`e dek akıtır (görünür Oynat düğmesiyle); her günün durumunu okuyup hedef gününkini döndürür. */
const akit = (p, gun) =>
  p.evaluate(
    (gun) =>
      new Promise((tamam, hata) => {
        const { A } = window.__fetretV2;
        A.hizAyarla(5);
        const son = performance.now() + 60000;
        const kare = () => {
          const d = A.hamDurum();
          if (d.gun === gun) {
            if (A.saatDurumu().calisiyor) A.oynatDuraklat();
            const metin = JSON.stringify(d);
            // O gün çıkan karar, sahne ve pencereler de (savaş raporunun ardından mevsim özeti) sırayla kapatılır ki
            // arkadaki düğmelere basılabilsin; üç kare üst üste açık bir şey kalmayınca biter.
            let bos = 0;
            const topla = () => {
              bos = window.__kapat() ? 0 : bos + 1;
              if (performance.now() > son) return hata(new Error("pencereler kapanmadı"));
              return bos >= 3 ? tamam(metin) : requestAnimationFrame(topla);
            };
            return topla();
          }
          if (d.gun > gun || performance.now() > son) return hata(new Error(`gün ${d.gun}, hedef ${gun}`));
          window.__kapat();
          if (!A.saatDurumu().calisiyor) document.querySelector('[data-is="oynat"]').click();
          requestAnimationFrame(kare);
        };
        kare();
      }),
    gun,
  );

const HEDEF = 110;
// 1) ve 2) işçiyle akan oyun
const a = await ac();
await a.p.waitForFunction(() => window.__fetretV2.A.ustCubuk() !== null);
for (let i = 0; i < 60 && !a.p.workers().some((w) => w.url().endsWith("/gun-isci.js")); i++) await a.p.waitForTimeout(100);
assert.ok(a.p.workers().some((w) => w.url().endsWith("/gun-isci.js")), "gün işçisi açılmalı");
const cdp = await a.baglam.newCDPSession(a.p);
await cdp.send("Profiler.enable");
await cdp.send("Profiler.start");
const iscili = await akit(a.p, HEDEF);
const { profile } = await cdp.send("Profiler.stop");
const anaMotor = profile.nodes.filter((n) => n.callFrame.functionName === "gunuIlerlet" && n.hitCount >= 0).length;
assert.equal(anaMotor, 0, "saat akarken gün ana iş parçacığında işlenmez");

// İşçisiz oyun: aynı kararlar, gün gün.
const b = await ac({ sorgu: "&isci=0" });
assert.equal(b.p.workers().length, 0, "?isci=0 işçiyi açmaz");
const iscisiz = await b.p.evaluate((gun) => {
  const { A } = window.__fetretV2;
  A.hizAyarla(5);
  for (let i = 0; i < 5000 && A.hamDurum().gun < gun; i++) {
    window.__kararlar();
    if (!A.saatDurumu().calisiyor) A.oynatDuraklat();
    A.saatKare(50);
  }
  return JSON.stringify(A.hamDurum());
}, HEDEF);
assert.equal(iscili.length, iscisiz.length);
assert.equal(iscili, iscisiz, "işçiyle ve işçisiz oyun aynı günde aynı durumda");
// 4) işçisiz saat da akar
const bas = await b.p.evaluate(() => window.__fetretV2.A.hamDurum().gun);
await b.p.evaluate(() => {
  const { A } = window.__fetretV2;
  window.__kararlar();
  if (A.saatDurumu().calisiyor) A.oynatDuraklat(); // yukarıda saat elle yürütüldü: kare döngüsü düğmeyle başlar
  document.querySelector('[data-is="oynat"]').click();
});
await b.p.waitForFunction((g) => window.__fetretV2.A.hamDurum().gun > g || window.__fetretV2.A.bekleyenKarar(), bas, { timeout: 15000 });
assert.deepEqual(b.hatalar, []);
await b.baglam.close();
console.log(`Gün işçisi: ${HEDEF}. günde işçiyle ve işçisiz oyun birebir aynı; motor günü sayfanın iş parçacığında hiç çalışmadı.`);

// 3) panel yerinde yenilenir
assert.equal(PANELLER.length, 10);
assert.equal(await a.p.locator(".v2-sekme[role=tab]").count(), 5, "beş bölüm");
let gun = HEDEF;
for (const s of PANELLER) {
  await paneleGit(a.p, s);
  await a.p.evaluate(() => {
    const g = document.querySelector('[data-is="panel-govde"]');
    g.scrollTop = 160;
    window.__kaydirma = g.scrollTop;
  });
  gun += 12;
  await akit(a.p, gun);
  // Saat durunca panel gecikmeden günceldir.
  await a.p.waitForTimeout(400);
  const r = await a.p.evaluate(({ s, bolum }) => {
    const g = document.querySelector('[data-is="panel-govde"]');
    // Ölçüm için baştan çizim: başka sekmeye geçilip dönülür. Kimlikler sayaçtan gelir, karşılaştırmada sayılmaz.
    const sade = () => g.innerHTML.replace(/ (id|aria-describedby|aria-labelledby|aria-controls)="[^"]*"/g, "").replace(/ hidden=""/g, " hidden");
    const kaydirma = Math.round(g.scrollTop);
    const yamali = sade();
    const git = (id) => {
      document.querySelector(`.v2-sekme[data-bolum="${bolum[id]}"]`).click();
      document.querySelector(`.v2-altsekme[data-sekme="${id}"]`)?.click();
    };
    git(s === "divan" ? "iller" : "divan");
    git(s);
    return { kaydirma, beklenen: Math.round(Math.min(window.__kaydirma, g.scrollHeight - g.clientHeight)), yamali, taze: sade() };
  }, { s, bolum: PANEL_BOLUMU });
  if (r.yamali !== r.taze) {
    let i = 0;
    while (r.yamali[i] === r.taze[i]) i++;
    assert.fail(`${s}: yerinde yenilenen panel baştan çizilenle aynı değil\n  yamalı: …${r.yamali.slice(Math.max(0, i - 120), i + 160)}\n  taze:   …${r.taze.slice(Math.max(0, i - 120), i + 160)}`);
  }
  if (r.beklenen > 0) assert.ok(r.kaydirma > 0, `${s}: kaydırma yeri korunur (${r.kaydirma}, beklenen ${r.beklenen} dolayı)`);
}
// Odaktaki düğme saat akarken yerinde kalır.
await paneleGit(a.p, "ordu");
const odak = a.p.locator('[data-is="panel-govde"] button.v2-bolum-ac').first();
await odak.focus();
await akit(a.p, gun + 10);
assert.equal(await odak.evaluate((d) => d === document.activeElement), true, "odak panel yenilenince kaybolmaz");
assert.deepEqual(a.hatalar, []);
await a.baglam.close();
console.log("Panel: on sekmede de yerinde yenileme baştan çizimle aynı; kaydırma ve odak yerinde.");

// Telefon: kapalı çekmecenin içi çizilmez, açılınca günceldir.
const t = await ac({ en: 390, boy: 844 });
await t.p.evaluate(() => {
  const g = document.querySelector('[data-is="panel-govde"]');
  window.__degisen = 0;
  new MutationObserver((l) => (window.__degisen += l.length)).observe(g, { childList: true, subtree: true, characterData: true });
});
await akit(t.p, 80);
assert.equal(await t.p.evaluate(() => window.__degisen), 0, "kapalı çekmecede panel yeniden çizilmez");
await t.p.keyboard.press("Escape"); // karar betikle verilince odak portreye döner ve ipucu sayfası açılabilir
await t.p.locator('.v2-alt-dugme[data-bolum="divan"]').click();
await t.p.waitForFunction(() => document.querySelector('[data-is="panel"]').dataset.cekmece !== "kapali");
const tel = await t.p.evaluate(() => {
  const u = window.__fetretV2.A.ustCubuk();
  return { yazi: document.querySelector('[data-is="divan-gucu"] strong').textContent, ep: `${u.divan.ep}/${u.divan.epToplam}` };
});
assert.ok(tel.yazi.replace(/\s/g, "").includes(tel.ep), `açılan panel güncel (${tel.yazi}, beklenen ${tel.ep})`);
assert.deepEqual(t.hatalar, []);
await t.baglam.close();
console.log("Telefon: kapalı çekmece çizilmedi, açılınca güncel.");

await tarayici.close();
sunucu.close();
console.log("FETRET akıcılık testi geçti.");
