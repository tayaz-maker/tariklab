// The game as it is without a Warsaw on the list, for whatever has to hold there too: nothing flies abroad, nobody is asked for papers, no school is spoken of.
import { SEMTLER } from "../../world/areas/index.ts";
import { ulkeOf } from "../../world/ulke.ts";

export function varsovasiz<T>(f: () => T): T {
  const hepsi = SEMTLER.slice(), kalan = hepsi.filter((s) => ulkeOf(s.ilce) === "tr");
  if (kalan.length === hepsi.length) throw new Error("listede zaten yurt dışı yok");
  SEMTLER.splice(0, SEMTLER.length, ...kalan);
  try {
    return f();
  } finally {
    SEMTLER.splice(0, SEMTLER.length, ...hepsi);
  }
}
