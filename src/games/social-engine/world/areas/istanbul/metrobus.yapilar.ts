// The way up to the metrobus, as it stands in the street: stairs with yellow rails, the covered bridge over the road, a red sign one can read from the
// corner. One drawing for each station that a quarter has (world/metrobus.ts: MB); the quarter puts it in its own list of pictures under the name `metrobus`.
import type { Komut, Resim } from "../../plan.ts";
import { her } from "../ortak.yapilar.ts";

const SARI = "#ffcf33", KIRMIZI = "#c8232f", CELIK = "#8f98b0", CAM = "#8fd0ec";
/** Stairs `en` wide, from the pavement up to the deck: nine steps, each a little narrower than the one before it. */
const merdiven = (x: number, y: number, en: number): Komut[] => [
  ["blok", x, y, en, 30, "#4f5670"],
  ...Array.from({ length: 9 }, (_, i): Komut[] => { const v = 8 - i, pay = Math.round(v * 0.55); return [["r", x + 3 + pay, y + 28 - v * 3, en - 6 - pay * 2, 2, i % 2 ? "#c9c2b4" : "#dcd6c8"], ["r", x + 3 + pay, y + 30 - v * 3, en - 6 - pay * 2, 1, "#8d8798"]]; }).flat(),
  ["l", x + 2, y + 29, x + 7, y + 2, SARI], ["l", x + en - 3, y + 29, x + en - 8, y + 2, SARI], ["l", x + Math.floor(en / 2), y + 29, x + Math.floor(en / 2), y + 3, SARI],
];
/** The bridge above: a glass gallery on two steel legs, a red roof. */
const gecit = (w: number, y: number): Komut[] => [
  ["r", 5, y + 14, 3, 31, CELIK], ["r", w - 8, y + 14, 3, 31, CELIK], ["blok", 1, y, w - 2, 15, "#d8dce8"],
  ...her(Array.from({ length: Math.floor((w - 6) / 9) }, (_, i) => 4 + i * 9), (x): Komut[] => [["r", x, y + 3, 7, 8, CAM], ["r", x + 1, y + 3, 2, 6, "#d8f2fc"]]),
  ["r", 1, y - 4, w - 2, 5, KIRMIZI], ["r", 1, y - 4, w - 2, 1, "#ff6a70"],
];
const giris = (w: number, en: number, ad = true): Resim => ({
  w, h: 64, ox: 0, oy: -64, sh: [w / 2, 58, w / 2 - 2, 4],
  ciz: [...gecit(w, 16), ...merdiven(Math.round((w - en) / 2), 31, en), ...(ad ? [["levha", w / 2, 1, "METROBÜS", KIRMIZI, "#ffffff"] as Komut] : [])],
  ...(ad ? { parlak: [[Math.round(w / 2) - 28, 0, 56, 12]] as Resim["parlak"] } : {}), projektor: [[w / 2, 48, 30, "#ffe6b0"]],
  gece: her(Array.from({ length: Math.floor((w - 6) / 9) }, (_, i) => 4 + i * 9), (x): Komut[] => [["r", x, 19, 7, 8, "#ffe6a8"]]),
});
/** Edirnekapı, by the walls; Ayvansaray, under the road that goes over the Golden Horn. */
export const EDIRNEKAPI = giris(64, 40);
export const AYVANSARAY = giris(64, 40);
/** Söğütlüçeşme: at the head of a lane two cells wide, and a board over the mouth of it for whoever comes along the avenue. */
export const SOGUTLUCESME = giris(40, 32, false);
export const TABELA: Resim = {
  w: 60, h: 51, ox: 0, oy: -51,
  ciz: [["r", 10, 6, 3, 44, CELIK], ["r", 47, 6, 3, 44, CELIK], ["levha", 30, 0, "METROBÜS", KIRMIZI, "#ffffff"], ["blok", 21, 14, 18, 13, "#1f58b8"], ...her([29], (x): Komut[] => [["r", x, 17, 2, 8, "#ffffff"], ["r", x - 2, 19, 6, 1, "#ffffff"], ["r", x - 1, 18, 4, 1, "#ffffff"], ["r", x - 3, 20, 2, 1, "#ffffff"], ["r", x + 3, 20, 2, 1, "#ffffff"]])],
  parlak: [[2, 0, 56, 28]],
};
