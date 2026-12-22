// FETRET tarayıcı kabul testi: dört şehzadeyle, yalnız ekrandaki düğmelerle, baştan sona birer oyun oynar.
// Kullanım: node scripts/fetret-browser.mjs [--serve public] [--label kaynak] [--sehzade musa] [--tohum x]
// Denetlenenler: konsol ve sayfa hatası yok; motorun sunduğu her eylemin ekranda düğmesi var; oyun sonuca varıyor;
// kayıt yuvası oyunu geri yüklüyor; masaüstü ve telefon boyutunda yatay taşma yok.
import assert from "node:assert/strict";
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { chromium } from "playwright";
import { createStaticGameServer } from "./static-game-server.mjs";
import { M, veri } from "./fetret-veri.mjs";
import { esirDus, hapset, kardesKani } from "../public/games/fetret/motor/kardes.js";
import { tasimaSinamasi } from "./fetret-kayit-tasi-browser.mjs";
import { sahteAnlatiKur } from "./fetret-sahte-anlati.mjs";

const arg = (ad, varsayilan) => {
  const i = process.argv.indexOf(`--${ad}`);
  return i > 0 ? process.argv[i + 1] : varsayilan;
};
const kok = resolve(arg("serve", "public"));
const etiket = arg("label", "kaynak");
const tohum = arg("tohum", "tarayici");
const cikti = resolve(process.env.RUNNER_TEMP || "work", "screenshots", "fetret");
mkdirSync(cikti, { recursive: true });

// Dört oyun: iki masaüstü, iki telefon; iki tarihî, iki alternatif.
const OYUNLAR = [
  { sehzade: "suleyman", mod: "tarihi", en: 1366, boy: 768 },
  { sehzade: "mehmed", mod: "alternatif", en: 390, boy: 844 },
  { sehzade: "musa", mod: "tarihi", en: 390, boy: 844 },
  { sehzade: "isa", mod: "alternatif", en: 1366, boy: 768 },
].filter((o) => !arg("sehzade") || o.sehzade === arg("sehzade"));

/** Küçük tohumlu üreteç: testin kendi seçimleri için (oyunun zarı motorun içindedir). */
function uretec(metin) {
  let a = 2166136261;
  for (const c of metin) a = Math.imul(a ^ c.codePointAt(0), 16777619) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const sunucu = createStaticGameServer(kok);
await new Promise((tamam) => sunucu.listen(0, "127.0.0.1", tamam));
// Eski arayüz (ve ilk harita) bu sürümden beri yalnız ?v2=0 ile açılır; bayraksız adres yeni arayüze yönlenir.
const adres = `http://127.0.0.1:${sunucu.address().port}/games/fetret/?v2=0`;
const tarayici = await chromium.launch({ headless: true, executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined, args: ["--no-sandbox"] });
const rapor = [];
const tiklananTipler = {};
const gruplananlar = { acilan: 0, enCokAcikta: 0 };
const toplamPencere = {};

/** Tarayıcı deposuna konacak kayıtlar: motorun kendi kayıt biçimiyle (yuvayaKaydet) üretilir. */
function kayitlar(durum, yuva = 1) {
  const kutu = new Map();
  const depo = { getItem: (k) => kutu.get(k) ?? null, setItem: (k, v) => kutu.set(k, String(v)), removeItem: (k) => kutu.delete(k), key: (i) => [...kutu.keys()][i] ?? null, get length() { return kutu.size; } };
  const r = M.yuvayaKaydet(depo, yuva, durum, "Sınama kaydı");
  assert.equal(r.tamam, true, r.hata);
  return [...kutu.entries()];
}

/**
 * Zafer ekranı: rastgele oyunlarda zafer nadirdir, bu yüzden zafere bir adım kalmış gerçek bir kayıt hazırlanır
 * (iki kardeş ölmüş, üçüncüsü oyuncunun zindanında) ve oyuncu son kararı ekrandaki düğmeyle verir.
 * Aynı oturumda bozuk ve yabancı kayıtların ekrana ham değer sızdırmadığı da sınanır.
 */
async function zaferVeBozukKayit() {
  const d = M.klon(M.yeniOyun(veri, { sehzade: "mehmed", mod: "alternatif", tohum: "zafer" }));
  d.bekleyen = [];
  d.bayraklar.timurAnadoluda = false;
  for (const p of veri.sehzadeSirasi) d.sehzadeler[p].emanet = false;
  d.tur = 30;
  d.sehzadeler.mehmed.mesruiyet.ulema = 80;
  kardesKani(d, veri, "mehmed", "isa", "idam");
  kardesKani(d, veri, "mehmed", "musa", "idam");
  esirDus(d, veri, "mehmed", "suleyman", "sınama");
  d.bekleyen = [];
  hapset(d, veri, "mehmed", "suleyman");
  for (const il of Object.keys(d.bolgeler)) if (d.bolgeler[il].sahip && d.bolgeler[il].sahip !== "mehmed" && veri.sehzade[d.bolgeler[il].sahip]) d.bolgeler[il].sahip = "mehmed";
  d.kusatmalar = {};
  d.tertipler = [];
  d.ahitler = [];
  for (const a of Object.values(d.aktorler)) if (a.taraf && a.taraf !== "mehmed") { a.taraf = null; a.makam = null; }
  assert.deepEqual(M.durumSorunlari(d, veri), []);
  assert.ok(M.eylemler(d, veri).some((e) => e.tip === "infaz" && e.hedef === "suleyman"), "hazırlanan kayıtta infaz eylemi olmalı");
  const girdiler = kayitlar(d, 1);
  const baglam = await tarayici.newContext({ viewport: { width: 1366, height: 768 }, locale: "tr-TR" });
  const anlati = await sahteAnlatiKur(baglam, { kip: "kapali" });
  const s = await baglam.newPage();
  const hatalar = [];
  s.on("pageerror", (e) => hatalar.push(`sayfa hatası: ${e.message}`));
  s.on("console", (m) => m.type() === "error" && hatalar.push(`konsol: ${m.text()}`));
  await s.addInitScript((liste) => {
    if (window.localStorage.getItem("tariklab.fetret.sinama-kuruldu")) return;
    for (const [k, v] of liste) window.localStorage.setItem(k, v);
    // Üçüncü yuvada yabancı bir kayıt, ikinci yuvada bozuk JSON: ikisi de oyunu çökertmemeli, ham değer göstermemeli.
    const anahtar = "tariklab.fetret.v1.";
    window.localStorage.setItem(`${anahtar}yuva3.bilgi`, JSON.stringify({ baska: "uygulama", sayi: 7 }));
    window.localStorage.setItem(`${anahtar}yuva3`, "{}");
    window.localStorage.setItem(`${anahtar}yuva2.bilgi`, "{bozuk");
    window.localStorage.setItem("tariklab.fetret.sinama-kuruldu", "1");
  }, girdiler);
  await s.goto(adres, { waitUntil: "networkidle" });
  const giris = await s.evaluate(() => document.body.innerText);
  assert.doesNotMatch(giris, /undefined|NaN|\[object/, "girişte ham değer görünüyor");
  assert.match(giris, /Çelebi Mehmed/, "geçerli kayıt girişte görünmeli");
  await s.locator('[data-is="devam"]').click();
  await s.waitForSelector('body[data-ekran="oyun"]');
  await s.locator('[data-is="menu"]').click();
  const menu = await s.locator(".pencere-menu").innerText();
  assert.doesNotMatch(menu, /undefined|NaN|\[object/, "menüde ham değer görünüyor");
  assert.match(menu, /okunamayan kayıt/, "yabancı kayıt 'okunamayan kayıt' diye görünmeli");
  assert.equal(await s.locator('.pencere-menu [data-is="yukle"]').count(), 1, "yalnız geçerli yuvada Yükle düğmesi olmalı");
  await s.locator('.perde [aria-label="Kapat"]').first().click();
  // Klavye: pencere açıkken Sekme tuşu odağı pencerenin içinde tutar.
  await s.locator('[data-is="menu"]').click();
  for (let i = 0; i < 25; i++) {
    await s.keyboard.press("Tab");
    assert.ok(await s.evaluate(() => Boolean(document.activeElement?.closest(".pencere"))), "odak pencerenin dışına kaçtı");
  }
  await s.keyboard.press("Escape");
  assert.equal(await s.locator(".perde").count(), 0, "Esc pencereyi kapatmalı");
  // Son karar: zindandaki kardeşin infazı. Fetva var (ulema 80): tepki yarıya iner.
  await s.locator('button[data-sekme="kardesler"]').click();
  await s.locator('button[data-tip="infaz"]').click();
  await s.waitForSelector(".pencere-sonuc-zafer");
  const sonuc = await s.locator(".pencere-sonuc").innerText();
  assert.match(sonuc, /Taht senin/);
  assert.match(sonuc, /Tarihte öyle olmamıştı/);
  assert.doesNotMatch(sonuc, /undefined|NaN|\[object/);
  assert.equal(await s.evaluate(() => window.__fetret.durum().sonuc.durum), "zafer");
  // Anlatıcı kapalı: kapanış ve "tarihte öyle olmamıştı" hazır metinle gelir, hiç yazı isteği gitmez.
  assert.equal(await s.locator('.pencere-sonuc [data-anlati="kapanis"][data-kaynak="sablon"]').count(), 1, "sonuç penceresinde kapanış bölümü olmalı");
  assert.equal(await s.locator('.pencere-sonuc [data-anlati="sapma"][data-kaynak="sablon"]').count(), 1, "sonuç penceresinde sapma anlatısı olmalı");
  assert.equal(anlati.cagrilar.length, 0, "anlatıcı kapalıyken yazı isteği gitmemeli");
  await s.screenshot({ path: resolve(cikti, `${etiket}-zafer.png`) });
  assert.deepEqual(hatalar, [], "zafer senaryosunda tarayıcı hata verdi");
  await baglam.close();
  console.log(`${etiket}-zafer: hazır kayıttan zafer ekranı, bozuk ve yabancı kayıt, odak tuzağı denetlendi`);
}

async function oyunuOyna(oyun) {
  const zar = uretec(`${tohum}-${oyun.sehzade}`);
  const telefon = oyun.en < 600;
  const baglam = await tarayici.newContext({ viewport: { width: oyun.en, height: oyun.boy }, hasTouch: telefon, isMobile: telefon, locale: "tr-TR" });
  // Bu dört oyun anlatıcı kapalıyken oynanır (anahtarsız sunucunun hali): oyun yalnız hazır metinlerle bitmelidir.
  const anlati = await sahteAnlatiKur(baglam, { kip: "kapali" });
  const s = await baglam.newPage();
  const hatalar = [];
  s.on("pageerror", (e) => hatalar.push(`sayfa hatası: ${e.message}`));
  s.on("console", (m) => m.type() === "error" && hatalar.push(`konsol: ${m.text()}`));
  s.on("response", (r) => r.status() >= 400 && hatalar.push(`${r.status()}: ${r.url()}`));
  const ad = `${etiket}-${oyun.sehzade}-${oyun.en}`;
  const cek = (ek) => s.screenshot({ path: resolve(cikti, `${ad}-${ek}.png`) });
  const durum = () => s.evaluate(() => {
    const d = window.__fetret.durum();
    return { tur: d.tur, sonuc: d.sonuc, bekleyen: d.bekleyen.length, oyuncu: d.oyuncu, gunluk: d.gunluk.length };
  });
  const tasma = async (yer) => {
    const fark = await s.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    assert.ok(fark <= 1, `${ad}: ${yer} ekranında yatay taşma var (${fark}px)`);
    // Ekrandaki yazı: Türkçe arayüz, ham değer sızıntısı yok.
    const yazi = await s.evaluate(() => document.body.innerText);
    const sizinti = yazi.match(/\b(undefined|NaN|null|Infinity)\b|\[object |\d[.,]\d{3,}/);
    assert.equal(sizinti, null, `${ad}: ${yer} ekranında ham değer görünüyor: ${sizinti?.[0]}`);
    const ingilizce = yazi.match(/\b(Loading|Save|Load|Cancel|Close|Settings|Back|Next|Continue|New game|Help|Error|Warning|Turn|Gold|Army)\b/);
    assert.equal(ingilizce, null, `${ad}: ${yer} ekranında İngilizce arayüz sözü var: ${ingilizce?.[0]}`);
    assert.equal(await s.evaluate(() => document.documentElement.lang), "tr");
  };

  // 1) Giriş ekranından, düğmelerle yeni oyun kur.
  await s.goto(adres, { waitUntil: "networkidle" });
  await s.locator('[data-is="yeni"]').click();
  await s.locator(`[data-sehzade="${oyun.sehzade}"]`).click();
  await s.locator(`[data-mod="${oyun.mod}"]`).click();
  await s.locator(".tohum").fill(`${tohum}-${oyun.sehzade}`);
  await tasma("yeni oyun");
  await cek("0-yeni");
  await s.locator('[data-is="basla"]').click();
  await s.waitForSelector('body[data-ekran="oyun"]');
  assert.equal((await durum()).oyuncu, oyun.sehzade);
  assert.equal(await s.locator("[data-mesruiyet]").count(), 4, "dört meşruiyet çubuğu görünmeli");
  assert.equal(await s.locator(".harita [data-il]").count(), veri.bolgeSirasi.length, "haritada her il çizili olmalı");
  // İstanbul simgesi ve adı haritada; minyatür dokusu (kıyı çizgisi, kâğıt lifi, cetvel) çizili ve tıklamayı tutmuyor.
  assert.equal(await s.locator('.harita [data-sehir="istanbul"]').count(), 1, "haritada İstanbul simgesi olmalı");
  assert.equal(await s.locator('.harita [data-yazi="istanbul"]').innerText().catch(() => s.locator('.harita [data-yazi="istanbul"]').textContent()), "İstanbul");
  assert.ok((await s.locator(".harita .kiyi-hale").count()) >= 2 && (await s.locator(".harita .cetvel").count()) === 2 && (await s.locator(".harita rect.doku").count()) === 1, "harita dokusu eksik");
  assert.equal(await s.evaluate(() => ["kat-kiyi", "kat-doku"].every((k) => getComputedStyle(document.querySelector(`.harita .${k}`)).pointerEvents === "none")), true, "harita dokusu tıklamayı tutmamalı");
  assert.equal(await s.evaluate(() => document.querySelectorAll(".harita filter, .harita image").length), 0, "haritada süzgeç ya da görsel dosya kullanılmamalı");

  /** Karar penceresi: etiketler, kaynak notu ve seçenek rozetleri ekranda mı? */
  const gorulenPencere = { kart: 0, esir: 0, ahit: 0 };
  const kararPenceresiniDenetle = async (secenekSayisi) => {
    const esir = await s.locator(".pencere-esir").count();
    const b = await s.evaluate(() => window.__fetret.durum().bekleyen[0]);
    if (esir) {
      gorulenPencere.esir++;
      assert.equal(secenekSayisi, 3, "esir kararında üç yol olmalı");
      assert.equal(await s.locator(".pencere-esir .secenek .etiket").count(), 3, "esir seçeneklerinde tarih etiketi olmalı");
      assert.ok((await s.locator(".pencere-esir .secenek .rozet").count()) >= 9, "esir seçeneklerinde bedel rozetleri olmalı");
    } else if (b?.tip === "ahit") {
      gorulenPencere.ahit++;
      assert.equal(secenekSayisi, 2);
      assert.ok((await s.locator(".perde .secenek .rozet").count()) >= 2, "ahit seçeneklerinde sonuç rozetleri olmalı");
    } else if (b?.tip === "kart") {
      gorulenPencere.kart++;
      const kart = await s.evaluate((id) => {
        const k = window.__fetret.veri.kart[id];
        return { etiket: k.etiket, celiski: Boolean(k.celiski), baslik: k.baslik };
      }, b.kart);
      // textContent: CSS büyük harfe çevirse de ("TARİHTE OLAN") özgün yazıya bakılır.
      const ust = await s.locator(".pencere-kart .kart-tema").textContent();
      assert.match(ust, kart.etiket === "tarihte_olan" ? /tarihte olan/i : /alternatif/i, `${kart.baslik}: kart etiketi ekranda yok`);
      if (kart.celiski) assert.match(ust, /kaynaklar çelişiyor/i, `${kart.baslik}: çelişki etiketi ekranda yok`);
      assert.equal(await s.locator(".pencere-kart .secenek .etiket").count(), secenekSayisi, `${kart.baslik}: her seçenekte etiket olmalı`);
      assert.ok((await s.locator(".pencere-kart .kaynak-notu .kaynaklar li").count()) >= 1, `${kart.baslik}: kaynak listesi boş`);
      assert.ok((await s.locator(".pencere-kart .kaynak-notu p").first().textContent()).length > 20, `${kart.baslik}: kaynak notu boş`);
      for (const satir of await s.locator(".pencere-kart .zar-satir").allTextContents()) assert.ok(satir.replace(/^.*olasılıkla:/, "").trim().length > 3, `${kart.baslik}: boş olasılık satırı ("${satir}")`);
    }
    await tasma("karar penceresi");
  };

  /** Açık pencereyi ilerletir; pencere yoksa false döner. */
  const pencereyiIlerlet = async () => {
    if (!(await s.locator(".perde").count())) return false;
    if (await s.locator(".pencere-sonuc").count()) return false;
    const secenekler = s.locator(".perde [data-secenek]");
    const n = await secenekler.count();
    if (n) {
      await kararPenceresiniDenetle(n);
      await secenekler.nth(Math.floor(zar() * n)).click();
      return true;
    }
    const onay = s.locator(".perde [data-onay]");
    if (await onay.count()) {
      await onay.first().click();
      return true;
    }
    await s.locator('.perde [aria-label="Kapat"]').first().click();
    return true;
  };

  /** Motorun sunduğu her eylemin ekranda bir düğmesi (ya da seçeneği) olmalı. */
  /**
   * Eylem grupları: her eylem düğmesi başlıklı bir grubun içindedir (Divan ve Saray'da açılıp kapanan grup; İller,
   * Kardeşler ve Tertip'te il, kardeş ya da tertip türü başlığı); grup motorun eylem türüyle uyuşur; kapalı grup
   * başlığına dokununca açılır ve içindeki düğmeler görünür olur; telefonda başlık ve düğmeler en az 40px'tir.
   * Sekmede aynı anda görünen (açık gruplardaki) düğme sayısını döndürür.
   */
  const gruplariDenetle = async (sekme) => {
    const olcu = await s.evaluate((sekmeAdi) => {
      const f = window.__fetret;
      const sorun = [];
      const gorunur = (x) => x.getClientRects().length > 0;
      const dugmeler = [...document.querySelectorAll(".panel-govde [data-eylem]")];
      let acikta = 0;
      let kisa = 40;
      for (const x of dugmeler) {
        const tip = x.getAttribute("data-tip") ?? (x.tagName === "OPTION" ? "ata" : null);
        const grup = x.closest("details.grup");
        const baslikli = grup ?? x.closest("details.tertip-turu, section.bolum, article.kardes");
        if (!baslikli) sorun.push(`${x.getAttribute("data-eylem")}: başlıklı bir grubun içinde değil`);
        if (sekmeAdi === "divan" || sekmeAdi === "saray") {
          if (!grup) sorun.push(`${x.getAttribute("data-eylem")}: açılıp kapanan bir grupta değil`);
          else if (tip) {
            const beklenen = f.grubu[tip];
            const ad = grup.getAttribute("data-grup");
            if (!(ad === beklenen || (beklenen === "kisiler" && ad.startsWith("kisi-")))) sorun.push(`${tip} düğmesi ${ad} grubunda, ${beklenen} grubunda olmalıydı`);
            if (f.gruplar[beklenen].sekme !== sekmeAdi) sorun.push(`${tip} düğmesi ${sekmeAdi} sekmesinde, ${f.gruplar[beklenen].sekme} sekmesinde olmalıydı`);
          }
        }
        if (x.tagName === "BUTTON" && gorunur(x)) {
          acikta++;
          kisa = Math.min(kisa, Math.round(x.getBoundingClientRect().height));
        }
      }
      // Eylem sayılan öbür dokunma hedefleri: duruş düğmeleri, makam seçimi, tertip türü başlıkları.
      for (const x of document.querySelectorAll(".panel-govde .durus-dugme, .panel-govde select.makam-sec, .panel-govde details.tertip-turu > summary")) {
        if (gorunur(x)) kisa = Math.min(kisa, Math.round(x.getBoundingClientRect().height));
      }
      const basliklar = [...document.querySelectorAll(".panel-govde details.grup > summary")];
      for (const b of basliklar) {
        if (!b.querySelector(".grup-ad")?.textContent.trim()) sorun.push("başlıksız grup");
        kisa = Math.min(kisa, Math.round(b.getBoundingClientRect().height));
      }
      return { sorun, acikta, kisa, grup: basliklar.length, kapali: document.querySelectorAll(".panel-govde details.grup:not([open])").length };
    }, sekme);
    assert.deepEqual(olcu.sorun, [], `${ad}: ${sekme} sekmesinde eylem grupları tutarsız`);
    assert.ok(olcu.kisa >= 40, `${ad}: ${sekme} sekmesinde ${olcu.kisa}px yüksekliğinde dokunma hedefi var (en az 40px olmalı)`);
    if (sekme === "divan" || sekme === "saray") assert.ok(olcu.grup >= 2, `${ad}: ${sekme} sekmesinde eylemler gruplanmamış`);
    // Kapalı gruplar: başlığa dokununca açılır, içindeki her düğme görünür olur; sonra eski hâline döner.
    const kapalilar = await s.locator(".panel-govde details.grup:not([open])").evaluateAll((l) => l.map((x) => x.getAttribute("data-grup")));
    for (const id of kapalilar) {
      const grup = s.locator(`.panel-govde details.grup[data-grup="${id}"]`);
      await grup.locator("> summary").click();
      assert.equal(await grup.evaluate((x) => x.open), true, `${ad}: ${id} grubu başlığına basınca açılmadı`);
      const gizli = await grup.locator("button[data-eylem]").evaluateAll((l) => l.filter((x) => x.getClientRects().length === 0).length);
      assert.equal(gizli, 0, `${ad}: ${id} grubu açıkken ${gizli} düğmesi görünmüyor`);
      // Açık hâl panel yeniden çizilince korunur (oyuncu her eylemden sonra grubu yeniden açmak zorunda kalmaz).
      await s.locator(`button[data-sekme="${sekme}"]`).click();
      assert.equal(await grup.evaluate((x) => x.open), true, `${ad}: ${id} grubu yeniden çizimde kapandı`);
      await grup.locator("> summary").click();
      assert.equal(await grup.evaluate((x) => x.open), false, `${ad}: ${id} grubu kapanmadı`);
      gruplananlar.acilan++;
    }
    gruplananlar.enCokAcikta = Math.max(gruplananlar.enCokAcikta, olcu.acikta);
    return olcu.acikta;
  };

  const kapsamiDenetle = async () => {
    const gorulen = new Set();
    const topla = async () => {
      for (const k of await s.locator("[data-eylem]").evaluateAll((liste) => liste.map((x) => x.getAttribute("data-eylem")))) gorulen.add(k);
    };
    for (const sekme of ["divan", "il", "saray", "kardesler", "tertip"]) {
      await s.locator(`button[data-sekme="${sekme}"]`).click();
      await topla();
      await gruplariDenetle(sekme);
      if (sekme !== "il") continue;
      const iller = await s.evaluate(() => {
        const f = window.__fetret;
        return [...new Set(f.M.eylemler(f.durum(), f.veri).filter((e) => e.tip === "imar").map((e) => e.bolge))];
      });
      for (const il of iller) {
        await s.locator(`[data-il-satiri="${il}"]`).click();
        await topla();
        await gruplariDenetle("il");
        await s.locator('[aria-label="Seçimi kaldır"]').click();
      }
    }
    const eksik = await s.evaluate((gorulenler) => {
      const f = window.__fetret;
      const var_ = new Set(gorulenler);
      return f.M.eylemler(f.durum(), f.veri)
        .filter((e) => e.tip !== "bekle" && !var_.has(f.anahtar(e)))
        .map((e) => f.anahtar(e));
    }, [...gorulen]);
    assert.deepEqual(eksik, [], `${ad}: motorun sunduğu ${eksik.length} eylemin ekranda düğmesi yok`);
    return gorulen.size;
  };

  /** Rastgele bir sekmeden görünür bir eylem düğmesine basar. */
  const birEylemYap = async () => {
    const sekmeler = ["divan", "divan", "il", "saray", "kardesler", "tertip"];
    await s.locator(`button[data-sekme="${sekmeler[Math.floor(zar() * sekmeler.length)]}"]`).click();
    if (await s.locator(".il-satiri").count() && zar() < 0.7) {
      const satirlar = s.locator(".il-satiri");
      await satirlar.nth(Math.floor(zar() * (await satirlar.count()))).click();
    }
    // Divan makamları açılır listeden atanır.
    const makamlar = s.locator(".panel-govde select.makam-sec");
    if ((await makamlar.count()) && zar() < 0.5) {
      const liste = makamlar.nth(Math.floor(zar() * (await makamlar.count())));
      const degerler = await liste.locator("option[data-eylem]").evaluateAll((l) => l.map((x) => x.value));
      if (degerler.length) {
        await liste.selectOption(degerler[Math.floor(zar() * degerler.length)]);
        tiklananTipler.ata = (tiklananTipler.ata ?? 0) + 1;
        return;
      }
    }
    // Tertip türleri kapalı başlıklar altındadır: bir başlığı açar.
    const kapali = s.locator(".panel-govde details:not([open]) > summary");
    if (await kapali.count()) await kapali.nth(Math.floor(zar() * (await kapali.count()))).click();
    // Yalnız görünen düğmeler: kapalı grubun içindeki düğmeye oyuncu da basamaz.
    // Önce görünen eylem türlerinden biri, sonra o türün düğmelerinden biri seçilir: on sefer hedefi tek bir
    // "asker yaz" düğmesini boğmasın, her tür basılma şansı bulsun.
    const gorunen = s.locator(".panel-govde button[data-eylem]:not([disabled]):visible");
    const turler = [...new Set(await gorunen.evaluateAll((l) => l.map((x) => x.getAttribute("data-tip"))))].sort();
    if (!turler.length) return;
    const tip = turler[Math.floor(zar() * turler.length)];
    const dugmeler = s.locator(`.panel-govde button[data-eylem][data-tip="${tip}"]:not([disabled]):visible`);
    const n = await dugmeler.count();
    if (!n) return;
    const dugme = dugmeler.nth(Math.floor(zar() * n));
    if (!(await dugme.isVisible())) return;
    await dugme.click();
    tiklananTipler[tip] = (tiklananTipler[tip] ?? 0) + 1;
  };

  /** Arayüz turu: ipuçları, harita kipleri, il ve kişi panelleri, günlük süzgeci, yardım ve kaynakça. */
  const arayuzTuru = async () => {
    // İpucu: meşruiyet çubuğunun üstünde neden dökümü açılır (telefonda dokunmayla).
    const cubuk = s.locator('[data-mesruiyet="hanedan"]');
    if (telefon) await cubuk.tap();
    else await cubuk.hover();
    await s.waitForSelector(".ipucu:not([hidden])");
    assert.ok((await s.locator(".ipucu").innerText()).length > 20, "meşruiyet ipucu boş");
    await s.mouse.move(2, 300);
    // Harita kipleri: dört kip, her biri illerin rengini değiştirir.
    const renkler = {};
    for (const kip of ["siyasi", "sadakat", "gelir", "kale"]) {
      await s.locator(`.harita-modlari [data-mod="${kip}"]`).click();
      assert.equal(await s.locator(".harita").getAttribute("data-mod"), kip);
      renkler[kip] = (await s.locator(".harita [data-il]").evaluateAll((l) => l.map((x) => x.getAttribute("fill") || getComputedStyle(x).fill))).join("|");
    }
    assert.equal(new Set(Object.values(renkler)).size, 4, "harita kipleri illeri farklı boyamalı");
    await cek("3-harita-kale");
    await s.locator('.harita-modlari [data-mod="siyasi"]').click();
    // İl paneli: haritadan il seçilir, panel o ili gösterir.
    await s.locator('.harita [data-il="bursa"]').dispatchEvent("click");
    await s.waitForSelector(".il-baslik");
    assert.match(await s.locator(".il-baslik h3").innerText(), /Bursa/);
    assert.ok(await s.locator(".panel-govde .bilgi").count() >= 4, "il panelinde bilgiler eksik");
    await cek("3-il-paneli");
    await s.locator('[aria-label="Seçimi kaldır"]').click();
    // Kişi paneli: saray sekmesinden bir bey açılır; sadakat dökümü ve profil görünür.
    await s.locator('button[data-sekme="saray"]').click();
    await s.locator(".aktor-satiri").first().click();
    await s.waitForSelector(".pencere-aktor");
    assert.ok(await s.locator(".pencere-aktor .dokum tr").count() >= 3, "sadakat dökümü görünmüyor");
    assert.ok(await s.locator(".pencere-aktor .profil dt").count() >= 3, "profil kartı (çıkar, korku, hırs) görünmüyor");
    await cek("3-kisi-paneli");
    await s.locator('.perde [aria-label="Kapat"]').click();
    // Mesaj akışı: günlük sekmesi ve süzgeçleri.
    await s.locator('button[data-sekme="gunluk"]').click();
    assert.ok(await s.locator(".haber").count() >= 1, "günlük boş");
    const suzgecler = await s.locator("[data-suzgec]").count();
    assert.ok(suzgecler >= 4, "günlük süzgeçleri eksik");
    await s.locator("[data-suzgec]").nth(1).click();
    assert.equal(await s.locator('[data-suzgec][aria-pressed="true"]').count(), 1);
    await s.locator("[data-suzgec]").first().click();
    // Hedefler ve defter.
    await s.locator('button[data-sekme="hedefler"]').click();
    assert.equal(await s.locator("[data-hedef]").count(), 12, "şehzadenin on iki hedefi görünmeli");
    assert.equal(await s.locator("[data-hedef-dal]").count(), 3, "hedef paneli üç dalı göstermeli");
    assert.equal(await s.locator("[data-hedef-ilerleme]").count(), 12, "her hedefin ilerleme satırı olmalı");
    await s.locator('button[data-sekme="defter"]').click();
    assert.ok(await s.locator(".panel-govde .dokum").count() >= 2, "defterde gelir ve gider dökümü olmalı");
    // Yardım ve kaynakça.
    await s.locator('[data-is="menu"]').click();
    await s.locator('[data-is="yardim"]').click();
    assert.ok((await s.locator(".pencere-yardim").innerText()).length > 600, "yardım metni kısa");
    await s.locator(".perde .pencere-alt .dugme-ana").click();
    await s.locator('[data-is="menu"]').click();
    await s.locator('[data-is="kaynakca"]').click();
    const kaynakSayisi = await s.locator(".pencere-yardim .kaynaklar li").count();
    assert.ok(kaynakSayisi >= 60, `kaynakçada ${kaynakSayisi} kaynak var`);
    await s.locator(".perde .pencere-alt .dugme-ana").click();
    assert.equal(await s.locator(".perde").count(), 0);
    await s.locator('button[data-sekme="divan"]').click();
  };

  let eylemSayisi = 0;
  let denetim = 0;
  let turAtildi = false;
  let enCokDugme = 0;
  let kayitDenendi = false;
  for (let adim = 0; adim < 4000; adim++) {
    const d = await durum();
    if (d.sonuc) break;
    if (await pencereyiIlerlet()) continue;
    if (d.bekleyen) {
      await s.locator('[data-is="karar"]').click();
      continue;
    }
    if (!turAtildi && d.tur >= 2) {
      turAtildi = true;
      await arayuzTuru();
      continue;
    }
    // Her yedi mevsimde bir: kapsam denetimi ve ekran görüntüsü.
    if (d.tur % 7 === 0 && denetim <= d.tur) {
      denetim = d.tur + 1;
      enCokDugme = Math.max(enCokDugme, await kapsamiDenetle());
      for (const sekme of ["il", "saray", "kardesler", "tertip", "hedefler", "defter", "gunluk", "divan"]) {
        await s.locator(`button[data-sekme="${sekme}"]`).click();
        await tasma(`${d.tur + 1}. mevsim, ${sekme} sekmesi`);
        // Sekmedeki ilk eylem düğmesi gerçekten görünür ve basılabilir olmalı (yalnız DOM'da durması yetmez).
        const ilk = s.locator(".panel-govde > * button[data-eylem]:not([disabled])").first();
        if ((await ilk.count()) && !(await ilk.evaluate((x) => Boolean(x.closest("details:not([open])"))))) {
          await ilk.scrollIntoViewIfNeeded();
          assert.ok(await ilk.isVisible(), `${sekme} sekmesinde eylem düğmesi görünmüyor`);
        }
      }
      for (const kip of ["sadakat", "gelir", "kale", "siyasi"]) {
        await s.locator(`.harita-modlari [data-mod="${kip}"]`).click();
        await tasma(`${d.tur + 1}. mevsim, ${kip} kipi`);
      }
      await cek(`1-mevsim-${String(d.tur + 1).padStart(2, "0")}`);
      continue;
    }
    // Oyunun ortasında bir kez: elle kaydet, sayfayı yenile, kayıttan sürdür.
    if (!kayitDenendi && d.tur >= 9) {
      kayitDenendi = true;
      const once = await s.evaluate(() => JSON.stringify(window.__fetret.durum()));
      await s.locator('[data-is="menu"]').click();
      await s.locator('[data-is="kaydet"]').first().click();
      await s.reload({ waitUntil: "networkidle" });
      await s.locator('[data-is="devam"]').click();
      await s.waitForSelector('body[data-ekran="oyun"]');
      assert.equal(await s.evaluate(() => JSON.stringify(window.__fetret.durum())), once, `${ad}: kayıttan dönen oyun birebir aynı değil`);
      continue;
    }
    const kota = 1 + Math.floor(zar() * 4);
    let yapilan = 0;
    for (let i = 0; i < kota; i++) {
      const once = (await durum()).gunluk;
      await birEylemYap();
      for (let k = 0; k < 6 && (await pencereyiIlerlet()); k++);
      const sonra = await durum();
      if (sonra.sonuc) break;
      if (sonra.gunluk > once) yapilan++;
    }
    eylemSayisi += yapilan;
    if ((await durum()).sonuc) break;
    for (let k = 0; k < 8 && (await pencereyiIlerlet()); k++);
    const bitir = s.locator('[data-is="bitir"]');
    if (await bitir.count()) await bitir.click();
  }

  const son = await durum();
  assert.ok(son.sonuc, `${ad}: oyun sonuca varmadı (mevsim ${son.tur})`);
  assert.ok(son.tur <= 44, `${ad}: oyun 44 mevsimi aştı`);
  // Sonuç penceresi: haber penceresi kapandıktan sonra açılır.
  for (let k = 0; k < 6 && !(await s.locator(".pencere-sonuc").count()); k++) await pencereyiIlerlet();
  await s.waitForSelector(".pencere-sonuc");
  assert.ok((await s.locator(".pencere-sonuc").innerText()).length > 200, "sonuç penceresi boş");
  await tasma("sonuç");
  await cek("2-sonuc");
  // Vakayiname: biten her yıl için bir bölüm, kapanış ve "tarihte öyle olmamıştı"; hepsi hazır metin.
  const yilSayisi = await s.evaluate(() => window.__fetret.M.bitenYillar(window.__fetret.durum()).length);
  await s.locator('.pencere-sonuc [data-is="vakayiname"]').click();
  await s.waitForSelector(".pencere-vakayiname");
  assert.equal(await s.locator(".pencere-vakayiname .vakayiname-bolum").count(), yilSayisi + 2, `${ad}: vakayinamede ${yilSayisi} yıl bölümü, kapanış ve sapma olmalı`);
  assert.equal(await s.locator('.pencere-vakayiname .vakayiname-bolum[data-kaynak="yz"]').count(), 0);
  await tasma("vakayiname");
  await cek("3-vakayiname");
  await s.locator(".pencere-vakayiname .pencere-alt .dugme-ana").click();
  await s.waitForSelector(".pencere-sonuc");
  assert.equal(anlati.cagrilar.length, 0, `${ad}: anlatıcı kapalıyken yazı isteği gitmemeli`);
  assert.ok(anlati.yoklama >= 1, `${ad}: anlatıcının açık olup olmadığı sorulmalı`);
  assert.deepEqual(hatalar, [], `${ad}: tarayıcı hata verdi`);
  await baglam.close();
  assert.ok(gorulenPencere.kart >= 3, `${ad}: oyunda en az üç olay kartı denetlenmeliydi`);
  for (const [k, v] of Object.entries(gorulenPencere)) toplamPencere[k] = (toplamPencere[k] ?? 0) + v;
  const satir = { sehzade: oyun.sehzade, mod: oyun.mod, ekran: `${oyun.en}x${oyun.boy}`, sonuc: son.sonuc.durum, mevsim: son.sonuc.tur ?? son.tur, eylem: eylemSayisi, dugme: enCokDugme, pencere: gorulenPencere };
  rapor.push(satir);
  console.log(`${ad}: ${satir.sonuc} · mevsim ${satir.mevsim} · ${satir.eylem} eylem · bir ekranda en çok ${satir.dugme} ayrı eylem düğmesi`);
}

/**
 * Küçük ve yan tutulan telefon ekranları: eylem paneli kullanılacak kadar yer bulmalı.
 * (Bağımsız denetim: 844x390'da panele 35px kalıyordu; yalnız 390x844 sınanıyordu.)
 */
async function kucukEkranlar() {
  for (const [en, boy] of [[844, 390], [667, 375], [360, 640], [320, 568]]) {
    const baglam = await tarayici.newContext({ viewport: { width: en, height: boy }, hasTouch: true, isMobile: true, locale: "tr-TR" });
    await sahteAnlatiKur(baglam, { kip: "kapali" });
    const s = await baglam.newPage();
    const hatalar = [];
    s.on("pageerror", (e) => hatalar.push(`sayfa hatası: ${e.message}`));
    await s.goto(adres, { waitUntil: "networkidle" });
    await s.locator('[data-is="yeni"]').click();
    await s.locator('[data-sehzade="mehmed"]').click();
    await s.locator('[data-is="basla"]').click();
    await s.waitForSelector('body[data-ekran="oyun"]');
    for (let i = 0; i < 6 && (await s.locator(".perde").count()); i++) {
      await s.locator('.perde [data-secenek], .perde [data-onay], .perde [aria-label="Kapat"]').first().click();
      await s.waitForTimeout(150);
    }
    const olcu = await s.evaluate(() => {
      const kutu = (q) => document.querySelector(q).getBoundingClientRect();
      const bitir = kutu('[data-is="bitir"]');
      return {
        panel: Math.round(kutu(".panel-govde").height),
        harita: Math.round(kutu(".harita-bolmesi").height),
        tasma: document.documentElement.scrollWidth - window.innerWidth,
        bitirGorunur: bitir.top >= 0 && bitir.bottom <= window.innerHeight && bitir.left >= 0 && bitir.right <= window.innerWidth,
        kirpilanAd: [...document.querySelectorAll(".mesruiyet-ad")].filter((e) => e.getBoundingClientRect().width > 2 && e.scrollWidth > e.clientWidth).map((e) => e.textContent),
      };
    });
    await s.screenshot({ path: resolve(cikti, `${etiket}-kucuk-${en}x${boy}.png`) });
    assert.ok(olcu.panel >= 150, `${en}x${boy}: eylem paneline yalnız ${olcu.panel}px kalıyor`);
    assert.ok(olcu.harita >= 150, `${en}x${boy}: haritaya yalnız ${olcu.harita}px kalıyor`);
    assert.ok(olcu.tasma <= 1, `${en}x${boy}: yatay taşma var (${olcu.tasma}px)`);
    assert.equal(olcu.bitirGorunur, true, `${en}x${boy}: "Mevsimi bitir" düğmesi ekranda değil`);
    assert.deepEqual(olcu.kirpilanAd, [], `${en}x${boy}: meşruiyet adı kırpılıyor`);
    assert.deepEqual(hatalar, [], `${en}x${boy}: tarayıcı hata verdi`);
    await baglam.close();
    console.log(`küçük ekran ${en}x${boy}: panel ${olcu.panel}px, harita ${olcu.harita}px`);
  }
}

try {
  for (const oyun of OYUNLAR) await oyunuOyna(oyun);
  if (OYUNLAR.length === 4 || arg("kucuk")) await kucukEkranlar();
  if (OYUNLAR.length === 4 || arg("zafer")) await zaferVeBozukKayit();
  if (OYUNLAR.length === 4 || arg("tasi")) await tasimaSinamasi(tarayici, new URL(adres).origin);
  // Dört oyunun toplamında temel eylem türlerinin her birine düğmeyle basılmış olmalı.
  if (OYUNLAR.length === 4) {
    for (const tip of ["sefer", "intikal", "asker", "vergi", "divan", "lutuf", "elci", "imar", "tertip", "siyaset", "ata", "durus"]) {
      assert.ok(tiklananTipler[tip] > 0, `dört oyunda "${tip}" düğmesine hiç basılmadı`);
    }
  }
  if (OYUNLAR.length === 4) assert.ok(toplamPencere.kart >= 40, `dört oyunda yalnız ${toplamPencere.kart} olay kartı denetlendi`);
  writeFileSync(resolve(cikti, `${etiket}-rapor.json`), JSON.stringify({ oyunlar: rapor, tiklananTipler, toplamPencere }, null, 2));
  if (OYUNLAR.length === 4) assert.ok(gruplananlar.acilan >= 8, `dört oyunda yalnız ${gruplananlar.acilan} kapalı eylem grubu açılıp sınandı`);
  console.log(`eylem grupları: ${gruplananlar.acilan} kapalı grup açılıp sınandı; bir sekmede aynı anda görünen en çok ${gruplananlar.enCokAcikta} düğme`);
  console.log(`basılan eylem türleri: ${Object.entries(tiklananTipler).map(([k, v]) => `${k} ${v}`).join(", ")}`);
  console.log(`FETRET tarayıcı testi geçti (${etiket}): ${rapor.length} oyun.`);
} finally {
  await tarayici.close();
  sunucu.close();
}
