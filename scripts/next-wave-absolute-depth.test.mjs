import test from "node:test";
import assert from "node:assert/strict";
import { create, applyAction, RESIDENTS, ISSUE_TEMPLATES, MEETINGS } from "../public/games/next-wave.js";

test("apartman resident politics scale", () => {
  assert.ok(RESIDENTS.length >= 16);
  assert.ok(ISSUE_TEMPLATES.length >= 40);
  assert.ok(MEETINGS.length >= 6);
  const s = create("apartman");
  applyAction("apartman", s, "meeting");
  assert.ok(s.lastMeeting.yes + s.lastMeeting.no === s.residents.length);
});
