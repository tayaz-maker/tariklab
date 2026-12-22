// FETRET: oyunu başka cihaza taşıma (arayuz/v2/kayit-tasi.js ve bağdaştırıcının disaAktar / iceAktar'ı). Kod gidiş
// dönüşte kaydı birebir verir; mesajlaşma uygulamasının bozduğu biçimler okunur; bozuk, şişirilmiş ya da yabancı kod
// reddedilir ve süren oyuna dokunmaz; gelen oyun bu cihazdaki oyunu silmez.
import { test } from "node:test";
import assert from "node:assert/strict";
import { deflateRawSync } from "node:zlib";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { yukle } from "../public/games/fetret/arayuz/v2/durum-adaptoru.js";
import { KOD_EN_COK, koduCoz, koduKur } from "../public/games/fetret/arayuz/v2/kayit-tasi.js";

const OYUN = fileURLToPath(new URL("../public/games/fetret", import.meta.url));
const oku = async (yol) => JSON.parse(readFileSync(join(OYUN, yol), "utf8"));
const bellekDepo = () => {
  const d = {};
  return { getItem: (k) => (k in d ? d[k] : null), setItem: (k, v) => void (d[k] = String(v)), removeItem: (k) => void delete d[k], icerik: d };
};
async function cihaz(sehzade = null, tohum = "tasi") {
  const depo = bellekDepo();
  const A = await yukle({ oku, depo });
  if (sehzade) {
    A.yeniOyun({ sehzade, tohum });
    while (A.bekleyenKarar()) A.kararVer(A.bekleyenKarar().secenekler[0].id);
  }
  return { A, depo };
}

test("kod: gidiş dönüş birebir, Türkçe harfler korunur, sıkıştırma kaydı kısaltır", async () => {
  const { A } = await cihaz("mehmed");
  const { metin, sehzade, yil } = A.disaAktar();
  const kod = await koduKur(metin);
  assert.match(kod, /^FETRET1:[\w-]+$/, "kod tek satır ve güvenli harflerden");
  assert.ok(kod.length < metin.length / 2, `kod ${kod.length}, kayıt ${metin.length}`);
  assert.equal(await koduCoz(kod), metin);
  assert.equal(sehzade, "mehmed");
  assert.match(yil, /^14\d\d$/);
  const harfler = '{"ad":"Şehzadem, İğdır’ın çöğüğü · ✓"}';
  assert.equal(await koduCoz(await koduKur(harfler)), harfler);
});

test("kod: satırlara bölünmüş, önüne not ya da ardına imza eklenmiş kod da okunur; sıkıştırmasız kod da", async () => {
  const metin = JSON.stringify({ deneme: "x".repeat(400), sayi: [...Array(200).keys()] });
  const kod = await koduKur(metin);
  assert.equal(await koduCoz(`  ${kod}\n`), metin);
  assert.equal(await koduCoz(kod.replace(/(.{60})/g, "$1\n")), metin, "satırlara bölünmüş");
  assert.equal(await koduCoz(`Oyunum: ${kod}\nGonderen iPhone`), metin, "imza eklenmiş");
  assert.equal(await koduCoz(`FETRET0:${Buffer.from(metin).toString("base64url")}`), metin);
});

test("bozuk kod reddedilir: boş, yabancı, kesik, çok uzun, şişirilmiş", async () => {
  const kod = await koduKur(JSON.stringify({ a: "b".repeat(5000), c: Math.PI }));
  for (const [ad, k] of [["boş", ""], ["yok", null], ["yabancı", "merhaba"], ["kesik", kod.slice(0, -8)], ["uzun", `FETRET1:${"A".repeat(KOD_EN_COK)}`]]) await assert.rejects(koduCoz(k), ad);
  // Küçücük kod, 50 MB'lık metin: açılırken sınırda kesilir.
  await assert.rejects(koduCoz(`FETRET1:${deflateRawSync(Buffer.alloc(50_000_000, 97)).toString("base64url")}`), "şişirilmiş");
});

test("taşıma: telefondaki oyun boş cihazda aynı durumla açılır, hemen otomatik kayda yazılır ve oynanmaya devam eder", async () => {
  const telefon = await cihaz("isa", "telefon");
  telefon.A.ilerle();
  const bilgisayar = await cihaz();
  assert.equal(bilgisayar.A.disaAktar(), null, "oyun yokken gönderecek kayıt yok");
  assert.deepEqual(bilgisayar.A.iceAktar(await koduCoz(await koduKur(telefon.A.disaAktar().metin))), { tamam: true });
  assert.deepEqual(bilgisayar.A.hamDurum(), telefon.A.hamDurum(), "iki cihazda aynı oyun");
  assert.equal(bilgisayar.A.otomatikKayit()?.sehzade, "isa", "sayfa kapansa da oyun durur");
  assert.equal(bilgisayar.A.oncekiKayit(), null);
  while (bilgisayar.A.bekleyenKarar()) bilgisayar.A.kararVer(bilgisayar.A.bekleyenKarar().secenekler[0].id);
  const gun = bilgisayar.A.hamSaat().gun;
  assert.equal(bilgisayar.A.ilerle().tamam, true);
  assert.ok(bilgisayar.A.hamSaat().gun > gun, "oyun sürer");
});

test("taşıma: bu cihazdaki oyun silinmez, son hâliyle \"Önceki oyun\" olur ve geri açılır; yuvalara dokunulmaz", async () => {
  const telefon = await cihaz("musa", "telefon-2");
  const bilgisayar = await cihaz("suleyman", "bilgisayar");
  bilgisayar.A.kaydet(2);
  bilgisayar.A.ilerle();
  const eski = structuredClone(bilgisayar.A.hamDurum());
  assert.equal(bilgisayar.A.iceAktar(telefon.A.disaAktar().metin).tamam, true);
  assert.equal(bilgisayar.A.ustCubuk().sehzade.id, "musa");
  assert.equal(bilgisayar.A.oncekiKayit()?.sehzade, "suleyman");
  assert.equal(bilgisayar.A.kayitlar()[1].sehzade, "suleyman", "yuva 2 yerinde");
  assert.equal(bilgisayar.A.otomatikYukle(true).tamam, true);
  assert.deepEqual(bilgisayar.A.hamDurum(), eski, "önceki oyun son hâliyle döner");
});

test("taşıma: bozuk ya da başka sürümün kaydı süren oyuna ve kayıtlara dokunmaz", async () => {
  const { A, depo } = await cihaz("mehmed", "saglam");
  const [once, kayit] = [structuredClone(A.hamDurum()), { ...depo.icerik }];
  const saglam = JSON.parse(A.disaAktar().metin);
  const hatalar = [];
  for (const metin of ["", "{}", "[1]", JSON.stringify({ ...saglam, yuk: saglam.yuk.replace('"akce":', '"akce":9') }), JSON.stringify({ ...saglam, surum: 99 })]) {
    const r = A.iceAktar(metin);
    assert.equal(r.tamam, false);
    assert.ok(r.hata && !r.hata.includes("tasi."), `hata metni: ${r.hata}`);
    hatalar.push(r.hata);
  }
  assert.notEqual(hatalar.at(-1), hatalar[0], "sürüm uyuşmazlığı ayrı söylenir");
  assert.deepEqual(A.hamDurum(), once);
  assert.deepEqual({ ...depo.icerik }, kayit);
});
