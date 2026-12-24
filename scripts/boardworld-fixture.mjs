// Saves written by older Boardworld versions, kept packed in fixtures/boardworld/*.json.gz.
// lossless-sources.json holds the length and SHA-256 of every original (source-transport.test.mjs).
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";

const folder = new URL("./fixtures/boardworld/", import.meta.url);
const bytes = (name) =>
  name.endsWith(".json") ? gunzipSync(readFileSync(new URL(`${name}.gz`, folder))) : readFileSync(new URL(name, folder));

/** The exact text of an old save ("v5-fresh-restart.json") or of the writer that made it ("v5-persistence.mjs"). */
export const fixtureText = (name) => bytes(name).toString("utf8");

/** The same save as a file for a page's file chooser (Playwright setInputFiles). */
export const fixtureFile = (name) => ({
  name,
  mimeType: "application/json",
  buffer: bytes(name),
});
