import { useLang } from "@/lib/i18n";
import { formatCeteMoney } from "@/game/cete-format";
import { formatTicksAsMinutes } from "@/game/clock";

/** The three languages of the game, side by side at the place they are read. */
export function useDil() {
  const { lang, t, phrase } = useLang();
  const pl = lang === "pl";
  const en = lang === "en";
  return {
    lang,
    t,
    phrase,
    pl,
    en,
    d: (tr: string, ing: string, leh: string) => (pl ? leh : en ? ing : tr),
    para: (n: number) => formatCeteMoney(n, lang),
    yuzde: (n: number | string) => (lang === "tr" ? `%${n}` : `${n}%`),
    dakika: (tik: number) =>
      lang === "tr" ? formatTicksAsMinutes(tik) : formatTicksAsMinutes(tik).replace(/ dk$/, " min"),
  };
}
