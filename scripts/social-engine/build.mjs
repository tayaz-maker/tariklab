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
const LATE = ["ui/street/iceri.ts", "render/isgiysi.ts", "sim/street/burada.ts", "world/street/burada.ts", "sim/street/karin.ts", "world/street/karin.ts", "sim/street/meslek.ts", "world/street/meslek.ts", "sim/street/tezgah.ts", "world/street/tezgah.ts", "sim/play/ada.ts", "world/play/ada.ts", "sim/play/semtoyun.ts", "world/play/semtoyun.ts", "world/play/varsovaoyun.ts", "render/varsova/duvar.ts", "render/varsova/memleket.ts", "render/varsova/daire.ts", "render/varsova/nikah.ts", "render/varsova/ders.ts", "ui/street/varsova.ts", "sim/crime/racon.ts", "world/crime/racon.ts", "world/crime/raconpl.ts", "sim/money/ozel.ts", "world/money/ozel.ts", "ui/money/ozel.ts", "render/ozel.ts", "sim/play/mekan.ts", "world/play/mekan.ts", "ui/play/mekan.ts", "sim/street/misafir.ts", "sim/street/yolcu.ts", "sim/street/bisiklet.ts", "sim/street/bakim.ts", "sim/street/akis.ts", "sim/street/kaza.ts", "sim/street/otobus.ts", "render/otobus.ts", "sim/street/ucus.ts", "sim/street/sinir.ts", "world/time/plgun.ts", "world/time/acilis.ts", "sim/time/acilis.ts", "world/family/pl.ts", "sim/family/wesele.ts", "world/family/wesele.ts", "sim/time/dogum.ts", "world/street/gurbet.ts", "sim/street/gurbet.ts", "sim/money/varsova.ts", "world/money/varsova.ts", "sim/street/daire.ts", "world/street/daire.ts", "sim/street/lehce.ts", "world/street/lehce.ts", "world/street/ucus.ts", "world/havalimani.ts", "render/yol/ucak.ts", "sim/street/isaret.ts", "world/street/isaret.ts", "world/street/neresi.ts", "render/durak.ts", "ui/yolculuk.ts", "ui/work/shop.ts", "sim/time/guide.ts", "sim/services.ts", "sim/street/body.ts", "render/yol/index.ts", "render/yol/kit.ts", "render/yol/disari.ts", "render/yol/iceri.ts", "render/yol/metro.ts", "ui/street/gecit.ts", "world/street/laflar.ts", "world/ulasim.ts", "ui/pages.ts", "sim/work/shop.ts", "sim/work/sube.ts", "sim/work/subesayfa.ts", "sim/work/subeyeri.ts", "world/work/sube.ts", "sim/crime/crew.ts", "sim/work/career.ts", "sim/family/child.ts", "sim/family/life.ts", "sim/family/family.ts", "sim/money/estate.ts", "sim/gecis.ts", "sim/people/aims.ts", "sim/work/service.ts", "sim/play/night.ts", "sim/work/school.ts", "sim/work/bogazici.ts", "world/work/bogazici.ts", "sim/work/sgh.ts", "world/work/sgh.ts", "sim/play/gamble.ts", "sim/work/orders.ts", "sim/family/household.ts", "sim/money/trade.ts", "sim/crime/crime.ts", "sim/time/agenda.ts", "sim/time/pass.ts", "sim/time/routine.ts", "world/lines.ts", "sim/people/story.ts", "sim/family/wedding.ts", "world/work/moments.ts", "world/work/counter.ts", "world/work/barracks.ts", "world/money/tenancy.ts", "world/family/kin.ts", "world/family/stay.ts", "world/family/couple.ts", "world/family/wedding.ts", "world/family/kids.ts", "world/body/clinic.ts", "sim/body/clinic.ts", "world/people/comers.ts", "sim/people/comers.ts", "world/family/heir.ts", "sim/family/heir.ts", "ui/family/heir.ts", "world/money/dues.ts", "sim/money/dues.ts", "sim/money/prices.ts", "world/money/bills.ts", "sim/money/bills.ts", "sim/money/card.ts", "sim/money/nest.ts", "ui/money/bank.ts", "sim/money/evatandas.ts", "ui/money/evatandas.ts", "world/time/days.ts", "sim/time/days.ts", "render/feast.ts", "world/crime/chase.ts", "sim/crime/chase.ts", "world/street/garage.ts", "sim/street/garage.ts", "world/crime/capers.ts", "sim/crime/caper.ts", "world/crime/witness.ts", "sim/crime/witness.ts", "ui/crime/caper.ts", "world/crime/jail.ts", "sim/crime/jail.ts", "world/crime/shade.ts", "sim/crime/shade.ts", "world/body/fate.ts", "sim/body/fate.ts", "sim/play/sea.ts", "sim/body/saat.ts", "world/body/bulas.ts", "sim/body/bulas.ts", "world/street/semt.ts", "sim/street/semt.ts", "world/crime/tani.ts", "sim/crime/tani.ts", "sim/crime/gorus.ts", "world/crime/nizam.ts", "sim/crime/nizam.ts", "world/crime/ad.ts", "sim/crime/ad.ts", "ui/crime/nizam.ts", "world/body/habits.ts", "world/body/voice.ts", "world/body/mend.ts", "sim/body/habit.ts", "world/body/sabah.ts", "sim/body/sabah.ts", "sim/body/yuzles.ts", "ui/body/habit.ts", "world/street/fame.ts", "world/people/secret.ts", "world/family/match.ts", "world/street/paper.ts", "world/people/echo.ts", "sim/people/told.ts", "sim/street/fame.ts", "sim/people/secret.ts", "sim/family/match.ts", "sim/street/paper.ts", "sim/people/echo.ts", "ui/street/fame.ts", "world/street/dama.ts", "sim/street/dama.ts", "world/people/pet.ts", "world/play/club.ts", "world/street/vote.ts", "world/play/shelf.ts", "world/family/party.ts", "world/people/wave.ts", "world/people/sokak.ts", "world/people/kopek.ts", "world/play/kart.ts", "sim/play/kart.ts", "world/family/bina.ts", "sim/family/bina.ts", "world/street/meclis.ts", "sim/street/meclis.ts", "render/yapi.ts", "sim/people/kopek.ts", "sim/people/sokak.ts", "ui/people/soz.ts", "sim/street/quarter.ts", "sim/people/pet.ts", "sim/play/club.ts", "sim/street/vote.ts", "sim/play/shelf.ts", "sim/family/party.ts", "sim/people/wave.ts", "ui/street/quarter.ts", "world/body/duygu.ts", "sim/body/duygu.ts", "world/body/heves.ts", "sim/body/heves.ts", "world/family/mutfak.ts", "world/family/tamirat.ts", "sim/family/ev.ts", "world/play/hobi.ts", "sim/play/hobi.ts", "sim/body/hal.ts", "world/body/govde.ts", "world/play/gezi.ts", "world/play/ring.ts", "sim/body/govde.ts", "sim/play/gezi.ts", "sim/play/ring.ts", "sim/play/pist.ts", "sim/play/aksam.ts", "sim/play/dis.ts", "sim/play/oyun.ts", "sim/play/su.ts", "sim/people/yuzsuz.ts", "sim/play/el3.ts", "sim/play/el4.ts", "world/play/oyun.ts", "world/play/su.ts", "ui/play/el3.ts", "ui/play/el4.ts", "ui/play/dis.ts", "render/dis.ts", "world/people/olay.ts", "world/work/ufak.ts", "world/play/yol.ts", "sim/people/olay.ts", "sim/work/ufak.ts", "sim/play/yol.ts", "sim/play/el5.ts", "render/olay.ts", "ui/play/yol.ts", "ui/play/el5.ts", "sim/time/donem.ts", "world/time/donem.ts", "ui/time/donem.ts", "sim/family/vefa.ts", "world/family/vefa.ts", "ui/family/vefa.ts", "world/play/zanaat.ts", "world/play/tahta.ts", "sim/play/zanaat.ts", "sim/play/el6.ts", "sim/play/el7.ts", "ui/play/el7.ts", "sim/play/acikhava.ts", "world/play/acikhava.ts", "ui/play/el6.ts", "ui/play/zanaat.ts", "world/street/trafik.ts", "sim/street/trafik.ts", "world/family/tasinma.ts", "sim/family/tasinma.ts", "ui/family/tasinma.ts", "sim/play/kayip.ts", "ui/play/kayip.ts", "sim/money/uzak.ts", "sim/money/mudur.ts", "world/money/uzak.ts", "world/money/mudur.ts", "sim/street/yeradi.ts", "sim/crime/yerkose.ts", "sim/people/edebiyat.ts", "world/people/cakisma.ts", "sim/people/cakisma.ts", "world/people/conk.ts", "sim/people/conk.ts", "world/people/edebiyat.ts", "world/people/edebgorev.ts", "ui/people/edebiyat.ts", "ui/people/cakisma.ts", "world/people/ses.ts"].map((f) => join(src, f));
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
