// Bundles the SOCIAL ENGINE rebuild into public/games/social-engine/.
// File names carry a content hash so the portal's service worker can never mix builds.
//   node scripts/social-engine/build.mjs          write the build
//   node scripts/social-engine/build.mjs --check  fail if the committed build is stale
//   SE_OUT_DIR=/tmp/preview node …/build.mjs      build somewhere else (previews)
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
  logLevel: "silent",
});
const parcels = Object.fromEntries(bundle.outputFiles.map((f) => [basename(f.path), Buffer.from(f.contents)])),
  js = parcels["app.js"];
delete parcels["app.js"];
const cssSource = await readFile(join(src, "ui/styles.css"), "utf8");
const css = process.env.SE_DEBUG ? Buffer.from(cssSource) : Buffer.from((await transform(cssSource, { loader: "css", minify: true, charset: "utf8" })).code);
const jsName = `app-${sha(js).slice(0, 12)}.js`;
const cssName = `styles-${sha(css).slice(0, 12)}.css`;
const html = Buffer.from(
  (await readFile(join(src, "ui/index.html"), "utf8")).replace("./styles.css", `./${cssName}`).replace("./app.js", `./${jsName}`),
);
/** What a telephone fetches before the first screen, as it travels (YOL_HARITASI.md, section 6). Past it something has to come later. */
const BUDGET = 450_000,
  travels = gzipSync(js, { level: 9 }).length;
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
