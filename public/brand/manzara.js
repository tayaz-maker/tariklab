/*
 * TarikLab living landscape — home menu and Sources only.
 *
 * Brings the painted cover (menu-desktop / menu-mobile) to life without
 * changing it: a slow camera drift, a breathing sun with soft rays, valley
 * mist, passing cloud shade, golden motes, the odd falling leaf from the big
 * tree and a flock of birds now and then. Everything is one fixed layer under
 * the page content: pointer-events:none, aria-hidden, no text, no storage, no
 * network. prefers-reduced-motion and Save-Data keep the still painting; a
 * hidden tab pauses it.
 *
 * Use: <script src="/brand/manzara.js" data-auto="1" defer></script>, or
 * TarikManzara.mount() / TarikManzara.unmount() from the React home page.
 */
(function (W) {
  "use strict";
  if (!W || !W.document || W.TarikManzara) return;
  const D = W.document;
  const SCRIPT = D.currentScript;

  // Painting anchors in image space (0..1), measured on the two covers.
  const ART = {
    desktop: {
      w: 1792,
      h: 1008,
      sun: [0.485, 0.39],
      tree: [0.02, 0.04, 0.34, 0.56],
      mist: [0.52, 0.61, 0.72],
      sky: 0.3,
    },
    mobile: {
      w: 1008,
      h: 1792,
      sun: [0.56, 0.33],
      tree: [0.02, 0.04, 0.62, 0.5],
      mist: [0.56, 0.66, 0.8],
      sky: 0.26,
    },
  };

  const CSS = `
.mz-root{position:fixed;inset:0;z-index:1;pointer-events:none;overflow:hidden;contain:strict}
.mz-root *{pointer-events:none}
.mz-par{position:absolute;inset:-2%;transform:translate3d(var(--mz-px,0px),var(--mz-py,0px),0);transition:transform 1.6s cubic-bezier(.2,.7,.2,1);will-change:transform}
.mz-paint{position:absolute;inset:0;background-repeat:no-repeat;background-position:center;background-size:cover;animation:mz-drift 84s ease-in-out infinite alternate;transform-origin:var(--mz-sx,50%) var(--mz-sy,40%);will-change:transform;opacity:0;transition:opacity 1.2s ease}
.mz-root.is-on .mz-paint{opacity:1}
@keyframes mz-drift{0%{transform:scale(1.035) translate3d(-.6%,.35%,0)}50%{transform:scale(1.075) translate3d(.5%,-.45%,0)}100%{transform:scale(1.05) translate3d(.9%,.2%,0)}}
.mz-sun{position:absolute;left:var(--mz-sx);top:var(--mz-sy);width:min(70vmax,1100px);aspect-ratio:1;transform:translate(-50%,-50%);border-radius:50%;background:radial-gradient(closest-side,rgba(255,226,158,.34),rgba(255,206,130,.14) 38%,rgba(255,190,110,0) 72%);mix-blend-mode:screen;animation:mz-breathe 11s ease-in-out infinite}
@keyframes mz-breathe{0%,100%{opacity:.55;transform:translate(-50%,-50%) scale(.96)}50%{opacity:1;transform:translate(-50%,-50%) scale(1.05)}}
.mz-rays{position:absolute;left:var(--mz-sx);top:var(--mz-sy);width:110vmax;height:110vmax;transform:translate(-50%,-50%) rotate(0deg);background:repeating-conic-gradient(from 0deg,rgba(255,228,170,.16) 0deg 2.2deg,rgba(255,228,170,0) 2.2deg 9deg);-webkit-mask:radial-gradient(closest-side,#000 0%,rgba(0,0,0,.5) 34%,transparent 78%);mask:radial-gradient(closest-side,#000 0%,rgba(0,0,0,.5) 34%,transparent 78%);mix-blend-mode:screen;opacity:.42;animation:mz-rays 46s ease-in-out infinite alternate}
@keyframes mz-rays{0%{transform:translate(-50%,-50%) rotate(-5deg);opacity:.28}50%{opacity:.5}100%{transform:translate(-50%,-50%) rotate(6deg);opacity:.32}}
.mz-mist{position:absolute;left:-40%;width:180%;height:var(--mz-mh,22vh);top:var(--mz-my);transform:translate3d(0,-50%,0);background:radial-gradient(38% 50% at 22% 50%,rgba(236,226,206,.2),transparent 70%),radial-gradient(30% 46% at 58% 52%,rgba(236,226,206,.16),transparent 72%),radial-gradient(34% 44% at 86% 48%,rgba(236,226,206,.18),transparent 70%);filter:blur(10px);mix-blend-mode:screen;animation:mz-mist var(--mz-md,90s) linear infinite}
.mz-mist.is-b{animation-direction:reverse;opacity:.75}
.mz-mist.is-c{opacity:.6}
@keyframes mz-mist{0%{transform:translate3d(-12%,-50%,0)}50%{transform:translate3d(8%,-52%,0)}100%{transform:translate3d(-12%,-50%,0)}}
.mz-shade{position:absolute;top:-30%;left:-60%;width:70%;height:160%;background:radial-gradient(closest-side,rgba(10,8,6,.32),rgba(10,8,6,0));mix-blend-mode:multiply;animation:mz-shade 58s linear infinite;animation-delay:-18s}
@keyframes mz-shade{0%{transform:translate3d(0,0,0) rotate(8deg)}100%{transform:translate3d(260%,6%,0) rotate(8deg)}}
.mz-life{position:absolute;inset:0;width:100%;height:100%}
.mz-root.is-paused *{animation-play-state:paused!important}
@media (prefers-reduced-motion: reduce){.mz-root{display:none}}
@media (forced-colors: active){.mz-root{display:none}}
`;

  const S = {
    root: null,
    canvas: null,
    raf: 0,
    last: 0,
    t: 0,
    art: null,
    geo: null,
    motes: [],
    leaves: [],
    flock: null,
    nextFlock: 6,
    seed: 7,
    onResize: null,
    onMove: null,
    onVis: null,
    style: null,
  };

  function rnd() {
    // Private stream: the page's Math.random stays untouched.
    S.seed = (S.seed * 1664525 + 1013904223) >>> 0;
    return S.seed / 4294967296;
  }

  function quiet() {
    try {
      if (W.matchMedia && W.matchMedia("(prefers-reduced-motion: reduce)").matches) return true;
      const c = W.navigator && W.navigator.connection;
      if (c && c.saveData) return true;
    } catch {
      /* ignore */
    }
    return false;
  }

  function source() {
    return D.querySelector(".menu-land") || D.documentElement;
  }

  function layout() {
    const w = W.innerWidth || 1;
    const h = W.innerHeight || 1;
    const art = w <= 767 ? ART.mobile : ART.desktop;
    // background-size: cover, centred: map image anchors to the viewport.
    const k = Math.max(w / art.w, h / art.h);
    const map = (u, v) => [w / 2 + (u - 0.5) * art.w * k, h / 2 + (v - 0.5) * art.h * k];
    const sun = map(art.sun[0], art.sun[1]);
    const t0 = map(art.tree[0], art.tree[1]);
    const t1 = map(art.tree[2], art.tree[3]);
    const sky = map(0.5, art.sky)[1];
    S.art = art;
    S.geo = { w, h, sun, tree: [t0[0], t0[1], t1[0], t1[1]], sky: Math.max(40, sky) };
    const r = S.root;
    if (!r) return;
    r.style.setProperty("--mz-sx", `${sun[0].toFixed(1)}px`);
    r.style.setProperty("--mz-sy", `${sun[1].toFixed(1)}px`);
    r.querySelectorAll(".mz-mist").forEach((m, i) => {
      const y = map(0.5, art.mist[i] || 0.6)[1];
      m.style.setProperty("--mz-my", `${y.toFixed(1)}px`);
      m.style.setProperty("--mz-mh", `${Math.round(h * (0.16 + i * 0.04))}px`);
      m.style.setProperty("--mz-md", `${[96, 128, 74][i] || 90}s`);
    });
    const paint = r.querySelector(".mz-paint");
    if (paint) {
      const bg = W.getComputedStyle(source()).backgroundImage;
      if (bg && bg !== "none") paint.style.backgroundImage = bg;
    }
    const c = S.canvas;
    if (c) {
      const dpr = Math.min(W.devicePixelRatio || 1, 1.5);
      c.width = Math.round(w * dpr);
      c.height = Math.round(h * dpr);
      c.getContext("2d").setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    const want = w <= 767 ? 16 : 30;
    while (S.motes.length < want) S.motes.push(mote(true));
    S.motes.length = want;
  }

  function mote(anywhere) {
    const g = S.geo || { w: 1, h: 1 };
    return {
      x: rnd() * g.w,
      y: anywhere ? g.h * (0.25 + rnd() * 0.75) : g.h * (0.85 + rnd() * 0.2),
      r: 0.6 + rnd() * 1.5,
      vy: 4 + rnd() * 9,
      sway: 6 + rnd() * 16,
      ph: rnd() * 6.28,
      tw: 0.6 + rnd() * 1.4,
    };
  }

  function leaf() {
    const [x0, y0, x1, y1] = S.geo.tree;
    return {
      x: x0 + (x1 - x0) * (0.2 + rnd() * 0.7),
      y: y0 + (y1 - y0) * (0.25 + rnd() * 0.6),
      vx: 6 + rnd() * 14,
      vy: 14 + rnd() * 12,
      rot: rnd() * 6.28,
      spin: (rnd() - 0.5) * 3,
      ph: rnd() * 6.28,
      s: 2.2 + rnd() * 2.2,
      hue: rnd(),
    };
  }

  function startFlock() {
    const g = S.geo;
    const dir = rnd() < 0.5 ? 1 : -1;
    const n = 5 + Math.floor(rnd() * 6);
    const y = g.sky * (0.35 + rnd() * 0.7);
    const birds = [];
    for (let i = 0; i < n; i += 1) {
      const row = Math.ceil(i / 2);
      const side = i % 2 ? 1 : -1;
      birds.push({
        dx: -row * 16,
        dy: row * 7 * side + (rnd() - 0.5) * 5,
        ph: rnd() * 6.28,
        s: 0.8 + rnd() * 0.5,
      });
    }
    S.flock = {
      x: dir > 0 ? -60 : g.w + 60,
      y,
      dir,
      v: 34 + rnd() * 22,
      birds,
      drift: (rnd() - 0.5) * 8,
    };
  }

  function frame(now) {
    S.raf = W.requestAnimationFrame(frame);
    if (now - S.last < 33) return;
    const dt = Math.min(0.1, (now - (S.last || now)) / 1000);
    S.last = now;
    S.t += dt;
    const c = S.canvas;
    const g = S.geo;
    if (!c || !g) return;
    const x = c.getContext("2d");
    x.clearRect(0, 0, g.w, g.h);
    // golden motes rising through the light
    for (let i = 0; i < S.motes.length; i += 1) {
      const m = S.motes[i];
      m.y -= m.vy * dt;
      m.x += Math.sin(S.t * 0.4 + m.ph) * m.sway * dt;
      if (m.y < g.h * 0.12 || m.x < -20 || m.x > g.w + 20) S.motes[i] = mote(false);
      const near = Math.hypot(m.x - g.sun[0], m.y - g.sun[1]) / Math.max(g.w, g.h);
      const a = (0.35 + 0.45 * Math.sin(S.t * m.tw + m.ph) ** 2) * (1 - Math.min(0.6, near));
      x.fillStyle = `rgba(255,222,150,${a.toFixed(3)})`;
      x.beginPath();
      x.arc(m.x, m.y, m.r, 0, 6.283);
      x.fill();
    }
    // a leaf now and then from the big tree
    if (S.leaves.length < (g.w <= 767 ? 2 : 4) && rnd() < dt * 0.35) S.leaves.push(leaf());
    S.leaves = S.leaves.filter((l) => {
      l.x += (l.vx + Math.sin(S.t * 1.3 + l.ph) * 18) * dt;
      l.y += l.vy * dt;
      l.rot += l.spin * dt;
      if (l.y > g.h + 20 || l.x > g.w + 20) return false;
      x.save();
      x.translate(l.x, l.y);
      x.rotate(l.rot);
      x.scale(1, 0.55 + 0.45 * Math.abs(Math.sin(S.t * 2 + l.ph)));
      x.fillStyle = l.hue < 0.5 ? "rgba(122,96,40,0.85)" : "rgba(86,92,44,0.85)";
      x.beginPath();
      x.ellipse(0, 0, l.s * 1.6, l.s, 0, 0, 6.283);
      x.fill();
      x.restore();
      return true;
    });
    // birds cross the sky every so often
    S.nextFlock -= dt;
    if (!S.flock && S.nextFlock <= 0) {
      startFlock();
      S.nextFlock = 22 + rnd() * 26;
    }
    const f = S.flock;
    if (f) {
      f.x += f.dir * f.v * dt;
      f.y += f.drift * dt;
      x.strokeStyle = "rgba(28,22,16,0.72)";
      x.lineCap = "round";
      for (const b of f.birds) {
        const bx = f.x + b.dx * f.dir;
        const by = f.y + b.dy;
        const flap = Math.sin(S.t * 9 + b.ph);
        const span = 5.5 * b.s;
        x.lineWidth = 1.3 * b.s;
        x.beginPath();
        x.moveTo(bx - span, by - flap * 3 * b.s);
        x.quadraticCurveTo(bx - span * 0.4, by - 1.5 - flap * 1.2, bx, by);
        x.quadraticCurveTo(bx + span * 0.4, by - 1.5 - flap * 1.2, bx + span, by - flap * 3 * b.s);
        x.stroke();
      }
      if (f.x < -260 || f.x > g.w + 260) S.flock = null;
    }
  }

  function mount() {
    if (S.root || !D.body || quiet()) return;
    if (!S.style) {
      S.style = D.createElement("style");
      S.style.id = "mz-style";
      S.style.textContent = CSS;
      D.head.appendChild(S.style);
    }
    const root = D.createElement("div");
    root.className = "mz-root";
    root.setAttribute("aria-hidden", "true");
    const par = D.createElement("div");
    par.className = "mz-par";
    for (const cls of [
      "mz-paint",
      "mz-sun",
      "mz-rays",
      "mz-mist is-a",
      "mz-mist is-b",
      "mz-mist is-c",
      "mz-shade",
    ]) {
      const el = D.createElement("div");
      el.className = cls;
      par.appendChild(el);
    }
    root.appendChild(par);
    const canvas = D.createElement("canvas");
    canvas.className = "mz-life";
    root.appendChild(canvas);
    S.root = root;
    S.canvas = canvas;
    S.seed = ((Date.now() & 0xffff) * 2654435761) >>> 0 || 7;
    D.body.insertBefore(root, D.body.firstChild);
    layout();
    S.onResize = () => layout();
    S.onMove = (e) => {
      if (e.pointerType && e.pointerType !== "mouse") return;
      const g = S.geo;
      if (!g || !S.root) return;
      const px = (e.clientX / g.w - 0.5) * -14;
      const py = (e.clientY / g.h - 0.5) * -9;
      S.root.style.setProperty("--mz-px", `${px.toFixed(1)}px`);
      S.root.style.setProperty("--mz-py", `${py.toFixed(1)}px`);
    };
    S.onVis = () => {
      if (!S.root) return;
      const hidden = D.visibilityState === "hidden";
      S.root.classList.toggle("is-paused", hidden);
      if (hidden) {
        W.cancelAnimationFrame(S.raf);
        S.raf = 0;
      } else if (!S.raf) {
        S.last = 0;
        S.raf = W.requestAnimationFrame(frame);
      }
    };
    W.addEventListener("resize", S.onResize, { passive: true });
    W.addEventListener("pointermove", S.onMove, { passive: true });
    D.addEventListener("visibilitychange", S.onVis);
    W.requestAnimationFrame(() => root.classList.add("is-on"));
    S.raf = W.requestAnimationFrame(frame);
  }

  function unmount() {
    if (S.raf) W.cancelAnimationFrame(S.raf);
    S.raf = 0;
    if (S.onResize) W.removeEventListener("resize", S.onResize);
    if (S.onMove) W.removeEventListener("pointermove", S.onMove);
    if (S.onVis) D.removeEventListener("visibilitychange", S.onVis);
    if (S.root && S.root.parentNode) S.root.parentNode.removeChild(S.root);
    S.root = null;
    S.canvas = null;
    S.flock = null;
    S.leaves = [];
    S.motes = [];
  }

  W.TarikManzara = {
    mount,
    unmount,
    get mounted() {
      return Boolean(S.root);
    },
  };

  if (SCRIPT && SCRIPT.getAttribute("data-auto") === "1") {
    if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", mount, { once: true });
    else mount();
  }
})(typeof window !== "undefined" ? window : undefined);
