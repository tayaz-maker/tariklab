// FETRET boyalı görseller (portre, olay, kapak, sahne, son, menü) testleri: boylar, bayt sınırları, kaynak kaydı, portre bütçesi,
// lisans kaydı ve ham dosyaların yayına girmemesi. Görseller scripts/fetret-gorsel-donustur.py ile üretilir.
// Dayanak: docs/fetret/BRIEF.md §10, §11.4; docs/fetret/05-ui-kilavuzu.md §8.5; docs/fetret/LICENSES.md.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const KOK = fileURLToPath(new URL("..", import.meta.url));
const OYUN = join(KOK, "public/games/fetret");
const VARLIK = join(OYUN, "varlik");
const KAYIT_YOLU = join(VARLIK, "gorsel-kaynak.json");

/** WebP başlığından genişlik ve yüksekliği okur (VP8, VP8L, VP8X). */
export function webpBoyutu(veri) {
  assert.equal(veri.toString("ascii", 0, 4), "RIFF", "RIFF değil");
  assert.equal(veri.toString("ascii", 8, 12), "WEBP", "WEBP değil");
  const tur = veri.toString("ascii", 12, 16);
  if (tur === "VP8 ") {
    assert.equal(veri.readUIntBE(23, 3), 0x9d012a, "VP8 başlangıç kodu yok");
    return [veri.readUInt16LE(26) & 0x3fff, veri.readUInt16LE(28) & 0x3fff];
  }
  if (tur === "VP8L") {
    const b = veri.readUInt32LE(21);
    return [(b & 0x3fff) + 1, ((b >> 14) & 0x3fff) + 1];
  }
  if (tur === "VP8X") return [veri.readUIntLE(24, 3) + 1, veri.readUIntLE(27, 3) + 1];
  throw new Error(`bilinmeyen WebP parçası: ${tur}`);
}

// Kural tablosu dönüştürücüdekiyle aynıdır (KB = 1000 bayt).
const KURAL = {
  portre: { "": [768, 960, 120_000], "~sm": [384, 480], "~xs": [192, 240] },
  olay: { "": [1280, 720, 180_000], "~sm": [640, 360] },
  kapak: { "": [1600, 900, 220_000], "~sm": [800, 450], og: [1200, 630] },
};
// İkinci ham partinin türleri (ham2/: sahne, son, menu) olayla aynı kuraldadır.
// Sürüm 2 partileri (ham3, ham6, ham9, ham10, ham11) düz klasördür; genel.* ve kr.* dosyaları olay görselidir.
for (const tur of ["sahne", "son", "menu"]) KURAL[tur] = KURAL.olay;
const PORTRE_BUTCESI = 400_000; // BRIEF §11.4 ve 05-ui-kilavuzu §8.5: portre toplamı ≤ 400 KB (~xs takımı)

const dosyalar = Object.fromEntries(
  Object.keys(KURAL).map((tur) => [
    tur,
    existsSync(join(VARLIK, tur)) ? readdirSync(join(VARLIK, tur)).filter((f) => !f.startsWith(".")).sort() : [],
  ]),
);
const toplam = Object.values(dosyalar).reduce((t, l) => t + l.length, 0);
const ayir = (f) => {
  if (f === "og.webp") return ["kapak", "og"];
  const m = /^(.+?)(~sm|~xs)?\.webp$/.exec(f);
  return m ? [m[1], m[2] || ""] : [null, null];
};

test("yayınlanan dosya adlarında @ yok: boy eki ~ ile yazılır (ad~sm.webp)", () => {
  // Cloudflare, yolunda @ olan isteği %40'lı adrese yönlendirir (307): her görsel bir fazla gidiş-dönüş ister, araya
  // giren bazı vekil sunucularda da yönlendirme döngüye girer ve görsel hiç yüklenmez. ~ kodlanmayan bir harftir.
  const gez = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? gez(join(d, e.name)) : [join(d, e.name)]));
  const kotu = gez(OYUN).filter((f) => f.slice(OYUN.length).includes("@"));
  assert.deepEqual(kotu.map((f) => f.slice(OYUN.length + 1)), []);
});

test("ham görseller yayına girmez: public/ altında varlik/ham yok", () => {
  assert.equal(existsSync(join(VARLIK, "ham")), false, "public/games/fetret/varlik/ham/ canlıda herkese açık servis edilir");
});

test("görsel klasörlerinde yalnız kurala uyan WebP dosyaları var", { skip: toplam === 0 && "görsel yok" }, () => {
  for (const [tur, liste] of Object.entries(dosyalar)) {
    for (const f of liste) {
      const [kimlik, ek] = ayir(f);
      assert.ok(kimlik, `${tur}/${f}: ad kurala uymuyor`);
      assert.ok(ek in KURAL[tur], `${tur}/${f}: bilinmeyen boy eki`);
      if (tur === "kapak") assert.ok(kimlik === "kapak", `kapak/${f}: kapak klasöründe yalnız kapak ve og olur`);
    }
  }
});

test("her görsel doğru boyda ve bayt sınırının altında", { skip: toplam === 0 && "görsel yok" }, () => {
  for (const [tur, liste] of Object.entries(dosyalar)) {
    for (const f of liste) {
      const [, ek] = ayir(f);
      const [g, y, sinir] = KURAL[tur][ek];
      const veri = readFileSync(join(VARLIK, tur, f));
      assert.deepEqual(webpBoyutu(veri), [g, y], `${tur}/${f} boyu`);
      if (sinir) assert.ok(veri.length <= sinir, `${tur}/${f}: ${veri.length} bayt > ${sinir}`);
    }
  }
});

test("her görselin bütün boyları var", { skip: toplam === 0 && "görsel yok" }, () => {
  for (const [tur, liste] of Object.entries(dosyalar)) {
    const kume = new Set(liste);
    for (const f of liste) {
      const [kimlik, ek] = ayir(f);
      if (ek !== "") continue;
      for (const diger of Object.keys(KURAL[tur])) {
        const ad = diger === "og" ? "og.webp" : `${kimlik}${diger}.webp`;
        assert.ok(kume.has(ad), `${tur}/${ad} eksik`);
      }
    }
  }
});

test("kaynak kaydı (gorsel-kaynak.json) her dosyayı ve ham kaynağını doğru anlatır", { skip: toplam === 0 && "görsel yok" }, () => {
  const kayit = JSON.parse(readFileSync(KAYIT_YOLU, "utf8")).dosyalar;
  const diskte = Object.entries(dosyalar).flatMap(([tur, l]) => l.map((f) => `${tur}/${f}`));
  assert.deepEqual(Object.keys(kayit).sort(), diskte.sort(), "kayıt ile klasörler aynı dosyaları saymalı");
  for (const [yol, k] of Object.entries(kayit)) {
    assert.equal(statSync(join(VARLIK, yol)).size, k.bayt, `${yol}: kayıttaki bayt`);
    assert.match(k.kaynak, /^(ham\/(portre|olay|kapak)\/|ham2\/(sahne|son|menu)\.|ham(3|6|9|10|11)\/(genel|kr)\.|ham6\/yeniden\/(kapak|tip)\.|ham12\/tip\.)[a-z0-9._]+\.png$/, `${yol}: kaynak yolu`);
    assert.match(k.kaynakSha256, /^[0-9a-f]{64}$/, `${yol}: kaynak sha256`);
    assert.equal(k.arac, "Grok Imagine", `${yol}: üretim aracı`);
    assert.match(k.uretimTarihi, /^\d{4}-\d{2}-\d{2}$/, `${yol}: üretim tarihi`);
  }
});

test("portre bütçesi: ~xs takımının toplamı ≤ 400 KB", { skip: dosyalar.portre.length === 0 && "portre yok" }, () => {
  const xs = dosyalar.portre.filter((f) => f.endsWith("~xs.webp"));
  const bayt = xs.reduce((t, f) => t + statSync(join(VARLIK, "portre", f)).size, 0);
  assert.ok(bayt <= PORTRE_BUTCESI, `~xs toplamı ${bayt} bayt`);
});

test("LICENSES.md boyalı görselleri ve doğrulanmamış kullanım koşulunu kaydeder", { skip: toplam === 0 && "görsel yok" }, () => {
  const lisans = readFileSync(join(KOK, "docs/fetret/LICENSES.md"), "utf8");
  for (const tur of Object.keys(KURAL)) {
    if (dosyalar[tur].length) assert.ok(lisans.includes(`varlik/${tur}/`), `LICENSES.md varlik/${tur}/ kaydı yok`);
  }
  assert.match(lisans, /Grok Imagine/);
  assert.match(lisans, /yazılı doğrulama ve hukukçu görüşü bekliyor/);
  assert.doesNotMatch(lisans, /doğrulanmadı/);
  assert.match(lisans, /Filigran kırpılmaz, kapatılmaz, rötuşla silinmez/);
});

test("yerleşim: her kartın sahnesi, her kişinin portresi yerinde; kullanma listesindeki dosyalar yayında yok", async () => {
  const { yerlesimDenetle } = await import("./fetret-yerlesim-denetle.mjs");
  const { sorunlar, bilgi } = yerlesimDenetle();
  assert.deepEqual(sorunlar, []);
  assert.ok(bilgi.kart >= 300 && bilgi.kullanilanSahne >= 100, JSON.stringify({ kart: bilgi.kart, sahne: bilgi.kullanilanSahne }));
  // Portresi olmayanlar yalnız tüccar loncalarıdır (kişi değil; simgeyle gösterilir).
  assert.deepEqual(bilgi.portresizAktor.sort(), ["bursa_tuccarlari", "rumeli_tuccarlari"]);
});
