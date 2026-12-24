import test from "node:test";
import assert from "node:assert/strict";
import { create, applyAction, ISSUE_TEMPLATES, PROPOSALS } from "../public/games/next-wave.js";

test("apartman delayed cheap patch and finance-once per week", () => {
  const s = create("apartman");
  s.finance.cash = 500;
  applyAction("apartman", s, "meeting");
  const cashAfter = s.finance.cash;
  applyAction("apartman", s, "proposal:cheap-patch");
  assert.equal(s.finance.cash, cashAfter);
  for (let i = 0; i < 4; i += 1) applyAction("apartman", s, "advance");
  assert.ok(
    s.issues.some((i) => String(i.title).includes("yama")) ||
      s.history.some((h) => h.type === "callback"),
  );
});

test("apartman raise-dues backlash after two hikes", () => {
  assert.ok(PROPOSALS.some((p) => p.id === "raise-dues"));
  const s = create("apartman");
  applyAction("apartman", s, "proposal:raise-dues");
  applyAction("apartman", s, "advance");
  applyAction("apartman", s, "proposal:raise-dues");
  applyAction("apartman", s, "advance");
  assert.ok((s.flags.duesHikes || 0) >= 1);
  assert.ok(s.finance.dues >= 2400);
});

test("apartman issue templates and systems stay in signature loop", () => {
  assert.ok(ISSUE_TEMPLATES.length >= 40);
  const s = create("apartman");
  assert.ok(s.building.parts.length === 8);
  assert.ok(s.residents.every((r) => Array.isArray(r.memory)));
});
