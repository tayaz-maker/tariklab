import test from "node:test";
import assert from "node:assert/strict";
import { faceLook, portrait, type Mood } from "../render/folk.ts";
import { PEOPLE } from "../world/people.ts";
import { SEMTLER, semtiGetir, semtOf } from "../world/areas/index.ts";

test("no two residents share a face, even with the background and clothes cropped away", async () => {
  const seen = new Map<string, string>();
  for (const s of SEMTLER) {
    await semtiGetir(s.id);
    for (const p of semtOf(s.id)?.kisiler ?? PEOPLE) {
      const look = { ...p.look };
      const head = portrait(faceLook(p.id, p.look));
      const key = Array.from({ length: 16 }, (_, y) => head.d.subarray((y + 10) * head.w + 10, (y + 10) * head.w + 26).join(",")).join(",");
      assert.ok(!seen.has(key), `${seen.get(key)} and ${p.id} have the same face`);
      seen.set(key, p.id);
      assert.deepEqual(p.look, look, "drawing a face never edits the saved appearance");
    }
  }
});

test("expressions differ on a familiar face, which stays the same when visited again", () => {
  const p = PEOPLE[0], who = faceLook(p.id, p.look);
  const moods: Mood[] = ["calm", "glad", "sad", "cross", "startled"];
  const images = moods.map((m) => portrait(who, m).d.join(","));
  assert.equal(new Set(images).size, moods.length);
  assert.equal(portrait(faceLook(p.id, p.look)).d.join(","), images[0]);
});
