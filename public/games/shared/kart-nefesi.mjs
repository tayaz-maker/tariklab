/**
 * Lets the page breathe while the graphics card gets ready.
 *
 * The first time something is drawn with a shader, the card has to be set up for it. A whole new scene at once is half
 * a second in which nothing on the page moves, not even what the browser animates by itself. So the first picture is
 * drawn a few things at a time, while nobody sees it, and the next few only follow when the card is done with these.
 */
const pause = (ms) => new Promise((done) => setTimeout(done, ms));

/** Waits until the card has done what it was given. Resolves to how long that took. */
export async function caughtUp(gl) {
  const start = performance.now();
  const fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
  gl.flush();
  do await pause(3);
  while (fence && !gl.isContextLost() && gl.getSyncParameter(fence, gl.SYNC_STATUS) !== gl.SIGNALED && performance.now() - start < 500);
  gl.deleteSync(fence);
  return performance.now() - start;
}

/**
 * Calls `pass(may)` until everything in the picture has been drawn once. `pass` goes through the whole picture and
 * asks `may(kind)` before every draw; a kind is whatever needs its own set-up.
 */
export async function inPortions(gl, pass, cancelled = () => false) {
  const drawn = new Set();
  let several = 2;
  for (let left = true; left && !cancelled(); ) {
    let now = several;
    left = false;
    pass((kind) => {
      if (drawn.has(kind)) return false;
      if (now === 0) {
        left = true;
        return false;
      }
      now -= 1;
      drawn.add(kind);
      return true;
    });
    const took = await caughtUp(gl);
    if (took < 12) several = Math.min(several * 2, 24);
    else if (took > 40) several = Math.max(several >> 1, 1);
  }
}
