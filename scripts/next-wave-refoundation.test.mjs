import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { applyAction, create } from "../public/games/next-wave.js";
import { createActionGate } from "../public/games/next-wave/shared/runtime.js";

const root = new URL("../", import.meta.url);
const read = (path) => readFileSync(new URL(path, root), "utf8");
test("Apartman owns its controller and layout; the generic shell is retired", () => {
  const html = read("public/games/apartman/index.html");
  const app = read("public/games/apartman/app.js");
  const css = read("public/games/apartman/style.css");
  assert.match(html, /next-wave\/shared\/base\.css/);
  assert.match(html, /\.\/style\.css/);
  assert.match(html, /\.\/app\.js/);
  assert.doesNotMatch(html, /next-wave\.css|src="\.\.\/next-wave\.js"/);
  assert.doesNotMatch(app, /Yakında|JSON\.stringify\(state/);
  assert.ok(app.length > 3000, "a real experience controller");
  assert.ok(css.length > 1000, "a real visual system");
  assert.ok(css.match(/--accent:([^;]+)/)?.[1], "an accent of its own");
  const engine = read("public/games/next-wave.js");
  assert.doesNotMatch(
    engine,
    /document\.body|DOMContentLoaded|function panelHtml|function render\(/,
  );
});

test("Apartman exposes its signature loop and binds every primary control", () => {
  const app = read("public/games/apartman/app.js");
  for (const needle of ["data-issue", "data-prepare", "data-proposal", 'id="meeting"', 'id="advance"', "session.act(`proposal:"])
    assert.ok(app.includes(needle), needle);
});

test("shared action gate rejects a rapid duplicate without blocking the next deliberate action", () => {
  let now = 0;
  const enter = createActionGate(140, () => now);
  assert.equal(enter(), true);
  assert.equal(enter(), false);
  now = 141;
  assert.equal(enter(), true);
});

test("Apartman preparation, meeting, vote and weekly callback cannot be farmed", () => {
  const state = create("apartman");
  const issues = state.issues.slice(0, 3);
  for (const issue of issues) applyAction("apartman", state, `prepare:${issue.id}`);
  assert.equal(state.flags.prepared.length, 2);
  applyAction("apartman", state, "proposal:cheap-patch");
  const meetings = state.history.filter((row) => row.type === "meeting").length;
  const cash = state.finance.cash;
  applyAction("apartman", state, "proposal:durable-maintenance");
  assert.equal(state.history.filter((row) => row.type === "meeting").length, meetings);
  assert.equal(state.finance.cash, cash);
  for (let i = 0; i < 3; i += 1) applyAction("apartman", state, "advance");
  assert.equal(state.history.filter((row) => row.type === "callback").length, 1);
});
