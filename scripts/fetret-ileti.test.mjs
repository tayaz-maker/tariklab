// FETRET motor iletileri: motorun günlük, haber, döküm, hata ve sonuç cümleleri sözlükten (`ileti.*`) gelir.
// Bu dosya üç şeyi denetler: motorun Türkçe kalıp aynası (`motor/ileti-sozluk.js`) `dil/tr.json` ile aynıdır;
// motor Türkçe metni kalıptan birebir kurar; arayüz gibi içerik çevirisi bindirilmiş veriyle oynanan oyunlarda her
// satır İngilizce ve Lehçe kurulur ve kalıplarda Türkçe kalmaz (değerler, yani verideki adlar maskelenerek bakılır).
import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { KOK, M, ham } from "./fetret-veri.mjs";
import { iletiSozluguUret } from "./fetret-ileti-uret.mjs";
import { ileti, iletiAnahtarlari, iletiDoldur, iletiMetni, kalemAdi, red } from "../public/games/fetret/motor/ileti.js";
import { dilKur, iletiCevir } from "../public/games/fetret/arayuz/dil.js";

const DILLER = ["tr", "en", "pl"];
const sozlukler = Object.fromEntries(DILLER.map((d) => [d, JSON.parse(readFileSync(resolve(KOK, "dil", `${d}.json`), "utf8"))]));
const { icerikCevirisiUygula } = await import(pathToFileURL(join(KOK, "arayuz/v2/durum-adaptoru.js")).href);

/** Arayüzün yaptığı gibi: ham veriye dilin içerik çevirisi bindirilir, motor veriyi ondan hazırlar. */
function dilVerisi(dil) {
  const h = JSON.parse(JSON.stringify(ham));
  if (dil !== "tr") icerikCevirisiUygula(h, JSON.parse(readFileSync(resolve(KOK, "veri/ceviri", `${dil}.json`), "utf8")));
  return M.veriHazirla(h);
}

/** Kalıbın kendi sözcükleri Türkçe mi? Adlar (veriden gelen değerler) maskelendiği için yalnız kalıp okunur. */
const TURKCE_SOZCUK = /(^|[\s"(„:;,])(ve|ile|bir|için|değil|ilinde|iline|ilini|yanına|sarayına|kalesi|kalesini|ordusu|ordusunu|geçti|aldı|etti|oldu|kaldı|bölük|kese|akçe ile|hazineye|tertip|söz verdi|kuşattı|sığındı)(?=$|[\s.,;:)!?"”])/i;
// İçerik çevirisinin de koruduğu özel adlar Türkçe harf taşıyabilir (Çandarlı Ali Paşa, Akşehir, kapıkulu…).
const OZEL_ADLAR = /Çandarlı Ali Paşa|Akşehir\w*|kapıkulu|Kapıkulu|Süleyman\w*|Çelebi|Bayezid\w*|akçe/g;
const TURKCE_HARF = /[çğıöşüÇĞİÖŞÜ]/;

function maskele(m) {
  if (!m || typeof m !== "object") return m;
  const p = {};
  for (const [ad, v] of Object.entries(m.p ?? {})) p[ad] = v && typeof v === "object" && typeof v.k === "string" ? maskele(v) : typeof v === "number" ? v : "Ω";
  return m.p ? { k: m.k, p } : { k: m.k };
}

function turkceKalinti(metin) {
  if (TURKCE_SOZCUK.test(metin)) return `Türkçe sözcük: ${metin}`;
  if (TURKCE_HARF.test(metin.replace(OZEL_ADLAR, ""))) return `Türkçe harf: ${metin}`;
  return null;
}

test("motor/ileti-sozluk.js dil/tr.json'daki ileti.* kayıtlarının aynısıdır (üretilmiş, elle değişmez)", () => {
  assert.equal(readFileSync(resolve(KOK, "motor/ileti-sozluk.js"), "utf8"), iletiSozluguUret(), "node scripts/fetret-ileti-uret.mjs ile yeniden üret");
  const tr = Object.keys(sozlukler.tr).filter((k) => k.startsWith("ileti.")).length;
  assert.equal(iletiAnahtarlari().length, tr);
  assert.ok(tr >= 300, `ileti sayısı ${tr}`);
  for (const d of ["en", "pl"]) assert.equal(Object.keys(sozlukler[d]).filter((k) => k.startsWith("ileti.")).length, tr, d);
});

test("ileti: Türkçe metin kalıptan kurulur; hâl ekleri, iç içe ileti ve red biçimi", () => {
  assert.equal(iletiDoldur("{kim__in} {il__da} {makam__k}", { kim: "Mehmed", il: "Bursa", makam: "Vezir" }), "Mehmed'in Bursa da vezir");
  assert.throws(() => iletiDoldur("{kim__yok}", { kim: "x" }), /Bilinmeyen hâl eki/);
  assert.throws(() => iletiMetni("yok.boyle.bir.anahtar"), /Sözlükte ileti yok/);
  const ic = ileti("tertip.suikast", { hedef: "Musa Çelebi" });
  assert.equal(ic.metin, "Musa Çelebi'ye suikast");
  const dis = ileti("g.tertip.hazir", { tertip: ic });
  assert.equal(dis.metin, "Tertip hazır: Musa Çelebi'ye suikast.");
  assert.deepEqual(dis.m, { k: "g.tertip.hazir", p: { tertip: { k: "tertip.suikast", p: { hedef: "Musa Çelebi" } } } });
  assert.deepEqual(ileti("h.oyunBitti").m, { k: "h.oyunBitti" });
  assert.deepEqual(red("h.oyunBitti"), { tamam: false, hata: "Oyun bitti.", hataM: { k: "h.oyunBitti" } });
  assert.deepEqual(kalemAdi(ileti("d.savas.surlar")), { ad: "Surlar", m: { k: "d.savas.surlar" } });
  // Boş değer (null/undefined) kayda yazılmaz: durum her an düz JSON kalır.
  assert.deepEqual(ileti("g.ilDustu", { il: "Bursa", kim: "Musa Çelebi", yok: undefined }).m.p, { il: "Bursa", kim: "Musa Çelebi" });
});

test("arayüz çevirisi: iç içe ileti, çoğul biçimleri (Lehçe one/few/many/other) ve eksik anahtarda Türkçe yedek", () => {
  const m = ileti("g.asker", { kim: "Mehmed", n: 1 }).m;
  dilKur(sozlukler, "en");
  assert.equal(iletiCevir(m), "Mehmed enlisted 1 company of troops.");
  assert.equal(iletiCevir({ k: "g.asker", p: { kim: "Mehmed", n: 3 } }), "Mehmed enlisted 3 companies of troops.");
  dilKur(sozlukler, "pl");
  const pl = (n) => iletiCevir({ k: "g.asker", p: { kim: "Mehmed", n } });
  assert.equal(pl(1), "Mehmed zaciągnął 1 oddział wojska.");
  assert.equal(pl(3), "Mehmed zaciągnął 3 oddziały wojska.");
  assert.equal(pl(5), "Mehmed zaciągnął 5 oddziałów wojska.");
  assert.equal(pl(22), "Mehmed zaciągnął 22 oddziały wojska.");
  assert.equal(iletiCevir(ileti("g.tertip.hazir", { tertip: ileti("tertip.suikast", { hedef: "Musa" }) }).m), "Spisek gotowy: Zamach na: Musa.");
  assert.equal(iletiCevir({ k: "yok.boyle" }, "yedek"), "yedek");
  assert.equal(iletiCevir(null, "eski kayıt metni"), "eski kayıt metni");
  dilKur(sozlukler, "tr");
  // Türkçede arayüz de aynı cümleyi kurar (hâl ekleri dahil).
  const tr = ileti("g.iade.verildi", { ev: "Bizans", kim: "Musa Çelebi", misafir: "İsa Çelebi" });
  assert.equal(iletiCevir(tr.m), tr.metin);
});

test("Türkçe kalıntı dedektörü Türkçe kalıbı yakalar, İngilizce ve Lehçe kalıbı geçirir", () => {
  const m = maskele(ileti("g.sefer.disGuc", { kim: "Musa Çelebi", il: "Bursa", guc: "Bizans" }).m);
  dilKur(sozlukler, "tr");
  assert.ok(turkceKalinti(iletiCevir(m)));
  for (const d of ["en", "pl"]) {
    dilKur(sozlukler, d);
    assert.equal(turkceKalinti(iletiCevir(m)), null, d);
  }
  dilKur(sozlukler, "tr");
});

test("dil taraması: EN ve PL verisiyle oynanan oyunlarda günlük, meşruiyet nedeni, döküm kalemi ve sonuç o dilde kurulur", () => {
  const goruldu = new Set();
  for (const dil of ["en", "pl"]) {
    const veri = dilVerisi(dil);
    const kartBasliklari = new Set(Object.values(veri.kart).map((k) => k.baslik));
    dilKur(sozlukler, dil);
    const sorunlar = [];
    const denetle = (m, yedek, yer) => {
      if (!m) return sorunlar.push(`${yer}: ileti kaydı yok (${yedek})`);
      const tam = iletiCevir(m, "");
      if (!tam) return sorunlar.push(`${yer}: ${dil} kurulamadı (${m.k})`);
      const kalinti = turkceKalinti(iletiCevir(maskele(m), ""));
      if (kalinti) sorunlar.push(`${yer} ${m.k}: ${kalinti}`);
      goruldu.add(m.k);
    };
    for (const sehzade of veri.sehzadeSirasi)
      for (const mod of M.MODLAR) {
        const d = M.botOyunu(veri, { sehzade, mod, tohum: `ileti-${dil}` });
        for (const g of d.gunluk) denetle(g.m, g.metin, `günlük ${g.tip}`);
        for (const s of Object.values(d.sehzadeler))
          for (const x of s.degisim ?? []) {
            // Kartın başlığı veriden (çevrilmiş) gelir: ileti kaydı taşımaz, ama Türkçe de olmamalıdır.
            if (!x.nm && kartBasliklari.has(x.neden)) continue;
            denetle(x.nm, x.neden, "neden");
          }
        // Dökümler: sadakat, gelir/gider ve sefer tahmini kalemleri.
        const p = d.oyuncu;
        if (d.sehzadeler[p].hayatta) {
          for (const id of veri.aktorSirasi.slice(0, 12)) for (const k of M.sadakatDokumu(d, veri, id, p).kalemler) denetle(k.m, k.ad, "sadakat");
          for (const k of [...M.gelirDokumu(d, veri, p).kalemler, ...M.giderDokumu(d, veri, p).kalemler]) denetle(k.m, k.ad, "hazine");
          for (const h of M.seferHedefleri(d, veri, p).slice(0, 3)) {
            const t = M.seferTahmini(d, veri, p, h.bolge, h.tur);
            for (const k of [...(t?.kalemler?.saldiri ?? []), ...(t?.kalemler?.savunma ?? [])]) denetle(k.m, k.ad, "sefer");
          }
        }
      }
    assert.deepEqual(sorunlar.slice(0, 20), [], `${dil}: ${sorunlar.length} sorun`);
  }
  dilKur(sozlukler, "tr");
  // Tarama gerçekten geniş olmalı: günlük, neden, döküm ve sonuç anahtarlarının hatırı sayılır bir kısmı görülür.
  assert.ok(goruldu.size >= 120, `görülen ileti anahtarı ${goruldu.size}`);
  for (const onek of ["g.", "n.", "d.sadakat.", "d.ekonomi.", "d.savas.", "son.", "dunya."]) assert.ok([...goruldu].some((k) => k.startsWith(onek)), `${onek} hiç görülmedi`);
});

test("hatalar: motorun reddettiği eylem ve karar iletisiyle döner; arayüz onu etkin dilde gösterir", () => {
  const veri = dilVerisi("tr");
  const d = M.yeniOyun(veri, { sehzade: "musa", mod: "tarihi", tohum: "ileti-hata" });
  d.bekleyen = [];
  const r = M.oyna(d, veri, { tip: "boyle_bir_eylem_yok" });
  assert.equal(r.sonuc.tamam, false);
  assert.equal(r.sonuc.hata, "Bu eylem şu an yapılamaz.");
  assert.deepEqual(r.sonuc.hataM, { k: "h.eylemYapilamaz" });
  dilKur(sozlukler, "en");
  assert.equal(iletiCevir(r.sonuc.hataM, r.sonuc.hata), "This action cannot be taken right now.");
  dilKur(sozlukler, "pl");
  assert.equal(iletiCevir(r.sonuc.hataM, r.sonuc.hata), "Tego działania nie można teraz podjąć.");
  dilKur(sozlukler, "tr");
});
