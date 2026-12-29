// Ankara, from andesite shopfronts in Ulus to the high blocks around Eryaman.
import type { Komut, Resim } from "../../plan.ts";
import { ton } from "../ortak.yapilar.ts";

const cephe = {
  tas: [94, "#c99783", "#d6ae89", "#af968e"],
  bahce: [81, "#edddc3", "#d5c1a4", "#d4d5bc"],
  yetmis: [92, "#d79479", "#d9b582", "#bca9a1"],
  koop: [94, "#d7d5c5", "#c6b7a5", "#e1cca5"],
  himis: [79, "#d68b61", "#e3be91", "#eddebc"],
  blok: [96, "#efe2ce", "#d6d6cc", "#d3c6b8"],
  lojman: [91, "#e6d8bc", "#d6b691", "#c3b4ac"],
  yamac: [70, "#e3c09b", "#c7c79e", "#e2a28d"],
} as const;
export type Tip = keyof typeof cephe;
const beyaz = "#fff1da", mavi = "#335170", ahsap = "#543831", komur = "#35384a", tas = "#93857a";

function bidon(x: number, y: number): Komut[] {
  return [["blok", x - 3, y, 6, 4, "#ad5f48"], ["e", x, y - 1, 4, 2, "#537141"], ["p", x, y - 2, "#ffca52"], ["p", x - 2, y - 1, "#ff6b6f"]];
}

// An iron fence with a low retaining wall. Leave the pavement in front of the entrance clear.
function bahce(x: number, y: number, c: string): Komut[] {
  return [["e", x - 2, y - 6, 6, 6, "#41613b"], ["e", x - 4, y - 9, 4, 3, "#789640"],
    ["e", x + 4, y - 5, 4, 4, "#5f823d"], ["korkuluk", x - 9, y - 9, 18, c], ["blok", x - 9, y - 2, 18, 3, tas]];
}

function vitrinCiz(a: Komut[], x: number, y: number, mal: string): void {
  a.push(["cam", x - 7, y, 14, 12, komur], ["r", x - 7, y + 10, 14, 2, "#bc7b47"]);
  if (mal === "food" || mal === "tea" || mal === "bread") {
    for (const i of [-4, 1, 5]) a.push(["e", x + i, y + 8, 2, 1, "#f4ad50"], ["p", x + i, y + 7, beyaz]);
    a.push(["e", x - 2, y + 6, 3, 1, "#ef8c32"]);
  } else if (mal === "books" || mal === "paper") {
    for (let j = 0; j < 5; j++) a.push(["r", x - 7 + j * 3, y + 4 + j % 3, 2, 6 - j % 3, ["#d36741", "#ffeab3", "#7bcdbf"][j % 3]]);
  } else if (mal === "cloth") {
    for (const i of [-4, 3]) a.push(["r", x + i - 3, y + 4, 7, 2, beyaz], ["r", x + i - 2, y + 4, 5, 6, i < 0 ? "#df544d" : "#6fa9db"]);
  } else if (mal === "drug") {
    a.push(["r", x - 5, y + 1, 10, 9, beyaz], ["r", x - 1, y + 2, 2, 7, "#dc2042"], ["r", x - 4, y + 4, 8, 3, "#dc2042"]);
  } else if (mal === "hair") {
    for (let i = 0; i < 8; i++) a.push(["l", x - 3, y + 3 + i, x + 2, y + 1 + i, [beyaz, "#e44251", beyaz, "#327dba"][i % 4]]);
  } else if (mal === "tools") {
    a.push(["l", x - 5, y + 8, x, y + 3, "#e0cb98"], ["l", x - 2, y + 2, x + 2, y + 6, "#b7b8cb"], ["blok", x + 2, y + 6, 4, 4, "#e26335"]);
  } else {
    a.push(["blok", x - 6, y + 6, 5, 5, "#ebc492"], ["r", x, y + 8, 5, 2, "#ce7557"], ["l", x + 2, y + 5, x + 5, y + 2, "#8bd8cd"]);
    if (mal === "stars") a.push(["p", x - 3, y + 3, "#ffde5c"], ["p", x, y + 5, beyaz]);
  }
}

/** Width and door offset are in cells, counted from the left edge of the house. */
export function ev(tip: Tip, en: number, kapi: number, renk = 0, tabela?: string, vitrin?: string): Resim {
  const [boy, ...boya] = cephe[tip], r = renk % 3, c = boya[r], golge = ton(c, 0.65), silme = ton(c, 1.32);
  const w = 20 * en, k = 20 * kapi + 10, m = w / 2, aks = Array.from({ length: en }, (_, j) => 20 * j + 10);
  const ad = tabela?.trim() ?? "", dukkan = !!vitrin || (!!ad && !/ APT$/.test(ad));
  const levha = ad.length * 6 + 11 > w ? ad.split(" ") : [ad], z = boy - 32, h = boy + (levha.length - 1) * 12;
  const a: Komut[] = [], parlak: NonNullable<Resim["parlak"]> = [];
  const kiremit = ["#a15138", "#934439", "#b46649"][r], boya2 = ["#a44b44", "#427473", "#566e91"][r];

  a.push(["blok", 2, z - 1, w - 4, h - z, golge], ["tas", 3, z, w - 6, h - z - 3, tip === "himis" ? tas : silme]);
  if (tip === "tas") {
    // Anafartalar. A three-sided oriel, cut parapet and small blind panels in the spandrels.
    const b = en > 4 ? 29 : 18;
    a.push(["tas", 3, 7, w - 6, z - 6, c], ["blok", 2, 5, w - 4, 4, golge],
      ["blok", m - b, 2, b * 2, z - 2, silme], ["tas", m - b + 3, 4, b * 2 - 6, z - 4, c],
      ["blok", m - b - 2, 1, b * 2 + 4, 3, silme]);
    for (const x of aks) {
      const orta = Math.abs(x - m) < b;
      for (const y of [12, 30, 48]) {
        a.push(["cam", x - 5, y, 10, 11, ahsap], ["r", x - 5, y + 3, 10, 1, ahsap], ["blok", x - 6, y + 11, 12, 2, silme]);
        if (orta && y > 12) a.push(["r", x - 4, y - 4, 8, 2, golge]);
      }
    }
    for (const y of [24, 42, 60]) a.push(["blok", m - b - 1, y, 2 * b + 2, 2, silme]);
    for (const x of [3, w - 6]) a.push(["blok", x, 9, 3, z - 9, golge]);
  } else if (tip === "bahce") {
    // Three floors behind the garden wall, folding laundry and flowerpots on the corner balconies.
    a.push(["blok", 4, 10, w - 8, z - 9, c], ["cati", 1, 3, w - 2, 10, kiremit, 9, "kiremit"],
      ["blok", w - 16, 1, 5, 9, tas], ["blok", 2, 13, w - 4, 2, beyaz]);
    for (const x of aks) {
      for (const y of [17, 33]) {
        a.push(["cam", x - 6, y, 12, 9, beyaz], ["r", x - 6, y + 3, 12, 1, beyaz]);
        if (x === 10 || x === w - 10) {
          a.push(["korkuluk", x - 8, y + 5, 16, boya2], ["blok", x - 9, y + 10, 18, 4, boya2]);
          if (x === 10 && y === 33) a.push(...bidon(x, y + 6));
        }
      }
    }
    a.push(["r", k - 1, 1, 1, 7, komur], ["r", k - 5, 2, 10, 1, komur]);
  } else if (tip === "yetmis") {
    // Üsküp Sokak. Long bands ending in the cylindrical corners of the balconies.
    a.push(["blok", 4, 7, w - 8, z - 6, c], ["blok", k - 7, 1, 14, 8, golge], ["blok", 2, 5, w - 4, 3, silme]);
    for (const y of [11, 27, 43]) {
      for (const x of aks) a.push(["cam", x - 8, y, 16, 10, beyaz]);
      a.push(["blok", 2, y + 10, w - 4, 4, c], ["r", 2, y + 13, w - 4, 1, silme]);
      for (const x of [10, w - 10]) {
        a.push(["e", x, y + 12, 9, 3, golge], ["govde", x - 9, y + 7, 18, 6, silme], ["e", x, y + 7, 9, 2, beyaz],
          ["r", x - 6, y + 7, 12, 1, golge]);
      }
    }
    if (en >= 5) a.push(["r", k - 5, 54, 9, 3, boya2]);
  } else if (tip === "koop") {
    // Repeated flats, a blank slab on one end, communal stair glazing and a row of little attic vents.
    const s = k < m ? w - 10 : 10;
    a.push(["blok", 2, 7, w - 4, z - 6, c], ["blok", 1, 3, w - 2, 6, golge], ["blok", s - 8, 1, 16, z - 1, silme]);
    for (const x of aks) {
      if (x === s) {
        a.push(["r", x - 3, 7, 6, 3, golge], ["r", x - 5, 13, 10, 1, golge]);
        for (let y = 19; y < z; y += 12) a.push(["l", x - 7, y + 6, x + 5, y, golge]);
        continue;
      }
      a.push(["r", x - 4, 5, 8, 2, komur]);
      if (x === k) a.push(["r", x - 6, 9, 12, z - 9, boya2]);
      for (const y of [12, 24, 36, 48]) {
        if (x === k) a.push(["cam", x - 3, y + 2, 6, 7, silme]);
        else a.push(["cam", x - 6, y, 12, 8, beyaz], ["r", x - 7, y + 7, 14, 3, golge], ["r", x - 7, y + 7, 14, 1, silme]);
      }
    }
  } else if (tip === "himis") {
    // Kale. Angled brick infill between timber uprights, the upper floor carried out on struts.
    a.push(["tugla", 2, 11, w - 4, 30, c], ["cati", 1, 2, w - 2, 11, kiremit, 8, "kiremit"],
      ["blok", 2, 13, w - 4, 3, ahsap], ["blok", 2, 39, w - 4, 3, ahsap]);
    for (const x of aks) {
      a.push(["r", x - 8, 15, 2, 25, ahsap], ["r", x + 6, 15, 2, 25, ahsap], ["cam", x - 4, 19, 8, 16, ahsap]);
      for (const y of [23, 27, 31]) a.push(["r", x - 4, y, 8, 1, ahsap]);
      a.push(["l", x - 8, 41, x - 3, 46, ahsap], ["l", x + 7, 41, x + 2, 46, ahsap]);
      if (x < w - 10) for (let y = 17; y < 37; y += 4) a.push(["l", x + 8, y, x + 11, y + 2, golge]);
    }
    a.push(...bidon(k, 36));
  } else if (tip === "blok") {
    // Eryaman. White window frames and coloured fins climbing past the roof.
    a.push(["blok", 4, 7, w - 8, z - 6, c], ["blok", m - 12, 1, 24, 7, golge], ["blok", 3, 6, w - 6, 3, beyaz]);
    for (const x of aks) {
      const kenar = x === 10 || x === w - 10;
      if (kenar) a.push(["blok", x - 7, 3, 14, z - 3, boya2]);
      for (const y of [11, 20, 29, 38, 47, 56]) {
        a.push(["cam", x - 4, y, 8, 5, beyaz]);
        if (!kenar) a.push(["r", x - 8, y + 5, 16, 2, "#7f9eac"]);
      }
    }
  } else if (tip === "lojman") {
    // Railway quarters by Ankara station. Cross gables over the two wings, arched windows at the base.
    a.push(["blok", 3, 13, w - 6, z - 12, c], ["cati", 2, 5, w - 4, 12, "#605c68", 10, "arduvaz"],
      ["blok", 2, 16, w - 4, 3, silme], ["blok", 3, 44, w - 6, 2, golge]);
    for (const x of [15, w - 15]) a.push(["blok", x - 11, 12, 22, 33, silme], ["alinlik", x - 13, 1, 26, 12, silme], ["e", x, 9, 2, 2, komur]);
    for (const x of aks) {
      for (const y of [20, 33]) {
        for (const d of [-5, 1]) a.push(["cam", x + d, y, 4, 8, ahsap]);
        a.push(["r", x - 6, y + 9, 12, 1, golge]);
      }
      a.push(["kemer", x - 5, 47, 10, 11, golge]);
    }
  } else {
    // Mamak. The roof line drops with the slope. A patch of brickwork still shows through the limewash.
    const bol = Math.min(w - 20, Math.floor(en / 2) * 20);
    a.push(["tugla", 3, 12, bol - 2, z - 11, "#be6945"], ["blok", bol, 19, w - bol - 3, z - 18, c],
      ["cati", 1, 5, bol + 4, 9, kiremit, 5, "kiremit"], ["cati", bol - 1, 12, w - bol, 9, kiremit, 6, "kiremit"],
      ["blok", 8, 2, 5, 9, tas], ["r", 7, 1, 7, 2, ahsap]);
    for (const x of aks) {
      const y = x < bol ? 18 : 24;
      a.push(["cam", x - 5, y, 10, 9, beyaz], ["r", x - 6, y + 10, 12, 2, ahsap]);
      if (x < bol) a.push(["r", x - 7, 32, 14, 5, c]);
    }
    a.push(["l", w - 16, 8, w - 16, 19, komur], ["e", w - 16, 8, 6, 4, "#e2d5c8"], ["l", w - 16, 8, w - 10, 4, komur]);
  }

  for (const x of aks) {
    if (x === k) {
      a.push(["blok", x - 7, h - 21, 14, 18, komur], ["cam", x - 5, h - 19, 10, 12, ahsap],
        ["r", x - 5, h - 15, 10, 1, beyaz], ["r", x - 5, h - 14, 10, 9, mavi], ["r", x, h - 14, 1, 9, ahsap],
        ["p", x + 3, h - 9, "#ffda6c"], ["blok", x - 8, h - 5, 16, 2, tas], ["blok", x - 9, h - 3, 18, 2, silme]);
    } else if (dukkan) vitrinCiz(a, x, h - 17, vitrin ?? "plain");
    else a.push(["cam", x - 5, h - 17, 10, 9, ahsap], ["korkuluk", x - 6, h - 13, 12, komur]);
    if (x !== k && (tip === "bahce" || tip === "lojman")) {
      if (!dukkan) a.push(...bahce(x, h - 2, boya2));
      else if (x === 10 || x === w - 10) a.push(...bidon(x < m ? 6 : w - 6, h - 5));
    }
  }
  if (dukkan) {
    a.push(["blok", 2, h - 21, w - 4, 4, boya2], ["r", 2, h - 18, w - 4, 1, beyaz]);
    for (let x = 4; x < w - 4; x += 8) a.push(["r", x, h - 20, 3, 2, silme]);
  } else a.push(["blok", k - 8, h - 22, 16, 3, ahsap]);
  if (ad) levha.forEach((yazi, j) => {
    const yari = Math.min(m - 2, yazi.length * 3 + 4);
    a.push(["levha", m, z + 12 * j, yazi, dukkan ? boya2 : komur, "#fff6de"]);
    parlak.push([m - yari, z + 12 * j, yari * 2, 11]);
  });
  return { w, h, ox: 0, oy: 0, ciz: a, parlak };
}
