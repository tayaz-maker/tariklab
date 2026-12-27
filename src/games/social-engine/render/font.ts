// The lettering on Daramcık's signs: capitals five pixels wide and seven tall, with the dots, hooks and tails Turkish
// needs. Each character of a glyph is one row of five pixels, written in base 32.
import { CLEAR, Pix, type Ink } from "./pix.ts";

const G: Record<string, string> = {
  A: "EHHVHHH", B: "UHHUHHU", C: "EHGGGHE", D: "SIHHHIS", E: "VGGUGGV", F: "VGGUGGG", G: "EHGNHHF", H: "HHHVHHH", I: "E44444E",
  J: "72222IC", K: "HIKOKIH", L: "GGGGGGV", M: "HRLLHHH", N: "HHPLJHH", O: "EHHHHHE", P: "UHHUGGG", Q: "EHHHLID", R: "UHHUKIH",
  S: "FGGE11U", T: "V444444", U: "HHHHHHE", V: "HHHHHA4", W: "HHHLLLA", X: "HHA4AHH", Y: "HHHA444", Z: "V1248GV",
  // nine rows: one above the line for dots and hooks, one below for tails
  // Polish: the stroke of an Ł, the strokes and dots over a letter, the little tail under it
  "Ą": "0EHHVHH23", "Ć": "30EHGGHE0", "Ę": "0VGUGGV23", "Ł": "88ACO8F", "Ń": "30HPLJHH0", "Ó": "30EHHHHE0", "Ś": "30FGE11U0", "Ź": "30V248GV0", "Ż": "40V248GV0",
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

// ---- small letters: for whatever is to be read rather than hung over a door ----------------------------------------------
/** Ten rows each: one above the capitals for hats, seven of capital height, two below the line for tails. */
const SMALL: Record<string, string> = {
  ą: "000C2EIE26", ć: "060CIGIC00", ę: "000CIUGE26", ł: "088ACO8800", ń: "060SIIII00", ó: "060CIIIC00", ś: "060EGC2S00", ź: "060U2CGU00", ż: "040U2CGU00",
  a: "000C2EIE00", b: "0GGSIIIS00", c: "000CIGIC00", d: "022EIIIE00", e: "000CIUGE00", f: "0CGSGGGG00", g: "000EIIIE2C", h: "0GGSIIII00", ı: "000GGGGG00", i: "0G0GGGGG00", j: "04044444K8", k: "0GGIKOKI00", l: "0GGGGGG800", m: "000QLLLL00", n: "000SIIII00", o: "000CIIIC00", p: "000SIIISGG", q: "000EIIIE22", r: "000KOGGG00", s: "000EGC2S00", t: "088S888400", u: "000IIIIE00", v: "000HHAA400", w: "000HLLLA00", x: "000HA4AH00", y: "000IIIIE2C", z: "000U2CGU00", ğ: "IC0EIIIE2C", ö: "0I0CIIIC00", ü: "0I0IIIIE00", ç: "000CIGIC48", ş: "000EGC2S48", â: "CI0C2EIE00", û: "CI0IIIIE00", î: "8K08888800",
  '"': "0KK0000000", '“': "0AK0000000", '”': "0KK0000000", '’': "0GG0000000", ';': "0000G00GG0", '…': "0000000L00", '₺': "08EOEO9600", '&': "0CIK8LID00", '–': "00000U0000", '—': "00000V0000", '=': "0000U0U000", '#': "00AVAVA000",
};
/** The height of a line in capitals and small letters, tails included. */
export const ROW = 10;
const small = new Map<string, Glyph | null>();
function letter(ch: string): Glyph | null {
  let g = small.get(ch);
  if (g !== undefined) return g;
  const code = SMALL[ch];
  if (!code) {
    // capitals, figures and signs are the ones over the doors; anything else has no letter here
    g = glyph(ch) ?? null;
  } else {
    const rows = [...code].map((r) => D32.indexOf(r)),
      all = rows.reduce((a, r) => a | r, 0);
    let x0 = 0,
      x1 = 4;
    while (x0 < 4 && !(all & (16 >> x0))) x0++;
    while (x1 > x0 && !(all & (16 >> x1))) x1--;
    g = { x0, w: x1 - x0 + 1, rows, top: 0 };
  }
  small.set(ch, g);
  return g;
}
/** Whether every sign in a text can be written: a name may hold anything a telephone can type. */
export const writable = (text: string): boolean => [...text].every((ch) => ch === " " || !!letter(ch));
/** Letters of other alphabets that have a near relation in this one. */
const NEAR: Record<string, string> = { ł: "l", Ł: "L", ø: "ö", Ø: "Ö", đ: "d", Đ: "D", ð: "d", Ð: "D", ß: "ss", æ: "ae", Æ: "Ae", œ: "oe", Œ: "Oe", "‘": "’", "`": "’", "‹": '"', "›": '"', "«": '"', "»": '"', "−": "–", "×": "x" };
const near = (ch: string): string => (ch === " " || letter(ch) ? ch : [...(NEAR[ch] ?? ch.normalize("NFD").replace(/\p{M}/gu, ""))].filter((q) => !!letter(q)).join(""));
/** The same text in the letters there are: a foreign letter as its nearest relation, and whatever has none left out. */
export const legible = (text: string): string => [...text.normalize("NFC")].map(near).join("").replace(/\s+/g, " ").trim();
/** Whether nothing is lost when a text is written in these letters. */
export const tellable = (text: string): boolean => [...text.normalize("NFC")].every((ch) => !!near(ch) || /\p{Cf}|\p{M}/u.test(ch));
export function lineWidth(text: string, size = 1): number {
  let w = 0;
  for (const ch of text) w += (ch === " " ? 3 : (letter(ch)?.w ?? 0)) + 1;
  return Math.max(0, w - 1) * size;
}
/** Write a line in capitals and small letters, each dot of a letter `size` pixels wide; y is the top of its ten rows. */
export function print(g: Pix, x: number, y: number, text: string, ink: Ink, size = 1): number {
  for (const ch of text) {
    const q = ch === " " ? null : letter(ch);
    if (q) q.rows.forEach((r, j) => {
      for (let i = 0; i < q.w; i++) if (r & (16 >> (q.x0 + i))) g.r(x + i * size, y + (q.top + j) * size, size, size, ink);
    });
    x += ((q ? q.w : 3) + 1) * size;
  }
  return x;
}
/** Break a text into lines no wider than this. */
export function wrap(text: string, width: number, size = 1): string[] {
  const out: string[] = [];
  let line = "";
  for (const bit of text.split(" ")) {
    const next = line ? `${line} ${bit}` : bit;
    if (line && lineWidth(next, size) > width) {
      out.push(line);
      line = bit;
    } else line = next;
  }
  if (line) out.push(line);
  return out;
}
