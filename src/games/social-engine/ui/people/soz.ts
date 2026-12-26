// The few words that can be thrown across the pavement, on the glass: a small button while somebody is near enough to hear, and two to four words once it
// has been pressed. They go away by themselves, by walking on, or with whoever they were meant for. What is said, and what comes of it, is decided in
// sim/people/sokak.ts and stands over the heads. It comes after the first screen (core/late.ts).
import type { World } from "../../core/types.ts";
import { dative } from "../../core/suffix.ts";
import { type Soz, soyle, yakin } from "../../sim/people/sokak.ts";
import { SOZLER } from "../../world/people/sokak.ts";
import { esc } from "../esc.ts";
import { icon } from "../icons.ts";

const PIC: Record<Soz, string> = { selam: "hsalla", satas: "laf", yatistir: "el", goster: "bel" };
/** How long the words stay out, and how long the button outlives whoever has just gone by. */
const OUT = 6500,
  REST = 420;
let kim = "",
  until = 0,
  last = -1e9;
export const sozAcik = (now: number): boolean => until > now;
export const sozKapa = (): void => void (until = 0);
/** Once per frame of the cards: what stands there now. `off`: there is something else in front of the eyes. */
export function sozCiz(w: World, el: HTMLElement, now: number, off: boolean): void {
  const near = off ? null : yakin(w, until > now ? kim : "");
  if (near) last = now;
  if (off || !near) until = 0;
  const open = until > now,
    h = off || now - last > REST ? "" : !open ? `<button type="button" class="horn soz-ac" data-s="ac" aria-label="Söz at: ${esc(near?.n.title ?? "")}" title="Söz at (Q)">${icon("laf", 2)}<span>${esc(near?.n.title ?? "")}</span><kbd>Q</kbd></button>` : `<div class="soz-ler" role="group" aria-label="${esc(dative(near!.n.title))}"><b>${esc(near!.iki ? near!.iki.map((n) => n.title).join(" · ") : near!.n.title)}</b>${near!.can.map((k, i) => `<button type="button" data-s="${k}">${icon(PIC[k], 1.5)}<span>${SOZLER[k]}</span><kbd>${i + 1}</kbd></button>`).join("")}</div>`;
  if (el.dataset.h !== h && (h || el.dataset.h)) {
    el.dataset.h = h;
    if (h) el.innerHTML = h;
  }
  el.hidden = !h;
}
/** One of the words, or the button that brings them out. Gives back a line for the player alone, if there is one. */
export function sozBas(w: World, what: string, now: number): string {
  if (what === "ac") {
    const near = yakin(w);
    if (near) [kim, until] = [near.n.id, now + OUT];
    return "";
  }
  until = 0;
  return soyle(w, what as Soz, kim);
}
/** A key while the words are out, or the one that brings them. Null: it was not meant for this. */
export function sozTus(w: World, code: string, key: string, now: number): string | null {
  if (until <= now) return code === "KeyQ" && yakin(w) ? sozBas(w, "ac", now) : null;
  if (code === "Escape") return sozKapa(), "";
  const can = yakin(w, kim)?.can ?? [],
    k = code === "KeyQ" ? can[0] : can[Number(key) - 1];
  return k ? sozBas(w, k, now) : null;
}
