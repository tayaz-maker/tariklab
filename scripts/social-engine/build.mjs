// Bundles the SOCIAL ENGINE rebuild into public/games/social-engine/.
// File names carry a content hash so the portal's service worker can never mix builds.
//   node scripts/social-engine/build.mjs          write the build
//   node scripts/social-engine/build.mjs --check  fail if the committed build is stale
//   SE_OUT_DIR=/tmp/preview node …/build.mjs      build somewhere else (previews)
import { build, transform } from "esbuild";
import { createHash } from "node:crypto";
import { mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { join, relative, resolve } from "node:path";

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

// Shaders travel as text inside the script, where the minifier cannot reach them: drop their comments and
// indentation here. Line breaks stay, so the GLSL the driver compiles is the same program, line for line.
const leanShaders = {
  name: "lean-shaders",
  setup(b) {
    b.onLoad({ filter: /render3d[\\/]gl\.ts$/ }, async (args) => {
      const text = await readFile(args.path, "utf8");
      const lean = text.replace(/`([^`]*void main[^`]*)`/g, (_, glsl) =>
        "`" + glsl.split("\n").map((line) => line.replace(/\s*\/\/.*$/, "").trim()).filter((line, i) => line || i === 0).join("\n") + "`");
      return { contents: lean, loader: "ts" };
    });
  },
};

const bundle = await build({
  entryPoints: [join(src, "ui/app.ts")],
  bundle: true,
  format: "esm",
  target: "es2022",
  minify: !process.env.SE_DEBUG,
  plugins: process.env.SE_DEBUG ? [] : [leanShaders],
  charset: "utf8",
  legalComments: "none",
  write: false,
  logLevel: "silent",
});
const js = Buffer.from(bundle.outputFiles[0].contents);
const cssSource = await readFile(join(src, "ui/styles.css"), "utf8");
const css = process.env.SE_DEBUG ? Buffer.from(cssSource) : Buffer.from((await transform(cssSource, { loader: "css", minify: true, charset: "utf8" })).code);
const jsName = `app-${sha(js).slice(0, 12)}.js`;
const cssName = `styles-${sha(css).slice(0, 12)}.css`;
const html = Buffer.from(
  (await readFile(join(src, "ui/index.html"), "utf8")).replace("./styles.css", `./${cssName}`).replace("./app.js", `./${jsName}`),
);
const files = { "index.html": html, [jsName]: js, [cssName]: css };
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
  console.log(`Committed build matches the source (${jsName}, ${js.length} bytes).`);
} else {
  await mkdir(out, { recursive: true });
  for (const name of await readdir(out)) if (!(name in files)) await rm(join(out, name));
  for (const [name, data] of Object.entries(files)) await writeFile(join(out, name), data);
  console.log(JSON.stringify({ out: relative(root, out), js: jsName, jsBytes: js.length, css: cssName }));
}
