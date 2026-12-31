// The same four bands apply in camp and on the march. Counts are symbolic;
// the shield above the model still shows the exact number of companies.
export function orduMaket(tur, asker) {
  return tur + (asker >= 50 ? "Dev" : asker >= 35 ? "" : asker >= 20 ? "Orta" : "Kucuk");
}

// Match the order and eligibility of the moving columns supplied by harita-tuval.
export function yuruyenOrdular(durum, veri, H) {
  const l = [];
  for (const p of veri.sehzadeSirasi) {
    const s = durum.sehzadeler[p];
    const y = s?.yuruyus;
    if (s?.hayatta && y?.nereden && H.iller[y.nereden] && H.iller[y.hedef]) l.push(orduMaket("asker", s.asker));
  }
  return l;
}

const AHSAP = [122, 88, 54];
const BEZ = [240, 232, 214];
const YALDIZ = [226, 184, 80];
const BOYA = [255, 255, 255];

// A coloured coat, conical helmet and spear read as separate silhouettes
// from above, including when the player disables camera tilt.
function er(g, x, y) {
  g.boru(x, y, 0, 0.074, 0.056, 0.21, BOYA, { n: 6, al: 128 });
  g.kubbe(x, y, 0.2, 0.052, [214, 176, 142], { n: 6, kat: 2, basik: 1 });
  g.boru(x, y, 0.237, 0.06, 0, 0.12, BEZ, { n: 6 });
  g.boru(x + 0.073, y + 0.046, 0, 0.012, 0.009, 0.5, AHSAP, { n: 4, ust: false });
  g.boru(x + 0.073, y + 0.046, 0.5, 0.023, 0, 0.08, [212, 223, 230], { n: 4 });
}

// Keep the command tent, horse-tail standards and banner at fixed positions.
// The outer tents accumulate behind them and the guard forms up in front.
const CADIRLAR = [
  [-0.64, 0.06, 0.2],
  [0.66, 0.12, 0.2],
  [-0.48, -0.5, 0.18],
  [0.51, -0.5, 0.18],
  [0, -0.69, 0.2],
  [0.89, -0.23, 0.16],
  [-0.74, 0.49, 0.16],
  [0.74, 0.54, 0.17],
  [0.89, -0.7, 0.16],
  [-0.39, -0.9, 0.15],
];
function otag(g, cadir, nobetci) {
  g.cadir(0, 0, 0.4, 0.66, BOYA, 128);
  g.boru(0, 0, 0.2, 0.42, 0.42, 0.05, YALDIZ, { n: 12, ust: false });
  for (let i = 0; i < cadir; i++) {
    const [x, y, r] = CADIRLAR[i];
    g.cadir(x, y, r, r * 1.6, BEZ);
  }
  for (const x of [-0.42, 0.44]) {
    g.boru(x, 0.42, 0, 0.018, 0.014, 0.72, AHSAP, { n: 5 });
    g.boru(x, 0.42, 0.5, 0.075, 0.03, 0.2, [70, 44, 28], { n: 6 });
    g.kubbe(x, 0.42, 0.72, 0.045, YALDIZ, { n: 6, kat: 2, basik: 1 });
  }
  g.bayrak(0.08, 0.52, 1.18, 0.6, 0.36);
  for (let i = 0; i < nobetci; i++) {
    const x = (0.16 + Math.floor(i / 2) * 0.226) * (i % 2 ? -1 : 1);
    er(g, x, 0.91 - x * x * 0.14);
  }
}

function kol(g, n) {
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) er(g, 0.04 - i * 0.22, (j - (n - 1) / 2) * 0.26);
  er(g, 0.33, 0);
  g.bayrak(0.45, 0.02, 1.0, 0.52, 0.32);
}

export const ORDU_MODELLERI = {
  otagKucuk: (g) => otag(g, 2, 2),
  otagOrta: (g) => otag(g, 4, 4),
  otag: (g) => otag(g, 7, 6),
  otagDev: (g) => otag(g, 10, 8),
  askerKucuk: (g) => kol(g, 2),
  askerOrta: (g) => kol(g, 3),
  asker: (g) => kol(g, 4),
  askerDev: (g) => kol(g, 5),
  saf(g) {
    for (const x of [-0.17, 0.13]) for (const y of [-0.33, 0, 0.33]) er(g, x, y);
  },
};

// Read only appended, visible battle records. A field battle can also start a
// siege, so a province gets at most one pair of ranks in this update.
export function carpismaKur() {
  let son = null;
  return (durum, ilYazi, maket) => {
    const { gunluk = [], gun = 0, tohum, oyuncu } = durum;
    const once = son;
    son = { gun, tohum, oyuncu, boy: gunluk.length };
    if (!once || once.tohum !== tohum || once.oyuncu !== oyuncu || once.boy >= gunluk.length || gun < once.gun || gun - once.gun > 30) return;
    const yerler = new Set();
    for (let i = once.boy; i < gunluk.length; i++) {
      const g = gunluk[i];
      if ((g.gizli && g.kim !== oyuncu) || (g.g ?? gun) < gun - 3) continue;
      if (!["sefer", "kusatma", "hucum", "disguc_fetih"].includes(g.tip)) continue;
      const rapor = g.veri?.rapor;
      const il = g.veri?.bolge ?? rapor?.bolge;
      if (!ilYazi[il] || yerler.has(il)) continue;
      yerler.add(il);
      const { x, y, maket: boy } = ilYazi[il];
      const carpisma = `${il}|${i}|${g.g ?? gun}`;
      const galip = rapor?.kazandi ?? g.veri?.kazandi ?? true;
      const savunan = rapor?.savunan?.kim ?? rapor?.savunan?.yerel ?? g.hedef;
      maket("saf", x, y, boy, g.kim, { yakin: true, carpisma, yon: 1, galip });
      maket("saf", x, y, boy, savunan, { yakin: true, carpisma, yon: -1, galip: !galip });
    }
  };
}

// Meet at the western edge of town, recoil on contact, then break ranks.
// The scene owns elapsed time and removes both temporary meshes together.
export function carpismaAdimi(m, t) {
  const temas = 0.4;
  const vurus = Math.max(0, t - temas);
  const cekil = Math.max(0, (t - 0.55) / 0.45);
  const ara = 0.22 + 0.78 * Math.max(0, 1 - t / temas) + 0.19 * Math.sin(Math.min(Math.PI, vurus * 18));
  const mesafe = ara + (m.galip ? -0.18 : 1.1) * cekil;
  const boy = m.boy * Math.min(1, t * 10, (1 - t) * 6);
  const don = (m.yon === 1 ? 0 : Math.PI) + (m.galip ? 0 : cekil * 0.6);
  return { ...m, boy, don, yan: [-1.85 - m.yon * mesafe, 0.74, m.boy] };
}
