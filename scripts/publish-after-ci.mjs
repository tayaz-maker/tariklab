// Starts a production build after the main checks pass, if Workers Builds gave up waiting for them.
import assert from "node:assert/strict";
import { setTimeout as delay } from "node:timers/promises";
import { pathToFileURL } from "node:url";
import { requireRelease } from "./cloudflare-deploy.mjs";

/** "skip: reason", "wait" (a build of this SHA still runs) or "trigger". */
export function decide({ sha, main, runs, builds }) {
  if (sha !== main) return "skip: main moved, its own checks will publish it";
  try {
    requireRelease({ sha, main, runs });
  } catch (error) {
    return `skip: ${error.message.split("\n")[0]}`;
  }
  const build = builds
    .filter((b) => b.name === "Workers Builds: tariklab")
    .sort((a, b) => b.id - a.id)[0];
  if (build?.conclusion === "success") return "skip: already published";
  if (build && build.status !== "completed") return "wait";
  return "trigger";
}

async function publish() {
  const sha = process.env.RELEASE_SHA;
  const hook = process.env.CLOUDFLARE_DEPLOY_HOOK?.trim();
  assert.match(sha ?? "", /^[a-f0-9]{40}$/, "A full release SHA is required");
  if (!hook) {
    console.log("::warning::CLOUDFLARE_DEPLOY_HOOK is not set; nothing was triggered");
    return;
  }
  assert.ok(hook.startsWith("https://api.cloudflare.com/"), "Unexpected deploy hook host");
  const read = async (path) => {
    const response = await fetch(`https://api.github.com/repos/tayaz-maker/tariklab/${path}`, {
      headers: {
        Accept: "application/vnd.github+json",
        Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
      },
    });
    assert.equal(response.status, 200, `GitHub HTTP ${response.status} for ${path}`);
    return response.json();
  };
  for (let attempt = 0; attempt < 16; attempt++) {
    const [main, runs, checks] = await Promise.all([
      read("branches/main"),
      read(`actions/runs?head_sha=${sha}&event=push&per_page=100`),
      read(
        `commits/${sha}/check-runs?per_page=100&check_name=${encodeURIComponent("Workers Builds: tariklab")}`,
      ),
    ]);
    const answer = decide({
      sha,
      main: main.commit.sha,
      runs: runs.workflow_runs,
      builds: checks.check_runs,
    });
    console.log(answer);
    if (answer.startsWith("skip")) return;
    if (answer === "trigger") {
      // The URL is a secret: never print it or the error that could contain it.
      const status = await fetch(hook, { method: "POST" }).then(
        (r) => r.status,
        () => 0,
      );
      assert.ok(status >= 200 && status < 300, `Deploy hook answered HTTP ${status}`);
      console.log(`Production build started for ${sha}`);
      return;
    }
    await delay(30000);
  }
  throw new Error("The running production build did not finish in time");
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await publish();
