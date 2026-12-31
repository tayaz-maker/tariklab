// City additions share the terrain scale of their host. East is reserved for
// the camp, the central skyline for the prince's standard and portrait.
const TAS = [218, 202, 168];
const MERMER = [249, 236, 201];
const TAS_KOYU = [141, 121, 98];
const CINI = [57, 145, 146];
const KIREMIT = [182, 75, 46];
const KURSUN = [151, 166, 179];
const GOLGE = [64, 44, 34];

function kapi(g, y, h) {
  g.kutu(0, y, 0, 0.28, 0.14, h, MERMER);
  g.kutu(0, y + 0.072, 0, 0.15, 0.01, h * 0.66, GOLGE);
  g.ucgen([-0.075, y + 0.078, h * 0.66], [0, y + 0.078, h * 0.86], [0.075, y + 0.078, h * 0.66], GOLGE, 0, [0, 1, 0]);
}

// The inn and the school both have open courtyards. Red gables cover the
// stables, while the school has a tiled fountain and a domed lecture hall.
function avlu(g, han) {
  const renk = han ? KIREMIT : KURSUN;
  g.kutu(0, 0, 0, 1.1, 0.8, 0.035, TAS_KOYU);
  for (const yan of [-1, 1]) {
    g.kutu(yan * 0.45, 0, 0, 0.2, 0.8, 0.23, TAS);
    g.cati(yan * 0.45, 0, 0.23, 0.8, 0.2, 0.12, renk, Math.PI / 2);
    g.kutu(0, yan * 0.3, 0, 0.7, 0.2, 0.23, TAS);
    g.cati(0, yan * 0.3, 0.23, 0.7, 0.2, 0.1, renk);
    for (const x of [0.23, 0.38]) g.kutu(yan * x, 0.405, 0.08, 0.065, 0.02, 0.095, GOLGE);
  }
  kapi(g, 0.41, 0.44);
  if (!han) {
    g.kubbe(0, -0.3, 0.27, 0.22, CINI);
    g.boru(0, 0, 0.04, 0.13, 0.13, 0.07, CINI, { n: 8 });
  }
}

function sur(g, hasar = false) {
  // Low curtain with a south-facing entry. The keep is a separate model.
  g.kutu(0, -0.89, 0, 1.34, 0.08, 0.16, TAS_KOYU);
  for (const yan of [-1, 1]) {
    g.kutu(yan * 0.89, -0.65, 0, 0.7, 0.08, 0.16, TAS_KOYU, { a: yan * 0.8 });
    g.kutu(yan * 1.12, 0, 0, 0.08, 0.86, 0.16, TAS);
    g.sur(yan * 1.12, 0.41, yan * 0.68, 0.94, 0.16);
    if (!hasar || yan < 0) g.sur(yan * 0.68, 0.94, yan * 0.13, 0.94, 0.16);
    else {
      g.sur(0.68, 0.94, 0.53, 0.94, 0.09, { renk: TAS_KOYU });
      for (let i = 0; i < 7; i++) g.kutu(0.25 + i * 0.045, i % 2 ? 0.91 : 1, 0, 0.12, 0.105, i % 3 ? 0.054 : 0.084, i % 2 ? TAS_KOYU : TAS, { a: i });
    }
  }
}

export const SEHIR_MODELLERI = {
  cami(g) {
    g.kutu(0, 0, 0, 0.7, 0.64, 0.34, MERMER);
    g.boru(0, 0, 0.34, 0.36, 0.33, 0.08, TAS, { n: 8 });
    g.kubbe(0, 0, 0.42, 0.33, CINI, { n: 12 });
    g.alem(0, 0, 0.69, 0.15);
    g.minare(-0.43, 0.15, 1.19, { r: 0.062 });
    for (const x of [-0.24, 0, 0.24]) {
      g.kutu(x, 0.42, 0, 0.23, 0.19, 0.21, TAS);
      g.kubbe(x, 0.42, 0.21, 0.115, KURSUN, { n: 8, kat: 2 });
      g.kutu(x, 0.52, 0, 0.13, 0.02, 0.16, GOLGE);
    }
  },
  medrese: (g) => avlu(g, false),
  imaret(g) {
    g.kutu(0, 0, 0, 1.04, 0.49, 0.28, MERMER);
    g.cati(0, 0, 0.28, 1.04, 0.49, 0.19, KIREMIT);
    for (const x of [-0.32, 0, 0.32]) {
      g.kutu(x, 0, 0.38, 0.14, 0.14, 0.29, TAS);
      g.boru(x, 0, 0.67, 0.13, 0, 0.15, KURSUN, { n: 4 });
      g.kutu(x, 0.25, 0, 0.15, 0.02, 0.19, GOLGE);
    }
  },
  kervansaray: (g) => avlu(g, true),
  bedesten(g) {
    g.kutu(0, 0, 0, 1.05, 0.68, 0.29, TAS);
    for (const x of [-0.34, 0, 0.34]) {
      for (const y of [-0.17, 0.17]) g.kubbe(x, y, 0.29, 0.169, KURSUN, { n: 8, kat: 2 });
      g.kutu(x, 0.35, 0, 0.18, 0.03, 0.17, GOLGE);
      g.kutu(x, 0.42, 0.17, 0.29, 0.22, 0.046, x ? KIREMIT : MERMER);
    }
  },
  sur,
  gedik: (g) => sur(g, true),
  kusatmaCadiri(g) {
    g.cadir(-0.15, 0, 0.27, 0.5, MERMER);
    g.cadir(0.32, 0.1, 0.2, 0.34, MERMER, 128);
    g.kutu(-0.15, 0.25, 0, 0.1, 0.04, 0.2, GOLGE);
  },
  duman(g) {
    // A tapered rising ribbon. Opacity fades with height in the model shader.
    const sira = (i, yan) => {
      const t = i / 10;
      return [t * 0.41 + 0.055 * Math.sin(t * 9) + yan * (0.036 + t * 0.12), -t * 0.38, 0.06 + t * 1.34];
    };
    for (let i = 0; i < 10; i++) g.dort(sira(i, -1), sira(i, 1), sira(i + 1, 1), sira(i + 1, -1), [207, 198, 189], 64, [0, 0.25, 1]);
  },
  yanikTarla(g) {
    // Scorched furrows and charred fence posts, with a few embers along
    // the edge. Raised slightly above ground to clear the relief.
    g.kutu(0, 0, 0, 1.39, 0.89, 0.04, [69, 48, 35]);
    for (let i = -2; i <= 2; i++) {
      g.kutu(0, i * 0.17, 0.04, 1.37 - Math.abs(i) * 0.1, 0.09, 0.04, i % 2 ? [111, 79, 56] : [43, 37, 32]);
      g.kutu(i * 0.22, 0.4, 0, 0.049, 0.05, i % 2 ? 0.19 : 0.12, GOLGE);
      g.kutu(0.16 * i, 0.17 * (i % 3), 0.08, 0.1, 0.055, 0.019, [230, 83, 34]);
    }
    g.boru(-0.48, -0.24, 0, 0.059, 0.036, 0.43, GOLGE, { n: 5 });
  },
  mesale(g) {
    g.boru(0, 0, 0, 0.036, 0.046, 0.51, GOLGE, { n: 6 });
    g.boru(0, 0, 0.49, 0.068, 0.125, 0.13, TAS_KOYU, { n: 6 });
    g.boru(0, 0, 0.62, 0.141, 0, 0.46, [255, 68, 9], { n: 6 });
    g.boru(0, 0.079, 0.62, 0.075, 0, 0.29, [255, 210, 53], { n: 5 });
  },
  burc(g) {
    kapi(g, 0.94, 0.26);
    for (const yan of [-1, 1]) {
      g.kule(yan * 0.21, 0.94, 0.1, 0.32, { cati: KURSUN });
      g.kule(yan * 1.12, 0.41, 0.11, 0.26, { cati: KIREMIT });
    }
  },
};

const MESALELER = [[0.72, 0.95], [-0.78, 0.86], [1.12, -0.08], [-0.88, -0.42]];

export function sehirKur(maket, id, b, { x, y, maket: boy, payitaht, kasaba }, kusatma) {
  const cap = boy * (payitaht ? 1.16 : kasaba ? 0.87 : 1);
  const ekle = (tur, dx, dy, oran, don = 0, anahtar = tur) => {
    maket(tur, x, y, boy * oran, b.sahip, { yakin: true, yan: [dx, dy, cap], don, yapi: `${id}|${anahtar}` });
  };
  const { vakif, han } = b.eser ?? {};
  if (vakif >= 1) {
    ekle("cami", -1.36, 0, 0.81);
    ekle("medrese", -2.08, -0.15, 0.56, -0.12);
  }
  if (vakif >= 2) ekle("imaret", -2.05, 0.4, 0.54, 0.16);
  if (han >= 1) ekle("kervansaray", -1.32, 0.74, 0.66, 0.18);
  if (han >= 2) ekle("bedesten", -0.66, 1.13, 0.53, 0.24);
  const kale = Math.round(b.kale);
  const oran = kusatma?.oran ?? 0;
  if (kale >= 1) ekle(oran >= 0.33 ? "gedik" : "sur", 0, 0, cap / boy, 0, "sur");
  if (kale >= 2 && oran < 0.66) ekle("burc", 0, 0, cap / boy);
  if (kusatma) {
    // The army and the two catapults already occupy the east and both flanks.
    for (const [dx, dy, don] of [[-2.64, 0.04, -1.1], [-1.4, -1.57, -0.48], [0, -1.74, 0.07], [1.29, -1.39, 0.62], [0.83, 1.45, 2.4], [-0.77, 1.61, -2.55]]) {
      maket("kusatmaCadiri", x, y, boy * 0.75, kusatma.kim, { yakin: true, yan: [dx, dy, cap], don });
    }
    maket("duman", x, y, boy * (0.5 + 0.6 * oran), null, { yakin: true, yan: [0.52, 0.89, cap] });
  }
  if (b.yikim > 0) {
    const hasar = Math.min(1, b.yikim / 5);
    const yan = [-2.1, -1.06, cap];
    maket("yanikTarla", x, y, boy * (0.45 + hasar * 0.56), null, { yakin: true, yan, don: -0.21 });
    maket("duman", x, y, boy * (0.36 + hasar * 0.78), null, { yakin: true, yan });
  }
  const mesale = b.asi ? 4 : b.huzursuzluk >= 8 ? 3 : b.huzursuzluk >= 6 ? 2 : b.huzursuzluk >= 3 ? 1 : 0;
  for (let i = 0; i < mesale; i++) {
    const [dx, dy] = MESALELER[i];
    maket("mesale", x, y, boy * 0.83, null, { yakin: true, yan: [dx, dy, cap] });
  }
}
