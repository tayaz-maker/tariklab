/** The golden T: one drawing, two cuts, and every file of it made from scripts/brand/logo.mjs. */
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import test from "node:test";
import { appIcon, mark, smallMark, tabIcon } from "./brand/logo.mjs";

const file = (path) => readFileSync(new URL(`../${path}`, import.meta.url));
const read = (path) => file(path).toString("utf8").trim();
const shapes = (svg) => [...svg.matchAll(/<path fill="url\(#\w(\d)\)" d="([^"]+)"/g)].map(([, fill, d]) => `${fill} ${d}`);
const colours = (svg) => [...svg.matchAll(/stop-color="(#[0-9a-f]{6})"/g)].map(([, colour]) => colour);

test("the drawing is the owner's, point for point", () => {
  assert.deepEqual(shapes(mark()), [
    "5 M636 960H772V1012L704 1081L636 1012Z",
    "3 M636 484L674 522V1000L636 963Z",
    "4 M772 484L734 522V1000L772 963Z",
    "2 M673 480H735V999L704 1030L673 999Z",
    "1 M380 347H1028L934 442H780L735 487H673L629 442H474Z",
  ]);
  assert.deepEqual(shapes(smallMark()), [
    "3 M614 528L664 578V1041L614 991Z",
    "4 M794 528L744 578V1041L794 991Z",
    "2 M663 480H745V1040L704 1081L663 1040Z",
    "1 M380 347H1028L920 458H792L745 505H663L616 458H488Z",
  ]);
  assert.deepEqual(colours(mark()), ["#f7d9a5", "#e1c08b", "#b69562", "#e1c08b", "#b6915c", "#96703f", "#f0d29e", "#dab983", "#b8915a", "#e6c991", "#cba76d", "#9a743f", "#9a7541", "#c39c65"]);
  for (const svg of [mark(), smallMark()]) assert.match(svg, /viewBox="376 343 656 742"/);
});

test("every drawn file is the one the script writes", () => {
  for (const [path, svg] of [["public/brand/mark.svg", mark()], ["public/brand/mark-small.svg", smallMark()], ["public/brand/app-mark.svg", appIcon()], ["docs/brand/mark.svg", appIcon()], ["docs/brand/maskable.svg", appIcon(false)], ["public/favicon.svg", tabIcon()]])
    assert.equal(read(path), svg, path);
  assert.match(tabIcon(), /rx="225".*translate\(704 704\) scale\(1\.5\) translate\(-704 -714\)/, "the tab shows the sturdy cut, larger");
  assert.doesNotMatch(appIcon(false), /rx=/, "phones cut the corners themselves");
});

test("the pictures of the icon have their sizes, and nothing of the old mark is left", () => {
  const size = (path) => [file(path).readUInt32BE(16), file(path).readUInt32BE(20)];
  for (const [path, side] of [["app-192", 192], ["app-512", 512], ["app-maskable-512", 512], ["apple-touch-icon", 180]]) assert.deepEqual(size(`public/brand/${path}.png`), [side, side], path);
  const ico = file("public/favicon.ico");
  assert.deepEqual([0, 1, 2].map((i) => ico[6 + 16 * i]), [16, 32, 48]);
  const old = ["M112 132h288", "M112 132H400", "#23302a", "#f4ecd6"];
  for (const path of ["public/favicon.svg", "public/brand/app-mark.svg", "docs/brand/mark.svg", "docs/brand/maskable.svg"]) for (const trace of old) assert.ok(!read(path).includes(trace), `${path}: ${trace}`);
  // The pictures that carried the green box until 24 December 2026, by the first signs of their hashes.
  const before = {"public/favicon.ico": "a2cddc461f8b3e15", "public/brand/app-192.png": "716b05ca192237b4", "public/brand/app-512.png": "5d537e7d5fb3a29b", "public/brand/app-maskable-512.png": "ff9d2b72d88e03f0", "public/brand/apple-touch-icon.png": "aebce3c954f5e89a"};
  for (const [path, hash] of Object.entries(before)) assert.ok(!createHash("sha256").update(file(path)).digest("hex").startsWith(hash), path);
});
