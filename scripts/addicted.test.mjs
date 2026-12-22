import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import test from "node:test";

const file = new URL("../public/games/addicted/index.html", import.meta.url);
const html = readFileSync(file, "utf8");

test("ADDICTED ships as one self-contained, offline page", () => {
  assert.ok(statSync(file).size < 2_000_000, "single file stays under 2 MB");
  assert.match(html, /<!DOCTYPE html>/i);
  assert.doesNotMatch(html, /<script[^>]+src="https?:/i, "no remote scripts");
  assert.doesNotMatch(html, /<link[^>]+href="https?:/i, "no remote styles");
  assert.doesNotMatch(html, /fetch\(\s*["']https?:/i, "no network calls");
});

test("ADDICTED keeps its 18+ gate, support lines and language toggle", () => {
  assert.match(html, /addicted_18/);
  assert.match(html, /18 yaşından büyüğüm/);
  assert.match(html, /115 YEDAM/);
  assert.match(html, /ALO 191/);
  assert.match(html, /112/);
  assert.match(html, /addicted_sert/);
});

test("ADDICTED contains no dosing quantities", () => {
  assert.doesNotMatch(html, /\b\d+(?:[.,]\d+)?\s?(?:mg|mcg|µg|ml)\b/i);
});
