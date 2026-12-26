// The street behind the title, while everything that comes after the first screen is still on its way (scripts/social-engine/build.mjs: LATE):
// the names are there and hold nothing, as in the build. Run by late.test.ts, on its own, because what a module is can only be settled once.
import { registerHooks } from "node:module";
import { readFileSync } from "node:fs";

const src = new URL("..", import.meta.url),
  build = readFileSync(new URL("../../../../scripts/social-engine/build.mjs", import.meta.url), "utf8"),
  list = /const LATE = \[([^\]]*)\]/.exec(build);
if (!list) throw new Error("the build no longer says what comes later");
const LATE = new Set([...list[1].matchAll(/"([^"]+)"/g)].map((m) => m[1]));
let held = 0;
registerHooks({
  load(url, context, next) {
    if (!url.startsWith(src.href) || !LATE.has(url.slice(src.href.length))) return next(url, context);
    held++;
    const text = readFileSync(new URL(url), "utf8"),
      names = [
        ...[...text.matchAll(/^export (?:const|let|function|class) (\w+)/gm)].map((m) => m[1]),
        ...[...text.matchAll(/^export \{([^}]*)\}/gm)].flatMap((m) => m[1].split(",").map((q) => q.trim()).filter((q) => q && !q.startsWith("type ")).map((q) => q.split(/\s+as\s+/).pop())),
      ];
    return { format: "module", shortCircuit: true, source: `import { late } from ${JSON.stringify(new URL("core/late.ts", src).href)};\nexport let ${names.join(", ")};\nlate(new Promise(() => {}));` };
  },
});
const { createWorld } = await import(new URL("sim/create.ts", src).href),
  { step } = await import(new URL("sim/engine.ts", src).href),
  { allHere } = await import(new URL("core/late.ts", src).href);
if (allHere() || held < 20) throw new Error(`only ${held} pieces were held back`);
for (let seed = 1; seed <= 3; seed++) {
  const w = createWorld(seed * 7919, "Ada", undefined, true, {});
  for (let i = 0; i < 2 * 1440 * 20; i++) step(w);
}

// No delayed life module has arrived. The title must still know whose save it is and whether that life has ended.
const { store, openable } = await import(new URL("ui/keep.ts", src).href),
  key = "tariklab.social-engine.";
store.hold(key + "auto", readFileSync(new URL("tests/fixtures/life-v9.json", src), "utf8").trim());
if (openable()[0]?.name !== "Derya") throw new Error("a save with no index disappeared from the title");
store.hold(key + "bitti", JSON.stringify([{ seed: 909, gen: 0, m: 15000 }]));
if (openable().length) throw new Error("a sealed life was offered on the title");
console.log(`held ${held}: three streets, two days each`);
