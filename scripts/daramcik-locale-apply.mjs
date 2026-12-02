// Daramcık paketinin üç dilli sözlüğünü Boardworld'ün hizalı çeviri dizilerine ekler.
// Oyunun kendi anahtarlarına dokunmaz. Paketin satırları dizinin sonunda "// daramcik-pack"
// işaretinden sonra durur ve her çalıştırmada yeniden yazılır; önceki dizinler sabit kalır.
//   node scripts/daramcik-locale-apply.mjs          ekler
//   node scripts/daramcik-locale-apply.mjs --check  eksik varsa hata verir
import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { DARAMCIK_LOCALE, DARAMCIK_MESSAGES } from "../src/games/daramcik-pack/daramcik-locale.mjs";
import { NAME_ROWS } from "../src/games/daramcik-pack/daramcik-lines.mjs";

const root = resolve(new URL("..", import.meta.url).pathname);
const dir = resolve(root, "public/games/tc-sim-boardworld");
const files = ["locale-keys.mjs", "locale-en.mjs", "locale-pl.mjs"];

const MARK = "  // daramcik-pack";
const base = (text) => {
  const at = text.indexOf(MARK);
  return at < 0 ? text.slice(0, text.lastIndexOf("];")) : text.slice(0, at);
};
/** Paketin, oyunun kendi anahtarlarında olmayan satırları. */
export async function packRows() {
  const text = await readFile(resolve(dir, files[0]), "utf8");
  const keys = new Function(`return ${base(text).replace(/^[\s\S]*?export default /, "")}]`)();
  const have = new Set(keys);
  const seen = new Set();
  return [...DARAMCIK_LOCALE, ...DARAMCIK_MESSAGES, ...NAME_ROWS].filter(([tr]) => {
    if (have.has(tr) || seen.has(tr)) return false;
    seen.add(tr);
    return true;
  });
}
export async function render() {
  const rows = await packRows();
  return Promise.all(
    files.map(async (file, index) => {
      const text = await readFile(resolve(dir, file), "utf8");
      const lines = rows.map((row) => `  ${JSON.stringify(row[index])},`).join("\n");
      return [file, `${base(text)}${MARK}\n${lines}\n];\n`, text];
    }),
  );
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const out = await render();
  const stale = out.filter(([, next, current]) => next !== current).map(([file]) => file);
  if (process.argv.includes("--check")) {
    if (stale.length) {
      console.error(`Daramcık çevirileri güncel değil: ${stale.join(", ")}`);
      process.exit(1);
    }
    console.log("Daramcık çevirileri güncel.");
  } else {
    for (const [file, next] of out) await writeFile(resolve(dir, file), next);
    console.log(`${(await packRows()).length} paket satırı yazıldı${stale.length ? `: ${stale.join(", ")}` : " (değişiklik yok)"}.`);
  }
}
