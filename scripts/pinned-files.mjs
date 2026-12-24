// Files of the living games that may only change on purpose. pinned-files.json holds their SHA-256;
// pinned-files.test.mjs compares. After an intended change: node scripts/pinned-files.mjs --write
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const list = new URL("./pinned-files.json", import.meta.url);
const root = new URL("../", import.meta.url);
export const pinned = JSON.parse(readFileSync(list, "utf8"));
export const digest = (path) => createHash("sha256").update(readFileSync(new URL(path, root))).digest("hex");

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const changed = Object.keys(pinned).filter((path) => digest(path) !== pinned[path]);
  for (const path of changed) console.log(path);
  if (process.argv.includes("--write")) {
    for (const path of changed) pinned[path] = digest(path);
    writeFileSync(list, JSON.stringify(pinned, null, 1) + "\n");
    console.log(`${changed.length} renewed`);
  } else if (changed.length) process.exitCode = 1;
}
