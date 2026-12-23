// Builds the vendored three.js subset used by the living room of TC SIM.
//
// Same rules as scripts/three-vendor-build.mjs (Apartman): the pinned official
// package, tree-shaken to the classes the room names and minified with the
// esbuild already in the toolchain. The output is deterministic;
// scripts/tc-sim-oda.test.mjs rebuilds it in memory and compares sha256.
//
//   node scripts/tcsim-three-vendor.mjs          # (re)write the vendored file
//   node scripts/tcsim-three-vendor.mjs --check  # exit 1 if it is out of date
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { sha256, threeVersion } from "./three-vendor-build.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

// Exactly the `T.Name` references in public/games/tc-sim/oda/*.js.
export const ODA_THREE_EXPORTS = [
  "AdditiveBlending",
  "BackSide",
  "BufferAttribute",
  "BufferGeometry",
  "CircleGeometry",
  "CanvasTexture",
  "Color",
  "DataTexture",
  "DirectionalLight",
  "DoubleSide",
  "Euler",
  "Group",
  "HalfFloatType",
  "HemisphereLight",
  "LinearFilter",
  "Matrix3",
  "Matrix4",
  "Mesh",
  "MeshBasicMaterial",
  "MeshStandardMaterial",
  "PCFShadowMap",
  "PMREMGenerator",
  "Path",
  "PerspectiveCamera",
  "PlaneGeometry",
  "PointLight",
  "Points",
  "Quaternion",
  "RepeatWrapping",
  "SRGBColorSpace",
  "Scene",
  "ShaderMaterial",
  "Shape",
  "ShapeGeometry",
  "Skeleton",
  "SkinnedMesh",
  "SphereGeometry",
  "SpotLight",
  "Vector3",
  "WebGLRenderTarget",
  "WebGLRenderer",
];

export function odaVendorPath(version = threeVersion()) {
  return join(root, `public/vendor/three/three-${version}-tcsim.min.mjs`);
}

export async function buildOdaThree() {
  const version = threeVersion();
  const license = readFileSync(join(root, "node_modules/three/LICENSE"), "utf8").trim();
  const result = await build({
    stdin: {
      contents: `export { ${ODA_THREE_EXPORTS.join(", ")} } from "three";\n`,
      resolveDir: root,
      sourcefile: "three-tcsim-entry.mjs",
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
    `/*! three.js ${version} (https://github.com/mrdoob/three.js) — tree-shaken subset for TC SIM,\n` +
    ` * built by scripts/tcsim-three-vendor.mjs from the official npm package. Do not edit by hand.\n` +
    ` * Exports: ${ODA_THREE_EXPORTS.join(", ")}\n *\n` +
    license
      .split("\n")
      .map((line) => ` * ${line}`.trimEnd())
      .join("\n") +
    `\n */\n`;
  return banner + result.outputFiles[0].text;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const out = await buildOdaThree();
  const path = odaVendorPath();
  if (process.argv.includes("--check")) {
    const current = existsSync(path) ? readFileSync(path, "utf8") : "";
    if (sha256(current) !== sha256(out)) {
      console.error(`${path} is stale; run node scripts/tcsim-three-vendor.mjs`);
      process.exit(1);
    }
    console.log(`ok ${path} ${sha256(out)}`);
  } else {
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, out);
    console.log(`wrote ${path} (${out.length} bytes) sha256 ${sha256(out)}`);
  }
}
