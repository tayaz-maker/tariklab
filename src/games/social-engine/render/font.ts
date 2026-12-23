// The lettering on Daramcık's signs: capitals five pixels wide and seven tall, with the dots, hooks and tails Turkish
// needs. Each character of a glyph is one row of five pixels, written in base 32.
import { CLEAR, Pix, type Ink } from "./pix.ts";

const G: Record<string, string> = {
  A: "EHHVHHH", B: "UHHUHHU", C: "EHGGGHE", D: "SIHHHIS", E: "VGGUGGV", F: "VGGUGGG", G: "EHGNHHF", H: "HHHVHHH", I: "E44444E",
  J: "72222IC", K: "HIKOKIH", L: "GGGGGGV", M: "HRLLHHH", N: "HHPLJHH", O: "EHHHHHE", P: "UHHUGGG", Q: "EHHHLID", R: "UHHUKIH",
  S: "FGGE11U", T: "V444444", U: "HHHHHHE", V: "HHHHHA4", W: "HHHLLLA", X: "HHA4AHH", Y: "HHHA444", Z: "V1248GV",
  // nine rows: one above the line for dots and hooks, one below for tails
  "Ö": "A0EHHHHE0", "Ü": "A0HHHHHE0", "İ": "40E4444E0", "Ğ": "E0FGNHHE0", "Ç": "0EHGGHE4C", "Ş": "0FGE1HE4C", "Â": "40EHHVHH0", "Î": "A0E4444E0", "Û": "40HHHHHE0",
  0: "EHJLPHE", 1: "4C4444E", 2: "EH1248V", 3: "V2421HE", 4: "26AIV22", 5: "VGU11HE", 6: "68GUHHE", 7: "V124888", 8: "EHHEHHE", 9: "EHHF12C",
  ".": "00000CC", ",": "0000CC8", ":": "0CC0CC0", "!": "4444404", "?": "EH12404", "-": "000E000", "+": "044V440", "'": "4480000", "/": "01248G0", "·": "00CC000", "*": "44VEAHH", "%": "OP248JJ", "(": "2488842", ")": "8422248", "&": "CIK8LID",
};
const D32 = "0123456789ABCDEFGHIJKLMNOPQRSTUV";
type Glyph = { x0: number; w: number; rows: number[]; top: number };
const cut = new Map<string, Glyph>();
function glyph(ch: string): Glyph | null {
  let g = cut.get(ch);
  if (g) return g;
  const code = G[ch];
  if (!code) return null;
  const rows = [...code].map((r) => D32.indexOf(r)),
    all = rows.reduce((a, r) => a | r, 0);
  let x0 = 0,
    x1 = 4;
  while (x0 < 4 && !(all & (16 >> x0))) x0++;
  while (x1 > x0 && !(all & (16 >> x1))) x1--;
  g = { x0, w: x1 - x0 + 1, rows, top: rows.length === 9 ? 0 : 1 };
  cut.set(ch, g);
  return g;
}
export const LINE = 9;
const upper = (t: string): string => t.toLocaleUpperCase("tr");
export function wordWidth(text: string, gap = 1): number {
  let w = 0;
  for (const ch of upper(text)) w += (ch === " " ? 3 : (glyph(ch)?.w ?? 3)) + gap;
  return Math.max(0, w - gap);
}
/** Write a word on a picture; y is the top of its nine rows. */
export function write(g: Pix, x: number, y: number, text: string, ink: Ink, gap = 1): Pix {
  for (const ch of upper(text)) {
    const q = ch === " " ? null : glyph(ch);
    if (q) q.rows.forEach((r, j) => {
      for (let i = 0; i < q.w; i++) if (r & (16 >> (q.x0 + i))) g.p(x + i, y + q.top + j, ink);
    });
    x += (q ? q.w : 3) + gap;
  }
  return g;
}
/** A word on its own, with a dark line round it if one is asked for. */
export function word(text: string, ink: Ink, line: Ink = CLEAR, gap = 1): Pix {
  const g = new Pix(wordWidth(text, gap) + 2, LINE + 2);
  write(g, 1, 1, text, ink, gap);
  return line === CLEAR ? g : g.line(line, true);
}
