// The village on the page, whoever draws it: the 3D world where there is a graphics card
// for it, the painter everywhere else. The page talks to one object and never needs to know.
import { createPins } from "./pins.js";

const MEMORY = "tariklab.son-koy.manzara";
const remembered = () => {
  try {
    return localStorage.getItem(MEMORY) || "";
  } catch {
    return "";
  }
};
/** "3d" asks for the world even on a slow card, "2d" for the painter; otherwise the device decides. */
function choice() {
  const asked = new URLSearchParams(location.search).get("manzara");
  return asked === "3d" || asked === "2d" ? asked : remembered();
}
/** Names of drivers that only pretend to be a card; every picture would take them a second. */
const PRETENDED = /swiftshader|llvmpipe|softpipe|software|basic render/i;
/** Is there a card at all? Asked on a tiny canvas, so that nothing large is loaded for nothing. */
function hasCard(force) {
  try {
    const gl = document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat: !force });
    if (!gl) return false;
    const able = Boolean(gl.getExtension("EXT_color_buffer_float") || gl.getExtension("EXT_color_buffer_half_float")),
      deep = gl.getParameter(gl.MAX_TEXTURE_SIZE) >= 4096,
      known = gl.getExtension("WEBGL_debug_renderer_info"),
      name = String(known ? gl.getParameter(known.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER));
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return able && deep && (force || !PRETENDED.test(name));
  } catch {
    return false;
  }
}

/** clear: elements over the picture that a speech balloon must not cover. */
export function createVillage({ onPlace = () => {}, onRequest = () => {}, clear = () => [], onKind = () => {} } = {}) {
  const host = document.createElement("div");
  host.className = "village";
  const pins = createPins({ onPlace, onRequest, clear });
  host.append(pins.element);
  let inner = null,
    free = null,
    wanted = null,
    look = null;
  const adopt = (next) => {
    inner = next;
    host.dataset.kind = next.kind;
    if (free) next.setFree(free);
    if (look) next.lookAt(look, 0);
    onKind(next.kind);
    return next;
  };
  const paint = async () => adopt((await import("./painting.js")).createPainting({ host, pins }));
  const ready = (async () => {
    const asked = choice(),
      force = asked === "3d";
    if (asked === "2d" || !hasCard(force)) return paint();
    try {
      const { createTheatre } = await import("../world/theatre.js"),
        theatre = await createTheatre({
          host,
          pins,
          onPlace,
          force,
          async onLost() {
            // The card gave up: the painter takes over where the world stopped.
            inner?.close();
            await paint();
            if (wanted) inner.show(...wanted);
          },
        });
      return theatre ? adopt(theatre) : paint();
    } catch (error) {
      console.warn("the 3D village could not be opened, the painted one takes its place", error);
      host.querySelector(".village-world")?.remove();
      return paint();
    }
  })();
  return {
    element: host,
    ready,
    get kind() {
      return inner?.kind || "";
    },
    /** Resolves when the picture is on the screen, or to false when something newer came. */
    async show(target, how) {
      const mine = (wanted = [target, how]);
      if (!inner) {
        await ready;
        if (mine !== wanted) return false;
      }
      return inner.show(target, how);
    },
    setPins: pins.set,
    /** Something was done at a building: a few words over it, and dust or colours in the air. */
    deed(id, mood, html) {
      pins.deed(id, mood, html);
      inner?.burst?.(id, mood);
    },
    speak: pins.speak,
    setFree(rect) {
      free = rect;
      inner?.setFree(rect);
    },
    lookAt(what, seconds) {
      look = what;
      inner?.lookAt(what, seconds);
    },
    get visible() {
      return Boolean(inner?.visible);
    },
    get shown() {
      return inner?.shown || null;
    },
    idle: async () => {
      await ready;
      return inner.idle();
    },
    movers: (change) => inner?.movers(change),
    /** Takes a photograph in the 3D village; null where there is only the painter. */
    photograph: (order) => (inner?.photograph ? inner.photograph(order) : null),
    /** After photographs of other villages the signs say the right names again. */
    rename: () => wanted && inner?.rename?.(wanted[0].words),
    /** A small picture of any village, by whoever draws here. */
    async picture(target, w, h) {
      if (inner?.photograph) {
        const out = inner.photograph({ target, w, h });
        this.rename();
        return out;
      }
      const { paintVillage, viewFor } = await import("./picture.js"),
        out = Object.assign(document.createElement("canvas"), { width: w, height: h }),
        steps = paintVillage(out.getContext("2d"), { w, h, view: viewFor(w, h), hour: target.hour, scene: target.scene, words: target.words, still: true, withSky: true });
      for (let since = performance.now(); !steps.next().done; )
        if (performance.now() - since > 12) {
          await new Promise((done) => setTimeout(done, 16));
          since = performance.now();
        }
      return out;
    },
  };
}
