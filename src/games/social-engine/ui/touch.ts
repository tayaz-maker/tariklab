// Fingers. The stick in the left corner, pinching and tapping on the picture. It only reports what the hand did;
// app.ts decides what that means in the game.

export type Stick = { x: number; y: number; run: boolean };

const DEAD = 9; // a thumb is never quite still
const REACH = 46; // how far the knob travels from the middle
const RUN = 60; // pushed past the rim: run

// A tab switch or incoming call can swallow the end of a gesture.
function onInterrupt(reset: () => void): void {
  window.addEventListener("blur", reset);
  document.addEventListener("visibilitychange", reset);
  window.addEventListener("pagehide", reset);
}

/** The thumb stick. Its middle comes to where the thumb lands; a quick tap in the same corner still walks there. */
export function createStick(zone: HTMLElement, onTap: (x: number, y: number) => void): Stick {
  const ring = zone.querySelector<HTMLElement>(".ring")!,
    knob = ring.querySelector<HTMLElement>("b")!,
    s: Stick = { x: 0, y: 0, run: false };
  let id = -1,
    cx = 0,
    cy = 0,
    downAt = 0,
    moved = false;
  const rest = (): void => {
    id = -1;
    s.x = s.y = 0;
    s.run = false;
    ring.style.transform = knob.style.transform = "";
    zone.classList.remove("on", "run");
  };
  onInterrupt(rest);
  zone.addEventListener("pointerdown", (e) => {
    if (id !== -1) return;
    id = e.pointerId;
    try {
      zone.setPointerCapture(id);
    } catch {
      /* the thumb was already gone again; its "up" is on the way */
    }
    ring.style.transform = "";
    const z = zone.getBoundingClientRect(),
      r = ring.getBoundingClientRect(),
      hx = r.left + r.width / 2,
      hy = r.top + r.height / 2;
    // keep the whole ring on the screen
    cx = Math.max(z.left + r.width / 2, Math.min(z.right - r.width / 2 + 20, e.clientX));
    cy = Math.max(z.top + r.height / 2 - 20, Math.min(z.bottom - r.height / 2, e.clientY));
    ring.style.transform = `translate(${Math.round(cx - hx)}px, ${Math.round(cy - hy)}px)`;
    downAt = performance.now();
    moved = false;
    zone.classList.add("on");
    e.preventDefault();
  });
  zone.addEventListener("pointermove", (e) => {
    if (e.pointerId !== id) return;
    const dx = e.clientX - cx,
      dy = e.clientY - cy,
      d = Math.hypot(dx, dy);
    if (d > DEAD) moved = true;
    if (d <= DEAD) {
      s.x = s.y = 0;
      s.run = false;
    } else {
      s.x = dx / d;
      s.y = dy / d;
      s.run = d > RUN;
    }
    const k = d > REACH ? REACH / d : 1;
    knob.style.transform = `translate(${Math.round(dx * k)}px, ${Math.round(dy * k)}px)`;
    zone.classList.toggle("run", s.run);
  });
  const up = (e: PointerEvent): void => {
    if (e.pointerId !== id) return;
    const tap = !moved && performance.now() - downAt < 280 && e.type === "pointerup";
    rest();
    if (tap) onTap(e.clientX, e.clientY);
  };
  zone.addEventListener("pointerup", up);
  zone.addEventListener("pointercancel", up);
  zone.addEventListener("lostpointercapture", (e) => {
    if (e.pointerId === id) rest();
  });
  return s;
}

/** Taps, pinches and drags on the picture itself. */
export function watchPicture(
  el: HTMLElement,
  on: { tap: (x: number, y: number) => void; pinch: (k: number) => void; drag: (dx: number, dy: number) => void },
): void {
  const down = new Map<number, { x: number; y: number; x0: number; y0: number; t: number }>();
  onInterrupt(() => down.clear());
  let many = false,
    gap = 0;
  const spread = (): number => {
    const [a, b] = [...down.values()];
    return Math.hypot(a.x - b.x, a.y - b.y);
  };
  el.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    down.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now() });
    if (down.size === 1) many = false;
    if (down.size === 2) {
      many = true;
      gap = spread();
    }
  });
  window.addEventListener("pointermove", (e) => {
    const p = down.get(e.pointerId);
    if (!p) return;
    const dx = e.clientX - p.x,
      dy = e.clientY - p.y;
    p.x = e.clientX;
    p.y = e.clientY;
    if (down.size === 2) {
      const g = spread();
      if (gap > 0 && g > 0) on.pinch(g / gap);
      gap = g;
    } else if (down.size === 1) on.drag(dx, dy);
  });
  const up = (e: PointerEvent): void => {
    const p = down.get(e.pointerId);
    if (!p) return;
    down.delete(e.pointerId);
    if (e.type === "pointerup" && !many && Math.hypot(p.x - p.x0, p.y - p.y0) < 12 && performance.now() - p.t < 600) on.tap(e.clientX, e.clientY);
  };
  window.addEventListener("pointerup", up);
  window.addEventListener("pointercancel", up);
}

/** Whether the hand on the game is a finger or a mouse: known from the device at first, then from what is actually used. */
export function watchHand(changed: (touch: boolean) => void): void {
  let finger = matchMedia("(pointer: coarse)").matches;
  const set = (t: boolean): void => {
    finger = t;
    // a window too narrow for the desk's layout gets the phone's, whatever is pointing at it
    const on = t || window.innerWidth < 700;
    if (document.body.hasAttribute("data-touch") === on && document.body.dataset.hand) return;
    document.body.dataset.hand = "1";
    document.body.toggleAttribute("data-touch", on);
    changed(on);
  };
  set(finger);
  window.addEventListener("resize", () => set(finger));
  window.addEventListener("pointerdown", (e) => set(e.pointerType !== "mouse"), { capture: true, passive: true });
}

/** The game sits in a frame on the portal's page, where env() knows nothing of the notch: ask the page around it. */
export function hostInsets(): void {
  try {
    if (window.parent === window) return;
    const host = window.parent.document,
      probe = host.createElement("div");
    probe.style.cssText = "position:fixed;visibility:hidden;pointer-events:none;padding:0 env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)";
    host.body.append(probe);
    const st = window.parent.getComputedStyle(probe),
      root = document.documentElement.style;
    root.setProperty("--host-r", st.paddingRight);
    root.setProperty("--host-b", st.paddingBottom);
    root.setProperty("--host-l", st.paddingLeft);
    probe.remove();
  } catch {
    /* another site's frame: it keeps its own margins */
  }
}
