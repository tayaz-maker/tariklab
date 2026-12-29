// İstanbul, where turning a corner often changes the age of the whole street.
import type { Komut, Resim } from "../../plan.ts";
import { ton } from "../ortak.yapilar.ts";

const cephe = {
  cumba: [79, "#b56565", "#79a5a0", "#dca26b"],
  levanten: [91, "#e1b16f", "#d19278", "#b5bca9"],
  tas: [86, "#c9b8a4", "#daa78f", "#e0c897"],
  yali: [74, "#aa5745", "#eccfaf", "#819e99"],
  altmis: [81, "#f1d9aa", "#d7d6c6", "#c2d2cf"],
  seksen: [90, "#cf937e", "#ceb693", "#b1bebf"],
  kat: [70, "#dfb17a", "#adbfa7", "#dc9780"],
  site: [94, "#ede2ca", "#d7dad4", "#b7c7c8"],
} as const;
export type Tip = keyof typeof cephe;
const ak = "#ffefd5", demir = "#32354b", krem = "#f0d9ae", cam = "#284668";
const saksi = (x: number, y: number): Komut[] => [
  ["blok", x - 3, y, 7, 3, "#b85139"], ["e", x, y - 1, 4, 2, "#487956"],
  ["p", x - 2, y - 1, "#ff5d74"], ["p", x + 1, y - 2, "#ffd275"],
];

// The sign is the last stroke. Lettering and the lock stay in the same place at night.
function vitrinler(a: Komut[], x: number, y: number, mal: string): void {
  a.push(["cam", x - 7, y, 14, 12, demir], ["r", x - 7, y + 10, 14, 2, "#ab774c"]);
  if (mal === "books" || mal === "paper") {
    for (let i = 0; i < 5; i++) a.push(["r", x - 6 + i * 3, y + 5 + i % 3, 2, 5 - i % 3, [ak, "#eb6445", "#ffc257"][i % 3]]);
  } else if (mal === "tea" || mal === "food" || mal === "bread") {
    for (const i of [-4, 0, 4]) a.push(["e", x + i, y + 8, 2, 1, "#ffbb58"], ["p", x + i - 1, y + 7, ak]);
    a.push(["r", x - 2, y + 5, 5, 2, "#b46136"]);
  } else if (mal === "drug") {
    a.push(["r", x - 5, y + 1, 10, 9, ak], ["r", x - 1, y + 2, 2, 7, "#cd2d46"], ["r", x - 4, y + 4, 8, 3, "#cd2d46"]);
  } else if (mal === "hair") {
    for (let j = 0; j < 8; j++) a.push(["l", x - 2, y + 3 + j, x + 2, y + 1 + j, ["#e9494f", ak, "#6895dc", ak][j % 4]]);
  } else if (mal === "tools") {
    a.push(["l", x - 5, y + 9, x, y + 3, krem], ["l", x - 3, y + 2, x + 2, y + 6, "#bac4d2"], ["blok", x + 3, y + 6, 3, 4, "#ed7442"]);
  } else if (mal === "cloth") {
    a.push(["r", x - 5, y + 3, 10, 3, "#fc9b81"], ["r", x - 3, y + 3, 6, 7, "#da5361"], ["p", x, y + 3, ak]);
  } else a.push(["l", x + 2, y + 6, x + 5, y + 3, "#8dd0d9"], ["r", x - 6, y + 7, 5, 3, krem]);
}

/** Width and the zero-based door bay are in tiles. Each street chooses its own order, shop and paint. */
export function ev(tip: Tip, en: number, kapi: number, renk = 0, tabela?: string, vitrin?: string): Resim {
  const [boy, ...boya] = cephe[tip], r = renk % 3, c = boya[r], golge = ton(c, 0.66), silme = ton(c, 1.52);
  const w = 20 * en, k = 20 * kapi + 10, m = w / 2, aks = Array.from({ length: en }, (_, i) => i * 20 + 10);
  const ad = tabela?.trim() ?? "", evde = !vitrin && (!ad || / APT$/.test(ad));
  const levha = ad.length * 6 + 11 > w ? ad.split(" ") : [ad];
  const h = boy + (levha.length - 1) * 12, z = boy - 32, a: Komut[] = [], parlak: NonNullable<Resim["parlak"]> = [];
  const cati = ["#944435", "#ae5438", "#973f36"][r], panjur = ["#344952", "#664439", "#306562"][r];
  // A plinth at pavement level, behind both the door and the display windows.
  a.push(["blok", 2, z - 1, w - 4, h - z, golge], ["r", 3, z, w - 6, h - z - 4, silme]);
  if (tip === "cumba" || tip === "yali") {
    // Lapped timber over stone. On the water a broad hipped roof, inland a projecting bay on wooden consoles.
    const su = tip === "yali", taban = su ? 18 : 14;
    a.push(["blok", 3, taban, w - 6, z - taban + 1, c], ["cati", 1, 3, w - 2, taban - 1, cati, su ? 19 : 9, "kiremit"],
      ["blok", w - 18, 2, 6, 8, golge], ["blok", w - 19, 1, 8, 3, krem]);
    for (let y = taban + 3; y < z; y += 3) a.push(["r", 3, y, w - 6, 1, ton(c, 0.84)]);
    a.push(["r", 2, taban + 2, w - 4, 2, ak], ["r", 4, taban + 3, 2, z - taban - 3, ak], ["r", w - 6, taban + 3, 2, z - taban - 3, ak]);
    for (const x of aks) {
      if (su) {
        for (const i of [-5, 3]) a.push(["cam", x + i - 2, 25, 5, 12, ak], ["r", x + i - 2, 30, 5, 1, ak]);
        a.push(["blok", x - 8, 39, 16, 2, ak]);
      } else a.push(["cam", x - 4, 22, 8, 14, ak], ["r", x - 4, 27, 8, 1, ak],
        ["r", x - 7, 21, 2, 16, panjur], ["r", x + 6, 21, 2, 16, panjur]);
    }
    if (su) {
      a.push(["alinlik", m - 18, 7, 36, 14, silme], ["e", m, 16, 4, 3, ak], ["e", m, 16, 2, 2, cam]);
      for (let x = 4; x < w - 4; x += 5) a.push(["r", x, 22, 2, 2, krem]);
    } else {
      const b = m + (r - 1) * (en > 4 ? 10 : 0);
      a.push(["blok", b - 18, 13, 36, 28, c], ["cati", b - 20, 9, 40, 7, cati, 5, "kiremit"], ["blok", b - 19, 16, 38, 3, ak]);
      for (const x of [b - 11, b, b + 11]) a.push(["cam", x - 4, 21, 8, 14, ak], ["r", x - 4, 26, 8, 1, ak], ["r", x - 5, 37, 10, 2, ak]);
      for (const i of [-1, 1]) a.push(["l", b + i * 16, 41, b + i * 10, 46, panjur], ["r", b + i * 10, 41, 2, 5, panjur]);
      a.push(["blok", b - 19, 40, 38, 2, ak], ...saksi(b + 10, 37));
    }
  } else if (tip === "levanten") {
    // Galata: the iron balconies have a ledge of their own, shutters fold back into the yellow render.
    a.push(["blok", 2, 8, w - 4, z - 7, c], ["cati", 1, 2, w - 2, 8, cati, 7, "arduvaz"],
      ["blok", 1, 10, w - 2, 3, silme], ["blok", 2, 34, w - 4, 2, silme]);
    for (let x = 4; x < w - 4; x += 5) a.push(["r", x, 13, 2, 2, ak]);
    for (const x of aks) {
      for (const y of [18, 40]) a.push(["r", x - 8, y, 3, 12, panjur], ["r", x + 5, y, 3, 12, panjur], ["cam", x - 4, y, 8, 12, ak],
        ["blok", x - 6, y - 2, 12, 2, silme], ["p", x, y - 3, ak]);
      a.push(["korkuluk", x - 8, 26, 16, demir], ["korkuluk", x - 8, 48, 16, demir], ["blok", x - 9, 56, 18, 2, silme]);
      if (x === k) a.push(...saksi(x, 48));
    }
  } else if (tip === "tas") {
    // On the hill of Fener: an arched fanlight and weathered stone pilasters.
    a.push(["tas", 2, 10, w - 4, z - 8, c], ["cati", 1, 3, w - 2, 9, cati, 5, "kiremit"], ["blok", 1, 12, w - 2, 3, silme]);
    for (const x of aks) {
      a.push(["kemer", x - 5, 21, 10, 19, silme], ["blok", x - 7, 41, 14, 3, silme], ["blok", x - 2, 17, 4, 4, ak],
        ["r", x - 5, 44, 2, 3, golge], ["r", x + 3, 44, 2, 3, golge], ["korkuluk", x - 6, 35, 12, demir]);
      if (x < w - 10) a.push(["sutun", x + 8, 15, 36, silme]);
    }
    a.push(["blok", 1, 51, w - 2, 3, silme], ["alinlik", m - 18, 2, 36, 13, c], ["e", m, 10, 3, 2, cam]);
  } else if (tip === "altmis") {
    // Moda: continuous bands of glass, a slab balcony and a perforated stair screen.
    a.push(["blok", 2, 8, w - 4, z - 7, c], ["blok", 1, 5, w - 2, 5, silme], ["blok", k - 7, 1, 14, 6, golge]);
    for (const y of [14, 31]) {
      for (const x of aks) if (x !== k) a.push(["cam", x - 7, y, 14, 11, ak], ["r", x - 7, y + 3, 14, 1, ak]);
      a.push(["korkuluk", 3, y + 6, w - 6, "#566376"], ["blok", 1, y + 14, w - 2, 3, ak]);
    }
    a.push(["blok", k - 7, 7, 14, 41, ["#a04b3e", "#598f9a", "#cc9450"][r]]);
    for (let y = 10; y < 46; y += 5) for (const x of [k - 4, k, k + 4]) a.push(["r", x - 1, y, 2, 3, demir], ["p", x, y + 2, ak]);
  } else if (tip === "seksen") {
    // Five floors with the stairwell over the front door. Some of the balconies have been glazed in.
    a.push(["blok", 2, 7, w - 4, z - 6, c], ["cati", 1, 2, w - 2, 6, cati, 5, "kiremit"], ["r", k - 7, 8, 14, z - 8, golge]);
    for (const y of [10, 22, 34, 46]) {
      for (const x of aks) {
        if (x === k) a.push(["cam", x - 3, y + 1, 6, 6, silme]);
        else {
          a.push(["cam", x - 6, y, 12, 7, ak], ["r", x - 7, y + 8, 14, 2, silme]);
          if ((x < k) !== (r === 1)) a.push(["blok", x - 8, y + 5, 16, 5, c], ["r", x - 7, y + 6, 14, 1, golge]);
        }
      }
    }
  } else if (tip === "kat") {
    // Gülsuyu: the upper storey is still brick, the concrete frame open to the sky.
    a.push(["blok", 3, 23, w - 6, 17, c], ["tugla", 6, 10, w - 15, 16, "#b96242"], ["blok", 3, 24, w - 6, 3, "#c8c1ad"]);
    for (const x of aks) {
      a.push(["r", x - 3, 4, 1, 10, demir], ["r", x, 2, 1, 10, demir], ["blok", x - 5, 8, 6, 16, "#b6ad9f"],
        ["cam", x + 2, 13, 6, 9, "#634339"]);
    }
    a.push(["r", 5, 8, w - 12, 2, "#c8bca8"], ["l", 1, 34, w - 2, 30, demir], ["e", w - 22, 10, 6, 5, "#cccbd0"], ["l", w - 23, 10, w - 15, 4, demir]);
    for (let x = 9; x < w - 9; x += 13) a.push(["r", x, 32, 8, 5, [ak, "#d25261", "#5b8d9d"][x % 3]]);
  } else {
    // Ataşehir: recessed glass loggias between pale concrete fins, stepped service penthouse.
    a.push(["blok", 6, 11, w - 12, z - 10, "#69889a"], ["blok", 9, 6, w - 18, 5, c], ["blok", k - 6, 1, 12, 7, c]);
    for (const x of aks) {
      a.push(["blok", x - 7, 9, 14, 53, x === k ? "#466883" : c]);
      for (const y of [13, 23, 33, 43, 53]) a.push(["cam", x - 4, y, 8, 6, x === k ? "#86c1d7" : "#8297a4"]);
      if (x < w - 10) for (let y = 15; y < z; y += 10) a.push(["r", x + 7, y, 6, 3, "#3e586b"], ["r", x + 7, y + 3, 6, 1, ak]);
    }
  }
  // Door, steps, clerestory and the awning sit below the first occupied floor.
  const tente = ["#9a404a", "#1c7977", "#38699b"][r];
  for (const x of aks) {
    if (x === k) a.push(["blok", k - 8, h - 21, 16, 19, evde ? panjur : demir], ["r", k - 6, h - 19, 12, 3, "#87cfcb"],
      ["r", k - 5, h - 15, 10, 11, cam], ["r", k, h - 15, 1, 11, krem], ["p", k + 3, h - 9, "#ffdd68"], ["blok", k - 9, h - 3, 18, 2, krem]);
    else if (evde) a.push(["cam", x - 5, h - 16, 10, 9, ak], ["korkuluk", x - 6, h - 12, 12, demir]);
    else vitrinler(a, x, h - 17, vitrin ?? "plain");
  }
  if (!evde) {
    for (let x = 2; x < w - 2; x += 6) a.push(["blok", x, h - 21, Math.min(6, w - 2 - x), 4, (x - 2) % 12 ? ak : tente]);
  } else a.push(["blok", k - 9, h - 22, 18, 3, panjur]);
  if (ad) levha.forEach((yazi, j) => {
    const yari = Math.min(m - 2, yazi.length * 3 + 4), x = evde ? Math.max(yari + 2, Math.min(w - yari - 2, k)) : m;
    a.push(["levha", x, z + 12 * j, yazi, evde ? demir : tente, evde ? "#ffdb8a" : "#fff5db"]);
    parlak.push([x - yari, z + 12 * j, yari * 2, 11]);
  });
  return { w, h, ox: 0, oy: 0, ciz: a, parlak };
}
