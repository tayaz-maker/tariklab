// What is eaten standing in Warsaw. It joins the goods of the game when the first of its quarters is fetched; the pack that the other games share is made
// from the street's own goods alone (scripts/daramcik-lines-build.mjs), and none of these is in it.
import { ITEMS } from "../../people.ts";

Object.assign(ITEMS, {
  doner: { label: "Ekmek arası döner", price: 10, hunger: -60, energy: 5, done: "ate", warm: 18 },
  pho: { label: "Bir kâse pho", price: 11, hunger: -56, energy: 5, done: "ate", warm: 48 },
  halka: { label: "Obwarzanek", price: 1.5, hunger: -22, energy: 1, done: "ate" },
  piernik: { label: "Tarçınlı piernik", price: 2.5, hunger: -14, energy: 4, done: "shop" },
  salata: { label: "Bir kutu salata", price: 6, hunger: -30, energy: 3, done: "ate" },
} satisfies typeof ITEMS);
