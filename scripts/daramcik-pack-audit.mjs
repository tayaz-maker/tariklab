// TC SIM, Boardworld and SOCIAL ENGINE are one life in three forms. This compares the tables of the shared Daramcık pack
// (src/games/daramcik-pack/daramcik-pack.mjs, copied into TC SIM and Boardworld) with the tables of the same name in
// SOCIAL ENGINE and prints what differs, so that a number changed in one place is carried to the others.
//   node scripts/daramcik-pack-audit.mjs            prints the differences
//   node scripts/daramcik-pack-audit.mjs --strict   also fails when something differs that is not listed in KNOWN
import { build } from "esbuild";
import { readdirSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(new URL("..", import.meta.url).pathname);
/** Differences that are known and wanted for now: what SOCIAL ENGINE has and the pack cannot do yet. */
export const KNOWN = {
  DRUGS: "SOCIAL ENGINE has six more substances (bonzai, buz, ekstazi, ketamin, sakin, kapsul); the pack has no rules for them yet",
  STUFF: "the same six substances, a vest and a first-aid bag; everything both have is the same",
  NIGHTS: "the pack calls the house `amhane`, SOCIAL ENGINE keeps it under `daire`; the numbers and the words are the same",
};
const load = async (file) => {
  const r = await build({ entryPoints: [resolve(root, file)], bundle: true, format: "esm", write: false, platform: "neutral", logLevel: "silent" });
  return import(`data:text/javascript;base64,${Buffer.from(r.outputFiles[0].text).toString("base64")}`);
};
const text = (v) => JSON.stringify(v, (k, x) => (typeof x === "function" ? "fn" : x));
const table = (k, v) => /^[A-Z][A-Z0-9_]+$/.test(k) && typeof v !== "function";

export async function auditPack() {
  const pack = await import(resolve(root, "src/games/daramcik-pack/daramcik-pack.mjs"));
  const engine = {};
  for (const dir of ["sim", "world", "core"])
    for (const f of readdirSync(resolve(root, "src/games/social-engine", dir)).filter((x) => x.endsWith(".ts") && !x.endsWith(".test.ts"))) {
      let m;
      try { m = await load(`src/games/social-engine/${dir}/${f}`); } catch { continue; }
      for (const [k, v] of Object.entries(m)) if (table(k, v)) (engine[k] ||= []).push([`${dir}/${f}`, v]);
    }
  const same = [], differs = [], only = [];
  for (const [k, v] of Object.entries(pack)) {
    if (!table(k, v)) continue;
    if (!engine[k]) only.push(k);
    else if (engine[k].some(([, x]) => text(x) === text(v))) same.push(k);
    else {
      const [file, other] = engine[k][0];
      let what = `pack ${text(v).slice(0, 70)} | SOCIAL ENGINE ${text(other).slice(0, 70)}`;
      if (v && other && typeof v === "object" && typeof other === "object") {
        const keys = (x) => (Array.isArray(x) ? x.map((y) => y?.id ?? text(y)) : Object.keys(x));
        const a = keys(v), b = keys(other);
        const changed = Array.isArray(v) ? [] : a.filter((x) => b.includes(x) && text(v[x]) !== text(other[x]));
        what = `missing in the pack: ${b.filter((x) => !a.includes(x)).join(", ") || "-"} | only in the pack: ${a.filter((x) => !b.includes(x)).join(", ") || "-"} | different value: ${changed.join(", ") || "-"}`;
      }
      differs.push({ name: k, file, what, known: KNOWN[k] || null, valuesDiffer: !/different value: -$/.test(what) && !/^pack /.test(what) ? true : /^pack /.test(what) });
    }
  }
  return { same, differs, only };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const { same, differs, only } = await auditPack();
  console.log(`${same.length} tables are the same, ${differs.length} differ, ${only.length} exist only in the pack.`);
  for (const d of differs) console.log(`- ${d.name} (${d.file}): ${d.what}${d.known ? `\n  known: ${d.known}` : ""}`);
  const surprise = differs.filter((d) => !d.known || (d.valuesDiffer && d.name !== "NIGHTS"));
  if (process.argv.includes("--strict") && surprise.length) { console.error(`Not listed or with different values: ${surprise.map((d) => d.name).join(", ")}`); process.exit(1); }
}
