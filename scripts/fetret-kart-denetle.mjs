#!/usr/bin/env node
// FETRET kart denetimi. Bir ya da birkaç kart dosyasını (veri/kartlar/*.json) şemaya,
// kimliklere ve kaynaklara göre denetler. Hata varsa 1 ile çıkar.
//   node scripts/fetret-kart-denetle.mjs public/games/fetret/veri/kartlar/a.json
//   node scripts/fetret-kart-denetle.mjs            (bütün dosyalar birlikte)
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { dirname, resolve, basename } from "node:path";
import { fileURLToPath } from "node:url";
import { OLAY_KUME_HEDEFI, veriDenetle } from "../public/games/fetret/motor/veri.js";

const KOK = resolve(dirname(fileURLToPath(import.meta.url)), "../public/games/fetret/veri");
const oku = (yol) => JSON.parse(readFileSync(yol, "utf8"));
const tarih = oku(resolve(KOK, "tarih_verisi.json"));
const oyun = oku(resolve(KOK, "oyun_verisi.json"));
const taban = existsSync(resolve(KOK, "kartlar.json")) ? oku(resolve(KOK, "kartlar.json")) : { kartlar: [] };
const klasor = resolve(KOK, "kartlar");
const hepsi = existsSync(klasor) ? readdirSync(klasor).filter((f) => f.endsWith(".json")).sort().map((f) => resolve(klasor, f)) : [];
const istenen = process.argv.slice(2).map((p) => resolve(p));
const dosyalar = istenen.length ? istenen : hepsi;

export function dosyalariBirlestir(yollar) {
  const hatalar = [];
  const kaynaklar = { ...tarih.kaynaklar };
  const kartlar = [...taban.kartlar];
  const kimden = new Map(taban.kartlar.map((k) => [k.id, "kartlar.json"]));
  for (const yol of yollar) {
    let veri;
    try {
      veri = oku(yol);
    } catch (e) {
      hatalar.push(`${basename(yol)}: JSON okunamadı (${e.message})`);
      continue;
    }
    for (const [anahtar, k] of Object.entries(veri.yeniKaynaklar ?? {})) {
      if (!/^[A-Z0-9-]+$/.test(anahtar)) hatalar.push(`${basename(yol)}: kaynak anahtarı büyük harf/rakam/tire olmalı (${anahtar})`);
      if (kaynaklar[anahtar] && kaynaklar[anahtar].url !== k.url) hatalar.push(`${basename(yol)}: kaynak anahtarı zaten başka bir kaynak için kullanılıyor (${anahtar})`);
      kaynaklar[anahtar] = k;
    }
    if (!Array.isArray(veri.kartlar)) hatalar.push(`${basename(yol)}: 'kartlar' listesi yok`);
    for (const k of veri.kartlar ?? []) {
      if (kimden.has(k.id)) hatalar.push(`${basename(yol)}: kart kimliği zaten kullanılıyor (${k.id}, ${kimden.get(k.id)})`);
      kimden.set(k.id, basename(yol));
      kartlar.push(k);
    }
  }
  return { hatalar, kaynaklar, kartlar };
}

const { hatalar, kaynaklar, kartlar } = dosyalariBirlestir(dosyalar);
const sorunlar = veriDenetle({ tarih: { ...tarih, kaynaklar }, oyun, kartlar: { kartlar, etkenler: taban.etkenler ?? [] } });
const basliklar = new Map();
const uyarilar = [];
for (const k of kartlar) {
  const anahtar = (k.baslik ?? "").toLocaleLowerCase("tr");
  if (basliklar.has(anahtar)) uyarilar.push(`aynı başlık iki kartta: "${k.baslik}" (${basliklar.get(anahtar)}, ${k.id})`);
  basliklar.set(anahtar, k.id);
  if (!k.tema) uyarilar.push(`kart ${k.id}: tema yok`);
  // Olayı tarihî olup şehzadenin tepkisi kaynaklarda geçmeyen kartlar: bunu kaynak notunda açıkça söylemeleri gerekir.
  if (k.etiket === "tarihte_olan" && !(k.secenekler ?? []).some((s) => s.etiket === "tarihte_olan") && !/kurgu/i.test(k.kaynakNotu ?? "")) uyarilar.push(`kart ${k.id}: 'tarihte_olan' kartta tarihî seçim yok ve kaynak notu seçeneklerin kurgu olduğunu söylemiyor`);
}
const say = (f) => kartlar.filter(f).length;
console.log(`Dosya: ${dosyalar.map((d) => basename(d)).join(", ") || "(yalnız kartlar.json)"}`);
console.log(`Toplam kart: ${kartlar.length} · tarihte olan: ${say((k) => k.etiket === "tarihte_olan")} · alternatif: ${say((k) => k.etiket === "alternatif")} · zorunlu: ${say((k) => k.zorunlu)} · çelişkili: ${say((k) => k.celiski)}`);
// Rastgele olay sayımı: küme başına yazılan / içerik planındaki hedef. Hedefin altı hata değildir; kalan iş görünür.
const kumeSayimi = Object.entries(OLAY_KUME_HEDEFI).map(([kume, hedef]) => `${kume} ${say((k) => k.kume === kume)}/${hedef}`);
console.log(`Rastgele olay (küme: yazılan/hedef): ${kumeSayimi.join(" · ")}`);
console.log(`Görseli olan kart: ${say((k) => k.gorsel)}/${kartlar.length}`);
for (const u of uyarilar) console.log(`uyarı: ${u}`);
const hepsiHata = [...hatalar, ...sorunlar];
if (hepsiHata.length) {
  console.log(`\n${hepsiHata.length} HATA:`);
  for (const h of hepsiHata) console.log(`- ${h}`);
  process.exit(1);
}
console.log(uyarilar.length ? `Hata yok; ${uyarilar.length} uyarı var.` : "Denetim temiz.");
