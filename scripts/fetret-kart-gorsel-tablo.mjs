// FETRET kart–sahne eşleşme tablosu: veri/kartlar.json içindeki 'gorsel' alanlarından
// docs/fetret/gorsel/KART-GORSEL-ESLESME.md dosyasının tablo bölümünü üretir.
// Kullanım: node scripts/fetret-kart-gorsel-tablo.mjs          (tabloyu yazdırır)
//           node scripts/fetret-kart-gorsel-tablo.mjs --yaz    (belgedeki işaretlerin arasını yeniler)
//           node scripts/fetret-kart-gorsel-tablo.mjs --denetle (belge güncel değilse 1 ile çıkar)
import { readFileSync, writeFileSync } from "node:fs";

const kok = new URL("../", import.meta.url);
const oku = (yol) => readFileSync(new URL(yol, kok), "utf8");
const BELGE = "docs/fetret/gorsel/KART-GORSEL-ESLESME.md";
const BAS = "<!-- tablo:bas (elle düzenlemeyin; scripts/fetret-kart-gorsel-tablo.mjs --yaz) -->";
const SON = "<!-- tablo:son -->";

const kartlar = JSON.parse(oku("public/games/fetret/veri/kartlar.json")).kartlar;
const katalog = JSON.parse(oku("docs/fetret/data/olay_gorselleri.json"));
const TEMA_ADI = {
  savas: "savaş",
  saray: "saray",
  diplomasi: "diplomasi",
  din: "din",
  ekonomi: "ekonomi",
  halk: "halk",
  kisi: "kişi",
  tarih: "tarih",
};

/** Dayanak: kendi tarih kaydı, temanın genel sahnesi ya da kartın konusu. */
const dayanak = (k) =>
  k.gorsel.startsWith("kr.")
    ? "tarih kaydı"
    : katalog.temaGorseli[k.tema] === k.gorsel
      ? "tema"
      : "konu";
const hucre = (s) => s.replaceAll("|", "\\|");

const kullanim = new Map();
for (const k of kartlar) kullanim.set(k.gorsel, [...(kullanim.get(k.gorsel) ?? []), k.id]);
const sahneler = [...katalog.kr, ...katalog.genel];
const bosta = sahneler.filter((g) => !kullanim.has(g));
const say = (d) => kartlar.filter((k) => dayanak(k) === d).length;
const sirali = [...kullanim].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]));

const satirlar = [
  BAS,
  "",
  `Kart: ${kartlar.length} · sahne: ${sahneler.length} (kr ${katalog.kr.length}, genel ${katalog.genel.length}) · ` +
    `kullanılan sahne: ${kullanim.size} · boşta: ${bosta.length} (${bosta.map((g) => `\`${g}\``).join(", ") || "yok"})`,
  "",
  `Dayanak: tarih kaydı ${say("tarih kaydı")} kart · konu ${say("konu")} kart · tema ${say("tema")} kart. ` +
    `Yalnız bir kartta görünen sahne: ${sirali.filter(([, v]) => v.length === 1).length}. ` +
    `En çok yinelenen: ${sirali
      .slice(0, 5)
      .map(([g, v]) => `\`${g}\` ${v.length}`)
      .join(", ")}.`,
  "",
  "### Karta göre",
  "",
  "| Kart | Başlık | Tema | Sahne | Dayanak |",
  "|---|---|---|---|---|",
  ...kartlar.map(
    (k) =>
      `| \`${k.id}\` | ${hucre(k.baslik)} | ${TEMA_ADI[k.tema] ?? k.tema} | \`${k.gorsel}\` | ${dayanak(k)} |`,
  ),
  "",
  "### Sahneye göre",
  "",
  "| Sahne | Kart sayısı | Kartlar |",
  "|---|---|---|",
  ...sirali.map(
    ([g, v]) => `| \`${g}\` | ${v.length} | ${v.map((id) => `\`${id}\``).join(", ")} |`,
  ),
  "",
  SON,
];
const tablo = satirlar.join("\n");

const belge = () => {
  const metin = oku(BELGE);
  const i = metin.indexOf(BAS);
  const j = metin.indexOf(SON);
  if (i < 0 || j < 0) throw new Error(`${BELGE}: tablo işaretleri yok`);
  return { metin, i, j: j + SON.length };
};

if (process.argv.includes("--yaz")) {
  const { metin, i, j } = belge();
  writeFileSync(new URL(BELGE, kok), metin.slice(0, i) + tablo + metin.slice(j));
  console.log(`${BELGE} yenilendi: ${kartlar.length} kart, ${kullanim.size} sahne.`);
} else if (process.argv.includes("--denetle")) {
  const { metin, i, j } = belge();
  const guncel = metin.slice(i, j) === tablo;
  console.log(guncel ? "Eşleşme tablosu güncel." : "Eşleşme tablosu ESKİ: --yaz ile yenileyin.");
  process.exit(guncel ? 0 : 1);
} else {
  console.log(tablo);
}
