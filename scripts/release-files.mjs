/**
 * What a release consists of, for the site's worker (public/sw.js): every file of a game folder with its fingerprint,
 * and one fingerprint for the folder. "ortak" is what the games and the home page share.
 *
 * `node scripts/release-files.mjs --root .output/public` is the last step of a build, because Boardworld is packed after
 * Vite: it writes surum.json (which release is out), surum/<folder>.json (its files) and tells the worker its own release.
 */
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join, relative, resolve, sep } from "node:path";
import { pathToFileURL } from "node:url";
import { archivedGameSlugs } from "./legacy-game-inventory.mjs";

const SHARED = ["i18n", "brand", "vendor", "games/shared", "games/next-wave"];
/** Folders that only lead home (scripts/closed-games.test.mjs). */
const CLOSED = new Set([...archivedGameSlugs, "jitem-derin-ag", "shared", "next-wave"]);

const print = (bytes) => createHash("sha256").update(bytes).digest("hex").slice(0, 12);

function walk(folder) {
  return readdirSync(folder, { withFileTypes: true, recursive: true })
    .filter((entry) => entry.isFile())
    .map((entry) => join(entry.parentPath, entry.name));
}

/** { slug: { version, files: { "/games/slug/app.js": "0123456789ab" } } } of everything below a public folder. */
export function releaseFiles(publicFolder) {
  const address = (file) => `/${relative(publicFolder, file).split(sep).join("/")}`;
  const group = (paths) => {
    // A game's own worker is written by the build and updates by itself.
    const files = Object.fromEntries(paths.map((file) => [address(file), file]).filter(([path]) => !path.endsWith("/sw.js")).sort(([a], [b]) => (a < b ? -1 : 1)).map(([path, file]) => [path, print(readFileSync(file))]));
    return { version: print(JSON.stringify(files)), files };
  };
  const games = join(publicFolder, "games");
  const groups = { ortak: group([...SHARED.flatMap((folder) => walk(join(publicFolder, folder))), join(games, "next-wave.js")]) };
  for (const entry of readdirSync(games, { withFileTypes: true }).filter((one) => one.isDirectory() && !CLOSED.has(one.name)).sort((a, b) => (a.name < b.name ? -1 : 1)))
    groups[entry.name] = group(walk(join(games, entry.name)));
  return groups;
}

export const versionsOf = (groups) => Object.fromEntries(Object.entries(groups).map(([name, { version }]) => [name, version]));

const MARKER = "/* TARIKLAB_RELEASE */ null";
/** Tells the worker which release it belongs to. */
export function injectRelease(source, versions) {
  if (source.split(MARKER).length !== 2) throw new Error("The site's worker must contain exactly one release marker");
  return source.replace(MARKER, () => JSON.stringify(versions));
}

export function writeRelease(root) {
  const groups = releaseFiles(root);
  const versions = versionsOf(groups);
  const worker = join(root, "sw.js");
  writeFileSync(worker, injectRelease(readFileSync(worker, "utf8"), versions));
  mkdirSync(join(root, "surum"), { recursive: true });
  for (const [name, group] of Object.entries(groups)) writeFileSync(join(root, "surum", `${name}.json`), JSON.stringify(group));
  writeFileSync(join(root, "surum.json"), JSON.stringify({ groups: versions }));
  return groups;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const at = process.argv.indexOf("--root");
  if (at < 0 || !process.argv[at + 1]) throw new Error("usage: node scripts/release-files.mjs --root .output/public");
  const groups = writeRelease(resolve(process.argv[at + 1]));
  console.log(`release: ${Object.keys(groups).length} folders, ${Object.values(groups).reduce((sum, { files }) => sum + Object.keys(files).length, 0)} files`);
}
