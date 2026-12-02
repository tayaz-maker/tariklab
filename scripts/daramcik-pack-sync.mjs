// Daramcık paketinin kanonik kaynağını oyunların kendi klasörlerine kopyalar.
// Oyunlar ileride tek başına indirilebilir paketler olacağı için her oyun kendi kopyasını taşır.
//   node scripts/daramcik-pack-sync.mjs          kopyaları yeniler
//   node scripts/daramcik-pack-sync.mjs --check  kopyalar kaynakla aynı değilse hata verir
import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const root = resolve(new URL("..", import.meta.url).pathname);
export const PAIRS = [
  ["src/games/daramcik-pack/daramcik-pack.mjs", "public/games/tc-sim/js/daramcik-pack.js"],
  ["src/games/daramcik-pack/daramcik-pack.mjs", "public/games/tc-sim-boardworld/daramcik-pack.mjs"],
  ["src/games/daramcik-pack/daramcik-locale.mjs", "public/games/tc-sim/js/daramcik-locale.js"],
  ["src/games/daramcik-pack/daramcik-i18n.mjs", "public/games/tc-sim/js/daramcik-i18n.js"],
  ["src/games/daramcik-pack/daramcik-lines.mjs", "public/games/tc-sim/js/daramcik-lines.js"],
  ["src/games/daramcik-pack/daramcik-lines.mjs", "public/games/tc-sim-boardworld/daramcik-lines.mjs"],
];

export async function syncDaramcikPack({ check = false } = {}) {
  const stale = [];
  for (const [from, copy] of PAIRS) {
    const source = await readFile(resolve(root, from), "utf8");
    const path = resolve(root, copy);
    const current = await readFile(path, "utf8").catch(() => null);
    if (current === source) continue;
    stale.push(copy);
    if (!check) await writeFile(path, source);
  }
  return stale;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const check = process.argv.includes("--check");
  const stale = await syncDaramcikPack({ check });
  if (check && stale.length) {
    console.error(`Daramcık paketi kopyaları kaynaktan farklı: ${stale.join(", ")}`);
    process.exit(1);
  }
  console.log(stale.length ? `${check ? "Farklı" : "Yenilendi"}: ${stale.join(", ")}` : "Kopyalar güncel.");
}
