// Drawings every city has: buses, minibuses, stalls, rocks, a flag on its pole; and the pieces landmarks are put together from. A quarter calls them in
// its own list of pictures (`dolmus: dolmus("#ffc21f")`) and names them in `look.decor`. What stands in one place only is drawn in that place's own file.
import type { Komut, Resim } from "../plan.ts";

/** The same stroke, once for every x. */
export const her = (xs: number[], f: (x: number) => Komut[]): Komut[] => xs.flatMap(f);
/** A colour a step darker (k below 1) or lighter (above 1). */
export function ton(renk: string, k: number): string {
  const v = parseInt(renk.slice(1), 16),
    c = (q: number): number => Math.max(0, Math.min(255, Math.round(k > 1 ? q + (255 - q) * (k - 1) : q * k)));
  return `#${((c((v >> 16) & 255) << 16) | (c((v >> 8) & 255) << 8) | c(v & 255)).toString(16).padStart(6, "0")}`;
}

// ---- pieces ----
/** A row of the same windows, evenly from x0 to x1; one row for every y. */
export function pencereler(x0: number, x1: number, adet: number, ys: number[], w: number, h: number, pervaz: string, tur: "cam" | "kemer" = "cam"): Komut[] {
  const ara = adet > 1 ? (x1 - x0 - w) / (adet - 1) : 0;
  return ys.flatMap((y) => Array.from({ length: adet }, (_, i): Komut => [tur, Math.round(x0 + i * ara), y, w, h, pervaz]));
}
/** A minaret by its middle: its foot, how tall, how many galleries. */
export function minare(cx: number, taban: number, boy: number, serefe = 1, tas = "#ece2cc", kulah = "#93a6b8"): Komut[] {
  const tepe = taban - boy,
    govde = tepe + 26;
  return [
    ["govde", cx - 5, govde, 10, boy - 26, tas], ["kulah", cx, tepe + 4, govde + 1, 6, kulah, 0.1], ["l", cx, tepe, cx, tepe + 4, "#ffd23f"],
    ...Array.from({ length: serefe }, (_, i): Komut[] => {
      const y = govde + 24 + i * Math.round((boy - 60) / (serefe + 0.4));
      return [["r", cx - 9, y, 18, 5, ton(tas, 0.92)], ["r", cx - 9, y + 5, 18, 3, ton(tas, 1.5)], ["r", cx - 7, y + 8, 14, 2, ton(tas, 0.82)], ...her([cx - 7, cx - 3, cx + 1, cx + 5], (x): Komut[] => [["r", x, y + 2, 1, 3, ton(tas, 0.6)]])];
    }).flat(),
  ];
}
/** The flag on its pole: where the pole stands, how tall it is. */
export const bayrak = (x: number, taban: number, boy: number): Komut[] => [
  ["r", x, taban - boy, 2, boy, "#d8dce8"], ["r", x + 2, taban - boy + 1, 22, 14, "#e0202e"], ["r", x + 2, taban - boy + 1, 22, 1, "#ff5a62"], ["r", x + 22, taban - boy + 1, 2, 14, "#b01522"],
  ["satir", x + 6, taban - boy + 4, [".xxx....", "xx......", "x....x..", "x...xxx.", "x....x..", "xx......", ".xxx...."], { x: "#ffffff" }],
];

// ---- whole things ----
/** The city's bus at its stop, seven cells long: put it on the pavement's edge and its cells into `solid`. */
export const otobus = (renk: string, serit = "#fff2ea"): Resim => ({
  w: 146, h: 52, ox: 0, oy: -46, sh: [73, 46, 68, 4],
  ciz: [
    ["r", 2, 8, 140, 36, renk], ["r", 5, 5, 132, 4, "#f0e8e8"], ["r", 2, 28, 140, 3, serit], ["r", 2, 40, 140, 4, ton(renk, 0.62)], ["r", 2, 8, 140, 1, ton(renk, 1.4)],
    ...her([7, 23, 39, 71, 87, 103], (x): Komut[] => [["r", x, 12, 14, 13, "#2f5f94"], ["r", x + 1, 13, 4, 8, "#9fe4f8"]]), ...her([55, 119], (x): Komut[] => [["r", x, 12, 13, 28, "#24406a"], ["r", x + 6, 12, 1, 28, "#d8dfe8"], ["r", x + 1, 13, 3, 10, "#9fe4f8"]]), ["r", 135, 12, 7, 15, "#2f5f94"], ["r", 136, 13, 2, 9, "#9fe4f8"],
    ["r", 76, 6, 44, 5, "#1a1624"], ["r", 79, 8, 38, 1, "#ffb84a"], ["r", 140, 33, 2, 4, "#fff6c0"], ["r", 2, 33, 2, 4, "#ffb0a0"],
    ["e", 28, 44, 6, 6, "#1a1624"], ["e", 28, 44, 3, 3, "#b8b4c4"], ["e", 110, 44, 6, 6, "#1a1624"], ["e", 110, 44, 3, 3, "#b8b4c4"],
  ],
  gece: [...her([7, 23, 39, 71, 87, 103], (x): Komut[] => [["r", x, 12, 14, 13, "#ffe9b0"], ["r", x + 3, 17, 5, 8, "#c89a5a"]]), ["r", 76, 6, 44, 5, "#1a1624"], ["r", 79, 8, 38, 1, "#ffd23f"], ["r", 140, 33, 2, 4, "#ffffff"]],
  parlak: [[7, 12, 46, 13], [71, 12, 46, 13], [76, 6, 44, 5]], projektor: [[140, 38, 26, "#ffe9b0"]],
});
/** A minibus that leaves when it is full, three cells long: Istanbul's yellow one, Ankara's and İzmir's in their own colours. */
export const dolmus = (renk: string): Resim => ({
  w: 64, h: 42, ox: 0, oy: -34, sh: [32, 36, 29, 4],
  ciz: [
    ["r", 3, 10, 57, 24, renk], ["r", 6, 7, 48, 4, ton(renk, 1.3)], ["r", 58, 18, 4, 16, renk], ["r", 3, 24, 59, 2, "#1a1624"], ["r", 3, 31, 59, 3, ton(renk, 0.82)],
    ...her([7, 17, 27, 37], (x): Komut[] => [["r", x, 12, 8, 9, "#2f5f94"], ["r", x + 1, 13, 2, 5, "#9fe4f8"]]), ["r", 48, 12, 11, 10, "#2f5f94"], ["r", 49, 13, 3, 6, "#9fe4f8"], ["r", 46, 12, 1, 20, ton(renk, 0.7)], ["r", 36, 22, 1, 10, ton(renk, 0.7)],
    ["r", 16, 1, 30, 7, "#1f3f8a"], ["r", 18, 3, 26, 1, "#ffffff"], ["r", 20, 5, 18, 1, "#ffe08a"], ["r", 60, 26, 2, 3, "#fff6c0"], ["r", 3, 26, 2, 3, "#e0303a"],
    ["e", 15, 34, 5, 5, "#1a1624"], ["e", 15, 34, 2.4, 2.4, "#b8b4c4"], ["e", 49, 34, 5, 5, "#1a1624"], ["e", 49, 34, 2.4, 2.4, "#b8b4c4"],
  ],
  gece: [["r", 60, 26, 2, 3, "#ffffff"], ["r", 16, 1, 30, 7, "#3a6fe0"], ["r", 18, 3, 26, 1, "#ffffff"], ["r", 20, 5, 18, 1, "#ffe08a"], ...her([7, 17, 27, 37], (x): Komut[] => [["r", x, 12, 8, 9, "#ffe0a0"]])],
  parlak: [[16, 1, 30, 7], [7, 12, 38, 9]],
});
/** Fish on ice under an awning, and the scales. `yazi`: five letters at most. */
export const balikTezgahi = (yazi: string, tente = "#e0303a"): Resim => ({
  w: 64, h: 44, ox: -4, oy: -32, sh: [31, 39, 28, 4],
  ciz: [
    ["r", 4, 8, 2, 32, "#8a5530"], ["r", 56, 8, 2, 32, "#8a5530"], ...her([2, 14, 26, 38, 50], (x): Komut[] => [["r", x, 3, 6, 9, tente], ["r", x + 6, 3, 6, 9, "#ffffff"]]), ["r", 2, 3, 58, 1, "#fff2d0"],
    ["blok", 3, 24, 56, 6, "#dff2fa"], ["blok", 3, 30, 56, 11, "#2f6a8a"],
    ...her([6, 15, 24], (x): Komut[] => [["e", x + 3, 26, 4, 1.8, "#9fb4c8"], ["r", x + 7, 25, 2, 3, "#7f94aa"], ["p", x + 1, 25, "#1a1020"]]), ...her([34, 42], (x): Komut[] => [["e", x + 3, 26, 3.4, 1.6, "#ff8a6a"], ["p", x + 1, 25, "#1a1020"]]), ["r", 49, 25, 8, 2, "#ffb0a0"], ["r", 49, 28, 8, 1, "#f0d8c0"],
    ["r", 46, 14, 1, 8, "#c3cce0"], ["r", 42, 14, 9, 1, "#c3cce0"], ["e", 46, 21, 4, 2, "#e8c040"], ["harf", 10, 32, yazi, "#ffffff"],
  ],
});
/** Jars in a row on a crate, lit from behind in the evening: pickles, or sweets, or spices. */
export const kavanozlar = (a = "#9ac83a", b = "#e06a8a"): Resim => ({
  w: 48, h: 32, ox: -4, oy: -20, sh: [24, 27, 20, 3],
  ciz: [
    ["blok", 3, 18, 42, 11, "#8a5530"], ...her([5, 15, 25, 35], (x): Komut[] => [["r", x, 6, 8, 12, x % 20 === 5 ? a : b], ["r", x + 1, 7, 2, 8, "#fff6df"], ["r", x, 4, 8, 2, "#c03038"]]),
    ...her([8, 20, 32], (x): Komut[] => [["r", x, 21, 7, 5, "#6a3f24"]]),
  ],
  gece: her([5, 15, 25, 35], (x): Komut[] => [["r", x, 6, 8, 12, ton(x % 20 === 5 ? a : b, 1.3)], ["r", x + 1, 7, 2, 8, "#fff6df"]]),
  parlak: [[5, 6, 38, 12]],
});
/** A cloth on the grass, tea in a flask. */
export const ortu = (renk: string): Resim => ({
  w: 36, h: 20, ox: -6, oy: -6,
  ciz: [["r", 2, 5, 32, 12, renk], ...her([4, 12, 20, 28], (x): Komut[] => [["r", x, 5, 3, 12, "#fff2e0"]]), ["r", 2, 9, 32, 2, "#fff2e0"], ["r", 9, 2, 5, 9, "#3f9a5a"], ["r", 9, 1, 5, 2, "#d8dfe8"], ["e", 24, 11, 3, 2, "#c89a5a"], ["r", 19, 8, 2, 3, "#c22a2a"]],
});
/** Rocks at the foot of a quay. */
export const kayalar = (): Resim => ({
  w: 84, h: 24, ox: 0, oy: -14,
  ciz: [
    ["e", 12, 15, 11, 7, "#7f7a92"], ["e", 10, 12, 7, 4, "#a29cb4"], ["e", 32, 14, 12, 8, "#8d87a0"], ["e", 29, 11, 7, 4, "#b0aac0"], ["e", 52, 16, 10, 6, "#76718a"], ["e", 50, 14, 6, 3, "#9a94ae"], ["e", 70, 14, 12, 8, "#87819a"], ["e", 67, 11, 7, 4, "#aaa4bc"],
    ["r", 4, 20, 16, 1, "#5f8f62"], ["r", 24, 21, 16, 1, "#5f8f62"], ["r", 62, 21, 16, 1, "#5f8f62"],
  ],
});
/** A flag on a tall pole in a stone foot, for the middle of a square. */
export const bayrakDiregi = (): Resim => ({ w: 34, h: 104, ox: -3, oy: -92, sh: [8, 98, 8, 3], ciz: [...bayrak(6, 96, 92), ["blok", 2, 93, 11, 8, "#a89c98"]] });
