// Zaman Çarkı önizleme sayfasını başsız tarayıcıda sınar.
// Kullanım: node scripts/fetret-zaman-carki-browser.mjs [ekran-görüntüsü-klasörü]
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { chromium } from "playwright";
import { createStaticGameServer } from "./static-game-server.mjs";

const cikti = process.argv[2] ?? null;
if (cikti) await mkdir(cikti, { recursive: true });

const sunucu = createStaticGameServer("public/games/fetret");
await new Promise((tamam) => sunucu.listen(0, "127.0.0.1", tamam));
const adres = `http://127.0.0.1:${sunucu.address().port}/onizleme/zaman-carki.html`;
const tarayici = await chromium.launch({
  headless: true,
  executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined,
  args: ["--no-sandbox"],
});
const hatalar = [];

async function sayfaAc(gorunum) {
  const baglam = await tarayici.newContext({ viewport: gorunum });
  const sayfa = await baglam.newPage();
  sayfa.on("pageerror", (h) => hatalar.push(String(h)));
  sayfa.on("console", (m) => m.type() === "error" && hatalar.push(m.text()));
  await sayfa.goto(adres);
  await sayfa.waitForSelector(".zc-ana");
  return sayfa;
}
const gun = (sayfa) => sayfa.evaluate(() => window.fetretSaat.gun);
const cek = async (sayfa, ad) => cikti && sayfa.screenshot({ path: join(cikti, `${ad}.png`) });

try {
  const s = await sayfaAc({ width: 1100, height: 700 });
  assert.equal(await s.textContent(".zc-gun"), "1 Ağustos 1402");
  assert.equal(await s.getAttribute("#cark", "data-durum"), "duruyor", "oyun duraklamış açılır");
  await cek(s, "1-masaustu-acilis");

  // Adım: bir gün, bir hafta.
  await s.click('[data-adim="gun"]');
  await s.waitForFunction(() => window.fetretSaat.gun === 1 && !window.fetretSaat.calisiyor);
  await s.click('[data-adim="hafta"]');
  await s.waitForFunction(() => window.fetretSaat.gun === 8 && !window.fetretSaat.calisiyor);
  assert.equal(await s.textContent(".zc-gun"), "9 Ağustos 1402");

  // Akan zaman: hız 5'te ilerler, boşluk duraklatır.
  await s.keyboard.press("5");
  await s.keyboard.press("Space");
  assert.equal(await s.getAttribute("#cark", "data-durum"), "akiyor");
  await s.waitForFunction(() => window.fetretSaat.gun >= 14);
  await s.keyboard.press("Space");
  assert.equal(await s.getAttribute("#cark", "data-durum"), "duruyor");
  const durdugu = await gun(s);
  await s.waitForTimeout(250);
  assert.equal(await gun(s), durdugu, "duraklatınca gün ilerlemez");
  assert.match(await s.textContent(".zc-durum"), /Sen duraklattın/);

  // Mevsim sonu adımı, mevsim kapanışını işleyip güzün ilk gününde özetle durur.
  await s.click('[data-adim="mevsim"]');
  await s.waitForFunction(() => !window.fetretSaat.calisiyor);
  assert.equal(await s.textContent(".zc-gun"), "1 Eylül 1402");
  assert.match(await s.textContent(".zc-durum"), /Mevsim kapandı/);

  // "Sonraki olay": mevsim özetlerini atlamaz, Bayezid'in vefatında (9 Mart 1403) durmalı.
  await s.uncheck("#mevsimDur");
  await s.click('[data-adim="olay"]');
  await s.waitForFunction(() => !window.fetretSaat.calisiyor, null, { timeout: 30000 });
  assert.equal(await s.textContent(".zc-gun"), "9 Mart 1403");
  assert.match(await s.textContent(".zc-durum"), /kişi hakkında/);
  await cek(s, "2-masaustu-olayda-durdu");

  // Tehlike: hız 2 ile sınırlanır ve uyarı görünür.
  await s.check("#tehlike");
  assert.equal(await s.isVisible(".zc-uyari"), true);
  assert.equal(await s.getAttribute('[data-hiz="5"]', "data-kisik"), "evet");
  await s.uncheck("#tehlike");

  // Tur tur: hız basamakları gizlenir, saat kendiliğinden akmaz, ana düğme mevsimi bitirir.
  await s.click('[data-bicim="tur"]');
  assert.equal(await s.isHidden(".zc-hizlar"), true);
  assert.equal(await s.getAttribute(".zc-ana", "aria-label"), "Mevsimi bitir");
  const once = await gun(s);
  await s.waitForTimeout(250);
  assert.equal(await gun(s), once);
  await s.click(".zc-ana");
  await s.waitForFunction(() => !window.fetretSaat.calisiyor);
  assert.equal(await s.textContent(".zc-gun"), "1 Haziran 1403");
  await cek(s, "3-masaustu-tur-tur");

  // Kayıt: yenileyince gün ve biçim korunur, saat duraklamış açılır.
  await s.reload();
  await s.waitForSelector(".zc-ana");
  assert.equal(await s.textContent(".zc-gun"), "1 Haziran 1403");
  assert.equal(await s.getAttribute("#cark", "data-bicim"), "tur");
  assert.equal(await s.getAttribute("#cark", "data-durum"), "duruyor");

  // Dil.
  await s.selectOption("#dil", "en");
  assert.equal(await s.textContent(".zc-gun"), "1 June 1403");
  assert.equal(await s.getAttribute(".zc-ana", "aria-label"), "End season");
  await s.selectOption("#dil", "pl");
  assert.equal(await s.textContent(".zc-gun"), "1 czerwca 1403");

  // Telefon: çark alta sabitlenir, yatay taşma olmaz, dokunma hedefleri yeterince büyüktür.
  const m = await sayfaAc({ width: 375, height: 812 });
  const olcu = await m.evaluate(() => {
    const c = document.getElementById("cark").getBoundingClientRect();
    const kucuk = [...document.querySelectorAll("#cark button")]
      .filter((b) => b.offsetParent)
      .map((b) => b.getBoundingClientRect())
      .filter((r) => r.height < 40);
    return {
      alt: Math.round(c.bottom),
      genislik: Math.round(c.width),
      tasma: document.documentElement.scrollWidth > innerWidth,
      kucuk: kucuk.length,
    };
  });
  assert.deepEqual(olcu, { alt: 812, genislik: 375, tasma: false, kucuk: 0 });
  await cek(m, "4-telefon-acilis");

  assert.deepEqual(hatalar, [], "önizleme: konsol hatası olmamalı");

  // ------------------------------------------------------------------------------------------
  // Canlı oyun: çark mevsim motoruna bağlı.
  // ------------------------------------------------------------------------------------------
  // Zaman Çarkı eski arayüzdedir: bu sürümden beri yalnız ?v2=0 ile açılır (bayraksız adres yeni arayüze yönlenir).
  const oyunAdresi = `${adres.replace("onizleme/zaman-carki.html", "index.html")}?v2=0`;
  async function oyunAc(gorunum, sorgu) {
    const baglam = await tarayici.newContext({ viewport: gorunum });
    const sayfa = await baglam.newPage();
    sayfa.on("pageerror", (h) => hatalar.push(String(h)));
    await sayfa.goto(oyunAdresi + sorgu.replace(/^\?/, "&"));
    await sayfa.waitForSelector('body[data-ekran="oyun"]');
    // Bu sınama saati ve yürüyüşü ölçer, içeriği değil: tarih tetikli zincir halkaları (t1_, t2_...) araya girip
    // saati durdurmasın diye görülmüş sayılır. Zincirin kendisi fetret-motor-tarihref testlerinde sınanır.
    await sayfa.evaluate(() => {
      const { veri, durum } = window.__fetret;
      const d = durum();
      for (const p of veri.sehzadeSirasi) {
        d.olayGunleri[p] ??= {};
        for (const id of veri.olaySirasi) if (/^t\d+_/.test(id)) d.olayGunleri[p][id] = d.gun;
      }
    });
    return sayfa;
  }
  const oyunDurumu = (sayfa) =>
    sayfa.evaluate(() => {
      const d = window.__fetret.durum();
      return { tur: d.tur, bekleyen: d.bekleyen.length, sonuc: Boolean(d.sonuc) };
    });
  /** Açık pencereleri (haberler, kararlar) kapatır; bekleyen karar kalmayana dek sürer. */
  async function pencereleriKapat(sayfa) {
    for (let i = 0; i < 40; i++) {
      if (await sayfa.locator(".perde").count()) {
        await sayfa
          .locator('.perde [data-secenek], .perde [data-onay], .perde [aria-label="Kapat"]')
          .first()
          .click();
        await sayfa.waitForTimeout(120);
      } else if ((await oyunDurumu(sayfa)).bekleyen)
        await sayfa.locator('[data-is="karar"]').click();
      else return;
    }
    assert.fail("pencereler kapanmadı");
  }
  const carkTarihi = (sayfa) => sayfa.textContent('[data-is="zaman-carki"] .zc-gun');
  const carkHali = (sayfa) => sayfa.getAttribute('[data-is="zaman-carki"]', "data-durum");
  const duranaDek = (sayfa) =>
    sayfa.waitForFunction(
      () => document.querySelector('[data-is="zaman-carki"]').dataset.durum === "duruyor",
      null,
      { timeout: 30000 },
    );

  const o = await oyunAc({ width: 1366, height: 768 }, "?sehzade=mehmed&tohum=cark1");
  assert.equal(await carkTarihi(o), "1 Eylül 1402", "oyun güzün ilk gününde açılır");
  assert.equal(await carkHali(o), "duruyor");
  // Karar beklerken saat akmaz.
  if ((await oyunDurumu(o)).bekleyen) {
    await o.keyboard.press("Escape");
    await o.waitForTimeout(100);
    if (!(await o.locator(".perde").count())) {
      await o.click('[data-is="zaman-carki"] .zc-ana');
      assert.equal(await carkHali(o), "duruyor", "karar beklerken saat başlamaz");
      assert.match(await o.textContent('[data-is="zaman-carki"] .zc-durum'), /Kararını bekleyen/);
    }
  }
  await pencereleriKapat(o);
  assert.match(
    await o.textContent('[data-is="zaman-carki"] .zc-durum'),
    /Zaman duruyor/,
    "karar verilince bekleyen olay yazısı kalkar",
  );
  await cek(o, "5-oyun-masaustu-acilis");

  // Akan zaman: en yüksek hızda güz akar, kışın ilk gününde mevsim kendiliğinden kapanır.
  await o.keyboard.press("5");
  await o.click('[data-is="zaman-carki"] .zc-ana');
  assert.equal(await carkHali(o), "akiyor");
  // Mevsim içinde bir olay çıkarsa saat o gün durur: karar verilir, saat yeniden başlatılır.
  for (let i = 0; i < 8; i++) {
    await duranaDek(o);
    if ((await oyunDurumu(o)).tur >= 1) break;
    await pencereleriKapat(o);
    await o.click('[data-is="zaman-carki"] .zc-ana');
  }
  assert.equal(await carkHali(o), "duruyor", "mevsim kapanınca saat durur");
  assert.equal(await carkTarihi(o), "1 Aralık 1402");
  await cek(o, "6-oyun-masaustu-mevsim-kapandi");
  await pencereleriKapat(o);

  // Ay sonu adımı mevsimi kapatmaz: 1 Ocak'ta ayın geliri işlenir, oyun aynı mevsimde kalır.
  for (let i = 0; i < 8 && (await carkTarihi(o)) !== "1 Ocak 1403"; i++) {
    await o.click('[data-is="zaman-carki"] [data-adim="ay"]');
    await o.waitForTimeout(150);
    await duranaDek(o);
    if ((await carkTarihi(o)) !== "1 Ocak 1403") await pencereleriKapat(o);
  }
  assert.equal(await carkTarihi(o), "1 Ocak 1403");
  assert.equal((await oyunDurumu(o)).tur, 1);
  assert.equal(
    await o.evaluate(() => window.__fetret.durum().gun),
    await o.evaluate(
      () => window.__fetret.M.ozet(window.__fetret.durum(), window.__fetret.veri).gun,
    ),
  );
  await pencereleriKapat(o);

  // Eski düğme de çalışır: kalan günleri işler ve saati yeni mevsimin ilk gününe alır.
  for (let i = 0; i < 5 && (await oyunDurumu(o)).tur < 2; i++) {
    await o.click('[data-is="bitir"]');
    if ((await oyunDurumu(o)).tur < 2) await pencereleriKapat(o);
  }
  assert.equal((await oyunDurumu(o)).tur, 2);
  assert.equal(await carkTarihi(o), "1 Mart 1403");
  await pencereleriKapat(o);

  // Tur tur: çarkın ana düğmesi mevsimi bitirir.
  await o.click('[data-is="zaman-carki"] [data-bicim="tur"]');
  // Mevsim ortasında çarpışma ya da sınır haberi çıkarsa o gün durulur; düğmeye yeniden basılır.
  for (let i = 0; i < 6 && (await oyunDurumu(o)).tur < 3; i++) {
    await o.click('[data-is="zaman-carki"] .zc-ana');
    await o.waitForFunction(
      () => document.querySelector('[data-is="zaman-carki"]').dataset.durum === "duruyor",
      null,
      { timeout: 30000 },
    );
    if ((await oyunDurumu(o)).tur < 3) await pencereleriKapat(o);
  }
  assert.equal((await oyunDurumu(o)).tur, 3);
  assert.equal(await carkTarihi(o), "1 Haziran 1403");
  await pencereleriKapat(o);

  // Gün adımı mevsimi kapatmaz; yenileyince kalınan gün ve biçim korunur.
  await o.click('[data-is="zaman-carki"] [data-adim="gun"]');
  await o.waitForFunction(
    () =>
      document.querySelector('[data-is="zaman-carki"] .zc-gun').textContent === "2 Haziran 1403",
  );
  assert.equal((await oyunDurumu(o)).tur, 3);
  await o.goto(oyunAdresi, { waitUntil: "networkidle" });
  await o.locator('[data-is="devam"]').click();
  await o.waitForSelector('body[data-ekran="oyun"]');
  assert.equal(await carkTarihi(o), "2 Haziran 1403");
  assert.equal(await o.getAttribute('[data-is="zaman-carki"]', "data-bicim"), "tur");

  // Yürüyüş: sefer emri hemen sonuçlanmaz; ordu yolda görünür, muharebe varış günü olur.
  const y = await oyunAc({ width: 1366, height: 768 }, "?sehzade=isa&tohum=yol1");
  await pencereleriKapat(y);
  const yol = (sayfa) =>
    sayfa.evaluate(() => {
      const d = window.__fetret.durum();
      return { gun: d.gun, konum: d.sehzadeler.isa.konum, yuruyus: d.sehzadeler.isa.yuruyus };
    });
  const ilk = await yol(y);
  await y.locator('[data-tip="sefer"]').first().click();
  assert.match(await y.textContent(".perde"), /gün sonra varır; muharebe o gün olur/);
  await y.locator('.perde [data-onay="sefer"]').click();
  await y.waitForSelector('[data-is="yuruyus"]');
  const emir = await yol(y);
  assert.equal(emir.konum, ilk.konum, "emir verilince ordu yerinden oynamaz");
  assert.equal(emir.yuruyus.tip, "sefer");
  assert.ok(emir.yuruyus.varis > emir.gun);
  assert.equal(await y.locator(".yuruyus-oku.yuruyus-benim").count(), 1, "haritada yürüyüş oku");
  assert.match(await y.textContent('[data-is="yuruyus"]'), /gün sonra, .* günü varır/);
  assert.equal(
    await y.locator('[data-tip="sefer"]').count(),
    0,
    "yoldaki ordu yeni sefer emri almaz",
  );
  await cek(y, "8-oyun-yuruyus");
  // Tur tur: "Mevsimi bitir" varış günü durur ve cepheden haber penceresi açılır.
  await y.locator('[data-is="zaman-carki"] [data-bicim="tur"]').click();
  await y.locator('[data-is="bitir"]').click();
  await y.waitForSelector(".perde");
  assert.equal((await yol(y)).gun, emir.yuruyus.varis, "saat varış günü durur");
  assert.equal((await yol(y)).yuruyus, null);
  assert.match(await y.textContent(".perde"), /cepheden haber/);
  assert.equal(await y.locator(".yuruyus-oku").count(), 0);
  await cek(y, "9-oyun-cepheden-haber");
  await pencereleriKapat(y);
  await y.close();

  // Emir yolda geri alınır.
  const v = await oyunAc({ width: 1366, height: 768 }, "?sehzade=isa&tohum=yol2");
  await pencereleriKapat(v);
  await v.locator('[data-tip="sefer"]').first().click();
  await v.locator('.perde [data-onay="sefer"]').click();
  await v.waitForSelector('[data-is="yuruyus"]');
  await v.locator('[data-tip="yuruyusIptal"]').click();
  await v.waitForFunction(() => window.__fetret.durum().sehzadeler.isa.yuruyus === null);
  assert.equal(await v.locator('[data-is="yuruyus"]').count(), 0);
  assert.equal(await v.locator(".yuruyus-oku").count(), 0);
  await v.close();

  // Olay motoru: gecikmeli olay vakti gelince karar olarak çıkar; seçim bir etken bırakır, Divan sekmesinde görünür.
  const e = await oyunAc({ width: 1366, height: 768 }, "?sehzade=suleyman&tohum=olay1");
  await pencereleriKapat(e);
  // Karar tablosu: iki eylemlik kararlar notta sayılır; düğmesinde iki baklava durur.
  assert.match(
    await e.textContent('[data-is="karar-notu"]'),
    /hükümdarlık ilan et.*2 eylemlik ister/,
  );
  const ilanDugmesi = e.locator('[data-tip="ilan"]').first();
  if (await ilanDugmesi.count())
    assert.equal(await ilanDugmesi.locator('.eylem-divan[data-divan="2"]').count(), 1);
  await e.evaluate(() => {
    const d = window.__fetret.durum();
    d.gecikenler.push({
      gun: d.gun + 1,
      kim: "suleyman",
      kart: "olay_kervan_eskiyasi",
      olasilik: 1,
    });
    // Hizip talebi (aşağıda sınanır): ulema bir vakıf ister.
    d.talepler.push({
      hizip: "ulema",
      kim: "suleyman",
      talep: "vakif",
      gun: d.gun,
      bitis: d.gun + 180,
    });
  });
  await e.click('[data-is="zaman-carki"] [data-adim="gun"]');
  await e.waitForSelector('.perde [data-secenek="temizle"]');
  assert.match(
    await e.textContent('.perde [data-secenek="temizle"]'),
    /Güvenli yollar: Gelir \+%8 \(1 yıl\)/,
    "etken rozeti tanımdan üretilir",
  );
  assert.match(
    await e.textContent('.perde [data-secenek="birak"]'),
    /Kesik yollar: Gelir −%6 \(6 ay\)/,
  );
  await cek(e, "10-oyun-olay-karti");
  await e.locator('.perde [data-secenek="temizle"]').click();
  await e.waitForFunction(() => window.__fetret.durum().etkenler.length === 1);
  await pencereleriKapat(e);
  await e.waitForSelector('[data-is="etkenler"] [data-etken="guvenli_yollar"]');
  assert.match(
    await e.textContent('[data-is="etkenler"]'),
    /Güvenli yollar.*Gelir \+%8.*360 gün kaldı/s,
  );
  await e.locator('[data-is="etkenler"]').scrollIntoViewIfNeeded();
  await cek(e, "11-oyun-etkenler");

  // Hizipler: dört hizip her zaman görünür; açık talep adı, kalan süresi ve bedeliyle yazılır.
  assert.equal(await e.locator('[data-is="hizipler"] [data-hizip]').count(), 4);
  await e.waitForSelector('[data-hizip="ulema"] [data-is="hizip-talep"]');
  assert.match(
    await e.textContent('[data-hizip="ulema"] [data-is="hizip-talep"]'),
    /Talep: Vakıf kur.*179 gün kaldı.*Karşılarsan Ulema \+5; süresi dolarsa −3/s,
  );
  await e.locator('[data-is="hizipler"]').scrollIntoViewIfNeeded();
  await cek(e, "13-oyun-hizipler");
  await e.close();

  // Dil altyapısı: sözlüğe taşınmış ipuçları `?dil=` ile İngilizce ve Lehçe yazılır (dil seçici henüz açılmadı).
  for (const [dil, temizle, birak] of [
    ["en", /Güvenli yollar: Income \+8% \(1 year\)/, /Kesik yollar: Income −6% \(6 months\)/],
    ["pl", /Güvenli yollar: Dochód \+8% \(1 rok\)/, /Kesik yollar: Dochód −6% \(6 miesięcy\)/],
  ]) {
    const c = await oyunAc(
      { width: 1366, height: 768 },
      `?sehzade=suleyman&tohum=olay1&dil=${dil}`,
    );
    await pencereleriKapat(c);
    await c.evaluate(() => {
      const d = window.__fetret.durum();
      d.gecikenler.push({
        gun: d.gun + 1,
        kim: "suleyman",
        kart: "olay_kervan_eskiyasi",
        olasilik: 1,
      });
    });
    await c.click('[data-is="zaman-carki"] [data-adim="gun"]');
    await c.waitForSelector('.perde [data-secenek="temizle"]');
    assert.match(await c.textContent('.perde [data-secenek="temizle"]'), temizle);
    assert.match(await c.textContent('.perde [data-secenek="birak"]'), birak);
    if (dil === "pl") await cek(c, "12-oyun-olay-karti-pl");
    await c.close();
  }

  // Telefon: çark, harita, panel ve "Mevsimi bitir" birlikte sığar.
  for (const [en, boy] of [
    [375, 667],
    [360, 640],
    [320, 568],
  ]) {
    const t = await oyunAc({ width: en, height: boy }, "?sehzade=musa&tohum=cark2");
    await pencereleriKapat(t);
    const yer = await t.evaluate(() => {
      const kutu = (q) => document.querySelector(q).getBoundingClientRect();
      const icinde = (r) =>
        r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth;
      return {
        cark: icinde(kutu('[data-is="zaman-carki"]')),
        anaDugme: Math.round(kutu('[data-is="zaman-carki"] .zc-ana').height),
        bitir: icinde(kutu('[data-is="bitir"]')),
        panel: Math.round(kutu(".panel-govde").height),
        harita: Math.round(kutu(".harita-bolmesi").height),
        tasma: document.documentElement.scrollWidth - innerWidth,
      };
    });
    await cek(t, `7-oyun-telefon-${en}x${boy}`);
    assert.equal(yer.cark, true, `${en}x${boy}: çark ekranda değil`);
    assert.equal(yer.bitir, true, `${en}x${boy}: "Mevsimi bitir" ekranda değil`);
    // En kısa ekranda şerit tek satıra iner; ana düğme 36 pikseldir.
    assert.ok(yer.anaDugme >= (boy <= 600 ? 36 : 40), `${en}x${boy}: ana düğme ${yer.anaDugme}px`);
    assert.ok(yer.panel >= 150, `${en}x${boy}: panele ${yer.panel}px kalıyor`);
    assert.ok(yer.harita >= 150, `${en}x${boy}: haritaya ${yer.harita}px kalıyor`);
    assert.ok(yer.tasma <= 1, `${en}x${boy}: yatay taşma ${yer.tasma}px`);
  }

  assert.deepEqual(hatalar, [], "oyun: tarayıcı hatası olmamalı");
  console.log("Zaman Çarkı tarayıcı sınaması geçti (önizleme ve canlı oyun).");
} finally {
  await tarayici.close();
  sunucu.close();
}
