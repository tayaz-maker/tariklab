import test from "node:test";
import assert from "node:assert/strict";
import { DAY, minuteOf } from "../core/time.ts";
import { Pix } from "../render/pix.ts";
import { createWorld } from "../sim/create.ts";
import { answer, text } from "../sim/phone.ts";
import { beginPass } from "../sim/time/pass.ts";
import { momentView } from "../sim/work/career.ts";
import { phonePage, tel } from "../ui/phone.ts";
import { passPage, runPress, type Run } from "../ui/time/time.ts";

for (const home of [false, true]) {
  test(`the invitation names the booked ${home ? "home" : "café"} before the player commits in either view`, (t) => {
    t.mock.method(Pix.prototype, "canvas", () => ({ width: 1, height: 1, toDataURL: () => "" }));
    const w = createWorld(14);
    const m = minuteOf(w), at = m + DAY + 180;
    const id = text(w, "nuri", "Yarın çay?", { kind: "davet", ref: home ? "ev" : "", n: at, opts: [{ id: "gel", label: "Olur" }], until: at });
    const pass = beginPass(w, m + DAY);
    const before = { ...tel };
    Object.assign(tel, { app: "konu", arg: "nuri" });
    const thread = phonePage(w);
    Object.assign(tel, before);
    const stop = passPage(w, { pass, how: "yarin", end: "", said: "", since: 0, stops: [{ k: "davet", m, text: "Yarın çay?", msg: id }] });
    assert.equal(w.player.phone.meets.length, 0);
    answer(w, id, "gel");
    const meet = w.player.phone.meets.at(-1)!;
    assert.equal(meet.m, at);
    const promised = `${meet.place} · yarın 10:00`;
    assert.ok(thread.includes(promised), promised);
    assert.ok(stop.includes(promised), promised);
  });
}

test("a partner's current relationship takes precedence over a high friendship score", (t) => {
  t.mock.method(Pix.prototype, "canvas", () => ({ width: 1, height: 1, toDataURL: () => "" }));
  const w = createWorld(41);
  const n = w.npcs.find((q) => q.id === "songul")!;
  n.rel.player = 90;
  const before = { ...tel };
  t.after(() => { Object.assign(tel, before); });
  Object.assign(tel, { app: "kisi", arg: n.id });
  assert.match(phonePage(w), /dost/);
  for (const [stage, label] of [[2, "sevgilin"], [3, "nişanlın"], [4, "eşin"]] as const) {
    Object.assign(w.player.love, { who: n.id, stage });
    const card = phonePage(w);
    assert.ok(card.includes(label), label);
    assert.doesNotMatch(card, /dost<\/b>/);
  }
  w.player.love.who = "other";
  assert.match(phonePage(w), /dost/);
});

test("what was answered keeps its own title while its outcome is read", (t) => {
  t.mock.method(Pix.prototype, "canvas", () => ({ width: 1, height: 1, toDataURL: () => "" }));
  const w = createWorld(41), m = minuteOf(w);
  w.player.career.at = { k: "takvim", id: "dost", m, what: "t1:riza" };
  const due = momentView(w)!,
    run: Run = { pass: beginPass(w, m + DAY), how: "yarin", end: "", said: "", since: 0, stops: [{ k: "davet", m, text: due.text, ask: true }] };
  assert.ok(passPage(w, run).includes(`<h2>${due.title}</h2>`));
  runPress(w, run, `is:${due.ways[0].id}`);
  assert.equal(momentView(w), null);
  assert.ok(run.said);
  assert.ok(passPage(w, run).includes(`<h2>${due.title}</h2>`), "not the heading of an invitation");
});
