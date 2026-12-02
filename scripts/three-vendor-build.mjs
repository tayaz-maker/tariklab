// Builds the vendored three.js subset used by Apartman's 3D estate map.
//
// three.js 0.18x no longer ships a single prebuilt minified ES module
// (build/three.module.js imports build/three.core.js, ~2.1 MB together), so
// instead of shipping both unminified files to every player we tree-shake the
// official package down to the classes the map imports and minify it with the
// esbuild already in the toolchain. The output is deterministic: the same
// pinned three + esbuild versions always produce the same bytes, and
// scripts/three-vendor.test.mjs rebuilds it in memory and compares sha256, so
// the committed file can never be hand-edited or go stale.
//
//   node scripts/three-vendor-build.mjs          # (re)write the vendored file
//   node scripts/three-vendor-build.mjs --check  # exit 1 if it is out of date
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import { build } from "esbuild";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

// Every three.js export the Apartman map uses. public/games/apartman/map3d.js
// destructures exactly these from the module; the vendor test checks both
// lists stay identical.
export const THREE_EXPORTS = [
  "ACESFilmicToneMapping",
  "AdditiveBlending",
  "BoxGeometry",
  "BufferAttribute",
  "BufferGeometry",
  "CanvasTexture",
  "Color",
  "CylinderGeometry",
  "DirectionalLight",
  "DodecahedronGeometry",
  "Fog",
  "HemisphereLight",
  "IcosahedronGeometry",
  "InstancedMesh",
  "Mesh",
  "MeshBasicMaterial",
  "MeshLambertMaterial",
  "Object3D",
  "PCFShadowMap",
  "PerspectiveCamera",
  "PlaneGeometry",
  "Points",
  "PointsMaterial",
  "Raycaster",
  "RepeatWrapping",
  "RingGeometry",
  "SRGBColorSpace",
  "Scene",
  "Vector2",
  "Vector3",
  "WebGLRenderer",
];

export function threeVersion() {
  return JSON.parse(readFileSync(join(root, "node_modules/three/package.json"), "utf8")).version;
}

export function vendorPath(version = threeVersion()) {
  return join(root, `public/vendor/three/three-${version}-apartman.min.mjs`);
}

export async function buildThreeSubset() {
  const version = threeVersion();
  const license = readFileSync(join(root, "node_modules/three/LICENSE"), "utf8").trim();
  const entry = `export { ${THREE_EXPORTS.join(", ")} } from "three";\n`;
  const result = await build({
    stdin: { contents: entry, resolveDir: root, sourcefile: "three-apartman-entry.mjs", loader: "js" },
    bundle: true,
    format: "esm",
    minify: true,
    target: "es2020",
    legalComments: "none",
    write: false,
    logLevel: "silent",
  });
  const body = result.outputFiles[0].text;
  const banner =
    `/*! three.js ${version} (https://github.com/mrdoob/three.js) — tree-shaken subset for TarikLab Apartman,\n` +
    ` * built by scripts/three-vendor-build.mjs from the official npm package. Do not edit by hand.\n` +
    ` * Exports: ${THREE_EXPORTS.join(", ")}\n *\n` +
    license
      .split("\n")
      .map((line) => ` * ${line}`.trimEnd())
      .join("\n") +
    `\n */\n`;
  return banner + body;
}

export const sha256 = (text) => createHash("sha256").update(text).digest("hex");

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const out = await buildThreeSubset();
  const path = vendorPath();
  if (process.argv.includes("--check")) {
    const current = existsSync(path) ? readFileSync(path, "utf8") : "";
    if (sha256(current) !== sha256(out)) {
      console.error(`${path} is stale; run node scripts/three-vendor-build.mjs`);
      process.exit(1);
    }
    console.log(`ok ${path} ${sha256(out)}`);
  } else {
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, out);
    console.log(`wrote ${path} (${out.length} bytes) sha256 ${sha256(out)}`);
  }
}
