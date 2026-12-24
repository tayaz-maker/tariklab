// The marks over the buildings and what people say there. They belong to the page, not to
// the picture: the painter and the 3D village both tell them where to stand.

/** Pins that would hide a neighbour stand a few metres aside (metres, east and up). */
export const PIN_ASIDE = { bus: [-5.6, -0.6], factory: [0, 1] };

/** clear: elements over the picture that a balloon must not cover. */
export function createPins({ onPlace = () => {}, onRequest = () => {}, clear = () => [] } = {}) {
  const root = document.createElement("div");
  root.className = "village-pins";
  const nodes = new Map();
  let list = [],
    voice = null,
    /** The part of the picture nothing else covers. */
    free = { x0: 0, y0: 0, x1: 0, y1: 0 },
    where = null;

  /** Fingers are wider than pins: a press means the nearest one. */
  function nearest(x, y, fallback) {
    let best = fallback,
      near = Infinity;
    for (const { id, node } of nodes.values()) {
      if (node.hidden) continue;
      const r = node.querySelector(".pin-mark").getBoundingClientRect(),
        far = Math.hypot(x - (r.left + r.right) / 2, y - (r.top + r.bottom) / 2);
      if (far < near) [best, near] = [id, far];
    }
    return best;
  }
  /** What has just been done at a building: { id, node }. */
  let deeds = [];
  const holdDeed = ({ id, node }) => {
    const at = where?.(id);
    node.hidden = !at;
    if (!at) return;
    const half = node.firstChild.offsetWidth / 2 + 6,
      x = Math.max(free.x0 + half, Math.min(free.x1 - half, at[0])),
      y = Math.max(free.y0 + 96, Math.min(free.y1 - 14, at[1]));
    node.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
  };
  /** Shows it for a moment over the building (safe HTML) with a ring that runs out. */
  function deed(id, mood, html) {
    const node = document.createElement("div");
    node.className = `deed is-${mood}`;
    node.setAttribute("aria-hidden", "true");
    node.innerHTML = `<span class="deed-lines">${html}</span><i></i>`;
    deeds.filter((d) => d.id === id).forEach((d) => d.node.remove());
    deeds = deeds.filter((d) => d.id !== id);
    const one = { id, node };
    deeds.push(one);
    root.append(node);
    holdDeed(one);
    setTimeout(() => {
      node.remove();
      deeds = deeds.filter((d) => d !== one);
    }, 3800);
  }
  /**
   * Puts every pin where its building is; project(id) gives the place on the page or null.
   * near: the camera stands before one building; the others keep their words to themselves.
   */
  function place(project, area, { settle = true, near = false } = {}) {
    where = project;
    free = area;
    root.classList.toggle("is-near", near);
    deeds.forEach(holdDeed);
    // Little room: faces only, the words wait in the panel.
    root.classList.toggle("is-short", area.y1 - area.y0 < 172);
    for (const entry of nodes.values()) {
      const at = project(entry.id),
        under = at && area.shut && at[0] > area.shut.x0 - 16 && at[0] < area.shut.x1 + 16 && at[1] > area.shut.y0 && at[1] - 28 < area.shut.y1,
        out = !at || under || at[0] < area.x0 + 14 || at[0] > area.x1 - 14 || at[1] < area.y0 + 16 || at[1] > area.y1 - 10;
      if (entry.node.hidden !== out) entry.node.hidden = out;
      if (out) continue;
      entry.node.style.transform = `translate(${at[0].toFixed(1)}px, ${at[1].toFixed(1)}px)`;
      entry.node.classList.toggle("is-right", at[0] > area.x0 + (area.x1 - area.x0) * 0.74);
    }
    if (settle) seat();
  }
  /**
   * Balloons keep out of each other's way: a little aside, a little higher, beside the pin or in a
   * narrower shape. The tail stays on its own pin and runs across nobody.
   */
  function seat() {
    const seen = [...nodes.values()].filter(({ node }) => !node.hidden),
      close = root.classList.contains("is-near"),
      talking = seen.filter(({ node }) => node.querySelector(".pin-balloon") && (!close || node.classList.contains("is-selected")));
    if (!talking.length || free.x1 <= free.x0) return;
    const home = root.getBoundingClientRect(),
      boxOf = (el) => {
        const r = el.getBoundingClientRect();
        return { x0: r.left - home.left, y0: r.top - home.top, x1: r.right - home.left, y1: r.bottom - home.top };
      },
      over = (a, b) => Math.max(0, Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0)) * Math.max(0, Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0)),
      all = (box, boxes) => boxes.reduce((sum, b) => sum + over(box, b), 0),
      marks = seen.map(({ node }) => boxOf(node.querySelector(".pin-mark"))),
      closed = [...clear().filter((el) => el?.isConnected && !el.hidden).map(boxOf), ...marks],
      edge = 16;
    /** Every way one balloon could stand, with what it costs to look less natural. */
    const speakers = talking.map(({ id, node }) => {
      const el = node.querySelector(".pin-balloon"),
        mark = boxOf(node.querySelector(".pin-mark")),
        pin = boxOf(node),
        x = (mark.x0 + mark.x1) / 2,
        y = (mark.y0 + mark.y1) / 2,
        foot = mark.y0 - 11,
        ways = [],
        words = document.createRange();
      // Beside a face the words have a box of their own; its lines count, not the box.
      const line = el.querySelector(":scope > span") || el;
      words.selectNodeContents(line);
      let wide = Infinity;
      for (const narrow of [false, true]) {
        el.classList.toggle("is-narrow", narrow);
        el.style.width = "";
        // As wide as its longest line, not as wide as it may be.
        const css = getComputedStyle(el),
          h = el.offsetHeight,
          // With faces only there are no words to measure.
          w = root.classList.contains("is-short") ? el.offsetWidth : Math.ceil(words.getBoundingClientRect().width + (line === el ? parseFloat(css.paddingLeft) : line.offsetLeft) + parseFloat(css.paddingRight)) + 1,
          odd = narrow ? 10 : 0;
        if (w >= wide) break;
        wide = w;
        for (let dy = 0; dy <= h * 3.2; dy += Math.max(5, h / 5))
          for (const k of [0, -0.33, 0.33, -0.66, 0.66, -1, 1]) {
            const dx = k * (w / 2 - edge);
            ways.push({
              ...{ side: "up", narrow, w, dx, dy, odd: odd + Math.abs(dx) * 0.6 + dy * 2.2 },
              box: { x0: x + dx - w / 2 - 3, x1: x + dx + w / 2 + 3, y0: foot - dy - h - 3, y1: foot - dy + 3 },
              tail: { x0: x - 3, x1: x + 3, y0: foot - dy, y1: foot + 7 },
            });
          }
        for (const side of ["right", "left"])
          for (const k of [0, -1, 1]) {
            const dy = k * Math.max(0, h / 2 - 12),
              near = side === "right" ? pin.x1 + 8 : pin.x0 - 8 - w;
            ways.push({
              ...{ side, narrow, w, dx: 0, dy, odd: odd + 24 + Math.abs(dy) * 0.6 },
              box: { x0: near - 3, x1: near + w + 3, y0: y + dy - h / 2 - 3, y1: y + dy + h / 2 + 3 },
              tail: { x0: side === "right" ? pin.x1 + 1 : pin.x0 - 8, x1: side === "right" ? pin.x1 + 8 : pin.x0 - 1, y0: y - 4, y1: y + 4 },
            });
          }
      }
      for (const way of ways) {
        const { x0, x1, y0, y1 } = way.box,
          out = Math.max(0, free.x0 - x0) + Math.max(0, x1 - free.x1) + Math.max(0, free.y0 - y0) + Math.max(0, y1 - free.y1);
        way.alone = all(way.box, closed) + all(way.tail, marks) * 5 + out * 100;
      }
      return { id, el, ways };
    });
    /** The best place for one balloon next to those that already stand. */
    const chair = ({ ways }, others) => {
      let best = null;
      for (const way of ways) {
        const clash = others.reduce((sum, o) => sum + over(way.box, o.box) + (over(way.tail, o.box) + over(way.box, o.tail)) * 5, way.alone),
          cost = clash * 4 + way.odd;
        if (!best || cost < best.cost) best = { ...way, cost, clash };
      }
      return best;
    };
    /** Everybody sits down in turn, looks round and moves up a little if that helps. */
    const settleDown = (turn) => {
      const seats = new Map();
      for (let round = 0; round < 3; round++)
        for (const one of turn) {
          seats.delete(one);
          seats.set(one, chair(one, [...seats.values()]));
        }
      return { seats, cost: [...seats.values()].reduce((sum, at) => sum + at.cost, 0) };
    };
    // Requests choose first, whoever goes first; a word in passing takes what is left.
    const asking = speakers.filter(({ id }) => id !== voice?.id),
      { seats } = asking.map((_, i) => settleDown([...asking.slice(i), ...asking.slice(0, i)])).sort((a, b) => a.cost - b.cost)[0] || { seats: new Map() },
      word = speakers.find(({ id }) => id === voice?.id);
    if (word) {
      const at = chair(word, [...seats.values()]);
      if (at.clash > 40) {
        // No room to be heard.
        clearTimeout(voice.timer);
        voice = null;
        word.el.remove();
        nodes.get(word.id).html = "";
      } else seats.set(word, at);
    }
    for (const [{ el }, { side, narrow, w, dx, dy }] of seats) {
      el.dataset.side = side;
      el.classList.toggle("is-narrow", narrow);
      el.style.width = `${w}px`;
      el.style.setProperty("--dx", `${dx.toFixed(1)}px`);
      el.style.setProperty("--dy", `${dy.toFixed(1)}px`);
    }
  }
  /** pins: { id, label, title, icon, tone, balloon, request, selected, dim } for each building. */
  function set(pins) {
    list = pins;
    for (const pin of pins) {
      let entry = nodes.get(pin.id);
      if (!entry) {
        const node = document.createElement("button");
        node.type = "button";
        node.dataset.place = pin.id;
        node.addEventListener("click", (e) => {
          const id = e.detail && !e.target.closest(".pin-balloon") ? nearest(e.clientX, e.clientY, pin.id) : pin.id,
            now = list.find((p) => p.id === id);
          if (now?.request) onRequest(now.request, id);
          else onPlace(id);
        });
        root.append(node);
        nodes.set(pin.id, (entry = { id: pin.id, node, html: "" }));
      }
      const said = voice?.id === pin.id && !pin.balloon ? `<span class="pin-balloon is-voice" aria-hidden="true">${voice.text}</span>` : "",
        html = `<span class="pin-mark" aria-hidden="true">${pin.icon}</span><span class="pin-name">${pin.label}</span>${pin.balloon ? `<span class="pin-balloon">${pin.balloon}</span>` : said}`;
      if (entry.html !== html) entry.node.innerHTML = entry.html = html;
      entry.node.className = `pin is-${pin.tone}${pin.request ? " has-request" : ""}${said ? " is-talking" : ""}${pin.selected ? " is-selected" : ""}${pin.dim ? " is-dim" : ""}`;
      entry.node.setAttribute("aria-label", pin.title);
    }
    for (const [id, { node }] of nodes)
      if (!pins.some((p) => p.id === id)) {
        node.remove();
        nodes.delete(id);
      }
    if (where) place(where, free);
  }
  /** Somebody at a building says a word (safe HTML); it fades by itself. */
  function speak(id, text, stay = 6000) {
    clearTimeout(voice?.timer);
    voice = null;
    const pin = list.find((p) => p.id === id);
    if (pin && !pin.balloon && nodes.get(id)?.node.hidden === false) {
      voice = { id, text };
      voice.timer = setTimeout(() => {
        voice = null;
        set(list);
      }, stay);
    }
    set(list);
    return Boolean(voice);
  }
  // Balloons are cut to their words, so they are measured again once the typeface is there.
  document.fonts?.ready.then(() => where && place(where, free));
  return { element: root, set, speak, place, seat, deed, get list() { return list; } };
}
