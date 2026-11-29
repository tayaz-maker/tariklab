// SOCIAL ENGINE rebuild: runs the game's own TypeScript suites inside the repository-wide
// unit run, so the simulation's acceptance criteria gate every pull request.
import test from "node:test";
import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import { spawnSync } from "node:child_process";

test("SOCIAL ENGINE rebuild: simulation, save and player suites all pass", () => {
  const dir = "src/games/social-engine-next/tests";
  const files = readdirSync(dir).filter((f) => f.endsWith(".test.ts")).sort();
  assert.ok(files.includes("sim.test.ts"));
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT; // otherwise the nested runner reports to this one instead of printing a summary
  const run = spawnSync(
    process.execPath,
    ["--experimental-strip-types", "--test-reporter=tap", "--test", ...files.map((f) => `${dir}/${f}`)],
    { env, encoding: "utf8", maxBuffer: 8 * 1024 * 1024 },
  );
  const summary = (key) => Number(run.stdout.match(new RegExp(`^# ${key} (\\d+)`, "m"))?.[1] ?? -1);
  assert.equal(run.status, 0, run.stdout.slice(-4000) + run.stderr.slice(-2000));
  assert.ok(summary("pass") >= 9, "every case ran");
  assert.equal(summary("fail"), 0);
  assert.equal(summary("skipped"), 0);
  assert.equal(summary("cancelled"), 0);
  assert.equal(summary("todo"), 0);
});
