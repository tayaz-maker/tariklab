/* TarikLab "canlılık" (liveliness) layer.
 *
 * A presentation-only runtime shared by the TarikLab games. Each game loads this
 * file plus a small profile (games/shared/canlilik/<game>.js) that calls
 * TarikCanlilik.start(profile). The layer only *reads* the page:
 *   - numbers that change on the HUD get a floating +/- chip and a short glow,
 *   - a turn/week/month change gets a short "time moves on" band with the deltas,
 *   - newly appearing cards fade in once (re-renders of the same card do not),
 *   - an ambient layer (rain, snow, leaves, smoke, motes, cloud shadows, birds,
 *     headlight sweeps, lamp flicker) follows the game's season/hour/weather,
 *   - a small "pulse" line now and then tells what the world is doing, picked
 *     from lines whose conditions match what the HUD currently shows.
 *
 * It never writes game state, never stores saves, never blocks input (every
 * element it adds is pointer-events:none and aria-hidden) and never puts text
 * into the page's text content (labels are drawn with CSS generated content), so
 * game logic, tests and screen readers see exactly the same document as before.
 * prefers-reduced-motion turns the ambient layer off and keeps feedback static.
 * Audio stays off: the project keeps audio disabled. */
(function (W) {
  "use strict";
  if (!W || !W.document || W.TarikCanlilik) return;
  const D = W.document;
  // This file's own address, to find canlilik.css next to it when a page does not link it.
  const SELF = (D.currentScript && D.currentScript.src) || "";
  const OWN = "data-canlilik-own";
  const KILL_KEY = "tariklab.canlilik";
  const motionQuery = W.matchMedia
    ? W.matchMedia("(prefers-reduced-motion: reduce)")
    : { matches: false };
  const now = () => (W.performance && W.performance.now ? W.performance.now() : Date.now());
  // The layer keeps its own random stream: games (and their seeded tests) own
  // Math.random, and a decorative particle must never shift a gameplay roll.
  let seed = (Date.now() ^ Math.floor(now() * 1000)) >>> 0 || 0x9e3779b9;
  const random = () => {
    seed = (seed + 0x6d2b79f5) >>> 0;
    let t = seed;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const rand = (a, b) => a + random() * (b - a);
  const pickOne = (list) => list[Math.floor(random() * list.length)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  function safe(fn) {
    return function () {
      try {
        return fn.apply(this, arguments);
      } catch (error) {
        if (W.console && W.console.debug) W.console.debug("[canlilik]", error);
        return undefined;
      }
    };
  }

  function disabled() {
    try {
      return W.localStorage && W.localStorage.getItem(KILL_KEY) === "off";
    } catch {
      return false;
    }
  }

  function lang() {
    let value = "";
    try {
      value =
        (W.tlabI18n && W.tlabI18n.getLang && W.tlabI18n.getLang()) || D.documentElement.lang || "";
    } catch {
      value = D.documentElement.lang || "";
    }
    value = String(value).toLowerCase();
    return value.startsWith("en") ? "en" : value.startsWith("pl") ? "pl" : "tr";
  }

  /** Localised text: a string, or {tr, en, pl}. */
  function L(value, vars) {
    if (value == null) return "";
    let text = typeof value === "string" ? value : value[lang()] || value.tr || value.en || "";
    if (vars)
      text = text.replace(/\{(\w+)\}/g, (_, key) => (vars[key] == null ? "" : String(vars[key])));
    return text;
  }

  const LOCALE = { tr: "tr-TR", en: "en-US", pl: "pl-PL" };
  function formatNumber(value) {
    const abs = Math.abs(value);
    const digits = abs >= 10 || Number.isInteger(abs) ? 0 : 1;
    try {
      return new Intl.NumberFormat(LOCALE[lang()], { maximumFractionDigits: digits }).format(abs);
    } catch {
      return String(Math.round(abs));
    }
  }

  /** Reads the first number of a HUD text in TR (12.000,5), EN (12,000.5) or PL (12 000,5) style. */
  function parseNumber(text) {
    if (text == null) return null;
    const source = String(text).replace(/[\u00a0\u202f\u2009]/g, " ");
    const match = source.match(/([−–-]\s?)?\d+(?:[.,]\d+| \d{3}(?!\d))*/);
    if (!match) return null;
    let token = match[0];
    const negative = /^[−–-]/.test(token);
    token = token.replace(/^[−–-]\s?/, "").replace(/ /g, "");
    const dot = token.includes(".");
    const comma = token.includes(",");
    if (dot && comma) {
      const decimal = token.lastIndexOf(".") > token.lastIndexOf(",") ? "." : ",";
      token = token
        .split(decimal === "." ? "," : ".")
        .join("")
        .replace(decimal, ".");
    } else if (dot || comma) {
      const parts = token.split(dot ? "." : ",");
      const grouped = parts.length > 2 || (parts[1].length === 3 && parts[0] !== "0");
      token = grouped ? parts.join("") : parts.join(".");
    }
    const value = parseFloat(token);
    if (!Number.isFinite(value)) return null;
    return negative ? -value : value;
  }

  function textOf(el) {
    return el
      ? String(el.textContent || "")
          .replace(/\s+/g, " ")
          .trim()
      : "";
  }

  function visible(el) {
    if (!el || !el.getBoundingClientRect) return false;
    const rect = el.getBoundingClientRect();
    return (
      rect.width > 0 &&
      rect.height > 0 &&
      rect.bottom > 0 &&
      rect.right > 0 &&
      rect.top < W.innerHeight &&
      rect.left < W.innerWidth
    );
  }

  function own(tag, className) {
    const el = D.createElement(tag);
    el.className = className;
    el.setAttribute(OWN, "");
    el.setAttribute("aria-hidden", "true");
    return el;
  }

  function setText(el, text) {
    el.setAttribute("data-cl-text", text);
  }

  // Words that make "up" bad: debt, arrears, costs, police heat, fear of the
  // neighbourhood towards you, risk. Profiles may add their own.
  const DOWN_GOOD =
    /borç|borc|gecik|gider|maliyet|masraf|emniyet|aranma|risk|ceza|arrear|debt|cost|expense|heat|wanted|penalt|dług|zaległ|koszt|wydat|kara|ryzyk|policj|kayıp|loss|strat/i;

  const STATE = {
    profile: null,
    root: null,
    fx: null,
    amb: null,
    pulseEl: null,
    started: 0,
    base: new Map(),
    lastChip: new Map(),
    turn: null,
    pendingTurn: null,
    seen: new Set(),
    seenOrder: [],
    flashText: new Map(),
    ctx: null,
    mood: "",
    layers: [],
    pulseTimer: 0,
    recentLines: [],
    scanTimer: 0,
    lastScan: 0,
    regions: [],
  };

  // ---------------------------------------------------------------- layers
  function ensureRoot() {
    if (STATE.root && STATE.root.isConnected) return STATE.root;
    // The layer hangs off <html>, outside <body>: several games rebuild their
    // whole body with innerHTML on every action and would otherwise wipe it.
    const root = own("div", "cl-root");
    const amb = own("div", "cl-amb");
    const fx = own("div", "cl-fx");
    root.append(amb, fx);
    D.documentElement.appendChild(root);
    STATE.root = root;
    STATE.amb = amb;
    STATE.fx = fx;
    return root;
  }

  function reduced() {
    return Boolean(motionQuery.matches);
  }

  // ---------------------------------------------------------------- metrics
  function readMetrics(profile) {
    const out = [];
    const specs = profile.metrics || [];
    for (const spec of specs) {
      let nodes = [];
      try {
        nodes = Array.from(D.querySelectorAll(spec.sel));
      } catch {
        nodes = [];
      }
      nodes.forEach((el, index) => {
        if (el.closest("[" + OWN + "]")) return;
        const valueEl = spec.value ? el.querySelector(spec.value) : el;
        const labelEl =
          spec.label && typeof spec.label === "string" ? el.querySelector(spec.label) : null;
        const raw = textOf(valueEl);
        if (!raw) return;
        const value = parseNumber(raw);
        if (value == null) return;
        let label = labelEl ? textOf(labelEl) : spec.name ? L(spec.name) : raw;
        label = label
          .replace(/[−–-]?\s?[₺$€]?\s?\d[\d.,\s\u00a0]*\s?(?:TL|₺|%)?/g, " ")
          .replace(/[:·|/₺]+/g, " ")
          .replace(/\s+/g, " ")
          .trim();
        let id = spec.id || (spec.idAttr ? el.getAttribute(spec.idAttr) || "" : "");
        if (!id && profile.ids) {
          const probe = (labelEl ? textOf(labelEl) : raw).toLocaleLowerCase("tr");
          for (const key of Object.keys(profile.ids)) {
            if (profile.ids[key].test(probe)) {
              id = key;
              break;
            }
          }
        }
        const key = id || spec.sel + "#" + (label || index);
        const unit = /₺/.test(raw)
          ? { pre: "₺", post: "" }
          : /\bTL\b/.test(raw)
            ? { pre: "", post: " TL" }
            : /%/.test(raw)
              ? { pre: "", post: "%" }
              : { pre: "", post: spec.unit ? " " + L(spec.unit) : "" };
        out.push({
          key,
          id,
          label: spec.name ? L(spec.name) : label,
          value,
          el: valueEl || el,
          spec,
          unit,
          raw,
        });
      });
    }
    return out;
  }

  function goodDirection(reading, profile) {
    const spec = reading.spec;
    if (spec.good === "down") return -1;
    if (spec.good === "up") return 1;
    if (spec.good === "none") return 0;
    if (profile.downGoodIds && reading.id && profile.downGoodIds.includes(reading.id)) return -1;
    if (profile.flatIds && reading.id && profile.flatIds.includes(reading.id)) return 0;
    if (profile.upGoodIds && reading.id && profile.upGoodIds.includes(reading.id)) return 1;
    const probe = reading.label + " " + reading.raw;
    if ((profile.downGood || DOWN_GOOD).test(probe)) return -1;
    return 1;
  }

  function chip(reading, delta, profile) {
    const el = reading.el;
    if (!visible(el)) return;
    const t = now();
    const last = STATE.lastChip.get(reading.key) || 0;
    if (t - last < 260) return;
    STATE.lastChip.set(reading.key, t);
    const rect = el.getBoundingClientRect();
    const good = goodDirection(reading, profile) * Math.sign(delta);
    const node = own("span", "cl-chip " + (good > 0 ? "is-good" : good < 0 ? "is-bad" : "is-flat"));
    const sign = delta > 0 ? "+" : "−";
    setText(node, sign + reading.unit.pre + formatNumber(delta) + reading.unit.post);
    const x = clamp(rect.left + rect.width / 2, 24, W.innerWidth - 24);
    const y = clamp(rect.top, 18, W.innerHeight - 18);
    node.style.left = x + "px";
    node.style.top = y + "px";
    if (reduced()) node.classList.add("is-still");
    STATE.fx.appendChild(node);
    W.setTimeout(() => node.remove(), 1700);
    const bump = good > 0 ? "cl-bump-good" : good < 0 ? "cl-bump-bad" : "cl-bump-flat";
    el.classList.remove("cl-bump-good", "cl-bump-bad", "cl-bump-flat");
    // Restart the animation even when the same element changes twice in a row.
    void el.offsetWidth;
    el.classList.add(bump);
    W.setTimeout(() => el.classList.remove(bump), 1000);
  }

  // ---------------------------------------------------------------- turn band
  function readTurn(profile) {
    const spec = profile.turn;
    if (!spec) return null;
    let el = null;
    try {
      // Only a turn counter that is on screen counts: title screens often keep a
      // hidden HUD with placeholder dates.
      el = Array.from(D.querySelectorAll(spec.sel)).find(
        (node) => !node.closest("[" + OWN + "]") && node.getClientRects().length > 0,
      );
    } catch {
      el = null;
    }
    if (!el) return null;
    const text = spec.attr ? String(el.getAttribute(spec.attr) || "") : textOf(el);
    let value = null;
    if (spec.parse) {
      try {
        value = spec.parse(text, el);
      } catch {
        value = null;
      }
    } else {
      const match = spec.re ? text.match(spec.re) : null;
      value = match
        ? parseNumber(match.slice(1).find((part) => part != null) || match[0])
        : spec.re
          ? null
          : parseNumber(text);
    }
    return value == null || !Number.isFinite(value) ? null : { value, text };
  }

  function showBand(turnValue, deltas, profile, ctx) {
    if (!STATE.fx) return;
    const spec = profile.turn || {};
    STATE.fx.querySelectorAll(".cl-band").forEach((node) => node.remove());
    const band = own("div", "cl-band" + (reduced() ? " is-still" : ""));
    // When the game itself opened a dialog for the new turn, keep the band out of
    // its way: compact, over the top bar.
    const busy = quiet(profile);
    const top = busy ? 8 : bandTop(profile);
    if (busy) band.classList.add("is-compact");
    if (top != null) band.style.top = top + "px";
    const kicker = own("span", "cl-band-kicker");
    setText(
      kicker,
      L(spec.kicker || { tr: "ZAMAN AKIYOR", en: "TIME MOVES ON", pl: "CZAS PŁYNIE" }),
    );
    const title = own("span", "cl-band-title");
    const heading = typeof spec.label === "function" ? spec.label(turnValue, ctx) : spec.label;
    setText(
      title,
      L(heading || { tr: "{n}. TUR", en: "TURN {n}", pl: "TURA {n}" }, {
        n: formatNumber(turnValue),
      }),
    );
    band.append(kicker, title);
    const sub = spec.sub && !busy ? L(spec.sub(ctx) || "") : "";
    if (sub) {
      const note = own("span", "cl-band-sub");
      setText(note, sub);
      band.appendChild(note);
    }
    const list = deltas
      .filter((d) => d.label)
      .sort((a, b) => Math.abs(b.rel) - Math.abs(a.rel))
      .slice(0, 4);
    if (list.length) {
      const row = own("span", "cl-band-row");
      for (const d of list) {
        const good = goodDirection(d.reading, profile) * Math.sign(d.delta);
        const item = own(
          "span",
          "cl-band-delta " + (good > 0 ? "is-good" : good < 0 ? "is-bad" : "is-flat"),
        );
        setText(
          item,
          d.label +
            " " +
            (d.delta > 0 ? "+" : "−") +
            d.reading.unit.pre +
            formatNumber(d.delta) +
            d.reading.unit.post,
        );
        row.appendChild(item);
      }
      band.appendChild(row);
    }
    STATE.fx.appendChild(band);
    W.setTimeout(() => band.classList.add("is-out"), reduced() ? 2600 : 2400);
    W.setTimeout(() => band.remove(), 3200);
  }

  // ---------------------------------------------------------------- entrances
  function keyOf(el, sel) {
    let key = "";
    for (const attr of el.attributes || []) {
      if (
        attr.name.startsWith("data-") &&
        attr.name !== "data-cl-in" &&
        attr.value &&
        attr.value.length < 80
      )
        key += attr.name + "=" + attr.value + ";";
    }
    if (!key) key = textOf(el).slice(0, 90);
    return sel + "|" + key;
  }

  function remember(key) {
    if (STATE.seen.has(key)) return false;
    STATE.seen.add(key);
    STATE.seenOrder.push(key);
    if (STATE.seenOrder.length > 600) STATE.seen.delete(STATE.seenOrder.shift());
    return true;
  }

  function entrances(profile) {
    const sels = profile.enter || [];
    if (!sels.length) return;
    let index = 0;
    for (const sel of sels) {
      let nodes = [];
      try {
        nodes = D.querySelectorAll(sel);
      } catch {
        nodes = [];
      }
      for (const el of nodes) {
        if (el.hasAttribute("data-cl-in") || el.closest("[" + OWN + "]")) continue;
        el.setAttribute("data-cl-in", "");
        if (!remember(keyOf(el, sel))) continue;
        if (reduced() || !visible(el) || index > 10) continue;
        el.style.setProperty("--cl-i", String(index));
        el.classList.add("cl-in");
        index += 1;
        W.setTimeout(
          () => {
            el.classList.remove("cl-in");
            el.style.removeProperty("--cl-i");
          },
          900 + index * 55,
        );
      }
    }
  }

  function flashes(profile) {
    for (const sel of profile.flash || []) {
      let el = null;
      try {
        el = D.querySelector(sel);
      } catch {
        el = null;
      }
      if (!el) {
        STATE.flashText.delete(sel);
        continue;
      }
      const text = textOf(el);
      const before = STATE.flashText.get(sel);
      STATE.flashText.set(sel, text);
      if (before != null && text && text !== before && !el.closest("[" + OWN + "]")) {
        el.classList.remove("cl-flash");
        void el.offsetWidth;
        el.classList.add("cl-flash");
        W.setTimeout(() => el.classList.remove("cl-flash"), 1300);
      }
    }
  }

  function breathe(profile, ctx) {
    for (const rule of profile.breathe || []) {
      let el = null;
      try {
        el = D.querySelector(rule.sel);
      } catch {
        el = null;
      }
      if (!el) continue;
      let on = false;
      try {
        on = !el.disabled && (!rule.when || Boolean(rule.when(ctx)));
      } catch {
        on = false;
      }
      el.classList.toggle("cl-breathe", on && !reduced());
    }
  }

  // ---------------------------------------------------------------- ambient
  const KINDS = {
    rain: {
      n: 36,
      make: () => ({
        x: rand(-5, 105),
        d: rand(0.55, 1.05),
        delay: rand(-2, 0),
        len: rand(12, 26),
        o: rand(0.35, 1),
      }),
    },
    snow: {
      n: 34,
      make: () => ({
        x: rand(0, 100),
        d: rand(9, 18),
        delay: rand(-18, 0),
        s: rand(2, 5),
        sway: rand(10, 40),
        o: rand(0.5, 1),
      }),
    },
    leaf: {
      n: 12,
      make: () => ({
        x: rand(0, 100),
        d: rand(11, 20),
        delay: rand(-20, 0),
        s: rand(9, 15),
        sway: rand(40, 120),
        r: rand(240, 720),
        hue: rand(18, 48),
      }),
    },
    petal: {
      n: 14,
      make: () => ({
        x: rand(0, 100),
        d: rand(14, 26),
        delay: rand(-26, 0),
        s: rand(5, 9),
        sway: rand(30, 90),
        o: rand(0.55, 1),
      }),
    },
    mote: {
      n: 16,
      make: () => ({
        x: rand(0, 100),
        y: rand(5, 95),
        d: rand(9, 18),
        delay: rand(-18, 0),
        s: rand(2, 4),
        dx: rand(-40, 40),
        dy: rand(-60, -10),
        o: rand(0.35, 0.9),
      }),
    },
    firefly: {
      n: 10,
      make: () => ({
        x: rand(4, 96),
        y: rand(40, 96),
        d: rand(6, 12),
        delay: rand(-12, 0),
        s: rand(3, 5),
        dx: rand(-50, 50),
        dy: rand(-50, 20),
        o: 1,
      }),
    },
    star: {
      n: 22,
      make: () => ({
        x: rand(0, 100),
        y: rand(0, 34),
        d: rand(2.5, 6),
        delay: rand(-6, 0),
        s: rand(1, 2.4),
        o: rand(0.4, 1),
      }),
    },
    smoke: {
      n: 6,
      make: () => ({
        x: rand(0, 100),
        d: rand(10, 18),
        delay: rand(-18, 0),
        s: rand(60, 130),
        dx: rand(-60, 60),
        o: rand(0.45, 1),
      }),
    },
    cloud: {
      n: 3,
      make: () => ({
        y: rand(-10, 70),
        d: rand(70, 130),
        delay: rand(-130, 0),
        s: rand(32, 55),
        o: rand(0.6, 1),
      }),
    },
    mist: {
      n: 2,
      make: () => ({
        y: rand(55, 85),
        d: rand(50, 80),
        delay: rand(-80, 0),
        s: rand(60, 90),
        o: rand(0.6, 1),
      }),
    },
  };

  function particle(kind, spec) {
    const def = KINDS[kind];
    const p = def.make(spec);
    const el = own("i", "cl-p cl-" + kind);
    const style = el.style;
    if (p.x != null) style.setProperty("--x", p.x.toFixed(2) + "%");
    if (p.y != null) style.setProperty("--y", p.y.toFixed(2) + "%");
    style.setProperty("--d", p.d.toFixed(2) + "s");
    style.setProperty("--delay", p.delay.toFixed(2) + "s");
    if (p.s != null)
      style.setProperty("--s", p.s.toFixed(2) + (kind === "cloud" || kind === "mist" ? "%" : "px"));
    if (p.len != null) style.setProperty("--len", p.len.toFixed(1) + "px");
    if (p.sway != null) style.setProperty("--sway", p.sway.toFixed(1) + "px");
    if (p.r != null) style.setProperty("--r", p.r.toFixed(0) + "deg");
    if (p.hue != null) style.setProperty("--hue", p.hue.toFixed(0));
    if (p.dx != null) style.setProperty("--dx", p.dx.toFixed(1) + "px");
    if (p.dy != null) style.setProperty("--dy", p.dy.toFixed(1) + "px");
    if (p.o != null) style.setProperty("--o", p.o.toFixed(2));
    if (spec.color) style.setProperty("--c", spec.color);
    return el;
  }

  function buildLayer(spec) {
    const layer = own("div", "cl-layer cl-layer-" + spec.kind);
    if (spec.opacity != null) layer.style.setProperty("--layer-o", String(spec.opacity));
    if (spec.color) layer.style.setProperty("--c", spec.color);
    if (spec.blend) layer.style.mixBlendMode = spec.blend;
    if (KINDS[spec.kind]) {
      const count = Math.max(
        1,
        Math.round((spec.count || KINDS[spec.kind].n) * (W.innerWidth < 640 ? 0.6 : 1)),
      );
      for (let i = 0; i < count; i += 1) layer.appendChild(particle(spec.kind, spec));
    } else if (
      spec.kind === "flicker" ||
      spec.kind === "neon" ||
      spec.kind === "vignette" ||
      spec.kind === "tint"
    ) {
      const glow = own("i", "cl-glow cl-" + spec.kind);
      if (spec.at) glow.classList.add("at-" + spec.at);
      layer.appendChild(glow);
    }
    return layer;
  }

  /** Occasional one-shot events: birds crossing, a car's headlights sweeping. */
  function scheduleEvent(entry) {
    const spec = entry.spec;
    const [a, b] = spec.every || [30, 70];
    entry.timer = W.setTimeout(
      safe(() => {
        if (
          entry.layer.isConnected &&
          entry.layer.classList.contains("is-on") &&
          !D.hidden &&
          !reduced()
        ) {
          if (spec.kind === "birds") {
            const flock = own("i", "cl-flock");
            const n = Math.round(rand(3, 7));
            flock.style.setProperty("--y", rand(8, 60).toFixed(1) + "%");
            flock.style.setProperty("--d", rand(14, 24).toFixed(1) + "s");
            if (random() < 0.5) flock.classList.add("is-back");
            for (let i = 0; i < n; i += 1) {
              const bird = own("i", "cl-bird");
              bird.style.setProperty(
                "--bx",
                (i * rand(10, 16) * (i % 2 ? 1 : -0.6)).toFixed(1) + "px",
              );
              bird.style.setProperty("--by", (i * rand(5, 9)).toFixed(1) + "px");
              bird.style.setProperty("--flap", rand(0.32, 0.5).toFixed(2) + "s");
              flock.appendChild(bird);
            }
            entry.layer.appendChild(flock);
            W.setTimeout(() => flock.remove(), 26000);
          } else if (spec.kind === "sweep") {
            const beam = own("i", "cl-beam");
            beam.style.setProperty("--y", rand(20, 80).toFixed(1) + "%");
            entry.layer.appendChild(beam);
            W.setTimeout(() => beam.remove(), 5200);
          } else if (spec.kind === "lightning") {
            const flash = own("i", "cl-lightning");
            entry.layer.appendChild(flash);
            W.setTimeout(() => flash.remove(), 1400);
          }
        }
        scheduleEvent(entry);
      }),
      rand(a, b) * 1000,
    );
  }

  function setupAmbient(profile) {
    if (!STATE.amb) return;
    STATE.layers.forEach((entry) => W.clearTimeout(entry.timer));
    STATE.amb.textContent = "";
    STATE.layers = [];
    STATE.regions = [];
    for (const spec of profile.ambient || []) {
      const layer = buildLayer(spec);
      let host = STATE.amb;
      if (spec.region) {
        // A region layer is clipped to one element (a map, a scene) and follows it.
        // "inside" mounts it as that element's next sibling, so the game's own
        // map controls (later siblings) stay on top of the weather and the night.
        const inside = Boolean(spec.inside);
        let box = STATE.regions.find((r) => r.sel === spec.region && r.inside === inside);
        if (!box) {
          box = {
            sel: spec.region,
            inside,
            el: own("div", "cl-region" + (inside ? " cl-region-inside" : "")),
          };
          STATE.regions.push(box);
          if (!inside) STATE.amb.appendChild(box.el);
        }
        host = box.el;
      }
      host.appendChild(layer);
      const entry = { spec, layer, timer: 0 };
      if (spec.kind === "birds" || spec.kind === "sweep" || spec.kind === "lightning")
        scheduleEvent(entry);
      STATE.layers.push(entry);
    }
  }

  function syncRegions() {
    for (const box of STATE.regions) {
      let el = null;
      try {
        el = Array.from(D.querySelectorAll(box.sel)).find((node) => visible(node));
      } catch {
        el = null;
      }
      if (!el) {
        box.el.style.display = "none";
        continue;
      }
      const style = box.el.style;
      if (box.inside) {
        if (el.nextElementSibling !== box.el) el.after(box.el);
        style.display = reduced() || disabled() ? "none" : "";
        style.left = el.offsetLeft + "px";
        style.top = el.offsetTop + "px";
        style.width = el.offsetWidth + "px";
        style.height = el.offsetHeight + "px";
        continue;
      }
      const rect = el.getBoundingClientRect();
      style.display = "";
      style.left = Math.max(0, rect.left) + "px";
      style.top = Math.max(0, rect.top) + "px";
      style.width = Math.max(0, Math.min(rect.right, W.innerWidth) - Math.max(0, rect.left)) + "px";
      style.height =
        Math.max(0, Math.min(rect.bottom, W.innerHeight) - Math.max(0, rect.top)) + "px";
    }
  }

  function updateAmbient(ctx) {
    const off = reduced() || disabled();
    STATE.amb.classList.toggle("is-off", off);
    for (const entry of STATE.layers) {
      let on = !off;
      if (on && entry.spec.when) {
        try {
          on = Boolean(entry.spec.when(ctx));
        } catch {
          on = false;
        }
      }
      if (on && entry.spec.level) {
        let level = 0;
        try {
          level = clamp(Number(entry.spec.level(ctx)) || 0, 0, 1);
        } catch {
          level = 0;
        }
        entry.layer.style.setProperty("--layer-o", level.toFixed(3));
        on = level > 0.01;
      }
      entry.layer.classList.toggle("is-on", on);
    }
    syncRegions();
  }

  // ---------------------------------------------------------------- pulse
  function pulseEligible(profile, ctx) {
    const spec = profile.pulse;
    if (!spec || !spec.lines) return [];
    const out = [];
    spec.lines.forEach((line, index) => {
      if (STATE.recentLines.includes(index)) return;
      if (line.name && !(ctx.names && ctx.names.length)) return;
      let ok = true;
      if (line.when) {
        try {
          ok = Boolean(line.when(ctx));
        } catch {
          ok = false;
        }
      }
      if (ok) out.push({ line, index, weight: line.when ? 3 : 1 });
    });
    return out;
  }

  function quiet(profile) {
    if (D.hidden) return true;
    const sel = (profile.pulse && profile.pulse.quiet) || "";
    const base = 'dialog[open],[role="dialog"]:not([hidden]),[aria-modal="true"]:not([hidden])';
    try {
      const open = Array.from(D.querySelectorAll(sel ? base + "," + sel : base)).some(
        (el) => !el.closest("[" + OWN + "]") && visible(el),
      );
      return open;
    } catch {
      return false;
    }
  }

  function showPulse(profile) {
    const spec = profile.pulse;
    const ctx = STATE.ctx;
    if (!spec || !ctx || disabled()) return;
    let active = true;
    try {
      active = spec.active ? Boolean(spec.active(ctx)) : ctx.turn != null;
    } catch {
      active = false;
    }
    if (!active || quiet(profile)) return;
    const options = pulseEligible(profile, ctx);
    if (!options.length) {
      STATE.recentLines = [];
      return;
    }
    let total = options.reduce((sum, o) => sum + o.weight, 0);
    let roll = random() * total;
    let chosen = options[0];
    for (const option of options) {
      roll -= option.weight;
      if (roll <= 0) {
        chosen = option;
        break;
      }
    }
    STATE.recentLines.push(chosen.index);
    const memory = Math.min(8, Math.max(2, Math.floor(spec.lines.length / 2)));
    while (STATE.recentLines.length > memory) STATE.recentLines.shift();
    const vars = {
      name: ctx.names && ctx.names.length ? pickOne(ctx.names) : "",
      ...(ctx.vars || {}),
    };
    const text = L(chosen.line, vars).trim();
    if (!text) return;
    STATE.fx.querySelectorAll(".cl-pulse").forEach((node) => node.remove());
    const card = own("div", "cl-pulse" + (reduced() ? " is-still" : ""));
    const where = typeof spec.where === "function" ? spec.where() : spec.where || "bottom-left";
    card.classList.add("at-" + where.split(" ")[0]);
    const offset = typeof spec.offset === "function" ? spec.offset() : spec.offset;
    if (offset) Object.keys(offset).forEach((side) => (card.style[side] = offset[side] + "px"));
    const lift = liftAbove(spec.above);
    if (lift != null && /^bottom/.test(where))
      card.style.bottom = Math.max(lift, parseFloat(card.style.bottom) || 0) + "px";
    const kicker = own("span", "cl-pulse-kicker");
    setText(
      kicker,
      (chosen.line.icon || spec.icon || "•") +
        "  " +
        L(spec.title || { tr: "ŞU AN", en: "RIGHT NOW", pl: "TERAZ" }),
    );
    const body = own("span", "cl-pulse-text");
    setText(body, text);
    card.append(kicker, body);
    STATE.fx.appendChild(card);
    W.setTimeout(() => card.classList.add("is-out"), spec.stay || 7000);
    W.setTimeout(() => card.remove(), (spec.stay || 7000) + 700);
  }

  /** Distance from the viewport bottom to the top of a sticky bar, plus a gap. */
  function liftAbove(sel) {
    if (!sel) return null;
    let best = null;
    for (const one of [].concat(sel)) {
      let el = null;
      try {
        el = Array.from(D.querySelectorAll(one)).find((node) => visible(node));
      } catch {
        el = null;
      }
      if (!el) continue;
      const rect = el.getBoundingClientRect();
      if (rect.top < W.innerHeight * 0.45) continue;
      const lift = W.innerHeight - rect.top + 12;
      best = best == null ? lift : Math.max(best, lift);
    }
    return best;
  }

  function bandTop(profile) {
    if (profile.bandTop != null)
      return typeof profile.bandTop === "function" ? profile.bandTop() : profile.bandTop;
    if (!profile.bandBelow) return null;
    for (const one of [].concat(profile.bandBelow)) {
      let el = null;
      try {
        el = Array.from(D.querySelectorAll(one)).find((node) => visible(node));
      } catch {
        el = null;
      }
      if (!el) continue;
      const rect = el.getBoundingClientRect();
      if (rect.bottom > 0 && rect.bottom < W.innerHeight * 0.4) return Math.round(rect.bottom + 12);
    }
    return null;
  }

  function schedulePulse(profile, first) {
    const spec = profile.pulse;
    if (!spec) return;
    W.clearTimeout(STATE.pulseTimer);
    const [a, b] = spec.every || [28, 46];
    const wait = first ? (spec.first || 9) * 1000 : rand(a, b) * 1000;
    STATE.pulseTimer = W.setTimeout(
      safe(() => {
        showPulse(profile);
        schedulePulse(profile, false);
      }),
      wait,
    );
  }

  // ---------------------------------------------------------------- scan
  const scan = safe(function scan() {
    const profile = STATE.profile;
    if (!profile) return;
    STATE.lastScan = now();
    ensureRoot();
    const ctx = {
      lang: lang(),
      m: {},
      turn: null,
      names: [],
      vars: {},
      hour: new Date().getHours(),
      reduced: reduced(),
    };
    const readings = readMetrics(profile);
    const seenKeys = new Set();
    const deltas = [];
    const settling = now() - STATE.started < 900;
    for (const r of readings) {
      if (seenKeys.has(r.key)) continue;
      seenKeys.add(r.key);
      if (r.id) ctx.m[r.id] = r.value;
      const before = STATE.base.get(r.key);
      STATE.base.set(r.key, r.value);
      if (before == null || settling) continue;
      const delta = r.value - before;
      if (Math.abs(delta) < (r.spec.min || 0.05)) continue;
      if (r.spec.minRel && Math.abs(delta) < Math.abs(before) * r.spec.minRel) continue;
      const mode = r.spec.chip || "both";
      if (mode === "none" || (mode === "down" && delta > 0) || (mode === "up" && delta < 0))
        continue;
      if (profile.quietIds && r.id && profile.quietIds.includes(r.id)) continue;
      const rel = before ? delta / Math.abs(before) : delta;
      deltas.push({ reading: r, delta, rel, label: r.label });
      chip(r, delta, profile);
    }
    for (const key of Array.from(STATE.base.keys())) if (!seenKeys.has(key)) STATE.base.delete(key);

    const turn = readTurn(profile);
    if (turn) {
      ctx.turn = turn.value;
      ctx.turnText = turn.text;
      const before = STATE.turn;
      STATE.turn = turn.value;
      const cooled = now() - (STATE.lastBand || -1e9) > (profile.turn.cooldown || 0) * 1000;
      if (
        before != null &&
        !settling &&
        cooled &&
        turn.value > before &&
        turn.value - before <= (profile.turn.maxStep || 3)
      ) {
        STATE.lastBand = now();
        STATE.pendingTurn = { value: turn.value, deltas: deltas.slice(), at: now() };
        W.setTimeout(
          safe(() => {
            const pending = STATE.pendingTurn;
            if (!pending) return;
            STATE.pendingTurn = null;
            showBand(pending.value, pending.deltas, profile, STATE.ctx || ctx);
          }),
          420,
        );
      } else if (STATE.pendingTurn && now() - STATE.pendingTurn.at < 420) {
        STATE.pendingTurn.deltas.push(...deltas);
      }
    } else {
      STATE.turn = null;
    }

    if (profile.names) {
      try {
        ctx.names = Array.from(D.querySelectorAll(profile.names))
          .map((el) => textOf(el))
          .filter((name) => name && name.length < 40);
      } catch {
        ctx.names = [];
      }
    }
    if (profile.read) {
      try {
        profile.read(ctx, {
          $: (sel) => D.querySelector(sel),
          $$: (sel) => Array.from(D.querySelectorAll(sel)),
          text: textOf,
          num: parseNumber,
        });
      } catch {
        /* a profile reader never breaks the layer */
      }
    }
    STATE.ctx = ctx;
    entrances(profile);
    flashes(profile);
    breathe(profile, ctx);
    updateAmbient(ctx);
  });

  function requestScan() {
    if (STATE.scanTimer || !STATE.profile) return;
    const wait = Math.max(0, 140 - (now() - STATE.lastScan));
    STATE.scanTimer = W.setTimeout(() => {
      STATE.scanTimer = 0;
      if (W.requestAnimationFrame && !D.hidden) W.requestAnimationFrame(scan);
      else scan();
    }, wait);
  }

  function ownMutation(record) {
    let node = record.target;
    if (node && node.nodeType !== 1) node = node.parentElement;
    return Boolean(node && node.closest && node.closest("[" + OWN + "]"));
  }

  const listeners = [];
  function listen(target, type, fn, options) {
    target.addEventListener(type, fn, options);
    listeners.push(() => target.removeEventListener(type, fn, options));
  }

  /** Takes the whole layer down (single-page hosts call this when the game unmounts). */
  const stop = safe(function stop() {
    if (!STATE.profile) return;
    STATE.lastProfile = STATE.profile;
    STATE.profile = null;
    if (STATE.observer) STATE.observer.disconnect();
    STATE.observer = null;
    W.clearTimeout(STATE.pulseTimer);
    W.clearTimeout(STATE.scanTimer);
    W.clearInterval(STATE.regionTimer);
    STATE.scanTimer = 0;
    STATE.layers.forEach((entry) => W.clearTimeout(entry.timer));
    STATE.layers = [];
    STATE.regions.forEach((box) => box.el.remove());
    STATE.regions = [];
    while (listeners.length) listeners.pop()();
    if (STATE.root) STATE.root.remove();
    STATE.root = STATE.amb = STATE.fx = null;
    STATE.base.clear();
    STATE.turn = null;
    STATE.pendingTurn = null;
    D.documentElement.removeAttribute("data-canlilik");
    D.documentElement.removeAttribute("data-canlilik-theme");
  });

  const start = safe(function start(profile) {
    if (!profile || STATE.profile) return;
    STATE.profile = profile;
    STATE.started = now();
    D.documentElement.setAttribute("data-canlilik", profile.id || "");
    if (profile.theme) D.documentElement.setAttribute("data-canlilik-theme", profile.theme);
    ensureRoot();
    if (profile.accent) {
      const tone = own("style", "cl-tone");
      tone.textContent =
        "html[data-canlilik]{--cl-accent:" +
        String(profile.accent).replace(/[^#(),.%\w\s-]/g, "") +
        "}";
      STATE.root.appendChild(tone);
    }
    setupAmbient(profile);
    const observer = new MutationObserver((records) => {
      for (const record of records) {
        if (!ownMutation(record)) {
          requestScan();
          return;
        }
      }
    });
    observer.observe(D.documentElement, { childList: true, subtree: true, characterData: true });
    STATE.observer = observer;
    listen(W, "resize", requestScan, { passive: true });
    listen(W, "scroll", () => syncRegions(), { passive: true, capture: true });
    listen(D, "visibilitychange", requestScan);
    listen(D, "tlab-language", () => {
      STATE.recentLines = [];
      requestScan();
    });
    if (motionQuery.addEventListener) listen(motionQuery, "change", requestScan);
    // Ambient regions follow maps that pan or resize without DOM changes.
    STATE.regionTimer = W.setInterval(() => {
      if (!D.hidden) syncRegions();
    }, 1500);
    schedulePulse(profile, true);
    scan();
  });

  /** Pages that keep a single stylesheet (Boardworld packs its own CSS into one)
   * let the engine add canlilik.css; the layer starts once it has loaded. */
  function withStyles(done) {
    const linked = Array.from(D.querySelectorAll('link[rel="stylesheet"]')).some((link) =>
      /canlilik\.css(?:[?#]|$)/.test(link.href),
    );
    if (linked || !SELF || !D.head) return done();
    const link = D.createElement("link");
    link.rel = "stylesheet";
    link.href = SELF.replace(/motor\.js(?:[?#].*)?$/, "canlilik.css");
    link.setAttribute("data-canlilik-css", "");
    let once = false;
    const go = () => {
      if (once) return;
      once = true;
      done();
    };
    link.addEventListener("load", go, { once: true });
    link.addEventListener("error", go, { once: true });
    W.setTimeout(go, 2500);
    D.head.appendChild(link);
  }

  function boot(profile) {
    const begin = () => withStyles(() => start(profile));
    if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", begin, { once: true });
    else begin();
  }

  // Month names in Turkish, English and Polish (nominative and genitive share a prefix).
  const MONTHS = [
    ["oca", "jan", "sty"],
    ["şub", "feb", "lut"],
    ["mar"],
    ["nis", "apr", "kwi"],
    ["may", "maj"],
    ["haz", "jun", "cze"],
    ["tem", "jul", "lip"],
    ["ağu", "aug", "sie"],
    ["eyl", "sep", "wrz"],
    ["eki", "oct", "paź"],
    ["kas", "nov", "lis"],
    ["ara", "dec", "gru"],
  ];
  /** "8 Ocak 2027", "January 8, 2027", "8 stycznia 2027" or "2027-01-08" -> {y, m, d}. */
  function dateParts(text) {
    const source = String(text || "");
    const iso = source.match(/(\d{4})-(\d{2})-(\d{2})/);
    if (iso) return { y: Number(iso[1]), m: Number(iso[2]), d: Number(iso[3]) };
    const lower = source.toLocaleLowerCase("tr");
    let month = 0;
    let at = -1;
    MONTHS.forEach((prefixes, index) => {
      for (const prefix of prefixes) {
        const match = lower.match(
          new RegExp("(^|[^a-zçğıöşüąćęłńóśźż])" + prefix + "[a-zçğıöşüąćęłńóśźż]*"),
        );
        if (match && (at < 0 || match.index < at)) {
          month = index + 1;
          at = match.index;
        }
      }
    });
    if (!month) return null;
    const year = source.match(/\b(\d{3,4})\b(?!\s*[:.]\d)/g);
    const day = source.match(/\b(\d{1,2})\b/);
    const y = year ? Number(year[year.length - 1]) : null;
    if (!y) return null;
    return { y, m: month, d: day && Number(day[1]) !== y ? Number(day[1]) : 1 };
  }

  /** Stable 0..1 value for a number (same week, same weather). */
  function seeded(n) {
    const x = Math.sin((Number(n) || 0) * 12.9898 + 78.233) * 43758.5453;
    return x - Math.floor(x);
  }

  W.TarikCanlilik = {
    start: boot,
    stop,
    /** Keeps a profile for a later resume() without starting it now. */
    prepare(profile) {
      if (!STATE.profile && profile) STATE.lastProfile = profile;
    },
    /** Starts the last profile again after stop(). */
    resume() {
      if (!STATE.profile && STATE.lastProfile) start(STATE.lastProfile);
    },
    get running() {
      return Boolean(STATE.profile);
    },
    parseNumber,
    seeded,
    lang,
    dateParts,
    L,
    /** Console switch: TarikCanlilik.set(false) quiets the ambient and pulse layers on this device. */
    set(on) {
      try {
        if (on === false || on === "off") W.localStorage.setItem(KILL_KEY, "off");
        else W.localStorage.removeItem(KILL_KEY);
      } catch {
        /* storage blocked */
      }
      requestScan();
    },
    /** For QA: show one pulse line right away. */
    pulseNow() {
      if (STATE.profile) showPulse(STATE.profile);
    },
    get context() {
      return STATE.ctx;
    },
  };
})(typeof window !== "undefined" ? window : undefined);
