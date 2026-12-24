import { useLang } from "@/lib/i18n";
import { EXTRA_PHRASE } from "@/lib/i18n-phrases";
import { formatCeteMoney } from "@/game/cete-format";
import { formatTicksAsMinutes } from "@/game/clock";

/** The three languages of the game, side by side at the place they are read. */
export function useDil() {
  const { lang, t } = useLang();
  const pl = lang === "pl";
  const en = lang === "en";
  return {
    lang,
    t,
    /** A name or a sentence of the rules, in English where the phrase book has it. */
    phrase: (text: string) => (lang === "tr" || text == null ? text : (EXTRA_PHRASE[text] ?? text)),
    pl,
    en,
    d: (tr: string, ing: string, leh: string) => (pl ? leh : en ? ing : tr),
    para: (n: number) => formatCeteMoney(n, lang),
    yuzde: (n: number | string) => (lang === "tr" ? `%${n}` : `${n}%`),
    dakika: (tik: number) =>
      lang === "tr" ? formatTicksAsMinutes(tik) : formatTicksAsMinutes(tik).replace(/ dk$/, " min"),
  };
}
