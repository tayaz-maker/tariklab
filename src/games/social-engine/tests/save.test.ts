import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DAY, TPM, minuteOf } from "../core/time.ts";
import { at, level } from "../core/prices.ts";
import { hashStr } from "../core/rng.ts";
import { createWorld } from "../sim/create.ts";
import { stepMany } from "../sim/engine.ts";
import { blockAt } from "../world/map.ts";
import { KINDS, setUp } from "./watcher.ts";
import { seal, store, titleSaves, trackSave } from "../ui/keep.ts";
import { decodeFile, decodeSave, encodeSave, listSlots, readSlot, setAside, slotState, writeSlot, type Storage } from "../sim/save.ts";

const KEY = "tariklab.social-engine.";
/** A browser's store with room for so many signs; what it refuses is held by the page, as the page does it. */
function shelf(room = 5e6): Storage & { disk: Map<string, string>; held: Map<string, string> } {
  const disk = new Map<string, string>(),
    held = new Map<string, string>();
  return {
    disk, held,
    isHeld: (k) => held.has(k),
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

const fixture = (v: number): string => readFileSync(new URL(`./fixtures/life-v${v}.json`, import.meta.url), "utf8").trim();

test("a legacy life survives a missing index, quota refusal and a collision with a newer life", () => {
  const key = "tariklab.social-engine-next.auto",
    original = fixture(9),
    recorded = JSON.stringify({ slot: "auto", minute: 13680, name: "Derya", savedAt: 712 });
  for (const full of [false, true]) for (const meta of [false, true]) {
    const s = shelf(full ? 0 : 5e6);
    s.disk.set(key, original);
    if (meta) s.disk.set(key + ".meta", recorded);
    for (let opening = 0; opening < 2; opening++) {
      const list = listSlots(s);
      assert.equal(list[0]?.name, "Derya");
      assert.equal(list[0]?.savedAt, meta ? 712 : 0);
      assert.equal(readSlot(s, "auto")!.seed, 909);
      s.held.clear(); // close the page
      assert.equal(s.disk.get(key), original);
      if (full) assert.equal(s.disk.has(KEY + "auto"), false);
    }
  }
  const s = shelf();
  s.disk.set(key, original);
  s.disk.set(KEY + "auto", fixture(11));
  assert.equal(listSlots(s)[0].name, "Defne");
  assert.equal(s.disk.get(key), original);
});

test("a checksum alone does not make a foreign or incomplete slot loadable", () => {
  const s = shelf(),
    q = JSON.parse(fixture(11));
  for (const text of [JSON.stringify({ ...q, game: "foreign" }), ...["{", "null", "{}"].map((body) => JSON.stringify({ ...q, body, sum: hashStr(body) }))]) {
    s.disk.set(KEY + "auto", text);
    assert.equal(slotState(s, "auto"), "bozuk");
    assert.throws(() => readSlot(s, "auto"), /kayıt/i);
    assert.equal(setAside(s), null);
  }
  s.disk.set(KEY + "auto", JSON.stringify({ ...q, game: "social-engine-next" }));
  assert.equal(slotState(s, "auto"), "acilir");
});

test("a manual copy kept only in memory cannot stand in for a backup on disk", () => {
  const old = fixture(10),
    s = shelf(old.length + 500);
  s.disk.set(KEY + "auto", old);
  s.hold!(KEY + "1", old);
  assert.equal(setAside(s), null);
  assert.equal(s.disk.get(KEY + "auto"), old);
  assert.equal(s.disk.has(KEY + "1"), false);
});

test("versions 9, 10 and 11 can be saved mid-hour and resume byte for byte", () => {
  for (const v of [9, 10, 11]) {
    const w = decodeSave(fixture(v));
    stepMany(w, 30 * TPM + 3);
    const resumed = decodeSave(encodeSave(w));
    stepMany(w, 60 * TPM);
    stepMany(resumed, 60 * TPM);
    assert.ok(encodeSave(w) === encodeSave(resumed), `version ${v}`);
  }
});

test("each watcher life resumes mid-step with the same floor, neighbours and decisions", () => {
  for (let i = 0; i < KINDS.length; i++) {
    const { w, kind } = setUp(KINDS.length + i);
    stepMany(w, 13 * TPM + 7);
    const copy = decodeSave(encodeSave(w)),
      floor = () => w.player.house.items.map(({ x, y }) => blockAt(x, y));
    stepMany(w, 7 * TPM);
    const before = floor();
    stepMany(copy, 7 * TPM);
    assert.deepEqual(floor(), before, kind);
    assert.ok(encodeSave(w) === encodeSave(copy), kind);
  }
});

test("the last copy must be on disk in full before an automatic slot is reused", () => {
  const text = fixture(11);
  for (const copy of ["", text.slice(0, 200)]) {
    const s = shelf();
    s.disk.set(KEY + "auto", text);
    s.setItem = (k) => {
      if (copy) s.disk.set(k, copy);
      return true;
    };
    assert.equal(setAside(s), null);
    assert.equal(s.disk.get(KEY + "auto"), text);
  }
});

test("an old index cannot label a replacement save after the new index was refused", () => {
  const s = shelf(),
    write = s.setItem;
  s.disk.set(KEY + "auto.meta", JSON.stringify({ name: "Eski", minute: 432, savedAt: 943 }));
  s.setItem = (k, v) => {
    if (!k.endsWith(".meta")) return write(k, v);
    s.hold!(k, v);
    return false;
  };
  const w = life(92, "Yeni");
  assert.equal(writeSlot(s, "auto", w, minuteOf(w), 1000), true);
  s.held.clear();
  assert.deepEqual(listSlots(s), [{ slot: "auto", name: "Yeni", minute: minuteOf(w), savedAt: 0 }]);
});

test("even before an autosave attempt a stale tab cannot seal a newer life", () => {
  const s = shelf(),
    was = Object.getOwnPropertyDescriptor(globalThis, "localStorage"),
    w = life(92, "Yağmur");
  Object.defineProperty(globalThis, "localStorage", { configurable: true, value: s });
  try {
    writeSlot(s, "auto", w, minuteOf(w), 200);
    trackSave();
    store.hold!(KEY + "auto", encodeSave(w)); // local quota failed before the other tab saved
    stepMany(w, 4 * TPM);
    writeSlot(s, "auto", w, minuteOf(w), 300);
    seal(w);
    assert.equal(s.getItem(KEY + "bitti"), null);
    assert.equal(readSlot(store, "auto")!.tick, w.tick, "the held copy cannot hide the other tab's newer save");
    trackSave();
    seal(w);
    assert.ok(s.getItem(KEY + "bitti"));
  } finally {
    if (was) Object.defineProperty(globalThis, "localStorage", was);
    else Reflect.deleteProperty(globalThis, "localStorage");
  }
});

test("browsing older lives never switches the current year's prices", () => {
  const s = shelf();
  s.disk.set(KEY + "1", fixture(10));
  at(2400 * DAY);
  const before = level();
  assert.ok(before > 1);
  assert.equal(listSlots(s)[0].name, "Eski Hayat");
  assert.equal(level(), before);
});

test("one read per life gives the title its list and warnings; another tab's changes show on the next look", () => {
  const s = shelf(),
    was = Object.getOwnPropertyDescriptor(globalThis, "localStorage"),
    reads: string[] = [],
    next = fixture(11),
    old = fixture(9);
  s.disk.set(KEY + "auto", old);
  s.disk.set("tariklab.social-engine-next.auto", next);
  s.disk.set(KEY + "1", fixture(10));
  s.disk.set(KEY + "2", next);
  s.disk.set(KEY + "2.meta", JSON.stringify({ name: "Başka", minute: 0, savedAt: 999 }));
  s.disk.set(KEY + "3", next.slice(0, -1));
  s.disk.set(KEY + "bitti", JSON.stringify([{ seed: 909, gen: 0, m: 15000 }]));
  const getItem = (k: string): string | null => {
    if (["auto", "1", "2", "3"].some((slot) => KEY + slot === k)) reads.push(k.slice(KEY.length));
    return s.getItem(k);
  };
  Object.defineProperty(globalThis, "localStorage", { configurable: true, value: { getItem } });
  try {
    const first = titleSaves();
    assert.deepEqual(reads, ["auto", "1", "2", "3"]);
    assert.deepEqual(first.ok.map((q) => [q.name, q.savedAt]), [["Eski Hayat", 0], ["Defne", 0]]);
    assert.deepEqual(first.torn.map((q) => q.slot), ["3"]);
    assert.equal(first.old, 1);
    reads.length = 0;
    s.disk.set(KEY + "auto", next);
    s.disk.delete(KEY + "bitti");
    s.disk.set(KEY + "3", old);
    s.disk.set(KEY + "3.meta", JSON.stringify({ name: "Derya", minute: 13680, savedAt: 42 }));
    const second = titleSaves();
    assert.deepEqual(reads, ["auto", "1", "2", "3"]);
    assert.deepEqual(second.ok.map((q) => q.name), ["Derya", "Defne", "Eski Hayat", "Defne"]);
    assert.deepEqual([second.old, second.torn.length], [0, 0]);
  } finally {
    if (was) Object.defineProperty(globalThis, "localStorage", was);
    else Reflect.deleteProperty(globalThis, "localStorage");
  }
});
