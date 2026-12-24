/** Period palettes: what a Turkish living room looked like, and the wall colour the page shares with it. */
export const DONEM = {
  80: { // stove, oil-painted wall, divan, lace on the television
    wall: 0xa9c3b1, wall2: 0x7fa694, paper: "yagli", floor: "tahta", floorTone: 0x8a5a38, rug: "kilim", rugTones: [0x7c2a22, 0xc24a2c, 0x22404e, 0xeadfc6, 0x231a16],
    frame: "ceviz", sofa: "divan", cloth: 0x9a3b2c, accent: 0xd9a441, armchair: 0x4d6a4d, curtain: 0xc97a3a, table: "muSambaKare", tableFrame: "ceviz", chair: ["ahsap", 0x7c4a2c], coffee: "", heat: "soba", tv: "80", cabinet: "vitrin", lampShade: 0xf2cf8a, slippers: 0x7a3524,
  },
  90: { // salmon stripes, carved suite, big black set
    wall: 0xe3b79c, wall2: 0xd49a7c, paper: "cizgili", floor: "balik", floorTone: 0xa8703f, rug: "hali", rugTones: [0x6f1f28, 0x2a2f4a, 0xc9a24e, 0xe9dcc3, 0x2a1512],
    frame: "maun", sofa: "klasik", cloth: 0x6e2233, accent: 0xc9a24e, armchair: 0x6e2233, curtain: 0x7c2a3a, table: "", tableFrame: "maun", chair: ["ahsap", 0x8a3140], coffee: "cam", heat: "petek", tv: "90", cabinet: "vitrin", lampShade: 0xf4dcae, slippers: 0x33466b,
  },
  "00": { // pale yellow, wenge and beige
    wall: 0xead9a6, wall2: 0xd9c184, paper: "duz", floor: "duz", floorTone: 0xb07a48, rug: "duz", rugTones: [0xb98f5e, 0x5a3a28], frame: "wenge", sofa: "kose", cloth: 0xc7ad84, accent: 0x7a4a34, armchair: 0xc7ad84, curtain: 0xa9793f, table: "", tableFrame: "wenge", chair: ["metal", 0x3a2f2a], coffee: "raf", heat: "petek", tv: "00", cabinet: "vitrin", lampShade: 0xf3e2b8, slippers: 0x46614f,
  },
  10: { // vizon and grey
    wall: 0xc9b8a4, wall2: 0xa8937d, paper: "duz", floor: "duz", floorTone: 0x9b7a5c, rug: "duz", rugTones: [0xd9d2c6, 0x7f8c8d], frame: "beyaz", sofa: "kose", cloth: 0x7d8388, accent: 0xd1a13c, armchair: 0x8f979b, curtain: 0x8d949a, table: "", tableFrame: "acik", chair: ["ahsap", 0xe8e3d8], coffee: "raf", heat: "petek", tv: "10", cabinet: "raflik", lampShade: 0xf7efdd, slippers: 0x5f6b78,
  },
  20: { // sage wall, light oak, plants
    wall: 0xb9c4ab, wall2: 0x8fa184, paper: "duz", floor: "duz", floorTone: 0xcda678, rug: "duz", rugTones: [0xf0e9db, 0xb06a47], frame: "acik", sofa: "modern", cloth: 0xe9e1d2, accent: 0xc0603c, armchair: 0xc98a4b, curtain: 0xdfe3d5, table: "", tableFrame: "acik", chair: ["ahsap", 0xb9c4ab], coffee: "yuvarlak", heat: "petek", tv: "20", cabinet: "raflik", lampShade: 0xfbf2dd, slippers: 0xb06a47,
  },
};
export const donemOf = (year) => (year < 1991 ? "80" : year < 2001 ? "90" : year < 2010 ? "00" : year < 2020 ? "10" : "20");
/** The three cars of the game, in the colours of their pictures. */
export const ARACLAR = { used: { kind: "kucuk", colour: 0x9aa3a8 }, standard: { kind: "orta", colour: 0xa8241d }, premium: { kind: "uzun", colour: 0x16263a } };
