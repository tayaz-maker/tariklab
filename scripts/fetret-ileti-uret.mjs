// FETRET: motor iletilerinin Türkçe kalıplarını `dil/tr.json`dan (`ileti.*`) motor için üretir.
// Kullanım: node scripts/fetret-ileti-uret.mjs           (dosyayı yazar)
//           node scripts/fetret-ileti-uret.mjs --denetle (yazmaz; güncel değilse çıkış kodu 1)
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const KOK = resolve(dirname(fileURLToPath(import.meta.url)), "../public/games/fetret");
const HEDEF = resolve(KOK, "motor/ileti-sozluk.js");

export function iletiSozluguUret() {
  const tr = JSON.parse(readFileSync(resolve(KOK, "dil/tr.json"), "utf8"));
  const kayitlar = Object.fromEntries(
    Object.entries(tr)
      .filter(([k]) => k.startsWith("ileti."))
      .map(([k, v]) => [k.slice("ileti.".length), v]),
  );
  return (
    "// ÜRETİLMİŞ DOSYA: elle değiştirme. Kaynak: dil/tr.json (ileti.* anahtarları).\n" +
    "// Yeniden üretmek için: node scripts/fetret-ileti-uret.mjs\n" +
    `export const ILETI_SOZLUK = Object.freeze(${JSON.stringify(kayitlar, null, 1)});\n`
  );
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const yeni = iletiSozluguUret();
  if (process.argv.includes("--denetle")) {
    let eski = "";
    try {
      eski = readFileSync(HEDEF, "utf8");
    } catch {
      eski = "";
    }
    if (eski !== yeni) {
      console.error("motor/ileti-sozluk.js güncel değil: node scripts/fetret-ileti-uret.mjs");
      process.exit(1);
    }
    console.log("motor/ileti-sozluk.js güncel");
  } else {
    writeFileSync(HEDEF, yeni);
    console.log(`yazıldı: ${HEDEF}`);
  }
}
