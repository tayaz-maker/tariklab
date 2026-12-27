/**
 * Every game is a book on the shelf. The bindings are built and photographed in scripts/kapak-studyo/kitap (Blender),
 * their spines, once turned to the side with the cover and once from the front. This file knows where things lie in those photographs.
 */

/** Centimetres of cover in the height of the photograph from the front, and its width over its height (kitap.py: FIELD, FAR, shoot). */
const FIELD = 26.4 * (84.25 / 84.5);
const RATIO = 0.68;

/** The engravings are 768 pixels wide on every cover; their size and place in millimetres come from kitap/yer.mjs. */
type Engraving = { x: number; y: number; scale: number };
const PLAIN: Engraving = { x: 20.2, y: 75.17, scale: 0.15885 };
/** Under a title in two lines there is a little less room. */
const TWO_LINES: Engraving = { x: 20.85, y: 76.68, scale: 0.15717 };
const TWO_SHORT_LINES: Engraving = { x: 20.22, y: 75.21, scale: 0.15881 };

export type Book = {
  engraving: Engraving;
  /** What shines in the picture and lets one in: its outline in pixels of the engraving. */
  gate: ReadonlyArray<readonly [number, number]>;
  light: string;
  /** eye: the pupil widens until it is all there is. */
  kind: "light" | "eye";
};

function round(x: number, y: number, radius: number, from = 0, to = 360, steps = 40) {
  return Array.from({ length: steps }, (_, i) => {
    const angle = ((from + ((to - from) * i) / (to - from === 360 ? steps : steps - 1)) * Math.PI) / 180;
    return [x + radius * Math.cos(angle), y + radius * Math.sin(angle)] as const;
  });
}

export const BOOKS: Record<string, Book> = {
  fetret: { engraving: PLAIN, kind: "light", light: "#f6d48c", gate: [[232, 508], [232, 250], [246, 214], [252, 176], [296, 118], [385, 70], [474, 118], [518, 176], [524, 214], [548, 250], [548, 508]] },
  "cete-savaslari": { engraving: TWO_LINES, kind: "light", light: "#bdfdf4", gate: round(393, 175, 91) },
  hanedanian: { engraving: PLAIN, kind: "light", light: "#ffd98a", gate: round(382, 292, 61) },
  racon: { engraving: PLAIN, kind: "light", light: "#ffc94a", gate: [[420, 140], [566, 140], [736, 400], [736, 470], [262, 470], [262, 400]] },
  "social-engine": { engraving: TWO_SHORT_LINES, kind: "light", light: "#fff0c4", gate: round(386, 591, 44) },
  "tc-sim": { engraving: PLAIN, kind: "light", light: "#ffdf9c", gate: round(389, 276, 140) },
  "tc-sim-boardworld": { engraving: PLAIN, kind: "light", light: "#bff3ff", gate: [[376, 330], [690, 512], [376, 734], [62, 520]] },
  apartman: { engraving: PLAIN, kind: "light", light: "#ffd88c", gate: [[234, 414], [342, 414], [342, 492], [234, 492]] },
  addicted: { engraving: PLAIN, kind: "eye", light: "#c79bff", gate: round(388, 430, 98) },
  "son-100-gun": { engraving: { x: 20.43, y: 75.7, scale: 0.15826 }, kind: "light", light: "#fff0c0", gate: [[464, 98], [544, 86], [544, 367], [468, 367]] },
  irrevocable: { engraving: PLAIN, kind: "light", light: "#ffd987", gate: round(386, 252, 112, 134, 406, 36) },
  clocked: { engraving: PLAIN, kind: "light", light: "#c9ffe6", gate: round(386, 409, 306) },
  "son-kasaba": { engraving: PLAIN, kind: "light", light: "#ffd37a", gate: [...round(442, 300, 156, 214, 328, 22), [450, 312]] },
};

/** Taken out of the shelf in two sizes, its spine among the others, and from the front for the moment it is opened. */
export const bookPhoto = (slug: string, size: 480 | 740) => `/brand/kitap/${slug}-${size}.webp`;
export const bookSpine = (slug: string) => `/brand/kitap/${slug}-sirt.webp`;
export const bookFront = (slug: string) => `/brand/kitap/${slug}-on.webp`;
export const BOOK_RATIO = RATIO;

/** A point of the cover, in millimetres from its top left corner, as fractions of the photograph from the front. */
export function onFront(x: number, y: number): [number, number] {
  return [0.5 + (x / 10 - 7.5) / (FIELD * RATIO), 0.5 - 1.2 / 26.4 - (23 - y / 10 - 12.7) / FIELD];
}

/** The gate of a book in fractions of the photograph from the front. */
export function gateOnFront({ engraving, gate }: Book) {
  return gate.map(([x, y]) => onFront(engraving.x + x * engraving.scale, engraving.y + y * engraving.scale));
}

/** Style of the layer that lies on the engraving: one unit is one pixel of the engraving. */
export function engravingBox({ engraving }: Book) {
  return `translate(${engraving.x} ${engraving.y}) scale(${engraving.scale})`;
}
