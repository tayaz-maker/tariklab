/**
 * Deletes branches whose work is kept elsewhere. The owner starts it by hand (.github/workflows/old-branches.yml);
 * nothing else runs it. --list only shows them. --raw-pictures also lets the raw FETRET pictures go (1.2 GB of the 1.6 GB
 * of a full clone); they pass the same questions, so each has to be the exact head of its own closed pull request.
 *
 * A branch goes when all of this holds:
 * - its tip is part of main, or is exactly the head of a closed or merged pull request (GitHub keeps that commit for ever);
 * - no open pull request comes from it or goes into it;
 * - nothing happened on it for a day;
 * - it is not main, not protected, and not under archive/ or assets/ (packages and original pictures).
 */
import { appendFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

export const QUIET_DAYS = 1;
const KEPT = /^(?:main|archive\/.+|assets\/.+)$/;
const RAW_PICTURES = /^assets\/fetret-gorseller(?:-\d+)?$/;

/** Why a branch stays, or null when it may go. `inMain` tells whether the tip is already part of main. */
export function reasonToKeep(branch, pulls, { inMain, tipDate, now, rawPictures = false }) {
  if (KEPT.test(branch.name) && !(rawPictures && RAW_PICTURES.test(branch.name))) return "kept on purpose";
  if (branch.protected) return "protected";
  if (pulls.some((pull) => pull.state === "open" && (pull.head === branch.name || pull.base === branch.name))) return "open pull request";
  const own = pulls.filter((pull) => pull.head === branch.name);
  if (!inMain && !own.some((pull) => pull.sha === branch.sha)) return "work that is nowhere else";
  const last = Math.max(Date.parse(tipDate), ...own.map((pull) => Date.parse(pull.closedAt)));
  if (!Number.isFinite(last) || now - last < QUIET_DAYS * 86400000) return "still warm";
  return null;
}

/**
 * Whether a tip is part of main. A few old branches began from a history of their own; GitHub answers 404 for those
 * ("No common ancestor"), and such a branch is simply not part of main. Any other trouble is still an error.
 */
export async function partOfMain(sha, api) {
  try {
    return (await api(`compare/main...${sha}?per_page=1`)).ahead_by === 0;
  } catch (error) {
    if (error.status === 404 && /No common ancestor/.test(error.message)) return false;
    throw error;
  }
}

async function main() {
  const repo = process.env.GITHUB_REPOSITORY, onlyList = process.argv.includes("--list"), rawPictures = process.argv.includes("--raw-pictures");
  const api = async (path, init) => {
    const answer = await fetch(`https://api.github.com/repos/${repo}/${path}`, {
      ...init,
      headers: { authorization: `Bearer ${process.env.GITHUB_TOKEN}`, accept: "application/vnd.github+json", "x-github-api-version": "2022-11-28" },
    });
    if (!answer.ok) throw Object.assign(new Error(`${path}: ${answer.status} ${await answer.text()}`), { status: answer.status });
    return answer.status === 204 ? null : answer.json();
  };
  const all = async (path) => {
    const rows = [];
    for (let page = 1; ; page++) {
      const some = await api(`${path}${path.includes("?") ? "&" : "?"}per_page=100&page=${page}`);
      rows.push(...some);
      if (some.length < 100) return rows;
    }
  };
  const pulls = (await all("pulls?state=all")).map((pull) => ({
    state: pull.state, base: pull.base.ref, sha: pull.head.sha, closedAt: pull.closed_at,
    head: pull.head.repo?.full_name === repo ? pull.head.ref : null,
  }));
  const gone = [], kept = [];
  for (const row of await all("branches")) {
    const branch = { name: row.name, sha: row.commit.sha, protected: row.protected };
    const inMain = !KEPT.test(branch.name) && (await partOfMain(branch.sha, api));
    const tip = await api(`commits/${branch.sha}`);
    const reason = reasonToKeep(branch, pulls, { inMain, tipDate: tip.commit.committer.date, now: Date.now(), rawPictures });
    if (reason) { kept.push([branch.name, reason]); continue; }
    if (!onlyList) {
      await api(`git/refs/heads/${branch.name.split("/").map(encodeURIComponent).join("/")}`, { method: "DELETE" });
      await new Promise((done) => setTimeout(done, 800));
    }
    gone.push([branch.name, branch.sha]);
    console.log(`${onlyList ? "would delete" : "deleted"} ${branch.name} ${branch.sha}`);
  }
  const lines = [
    `# ${onlyList ? "Silinebilecek" : "Silinen"} dal: ${gone.length}`, "",
    "Hepsinin işi `main` dalında ya da kapanmış PR'ında duruyor. Birini geri istersen PR sayfasındaki **Restore branch** düğmesi yeter.", "",
    ...gone.map(([name, sha]) => `- \`${name}\` (${sha.slice(0, 8)})`), "",
    `# Kalan dal: ${kept.length}`, "", ...kept.map(([name, reason]) => `- \`${name}\`: ${reason}`), "",
  ];
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, lines.join("\n"));
  console.log(`${gone.length} ${onlyList ? "could go" : "deleted"}, ${kept.length} kept`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
