import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { TPM, minuteOf } from "../core/time.ts";
import { hashStr } from "../core/rng.ts";
import { createWorld } from "../sim/create.ts";
import { stepMany } from "../sim/engine.ts";
import { decodeFile, decodeSave, encodeSave, listSlots, readSlot, setAside, slotState, writeSlot, type Storage } from "../sim/save.ts";

const KEY = "tariklab.social-engine.";
/** A browser's store with room for so many signs; what it refuses is held by the page, as the page does it. */
function shelf(room = 5e6): Storage & { disk: Map<string, string>; held: Map<string, string> } {
  const disk = new Map<string, string>(),
    held = new Map<string, string>();
  return {
    disk, held,
    getItem: (k) => held.get(k) ?? disk.get(k) ?? null,
    setItem(k, v) {
      const used = [...disk].reduce((s, [a, b]) => s + (a === k ? 0 : a.length + b.length), 0);
      if (used + k.length + v.length > room) {
        held.set(k, v);
        return false;
      }
      held.delete(k);
      disk.set(k, v);
      return true;
    },
    removeItem: (k) => void (disk.delete(k), held.delete(k)),
    hold: (k, v) => void held.set(k, v),
  };
}
const life = (seed: number, name: string, hours = 3) => {
  const w = createWorld(seed, name);
  stepMany(w, hours * 60 * TPM);
  return w;
};

test("a slot says what is in it: a life, an old one, a later one, a damaged one or nothing", () => {
  const s = shelf(),
    w = life(3, "Ada"),
    text = encodeSave(w);
  assert.equal(slotState(s, "1"), "bos");
  writeSlot(s, "1", w, minuteOf(w), 1);
  assert.equal(slotState(s, "1"), "acilir");
  // cut off half way, one letter changed, not JSON at all, somebody else's JSON
  for (const bad of [text.slice(0, text.length / 2), text.replace("Ada", "Ade"), "{", "null", "42", "[]", '""', "{}", JSON.stringify({ game: "social-engine", v: 11, sum: 1 })]) {
    s.disk.set(`${KEY}1`, bad);
    assert.equal(slotState(s, "1"), "bozuk", bad.slice(0, 40));
  }
  s.disk.set(`${KEY}1`, JSON.stringify({ game: "social-engine", v: 8, sum: 0, body: "{}" }));
  assert.equal(slotState(s, "1"), "eski");
  s.disk.set(`${KEY}1`, JSON.stringify({ game: "social-engine", v: 99, sum: 0, body: "{}" }));
  assert.equal(slotState(s, "1"), "yeni");
});

test("the list of saves survives whatever is written in it, and reads a lost line from the life itself", () => {
  const s = shelf(),
    w = life(4, "Bora");
  writeSlot(s, "auto", w, minuteOf(w), 77);
  for (const line of ["null", "7", "[]", "{", "", '{"slot":"auto"}', '{"name":5,"minute":"x"}']) {
    s.disk.set(`${KEY}auto.meta`, line);
    assert.deepEqual(listSlots(s), [{ slot: "auto", name: "Bora", minute: minuteOf(w), savedAt: 0 }], line);
  }
  s.disk.delete(`${KEY}auto.meta`);
  assert.equal(listSlots(s)[0].name, "Bora");
  s.disk.set(`${KEY}auto`, "half a li");
  assert.deepEqual(listSlots(s), [{ slot: "auto", name: "", minute: 0, savedAt: 0 }], "a damaged life is listed, so that nobody wonders where it went");
});

test("when there is no room the page holds the life, says so, and never puts today's date over last week's life", () => {
  const w = life(5, "Cem"),
    one = encodeSave(w).length,
    s = shelf(one + 20000);
  assert.equal(writeSlot(s, "auto", w, minuteOf(w), 1), true);
  const old = new Map(s.disk);
  w.player.money = 777;
  assert.equal(writeSlot(s, "1", w, minuteOf(w), 2), false, "a second one does not fit");
  assert.deepEqual([...s.disk], [...old], "nothing on the disk has changed");
  assert.equal(readSlot(s, "1")!.player.money, 777, "but it can be opened while the page is there");
  s.held.clear(); // the page is closed
  assert.equal(slotState(s, "1"), "bos");
  assert.deepEqual(listSlots(s).map((q) => q.slot), ["auto"]);
  // and once there is room again it goes to the disk after all
  s.removeItem(`${KEY}auto`);
  assert.equal(writeSlot(s, "1", w, minuteOf(w), 3), true);
  assert.equal(s.held.size, 0);
});

test("a new life never writes over the last one while there is a slot to move it to", () => {
  const s = shelf(),
    old = life(6, "Derya");
  assert.equal(setAside(s), "", "nothing to move");
  writeSlot(s, "auto", old, minuteOf(old), 9);
  assert.equal(setAside(s), "1");
  assert.deepEqual(listSlots(s).map((q) => [q.slot, q.name, q.savedAt]), [["auto", "Derya", 9], ["1", "Derya", 9]]);
  assert.equal(setAside(s), "", "it is not moved twice");
  for (const slot of ["2", "3"]) writeSlot(s, slot, life(7 + Number(slot), `Kayıt ${slot}`), 500, 10);
  const next = life(11, "Emre");
  writeSlot(s, "auto", next, minuteOf(next), 11);
  assert.equal(setAside(s), null, "every slot is taken: the player is asked first");
  next.over = "Yaşlılıktan öldü.";
  writeSlot(s, "auto", next, minuteOf(next), 12);
  assert.equal(setAside(s), "", "a life that is over makes way");
  // no room for a copy: the old life stays where it is and nothing half-written is left behind
  const tight = shelf(encodeSave(old).length + 9000);
  writeSlot(tight, "auto", old, minuteOf(old), 1);
  assert.equal(setAside(tight), null);
  assert.equal(slotState(tight, "1"), "bos");
  assert.equal(slotState(tight, "auto"), "acilir");
});

test("a life goes into a file and comes out the same; a file from a stranger carries nothing but words", () => {
  const w = life(12, "Fulya", 30);
  assert.deepEqual(JSON.parse(JSON.stringify(decodeFile(`\uFEFF${encodeSave(w)}\n`))).player.stats, w.player.stats);
  const a = decodeFile(encodeSave(w)),
    b = decodeSave(encodeSave(w));
  stepMany(a, 600);
  stepMany(b, 600);
  assert.equal(a.player.x, b.player.x);
  assert.equal(a.rng, b.rng, "the life goes on exactly as it would have");
  const trap = life(13, "Gül");
  trap.player.name = '<img src=x onerror="alert(1)">';
  trap.npcs[0].title = '" onmouseover="alert(1)';
  trap.feed.push({ m: 1, text: '"Merhaba," dedi. <script>1</script>' });
  (trap.player.met as Record<string, unknown>)['"><b>'] = { n: 1, day: 0, facts: 0, small: 0, news: 0 };
  const body = JSON.stringify(trap).replace('"met":{', '"met":{"__proto__":{"n":9},'),
    safe = decodeFile(JSON.stringify({ game: "social-engine", v: 11, sum: hashStr(body), body })),
    all = JSON.stringify(safe);
  assert.ok(!/[<>`]/.test(all) && !all.includes('\\"'), "no sign in it that could begin a tag or end an attribute");
  assert.equal(safe.feed.at(-1)!.text, "“Merhaba,” dedi. ‹script›1‹/script›");
  assert.equal(({} as { n?: number }).n, undefined);
  assert.throws(() => decodeFile("x".repeat(7e6)), /büyük/);
  assert.throws(() => decodeFile("bir şiir"), /okunamadı/);
});

test("a life saved by version 10 opens, goes on, and can be put in a file", () => {
  const text = readFileSync(new URL("./fixtures/life-v10.json", import.meta.url), "utf8"),
    s = shelf();
  s.disk.set(`${KEY}auto`, text.trim());
  assert.equal(slotState(s, "auto"), "acilir");
  const w = readSlot(s, "auto")!;
  stepMany(w, 24 * 60 * TPM);
  assert.equal(decodeFile(encodeSave(w)).player.name, w.player.name);
});
