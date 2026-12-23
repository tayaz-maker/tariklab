// Workers Builds starts alongside Actions. Wait only for the same main SHA;
// failures, stale branches and API errors still stop publication immediately.
// Budget: 20 polls x 45 s = 15 min, inside the 20-minute Workers Builds limit
// with time left for install, build and deploy. 17 polls (12.75 min) missed a
// main CI run that finished in 16 minutes by seconds (2026-11-29, #275).
const REPOSITORY = "tayaz-maker/tariklab";
const REQUIRED = [
  ".github/workflows/ci.yml",
  ".github/workflows/tc-job-start-outcome.yml",
  ".github/workflows/boardworld-quality.yml",
];
const newest = (runs, path) => runs.filter((r) => r.path === path).sort((a, b) => b.id - a.id)[0];

// Main only takes pull requests that are up to date, so a merge has the very same
// Git tree as the pull request head whose checks passed minutes earlier. Those
// runs are proof for main too. With several sessions merging, waiting for main to
// repeat them never fitted the budget (ten refusals in a row, 2026-12-23).
// Returns the tested commit, or null; null means: wait for main's own checks.
export async function testedTwin({ sha, read }) {
  const { commit, parents } = await read(`commits/${sha}`);
  const tree = commit.tree.sha;
  const recent = (await read("actions/runs?event=pull_request&per_page=100")).workflow_runs;
  const heads = new Set(
    recent.filter((r) => r.head_commit?.tree_id === tree).map((r) => r.head_sha),
  );
  for (const head of heads) {
    if ((await read(`commits/${head}`)).commit.tree.sha !== tree) continue;
    // The run tested "head merged into main". That equals head only if head already
    // contained everything main had before this merge.
    const { status } = await read(`compare/${parents[0].sha}...${head}`);
    if (status !== "ahead" && status !== "identical") continue;
    const runs = (
      await read(`actions/runs?head_sha=${head}&event=pull_request&per_page=100`)
    ).workflow_runs.filter(
      (r) =>
        r.event === "pull_request" &&
        r.head_sha === head &&
        r.head_repository?.full_name === REPOSITORY,
    );
    const passed = REQUIRED.every((path) => {
      const run = newest(runs, path);
      return run?.status === "completed" && run.conclusion === "success";
    });
    if (passed) return head;
  }
  return null;
}

export async function waitForRelease({
  sha,
  main,
  runs,
  read,
  verify,
  delay,
  attempts = 20,
  twin,
}) {
  for (let attempt = 0; ; attempt++) {
    if (sha !== main) throw new Error("Main moved; refuse a stale production release");
    const selected = REQUIRED.map(
      (path) =>
        runs
          .filter(
            (r) =>
              r.path === path &&
              r.event === "push" &&
              r.head_branch === "main" &&
              r.head_sha === sha,
          )
          .sort((a, b) => b.id - a.id)[0],
    );
    for (const run of selected) {
      if (run?.status === "completed" && run.conclusion !== "success")
        throw new Error(`${run.path} must PASS before production`);
    }
    if (selected.every((r) => r?.status === "completed")) return verify({ sha, main, runs });
    // A failed main run has already stopped the release above.
    if (twin) return;
    if (attempt >= attempts)
      throw new Error(
        "Exact-main CI/TC/Boardworld did not finish within the production build budget",
      );
    console.log(
      `Exact-main CI/TC/Boardworld pending; publication remains blocked (${attempt + 1}/${attempts})`,
    );
    await delay(45000);
    const [branch, workflows] = await Promise.all([
      read("branches/main"),
      read(`actions/runs?head_sha=${sha}&event=push&per_page=100`),
    ]);
    main = branch.commit.sha;
    runs = workflows.workflow_runs;
  }
}
