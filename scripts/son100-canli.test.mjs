import assert from "node:assert/strict";
import test from "node:test";

test("scrolling away skips paint but keeps the rain in step on the first frame back", async (t) => {
  let frame, draws = 0;
  t.mock.method(Math, "random", () => { draws++; return 0.5; });
  const browser = {
    document: { documentElement: { dataset: {} }, addEventListener() {} },
    matchMedia: () => ({ matches: false }),
    requestAnimationFrame: (fn) => { frame = fn; return 1; },
    devicePixelRatio: 1,
    innerHeight: 632,
  };
  Object.assign(globalThis, browser);
  t.after(() => { for (const key of Object.keys(browser)) delete globalThis[key]; });
  const { canlandir } = await import("../public/games/son-100-gun/canli.js");
  function scene() {
    const canvas = {
      isConnected: true, clientWidth: 390, clientHeight: 212, top: 0, paints: 0,
      getBoundingClientRect() { return { top: this.top, bottom: this.top + this.clientHeight }; },
      getContext: () => ({
        clearRect() { canvas.paints++; canvas.rain = []; },
        moveTo(x, y) { canvas.rain.push([x, y]); },
        createRadialGradient: () => ({ addColorStop() {} }),
        setTransform() {}, translate() {}, fillRect() {}, beginPath() {}, lineTo() {}, stroke() {},
      }),
    };
    canlandir(canvas, "sokak");
    return canvas;
  }
  const visible = scene(), scrolled = scene();
  frame(34);
  const initial = draws;
  scrolled.top = -212;
  for (let i = 2; i <= 22; i++) frame(i * 34);
  assert.equal(visible.paints, 22);
  assert.equal(scrolled.paints, 1);
  assert.equal(draws - initial, 2 * visible.rain.length, "each raindrop restarted once on both canvases");
  scrolled.top = -211;
  frame(22 * 34 + 12);
  assert.equal(scrolled.paints, 2, "one pixel visible, before the next particle step");
  assert.deepEqual(scrolled.rain, visible.rain);
  frame(23 * 34);
  assert.equal(scrolled.paints, 3);
  assert.deepEqual(scrolled.rain, visible.rain);
});
