// Bundles the SOCIAL ENGINE rebuild into public/games/social-engine/.
// File names carry a content hash so the portal's service worker can never mix builds.
//   node scripts/social-engine/build.mjs          write the build
//   node scripts/social-engine/build.mjs --check  fail if the committed build is stale
//   SE_OUT_DIR=/tmp/preview node …/build.mjs      build somewhere else (previews)
//   SE_SEMT=ornek:uskudar:tests/fixtures/ornek-semt.ts   with a quarter that is not on the list yet, to look at it (previews only)
import { rolldown } from "rolldown";
import { build, transform } from "esbuild";
import { createHash } from "node:crypto";
import { mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { basename, join, relative, resolve } from "node:path";
import { gzipSync } from "node:zlib";

const root = resolve(import.meta.dirname, "../..");
const src = join(root, "src/games/social-engine");
const out = process.env.SE_OUT_DIR ? resolve(process.env.SE_OUT_DIR, "games/social-engine") : join(root, "public/games/social-engine");
const check = process.argv.includes("--check");
const sha = (data) => createHash("sha256").update(data).digest("hex");

async function walk(dir) {
  const files = [];
  for (const entry of (await readdir(dir, { withFileTypes: true })).sort((a, b) => a.name.localeCompare(b.name))) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) files.push(...(await walk(full)));
    else files.push(full);
  }
  return files;
}

const sources = (await walk(src)).filter((f) => !f.includes("/tests/"));
const digest = createHash("sha256");
for (const file of sources) digest.update(relative(root, file)).update(await readFile(file));

// What is fetched only when it is asked for (ui/gif.ts and the package in it) comes out as a parcel of its own, named by
// esbuild after its contents; the game's script knows it by that name.
// That name also depends on where the package lies as seen from the project, so both are pinned: a worktree that borrows its
// node_modules through a link builds the same files as a clean checkout.
/** What the first screen does without (src/games/social-engine/core/late.ts): words and pages, no top-level reader. Each is
 *  fetched as soon as the first screen stands, and a life begins when all of them have come. */
const LATE = ["ui/pages.ts", "sim/shop.ts", "sim/crew.ts", "sim/career.ts", "sim/child.ts", "sim/life.ts", "sim/family.ts", "sim/estate.ts", "sim/gecis.ts", "sim/aims.ts", "sim/service.ts", "sim/night.ts", "sim/school.ts", "sim/gamble.ts", "sim/orders.ts", "sim/household.ts", "sim/trade.ts", "sim/crime.ts", "sim/agenda.ts", "sim/pass.ts", "sim/routine.ts", "world/lines.ts", "sim/story.ts", "sim/wedding.ts", "world/moments.ts", "world/counter.ts", "world/barracks.ts", "world/tenancy.ts", "world/kin.ts", "world/stay.ts", "world/couple.ts", "world/wedding.ts", "world/kids.ts", "world/clinic.ts", "sim/clinic.ts", "world/comers.ts", "sim/comers.ts", "world/heir.ts", "sim/heir.ts", "ui/heir.ts", "world/dues.ts", "sim/dues.ts", "sim/prices.ts", "world/bills.ts", "sim/bills.ts", "sim/card.ts", "sim/nest.ts", "ui/bank.ts", "sim/evatandas.ts", "ui/evatandas.ts", "world/days.ts", "sim/days.ts", "render/feast.ts", "world/chase.ts", "sim/chase.ts", "world/garage.ts", "sim/garage.ts", "world/capers.ts", "sim/caper.ts", "world/witness.ts", "sim/witness.ts", "ui/caper.ts", "world/jail.ts", "sim/jail.ts", "world/shade.ts", "sim/shade.ts", "world/fate.ts", "sim/fate.ts", "sim/sea.ts", "sim/saat.ts", "world/bulas.ts", "sim/bulas.ts", "world/semt.ts", "sim/semt.ts", "world/tani.ts", "sim/tani.ts", "sim/gorus.ts", "world/nizam.ts", "sim/nizam.ts", "world/ad.ts", "sim/ad.ts", "ui/nizam.ts", "world/habits.ts", "world/voice.ts", "world/mend.ts", "sim/habit.ts", "world/sabah.ts", "sim/sabah.ts", "sim/yuzles.ts", "ui/habit.ts", "world/fame.ts", "world/secret.ts", "world/match.ts", "world/paper.ts", "world/echo.ts", "sim/told.ts", "sim/fame.ts", "sim/secret.ts", "sim/match.ts", "sim/paper.ts", "sim/echo.ts", "ui/fame.ts", "world/dama.ts", "sim/dama.ts", "world/pet.ts", "world/club.ts", "world/vote.ts", "world/shelf.ts", "world/party.ts", "world/wave.ts", "world/sokak.ts", "world/kopek.ts", "world/kart.ts", "sim/kart.ts", "world/bina.ts", "sim/bina.ts", "world/meclis.ts", "sim/meclis.ts", "render/yapi.ts", "sim/kopek.ts", "sim/sokak.ts", "ui/soz.ts", "sim/quarter.ts", "sim/pet.ts", "sim/club.ts", "sim/vote.ts", "sim/shelf.ts", "sim/party.ts", "sim/wave.ts", "ui/quarter.ts", "world/duygu.ts", "sim/duygu.ts", "world/heves.ts", "sim/heves.ts", "world/mutfak.ts", "world/tamirat.ts", "sim/ev.ts", "world/hobi.ts", "sim/hobi.ts", "sim/hal.ts", "world/govde.ts", "world/gezi.ts", "world/ring.ts", "sim/govde.ts", "sim/gezi.ts", "sim/ring.ts", "sim/pist.ts", "sim/aksam.ts", "sim/dis.ts", "sim/oyun.ts", "sim/su.ts", "sim/yuzsuz.ts", "sim/el3.ts", "sim/el4.ts", "world/oyun.ts", "world/su.ts", "ui/el3.ts", "ui/el4.ts", "ui/dis.ts", "render/dis.ts", "world/olay.ts", "world/ufak.ts", "world/yol.ts", "sim/olay.ts", "sim/ufak.ts", "sim/yol.ts", "sim/el5.ts", "render/olay.ts", "ui/yol.ts", "ui/el5.ts", "sim/donem.ts", "world/donem.ts", "ui/donem.ts", "sim/vefa.ts", "world/vefa.ts", "ui/vefa.ts", "world/zanaat.ts", "world/tahta.ts", "sim/zanaat.ts", "sim/el6.ts", "ui/el6.ts", "ui/zanaat.ts", "world/trafik.ts", "sim/trafik.ts", "sim/edebiyat.ts", "world/cakisma.ts", "sim/cakisma.ts", "world/conk.ts", "sim/conk.ts", "world/edebiyat.ts", "world/edebgorev.ts", "ui/edebiyat.ts", "ui/cakisma.ts", "world/ses.ts"].map((f) => join(src, f));
/** They travel together, a dozen or so in a parcel: a file for each of them was three hundred fetches, and words that lie side by side pack
 *  better. Whoever is next in the list goes into the parcel that is lightest so far, the heaviest first, so that they arrive at about the same time. */
const PARCELS = 6,
  parcelOf = new Map(),
  packed = Array.from({ length: PARCELS }, () => ({ weight: 0, files: [] }));
for (const [file, weight] of (await Promise.all(LATE.map(async (f) => [f, (await readFile(f)).length]))).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))) {
  const to = packed.reduce((a, b) => (b.weight < a.weight ? b : a));
  to.weight += weight;
  parcelOf.set(file, [packed.indexOf(to), to.files.push(file) - 1]);
}
/** A quarter being written can be walked through before it is on the list: name, district, file. Never in a build that is committed. */
const trial = process.env.SE_SEMT?.split(":");
if (trial && !process.env.SE_OUT_DIR) throw new Error("SE_SEMT is for a preview: say where to with SE_OUT_DIR.");
const later = {
  name: "later",
  setup(b) {
    if (trial) b.onLoad({ filter: /world\/areas\/index\.ts$/ }, async (a) => ({
      contents: `${await readFile(a.path, "utf8")}\nSEMTLER.push({ id: ${JSON.stringify(trial[0])}, ad: "Deneme Semti", ilce: ${JSON.stringify(trial[1])}, getir: () => import(${JSON.stringify(join(src, trial[2]))}) });\nopenUp();`,
      loader: "ts",
      resolveDir: join(a.path, ".."),
    }));
    b.onResolve({ filter: /^parcel-\d+$/ }, (a) => ({ path: a.path, namespace: "parcel" }));
    b.onLoad({ filter: /.*/, namespace: "parcel" }, (a) => ({
      contents: packed[Number(a.path.slice(7))].files.map((f, i) => `export * as m${i} from ${JSON.stringify(`./${relative(src, f)}?whole`)};`).join("\n"),
      loader: "js",
      resolveDir: src,
    }));
    b.onResolve({ filter: /\?whole$/ }, (a) => ({ path: join(a.resolveDir, a.path.replace(/\?whole$/, "")), suffix: "?whole" }));
    b.onLoad({ filter: /\.ts$/ }, async (a) => {
      if (a.suffix === "?whole" || !LATE.includes(a.path)) return null;
      const text = await readFile(a.path, "utf8"),
        names = [
          ...[...text.matchAll(/^export (?:const|let|function|class) (\w+)/gm)].map((m) => m[1]),
          ...[...text.matchAll(/^export \{([^}]*)\}/gm)].flatMap((m) => m[1].split(",").map((q) => q.trim()).filter((q) => q && !q.startsWith("type ")).map((q) => q.split(/\s+as\s+/).pop())),
        ];
      const [parcel, i] = parcelOf.get(a.path);
      return {
        contents: `import { late } from ${JSON.stringify(join(src, "core/late.ts"))};\nexport let ${names.join(", ")};\nlate(import("parcel-${parcel}").then(({ m${i}: m }) => { ({ ${names.join(", ")} } = m); }));`,
        loader: "js",
        resolveDir: join(a.path, ".."),
      };
    });
  },
};
const bundle = await build({
  absWorkingDir: root,
  preserveSymlinks: true,
  entryPoints: { app: join(src, "ui/app.ts") },
  outdir: out,
  bundle: true,
  splitting: true,
  chunkNames: "[name]-[hash]",
  format: "esm",
  target: "es2022",
  minify: !process.env.SE_DEBUG,
  charset: "utf8",
  legalComments: "inline",
  write: false,
  metafile: true,
  plugins: [later],
  logLevel: "silent",
});
// Esbuild emits a different file for every combination of readers. Keep the first screen's
// large independent chunks and combine the tiny shared pieces on their own side of the wait.
const chunks = Object.fromEntries(bundle.outputFiles.map((f) => [basename(f.path), f.text]));
const outputs = Object.fromEntries(Object.entries(bundle.metafile.outputs).map(([k, v]) => [basename(k), v]));
// A later layer may read an earlier one, never the reverse. In particular the late import
// stubs and their live bindings must be initialised before any of the pages use them.
const depth = new Map();
function layer(name) {
  if (depth.has(name)) return depth.get(name);
  const deps = outputs[name].imports.filter((i) => i.kind === "import-statement");
  const n = deps.length ? 1 + Math.max(...deps.map((i) => layer(basename(i.path)))) : 0;
  depth.set(name, n);
  return n;
}
layer("app.js");
const graph = await rolldown({
  input: "app.js",
  preserveEntrySignatures: false,
  plugins: [{
    name: "parcels",
    resolveId: (id) => basename(id),
    load: (id) => chunks[id],
  }],
});
const { output } = await graph.generate({
  format: "esm",
  minify: !process.env.SE_DEBUG,
  entryFileNames: "app.js",
  chunkFileNames: (chunk) => chunk.name.replace(/-[A-Z0-9]{8}$/, "") + "-[hash].js",
  codeSplitting: { groups: [{
    debugName: "shared pieces",
    name(id) {
      if (!id.startsWith("chunk-")) return null;
      const n = depth.get(id);
      return n === undefined ? "shared" : n === 0 ? "world" : n <= 2 ? "street" : "picture";
    },
    includeDependenciesRecursively: false,
  }] },
});
await graph.close();
const parcels = Object.fromEntries(output.map((f) => [f.fileName, Buffer.from(f.code)])),
  js = parcels["app.js"];
delete parcels["app.js"];
const first = new Set(["app.js"]);
for (const name of first) for (const file of output.find((f) => f.fileName === name).imports) first.add(file);
first.delete("app.js");
const cssSource = await readFile(join(src, "ui/styles.css"), "utf8");
const css = process.env.SE_DEBUG ? Buffer.from(cssSource) : Buffer.from((await transform(cssSource, { loader: "css", minify: true, charset: "utf8" })).code);
const jsName = `app-${sha(js).slice(0, 12)}.js`;
const cssName = `styles-${sha(css).slice(0, 12)}.css`;
// What the script asks for by itself comes with it: both are fetched before the first screen, side by side.
const html = Buffer.from(
  (await readFile(join(src, "ui/index.html"), "utf8"))
    .replace("./styles.css", `./${cssName}`)
    .replace("./app.js", `./${jsName}`)
    .replace("  </head>", `${[...first].map((f) => `    <link rel="modulepreload" href="./${f}" />\n`).join("")}  </head>`),
);
/** What a telephone fetches before the first screen, as it travels (YOL_HARITASI.md, section 6). Past it something has to come later. */
const BUDGET = 450_000,
  travels = [js, ...[...first].map((f) => parcels[f])].reduce((n, q) => n + gzipSync(q, { level: 9 }).length, 0);
if (travels > BUDGET && !process.env.SE_DEBUG) {
  console.error(`The script is ${travels} bytes on the way to a telephone, over the ${BUDGET} it may be: put what the first screen does without into a parcel of its own.`);
  process.exit(1);
}
const files = { "index.html": html, [jsName]: js, [cssName]: css, ...parcels, "LICENSES.txt": await readFile(join(src, "LICENSES.txt")) };
const manifest = Buffer.from(
  JSON.stringify(
    {
      game: "social-engine",
      sourceDigest: digest.digest("hex"),
      files: Object.entries(files).map(([file, data]) => ({ file, bytes: data.length, sha256: sha(data) })),
    },
    null,
    2,
  ) + "\n",
);
files["build.json"] = manifest;

if (check) {
  const existing = await readdir(out).catch(() => []);
  const problems = [];
  for (const [name, data] of Object.entries(files)) {
    const have = await readFile(join(out, name)).catch(() => null);
    if (!have || !have.equals(data)) problems.push(name);
  }
  for (const name of existing) if (!(name in files)) problems.push(`${name} (stale)`);
  if (problems.length) {
    console.error(`The committed build does not match the source: ${problems.join(", ")}\nRun: node scripts/social-engine/build.mjs`);
    process.exit(1);
  }
  console.log(`Committed build matches the source (${jsName}, ${js.length} bytes, ${travels} on the way).`);
} else {
  await mkdir(out, { recursive: true });
  for (const name of await readdir(out)) if (!(name in files)) await rm(join(out, name));
  for (const [name, data] of Object.entries(files)) await writeFile(join(out, name), data);
  console.log(JSON.stringify({ out: relative(root, out), js: jsName, jsBytes: js.length, travels, css: cssName }));
}
