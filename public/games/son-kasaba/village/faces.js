// The twelve villagers and the literary neighbours. Drawn with a handful of shapes; the mouth follows their trust.
// A portrait is only a picture: names and words stand next to it in the page.
const SKIN = ["#f0c9a4", "#e6b78e", "#d9a478"];
const FACES = {
  nermin: { skin: 0, hair: "#5a3a26", cut: "bob", glasses: "#2f4a5a", coat: "#fbfcfb", shirt: "#7fb9a4", back: "#cfe3da" },
  riza: { skin: 2, hair: "#8f8a84", cut: "short", cap: "#6b5a48", moustache: "#8f8a84", lines: true, coat: "#6d5138", shirt: "#d8c8a8", back: "#dccfb8" },
  elif: { skin: 0, hair: "#33241c", cut: "long", coat: "#4f8a63", shirt: "#f6efe0", back: "#e7dfb9" },
  cem: { skin: 1, hair: "#2f2620", cut: "short", visor: "#c23b2e", stubble: true, coat: "#2f5d8a", shirt: "#e9e4d8", back: "#d3dbe2" },
  baran: { skin: 1, hair: "#2b2019", cut: "curls", coat: "#e0a52d", shirt: "#f7f2e4", phones: "#33424c", back: "#d6e2cc" },
  levent: { skin: 0, hair: "#9aa0a4", cut: "slick", coat: "#24344a", shirt: "#ffffff", tie: "#a8322a", back: "#cfd6de" },
  safiye: { skin: 2, scarf: "#c8453a", dots: "#f6e3b0", lines: true, coat: "#4c6b8a", shirt: "#e8d6b0", back: "#dbe3bd" },
  derya: { skin: 0, hair: "#8c4a2a", cut: "pixie", coat: "#3f8f5a", shirt: "#e7f0dc", hood: "#357a4c", back: "#cde2e6" },
  orhan: { skin: 1, hair: "#4b4038", cut: "bald", glasses: "#4b4038", coat: "#8a6d4a", shirt: "#f4f1e8", tie: "#3d6d94", back: "#dcd9cd" },
  aysel: { skin: 0, hair: "#dfe0df", cut: "bun", glasses: "#8a5a7a", lines: true, coat: "#7a5a8a", shirt: "#f2e7ef", back: "#e4d8e3" },
  zeynep: { skin: 1, hair: "#1f1a1a", cut: "waves", coat: "#c98a2b", shirt: "#f7f2e4", neck: "#3d7f94", back: "#d8e4e4" },
  fikret: { skin: 1, hair: "#f1efea", cut: "bald", moustache: "#f1efea", lines: true, coat: "#e9e4d6", shirt: "#7c3b2c", apron: "#5f3a24", back: "#e6d3b8" },
  // the literary neighbours (komsular.js); the plane tree's house has two faces
  lutfu: { skin: 2, hair: "#6b4a2c", cut: "short", stubble: true, coat: "#7b8a4a", shirt: "#efe4c8", back: "#e6dfb2" },
  vasfi: { skin: 2, hair: "#c9c3b8", cut: "short", cap: "#4a5a34", moustache: "#c9c3b8", lines: true, coat: "#5d6a3a", shirt: "#e6d8b4", back: "#d5dcb8" },
  belma: { skin: 0, hair: "#7a3b22", cut: "waves", lines: true, coat: "#b8476a", shirt: "#fff0f2", neck: "#e9c46a", back: "#f0d9dc" },
  kasif: { skin: 0, hair: "#2a221d", cut: "slick", coat: "#3c2f4a", shirt: "#ffffff", tie: "#c9a13b", back: "#dcd3e6" },
  feyzullah: { skin: 1, hair: "#f1efea", cut: "bald", moustache: "#f1efea", lines: true, coat: "#6f7f86", shirt: "#f2ead8", back: "#dfe6d0" },
  berguzar: { skin: 1, scarf: "#f3efe6", dots: "#7fa06a", lines: true, coat: "#7d5c78", shirt: "#f2e7ef", back: "#e6e0cf" },
  bahadir: { skin: 0, hair: "#1d1a19", cut: "curls", glasses: "#2b2b2b", stubble: true, coat: "#e8ecec", shirt: "#4d6a5c", back: "#cfe0d6" },
};
const HAIR = {
  bob: (c) => `<path d="M24 50C21 24 33 15 48 15s27 9 24 35c0 6-3 10-6 12V44C60 42 54 38 51 32 45 40 37 43 30 44v18c-3-2-6-6-6-12z" fill="${c}"/>`,
  long: (c) => `<path d="M27 47c-2-20 7-31 21-31s23 11 21 31c-1-7-4-12-8-15-7 4-18 5-27 1-4 4-6 8-7 14z" fill="${c}"/>`,
  short: (c) => `<path d="M28 44c-3-19 7-28 20-28s23 9 20 28c-1-6-3-10-6-13-9 3-20 3-28 0-3 3-5 7-6 13z" fill="${c}"/>`,
  curls: (c) => `<g fill="${c}"><circle cx="31" cy="33" r="8"/><circle cx="37" cy="24" r="8.5"/><circle cx="48" cy="20" r="9"/><circle cx="59" cy="24" r="8.5"/><circle cx="65" cy="33" r="8"/><circle cx="43" cy="27" r="7"/><circle cx="54" cy="27" r="7"/></g>`,
  slick: (c) => `<path d="M27 43c-3-18 7-28 21-28s24 9 21 28c-2-8-5-13-9-15-8-2-18-2-25 1-4 3-6 8-8 14z" fill="${c}"/><path d="M34 25c8-5 19-5 27 0M32 30c9-5 22-5 32-1" stroke="#ffffff66" stroke-width="1.6" fill="none"/>`,
  pixie: (c) => `<path d="M27 46c-4-20 6-31 21-31 16 0 25 11 21 30-2-5-3-9-7-13-2 3-6 5-10 5 1-2 1-4 0-6-4 6-12 9-20 9-3 1-4 3-5 6z" fill="${c}"/>`,
  bald: (c) => `<path d="M27 47c-3-8-1-14 3-18-1 5-1 11 0 17zm42 0c3-8 1-14-3-18 1 5 1 11 0 17z" fill="${c}"/>`,
  bun: (c) => `<circle cx="48" cy="13" r="8" fill="${c}"/><path d="M27 45c-3-19 7-28 21-28s24 9 21 28c-3-9-10-15-21-15s-18 6-21 15z" fill="${c}"/>`,
  waves: (c) => `<path d="M26 46c-2-20 8-31 22-31s24 11 22 31c-2-6-4-10-8-13-6 2-12 1-17-3-3 5-10 8-15 8-2 2-3 5-4 8z" fill="${c}"/>`,
};
/** Long hair falls behind the shoulders. */
const BEHIND = {
  long: (c) => `<path d="M25 44c-4 14-3 28 1 38h44c4-10 5-24 1-38z" fill="${c}"/>`,
  waves: (c) => `<path d="M24 42c-6 12-2 18-4 28 0 7 5 12 9 12h38c5 0 9-5 9-12-2-10 2-16-4-28z" fill="${c}"/>`,
};
/** mood: 0 to 100. away: the person has left the village. */
export function face(id, mood = 50, { away = false, className = "" } = {}) {
  const f = FACES[id];
  if (!f) return "";
  const skin = SKIN[f.skin],
    shade = "#0000001f",
    bend = mood < 30 ? -4 : mood < 60 ? 0.8 : 5,
    // Worried brows drop towards the nose, happy ones rise.
    brow = mood < 30 ? 2.4 : 0,
    high = mood > 62 ? 39.6 : 41,
    ink = "#3a2c26";
  const mouth = f.moustache
    ? `<path d="M41 ${65 - bend * 0.2}q7 ${bend * 0.7} 14 0" stroke="#9a5a48" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M36 60c3-5 9-5 12-2 3-3 9-3 12 2-3 3-8 3-12 1-4 2-9 2-12-1z" fill="${f.moustache}"/>`
    : `<path d="M41 62q7 ${bend} 14 0" stroke="#9a5a48" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
  return `<svg class="face${away ? " is-away" : ""}${className ? ` ${className}` : ""}" viewBox="0 0 96 96" aria-hidden="true" focusable="false"><rect width="96" height="96" fill="${f.back}"/><circle cx="20" cy="22" r="15" fill="#ffffff66"/><path d="M0 62c14-12 30-13 46-5 17 8 34 4 50-6v45H0z" fill="#1b2a3a26"/><path d="M0 74c22-9 40-4 58 1 14 4 27 2 38-4v25H0z" fill="#1b2a3a24"/>${BEHIND[f.cut]?.(f.hair) || ""}<path d="M8 100c0-20 14-27 28-29h24c14 2 28 9 28 29z" fill="${f.coat}"/><path d="M50 71h10c14 2 28 9 28 29H50z" fill="#0b132226"/>${f.hood ? `<path d="M26 74c6 9 38 9 44 0l5 5c-10 13-44 13-54 0z" fill="${f.hood}"/>` : ""}<path d="M38 70h20l-10 16z" fill="${f.shirt}"/>${f.tie ? `<path d="M46 75h4l2 13-4 6-4-6z" fill="${f.tie}"/>` : ""}${f.apron ? `<path d="M32 78h32v20H32z" fill="${f.apron}"/><path d="M36 72l-3 7M60 72l3 7" stroke="${f.apron}" stroke-width="3"/>` : ""}<path d="M41 60h14v12c-4 5-10 5-14 0z" fill="${skin}"/><path d="M41 66c4 4 10 4 14 0v3c-4 4-10 4-14 0z" fill="${shade}"/>${f.neck ? `<path d="M36 69c8 6 16 6 24 0l3 6c-9 7-21 7-30 0z" fill="${f.neck}"/>` : ""}${f.phones ? `<path d="M35 74c-5-1-7 4-5 8M61 74c5-1 7 4 5 8" stroke="${f.phones}" stroke-width="5" fill="none" stroke-linecap="round"/>` : ""}<circle cx="28.5" cy="49" r="4" fill="${skin}"/><circle cx="67.5" cy="49" r="4" fill="${skin}"/><path d="M29 41c0-14 8-21 19-21s19 7 19 21v8c0 12-8 20-19 20s-19-8-19-20z" fill="${skin}"/><path d="M50 20c10 .6 17 7.600 17 21v8c0 11.600-7.500 19.500-17 20 5-5 7-13 6-24-.6-10-3-19-6-25z" fill="#5a2a1626"/>${f.stubble ? `<path d="M30 52c1 11 8 17 18 17s17-6 18-17c-3 5-6 6-9 6-6-2-12-2-18 0-3 0-6-1-9-6z" fill="#2f262026"/>` : ""}${f.lines ? `<path d="M35 53l3 2M61 53l-3 2M38 33c6-2 14-2 20 0" stroke="${shade}" stroke-width="1.6" fill="none" stroke-linecap="round"/>` : ""}<path d="M34.5 ${high}q4.5 -3 9 ${brow}M52.5 ${high + brow}q4.5 ${-3 - brow} 9 ${-brow}" stroke="${f.hair && f.cut !== "bald" ? f.hair : "#5d5048"}" stroke-width="2.4" fill="none" stroke-linecap="round"/><circle cx="39.5" cy="47.5" r="2.5" fill="${ink}"/><circle cx="56.5" cy="47.5" r="2.5" fill="${ink}"/><circle cx="40.3" cy="46.7" r=".8" fill="#fff"/><circle cx="57.3" cy="46.7" r=".8" fill="#fff"/><path d="M48 48c1 4 2 6-1 7" stroke="#0000003d" stroke-width="1.8" fill="none" stroke-linecap="round"/>${mood > 62 ? `<circle cx="35.5" cy="55" r="3.4" fill="#e2735a38"/><circle cx="60.5" cy="55" r="3.4" fill="#e2735a38"/>` : ""}${mouth}${f.glasses ? `<g fill="#ffffff2e" stroke="${f.glasses}" stroke-width="1.8"><rect x="32.5" y="42.5" width="13" height="10" rx="4"/><rect x="50.5" y="42.5" width="13" height="10" rx="4"/><path d="M45.5 46h5"/></g>` : ""}${f.scarf ? `<path d="M48 13c-17 0-25 12-24 30 1 13 5 22 11 29-3-9-6-18-5-28 1-9 8-14 18-14s17 5 18 14c1 10-2 19-5 28 6-7 10-16 11-29 1-18-7-30-24-30z" fill="${f.scarf}"/><path d="M34 70c8 8 20 8 28 0l6 9c-11 9-29 9-40 0z" fill="${f.scarf}"/><g fill="${f.dots}"><circle cx="35" cy="24" r="2"/><circle cx="48" cy="19" r="2"/><circle cx="61" cy="24" r="2"/><circle cx="28" cy="37" r="2"/><circle cx="68" cy="37" r="2"/><circle cx="29" cy="51" r="2"/><circle cx="67" cy="51" r="2"/><circle cx="41" cy="78" r="2"/><circle cx="54" cy="78" r="2"/></g>` : HAIR[f.cut](f.hair)}${f.cap ? `<path d="M26 32c1-13 11-18 22-18s21 5 22 18c-14-5-30-5-44 0z" fill="${f.cap}"/><path d="M24 33c14-6 34-6 48 0-3 3-7 3-11 2-9-2-17-2-26 0-4 1-8 1-11-2z" fill="#0000002e"/>` : ""}${f.visor ? `<path d="M27 31c1-12 10-17 21-17s20 5 21 17z" fill="${f.visor}"/><path d="M27 31h42c8 0 13 3 13 5-13-1-37-2-55 0z" fill="#93271d"/>` : ""}</svg>`;
}
export const FACE_IDS = Object.keys(FACES);

/** The building where each of them is found. */
export const HOME_OF = {
  nermin: "pharmacy",
  riza: "factory",
  elif: "school",
  cem: "fuel",
  baran: "workshop",
  levent: "hotel",
  safiye: "farms",
  derya: "heritage",
  orhan: "hall",
  aysel: "clinic",
  zeynep: "bus",
  fikret: "cafe",
};
export const HOST_AT = Object.fromEntries(Object.entries(HOME_OF).map(([who, where]) => [where, who]));
