// Before a refactor, run: node --experimental-strip-types scripts/social-engine/replay.mjs write /tmp/first
// Afterwards use 'check' and the same directory. Compare the real save bytes, including the order of fields and the RNG.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { DAY } from "../../src/games/social-engine/core/time.ts";
import { encodeSave } from "../../src/games/social-engine/sim/save.ts";
import { EXTRA, Life, PATHS, live } from "../../src/games/social-engine/tests/lives.ts";

const [mode, dir] = process.argv.slice(2);
assert.ok(dir && (mode === "write" || mode === "check"), "expected write|check <directory>");
if (mode === "write") mkdirSync(dir);
const paths = [...PATHS, ...EXTRA], digest = createHash("sha256");
let count = 0;

function compare(life, day) {
  const file = join(dir, `${life.res.seed}-${life.path}-${day}.json`);
  const data = Buffer.from(encodeSave(life.w));
  if (mode === "write") writeFileSync(file, data, { flag: "wx" });
  else {
    const ref = readFileSync(file);
    if (!ref.equals(data)) {
      const at = data.findIndex((v, i) => ref[i] !== v);
      assert.fail(`${file} differs at byte ${at < 0 ? data.length : at}`);
    }
  }
  digest.update(data);
  count++;
}

// Keep the same clock and decision methods for all eleven paths. Observe each day after the bot has answered.
const minute = Life.prototype.minute;
let day;
Life.prototype.minute = function () {
  minute.call(this);
  if (day < 30 && this.m >= this.start + (day + 1) * DAY) compare(this, ++day);
};
try {
  for (let seed = 1; seed <= 20; seed++) {
    day = 0;
    const { l, res } = live(paths[(seed - 1) % paths.length], seed, 30);
    assert.equal(res.over, null, `seed ${seed}`);
    assert.equal(day, 30, `seed ${seed}`);
    compare(l, "end");
  }
} finally {
  Life.prototype.minute = minute;
}
assert.equal(count, 620);
console.log(mode, count, digest.digest("hex"));
