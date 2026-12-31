// Capture only scalar positions. A march is removed by the engine on arrival,
// and a siege may then last several seasons before the province falls.
export function gelisleriIzle() {
  let once, kusatma = {};
  return (d, sahip, ilYazi) => {
    const gun = d.gun ?? 0;
    const devam = once && once.oyuncu === d.oyuncu && once.tohum === d.tohum && gun >= once.gun && gun - once.gun <= 30;
    const fetih = {};
    const yeni = {};
    for (const id of Object.keys(sahip)) {
      const p = d.kusatmalar?.[id]?.kim ?? sahip[id];
      if (!p || !devam) continue;
      const eski = once.ordu[p];
      const nereden = kusatma[id]?.kim === p ? kusatma[id].nereden
        : eski?.hedef === id ? eski.nereden
        : d.sehzadeler[p]?.konum === id ? eski?.konum : null;
      if (d.kusatmalar?.[id]) yeni[id] = { kim: p, nereden };
      if (sahip[id] && sahip[id] !== once.sahip[id]) {
        const { x, y } = ilYazi[id];
        fetih[id] = { x, y, nereden: ilYazi[nereden] && nereden !== id ? nereden : null };
      }
    }
    kusatma = yeni;
    const ordu = {};
    for (const [p, s] of Object.entries(d.sehzadeler)) {
      ordu[p] = { konum: s.konum, hedef: s.yuruyus?.hedef, nereden: s.yuruyus?.nereden };
    }
    once = { gun, sahip, ordu, oyuncu: d.oyuncu, tohum: d.tohum };
    return fetih;
  };
}

// Border and polygon vertices use tenths of a map unit. Take the nearest
// point *on* a shared edge, including long edges with no interior vertices.
export function murekkep({ x, y, nereden }, id, sinirlar, yollar, halkalar) {
  let cx = x, cy = y, en = Infinity;
  if (nereden) sinirlar.forEach(({ a, b }, i) => {
    if (!((a === id && b === nereden) || (b === id && a === nereden))) return;
    const yol = yollar[i];
    for (let j = 1; j < yol.length; j++) {
      const [px, py] = yol[j - 1];
      const dx = yol[j][0] - px, dy = yol[j][1] - py;
      const t = Math.max(0, Math.min(1, ((10 * x - px) * dx + (10 * y - py) * dy) / (dx * dx + dy * dy || 1)));
      const u = (px + t * dx) / 10, v = (py + t * dy) / 10;
      const uzaklik = Math.hypot(u - x, v - y);
      if (uzaklik < en) [cx, cy, en] = [u, v, uzaklik];
    }
  });
  let r = 0;
  for (const h of halkalar) for (const [u, v] of h) r = Math.max(r, Math.hypot(u / 10 - cx, v / 10 - cy));
  return { cx, cy, r: r + 5 };
}

