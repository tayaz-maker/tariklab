// House marks. Original line signs in the spirit of steppe tamgas: one stroke
// weight, readable at 14px, drawn from the same path data on canvas and in SVG.
export const TAMGAS = {
  // The hearth: a fire under a smoke hole.
  ocak: "M4 19H20M6 19C6 9 18 9 18 19M12 15V5M8.4 7.6 12 4 15.6 7.6",
  // Cedar with three pairs of boughs.
  sedir: "M12 3V21M6 9 12 4.6 18 9M5 14 12 9 19 14M4 19 12 13.6 20 19",
  // Two rocks leaning together.
  kaya: "M3 20 9.5 6 13.4 14.4M9.6 20 15 9.4 21 20ZM3 20H21",
  // A tall felt cap with its knob.
  bork: "M5 18C5 8 9 6 12 6S19 8 19 18M3.4 18.6H20.6M12 6V3.4",
  // A crane in flight.
  turna: "M2.6 8.4C7 7 10 9 12 13C14 9 17 7 21.4 8.4M12 13V21M9 17.4 12 21 15 17.4",
  // An oil lamp and its light.
  kandil: "M5 14H19C18 19 15.4 20.6 12 20.6S6 19 5 14ZM12 14V10M12 3.2C9.4 6 9.8 8.4 12 10C14.2 8.4 14.6 6 12 3.2Z",
  // A lozenge with an eye.
  ala: "M12 3 21 12 12 21 3 12ZM12 8.6 15.4 12 12 15.4 8.6 12Z",
  // Three currents.
  akarsu: "M3 7C6 4 9 4 12 7S18 10 21 7M3 12.4C6 9.4 9 9.4 12 12.4S18 15.4 21 12.4M3 17.8C6 14.8 9 14.8 12 17.8S18 20.8 21 17.8",
  // A sword standing in stone.
  kilic: "M12 2.8V17M7.4 6.8H16.6M5 21 8 16.6H16L19 21ZM9.8 5.2 12 2.8 14.2 5.2",
  // A sparrow hawk's tail.
  serce: "M12 3V12M12 12 5 20.6M12 12 19 20.6M12 12V21M6.4 7.4C8.4 5.4 10.4 5 12 6C13.6 5 15.6 5.4 17.6 7.4",
  // An ember.
  kor: "M12 2.8C6.6 8.6 5 12 5 14.6A7 7 0 0 0 19 14.6C19 12 17.4 8.6 12 2.8ZM12 20.6C9.8 18.8 9.6 16.4 12 13.4C14.4 16.4 14.2 18.8 12 20.6Z",
  // Ram's horns, the oldest kilim motif of strength.
  koc: "M12 21V8M12 8C12 4 7.4 2.8 5.4 5.6C3.8 8 5.8 10.8 8.2 9.6M12 8C12 4 16.6 2.8 18.6 5.6C20.2 8 18.2 10.8 15.8 9.6M7.4 16H16.6",
  // A drawn bow.
  yay: "M6 3C16 6 16 18 6 21M6 3V21M3 12H20.6M17 8.6 20.6 12 17 15.4",
  // Hand on the hip: the mother figure.
  ana: "M12 3.4A2.5 2.5 0 1 1 11.9 3.4ZM12 8.6V13.6M5 9.6 9 12.6 12 9.4 15 12.6 19 9.6M12 13.6 6.4 21H17.6Z",
  // Star over the pass.
  yildiz: "M12 3 14 8.6 20 9 15.4 12.8 17 18.6 12 15.4 7 18.6 8.6 12.8 4 9 10 8.6ZM4 21.4H20",
  // A horse's bridle bit.
  gem: "M8 12A3.6 3.6 0 1 1 7.9 12ZM16.2 12A3.6 3.6 0 1 0 16.3 12ZM8 12H16M4.4 8.6 2.6 4M19.6 8.6 21.4 4",
};

export const TAMGA_KEYS = Object.keys(TAMGAS);

/** The eight colours of the map: far apart in hue and in lightness. */
export const HOUSE_COLORS = ["#c23b2a", "#2f5fa8", "#e0a526", "#2f8f5b", "#7d4aa8", "#1f9aa5", "#d9702b", "#5d6b7c", "#c65a86", "#8d8f2a"];

const cache = new Map();
/** Canvas path of a tamga, in a 24 by 24 box. */
export function tamgaPath(key) {
  if (!cache.has(key)) cache.set(key, new Path2D(TAMGAS[key] || TAMGAS.ocak));
  return cache.get(key);
}

export function tamgaSVG(key, { size = 24, color = "currentColor", stroke = 2.1 } = {}) {
  return `<svg class="tamga" viewBox="0 0 24 24" width="${size}" height="${size}" aria-hidden="true" focusable="false"><path d="${TAMGAS[key] || TAMGAS.ocak}" fill="none" stroke="${color}" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}

/** A small banner: house colour, cream tamga. */
export function crestSVG(house, size = 34) {
  return `<svg class="crest" viewBox="0 0 34 40" width="${size}" height="${Math.round((size * 40) / 34)}" aria-hidden="true" focusable="false"><path d="M2 2H32V30L17 38 2 30Z" fill="${house.color}"/><path d="M2 2H32V30L17 38 2 30Z" fill="none" stroke="rgba(0,0,0,.35)" stroke-width="2"/><path d="M5 5H29V28.4L17 34.8 5 28.4Z" fill="none" stroke="rgba(255,244,214,.35)" stroke-width="1"/><g transform="translate(5.6 5.4) scale(.95)"><path d="${TAMGAS[house.tamga] || TAMGAS.ocak}" fill="none" stroke="#fdf1d4" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></g></svg>`;
}
