// Builds Irrevocable's page files from src/games/irrevocable/: oyun.js (the game with its own cut of three.js) and the
// dictionaries dil/en.js and dil/pl.js. `node scripts/irrevocable/build.mjs` writes them, `--check` only compares.
import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const at = (path) => fileURLToPath(new URL(`../../${path}`, import.meta.url));
export const SOURCE = "src/games/irrevocable/";
export const PAGE = "public/games/irrevocable/";

/** One dictionary as a script that a page can load at any moment; frequent letters travel as one byte. */
export function dictionary(code, texts) {
  const packed = (list) => {
    for (const text of list.flat()) assert.ok(!/[\x60@~^\\]/.test(text) && !text.includes("${"), text);
    const seen = new Map();
    for (const c of list.map((text) => (Array.isArray(text) ? text.join("^") : text)).join("\n")) if (c.charCodeAt(0) > 127) seen.set(c, (seen.get(c) || 0) + 1);
    const letters = [...seen.keys()].sort((a, b) => seen.get(b) - seen.get(a)).slice(0, 26).join("");
    const body = list.map((text) => (Array.isArray(text) ? text.join("^") : text).replaceAll("\n", "@")).join("\n")
      .replace(/[A-Z]/g, (c) => "~" + c.toLowerCase())
      .replace(/[\u0080-\uffff]/g, (c) => (letters.includes(c) ? String.fromCharCode(65 + letters.indexOf(c)) : c));
    return "ac(" + JSON.stringify(letters) + ",`" + body + "`)";
  };
  return "(globalThis.IRV_DIL??={})." + code + '=(()=>{const ac=(a,s)=>s.replace(/[A-Z]/g,c=>a[c.charCodeAt(0)-65]).replace(/~([a-z])/g,(_,c)=>c.toUpperCase()).split("\\n").map(v=>v.replaceAll("@","\\n")),k=' + packed(Object.keys(texts)) + ",v=" + packed(Object.values(texts)) + ';return Object.fromEntries(k.map((m,i)=>[m,v[i].includes("^")?v[i].split("^"):v[i]]))})();\n';
}

/** Every built file with its contents, nothing written. */
export async function bake() {
  const game = await build({ entryPoints: [at(SOURCE + "main.js")], bundle: true, minify: true, charset: "utf8", format: "iife", target: "es2020", write: false, tsconfigRaw: "{}" });
  // three.js carries its shaders as text with stray blanks at the ends of lines; the repository takes none (git diff --check)
  const files = { "oyun.js": game.outputFiles[0].text.replace(/[ \t]+\n/g, "\n").replace(/\n[ \t]*\t/g, (indent) => indent.replaceAll(" ", "")) };
  for (const code of ["en", "pl"]) files[`dil/${code}.js`] = dictionary(code, JSON.parse(readFileSync(at(`${SOURCE}sozluk/${code}.json`), "utf8")));
  return files;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const check = process.argv.includes("--check");
  for (const [name, text] of Object.entries(await bake())) {
    if (!check) writeFileSync(at(PAGE + name), text);
    else assert.ok(readFileSync(at(PAGE + name), "utf8") === text, `${name} is not what the source builds; run scripts/irrevocable/build.mjs`);
    console.log(name, Math.round(text.length / 1024), "KB");
  }
}
