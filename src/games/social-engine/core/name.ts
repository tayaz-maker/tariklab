// What somebody may call themselves: one letter or forty, in any script, with a fox in it if they like.

/** The longest a name may be, counted in signs as a reader would count them. */
export const LONGEST = 40;
/** The signs of a text: an accented letter is one, and so is a family of emoji. */
export function signs(t: string): string[] {
  const S = (Intl as { Segmenter?: typeof Intl.Segmenter }).Segmenter;
  return S ? [...new S("tr", { granularity: "grapheme" }).segment(t)].map((q) => q.segment) : [...t];
}
/** A name as it will be used: no line breaks, nothing invisible that turns the text around, single spaces, forty signs. */
export function tidyName(t: string): string {
  const clean = t.normalize("NFC").replace(/[\p{Cc}\p{Zl}\p{Zp}]/gu, " ").replace(/\p{Cf}/gu, (c) => (c === "\u200d" ? c : "")).replace(/\s+/g, " ").trim();
  return signs(clean).slice(0, LONGEST).join("").trim();
}
/** Whether there is anything in it to be called by. */
export const isName = (t: string): boolean => /[\p{L}\p{N}\p{Extended_Pictographic}]/u.test(tidyName(t));
/** What people call them to their face: a short name whole, and of a long one as many words as come easily. */
export function calledBy(name: string): string {
  const words = name.split(" ");
  let said = words[0];
  for (const q of words.slice(1)) if (!isName(said) || !/\p{L}/u.test(said) || signs(`${said} ${q}`).length <= 16) said += ` ${q}`; else break;
  return said;
}
/** A name as a file can carry it, on a telephone, a desk and an old printer alike. */
export const asFile = (t: string): string =>
  t.toLocaleLowerCase("tr").normalize("NFD").replace(/\p{M}/gu, "").replace(/[ıłøđß]/g, (c) => "ilods"["ıłøđß".indexOf(c)]).replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40) || "daramcik";
