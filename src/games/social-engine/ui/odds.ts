// The die in a line of text, and the chance printed beside a choice.
import { dahi } from "../core/suffix.ts";
import { icon } from "./icons.ts";
import { esc } from "./esc.ts";

/** The same, with the die drawn as this game draws it and not as the device would. */
export const rich = (s: string): string => esc(dahi(s)).replace(/🎲 ?/gu, `${icon("zar", 1)}<span class="hush">🎲</span> `);
/** A line one can press, with the odds of its roll in a box of their own at the end. */
export const withOdds = (label: string): string => {
  const [, says, odds] = /^(.*?)(?:\s{2}🎲 (.*))?$/su.exec(label)!;
  return esc(says) + (odds ? `<em class="odds"><span class="hush">🎲 </span>${esc(odds)}</em>` : "");
};
