// Racon Manager · English and Polish from one hand-written table.
//
// scripts/racon-dil/*.tsv hold one row per text: Turkish <tab> English <tab> Polish.
// {0} stands for any text (a name, a street), {0#} for a number, {0'de} for a
// name with a Turkish case ending (one row covers 'de 'da 'te 'ta). The game is
// written in Turkish and saves stay Turkish; the page swaps text on screen only.
//
//   node scripts/racon-dil/build.mjs          write the two dictionaries
//   node scripts/racon-dil/build.mjs --check  fail if they are out of date
//
// English → public/games/racon/dil-en.json (read by dil.js)
// Polish  → scripts/pl/screen/zz-racon.json, then `node scripts/pl/build.mjs`
import { readdirSync, readFileSync, writeFileSync } from "node:fs";

const HERE = new URL("./", import.meta.url);
const EN_OUT = new URL("../../public/games/racon/dil-en.json", import.meta.url);
const PL_OUT = new URL("../pl/screen/zz-racon.json", import.meta.url);

const SHOWN_IN_ENGLISH = [
  ...["index.html", "content.js", "network.js", "ai-voice.js", "kopru.js"].map((f) => `../../public/games/racon/${f}`),
  ...["tlab-i18n.js", "deep-en.js", "deep-en-final.js"].map((f) => `../../public/i18n/${f}`),
];

const ENDINGS = {
  de: ["de", "da", "te", "ta"],
  den: ["den", "dan", "ten", "tan"],
  e: ["e", "a", "ye", "ya"],
  i: ["i", "ı", "u", "ü", "yi", "yı", "yu", "yü"],
  in: ["in", "ın", "un", "ün", "nin", "nın", "nun", "nün"],
  le: ["le", "la", "yle", "yla"],
};
const ENDED = /\{(\d+#?)'([a-z]+)\}/;
const slots = (s) => [...s.matchAll(/\{(\d+)#?(?:'[a-z]+)?\}/g)].map((m) => m[1]).sort().join();

/** Every plain key a row stands for: {0'de} becomes {0}'de, {0}'da, {0}'te, {0}'ta. */
export function keys(tr) {
  const m = ENDED.exec(tr);
  if (!m) return [tr];
  if (!ENDINGS[m[2]]) throw new Error(`unknown ending '${m[2]} in: ${tr}`);
  return ENDINGS[m[2]].flatMap((ending) => keys(tr.replace(m[0], `{${m[1]}}'${ending}`)));
}

export function rows() {
  const out = [];
  const seen = new Map();
  for (const file of readdirSync(HERE).filter((n) => n.endsWith(".tsv")).sort()) {
    readFileSync(new URL(file, HERE), "utf8").split("\n").forEach((line, i) => {
      if (!line.trim() || line.startsWith("#")) return;
      const cells = line.split("\t");
      const at = `${file}:${i + 1}`;
      if (cells.length !== 3 || cells.some((c) => !c.trim() || c !== c.trim())) throw new Error(`${at}: a row needs three filled cells`);
      const [tr, en, pl] = cells;
      if (slots(tr) !== slots(en) || slots(tr) !== slots(pl)) throw new Error(`${at}: placeholders differ`);
      for (const key of keys(tr)) {
        if (seen.has(key)) throw new Error(`${at}: already written at ${seen.get(key)}: ${key}`);
        seen.set(key, at);
        out.push({ tr: key, en, pl, at });
      }
    });
  }
  return out;
}

/** pl-body.js fills {0} in its answers; {0#} only means something in a source. */
const plain = (s) => s.replace(/\{(\d+)#\}/g, "{$1}");
const isPattern = (s) => /\{\d+#?\}/.test(s);

export function build() {
  const all = rows();
  const exact = {};
  const patterns = [];
  const pl = {};
  for (const r of all) {
    if (isPattern(r.tr)) patterns.push([r.tr, r.en]);
    else if (r.en !== r.tr) exact[r.tr] = r.en;
    pl[r.tr] = plain(r.pl);
  }
  // a few texts reach a Polish page in English already (raconText, the site dictionary); the Turkish key always wins
  const english = SHOWN_IN_ENGLISH.map((f) => readFileSync(new URL(f, HERE), "utf8")).join("\n");
  const words = (s) => s.split(/\{\d+#?\}/).map((x) => x.trim()).filter((x) => /[A-Za-z]{2}/.test(x));
  for (const r of all) if (!(r.en in pl) && words(r.en).length && words(r.en).every((w) => english.includes(w))) pl[r.en] = plain(r.pl);
  // specific sentences before generic ones
  patterns.sort((a, b) => b[0].replace(/\{\d+#?\}/g, "").length - a[0].replace(/\{\d+#?\}/g, "").length);
  return {
    count: all.length,
    en: JSON.stringify({ exact, patterns }) + "\n",
    pl: JSON.stringify({ racon: pl }, null, 1) + "\n",
  };
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split("/").slice(-2).join("/"))) {
  const b = build();
  if (process.argv.includes("--check")) {
    const old = (u) => { try { return readFileSync(u, "utf8"); } catch { return ""; } };
    if (old(EN_OUT) !== b.en || old(PL_OUT) !== b.pl) {
      console.error("Racon dictionaries are out of date: node scripts/racon-dil/build.mjs && node scripts/pl/build.mjs");
      process.exit(1);
    }
  } else {
    writeFileSync(EN_OUT, b.en);
    writeFileSync(PL_OUT, b.pl);
  }
  console.log(`${b.count} rows · en ${(b.en.length / 1024).toFixed(0)} KB`);
}
