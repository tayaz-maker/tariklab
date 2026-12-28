// The cards of Warsaw (render/varsova, drawn by Astra; hung up by ui/street/varsova.ts, ui/scene.ts and ui/phone.ts): each fills its frame, comes out the
// same for the same question, and there is one for every town a Polish family can live in.
import test from "node:test";
import assert from "node:assert/strict";
import { Pix } from "../render/pix.ts";
import { dairePic } from "../render/varsova/daire.ts";
import { dersPic } from "../render/varsova/ders.ts";
import { varsovaDuvar } from "../render/varsova/duvar.ts";
import { memleket } from "../render/varsova/memleket.ts";
import { nikahPic } from "../render/varsova/nikah.ts";
import { TOPRAK_PL } from "../ui/scene.ts";
import { TOWNS_PL } from "../world/family/pl.ts";

const VAKIT = ["gun", "aksam", "gece"] as const, KARE = [0, 1, 2, 3];
const nokta = (w: number, h: number, ciz: (g: Pix) => void): number[] => {
  const g = new Pix(w, h);
  ciz(g);
  return [...g.d];
};
/** Drawn twice, it is the same; and down to `alt` nothing of it is left empty. */
function bak(ad: string, w: number, h: number, alt: number, ciz: (g: Pix) => void): string {
  const a = nokta(w, h, ciz);
  assert.deepEqual(a, nokta(w, h, ciz), ad);
  assert.equal(a.slice(0, w * alt).filter((q) => q < 0).length, 0, `${ad}: a hole in it`);
  assert.ok(new Set(a).size > 12, `${ad}: hardly drawn`);
  return a.join();
}

test("every card fills its frame, is the same each time, and no two are alike", () => {
  const gordum = new Map<string, string>(), yeni = (ad: string, q: string): void => {
    assert.ok(!gordum.has(q), `${ad} is ${gordum.get(q)}`);
    gordum.set(q, ad);
  };
  for (const v of VAKIT) for (const kar of [false, true]) yeni(`duvar ${v} ${kar}`, bak(`duvar ${v} ${kar}`, 60, 104, 104, (g) => varsovaDuvar(g, v, kar)));
  for (const t of TOWNS_PL) for (const v of VAKIT) yeni(`${t.id} ${v}`, bak(`${t.id} ${v}`, 176, 70, 60, (g) => memleket(g, t.id, v)));
  for (const hal of ["liste", "salon", "gise", "pasaport"] as const) yeni(hal, bak(hal, 176, 70, 70, (g) => dairePic(g, hal, 0)));
  for (const hal of ["beyan", "salon", "kapi"] as const) yeni(`nikah ${hal}`, bak(`nikah ${hal}`, 176, 70, 70, (g) => nikahPic(g, hal, 0)));
  for (const dil of ["pl", "tr"] as const) yeni(`ders ${dil}`, bak(`ders ${dil}`, 176, 70, 70, (g) => dersPic(g, dil)));
  assert.deepEqual(Object.keys(TOPRAK_PL).sort(), TOWNS_PL.map((t) => t.id).sort());
});

test("the slow film moves, and only a little", () => {
  const film = (ad: string, ciz: (g: Pix, i: number) => void): void => {
    const l = KARE.map((i) => nokta(176, 70, (g) => ciz(g, i))), fark = l.map((q, i) => q.filter((v, j) => v !== l[(i + 1) % 4][j]).length);
    assert.ok(fark.some((n) => n > 0), `${ad} stands still`);
    assert.ok(fark.every((n) => n < 176 * 70 * 0.06), `${ad}: ${fark}`);
  };
  for (const hal of ["liste", "salon", "gise", "pasaport"] as const) film(hal, (g, i) => dairePic(g, hal, i));
  for (const hal of ["beyan", "salon", "kapi"] as const) film(`nikah ${hal}`, (g, i) => nikahPic(g, hal, i));
});
