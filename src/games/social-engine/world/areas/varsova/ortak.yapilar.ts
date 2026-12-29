// Warsaw's enamel street plates. Keep the street's two posts, shadow and lamp;
// the enamel face and the smaller red band belong to the local MSI area.
// zdm.waw.pl/miejski-system-informacji/o-systemie-msi/
import type { Look, Resim } from "../../plan.ts";

// Width of a line of Polish capitals in the street's 5 × 7 lettering.
const width = (s: string): number => [...s].reduce((w, c) => w + (".'".includes(c) ? 3 : " I1-".includes(c) ? 4 : 6), -1);

export function msi(area: string, streets: [x: number, y: number, top: string, bottom: string, district?: string][], oldTown = false) {
  const decor: Look["decor"] = [], resimler: Record<string, Resim> = {}, levhalar: [string, string][] = [];
  const ink = "#fffefa", enamel = oldTown ? "#613822" : "#12489a";
  for (const [x, y, top, bottom, district = area] of streets) {
    const a = levhalar.length, k = "msi" + a;
    const names = Math.max(width(top), width(bottom)) + 8;
    // Keep the lettering on its original pixel grid even when a wider band is needed.
    const w = names + 2 * Math.max(0, Math.ceil((width(district) + 8 - names) / 2));
    const center = (s: string): number => 1 + Math.round((w - width(s)) / 2);
    levhalar.push([top, bottom]);
    decor.push({ k: "levha", x, y, a }, { k, x, y });
    resimler[k] = {
      w: w + 2, h: 36, ox: -(w >> 1), oy: -40,
      ciz: [
        ["r", 1, 1, w, 34, ink],
        ["r", 2, 2, w - 2, 20, enamel], ["r", 2, 23, w - 2, 11, "#b71b36"],
        ["harf", center(top), 3, top, ink], ["harf", center(bottom), 12, bottom, ink],
        ["harf", center(district), 24, district, ink],
      ],
    };
  }
  return { decor, resimler, levhalar };
}
