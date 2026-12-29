// Only pack the production copy. The worker will fingerprint these exact bytes in the next build step.
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

export const files = [
  "veri/kartlar.json", "veri/oyun_verisi.json", "veri/tarih_verisi.json",
  "veri/ceviri/en.json", "veri/ceviri/pl.json", "varlik/gorsel-kaynak.json",
  "dil/tr.json", "dil/en.json", "dil/pl.json",
];

export function compact(text) {
  JSON.parse(text);
  // Keep string literals (including escapes), number spellings, key order and all duplicate keys intact.
  return text.replace(/"(?:[^"\\]|\\.)*"|[ \t\r\n]+/g, (part) => part.startsWith('"') ? part : "");
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  for (const name of files) {
    const file = resolve(".output/public/games/fetret", name);
    writeFileSync(file, compact(readFileSync(file, "utf8")));
  }
}
