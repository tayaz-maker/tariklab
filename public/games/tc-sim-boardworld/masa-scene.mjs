/**
 * Keeps the city table on the page while the interface above it is redrawn.
 *
 * It decides which table fits the device (3D, or the flat drawing of the same map),
 * loads it after the first paint, and passes on what the page already shows. The
 * game never waits for it: without a table every move is still in the lists.
 */
export const TABLE_PREFS_KEY = "tariklab.boardworld.table";
const CHOICES = { map: ["auto", "3d", "flat"], quality: ["auto", "low", "medium", "high"], motion: ["auto", "still"] };

export function readTablePrefs(storage = globalThis.localStorage) {
  let saved = {};
  try { saved = JSON.parse(storage?.getItem(TABLE_PREFS_KEY) || "{}") || {}; } catch { saved = {}; }
  return Object.fromEntries(Object.entries(CHOICES).map(([key, list]) => [key, list.includes(saved[key]) ? saved[key] : "auto"]));
}
export function saveTablePrefs(prefs, storage = globalThis.localStorage) {
  try { storage?.setItem(TABLE_PREFS_KEY, JSON.stringify(prefs)); } catch { /* private mode: the choice lasts for this visit */ }
}
/** District ids carry their city ("ankara:cankaya"); the first three of İstanbul are older and do not. */
export const cityOf = (id) => /^(istanbul|ankara|izmir):/.exec(id)?.[1] || "istanbul";

/** Asks for real graphics hardware before anything heavy is downloaded; software drawing would crawl. */
function hasGraphicsCard() {
  try {
    const gl = document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat: true });
    if (!gl) return false;
    const names = gl.getExtension("WEBGL_debug_renderer_info");
    const name = String(gl.getParameter(names ? names.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return !/swiftshader|llvmpipe|softpipe|software|basic render/i.test(name);
  } catch { return false; }
}

export function createScene({ stage, onSelect = () => {} }) {
  const labels = stage.querySelector(".masa-labels");
  let prefs = readTablePrefs(), table = null, kind = "", want = null, insets = null, hidden = false, starting = null, generation = 0;

  async function load(which) {
    const still = prefs.motion === "still" || matchMedia("(prefers-reduced-motion: reduce)").matches;
    const options = { host: stage, labels, still, quality: prefs.quality, onSelect, onLost: () => restart("flat") };
    if (which === "3d") {
      if (prefs.map !== "3d" && !hasGraphicsCard()) throw new Error("no graphics card");
      // The brass plate on the frame is lettered with the game's own type.
      await document.fonts?.load("700 condensed 80px Boardworld").catch(() => {});
      const { createTable } = await import(new URL("./masa/table.mjs", import.meta.url).href);
      return createTable({ ...options, force: prefs.map === "3d" });
    }
    const { createFlat } = await import(new URL("./masa/flat.mjs", import.meta.url).href);
    return createFlat(options);
  }
  async function start(forced) {
    const mine = ++generation;
    const order = forced === "flat" || prefs.map === "flat" ? ["flat"] : ["3d", "flat"];
    for (const which of order) {
      try {
        const made = await load(which);
        if (mine !== generation) { made.destroy(); return; }
        table = made; kind = which;
        stage.dataset.table = which;
        if (insets) table.insets(insets);
        if (want) await table.setState(want);
        if (mine !== generation) return;
        table.render();
        table.pause(hidden);
        stage.classList.add("is-ready");
        window.dispatchEvent(new CustomEvent("boardworld:table", { detail: { kind } }));
        return;
      } catch (error) {
        labels.replaceChildren();
        stage.querySelectorAll("canvas").forEach((c) => c.remove());
        if (which === order.at(-1)) { stage.dataset.table = "none"; stage.dataset.problem = String(error?.message || error).slice(0, 160); }
      }
    }
  }
  function restart(forced) {
    generation++;
    table?.destroy();
    table = null; kind = "";
    stage.classList.remove("is-ready");
    starting = start(forced);
  }
  return {
    get prefs() { return { ...prefs }; },
    get kind() { return kind; },
    /** First call decides when to load; later ones only update. */
    async show(state) {
      const before = want;
      want = state;
      if (!starting) {
        // The words and buttons come first; the table fills in behind them.
        starting = new Promise((resolve) => (globalThis.requestIdleCallback ? requestIdleCallback(resolve, { timeout: 700 }) : setTimeout(resolve, 60))).then(() => start());
        return;
      }
      if (!table) return;
      await table.setState(state);
      if (before && before.city === state.city && before.here && state.here && before.here !== state.here) {
        const mine = table;
        await mine.travel([before.here, state.here]);
        if (mine === table && want === state) mine.focus(state.selected);
      }
    },
    insets(next) { insets = next; table?.insets(next); },
    pause(on) { hidden = on; table?.pause(on); },
    focus: (id) => table?.focus(id), zoom: (f) => table?.zoom(f), fit: () => table?.fit(), info: () => table?.info() || null,
    choose(key, value) {
      if (!CHOICES[key]?.includes(value) || prefs[key] === value) return;
      prefs = { ...prefs, [key]: value };
      saveTablePrefs(prefs);
      restart();
    },
  };
}
