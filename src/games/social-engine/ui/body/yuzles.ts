// Having it out with the voice, drawn and handled: a pavement at night on the grid of the street, the words over it in letters that can be read, a
// finger above or below oneself, a swipe, two big buttons or the keys. What goes on is decided in sim/body/yuzles.ts; this only shows it. Whoever would
// rather not see things move finds the same evening answered with dice, one button further down. It comes after the first screen (core/late.ts).
import type { World } from "../../core/types.ts";
import { impactAlpha } from "../../render/motion.ts";
import { hash } from "../../core/rng.ts";
import { minuteOf } from "../../core/time.ts";
import { Pix, blend, hex } from "../../render/pix.ts";
import { momentView } from "../../sim/work/career.ts";
import { halt } from "../../sim/body/habit.ts";
import { dogrular } from "../../sim/body/sabah.ts";
import { SOKAK, puan, serit, yuzAdim, yuzBasla, type Yuz } from "../../sim/body/yuzles.ts";
import { YUZLES } from "../../world/body/sabah.ts";
import { esc } from "../esc.ts";
import { stamp } from "../scene.ts";

let now: { s: Yuz; step: (d: number) => void; quit: () => void } | null = null;
export const yuzlesiyor = (): boolean => !!now;
/** What is going on in it, for whoever looks on (the automatic player). */
export const yuzDurum = (): Yuz | null => now?.s ?? null;
/** A key while it goes on. True: it was meant for this. */
export function yuzlesKey(code: string): boolean {
  if (!now) return false;
  if (code === "ArrowUp" || code === "KeyW") now.step(-1);
  else if (code === "ArrowDown" || code === "KeyS") now.step(1);
  else if (code === "Escape") now.quit();
  else return false;
  return true;
}
/** The street behind it, twice as long as what is seen of it, so that it can go round. */
function street(): HTMLCanvasElement {
  const { en: EN, boy: BOY } = SOKAK,
    g = new Pix(EN * 2, BOY);
  g.r(0, 0, EN * 2, BOY, hex("#1a1244"));
  for (let l = 0; l < SOKAK.seritler; l++) {
    const y = serit(l) - 7;
    g.r(0, y, EN * 2, 14, hex(l % 2 ? "#2a1f63" : "#251a58")).r(0, y + 13, EN * 2, 1, hex("#1a1244"));
    for (let i = 0; i < 26; i++) {
      const x = Math.floor(hash(l, i, 3) * EN * 2);
      g.r(x, y + 2 + Math.floor(hash(l, i, 5) * 9), 3 + Math.floor(hash(l, i, 7) * 6), 1, hex(l % 2 ? "#33277a" : "#2e2270"));
    }
    for (let x = (l * 11) % 28; x < EN * 2; x += 28) g.r(x, y, 1, 13, hex("#1e154c"));
  }
  // what is left of a neon sign, in the wet of it
  for (const [x, c] of [[40, "#ff2e88"], [150, "#2fd6e6"], [262, "#ffd23f"]] as const)
    for (let y = 2; y < BOY - 2; y++) {
      const wide = 5 + Math.floor(hash(x, y >> 1, 9) * 9);
      for (let k = -wide; k <= wide; k++) g.p(x + k, y, blend(g.at(x + k, y), hex(c), 0.17 * (1 - Math.abs(k) / (wide + 1))));
    }
  return g.canvas();
}
/** Have it out. `done` is told how it went, from nought to one; null for whoever walked off. */
export function yuzles(w: World, done: (score: number | null) => void): void {
  const { en: EN, boy: BOY } = SOKAK,
    el = document.getElementById("panel")!,
    p = w.player,
    v = momentView(w)!,
    four = halt(w, minuteOf(w)),
    still = matchMedia("(prefers-reduced-motion: reduce)").matches,
    s = yuzBasla({
      seed: (w.seed ^ (minuteOf(w) * 2654435761)) >>> 0, laf: v.text.replace(/^[^“]*“|”[^”]*$/g, ""), gercek: dogrular(w), istek: p.huy?.istek ?? 50,
      ac: four.includes("ac"), kizgin: four.includes("kizgin"), yalniz: four.includes("yalniz"), yorgun: four.includes("yorgun"),
    });
  el.innerHTML = `<div class="sheet card an yuz"><p class="eyebrow">${esc(v.title)}</p>
    <div class="yuz-alan"><canvas aria-label="Gece, kaldırım; laflar karşıdan geliyor"></canvas><p class="yuz-bas">${esc(YUZLES.basla)}</p></div>
    <div class="yuz-alt"><button type="button" class="btn" data-y="-1" aria-label="Yukarı">▲</button><div><p class="yuz-say"></p><div class="menu"><button type="button" data-y="basla" class="primary">Başla</button><button type="button" data-y="dur">Zarla geç</button></div></div><button type="button" class="btn" data-y="1" aria-label="Aşağı">▼</button></div></div>`;
  const cv = el.querySelector("canvas")!,
    say = el.querySelector<HTMLElement>(".yuz-say")!,
    low = document.createElement("canvas"),
    back = street(),
    me = [0, 1].map((step) => {
      const c = document.createElement("canvas");
      c.width = c.height = 44;
      stamp(c.getContext("2d")!, p.look, 20, 40, { dir: 2, pose: step ? "walk" : "idle", step });
      return c;
    });
  // whoever says it all: one's own outline at the far end, walking the other way
  const shade = [0, 1].map((step) => {
    const c = document.createElement("canvas");
    c.width = c.height = 44;
    const q = c.getContext("2d")!;
    stamp(q, p.look, 20, 40, { dir: 2, pose: "walk", step, flip: true });
    q.globalCompositeOperation = "source-atop";
    q.fillStyle = "#0e0730";
    q.fillRect(0, 0, 44, 44);
    return c;
  });
  let its = serit(2);
  low.width = EN;
  low.height = BOY;
  const lc = low.getContext("2d")!,
    c = cv.getContext("2d")!;
  let on = false,
    ask = 0,
    last = 0,
    ended = 0,
    k = 1;
  const fit = (): void => {
      const width = cv.parentElement!.clientWidth,
        dpr = Math.min(3, window.devicePixelRatio || 1);
      k = (width * dpr) / EN;
      if (cv.width !== Math.round(EN * k)) {
        cv.width = Math.round(EN * k);
        cv.height = Math.round(BOY * k);
        cv.style.height = `${(BOY * width) / EN}px`;
      }
    },
    draw = (): void => {
      fit();
      const off = still ? 0 : Math.floor((s.t * s.hiz) / 1.6) % (EN * 2);
      lc.drawImage(back, -off, 0);
      if (off > EN) lc.drawImage(back, EN * 2 - off, 0);
      for (const q of s.gelen) if (q.k !== "soz") {
        const x = Math.round(q.x),
          y = serit(q.l);
        lc.fillStyle = q.k === "nefes" ? "#ffe6a0" : "#ffd23f";
        lc.fillRect(x, y - 5, 9, 10);
        lc.fillStyle = q.k === "nefes" ? "#8a5a3a" : "#fff6c8";
        lc.fillRect(x + 4, y - 5, 1, 10);
        lc.fillRect(x, y, 9, 1);
      }
      const mouth = s.gelen.filter((q) => q.k === "soz").at(-1);
      if (mouth && on) its += Math.max(-0.7, Math.min(0.7, serit(mouth.l) - its));
      lc.drawImage(shade[!still && on && Math.floor(s.t * 4) % 2 ? 1 : 0], EN - 34, Math.round(its) - 33);
      lc.globalAlpha = impactAlpha(s.sersem, still);
      lc.drawImage(me[!still && on && Math.floor(s.t * 5) % 2 ? 1 : 0], SOKAK.ben - 20, Math.round(s.y) - 33);
      lc.globalAlpha = 1;
      c.imageSmoothingEnabled = false;
      c.drawImage(low, 0, 0, cv.width, cv.height);
      c.font = `700 ${Math.max(11 * Math.min(3, window.devicePixelRatio || 1), 7.4 * k)}px ui-sans-serif, system-ui, sans-serif`;
      c.textBaseline = "middle";
      for (const q of s.gelen) {
        if (q.k === "nefes") continue;
        const y = serit(q.l) * k,
          word = q.t,
          tw = c.measureText(word).width,
          x = q.k === "soz" ? q.x * k : (q.x + 11) * k,
          wide = q.k === "soz" ? q.w * k : tw + 6 * k; // as wide as it is to be walked round, and no wider
        c.globalAlpha = q.al ? 0.35 : 1;
        c.fillStyle = q.k === "soz" ? "#3a1a5e" : "#5a3a12";
        c.fillRect(x, y - 5.4 * k, wide, 10.8 * k);
        c.fillStyle = q.k === "soz" ? "#ff6aa8" : "#ffd23f";
        c.fillRect(x, y - 5.4 * k, wide, k);
        c.fillRect(x, y + 4.4 * k, wide, k);
        c.fillStyle = q.k === "soz" ? "#ffe0ee" : "#fff2c0";
        c.fillText(word, x + Math.max(3 * k, (wide - tw) / 2), y + 0.3 * k, wide - 6 * k);
      }
      c.globalAlpha = 1;
      // whoever is alone with it sees it late
      if (s.los) {
        const g = c.createLinearGradient(cv.width * 0.42, 0, cv.width * 0.78, 0);
        g.addColorStop(0, "rgba(16,8,44,0)");
        g.addColorStop(1, "rgba(16,8,44,.86)");
        c.fillStyle = g;
        c.fillRect(0, 0, cv.width, cv.height);
      }
      // whatever the dark takes, two small lights look out of it
      c.fillStyle = "#ff8fc0";
      for (const x of [EN - 18, EN - 15]) c.fillRect(x * k, (Math.round(its) - 17) * k, k, k);
      c.fillStyle = "#120a34";
      c.fillRect(0, cv.height - 2 * k, cv.width, 2 * k);
      c.fillStyle = "#7cf0c8";
      c.fillRect(0, cv.height - 2 * k, cv.width * Math.min(1, s.t / SOKAK.sure), 2 * k);
      const text = `Nefes ${s.nefes} · Doğru ${s.dogru} · Omuz ${s.carpan}`;
      if (say.textContent !== text) say.textContent = text;
    },
    stop = (score: number | null): void => {
      now = null;
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("click", press);
      done(score);
    },
    loop = (t: number): void => {
      if (!now || now.s !== s) return;
      if (!el.contains(cv)) {
        // the page under it has gone: nothing has been answered
        now = null;
        el.removeEventListener("pointerdown", down);
        el.removeEventListener("pointermove", move);
        el.removeEventListener("click", press);
        return;
      }
      const dt = Math.min(0.05, (t - last) / 1000);
      last = t;
      if (on) {
        // small slices, so that nothing is stepped through
        for (let left = dt; left > 0; left -= 1 / 60) {
          yuzAdim(s, Math.min(left, 1 / 60), ask);
          ask = 0;
        }
        if (s.bitti && !ended) ended = t;
      }
      draw();
      if (ended && t - ended > 350) return stop(puan(s));
      requestAnimationFrame(loop);
    },
    step = (d: number): void => {
      if (on) ask = d;
      else begin();
    },
    begin = (): void => {
      on = true;
      el.querySelector(".yuz-bas")?.remove();
      // its place stays, so that nothing moves under a thumb
      const b = el.querySelector<HTMLElement>('[data-y="basla"]')!;
      b.style.visibility = "hidden";
    };
  let y0: number | null = null;
  const down = (e: PointerEvent): void => {
      const b = (e.target as Element).closest<HTMLElement>("[data-y]");
      if (b) {
        // the two arrows answer to the finger at once; the others are buttons like any other
        if (Number(b.dataset.y)) {
          e.preventDefault();
          step(Number(b.dataset.y));
        }
        return;
      }
      if (!(e.target as Element).closest(".yuz-alan")) return;
      e.preventDefault();
      if (!on) return begin();
      const r = cv.getBoundingClientRect(),
        at = ((e.clientY - r.top) / r.height) * BOY;
      y0 = e.clientY;
      if (Math.abs(at - s.y) > 5) step(at < s.y ? -1 : 1);
    },
    press = (e: MouseEvent): void => {
      const y = (e.target as Element).closest<HTMLElement>("[data-y]")?.dataset.y;
      if (y === "basla") begin();
      else if (y === "dur") stop(null);
      else if (y && e.detail === 0) step(Number(y)); // from the keyboard, or by voice
    },
    move = (e: PointerEvent): void => {
      if (y0 === null || !e.buttons || !on) return;
      const d = e.clientY - y0;
      if (Math.abs(d) < 26) return;
      y0 = e.clientY;
      step(Math.sign(d));
    };
  el.addEventListener("pointerdown", down);
  el.addEventListener("pointermove", move);
  el.addEventListener("click", press);
  el.querySelector<HTMLElement>('[data-y="basla"]')!.focus({ preventScroll: true });
  now = { s, step, quit: () => stop(null) };
  last = performance.now();
  requestAnimationFrame(loop);
}
