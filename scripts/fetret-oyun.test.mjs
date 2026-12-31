// FETRET: oyun düzeyi kabul testleri. Baştan sona oyunlar (4 şehzade × 2 mod), rastgele hamle taraması,
// terminal oyunu, zorluklar, kart akışı ve tarihî zincirler. Kural testleri fetret-motor.test.mjs'tedir.
import assert from "node:assert/strict";
import test from "node:test";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { M, MODLAR, SEHZADELER, veri } from "./fetret-veri.mjs";
import { degismezler, hazirOyun, kararlariKapat, olaysiz, rastgeleOyun, tekrarSorunlari } from "./fetret-test-yardimci.mjs";
import { turBasi } from "../public/games/fetret/motor/tur.js";

const KOK = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const CLI = join(KOK, "scripts", "fetret-cli.mjs");
const SONUCLAR = ["zafer", "olum", "fetret"];
const sonucOzeti = (d) => `${d.sonuc.durum}${d.sonuc.alt ? "/" + d.sonuc.alt : ""} · ${M.turAdi(Math.min(d.sonuc.tur, 43))} · ${d.gorulenKartlar.length} kart · ${d.istatistik.muharebe} muharebe`;

/** Bitmiş bir oyunun kaydı tutarlı mı? Her kabul oyununda aynı denetim. */
function bitmisOyunuDenetle(d, ayar) {
  assert.ok(d.sonuc, "oyun bitmedi");
  assert.ok(SONUCLAR.includes(d.sonuc.durum));
  assert.equal(d.oyuncu, ayar.sehzade);
  assert.equal(d.mod, ayar.mod);
  assert.ok(d.tur <= 44);
  if (d.sonuc.durum === "fetret") assert.equal(d.tur, 44, "fetret sonucu ancak 1413 yazı bitince yazılır");
  // Ana hedef zaferinde (alt: "hedef") kardeş hayatta kalabilir: "taht kavgası fiilen bitti" (motor/kardes.js).
  if (d.sonuc.durum === "zafer" && d.sonuc.alt === "hedef") assert.deepEqual(M.yasayanlar(d), d.sonuc.yasayan);
  else if (d.sonuc.durum === "zafer") assert.deepEqual(M.yasayanlar(d), [ayar.sehzade]);
  if (d.sonuc.durum === "olum") assert.equal(d.sehzadeler[ayar.sehzade].hayatta, false);
  assert.deepEqual(M.eylemler(d, veri), [], "biten oyunda eylem kalmamalı");
  assert.equal(M.turuBitir(d, veri).sonuc.tamam, false);
  // Vakayinamenin hammaddesi: oyun günlüğü.
  const son = d.gunluk.at(-1);
  assert.equal(son.tip, "son");
  assert.deepEqual(son.veri, d.sonuc);
  assert.ok(son.metin.length > 20);
  assert.equal(d.gunluk[0].tip, "baslangic");
  const yillar = d.gunluk.filter((g) => g.tip === "yil_sonu").map((g) => g.veri.yil);
  assert.deepEqual(yillar, Array.from({ length: Math.floor(d.tur / 4) }, (_, i) => 1403 + i), "her biten yıl için yıl sonu kaydı olmalı");
  for (const g of d.gunluk) {
    assert.equal(typeof g.metin, "string");
    assert.ok(g.t >= 0 && g.t <= 44 && g.zaman);
    if (g.etiket !== undefined) assert.ok(["tarihte_olan", "alternatif"].includes(g.etiket), `geçersiz etiket: ${g.etiket}`);
    if (g.tip === "kart") {
      assert.ok(["tarihte_olan", "alternatif"].includes(g.etiket), "kart kararı etiketsiz");
      assert.ok(g.kaynak.length > 0 && g.kaynak.every((k) => veri.kaynak[k]), "kart kararı kaynaksız");
      assert.ok(veri.kart[g.veri.kart].secenekler.some((s) => s.id === g.veri.secim));
    }
    if (g.tip === "dunya" || g.tip === "kardes_kani") assert.ok(g.etiket && g.kaynak.length > 0, `${g.tip} kaydı etiketsiz ya da kaynaksız`);
  }
  // Tarihten sapma dökümü her oyun sonunda üretilebilir; her kalem kaynaklıdır.
  for (const x of M.tarihtenSapma(d, veri)) assert.ok(x.metin && x.kaynak.length > 0);
  assert.ok(M.tarihiSonuc(d, veri).tarihiKazanan === "mehmed");
}

test("kabul: dört şehzadenin her biriyle iki modda 44 turluk oyun baştan sona oynanır, değişmezler tutar", (t) => {
  const tablo = [];
  for (const sehzade of SEHZADELER) {
    for (const mod of MODLAR) {
      const ayar = { sehzade, mod, zorluk: "sehzade", tohum: `kabul-${sehzade}-${mod}` };
      let d = M.yeniOyun(veri, ayar);
      assert.deepEqual(degismezler(d, { turSiniri: true }), []);
      let mevsim = 0;
      while (!d.sonuc) {
        const once = d.tur;
        d = M.botAdimi(d, veri);
        mevsim++;
        assert.ok(d.sonuc || d.tur === once + 1, "bir adım tam bir mevsim ilerletmeli");
        assert.deepEqual(degismezler(d, { turSiniri: true }), [], `${sehzade}/${mod} ${M.turAdi(Math.min(d.tur, 43))}`);
        // Her mevsim sınırındaki durum kaydedilip birebir geri yüklenebilir.
        assert.deepEqual(M.kayittanYukle(M.kayitMetni(d), veri), d);
        assert.ok(mevsim <= 44, "oyun 44 mevsimi aşamaz");
      }
      bitmisOyunuDenetle(d, ayar);
      if (mod === "tarihi") {
        // Tarihî modda dünya olayları tarihteki mevsiminde (kaynakların mevsim payı içinde) yaşanır.
        for (const g of d.gunluk.filter((x) => x.tip === "dunya")) assert.equal(g.etiket, "tarihte_olan", `${g.veri.olay} tarihî modda saptı`);
      }
      tablo.push(`${sehzade.padEnd(9)} ${mod.padEnd(10)} ${sonucOzeti(d)}`);
    }
  }
  assert.equal(tablo.length, 8);
  for (const satir of tablo) t.diagnostic(satir);
});

test("rastgele hamle taraması: listelenen her eylem ve karar kabul edilir, hiçbir adım durumu bozmaz", (t) => {
  let eylem = 0;
  let karar = 0;
  const tipler = new Set();
  // İki tohum takımı: sürgün gibi seyrek durumların eylemleri tek takımda şansa kalıyor.
  // Sürgünde seyrek sunulan eylemler (taraftar, sığınma) sunuldukları ilk anda bir kez denenir.
  const denenecek = new Set(["taraftar", "siginma"]);
  for (const [sehzade, mod, ek] of SEHZADELER.flatMap((s) => MODLAR.flatMap((m) => ["", "-b"].map((e) => [s, m, e])))) {
    {
      const ayar = { sehzade, mod, tohum: `tarama-${sehzade}-${mod}${ek}` };
      const r = rastgeleOyun(ayar, {
        denenecek,
        kontrol: (d, sinir) => {
          const ihlal = degismezler(d, { turSiniri: sinir });
          if (ihlal.length) assert.fail(`${sehzade}/${mod} ${M.turAdi(Math.min(d.tur, 43))}: ${ihlal.slice(0, 3).join("; ")}`);
        },
      });
      assert.deepEqual(r.reddedilen, [], "motor kendi listelediği eylemi ya da seçeneği reddetti");
      bitmisOyunuDenetle(r.durum, ayar);
      eylem += r.sayac.eylem;
      karar += r.sayac.karar;
      for (const tip of Object.keys(r.sayac.tipler)) tipler.add(tip);
    }
  }
  assert.ok(eylem > 400 && karar > 80, `tarama zayıf kaldı: ${eylem} eylem, ${karar} karar`);
  // Tarama eylem türlerinin geniş bir kesitini gerçekten denemiş olmalı.
  for (const tip of ["sefer", "intikal", "vergi", "asker", "lutuf", "elci", "imar", "divan", "tertip", "ata", "siyaset", "durus", "taraftar", "siginma", "ahit", "tedbir"]) {
    assert.ok(tipler.has(tip), `tarama ${tip} eylemini hiç denemedi`);
  }
  t.diagnostic(`${eylem} rastgele eylem, ${karar} rastgele karar, ${tipler.size} eylem türü; reddedilen yok`);
});

test("kart akışı: kararlar rastgele verilince kart havuzunun geniş kesimi görülür; kart tekrarı ve boş kart olmaz", (t) => {
  const gorulen = new Set();
  let oyun = 0;
  for (const sehzade of SEHZADELER) {
    for (const mod of MODLAR) {
      for (let i = 0; i < 3; i++) {
        const ayar = { sehzade, mod, tohum: `kart-${i}` };
        const r = rastgeleOyun(ayar, {
          kurali: true,
          tohum: `kart-${sehzade}-${mod}-${i}`,
          kontrol: (d) => {
            let cekilis = 0;
            for (const b of d.bekleyen) if (b.tip === "kart") {
              assert.ok(b.secenekler.length >= 1, `${b.kart}: seçeneksiz kart sunuldu`);
              if (!veri.kart[b.kart].olay) cekilis++;
            }
            // Sınır mevsim çekilişi içindir; tarih tetikli olaylar (gün esaslı) ayrıca sıraya girer.
            assert.ok(cekilis <= 3, "bir mevsimde çok fazla kart");
          },
        });
        assert.deepEqual(r.reddedilen, []);
        const d = r.durum;
        oyun++;
        assert.deepEqual(tekrarSorunlari(d), [], "yinelenmeyen kart ikinci kez geldi");
        for (const id of d.gorulenKartlar) {
          gorulen.add(id);
          const k = veri.kart[id];
          if (k.kosul?.sehzade) assert.ok(k.kosul.sehzade.includes(sehzade), `${id} yanlış şehzadeye geldi`);
          if (k.kosul?.mod) assert.equal(k.kosul.mod, mod, `${id} yanlış modda geldi`);
        }
        // Oyun yeterince olaylı: ortalama her iki mevsimde en az bir kart.
        assert.ok(d.gorulenKartlar.length >= Math.floor(d.tur / 2), `${sehzade}/${mod}: ${d.tur} mevsimde yalnız ${d.gorulenKartlar.length} kart`);
      }
    }
  }
  const oran = gorulen.size / veri.kartSirasi.length;
  t.diagnostic(`${oyun} oyunda ${gorulen.size}/${veri.kartSirasi.length} farklı kart görüldü (%${Math.round(oran * 100)})`);
  assert.ok(oran >= 0.5, `kart havuzunun yarısından azı görüldü: ${gorulen.size}/${veri.kartSirasi.length}`);
  // Her şehzadenin kendine özgü açılış kartı vardır.
  for (const id of ["timur_elcisi", "gelibolu_masasi", "otagda_rehine"]) assert.ok(gorulen.has(id), `${id} hiç gelmedi`);
});

test("rakip yapay zekâ: cephe seçer, yürür, kuşatır, yardıma koşar, tertip kurar, ahit yapar, atar, siyaset belirler", (t) => {
  const gorulen = {};
  let oyun = 0;
  for (const sehzade of SEHZADELER) {
    for (const mod of MODLAR) {
      // Akın gibi seyrek işler her tohumda çıkmaz; takım, hepsinin görüldüğü tohumlardan seçilmiştir.
      // (Aralık 2026: açılış olayları ve Timur elçisinin kışa alınması zar dizisini kaydırdı; 4 yerine 2.)
      // (18 Aralık 2026: oyuncunun olay tavanı ve elçi düzeltmesi dizileri yine kaydırdı. Rakip akını 8 oyunda bir
      // görülür: 0-4 tohumlarında 0, 1, 0, 1, 0. Takım 0, 1, 3; akın iki tohumda.)
      for (const i of [0, 1, 3]) {
        const d = M.botOyunu(veri, { sehzade, mod, tohum: `rakip-${i}` });
        oyun++;
        // Yalnız rakiplerin (oyuncu olmayan şehzadelerin) işleri sayılır.
        for (const g of d.gunluk) {
          if (!g.kim || g.kim === sehzade || !veri.sehzade[g.kim]) continue;
          // Kuşatılan ile yardım ve kaleden huruç, "sefer" kaydının alt türüdür.
          const tip = g.tip === "sefer" && ["yardim", "huruc"].includes(g.veri?.tip) ? g.veri.tip : g.tip;
          gorulen[tip] = (gorulen[tip] ?? 0) + 1;
        }
      }
    }
  }
  const beklenen = {
    sefer: "cephe seçip sefere çıkma",
    intikal: "ordu yürüyüşü",
    kusatma: "kuşatma kurma",
    hucum: "kuşatmayı hücumla bitirme",
    karsilama: "saldırıyı komşu ilden karşılama",
    yardim: "kuşatılan ile yardım",
    akin: "akın",
    tertip: "tertip kurma",
    ahit: "kardeşle ahit",
    ittifak: "dış güçle ahit",
    atama: "divana atama",
    siyaset: "siyaset belirleme",
    asker: "asker yazma",
    vergi: "salma",
    lutuf: "ihsan",
    elci: "elçi gönderme",
    imar: "imar",
    ilan: "hutbe ve sikke",
    siginma: "saray değiştirme",
    esir: "kardeşi ele geçirme",
  };
  for (const [tip, ad] of Object.entries(beklenen)) assert.ok(gorulen[tip] > 0, `rakipler ${oyun} oyunda hiç ${ad} yapmadı (${tip})`);
  // Esir kararları: rakipler hem kan döker hem merhamet eder (ikilem onlar için de işler).
  assert.ok((gorulen.kardes_kani ?? 0) > 0 && (gorulen.hapis ?? 0) + (gorulen.saliver ?? 0) > 0, "rakiplerin esir kararları tek tip");
  t.diagnostic(`${oyun} oyunda rakip işleri: ` + Object.keys(beklenen).map((k) => `${k} ${gorulen[k]}`).join(", "));
});

test("zorluk düzeyleri: üçü de baştan sona oynanır; zorluk geliri değiştirmez (fark, kardeşlerin ne kadar erken yürüdüğüdür)", (t) => {
  const gelir = {};
  for (const zorluk of Object.keys(veri.zorluk)) {
    const ayar = { sehzade: "mehmed", mod: "tarihi", zorluk, tohum: "zorluk" };
    const ilk = M.yeniOyun(veri, ayar);
    gelir[zorluk] = { oyuncu: M.gelirDokumu(ilk, veri, "mehmed").toplam, rakip: M.gelirDokumu(ilk, veri, "suleyman").toplam };
    const d = M.botOyunu(veri, ayar);
    assert.equal(d.zorluk, zorluk);
    bitmisOyunuDenetle(d, ayar);
    assert.deepEqual(degismezler(d), []);
    t.diagnostic(`${veri.zorluk[zorluk].ad.padEnd(18)} ${sonucOzeti(d)}`);
  }
  assert.deepEqual(Object.keys(veri.zorluk), ["celebi", "sehzade", "padisah"]);
  for (const z of ["celebi", "padisah"]) assert.deepEqual(gelir[z], gelir.sehzade, `${z}: gelir olağan düzeyle aynı`);
  assert.ok(veri.zorluk.celebi.oyuncuyaIlkTur > veri.zorluk.sehzade.oyuncuyaIlkTur, "kolayda kardeşler oyuncuya daha geç yürür");
  assert.ok(veri.zorluk.celebi.oyuncuyaEsik > veri.zorluk.sehzade.oyuncuyaEsik && veri.zorluk.sehzade.oyuncuyaEsik > veri.zorluk.padisah.oyuncuyaEsik, "oyuncuya yürüme eşiği zorlukla düşer");
  assert.throws(() => M.yeniOyun(veri, { sehzade: "mehmed", zorluk: "yok" }), /zorluk/);
  assert.throws(() => M.yeniOyun(veri, { sehzade: "orhan" }), /şehzade/i);
  assert.throws(() => M.yeniOyun(veri, { sehzade: "mehmed", mod: "serbest" }), /mod/i);
});

test("Kırşehir zinciri (oyuncu Mehmed, tarihî mod): anlaşma, Musa'yı salıverme, İsfendiyar'a mektup, sonra geçiş", () => {
  // 1409 ilkbaharına atlanmış sınama durumu: kardeşler hayatta, Musa Germiyan'da konuk.
  // Oyuncuya rastgele olay gelmez: olay saati mevsim ortasında durdurur, zincirin takvimini kaydırır.
  let d = olaysiz(hazirOyun({ sehzade: "mehmed", mod: "tarihi", tohum: "zincir" }));
  d.bayraklar.timurAnadoluda = false;
  d.bayraklar.timurHayatta = false;
  d.bayraklar.bayezidOldu = true;
  d.sehzadeler.musa.emanet = false;
  d.tur = d.dunya.kirsehir_ittifaki;
  for (const id of M.DUNYA_OLAYLARI) if (d.dunya[id] < d.tur) d.olaySonucu[id] = { tur: d.dunya[id], oldu: true };
  turBasi(d, veri);
  assert.equal(M.turAdi(d.tur), "İlkbahar 1409");
  // Zincir dışındaki kartlar ilk seçenekle, zincirin kararları bilerek verilir.
  const SECIM = { b_musayi_salmak: "sal", b_isfendiyar_araciligi: "hediye" };
  const kapat = (x) => kararlariKapat(x, (b) => (b.olay === "kirsehir_ittifaki" ? "kabul" : (SECIM[b.kart] ?? b.secenekler[0])));
  assert.ok(d.bekleyen.some((b) => b.olay === "kirsehir_ittifaki"), "Kırşehir teklifi gelmedi");
  d = kapat(d);
  assert.equal(d.bayraklar.kirsehir, true);
  assert.equal(d.sehzadeler.musa.saray, "candar");
  d.sehzadeler.mehmed.akce = Math.max(d.sehzadeler.mehmed.akce, 40);
  // Yaz 1409: salıverme kartı zorunlu gelir; "sal" seçilince İsfendiyar kartı sıraya girer.
  d = M.turuBitir(d, veri).durum;
  assert.ok(d.bekleyen.some((b) => b.kart === "b_musayi_salmak"), "Musa'yı salıverme kartı gelmedi");
  d = kapat(d);
  assert.equal(d.bayraklar.b_musaSalindi, true);
  assert.ok(d.planliKartlar.some((x) => x.id === "b_isfendiyar_araciligi"));
  // Geçiş tarihte bu mevsimin sonundadır; oyuncunun önündeki kart yüzünden bir mevsim bekler.
  d = M.turuBitir(d, veri).durum;
  assert.equal(M.turAdi(d.tur), "Güz 1409");
  assert.equal(d.sehzadeler.musa.saray, "candar", "kart sıradayken Musa yerinden oynamamalı");
  assert.ok(d.bekleyen.some((b) => b.kart === "b_isfendiyar_araciligi"), "İsfendiyar kartı gelmedi");
  d = kapat(d);
  d = M.turuBitir(d, veri).durum;
  assert.equal(d.sehzadeler.musa.saray, "eflak");
  assert.equal(d.bayraklar.musaGecti, true);
  const kayit = d.gunluk.find((g) => g.veri?.olay === "musa_rumeliye_gecer");
  assert.equal(kayit.etiket, "tarihte_olan", "kaynakların mevsim payı içindeki kayma tarihten sapma sayılmaz");
  assert.equal(M.tarihtenSapma(d, veri).some((x) => x.olay === "musa_rumeliye_gecer" || x.olay === "kirsehir_ittifaki"), false);
  assert.deepEqual(degismezler(d, { turSiniri: true }), []);
});

test("terminal oyunu: dört şehzadeyle bot baştan sona oynar, sonuç kaydı dosyaya yazılır; elle oyun da ilerler", (t) => {
  const klasor = mkdtempSync(join(tmpdir(), "fetret-"));
  try {
    for (const sehzade of SEHZADELER) {
      const kayit = join(klasor, `${sehzade}.json`);
      const r = spawnSync(process.execPath, [CLI, "--bot", "--sessiz", "--sehzade", sehzade, "--mod", sehzade === "musa" ? "alternatif" : "tarihi", "--tohum", "terminal", "--kayit", kayit], { encoding: "utf8", timeout: 60_000 });
      assert.equal(r.status, 0, r.stderr);
      assert.match(r.stdout, /### SONUÇ: (ZAFER|ÖLÜM|FETRET SÜRÜYOR) \(/);
      assert.match(r.stdout, /İstatistik: \d+ muharebe/);
      assert.match(r.stdout, /\[tarihte olan\]/);
      // Sonuç kaydı: dosyadaki oyun yüklenebilir, bitmiş ve terminalde yazanla aynıdır.
      const d = M.kayittanYukle(readFileSync(kayit, "utf8"), veri);
      assert.equal(d.oyuncu, sehzade);
      bitmisOyunuDenetle(d, { sehzade, mod: d.mod });
      assert.ok(r.stdout.includes({ zafer: "ZAFER", olum: "ÖLÜM", fetret: "FETRET SÜRÜYOR" }[d.sonuc.durum]));
      t.diagnostic(`terminal ${sehzade.padEnd(9)} ${sonucOzeti(d)}`);
    }
    // Elle oyun: kararlar ve eylemler numarayla verilir, "b" mevsimi bitirir; girdi bitince oyun kaydedilip çıkılır.
    const kayit = join(klasor, "elle.json");
    const girdi = Array.from({ length: 30 }, () => "1\n1\nb\n").join("");
    const r = spawnSync(process.execPath, [CLI, "--sehzade", "isa", "--tohum", "elle", "--kayit", kayit], { encoding: "utf8", input: girdi, timeout: 60_000 });
    assert.equal(r.status, 0, r.stderr);
    assert.match(r.stdout, /=== Tur 4\/44/, "elle oyun dördüncü mevsime ulaşmalıydı");
    assert.doesNotMatch(r.stdout, /^ {2}! /m, "listelenen bir eylem reddedildi");
    assert.match(r.stdout, /OLAY: /);
    const d = M.kayittanYukle(readFileSync(kayit, "utf8"), veri);
    assert.ok(d.tur >= 3 || d.sonuc);
    // Kayıttan devam: aynı dosyayla açılan oyun kaldığı yerden sürer.
    const r2 = spawnSync(process.execPath, [CLI, "--bot", "--sessiz", "--kayit", kayit], { encoding: "utf8", timeout: 60_000 });
    assert.equal(r2.status, 0, r2.stderr);
    assert.match(r2.stdout, /Kayıt yüklendi/);
    assert.match(r2.stdout, /### SONUÇ:/);
    // Geçersiz seçenek kullanım bilgisini yazıp 2 ile çıkar.
    const r3 = spawnSync(process.execPath, [CLI, "--sehzade", "cem"], { encoding: "utf8", timeout: 30_000 });
    assert.equal(r3.status, 2);
    assert.match(r3.stderr, /Kullanım/);
  } finally {
    rmSync(klasor, { recursive: true, force: true });
  }
});
