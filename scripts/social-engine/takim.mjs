// The game's own test files, every one of them once, as many at a time as there are cores and the longest first: started last, a file of five minutes
// keeps three cores waiting for it. Each file runs in a process of its own, as under `node --test`.
//   node scripts/social-engine/takim.mjs            all of them; the exit code is 1 if a test failed, was skipped or never ran
//   node scripts/social-engine/takim.mjs heir save  those two
import { spawn } from "node:child_process";
import { readdirSync } from "node:fs";
import { availableParallelism } from "node:os";

const dir = "src/games/social-engine/tests",
  all = readdirSync(dir).filter((f) => f.endsWith(".test.ts")).sort(),
  only = process.argv.slice(2),
  files = only.length ? all.filter((f) => only.includes(f.replace(".test.ts", ""))) : all;
if (only.length !== 0 && files.length !== only.length) throw new Error(`no such test: ${only.filter((f) => !all.includes(`${f}.test.ts`)).join(", ")}`);
/** Seconds on one core, for those that take more than ten. It only decides who goes first; what is not here goes last. */
const UZUN = { heir: 330, school: 280, family: 170, fate: 150, shop: 130, career: 110, estate: 90, years: 90, vefa: 60, time: 60, sim: 50, el: 48, crew: 42, gossip: 40, mekan: 36, semtler: 35, crime: 30, balance: 28, buttons: 26, tasinma: 25, mood: 25, hal: 24, prices: 20, legend: 17, gezi: 16, gecis: 15, winter: 15, habit: 14, story: 13, comers: 12 },
  long = (f) => UZUN[f.replace(".test.ts", "")] ?? 0,
  queue = [...files].sort((a, b) => long(b) - long(a) || (a < b ? -1 : 1)),
  took = [],
  bad = [];
let passed = 0;
async function hand() {
  for (let f = queue.shift(); f; f = queue.shift()) {
    const from = Date.now(),
      env = { ...process.env };
    delete env.NODE_TEST_CONTEXT;
    const child = spawn(process.execPath, ["--experimental-strip-types", "--no-warnings", "--test-reporter=tap", `${dir}/${f}`], { env, stdio: ["ignore", "pipe", "pipe"] });
    let said = "";
    child.stdout.on("data", (d) => (said += d));
    child.stderr.on("data", (d) => (said += d));
    const code = await new Promise((ok) => child.on("close", ok)),
      n = (key) => Number(said.match(new RegExp(`^# ${key} (\\d+)$`, "m"))?.[1] ?? -1);
    passed += Math.max(0, n("pass"));
    took.push([f, Math.round((Date.now() - from) / 1000)]);
    if (code !== 0 || n("pass") < 1 || n("fail") || n("skipped") || n("todo") || n("cancelled")) {
      bad.push(f);
      console.log(`FAILED ${f} (exit ${code})\n${said.slice(-6000)}\n`);
    }
  }
}
const from = Date.now();
await Promise.all(Array.from({ length: Math.max(1, availableParallelism()) }, hand));
took.sort((a, b) => b[1] - a[1]);
console.log(`${took.length}/${files.length} files, ${passed} tests passed, ${bad.length} files failed, ${Math.round((Date.now() - from) / 1000)} s on ${availableParallelism()} cores (${took.reduce((s, q) => s + q[1], 0)} s of work)`);
console.log(`longest: ${took.slice(0, 24).map(([f, s]) => `${f.replace(".test.ts", "")} ${s}`).join(", ")}`);
if (bad.length || took.length !== files.length || !files.length) {
  console.log(`failed: ${bad.join(", ")}`);
  process.exit(1);
}
