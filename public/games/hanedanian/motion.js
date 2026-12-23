// Small scenes over the interface: a year that passes, a death, a crown that
// changes heads. The page below is already final when one plays; what moves is a
// copy on a layer no finger can touch. Everything moves by transform and opacity,
// so a slow phone keeps up, and every scene can be ended at any moment.

const SOFT = "cubic-bezier(0.2, 0.7, 0.2, 1)";
/** How long the next window waits for a death and for a crown. */
export const DEATH_MS = 640;
export const CROWN_MS = 960;

export class Motion {
  constructor(layer) {
    this.layer = layer;
    this.running = new Set();
  }
  /** guest: a node that lives only as long as its movement. */
  play(node, frames, options, guest = null) {
    if (!node?.animate) return guest?.remove();
    const a = node.animate(frames, options);
    this.running.add(a);
    a.onfinish = () => {
      this.running.delete(a);
      guest?.remove();
    };
  }
  /** Ends every scene at once and leaves the page as it is meant to be. */
  clear() {
    for (const a of this.running) a.cancel();
    this.running.clear();
    this.layer.replaceChildren();
  }
  guest(tag, className, box) {
    const node = document.createElement(tag);
    node.className = className;
    this.place(node, box);
    return node;
  }
  place(node, box) {
    Object.assign(node.style, { left: `${box.left}px`, top: `${box.top}px`, width: `${box.width}px`, height: `${box.height}px` });
    this.layer.append(node);
  }

  /** A year has passed: the sun goes once over the country and the new year is named. */
  year(box, name) {
    const sky = this.guest("div", "sky", box),
      sun = document.createElement("i"),
      title = document.createElement("b");
    title.textContent = name;
    sky.append(sun, title);
    this.play(sun, [{ transform: "translateX(-100%)" }, { transform: "translateX(260%)" }], { duration: 900, easing: "ease-in-out", fill: "both" });
    this.play(title, [{ opacity: 0, transform: "translateY(22px) scale(0.95)" }, { opacity: 1, transform: "none", offset: 0.22 }, { opacity: 1, transform: "none", offset: 0.68 }, { opacity: 0, transform: "translateY(-16px)" }], { duration: 1050, easing: SOFT, fill: "both" }, sky);
  }

  /** Where every card of the hand lies, taken before the hand is dealt again. */
  measure(hand) {
    return new Map([...hand.querySelectorAll(".card")].map((node) => [node.dataset.id, { node, box: node.getBoundingClientRect() }]));
  }

  /** The dead lose their colour and sink away; the others close the gap. */
  death(hand, before, dead) {
    for (const id of dead) {
      const old = before.get(id);
      if (!old || old.box.right < 0 || old.box.left > innerWidth) continue;
      const ghost = document.createElement("div");
      ghost.className = `${old.node.className} ghost`;
      ghost.innerHTML = old.node.innerHTML;
      this.place(ghost, old.box);
      this.play(ghost, [{ opacity: 1, transform: "none" }, { opacity: 1, transform: "translateY(3px)", offset: 0.4 }, { opacity: 0, transform: "translateY(32px) scale(0.92)" }], { duration: 700, easing: "ease-in", fill: "both" }, ghost);
    }
    for (const node of hand.querySelectorAll(".card")) {
      const old = before.get(node.dataset.id),
        gap = old ? old.box.left - node.getBoundingClientRect().left : 0;
      if (Math.abs(gap) > 1) this.play(node, [{ transform: `translateX(${gap}px)` }, { transform: "none" }], { duration: 280, delay: 340, easing: SOFT, fill: "backwards" });
    }
  }

  /** The crown leaves the old head and comes down on the new one. */
  crown(hand, before, from, to) {
    const crown = hand.querySelector(`.card[data-id="${CSS.escape(to)}"] .crown`);
    if (!crown) return;
    const end = crown.getBoundingClientRect(),
      old = before.get(from)?.box,
      dx = old ? old.left + 6 - end.left : 0,
      dy = old ? old.top + 6 - end.top : -80,
      flying = document.createElement("i"),
      wait = 160,
      time = 640;
    flying.className = "crown flying";
    flying.innerHTML = crown.innerHTML;
    this.place(flying, end);
    this.play(flying, [
      { transform: `translate(${dx}px, ${dy}px)`, easing: "ease-out" },
      { transform: `translate(${dx * 0.5}px, ${Math.min(dy, 0) - 52}px) scale(1.9)`, offset: 0.5, easing: "ease-in" },
      { transform: "none" },
    ], { duration: time, delay: wait, fill: "both" }, flying);
    this.play(crown, [{ opacity: 0 }, { opacity: 0 }], { duration: wait + time });
    this.play(crown.closest(".card"), [{ transform: "none" }, { transform: "translateY(-6px) scale(1.05)", offset: 0.4 }, { transform: "none" }], { duration: 320, delay: wait + time - 40, easing: "ease-in-out" });
  }

  /** A bar runs from its old length to the new one. */
  bar(node, from, to) {
    if (node && Math.abs(from - to) > 0.004) this.play(node, [{ transform: `scaleX(${from})` }, { transform: `scaleX(${to})` }], { duration: 480, easing: SOFT });
  }
  /** A number that changed drops into place. */
  tick(node) {
    this.play(node, [{ opacity: 0.15, transform: "translateY(-7px)" }, { opacity: 1, transform: "none" }], { duration: 230, easing: SOFT });
  }
}
