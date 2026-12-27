// CLOCKED: packs the finished quarters into one script, so the game needs no fetch and also runs from a file.
// node scripts/clocked/icerik-yap.mjs [--bak]   (--bak only compares)
import { copyFileSync, existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";

const HERE = new URL("./icerik/", import.meta.url), OUT = new URL("./oyun/icerik.js", import.meta.url), ASSETS = new URL("./oyun/assets/", import.meta.url);
const order = ["rakkas", "zemberek", "kumsaati", "yelkovan"], all = {};
for (const id of order) if (existsSync(new URL(`${id}.json`, HERE))) all[id] = JSON.parse(readFileSync(new URL(`${id}.json`, HERE), "utf8"));
// Finished pictures wait next to the text; the game gets its copy here.
const waiting = new URL("gorsel/", HERE);
if (existsSync(waiting) && !process.argv.includes("--bak")) for (const f of readdirSync(waiting)) if (f.endsWith(".webp")) copyFileSync(new URL(f, waiting), new URL(f, ASSETS));
// Only pictures that are really there are asked for. Everything else is drawn by code.
const wanted = new Set(["yol_dakkabus"]);
for (const [id, d] of Object.entries(all)) { wanted.add("semt_" + id); for (const y of d.yerler) wanted.add("ic_" + y.id); }
const people = Object.values(all).flatMap((d) => d.kisiler.map((k) => "p_" + k.id));
const pictures = readdirSync(ASSETS).filter((f) => f.endsWith(".webp")).map((f) => f.slice(0, -5))
  .filter((n) => wanted.has(n) || people.some((p) => n === p || n.startsWith(p + "_"))).sort();
const text = `'use strict';\n\n// Bu dosya icerik/*.json dosyalarından üretilir: node icerik-yap.mjs. Elle değiştirme.\nconst ICERIK = ${JSON.stringify(all)};\nconst ICERIK_RESIM = ${JSON.stringify(pictures)};\n`;
if (process.argv.includes("--bak")) { if (readFileSync(OUT, "utf8") !== text) { console.error("icerik.js is older than the JSON files"); process.exit(1); } console.log("icerik.js is current"); }
else { writeFileSync(OUT, text); console.log(`${Object.keys(all).join(", ")} · ${pictures.length} pictures · ${(text.length / 1024).toFixed(0)} KB`); }
