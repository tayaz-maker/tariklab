import test from "node:test";
import assert from "node:assert/strict";
import { create, applyAction, normalize } from "../public/games/next-wave.js";

const copy = (value) => JSON.parse(JSON.stringify(value));
const act = (state, action) => applyAction(state.meta.id, state, action);

function supportedMeeting() {
  const state = create("apartman");
  for (const resident of state.residents) resident.trust = resident.satisfaction = 90;
  return state;
}

for (const [issue, system] of [["i5", "su"], ["i4", "cati"]]) {
  for (const [proposal, gain] of [["cheap-patch", 5], ["durable-maintenance", 12]]) {
    test(`KAPI NÖBETİ: ${proposal} consistently targets focused ${system}, including reload callbacks`, () => {
      let state = supportedMeeting();
      const beforeParts = copy(state.building.parts);
      act(state, `focus:${issue}`);
      state = normalize("apartman", copy(state));
      act(state, `proposal:${proposal}`);
      assert.equal(state.lastMeeting.accepted, true);
      for (const part of state.building.parts) {
        const before = beforeParts.find((row) => row.id === part.id).condition;
        assert.equal(part.condition, before + (part.id === system ? gain : 0), part.id);
      }
      assert.equal(state.issues.find((row) => row.id === issue).status, "kapali");
      assert.equal(state.issues.find((row) => row.id === "i1").status, "acik");
      assert.equal(state.openCases.at(-1).system, system);
      const delayed = state.delayedEffects.find((row) => row.cause === proposal);
      assert.equal(delayed.system, system);
      const after = copy(state);
      act(state, `proposal:${proposal}`);
      assert.deepEqual(state, after, "same-week double click does not repeat the repair");
      state = normalize("apartman", copy(state));
      if (proposal === "cheap-patch") {
        assert.equal(state.flags.cheapSystem, system);
        while (state.week < delayed.dueTurn) act(state, "advance");
        assert.ok(state.issues.some((row) => row.id === `callback-${system}-${state.week}` && row.system === system));
      }
    });
  }
}

test("KAPI NÖBETİ: a missing focused issue retains the existing first-open-system fallback", () => {
  const state = supportedMeeting();
  state.flags.focusIssue = "retired-issue";
  act(state, "proposal:cheap-patch");
  assert.equal(state.flags.cheapSystem, "asansor");
  assert.equal(state.issues.find((row) => row.id === "i1").status, "kapali");
});

for (const status of [undefined, "open"]) {
  test(`KAPI NÖBETİ: ${status || "legacy unmarked"} follow-up applies once and survives repeated reloads`, () => {
    let state = supportedMeeting();
    const debtorId = state.residents.find((r) => !r.pays).id;
    state.openCases = [{ id: "test-followup", kind: "inspection", due: 2, system: "su", ...(status ? { status } : {}) }];
    const withoutCase = copy(state);
    withoutCase.openCases = [];
    act(state, "advance");
    act(withoutCase, "advance");
    assert.equal(state.openCases[0].status, "due");
    assert.equal(state.residents.find((r) => r.id === debtorId).satisfaction,
      withoutCase.residents.find((r) => r.id === debtorId).satisfaction - 6);
    let settledControl = copy(state);
    settledControl.openCases = [];
    for (let week = 0; week < 4; week += 1) {
      state = normalize("apartman", copy(state));
      settledControl = normalize("apartman", copy(settledControl));
      act(state, "advance");
      act(settledControl, "advance");
      assert.deepEqual(state.residents, settledControl.residents, "a settled follow-up must not penalize another week");
    }
  });
}

for (const status of ["due", "closed"]) {
  test(`KAPI NÖBETİ: old ${status} follow-up is consumed, not applied again on reload`, () => {
    const state = supportedMeeting();
    state.openCases = [{ id: "legacy-settled", kind: "inspection", due: 0, system: "su", status }];
    const loaded = normalize("apartman", copy(state));
    const control = copy(loaded);
    control.openCases = [];
    act(loaded, "advance");
    act(control, "advance");
    assert.deepEqual(loaded.residents, control.residents);
  });
}
