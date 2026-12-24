/** Where things stand on a front cover, in millimetres. Used by levha.mjs, which prints it, and by the checks of the home page. */
export const COVER = { wide: 152, tall: 230, middle: 152 / 2 + 5.2, foot: 230 - 12.5 };
/** Every engraving has this many pixels; the lights of the home page (src/components/portal/life.tsx) are placed in them. */
export const ENGRAVING = { wide: 768, tall: 896 };

export function placement(book) {
  const lines = book.baslik.length, size = book.boy;
  const first = book.ust ?? (lines > 1 ? 35 : 41);
  const last = first + (lines - 1) * size * 0.98;
  const under = last + 11.2;
  const top = book.gravurUst ?? under + (book.kilim ? 9 : 5);
  const wide = book.gravurEn ?? 122, tall = COVER.foot - top;
  const scale = Math.min(wide / ENGRAVING.wide, tall / ENGRAVING.tall);
  return { first, last, under, top, wide, tall, scale, x: COVER.middle - (ENGRAVING.wide * scale) / 2, y: COVER.foot - ENGRAVING.tall * scale };
}
