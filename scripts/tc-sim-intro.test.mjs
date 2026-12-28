import assert from "node:assert/strict";
import { getEventListeners } from "node:events";
import test from "node:test";
import { acilisBagla, acilisDurdur } from "../public/games/tc-sim/ekran/acilis.js";
import { createNewGame } from "../public/games/tc-sim/js/state.js";

test("only the current TC SIM opening screen handles resize, and it stops when play begins", (t) => {
  const win = new EventTarget();
  globalThis.window = win;
  globalThis.matchMedia = () => ({ matches: false });
  t.after(() => {
    acilisDurdur();
    delete globalThis.window;
    delete globalThis.matchMedia;
  });

  const life = createNewGame({ seed: 7 });
  const sizes = [];
  for (let slot = 0; slot < 3; slot++) {
    const box = {
      isConnected: true,
      style: { setProperty() {} },
      getBoundingClientRect() {
        sizes.push(slot);
        return { width: 390, left: 0, right: 390, top: 0, bottom: 632 };
      },
    };
    acilisBagla({ querySelector: (selector) => selector === "#new-game-form" ? null : box }, { life });
    assert.equal(getEventListeners(win, "resize").length, 1);
    sizes.length = 0;
    win.dispatchEvent(new Event("resize"));
    assert.deepEqual([...new Set(sizes)], [slot]);
    box.isConnected = false;
  }
  acilisDurdur();
  assert.equal(getEventListeners(win, "resize").length, 0);
});
