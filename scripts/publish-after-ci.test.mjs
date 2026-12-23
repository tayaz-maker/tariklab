import assert from "node:assert/strict";
import test from "node:test";
import { decide } from "./publish-after-ci.mjs";

const sha = "a".repeat(40);
const runs = ["ci", "tc-job-start-outcome", "boardworld-quality"].map((name, id) => ({
  id,
  path: `.github/workflows/${name}.yml`,
  event: "push",
  head_branch: "main",
  head_sha: sha,
  status: "completed",
  conclusion: "success",
}));
const build = (status, conclusion, id = 1) => ({
  id,
  name: "Workers Builds: tariklab",
  status,
  conclusion,
});
const ask = (over) =>
  decide({ sha, main: sha, runs, builds: [build("completed", "failure")], ...over });

test("a refused build is started again once every check passed", () => {
  assert.equal(ask({}), "trigger");
  assert.equal(ask({ builds: [] }), "trigger");
});
test("nothing starts while a build runs or after it published", () => {
  assert.equal(ask({ builds: [build("in_progress", null)] }), "wait");
  assert.match(
    ask({ builds: [build("completed", "failure", 1), build("completed", "success", 2)] }),
    /already published/,
  );
});
test("a moved main or a missing, pending or failed check never publishes", () => {
  assert.match(ask({ main: "b".repeat(40) }), /main moved/);
  for (let i = 0; i < 3; i++) {
    assert.match(ask({ runs: runs.filter((r) => r.id !== i) }), /^skip/);
    assert.match(
      ask({
        runs: runs.map((r) => (r.id === i ? { ...r, status: "in_progress", conclusion: null } : r)),
      }),
      /^skip/,
    );
    assert.match(
      ask({ runs: runs.map((r) => (r.id === i ? { ...r, conclusion: "failure" } : r)) }),
      /^skip/,
    );
  }
});
