// Warsaw, from the narrow plots of the Rynek to the glass loggias of Port Praski.
import type { Komut, Resim } from "../../plan.ts";
import { ton } from "../ortak.yapilar.ts";

// Height to the eaves and roof together, then three local wall finishes.
const palet = {
  kamienica: [92, "#ebdbbf", "#cba68a", "#bdc6ba"],
  praga: [88, "#a8644d", "#8c5544", "#c87c55"],
  mdm: [91, "#c7b295", "#b7a797", "#ddc69b"],
  modern: [80, "#f2ead8", "#e6e4d9", "#ddd3bc"],
  uzun: [77, "#d7d5c0", "#c6c8bc", "#e5ddcf"],
  panel: [91, "#c9c6be", "#dbd1c0", "#c2c9ca"],
  rynek: [91, "#c66550", "#d4a148", "#729592"],
  yeni: [83, "#a15640", "#7d4b42", "#b97850"],
} as const;
export type Tip = keyof typeof palet;

const ak = "#fff5dc", demir = "#332f40", altin = "#ffd781";
const silme = (x: number, y: number, w: number, c: string): Komut[] => [
  ["r", x, y + 2, w, 2, ton(c, 0.64)], ["blok", x, y, w, 3, c],
];
const saksi = (x: number, y: number): Komut[] => [
  ["blok", x - 4, y, 8, 3, "#9f4c37"], ["e", x, y - 1, 4, 2, "#4a7342"],
  ["p", x - 2, y - 2, "#ff485f"], ["p", x + 2, y - 1, "#ffc65a"],
];

/** Both width and door index are in tiles. Even the outermost bay can take the door. */
export function ev(tip: Tip, en: number, kapi: number, renk = 0, tabela?: string): Resim {
  const [boy, ...duvar] = palet[tip], r = renk % 3, c = duvar[r], acik = ton(c, 1.45), koyu = ton(c, 0.69);
  const w = 20 * en, orta = w / 2, k = 20 * kapi + 10, aks = Array.from({ length: en }, (_, i) => i * 20 + 10);
  const yazi = tabela?.toUpperCase().trim() ?? "";
  // Leave the lettering at full size on the narrowest shopfronts.
  const satir = yazi.length * 6 > w - 3 ? yazi.split(" ") : [yazi];
  const h = boy + 9 * (satir.length - 1), z = h - 22;
  const a: Komut[] = [];
  if (tip === "kamienica") {
    // Chmielna: plaster rosettes, arched upper lights, wrought iron balconies.
    a.push(["tas", 2, 13, w - 4, h - 15, c], ["cati", 1, 3, w - 2, 12, "#615669", 6, "arduvaz"],
      ...silme(1, 13, w - 2, acik), ...silme(1, 37, w - 2, acik));
    for (const x of aks) {
      a.push(["e", x, 16, 2, 2, acik], ["p", x, 16, koyu], ["kemer", x - 5, 20, 10, 15, ak],
        ["cam", x - 5, 43, 10, 13, ak], ["r", x - 5, 47, 10, 1, ak]);
      if (x < w - 10) a.push(["sutun", x + 8, 17, 20, acik], ["blok", x + 9, 41, 3, 17, acik]);
      if (Math.abs(x - k) % 60 === 0) a.push(["korkuluk", x - 8, 49, 16, demir], ...silme(x - 9, 56, 18, ak), ...saksi(x - 2, 49));
      else a.push(["alinlik", x - 7, 38, 14, 5, ak], ["r", x - 6, 57, 12, 1, ak]);
    }
  } else if (tip === "praga") {
    // Weathered render breaks away on the walls of Ząbkowska.
    const s = ["#d0b59b", "#aaa28f", "#ddc49a"][r];
    a.push(["tugla", 2, 11, w - 4, h - 13, c], ["cati", 1, 6, w - 2, 7, "#614d46", 5, "arduvaz"],
      ["tugla", w - 19, 1, 9, 10, c], ...silme(1, 11, w - 2, koyu));
    for (const x of aks) {
      if ((x + r) % 3) {
        const y = 18 + (x + r * 5) % 17;
        a.push(["r", x - 8, y, 16, 34, s], ["r", x - 6, y - 3, 9, 4, s],
          ["r", x + 2, y - 5, 4, 6, s], ["tugla", x - 8, y + 24, 9, 10, c]);
      }
      for (const y of [19, 39]) a.push(["r", x - 7, y - 3, 14, 2, koyu], ["cam", x - 5, y, 10, 14, "#624338"],
        ["r", x - 5, y + 4, 10, 1, "#624338"], ["blok", x - 7, y + 14, 14, 2, koyu]);
      if (x === k) a.push(["korkuluk", x - 8, 47, 16, demir]);
    }
    a.push(["r", 2, 13, 2, h - 16, "#585456"], ["r", 4, 13, 1, h - 16, "#979594"]);
  } else if (tip === "mdm") {
    // Marszałkowska: stone pilasters, a balustrade and a deep arcade.
    a.push(["tas", 1, 7, w - 2, h - 9, c], ...silme(1, 6, w - 2, acik), ["korkuluk", 2, 49, w - 4, acik]);
    for (const x of aks) {
      for (const y of [14, 34]) a.push(["blok", x - 8, y - 2, 16, 16, koyu], ["cam", x - 6, y, 12, 11, ak],
        ["r", x - 6, y + 3, 12, 1, ak], ["r", x - 7, y + 12, 14, 2, acik]);
      a.push(["e", x, 30, 4, 2, koyu], ["alinlik", x - 3, 28, 6, 4, acik]);
      if (x < w - 10) a.push(["sutun", x + 8, 9, 41, acik], ["blok", x + 7, 48, 6, 9, c],
        ["govde", x + 8, 3, 4, 4, c], ["r", x + 7, 2, 6, 1, acik]);
    }
    a.push(...silme(1, 56, w - 2, acik));
  } else if (tip === "modern") {
    // Narbutta 22: undulating balcony edges and black horizontal rails.
    a.push(["blok", 3, 7, w - 6, h - 9, c], ["blok", orta - 13, 2, 26, 7, acik], ...silme(1, 6, w - 2, ak));
    for (const y of [12, 29]) {
      for (const x of aks) a.push(["cam", x - 6, y, 12, 11, ak]);
      for (let i = 1; i < w - 1; i += 3) {
        const v = y + 10 - Math.round(1.5 * Math.cos((i - orta) / 9)), b = Math.min(3, w - 1 - i);
        a.push(["r", i, v, b, 1, demir], ["r", i, v + 2, b, 1, demir],
          ["r", i, v + 3, b, 2, ak], ["r", i, v + 5, b, 1, koyu]);
        if (i % 9 === 1) a.push(["p", i, v + 1, demir]);
      }
    }
    a.push(...saksi(w - 17, 21));
  } else if (tip === "uzun") {
    // Sady Żoliborskie: continuous strips of glazing and a pale, blind end wall.
    a.push(["blok", 2, 4, w - 4, h - 6, c], ["r", 2, 3, w - 4, 2, demir]);
    for (const y of [9, 22, 35]) {
      a.push(["r", 5, y - 1, w - 10, 10, koyu]);
      for (let x = 6; x < w - 10; x += 10) a.push(["cam", x, y, 9, 7, acik]);
      a.push(["r", 4, y + 8, w - 8, 1, ak], ["blok", w - 22, y + 4, 19, 6, acik]);
    }
    a.push(["tugla", 1, 4, 6, h - 6, c], ["r", w - 3, 4, 2, h - 6, koyu]);
  } else if (tip === "panel") {
    // Large panel joints, projecting loggias and the lift enclosure.
    const bant = ["#ba8568", "#a0a875", "#7997a8"][r];
    a.push(["blok", k - 8, 2, 16, 7, koyu], ["blok", 1, 7, w - 2, h - 9, koyu]);
    for (const x of aks) for (const y of (yazi ? [8, 20, 32, 44] : [8, 20, 32, 44, 56])) {
      a.push(["r", x - 9, y, x === w - 10 ? 18 : 19, 11, x === k ? bant : c], ["cam", x - 5, y + 2, 10, 7, ak]);
      if (Math.abs(x - k) % 60 === 20) a.push(["r", x - 8, y + 1, 2, 10, koyu],
        ["blok", x - 8, y + 7, 16, 4, acik], ["r", x - 6, y + 8, 12, 2, bant]);
    }
  } else if (tip === "rynek") {
    // Each three- or four-bay plot keeps its own roofline and sgraffito.
    const n = Math.max(1, Math.round(en / 3.5));
    for (let i = 0; i < n; i++) {
      const x = Math.round(i * en / n) * 20, u = Math.round((i + 1) * en / n) * 20;
      const cephe = duvar[(i + r) % 3], y = 4 + (i + r) % 3 * 2;
      a.push(["blok", x + 1, 16, u - x - 2, h - 18, cephe],
        ["cati", x + 1, y, u - x - 2, 19 - y, "#a84b36", 6, "kiremit"],
        ["blok", x + 5, 2, 5, 12, ak], ...silme(x + 1, 18, u - x - 2, ak));
      for (let v = x + 10; v < u; v += 20) {
        if (v > x + 10 && v < u - 10) a.push(["alinlik", v - 6, y, 12, 6, demir], ["cam", v - 3, y + 6, 6, 4, ak]);
        for (const t of [25, 43]) a.push(["blok", v - 7, t - 2, 14, 15, ton(cephe, 0.72)],
          ["cam", v - 5, t, 10, 10, ak], ["r", v - 6, t + 5, 12, 1, ak], ["r", v - 6, t + 11, 12, 1, ak]);
        a.push(["e", v, 39, 3, 2, ak], ["p", v, 39, cephe]);
        if (!yazi) a.push(["r", v - 7, 59, 14, 6, ton(cephe, 0.8)], ["e", v, 62, 2, 2, ak],
          ["l", v - 5, 63, v - 2, 61, cephe], ["l", v + 5, 63, v + 2, 61, cephe]);
      }
    }
  } else {
    // Port Praski: a set-back top storey, clinker piers and glass loggias.
    a.push(["blok", 9, 2, w - 18, 12, demir], ["tugla", 1, 13, w - 2, h - 15, c]);
    for (let x = 12; x < w - 13; x += 8) a.push(["cam", x, 4, 6, 7, demir]);
    for (const x of aks) for (const y of [17, 35]) {
      if (x === 10 || x === w - 10 || x === k) a.push(["cam", x - 7, y, 14, 12, demir],
        ["r", x - 9, y + 7, 18, 6, "#638698"], ["l", x - 7, y + 11, x - 3, y + 7, "#b0dce3"],
        ["r", x - 9, y + 7, 18, 1, ak], ["r", x - 9, y + 13, 18, 2, demir]);
      else a.push(["cam", x - 6, y, 4, 12, demir], ["cam", x + 2, y, 4, 12, demir]);
    }
  }

  // Street level. The glazed shop bays can be on either side of the entrance.
  const kemer = tip === "mdm" || tip === "rynek" || tip === "kamienica", tahta = kemer || tip === "praga";
  const pano = yazi === "APTEKA" ? "#00614e" : yazi === "POLICJA" ? "#174382" : ["#60344a", "#1e4850", "#503c31"][r];
  a.push(...silme(1, z - 2, w - 2, acik));
  for (const x of aks) {
    if (x === k) {
      if (kemer) a.push(["e", k, z + 9, 9, 9, acik], ["e", k, z + 9, 7, 7, demir], ["r", k - 1, z + 1, 3, 3, acik]);
      else a.push(["blok", k - 9, z + 1, 18, 3, koyu]);
      const t = z + (kemer ? 8 : 4);
      a.push(["r", k - 7, t, 14, h - 1 - t, demir]);
      for (const u of [k - 6, k + 1]) a.push(["blok", u, t + 1, 6, h - t - 3, tahta ? "#714538" : "#447081"],
        ["r", u + 1, t + 2, 3, 6, tahta ? "#4f302e" : "#89c3d2"]);
      a.push(["r", k + 1, h - 10, 1, 3, altin], ["r", k - 8, h - 2, 16, 1, ak]);
    } else if (tip === "mdm") {
      a.push(["e", x, z + 10, 9, 9, acik], ["r", x - 9, z + 10, 18, 11, acik],
        ["kemer", x - 7, z + 3, 14, 16, koyu], ["r", x - 6, h - 4, 12, 1, demir]);
    } else if (yazi) {
      a.push(["blok", x - 9, z + 3, 18, 17, pano], ["cam", x - 7, z + 5, 14, 11, pano],
        ["l", x + 1, z + 12, x + 6, z + 7, "#81c0cf"], ["r", x - 7, z + 14, 14, 1, ak]);
    } else {
      a.push([tip === "rynek" ? "kemer" : "cam", x - 5, z + 5, 10, 10, acik], ["r", x - 6, z + 16, 12, 1, koyu]);
      if ((x + r) % 3 === 2 && (tip === "modern" || tip === "kamienica")) a.push(...saksi(x, z + 14));
    }
    if (x !== k && yazi) {
      if (yazi === "APTEKA" && x === k + (k < orta ? 20 : -20)) a.push(["r", x - 4, z + 9, 9, 3, ak], ["r", x - 1, z + 6, 3, 9, ak]);
      else if (/^PIE|^BAR|^OBIAD/.test(yazi)) {
        for (const d of [-4, 0, 4]) a.push(["e", x + d, z + 13, 2, 1, altin]);
      } else if (/^KWIAT/.test(yazi)) a.push(...saksi(x, z + 14));
      else if (yazi !== "POLICJA") for (let i = 0; i < 4; i++) {
        const b = (i * 2 + x) % 3;
        a.push(["r", x - 5 + i * 3, z + 10 + b, 2, 4 - b, ["#df6d4f", altin, "#76b9ad"][b]]);
      }
    }
  }
  const g: Resim = { w, h, ox: 0, oy: 0, ciz: a };
  if (yazi) {
    const yarim = Math.min(orta - 2, Math.max(...satir.map(s => s.length * 3)) + 7);
    a.push(["r", 2, z - 6, w - 4, 2, pano], ["blok", orta - yarim, boy - 34, yarim * 2, h - boy + 12, pano]);
    satir.forEach((s, i) => a.push(["harf", orta - s.length * 3 + (s.match(/[ I]/g)?.length ?? 0), boy - 33 + i * 9, s, ak]));
    g.parlak = [[orta - yarim, boy - 34, yarim * 2, h - boy + 12]];
    g.projektor = [[orta, z - 5, 18, altin]];
  }
  return g;
}
