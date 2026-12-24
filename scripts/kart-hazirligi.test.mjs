// The shared start of a 3D picture: shaders written, compiled and first used a few at a time.
import test from "node:test";
import assert from "node:assert/strict";
import { caughtUp, inPortions } from "../public/games/shared/kart-nefesi.mjs";
import { dryRun, isWaiting, prepare } from "../public/games/shared/three-hazirla.mjs";

/** A graphics card that is done with a fence after `slow` looks at it. */
function card(slow = 1) {
  const log = { fences: 0, clears: 0 };
  // like in a browser, the calls live on the prototype: the dry run only covers them up for a moment
  return Object.assign(Object.create({ clear: () => (log.clears += 1) }), {
    log,
    SYNC_GPU_COMMANDS_COMPLETE: 1,
    SYNC_STATUS: 2,
    SIGNALED: 3,
    fenceSync: () => ((log.fences += 1), { looks: 0 }),
    flush() {},
    deleteSync() {},
    isContextLost: () => false,
    getSyncParameter: (fence) => ((fence.looks += 1) >= slow ? 3 : 0),
  });
}

test("everything is drawn exactly once, never much at a time, and the page gets its turn in between", async () => {
  const drawn = new Map(),
    portions = [];
  await inPortions(card(), (may) => {
    let now = 0;
    for (let kind = 0; kind < 40; kind++) if (may(kind)) [now, drawn[kind]] = [now + 1, drawn.set(kind, (drawn.get(kind) ?? 0) + 1)];
    portions.push(now);
  });
  assert.equal(drawn.size, 40);
  assert.ok([...drawn.values()].every((n) => n === 1));
  assert.equal(portions[0], 2, "it starts carefully");
  assert.ok(portions.length > 3 && Math.max(...portions) <= 24);
});

test("a card that needs long gets less at a time, and a lost one does not hang the page", async () => {
  const portions = [];
  await inPortions(card(16), (may) => {
    let now = 0;
    for (let kind = 0; kind < 6; kind++) if (may(kind)) now += 1;
    portions.push(now);
  });
  assert.deepEqual(portions.slice(0, 3), [2, 1, 1]);
  assert.ok((await caughtUp(Object.assign(card(1e9), { isContextLost: () => true }))) < 200);
});

/** As much of a three.js renderer as the helper touches. */
function renderer(count) {
  const gl = card(),
    log = { drawn: [], compiled: 0, uploads: 0 },
    programs = [];
  const materials = Array.from({ length: count }, (_, id) => ({ id, program: null })),
    mesh = (material, more = {}) => ({ visible: true, frustumCulled: true, children: [], material, geometry: { attributes: {} }, ...more }),
    scene = { visible: true, frustumCulled: true, children: materials.map((m, i) => mesh(m, i === count - 1 ? { visible: false } : {})), traverse: (visit) => scene.children.forEach(visit) };
  const it = {
    gl,
    log,
    scene,
    info: { programs },
    shadowMap: { needsUpdate: true },
    getContext: () => gl,
    getRenderTarget: () => null,
    initTexture: () => (log.uploads += 1),
    renderBufferDirect(camera, _scene, geometry, material) {
      if (!material.program) {
        log.compiled += 1;
        let polls = 0;
        programs.push((material.program = { isReady: () => ++polls > 2, getUniforms: () => ((material.program.read = true), {}), getAttributes: () => ({}) }));
      }
      material.program.getUniforms();
      log.drawn.push(material.id);
    },
    draw() {
      gl.clear();
      it.shadowMap.needsUpdate = false;
      for (const o of scene.children) if (o.visible) it.renderBufferDirect(null, scene, o.geometry, o.material, o);
    },
  };
  return it;
}

test("a dry run hands over every shader, the hidden ones too, and leaves the screen alone", () => {
  const r = renderer(5);
  const { renderBufferDirect } = r;
  assert.equal(dryRun(r, r.draw, r.scene), false);
  assert.equal(r.log.compiled, 5);
  assert.deepEqual(r.log.drawn, []);
  assert.equal(r.gl.log.clears, 0);
  assert.equal(r.scene.children[4].visible, false, "what was hidden is hidden again");
  assert.equal(r.renderBufferDirect, renderBufferDirect);
  assert.equal(r.shadowMap.needsUpdate, true, "shadows that were not drawn are still due");
  assert.equal(isWaiting(r), true);
});

test("prepare resolves when a frame needs nothing new; a covered canvas has then drawn each material once", async () => {
  const r = renderer(9);
  assert.equal(await prepare(r, r.draw, { root: r.scene, covered: true }), true);
  assert.equal(isWaiting(r), false);
  assert.ok(r.scene.children.every((o) => o.material.program.read));
  assert.deepEqual([...r.log.drawn].sort((a, b) => a - b), [0, 1, 2, 3, 4, 5, 6, 7, 8]);
  const open = renderer(3);
  assert.equal(await prepare(open, open.draw, { root: open.scene }), true);
  assert.deepEqual(open.log.drawn, [], "a canvas somebody looks at keeps its last picture");
  assert.equal(await prepare(renderer(3), () => {}, { cancelled: () => true }), false);
});
