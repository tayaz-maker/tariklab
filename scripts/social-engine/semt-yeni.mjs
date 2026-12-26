// The first files of a new place, from the example of the tests: its names under the new prefix, its paths right, its head waiting to be filled in, and
// its line in the list. Everything in it has to be written anew; the checker says what still stands there from the example.
//   node scripts/social-engine/semt-yeni.mjs ankara cankaya cankaya cnk "Çankaya"
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";

const [il, ilce, id, on, ad] = process.argv.slice(2),
  root = resolve(import.meta.dirname, "../../src/games/social-engine"),
  die = (t) => {
    console.error(t);
    process.exit(1);
  };
if (!il || !ilce || !/^[a-z]+$/.test(id ?? "") || !/^[a-z]{2,4}$/.test(on ?? "") || !ad) die('Kullanım: node scripts/social-engine/semt-yeni.mjs <il> <ilçe> <kimlik> <ön ek, 2-4 harf> "<Ad>"');
const table = readFileSync(`${root}/world/turkiye.ts`, "utf8");
if (!table.includes(`q("${il}", "${ilce}"`)) die(`"${il}" ilinde "${ilce}" diye bir ilçe yok (world/turkiye.ts).`);
const list = `${root}/world/areas/index.ts`,
  index = readFileSync(list, "utf8");
if (index.includes(`id: "${id}"`) || index.includes(`on: "${on}."`)) die(`"${id}" ya da "${on}." zaten listede.`);
const file = `${root}/world/areas/${il}/${ilce}/${id}.ts`;
if (existsSync(file)) die(`${file} zaten var.`);

// the coaches from other cities stop in one place of each city: the first that is written there
const gar = !index.split("\n").some((l) => l.includes("otogar: true") && [...table.matchAll(new RegExp(`q\\("${il}", "([a-z]+)"`, "g"))].some((m) => l.includes(`ilce: "${m[1]}"`)));
const body = readFileSync(`${root}/tests/fixtures/ornek-semt.ts`, "utf8")
  .replace(/^(\/\/.*\n)+/, "")
  .replaceAll('"../../core/', '"../../../../core/')
  .replaceAll('"../../world/areas/semt.ts"', '"../../semt.ts"')
  .replaceAll('"../../world/', '"../../../')
  .replaceAll("orn.", `${on}.`);
const head = `// ${ad.toLocaleUpperCase("tr")}: burası neresi, hangi köşeleri var (iki cümle).
// Yön: yukarısı …, aşağısı …, solu …, sağı …
// Sıra: gelinen kapı > meydan > cadde > yapı > park > varılan yer
// Tanınan: en az altı yapı ya da köşe, virgülle
// Kaynak: tr.wikipedia.org/wiki/…
`;
mkdirSync(dirname(file), { recursive: true });
writeFileSync(file, head + body.replace('import type { Semt } from "../../semt.ts";\n', `import type { Semt } from "../../semt.ts";\nimport { YAPILAR } from "./${id}.yapilar.ts";\n`).replace("      resimler: {\n", "      resimler: {\n        ...YAPILAR,\n").replace("    look: {\n", "    // dışarıdan gelenler burada durur: x, y, yön (0 cadde boyunca, 1.57 aşağı doğru)\n    park: { arabalar: [], motorlar: [] },\n    look: {\n"));
writeFileSync(file.replace(/\.ts$/, ".yapilar.ts"), `// ${ad} yapıları: gerçeğe bakılarak çizilir; onu o yapan şey kalır, gerisi bırakılır. Çizim komutları world/plan.ts içinde: Komut.
import type { Resim } from "../../../plan.ts";
import { bayrakDiregi, dolmus, otobus, pencereler } from "../../ortak.yapilar.ts";

export const YAPILAR: Record<string, Resim> = {
  // herkeste olan
  dolmus: dolmus("#3f8fd0"), otobus: otobus("#2f6fd0"), bayrak: bayrakDiregi(),
  // örnek: üç katlı taş yapı; bunu sil, kendininkileri çiz
  tasyapi: {
    w: 124, h: 100, ox: 0, oy: 0,
    ciz: [["cati", 2, 6, 120, 16, "#59607f", 12, "arduvaz"], ["tas", 6, 22, 112, 76, "#d8d0bc"], ["r", 4, 20, 116, 3, "#f4ecd8"], ...pencereler(12, 112, 7, [30, 50], 8, 13, "#f4ecd8", "kemer"), ["kemer", 54, 72, 16, 26, "#6a4a34"]],
    projektor: [[62, 60, 50, "#ffd08a"]],
  },
};
`);
const mark = "  // { id: \"…\"";
if (!index.includes(mark)) die("Listede örnek satır bulunamadı; satırı elle ekle.");
writeFileSync(list, index.replace(mark, `  { id: "${id}", on: "${on}.", ad: "${ad}", ilce: "${ilce}",${gar ? " otogar: true," : ""} getir: () => import("./${il}/${ilce}/${id}.ts"),\n    haber: "İki cümle: nasıl gidilir, orada ne var." },\n${mark}`));
console.log(`Hazır:
  ${file.slice(root.length + 1)}
  ${file.slice(root.length + 1).replace(/\.ts$/, ".yapilar.ts")}
  world/areas/index.ts içinde bir satır
Sırada: yeri öğren, dosyanın başını doldur, içindeki her şeyi değiştir. Bakmak için:
  node --experimental-strip-types --no-warnings scripts/social-engine/semt-bak.mjs ${id}`);
