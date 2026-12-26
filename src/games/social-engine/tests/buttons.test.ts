// Every button of every page, in a life of every kind the watcher knows (tests/watcher.ts), at two hours of a day: each is pressed once in a copy of that life,
// and something has to come of it: a word, or a world that is not the one it was. A button that can be pressed and does nothing is a promise nobody keeps.
import test from "node:test";
import assert from "node:assert/strict";
import { stepMany } from "../sim/engine.ts";
import { gorusNow } from "../sim/crime/gorus.ts";
import { decodeSave, encodeSave } from "../sim/save.ts";
import { PARENT, serviceAct, serviceView } from "../sim/services.ts";
import { SERVICES } from "../world/map.ts";
import { KINDS, setUp } from "./watcher.ts";

/** Every page there is a name for: counters in the street, and the pages that hang under others. */
const PAGES = [...new Set([...Object.keys(PARENT), ...Object.values(PARENT), ...SERVICES.map((s) => s.id)])];

test("no button on any page is dead: each of them says something or changes something, in every kind of life", () => {
  const dead = new Set<string>();
  let pressed = 0,
    pages = 0;
  for (let seed = 1; seed <= KINDS.length; seed++) for (const after of seed % 2 ? [60, 780] : [360]) {
    const { w, kind } = setUp(seed);
    stepMany(w, 20 * after);
    if (w.over) continue;
    // nobody has their hands full, and there is something in the purse
    w.convo = null;
    w.fight = null;
    w.player.career.at = null;
    w.player.money += 900;
    w.player.fin.bank += 6000;
    const text = encodeSave(w);
    for (const id of PAGES) {
      if (id === "gorus" && !gorusNow(w)) continue; // a minibus that is there on Sunday mornings only
      const v = serviceView(decodeSave(text), id);
      if (!v?.groups) continue;
      pages++;
      for (const a of v.groups.flatMap((g) => g.actions)) {
        // those that lead to another page, and the one that looks at the screen, are the interface's own (ui/app.ts)
        if (a.off || a.id.startsWith("go:") || a.id === "tuval") continue;
        const c = decodeSave(text),
          was = JSON.stringify(c),
          said = serviceAct(c, id, a.id, a.amount ? 100 : 0);
        pressed++;
        if (!said && JSON.stringify(c) === was) dead.add(`${id} · ${a.label} (${a.id}, ${kind})`);
      }
    }
  }
  assert.ok(pages > 3000 && pressed > 6000, `${pressed} presses on ${pages} pages`);
  assert.deepEqual([...dead], []);
});
