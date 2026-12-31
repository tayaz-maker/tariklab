// What is eaten standing in Warsaw. It joins the goods of the game when the first of its quarters is fetched; the pack that the other games share is made
// from the street's own goods alone (scripts/daramcik-lines-build.mjs), and none of these is in it.
import type { ITEMS } from "../../people.ts";

/** (Nothing is done by merely loading this file: the package says that no file of it does, and the builder takes it at its word.) */
export const YEMEK_PL: typeof ITEMS = {
  doner: { label: "Ekmek arası döner", price: 10, hunger: -60, energy: 5, done: "ate", warm: 18 },
  pho: { label: "Bir kâse pho", price: 11, hunger: -56, energy: 5, done: "ate", warm: 48 },
  halka: { label: "Obwarzanek", price: 1.5, hunger: -22, energy: 1, done: "ate" },
  piernik: { label: "Tarçınlı piernik", price: 2.5, hunger: -14, energy: 4, done: "shop" },
  // out of the window that is lit all night: half a baguette under the grill, and beetroot in a paper cup
  zapiekanka: { label: "Mantarlı zapiekanka", price: 7, hunger: -46, energy: 4, done: "ate", warm: 20 },
  barszcz: { label: "Bardakta pancar çorbası", price: 5, hunger: -24, energy: 4, done: "ate", warm: 45 },
  salata: { label: "Bir kutu salata", price: 6, hunger: -30, energy: 3, done: "ate" },
};
