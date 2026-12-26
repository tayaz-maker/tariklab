import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { QUIET_DAYS, reasonToKeep, partOfMain } from "./old-branches.mjs";

const now = Date.parse("2026-12-24T12:00:00Z"), old = "2026-12-01T00:00:00Z", fresh = "2026-12-23T18:00:00Z";
const branch = (name, sha = "aaa", more = {}) => ({ name, sha, protected: false, ...more });
const pull = (head, state, more = {}) => ({ head, state, base: "main", sha: "aaa", closedAt: state === "open" ? null : old, ...more });
const ask = (one, pulls, more = {}) => reasonToKeep(one, pulls, { inMain: false, tipDate: old, now, ...more });

test("a branch goes only when its work is kept elsewhere", () => {
  assert.equal(ask(branch("done"), [pull("done", "closed")]), null, "tip is the head of a closed pull request");
  assert.equal(ask(branch("in-main"), [], { inMain: true }), null, "tip is part of main");
  assert.equal(ask(branch("never-shown"), []), "work that is nowhere else");
  assert.equal(ask(branch("moved-on", "bbb"), [pull("moved-on", "closed")]), "work that is nowhere else", "commits after the pull request closed");
  assert.equal(ask(branch("mine"), [pull("somebody-elses", "closed")]), "work that is nowhere else");
});

test("main, packages, original pictures and protected branches never go", () => {
  for (const name of ["main", "archive/closed-game-packages", "archive/legacy-games-b-pre-retirement-20261022", "assets/fetret-gorseller-9"])
    assert.equal(ask(branch(name), [pull(name, "closed")], { inMain: true }), "kept on purpose", name);
  assert.equal(ask(branch("rules", "aaa", { protected: true }), [pull("rules", "closed")]), "protected");
  assert.equal(ask(branch("main-menu"), [pull("main-menu", "closed")]), null, "only the exact name is main");
});

test("the raw FETRET pictures go only when asked for, and only with a pull request that keeps them", () => {
  const raw = { rawPictures: true };
  for (const name of ["assets/fetret-gorseller", "assets/fetret-gorseller-12"]) {
    assert.equal(ask(branch(name), [pull(name, "closed")]), "kept on purpose", "not by itself");
    assert.equal(ask(branch(name), [pull(name, "closed")], raw), null);
    assert.equal(ask(branch(name), [], raw), "work that is nowhere else");
    assert.equal(ask(branch(name, "bbb"), [pull(name, "closed")], raw), "work that is nowhere else");
    assert.equal(ask(branch(name), [pull(name, "open")], raw), "open pull request");
  }
  for (const name of ["main", "archive/closed-game-packages", "assets/kapak-gravurleri", "assets/fetret-gorseller-x"])
    assert.equal(ask(branch(name), [pull(name, "closed")], { inMain: true, ...raw }), "kept on purpose", name);
  const flow = readFileSync(".github/workflows/old-branches.yml", "utf8");
  assert.match(flow, /raw_pictures:\n[^\n]+\n {8}type: boolean\n {8}default: false\n/, "off unless the owner ticks it");
});

test("open and recent work stays", () => {
  assert.equal(ask(branch("open"), [pull("open", "closed"), pull("open", "open")]), "open pull request");
  assert.equal(ask(branch("ground"), [pull("ground", "closed"), pull("on-top", "open", { base: "ground" })]), "open pull request", "another pull request goes into it");
  assert.equal(ask(branch("today"), [pull("today", "closed", { closedAt: fresh })]), "still warm");
  assert.equal(ask(branch("today"), [], { inMain: true, tipDate: fresh }), "still warm");
  assert.equal(ask(branch("odd"), [pull("odd", "closed")], { tipDate: "?" }), "still warm", "an unreadable date never deletes");
  assert.equal(QUIET_DAYS, 1);
});

test("only a person can start it", () => {
  const flow = readFileSync(".github/workflows/old-branches.yml", "utf8");
  assert.match(flow, /^"on":\n {2}workflow_dispatch:/m);
  assert.doesNotMatch(flow, /^ {2}(?:push|pull_request|pull_request_target|schedule|workflow_run|repository_dispatch|issue_comment)\b/m);
  assert.match(flow, /permissions:\n {2}contents: write\n {2}pull-requests: read\n/);
});

test("a branch with a history of its own is not part of main, and does not stop the tidying", async () => {
  const says = (status, text) => async () => { throw Object.assign(new Error(`compare: ${status} ${text}`), { status }); };
  assert.equal(await partOfMain("a", async () => ({ ahead_by: 0 })), true);
  assert.equal(await partOfMain("a", async () => ({ ahead_by: 3 })), false);
  assert.equal(await partOfMain("a", says(404, "No common ancestor between main and a.")), false);
  await assert.rejects(partOfMain("a", says(404, "Not Found")));
  await assert.rejects(partOfMain("a", says(500, "Server Error")));
});
