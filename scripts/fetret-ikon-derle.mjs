#!/usr/bin/env node
// FETRET arayüz simgeleri: tek tek SVG dosyalarından (varlik/ikon/tek/<id>.svg) tek bir <symbol> kümesi üretir
// (varlik/ikon/ikonlar.svg). Simge adları ve üç dildeki metin karşılıkları varlik/ikon/ikonlar.json içindedir.
//   node scripts/fetret-ikon-derle.mjs           kümeyi yazar
//   node scripts/fetret-ikon-derle.mjs --denetle kümenin güncel olup olmadığını söyler (yazmaz)
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { fileURLToPath } from "node:url";

const KOK = fileURLToPath(new URL("../public/games/fetret/varlik/ikon/", import.meta.url));

/** Tek simge dosyasının kök <svg> özniteliklerini ve iç işaretlemesini ayırır. */
export function simgeAyristir(metin) {
  const m = metin.trim().match(/^<svg\b([^>]*)>([\s\S]*)<\/svg>$/);
  if (!m) throw new Error("kök <svg> bulunamadı");
  const oz = {};
  for (const [, ad, deger] of m[1].matchAll(/([\w:-]+)="([^"]*)"/g)) oz[ad] = deger;
  return { oz, ic: m[2].replace(/\s*\n\s*/g, "").trim() };
}

const KALITILAN = ["fill", "stroke", "stroke-width", "stroke-linecap", "stroke-linejoin"];

/** Küme metnini kurar; sıra ikonlar.json'daki sıradır. */
export function kumeKur(kok = KOK) {
  const liste = JSON.parse(readFileSync(join(kok, "ikonlar.json"), "utf8")).simgeler;
  const dosyalar = new Set(readdirSync(join(kok, "tek")).filter((f) => f.endsWith(".svg")).map((f) => basename(f, ".svg")));
  const satirlar = [];
  for (const s of liste) {
    if (!dosyalar.has(s.id)) throw new Error(`${s.id}: tek/${s.id}.svg yok`);
    dosyalar.delete(s.id);
    const { oz, ic } = simgeAyristir(readFileSync(join(kok, "tek", `${s.id}.svg`), "utf8"));
    if (oz.viewBox !== "0 0 24 24") throw new Error(`${s.id}: viewBox 0 0 24 24 değil`);
    const ek = KALITILAN.filter((a) => oz[a] !== undefined).map((a) => ` ${a}="${oz[a]}"`).join("");
    satirlar.push(`<symbol id="ikon-${s.id}" viewBox="0 0 24 24"${ek}>${ic}</symbol>`);
  }
  if (dosyalar.size) throw new Error(`ikonlar.json'da olmayan dosyalar: ${[...dosyalar].join(", ")}`);
  return [
    '<svg xmlns="http://www.w3.org/2000/svg">',
    "<!-- FETRET arayüz simgeleri. Üretici: scripts/fetret-ikon-derle.mjs; elle düzenleme, tek/ klasörünü düzenle. -->",
    ...satirlar,
    "</svg>",
    "",
  ].join("\n");
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const kume = kumeKur();
  const hedef = join(KOK, "ikonlar.svg");
  if (process.argv.includes("--denetle")) {
    let eski = "";
    try {
      eski = readFileSync(hedef, "utf8");
    } catch {
      /* dosya yoksa güncel değildir */
    }
    if (eski !== kume) {
      console.error("ikonlar.svg güncel değil: node scripts/fetret-ikon-derle.mjs");
      process.exit(1);
    }
    console.log("ikonlar.svg güncel");
  } else {
    writeFileSync(hedef, kume);
    console.log(`ikonlar.svg yazıldı (${Buffer.byteLength(kume)} bayt)`);
  }
}
