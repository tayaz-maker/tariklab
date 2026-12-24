/**
 * Gets a three.js picture ready without holding the page.
 *
 * A browser compiles a shader when something is first drawn with it, and nothing else on the page moves meanwhile: a
 * room with twenty materials stopped a fast laptop for more than three seconds, and one new material in the middle of
 * a game a quarter of a second. Browsers can compile many shaders side by side in the background as long as nobody
 * asks for one before it is done. So the picture is first drawn "dry": every step runs, only the drawing itself is
 * left out, and with it all shaders the picture needs are handed over at once (materials, shadows, light maps and
 * film passes alike). When they are done, their tables and the textures are read in small portions. A shader costs
 * the graphics card a second time when it first draws, so a picture that nobody sees yet is drawn a few materials at a
 * time as well, and the first real frame costs no more than the next one.
 */
const SKIP = Symbol("dry run");
const rest = (ms = 0) => new Promise((done) => setTimeout(done, ms));
/** Work between two pauses; well below one frame. */
const SLICE_MS = 5;

/**
 * Shows what is hidden or out of sight while `work` runs, so that it is ready before it appears. Lights stay as they
 * are: how many there are is part of every shader.
 */
function withEverything(root, work) {
  const before = [];
  const set = (object, key, value) => {
    if (object[key] === value) return;
    before.push([object, key, object[key]]);
    object[key] = value;
  };
  const walk = (object, seen) => {
    const on = seen && object.visible;
    if (object.isLight) set(object, "visible", on);
    else {
      set(object, "visible", true);
      set(object, "frustumCulled", false);
    }
    for (const child of object.children) walk(child, on);
  };
  walk(root, true);
  try {
    work();
  } finally {
    for (const [object, key, value] of before.reverse()) object[key] = value;
  }
}

/** Runs `draw` without drawing. What is on the screen stays there. `root`: the scene, to look behind the curtain too. */
export function dryRun(renderer, draw, root = null) {
  const gl = renderer.getContext();
  const { programs } = renderer.info;
  const { renderBufferDirect } = renderer;
  const wrapped = new Map();
  const wrap = (program) => {
    if (wrapped.has(program)) return;
    wrapped.set(program, program.getUniforms);
    // three.js asks for the uniforms right after it has started a program: far enough
    program.getUniforms = () => {
      throw SKIP;
    };
  };
  const { needsUpdate } = renderer.shadowMap;
  programs.forEach(wrap);
  programs.push = (...list) => {
    list.forEach(wrap);
    return Array.prototype.push.apply(programs, list);
  };
  renderer.renderBufferDirect = (...args) => {
    try {
      renderBufferDirect.apply(renderer, args);
    } catch (error) {
      if (error !== SKIP) throw error;
    }
  };
  gl.clear = () => {};
  try {
    if (root) withEverything(root, draw);
    else draw();
  } finally {
    delete gl.clear;
    delete programs.push;
    renderer.renderBufferDirect = renderBufferDirect;
    for (const [program, getUniforms] of wrapped) program.getUniforms = getUniforms;
    // the shadows were not drawn either
    renderer.shadowMap.needsUpdate ||= needsUpdate;
  }
}

/** Whether a frame would have to wait for a shader. */
export const isWaiting = (renderer) => renderer.info.programs.some((program) => !program.isReady());

/** Waits until the graphics card has done what it was given, so that the page's own frames fit in between. */
async function caughtUp(gl) {
  const start = performance.now();
  const fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
  gl.flush();
  do await rest(3);
  while (fence && !gl.isContextLost() && gl.getSyncParameter(fence, gl.SYNC_STATUS) !== gl.SIGNALED && performance.now() - start < 500);
  gl.deleteSync(fence);
  return performance.now() - start;
}

const layouts = new WeakMap();
/** How the points of a model are laid out: another layout is another set-up for the graphics card. */
function layoutOf(geometry) {
  if (!layouts.has(geometry)) {
    const parts = Object.entries(geometry.attributes).map(([name, a]) => {
      const shared = a.data ? `${a.data.stride}+${a.offset}` : "";
      return name + a.itemSize + (a.array ?? a.data?.array)?.constructor.name + (a.normalized ? "n" : "") + shared;
    });
    layouts.set(geometry, parts.sort().join());
  }
  return layouts.get(geometry);
}

/** Draws the picture bit by bit, each material once, with a pause for the page after every few. */
async function drawInPortions(renderer, draw, root, cancelled) {
  const gl = renderer.getContext();
  const { renderBufferDirect, shadowMap } = renderer;
  const drawn = new Set();
  const before = shadowMap.needsUpdate;
  let shadows = false;
  let several = 2;
  for (let left = true; left && !cancelled(); ) {
    let now = several;
    left = false;
    shadowMap.needsUpdate = true;
    renderer.renderBufferDirect = (...args) => {
      const [, , geometry, material, object] = args;
      const target = renderer.getRenderTarget();
      const kind = `${material.id} ${target ? target.texture.id : ""} ${object.isInstancedMesh ? "i" : ""}${layoutOf(geometry)}`;
      if (drawn.has(kind)) return;
      if (now === 0) {
        left = true;
        return;
      }
      now -= 1;
      drawn.add(kind);
      renderBufferDirect.apply(renderer, args);
    };
    try {
      if (root) withEverything(root, draw);
      else draw();
    } finally {
      renderer.renderBufferDirect = renderBufferDirect;
    }
    shadows ||= !shadowMap.needsUpdate;
    const took = await caughtUp(gl);
    if (took < 12) several = Math.min(several * 2, 24);
    else if (took > 40) several = Math.max(several >> 1, 1);
  }
  // what the shadows show is as unfinished as the rest
  shadowMap.needsUpdate = before || shadows;
}

function texturesOf(root) {
  const found = new Set();
  root?.traverse((object) => {
    for (const material of [object.material].flat()) {
      if (!material) continue;
      for (const value of Object.values(material)) if (value?.isTexture) found.add(value);
      for (const { value } of Object.values(material.uniforms ?? {})) if (value?.isTexture) found.add(value);
    }
  });
  return [...found].filter((texture) => texture.image && !texture.isRenderTargetTexture);
}

/**
 * Resolves when `draw` can run without a wait; false when `cancelled` said so. `root` is the scene: what is hidden in
 * it is prepared as well, and its textures are uploaded beforehand. `covered`: nobody sees the canvas yet, so it may
 * hold half a picture for a moment. A browser that cannot compile in the background, or takes longer than `patience`,
 * draws as it always did.
 */
export async function prepare(renderer, draw, { root = null, covered = false, patience = 12000, cancelled = () => false } = {}) {
  const gl = renderer.getContext();
  const known = new Set(renderer.info.programs);
  dryRun(renderer, draw, root);
  const start = performance.now();
  while (isWaiting(renderer) && performance.now() - start < patience) {
    await rest(16);
    if (cancelled()) return false;
  }
  let since = performance.now();
  const portion = async (work) => {
    if (performance.now() - since > SLICE_MS) {
      await caughtUp(gl);
      since = performance.now();
    }
    if (!cancelled()) work();
  };
  for (const program of [...renderer.info.programs])
    if (!known.has(program))
      await portion(() => {
        program.getUniforms();
        program.getAttributes();
      });
  for (const texture of texturesOf(root)) await portion(() => renderer.initTexture(texture));
  if (covered && !cancelled()) await drawInPortions(renderer, draw, root, cancelled);
  return !cancelled();
}
