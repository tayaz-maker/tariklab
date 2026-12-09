// FETRET kişi dizini: araştırmadaki 74 kişinin oyun verisine aktarımı, oyun kimliği bağı ve portre eşlemesi.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";
import { M, ham, veri } from "./fetret-veri.mjs";
import { guncelTarihVerisi } from "./fetret-sema-kronoloji.mjs";
import { veriDenetle } from "../public/games/fetret/motor/veri.js";

const oku = (yol) => JSON.parse(readFileSync(new URL(`../${yol}`, import.meta.url), "utf8"));
const arastirma = oku("docs/fetret/data/karakterler.json").kisiler;
const tablo = oku("docs/fetret/data/portre_esleme.json");
const kisiler = Object.values(veri.karakter);

test("kişi dizini: araştırmadaki 74 kişinin hepsi oyun verisindedir ve üretici betik günceldir", () => {
  const { ham: dosya, yeni, karakterler } = guncelTarihVerisi();
  assert.equal(dosya, yeni, "node scripts/fetret-sema-kronoloji.mjs çalıştırılmalı");
  assert.equal(kisiler.length, 74);
  assert.deepEqual(
    kisiler.map((k) => k.id),
    arastirma.map((k) => k.id),
  );
  assert.equal(karakterler.length, 74);
  for (const k of kisiler) {
    const asil = arastirma.find((x) => x.id === k.id);
    assert.equal(k.guven, asil.guven, k.id);
    assert.equal(k.rol, asil.rol.tr, k.id);
    // TTK kaynağı okunmuş kişi atıf taşır; doğrulanamayan kişi atıfsızdır ve rivayet sayılır.
    if (k.ttk === "tam_metin") assert.ok(k.atif.length > 0, k.id);
    for (const a of k.atif) assert.ok(veri.kaynak[a.kaynak], `${k.id}: ${a.kaynak}`);
  }
});

test("oyun bağı: şehzadeler, kişi olan aktörler ve hane üyeleri kişi dizinine bağlanır; dış güçler kişi değildir", () => {
  for (const p of veri.sehzadeSirasi) assert.equal(M.kisiNotu(veri, p).id, `kisi.${p}`);
  const kisiAktorler = ham.oyun.aktorler.filter((a) => !["disguc", "tuccar"].includes(a.tur));
  assert.equal(kisiAktorler.length, 18);
  for (const a of kisiAktorler) assert.ok(M.kisiNotu(veri, a.id), `${a.id}: kişi kaydı yok`);
  for (const u of ham.oyun.aile) assert.equal(M.kisiNotu(veri, u.id).id, u.tarihRef);
  assert.equal(M.kisiNotu(veri, "bizans"), null);
  assert.equal(M.kisiNotu(veri, "rumeli_tuccarlari"), null);
  const ahmedi = M.kisiNotu(veri, "ahmedi");
  assert.deepEqual([ahmedi.guven, ahmedi.ttk, ahmedi.rivayet], ["C", "dogrulanamadi", true]);
  assert.equal(M.kisiNotu(veri, "kisi.candarli_ali").rivayet, false);
});

test("portre eşlemesi: 26 kişi portresi, 48 temsilî tip portresi; kimlikler Grok dosya adlarıyla uyuşur", () => {
  assert.equal(tablo.esleme.length, 74);
  const ozel = kisiler.filter((k) => k.portre.startsWith("kisi."));
  assert.equal(ozel.length, 26);
  for (const k of kisiler) {
    const e = tablo.esleme.find((x) => x.kisi === k.id);
    assert.deepEqual([k.portre, k.portreYedek, k.portreYasli], [e.portre, e.yedek, e.yasli], k.id);
    const tip = (k.portreYedek ?? k.portre).split(".");
    assert.ok(tablo.tipler.includes(tip[1]) && Number(tip[2]) >= 1 && Number(tip[2]) <= 3, k.id);
    // Dönüştürülmüş sette olmayan tip çeşidi kimseye verilmez.
    assert.ok(!tablo.donusmeyen.includes(k.portreYedek ?? k.portre), k.id);
    assert.equal(M.kisiNotu(veri, k.id).temsili, !k.portre.startsWith("kisi."));
  }
  // Dört şehzadenin yaşlı portresi vardır.
  assert.deepEqual(
    kisiler.filter((k) => k.portreYasli).map((k) => k.id),
    ["kisi.suleyman", "kisi.isa", "kisi.mehmed", "kisi.musa"],
  );
  const bozuk = structuredClone(ham);
  bozuk.tarih.karakterler[0].portre = "portre.yok";
  bozuk.tarih.karakterler[1].oyun = "yok_boyle_biri";
  const sorunlar = veriDenetle(bozuk);
  assert.ok(sorunlar.some((x) => x.includes("portre kimliği hatalı")));
  assert.ok(sorunlar.some((x) => x.includes("oyun kimliği bulunamadı")));
});

test("portre eşlemesi: donusmeyen listesi günceldir (dosyası olmayan tam olarak bunlar); eşlenen her portrenin dosyası var", () => {
  const dosyaVar = (kimlik) => existsSync(new URL(`../public/games/fetret/varlik/portre/${kimlik}.webp`, import.meta.url));
  for (const id of tablo.donusmeyen) assert.ok(!dosyaVar(id), `${id} artık var: donusmeyen listesinden çıkarılmalı`);
  for (const e of tablo.esleme) for (const id of [e.portre, e.yedek, e.yasli].filter(Boolean)) assert.ok(dosyaVar(id), `${e.kisi}: ${id}.webp yok`);
  const tipler = tablo.tipler.flatMap((t) => [1, 2, 3].map((n) => `tip.${t}.${n}`));
  assert.deepEqual(tipler.filter((id) => !dosyaVar(id)), tablo.donusmeyen.filter((id) => id.startsWith("tip.")), "dosyası olmayan tip çeşitleri");
});
