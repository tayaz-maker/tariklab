import { useSyncExternalStore } from "react";

/** True while the media query matches. */
export function useMedya(sorgu: string) {
  return useSyncExternalStore(
    (f) => {
      const m = window.matchMedia(sorgu);
      m.addEventListener("change", f);
      return () => m.removeEventListener("change", f);
    },
    () => window.matchMedia(sorgu).matches,
    () => false,
  );
}
/** Room for the ledger beside the city and for every control in the top bar. */
export const GENIS = "(min-width: 1180px) and (min-height: 501px)";
/** A phone held upright with so little height that a warning left hanging would cover the city. */
export const KISA = "(max-width: 767px) and (min-height: 501px) and (max-height: 740px)";
