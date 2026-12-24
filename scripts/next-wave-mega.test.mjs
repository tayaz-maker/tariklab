import test from "node:test";
import assert from "node:assert/strict";
import { create, applyAction, defs, SYSTEMS, MEETINGS, ISSUE_TEMPLATES } from "../public/games/next-wave.js";

test("apartman systems meetings residents issues scale", () => {
  const s = create("apartman");
  assert.equal(s.building.parts.length, 8);
  assert.ok(s.residents.length >= 12);
  assert.ok(s.residents.every((r) => r.name && !r.name.startsWith("Kat Sakini")));
  assert.ok(ISSUE_TEMPLATES.length >= 30);
  assert.ok(MEETINGS.length >= 6);
  assert.ok(SYSTEMS.length >= 8);
  applyAction("apartman", s, "meeting");
  assert.equal(s.flags.meeting, true);
  assert.ok(s.history.some((h) => h.type === "meeting"));
  const cash = s.finance.cash;
  applyAction("apartman", s, "advance");
  applyAction("apartman", s, "advance");
  applyAction("apartman", s, "advance");
  assert.ok(s.week >= 4);
  assert.notEqual(s.finance.cash, cash);
});

test("apartman cheap patch delayed callback", () => {
  const s = create("apartman");
  s.finance.cash = 500;
  applyAction("apartman", s, "meeting");
  applyAction("apartman", s, "proposal:cheap-patch");
  for (let i = 0; i < 4; i += 1) applyAction("apartman", s, "advance");
  assert.ok(s.issues.some((i) => String(i.title).includes("yama")) || s.history.some((h) => h.type === "callback"));
});

test("the shared engine keeps one game and its save name", () => {
  assert.deepEqual(Object.keys(defs), ["apartman"]);
  const a = create("apartman");
  assert.ok(a.residents && a.building);
});
