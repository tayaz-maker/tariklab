// İzmir. Side streets of Alsancak, the tiled roofs above the bazaar and the apartment fronts along the bay.
import type { Komut, Resim } from "../../plan.ts";
import { ton } from "../ortak.yapilar.ts";

const cephe = {
  sakiz: [79, "#eab590", "#f6e1b9", "#aad1c6"],
  levanten: [92, "#e3c094", "#d39475", "#b6bdb3"],
  kordon: [95, "#f8eed6", "#dde6df", "#e8c9ad"],
  han: [82, "#b9997e", "#c9a68c", "#b8aca1"],
  yamac: [69, "#e6bc89", "#bad6ce", "#e29075"],
  modern: [95, "#ece6da", "#f8deb5", "#daddd5"],
  sayfiye: [79, "#f6e8ce", "#b8dcd0", "#f1cfb6"],
  elli: [90, "#bd644d", "#da875e", "#b87057"],
} as const;
export type Tip = keyof typeof cephe;
const kirik = "#fff6e1", demir = "#323753", gol = "#364f60", tas = "#a2907b", acik = "#f3dfb8";
const cicek = (x: number, y: number): Komut[] => [
  ["blok", x - 4, y, 8, 3, "#c5653e"], ["e", x, y - 1, 4, 2, "#487840"],
  ["p", x - 2, y - 2, "#ff4887"], ["r", x, y - 3, 2, 2, "#ff95a1"], ["p", x + 2, y - 1, "#f95796"],
];

function vitrinCiz(a: Komut[], x: number, y: number, mal: string): void {
  a.push(["cam", x - 7, y, 14, 12, demir], ["r", x - 7, y + 10, 14, 2, "#a56d42"]);
  if (mal === "food" || mal === "bread") {
    for (const d of [-4, 3]) a.push(["e", x + d, y + 7, 3, 2, "#ffb544"], ["e", x + d, y + 7, 1, 1, gol], ["p", x + d, y + 5, kirik]);
  } else if (mal === "tea") {
    for (const d of [-3, 3]) a.push(["r", x + d - 2, y + 4, 4, 6, kirik], ["r", x + d - 1, y + 5, 2, 4, "#b64529"]);
  } else if (mal === "drug") {
    a.push(["r", x - 5, y + 1, 10, 9, kirik], ["r", x - 1, y + 2, 2, 7, "#ce2142"], ["r", x - 4, y + 4, 8, 3, "#ce2142"]);
  } else if (mal === "cloth") {
    a.push(["r", x - 5, y + 3, 10, 3, "#ed9489"], ["r", x - 3, y + 3, 6, 7, "#cc4569"], ["p", x, y + 3, kirik]);
  } else if (mal === "hair") {
    for (let j = 0; j < 8; j++) a.push(["l", x - 2, y + 3 + j, x + 2, y + 1 + j, ["#e94246", kirik, "#4083cf", kirik][j % 4]]);
  } else if (mal === "books" || mal === "paper") {
    for (let j = 0; j < 5; j++) a.push(["r", x - 7 + j * 3, y + 4 + j % 3, 2, 6 - j % 3, ["#ffc458", kirik, "#d76040"][j % 3]]);
  } else if (mal === "tools") {
    a.push(["l", x - 5, y + 8, x + 1, y + 2, acik], ["l", x - 1, y + 1, x + 4, y + 5, "#c4cede"], ["blok", x + 1, y + 6, 5, 4, "#d76145"]);
  } else {
    a.push(["l", x + 1, y + 6, x + 5, y + 2, "#93e3df"], ["blok", x - 6, y + 6, 6, 4, acik], ["r", x + 1, y + 8, 5, 2, "#dc7352"]);
    if (mal === "stars") a.push(["p", x - 2, y + 3, "#ffed83"], ["p", x + 1, y + 2, kirik]);
  }
}

/** One bay per cell. The door is the zero-based bay used by the house and its shop. */
export function ev(tip: Tip, en: number, kapi: number, renk = 0, tabela?: string, vitrin?: string): Resim {
  const [boy, ...boya] = cephe[tip], r = renk % 3, c = boya[r], koyu = ton(c, 0.68), silme = ton(c, 1.32);
  const w = en * 20, m = w / 2, k = kapi * 20 + 10, aks = Array.from({ length: en }, (_, j) => j * 20 + 10);
  const ad = tabela?.trim() ?? "", dukkan = !!vitrin || (!!ad && !/ APT$/.test(ad));
  const levha = ad.length * 6 + 11 > w ? ad.split(" ") : [ad], z = boy - 32, h = boy + (levha.length - 1) * 12;
  const a: Komut[] = [], parlak: NonNullable<Resim["parlak"]> = [];
  const kiremit = ["#c66440", "#bb583c", "#d27a4d"][r], kepenk = ["#416f61", "#366d8c", "#874e3c"][r];
  const tente = ["#137c81", "#af4650", "#34528d"][r];

  a.push(["blok", 2, z - 1, w - 4, h - z, koyu], ["r", 3, z, w - 6, h - z - 3, silme]);
  if (tip === "sakiz") {
    // On a narrow lot in Alsancak, the bay reaches out from the party walls on paired brackets.
    a.push(["blok", 3, 8, w - 6, z - 7, c], ["cati", 1, 3, w - 2, 9, kiremit, 5, "kiremit"], ["blok", 1, 11, w - 2, 3, silme]);
    for (const x of aks) {
      a.push(["kemer", x - 5, 17, 10, 18, kirik], ["blok", x - 6, 36, 12, 3, acik],
        ["r", x - 8, 22, 3, 13, kepenk], ["r", x + 5, 22, 3, 13, kepenk], ["korkuluk", x - 6, 30, 12, demir]);
    }
    const b = Math.max(21, Math.min(w - 21, k));
    a.push(["blok", b - 17, 11, 34, 30, silme], ["cati", b - 19, 6, 38, 8, kiremit, 5, "kiremit"], ["blok", b - 18, 14, 36, 3, kepenk]);
    for (const x of [b - 11, b, b + 11]) a.push(["cam", x - 4, 18, 8, 14, kirik], ["r", x - 4, 22, 8, 1, kirik], ["blok", x - 4, 34, 8, 4, c]);
    for (const d of [-1, 1]) a.push(["l", b + d * 15, 41, b + d * 10, 46, demir], ["r", b + d * 10, 41, 1, 5, demir]);
    a.push(["blok", b - 18, 39, 36, 3, kepenk], ...cicek(b - 7, 34));
  } else if (tip === "levanten") {
    // Deep reveals, toothed corner stones and the broad eaves of the old villas.
    a.push(["blok", 3, 11, w - 6, z - 10, c], ["cati", 1, 4, w - 2, 12, kiremit, 16, "kiremit"],
      ["blok", 1, 15, w - 2, 3, acik], ["blok", 2, 35, w - 4, 3, silme], ["blok", w - 16, 2, 6, 11, tas], ["blok", w - 17, 1, 8, 3, acik]);
    for (let y = 18; y < z - 2; y += 5) {
      const q = y % 2 ? 4 : 6;
      a.push(["blok", 2, y, q, 5, silme], ["blok", w - q - 2, y, q, 5, silme]);
    }
    for (const x of aks) for (const y of [21, 42]) {
      a.push(["blok", x - 6, y - 2, 12, 15, koyu], ["cam", x - 4, y, 8, 11, kepenk],
        ["r", x - 4, y + 4, 8, 1, kepenk], ["blok", x - 7, y - 2, 14, 2, silme], ["blok", x - 6, y + 11, 12, 3, silme]);
    }
    a.push(["korkuluk", m - 17, 49, 34, demir], ["blok", m - 18, 56, 36, 3, tas], ...cicek(m + 10, 49));
  } else if (tip === "kordon") {
    // Alternating canvas screens and continuous bands of white concrete along the promenade.
    a.push(["blok", 3, 7, w - 6, z - 6, koyu], ["blok", 7, 2, w - 14, 7, c], ["blok", 1, 6, w - 2, 4, kirik]);
    for (const y of [11, 24, 37, 50]) {
      for (const x of aks) {
        a.push(["cam", x - 7, y, 14, 9, kirik]);
        const durum = (x / 10 + y + r) % 4;
        if (durum < 2) a.push(["r", x - 8, y, 16, 4 + durum * 4, durum ? kepenk : tente], ["r", x - 8, y + 3, 16, 1, kirik]);
        if (durum === 2) a.push(...cicek(x + 1, y + 7));
      }
      a.push(["r", 2, y + 7, w - 4, 1, demir], ["blok", 1, y + 10, w - 2, 3, kirik]);
      for (let x = 4; x < w - 3; x += 5) a.push(["r", x, y + 7, 1, 3, demir]);
    }
  } else if (tip === "han") {
    // The cut-stone crown of the entrance arch rises into the row of upper galleries.
    a.push(["almasik", 3, 11, w - 6, z - 9, c, kiremit], ["cati", 1, 3, w - 2, 11, kiremit, 10, "kiremit"],
      ["blok", 1, 14, w - 2, 4, silme], ["blok", 2, 41, w - 4, 4, koyu]);
    for (const x of aks) a.push(["kemer", x - 6, 21, 12, 17, silme], ["korkuluk", x - 7, 32, 14, demir], ["blok", x - 8, 39, 16, 3, c]);
    const b = Math.max(15, Math.min(w - 15, k));
    a.push(["e", b, 48, 14, 13, tas], ["e", b, 48, 11, 10, gol], ["blok", b - 3, 34, 6, 6, acik]);
    for (const d of [-1, 1]) a.push(["l", b + d * 7, 37, b + d * 5, 40, koyu], ["l", b + d * 12, 41, b + d * 9, 43, koyu]);
    for (const x of aks) if (x !== k) a.push(["tas", x - 8, h - 19, 16, 16, c]);
  } else if (tip === "yamac") {
    // Stepped party walls, a rooftop water tank and a tilted solar collector.
    const bol = Math.floor(en / 2) * 20;
    a.push(["blok", 2, 20, bol, z - 19, c], ["tugla", bol, 12, w - bol - 3, z - 11, "#c5714a"],
      ["cati", 1, 15, bol, 8, kiremit, 4, "kiremit"], ["cati", bol - 1, 7, w - bol, 9, kiremit, 6, "kiremit"]);
    for (const x of aks) {
      const y = x < bol ? 25 : 18;
      a.push(["cam", x - 5, y, 10, 8, kirik], ["blok", x - 7, y + 9, 14, 2, koyu]);
      if (x >= bol) a.push(["r", x - 8, y + 12, 16, 6, c]);
    }
    a.push(["r", 6, 7, 2, 13, tas], ["r", 16, 7, 2, 12, tas], ["blok", 4, 2, 16, 6, "#d5dadd"],
      ["blok", 5, 9, 12, 7, "#386598"], ["l", 5, 13, 15, 10, "#70c2d5"], ...cicek(w - 11, 30));
  } else if (tip === "modern") {
    // Deep egg-crate brise-soleil, with a vertical bank of vents over the entrance.
    a.push(["blok", 3, 7, w - 6, z - 6, gol], ["blok", k - 7, 1, 14, 7, koyu], ["blok", 1, 5, w - 2, 4, c]);
    for (const x of aks) {
      if (x === k) {
        a.push(["blok", x - 8, 8, 16, z - 8, tente]);
        for (let y = 11; y < 60; y += 4) a.push(["r", x - 5, y, 10, 2, koyu]);
      } else for (const y of [10, 23, 36, 49]) {
        a.push(["cam", x - 6, y + 2, 12, 9, koyu], ["r", x - 7, y, 14, 4, gol],
          ["blok", x - 8, y, 3, 12, c], ["blok", x + 1, y, 3, 12, c], ["blok", x - 9, y + 11, 18, 3, c]);
      }
    }
  } else if (tip === "sayfiye") {
    // Gulf-facing garden and the little arched balcony under the gable at Karşıyaka.
    a.push(["blok", 4, 12, w - 8, z - 11, c], ["cati", 1, 5, w - 2, 11, kiremit, 14, "kiremit"], ["blok", 2, 15, w - 4, 3, kirik]);
    for (const x of aks) {
      a.push(["cam", x - 5, 21, 10, 15, kirik], ["r", x - 8, 21, 3, 16, "#6faf96"], ["r", x + 5, 21, 3, 16, "#6faf96"]);
      if (x !== k) a.push(["e", x, h - 6, 8, 4, "#6b993d"], ["korkuluk", x - 8, h - 10, 16, kirik]);
    }
    a.push(["blok", m - 14, 14, 28, 30, silme], ["alinlik", m - 19, 1, 38, 16, c], ["e", m, 11, 3, 2, kepenk],
      ["kemer", m - 7, 19, 14, 21, kirik], ["korkuluk", m - 13, 34, 26, demir], ["blok", m - 14, 41, 28, 3, kirik], ...cicek(m - 8, 34));
  } else {
    // 1950s: red brick wrapping a round corner, narrow green shutters and sweeping white sills.
    const sag = k < m, b = sag ? w - 13 : 12;
    a.push(["tugla", 3, 6, w - 6, z - 5, c], ["blok", 2, 3, w - 4, 5, kirik], ["govde", b - 10, 6, 20, z - 6, c]);
    for (const y of [11, 27, 43]) {
      for (const x of aks) {
        a.push(["cam", x - 5, y, 10, 11, kirik], ["r", x - 7, y, 2, 12, kepenk]);
        if (Math.abs(x - b) > 10) a.push(["korkuluk", x - 8, y + 5, 16, demir]);
      }
      a.push(["r", 3, y + 12, w - 6, 2, kirik], ["e", b, y + 12, 11, 2, kirik], ["r", b - 8, y + 14, 16, 1, tas]);
    }
  }

  for (const x of aks) {
    if (x === k) {
      a.push(["blok", x - 8, h - 21, 16, 19, demir], ["cam", x - 6, h - 19, 12, 12, kepenk], ["r", x - 6, h - 15, 12, 1, kirik],
        ["r", x - 5, h - 11, 10, 7, kepenk], ["r", x, h - 15, 1, 11, demir], ["p", x + 3, h - 9, "#ffda6e"], ["blok", x - 9, h - 3, 18, 2, acik]);
    } else {
      if (dukkan) vitrinCiz(a, x, h - 17, vitrin ?? "plain");
      else a.push(["cam", x - 5, h - 17, 10, 10, kepenk], ["korkuluk", x - 6, h - 13, 12, demir]);
      if (tip === "sayfiye" && !dukkan) a.push(...cicek(x, h - 5));
    }
  }
  if (dukkan) {
    for (let x = 2; x < w - 2; x += 5) a.push(["r", x, h - 21, Math.min(5, w - 2 - x), 4, (x - 2) % 10 ? kirik : tente]);
    a.push(["r", 2, h - 18, w - 4, 1, kepenk]);
  } else a.push(["blok", k - 8, h - 22, 16, 3, kepenk]);
  if (ad) levha.forEach((yazi, j) => {
    const yari = Math.min(m - 2, yazi.length * 3 + 4);
    a.push(["levha", m, z + 12 * j, yazi, dukkan ? tente : demir, "#fff5db"]);
    parlak.push([m - yari, z + 12 * j, yari * 2, 11]);
  });
  return { w, h, ox: 0, oy: 0, ciz: a, parlak };
}
