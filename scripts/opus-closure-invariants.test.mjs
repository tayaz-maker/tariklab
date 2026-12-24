/**
 * Regressions for the defects found in the Opus definitive technical closure.
 * Each test names the defect it guards so a future change cannot quietly undo it.
 */
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const root = new URL("../", import.meta.url).pathname;

test("next-wave html escaping actually escapes", () => {
  // Defect: every replacement in the escape helper mapped a character to
  // itself, so nothing rendered through innerHTML was escaped at all.
  const src = readFileSync(root + "public/games/next-wave/shared/runtime.js", "utf8");
  const fn = src.slice(
    src.indexOf("function escapeHtml"),
    src.indexOf("function escapeHtml") + 420,
  );
  assert.ok(fn.includes("&amp;"), "& must be escaped");
  assert.ok(fn.includes("&lt;"), "< must be escaped");
  assert.ok(fn.includes("&gt;"), "> must be escaped");
  assert.equal(/replaceAll\("&", "&"\)/.test(fn), false, "no identity replacement");
});

test("Çete shell never becomes a scroll container (breaks sticky navigation)", () => {
  // Defect: `overflow-x: hidden` on .game-shell computes overflow-y to `auto`
  // per the CSS overflow spec, making the shell a scroll container so the
  // desktop tab nav's `position: sticky` anchored to it instead of the
  // viewport and scrolled away in long views.
  // The behavioural proof lives in scripts/cete-scroll-regression.mjs (real
  // browser); this guard is the CI-safe half, since CI has no browser.
  const src = readFileSync(root + "src/components/game/game-shell.tsx", "utf8");
  const shell = src.slice(
    src.indexOf('className="game-shell'),
    src.indexOf('className="game-shell') + 200,
  );
  assert.equal(
    /overflow-x-hidden/.test(shell),
    false,
    "use overflow-x-clip: `hidden` forces overflow-y to auto",
  );
  assert.ok(/overflow-x-clip/.test(shell), "horizontal guard must stay in place");
  const main = src.slice(src.indexOf("<main"), src.indexOf("<main") + 320);
  assert.equal(
    /overflow-y-auto/.test(main),
    false,
    "the document owns the scroll; no always-on second scroll container",
  );
});
