import test from "node:test";
import assert from "node:assert/strict";
import { testedTwin, waitForRelease } from "./release-wait.mjs";
const sha = "a".repeat(40);
const paths = [
  ".github/workflows/ci.yml",
  ".github/workflows/tc-job-start-outcome.yml",
  ".github/workflows/boardworld-quality.yml",
];
const runs = (status = "completed", conclusion = "success") =>
  paths.map((path, id) => ({
    id,
    path,
    status,
    conclusion,
    event: "push",
    head_branch: "main",
    head_sha: sha,
  }));
test("pending same-main checks can finish, then the original strict guard authorizes", async () => {
  let waits = 0,
    verified = 0;
  await waitForRelease({
    sha,
    main: sha,
    runs: runs("in_progress", null),
    delay: async () => {
      waits++;
    },
    read: async (path) =>
      path === "branches/main" ? { commit: { sha } } : { workflow_runs: runs() },
    verify: () => verified++,
  });
  assert.equal(waits, 1);
  assert.equal(verified, 1);
});
test("failed, stale, missing, timed-out and unavailable checks never authorize publication", async () => {
  for (const config of [
    { runs: runs("completed", "failure") },
    { main: "b".repeat(40) },
    { runs: [] },
    { runs: runs("in_progress", null) },
  ]) {
    let verified = 0;
    await assert.rejects(
      waitForRelease({
        sha,
        main: sha,
        runs: runs(),
        read: async () => {
          throw Error("unavailable");
        },
        delay: async () => {},
        attempts: 0,
        verify: () => verified++,
        ...config,
      }),
    );
    assert.equal(verified, 0);
  }
  await assert.rejects(
    waitForRelease({
      sha,
      main: sha,
      runs: [],
      read: async () => {
        throw Error("unavailable");
      },
      delay: async () => {},
      verify: () => assert.fail("must not authorize"),
    }),
    /unavailable/,
  );
});
test("latest rerun and exact-SHA push provenance are required", async () => {
  const variants = [
    [...runs(), { ...runs()[0], id: 20, status: "completed", conclusion: "cancelled" }],
    runs().map((r) => ({ ...r, event: "pull_request" })),
    runs().map((r) => ({ ...r, head_sha: "b".repeat(40) })),
  ];
  for (const candidate of variants)
    await assert.rejects(
      waitForRelease({
        sha,
        main: sha,
        runs: candidate,
        attempts: 0,
        verify: () => assert.fail("must not authorize"),
      }),
    );
});

const head = "c".repeat(40),
  before = "d".repeat(40),
  tree = "e".repeat(40);
const prRuns = () =>
  paths.map((path, id) => ({
    id,
    path,
    status: "completed",
    conclusion: "success",
    event: "pull_request",
    head_sha: head,
    head_commit: { tree_id: tree },
    head_repository: { full_name: "tayaz-maker/tariklab" },
  }));
const github =
  ({ list = prRuns(), headTree = tree, status = "ahead" } = {}) =>
  async (path) => {
    if (path === `commits/${sha}`)
      return { commit: { tree: { sha: tree } }, parents: [{ sha: before }, { sha: head }] };
    if (path === `commits/${head}`) return { commit: { tree: { sha: headTree } }, parents: [] };
    if (path === `compare/${before}...${head}`) return { status };
    if (path.startsWith("actions/runs?")) return { workflow_runs: list };
    throw Error(`unexpected ${path}`);
  };
test("the pull request that passed every check with the same tree is proof for main", async () => {
  assert.equal(await testedTwin({ sha, read: github() }), head);
});
test("another tree, an outdated branch, a fork or any missing, failed or rerun check is no proof", async () => {
  const change = (patch) => prRuns().map((r, i) => (i ? r : { ...r, ...patch }));
  for (const config of [
    { list: [] },
    { list: prRuns().slice(1) },
    { list: change({ conclusion: "failure" }) },
    { list: change({ conclusion: "cancelled" }) },
    { list: change({ status: "in_progress", conclusion: null }) },
    { list: change({ event: "push" }) },
    { list: change({ head_repository: { full_name: "someone/tariklab" } }) },
    { list: [...prRuns(), { ...prRuns()[0], id: 20, conclusion: "failure" }] },
    { list: prRuns().map((r) => ({ ...r, head_commit: { tree_id: "f".repeat(40) } })) },
    { headTree: "f".repeat(40) },
    { status: "diverged" },
    { status: "behind" },
  ])
    assert.equal(await testedTwin({ sha, read: github(config) }), null, JSON.stringify(config));
});
test("proof skips the wait, but never a moved main or a failed main check", async () => {
  const base = { sha, main: sha, twin: head, verify: () => {}, attempts: 0 };
  await waitForRelease({ ...base, runs: runs("in_progress", null) });
  await assert.rejects(waitForRelease({ ...base, runs: [], main: "b".repeat(40) }), /Main moved/);
  await assert.rejects(
    waitForRelease({ ...base, runs: runs("completed", "failure") }),
    /must PASS/,
  );
});
