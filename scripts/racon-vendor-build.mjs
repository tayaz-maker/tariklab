// Builds the two vendored libraries of Racon Manager's living neighbourhood:
// a three.js subset for the 3D block and an anime.js subset for the motion.
//
// Same idea as scripts/three-vendor-build.mjs: tree-shake the official pinned
// npm package down to what the game imports, minify it with the esbuild already
// in the toolchain, and let scripts/racon-vendor.test.mjs rebuild it in memory
// and compare the bytes, so the committed files can never be hand-edited or go
// stale.
//
//   node scripts/racon-vendor-build.mjs          # (re)write the vendored files
//   node scripts/racon-vendor-build.mjs --check  # exit 1 if one is out of date
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import { build } from "esbuild";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

// Every three.js class public/games/racon/mahalle*.js uses; the vendor test
// checks both lists stay identical.
export const THREE_EXPORTS = [
  "ACESFilmicToneMapping",
  "AddEquation",
  "BufferAttribute",
  "BufferGeometry",
  "CanvasTexture",
  "Color",
  "CustomBlending",
  "DirectionalLight",
  "DoubleSide",
  "DynamicDrawUsage",
  "HemisphereLight",
  "InstancedBufferAttribute",
  "InstancedBufferGeometry",
  "InterleavedBuffer",
  "InterleavedBufferAttribute",
  "LineSegments",
  "Mesh",
  "MeshLambertMaterial",
  "OneFactor",
  "PCFShadowMap",
  "PerspectiveCamera",
  "PlaneGeometry",
  "PointLight",
  "Points",
  "Raycaster",
  "SRGBColorSpace",
  "Scene",
  "ShaderMaterial",
  "Vector2",
  "Vector3",
  "Vector4",
  "WebGLRenderer",
];
export const ANIME_EXPORTS = ["animate", "stagger", "waapi"];

export const PACKAGES = {
  three: {
    exports: THREE_EXPORTS,
    title: "three.js",
    home: "https://github.com/mrdoob/three.js",
    license: "LICENSE",
    path: (v) => `public/vendor/three/three-${v}-racon.min.mjs`,
  },
  animejs: {
    exports: ANIME_EXPORTS,
    title: "anime.js",
    home: "https://github.com/juliangarnier/anime",
    license: "LICENSE.md",
    path: (v) => `public/vendor/anime/anime-${v}-racon.min.mjs`,
  },
};

export const versionOf = (name) =>
  JSON.parse(readFileSync(join(root, `node_modules/${name}/package.json`), "utf8")).version;
export const vendorPath = (name, version = versionOf(name)) =>
  join(root, PACKAGES[name].path(version));

export async function buildSubset(name) {
  const p = PACKAGES[name];
  const version = versionOf(name);
  const license = readFileSync(join(root, `node_modules/${name}/${p.license}`), "utf8").trim();
  const result = await build({
    stdin: {
      contents: `export { ${p.exports.join(", ")} } from "${name}";\n`,
      resolveDir: root,
      sourcefile: `racon-${name}-entry.mjs`,
      loader: "js",
    },
    bundle: true,
    format: "esm",
    minify: true,
    target: "es2020",
    legalComments: "none",
    write: false,
    logLevel: "silent",
  });
  const banner =
    `/*! ${p.title} ${version} (${p.home}) — tree-shaken subset for TarikLab Racon Manager,\n` +
    ` * built by scripts/racon-vendor-build.mjs from the official npm package. Do not edit by hand.\n` +
    ` * Exports: ${p.exports.join(", ")}\n *\n` +
    license
      .split("\n")
      .map((line) => ` * ${line}`.trimEnd())
      .join("\n") +
    `\n */\n`;
  return banner + result.outputFiles[0].text;
}

export const sha256 = (text) => createHash("sha256").update(text).digest("hex");

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  let stale = false;
  for (const name of Object.keys(PACKAGES)) {
    const out = await buildSubset(name);
    const path = vendorPath(name);
    if (process.argv.includes("--check")) {
      const current = existsSync(path) ? readFileSync(path, "utf8") : "";
      const ok = sha256(current) === sha256(out);
      stale ||= !ok;
      console.log(`${ok ? "ok" : "STALE"} ${path}`);
    } else {
      mkdirSync(dirname(path), { recursive: true });
      writeFileSync(path, out);
      console.log(`wrote ${path} (${out.length} bytes) sha256 ${sha256(out)}`);
    }
  }
  if (stale) process.exit(1);
}
