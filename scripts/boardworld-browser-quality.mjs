/**
 * What a player meets on one screen: how many controls, how small the smallest text,
 * how weak the weakest contrast and how far the page itself would scroll.
 * Measured from the rendered page, never from style sheet names.
 */
export function measureBoardworldScreen(surface) {
  return surface.evaluate(() => {
    // Text for screen readers is clipped away; it is read out, not looked at.
    const spoken = (el) => {
      for (let node = el; node; node = node.parentElement)
        if (getComputedStyle(node).clipPath === "inset(50%)") return true;
      return false;
    };
    const shown = (el) =>
      el.checkVisibility({ opacityProperty: true, visibilityProperty: true, contentVisibilityAuto: true }) && !spoken(el);
    const rgba = (value) => {
      const n = value.match(/[\d.]+/g)?.map(Number) || [0, 0, 0, 0];
      return value.startsWith("color(")
        ? [n[0] * 255, n[1] * 255, n[2] * 255, n[3] ?? 1]
        : [n[0], n[1], n[2], n[3] ?? 1];
    };
    const over = (top, below) => [0, 1, 2].map((i) => top[i] * top[3] + below[i] * (1 - top[3])).concat(1);
    const light = (c) =>
      [0.2126, 0.7152, 0.0722].reduce((sum, weight, i) => {
        const v = c[i] / 255;
        return sum + weight * (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
      }, 0);
    // The paint behind a text; null when it lies on a picture, a gradient or the drawn map.
    const behind = (el) => {
      const layers = [];
      for (let node = el; node; node = node.parentElement) {
        const style = getComputedStyle(node);
        if (style.backgroundImage !== "none") return null;
        const paint = rgba(style.backgroundColor);
        if (paint[3] > 0) layers.push(paint);
        if (paint[3] === 1) return layers.reverse().reduce((below, top) => over(top, below));
      }
      return null;
    };
    const controls = [...document.querySelectorAll('button, a[href], input, select, textarea, summary, [role="button"], [tabindex="0"]')]
      .filter((el) => shown(el) && !el.closest("dialog:not([open])"));
    const words = [], pale = [], small = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const text = walker.currentNode.textContent.trim(), el = walker.currentNode.parentElement;
      if (!text || !el || ["SCRIPT", "STYLE", "OPTION"].includes(el.tagName) || !shown(el)) continue;
      const style = getComputedStyle(el), size = parseFloat(style.fontSize);
      words.push(size);
      if (size < 12) small.push(`${text.slice(0, 40)} (${size}px)`);
      const paint = behind(el);
      if (!paint || el.closest(":disabled, [aria-disabled=true]")) continue;
      const ink = over(rgba(style.color), paint), a = light(ink), b = light(paint);
      const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
      const large = size >= 24 || (size >= 18.66 && Number(style.fontWeight) >= 700);
      if (ratio < (large ? 3 : 4.5)) pale.push(`${text.slice(0, 40)} (${ratio.toFixed(2)})`);
    }
    return {
      controls: controls.length,
      texts: words.length,
      smallest: words.length ? Math.min(...words) : null,
      small: [...new Set(small)],
      pale: [...new Set(pale)],
      screens: document.documentElement.scrollHeight / innerHeight,
      overflow: document.documentElement.scrollWidth - innerWidth,
    };
  });
}

/**
 * Buttons of the table that lie under something else (by their middle and four corners),
 * and needs whose words run into their neighbour.
 */
export function coveredBoardworldControls(surface) {
  return surface.evaluate(async () => {
    // The page measures itself on the frame after a resize.
    for (let frame = 0; frame < 3; frame++) await new Promise(requestAnimationFrame);
    const covered = [];
    const buttons = ".topbar button, .table-tools > details > summary, .table-tools > .tool, .card-toggle, .now-action, .advance, .primary-nav button";
    for (const el of document.querySelectorAll(buttons)) {
      const box = el.getBoundingClientRect(), name = (el.getAttribute("aria-label") || el.textContent).trim().replace(/\s+/g, " ").slice(0, 40);
      if (!box.width || !el.checkVisibility({ visibilityProperty: true })) continue;
      for (const [x, y] of [[0.5, 0.5], [0.14, 0.14], [0.86, 0.14], [0.14, 0.86], [0.86, 0.86]]) {
        const hit = document.elementFromPoint(box.left + box.width * x, box.top + box.height * y);
        if (el !== hit && !el.contains(hit)) { covered.push(`${name} under ${hit?.closest("[class]")?.className || "the edge"}`); break; }
      }
    }
    for (const el of document.querySelectorAll(".needs .meter > span"))
      if (el.scrollWidth > el.clientWidth + 1) covered.push(`${el.textContent.trim()} wider than its place`);
    return covered;
  });
}

/** Words of short titles that a tile breaks over two lines. */
export const brokenBoardworldWords = (page, selector) => page.evaluate((titles) => {
  const range = document.createRange();
  return [...document.querySelectorAll(titles)].filter((el) => el.checkVisibility() && el.firstChild?.data).flatMap((el) => {
    let from = 0;
    return el.textContent.trim().split(/\s+/).filter((word) => {
      const at = el.firstChild.data.indexOf(word, from);
      from = at + word.length;
      range.setStart(el.firstChild, at);
      range.setEnd(el.firstChild, from);
      return new Set([...range.getClientRects()].map((line) => Math.round(line.top))).size > 1;
    });
  });
}, selector);
