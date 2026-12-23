// Builds the vendored three.js subset used by TC SIM: Boardworld's 3D table.
//
// Same rules as scripts/three-vendor-build.mjs (Apartman): the pinned official
// package, tree-shaken to the classes the table names and minified with the
// esbuild already in the toolchain. The output is deterministic;
// scripts/boardworld-table.test.mjs rebuilds it in memory and compares sha256.
//
//   node scripts/boardworld-three-vendor.mjs          # (re)write the vendored file
//   node scripts/boardworld-three-vendor.mjs --check  # exit 1 if it is out of date
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { sha256, threeVersion } from "./three-vendor-build.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

// Exactly the `T.Name` references in public/games/tc-sim-boardworld/masa/*.mjs.
export const TABLE_THREE_EXPORTS = [
  "BoxGeometry",
  "BufferAttribute",
  "BufferGeometry",
  "CanvasTexture",
  "CatmullRomCurve3",
  "Color",
  "CylinderGeometry",
  "DataTexture",
  "DirectionalLight",
  "Euler",
  "ExtrudeGeometry",
  "Fog",
  "HemisphereLight",
  "IcosahedronGeometry",
  "InstancedBufferAttribute",
  "InstancedMesh",
  "LatheGeometry",
  "LineSegments",
  "Matrix4",
  "Mesh",
  "MeshBasicMaterial",
  "MeshLambertMaterial",
  "MeshPhongMaterial",
  "NeutralToneMapping",
  "NoColorSpace",
  "Object3D",
  "PCFShadowMap",
  "Path",
  "PerspectiveCamera",
  "PlaneGeometry",
  "Quaternion",
  "SRGBColorSpace",
  "Scene",
  "ShaderMaterial",
  "Shape",
  "ShapeGeometry",
  "Vector2",
  "Vector3",
  "WebGLRenderer",
];

export function tableVendorPath(version = threeVersion()) {
  return join(root, `public/vendor/three/three-${version}-boardworld.min.mjs`);
}

export async function buildTableThree() {
  const version = threeVersion();
  const license = readFileSync(join(root, "node_modules/three/LICENSE"), "utf8").trim();
  const result = await build({
    stdin: {
      contents: `export { ${TABLE_THREE_EXPORTS.join(", ")} } from "three";\n`,
      resolveDir: root,
      sourcefile: "three-boardworld-entry.mjs",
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
    `/*! three.js ${version} (https://github.com/mrdoob/three.js) — tree-shaken subset for TC SIM: Boardworld,\n` +
    ` * built by scripts/boardworld-three-vendor.mjs from the official npm package. Do not edit by hand.\n` +
    ` * Exports: ${TABLE_THREE_EXPORTS.join(", ")}\n *\n` +
    license
      .split("\n")
      .map((line) => ` * ${line}`.trimEnd())
      .join("\n") +
    `\n */\n`;
  return banner + result.outputFiles[0].text;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const out = await buildTableThree();
  const path = tableVendorPath();
  if (process.argv.includes("--check")) {
    const current = existsSync(path) ? readFileSync(path, "utf8") : "";
    if (sha256(current) !== sha256(out)) {
      console.error(`${path} is stale; run node scripts/boardworld-three-vendor.mjs`);
      process.exit(1);
    }
    console.log(`ok ${path} ${sha256(out)}`);
  } else {
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, out);
    console.log(`wrote ${path} (${out.length} bytes) sha256 ${sha256(out)}`);
  }
}
