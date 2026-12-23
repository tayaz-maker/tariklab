// Apartman · the neighbours. Sixteen sculpted heads, lit and photographed like a
// portrait sitting; the studio that builds them is scripts/apartman-studyo/.
// Moods: 0 angry, 1 cold, 2 fair, 3 warm.

/** The colour behind each sitter: [where the light falls, where it ends]. */
const ZEMIN = {
  r0: ["#6d6a45", "#1b1b12"], r1: ["#7d6583", "#221828"], r2: ["#2f6270", "#0b1a20"], r3: ["#2f6455", "#0a1b17"],
  r4: ["#8a3033", "#240b0e"], r5: ["#a8662a", "#2a1609"], r6: ["#767032", "#1c1b0d"], r7: ["#7c2f45", "#210a12"],
  r8: ["#8f2a24", "#220909"], r9: ["#1f6a58", "#071e18"], r10: ["#a07a3a", "#281b0b"], r11: ["#6a2a45", "#1b0913"],
  r12: ["#4a3f93", "#120e29"], r13: ["#3f6078", "#0d161e"], r14: ["#6a5f55", "#161311"], r15: ["#56687a", "#11171d"],
};
export const YUZLER = Object.keys(ZEMIN);
const taban = (id) => (ZEMIN[id] ? id : "r12");
export const yuzZemin = (id) => ZEMIN[taban(id)];
/** `buyuk` is the 720 px print, otherwise the 256 px one. */
export const yuzDosya = (id, m = 2, buyuk = false) => `./gorsel/yuz/${buyuk ? "b" : "k"}/${taban(id)}-${Math.max(0, Math.min(3, m | 0))}.webp`;

/** Head-and-shoulders portrait. `sade` leaves out the studio backdrop for use on scenes. */
export function yuz(id, m = 2, { sade = false, sinif = "", etiket = "", buyuk = false } = {}) {
  const [a, b] = yuzZemin(id);
  return `<span class="yuz ${sade ? "sade" : ""} ${sinif}" style="--z1:${a};--z2:${b}"><img src="${yuzDosya(id, m, buyuk)}" alt="${etiket}" width="120" height="134" decoding="${buyuk ? "async" : "sync"}" draggable="false"></span>`;
}
/** Fetches the small prints one after another once the page is idle, so a change of mood never flashes.
 *  A slow or metered connection is left alone: there each print comes when it is first needed. */
export function yuzleriIsit() {
  const ag = navigator.connection;
  if (ag?.saveData || /2g|3g/.test(ag?.effectiveType || "")) return;
  const sira = [2, 3, 1, 0].flatMap((m) => YUZLER.map((id) => yuzDosya(id, m))).concat(YUZLER.map((id) => `./gorsel/oda/${id}.webp`));
  const bosta = window.requestIdleCallback || ((f) => setTimeout(f, 60));
  const sonraki = () => { const src = sira.shift(); if (!src) return; const i = new Image(); i.decoding = "async"; i.fetchPriority = "low"; i.onload = i.onerror = () => bosta(sonraki); i.src = src; };
  bosta(sonraki); bosta(sonraki);
}
