// Browser acceptance for SOCIAL ENGINE: an automated player that uses the real page, with real key presses, real taps and real clicks on the conversation
// buttons, and fails on any console error. Start scripts/social-engine/serve.mjs first.
//   node scripts/social-engine/bot.mjs                 every check, one after another
//   SE_PART=2/5 node scripts/social-engine/bot.mjs     the third fifth of them (denetimler.mjs shares them out)
//   SE_ONLY=hal,yol node scripts/social-engine/bot.mjs those two
// A check that fails does not keep the others of its part from being played: one run says everything that is wrong. The exit code is 1 if any did.
import { chromium } from "playwright";
import { mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DENETIMLER, payim } from "./denetimler.mjs";
import { found } from "./phone.mjs";

const base = process.env.SE_URL || "http://127.0.0.1:8098/games/social-engine/index.html",
  out = process.env.SE_OUT || join(tmpdir(), "social-engine-bot"),
  only = process.env.SE_ONLY?.split(","),
  mine = only ? DENETIMLER.filter(([id]) => only.includes(id)) : payim();
if (only && mine.length !== only.length) throw new Error(`SE_ONLY: ${only.filter((id) => !mine.some(([q]) => q === id)).join(", ")} is no check`);
mkdirSync(out, { recursive: true });
const report = { startedAt: new Date().toISOString(), part: process.env.SE_PART ?? "all", viewports: [], conversations: [], venues: [], checks: {}, seconds: {}, errors: [], failures: [] };
const exe = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
const browser = await chromium.launch({ headless: true, ...(exe ? { executablePath: exe } : {}) });
try {
  for (const [id, , play] of mine) {
    const from = Date.now();
    let bad = "";
    try {
      const said = await play(browser, base, out, report);
      if (said !== undefined) report.checks[id] = said;
      // what a check has found and only written down fails the run like anything else
      const wrong = found({ [id]: said });
      if (wrong.length) bad = `lies over, runs out of or says what it should not: ${wrong.join(" | ")}`.slice(0, 1500);
    } catch (err) {
      bad = String(err.stack || err).replace(/data:[^"\s]{200,}/g, "data:…").slice(0, 1500);
    }
    report.seconds[id] = Math.round((Date.now() - from) / 1000);
    if (bad) {
      // whose lives were open when it happened: SE_SEED=<one of them> lives it again
      const seeds = (await Promise.all(browser.contexts().flatMap((c) => c.pages()).map((q) => q.evaluate(() => window.__se?.world?.()?.seed ?? null).catch(() => null)))).filter(Boolean);
      report.failures.push({ id, bad, seeds });
    }
    console.log(`${id.padEnd(14)} ${String(report.seconds[id]).padStart(4)} s  ${bad ? `FAILED ${bad}` : "ok"}`);
    for (const left of browser.contexts()) await left.close(); // a check that failed leaves its page running
  }
} finally {
  await browser.close();
  report.ok = mine.length > 0 && !report.failures.length && Object.keys(report.seconds).length === mine.length;
  writeFileSync(join(out, "results.json"), JSON.stringify(report, null, 2));
  console.log(JSON.stringify({ ok: report.ok, part: report.part, played: mine.map(([id]) => id), seconds: Object.values(report.seconds).reduce((a, b) => a + b, 0), failures: report.failures }, null, 1));
  if (!report.ok) process.exitCode = 1;
}
